import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { PROVIDERS, providerById } from '../shared/providers';
import { BUILTIN_EXPERT_PRESETS, DEFAULT_STATE, STORAGE_KEY, createConversationSession, loadState, normalizeLoadedState } from '../shared/storage';
import { buildExpertPresetTransferFile, mergeExpertPresets, parseExpertPresetTransferFile, replaceExpertPresets } from './expert-transfer';
import { CLOUD_CONFIG_STORAGE_KEY, CLOUD_SECRET_SESSION_KEY, uploadExpertPresetsJson, downloadExpertPresetsJson, parseQiniuEndpoint } from './qiniu-presets';
import type { QiniuCloudConfig } from './qiniu-presets';
import { debateRoleLabel, resolveDebateRole } from '../background/orchestrator';
import { humanVisibleEvents } from '../game/werewolf/context';
import { ROLE_LABELS } from '../game/werewolf/rules';
import type { WerewolfActionType, WerewolfGameSession, WerewolfPendingHumanAction, WerewolfSetupSettings } from '../game/werewolf/types';
import { clocktowerRoleById, TROUBLE_BREWING_ROLES } from '../game/clocktower/scripts';
import { clocktowerPhaseGuide } from '../game/clocktower/phase-guide';
import { clocktowerViewerEvents } from '../game/clocktower/context';
import { publiclyAlive } from '../game/clocktower/core';
import type {
  ClocktowerActionType,
  ClocktowerGameSession,
  ClocktowerPendingHumanAction,
  ClocktowerRoleId,
  ClocktowerSetupSettings
} from '../game/clocktower/types';
import type { UndercoverActionType, UndercoverGameSession, UndercoverSetupSettings } from '../game/undercover/types';
import type { SoupGameSession, SoupSetupSettings } from '../game/soup/types';
import type { LeaderboardGameFilter } from '../shared/leaderboard';
import { renderLeaderboardView } from './leaderboard-view';
import {
  renderSoupGameView,
  renderUndercoverGameView,
  soupGameToMarkdown,
  soupStatusLabel,
  undercoverGameToMarkdown,
  undercoverStatusLabel
} from './extra-games-view';
import type {
  AttachmentPayload,
  ChatMessage,
  CheckpointMode,
  ComposerPayload,
  ConversationMode,
  ConversationSession,
  DebateRole,
  ExpertAssignmentSnapshot,
  ExpertPreset,
  GameSubMode,
  Mode,
  PersistedState,
  ProviderId,
  RoundtableStyle,
  SequentialMode
} from '../shared/types';

marked.use({ gfm: true, breaks: true });

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const messagesEl = el<HTMLElement>('messages');
const messageInput = el<HTMLTextAreaElement>('messageInput');
const fileInput = el<HTMLInputElement>('fileInput');
const attachmentTray = el<HTMLElement>('attachmentTray');
const qaSendButton = el<HTMLButtonElement>('qaSendButton');
const roundActionButton = el<HTMLButtonElement>('roundActionButton');
const roundRange = el<HTMLInputElement>('roundRange');
const roundNumber = el<HTMLInputElement>('roundNumber');
const roundControls = el<HTMLElement>('roundControls');
const roundtableStatus = el<HTMLElement>('roundtableStatus');

const ICON_EDIT = '<svg width="20" height="20" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M7 42H43" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 26.7199V34H18.3172L39 13.3081L31.6951 6L11 26.7199Z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
const ICON_DELETE = '<svg width="20" height="20" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M9 10V44H39V10H9Z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M20 20V33M28 20V33" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 10H44" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 10L19.289 4H28.7771L32 10H16Z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
const ICON_EXPORT = '<svg width="20" height="20" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M42 27C42 33 38 43 24 43C10 43 6 33 6 27" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M24.0078 5.10059V33.0001" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 17L24 5L36 17" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let state: PersistedState = structuredClone(DEFAULT_STATE);
let uiBaseline: PersistedState = structuredClone(DEFAULT_STATE);
let draftAttachments: AttachmentPayload[] = [];
const liveStreamText = new Map<string, string>();
let editingExpertId: string | null = null;
let clocktowerSelectedTargets: number[] = [];
let leaderboardFilter: LeaderboardGameFilter = 'all';
let forceNextScrollBottom = true;

type ProviderAvailabilityState = 'unknown' | 'ready' | 'error';
interface ProviderAvailability {
  state: ProviderAvailabilityState;
  connected: boolean;
  reason?: string;
}
const providerAvailability = new Map<ProviderId, ProviderAvailability>();

function isNearBottom(): boolean {
  if (messagesEl.scrollHeight <= messagesEl.clientHeight + 20) return true;
  return messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 110;
}

function maybeScrollBottom(wasNearBottom: boolean): void {
  const shouldScroll = forceNextScrollBottom || wasNearBottom;
  forceNextScrollBottom = false;
  if (shouldScroll) {
    requestAnimationFrame(() => { messagesEl.scrollTop = messagesEl.scrollHeight; });
  }
}

async function saveState(nextState: PersistedState): Promise<void> {
  const baseline = uiBaseline;
  const changed = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);
  const settings: Partial<PersistedState['settings']> = {};
  for (const key of [
    'replyAccelerationMode',
    'spectatorGodView',
    'qaProviders',
    'qaPresetByProvider',
    'roundtableProviders',
    'werewolfProviders',
    'clocktowerProviders',
    'undercoverProviders',
    'soupHostProvider',
    'soupProviders',
    'expertPresetByProvider'
  ] as const) {
    if (changed(nextState.settings[key], baseline.settings[key])) Object.assign(settings, { [key]: nextState.settings[key] });
  }
  const sessions = nextState.conversations.flatMap<{
    id: string;
    created?: ConversationSession;
    addedMessages?: ChatMessage[];
    rounds?: number;
    roundtableStyle?: RoundtableStyle;
    debateRoles?: ConversationSession['debateRoles'];
    checkpointMode?: CheckpointMode;
    qaPresetAssignments?: ConversationSession['qaPresetAssignments'];
    expertAssignments?: ConversationSession['expertAssignments'];
    title?: string;
  }>((session) => {
    const previous = baseline.conversations.find((item) => item.id === session.id);
    if (!previous) return [{ id: session.id, created: structuredClone(session) }];
    const addedMessages = session.messages.filter((message) => message.role === 'user' && !previous.messages.some((item) => item.id === message.id));
    const update = {
      id: session.id,
      addedMessages,
      ...(session.rounds !== previous.rounds ? { rounds: session.rounds } : {}),
      ...(session.roundtableStyle !== previous.roundtableStyle ? { roundtableStyle: session.roundtableStyle } : {}),
      ...(changed(session.debateRoles, previous.debateRoles) ? { debateRoles: session.debateRoles } : {}),
      ...(session.checkpointMode !== previous.checkpointMode ? { checkpointMode: session.checkpointMode } : {}),
      ...(session.title !== previous.title ? { title: session.title } : {}),
      ...(changed(session.expertAssignments, previous.expertAssignments) ? { expertAssignments: session.expertAssignments } : {}),
      ...(changed(session.qaPresetAssignments, previous.qaPresetAssignments) ? { qaPresetAssignments: session.qaPresetAssignments } : {})
    };
    return addedMessages.length || Object.keys(update).length > 2 ? [update] : [];
  });
  const patch = {
    ...(nextState.activeMode !== baseline.activeMode ? { activeMode: nextState.activeMode } : {}),
    ...(nextState.lastGameMode !== baseline.lastGameMode ? { lastGameMode: nextState.lastGameMode } : {}),
    ...(changed(nextState.activeConversationIds, baseline.activeConversationIds) ? { activeConversationIds: nextState.activeConversationIds } : {}),
    ...(Object.keys(settings).length ? { settings } : {}),
    ...(changed(nextState.expertPresets, baseline.expertPresets) ? { expertPresets: nextState.expertPresets } : {}),
    sessions,
    deletedSessionIds: baseline.conversations.filter((session) => !nextState.conversations.some((item) => item.id === session.id)).map((session) => session.id)
  };
  uiBaseline = structuredClone(nextState);
  try { await runtimeMessage({ type: 'APPLY_UI_PATCH', patch }); }
  catch (error) { await refreshStateFromStorage(); throw error; }
}

