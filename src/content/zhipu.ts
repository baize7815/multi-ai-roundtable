import {
  recoverStableProviderReply,
  responseMatchesBaseline,
  saveResponseBaseline,
  confirmResponseBaseline,
  restoreResponseBaseline,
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

const PROVIDER = 'zhipu' as const;
let activeOperationId: string | null = null;
let monitorAbort = 0;
let lastComposerIcon = '';
let composerIconIsStop = false;

const INPUT_SELECTORS = [
  '.chat-textarea textarea',
  '.input-area textarea',
  'textarea.el-textarea__inner',
  'textarea.scroll-display-none',
  '#search-input-box textarea',
  '.chat-footer [contenteditable="true"]',
  '.input-area [contenteditable="true"]',
  'div.ProseMirror[contenteditable="true"]',
  '[role="textbox"][contenteditable="true"]',
  'textarea'
];

function isWafTrap(element: Element): boolean {
  const id = element.id || '';
  return id === 'renderData' || /waf/i.test(id);
}

function findInput(): HTMLElement {
  for (const selector of INPUT_SELECTORS) {
    const candidates = [...document.querySelectorAll<HTMLElement>(selector)]
      .filter((el) => visible(el) && !isWafTrap(el));
    const picked = candidates.at(-1);
    if (picked) return picked;
  }
  throw new Error('找不到智谱清言输入框');
}

function readInputText(input: HTMLElement): string {
  return input instanceof HTMLTextAreaElement
    ? input.value
    : (input.innerText || input.textContent || '');
}

function writeInputText(input: HTMLElement, text: string): void {
  if (input instanceof HTMLTextAreaElement) setTextareaText(input, text);
  else setContentEditableText(input, text);
}

function findSendButton(): HTMLElement | null {
  const modern = [...document.querySelectorAll<HTMLElement>(
    'button.send-button:not(.send-button--disabled):not(.send-button--stop), .send-action button:not(:disabled):not(.send-button--disabled):not(.send-button--stop), button[aria-label="发送"]:not(:disabled):not(.send-button--disabled)'
  )].filter(visible).at(-1);
  if (modern) return modern;

  const legacy = [...document.querySelectorAll<HTMLElement>('.enter-icon-container:not(.empty)')].filter(visible).at(-1);
  if (legacy) return legacy;

  return null;
}

async function uploadAttachments(payload: ComposerPayload): Promise<void> {
  if (!payload.attachments.length) return;
  const input = document.querySelector<HTMLInputElement>(
    'input.file-input[type="file"], input.el-upload__input[type="file"][multiple], input[type="file"][multiple], input[type="file"]'
  );
  if (!(input instanceof HTMLInputElement)) throw new Error('智谱清言当前页面找不到附件上传入口');
  setFileInputFiles(input, payload.attachments);
  await waitForUploadReady({
    uploading: () => Boolean(document.querySelector('.upload-card__status.is-uploading, .upload-card__image-overlay.is-loading, .is-uploading')),
    sendReady: () => Boolean(findSendButton())
  });
}

function findCancelButton(): HTMLElement | null {
  const modernStop = [...document.querySelectorAll<HTMLElement>(
    'button.send-button.send-button--stop, button[aria-label="停止生成"], .send-button__icon--stop'
  )].filter(visible).at(-1);
  if (modernStop) return modernStop.closest('button') ?? modernStop;

  const candidates = [...document.querySelectorAll('button,[role="button"],.enter-icon-container')].filter(visible) as HTMLElement[];
  const labelled = candidates.find((item) => /停止生成|停止对话|停止|中断|打断|stop/i.test(
    `${item.textContent ?? ''} ${item.getAttribute('aria-label') ?? ''} ${item.getAttribute('title') ?? ''} ${item.className}`
  ));
  if (labelled) return labelled;

  // Classic ChatGLM uses an unlabelled SVG image while generating:
  // a white 12x12 stop square inside its circular button.
  const composer = [...document.querySelectorAll<HTMLElement>('.enter-icon-container')].filter(visible).at(-1);
  const icon = composer?.querySelector<HTMLImageElement>('img.enter_icon');
  const source = icon?.getAttribute('src') ?? '';
  if (source !== lastComposerIcon) {
    lastComposerIcon = source;
    composerIconIsStop = false;
    try {
      const match = /^data:image\/svg\+xml;base64,(.+)$/i.exec(source);
      if (match) {
        const svg = new DOMParser().parseFromString(atob(match[1]), 'image/svg+xml');
        composerIconIsStop = Boolean(svg.querySelector('rect[x="10"][y="10"][width="12"][height="12"]'));
      }
    } catch { /* Unknown icons keep the conservative completion fallback. */ }
  }
  return composer && composerIconIsStop ? composer : null;
}

function answerElements(): HTMLElement[] {
  const modern = [...document.querySelectorAll<HTMLElement>('[data-message-role="assistant"]')].filter(visible);
  if (modern.length) return modern;
  return [...document.querySelectorAll<HTMLElement>('.answer')].filter(visible);
}

function latestAnswer(): HTMLElement | null {
  return answerElements().at(-1) ?? null;
}

const THINKING_CONTAINER_SELECTOR = [
  '.text-thinking-content',
  '.thinking-content',
  '.reasoning-content',
  '.think-content',
  '[class*="think-block" i]',
  '[class*="thinking" i]',
  '[class*="tool-call" i]',
  '[class*="tool_call" i]',
  '[data-testid*="thinking"]',
  '[data-testid*="reasoning"]'
].join(',');

function isThinkingContent(element: Element): boolean {
  return Boolean(element.closest(THINKING_CONTAINER_SELECTOR));
}

function finalAnswerNodes(answer: HTMLElement): HTMLElement[] {
  const resultNodes = [...answer.querySelectorAll<HTMLElement>('.markdown-body.md-body-result')]
    .filter((node) => visible(node) && !isThinkingContent(node));
  const candidates = resultNodes.length
    ? resultNodes
    : [...answer.querySelectorAll<HTMLElement>('.chat-list__message-main .markdown-body, .answer-content-wrap .markdown-body, .markdown-body')]
      .filter((node) => visible(node) && !isThinkingContent(node));

  if (candidates.length) {
    return candidates.filter((node, index) => !candidates.some((other, otherIndex) => otherIndex !== index && other.contains(node)));
  }

  const main = answer.querySelector<HTMLElement>('.chat-list__message-main');
  if (main && visible(main) && !isThinkingContent(main)) return [main];
  return [];
}

function readResponse(): string {
  const answer = latestAnswer();
  if (!answer) return '';
  const finals = finalAnswerNodes(answer);
  if (!finals.length) return '';
  return finals.map((node) => {
    const clone = node.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(THINKING_CONTAINER_SELECTOR).forEach((el) => el.remove());
    return elementToMarkdown(clone);
  }).filter(Boolean).join('\n\n').trim();
}

function responseCount(): number {
  return answerElements().length;
}

function answerStatusBusy(): boolean {
  const latest = latestAnswer();
  const status = latest?.getAttribute('data-message-status')?.toLowerCase();
  return status === 'waiting' || status === 'init' || status === 'loading' || status === 'streaming';
}

function responseLooksComplete(): boolean {
  const latest = latestAnswer();
  if (!latest) return false;
  const status = latest.getAttribute('data-message-status')?.toLowerCase();
  if (status === 'finish' || status === 'completed' || status === 'done') return true;
  if (findCancelButton() || answerStatusBusy()) return false;
  return Boolean(latest.querySelector('[aria-label*="复制"], [title*="复制"], [class*="copy" i], .interact-operate'));
}

function questionElements(): HTMLElement[] {
  const modern = [...document.querySelectorAll<HTMLElement>('[data-message-role="user"]')].filter(visible);
  if (modern.length) return modern;
  return [...document.querySelectorAll<HTMLElement>('.conversation.question')].filter(visible);
}

function questionText(question: HTMLElement): string {
  const content = question.querySelector<HTMLElement>('.question-txt, .chat-list__message-main') ?? question;
  return content.textContent?.trim() ?? '';
}

function triggerSubmit(input: HTMLElement): void {
  const sendBtn = findSendButton();
  if (sendBtn) {
    sendBtn.click();
    return;
  }
  input.focus();
  const key = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true, composed: true };
  input.dispatchEvent(new KeyboardEvent('keydown', key));
  input.dispatchEvent(new KeyboardEvent('keyup', key));
}

