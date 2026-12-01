import {
  recoverStableProviderReply,
  noteMonitorActivity,
  composerTextMatches,
  confirmProviderSubmission,
  elementToMarkdown,
  emitProviderEvent,
  installProviderHarness,
  PROVIDER_MONITOR_MAX_MS,
  responseCompletionReady,
  setContentEditableText,
  setFileInputFiles,
  setTextareaText,
  sleep,
  visible,
  waitForDomMutation,
  waitForUploadReady
} from './common';
import type { ComposerPayload } from '../shared/types';

const PROVIDER = 'workbuddy' as const;
const JOURNAL_PREFIX = 'multiAiRoundtableWorkbuddy:';

interface OperationJournal {
  operationId: string;
  sentText: string;
  beforeUrl: string;
  baselineAssistant: number;
  baselineUser: number;
  phase: 'sending' | 'monitoring';
}

let activeOperationId: string | null = null;
let monitorAbort = 0;

const INPUT_SELECTORS = [
  '.slate-editable[data-slate-editor="true"]',
  '[data-slate-editor="true"][contenteditable="true"]',
  '.dnd-editable-container [contenteditable="true"]',
  '.wb-home-composer [contenteditable="true"]',
  '[role="textbox"][contenteditable="true"]',
  'textarea.wb-input__inner',
  'textarea:not([readonly])'
];

function normalized(value: string): string {
  return value.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function findInput(): HTMLElement {
  for (const selector of INPUT_SELECTORS) {
    const candidates = [...document.querySelectorAll<HTMLElement>(selector)].filter(visible);
    const input = candidates.at(-1);
    if (input) return input;
  }
  throw new Error('找不到 WorkBuddy 输入框，请确认已在网页端登录');
}

function readEditorText(input: HTMLElement): string {
  if (input instanceof HTMLTextAreaElement) return normalized(input.value);
  const clone = input.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[data-slate-zero-width], [data-slate-placeholder="true"]').forEach((el) => el.remove());
  return normalized(clone.innerText || clone.textContent || '');
}

async function writeEditorText(input: HTMLElement, text: string): Promise<void> {
  if (input instanceof HTMLTextAreaElement) {
    setTextareaText(input, text);
    return;
  }
  input.focus();
  if (input.hasAttribute('data-slate-editor') || input.classList.contains('slate-editable')) {
    document.execCommand('selectAll');
    document.execCommand('delete');
    const transfer = new DataTransfer();
    transfer.setData('text/plain', text);
    input.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: transfer }));
    await sleep(80);
    if (!readEditorText(input)) {
      setContentEditableText(input, text);
    }
    return;
  }
  setContentEditableText(input, text);
}

function isDisabledControl(element: HTMLElement): boolean {
  const cls = element.className || '';
  return element.hasAttribute('disabled')
    || element.getAttribute('aria-disabled') === 'true'
    || /_disabled_|_customContentDisabled_|wb-input__icon-button--disabled|cursor-not-allowed/i.test(cls);
}

function findCancelButton(): HTMLElement | null {
  const stopLabel = [...document.querySelectorAll<HTMLElement>('[class*="_stopConfirmLabel_"]')].find(visible);
  if (stopLabel) return stopLabel.closest<HTMLElement>('[role="button"], button') ?? stopLabel;

  const candidates = [...document.querySelectorAll<HTMLElement>('[role="button"], button')].filter(visible);
  return candidates.find((el) => {
    const meta = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${el.textContent || ''} ${el.className || ''}`;
    return /停止生成|停止任务|停止|中断|取消执行|stop-generation|_loading_/i.test(meta)
      && !/取消选择|关闭|close/i.test(meta);
  }) ?? null;
}

function findSendButton(): HTMLElement | null {
  if (findCancelButton()) return null;
  const exact = [...document.querySelectorAll<HTMLElement>(
    '[role="button"][class*="_sendButtonSpacing_"], button.user-message-editor__send-btn'
  )].filter((el) => visible(el) && !isDisabledControl(el)).at(-1);
  if (exact) return exact;

  const candidates = [...document.querySelectorAll<HTMLElement>('[role="button"], button')].filter(
    (el) => visible(el) && !isDisabledControl(el)
  );
  return candidates.find((el) => {
    const meta = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${el.textContent || ''}`;
    return /发送|提交|send|submit/i.test(meta) && !/停止|中断|取消|排队|分享/i.test(meta);
  }) ?? null;
}

function triggerClick(element: HTMLElement): void {
  element.focus();
  const opts = { bubbles: true, cancelable: true, composed: true };
  try { element.dispatchEvent(new PointerEvent('pointerdown', { ...opts, pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 1 })); } catch { /* ignore */ }
  element.dispatchEvent(new MouseEvent('mousedown', { ...opts, buttons: 1 }));
  try { element.dispatchEvent(new PointerEvent('pointerup', { ...opts, pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 0 })); } catch { /* ignore */ }
  element.dispatchEvent(new MouseEvent('mouseup', { ...opts, buttons: 0 }));
  element.click();
}