function id(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function isSequentialMode(mode: Mode): mode is SequentialMode {
  return mode === 'roundtable' || mode === 'expert';
}

function isGameSubMode(mode: Mode): mode is GameSubMode {
  return mode === 'werewolf' || mode === 'clocktower' || mode === 'undercover' || mode === 'soup' || mode === 'leaderboard';
}

function isConversationMode(mode: Mode): mode is ConversationMode {
  return mode === 'qa' || mode === 'roundtable' || mode === 'expert';
}

function isActiveConversation(session: ConversationSession): boolean {
  return isConversationMode(state.activeMode) && state.activeConversationIds[state.activeMode] === session.id;
}

function modeLabel(mode: Mode): string {
  const map: Record<Mode, string> = {
    qa: 'AI 对话',
    roundtable: 'AI 圆桌',
    expert: '专家团',
    werewolf: '狼人杀',
    clocktower: '迷雾议会',
    undercover: '谁是卧底',
    soup: 'AI 海龟汤',
    leaderboard: '战绩榜'
  };
  return map[mode] ?? mode;
}

function providersForMode(mode: ConversationMode): ProviderId[] {
  return mode === 'qa' ? state.settings.qaProviders : state.settings.roundtableProviders;
}

function sessionById(sessionId: string): ConversationSession | undefined {
  return state.conversations.find((session) => session.id === sessionId);
}

function capturePresetAssignments(presetByProvider: Partial<Record<ProviderId, string>>): Partial<Record<ProviderId, ExpertAssignmentSnapshot>> {
  const result: Partial<Record<ProviderId, ExpertAssignmentSnapshot>> = {};
  for (const provider of PROVIDERS) {
    const presetId = presetByProvider[provider.id];
    const preset = presetId ? state.expertPresets.find((item) => item.id === presetId) : undefined;
    if (preset) result[provider.id] = { presetId: preset.id, name: preset.name, prompt: preset.prompt };
  }
  return result;
}

function captureExpertAssignments(): Partial<Record<ProviderId, ExpertAssignmentSnapshot>> {
  return capturePresetAssignments(state.settings.expertPresetByProvider);
}

function createSession(mode: ConversationMode): ConversationSession {
  const session = createConversationSession(mode);
  if (mode === 'expert') session.expertAssignments = captureExpertAssignments();
  state.conversations.push(session);
  state.activeConversationIds[mode] = session.id;
  return session;
}

function ensureActiveSession(mode: ConversationMode): ConversationSession {
  const activeId = state.activeConversationIds[mode];
  const active = activeId ? sessionById(activeId) : undefined;
  if (active && active.mode === mode) return active;
  const latest = [...state.conversations].filter((session) => session.mode === mode).sort((a, b) => b.updatedAt - a.updatedAt)[0];
  if (latest) {
    state.activeConversationIds[mode] = latest.id;
    return latest;
  }
  return createSession(mode);
}

function activeSession(): ConversationSession {
  if (!isConversationMode(state.activeMode)) throw new Error('游戏模式不使用普通会话 Session');
  return ensureActiveSession(state.activeMode);
}

function activeWerewolfGame(): WerewolfGameSession | undefined {
  return state.activeWerewolfGameId ? state.werewolfGames.find((game) => game.id === state.activeWerewolfGameId) : undefined;
}

function activeClocktowerGame(): ClocktowerGameSession | undefined {
  return state.activeClocktowerGameId ? state.clocktowerGames.find((game) => game.id === state.activeClocktowerGameId) : undefined;
}

function activeUndercoverGame(): UndercoverGameSession | undefined {
  return state.activeUndercoverGameId ? state.undercoverGames.find((game) => game.id === state.activeUndercoverGameId) : undefined;
}

function activeSoupGame(): SoupGameSession | undefined {
  return state.activeSoupGameId ? state.soupGames.find((game) => game.id === state.activeSoupGameId) : undefined;
}

function deriveTitle(payload: ComposerPayload): string {
  const text = payload.text.replace(/\s+/g, ' ').trim();
  if (text) return text.length > 30 ? `${text.slice(0, 30)}…` : text;
  return payload.attachments[0]?.name || '新会话';
}

function touchSession(session: ConversationSession): void {
  session.updatedAt = Date.now();
}

function providerLabel(provider?: ProviderId): string {
  return provider ? providerById[provider].label : '系统';
}

function providerIconUrl(provider: ProviderId): string {
  return chrome.runtime.getURL(`LOGO/${providerById[provider]?.iconFile ?? `${provider}.png`}`);
}

function providerDisplayLabel(session: ConversationSession, provider?: ProviderId): string {
  if (!provider) return '系统';
  if (session.mode === 'expert') {
    const expert = session.expertAssignments?.[provider];
    if (expert?.name) return `${providerLabel(provider)} · ${expert.name}`;
  }
  if (session.mode === 'roundtable' && session.roundtableStyle === 'debate') {
    const roster = session.execution?.providers ?? state.settings.roundtableProviders;
    const role = resolveDebateRole(session, provider, roster);
    return `${providerLabel(provider)} · ${debateRoleLabel(role)}`;
  }
  return providerLabel(provider);
}

function renderMarkdown(text: string): string {
  const rendered = marked.parse(text || '') as string;
  return DOMPurify.sanitize(rendered, { USE_PROFILES: { html: true } });
}

function decorateRenderedMarkdown(container: HTMLElement): void {
  container.querySelectorAll('a').forEach((anchor) => {
    anchor.setAttribute('target', '_blank');
    anchor.setAttribute('rel', 'noreferrer noopener');
  });
  container.querySelectorAll('table').forEach((table) => {
    if (table.parentElement?.classList.contains('table-scroll')) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    table.parentNode?.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  });
}

function createReplyActions(text: string): HTMLElement {
  const actions = document.createElement('div');
  actions.className = 'reply-actions';
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'reply-copy-button';
  copy.title = '复制回复';
  copy.setAttribute('aria-label', '复制回复');
  copy.innerHTML = '<svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M13 12.4316V7.8125C13 6.2592 14.2592 5 15.8125 5H40.1875C41.7408 5 43 6.2592 43 7.8125V32.1875C43 33.7408 41.7408 35 40.1875 35H35.5163" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M32.1875 13H7.8125C6.2592 13 5 14.2592 5 15.8125V40.1875C5 41.7408 6.2592 43 7.8125 43H32.1875C33.7408 43 35 41.7408 35 40.1875V15.8125C35 14.2592 33.7408 13 32.1875 13Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
  copy.addEventListener('click', async () => {
    copy.disabled = true;
    try {
      await navigator.clipboard.writeText(text);
      showComposerError('已复制回复');
    } catch {
      showComposerError('复制失败，请选中文字手动复制');
    } finally {
      copy.disabled = false;
    }
  });
  actions.append(copy);
  return actions;
}

function createSpectatorToggle(hasHuman: boolean, ended: boolean): HTMLElement | null {
  if (hasHuman || ended) return null;
  const btn = document.createElement('button');
  btn.type = 'button';
  const on = Boolean(state.settings.spectatorGodView);
  btn.className = `spectator-toggle-btn ${on ? 'active' : ''}`;
  btn.textContent = on ? '👁 上帝视角（开）' : '🎭 悬念视角';
  btn.title = '纯 AI 局可实时切换是否查看隐藏身份、夜谈与汤底';
  btn.addEventListener('click', async () => {
    state.settings.spectatorGodView = !state.settings.spectatorGodView;
    renderMode();
    await saveState(state);
  });
  return btn;
}

function werewolfPhaseLabel(game: WerewolfGameSession): string {
  const labels: Partial<Record<WerewolfGameSession['phase'], string>> = {
    setup: '等待开始',
    night_start: `第 ${game.day} 夜`,
    wolf_discussion: '狼人夜谈',
    wolf_vote: '狼人刀人投票',
    wolf_tiebreak_discussion: '狼人决胜讨论',
    wolf_tiebreak_vote: '狼人决胜投票',
    seer_action: '预言家行动',
    witch_action: '女巫行动',
    night_resolution: '夜间结算',
    dawn: `第 ${game.day} 天天亮`,
    death_trigger: '死亡结算',
    last_word: '遗言',
    day_speech: `第 ${game.day} 天发言`,
    day_vote: '白天投票',
    day_tiebreak_vote: '平票重投',
    exile_resolution: '放逐结算',
    win_check: '胜负检查',
    ended: '游戏结束'
  };
  return labels[game.phase] ?? game.phase;
}

function werewolfStatusLabel(game: WerewolfGameSession): string {
  if (game.status === 'paused') return game.lastError ? `已中断 · ${game.lastError}` : '已中断，可继续';
  if (game.status === 'error') return game.lastError ? `异常 · ${game.lastError}` : '异常，等待处理';
  if (game.status === 'waiting_human') return `等待你的行动 · ${werewolfPhaseLabel(game)}`;
  if (game.status === 'ended') return `${game.winner === 'wolf' ? '狼人阵营' : '好人阵营'}获胜`;
  if (game.status === 'running') return werewolfPhaseLabel(game);
  return '待开始';
}

function werewolfProgressLabel(game: WerewolfGameSession): string {
  const pending = game.pendingTurn ?? game.pendingParallelTurns?.[0];
  const kindLabels: Partial<Record<NonNullable<typeof pending>['kind'], string>> = {
    wolf_discussion: '狼人讨论中…',
    kill: '狼人刀人中…',
    check: '预言家验人中…',
    witch: '女巫决定中…',
    shoot: '猎人行动中…',
    speech: '白天发言中…',
    vote: '投票处理中…',
    last_word: '遗言进行中…'
  };
  if (pending?.kind && kindLabels[pending.kind]) return kindLabels[pending.kind]!;
  return werewolfPhaseLabel(game);
}

function werewolfHumanPlayer(game: WerewolfGameSession) {
  return game.players.find((player) => player.controller === 'human');
}

function werewolfPhaseLabelForHuman(game: WerewolfGameSession): string {
  const human = werewolfHumanPlayer(game);
  if (!human && state.settings.spectatorGodView) return werewolfPhaseLabel(game);
  if (game.phase.startsWith('wolf_')) return human?.role === 'wolf' ? werewolfPhaseLabel(game) : `第 ${game.day} 夜 · 夜间行动`;
  if (game.phase === 'seer_action') return human?.role === 'seer' ? werewolfPhaseLabel(game) : `第 ${game.day} 夜 · 夜间行动`;
  if (game.phase === 'witch_action') return human?.role === 'witch' ? werewolfPhaseLabel(game) : `第 ${game.day} 夜 · 夜间行动`;
  return werewolfPhaseLabel(game);
}

function canRevealPendingWerewolfActor(game: WerewolfGameSession): boolean {
  const pending = game.pendingTurn;
  if (!pending) return false;
  if (!werewolfHumanPlayer(game) && state.settings.spectatorGodView) return true;
  if (pending.kind === 'speech' || pending.kind === 'last_word') return true;
  return pending.kind === 'wolf_discussion' && werewolfHumanPlayer(game)?.role === 'wolf';
}

function humanTextTurn(pending?: WerewolfPendingHumanAction): boolean {
  return Boolean(pending && ['speech', 'wolf_discussion', 'last_word'].includes(pending.kind));
}

function actionLabel(action: WerewolfActionType): string {
  const labels: Record<WerewolfActionType, string> = {
    vote: '投票',
    kill: '刀人',
    check: '查验',
    save: '使用解药',
    poison: '使用毒药',
    shoot: '开枪',
    pass: '跳过',
    speech: '发言'
  };
  return labels[action];
}

async function submitWerewolfHumanAction(submission: { text?: string; actionType?: WerewolfActionType; targetSeat?: number }): Promise<void> {
  const game = activeWerewolfGame();
  if (!game?.pendingHumanAction) return;
  try {
    forceNextScrollBottom = true;
    await runtimeMessage({ type: 'SUBMIT_WEREWOLF_HUMAN_ACTION', gameId: game.id, submission });
    clearComposer();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

async function submitClocktowerHumanAction(submission: { text?: string; actionType?: ClocktowerActionType; targetSeat?: number; targetSeats?: number[] }): Promise<void> {
  const game = activeClocktowerGame();
  if (!game?.pendingHumanAction) return;
  try {
    forceNextScrollBottom = true;
    await runtimeMessage({ type: 'SUBMIT_CLOCKTOWER_HUMAN_ACTION', gameId: game.id, submission });
    clocktowerSelectedTargets = [];
    clearComposer();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

function renderHumanActionPanel(game: WerewolfGameSession, pending: WerewolfPendingHumanAction, dashboard: HTMLElement): void {
  if (humanTextTurn(pending)) return;
  const panel = document.createElement('div');
  panel.className = 'werewolf-human-actions';
  const intro = document.createElement('div');
  intro.style.width = '100%';
  intro.style.fontSize = '11px';
  intro.style.color = 'var(--muted)';
  intro.textContent = pending.kind === 'vote'
    ? '请选择投票目标。全部完成后统一公布票型明细。'
    : `轮到你行动 · ${werewolfPhaseLabelForHuman(game)}`;
  panel.append(intro);

  for (const action of pending.expectedActions) {
    if (action === 'pass') {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'werewolf-target-button';
      button.textContent = actionLabel(action);
      button.addEventListener('click', () => void submitWerewolfHumanAction({ actionType: action }));
      panel.append(button);
      continue;
    }
    let targets = pending.allowedTargets;
    if (action === 'save') targets = game.night.wolfTarget ? [game.night.wolfTarget] : [];
    for (const target of targets) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'werewolf-target-button';
      button.textContent = `${actionLabel(action)} ${target}号`;
      button.addEventListener('click', () => void submitWerewolfHumanAction({ actionType: action, targetSeat: target }));
      panel.append(button);
    }
  }
  dashboard.append(panel);
}

function renderWerewolfSetup(): void {
  messagesEl.replaceChildren();
  const card = document.createElement('section');
  card.className = 'werewolf-setup-card';
  const icon = document.createElement('img');
  icon.src = chrome.runtime.getURL('SVG/狼人杀.svg');
  icon.alt = '';
  const title = document.createElement('h3');
  title.textContent = 'AI 狼人杀';
  const setup = state.werewolfSetup;
  const neededAi = setup.playerCount - (setup.includeHuman ? 1 : 0);
  const selected = state.settings.werewolfProviders.filter((provider) => providerById[provider]?.enabled);
  const body = document.createElement('p');
  body.textContent = `${setup.playerCount} 人局 · ${setup.includeHuman ? '你 + ' : ''}${neededAi} 个 AI 玩家。当前已选 ${selected.length} 个模型，取前 ${neededAi} 个。纯 AI 局支持实时切换「👁 上帝观战视角」。`;
  card.append(icon, title, body);
  messagesEl.append(card);
}

function renderWerewolfGame(game: WerewolfGameSession): void {
  const wasNearBottom = isNearBottom();
  messagesEl.replaceChildren();
  const dashboard = document.createElement('section');
  dashboard.className = 'werewolf-dashboard';

  const human = werewolfHumanPlayer(game);
  const godView = !human && Boolean(state.settings.spectatorGodView) && game.status !== 'ended';

  const hero = document.createElement('div');
  hero.className = 'werewolf-hero';
  const heroTitle = document.createElement('div');
  heroTitle.className = 'werewolf-hero-title';
  const title = document.createElement('span');
  title.textContent = game.title;
  const status = document.createElement('span');
  status.textContent = game.status === 'running' ? werewolfPhaseLabelForHuman(game) : werewolfStatusLabel(game);
  status.style.color = game.status === 'error' || game.status === 'paused' ? 'var(--danger)' : 'var(--muted)';
  status.style.fontSize = '10px';
  heroTitle.append(title, status);

  const sub = document.createElement('div');
  sub.className = 'werewolf-hero-sub';
  const subText = document.createElement('span');
  subText.textContent = `${game.rulesetSnapshot.name} · 第 ${game.day} 天 · ${werewolfPhaseLabelForHuman(game)}`;
  sub.append(subText);
  const specToggle = createSpectatorToggle(Boolean(human), game.status === 'ended');
  if (specToggle) sub.append(specToggle);
  hero.append(heroTitle, sub);
  dashboard.append(hero);

  if (human) {
    const privateCard = document.createElement('div');
    privateCard.className = 'werewolf-role-private';
    const wolfMates = human.role === 'wolf'
      ? game.players.filter((player) => player.role === 'wolf').map((player) => player.seat).join('、')
      : '';
    privateCard.textContent = `你是 ${human.seat}号 · ${ROLE_LABELS[human.role]} · ${human.faction === 'wolf' ? '狼人阵营' : '好人阵营'}。${wolfMates ? `狼人同伴：${wolfMates}号（含你）。` : ''}私密信息仅对你的视角显示。`;
    dashboard.append(privateCard);
  }

  const seats = document.createElement('div');
  seats.className = 'werewolf-seat-grid';
  for (const player of [...game.players].sort((a, b) => a.seat - b.seat)) {
    const seat = document.createElement('div');
    seat.className = `werewolf-seat ${player.lifeState} ${player.controller === 'human' ? 'human' : ''}`;
    if (player.providerId) {
      const avatar = document.createElement('img');
      avatar.src = providerIconUrl(player.providerId);
      avatar.alt = '';
      seat.append(avatar);
    } else {
      const humanAvatar = document.createElement('div');
      humanAvatar.textContent = '你';
      humanAvatar.style.fontWeight = '650';
      seat.append(humanAvatar);
    }
    const name = document.createElement('strong');
    name.textContent = `${player.seat}号 · ${player.controller === 'human' ? '你' : providerLabel(player.providerId)}`;
    const role = document.createElement('span');
    role.textContent = game.status === 'ended' || player.controller === 'human' || godView
      ? ROLE_LABELS[player.role]
      : player.lifeState === 'dead' ? '已出局' : '身份隐藏';
    seat.append(name, role);
    seats.append(seat);
  }
  dashboard.append(seats);

  const events = document.createElement('div');
  events.className = 'werewolf-events';
  for (const event of humanVisibleEvents(game, godView)) {
    if (!event.content || event.visibility.type === 'system') continue;
    const row = document.createElement('article');
    const author = event.authorSeat ? playerBySeatUi(game, event.authorSeat) : undefined;
    row.className = `werewolf-event ${event.visibility.type === 'wolf' ? 'wolf' : event.visibility.type === 'private' ? 'private' : ''} ${author?.providerId ? providerById[author.providerId].colorClass : ''}`;
    const meta = document.createElement('div');
    meta.className = 'werewolf-event-meta';
    meta.textContent = event.authorSeat
      ? `${event.authorSeat}号 · ${author?.controller === 'human' ? '你' : providerLabel(author?.providerId)}${event.visibility.type === 'wolf' ? '（狼人夜谈）' : event.visibility.type === 'private' ? '（私密记录）' : ''}`
      : event.visibility.type === 'wolf' ? '狼人频道' : event.visibility.type === 'private' ? '私密信息' : '主持人';
    const body = document.createElement('div');
    body.className = 'werewolf-event-body';
    body.innerHTML = renderMarkdown(event.content);
    decorateRenderedMarkdown(body);
    row.append(meta, body);
    if (author?.controller === 'ai') row.append(createReplyActions(event.content));
    events.append(row);
  }
  dashboard.append(events);

  if (game.pendingTurn || game.pendingParallelTurns?.length) {
    const thinking = document.createElement('div');
    thinking.className = 'werewolf-thinking';
    const parallelTurns = game.pendingParallelTurns ?? [];
    const current = game.pendingTurn ?? parallelTurns[0];
    const anyStreaming = Boolean(game.pendingTurn?.responseStartedAt || parallelTurns.some((t) => t.responseStartedAt));
    const allPreparing = !game.pendingTurn
      ? parallelTurns.length > 0 && parallelTurns.every((t) => t.phase === 'preparing')
      : game.pendingTurn.phase === 'preparing';
    const progress = allPreparing ? '正在发送指令'
      : anyStreaming ? '已收到回复，等待生成完成' : current?.submissionUnconfirmedAt ? '发送未获确认，持续监听网页回复' : '已发送，等待网页回复';
    if (game.phase === 'day_vote' || game.phase === 'day_tiebreak_vote') {
      const count = parallelTurns.length || (current ? 1 : 0);
      const actorsText = godView && parallelTurns.length
        ? `（${parallelTurns.map((t) => `${t.seat}号·${providerLabel(t.provider)}`).join('、')}）`
        : godView && current
          ? `（当前 ${current.seat}号 · ${providerLabel(current.provider)}）`
          : '';
      thinking.textContent = `${count > 1 ? `并发投票进行中（${count} 位 AI 同时投票中）…` : '投票处理中…'}${actorsText} · ${progress}`;
    } else {
      thinking.textContent = (canRevealPendingWerewolfActor(game) && game.pendingTurn
        ? `${game.pendingTurn.seat}号 · ${providerLabel(game.pendingTurn.provider)} 正在思考…`
        : werewolfProgressLabel(game)) + ` · ${progress}`;
    }
    dashboard.append(thinking);
  }
  if ((game.status === 'paused' || game.status === 'error') && game.lastError) {
    const failure = document.createElement('div');
    failure.className = 'werewolf-thinking';
    failure.style.color = 'var(--danger)';
    const privatePhase = !godView && (game.phase.startsWith('wolf_') || game.phase.startsWith('night_') || game.phase === 'seer_action' || game.phase === 'witch_action');
    failure.textContent = privatePhase ? privateGameErrorSummary(game.lastError) : game.lastError;
    dashboard.append(failure);
  }
  if (game.pendingHumanAction) renderHumanActionPanel(game, game.pendingHumanAction, dashboard);
  messagesEl.append(dashboard);
  maybeScrollBottom(wasNearBottom);
}

function playerBySeatUi(game: WerewolfGameSession, seat: number) {
  return game.players.find((player) => player.seat === seat);
}

function renderWerewolf(): void {
  const game = activeWerewolfGame();
  if (!game) renderWerewolfSetup();
  else renderWerewolfGame(game);
}

function clocktowerPhaseLabel(game: ClocktowerGameSession): string {
  const labels: Partial<Record<ClocktowerGameSession['phase'], string>> = {
    setup: '等待开始',
    first_night: '第一夜',
    other_night: `第 ${game.day} 夜`,
    dawn: `第 ${game.day} 天天亮`,
    day_whispers: '白天·可选私聊',
    day_discussion: '公开讨论',
    nomination: '提名阶段',
    accusation: '指控',
    defense: '辩护',
    vote: '公开投票',
    execution: '处决结算',
    day_end: '白天结束',
    ended: '游戏结束'
  };
  return labels[game.phase] ?? game.phase;
}

function clocktowerStatusLabel(game: ClocktowerGameSession): string {
  if (game.status === 'ended') return game.winner ? `${game.winner === 'good' ? '善良' : '邪恶'}胜利` : '已结束';
  if (game.status === 'paused') return '已中断';
  if (game.status === 'error') return '异常暂停';
  if (game.status === 'waiting_human') return '等待你的行动';
  return clocktowerPhaseLabel(game);
}

function clocktowerHumanPlayer(game: ClocktowerGameSession) {
  return game.players.find((player) => player.controller === 'human');
}

function clocktowerHumanTextTurn(pending?: ClocktowerPendingHumanAction): boolean {
  if (!pending) return false;
  return pending.expectedActions.length === 0 || pending.kind === 'whisper';
}

function renderClocktowerScript(): void {
  const body = el<HTMLElement>('clocktowerScriptBody');
  body.replaceChildren();
  const groups: Array<[string, ClocktowerRoleId[]]> = [
    ['镇民 · Townsfolk', TROUBLE_BREWING_ROLES.filter((role) => role.type === 'townsfolk').map((role) => role.id)],
    ['外来者 · Outsiders', TROUBLE_BREWING_ROLES.filter((role) => role.type === 'outsider').map((role) => role.id)],
    ['爪牙 · Minions', TROUBLE_BREWING_ROLES.filter((role) => role.type === 'minion').map((role) => role.id)],
    ['恶魔 · Demon', TROUBLE_BREWING_ROLES.filter((role) => role.type === 'demon').map((role) => role.id)]
  ];
  for (const [label, ids] of groups) {
    const section = document.createElement('section');
    section.className = 'clocktower-script-group';
    const heading = document.createElement('h3');
    heading.textContent = label;
    const grid = document.createElement('div');
    grid.className = 'clocktower-script-grid';
    for (const roleId of ids) {
      const role = clocktowerRoleById[roleId];
      const row = document.createElement('div');
      row.className = `clocktower-role-row ${role.type}`;
      const bar = document.createElement('span');
      bar.className = 'clocktower-role-bar';
      const content = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'clocktower-role-name';
      const title = document.createElement('span');
      title.textContent = role.name;
      const timing = document.createElement('span');
      timing.className = 'clocktower-role-timing';
      timing.textContent = role.timing;
      name.append(title, timing);
      const description = document.createElement('div');
      description.className = 'clocktower-role-description';
      description.textContent = role.publicDescription;
      content.append(name, description);
      row.append(bar, content);
      grid.append(row);
    }
    section.append(heading, grid);
    body.append(section);
  }
}

function renderClocktowerSetup(): void {
  messagesEl.replaceChildren();
  const card = document.createElement('section');
  card.className = 'werewolf-setup-card';
  const icon = document.createElement('img');
  icon.src = chrome.runtime.getURL('SVG/迷雾议会.svg');
  icon.alt = '';
  const title = document.createElement('h3');
  title.textContent = 'AI 迷雾议会';
  const setup = state.clocktowerSetup;
  const neededAi = setup.playerCount - (setup.includeHuman ? 1 : 0);
  const selected = state.settings.clocktowerProviders.filter((provider) => providerById[provider]?.enabled);
  const body = document.createElement('p');
  body.textContent = `${setup.playerCount} 人 · 经典身份剧本 · ${setup.setupMode === 'curated' ? '推荐阵容' : '随机合法阵容'} · ${setup.includeHuman ? '你 + ' : ''}${neededAi} 个 AI 玩家（已选 ${selected.length} 个模型）。纯 AI 局可开启上帝视角实时查看魔典与私聊。`;
  card.append(icon, title, body);
  messagesEl.append(card);
}

function renderClocktowerHumanActionPanel(game: ClocktowerGameSession, pending: ClocktowerPendingHumanAction, dashboard: HTMLElement): void {
  const panel = document.createElement('div');
  panel.className = 'clocktower-human-actions';
  const intro = document.createElement('div');
  intro.style.width = '100%';
  intro.style.fontSize = '11px';
  intro.style.color = 'var(--muted)';
  intro.textContent = pending.prompt.includes('[CURRENT TURN]') ? `轮到你行动 · ${clocktowerPhaseLabel(game)}` : pending.prompt;
  panel.append(intro);
  const guide = clocktowerPhaseGuide(game.phase, pending);
  if (guide) {
    const explanation = document.createElement('p');
    explanation.className = 'clocktower-phase-guide';
    explanation.style.fontSize = '11px';
    explanation.style.color = 'var(--muted)';
    explanation.style.width = '100%';
    explanation.textContent = guide;
    panel.append(explanation);
  }

  const submitDirect = (actionType: ClocktowerActionType, targetSeats?: number[]) => void submitClocktowerHumanAction({ actionType, targetSeats });
  if (pending.expectedActions.includes('vote_yes')) {
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.className = 'clocktower-target-button';
    yes.textContent = '投票';
    yes.addEventListener('click', () => submitDirect('vote_yes'));
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'clocktower-target-button';
    no.textContent = '不投';
    no.addEventListener('click', () => submitDirect('vote_no'));
    panel.append(yes, no);
  }

  const targetAction = pending.expectedActions.find((action) => ['choose_player', 'choose_players', 'nominate', 'slay'].includes(action));
  if (targetAction) {
    if (targetAction === 'choose_players') {
      for (const target of pending.allowedTargets) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `clocktower-target-button ${clocktowerSelectedTargets.includes(target) ? 'active' : ''}`;
        button.textContent = `${target}号`;
        button.addEventListener('click', () => {
          if (clocktowerSelectedTargets.includes(target)) clocktowerSelectedTargets = clocktowerSelectedTargets.filter((seat) => seat !== target);
          else if (clocktowerSelectedTargets.length < pending.maxTargets) clocktowerSelectedTargets = [...clocktowerSelectedTargets, target];
          renderMode();
        });
        panel.append(button);
      }
      const submit = document.createElement('button');
      submit.type = 'button';
      submit.className = 'primary-button';
      submit.textContent = '确认';
      submit.disabled = clocktowerSelectedTargets.length < pending.minTargets || clocktowerSelectedTargets.length > pending.maxTargets;
      submit.addEventListener('click', () => submitDirect('choose_players', [...clocktowerSelectedTargets]));
      panel.append(submit);
    } else {
      for (const target of pending.allowedTargets) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'clocktower-target-button';
        button.textContent = `${targetAction === 'nominate' ? '提名 ' : targetAction === 'slay' ? '发动技能 ' : '选择 '}${target}号`;
        button.addEventListener('click', () => submitDirect(targetAction, [target]));
        panel.append(button);
      }
    }
  }
  if (pending.expectedActions.includes('pass')) {
    const pass = document.createElement('button');
    pass.type = 'button';
    pass.className = 'clocktower-target-button';
    pass.textContent = pending.kind === 'whisper' ? '跳过私聊（继续白天）' : '跳过';
    pass.addEventListener('click', () => submitDirect('pass'));
    panel.append(pass);
  }
  if (pending.kind === 'whisper' && pending.expectedActions.includes('whisper')) {
    const hint = document.createElement('div');
    hint.style.width = '100%';
    hint.style.fontSize = '10px';
    hint.style.color = 'var(--muted)';
    hint.textContent = '可选：先输入仅对双方可见的内容，再选一名私聊对象并点击提交；跳过则进入后续流程。';
    panel.append(hint);
    for (const target of pending.allowedTargets) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `clocktower-target-button ${clocktowerSelectedTargets[0] === target ? 'active' : ''}`;
      button.textContent = `${target}号`;
      button.addEventListener('click', () => { clocktowerSelectedTargets = [target]; renderMode(); });
      panel.append(button);
    }
  }
  dashboard.append(panel);
}

function renderClocktowerGame(game: ClocktowerGameSession): void {
  const wasNearBottom = isNearBottom();
  messagesEl.replaceChildren();
  const dashboard = document.createElement('section');
  dashboard.className = 'werewolf-dashboard';

  const human = clocktowerHumanPlayer(game);
  const godView = !human && Boolean(state.settings.spectatorGodView) && game.status !== 'ended';

  const hero = document.createElement('div');
  hero.className = 'werewolf-hero';
  const heroTitle = document.createElement('div');
  heroTitle.className = 'werewolf-hero-title';
  const title = document.createElement('span');
  title.textContent = game.title;
  const status = document.createElement('span');
  status.textContent = clocktowerStatusLabel(game);
  status.style.color = game.status === 'error' || game.status === 'paused' ? 'var(--danger)' : 'var(--muted)';
  status.style.fontSize = '10px';
  heroTitle.append(title, status);

  const sub = document.createElement('div');
  sub.className = 'werewolf-hero-sub';
  const subText = document.createElement('span');
  subText.textContent = `经典身份剧本 · ${game.rulesetSnapshot.playerCount} 人 · 第 ${game.day} 天 · ${clocktowerPhaseLabel(game)}`;
  sub.append(subText);
  const specToggle = createSpectatorToggle(Boolean(human), game.status === 'ended');
  if (specToggle) sub.append(specToggle);
  hero.append(heroTitle, sub);
  dashboard.append(hero);

  if (human) {
    const card = document.createElement('div');
    card.className = 'clocktower-private-card';
    const perceived = clocktowerRoleById[human.perceivedCharacter];
    let extra = '';
    if (!game.rulesetSnapshot.teensyvilleEvilInfo && human.alignment === 'evil') {
      if (human.trueCharacter === 'imp') {
        const minions = game.players.filter((player) => clocktowerRoleById[player.trueCharacter].type === 'minion').map((player) => `${player.seat}号`).join('、');
        extra = ` 爪牙：${minions || '无'}；安全伪装：${game.demonBluffs.map((role) => clocktowerRoleById[role].name).join('、')}。`;
      } else {
        const demon = game.players.find((player) => player.trueCharacter === 'imp');
        const fellowMinions = game.players.filter((p) => clocktowerRoleById[p.trueCharacter].type === 'minion' && p.seat !== human.seat).map((p) => `${p.seat}号`).join('、');
        extra = ` 恶魔：${demon?.seat ?? '?'}号${fellowMinions ? `；同伴爪牙：${fellowMinions}` : ''}。`;
      }
    }
    card.textContent = `你是 ${human.seat}号 · ${perceived.name} · ${human.alignment === 'good' ? '善良' : '邪恶'}阵营。能力：${perceived.publicDescription}${extra}`;
    dashboard.append(card);
  } else if (godView) {
    const grimoireCard = document.createElement('div');
    grimoireCard.className = 'clocktower-private-card';
    const bluffs = game.demonBluffs.length ? `恶魔伪装：${game.demonBluffs.map((r) => clocktowerRoleById[r].name).join('、')}` : '6人小局无恶魔伪装';
    const red = game.redHerringSeat ? ` · 红鲱鱼：${game.redHerringSeat}号` : '';
    grimoireCard.textContent = `【上帝魔典】${bluffs}${red}`;
    dashboard.append(grimoireCard);
  }

  const seats = document.createElement('div');
  seats.className = 'werewolf-seat-grid';
  for (const player of [...game.players].sort((a, b) => a.seat - b.seat)) {
    const publicAlive = publiclyAlive(game, player);
    const seat = document.createElement('div');
    seat.className = `werewolf-seat ${publicAlive ? '' : 'dead'} ${player.controller === 'human' ? 'human' : ''}`;
    if (player.providerId) {
      const avatar = document.createElement('img');
      avatar.src = providerIconUrl(player.providerId);
      avatar.alt = '';
      seat.append(avatar);
    } else {
      const humanAvatar = document.createElement('div');
      humanAvatar.textContent = '你';
      humanAvatar.style.fontWeight = '650';
      seat.append(humanAvatar);
    }
    const name = document.createElement('strong');
    name.textContent = `${player.seat}号 · ${player.controller === 'human' ? '你' : providerLabel(player.providerId)}`;
    const role = document.createElement('span');
    if (game.status === 'ended' || godView) {
      const trueName = clocktowerRoleById[player.trueCharacter].name;
      const drunkNote = player.trueCharacter === 'drunk' ? `(自认:${clocktowerRoleById[player.perceivedCharacter].name})` : '';
      const poisonNote = player.poisonedUntilDay !== undefined && player.poisonedUntilDay >= game.day ? '·中毒' : '';
      role.textContent = `${trueName}${drunkNote}${poisonNote}`;
    } else {
      role.textContent = player.controller === 'human' ? clocktowerRoleById[player.perceivedCharacter].name : publicAlive ? '身份隐藏' : '已死亡';
    }
    seat.append(name, role);
    if (!publicAlive) {
      const vote = document.createElement('span');
      vote.className = 'clocktower-dead-vote';
      vote.textContent = player.deadVoteAvailable ? '死者票可用' : '死者票已用';
      seat.append(vote);
    }
    seats.append(seat);
  }
  dashboard.append(seats);

  if (game.nominations.length) {
    const latest = game.nominations.filter((item) => item.day === game.day).at(-1);
    if (latest) {
      const nomination = document.createElement('div');
      nomination.className = 'clocktower-nomination';
      nomination.textContent = `今日最近提名：${latest.nominatorSeat}号 → ${latest.nomineeSeat}号 · ${latest.resolved ? `${latest.voteCount}票 / 门槛${latest.threshold}` : '进行中'}${game.aboutToDieSeat ? ` · 当前待处决：${game.aboutToDieSeat}号` : ''}`;
      dashboard.append(nomination);
    }
  }

  const events = document.createElement('div');
  events.className = 'werewolf-events';
  for (const event of clocktowerViewerEvents(game, godView)) {
    if (!event.content || event.type === 'phase') continue;
    const row = document.createElement('article');
    const author = event.authorSeat ? game.players.find((player) => player.seat === event.authorSeat) : undefined;
    const isPrivate = event.visibility.type === 'private' || event.visibility.type === 'storyteller';
    row.className = `werewolf-event ${isPrivate ? 'private' : ''} ${author?.providerId ? providerById[author.providerId].colorClass : ''}`;
    const meta = document.createElement('div');
    meta.className = 'werewolf-event-meta';
    const privSuffix = event.visibility.type === 'private'
      ? `（私密：${event.visibility.seats.map((s) => `${s}号`).join('↔')}）`
      : event.visibility.type === 'storyteller' ? '（魔典日志）' : '';
    meta.textContent = event.authorSeat
      ? `${event.authorSeat}号 · ${author?.controller === 'human' ? '你' : providerLabel(author?.providerId)}${privSuffix}`
      : isPrivate ? `说书人${privSuffix}` : '说书人';
    const body = document.createElement('div');
    body.className = 'werewolf-event-body';
    body.innerHTML = renderMarkdown(event.content);
    decorateRenderedMarkdown(body);
    row.append(meta, body);
    if (author?.controller === 'ai') row.append(createReplyActions(event.content));
    events.append(row);
  }
  dashboard.append(events);

  if (game.pendingTurn) {
    const thinking = document.createElement('div');
    thinking.className = 'werewolf-thinking';
    const hidden = (game.phase === 'first_night' || game.phase === 'other_night') && !godView;
    const progress = game.pendingTurn.phase === 'preparing' ? '正在发送指令'
      : game.pendingTurn.responseStartedAt ? '已收到回复，等待生成完成' : game.pendingTurn.submissionUnconfirmedAt ? '发送未获确认，持续监听网页回复' : '已发送，等待网页回复';
    thinking.textContent = (hidden ? '夜间行动处理中…' : `${game.pendingTurn.seat}号 · ${providerLabel(game.pendingTurn.provider)} 正在行动…`) + ` · ${progress}`;
    dashboard.append(thinking);
  }
  if ((game.status === 'paused' || game.status === 'error') && game.lastError) {
    const failure = document.createElement('div');
    failure.className = 'werewolf-thinking';
    failure.style.color = 'var(--danger)';
    failure.textContent = (game.phase === 'first_night' || game.phase === 'other_night') && !godView
      ? privateGameErrorSummary(game.lastError)
      : game.lastError;
    dashboard.append(failure);
  }
  if (game.pendingHumanAction) renderClocktowerHumanActionPanel(game, game.pendingHumanAction, dashboard);
  messagesEl.append(dashboard);
  maybeScrollBottom(wasNearBottom);
}

function renderClocktower(): void {
  const game = activeClocktowerGame();
  if (!game) renderClocktowerSetup();
  else renderClocktowerGame(game);
}

function renderUndercover(): void {
  const game = activeUndercoverGame();
  if (!game) {
    messagesEl.replaceChildren();
    const card = document.createElement('section');
    card.className = 'werewolf-setup-card';
    const title = document.createElement('h3');
    title.textContent = '🕵️ 谁是卧底';
    const setup = state.undercoverSetup;
    const needed = setup.playerCount - (setup.includeHuman ? 1 : 0);
    const body = document.createElement('p');
    body.textContent = `${setup.playerCount} 人局（${setup.playerCount <= 5 ? 1 : setup.undercoverCount} 卧底）· ${setup.includeHuman ? '你 + ' : ''}${needed} 个 AI 玩家。每名玩家只知道自己的词，不知道自己是平民还是卧底！节奏轻快，5 分钟一局。`;
    card.append(title, body);
    messagesEl.append(card);
    return;
  }
  const wasNearBottom = isNearBottom();
  renderUndercoverGameView(messagesEl, game, state, {
    providerLabel,
    providerIconUrl,
    renderMarkdown,
    decorateRenderedMarkdown,
    createReplyActions,
    createSpectatorToggle,
    privateGameErrorSummary
  }, (actionType, targetSeat) => {
    forceNextScrollBottom = true;
    void runtimeMessage({ type: 'SUBMIT_UNDERCOVER_HUMAN_ACTION', gameId: game.id, submission: { actionType, targetSeat } })
      .catch((err: Error) => showComposerError(err.message));
  });
  maybeScrollBottom(wasNearBottom);
}

function renderSoup(): void {
  const game = activeSoupGame();
  if (!game) {
    messagesEl.replaceChildren();
    const card = document.createElement('section');
    card.className = 'werewolf-setup-card';
    const title = document.createElement('h3');
    title.textContent = '🥣 AI 海龟汤（情境推理）';
    const setup = state.soupSetup;
    const needed = setup.detectiveCount - (setup.includeHuman ? 1 : 0);
    const hostId = state.settings.soupHostProvider;
    const puzzleLabel = setup.puzzleId === 'ai_host'
      ? `谜题：汤主现场原创（${setup.aiPuzzleDifficulty === 'easy' ? '简单' : setup.aiPuzzleDifficulty === 'hard' ? '烧脑' : '中等'}${setup.aiPuzzleTheme ? `·${setup.aiPuzzleTheme}` : ''}）`
      : '谜题：自定义';
    const body = document.createElement('p');
    body.textContent = `汤主：${providerLabel(hostId)} · ${puzzleLabel} · 侦探团：${setup.includeHuman ? '你 + ' : ''}${needed} 名 AI（限 ${setup.maxQuestions} 问）。侦探轮流提「是/不是」封闭问题，抽丝剥茧还原离奇故事背后的完整真相。`;
    card.append(title, body);
    messagesEl.append(card);
    return;
  }
  const wasNearBottom = isNearBottom();
  renderSoupGameView(messagesEl, game, state, {
    providerLabel,
    providerIconUrl,
    renderMarkdown,
    decorateRenderedMarkdown,
    createReplyActions,
    createSpectatorToggle,
    privateGameErrorSummary
  });
  maybeScrollBottom(wasNearBottom);
}

function updateStreamingBubbleInPlace(messageId: string, text: string): boolean {
  const row = [...messagesEl.children].find((item) =>
    (item as HTMLElement).dataset.messageId === messageId) as HTMLElement | undefined;
  if (!row || row.dataset.messageStatus !== 'streaming') return false;
  if (row.dataset.renderedText === text) return true;
  const bubble = row.querySelector<HTMLElement>('.message-bubble-content') ?? row.querySelector<HTMLElement>('.message-bubble');
  if (!bubble) return false;
  const nearBottom = isNearBottom();
  bubble.innerHTML = renderMarkdown(text || '…');
  decorateRenderedMarkdown(bubble);
  row.dataset.renderedText = text;
  if (nearBottom) requestAnimationFrame(() => { messagesEl.scrollTop = messagesEl.scrollHeight; });
  return true;
}

function renderDebateQuickSetup(session: ConversationSession): HTMLElement {
  const box = document.createElement('section');
  box.className = 'expert-quick-setup';
  const styleRow = document.createElement('label');
  styleRow.textContent = '讨论赛制';
  const styleSelect = document.createElement('select');
  styleSelect.className = 'expert-select';
  for (const [val, text] of [['free', '自由圆桌接力'], ['debate', '正反方辩论赛']] as const) {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = text;
    styleSelect.append(opt);
  }
  styleSelect.value = session.roundtableStyle ?? 'free';
  styleSelect.addEventListener('change', async () => {
    session.roundtableStyle = styleSelect.value as RoundtableStyle;
    renderMode();
    await saveState(state);
  });
  styleRow.append(styleSelect);
  box.append(styleRow);

  if (session.roundtableStyle === 'debate') {
    const activeProviders = state.settings.roundtableProviders.filter((id) => providerById[id]?.enabled);
    for (const provider of activeProviders) {
      const row = document.createElement('label');
      row.textContent = providerLabel(provider);
      const roleSelect = document.createElement('select');
      roleSelect.className = 'expert-select';
      for (const [roleVal, roleText] of [['pro', '正方（立论辩护）'], ['con', '反方（质询挑刺）'], ['judge', '独立裁判（评议裁决）']] as const) {
        const opt = document.createElement('option');
        opt.value = roleVal;
        opt.textContent = roleText;
        roleSelect.append(opt);
      }
      roleSelect.value = resolveDebateRole(session, provider, activeProviders);
      roleSelect.addEventListener('change', async () => {
        session.debateRoles ??= {};
        session.debateRoles[provider] = roleSelect.value as DebateRole;
        await saveState(state);
      });
      row.append(roleSelect);
      box.append(row);
    }
  }
  return box;
}

function renderMessages(): void {
  if (state.activeMode === 'werewolf') { renderWerewolf(); return; }
  if (state.activeMode === 'clocktower') { renderClocktower(); return; }
  if (state.activeMode === 'undercover') { renderUndercover(); return; }
  if (state.activeMode === 'soup') { renderSoup(); return; }
  if (state.activeMode === 'leaderboard') {
    renderLeaderboardView({
      container: messagesEl,
      state,
      filter: leaderboardFilter,
      onFilterChange: (next) => { leaderboardFilter = next; renderMessages(); },
      providerIconUrl,
      onToast: showComposerError
    });
    return;
  }

  const session = activeSession();
  const rows = [...messagesEl.children] as HTMLElement[];
  if (session.messages.length > 0 && rows.length === session.messages.length &&
    session.messages.every((message, index) =>
      rows[index].dataset.messageId === message.id &&
      rows[index].dataset.messageStatus === (message.status ?? ''))) {
    for (const message of session.messages) {
      if (message.role === 'assistant' && message.status === 'streaming') {
        updateStreamingBubbleInPlace(message.id, liveStreamText.get(message.id) ?? message.text);
      }
    }
    return;
  }

  const wasNearBottom = isNearBottom();
  messagesEl.replaceChildren();
  if (!session.messages.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = session.mode === 'qa'
      ? '同时向多个 AI 提问，回复按模型分别展示；完成后支持一键「汇总结论」或「匿名盲评」。'
      : session.mode === 'roundtable'
        ? session.roundtableStyle === 'debate'
          ? '正反方辩论模式：各模型按正方立论、反方质询与独立裁判流程交锋。'
          : '输入议题并设置轮数，参与 AI 按顺序阅读前文接力讨论。'
        : '为各模型分配专属专家身份，按顺序协作评审或拆解复杂任务。';
    messagesEl.appendChild(empty);
    if (session.mode === 'roundtable') {
      messagesEl.append(renderDebateQuickSetup(session));
    }
    if (session.mode === 'expert') {
      const quick = document.createElement('section');
      quick.className = 'expert-quick-setup';
      for (const provider of state.settings.roundtableProviders.filter((id) => providerById[id]?.enabled)) {
        const label = document.createElement('label');
        label.textContent = providerLabel(provider);
        label.append(createPresetSelect(state.settings.expertPresetByProvider[provider], `${providerLabel(provider)} 专家预设`, async (presetId) => {
          if (presetId) state.settings.expertPresetByProvider[provider] = presetId;
          else delete state.settings.expertPresetByProvider[provider];
          syncBlankExpertSessionAssignments();
          await saveState(state);
        }));
        quick.append(label);
      }
      const manage = document.createElement('button');
      manage.textContent = '管理专家预设';
      manage.className = 'secondary-button';
      manage.addEventListener('click', () => {
        renderExpertPresets();
        openOverlay('expertOverlay');
      });
      quick.append(manage);
      messagesEl.append(quick);
    }
    return;
  }

  for (const message of session.messages) {
    const row = document.createElement('article');
    row.className = `message-row ${message.role}${message.kind ? ' special-fullwidth' : ''}`;
    row.dataset.messageId = message.id;
    row.dataset.messageStatus = message.status ?? '';
    if (message.status !== 'streaming') liveStreamText.delete(message.id);
    const displayText = message.status === 'streaming'
      ? liveStreamText.get(message.id) ?? message.text : message.text;
    row.dataset.renderedText = displayText;
    if (message.provider) row.classList.add(providerById[message.provider].colorClass);

    const meta = document.createElement('div');
    meta.className = 'message-meta';
    if (message.role === 'assistant' && message.provider) {
      const icon = document.createElement('img');
      icon.className = 'provider-avatar';
      icon.src = providerIconUrl(message.provider);
      icon.alt = '';
      meta.append(icon);
    }
    const author = document.createElement('span');
    author.textContent = message.role === 'user' ? '你' : (message.kind ? providerLabel(message.provider) : providerDisplayLabel(session, message.provider));
    meta.append(author);
    if (message.kind === 'summary') {
      const tag = document.createElement('span');
      tag.className = 'summary-label';
      tag.textContent = '汇总结论';
      meta.append(tag);
    } else if (message.kind === 'blind_review') {
      const tag = document.createElement('span');
      tag.className = 'summary-label';
      tag.textContent = '匿名盲评报告';
      meta.append(tag);
    }

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    if (message.kind === 'blind_review' && message.blindMapping) {
      const banner = document.createElement('div');
      banner.className = 'blind-mapping-banner';
      const pairs = Object.entries(message.blindMapping)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([code, pid]) => `候选 ${code} = ${providerLabel(pid)}`)
        .join(' · ');
      banner.textContent = `🏷 盲评编号揭晓：${pairs}`;
      bubble.append(banner);
    }

    const contentBox = document.createElement('div');
    contentBox.className = 'message-bubble-content';
    if (message.role === 'assistant') {
      contentBox.innerHTML = renderMarkdown(displayText || (message.status === 'pending' ? '…' : ''));
      decorateRenderedMarkdown(contentBox);
    } else {
      contentBox.textContent = message.text;
    }
    bubble.append(contentBox);

    if (message.attachments?.length) {
      const files = document.createElement('div');
      files.className = 'message-status';
      files.textContent = message.attachments.map((item) => `${item.kind === 'image' ? '图片' : '附件'}：${item.name}`).join(' · ');
      bubble.append(files);
    }

    row.append(meta, bubble);
    if (message.role === 'assistant' && message.text.trim()) row.append(createReplyActions(message.text));
    if (message.status && message.status !== 'completed') {
      const status = document.createElement('div');
      status.className = `message-status ${message.status === 'error' ? 'error' : ''}`;
      status.textContent = message.status === 'pending'
        ? '等待回复'
        : message.status === 'streaming'
          ? '生成中'
          : message.status === 'interrupted'
            ? '已中断'
            : message.error ?? '发送失败';
      row.append(status);
      if ((message.status === 'error' || message.status === 'interrupted') &&
        isSequentialMode(session.mode) && session.execution?.status === 'paused') {
        const expected = session.execution.providers[session.execution.providerIndex];
        if (message.provider === expected) {
          const actions = document.createElement('div');
          actions.className = 'reply-actions';
          for (const [label, type] of [['重试此模型', 'RESUME_SEQUENTIAL_SESSION'], ['跳过此模型', 'SKIP_SEQUENTIAL_TURN']]) {
            const button = document.createElement('button');
            button.className = 'secondary-button';
            button.textContent = label;
            button.addEventListener('click', () => {
              void runtimeMessage({ type, sessionId: session.id }).catch((error: Error) => showComposerError(error.message));
            });
            actions.append(button);
          }
          row.append(actions);
        }
      }
    }
    messagesEl.append(row);
  }
  maybeScrollBottom(wasNearBottom);
}