async function monitorResponse(operationId: string, generation: number, baselineCount: number): Promise<void> {
  let started = false;
  let last = '';
  let lastChangeAt = Date.now();
  const startedAt = Date.now();
  let sawGeneration = false;
  while (generation === monitorAbort && Date.now() - startedAt < PROVIDER_MONITOR_MAX_MS) {
    noteMonitorActivity(operationId);
    const generationActive = Boolean(findCancelButton()) || answerStatusBusy();
    sawGeneration ||= generationActive;
    const count = responseCount();
    if (!started && count <= baselineCount) { await waitForDomMutation(); continue; }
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
        generationActive: !explicitComplete && generationActive,
        observedGenerationComplete: sawGeneration && !generationActive,
        visibleFallbackMs: 8000,
        hiddenFallbackMs: 12000
      })) {
        emitProviderEvent({ type: 'PROVIDER_RESPONSE_COMPLETED', provider: PROVIDER, operationId, text: last });
        if (activeOperationId === operationId) activeOperationId = null;
        return;
      }
    }
    await waitForDomMutation();
  }
  if (generation === monitorAbort) emitProviderEvent({ type: 'PROVIDER_ERROR', provider: PROVIDER, operationId, error: '智谱清言监听超时，未确认回复生成结束' });
}

async function tryFinalize(operationId: string): Promise<boolean> {
  if ((activeOperationId && activeOperationId !== operationId)
      || !await responseMatchesBaseline(operationId, PROVIDER, responseCount(), latestAnswer()?.getAttribute('data-message-id') ?? undefined)) return false;
  activeOperationId = operationId;
  return recoverStableProviderReply({
    operationId,
    provider: PROVIDER,
    readSnapshot: () => ({
      owned: activeOperationId === operationId,
      text: readResponse(),
      generating: !responseLooksComplete() && (Boolean(findCancelButton()) || answerStatusBusy())
    }),
    onFinalized: () => { monitorAbort += 1; activeOperationId = null; }
  });
}

