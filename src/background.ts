import { providerById } from './shared/providers';
import { loadState, STORAGE_KEY } from './shared/storage';
import type { ComposerPayload, ConversationMode, PersistedState, ProviderEvent, ProviderId } from './shared/types';
import { createBackgroundOrchestrator } from './background/orchestrator';
import { stashPayloadAttachments, cleanupOrphanAttachments } from './background/attachments';
import { updatePageFramePump } from './background/page-liveness';
import { createReplyForeground } from './background/reply-foreground';
import { classifyPrivateGameTabs, closeFinishedPrivateGamePages, createPrivateGameTab, forgetPrivateGameTab, isPrivateGameTab, preparePrivateGamePage, pulsePrivateGamePage, releaseInactivePrivateGamePages } from './background/private-game-pages';
import { createWerewolfEngine } from './background/werewolf-engine';
import type { WerewolfGameSession, WerewolfPendingTurn } from './game/werewolf/types';
import { createClocktowerEngine } from './background/clocktower-engine';
import type { ClocktowerGameSession, ClocktowerPendingTurn } from './game/clocktower/types';
import { createUndercoverEngine } from './background/undercover-engine';
import { createSoupEngine } from './background/soup-engine';
import { acceptTerminalProviderEvent, isProviderReplyActivity, isTerminalProviderEvent, TERMINAL_RECEIPT_PREFIX } from './background/provider-events';
import { gameReplyTiming, GAME_PREPARING_TIMEOUT_MS } from './background/game-reply-timing';

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);

const providerContentScripts: Partial<Record<ProviderId, string>> = {
  doubao: 'content/doubao.js',
  deepseek: 'content/deepseek.js',
  kimi: 'content/kimi.js',
  qwen: 'content/qwen.js',
  zhipu: 'content/zhipu.js',
  gpt: 'content/gpt.js',
  gemini: 'content/gemini.js',
  grok: 'content/grok.js',
  wenxin: 'content/wenxin.js',
  minimax: 'content/minimax.js',
  workbuddy: 'content/workbuddy.js',
  qwenwork: 'content/qwenwork.js',
  yuanbao: 'content/yuanbao.js'
};

const COMMAND_QUEUE_KEY = 'multiAiRoundtableCommandQueueV1';
const COMMAND_ALARM_PREFIX = 'multi-ai-command:';
const MANAGED_TABS_KEY = 'multiAiRoundtableManagedTabsV1';
const MANAGED_GROUPS_KEY = 'multiAiRoundtableManagedGroupsV1';
const QA_UNGROUPED_TABS_KEY = 'multiAiRoundtableQaUngroupedTabsV1';
const ISOLATION_MIGRATION_KEY = 'multiAiRoundtableIsolationMigrationV1';
const PROVIDER_WATCHDOG_ALARM = 'multi-ai-provider-watchdog';
const ORPHAN_OP_PREFIXES = [
  'multiAiRoundtableTerminal:',
  'multiAiRoundtableResponseBaseline:',
  'multiAiRoundtableDoubao:',
  'multiAiRoundtableKimi:',
  'multiAiRoundtableWenxin:',
  'multiAiRoundtableMinimax:',
  'multiAiRoundtableWorkbuddy:',
  'multiAiRoundtableQwenwork:'
];

const lastProviderActivity = new Map<string, number>();
const sendingOperations = new Set<string>();
let lastPrivateFocusPulseAt = 0;
const PRIVATE_FOCUS_PULSE_COOLDOWN_MS = 45000;
const PRIVATE_FOCUS_STALL_THRESHOLD_MS = 45000;

let wakeQueue: Promise<unknown> = Promise.resolve();
let watchdogRunning = false;
const commandInFlight = new Set<string>();
const wakeReleases = new Map<string, () => void>();
const framePumpTabs = new Map<number, ProviderId>();
const framePumpQueues = new Map<number, Promise<void>>();
const foregroundReplies = createReplyForeground(isManagedTab);
let replyAccelerationEnabled = true;
let lastReplyAccelerationMode: PersistedState['settings']['replyAccelerationMode'];
let replyAccelerationTimer: number | undefined;
let accelerationRunning = false;
let watchdogSyncRunning = false;
let watchdogSyncAgain = false;
let watchdogSyncTail: Promise<void> = Promise.resolve();

interface GenericGamePendingRecord {
  owner: 'werewolf' | 'clocktower' | 'undercover' | 'soup';
  operationId: string;
  provider: ProviderId;
  playerId: string;
  tabId?: number;
  phase: 'preparing' | 'active';
  startedAt: number;
  responseStartedAt?: number;
  responseLastActivityAt?: number;
  submissionUnconfirmedAt?: number;
}

function gamePendingTurns(game: WerewolfGameSession): WerewolfPendingTurn[] {
  return [game.pendingTurn, ...(game.pendingParallelTurns ?? [])].filter((item): item is WerewolfPendingTurn => Boolean(item));
}

function clocktowerPendingTurns(game: ClocktowerGameSession): ClocktowerPendingTurn[] {
  return game.pendingTurn ? [game.pendingTurn] : [];
}

function allGamePendingRecords(state: PersistedState): GenericGamePendingRecord[] {
  const list: GenericGamePendingRecord[] = [];
  for (const game of state.werewolfGames) {
    for (const op of gamePendingTurns(game)) {
      list.push({
        owner: 'werewolf',
        operationId: op.operationId,
        provider: op.provider,
        playerId: op.playerId,
        tabId: game.bindings[op.playerId]?.tabId,
        phase: op.phase,
        startedAt: op.startedAt,
        responseStartedAt: op.responseStartedAt,
        responseLastActivityAt: op.responseLastActivityAt,
        submissionUnconfirmedAt: op.submissionUnconfirmedAt
      });
    }
  }
  for (const game of state.clocktowerGames) {
    for (const op of clocktowerPendingTurns(game)) {
      list.push({
        owner: 'clocktower',
        operationId: op.operationId,
        provider: op.provider,
        playerId: op.playerId,
        tabId: game.bindings[op.playerId]?.tabId,
        phase: op.phase,
        startedAt: op.startedAt,
        responseStartedAt: op.responseStartedAt,
        responseLastActivityAt: op.responseLastActivityAt,
        submissionUnconfirmedAt: op.submissionUnconfirmedAt
      });
    }
  }
  for (const game of state.undercoverGames ?? []) {
    const op = game.pendingTurn;
    if (op) {
      list.push({
        owner: 'undercover',
        operationId: op.operationId,
        provider: op.provider,
        playerId: op.playerId,
        tabId: game.bindings[op.playerId]?.tabId,
        phase: op.phase,
        startedAt: op.startedAt,
        responseStartedAt: op.responseStartedAt,
        responseLastActivityAt: op.responseLastActivityAt,
        submissionUnconfirmedAt: op.submissionUnconfirmedAt
      });
    }
  }
  for (const game of state.soupGames ?? []) {
    const op = game.pendingTurn;
    if (op) {
      list.push({
        owner: 'soup',
        operationId: op.operationId,
        provider: op.provider,
        playerId: op.playerId,
        tabId: game.bindings[op.playerId]?.tabId,
        phase: op.phase,
        startedAt: op.startedAt,
        responseStartedAt: op.responseStartedAt,
        responseLastActivityAt: op.responseLastActivityAt,
        submissionUnconfirmedAt: op.submissionUnconfirmedAt
      });
    }
  }
  return list;
}

function allPrivateGameBindings(state: PersistedState) {
  return [
    ...state.werewolfGames.flatMap((g) => Object.values(g.bindings)),
    ...state.clocktowerGames.flatMap((g) => Object.values(g.bindings)),
    ...(state.undercoverGames ?? []).flatMap((g) => Object.values(g.bindings)),
    ...(state.soupGames ?? []).flatMap((g) => Object.values(g.bindings))
  ];
}

function assertExtensionUiSender(sender: chrome.runtime.MessageSender): void {
  if (sender.id && sender.id !== chrome.runtime.id) {
    throw new Error('拒绝来自未知扩展的控制指令');
  }
  const url = sender.url ?? sender.tab?.url;
  if (url && !url.startsWith(chrome.runtime.getURL('sidepanel/'))) {
    throw new Error('只有扩展控制台页面可以执行此操作');
  }
}

function needsForcedFramePump(provider?: ProviderId): boolean {
  return provider === 'doubao' || provider === 'minimax' || provider === 'workbuddy' || provider === 'qwenwork';
}

function queuePageFramePump(tabId: number, action: 'start' | 'stop'): Promise<void> {
  const task = (framePumpQueues.get(tabId) ?? Promise.resolve()).catch(() => undefined).then(async () => {
    if (action === 'stop') {
      const state = await loadState();
      const provider = framePumpTabs.get(tabId);
      const enabled = state.settings.replyAcceleration !== false || needsForcedFramePump(provider) || await isGameBoundTab(tabId);
      const conversationNeeds = enabled && state.conversations.some((session) => Object.values(session.pendingOperations ?? {}).some((operation) => (operation.provider === provider && operation.phase === 'preparing') || session.bindings[operation.provider]?.tabId === tabId));
      const gameNeeds = enabled && allGamePendingRecords(state).some((op) => (op.provider === provider && op.phase === 'preparing') || op.tabId === tabId);
      if (conversationNeeds || gameNeeds) return;
      framePumpTabs.delete(tabId);
    }
    await updatePageFramePump(tabId, action);
  });
  framePumpQueues.set(tabId, task);
  void task.finally(() => { if (framePumpQueues.get(tabId) === task) framePumpQueues.delete(tabId); }).catch(() => undefined);
  return task;
}

