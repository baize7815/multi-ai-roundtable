import { recoverStableProviderReply, responseMatchesBaseline, saveResponseBaseline, confirmResponseBaseline, restoreResponseBaseline, noteMonitorActivity, confirmProviderSubmission, elementToMarkdown, emitProviderEvent, installProviderHarness, PROVIDER_MONITOR_MAX_MS, responseCompletionReady, setFileInputFiles, setTextareaText, sleep, visible, waitForDomMutation, waitForUploadReady } from './common';
import type { ComposerPayload } from '../shared/types';

const PROVIDER = 'deepseek' as const;
let activeOperationId: string | null = null;
let monitorAbort = 0;

function findInput(): HTMLTextAreaElement {
  const input = document.querySelector('textarea[placeholder*="DeepSeek"], textarea[name="search"]');
  if (!(input instanceof HTMLTextAreaElement) || !visible(input)) throw new Error('找不到 DeepSeek 输入框');
  return input;
}

function findSendButton(input: HTMLTextAreaElement): HTMLElement | null {
  const root = input.parentElement?.parentElement ?? document;
  const candidates = [...root.querySelectorAll('[role="button"].ds-button--primary, [role="button"].ds-button--filled')];
  return candidates.find((element) => visible(element) && !String(element.className).includes('disabled')) as HTMLElement | undefined ?? null;
}

function findCancelButton(): HTMLElement | null {
  const buttons = [...document.querySelectorAll('[role="button"],button')].filter(visible) as HTMLElement[];
  return buttons.find((button) => /停止|stop/i.test([
    button.textContent,
    button.getAttribute('aria-label'),
    button.getAttribute('title'),
    button.getAttribute('data-testid'),
    button.getAttribute('data-test-id')
  ].filter(Boolean).join(' '))) ?? null;
}

async function uploadAttachments(payload: ComposerPayload, input?: HTMLTextAreaElement): Promise<void> {
  if (!payload.attachments.length) return;
  const fileInput = document.querySelector('input[type="file"][multiple], input[type="file"]');
  if (!(fileInput instanceof HTMLInputElement)) throw new Error('DeepSeek 当前页面找不到附件上传入口');
  setFileInputFiles(fileInput, payload.attachments);
  await waitForUploadReady({
    sendReady: () => Boolean(input ? findSendButton(input) : true)
  });
}

function isThinkingElement(element: Element): boolean {
  return Boolean(element.closest('.ds-think-content, [data-testid*="thinking"], [data-testid*="reasoning"]'));
}

function assistantAnswerEntries(): Array<{ node: Element; key?: string }> {
  const rows = [...document.querySelectorAll<HTMLElement>('[data-virtual-list-item-key]')].filter(visible);
  if (rows.length) {
    const entries: Array<{ node: Element; key?: string }> = [];
    for (const row of rows) {
      const main = row.querySelector('.ds-markdown.ds-assistant-message-main-content');
      const fallback = main ?? [...row.querySelectorAll('.ds-markdown')].find((item) => visible(item) && !isThinkingElement(item));
      if (fallback && visible(fallback) && !isThinkingElement(fallback)) {
        entries.push({ node: fallback, key: row.getAttribute('data-virtual-list-item-key') ?? undefined });
      }
    }
    if (entries.length) return entries;
  }
  const selectors = ['.ds-markdown', 'div[class*="markdown"]', '[data-message-role="assistant"]', '[data-testid*="assistant"]'];
  for (const selector of selectors) {
    const matches = [...document.querySelectorAll(selector)].filter((item) => visible(item) && !isThinkingElement(item));
    if (matches.length) return matches.map((node) => ({ node, key: node.closest('[data-virtual-list-item-key]')?.getAttribute('data-virtual-list-item-key') ?? undefined }));
  }
  return [];
}

function latestFinalResponse(): Element | null {
  return assistantAnswerEntries().at(-1)?.node ?? null;
}

function latestAnswerKey(): string | undefined {
  return assistantAnswerEntries().at(-1)?.key;
}

function readResponse(): string {
  return elementToMarkdown(latestFinalResponse());
}

function responseCount(): number {
  return assistantAnswerEntries().length;
}

function responseLooksComplete(): boolean {
  const latest = latestFinalResponse();
  if (!latest) return false;
  const row = latest.closest('[data-virtual-list-item-key]') ?? latest.parentElement?.parentElement;
  if (!row) return false;
  if (row.querySelector('[aria-label="Read aloud"], [title="Read aloud"], [aria-label="朗读"], [title="朗读"]')) return true;
  return !findCancelButton() && Boolean(row.querySelector('[aria-label*="Copy" i], [title*="Copy" i], [aria-label*="复制"], [title*="复制"], .ds-icon-button'));
}

