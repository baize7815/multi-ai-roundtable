import { providerById } from '../shared/providers';
import type { ProviderId } from '../shared/types';

const WINDOW_KEY = 'multiAiRoundtablePrivateGameWindowV2';
const TABS_KEY = 'multiAiRoundtablePrivateGameTabsV1';
const LEGACY_WINDOW_KEY = 'multiAiRoundtablePrivateGameWindowV1';
interface WindowRecord { windowId: number; anchorTabId: number }
type PrivateTabs = Record<string, ProviderId>;
let tail: Promise<unknown> = Promise.resolve();
const ACTIVE_WIDTH = 420;
const ACTIVE_HEIGHT = 320;
const EDGE_MARGIN = 24;

function serial<T>(run: () => Promise<T>): Promise<T> {
  const task = tail.catch(() => undefined).then(run);
  tail = task.then(() => undefined, () => undefined);
  return task;
}

function anchorUrl(): string { return chrome.runtime.getURL('game-background.html'); }

async function record(): Promise<WindowRecord | undefined> {
  const saved = await chrome.storage.local.get(WINDOW_KEY);
  return saved[WINDOW_KEY] as WindowRecord | undefined;
}

async function ownedWindow(): Promise<chrome.windows.Window | undefined> {
  const current = await record();
  if (!current) return undefined;
  const anchor = await chrome.tabs.get(current.anchorTabId).catch(() => undefined);
  if (anchor?.windowId !== current.windowId || (anchor.pendingUrl ?? anchor.url) !== anchorUrl()) return undefined;
  return chrome.windows.get(current.windowId).catch(() => undefined);
}

/** The Chrome window that currently owns the OS foreground; undefined means another application does. */
async function foregroundChromeWindow(): Promise<chrome.windows.Window | undefined> {
  return (await chrome.windows.getAll({ windowTypes: ['normal'] }).catch(() => [] as chrome.windows.Window[]))
    .find((window) => window.focused);
}

/**
 * Chrome may hand the OS foreground to the game window when it is created or
 * restored. If that happened while the user was working in another Chrome window,
 * give the foreground straight back. Never called when another application owns
 * the foreground: there is no API to return focus to it, so those paths stay silent.
 */
async function returnForeground(gameWindowId: number, previous: chrome.windows.Window | undefined): Promise<void> {
  if (previous?.id === undefined || previous.id === gameWindowId) return;
  const now = await foregroundChromeWindow();
  if (now?.id === gameWindowId) await chrome.windows.update(previous.id, { focused: true }).catch(() => undefined);
}

/**
 * The helper window is a small, always-visible window in the top-left corner of the
 * user's Chrome window (and therefore its monitor). It is positioned once, when it
 * is created; afterwards the user may drag it anywhere and it is left alone.
 */
async function initialBounds(excludeWindowId?: number): Promise<{ left?: number; top?: number; width: number; height: number }> {
  let reference = await foregroundChromeWindow();
  if (reference?.id === excludeWindowId) reference = undefined;
  if (!reference) {
    // Another application is in front: use the Chrome window used most recently,
    // so the helper still lands on the monitor the user is working on.
    reference = await Promise.resolve(chrome.windows.getLastFocused?.({ windowTypes: ['normal'] })).catch(() => undefined);
    if (reference?.id === excludeWindowId) reference = undefined;
  }
  const { left, top, state } = reference ?? {};
  if (typeof left === 'number' && typeof top === 'number' && state !== 'minimized') {
    return { left: left + EDGE_MARGIN, top: top + EDGE_MARGIN, width: ACTIVE_WIDTH, height: ACTIVE_HEIGHT };
  }
  return { width: ACTIVE_WIDTH, height: ACTIVE_HEIGHT };
}