function renderSequentialControls(): void {
  const session = activeSession();
  if (!isSequentialMode(session.mode)) return;
  const rounds = Math.max(1, Math.min(99, Number(session.rounds) || 1));
  roundNumber.value = String(rounds);
  roundRange.value = String(Math.min(8, rounds));
  el<HTMLSelectElement>('checkpointModeSelect').value = session.checkpointMode ?? 'off';
  const styleWrap = el<HTMLElement>('roundtableStyleWrap');
  styleWrap.classList.toggle('hidden', session.mode !== 'roundtable');
  if (session.mode === 'roundtable') {
    el<HTMLSelectElement>('roundtableStyleSelect').value = session.roundtableStyle ?? 'free';
  }

  const execution = session.execution;
  roundActionButton.textContent = execution?.status === 'running' ? '中断' : execution?.status === 'paused' ? '继续' : '开始';
  roundActionButton.classList.toggle('danger', execution?.status === 'running');
  if (execution?.status === 'running') {
    const operation = execution.currentOperationId ? session.pendingOperations?.[execution.currentOperationId] : undefined;
    const provider = operation?.provider ?? execution.providers[execution.providerIndex];
    roundtableStatus.textContent = `${provider ? `正在等待 ${providerDisplayLabel(session, provider)}` : '准备中'} · ${execution.roundIndex + 1}/${execution.targetRounds} 轮`;
  } else if (execution?.status === 'paused') {
    const nextProvider = execution.providers[execution.providerIndex];
    if (execution.pausedAtCheckpoint) {
      roundtableStatus.textContent = `⏸ 检查点待拍板（下一位：${providerDisplayLabel(session, nextProvider)}）`;
      messageInput.placeholder = '可选：输入拍板意见或补充方向，点「继续」推进下一位…';
    } else {
      roundtableStatus.textContent = `已暂停，可继续 · ${Math.min(execution.roundIndex + 1, execution.targetRounds)}/${execution.targetRounds} 轮`;
    }
  } else {
    roundtableStatus.textContent = session.mode === 'roundtable' && session.roundtableStyle === 'debate' ? '正反辩论 · 待开始' : '待开始';
  }
}

