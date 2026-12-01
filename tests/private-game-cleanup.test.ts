import assert from 'node:assert/strict';
import { classifyPrivateGameTabs, closeFinishedPrivateGamePages, pulsePrivateGamePage } from '../src/background/private-game-pages';

const WINDOW_KEY = 'multiAiRoundtablePrivateGameWindowV2';
const TABS_KEY = 'multiAiRoundtablePrivateGameTabsV1';
const USER_WINDOW = 10, GAME_WINDOW = 50, ANCHOR = 51;

const NOW = 1_000_000_000;
const game = (status: string, tabIds: number[], updatedAt = NOW) => ({
  status, updatedAt, bindings: Object.fromEntries(tabIds.map((tabId, i) => [`p${i}`, { tabId }]))
});

// --- classification ---------------------------------------------------------
{
  const u = classifyPrivateGameTabs([game('ended', [1, 2])], NOW);
  assert.equal(u.anyLive, false);
  assert.deepEqual([...u.finishedTabs].sort(), [1, 2]);

  const mixed = classifyPrivateGameTabs([game('ended', [1, 2]), game('running', [3]), game('paused', [4])], NOW);
  assert.equal(mixed.anyLive, true);
  assert.deepEqual([...mixed.liveTabs].sort(), [3, 4], 'paused games keep their tabs so they can be resumed');
  assert.deepEqual([...mixed.finishedTabs].sort(), [1, 2]);

  assert.equal(classifyPrivateGameTabs([game('setup', [], NOW - 1000)], NOW).anyLive, true, 'a game that is launching must keep the window');
  assert.equal(classifyPrivateGameTabs([game('setup', [], NOW - 3_600_000)], NOW).anyLive, false, 'a long-abandoned setup game must not block cleanup');
  assert.equal(classifyPrivateGameTabs([game('error', [])], NOW).anyLive, false, 'a failed launch with no tabs holds nothing');
  assert.equal(classifyPrivateGameTabs([], NOW).anyLive, false);
}

// --- chrome mock ------------------------------------------------------------
let windows: any[];
let tabs: Map<number, any>;
let store: Record<string, unknown>;
const removedWindows: number[] = [];
const removedTabs: number[] = [];
function reset(tabIds: number[]): void {
  windows = [
    { id: USER_WINDOW, focused: false, type: 'normal', state: 'normal', left: 0, top: 0, width: 1000, height: 700 },
    { id: GAME_WINDOW, focused: false, type: 'normal', state: 'minimized', left: 0, top: 0, width: 420, height: 320 }
  ];
  tabs = new Map<number, any>([[ANCHOR, { id: ANCHOR, windowId: GAME_WINDOW, url: 'chrome-extension://test/game-background.html' }]]);
  for (const id of tabIds) tabs.set(id, { id, windowId: GAME_WINDOW, url: 'https://chat.deepseek.com/' });
  store = {
    [WINDOW_KEY]: { windowId: GAME_WINDOW, anchorTabId: ANCHOR },
    [TABS_KEY]: Object.fromEntries(tabIds.map((id) => [String(id), 'deepseek']))
  };
  removedWindows.length = 0;
  removedTabs.length = 0;
}
const focusUpdates: number[] = [];
let beforeFocusUpdate: (() => void) | undefined;
(globalThis as any).chrome = {
  runtime: { getURL: (path: string) => 'chrome-extension://test/' + path },
  storage: { local: {
    get: async (key: string) => ({ [key]: store[key] }),
    remove: async (keys: string[]) => { for (const k of keys) delete store[k]; }
  } },
  tabs: {
    get: async (id: number) => { const t = tabs.get(id); if (!t) throw new Error('no tab'); return t; },
    query: async (info: { windowId?: number }) => [...tabs.values()].filter((t) => info.windowId === undefined || t.windowId === info.windowId),
    update: async (id: number, changes: Record<string, unknown>) => Object.assign(tabs.get(id), changes),
    remove: async (ids: number | number[]) => { for (const id of [ids].flat()) { tabs.delete(id); removedTabs.push(id); } }
  },
  windows: {
    get: async (id: number) => windows.find((w) => w.id === id),
    getAll: async () => windows,
    remove: async (id: number) => { windows = windows.filter((w) => w.id !== id); removedWindows.push(id); },
    update: async (id: number, changes: Record<string, unknown>) => {
      const w = windows.find((item) => item.id === id)!;
      if (changes.focused === true) { beforeFocusUpdate?.(); focusUpdates.push(id); for (const item of windows) item.focused = item.id === id; }
      const { focused: _f, ...rest } = changes;
      return Object.assign(w, rest);
    }
  }
};

