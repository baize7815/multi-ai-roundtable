import { recoverStableProviderReply, noteMonitorActivity, confirmProviderSubmission, elementToMarkdown, emitProviderEvent, installProviderHarness, PROVIDER_MONITOR_MAX_MS, responseCompletionReady, setContentEditableText, setTextareaText, sleep, visible, waitForDomMutation } from './common';
import type { ComposerPayload } from '../shared/types';

// Tencent Yuanbao (https://yuanbao.tencent.com/chat).
//
// Selector notes. The composer selectors come from the real page markup:
//   #search-bar > .ql-container > .ql-editor[contenteditable][enterkeyhint=send]
//   #yuanbao-send-btn[aria-label=发送] (a <div>; class SendButton_disabled__* while empty)
// The reply selectors (`agent-chat__list__item--ai`, `hyc-content-md`) are the part
// still waiting to be confirmed against a real reply. Every lookup has structural
// fallbacks because the site ships hashed CSS-module names that change between
// releases. If the page structure changes, the monitor reports an explicit "page
// structure" error instead of waiting silently.

const PROVIDER = 'yuanbao' as const;
const JOURNAL_PREFIX = 'multiAiRoundtableYuanbao:';
/** Give up with a clear message when no reply node ever appears after sending. */
const STRUCTURE_PROBE_MS = 90000;
interface OperationJournal { operationId: string; baselineCount: number; sentText: string; phase: 'sending' | 'monitoring' }
let activeOperationId: string | null = null;
let monitorAbort = 0;

const SEND_BUTTON_ID = 'yuanbao-send-btn';
const INPUT_SELECTORS = [
  '#search-bar .ql-editor[contenteditable="true"]',
  '.agent-chat__input-box .ql-editor[contenteditable="true"]',
  '.ql-editor[contenteditable="true"]',
  'div[role="textbox"][contenteditable="true"]',
  'textarea',
  'div[contenteditable="true"]'
];
const SEND_SELECTORS = [
  `#${SEND_BUTTON_ID}`,
  '[class*="SendButton_sendButton"]',
  '[data-new-input-control="send"] [aria-label="发送"]',
  'button[class*="send-btn"]',
  'button[aria-label="发送"]'
];
const STOP_SELECTORS = [
  `#${SEND_BUTTON_ID}[aria-label*="停止"]`,
  `#${SEND_BUTTON_ID}[aria-label*="stop" i]`,
  `#${SEND_BUTTON_ID}[class*="stop" i]`,
  `#${SEND_BUTTON_ID}[class*="pause" i]`,
  `#${SEND_BUTTON_ID}[class*="loading" i]`,
  `#${SEND_BUTTON_ID}[class*="generat" i]`,
  '[class*="SendButton"][class*="stop" i]',
  '[class*="stop-btn"]',
  '[aria-label*="停止生成"]',
  '[aria-label*="停止回答"]',
  '[title*="停止"]'
];
const AI_ITEM_SELECTORS = [
  '.agent-chat__list__item--ai',
  '[class*="list__item--ai"]',
  '[class*="chat__bubble--ai"]'
];
const MARKDOWN_SELECTORS = ['.hyc-content-md', '.hyc-common-markdown', '[class*="content-md"]', '[class*="markdown"]'];
/** Chain-of-thought and tool chrome that must never leak into the reply text. */
const NOISE_SELECTOR = '[class*="reasoner"], [class*="think"], [class*="toolbar"], [class*="reference"], [class*="suggest"], [class*="follow-up"]';

function queryAll(selectors: string[], root: ParentNode = document): HTMLElement[] {
  for (const selector of selectors) {
    const found = [...root.querySelectorAll(selector)].filter(visible) as HTMLElement[];
    if (found.length) return found;
  }
  return [];
}

function findInput(): HTMLElement {
  for (const selector of INPUT_SELECTORS) {
    const candidates = [...document.querySelectorAll(selector)].filter(visible) as HTMLElement[];
    // The last editor on the page is the main composer (earlier ones can be inline editors).
    const input = candidates.filter((item) => !item.closest('[class*="list__item"]')).at(-1);
    if (input) return input;
  }
  throw new Error('找不到元宝输入框（页面结构可能已变化，或尚未登录）');
}

function readInput(input: HTMLElement): string {
  return input instanceof HTMLTextAreaElement ? input.value : (input.innerText || input.textContent || '');
}

function writeInput(input: HTMLElement, text: string): void {
  if (input instanceof HTMLTextAreaElement) setTextareaText(input, text);
  else setContentEditableText(input, text);
}

function isDisabled(element: HTMLElement): boolean {
  return element.getAttribute('aria-disabled') === 'true'
    || element.hasAttribute('disabled')
    || /(?:^|[\s_-])disabled(?:$|[\s_-])/i.test(element.className.toString());
}

function isStopControl(element: HTMLElement): boolean {
  return STOP_SELECTORS.some((selector) => element.matches(selector));
}