function triggerEnter(input: HTMLElement): void {
  input.focus();
  const key = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true, composed: true };
  input.dispatchEvent(new KeyboardEvent('keydown', key));
  input.dispatchEvent(new KeyboardEvent('keyup', key));
}

async function uploadAttachments(payload: ComposerPayload): Promise<void> {
  if (!payload.attachments.length) return;
  const fileInput = [...document.querySelectorAll<HTMLInputElement>('input[type="file"][multiple], input[type="file"]')][0];
  if (!fileInput) throw new Error('WorkBuddy 当前页面未找到文件上传入口');
  setFileInputFiles(fileInput, payload.attachments);
  await waitForUploadReady({
    uploading: () => Boolean(document.querySelector('[class*="image-loading"], [class*="uploading" i], .cb-button__loading')),
    sendReady: () => Boolean(findSendButton())
  });
}

function userElements(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(
    '[class*="_userMessage_"], [class*="_userMessageWrapper_"], .message-list__hydration-user'
  )].filter(visible);
}

function assistantElements(): HTMLElement[] {
  const items = [...document.querySelectorAll<HTMLElement>(
    '.cb-assistant-message, [class*="_assistantMessage_"]:not([class*="_assistantMessageContent_"])'
  )].filter(visible);
  if (items.length) return items;
  return [...document.querySelectorAll<HTMLElement>('.cr-markdown[data-markdown-content="true"]')].filter(visible);
}

function latestAssistant(): HTMLElement | null {
  return assistantElements().at(-1) ?? null;
}

const NON_FINAL_SELECTOR = [
  '[class*="thinking" i]',
  '[class*="reasoning" i]',
  '[class*="tool-call" i]',
  '[class*="tool_call" i]',
  '.cb-message-time-tip',
  '[class*="_chatMessageBottomToolbar_"]'
].join(',');

function readResponse(): string {
  const latest = latestAssistant();
  if (!latest) return '';
  const markdownBlocks = latest.matches('.cr-markdown[data-markdown-content="true"]')
    ? [latest]
    : [...latest.querySelectorAll<HTMLElement>('.cr-markdown[data-markdown-content="true"], [data-markdown-content="true"], [class*="_assistantTextContent_"]')]
        .filter((el) => visible(el) && !el.closest(NON_FINAL_SELECTOR));

  const topBlocks = markdownBlocks.filter((node, idx) =>
    !markdownBlocks.some((other, oIdx) => oIdx !== idx && other.contains(node))
  );
  const targets = topBlocks.length ? topBlocks : [latest];
  const body = targets.map((node) => {
    const clone = node.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(NON_FINAL_SELECTOR).forEach((el) => el.remove());
    return elementToMarkdown(clone);
  }).filter(Boolean).join('\n\n').trim();

  return body;
}

function generationActive(): boolean {
  if (findCancelButton()) return true;
  if (document.querySelector('.cr-message-list-viewport[aria-busy="true"]')) return true;
  const latest = latestAssistant();
  if (!latest) return false;
  return Boolean(
    latest.matches('[class*="_streamingMessage_"], [class*="_loadingMessage_"]')
    || latest.querySelector('[class*="_streamingMessage_"], [class*="copilot-thinking"], .cb-button__loading')
  );
}

function responseLooksComplete(): boolean {
  const latest = latestAssistant();
  if (!latest || generationActive()) return false;
  return Boolean(latest.querySelector(
    '[class*="_chatMessageBottomToolbar_"], [aria-label*="复制"], [aria-label*="Copy" i], [title*="复制"]'
  ));
}

function submissionConfirmed(journal: OperationJournal): boolean {
  const users = userElements();
  if (users.length > journal.baselineUser) {
    const tail = users.slice(journal.baselineUser);
    if (tail.some((u) => composerTextMatches(u.textContent || '', journal.sentText))) return true;
  }
  if (location.href !== journal.beforeUrl && assistantElements().length > 0) return true;
  try {
    const input = findInput();
    return !readEditorText(input) && (
      location.href !== journal.beforeUrl
      || assistantElements().length > journal.baselineAssistant
      || generationActive()
    );
  } catch {
    return assistantElements().length > journal.baselineAssistant || generationActive();
  }
}

async function saveJournal(journal: OperationJournal): Promise<void> {
  await chrome.storage.local.set({ [`${JOURNAL_PREFIX}${journal.operationId}`]: journal });
}

async function loadJournal(operationId: string): Promise<OperationJournal | null> {
  const key = `${JOURNAL_PREFIX}${operationId}`;
  const saved = await chrome.storage.local.get(key);
  const val = saved[key] as Partial<OperationJournal> | undefined;
  if (!val || val.operationId !== operationId || typeof val.baselineAssistant !== 'number') return null;
  return val as OperationJournal;
}