async function wakeWindow(windowId: number): Promise<void> {
  const current = await chrome.windows.get(windowId);
  // Sample the foreground after the window lookup and immediately before any restore:
  // the user may have switched to another application while we were awaiting.
  const previous = await foregroundChromeWindow();
  if (current.state === 'minimized') {
    // Restoring a minimized window activates it on Windows, which would yank the
    // foreground away from whatever other application the user is working in.
    // While another application is in front, leave the window parked; the page
    // keeps running through the in-page frame pump and is restored once the user
    // is back in Chrome.
    if (previous?.id === undefined) return;
    await chrome.windows.update(windowId, { state: 'normal', focused: false }).catch(
      () => chrome.windows.update(windowId, { state: 'normal' })
    );
  } else if (current.state !== 'normal') {
    await chrome.windows.update(windowId, { state: 'normal', focused: false }).catch(
      () => chrome.windows.update(windowId, { state: 'normal' })
    );
  }
  await returnForeground(windowId, previous);
}

/**
 * Idle: just show the explanatory anchor page. The window is deliberately never
 * minimized. Minimizing makes Windows activate the next window in z-order, which
 * pops up whatever unrelated application (Explorer, a chat client...) sits behind
 * it; and restoring a minimized window activates it as well. The privacy curtain
 * already hides the AI pages, so a small visible window costs nothing.
 */
async function parkWindow(anchorTabId: number): Promise<void> {
  await chrome.tabs.update(anchorTabId, { active: true }).catch(() => undefined);
}

async function ensureWindow(): Promise<chrome.windows.Window & { id: number }> {
  let target = await ownedWindow();
  if (target?.id !== undefined && target.type !== 'normal') {
    await chrome.windows.remove(target.id).catch(() => undefined);
    await chrome.storage.local.remove([WINDOW_KEY, TABS_KEY]);
    target = undefined;
  }
  if (!target) {
    // Reuse the old helper's window only while its original session owns it.
    const legacy = await chrome.storage.session.get(LEGACY_WINDOW_KEY);
    target = typeof legacy[LEGACY_WINDOW_KEY] === 'number'
      ? await chrome.windows.get(legacy[LEGACY_WINDOW_KEY]).catch(() => undefined)
      : undefined;
    if (target?.type !== 'normal') target = undefined;
    if (target?.id !== undefined) {
      const anchor = await chrome.tabs.create({ windowId: target.id, url: anchorUrl(), active: false });
      if (anchor.id === undefined) throw new Error('无法登记游戏后台窗口');
      await chrome.storage.local.set({ [WINDOW_KEY]: { windowId: target.id, anchorTabId: anchor.id } satisfies WindowRecord });
    } else {
      const previous = await foregroundChromeWindow();
      // Never create the window minimized: that activates it on Windows. Create it
      // small and inactive in the corner instead.
      target = await chrome.windows.create({
        url: anchorUrl(),
        type: 'normal',
        ...(await initialBounds()),
        focused: false
      });
      const anchor = target.tabs?.[0] ?? (target.id === undefined ? undefined : (await chrome.tabs.query({ windowId: target.id }))[0]);
      if (target.id === undefined || anchor?.id === undefined) throw new Error('无法创建游戏后台窗口');
      await chrome.storage.local.set({ [WINDOW_KEY]: { windowId: target.id, anchorTabId: anchor.id } satisfies WindowRecord });
      await chrome.storage.local.remove(TABS_KEY);
      await returnForeground(target.id, previous);
    }
  }
  if (target.id === undefined) throw new Error('游戏后台窗口无效');
  return target as chrome.windows.Window & { id: number };
}

async function rememberTab(tabId: number, provider: ProviderId): Promise<void> {
  const saved = await chrome.storage.local.get(TABS_KEY);
  const tabs = (saved[TABS_KEY] as PrivateTabs | undefined) ?? {};
  tabs[String(tabId)] = provider;
  await chrome.storage.local.set({ [TABS_KEY]: tabs });
}