function composerEmpty(): boolean {
  try { return !readInput(findInput()).trim(); } catch { return false; }
}

/**
 * While a reply is generating the send button turns into a stop button. Its stop
 * styling is not known from the markup, but the state is: with an empty composer
 * the button is `SendButton_disabled__*`, so an enabled button over an empty
 * composer can only be the stop control.
 */
function sendButtonInStopMode(): HTMLElement | null {
  const button = document.getElementById(SEND_BUTTON_ID);
  if (!(button instanceof HTMLElement) || !visible(button) || isDisabled(button)) return null;
  return composerEmpty() ? button : null;
}

function findSendButton(): HTMLElement | null {
  if (sendButtonInStopMode()) return null;
  for (const selector of SEND_SELECTORS) {
    const button = ([...document.querySelectorAll(selector)].filter(visible) as HTMLElement[])
      .find((item) => !isDisabled(item) && !isStopControl(item) && !item.closest('[class*="list__item"]'));
    if (button) return button;
  }
  return null;
}

function findCancelButton(): HTMLElement | null {
  for (const selector of STOP_SELECTORS) {
    const button = ([...document.querySelectorAll(selector)].filter(visible) as HTMLElement[])
      .find((item) => !item.closest('[class*="list__item"]'));
    if (button) return button;
  }
  return sendButtonInStopMode();
}

function aiItems(): HTMLElement[] {
  return queryAll(AI_ITEM_SELECTORS);
}

function latestAssistant(): HTMLElement | null {
  return aiItems().at(-1) ?? null;
}

function responseCount(): number {
  return aiItems().length;
}

function replyNodes(item: HTMLElement): HTMLElement[] {
  for (const selector of MARKDOWN_SELECTORS) {
    const nodes = ([...item.querySelectorAll(selector)] as HTMLElement[])
      .filter((node) => visible(node) && !node.closest(NOISE_SELECTOR));
    // Keep outermost matches only so nested markdown wrappers are not read twice.
    const outer = nodes.filter((node) => !nodes.some((other) => other !== node && other.contains(node)));
    if (outer.length) return outer;
  }
  return [];
}

function readResponse(): string {
  const item = latestAssistant();
  if (!item) return '';
  const nodes = replyNodes(item);
  if (nodes.length) return nodes.map((node) => elementToMarkdown(node)).filter(Boolean).join('\n\n');
  // Fallback: the whole bubble minus reasoning and toolbar chrome.
  const clone = item.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(NOISE_SELECTOR).forEach((node) => node.remove());
  return elementToMarkdown(clone);
}

function isStreaming(): boolean {
  if (findCancelButton()) return true;
  const item = latestAssistant();
  return Boolean(item?.querySelector('[class*="loading"], [class*="typing"], [class*="cursor"], [class*="streaming"], [class*="generating"]'));
}

function responseLooksComplete(): boolean {
  const item = latestAssistant();
  if (!item || isStreaming()) return false;
  return Boolean(item.querySelector('[class*="toolbar__copy"], [class*="toolbar"] [class*="copy"], [aria-label*="复制"], [title*="复制"], [aria-label*="Copy" i]'));
}