async function send(payload: ComposerPayload, operationId: string): Promise<void> {
  activeOperationId = operationId;
  monitorAbort += 1;
  const generation = monitorAbort;
  const input = findInput();
  const baselineCount = responseCount();
  const baselineQuestionCount = questionElements().length;
  const baselineLastId = latestAnswer()?.getAttribute('data-message-id') ?? undefined;
  await saveResponseBaseline(operationId, PROVIDER, baselineCount, baselineLastId);
  await uploadAttachments(payload);
  if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error('AI 操作已中断');
  writeInputText(input, payload.text);
  await sleep(280);
  if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error('AI 操作已中断');
  triggerSubmit(input);
  await sleep(100);
  if (readInputText(input).trim()) {
    input.focus();
    const key = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true, composed: true };
    input.dispatchEvent(new KeyboardEvent('keydown', key));
    input.dispatchEvent(new KeyboardEvent('keyup', key));
  }
  await confirmProviderSubmission(operationId, {
    current: () => activeOperationId === operationId && generation === monitorAbort,
    submitted: () => {
      const newQuestions = questionElements().slice(baselineQuestionCount);
      if (newQuestions.some((q) => composerTextMatches(questionText(q), payload.text))) return true;
      try {
        const fresh = findInput();
        const cleared = !readInputText(fresh).trim();
        return cleared && (newQuestions.length > 0 || responseCount() > baselineCount || Boolean(findCancelButton()) || answerStatusBusy());
      } catch {
        return responseCount() > baselineCount || Boolean(findCancelButton());
      }
    },
    retry: () => {
      try {
        const fresh = findInput();
        if (!composerTextMatches(readInputText(fresh), payload.text)) return;
        triggerSubmit(fresh);
      } catch { /* ignore */ }
    }
  });
  await confirmResponseBaseline(operationId);
  startMonitor(operationId, generation, baselineCount);
}

function startMonitor(operationId: string, generation: number, baselineCount: number): void {
  void monitorResponse(operationId, generation, baselineCount).catch((error: unknown) => {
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