async function monitorResponse(operationId: string, generation: number, baselineCount: number, baselineAnswerKeys?: Set<string>): Promise<void> {
  let started = false;
  let sawGeneration = false;
  let last = '';
  let lastChangeAt = Date.now();
  const startedAt = Date.now();
  while (generation === monitorAbort && Date.now() - startedAt < PROVIDER_MONITOR_MAX_MS) {
    noteMonitorActivity(operationId);
    const generating = Boolean(findCancelButton());
    sawGeneration ||= generating;
    const entries = assistantAnswerEntries();
    const count = entries.length;
    const hasNewKey = Boolean(baselineAnswerKeys && entries.some((entry) => entry.key && !baselineAnswerKeys.has(entry.key)));
    if (!started && count <= baselineCount && !hasNewKey) {
      await waitForDomMutation();
      continue;
    }
    const text = readResponse();
    if (text && text !== last) {
      if (!started) {
        await confirmResponseBaseline(operationId);
        if (generation !== monitorAbort) return;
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
        observedGenerationComplete: sawGeneration && !generating
      })) {
        emitProviderEvent({ type: 'PROVIDER_RESPONSE_COMPLETED', provider: PROVIDER, operationId, text: last });
        if (activeOperationId === operationId) activeOperationId = null;
        return;
      }
    }
    await waitForDomMutation();
  }
  if (generation === monitorAbort) emitProviderEvent({ type: 'PROVIDER_ERROR', provider: PROVIDER, operationId, error: 'DeepSeek 监听超时，未确认回复生成结束' });
}


async function tryFinalize(operationId: string): Promise<boolean> {
  if ((activeOperationId && activeOperationId !== operationId)
    || !await responseMatchesBaseline(operationId, PROVIDER, responseCount(), latestAnswerKey())) return false;
  activeOperationId = operationId;
  return recoverStableProviderReply({
    operationId, provider: PROVIDER,
    readSnapshot: () => ({
      owned: activeOperationId === operationId,
      text: readResponse(),
      generating: !responseLooksComplete() && Boolean(findCancelButton())
    }),
    onFinalized: () => { monitorAbort += 1; activeOperationId = null; }
  });
}

async function send(payload: ComposerPayload, operationId: string): Promise<void> {
  activeOperationId = operationId;
  monitorAbort += 1;
  const generation = monitorAbort;
  const input = findInput();
  const initialEntries = assistantAnswerEntries();
  const baselineCount = initialEntries.length;
  const baselineAnswerKeys = new Set(initialEntries.map((item) => item.key).filter((key): key is string => Boolean(key)));
  const baselineRows = new Set([...document.querySelectorAll('[data-virtual-list-item-key]')].map((row) => row.getAttribute('data-virtual-list-item-key')));
  await saveResponseBaseline(operationId, PROVIDER, baselineCount, initialEntries.at(-1)?.key);
  await uploadAttachments(payload, input);
  if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error('AI 操作已中断');
  input.focus();
  setTextareaText(input, payload.text);
  await sleep(250);
  if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error('AI 操作已中断');
  const sendButton = findSendButton(input);
  if (!sendButton) throw new Error('DeepSeek 发送按钮尚未进入可发送状态');
  sendButton.click();
  await confirmProviderSubmission(operationId, {
    current: () => activeOperationId === operationId && generation === monitorAbort,
    submitted: () => {
      try {
        const fresh = findInput();
        const submittedRow = [...document.querySelectorAll('[data-virtual-list-item-key]')].some((row) => {
          if (baselineRows.has(row.getAttribute('data-virtual-list-item-key'))) return false;
          const userText = row.querySelector('.ds-collapsible-text');
          const normalize = (value: string) => value.replace(/\s+/g, ' ').trim();
          return userText && normalize(userText.textContent ?? '') === normalize(payload.text);
        });
        return !fresh.value.trim() && (submittedRow || responseCount() > baselineCount || Boolean(findCancelButton()));
      } catch { return false; }
    },
    retry: () => { const fresh = findInput(); if (fresh.value.trim() === payload.text.trim()) findSendButton(fresh)?.click(); }
  });
  await confirmResponseBaseline(operationId);
  startMonitor(operationId, generation, baselineCount, baselineAnswerKeys);
}

function startMonitor(operationId: string, generation: number, baselineCount: number, baselineAnswerKeys?: Set<string>): void {
  void monitorResponse(operationId, generation, baselineCount, baselineAnswerKeys).catch((error: unknown) => {
    if (generation !== monitorAbort) return;
    emitProviderEvent({
      type: 'PROVIDER_ERROR',
      provider: PROVIDER,
      operationId,
      error: error instanceof Error ? error.message : String(error)
    });
  });
}

async function resumeMonitor(operationId: string): Promise<void> {
  activeOperationId = operationId;
  monitorAbort += 1;
  const generation = monitorAbort;
  startMonitor(operationId, generation, await restoreResponseBaseline(operationId, PROVIDER, responseCount));
}

async function cancel(operationId?: string): Promise<void> {
  if (operationId && activeOperationId && operationId !== activeOperationId) return;
  monitorAbort += 1;
  findCancelButton()?.click();
  activeOperationId = null;
}

function ready(): boolean {
  try { return Boolean(findInput()); } catch { return false; }
}

installProviderHarness({ provider: PROVIDER, send, cancel, resumeMonitor, tryFinalize, ready });
