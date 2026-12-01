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

const PROVIDER = 'qwenwork' as const;
const JOURNAL_PREFIX = 'multiAiRoundtableQwenwork:';

interface OperationJournal {
  operationId: string;
  sentText: string;
  beforeUrl: string;
  baselineTurns: number;
  phase: 'sending' | 'monitoring';
}

let activeOperationId: string | null = null;
let monitorAbort = 0;

const INPUT_SELECTORS = [
  '[data-slot="composer"] [contenteditable="true"]',
  '[data-slot="composer"] textarea',
  '[data-slot="textarea-wrapper"] textarea',
  '[data-slot="textarea-wrapper"] [contenteditable="true"]',
  'div.ProseMirror[contenteditable="true"]',
  '[data-slate-editor="true"][contenteditable="true"]',
  '[role="textbox"][contenteditable="true"]',
  'textarea[placeholder*="描述"]',
  'textarea:not([readonly])'
];

function normalized(value: string): string {
  return value.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function findInput(): HTMLElement {
  if (/\/(signin|biz\/signin|oauth\/signin)(\/|$)/.test(location.pathname)) {
    throw new Error('千问办公当前处于登录页，请先登录');
  }
  for (const selector of INPUT_SELECTORS) {
    const matches = [...document.querySelectorAll<HTMLElement>(selector)].filter(visible);
    const input = matches.at(-1);
    if (input) return input;
  }
  throw new Error('找不到千问办公输入框，请确认已在网页端登录');
}

function readInputText(input: HTMLElement): string {
  if (input instanceof HTMLTextAreaElement) return normalized(input.value);
  const clone = input.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[data-slate-zero-width], [data-placeholder]').forEach((el) => {
    if (!el.textContent?.trim()) el.remove();
  });
  return normalized(clone.innerText || clone.textContent || '');
}

async function writeInputText(input: HTMLElement, text: string): Promise<void> {
  if (input instanceof HTMLTextAreaElement) {
    setTextareaText(input, text);
    return;
  }
  if (input.hasAttribute('data-slate-editor')) {
    input.focus();
    document.execCommand('selectAll');
    document.execCommand('delete');
    const transfer = new DataTransfer();
    transfer.setData('text/plain', text);
    input.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: transfer }));
    await sleep(80);
    if (!readInputText(input)) setContentEditableText(input, text);
    return;
  }
  setContentEditableText(input, text);
}

function findCancelButton(): HTMLElement | null {
  const candidates = [...document.querySelectorAll<HTMLElement>('button, [role="button"]')].filter(visible);
  return candidates.find((btn) => {
    const label = `${btn.getAttribute('aria-label') || ''} ${btn.getAttribute('title') || ''} ${btn.textContent || ''}`;
    return /停止生成|正在停止|停止运行|stop generating|stopping/i.test(label);
  }) ?? null;
}

function findSendButton(): HTMLElement | null {
  if (findCancelButton()) return null;
  const composer = document.querySelector<HTMLElement>('[data-slot="composer"]') ?? document.body;
  const buttons = [...composer.querySelectorAll<HTMLElement>('button, [role="button"]')].filter((btn) =>
    visible(btn)
    && !(btn as HTMLButtonElement).disabled
    && btn.getAttribute('aria-disabled') !== 'true'
  );
  const exact = buttons.find((btn) => {
    const label = `${btn.getAttribute('aria-label') || ''} ${btn.getAttribute('title') || ''} ${btn.textContent || ''}`;
    return /发送消息|send message/i.test(label) && !/发送到队列|停止/i.test(label);
  });
  if (exact) return exact;

  const submit = [...composer.querySelectorAll<HTMLButtonElement>('button[type="submit"]:not(:disabled)')]
    .filter((btn) => visible(btn) && !/取消|连接|配置|队列|停止/i.test(`${btn.getAttribute('aria-label') || ''} ${btn.textContent || ''}`))
    .at(-1);
  return submit ?? null;
}

function triggerClick(button: HTMLElement): void {
  button.focus();
  const opts = { bubbles: true, cancelable: true, composed: true };
  try { button.dispatchEvent(new PointerEvent('pointerdown', { ...opts, pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 1 })); } catch { /* ignore */ }
  button.dispatchEvent(new MouseEvent('mousedown', { ...opts, buttons: 1 }));
  try { button.dispatchEvent(new PointerEvent('pointerup', { ...opts, pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 0 })); } catch { /* ignore */ }
  button.dispatchEvent(new MouseEvent('mouseup', { ...opts, buttons: 0 }));
  button.click();
}

function triggerEnter(input: HTMLElement): void {
  input.focus();
  const key = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true, composed: true };
  input.dispatchEvent(new KeyboardEvent('keydown', key));
  input.dispatchEvent(new KeyboardEvent('keyup', key));
}

async function uploadAttachments(payload: ComposerPayload): Promise<void> {
  if (!payload.attachments.length) return;
  const composer = document.querySelector<HTMLElement>('[data-slot="composer"]');
  const fileInput = composer?.querySelector<HTMLInputElement>('input[type="file"][multiple], input[type="file"]')
    ?? document.querySelector<HTMLInputElement>('input[type="file"][multiple], input[type="file"]');
  if (!fileInput) throw new Error('千问办公当前页面找不到附件上传入口');
  setFileInputFiles(fileInput, payload.attachments);
  await waitForUploadReady({
    uploading: () => Boolean(document.querySelector('[aria-busy="true"], [title*="上传中"]')),
    sendReady: () => Boolean(findSendButton())
  });
}