interface GameLaunch {
  mode: 'werewolf' | 'clocktower' | 'undercover' | 'soup';
  cancelRequested: boolean;
  gameId?: string;
}
let pendingGameLaunch: GameLaunch | undefined;

function gameLaunchButton(mode: GameLaunch['mode'], button: HTMLButtonElement, status: HTMLElement): boolean {
  if (pendingGameLaunch?.mode !== mode) {
    button.disabled = false;
    return false;
  }
  button.textContent = pendingGameLaunch.cancelRequested ? '正在中断…' : '中断';
  button.classList.add('danger');
  button.disabled = pendingGameLaunch.cancelRequested;
  status.textContent = pendingGameLaunch.cancelRequested ? '正在安全停止开局…' : '正在初始化 AI 网页…';
  return true;
}

function privateGameErrorSummary(error?: string): string {
  if (error?.includes('网页发送未确认')) return '网页未确认发送，等待 180 秒仍无回复。已安全暂停，没有重复发送消息。';
  if (error && /动作|格式|协议|无法结算/.test(error)) {
    return 'AI 已返回文字，但行动格式无法按游戏规则结算；已暂停，请检查模型输出后继续。';
  }
  if (error && /未确认|超时|无响应|等待|发送阶段/.test(error)) {
    return 'AI 网页回复未能完成后台确认；已暂停。';
  }
  return error || '后台 AI 操作异常，已暂停本局；请检查模型网页连接状态后继续。';
}

function renderWerewolfControls(): void {
  const game = activeWerewolfGame();
  const actionButton = el<HTMLButtonElement>('werewolfActionButton');
  const status = el<HTMLElement>('werewolfStatus');
  const composer = el<HTMLElement>('composer');
  const attachButton = el<HTMLButtonElement>('attachButton');
  const humanSend = el<HTMLButtonElement>('werewolfHumanSendButton');
  const textTurn = humanTextTurn(game?.pendingHumanAction);

  composer.classList.toggle('hidden', !textTurn);
  composer.classList.toggle('werewolf-human-composer', textTurn);
  attachButton.classList.add('hidden');
  qaSendButton.classList.add('hidden');
  humanSend.classList.toggle('hidden', !textTurn);
  attachmentTray.classList.add('hidden');
  messageInput.placeholder = textTurn
    ? (game?.pendingHumanAction?.kind === 'last_word' ? '输入你的遗言…' : game?.pendingHumanAction?.kind === 'wolf_discussion' ? '输入狼人私密讨论内容…' : '输入你的公开发言…')
    : '输入消息…';
  messageInput.rows = 2;

  if (gameLaunchButton('werewolf', actionButton, status)) return;
  if (!game) {
    actionButton.textContent = '开始';
    actionButton.classList.remove('danger');
    status.textContent = `${state.werewolfSetup.playerCount} 人局 · 待开始`;
    return;
  }
  actionButton.textContent = game.status === 'running' || game.status === 'waiting_human'
    ? '中断'
    : game.status === 'paused' || game.status === 'error'
      ? '继续'
      : game.status === 'ended' ? '新局' : '开始';
  actionButton.classList.toggle('danger', game.status === 'running' || game.status === 'waiting_human');
  status.textContent = game.status === 'running' ? werewolfPhaseLabelForHuman(game) : werewolfStatusLabel(game);
}