async function clearJournal(operationId?: string): Promise<void> {
  if (operationId) await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId}`).catch(() => undefined);
}

async function monitorResponse(operationId: string, generation: number, journal: OperationJournal): Promise<void> {
  let started = false;
  let sawGeneration = false;
  let last = '';
  let lastChangeAt = Date.now();
  const startedAt = Date.now();

  while (generation === monitorAbort && Date.now() - startedAt < PROVIDER_MONITOR_MAX_MS) {
    noteMonitorActivity(operationId);
    const generating = generationActive();
    sawGeneration ||= generating;
    const count = assistantElements().length;
    const navigatedNewTask = location.href !== journal.beforeUrl && count > 0;
    if (!started && count <= journal.baselineAssistant && !navigatedNewTask) {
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
        generationActive: generating,
        observedGenerationComplete: sawGeneration && !generating,
        agentMode: true
      })) {
        emitProviderEvent({ type: 'PROVIDER_RESPONSE_COMPLETED', provider: PROVIDER, operationId, text: last });
        if (activeOperationId === operationId) activeOperationId = null;
        await clearJournal(operationId);
        return;
      }
    }
    await waitForDomMutation();
  }
  if (generation === monitorAbort) {
    await clearJournal(operationId);
    emitProviderEvent({ type: 'PROVIDER_ERROR', provider: PROVIDER, operationId, error: 'WorkBuddy 智能体任务监听超时，未确认执行结束' });
  }
}

function startMonitor(operationId: string, generation: number, journal: OperationJournal): void {
  void monitorResponse(operationId, generation, journal).catch((error: unknown) => {
    if (generation !== monitorAbort) return;
    void clearJournal(operationId);
    emitProviderEvent({
      type: 'PROVIDER_ERROR',
      provider: PROVIDER,
      operationId,
      error: error instanceof Error ? error.message : String(error)
    });
  });
}

async function tryFinalize(operationId: string): Promise<boolean> {
  if (activeOperationId && activeOperationId !== operationId) return false;
  const journal = await loadJournal(operationId);
  if (!journal) return false;
  activeOperationId = operationId;
  return recoverStableProviderReply({
    operationId,
    provider: PROVIDER,
    readSnapshot: () => {
      const count = assistantElements().length;
      const belongs = count > journal.baselineAssistant || (location.href !== journal.beforeUrl && count > 0);
      return {
        owned: activeOperationId === operationId && submissionConfirmed(journal) && belongs,
        text: readResponse(),
        generating: generationActive()
      };
    },
    onFinalized: async () => {
      monitorAbort += 1;
      activeOperationId = null;
      await clearJournal(operationId);
    }
  });
}

async function send(payload: ComposerPayload, operationId: string): Promise<void> {
  activeOperationId = operationId;
  const generation = ++monitorAbort;
  const input = findInput();
  const journal: OperationJournal = {
    operationId,
    sentText: payload.text,
    beforeUrl: location.href,
    baselineAssistant: assistantElements().length,
    baselineUser: userElements().length,
    phase: 'sending'
  };
  await saveJournal(journal);
  await uploadAttachments(payload);
  if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error('AI 操作已中断');
  await writeEditorText(input, payload.text);
  await sleep(260);
  if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error('AI 操作已中断');
  const sendBtn = findSendButton();
  if (sendBtn) triggerClick(sendBtn);
  else triggerEnter(input);

  try {
    await confirmProviderSubmission(operationId, {
      attemptTimeoutMs: 4500,
      current: () => activeOperationId === operationId && generation === monitorAbort,
      submitted: () => submissionConfirmed(journal),
      retry: () => {
        try {
          const fresh = findInput();
          if (!composerTextMatches(readEditorText(fresh), payload.text)) return;
          const btn = findSendButton();
          if (btn) triggerClick(btn);
          else triggerEnter(fresh);
        } catch { /* ignore */ }
      }
    });
    journal.phase = 'monitoring';
    await saveJournal(journal);
  } catch (error) {
    await clearJournal(operationId);
    throw error;
  }
  startMonitor(operationId, generation, journal);
}

async function resumeMonitor(operationId: string): Promise<void> {
  activeOperationId = operationId;
  const generation = ++monitorAbort;
  const journal = await loadJournal(operationId);
  if (!journal) throw new Error('WorkBuddy 缺少本次发送记录，停止恢复以免误收旧回答');
  if (journal.phase === 'sending') {
    await confirmProviderSubmission(operationId, {
      attemptTimeoutMs: 4500,
      current: () => activeOperationId === operationId && generation === monitorAbort,
      submitted: () => submissionConfirmed(journal),
      retry: () => {
        try {
          const fresh = findInput();
          if (composerTextMatches(readEditorText(fresh), journal.sentText)) {
            const btn = findSendButton();
            if (btn) triggerClick(btn);
            else triggerEnter(fresh);
          }
        } catch { /* ignore */ }
      }
    });
    journal.phase = 'monitoring';
    await saveJournal(journal);
  }
  startMonitor(operationId, generation, journal);
}

async function cancel(operationId?: string): Promise<void> {
  if (operationId && activeOperationId && operationId !== activeOperationId) return;
  monitorAbort += 1;
  const btn = findCancelButton();
  if (btn) triggerClick(btn);
  await clearJournal(operationId || activeOperationId || undefined);
  activeOperationId = null;
}

function ready(): boolean {
  try { return Boolean(findInput()); } catch { return false; }
}

installProviderHarness({ provider: PROVIDER, send, cancel, resumeMonitor, tryFinalize, ready });