// --- all games ended: tabs and window are closed -----------------------------
reset([60, 61]);
await closeFinishedPrivateGamePages(classifyPrivateGameTabs([game('ended', [60, 61])], NOW));
assert.deepEqual(removedTabs.sort(), [60, 61]);
assert.deepEqual(removedWindows, [GAME_WINDOW], 'the helper window must close with the last finished game');
assert.equal(store[WINDOW_KEY], undefined);
assert.equal(store[TABS_KEY], undefined);

// --- another game still running: only the ended game's tabs close ------------
reset([60, 61, 70]);
await closeFinishedPrivateGamePages(classifyPrivateGameTabs([game('ended', [60, 61]), game('running', [70])], NOW));
assert.deepEqual(removedTabs.sort(), [60, 61]);
assert.deepEqual(removedWindows, [], 'a running game keeps the window');
assert.ok(tabs.has(70) && tabs.has(ANCHOR));

// --- paused game keeps everything ------------------------------------------
reset([60]);
await closeFinishedPrivateGamePages(classifyPrivateGameTabs([game('paused', [60])], NOW));
assert.deepEqual(removedTabs, []);
assert.deepEqual(removedWindows, []);

// --- tabs not owned by any game yet (launch in progress) are never closed ----
reset([60, 99]);
await closeFinishedPrivateGamePages(classifyPrivateGameTabs([game('ended', [60])], NOW));
assert.deepEqual(removedTabs, [60]);
assert.deepEqual(removedWindows, [], 'an unbound tab means a game is still opening its pages; keep the window');
assert.ok(tabs.has(99));

// --- failed window removal keeps the records so it is retried ---------------
reset([60]);
const realRemove = (globalThis as any).chrome.windows.remove;
(globalThis as any).chrome.windows.remove = async () => { throw new Error('boom'); };
await assert.rejects(closeFinishedPrivateGamePages(classifyPrivateGameTabs([game('ended', [60])], NOW)));
assert.ok(store[WINDOW_KEY], 'records must survive a failed removal');
(globalThis as any).chrome.windows.remove = realRemove;

// --- the focus pulse must not steal the foreground if the user left Chrome ---
// during the pulse's own awaits (another application takes the foreground).
reset([60]);
windows[0].focused = true;
windows[1].state = 'normal';
let nowInOtherApp = false;
const origGetAll = (globalThis as any).chrome.windows.getAll;
let getAllCalls = 0;
(globalThis as any).chrome.windows.getAll = async () => {
  getAllCalls += 1;
  // The user alt-tabs to a non-browser window after the initial check passed.
  if (getAllCalls >= 3 && !nowInOtherApp) { nowInOtherApp = true; for (const w of windows) w.focused = false; }
  return origGetAll();
};
focusUpdates.length = 0;
assert.equal(await pulsePrivateGamePage(60, 'deepseek', 0), false);
assert.deepEqual(focusUpdates, [], 'must not take the OS foreground away from a non-browser window');
assert.equal(windows.some((w) => w.focused), false);
(globalThis as any).chrome.windows.getAll = origGetAll;

console.log('private game cleanup (window/tabs closed on game end) and foreground-race tests passed');