async function startPageFramePump(tabId: number, provider: ProviderId): Promise<void> {
  if (!replyAccelerationEnabled && !needsForcedFramePump(provider) && !await isGameBoundTab(tabId)) return;
  framePumpTabs.set(tabId, provider);
  await queuePageFramePump(tabId, 'start').catch(() => undefined);
}

type BackgroundCommand =
  | { id: string; type: 'qa'; sessionId: string; providers: ProviderId[]; payload: ComposerPayload; createdAt: number }
  | { id: string; type: 'sequential'; sessionId: string; providers: ProviderId[]; payload: ComposerPayload; targetRounds: number; createdAt: number }
  | { id: string; type: 'summary'; sessionId: string; provider: ProviderId; createdAt: number }
  | { id: string; type: 'blind_review'; sessionId: string; provider: ProviderId; createdAt: number };

type BackgroundCommandInput =
  | { type: 'qa'; sessionId: string; providers: ProviderId[]; payload: ComposerPayload }
  | { type: 'sequential'; sessionId: string; providers: ProviderId[]; payload: ComposerPayload; targetRounds: number }
  | { type: 'summary'; sessionId: string; provider: ProviderId }
  | { type: 'blind_review'; sessionId: string; provider: ProviderId };

let commandQueueTail: Promise<unknown> = Promise.resolve();
let workerKeepAliveCount = 0;
let workerKeepAliveTimer: number | undefined;

function retainWorker(): void {
  workerKeepAliveCount += 1;
  if (workerKeepAliveTimer !== undefined) return;
  const ping = () => { chrome.runtime.getPlatformInfo().catch(() => undefined); };
  ping();
  workerKeepAliveTimer = self.setInterval(ping, 15000) as unknown as number;
}

function releaseWorker(): void {
  workerKeepAliveCount = Math.max(0, workerKeepAliveCount - 1);
  if (workerKeepAliveCount || workerKeepAliveTimer === undefined) return;
  self.clearInterval(workerKeepAliveTimer);
  workerKeepAliveTimer = undefined;
}

async function mutateCommandQueue<T>(mutator: (queue: BackgroundCommand[]) => T | Promise<T>): Promise<T> {
  const task = commandQueueTail.then(async () => {
    const result = await chrome.storage.local.get(COMMAND_QUEUE_KEY);
    const queue = (result[COMMAND_QUEUE_KEY] as BackgroundCommand[] | undefined) ?? [];
    const value = await mutator(queue);
    await chrome.storage.local.set({ [COMMAND_QUEUE_KEY]: queue });
    return value;
  });
  commandQueueTail = task.then(() => undefined, () => undefined);
  return task;
}

async function enqueueCommand(command: BackgroundCommandInput): Promise<string> {
  const id = `command-${crypto.randomUUID()}`;
  const payloadSafe = 'payload' in command ? { ...command, payload: await stashPayloadAttachments(command.payload) } : command;
  const record = { ...payloadSafe, id, createdAt: Date.now() } as BackgroundCommand;
  await mutateCommandQueue((queue) => { queue.push(record); });
  await chrome.alarms.create(`${COMMAND_ALARM_PREFIX}${id}`, { when: Date.now() + 100 });
  return id;
}

async function processQueuedCommand(commandId: string): Promise<void> {
  if (commandInFlight.has(commandId)) return;
  commandInFlight.add(commandId);
  const command = await mutateCommandQueue((queue) => queue.find((item) => item.id === commandId));
  if (!command) { commandInFlight.delete(commandId); return; }
  retainWorker();
  try {
    if (command.type === 'qa') {
      await orchestrator.startQa({
        sessionId: command.sessionId,
        providers: command.providers,
        payload: command.payload
      });
    } else if (command.type === 'summary') {
      await orchestrator.summarizeSession(command.sessionId, command.provider);
    } else if (command.type === 'blind_review') {
      await orchestrator.blindReviewSession(command.sessionId, command.provider);
    } else {
      await orchestrator.startSequential({
        sessionId: command.sessionId,
        providers: command.providers,
        payload: command.payload,
        targetRounds: command.targetRounds
      });
    }
  } catch (error) {
    console.error(`Background command ${commandId} failed`, error);
  } finally {
    await mutateCommandQueue((queue) => {
      const index = queue.findIndex((item) => item.id === commandId);
      if (index >= 0) queue.splice(index, 1);
    });
    releaseWorker();
    commandInFlight.delete(commandId);
  }
}

async function cleanupUnusedAttachmentData(): Promise<void> {
  const state = await loadState();
  const saved = await chrome.storage.local.get(COMMAND_QUEUE_KEY);
  const queued = (saved[COMMAND_QUEUE_KEY] as BackgroundCommand[] | undefined) ?? [];
  const active = new Set<string>();
  const record = (payload?: ComposerPayload) => {
    for (const attachment of payload?.attachments ?? []) active.add(attachment.id);
  };
  for (const session of state.conversations) {
    record(session.execution?.payload);
    for (const operation of Object.values(session.pendingOperations ?? {})) record(operation.payload);
  }
  for (const command of queued) if ('payload' in command) record(command.payload);
  await cleanupOrphanAttachments(active);
}

async function recoverQueuedCommands(): Promise<void> {
  const result = await chrome.storage.local.get(COMMAND_QUEUE_KEY);
  const queue = (result[COMMAND_QUEUE_KEY] as BackgroundCommand[] | undefined) ?? [];
  for (const command of queue) {
    await chrome.alarms.create(`${COMMAND_ALARM_PREFIX}${command.id}`, { when: Date.now() + 100 });
  }
}

async function findProviderTabs(provider: ProviderId, preferredTabId?: number): Promise<chrome.tabs.Tab[]> {
  const found: chrome.tabs.Tab[] = [];
  const seen = new Set<number>();
  if (preferredTabId) {
    try {
      const tab = await chrome.tabs.get(preferredTabId);
      if (tab.id && tab.url && providerById[provider].urlPatterns?.some((pattern) => matchPattern(tab.url!, pattern))) {
        found.push(tab);
        seen.add(tab.id);
      }
    } catch {
      // Fall through to discovery.
    }
  }
  const patterns = providerById[provider].urlPatterns ?? [];
  const tabs = await chrome.tabs.query({ url: patterns });
  for (const tab of tabs) {
    if (tab.id && !seen.has(tab.id)) {
      found.push(tab);
      seen.add(tab.id);
    }
  }
  return found;
}

async function findProviderTab(provider: ProviderId, preferredTabId?: number): Promise<chrome.tabs.Tab | null> {
  const tabs = await findProviderTabs(provider, preferredTabId);
  return tabs[0] ?? null;
}

type ManagedTabs = Record<string, ProviderId>;
type ManagedGroups = Record<string, number>;
type QaTabs = Record<string, true>;
let qaTabTail: Promise<unknown> = Promise.resolve();

async function isQaUngroupedTab(tabId: number): Promise<boolean> {
  const saved = await chrome.storage.session.get(QA_UNGROUPED_TABS_KEY);
  return Boolean((saved[QA_UNGROUPED_TABS_KEY] as QaTabs | undefined)?.[String(tabId)]);
}

async function markQaUngroupedTab(tabId: number, qa: boolean): Promise<void> {
  const task = qaTabTail.then(async () => {
    const saved = await chrome.storage.session.get(QA_UNGROUPED_TABS_KEY);
    const tabs: QaTabs = (saved[QA_UNGROUPED_TABS_KEY] as QaTabs | undefined) ?? {};
    if (qa) tabs[String(tabId)] = true;
    else delete tabs[String(tabId)];
    await chrome.storage.session.set({ [QA_UNGROUPED_TABS_KEY]: tabs });
  });
  qaTabTail = task.catch(() => undefined);
  await task;
}

let managedTabsTail: Promise<unknown> = Promise.resolve();

async function managedTabs(): Promise<ManagedTabs> {
  const result = await chrome.storage.session.get(MANAGED_TABS_KEY);
  return (result[MANAGED_TABS_KEY] as ManagedTabs | undefined) ?? {};
}

async function mutateManagedTabs<T>(mutator: (tabs: ManagedTabs) => T | Promise<T>): Promise<T> {
  const task = managedTabsTail.then(async () => {
    const tabs = await managedTabs();
    const result = await mutator(tabs);
    await chrome.storage.session.set({ [MANAGED_TABS_KEY]: tabs });
    return result;
  });
  managedTabsTail = task.then(() => undefined, () => undefined);
  return task;
}

async function markManagedTab(tabId: number, provider: ProviderId): Promise<void> {
  await mutateManagedTabs((tabs) => {
    tabs[String(tabId)] = provider;
  });
}

async function unmarkManagedTab(tabId: number): Promise<void> {
  await mutateManagedTabs((tabs) => {
    delete tabs[String(tabId)];
  });
  await markQaUngroupedTab(tabId, false);
  await forgetPrivateGameTab(tabId);
}