async function handleWerewolfAction(): Promise<void> {
  if (pendingGameLaunch?.mode === 'werewolf') {
    pendingGameLaunch.cancelRequested = true;
    renderWerewolfControls();
    return;
  }
  if (pendingGameLaunch) return;
  const game = activeWerewolfGame();
  let launch: GameLaunch | undefined;
  try {
    if (!game) {
      const setup = state.werewolfSetup;
      const needed = setup.playerCount - (setup.includeHuman ? 1 : 0);
      const providers = state.settings.werewolfProviders.filter((provider) => providerById[provider]?.enabled);
      if (providers.length < needed) return showComposerError(`当前 ${setup.playerCount} 人配置至少需要 ${needed} 个已接入 AI 模型`);
      const selectedProviders = providers.slice(0, needed);
      launch = { mode: 'werewolf', cancelRequested: false };
      pendingGameLaunch = launch;
      renderWerewolfControls();
      await refreshProviderAvailability(selectedProviders, false);
      if (launch.cancelRequested) return;
      rejectKnownBrokenProviders(selectedProviders);
      const normalized: WerewolfSetupSettings = {
        ...setup,
        providerIds: selectedProviders,
        presetId: `werewolf-v1-${setup.playerCount}`
      };
      const response = await runtimeMessage<{ success: true; gameId: string }>({ type: 'CREATE_WEREWOLF_GAME', setup: normalized });
      state.activeWerewolfGameId = response.gameId;
      launch.gameId = response.gameId;
      if (launch.cancelRequested) {
        await runtimeMessage({ type: 'DELETE_WEREWOLF_GAME', gameId: response.gameId });
        state.activeWerewolfGameId = undefined;
        return;
      }
      await runtimeMessage({ type: 'START_WEREWOLF_GAME', gameId: response.gameId });
      if (launch.cancelRequested) await runtimeMessage({ type: 'INTERRUPT_WEREWOLF_GAME', gameId: response.gameId });
      return;
    }
    if (game.status === 'running' || game.status === 'waiting_human') {
      await runtimeMessage({ type: 'INTERRUPT_WEREWOLF_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'paused' || game.status === 'error') {
      await runtimeMessage({ type: 'RESUME_WEREWOLF_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'ended') {
      await runtimeMessage({ type: 'SET_ACTIVE_WEREWOLF_GAME' });
      state.activeWerewolfGameId = undefined;
      renderMode();
      return;
    }
    launch = { mode: 'werewolf', cancelRequested: false, gameId: game.id };
    pendingGameLaunch = launch;
    renderWerewolfControls();
    await runtimeMessage({ type: 'START_WEREWOLF_GAME', gameId: game.id });
    if (launch.cancelRequested) await runtimeMessage({ type: 'INTERRUPT_WEREWOLF_GAME', gameId: game.id });
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  } finally {
    if (launch && pendingGameLaunch === launch) pendingGameLaunch = undefined;
    if (state.activeMode === 'werewolf') renderWerewolfControls();
  }
}

async function handleWerewolfHumanTextSend(): Promise<void> {
  const game = activeWerewolfGame();
  if (!game?.pendingHumanAction || !humanTextTurn(game.pendingHumanAction)) return;
  const text = messageInput.value.trim();
  if (!text) return showComposerError('请输入你的发言');
  await submitWerewolfHumanAction({ text });
}

function renderClocktowerControls(): void {
  const game = activeClocktowerGame();
  const actionButton = el<HTMLButtonElement>('clocktowerActionButton');
  const status = el<HTMLElement>('clocktowerStatus');
  const composer = el<HTMLElement>('composer');
  const attachButton = el<HTMLButtonElement>('attachButton');
  const humanSend = el<HTMLButtonElement>('clocktowerHumanSendButton');
  const textTurn = clocktowerHumanTextTurn(game?.pendingHumanAction);

  composer.classList.toggle('hidden', !textTurn);
  composer.classList.toggle('werewolf-human-composer', textTurn);
  attachButton.classList.add('hidden');
  qaSendButton.classList.add('hidden');
  humanSend.classList.toggle('hidden', !textTurn);
  attachmentTray.classList.add('hidden');
  messageInput.rows = 2;
  messageInput.placeholder = game?.pendingHumanAction?.kind === 'whisper'
    ? game.pendingHumanAction.metadata?.mode === 'reply' ? '输入仅对双方可见的私聊回复…' : '可选：输入私聊内容（仅对指定玩家可见）…'
    : textTurn ? '输入公开发言（所有玩家可见）…' : '输入消息…';

  if (gameLaunchButton('clocktower', actionButton, status)) return;
  if (!game) {
    actionButton.textContent = '开始';
    actionButton.classList.remove('danger');
    status.textContent = `${state.clocktowerSetup.playerCount} 人 · 待开始`;
    return;
  }
  actionButton.textContent = game.status === 'running' || game.status === 'waiting_human'
    ? '中断'
    : game.status === 'paused' || game.status === 'error'
      ? '继续'
      : game.status === 'ended' ? '新局' : '开始';
  actionButton.classList.toggle('danger', game.status === 'running' || game.status === 'waiting_human');
  status.textContent = clocktowerStatusLabel(game);
}

async function handleClocktowerAction(): Promise<void> {
  if (pendingGameLaunch?.mode === 'clocktower') {
    pendingGameLaunch.cancelRequested = true;
    renderClocktowerControls();
    return;
  }
  if (pendingGameLaunch) return;
  const game = activeClocktowerGame();
  let launch: GameLaunch | undefined;
  try {
    if (!game) {
      const setup = state.clocktowerSetup;
      const needed = setup.playerCount - (setup.includeHuman ? 1 : 0);
      const providers = state.settings.clocktowerProviders.filter((provider) => providerById[provider]?.enabled);
      if (providers.length < needed) return showComposerError(`当前 ${setup.playerCount} 人配置至少需要 ${needed} 个已接入 AI 模型`);
      const selectedProviders = providers.slice(0, needed);
      launch = { mode: 'clocktower', cancelRequested: false };
      pendingGameLaunch = launch;
      renderClocktowerControls();
      await refreshProviderAvailability(selectedProviders, false);
      if (launch.cancelRequested) return;
      rejectKnownBrokenProviders(selectedProviders);
      const normalized: ClocktowerSetupSettings = { ...setup, providerIds: selectedProviders };
      const response = await runtimeMessage<{ success: true; gameId: string }>({ type: 'CREATE_CLOCKTOWER_GAME', setup: normalized });
      state.activeClocktowerGameId = response.gameId;
      launch.gameId = response.gameId;
      if (launch.cancelRequested) {
        await runtimeMessage({ type: 'DELETE_CLOCKTOWER_GAME', gameId: response.gameId });
        state.activeClocktowerGameId = undefined;
        return;
      }
      await runtimeMessage({ type: 'START_CLOCKTOWER_GAME', gameId: response.gameId });
      if (launch.cancelRequested) await runtimeMessage({ type: 'INTERRUPT_CLOCKTOWER_GAME', gameId: response.gameId });
      return;
    }
    if (game.status === 'running' || game.status === 'waiting_human') {
      await runtimeMessage({ type: 'INTERRUPT_CLOCKTOWER_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'error' && game.phase === 'setup') {
      launch = { mode: 'clocktower', cancelRequested: false, gameId: game.id };
      pendingGameLaunch = launch;
      renderClocktowerControls();
      await runtimeMessage({ type: 'START_CLOCKTOWER_GAME', gameId: game.id });
      if (launch.cancelRequested) await runtimeMessage({ type: 'INTERRUPT_CLOCKTOWER_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'paused' || game.status === 'error') {
      await runtimeMessage({ type: 'RESUME_CLOCKTOWER_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'ended') {
      await runtimeMessage({ type: 'SET_ACTIVE_CLOCKTOWER_GAME' });
      state.activeClocktowerGameId = undefined;
      renderMode();
      return;
    }
    launch = { mode: 'clocktower', cancelRequested: false, gameId: game.id };
    pendingGameLaunch = launch;
    renderClocktowerControls();
    await runtimeMessage({ type: 'START_CLOCKTOWER_GAME', gameId: game.id });
    if (launch.cancelRequested) await runtimeMessage({ type: 'INTERRUPT_CLOCKTOWER_GAME', gameId: game.id });
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  } finally {
    if (launch && pendingGameLaunch === launch) pendingGameLaunch = undefined;
    if (state.activeMode === 'clocktower') renderClocktowerControls();
  }
}

async function handleClocktowerHumanTextSend(): Promise<void> {
  const game = activeClocktowerGame();
  const pending = game?.pendingHumanAction;
  if (!pending || !clocktowerHumanTextTurn(pending)) return;
  const text = messageInput.value.trim();
  if (!text) return showComposerError(pending.kind === 'whisper' ? '请输入私聊内容' : '请输入你的发言');
  if (pending.kind === 'whisper' && pending.expectedActions.includes('whisper')) {
    const target = clocktowerSelectedTargets[0];
    if (!target) return showComposerError('请先选择私聊目标');
    await submitClocktowerHumanAction({ text, actionType: 'whisper', targetSeats: [target] });
    return;
  }
  await submitClocktowerHumanAction({ text });
}

function renderUndercoverControls(): void {
  const game = activeUndercoverGame();
  const actionButton = el<HTMLButtonElement>('undercoverActionButton');
  const status = el<HTMLElement>('undercoverStatus');
  const composer = el<HTMLElement>('composer');
  const humanSend = el<HTMLButtonElement>('undercoverHumanSendButton');
  const textTurn = Boolean(game?.pendingHumanAction && !game.pendingHumanAction.expectedActions.length);

  composer.classList.toggle('hidden', !textTurn);
  composer.classList.toggle('werewolf-human-composer', textTurn);
  el<HTMLButtonElement>('attachButton').classList.add('hidden');
  qaSendButton.classList.add('hidden');
  humanSend.classList.toggle('hidden', !textTurn);
  attachmentTray.classList.add('hidden');
  messageInput.placeholder = '输入 1–2 句对词语的描述（切勿直接说出原词）…';

  if (gameLaunchButton('undercover', actionButton, status)) return;
  if (!game) {
    actionButton.textContent = '开始';
    actionButton.classList.remove('danger');
    status.textContent = `${state.undercoverSetup.playerCount} 人局 · 待开始`;
    return;
  }
  actionButton.textContent = game.status === 'running' || game.status === 'waiting_human'
    ? '中断'
    : game.status === 'paused' || game.status === 'error' ? '继续'
      : game.status === 'ended' ? '新局' : '开始';
  actionButton.classList.toggle('danger', game.status === 'running' || game.status === 'waiting_human');
  status.textContent = undercoverStatusLabel(game);
}

async function handleUndercoverAction(): Promise<void> {
  if (pendingGameLaunch?.mode === 'undercover') {
    pendingGameLaunch.cancelRequested = true;
    renderUndercoverControls();
    return;
  }
  if (pendingGameLaunch) return;
  const game = activeUndercoverGame();
  let launch: GameLaunch | undefined;
  try {
    if (!game) {
      const setup = state.undercoverSetup;
      const needed = setup.playerCount - (setup.includeHuman ? 1 : 0);
      const providers = state.settings.undercoverProviders.filter((id) => providerById[id]?.enabled);
      if (providers.length < needed) return showComposerError(`当前 ${setup.playerCount} 人局至少需要 ${needed} 个可用 AI 模型`);
      const selected = providers.slice(0, needed);
      launch = { mode: 'undercover', cancelRequested: false };
      pendingGameLaunch = launch;
      renderUndercoverControls();
      await refreshProviderAvailability(selected, false);
      if (launch.cancelRequested) return;
      rejectKnownBrokenProviders(selected);
      const created = await runtimeMessage<{ success: true; gameId: string }>({
        type: 'CREATE_UNDERCOVER_GAME',
        setup: { ...setup, providerIds: selected } satisfies UndercoverSetupSettings
      });
      state.activeUndercoverGameId = created.gameId;
      launch.gameId = created.gameId;
      if (launch.cancelRequested) {
        await runtimeMessage({ type: 'DELETE_UNDERCOVER_GAME', gameId: created.gameId });
        state.activeUndercoverGameId = undefined;
        return;
      }
      await runtimeMessage({ type: 'START_UNDERCOVER_GAME', gameId: created.gameId });
      if (launch.cancelRequested) await runtimeMessage({ type: 'INTERRUPT_UNDERCOVER_GAME', gameId: created.gameId });
      return;
    }
    if (game.status === 'running' || game.status === 'waiting_human') {
      await runtimeMessage({ type: 'INTERRUPT_UNDERCOVER_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'error' && game.phase === 'setup') {
      launch = { mode: 'undercover', cancelRequested: false, gameId: game.id };
      pendingGameLaunch = launch;
      renderUndercoverControls();
      await runtimeMessage({ type: 'START_UNDERCOVER_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'paused' || game.status === 'error') {
      await runtimeMessage({ type: 'RESUME_UNDERCOVER_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'ended') {
      await runtimeMessage({ type: 'SET_ACTIVE_UNDERCOVER_GAME' });
      state.activeUndercoverGameId = undefined;
      renderMode();
      return;
    }
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  } finally {
    if (launch && pendingGameLaunch === launch) pendingGameLaunch = undefined;
    if (state.activeMode === 'undercover') renderUndercoverControls();
  }
}

async function handleUndercoverHumanTextSend(): Promise<void> {
  const game = activeUndercoverGame();
  if (!game?.pendingHumanAction || game.pendingHumanAction.expectedActions.length > 0) return;
  const text = messageInput.value.trim();
  if (!text) return showComposerError('请输入你的词语描述');
  forceNextScrollBottom = true;
  try {
    await runtimeMessage({ type: 'SUBMIT_UNDERCOVER_HUMAN_ACTION', gameId: game.id, submission: { text } });
    clearComposer();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

function renderSoupControls(): void {
  const game = activeSoupGame();
  const actionButton = el<HTMLButtonElement>('soupActionButton');
  const status = el<HTMLElement>('soupStatus');
  const composer = el<HTMLElement>('composer');
  const sendGroup = el<HTMLElement>('soupHumanSendGroup');
  const askButton = el<HTMLButtonElement>('soupAskButton');
  const textTurn = Boolean(game?.pendingHumanAction);

  composer.classList.toggle('hidden', !textTurn);
  composer.classList.toggle('werewolf-human-composer', textTurn);
  el<HTMLButtonElement>('attachButton').classList.add('hidden');
  qaSendButton.classList.add('hidden');
  sendGroup.classList.toggle('hidden', !textTurn);
  askButton.classList.toggle('hidden', game?.pendingHumanAction?.kind === 'final_solve');
  attachmentTray.classList.add('hidden');
  messageInput.placeholder = game?.pendingHumanAction?.kind === 'final_solve'
    ? '常规提问已用完，请写出你还原的完整汤底真相…'
    : '输入一个「是/不是」问题，或写完整真相点「破案」…';

  if (gameLaunchButton('soup', actionButton, status)) return;
  if (!game) {
    actionButton.textContent = '开始';
    actionButton.classList.remove('danger');
    status.textContent = `汤主 ${providerLabel(state.settings.soupHostProvider)} · 待开始`;
    return;
  }
  actionButton.textContent = game.status === 'running' || game.status === 'waiting_human'
    ? '中断'
    : game.status === 'paused' || game.status === 'error' ? '继续'
      : game.status === 'ended' ? '新局' : '开始';
  actionButton.classList.toggle('danger', game.status === 'running' || game.status === 'waiting_human');
  status.textContent = soupStatusLabel(game);
}

async function handleSoupAction(): Promise<void> {
  if (pendingGameLaunch?.mode === 'soup') {
    pendingGameLaunch.cancelRequested = true;
    renderSoupControls();
    return;
  }
  if (pendingGameLaunch) return;
  const game = activeSoupGame();
  let launch: GameLaunch | undefined;
  try {
    if (!game) {
      // The settings dropdown is the single source of truth for the host model;
      // never trust a possibly stale copy inside soupSetup.
      const setup: SoupSetupSettings = { ...state.soupSetup, hostProviderId: state.settings.soupHostProvider };
      const neededDet = setup.detectiveCount - (setup.includeHuman ? 1 : 0);
      const detPool = state.settings.soupProviders.filter((id) => providerById[id]?.enabled && id !== setup.hostProviderId);
      if (detPool.length < neededDet) {
        return showComposerError(`海龟汤需要汤主（${providerLabel(setup.hostProviderId)}）之外至少 ${neededDet} 个不同的侦探模型`);
      }
      const selectedDet = detPool.slice(0, neededDet);
      const allProviders = [setup.hostProviderId, ...selectedDet];
      launch = { mode: 'soup', cancelRequested: false };
      pendingGameLaunch = launch;
      renderSoupControls();
      await refreshProviderAvailability(allProviders, false);
      if (launch.cancelRequested) return;
      rejectKnownBrokenProviders(allProviders);
      const created = await runtimeMessage<{ success: true; gameId: string }>({
        type: 'CREATE_SOUP_GAME',
        setup: { ...setup, detectiveProviderIds: selectedDet } satisfies SoupSetupSettings
      });
      state.activeSoupGameId = created.gameId;
      launch.gameId = created.gameId;
      if (launch.cancelRequested) {
        await runtimeMessage({ type: 'DELETE_SOUP_GAME', gameId: created.gameId });
        state.activeSoupGameId = undefined;
        return;
      }
      await runtimeMessage({ type: 'START_SOUP_GAME', gameId: created.gameId });
      if (launch.cancelRequested) await runtimeMessage({ type: 'INTERRUPT_SOUP_GAME', gameId: created.gameId });
      return;
    }
    if (game.status === 'running' || game.status === 'waiting_human') {
      await runtimeMessage({ type: 'INTERRUPT_SOUP_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'error' && game.phase === 'setup') {
      launch = { mode: 'soup', cancelRequested: false, gameId: game.id };
      pendingGameLaunch = launch;
      renderSoupControls();
      await runtimeMessage({ type: 'START_SOUP_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'paused' || game.status === 'error') {
      await runtimeMessage({ type: 'RESUME_SOUP_GAME', gameId: game.id });
      return;
    }
    if (game.status === 'ended') {
      await runtimeMessage({ type: 'SET_ACTIVE_SOUP_GAME' });
      state.activeSoupGameId = undefined;
      renderMode();
      return;
    }
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  } finally {
    if (launch && pendingGameLaunch === launch) pendingGameLaunch = undefined;
    if (state.activeMode === 'soup') renderSoupControls();
  }
}

async function handleSoupHumanSend(isSolveAttempt: boolean): Promise<void> {
  const game = activeSoupGame();
  if (!game?.pendingHumanAction) return;
  const text = messageInput.value.trim();
  if (!text) return showComposerError(isSolveAttempt ? '请输入完整的汤底还原内容' : '请输入你的问题');
  forceNextScrollBottom = true;
  try {
    await runtimeMessage({ type: 'SUBMIT_SOUP_HUMAN_ACTION', gameId: game.id, submission: { text, isSolveAttempt } });
    clearComposer();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

function renderMode(): void {
  const gameFamily = isGameSubMode(state.activeMode);
  document.body.dataset.mode = state.activeMode;
  document.querySelectorAll<HTMLButtonElement>('.mode-tab').forEach((tab) => {
    const tabMode = tab.dataset.mode;
    tab.classList.toggle('active', tabMode === 'games' ? gameFamily : tabMode === state.activeMode);
  });
  const gameSubnav = el<HTMLElement>('gameSubnav');
  gameSubnav.classList.toggle('hidden', !gameFamily);
  if (gameFamily) {
    document.querySelectorAll<HTMLButtonElement>('.game-subtab[data-game-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.gameMode === state.activeMode);
    });
  }

  const sequential = isSequentialMode(state.activeMode);
  const werewolf = state.activeMode === 'werewolf';
  const clocktower = state.activeMode === 'clocktower';
  const undercover = state.activeMode === 'undercover';
  const soup = state.activeMode === 'soup';
  const leaderboard = state.activeMode === 'leaderboard';

  el<HTMLElement>('composerDock').classList.toggle('hidden', leaderboard);
  roundControls.classList.toggle('hidden', !sequential);
  el<HTMLElement>('werewolfControls').classList.toggle('hidden', !werewolf);
  el<HTMLElement>('clocktowerControls').classList.toggle('hidden', !clocktower);
  el<HTMLElement>('undercoverControls').classList.toggle('hidden', !undercover);
  el<HTMLElement>('soupControls').classList.toggle('hidden', !soup);

  qaSendButton.classList.toggle('hidden', sequential || gameFamily);
  el<HTMLButtonElement>('werewolfHumanSendButton').classList.add('hidden');
  el<HTMLButtonElement>('clocktowerHumanSendButton').classList.add('hidden');
  el<HTMLButtonElement>('undercoverHumanSendButton').classList.add('hidden');
  el<HTMLElement>('soupHumanSendGroup').classList.add('hidden');

  if (!gameFamily) {
    el<HTMLElement>('composer').classList.remove('hidden', 'werewolf-human-composer');
    el<HTMLButtonElement>('attachButton').classList.remove('hidden');
    messageInput.placeholder = '输入消息，或粘贴图片/附件…';
  }

  el<HTMLButtonElement>('newConversationButton').title = gameFamily
    ? `新${modeLabel(state.activeMode === 'leaderboard' ? 'werewolf' : state.activeMode)}对局`
    : `新${modeLabel(state.activeMode)}会话`;

  renderMessages();

  if (state.activeMode === 'qa') {
    const pending = Object.keys(activeSession().pendingOperations ?? {}).length > 0;
    qaSendButton.textContent = pending ? '中断' : '发送';
    qaSendButton.setAttribute('aria-label', pending ? '中断本轮 AI 对话' : '发送');
    qaSendButton.classList.toggle('danger', pending);
  }
  if (sequential) renderSequentialControls();
  renderSummaryControls();
  if (werewolf) renderWerewolfControls();
  if (clocktower) renderClocktowerControls();
  if (undercover) renderUndercoverControls();
  if (soup) renderSoupControls();
}

function renderSummaryControls(): void {
  const controls = el<HTMLElement>('summaryControls');
  if (!isConversationMode(state.activeMode)) {
    controls.classList.add('hidden');
    return;
  }
  const session = activeSession();
  const done = session.messages.filter((message) =>
    message.role === 'assistant' && message.status === 'completed' && message.text.trim() && !message.kind);
  const busy = Object.keys(session.pendingOperations ?? {}).length > 0 || session.execution?.status === 'running';
  controls.classList.toggle('hidden', done.length < 2 || busy);
  if (done.length < 2 || busy) return;
  const select = el<HTMLSelectElement>('summaryProviderSelect');
  const selected = select.value;
  const completedProviders = [...new Set(done.map((message) => message.provider).filter((id): id is ProviderId => Boolean(id)))];
  const allEnabled = PROVIDERS.filter((p) => p.enabled).map((p) => p.id);
  const ordered = [...completedProviders, ...allEnabled.filter((id) => !completedProviders.includes(id))];
  select.replaceChildren();
  for (const provider of ordered) {
    const option = document.createElement('option');
    option.value = provider;
    option.textContent = providerLabel(provider);
    select.append(option);
  }
  if (ordered.includes(selected as ProviderId)) select.value = selected;
}

function renderAttachmentTray(): void {
  attachmentTray.replaceChildren();
  attachmentTray.classList.toggle('hidden', draftAttachments.length === 0);
  for (const attachment of draftAttachments) {
    const chip = document.createElement('div');
    chip.className = 'attachment-chip';
    const name = document.createElement('span');
    name.textContent = `${attachment.kind === 'image' ? '图片' : '附件'} · ${attachment.name}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.addEventListener('click', () => {
      draftAttachments = draftAttachments.filter((item) => item.id !== attachment.id);
      renderAttachmentTray();
    });
    chip.append(name, remove);
    attachmentTray.append(chip);
  }
}

async function fileToAttachment(file: File): Promise<AttachmentPayload> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('读取文件失败'));
    reader.readAsDataURL(file);
  });
  return {
    id: id('attachment'),
    name: file.name || '剪贴板图片',
    type: file.type,
    size: file.size,
    dataUrl,
    kind: file.type.startsWith('image/') ? 'image' : 'attachment'
  };
}

async function addFiles(files: FileList | File[]): Promise<void> {
  const added = await Promise.all([...files].map(fileToAttachment));
  draftAttachments.push(...added);
  renderAttachmentTray();
}

function takeComposerPayload(): ComposerPayload | null {
  const text = messageInput.value.trim();
  if (!text && !draftAttachments.length) return null;
  return { text, attachments: draftAttachments.map((item) => ({ ...item })) };
}

function clearComposer(): void {
  messageInput.value = '';
  messageInput.style.height = '';
  draftAttachments = [];
  fileInput.value = '';
  renderAttachmentTray();
}

function attachmentMetadata(payload: ComposerPayload) {
  return payload.attachments.map(({ id, name, type, size, kind }) => ({ id, name, type, size, kind }));
}

function compatibleAttachmentProviders(providers: ProviderId[], payload: ComposerPayload): ProviderId[] {
  if (!payload.attachments.length) return providers;
  const unsupported = providers.filter((provider) => payload.attachments.some((attachment) => {
    const cap = providerById[provider].capabilities;
    return attachment.kind === 'image' ? !cap.images : !cap.attachments;
  }));
  if (unsupported.length) {
    const names = unsupported.map(providerLabel).join('、');
    showComposerError(payload.text.trim()
      ? `${names} 不支持上传本次附件，将仅收到文字`
      : `${names} 不支持上传本次附件，已跳过无文字的发送`);
  }
  return payload.text.trim() ? providers : providers.filter((provider) => !unsupported.includes(provider));
}

async function runtimeMessage<T = any>(message: unknown): Promise<T> {
  const response = await chrome.runtime.sendMessage(message) as T & { success?: boolean; error?: string };
  if (response && response.success === false) throw new Error(response.error || '扩展操作失败');
  return response;
}

async function refreshProviderAvailability(providers: ProviderId[], rerenderSettings = true): Promise<void> {
  const unique = [...new Set(providers)].filter((provider) => providerById[provider]?.enabled);
  if (!unique.length) return;
  try {
    const response = await runtimeMessage<{
      statuses: Array<{ provider: ProviderId; state: ProviderAvailabilityState; connected: boolean; reason?: string }>;
    }>({ type: 'GET_PROVIDER_STATUS', providers: unique });
    for (const status of response.statuses ?? []) {
      providerAvailability.set(status.provider, {
        state: status.state,
        connected: status.connected,
        reason: status.reason
      });
    }
  } catch {
    for (const provider of unique) {
      if (!providerAvailability.has(provider)) providerAvailability.set(provider, { state: 'unknown', connected: false, reason: '状态检测失败' });
    }
  }
  if (rerenderSettings && !el<HTMLElement>('settingsOverlay').classList.contains('hidden')) renderSettings();
}

function rejectKnownBrokenProviders(providers: ProviderId[]): void {
  const broken = providers
    .map((provider) => ({ provider, status: providerAvailability.get(provider) }))
    .filter(({ status }) => status?.state === 'error');
  if (!broken.length) return;
  const detail = broken
    .map(({ provider, status }) => `${providerLabel(provider)}：${status?.reason || '当前不可用'}`)
    .join('；');
  throw new Error(`以下模型当前不可用：${detail}`);
}

async function handleQaSend(): Promise<void> {
  if (Object.keys(activeSession().pendingOperations ?? {}).length) {
    try { await runtimeMessage({ type: 'INTERRUPT_SESSION', sessionId: activeSession().id }); }
    catch (error) { showComposerError(error instanceof Error ? error.message : String(error)); }
    return;
  }
  const payload = takeComposerPayload();
  if (!payload) return;
  const session = activeSession();
  const selectedProviders = state.settings.qaProviders.filter((provider) => providerById[provider].enabled);
  if (!selectedProviders.length) return showComposerError('请先在设置里选择至少一个已接入模型');
  const providers = compatibleAttachmentProviders(selectedProviders, payload);
  if (!providers.length) return showComposerError('所选模型无法上传附件，请更换模型或附带文字');
  void refreshProviderAvailability(providers, false);
  session.messages.push({ id: id('msg'), role: 'user', text: payload.text, attachments: attachmentMetadata(payload), createdAt: Date.now(), status: 'completed' });
  if (session.title === '新会话') session.title = deriveTitle(payload);
  touchSession(session);
  forceNextScrollBottom = true;
  clearComposer();
  renderMessages();
  await saveState(state);
  try {
    await runtimeMessage({ type: 'START_QA_SESSION', sessionId: session.id, providers, payload });
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

async function handleSequentialAction(): Promise<void> {
  const session = activeSession();
  if (!isSequentialMode(session.mode)) return;
  if (session.execution?.status === 'running') {
    await runtimeMessage({ type: 'INTERRUPT_SESSION', sessionId: session.id }).catch((error: Error) => showComposerError(error.message));
    return;
  }
  if (session.execution?.status === 'paused') {
    const supplementalPayload = takeComposerPayload();
    try {
      forceNextScrollBottom = true;
      await runtimeMessage({
        type: 'RESUME_SEQUENTIAL_SESSION',
        sessionId: session.id,
        payload: supplementalPayload ?? undefined
      });
      if (supplementalPayload) clearComposer();
    } catch (error) {
      showComposerError(error instanceof Error ? error.message : String(error));
    }
    return;
  }

  const payload = takeComposerPayload();
  if (!payload) return showComposerError('请输入问题或添加附件');
  const providers = providersForMode(session.mode).filter((provider) => providerById[provider].enabled);
  if (providers.length < 2) return showComposerError(`${modeLabel(session.mode)}至少选择两个已接入模型`);
  if (!compatibleAttachmentProviders(providers, payload).length) return showComposerError('所选模型无法上传附件，请更换模型或附带文字');
  void refreshProviderAvailability(providers, false);
  if (session.mode === 'expert' && session.messages.length === 0) {
    session.expertAssignments = captureExpertAssignments();
    session.expertInitializedProviders = [];
  }

  session.messages.push({ id: id('msg'), role: 'user', text: payload.text, attachments: attachmentMetadata(payload), createdAt: Date.now(), status: 'completed' });
  if (session.title === '新会话') session.title = deriveTitle(payload);
  touchSession(session);
  forceNextScrollBottom = true;
  clearComposer();
  renderMessages();
  renderSequentialControls();
  await saveState(state);
  try {
    await runtimeMessage({
      type: 'START_SEQUENTIAL_SESSION',
      sessionId: session.id,
      providers,
      payload,
      targetRounds: Math.max(1, Math.min(99, session.rounds))
    });
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

let toastTimer: number | undefined;
function showComposerError(text: string): void {
  const toast = el<HTMLElement>('toast');
  toast.textContent = text;
  toast.classList.remove('hidden');
  if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.add('hidden');
  }, 4000);
}

function providerOptionBase(providerId: ProviderId, checked: boolean): { row: HTMLDivElement; checkbox: HTMLInputElement } {
  const provider = providerById[providerId];
  const row = document.createElement('div');
  row.className = `provider-option ${provider.enabled ? '' : 'disabled'}`;
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = checked;
  checkbox.disabled = !provider.enabled;
  const icon = document.createElement('img');
  icon.className = 'provider-setting-icon';
  icon.src = providerIconUrl(providerId);
  icon.alt = '';
  const name = document.createElement('span');
  name.className = 'provider-option-name';
  name.textContent = provider.label;
  const availability = providerAvailability.get(providerId);
  const statusDot = document.createElement('span');
  const statusState: ProviderAvailabilityState = availability?.state ?? 'unknown';
  statusDot.className = `provider-status-dot ${statusState}`;
  const tip = availability?.reason ?? (statusState === 'ready' ? '已登录，可用' : statusState === 'error' ? '不可用或未登录' : '未检测或页面未打开');
  statusDot.setAttribute('aria-label', tip);
  statusDot.title = tip;
  row.append(checkbox, icon, name);
  if (provider.category === 'agent') {
    const agentBadge = document.createElement('span');
    agentBadge.className = 'provider-agent-badge';
    agentBadge.textContent = 'Agent';
    agentBadge.title = '支持多步工具调用与长时任务执行的办公/智能体平台';
    row.append(agentBadge);
  }
  row.append(statusDot);
  if (!provider.enabled) {
    const badge = document.createElement('small');
    badge.textContent = '待接入';
    row.append(badge);
  }
  return { row, checkbox };
}

function summarizeProvidersBadge(list: ProviderId[], prefix = ''): string {
  const valid = list.filter((id) => providerById[id]?.enabled);
  if (!valid.length) return prefix ? `${prefix} · 未选模型` : '未选模型';
  const preview = valid.slice(0, 2).map(providerLabel).join('、') + (valid.length > 2 ? ` 等${valid.length}个` : '');
  return prefix ? `${prefix} · ${preview}` : `已选 ${valid.length} · ${preview}`;
}

function updateSettingsSummaryBadges(): void {
  const setBadge = (idValue: string, text: string) => {
    const node = document.getElementById(idValue);
    if (node) node.textContent = text;
  };
  setBadge('qaSummaryBadge', summarizeProvidersBadge(state.settings.qaProviders));
  setBadge('roundtableSummaryBadge', summarizeProvidersBadge(state.settings.roundtableProviders));
  setBadge(
    'werewolfSummaryBadge',
    summarizeProvidersBadge(
      state.settings.werewolfProviders,
      `${state.werewolfSetup.playerCount}人${state.werewolfSetup.includeHuman ? '(含你)' : ''}`
    )
  );
  setBadge(
    'clocktowerSummaryBadge',
    summarizeProvidersBadge(
      state.settings.clocktowerProviders,
      `${state.clocktowerSetup.playerCount}人${state.clocktowerSetup.includeHuman ? '(含你)' : ''}`
    )
  );
  setBadge(
    'undercoverSummaryBadge',
    summarizeProvidersBadge(
      state.settings.undercoverProviders,
      `${state.undercoverSetup.playerCount}人${state.undercoverSetup.includeHuman ? '(含你)' : ''}`
    )
  );
  const hostLabel = providerLabel(state.settings.soupHostProvider);
  const detCount = state.soupSetup.detectiveCount;
  setBadge('soupSummaryBadge', `汤主 ${hostLabel} · ${detCount}侦探`);
}

function renderGlobalProviderStatusStrip(): void {
  const strip = document.getElementById('globalProviderStatusStrip');
  if (!strip) return;
  strip.replaceChildren();
  for (const provider of PROVIDERS) {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'provider-status-pill';
    const availability = providerAvailability.get(provider.id);
    const statusState: ProviderAvailabilityState = availability?.state ?? 'unknown';
    const tip = `${provider.label}：${availability?.reason ?? (statusState === 'ready' ? '已登录就绪（点击切换至网页）' : statusState === 'error' ? '未登录或不可用（点击打开网页登录）' : '页面未打开或未检测（点击打开网页）')}`;
    pill.title = tip;
    pill.setAttribute('aria-label', tip);
    const icon = document.createElement('img');
    icon.src = providerIconUrl(provider.id);
    icon.alt = '';
    const label = document.createElement('span');
    label.className = 'provider-status-pill-name';
    label.textContent = provider.label;
    const dot = document.createElement('span');
    dot.className = `provider-status-dot ${statusState}`;
    pill.append(icon, label, dot);
    pill.addEventListener('click', () => {
      void runtimeMessage({ type: 'OPEN_PROVIDER', provider: provider.id, focus: true })
        .then(() => {
          window.setTimeout(() => { void refreshProviderAvailability([provider.id]); }, 2500);
        })
        .catch((error: Error) => showComposerError(error.message));
    });
    strip.append(pill);
  }
}

function createPresetSelect(selectedId: string | undefined, title: string, onChange: (presetId: string) => Promise<void>): HTMLSelectElement {
  const select = document.createElement('select');
  select.className = 'expert-select';
  select.title = title;
  select.setAttribute('aria-label', title);
  const none = document.createElement('option');
  none.value = '';
  none.textContent = '无预设';
  select.append(none);
  for (const preset of state.expertPresets) {
    const option = document.createElement('option');
    option.value = preset.id;
    option.textContent = preset.name;
    select.append(option);
  }
  select.value = selectedId ?? '';
  select.addEventListener('change', () => { void onChange(select.value); });
  return select;
}

function renderOrderedProviderChecklist(
  containerId: string,
  getList: () => ProviderId[],
  setList: (next: ProviderId[]) => Promise<void>,
  extraControl?: (providerId: ProviderId) => HTMLElement | null
): void {
  const container = el<HTMLElement>(containerId);
  container.replaceChildren();
  const selected = getList();
  const ordered = [
    ...selected.map((pid) => providerById[pid]).filter(Boolean),
    ...PROVIDERS.filter((p) => !selected.includes(p.id))
  ];
  for (const provider of ordered) {
    const { row, checkbox } = providerOptionBase(provider.id, selected.includes(provider.id));
    checkbox.addEventListener('change', async () => {
      const next = [...getList()];
      if (checkbox.checked && !next.includes(provider.id)) next.push(provider.id);
      if (!checkbox.checked) {
        const idx = next.indexOf(provider.id);
        if (idx >= 0) next.splice(idx, 1);
      }
      await setList(next);
      updateSettingsSummaryBadges();
      renderOrderedProviderChecklist(containerId, getList, setList, extraControl);
    });
    const extra = extraControl?.(provider.id);
    if (extra) row.append(extra);
    if (provider.enabled && checkbox.checked) {
      const index = getList().indexOf(provider.id);
      const up = document.createElement('button');
      up.type = 'button';
      up.className = 'order-button';
      up.textContent = '↑';
      up.disabled = index <= 0;
      up.addEventListener('click', async () => {
        if (index <= 0) return;
        const next = [...getList()];
        [next[index - 1], next[index]] = [next[index], next[index - 1]];
        await setList(next);
        updateSettingsSummaryBadges();
        renderOrderedProviderChecklist(containerId, getList, setList, extraControl);
      });
      const down = document.createElement('button');
      down.type = 'button';
      down.className = 'order-button';
      down.textContent = '↓';
      down.disabled = index < 0 || index >= getList().length - 1;
      down.addEventListener('click', async () => {
        if (index < 0 || index >= getList().length - 1) return;
        const next = [...getList()];
        [next[index + 1], next[index]] = [next[index], next[index + 1]];
        await setList(next);
        updateSettingsSummaryBadges();
        renderOrderedProviderChecklist(containerId, getList, setList, extraControl);
      });
      row.append(up, down);
    }
    container.append(row);
  }
}

function renderQaSettings(): void {
  const container = el<HTMLElement>('qaProviderSettings');
  container.replaceChildren();
  for (const provider of PROVIDERS) {
    const { row, checkbox } = providerOptionBase(provider.id, state.settings.qaProviders.includes(provider.id));
    checkbox.addEventListener('change', async () => {
      const set = new Set(state.settings.qaProviders);
      checkbox.checked ? set.add(provider.id) : set.delete(provider.id);
      state.settings.qaProviders = PROVIDERS.map((item) => item.id).filter((providerId) => set.has(providerId));
      updateSettingsSummaryBadges();
      await saveState(state);
    });
    if (provider.enabled) {
      row.append(createPresetSelect(state.settings.qaPresetByProvider[provider.id], `${provider.label} 对话预设`, async (presetId) => {
        if (presetId) state.settings.qaPresetByProvider[provider.id] = presetId;
        else delete state.settings.qaPresetByProvider[provider.id];
        await saveState(state);
      }));
    }
    container.append(row);
  }
}

function syncBlankExpertSessionAssignments(): void {
  const session = ensureActiveSession('expert');
  if (!session.messages.length) session.expertAssignments = captureExpertAssignments();
}

async function persistWerewolfSettings(): Promise<void> {
  state.werewolfSetup.providerIds = [...state.settings.werewolfProviders];
  state.werewolfSetup.presetId = `werewolf-v1-${state.werewolfSetup.playerCount}`;
  const setupSnapshot = structuredClone(state.werewolfSetup);
  updateSettingsSummaryBadges();
  await saveState(state);
  state.werewolfSetup = structuredClone(setupSnapshot);
  await runtimeMessage({ type: 'UPDATE_WEREWOLF_SETUP', setup: setupSnapshot });
}

function populateSeatOptions(select: HTMLSelectElement, maxSeat: number, current: number, enabled: boolean): void {
  select.replaceChildren();
  const rnd = document.createElement('option');
  rnd.value = '0';
  rnd.textContent = '随机';
  select.append(rnd);
  for (let s = 1; s <= maxSeat; s += 1) {
    const opt = document.createElement('option');
    opt.value = String(s);
    opt.textContent = `${s}号`;
    select.append(opt);
  }
  select.value = String(current <= maxSeat ? current : 0);
  select.disabled = !enabled;
}

function renderWerewolfSettings(): void {
  const countSelect = el<HTMLSelectElement>('werewolfPlayerCount');
  const humanToggle = el<HTMLInputElement>('werewolfIncludeHuman');
  const humanSeat = el<HTMLSelectElement>('werewolfHumanSeat');
  countSelect.value = String(state.werewolfSetup.playerCount);
  humanToggle.checked = state.werewolfSetup.includeHuman;
  populateSeatOptions(humanSeat, state.werewolfSetup.playerCount, state.werewolfSetup.humanSeat, state.werewolfSetup.includeHuman);

  countSelect.onchange = async () => {
    const value = Number(countSelect.value) as 6 | 7 | 8;
    state.werewolfSetup.playerCount = value;
    if (state.werewolfSetup.humanSeat > value) state.werewolfSetup.humanSeat = 0;
    await persistWerewolfSettings();
    renderWerewolfSettings();
    if (state.activeMode === 'werewolf' && !activeWerewolfGame()) renderMode();
  };
  humanToggle.onchange = async () => {
    state.werewolfSetup.includeHuman = humanToggle.checked;
    if (!humanToggle.checked) state.werewolfSetup.humanSeat = 0;
    await persistWerewolfSettings();
    renderWerewolfSettings();
    if (state.activeMode === 'werewolf' && !activeWerewolfGame()) renderMode();
  };
  humanSeat.onchange = async () => {
    state.werewolfSetup.humanSeat = Number(humanSeat.value) as WerewolfSetupSettings['humanSeat'];
    await persistWerewolfSettings();
  };

  renderOrderedProviderChecklist(
    'werewolfProviderSettings',
    () => state.settings.werewolfProviders,
    async (next) => {
      state.settings.werewolfProviders = next;
      await persistWerewolfSettings();
      if (state.activeMode === 'werewolf' && !activeWerewolfGame()) renderMode();
    }
  );
}

async function persistClocktowerSettings(): Promise<void> {
  state.clocktowerSetup.providerIds = [...state.settings.clocktowerProviders];
  const setupSnapshot = structuredClone(state.clocktowerSetup);
  updateSettingsSummaryBadges();
  await saveState(state);
  state.clocktowerSetup = structuredClone(setupSnapshot);
  await runtimeMessage({ type: 'UPDATE_CLOCKTOWER_SETUP', setup: setupSnapshot });
}

function renderClocktowerSettings(): void {
  const countSelect = el<HTMLSelectElement>('clocktowerPlayerCount');
  const scriptSelect = el<HTMLSelectElement>('clocktowerScript');
  const setupMode = el<HTMLSelectElement>('clocktowerSetupMode');
  const humanToggle = el<HTMLInputElement>('clocktowerIncludeHuman');
  const humanSeat = el<HTMLSelectElement>('clocktowerHumanSeat');
  countSelect.value = String(state.clocktowerSetup.playerCount);
  scriptSelect.value = state.clocktowerSetup.scriptId;
  setupMode.value = state.clocktowerSetup.setupMode;
  humanToggle.checked = state.clocktowerSetup.includeHuman;
  populateSeatOptions(humanSeat, state.clocktowerSetup.playerCount, state.clocktowerSetup.humanSeat, state.clocktowerSetup.includeHuman);

  countSelect.onchange = async () => {
    const value = Number(countSelect.value) as 6 | 7 | 8;
    state.clocktowerSetup.playerCount = value;
    if (state.clocktowerSetup.humanSeat > value) state.clocktowerSetup.humanSeat = 0;
    await persistClocktowerSettings();
    renderClocktowerSettings();
    if (state.activeMode === 'clocktower' && !activeClocktowerGame()) renderMode();
  };
  setupMode.onchange = async () => {
    state.clocktowerSetup.setupMode = setupMode.value as ClocktowerSetupSettings['setupMode'];
    await persistClocktowerSettings();
    if (state.activeMode === 'clocktower' && !activeClocktowerGame()) renderMode();
  };
  humanToggle.onchange = async () => {
    state.clocktowerSetup.includeHuman = humanToggle.checked;
    if (!humanToggle.checked) state.clocktowerSetup.humanSeat = 0;
    await persistClocktowerSettings();
    renderClocktowerSettings();
    if (state.activeMode === 'clocktower' && !activeClocktowerGame()) renderMode();
  };
  humanSeat.onchange = async () => {
    state.clocktowerSetup.humanSeat = Number(humanSeat.value) as ClocktowerSetupSettings['humanSeat'];
    await persistClocktowerSettings();
  };

  renderOrderedProviderChecklist(
    'clocktowerProviderSettings',
    () => state.settings.clocktowerProviders,
    async (next) => {
      state.settings.clocktowerProviders = next;
      await persistClocktowerSettings();
      if (state.activeMode === 'clocktower' && !activeClocktowerGame()) renderMode();
    }
  );
}

async function persistUndercoverSettings(): Promise<void> {
  state.undercoverSetup.providerIds = [...state.settings.undercoverProviders];
  const setupSnapshot = structuredClone(state.undercoverSetup);
  updateSettingsSummaryBadges();
  await saveState(state);
  state.undercoverSetup = structuredClone(setupSnapshot);
  await runtimeMessage({ type: 'UPDATE_UNDERCOVER_SETUP', setup: setupSnapshot });
}

function renderUndercoverSettings(): void {
  const countSelect = el<HTMLSelectElement>('undercoverPlayerCount');
  const ucCountSelect = el<HTMLSelectElement>('undercoverCountSelect');
  const humanToggle = el<HTMLInputElement>('undercoverIncludeHuman');
  const humanSeat = el<HTMLSelectElement>('undercoverHumanSeat');
  const customCiv = el<HTMLInputElement>('undercoverCustomCivilian');
  const customSpy = el<HTMLInputElement>('undercoverCustomSpy');

  countSelect.value = String(state.undercoverSetup.playerCount);
  ucCountSelect.value = String(state.undercoverSetup.playerCount <= 5 ? 1 : state.undercoverSetup.undercoverCount);
  ucCountSelect.disabled = state.undercoverSetup.playerCount <= 5;
  humanToggle.checked = state.undercoverSetup.includeHuman;
  customCiv.value = state.undercoverSetup.customCivilianWord ?? '';
  customSpy.value = state.undercoverSetup.customUndercoverWord ?? '';
  populateSeatOptions(humanSeat, state.undercoverSetup.playerCount, state.undercoverSetup.humanSeat, state.undercoverSetup.includeHuman);

  countSelect.onchange = async () => {
    const val = Number(countSelect.value) as 4 | 5 | 6 | 7 | 8;
    state.undercoverSetup.playerCount = val;
    if (val <= 5) state.undercoverSetup.undercoverCount = 1;
    if (state.undercoverSetup.humanSeat > val) state.undercoverSetup.humanSeat = 0;
    await persistUndercoverSettings();
    renderUndercoverSettings();
    if (state.activeMode === 'undercover' && !activeUndercoverGame()) renderMode();
  };
  ucCountSelect.onchange = async () => {
    state.undercoverSetup.undercoverCount = Number(ucCountSelect.value) === 2 ? 2 : 1;
    await persistUndercoverSettings();
    if (state.activeMode === 'undercover' && !activeUndercoverGame()) renderMode();
  };
  humanToggle.onchange = async () => {
    state.undercoverSetup.includeHuman = humanToggle.checked;
    if (!humanToggle.checked) state.undercoverSetup.humanSeat = 0;
    await persistUndercoverSettings();
    renderUndercoverSettings();
    if (state.activeMode === 'undercover' && !activeUndercoverGame()) renderMode();
  };
  humanSeat.onchange = async () => {
    state.undercoverSetup.humanSeat = Number(humanSeat.value) as UndercoverSetupSettings['humanSeat'];
    await persistUndercoverSettings();
  };
  const saveWords = async () => {
    state.undercoverSetup.customCivilianWord = customCiv.value.trim() || undefined;
    state.undercoverSetup.customUndercoverWord = customSpy.value.trim() || undefined;
    await persistUndercoverSettings();
  };
  customCiv.onchange = saveWords;
  customSpy.onchange = saveWords;

  renderOrderedProviderChecklist(
    'undercoverProviderSettings',
    () => state.settings.undercoverProviders,
    async (next) => {
      state.settings.undercoverProviders = next;
      await persistUndercoverSettings();
      if (state.activeMode === 'undercover' && !activeUndercoverGame()) renderMode();
    }
  );
}

async function persistSoupSettings(): Promise<void> {
  state.soupSetup.hostProviderId = state.settings.soupHostProvider;
  state.soupSetup.detectiveProviderIds = [...state.settings.soupProviders];
  // saveState() round-trips through storage and applyIncomingState() replaces the
  // whole `state` object, which would otherwise roll soupSetup back to the old host.
  const setupSnapshot = structuredClone(state.soupSetup);
  updateSettingsSummaryBadges();
  await saveState(state);
  state.soupSetup = structuredClone(setupSnapshot);
  await runtimeMessage({ type: 'UPDATE_SOUP_SETUP', setup: setupSnapshot });
}

function renderSoupSettings(): void {
  const hostSelect = el<HTMLSelectElement>('soupHostProviderSelect');
  const detCount = el<HTMLSelectElement>('soupDetectiveCount');
  const puzzleSelect = el<HTMLSelectElement>('soupPuzzleSelect');
  const maxQ = el<HTMLInputElement>('soupMaxQuestions');
  const humanToggle = el<HTMLInputElement>('soupIncludeHuman');
  const humanSeat = el<HTMLSelectElement>('soupHumanSeat');
  const customWrap = el<HTMLElement>('soupCustomFields');
  const customSurface = el<HTMLInputElement>('soupCustomSurface');
  const customTruth = el<HTMLTextAreaElement>('soupCustomTruth');

  hostSelect.replaceChildren();
  for (const p of PROVIDERS.filter((item) => item.enabled)) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.label;
    hostSelect.append(opt);
  }
  hostSelect.value = state.settings.soupHostProvider;

  puzzleSelect.replaceChildren();
  for (const [val, label] of [
    ['ai_host', '🤖 AI 汤主现场原创出题（推荐，每局不重样）'],
    ['custom', '自定义汤面与汤底']
  ]) {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = label;
    puzzleSelect.append(opt);
  }
  puzzleSelect.value = state.soupSetup.puzzleId || 'ai_host';
  const aiWrap = el<HTMLElement>('soupAiFields');
  const aiTheme = el<HTMLInputElement>('soupAiTheme');
  const aiDifficulty = el<HTMLSelectElement>('soupAiDifficulty');
  const syncPuzzleFields = () => {
    customWrap.classList.toggle('hidden', puzzleSelect.value !== 'custom');
    aiWrap.classList.toggle('hidden', puzzleSelect.value !== 'ai_host');
  };
  syncPuzzleFields();
  aiTheme.value = state.soupSetup.aiPuzzleTheme ?? '';
  aiDifficulty.value = state.soupSetup.aiPuzzleDifficulty ?? 'medium';
  customSurface.value = state.soupSetup.customSurface ?? '';
  customTruth.value = state.soupSetup.customTruth ?? '';

  detCount.value = String(state.soupSetup.detectiveCount);
  maxQ.value = String(state.soupSetup.maxQuestions || 8);
  humanToggle.checked = state.soupSetup.includeHuman;
  populateSeatOptions(humanSeat, state.soupSetup.detectiveCount, state.soupSetup.humanSeat, state.soupSetup.includeHuman);

  hostSelect.onchange = async () => {
    state.settings.soupHostProvider = hostSelect.value as ProviderId;
    await persistSoupSettings();
    if (state.activeMode === 'soup' && !activeSoupGame()) renderMode();
  };
  detCount.onchange = async () => {
    const val = Number(detCount.value) as 2 | 3 | 4 | 5;
    state.soupSetup.detectiveCount = val;
    if (state.soupSetup.humanSeat > val) state.soupSetup.humanSeat = 0;
    await persistSoupSettings();
    renderSoupSettings();
    if (state.activeMode === 'soup' && !activeSoupGame()) renderMode();
  };
  puzzleSelect.onchange = async () => {
    state.soupSetup.puzzleId = puzzleSelect.value;
    syncPuzzleFields();
    await persistSoupSettings();
    if (state.activeMode === 'soup' && !activeSoupGame()) renderMode();
  };
  aiTheme.onchange = async () => {
    state.soupSetup.aiPuzzleTheme = aiTheme.value.trim() || undefined;
    await persistSoupSettings();
  };
  aiDifficulty.onchange = async () => {
    state.soupSetup.aiPuzzleDifficulty = aiDifficulty.value as NonNullable<SoupSetupSettings['aiPuzzleDifficulty']>;
    await persistSoupSettings();
  };
  maxQ.onchange = async () => {
    state.soupSetup.maxQuestions = Math.max(4, Math.min(24, Number(maxQ.value) || 8));
    maxQ.value = String(state.soupSetup.maxQuestions);
    await persistSoupSettings();
    if (state.activeMode === 'soup' && !activeSoupGame()) renderMode();
  };
  humanToggle.onchange = async () => {
    state.soupSetup.includeHuman = humanToggle.checked;
    if (!humanToggle.checked) state.soupSetup.humanSeat = 0;
    await persistSoupSettings();
    renderSoupSettings();
    if (state.activeMode === 'soup' && !activeSoupGame()) renderMode();
  };
  humanSeat.onchange = async () => {
    state.soupSetup.humanSeat = Number(humanSeat.value) as SoupSetupSettings['humanSeat'];
    await persistSoupSettings();
  };
  const saveCustomSoup = async () => {
    state.soupSetup.customSurface = customSurface.value.trim() || undefined;
    state.soupSetup.customTruth = customTruth.value.trim() || undefined;
    await persistSoupSettings();
  };
  customSurface.onchange = saveCustomSoup;
  customTruth.onchange = saveCustomSoup;

  renderOrderedProviderChecklist(
    'soupProviderSettings',
    () => state.settings.soupProviders,
    async (next) => {
      state.settings.soupProviders = next;
      await persistSoupSettings();
      if (state.activeMode === 'soup' && !activeSoupGame()) renderMode();
    }
  );
}

let lastRenderedSettingsKey = '';
function computeSettingsFingerprint(s: PersistedState): string {
  return JSON.stringify([
    s.settings,
    s.werewolfSetup,
    s.clocktowerSetup,
    s.undercoverSetup,
    s.soupSetup,
    s.expertPresets
  ]);
}

function renderSettings(): void {
  lastRenderedSettingsKey = computeSettingsFingerprint(state);
  renderGlobalProviderStatusStrip();
  const acceleration = el<HTMLSelectElement>('replyAccelerationMode');
  acceleration.value = state.settings.replyAccelerationMode ?? 'background_pump';
  acceleration.onchange = () => {
    state.settings.replyAccelerationMode = acceleration.value as NonNullable<PersistedState['settings']['replyAccelerationMode']>;
    lastRenderedSettingsKey = computeSettingsFingerprint(state);
    void saveState(state).catch((error: unknown) => showComposerError(error instanceof Error ? error.message : String(error)));
  };

  const godViewToggle = el<HTMLInputElement>('spectatorGodViewToggle');
  godViewToggle.checked = Boolean(state.settings.spectatorGodView);
  godViewToggle.onchange = () => {
    state.settings.spectatorGodView = godViewToggle.checked;
    lastRenderedSettingsKey = computeSettingsFingerprint(state);
    renderMode();
    void saveState(state).catch((error: unknown) => showComposerError(error instanceof Error ? error.message : String(error)));
  };

  renderQaSettings();
  renderOrderedProviderChecklist(
    'roundtableProviderSettings',
    () => state.settings.roundtableProviders,
    async (next) => {
      state.settings.roundtableProviders = next;
      syncBlankExpertSessionAssignments();
      await saveState(state);
      lastRenderedSettingsKey = computeSettingsFingerprint(state);
      if (state.activeMode === 'roundtable' || state.activeMode === 'expert') renderMessages();
    },
    (pid) => providerById[pid].enabled
      ? createPresetSelect(state.settings.expertPresetByProvider[pid], `${providerById[pid].label} 专家预设`, async (presetId) => {
          if (presetId) state.settings.expertPresetByProvider[pid] = presetId;
          else delete state.settings.expertPresetByProvider[pid];
          syncBlankExpertSessionAssignments();
          await saveState(state);
          lastRenderedSettingsKey = computeSettingsFingerprint(state);
        })
      : null
  );
  renderWerewolfSettings();
  renderClocktowerSettings();
  renderUndercoverSettings();
  renderSoupSettings();
  updateSettingsSummaryBadges();
}

function actionIconButton(icon: string, title: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'mini-icon-button';
  button.title = title;
  button.setAttribute('aria-label', title);
  button.innerHTML = icon;
  return button;
}

function closeExpertEditor(): void {
  editingExpertId = null;
  el<HTMLInputElement>('expertNameInput').value = '';
  el<HTMLTextAreaElement>('expertPromptInput').value = '';
  el<HTMLElement>('expertPresetHint').textContent = '';
  el<HTMLElement>('expertEditor').classList.add('hidden');
}

function openExpertEditor(preset?: ExpertPreset): void {
  editingExpertId = preset?.id ?? null;
  el<HTMLInputElement>('expertNameInput').value = preset?.name ?? '';
  el<HTMLTextAreaElement>('expertPromptInput').value = preset?.prompt ?? '';
  el<HTMLElement>('expertPresetHint').textContent = '';
  el<HTMLElement>('expertEditor').classList.remove('hidden');
  el<HTMLInputElement>('expertNameInput').focus();
}

function renderExpertPresets(): void {
  const list = el<HTMLElement>('expertPresetList');
  list.replaceChildren();
  if (!state.expertPresets.length) {
    const empty = document.createElement('p');
    empty.className = 'drawer-empty';
    empty.textContent = '还没有专家预设。';
    list.append(empty);
    return;
  }
  for (const preset of state.expertPresets) {
    const row = document.createElement('div');
    row.className = 'expert-row';
    const name = document.createElement('span');
    name.textContent = preset.name;
    const edit = actionIconButton(ICON_EDIT, '编辑专家');
    edit.addEventListener('click', () => openExpertEditor(preset));
    const remove = actionIconButton(ICON_DELETE, '删除专家');
    remove.addEventListener('click', async () => {
      if (!window.confirm(`删除专家“${preset.name}”？已有历史会话中的专家快照不会受影响。`)) return;
      state.expertPresets = state.expertPresets.filter((item) => item.id !== preset.id);
      for (const provider of PROVIDERS) {
        if (state.settings.expertPresetByProvider[provider.id] === preset.id) delete state.settings.expertPresetByProvider[provider.id];
        if (state.settings.qaPresetByProvider[provider.id] === preset.id) delete state.settings.qaPresetByProvider[provider.id];
      }
      syncBlankExpertSessionAssignments();
      await saveState(state);
      renderExpertPresets();
      renderSettings();
      if (editingExpertId === preset.id) closeExpertEditor();
    });
    row.append(name, edit, remove);
    list.append(row);
  }
}

async function saveExpertPreset(): Promise<void> {
  const name = el<HTMLInputElement>('expertNameInput').value.trim();
  const prompt = el<HTMLTextAreaElement>('expertPromptInput').value.trim();
  const hint = el<HTMLElement>('expertPresetHint');
  if (!name || !prompt) {
    hint.textContent = '名称和预设提示词都不能为空。';
    return;
  }
  const now = Date.now();
  if (editingExpertId) {
    const preset = state.expertPresets.find((item) => item.id === editingExpertId);
    if (preset) Object.assign(preset, { name, prompt, updatedAt: now });
  } else {
    state.expertPresets.push({ id: id('expert'), name, prompt, createdAt: now, updatedAt: now });
  }
  syncBlankExpertSessionAssignments();
  await saveState(state);
  closeExpertEditor();
  renderExpertPresets();
  renderSettings();
}

function exportExpertPresets(): void {
  if (!state.expertPresets.length) {
    showComposerError('当前没有可导出的专家预设。');
    return;
  }
  const payload = buildExpertPresetTransferFile(state.expertPresets);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `multi-ai-roundtable-experts-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showComposerError(`已导出 ${state.expertPresets.length} 个专家预设。`);
}

async function importExpertPresets(file: File): Promise<void> {
  try {
    if (file.size > 5 * 1024 * 1024) throw new Error('JSON 文件超过 5 MB，已拒绝导入。');
    const incoming = parseExpertPresetTransferFile(await file.text());
    const merged = mergeExpertPresets(state.expertPresets, incoming, Date.now(), () => id('expert'));
    state.expertPresets = merged.presets;
    syncBlankExpertSessionAssignments();
    await saveState(state);
    closeExpertEditor();
    renderExpertPresets();
    renderSettings();
    const parts = [`新增 ${merged.added}`];
    if (merged.updated) parts.push(`更新 ${merged.updated}`);
    if (merged.unchanged) parts.push(`未变 ${merged.unchanged}`);
    showComposerError(`专家预设导入完成：${parts.join('，')}。`);
  } catch (error) {
    showComposerError(error instanceof Error ? `导入失败：${error.message}` : '导入失败：未知错误');
  }
}

let qiniuPresetBusy = false;

function showQiniuPresetStatus(message: string, error = false): void {
  const status = el<HTMLElement>('qiniuPresetStatus');
  status.textContent = message;
  status.classList.toggle('error', error);
}

function updateQiniuPresetConfigState(): void {
  const configured = Boolean(el<HTMLInputElement>('qiniuEndpoint').value.trim()
    && el<HTMLInputElement>('qiniuAccessKey').value.trim()
    && el<HTMLInputElement>('qiniuSecretKey').value.trim());
  el<HTMLElement>('qiniuPresetConfigState').textContent = configured ? '已配置' : '未配置';
}

async function loadQiniuPresetFields(): Promise<void> {
  const [local, session] = await Promise.all([
    chrome.storage.local.get(CLOUD_CONFIG_STORAGE_KEY),
    chrome.storage.session.get(CLOUD_SECRET_SESSION_KEY)
  ]);
  const data = (local[CLOUD_CONFIG_STORAGE_KEY] ?? {}) as Partial<QiniuCloudConfig>;
  el<HTMLInputElement>('qiniuEndpoint').value = data.endpoint ?? '';
  el<HTMLInputElement>('qiniuAccessKey').value = data.accessKey ?? '';
  el<HTMLInputElement>('qiniuSecretKey').value = typeof session[CLOUD_SECRET_SESSION_KEY] === 'string'
    ? session[CLOUD_SECRET_SESSION_KEY] : '';
  updateQiniuPresetConfigState();
}

async function persistQiniuPresetFields(): Promise<QiniuCloudConfig> {
  const endpoint = el<HTMLInputElement>('qiniuEndpoint').value.trim();
  const accessKey = el<HTMLInputElement>('qiniuAccessKey').value.trim();
  const secretKey = el<HTMLInputElement>('qiniuSecretKey').value.trim();
  parseQiniuEndpoint(endpoint);
  if (!accessKey) throw new Error('请填写七牛云 AccessKey。');
  await Promise.all([
    chrome.storage.local.set({ [CLOUD_CONFIG_STORAGE_KEY]: { endpoint, accessKey } }),
    secretKey ? chrome.storage.session.set({ [CLOUD_SECRET_SESSION_KEY]: secretKey })
      : chrome.storage.session.remove(CLOUD_SECRET_SESSION_KEY)
  ]);
  updateQiniuPresetConfigState();
  return { endpoint, accessKey, secretKey };
}

function setQiniuPresetBusy(busy: boolean): void {
  qiniuPresetBusy = busy;
  for (const buttonId of ['cloudUploadExpertsButton', 'cloudDownloadExpertsButton',
    'qiniuSaveConfig', 'qiniuUpload', 'qiniuDownloadMerge', 'qiniuDownloadReplace']) {
    el<HTMLButtonElement>(buttonId).disabled = busy;
  }
}

async function saveQiniuPresetConfig(): Promise<void> {
  if (qiniuPresetBusy) return;
  try {
    setQiniuPresetBusy(true);
    await persistQiniuPresetFields();
    showQiniuPresetStatus('七牛云配置已保存在当前浏览器。');
  } catch (error) {
    showQiniuPresetStatus(error instanceof Error ? error.message : '保存配置失败。', true);
  } finally { setQiniuPresetBusy(false); }
}

async function runQiniuPresetAction(action: 'upload' | 'merge' | 'replace'): Promise<void> {
  if (qiniuPresetBusy) return;
  const panel = el<HTMLDetailsElement>('qiniuPresetPanel');
  const endpoint = el<HTMLInputElement>('qiniuEndpoint').value.trim();
  const accessKey = el<HTMLInputElement>('qiniuAccessKey').value.trim();
  const secretKey = el<HTMLInputElement>('qiniuSecretKey').value.trim();
  if (!endpoint || !accessKey || !secretKey) {
    panel.open = true;
    showQiniuPresetStatus('请先填写存储桶 HTTPS 地址、AccessKey 和 SecretKey。', true);
    return;
  }
  if (action === 'upload' && !window.confirm('上传将覆盖云端 multi-ai-roundtable/experts.json，继续吗？')) return;
  if (action === 'replace' && !window.confirm('将以云端预设替换本地预设列表。云端不存在的本地预设会被删除，继续吗？')) return;
  setQiniuPresetBusy(true);
  panel.open = true;
  showQiniuPresetStatus(action === 'upload' ? '正在上传预设…' : '正在下载预设…');
  try {
    const config = await persistQiniuPresetFields();
    if (action === 'upload') {
      const latest = await loadState();
      if (!latest.expertPresets.length) throw new Error('本地还没有可备份的预设。');
      await uploadExpertPresetsJson(config, JSON.stringify(buildExpertPresetTransferFile(latest.expertPresets)));
      showQiniuPresetStatus(`已上传 ${latest.expertPresets.length} 条预设，云端同路径旧备份已覆盖。`);
      return;
    }

    const incoming = parseExpertPresetTransferFile(await downloadExpertPresetsJson(config));
    await refreshStateFromStorage();
    const merged = action === 'replace'
      ? replaceExpertPresets(state.expertPresets, incoming, Date.now(), () => id('expert'))
      : mergeExpertPresets(state.expertPresets, incoming, Date.now(), () => id('expert'));
    state.expertPresets = merged.presets;
    if (action === 'replace') {
      const validIds = new Set(state.expertPresets.map((preset) => preset.id));
      for (const provider of PROVIDERS) {
        if (state.settings.expertPresetByProvider[provider.id] && !validIds.has(state.settings.expertPresetByProvider[provider.id]!)) {
          delete state.settings.expertPresetByProvider[provider.id];
        }
        if (state.settings.qaPresetByProvider[provider.id] && !validIds.has(state.settings.qaPresetByProvider[provider.id]!)) {
          delete state.settings.qaPresetByProvider[provider.id];
        }
      }
    }
    syncBlankExpertSessionAssignments();
    await saveState(state);
    closeExpertEditor();
    renderExpertPresets();
    renderSettings();
    showQiniuPresetStatus(action === 'replace'
      ? `云端替换完成：当前 ${state.expertPresets.length} 条预设。`
      : `云端合并完成：新增 ${merged.added}、更新 ${merged.updated}、未变 ${merged.unchanged}。`);
  } catch (error) {
    showQiniuPresetStatus(error instanceof Error ? error.message : '七牛云操作失败。', true);
  } finally { setQiniuPresetBusy(false); }
}

function downloadMarkdown(filenameBase: string, markdown: string): void {
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${filenameBase.replace(/[\\/:*?"<>|]/g, '_').slice(0, 48) || 'export'}.md`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sessionMarkdown(session: ConversationSession): string {
  const lines = [
    `# ${session.title}`,
    '',
    `- 类型：${modeLabel(session.mode)}${session.mode === 'roundtable' && session.roundtableStyle === 'debate' ? '（正反辩论赛）' : ''}`,
    `- 创建时间：${new Date(session.createdAt).toLocaleString()}`,
    `- 更新时间：${new Date(session.updatedAt).toLocaleString()}`
  ];
  if (session.mode === 'expert') {
    const assignments = Object.entries(session.expertAssignments ?? {}) as [ProviderId, ExpertAssignmentSnapshot][];
    const labels = assignments.filter(([, expert]) => expert?.name).map(([provider, expert]) => `${providerLabel(provider)}：${expert.name}`);
    if (labels.length) lines.push(`- 专家配置：${labels.join('；')}`);
  }
  lines.push('', '## 对话', '');
  for (const message of session.messages) {
    if (message.role === 'system') continue;
    const tag = message.kind === 'summary' ? '（汇总结论）' : message.kind === 'blind_review' ? '（匿名盲评）' : '';
    const author = message.role === 'user' ? '用户' : `${providerDisplayLabel(session, message.provider)}${tag}`;
    lines.push(`### ${author}`, '');
    if (message.kind === 'blind_review' && message.blindMapping) {
      const mappingStr = Object.entries(message.blindMapping).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `候选 ${k} = ${providerLabel(v)}`).join(' · ');
      lines.push(`> 盲评映射：${mappingStr}`, '');
    }
    lines.push(message.text || (message.status === 'interrupted' ? '*已中断*' : ''), '');
    if (message.attachments?.length) {
      lines.push(message.attachments.map((item) => `- ${item.kind === 'image' ? '图片' : '附件'}：${item.name}`).join('\n'), '');
    }
    if (message.error) lines.push(`> 错误：${message.error}`, '');
  }
  return lines.join('\n').trimEnd() + '\n';
}

function werewolfGameMarkdown(game: WerewolfGameSession): string {
  const human = werewolfHumanPlayer(game);
  const lines = [
    `# ${game.title}`,
    '',
    '- 类型：狼人杀',
    `- 规则：${game.rulesetSnapshot.name}`,
    `- 状态：${werewolfStatusLabel(game)}`,
    `- 创建时间：${new Date(game.createdAt).toLocaleString()}`
  ];
  if (human) lines.push(`- 你的座位：${human.seat}号`, `- 你的身份：${ROLE_LABELS[human.role]}`);
  if (game.status === 'ended') {
    lines.push(`- 获胜阵营：${game.winner === 'wolf' ? '狼人阵营' : '好人阵营'}`);
    lines.push(`- 最终身份：${[...game.players].sort((a, b) => a.seat - b.seat).map((player) => `${player.seat}号 ${ROLE_LABELS[player.role]}`).join('；')}`);
  }
  lines.push('', '## 游戏记录', '');
  for (const event of humanVisibleEvents(game, false)) {
    if (!event.content || event.visibility.type === 'system') continue;
    const author = event.authorSeat
      ? `${event.authorSeat}号${playerBySeatUi(game, event.authorSeat)?.controller === 'human' ? ' · 你' : ''}`
      : event.visibility.type === 'wolf' ? '狼人频道' : event.visibility.type === 'private' ? '私密信息' : '主持人';
    lines.push(`### ${author}`, '', event.content, '');
  }
  return lines.join('\n').trimEnd() + '\n';
}

function clocktowerGameMarkdown(game: ClocktowerGameSession): string {
  const human = clocktowerHumanPlayer(game);
  const lines = [
    `# ${game.title}`,
    '',
    '- 类型：迷雾议会',
    `- 人数：${game.rulesetSnapshot.playerCount}`,
    `- 状态：${clocktowerStatusLabel(game)}`
  ];
  if (human) {
    lines.push(`- 你的座位：${human.seat}号`, `- 你认知的角色：${clocktowerRoleById[human.perceivedCharacter].name}`);
  }
  if (game.status === 'ended') {
    lines.push(`- 获胜阵营：${game.winner === 'good' ? '善良' : '邪恶'}（${game.winnerReason ?? ''}）`);
    lines.push(`- 最终角色：${[...game.players].sort((a, b) => a.seat - b.seat).map((player) => `${player.seat}号 ${clocktowerRoleById[player.trueCharacter].name}`).join('；')}`);
  }
  lines.push('', '## 游戏记录', '');
  for (const event of clocktowerViewerEvents(game, false)) {
    if (!event.content || event.type === 'phase') continue;
    if (game.status !== 'ended' && event.visibility.type === 'storyteller') continue;
    const author = event.authorSeat ? `${event.authorSeat}号` : event.visibility.type === 'private' ? '私密信息' : '说书人';
    lines.push(`### ${author}`, '', event.content, '');
  }
  return lines.join('\n').trimEnd() + '\n';
}

async function deleteWerewolfGame(game: WerewolfGameSession): Promise<void> {
  if (game.status === 'running' || game.status === 'waiting_human' || game.pendingTurn || game.pendingParallelTurns?.length) {
    showComposerError('请先中断正在运行的狼人杀对局');
    return;
  }
  if (!window.confirm(`删除狼人杀对局“${game.title}”？`)) return;
  try {
    await runtimeMessage({ type: 'DELETE_WEREWOLF_GAME', gameId: game.id });
    await refreshStateFromStorage();
    renderHistory();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

async function deleteClocktowerGame(game: ClocktowerGameSession): Promise<void> {
  if (game.status === 'running' || game.status === 'waiting_human' || game.pendingTurn) {
    showComposerError('请先中断正在运行的迷雾议会对局');
    return;
  }
  if (!window.confirm(`删除迷雾议会对局“${game.title}”？`)) return;
  try {
    await runtimeMessage({ type: 'DELETE_CLOCKTOWER_GAME', gameId: game.id });
    await refreshStateFromStorage();
    renderHistory();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

async function deleteUndercoverGame(game: UndercoverGameSession): Promise<void> {
  if (game.status === 'running' || game.status === 'waiting_human' || game.pendingTurn) {
    showComposerError('请先中断正在运行的谁是卧底对局');
    return;
  }
  if (!window.confirm(`删除谁是卧底对局“${game.title}”？`)) return;
  try {
    await runtimeMessage({ type: 'DELETE_UNDERCOVER_GAME', gameId: game.id });
    await refreshStateFromStorage();
    renderHistory();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

async function deleteSoupGame(game: SoupGameSession): Promise<void> {
  if (game.status === 'running' || game.status === 'waiting_human' || game.pendingTurn) {
    showComposerError('请先中断正在运行的海龟汤对局');
    return;
  }
  if (!window.confirm(`删除海龟汤对局“${game.title}”？`)) return;
  try {
    await runtimeMessage({ type: 'DELETE_SOUP_GAME', gameId: game.id });
    await refreshStateFromStorage();
    renderHistory();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

async function deleteSession(session: ConversationSession): Promise<void> {
  if (session.execution?.status === 'running' || Object.keys(session.pendingOperations ?? {}).length > 0) {
    showComposerError('请先中断正在运行的会话再删除');
    return;
  }
  if (!window.confirm(`删除会话“${session.title}”？此操作只删除扩展本地记录。`)) return;
  try {
    state.conversations = state.conversations.filter((item) => item.id !== session.id);
    if (state.activeConversationIds[session.mode] === session.id) createSession(session.mode);
    await saveState(state);
    renderHistory();
    renderMode();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}

function appendHistoryGameSection<T extends { id: string; title: string; updatedAt: number }>(
  body: HTMLElement,
  headingText: string,
  items: T[],
  activeId: string | undefined,
  statusText: (item: T) => string,
  onSelect: (item: T) => Promise<void>,
  onExport: (item: T) => void,
  onDelete: (item: T) => Promise<void>
): void {
  const section = document.createElement('section');
  section.className = 'history-section';
  const heading = document.createElement('h3');
  heading.textContent = headingText;
  section.append(heading);
  const sorted = [...items].sort((a, b) => b.updatedAt - a.updatedAt);
  if (!sorted.length) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = '暂无对局';
    section.append(empty);
  }
  for (const item of sorted) {
    const card = document.createElement('div');
    card.className = `history-card ${activeId === item.id ? 'active' : ''}`;
    const title = document.createElement('button');
    title.type = 'button';
    title.className = 'history-title';
    title.textContent = `${item.title} · ${statusText(item)}`;
    title.addEventListener('click', () => {
      forceNextScrollBottom = true;
      void onSelect(item).catch((err: Error) => showComposerError(err.message));
    });
    const expBtn = actionIconButton(ICON_EXPORT, '导出为 Markdown');
    expBtn.addEventListener('click', () => onExport(item));
    const delBtn = actionIconButton(ICON_DELETE, '删除对局');
    delBtn.addEventListener('click', () => void onDelete(item));
    card.append(title, expBtn, delBtn);
    section.append(card);
  }
  body.append(section);
}

function renderHistory(): void {
  const body = el<HTMLElement>('historyBody');
  body.replaceChildren();
  const modes: ConversationMode[] = ['qa', 'roundtable', 'expert'];
  for (const mode of modes) {
    const section = document.createElement('section');
    section.className = 'history-section';
    const heading = document.createElement('h3');
    heading.textContent = modeLabel(mode);
    section.append(heading);
    const sessions = [...state.conversations].filter((session) => session.mode === mode && session.messages.length).sort((a, b) => b.updatedAt - a.updatedAt);
    if (!sessions.length) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = '暂无会话';
      section.append(empty);
    }
    for (const session of sessions) {
      const card = document.createElement('div');
      card.className = `history-card ${state.activeConversationIds[mode] === session.id ? 'active' : ''}`;
      const title = document.createElement('button');
      title.type = 'button';
      title.className = 'history-title';
      title.textContent = session.title;
      title.addEventListener('click', async () => {
        state.activeMode = mode;
        state.activeConversationIds[mode] = session.id;
        forceNextScrollBottom = true;
        el<HTMLElement>('historyOverlay').classList.add('hidden');
        clearComposer();
        renderMode();
        await saveState(state);
      });
      const exportButton = actionIconButton(ICON_EXPORT, '导出为 Markdown');
      exportButton.addEventListener('click', () => downloadMarkdown(session.title, sessionMarkdown(session)));
      const deleteButton = actionIconButton(ICON_DELETE, '删除会话');
      deleteButton.addEventListener('click', () => void deleteSession(session));
      card.append(title, exportButton, deleteButton);
      section.append(card);
    }
    body.append(section);
  }

  appendHistoryGameSection(
    body,
    '狼人杀',
    state.werewolfGames,
    state.activeWerewolfGameId,
    werewolfStatusLabel,
    async (game) => {
      await runtimeMessage({ type: 'SET_ACTIVE_WEREWOLF_GAME', gameId: game.id });
      state.activeMode = 'werewolf';
      state.lastGameMode = 'werewolf';
      state.activeWerewolfGameId = game.id;
      closeOverlay('historyOverlay');
      clearComposer();
      renderMode();
      await saveState(state);
    },
    (game) => downloadMarkdown(game.title, werewolfGameMarkdown(game)),
    deleteWerewolfGame
  );

  appendHistoryGameSection(
    body,
    '迷雾议会',
    state.clocktowerGames,
    state.activeClocktowerGameId,
    clocktowerStatusLabel,
    async (game) => {
      await runtimeMessage({ type: 'SET_ACTIVE_CLOCKTOWER_GAME', gameId: game.id });
      state.activeMode = 'clocktower';
      state.lastGameMode = 'clocktower';
      state.activeClocktowerGameId = game.id;
      clocktowerSelectedTargets = [];
      closeOverlay('historyOverlay');
      clearComposer();
      renderMode();
      await saveState(state);
    },
    (game) => downloadMarkdown(game.title, clocktowerGameMarkdown(game)),
    deleteClocktowerGame
  );

  appendHistoryGameSection(
    body,
    '谁是卧底',
    state.undercoverGames,
    state.activeUndercoverGameId,
    undercoverStatusLabel,
    async (game) => {
      await runtimeMessage({ type: 'SET_ACTIVE_UNDERCOVER_GAME', gameId: game.id });
      state.activeMode = 'undercover';
      state.lastGameMode = 'undercover';
      state.activeUndercoverGameId = game.id;
      closeOverlay('historyOverlay');
      clearComposer();
      renderMode();
      await saveState(state);
    },
    (game) => downloadMarkdown(game.title, undercoverGameToMarkdown(game, providerLabel)),
    deleteUndercoverGame
  );

  appendHistoryGameSection(
    body,
    'AI 海龟汤',
    state.soupGames,
    state.activeSoupGameId,
    soupStatusLabel,
    async (game) => {
      await runtimeMessage({ type: 'SET_ACTIVE_SOUP_GAME', gameId: game.id });
      state.activeMode = 'soup';
      state.lastGameMode = 'soup';
      state.activeSoupGameId = game.id;
      closeOverlay('historyOverlay');
      clearComposer();
      renderMode();
      await saveState(state);
    },
    (game) => downloadMarkdown(game.title, soupGameToMarkdown(game, providerLabel)),
    deleteSoupGame
  );
}

async function newConversation(): Promise<void> {
  const mode = state.activeMode;
  if (mode === 'leaderboard') {
    state.activeMode = 'werewolf';
    state.lastGameMode = 'werewolf';
    renderMode();
    await saveState(state);
    return;
  }
  if (mode === 'werewolf') {
    const game = activeWerewolfGame();
    if (game?.status === 'running' || game?.status === 'waiting_human') return showComposerError('请先中断当前狼人杀对局再新开一局');
    await runtimeMessage({ type: 'SET_ACTIVE_WEREWOLF_GAME' }).catch((e: Error) => showComposerError(e.message));
    state.activeWerewolfGameId = undefined;
    clearComposer();
    renderMode();
    return;
  }
  if (mode === 'clocktower') {
    const game = activeClocktowerGame();
    if (game?.status === 'running' || game?.status === 'waiting_human') return showComposerError('请先中断当前迷雾议会对局再新开一局');
    await runtimeMessage({ type: 'SET_ACTIVE_CLOCKTOWER_GAME' }).catch((e: Error) => showComposerError(e.message));
    state.activeClocktowerGameId = undefined;
    clocktowerSelectedTargets = [];
    clearComposer();
    renderMode();
    return;
  }
  if (mode === 'undercover') {
    const game = activeUndercoverGame();
    if (game?.status === 'running' || game?.status === 'waiting_human') return showComposerError('请先中断当前谁是卧底对局再新开一局');
    await runtimeMessage({ type: 'SET_ACTIVE_UNDERCOVER_GAME' }).catch((e: Error) => showComposerError(e.message));
    state.activeUndercoverGameId = undefined;
    clearComposer();
    renderMode();
    return;
  }
  if (mode === 'soup') {
    const game = activeSoupGame();
    if (game?.status === 'running' || game?.status === 'waiting_human') return showComposerError('请先中断当前海龟汤对局再新开一局');
    await runtimeMessage({ type: 'SET_ACTIVE_SOUP_GAME' }).catch((e: Error) => showComposerError(e.message));
    state.activeSoupGameId = undefined;
    clearComposer();
    renderMode();
    return;
  }
  const current = activeSession();
  if (current.execution?.status === 'running' || Object.keys(current.pendingOperations ?? {}).length > 0) {
    return showComposerError('请先中断当前正在运行的对话再新建会话');
  }
  createSession(mode);
  forceNextScrollBottom = true;
  clearComposer();
  renderMode();
  await saveState(state);
}

function openOverlay(idValue: string): void {
  el<HTMLElement>(idValue).classList.remove('hidden');
}

function closeOverlay(idValue: string): void {
  el<HTMLElement>(idValue).classList.add('hidden');
}

function isEditingInsideOverlay(overlay: HTMLElement): boolean {
  const active = document.activeElement;
  if (!active || !overlay.contains(active)) return false;
  return active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement;
}

function applyIncomingState(loaded: PersistedState): void {
  state = loaded;
  uiBaseline = structuredClone(state);
  ensureActiveSession('qa');
  ensureActiveSession('roundtable');
  ensureActiveSession('expert');
  renderMode();
  const settingsOverlay = el<HTMLElement>('settingsOverlay');
  if (!settingsOverlay.classList.contains('hidden')) {
    const nextKey = computeSettingsFingerprint(state);
    if (nextKey !== lastRenderedSettingsKey && !isEditingInsideOverlay(settingsOverlay)) {
      renderSettings();
    } else {
      updateSettingsSummaryBadges();
    }
  }
  const expertOverlay = el<HTMLElement>('expertOverlay');
  if (!expertOverlay.classList.contains('hidden') && !isEditingInsideOverlay(expertOverlay)) renderExpertPresets();
  if (!el<HTMLElement>('historyOverlay').classList.contains('hidden')) renderHistory();
}

async function refreshStateFromStorage(): Promise<void> {
  applyIncomingState(await loadState());
}

function wireOverlay(overlayId: string, closeButtonId: string): void {
  const overlay = el<HTMLElement>(overlayId);
  el<HTMLButtonElement>(closeButtonId).addEventListener('click', () => closeOverlay(overlayId));
  overlay.addEventListener('click', (event) => { if (event.target === overlay) closeOverlay(overlayId); });
}

function wireEvents(): void {
  document.querySelectorAll<HTMLButtonElement>('.mode-tab').forEach((tab) => tab.addEventListener('click', async () => {
    const raw = tab.dataset.mode;
    if (raw === 'games') {
      state.activeMode = state.lastGameMode ?? 'werewolf';
    } else {
      state.activeMode = raw as Mode;
      if (isConversationMode(state.activeMode)) ensureActiveSession(state.activeMode);
    }
    forceNextScrollBottom = true;
    clearComposer();
    renderMode();
    await saveState(state);
  }));

  document.querySelectorAll<HTMLButtonElement>('.game-subtab[data-game-mode]').forEach((btn) => btn.addEventListener('click', async () => {
    const gameMode = btn.dataset.gameMode as GameSubMode;
    state.activeMode = gameMode;
    state.lastGameMode = gameMode;
    forceNextScrollBottom = true;
    clearComposer();
    renderMode();
    await saveState(state);
  }));

  el<HTMLButtonElement>('newConversationButton').addEventListener('click', () => void newConversation());
  el<HTMLButtonElement>('fullscreenButton').addEventListener('click', () => void runtimeMessage({ type: 'OPEN_FULLSCREEN' }));
  el<HTMLButtonElement>('settingsButton').addEventListener('click', () => {
    renderSettings();
    openOverlay('settingsOverlay');
    void refreshProviderAvailability(PROVIDERS.map((provider) => provider.id));
  });
  el<HTMLButtonElement>('refreshProviderStatusButton').addEventListener('click', () => {
    const btn = el<HTMLButtonElement>('refreshProviderStatusButton');
    btn.disabled = true;
    btn.textContent = '检测中…';
    void refreshProviderAvailability(PROVIDERS.map((provider) => provider.id)).finally(() => {
      btn.disabled = false;
      btn.textContent = '刷新状态';
    });
  });
  el<HTMLButtonElement>('expertPresetButton').addEventListener('click', () => {
    renderExpertPresets();
    openOverlay('expertOverlay');
    void loadQiniuPresetFields().catch(() => showQiniuPresetStatus('读取本地七牛云配置失败。', true));
  });
  el<HTMLButtonElement>('historyButton').addEventListener('click', () => { renderHistory(); openOverlay('historyOverlay'); });
  el<HTMLButtonElement>('clocktowerScriptButton').addEventListener('click', () => { renderClocktowerScript(); openOverlay('clocktowerScriptOverlay'); });
  wireOverlay('settingsOverlay', 'closeSettingsButton');
  wireOverlay('expertOverlay', 'closeExpertButton');
  wireOverlay('historyOverlay', 'closeHistoryButton');
  wireOverlay('clocktowerScriptOverlay', 'closeClocktowerScriptButton');

  el<HTMLButtonElement>('newExpertButton').addEventListener('click', () => openExpertEditor());
  el<HTMLButtonElement>('addBuiltinExpertsButton').addEventListener('click', () => {
    const present = new Set(state.expertPresets.map((preset) => preset.id));
    const added = BUILTIN_EXPERT_PRESETS.filter((preset) => !present.has(preset.id));
    state.expertPresets.push(...structuredClone(added));
    void saveState(state).then(() => {
      renderExpertPresets();
      if (state.activeMode === 'expert') renderMessages();
      showComposerError(added.length ? `已添加 ${added.length} 个专家模板` : '精选模板已全部存在');
    }).catch((error: Error) => showComposerError(error.message));
  });
  el<HTMLButtonElement>('saveExpertButton').addEventListener('click', () => void saveExpertPreset());
  el<HTMLButtonElement>('cancelExpertButton').addEventListener('click', closeExpertEditor);
  const expertImportInput = el<HTMLInputElement>('expertImportInput');
  el<HTMLButtonElement>('importExpertsButton').addEventListener('click', () => {
    expertImportInput.value = '';
    expertImportInput.click();
  });
  el<HTMLButtonElement>('exportExpertsButton').addEventListener('click', exportExpertPresets);
  el<HTMLButtonElement>('cloudUploadExpertsButton').addEventListener('click', () => void runQiniuPresetAction('upload'));
  el<HTMLButtonElement>('cloudDownloadExpertsButton').addEventListener('click', () => void runQiniuPresetAction('merge'));
  el<HTMLButtonElement>('qiniuSaveConfig').addEventListener('click', () => void saveQiniuPresetConfig());
  el<HTMLButtonElement>('qiniuUpload').addEventListener('click', () => void runQiniuPresetAction('upload'));
  el<HTMLButtonElement>('qiniuDownloadMerge').addEventListener('click', () => void runQiniuPresetAction('merge'));
  el<HTMLButtonElement>('qiniuDownloadReplace').addEventListener('click', () => void runQiniuPresetAction('replace'));
  for (const fieldId of ['qiniuEndpoint', 'qiniuAccessKey', 'qiniuSecretKey']) {
    el<HTMLInputElement>(fieldId).addEventListener('input', updateQiniuPresetConfigState);
  }
  expertImportInput.addEventListener('change', () => {
    const file = expertImportInput.files?.[0];
    expertImportInput.value = '';
    if (file) void importExpertPresets(file);
  });

  el<HTMLButtonElement>('attachButton').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => { if (fileInput.files) void addFiles(fileInput.files); });
  messageInput.addEventListener('paste', (event) => {
    const files = [...(event.clipboardData?.files ?? [])];
    if (files.length) void addFiles(files);
  });
  messageInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      if (state.activeMode === 'qa') {
        event.preventDefault();
        if (!Object.keys(activeSession().pendingOperations ?? {}).length) void handleQaSend();
        return;
      }
      if (state.activeMode === 'werewolf' && humanTextTurn(activeWerewolfGame()?.pendingHumanAction)) {
        event.preventDefault();
        void handleWerewolfHumanTextSend();
        return;
      }
      if (state.activeMode === 'clocktower' && clocktowerHumanTextTurn(activeClocktowerGame()?.pendingHumanAction)) {
        event.preventDefault();
        void handleClocktowerHumanTextSend();
        return;
      }
      if (state.activeMode === 'undercover' && activeUndercoverGame()?.pendingHumanAction && !activeUndercoverGame()!.pendingHumanAction!.expectedActions.length) {
        event.preventDefault();
        void handleUndercoverHumanTextSend();
        return;
      }
      if (state.activeMode === 'soup' && activeSoupGame()?.pendingHumanAction) {
        event.preventDefault();
        void handleSoupHumanSend(activeSoupGame()?.pendingHumanAction?.kind === 'final_solve');
      }
    }
  });

  qaSendButton.addEventListener('click', () => void handleQaSend());
  roundActionButton.addEventListener('click', () => void handleSequentialAction());
  el<HTMLButtonElement>('summaryActionButton').addEventListener('click', () => {
    if (!isConversationMode(state.activeMode)) return;
    const sessionId = activeSession().id;
    const provider = el<HTMLSelectElement>('summaryProviderSelect').value as ProviderId;
    if (!providerById[provider]) return showComposerError('请选择评审模型');
    forceNextScrollBottom = true;
    void runtimeMessage({ type: 'SUMMARIZE_SESSION', sessionId, provider })
      .then(() => showComposerError('已提交汇总结论请求'))
      .catch((error: Error) => showComposerError(error.message));
  });
  el<HTMLButtonElement>('blindReviewActionButton').addEventListener('click', () => {
    if (!isConversationMode(state.activeMode)) return;
    const sessionId = activeSession().id;
    const provider = el<HTMLSelectElement>('summaryProviderSelect').value as ProviderId;
    if (!providerById[provider]) return showComposerError('请选择盲评裁判模型');
    forceNextScrollBottom = true;
    void runtimeMessage({ type: 'BLIND_REVIEW_SESSION', sessionId, provider })
      .then(() => showComposerError('已提交匿名盲评请求（候选顺序已随机打乱）'))
      .catch((error: Error) => showComposerError(error.message));
  });

  el<HTMLButtonElement>('werewolfActionButton').addEventListener('click', () => void handleWerewolfAction());
  el<HTMLButtonElement>('werewolfHumanSendButton').addEventListener('click', () => void handleWerewolfHumanTextSend());
  el<HTMLButtonElement>('clocktowerActionButton').addEventListener('click', () => void handleClocktowerAction());
  el<HTMLButtonElement>('clocktowerHumanSendButton').addEventListener('click', () => void handleClocktowerHumanTextSend());
  el<HTMLButtonElement>('undercoverActionButton').addEventListener('click', () => void handleUndercoverAction());
  el<HTMLButtonElement>('undercoverHumanSendButton').addEventListener('click', () => void handleUndercoverHumanTextSend());
  el<HTMLButtonElement>('soupActionButton').addEventListener('click', () => void handleSoupAction());
  el<HTMLButtonElement>('soupAskButton').addEventListener('click', () => void handleSoupHumanSend(false));
  el<HTMLButtonElement>('soupSolveButton').addEventListener('click', () => void handleSoupHumanSend(true));

  roundRange.addEventListener('input', () => { roundNumber.value = roundRange.value; });
  roundRange.addEventListener('change', () => {
    const session = activeSession();
    if (!isSequentialMode(session.mode)) return;
    session.rounds = Number(roundRange.value);
    if (session.execution) session.execution.targetRounds = session.rounds;
    touchSession(session);
    void saveState(state);
  });
  roundNumber.addEventListener('change', () => {
    const session = activeSession();
    if (!isSequentialMode(session.mode)) return;
    const value = Math.max(1, Math.min(99, Math.trunc(Number(roundNumber.value) || 1)));
    session.rounds = value;
    if (session.execution) session.execution.targetRounds = value;
    roundNumber.value = String(value);
    roundRange.value = String(Math.min(8, value));
    touchSession(session);
    void saveState(state);
  });
  el<HTMLSelectElement>('checkpointModeSelect').addEventListener('change', (event) => {
    const session = activeSession();
    if (!isSequentialMode(session.mode)) return;
    session.checkpointMode = (event.target as HTMLSelectElement).value as CheckpointMode;
    touchSession(session);
    void saveState(state);
  });
  el<HTMLSelectElement>('roundtableStyleSelect').addEventListener('change', (event) => {
    const session = activeSession();
    if (session.mode !== 'roundtable') return;
    session.roundtableStyle = (event.target as HTMLSelectElement).value as RoundtableStyle;
    touchSession(session);
    renderMode();
    void saveState(state);
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.source !== 'background' || message.type !== 'STREAM_DELTA') return;
    const owner = state.conversations.find((session) => session.pendingOperations?.[message.operationId]);
    const operation = owner?.pendingOperations?.[message.operationId];
    if (!owner || !operation || operation.provider !== message.provider) return;
    const text = typeof message.text === 'string' ? message.text : '';
    liveStreamText.set(operation.messageId, text);
    if (isActiveConversation(owner)) updateStreamingBubbleInPlace(operation.messageId, text);
  });
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' || !changes[STORAGE_KEY]) return;
    const nextVal = changes[STORAGE_KEY].newValue as Partial<PersistedState> | undefined;
    if (nextVal) applyIncomingState(normalizeLoadedState(nextVal));
    else void refreshStateFromStorage();
  });
}

async function init(): Promise<void> {
  document.body.classList.toggle('standalone', new URLSearchParams(location.search).get('standalone') === '1');
  state = await loadState();
  uiBaseline = structuredClone(state);
  ensureActiveSession('qa');
  ensureActiveSession('roundtable');
  ensureActiveSession('expert');
  wireEvents();
  renderMode();
  renderSettings();
  renderExpertPresets();
  renderAttachmentTray();
  await saveState(state);
}

void init();