function turnElements(): HTMLElement[] {
  const turns = [...document.querySelectorAll<HTMLElement>('[data-slot="session-turn"]')].filter(visible);
  if (turns.length) return turns;
  const fallbacks = [...document.querySelectorAll<HTMLElement>(
    '[data-message-author-role="assistant"], [data-role="assistant"], .qk-markdown, .markdown-body'
  )].filter(visible);
  return fallbacks;
}

function latestTurn(): HTMLElement | null {
  return turnElements().at(-1) ?? null;
}

const EXCLUDED_TURN_NODES = [
  '[data-slot="session-turn-footer-area"]',
  '[data-slot="session-turn-footer"]',
  '[data-slot="satisfaction-feedback"]',
  '[data-slot="feedback-satisfaction-actions"]',
  '[data-message-author-role="user"]',
  '[data-role="user"]',
  '[class*="thinking" i]',
  '[class*="reasoning" i]',
  '[class*="tool-call" i]',
  '[class*="user-message" i]'
].join(',');

function readTurnResponse(turn: HTMLElement | null, sentText?: string): string {
  if (!turn) return '';
  const markdownCandidates = [...turn.querySelectorAll<HTMLElement>(
    '.markdown-body, .qk-markdown, .prose, [class*="markdown" i]'
  )].filter((node) => visible(node) && !node.closest(EXCLUDED_TURN_NODES));

  const topNodes = markdownCandidates.filter((node, idx) =>
    !markdownCandidates.some((other, oIdx) => oIdx !== idx && other.contains(node))
  );

  if (topNodes.length) {
    const filtered = sentText
      ? topNodes.filter((n) => !composerTextMatches(n.textContent || '', sentText))
      : topNodes;
    const text = filtered.map((node) => {
      const clone = node.cloneNode(true) as HTMLElement;
      clone.querySelectorAll(EXCLUDED_TURN_NODES).forEach((el) => el.remove());
      return elementToMarkdown(clone);
    }).filter(Boolean).join('\n\n').trim();
    if (text) return text;
  }

  const clone = turn.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(EXCLUDED_TURN_NODES).forEach((el) => el.remove());
  // If the session-turn container wraps both the user prompt bubble and the AI reply,
  // strip a leading block that matches sentText so we never echo the user's prompt as an AI answer.
  if (sentText) {
    for (const child of [...clone.querySelectorAll<HTMLElement>('div, p, section, header')]) {
      if (child.children.length === 0 && composerTextMatches(child.textContent || '', sentText)) {
        child.remove();
      }
    }
  }
  const md = elementToMarkdown(clone);
  if (sentText && composerTextMatches(md, sentText)) return '';
  return md;
}

function generationActive(): boolean {
  if (findCancelButton()) return true;
  const turn = latestTurn();
  if (!turn) return false;
  return Boolean(turn.querySelector('[aria-busy="true"], [data-streaming="true"]'));
}

function responseLooksComplete(): boolean {
  const turn = latestTurn();
  if (!turn || generationActive()) return false;
  const footer = turn.querySelector('[data-slot="session-turn-footer"]');
  if (footer && visible(footer as HTMLElement) && footer.querySelectorAll('button').length > 0) return true;
  return Boolean(turn.querySelector('button[aria-pressed], button[aria-label*="复制"], button[aria-label*="Copy" i]'));
}

function submissionConfirmed(journal: OperationJournal): boolean {
  const turns = turnElements();
  if (turns.length > journal.baselineTurns) return true;
  if (location.href !== journal.beforeUrl && (turns.length > 0 || generationActive())) return true;
  try {
    const input = findInput();
    return !readInputText(input) && (generationActive() || location.href !== journal.beforeUrl);
  } catch {
    return generationActive();
  }
}

async function saveJournal(journal: OperationJournal): Promise<void> {
  await chrome.storage.local.set({ [`${JOURNAL_PREFIX}${journal.operationId}`]: journal });
}

async function loadJournal(operationId: string): Promise<OperationJournal | null> {
  const key = `${JOURNAL_PREFIX}${operationId}`;
  const saved = await chrome.storage.local.get(key);
  const val = saved[key] as Partial<OperationJournal> | undefined;
  if (!val || val.operationId !== operationId || typeof val.baselineTurns !== 'number') return null;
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
    const count = turnElements().length;
    const navigated = location.href !== journal.beforeUrl && count > 0;
    if (!started && count <= journal.baselineTurns && !navigated) {
      await waitForDomMutation();
      continue;
    }
    const text = readTurnResponse(latestTurn(), journal.sentText);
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
    emitProviderEvent({ type: 'PROVIDER_ERROR', provider: PROVIDER, operationId, error: '千问办公任务监听超时，未确认执行结束' });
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
      const count = turnElements().length;
      const belongs = count > journal.baselineTurns || (location.href !== journal.beforeUrl && count > 0);
      return {
        owned: activeOperationId === operationId && submissionConfirmed(journal) && belongs,
        text: readTurnResponse(latestTurn(), journal.sentText),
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
    baselineTurns: turnElements().length,
    phase: 'sending'
  };
  await saveJournal(journal);
  await uploadAttachments(payload);
  if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error('AI 操作已中断');
  await writeInputText(input, payload.text);
  await sleep(280);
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
          if (!composerTextMatches(readInputText(fresh), payload.text)) return;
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
  if (!journal) throw new Error('千问办公缺少本次发送记录，停止恢复以免误收旧回答');
  if (journal.phase === 'sending') {
    await confirmProviderSubmission(operationId, {
      attemptTimeoutMs: 4500,
      current: () => activeOperationId === operationId && generation === monitorAbort,
      submitted: () => submissionConfirmed(journal),
      retry: () => {
        try {
          const fresh = findInput();
          if (composerTextMatches(readInputText(fresh), journal.sentText)) {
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