async function isManagedTab(tabId: number, provider?: ProviderId): Promise<boolean> {
  const tabs = await managedTabs();
  const owner = tabs[String(tabId)];
  if (owner) return !provider || owner === provider;
  if (await isPrivateGameTab(tabId, provider)) return true;

  const state = await loadState();
  // Recover ordinary conversation tab bindings after extension reload or browser restart.
  const convMatch = state.conversations.find((session) =>
    Object.values(session.bindings).some((item) => item?.tabId === tabId && (!provider || item.provider === provider))
  );
  if (convMatch) {
    const matchedBinding = Object.values(convMatch.bindings).find((item) => item?.tabId === tabId && (!provider || item.provider === provider));
    const tab = await chrome.tabs.get(tabId).catch(() => undefined);
    if (matchedBinding && tab?.url && providerById[matchedBinding.provider]?.urlPatterns?.some((pattern) => matchPattern(tab.url!, pattern))) {
      await markManagedTab(tabId, matchedBinding.provider);
      await markQaUngroupedTab(tabId, convMatch.mode === 'qa');
      return true;
    }
  }

  // Upgrade game bindings from persisted state without opening duplicate conversations.
  const binding = allPrivateGameBindings(state)
    .find((item) => item.tabId === tabId && (!provider || item.provider === provider));
  if (!binding?.conversationUrl) return false;
  const tab = await chrome.tabs.get(tabId).catch(() => undefined);
  if (!tab || tab.url !== binding.conversationUrl || !providerById[binding.provider]?.urlPatterns?.some((pattern) => matchPattern(tab.url!, pattern))) return false;
  const window = await chrome.windows.get(tab.windowId);
  const group = tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE ? await chrome.tabGroups.get(tab.groupId).catch(() => undefined) : undefined;
  if (window.state !== 'minimized' && group?.title !== 'AI Dialogue') return false;
  await markManagedTab(tabId, binding.provider);
  return true;
}

async function isGameBoundTab(tabId: number): Promise<boolean> {
  if (await isPrivateGameTab(tabId)) return true;
  const state = await loadState();
  return allPrivateGameBindings(state).some((binding) => binding.tabId === tabId);
}

async function managedGroups(): Promise<ManagedGroups> {
  const result = await chrome.storage.session.get(MANAGED_GROUPS_KEY);
  return (result[MANAGED_GROUPS_KEY] as ManagedGroups | undefined) ?? {};
}

async function rememberManagedGroup(windowId: number, groupId?: number): Promise<void> {
  const groups = await managedGroups();
  if (groupId === undefined) delete groups[String(windowId)];
  else groups[String(windowId)] = groupId;
  await chrome.storage.session.set({ [MANAGED_GROUPS_KEY]: groups });
}

function matchPattern(url: string, pattern: string): boolean {
  const prefix = pattern.replace('*', '');
  return url.startsWith(prefix);
}

let aiDialogueGroupTail: Promise<void> = Promise.resolve();

async function addToAiDialogueGroup(tabId: number): Promise<void> {
  const task = aiDialogueGroupTail.then(async () => {
    try {
      if (!(await isManagedTab(tabId))) return;
      if (await isGameBoundTab(tabId) || await isQaUngroupedTab(tabId)) return;
      const tab = await chrome.tabs.update(tabId, { autoDiscardable: false });
      if (tab.windowId === undefined) return;
      const groups = await managedGroups();
      let groupId: number | undefined = groups[String(tab.windowId)];
      let preserveCollapsed = false;

      if (groupId !== undefined) {
        try {
          const group = await chrome.tabGroups.get(groupId);
          if (group.windowId !== tab.windowId) throw new Error('managed group belongs to another window');
          preserveCollapsed = group.collapsed;
        } catch {
          groupId = undefined;
          await rememberManagedGroup(tab.windowId);
        }
      }

      if (groupId === undefined) {
        groupId = await chrome.tabs.group({ tabIds: [tabId] });
        await rememberManagedGroup(tab.windowId, groupId);
      } else {
        await chrome.tabs.group({ groupId, tabIds: [tabId] });
      }
      await chrome.tabGroups.update(groupId, preserveCollapsed
        ? { title: 'AI Dialogue', collapsed: true }
        : { title: 'AI Dialogue' });
    } catch {
      // Grouping is a convenience feature and must never block provider execution.
    }
  });
  aiDialogueGroupTail = task.catch(() => undefined);
  return task;
}

async function placeConversationTab(tabId: number, mode: ConversationMode): Promise<void> {
  await markQaUngroupedTab(tabId, mode === 'qa');
  if (mode !== 'qa') {
    await addToAiDialogueGroup(tabId);
    return;
  }
  const tab = await chrome.tabs.get(tabId).catch(() => undefined);
  if (!tab) return;
  if (tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) await chrome.tabs.ungroup(tabId).catch(() => undefined);
  await chrome.tabs.update(tabId, { autoDiscardable: false }).catch(() => undefined);
}

async function restoreQaTabPlacement(): Promise<void> {
  const state = await loadState();
  const ids = new Set(state.conversations.filter((session) => session.mode === 'qa').flatMap((session) => Object.values(session.bindings).map((binding) => binding.tabId)));
  for (const tabId of ids) {
    if (await isManagedTab(tabId)) await placeConversationTab(tabId, 'qa');
  }
}

async function migrateLegacyGrouping(): Promise<void> {
  const migration = await chrome.storage.local.get(ISOLATION_MIGRATION_KEY);
  if (migration[ISOLATION_MIGRATION_KEY]) return;
  const groups = (await chrome.tabGroups.query({})).filter((group) => group.title === 'AI Dialogue');
  for (const group of groups) {
    const tabs = await chrome.tabs.query({ groupId: group.id });
    const tabIds = tabs.map((tab) => tab.id).filter((tabId): tabId is number => typeof tabId === 'number');
    if (tabIds.length) await chrome.tabs.ungroup(tabIds).catch(() => undefined);
  }
  await chrome.storage.session.remove([MANAGED_TABS_KEY, MANAGED_GROUPS_KEY]);
  await chrome.storage.local.set({ [ISOLATION_MIGRATION_KEY]: true });
}

async function createManagedProviderTab(provider: ProviderId, url: string, allowForegroundWake = true, mode: ConversationMode = 'roundtable'): Promise<chrome.tabs.Tab> {
  if (!allowForegroundWake) {
    const created = await createPrivateGameTab(provider, url);
    if (created.id === undefined) throw new Error('游戏标签页无效');
    await markManagedTab(created.id, provider);
    return created;
  }
  const created = await chrome.tabs.create({ url: 'about:blank', active: false });
  if (!created.id) throw new Error('Provider 标签页无效');
  await markManagedTab(created.id, provider);
  await placeConversationTab(created.id, mode);
  return chrome.tabs.update(created.id, { url, active: false });
}

async function ensureProviderTab(provider: ProviderId, allowForegroundWake = true, mode: ConversationMode = 'roundtable'): Promise<chrome.tabs.Tab> {
  const homeUrl = providerById[provider].homeUrl;
  if (!homeUrl) throw new Error(`${provider} 尚未接入`);
  return createManagedProviderTab(provider, homeUrl, allowForegroundWake, mode);
}

async function resolveProviderTab(provider: ProviderId, preferredTabId?: number, preferredUrl?: string, allowForegroundWake = true, mode: ConversationMode = 'roundtable'): Promise<chrome.tabs.Tab> {
  if (preferredTabId && await isManagedTab(preferredTabId, provider)) {
    let tab: chrome.tabs.Tab | undefined;
    try {
      tab = await chrome.tabs.get(preferredTabId);
    } catch {
      // The bound tab was closed; try reopening the bound conversation URL below.
    }
    if (tab?.id && tab.url && providerById[provider].urlPatterns?.some((pattern) => matchPattern(tab.url!, pattern))) {
      if (allowForegroundWake) await placeConversationTab(tab.id, mode);
      else await preparePrivateGamePage(tab.id, provider);
      return tab;
    }
  }
  if (preferredUrl && providerById[provider].urlPatterns?.some((pattern) => matchPattern(preferredUrl, pattern))) {
    const reopened = await createManagedProviderTab(provider, preferredUrl, allowForegroundWake, mode);
    if (reopened.id) {
      await waitForProviderReady(reopened.id, provider, 30000, true, allowForegroundWake);
    }
    return reopened;
  }
  return ensureProviderTab(provider, allowForegroundWake, mode);
}

async function createFreshConversation(provider: ProviderId, preferredTabId?: number, allowForegroundWake = true, mode: ConversationMode = 'roundtable') {
  let tab: chrome.tabs.Tab | null = null;
  let alreadyNavigated = false;
  const url = providerById[provider].homeUrl;
  if (!url) throw new Error(`${provider} 尚未接入`);
  if (preferredTabId && await isManagedTab(preferredTabId, provider)) {
    try {
      const existing = await chrome.tabs.get(preferredTabId);
      if (existing.id && existing.url && providerById[provider].urlPatterns?.some((pattern) => matchPattern(existing.url!, pattern))) tab = existing;
    } catch {
      tab = null;
    }
  }
  if (!tab) {
    tab = await createManagedProviderTab(provider, url, allowForegroundWake, mode);
    alreadyNavigated = true;
  }
  if (!tab.id) throw new Error('Provider 标签页无效');
  try {
    if (!alreadyNavigated) {
      if (!allowForegroundWake) await preparePrivateGamePage(tab.id, provider);
      await chrome.tabs.update(tab.id, { url, active: false });
    }
    if (allowForegroundWake) await placeConversationTab(tab.id, mode);
    await waitForProviderReady(tab.id, provider, 30000, true, allowForegroundWake);
    const refreshed = await chrome.tabs.get(tab.id);
    return { tabId: tab.id, conversationUrl: refreshed.url };
  } catch (error) {
    if (alreadyNavigated && tab.id) await chrome.tabs.remove(tab.id).catch(() => undefined);
    throw error;
  }
}

function isMissingReceiver(error: unknown): boolean {
  return /Receiving end does not exist|Could not establish connection/i.test(error instanceof Error ? error.message : String(error));
}

function isNavigationChannelClosed(error: unknown): boolean {
  return /message channel closed|channel closed before a response was received/i.test(error instanceof Error ? error.message : String(error));
}