export async function isPrivateGameTab(tabId: number, provider?: ProviderId): Promise<boolean> {
  const saved = await chrome.storage.local.get(TABS_KEY);
  const owner = (saved[TABS_KEY] as PrivateTabs | undefined)?.[String(tabId)];
  if (!owner || (provider && owner !== provider)) return false;
  const window = await ownedWindow();
  const tab = await chrome.tabs.get(tabId).catch(() => undefined);
  return Boolean(window && tab && tab.url
    && providerById[owner]?.urlPatterns?.some((pattern) => tab.url!.startsWith(pattern.replace('*', ''))));
}

export function forgetPrivateGameTab(tabId: number): Promise<void> {
  return serial(async () => {
    const saved = await chrome.storage.local.get(TABS_KEY);
    const tabs = (saved[TABS_KEY] as PrivateTabs | undefined) ?? {};
    if (!(String(tabId) in tabs)) return;
    delete tabs[String(tabId)];
    await chrome.storage.local.set({ [TABS_KEY]: tabs });
  });
}

export function createPrivateGameTab(provider: ProviderId, url: string): Promise<chrome.tabs.Tab> {
  return serial(async () => {
    const target = await ensureWindow();
    const tab = await chrome.tabs.create({ windowId: target.id, url: 'about:blank', active: false });
    if (tab.id === undefined) throw new Error('游戏标签页无效');
    await rememberTab(tab.id, provider);
    try {
      await wakeWindow(target.id);
      return await chrome.tabs.update(tab.id, { url, autoDiscardable: false, active: true });
    } catch (error) {
      await chrome.tabs.remove(tab.id).catch(() => undefined);
      throw error;
    }
  });
}

// Callers validate ownership. Recovery reuses the same tab and conversation.
export function preparePrivateGamePage(tabId: number, provider: ProviderId, activate = true): Promise<void> {
  return serial(async () => {
    const target = await ensureWindow();
    const tab = await chrome.tabs.get(tabId) as chrome.tabs.Tab & { frozen?: boolean };
    if (tab.windowId !== target.id) await chrome.tabs.move(tabId, { windowId: target.id, index: -1 });
    else if (tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) await chrome.tabs.ungroup(tabId);
    await rememberTab(tabId, provider);
    await wakeWindow(target.id);
    await chrome.tabs.update(tabId, { autoDiscardable: false, ...(activate || tab.frozen ? { active: true } : {}) });
  });
}


/**
 * A few provider websites flush already-generated replies only after Chrome
 * delivers a real focus event. A synthetic DOM focus/visibility event cannot
 * override the browser's own page scheduling policy.
 *
 * Restrict the focus pulse to the dedicated edge-peeking game window, restore
 * the previously focused Chrome window, and never touch a regular AI tab.
 * Skip the pulse when a different application is in the foreground.
 */
export function pulsePrivateGamePage(tabId: number, provider: ProviderId, durationMs = 220): Promise<boolean> {
  return serial(async () => {
    if (!await isPrivateGameTab(tabId, provider)) return false;
    const target = await ownedWindow();
    if (!target?.id) return false;
    const focused = (await chrome.windows.getAll({ windowTypes: ['normal'] })).find((window) => window.focused);
    if (focused?.id === target.id) return true;
    if (focused?.id === undefined) return false;
    const tab = await chrome.tabs.get(tabId).catch(() => undefined);
    if (!tab || tab.windowId !== target.id) return false;
    try {
      await wakeWindow(target.id);
      await chrome.tabs.update(tabId, { active: true, autoDiscardable: false });
      // The checks above span several awaits. If the user left Chrome (or moved to a
      // different Chrome window) meanwhile, taking the focus now would yank another
      // application to the back, so re-verify at the last moment.
      const front = await foregroundChromeWindow();
      if (front?.id !== focused.id && front?.id !== target.id) return false;
      await chrome.windows.update(target.id, { focused: true });
      await new Promise((resolve) => setTimeout(resolve, durationMs));
      return true;
    } finally {
      // Never override a window switch the user made during the brief pulse.
      const current = (await chrome.windows.getAll({ windowTypes: ['normal'] }).catch(() => []))
        .find((window) => window.focused);
      if (current?.id === target.id) {
        await chrome.windows.update(focused.id, { focused: true }).catch(() => undefined);
      }
    }
  });
}
export function releaseInactivePrivateGamePages(keep: Set<number>): Promise<void> {
  return serial(async () => {
    const target = await ownedWindow();
    const currentRecord = await record();
    if (!target?.id || !currentRecord) return;
    const ownedTabs = await chrome.tabs.query({ windowId: target.id });
    const activeOwned = ownedTabs.find((tab) => tab.active && tab.id !== undefined && keep.has(tab.id));
    const keepTab = activeOwned?.id ?? [...keep].find((tabId) => ownedTabs.some((tab) => tab.id === tabId));
    if (keepTab !== undefined) {
      await wakeWindow(target.id);
      await chrome.tabs.update(keepTab, { active: true, autoDiscardable: false }).catch(() => undefined);
      return;
    }
    await parkWindow(currentRecord.anchorTabId);
  });
}