async function monitorResponse(operationId: string, generation: number, baselineCount: number): Promise<void> {
  let started = false;
  let sawGeneration = false;
  let last = '';
  let lastChangeAt = Date.now();
  const startedAt = Date.now();
  while (generation === monitorAbort && Date.now() - startedAt < PROVIDER_MONITOR_MAX_MS) {
    noteMonitorActivity(operationId);
    const generating = isStreaming();
    sawGeneration ||= generating;
    const count = responseCount();
    if (!started && count <= baselineCount) {
      if (!generating && Date.now() - startedAt > STRUCTURE_PROBE_MS) {
        await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId}`).catch(() => undefined);
        emitProviderEvent({ type: 'PROVIDER_ERROR', provider: PROVIDER, operationId, error: '元宝页面里没有出现新的回复节点（页面结构可能已变化，需要更新适配脚本；也可能是未登录或触发了验证）' });
        return;
      }
      await waitForDomMutation();
      continue;
    }
    const text = readResponse();
    if (text && text !== last) {
      if (!started) {
        started = true;
        emitProviderEvent({ type: 'PROVIDER_RESPONSE_STARTED', provider: PROVIDER, operationId });
      }
      last = text;
      lastChangeAt = Date.now();
      emitProviderEvent({ type: 'PROVIDER_RESPONSE_DELTA', provider: PROVIDER, operationId, text });
    } else if (started && text === last) {
      const explicitComplete = responseLooksComplete();
      if (responseCompletionReady({
        lastChangeAt,
        explicitComplete,
        generationActive: !explicitComplete && generating,
        observedGenerationComplete: sawGeneration && !generating,
        // Search / tool steps can pause the visible text for a while.
        visibleFallbackMs: 15000,
        hiddenFallbackMs: 20000
      })) {
        emitProviderEvent({ type: 'PROVIDER_RESPONSE_COMPLETED', provider: PROVIDER, operationId, text: last });
        if (activeOperationId === operationId) activeOperationId = null;
        await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId}`);
        return;
      }
    }
    await waitForDomMutation();
  }
  if (generation === monitorAbort) {
    await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId}`).catch(() => undefined);
    emitProviderEvent({ type: 'PROVIDER_ERROR', provider: PROVIDER, operationId, error: '元宝监听超时，未确认回复生成结束' });
  }
}

function startMonitor(operationId: string, generation: number, baselineCount: number): void {
  void monitorResponse(operationId, generation, baselineCount).catch((error: unknown) => {
    if (generation === monitorAbort && activeOperationId === operationId) emitProviderEvent({ type: 'PROVIDER_ERROR', provider: PROVIDER, operationId, error: error instanceof Error ? error.message : String(error) });
  });
}

function inputMatchesPayload(input: HTMLElement, text: string): boolean {
  const normalize = (value: string) => value.replace(/\s+/g, ' ').trim();
  return normalize(readInput(input)) === normalize(text);
}

function pressEnter(input: HTMLElement): void {
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
}

function submit(input: HTMLElement): void {
  const button = findSendButton();
  if (button) button.click();
  else pressEnter(input);
}

function inputCleared(baselineCount: number): boolean {
  try {
    const fresh = findInput();
    return !readInput(fresh).trim() && (responseCount() > baselineCount || Boolean(findCancelButton()));
  } catch { return false; }
}

async function tryFinalize(operationId: string): Promise<boolean> {
  if (activeOperationId && activeOperationId !== operationId) return false;
  const key = `${JOURNAL_PREFIX}${operationId}`;
  const saved = await chrome.storage.local.get(key);
  const marker = saved[key] as OperationJournal | undefined;
  if (!marker || marker.operationId !== operationId || !Number.isInteger(marker.baselineCount)) return false;
  activeOperationId = operationId;
  return recoverStableProviderReply({
    operationId, provider: PROVIDER,
    readSnapshot: () => ({
      owned: activeOperationId === operationId && responseCount() > marker.baselineCount,
      text: readResponse(),
      generating: !responseLooksComplete() && isStreaming()
    }),
    onFinalized: async () => {
      monitorAbort += 1; activeOperationId = null;
      await chrome.storage.local.remove(key).catch(() => undefined);
    }
  });
}

async function send(payload: ComposerPayload, operationId: string): Promise<void> {
  activeOperationId = operationId;
  monitorAbort += 1;
  const generation = monitorAbort;
  const input = findInput();
  const baselineCount = responseCount();
  const journal: OperationJournal = { operationId, baselineCount, sentText: payload.text, phase: 'sending' };
  await chrome.storage.local.set({ [`${JOURNAL_PREFIX}${operationId}`]: journal });
  if (payload.attachments.length) throw new Error('元宝暂不支持通过本扩展上传附件');
  if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error('AI 操作已中断');
  writeInput(input, payload.text);
  await sleep(300);
  if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error('AI 操作已中断');
  submit(input);
  await confirmProviderSubmission(operationId, {
    current: () => activeOperationId === operationId && generation === monitorAbort,
    submitted: () => inputCleared(baselineCount),
    retry: () => { const fresh = findInput(); if (inputMatchesPayload(fresh, payload.text)) submit(fresh); }
  });
  journal.phase = 'monitoring';
  await chrome.storage.local.set({ [`${JOURNAL_PREFIX}${operationId}`]: journal });
  startMonitor(operationId, generation, baselineCount);
}

async function resumeMonitor(operationId: string): Promise<void> {
  activeOperationId = operationId;
  monitorAbort += 1;
  const generation = monitorAbort;
  const saved = await chrome.storage.local.get(`${JOURNAL_PREFIX}${operationId}`);
  const journal = saved[`${JOURNAL_PREFIX}${operationId}`] as OperationJournal | undefined;
  if (!journal) throw new Error('元宝缺少本次发送记录，停止恢复以免读取旧回复');
  if (journal.phase === 'sending') {
    await confirmProviderSubmission(operationId, {
      current: () => activeOperationId === operationId && generation === monitorAbort,
      submitted: () => inputCleared(journal.baselineCount),
      retry: () => { const fresh = findInput(); if (inputMatchesPayload(fresh, journal.sentText)) submit(fresh); }
    });
    journal.phase = 'monitoring';
    await chrome.storage.local.set({ [`${JOURNAL_PREFIX}${operationId}`]: journal });
  }
  startMonitor(operationId, generation, journal.baselineCount);
}

async function cancel(operationId?: string): Promise<void> {
  if (operationId && activeOperationId && operationId !== activeOperationId) return;
  monitorAbort += 1;
  findCancelButton()?.click();
  await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId || activeOperationId}`);
  activeOperationId = null;
}

function ready(): boolean {
  try { return Boolean(findInput()); } catch { return false; }
}

installProviderHarness({ provider: PROVIDER, send, cancel, resumeMonitor, tryFinalize, ready });