async function sendProviderMessage(tabId: number, provider: ProviderId, message: unknown, timeoutMs?: number): Promise<unknown> {
  const deliver = async () => {
    const gameBound = await isGameBoundTab(tabId);
    if (message && typeof message === 'object') message = {
      ...message,
      replyAcceleration: replyAccelerationEnabled,
      privateGame: (message as { privateGame?: boolean }).privateGame ?? gameBound,
      pageFramePump: replyAccelerationEnabled || needsForcedFramePump(provider) || gameBound
    };
    try {
      return await chrome.tabs.sendMessage(tabId, message);
    } catch (error) {
      if (!isMissingReceiver(error)) throw error;
      const script = providerContentScripts[provider];
      if (!script) throw error;
      await chrome.scripting.executeScript({ target: { tabId }, files: [script] });
      await new Promise((resolve) => setTimeout(resolve, 100));
      return chrome.tabs.sendMessage(tabId, message);
    }
  };
  if (timeoutMs === undefined) return deliver();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      deliver(),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('AI 网页消息通道超时；已停止等待，不会自动重发问题')), timeoutMs); })
    ]);
  } finally { if (timer !== undefined) clearTimeout(timer); }
}

async function temporarilyWakeProviderTab(tabId: number): Promise<() => Promise<void>> {
  const target = await chrome.tabs.get(tabId);
  const originalActive = target.windowId === undefined
    ? undefined
    : (await chrome.tabs.query({ active: true, windowId: target.windowId }))[0];
  const focusedWindow = (await chrome.windows.getAll({ windowTypes: ['normal'] })).find((window) => window.focused);
  let restoreCollapsed = false;
  if (target.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
    try {
      restoreCollapsed = (await chrome.tabGroups.get(target.groupId)).collapsed;
    } catch {
      restoreCollapsed = false;
    }
  }
  await chrome.tabs.update(tabId, { active: true, autoDiscardable: false });
  // Only pull a different Chrome window forward while Chrome already owns the
  // foreground. If the user is in another application, activating the tab inside
  // its own window is enough and must not steal the OS focus.
  if (target.windowId !== undefined && focusedWindow?.id !== undefined && focusedWindow.id !== target.windowId) {
    await chrome.windows.update(target.windowId, { focused: true });
  }
  return async () => {
    const currentActive = (await chrome.tabs.query({ active: true, windowId: target.windowId }))[0];
    if (currentActive?.id === tabId && originalActive?.id && originalActive.id !== tabId) {
      await chrome.tabs.update(originalActive.id, { active: true }).catch(() => undefined);
    }
    if (currentActive?.id === tabId && restoreCollapsed && target.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      await chrome.tabGroups.update(target.groupId, { collapsed: true }).catch(() => undefined);
    }
    if (currentActive?.id === tabId && focusedWindow?.id !== undefined && focusedWindow.id !== target.windowId) {
      await chrome.windows.update(focusedWindow.id, { focused: true }).catch(() => undefined);
    }
  };
}

async function wakeOperation(operationId: string, requestedTabId?: number, onReady?: () => void): Promise<void> {
  const task = wakeQueue.then(async () => {
    const state = await loadState();
    const session = state.conversations.find((item) => item.pendingOperations?.[operationId]);
    const operation = session?.pendingOperations?.[operationId];
    const gameOp = allGamePendingRecords(state).find((item) => item.operationId === operationId);
    const provider = operation?.provider ?? gameOp?.provider;
    const tabId = operation ? session?.bindings[operation.provider]?.tabId : gameOp?.tabId;
    if (!provider || !tabId || (requestedTabId !== undefined && requestedTabId !== tabId) || !(await isManagedTab(tabId, provider))) {
      throw new Error('本次 AI 操作已结束或标签绑定失效');
    }
    if (gameOp) {
      await preparePrivateGamePage(tabId, provider, true);
      await startPageFramePump(tabId, provider);
      lastPrivateFocusPulseAt = Date.now();
      await pulsePrivateGamePage(tabId, provider).catch(() => undefined);
      onReady?.();
      return;
    }
    const mode = state.settings.replyAccelerationMode ?? 'background_pump';
    await startPageFramePump(tabId, provider).catch(() => undefined);
    if (mode === 'foreground_rotate') {
      await foregroundReplies.sync(state, tabId).catch(() => undefined);
      onReady?.();
      return;
    }
    const recentActivity = lastProviderActivity.get(operationId) ?? operation?.startedAt ?? Date.now();
    if (mode !== 'smart_wake' || Date.now() - recentActivity < 12000) {
      onReady?.();
      await sendProviderMessage(tabId, provider, { type: 'PROVIDER_CHECK', operationId }).catch(() => undefined);
      return;
    }
    const restore = await temporarilyWakeProviderTab(tabId);
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      onReady?.();
      if (onReady) {
        await new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, 8000);
          wakeReleases.set(operationId, () => { clearTimeout(timer); resolve(); });
        });
      } else await new Promise((resolve) => setTimeout(resolve, 2700));
      await sendProviderMessage(tabId, provider, { type: 'PROVIDER_CHECK', operationId }).catch(() => undefined);
    } finally { wakeReleases.delete(operationId); await restore(); }
  });
  wakeQueue = task.catch(() => undefined);
  await task;
}

function syncProviderWatchdog(): Promise<void> {
  watchdogSyncAgain = true;
  if (watchdogSyncRunning) return watchdogSyncTail;
  watchdogSyncRunning = true;
  watchdogSyncTail = (async () => {
    while (watchdogSyncAgain) {
      watchdogSyncAgain = false;
      await syncProviderWatchdogNow();
    }
  })().finally(() => { watchdogSyncRunning = false; });
  return watchdogSyncTail;
}

async function syncProviderWatchdogNow(): Promise<void> {
  const state = await loadState();
  const accelerationChanged = lastReplyAccelerationMode !== state.settings.replyAccelerationMode;
  lastReplyAccelerationMode = state.settings.replyAccelerationMode;
  replyAccelerationEnabled = true;
  const gameRecords = allGamePendingRecords(state);
  if (accelerationChanged) {
    const boundTabs = new Set([
      ...state.conversations.flatMap((session) => Object.values(session.pendingOperations ?? {}).map((operation) => session.bindings[operation.provider]?.tabId)),
      ...gameRecords.map((op) => op.tabId)
    ]);
    await Promise.allSettled([...boundTabs].filter((id): id is number => typeof id === 'number').map(async (tabId) =>
      chrome.tabs.sendMessage(tabId, { type: 'PROVIDER_CONFIG', replyAcceleration: replyAccelerationEnabled,
        pageFramePump: replyAccelerationEnabled || needsForcedFramePump(framePumpTabs.get(tabId)) || await isGameBoundTab(tabId) })
    ));
  }
  await foregroundReplies.sync(state).catch(() => undefined);
  // Keep all tabs belonging to any actively running game awake in the background
  // window across turn boundaries so the window never minimizes/unminimizes per turn.
  const runningGameBindings = [
    ...state.werewolfGames.filter((g) => g.status === 'running').flatMap((g) => Object.values(g.bindings)),
    ...state.clocktowerGames.filter((g) => g.status === 'running').flatMap((g) => Object.values(g.bindings)),
    ...(state.undercoverGames ?? []).filter((g) => g.status === 'running').flatMap((g) => Object.values(g.bindings)),
    ...(state.soupGames ?? []).filter((g) => g.status === 'running').flatMap((g) => Object.values(g.bindings))
  ];
  const activeGameTabs = new Set([
    ...gameRecords.map((op) => op.tabId),
    ...runningGameBindings.map((b) => b.tabId)
  ].filter((tabId): tabId is number => typeof tabId === 'number'));
  // Once a game has ended, close its tabs - and the helper window itself when no
  // game can use it any more - instead of leaving them for the user to close by hand.
  await closeFinishedPrivateGamePages(classifyPrivateGameTabs([
    ...state.werewolfGames, ...state.clocktowerGames, ...(state.undercoverGames ?? []), ...(state.soupGames ?? [])
  ])).catch(console.error);
  await releaseInactivePrivateGamePages(activeGameTabs);
  for (const [tabId, provider] of framePumpTabs) {
    const conversationNeeded = state.conversations.some((session) => Object.values(session.pendingOperations ?? {}).some((operation) => operation.provider === provider && (operation.phase === 'preparing' || session.bindings[provider]?.tabId === tabId)));
    const gameNeeded = gameRecords.some((op) => op.provider === provider && (op.phase === 'preparing' || op.tabId === tabId));
    const needed = (replyAccelerationEnabled || needsForcedFramePump(provider) || await isGameBoundTab(tabId)) && (conversationNeeded || gameNeeded);
    if (!needed) {
      await queuePageFramePump(tabId, 'stop').catch(() => undefined);
    }
  }
  const hasConversationWork = state.conversations.some((session) => Object.keys(session.pendingOperations ?? {}).length || session.execution?.status === 'running');
  const hasGameWork = gameRecords.length > 0
    || state.werewolfGames.some((g) => g.status === 'running')
    || state.clocktowerGames.some((g) => g.status === 'running')
    || (state.undercoverGames ?? []).some((g) => g.status === 'running')
    || (state.soupGames ?? []).some((g) => g.status === 'running');
  const hasWork = hasConversationWork || hasGameWork;
  if (hasWork && replyAccelerationTimer === undefined) {
    retainWorker();
    replyAccelerationTimer = self.setInterval(() => { void acceleratePendingReplies().catch(console.error); }, 2000) as unknown as number;
    void acceleratePendingReplies().catch(console.error);
  } else if (!hasWork && replyAccelerationTimer !== undefined) {
    self.clearInterval(replyAccelerationTimer);
    replyAccelerationTimer = undefined;
    releaseWorker();
  }
  if (hasWork) {
    if (!(await chrome.alarms.get(PROVIDER_WATCHDOG_ALARM))) await chrome.alarms.create(PROVIDER_WATCHDOG_ALARM, { periodInMinutes: 0.5 });
  } else {
    await chrome.alarms.clear(PROVIDER_WATCHDOG_ALARM);
    lastProviderActivity.clear();
  }
}