interface GameTabSource {
  status: string;
  bindings: Record<string, { tabId: number }>;
  createdAt?: number;
  updatedAt?: number;
}

/** A game still in `setup` is only presumed to be opening its tabs for this long. */
const SETUP_GAME_GRACE_MS = 10 * 60 * 1000;
const LIVE_GAME_STATUSES = new Set(['running', 'waiting_human', 'paused', 'error']);

/**
 * Splits the tabs bound to games into those that must stay (the game can still
 * run or be resumed) and those whose game has ended. `anyLive` is false only when
 * no game can own a tab in the helper window any more.
 */
export function classifyPrivateGameTabs(games: GameTabSource[], now = Date.now()): { liveTabs: Set<number>; finishedTabs: Set<number>; anyLive: boolean } {
  const liveTabs = new Set<number>();
  const finishedTabs = new Set<number>();
  let anyLive = false;
  for (const game of games) {
    const tabIds = Object.values(game.bindings ?? {}).map((binding) => binding.tabId);
    // Every engine persists the game as `setup` before it opens any tab, so a fresh
    // setup game may be mid-launch with tabs that are not bound yet.
    const launching = game.status === 'setup' && now - (game.updatedAt ?? game.createdAt ?? 0) < SETUP_GAME_GRACE_MS;
    const live = launching || (LIVE_GAME_STATUSES.has(game.status) && tabIds.length > 0);
    if (live) anyLive = true;
    for (const tabId of tabIds) (live ? liveTabs : finishedTabs).add(tabId);
  }
  return { liveTabs, finishedTabs, anyLive };
}

/**
 * Closes the tabs of ended games, and the helper window once no game can use it
 * and nothing but its anchor page is left. Paused/error games keep their tabs so
 * they can still be resumed; tabs that no game owns yet (a game still opening its
 * pages) are never touched, so a launch in progress cannot lose its window.
 */
export function closeFinishedPrivateGamePages(usage: { liveTabs: ReadonlySet<number>; finishedTabs: ReadonlySet<number>; anyLive: boolean }): Promise<void> {
  return serial(async () => {
    const target = await ownedWindow();
    const currentRecord = await record();
    if (!target?.id || !currentRecord) return;
    const owned = (await chrome.tabs.query({ windowId: target.id }))
      .map((tab) => tab.id)
      .filter((tabId): tabId is number => tabId !== undefined && tabId !== currentRecord.anchorTabId);
    const doomed = owned.filter((tabId) => usage.finishedTabs.has(tabId) && !usage.liveTabs.has(tabId));
    if (doomed.length) await chrome.tabs.remove(doomed).catch(() => undefined);
    if (usage.anyLive || owned.length > doomed.length) return;
    // If removal fails the records stay, so the next state change retries it.
    await chrome.windows.remove(target.id);
    await chrome.storage.local.remove([WINDOW_KEY, TABS_KEY]);
  });
}