async function gameTerminalRecovering(operationId: string, provider: ProviderId, tabId?: number): Promise<boolean> {
  if (tabId) {
    try {
      const checked = await sendProviderMessage(tabId, provider, {
        type: 'PROVIDER_CHECK', operationId, tryFinalize: true
      }, 10000) as { success?: boolean; phase?: string } | undefined;
      if (checked?.success && checked.phase === 'terminal') return true;
    } catch { /* Still check the journal and current owner. */ }
  }
  await replayPendingTerminalEvents();
  const latest = await loadState();
  const stillPending = allGamePendingRecords(latest).some((turn) => turn.operationId === operationId);
  if (!stillPending) return true;
  const key = `multiAiRoundtableTerminal:${operationId}`;
  const journal = (await chrome.storage.local.get(key))[key] as ProviderEvent | undefined;
  if (journal?.operationId !== operationId || journal.provider !== provider) return false;
  return routeProviderEvent({ ...journal, tabId }).catch(() => false);
}

async function pulseStalledPrivateReply(operationId: string, tabId: number, provider: ProviderId, lastActivityAt: number): Promise<void> {
  if (Date.now() - lastActivityAt < PRIVATE_FOCUS_STALL_THRESHOLD_MS || Date.now() - lastPrivateFocusPulseAt < PRIVATE_FOCUS_PULSE_COOLDOWN_MS) return;
  const state = await loadState();
  const bound = allGamePendingRecords(state).some((turn) =>
    turn.operationId === operationId && turn.provider === provider && turn.tabId === tabId
  );
  if (!bound) return;
  lastPrivateFocusPulseAt = Date.now();
  await pulsePrivateGamePage(tabId, provider).catch(() => undefined);
}

async function dispatchGameError(owner: GenericGamePendingRecord['owner'], event: ProviderEvent): Promise<void> {
  if (owner === 'werewolf') await werewolfEngine.handleProviderEvent(event);
  else if (owner === 'clocktower') await clocktowerEngine.handleProviderEvent(event);
  else if (owner === 'undercover') await undercoverEngine.handleProviderEvent(event);
  else if (owner === 'soup') await soupEngine.handleProviderEvent(event);
}

async function checkPendingProviders(): Promise<void> {
  if (watchdogRunning) return;
  watchdogRunning = true;
  retainWorker();
  try {
    await replayPendingTerminalEvents();
    await orchestrator.recover();
    await werewolfEngine.recover(false);
    await clocktowerEngine.recover(false);
    await undercoverEngine.recover(false);
    await soupEngine.recover(false);
    const state = await loadState();
    for (const session of state.conversations) {
      for (const operation of Object.values(session.pendingOperations ?? {})) {
        const tabId = session.bindings[operation.provider]?.tabId;
        if (!tabId || operation.phase === 'preparing') continue;
        try {
          await startPageFramePump(tabId, operation.provider);
          if (sendingOperations.has(operation.operationId)) continue;
          const response = await sendProviderMessage(tabId, operation.provider, { type: 'PROVIDER_CHECK', operationId: operation.operationId }, 5000) as { success?: boolean; phase?: string; resumed?: boolean } | undefined;
          if (response?.success !== true) throw new Error('监听未恢复');
          if (response.phase === 'terminal') continue;
          const lastActivity = lastProviderActivity.get(operation.operationId) ?? operation.startedAt;
          if (Date.now() - lastActivity >= 25000) await wakeOperation(operation.operationId);
        } catch {
          await resumePendingOperationsForTab(tabId).catch(() => undefined);
        }
      }
    }
    for (const operation of allGamePendingRecords(state)) {
      const tabId = operation.tabId;
      if (operation.phase === 'preparing') {
        if (!sendingOperations.has(operation.operationId) && Date.now() - operation.startedAt >= GAME_PREPARING_TIMEOUT_MS
            && !await gameTerminalRecovering(operation.operationId, operation.provider, tabId)) {
          await dispatchGameError(operation.owner, {
            type: 'PROVIDER_ERROR',
            provider: operation.provider,
            operationId: operation.operationId,
            error: '准备发送阶段超过 180 秒，尚未确认提交，已安全暂停本局；不会自动重复发送。'
          });
        }
        continue;
      }
      if (!tabId) continue;
      try {
        if (!await isManagedTab(tabId, operation.provider)) {
          await dispatchGameError(operation.owner, {
            type: 'PROVIDER_ERROR',
            provider: operation.provider,
            operationId: operation.operationId,
            error: '游戏网页绑定失效，已暂停本局，避免操作无关网页或重复发送。'
          });
          continue;
        }
        await preparePrivateGamePage(tabId, operation.provider, false);
        await startPageFramePump(tabId, operation.provider);
        if (sendingOperations.has(operation.operationId)) continue;
        const lastActivity = gameReplyTiming(operation, lastProviderActivity.get(operation.operationId)).lastActivityAt;
        const probeFinal = Date.now() - lastActivity >= 12000;
        if (probeFinal) await pulseStalledPrivateReply(operation.operationId, tabId, operation.provider, lastActivity);
        const response = await sendProviderMessage(tabId, operation.provider,
          { type: 'PROVIDER_CHECK', operationId: operation.operationId, tryFinalize: probeFinal },
          probeFinal ? 10000 : 5000) as { success?: boolean; phase?: string; resumed?: boolean } | undefined;
        if (response?.success !== true) throw new Error('监听未恢复');
        if (response.phase === 'terminal') continue;
      } catch {
        await resumePendingOperationsForTab(tabId).catch(() => undefined);
      }
      const timing = gameReplyTiming(operation, lastProviderActivity.get(operation.operationId));
      if (timing.timedOut && !await gameTerminalRecovering(operation.operationId, operation.provider, tabId)) {
        await dispatchGameError(operation.owner, {
          type: 'PROVIDER_ERROR',
          provider: operation.provider,
          operationId: operation.operationId,
          error: timing.unconfirmedWithoutReply
            ? '网页发送未确认且 180 秒内无回复，未重复发送；已暂停本局。'
            : '后台 AI 页面长时间无响应，已暂停本局。为避免泄露私密信息，游戏不会自动切换到对应网页。'
        });
      }
    }
    await syncProviderWatchdog();
  } finally { watchdogRunning = false; releaseWorker(); }
}

async function waitForProviderReady(tabId: number, provider: ProviderId, timeoutMs = 30000, initialiseVisible = false, allowForegroundWake = true): Promise<void> {
  const privatePage = !allowForegroundWake;
  if (privatePage) await preparePrivateGamePage(tabId, provider, true);
  // Only permit temporary foreground initialization wakes when the user opted
  // into 'smart_wake' (background_pump never steals focus; foreground_rotate
  // manages foreground tabs through its own lease scheduler).
  if (allowForegroundWake) {
    const state = await loadState();
    const mode = state.settings.replyAccelerationMode ?? 'background_pump';
    allowForegroundWake = mode === 'smart_wake';
  }
  await startPageFramePump(tabId, provider).catch(() => undefined);
  const deadline = Date.now() + timeoutMs;
  let privateReadySince = 0;
  const wakeAt = Date.now() + Math.min(6000, Math.max(2000, Math.floor(timeoutMs / 3)));
  let lastError: unknown;
  let restoreWake: (() => Promise<void>) | undefined;
  try {
    if (initialiseVisible && allowForegroundWake) {
      restoreWake = await temporarilyWakeProviderTab(tabId);
      await startPageFramePump(tabId, provider).catch(() => undefined);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    while (Date.now() < deadline) {
      try {
        const tab = await chrome.tabs.get(tabId);
        if (privatePage && (tab as chrome.tabs.Tab & { frozen?: boolean }).frozen) await preparePrivateGamePage(tabId, provider, true);
        if (!tab.url || !providerById[provider].urlPatterns?.some((pattern) => matchPattern(tab.url!, pattern))) {
          throw new Error('页面仍在跳转');
        }
        const response = await sendProviderMessage(tabId, provider, { type: 'PROVIDER_PING' }, 3000) as { success?: boolean; protocolVersion?: number } | undefined;
        if (response?.protocolVersion !== 2) {
          const script = providerContentScripts[provider];
          if (script) await chrome.scripting.executeScript({ target: { tabId }, files: [script] });
          throw new Error('正在更新 AI 网页控制脚本');
        }
        if (response?.success === true && tab.status === 'complete') {
          if (!privatePage || (privateReadySince && Date.now() - privateReadySince >= 1200)) {
            await startPageFramePump(tabId, provider).catch(() => undefined);
            return;
          }
          if (!privateReadySince) privateReadySince = Date.now();
        } else privateReadySince = 0;
      } catch (error) {
        lastError = error;
      }
      if (allowForegroundWake && !restoreWake && Date.now() >= wakeAt) {
        try {
          restoreWake = await temporarilyWakeProviderTab(tabId);
        } catch (error) {
          lastError = error;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  } finally {
    if (restoreWake) await restoreWake();
  }
  const detail = lastError instanceof Error ? `：${lastError.message}` : '';
  throw new Error(`${provider} 页面初始化超时${detail}`);
}

async function sendProviderOperation(
  provider: ProviderId,
  operationId: string,
  payload: ComposerPayload,
  preferredTabId?: number,
  preferredUrl?: string,
  onBinding?: (tabId: number, conversationUrl?: string) => Promise<void>,
  allowForegroundWake = true,
  mode: ConversationMode = 'roundtable'
): Promise<{ tabId: number; conversationUrl?: string; submissionUnconfirmed?: boolean }> {
  sendingOperations.add(operationId);
  try {
    const tab = await resolveProviderTab(provider, preferredTabId, preferredUrl, allowForegroundWake, mode);
    if (!tab.id) throw new Error('Provider 标签页无效');
    await onBinding?.(tab.id, tab.url);
    await waitForProviderReady(tab.id, provider, 30000, false, allowForegroundWake);
    let response: any;
    lastProviderActivity.set(operationId, Date.now());
    try {
      response = await sendProviderMessage(tab.id, provider, {
        type: 'PROVIDER_SEND',
        operationId,
        payload,
        privateGame: !allowForegroundWake
      }, allowForegroundWake ? undefined : 90000);
    } catch (error) {
      if (!isNavigationChannelClosed(error)) throw error;
      await waitForProviderReady(tab.id, provider, 45000, false, allowForegroundWake);
      response = await sendProviderMessage(tab.id, provider, {
        type: 'PROVIDER_RESUME_MONITOR',
        operationId
      }, 15000);
    }
    if (response?.success !== true) throw new Error(response?.error || `${provider} 页面未确认发送`);
    const refreshed = await chrome.tabs.get(tab.id).catch(() => tab);
    return { tabId: tab.id, conversationUrl: refreshed.url ?? tab.url, submissionUnconfirmed: response.phase === 'unconfirmed' };
  } finally { sendingOperations.delete(operationId); }
}

async function sendToProvider(provider: ProviderId, operationId: string, payload: ComposerPayload, preferredTabId?: number, preferredUrl?: string, mode: ConversationMode = 'roundtable'): Promise<void> {
  await sendProviderOperation(provider, operationId, payload, preferredTabId, preferredUrl, async (tabId, conversationUrl) => {
    await orchestrator.attachBinding(operationId, provider, tabId, conversationUrl);
  }, true, mode);
}

async function cancelProvider(provider: ProviderId, operationId?: string, preferredTabId?: number): Promise<void> {
  if (!preferredTabId || !(await isManagedTab(preferredTabId, provider))) return;
  let tab: chrome.tabs.Tab | null = null;
  try { tab = await chrome.tabs.get(preferredTabId); } catch { tab = null; }
  if (!tab?.id) return;
  const response: any = await sendProviderMessage(tab.id, provider, { type: 'PROVIDER_CANCEL', operationId });
  if (response?.success === false) throw new Error(response.error || `${provider} 中断失败`);
}

const orchestrator = createBackgroundOrchestrator({
  createFreshConversation: (provider, preferredTabId, mode) => createFreshConversation(provider, preferredTabId, true, mode),
  send: sendToProvider,
  cancel: cancelProvider
});

const werewolfEngine = createWerewolfEngine({
  createFreshConversation: (provider, preferredTabId) => createFreshConversation(provider, preferredTabId, false),
  send: (provider, operationId, payload, tabId, conversationUrl) => sendProviderOperation(
    provider, operationId, payload, tabId, conversationUrl,
    async (actualTabId, actualUrl) => { await werewolfEngine.attachBinding(operationId, provider, actualTabId, actualUrl); },
    false
  ),
  cancel: cancelProvider,
  closeTab: async (tabId) => { await chrome.tabs.remove(tabId).catch(() => undefined); }
});

const clocktowerEngine = createClocktowerEngine({
  createFreshConversation: (provider, preferredTabId) => createFreshConversation(provider, preferredTabId, false),
  send: (provider, operationId, payload, tabId, conversationUrl) => sendProviderOperation(
    provider, operationId, payload, tabId, conversationUrl,
    async (actualTabId, actualUrl) => { await clocktowerEngine.attachBinding(operationId, provider, actualTabId, actualUrl); },
    false
  ),
  cancel: cancelProvider,
  closeTab: async (tabId) => { await chrome.tabs.remove(tabId).catch(() => undefined); }
});

const undercoverEngine = createUndercoverEngine({
  createFreshConversation: (provider, preferredTabId) => createFreshConversation(provider, preferredTabId, false),
  send: (provider, operationId, payload, tabId, conversationUrl) => sendProviderOperation(
    provider, operationId, payload, tabId, conversationUrl,
    async (actualTabId, actualUrl) => { await undercoverEngine.attachBinding(operationId, provider, actualTabId, actualUrl); },
    false
  ),
  cancel: cancelProvider,
  closeTab: async (tabId) => { await chrome.tabs.remove(tabId).catch(() => undefined); }
});

const soupEngine = createSoupEngine({
  createFreshConversation: (provider, preferredTabId) => createFreshConversation(provider, preferredTabId, false),
  send: (provider, operationId, payload, tabId, conversationUrl) => sendProviderOperation(
    provider, operationId, payload, tabId, conversationUrl,
    async (actualTabId, actualUrl) => { await soupEngine.attachBinding(operationId, provider, actualTabId, actualUrl); },
    false
  ),
  cancel: cancelProvider,
  closeTab: async (tabId) => { await chrome.tabs.remove(tabId).catch(() => undefined); }
});

async function routeProviderEvent(event: ProviderEvent): Promise<boolean> {
  if (isTerminalProviderEvent(event)) {
    return acceptTerminalProviderEvent(event, {
      loadState,
      readReceipt: async (key) => (await chrome.storage.local.get(key))[key],
      writeReceipt: async (key, value) => { await chrome.storage.local.set({ [key]: value }); },
      dispatch: async (owner, terminal) => {
        if (owner === 'werewolf') return werewolfEngine.handleProviderEvent(terminal);
        if (owner === 'clocktower') return clocktowerEngine.handleProviderEvent(terminal);
        if (owner === 'undercover') return undercoverEngine.handleProviderEvent(terminal);
        if (owner === 'soup') return soupEngine.handleProviderEvent(terminal);
        await orchestrator.handleProviderEvent(terminal);
        return true;
      }
    });
  }
  const handled = await werewolfEngine.handleProviderEvent(event)
    || await clocktowerEngine.handleProviderEvent(event)
    || await undercoverEngine.handleProviderEvent(event)
    || await soupEngine.handleProviderEvent(event);
  if (!handled) {
    await orchestrator.handleProviderEvent(event);
    if (event.type === 'PROVIDER_RESPONSE_STARTED' && event.tabId) {
      await foregroundReplies.sync(await loadState(), event.tabId).catch(() => undefined);
    }
  }
  return true;
}

async function replayPendingTerminalEvents(state?: PersistedState): Promise<void> {
  state ??= await loadState();
  const owners = [
    ...state.conversations.flatMap((session) => Object.values(session.pendingOperations ?? {}).map((operation) => ({
      operationId: operation.operationId, provider: operation.provider, tabId: session.bindings[operation.provider]?.tabId
    }))),
    ...allGamePendingRecords(state).map((op) => ({
      operationId: op.operationId, provider: op.provider, tabId: op.tabId
    }))
  ];
  if (!owners.length) return;
  const prefix = 'multiAiRoundtableTerminal:';
  const saved = await chrome.storage.local.get(owners.map((owner) => `${prefix}${owner.operationId}`));
  for (const owner of owners) {
    const key = `${prefix}${owner.operationId}`;
    const event = saved[key] as ProviderEvent | undefined;
    if (!event || event.operationId !== owner.operationId || event.provider !== owner.provider
      || (event.type !== 'PROVIDER_RESPONSE_COMPLETED' && event.type !== 'PROVIDER_ERROR')) continue;
    if (await routeProviderEvent({ ...event, tabId: owner.tabId })) {
      await chrome.storage.local.remove([key, `multiAiRoundtableResponseBaseline:${owner.operationId}`]);
    }
  }
}

async function cleanupStorageArtifacts(): Promise<void> {
  const store = chrome.storage.local as typeof chrome.storage.local & { getKeys?: () => Promise<string[]> };
  if (typeof store.getKeys !== 'function') return;
  const state = await loadState();
  const activeOpIds = new Set<string>([
    ...state.conversations.flatMap((s) => Object.keys(s.pendingOperations ?? {})),
    ...allGamePendingRecords(state).map((op) => op.operationId)
  ]);

  const allKeys = await store.getKeys();
  const orphanKeys = allKeys.filter((key) => {
    const prefix = ORPHAN_OP_PREFIXES.find((p) => key.startsWith(p));
    if (!prefix) return false;
    const opId = key.slice(prefix.length);
    return !activeOpIds.has(opId);
  });
  if (orphanKeys.length) {
    for (let i = 0; i < orphanKeys.length; i += 50) {
      await store.remove(orphanKeys.slice(i, i + 50)).catch(() => undefined);
    }
  }

  const receiptKeys = allKeys.filter((key) => key.startsWith(TERMINAL_RECEIPT_PREFIX));
  const expiredCutoff = 7 * 24 * 60 * 60 * 1000;
  for (let i = 0; i < receiptKeys.length; i += 50) {
    const slice = receiptKeys.slice(i, i + 50);
    const saved = await store.get(slice);
    const expired = slice.filter((key) => {
      const val = saved[key] as { completedAt?: number } | undefined;
      return typeof val?.completedAt === 'number' && Date.now() - val.completedAt > expiredCutoff;
    });
    if (expired.length) await store.remove(expired).catch(() => undefined);
  }
}

async function acceleratePendingReplies(): Promise<void> {
  if (accelerationRunning) return;
  accelerationRunning = true;
  try {
    const state = await loadState();
    await replayPendingTerminalEvents(state);
    await foregroundReplies.sync(await loadState()).catch(() => undefined);
    const privateTargets = allGamePendingRecords(state);
    await Promise.allSettled(privateTargets.map(async (op) => {
      const { tabId, provider, operationId, phase } = op;
      if (!tabId || !await isManagedTab(tabId, provider)) return;
      await preparePrivateGamePage(tabId, provider, false);
      await startPageFramePump(tabId, provider);
      if (phase === 'preparing' || sendingOperations.has(operationId)) return;
      const idleMs = Date.now() - gameReplyTiming(op, lastProviderActivity.get(operationId)).lastActivityAt;
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          sendProviderMessage(tabId, provider, { type: 'PROVIDER_CHECK', operationId, tryFinalize: idleMs >= 15000 }),
          new Promise<void>((resolve) => { timer = setTimeout(resolve, 2500); })
        ]);
      } finally { if (timer !== undefined) clearTimeout(timer); }
    }));
    const stalled = privateTargets.find((op) => op.tabId && op.phase === 'active'
      && !sendingOperations.has(op.operationId)
      && Date.now() - gameReplyTiming(op, lastProviderActivity.get(op.operationId)).lastActivityAt >= PRIVATE_FOCUS_STALL_THRESHOLD_MS);
    if (stalled?.tabId) {
      await pulseStalledPrivateReply(
        stalled.operationId, stalled.tabId, stalled.provider,
        gameReplyTiming(stalled, lastProviderActivity.get(stalled.operationId)).lastActivityAt
      );
    }
    const targets = state.conversations.flatMap((session) =>
      Object.values(session.pendingOperations ?? {}).map((operation) => ({ operation, tabId: session.bindings[operation.provider]?.tabId }))
    );
    await Promise.allSettled(targets.map(async ({ operation, tabId }) => {
      if (!tabId || operation.phase === 'preparing' || sendingOperations.has(operation.operationId) || !await isManagedTab(tabId, operation.provider)) return;
      await startPageFramePump(tabId, operation.provider).catch(() => undefined);
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          sendProviderMessage(tabId, operation.provider, { type: 'PROVIDER_CHECK', operationId: operation.operationId }),
          new Promise<void>((resolve) => { timer = setTimeout(resolve, 2500); })
        ]);
      } finally { if (timer !== undefined) clearTimeout(timer); }
    }));
  } finally { accelerationRunning = false; }
}

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'provider-operation') return;
  port.onMessage.addListener(() => undefined);
});

async function resumePendingOperationsForTab(tabId: number): Promise<void> {
  if (!(await isManagedTab(tabId))) return;
  const state = await loadState();
  const pending = state.conversations
    .flatMap((session) => Object.values(session.pendingOperations ?? {}).map((operation) => ({ session, operation })))
    .filter(({ session, operation }) => session.bindings[operation.provider]?.tabId === tabId)
    .sort((a, b) => b.operation.startedAt - a.operation.startedAt);
  const latestByProvider = new Map<ProviderId, (typeof pending)[number]>();
  for (const item of pending) {
    if (!latestByProvider.has(item.operation.provider)) latestByProvider.set(item.operation.provider, item);
  }
  for (const { operation } of latestByProvider.values()) {
    if (operation.phase === 'preparing' || sendingOperations.has(operation.operationId)) continue;
    try {
      await waitForProviderReady(tabId, operation.provider, 20000);
      await sendProviderMessage(tabId, operation.provider, {
        type: 'PROVIDER_RESUME_MONITOR',
        operationId: operation.operationId
      }, 15000);
    } catch { /* ignore */ }
  }
  for (const operation of allGamePendingRecords(state)) {
    if (operation.tabId !== tabId || operation.phase === 'preparing' || sendingOperations.has(operation.operationId)) continue;
    try {
      await waitForProviderReady(tabId, operation.provider, 20000, false, false);
      await sendProviderMessage(tabId, operation.provider, {
        type: 'PROVIDER_RESUME_MONITOR',
        operationId: operation.operationId
      }, 15000);
    } catch { /* watchdog retries without resubmitting */ }
  }
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if ((changeInfo as chrome.tabs.TabChangeInfo & { frozen?: boolean }).frozen) {
    void resumePendingOperationsForTab(tabId).catch(console.error);
  }
  if (changeInfo.status !== 'complete') return;
  void addToAiDialogueGroup(tabId);
  void resumePendingOperationsForTab(tabId);
});

chrome.tabs.onActivated.addListener(({ tabId }) => {
  void resumePendingOperationsForTab(tabId);
});
chrome.tabs.onActivated.addListener(foregroundReplies.onActivated);

chrome.tabs.onRemoved.addListener((tabId) => {
  framePumpTabs.delete(tabId);
  void forgetPrivateGameTab(tabId).catch(console.error);
  void unmarkManagedTab(tabId);
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === PROVIDER_WATCHDOG_ALARM) { void checkPendingProviders(); return; }
  if (!alarm.name.startsWith(COMMAND_ALARM_PREFIX)) return;
  const commandId = alarm.name.slice(COMMAND_ALARM_PREFIX.length);
  void processQueuedCommand(commandId);
});

void (async () => {
  await migrateLegacyGrouping();
  await restoreQaTabPlacement();
  replyAccelerationEnabled = true;
  await replayPendingTerminalEvents();
  await orchestrator.recover();
  await werewolfEngine.recover();
  await clocktowerEngine.recover();
  await undercoverEngine.recover();
  await soupEngine.recover();
  await recoverQueuedCommands();
  void cleanupUnusedAttachmentData().catch(console.warn);
  void cleanupStorageArtifacts().catch(console.warn);
  await syncProviderWatchdog();
  await checkPendingProviders();
})();

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes[STORAGE_KEY]) void syncProviderWatchdog();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.source === 'provider-content' && message.event) {
    const event = message.event as ProviderEvent;
    event.tabId = sender.tab?.id;
    event.url = sender.tab?.url;
    if (event.operationId && isProviderReplyActivity(event)) lastProviderActivity.set(event.operationId, Date.now());
    routeProviderEvent(event)
      .then((accepted) => sendResponse({ success: accepted }))
      .catch((error: unknown) => sendResponse({ success: false, error: error instanceof Error ? error.message : String(error) }));
    return true;
  }

  (async () => {
    // Content-script / provider-tab lifecycle messages validate tab ownership individually.
    if (message?.type === 'PROVIDER_PAGE_BOOTSTRAP') {
      const tabId = sender.tab?.id;
      const provider = message.provider as ProviderId;
      if (!tabId || !providerById[provider] || !await isManagedTab(tabId, provider)) return { success: false };
      const state = await loadState();
      const conversationNeeded = state.conversations.some((session) => Object.values(session.pendingOperations ?? {}).some((operation) => operation.provider === provider && (operation.phase === 'preparing' || session.bindings[provider]?.tabId === tabId)));
      const gameNeeded = allGamePendingRecords(state).some((op) => op.provider === provider && (op.phase === 'preparing' || op.tabId === tabId));
      const privateGame = await isGameBoundTab(tabId);
      if (conversationNeeded || gameNeeded || privateGame) await startPageFramePump(tabId, provider);
      return { success: true, privateGame };
    }
    if (message?.type === 'WAKE_PROVIDER_OPERATION') {
      if (!sender.tab?.id) throw new Error('仅当前 AI 网页可以请求唤醒');
      await new Promise<void>((resolve, reject) => { void wakeOperation(String(message.operationId), sender.tab!.id, resolve).catch(reject); });
      return { success: true };
    }
    if (message?.type === 'RELEASE_PROVIDER_WAKE') {
      const state = await loadState();
      const operationId = String(message.operationId);
      const owner = state.conversations.find((session) => session.pendingOperations?.[operationId]);
      const operation = owner?.pendingOperations?.[operationId];
      const gameMatch = allGamePendingRecords(state).find((op) => op.operationId === operationId && op.tabId === sender.tab?.id);
      if ((operation && owner?.bindings[operation.provider]?.tabId === sender.tab?.id) || gameMatch) wakeReleases.get(operationId)?.();
      return { success: true };
    }

    // All console/UI control messages must originate from the extension's own UI pages.
    assertExtensionUiSender(sender);

    switch (message?.type) {
      case 'APPLY_UI_PATCH': {
        await orchestrator.applyUiPatch(message.patch);
        return { success: true };
      }
      case 'GET_PROVIDER_STATUS': {
        const providers = message.providers as ProviderId[];
        const statuses = await Promise.all(providers.map(async (provider) => {
          const tabs = (await findProviderTabs(provider)).filter((tab) => Boolean(tab.id));
          if (!tabs.length) return { provider, state: 'unknown', connected: false, reason: '网页未打开' };
          // Exclude hidden private-game tabs when normal tabs exist, and prefer any ready tab.
          const nonGameTabs: chrome.tabs.Tab[] = [];
          for (const candidate of tabs) {
            if (candidate.id && !await isPrivateGameTab(candidate.id, provider)) nonGameTabs.push(candidate);
          }
          const orderedTabs = nonGameTabs.length ? nonGameTabs : tabs;
          let fallbackError: { tab: chrome.tabs.Tab; reason: string } | undefined;
          for (const tab of orderedTabs.slice(0, 4)) {
            try {
              const response = await Promise.race([
                sendProviderMessage(tab.id!, provider, { type: 'PROVIDER_PING' }) as Promise<{ success?: boolean } | undefined>,
                new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 2500))
              ]);
              if (response?.success === true) {
                return { provider, state: 'ready', connected: true, tabId: tab.id, url: tab.url };
              }
              fallbackError ??= { tab, reason: '未检测到可用输入框，可能未登录、仍在加载或处于验证页面' };
            } catch (error) {
              fallbackError ??= { tab, reason: error instanceof Error ? error.message : String(error) };
            }
          }
          return {
            provider,
            state: 'error',
            connected: true,
            tabId: fallbackError?.tab.id ?? orderedTabs[0].id,
            url: fallbackError?.tab.url ?? orderedTabs[0].url,
            reason: fallbackError?.reason ?? '未检测到可用输入框'
          };
        }));
        return { success: true, statuses };
      }
      case 'OPEN_PROVIDER': {
        const provider = message.provider as ProviderId;
        if (message.focus) {
          const existing = (await findProviderTabs(provider))[0];
          if (existing?.id) {
            const updated = await chrome.tabs.update(existing.id, { active: true });
            if (updated?.windowId !== undefined) await chrome.windows.update(updated.windowId, { focused: true }).catch(() => undefined);
            return { success: true, tabId: existing.id, url: existing.url };
          }
          const homeUrl = providerById[provider]?.homeUrl;
          if (!homeUrl) throw new Error(`${provider} 尚未接入`);
          const created = await chrome.tabs.create({ url: homeUrl, active: true });
          if (created.id) await markManagedTab(created.id, provider);
          return { success: true, tabId: created.id, url: created.url };
        }
        const tab = await ensureProviderTab(provider);
        return { success: true, tabId: tab.id, url: tab.url };
      }
      case 'OPEN_FULLSCREEN': {
        const tab = await chrome.tabs.create({ url: chrome.runtime.getURL('sidepanel/index.html?standalone=1'), active: true });
        return { success: true, tabId: tab.id };
      }
      case 'CREATE_FRESH_CONVERSATION': {
        const mode: ConversationMode = message.mode === 'qa' ? 'qa' : message.mode === 'expert' ? 'expert' : 'roundtable';
        const binding = await createFreshConversation(message.provider as ProviderId, message.tabId as number | undefined, true, mode);
        return { success: true, ...binding };
      }
      case 'START_QA_SESSION': {
        const commandId = await enqueueCommand({
          type: 'qa',
          sessionId: String(message.sessionId),
          providers: message.providers as ProviderId[],
          payload: message.payload as ComposerPayload
        });
        return { success: true, commandId };
      }
      case 'START_SEQUENTIAL_SESSION': {
        const commandId = await enqueueCommand({
          type: 'sequential',
          sessionId: String(message.sessionId),
          providers: message.providers as ProviderId[],
          payload: message.payload as ComposerPayload,
          targetRounds: Number(message.targetRounds)
        });
        return { success: true, commandId };
      }
      case 'SUMMARIZE_SESSION': {
        const commandId = await enqueueCommand({
          type: 'summary', sessionId: String(message.sessionId), provider: message.provider as ProviderId
        });
        return { success: true, commandId };
      }
      case 'BLIND_REVIEW_SESSION': {
        const commandId = await enqueueCommand({
          type: 'blind_review', sessionId: String(message.sessionId), provider: message.provider as ProviderId
        });
        return { success: true, commandId };
      }
      case 'SKIP_SEQUENTIAL_TURN': {
        await orchestrator.skipSequentialTurn(String(message.sessionId));
        return { success: true };
      }
      case 'RESUME_SEQUENTIAL_SESSION': {
        await orchestrator.resumeSequential(
          String(message.sessionId),
          message.payload ? await stashPayloadAttachments(message.payload as ComposerPayload) : undefined
        );
        return { success: true };
      }
      case 'INTERRUPT_SESSION': {
        await orchestrator.interruptSession(String(message.sessionId));
        return { success: true };
      }
      case 'CREATE_WEREWOLF_GAME': {
        const game = await werewolfEngine.createGame(message.setup);
        return { success: true, gameId: game.id };
      }
      case 'UPDATE_WEREWOLF_SETUP': {
        await werewolfEngine.updateSetup(message.setup);
        return { success: true };
      }
      case 'SET_ACTIVE_WEREWOLF_GAME': {
        await werewolfEngine.setActiveGame(message.gameId ? String(message.gameId) : undefined);
        return { success: true };
      }
      case 'START_WEREWOLF_GAME': {
        await werewolfEngine.startGame(String(message.gameId));
        return { success: true };
      }
      case 'INTERRUPT_WEREWOLF_GAME': {
        await werewolfEngine.interruptGame(String(message.gameId));
        return { success: true };
      }
      case 'RESUME_WEREWOLF_GAME': {
        await werewolfEngine.resumeGame(String(message.gameId));
        return { success: true };
      }
      case 'SUBMIT_WEREWOLF_HUMAN_ACTION': {
        await werewolfEngine.submitHumanAction(String(message.gameId), message.submission ?? {});
        return { success: true };
      }
      case 'DELETE_WEREWOLF_GAME': {
        await werewolfEngine.deleteGame(String(message.gameId));
        return { success: true };
      }
      case 'CREATE_CLOCKTOWER_GAME': {
        const game = await clocktowerEngine.createGame(message.setup);
        return { success: true, gameId: game.id };
      }
      case 'UPDATE_CLOCKTOWER_SETUP': {
        await clocktowerEngine.updateSetup(message.setup);
        return { success: true };
      }
      case 'SET_ACTIVE_CLOCKTOWER_GAME': {
        await clocktowerEngine.setActiveGame(message.gameId ? String(message.gameId) : undefined);
        return { success: true };
      }
      case 'START_CLOCKTOWER_GAME': {
        await clocktowerEngine.startGame(String(message.gameId));
        return { success: true };
      }
      case 'INTERRUPT_CLOCKTOWER_GAME': {
        await clocktowerEngine.interruptGame(String(message.gameId));
        return { success: true };
      }
      case 'RESUME_CLOCKTOWER_GAME': {
        await clocktowerEngine.resumeGame(String(message.gameId));
        return { success: true };
      }
      case 'SUBMIT_CLOCKTOWER_HUMAN_ACTION': {
        await clocktowerEngine.submitHumanAction(String(message.gameId), message.submission ?? {});
        return { success: true };
      }
      case 'DELETE_CLOCKTOWER_GAME': {
        await clocktowerEngine.deleteGame(String(message.gameId));
        return { success: true };
      }
      case 'CREATE_UNDERCOVER_GAME': {
        const game = await undercoverEngine.createGame(message.setup);
        return { success: true, gameId: game.id };
      }
      case 'UPDATE_UNDERCOVER_SETUP': {
        await undercoverEngine.updateSetup(message.setup);
        return { success: true };
      }
      case 'SET_ACTIVE_UNDERCOVER_GAME': {
        await undercoverEngine.setActiveGame(message.gameId ? String(message.gameId) : undefined);
        return { success: true };
      }
      case 'START_UNDERCOVER_GAME': {
        await undercoverEngine.startGame(String(message.gameId));
        return { success: true };
      }
      case 'INTERRUPT_UNDERCOVER_GAME': {
        await undercoverEngine.interruptGame(String(message.gameId));
        return { success: true };
      }
      case 'RESUME_UNDERCOVER_GAME': {
        await undercoverEngine.resumeGame(String(message.gameId));
        return { success: true };
      }
      case 'SUBMIT_UNDERCOVER_HUMAN_ACTION': {
        await undercoverEngine.submitHumanAction(String(message.gameId), message.submission ?? {});
        return { success: true };
      }
      case 'DELETE_UNDERCOVER_GAME': {
        await undercoverEngine.deleteGame(String(message.gameId));
        return { success: true };
      }
      case 'CREATE_SOUP_GAME': {
        const game = await soupEngine.createGame(message.setup);
        return { success: true, gameId: game.id };
      }
      case 'UPDATE_SOUP_SETUP': {
        await soupEngine.updateSetup(message.setup);
        return { success: true };
      }
      case 'SET_ACTIVE_SOUP_GAME': {
        await soupEngine.setActiveGame(message.gameId ? String(message.gameId) : undefined);
        return { success: true };
      }
      case 'START_SOUP_GAME': {
        await soupEngine.startGame(String(message.gameId));
        return { success: true };
      }
      case 'INTERRUPT_SOUP_GAME': {
        await soupEngine.interruptGame(String(message.gameId));
        return { success: true };
      }
      case 'RESUME_SOUP_GAME': {
        await soupEngine.resumeGame(String(message.gameId));
        return { success: true };
      }
      case 'SUBMIT_SOUP_HUMAN_ACTION': {
        await soupEngine.submitHumanAction(String(message.gameId), message.submission ?? {});
        return { success: true };
      }
      case 'DELETE_SOUP_GAME': {
        await soupEngine.deleteGame(String(message.gameId));
        return { success: true };
      }
      case 'SEND_TO_PROVIDER': {
        const provider = message.provider as ProviderId;
        await sendToProvider(provider, String(message.operationId), message.payload as ComposerPayload, message.tabId as number | undefined, message.conversationUrl as string | undefined);
        const tab = await findProviderTab(provider, message.tabId as number | undefined);
        return { success: true, tabId: tab?.id, url: tab?.url };
      }
      case 'CANCEL_PROVIDER': {
        const provider = message.provider as ProviderId;
        await cancelProvider(provider, message.operationId as string | undefined, message.tabId as number | undefined);
        return { success: true };
      }
      default:
        return { success: false, error: 'Unknown message type' };
    }
  })().then(sendResponse).catch((error: unknown) => sendResponse({ success: false, error: error instanceof Error ? error.message : String(error) }));

  return true;
});
