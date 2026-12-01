import assert from 'node:assert/strict';
import { createPrivateGameTab, releaseInactivePrivateGamePages } from '../src/background/private-game-pages';

const WINDOW_KEY = 'multiAiRoundtablePrivateGameWindowV2';
const TABS_KEY = 'multiAiRoundtablePrivateGameTabsV1';
const USER = 10, GAME = 50, ANCHOR = 51;

let windows: any[];
let tabs: Map<number, any>;
let store: Record<string, unknown>;
let nextTab = 100;
const created: any[] = [];
const updates: Array<{ id: number; changes: Record<string, unknown> }> = [];

function reset(opts: { userFocused: boolean; gameWindow: boolean }): void {
  windows = [{ id: USER, focused: opts.userFocused, type: 'normal', state: 'maximized', left: -8, top: -8, width: 1936, height: 1056 }];
  tabs = new Map();
  store = {};
  if (opts.gameWindow) {
    windows.push({ id: GAME, focused: false, type: 'normal', state: 'normal', left: 300, top: 400, width: 420, height: 320 });
    tabs.set(ANCHOR, { id: ANCHOR, windowId: GAME, url: 'chrome-extension://test/game-background.html' });
    store[WINDOW_KEY] = { windowId: GAME, anchorTabId: ANCHOR };
  }
  created.length = 0;
  updates.length = 0;
}
(globalThis as any).chrome = {
  runtime: { getURL: (path: string) => 'chrome-extension://test/' + path },
  storage: {
    local: { get: async (k: string) => ({ [k]: store[k] }), set: async (o: Record<string, unknown>) => { Object.assign(store, o); }, remove: async (ks: string[]) => { for (const k of ks) delete store[k]; } },
    session: { get: async () => ({}) }
  },
  tabs: {
    get: async (id: number) => tabs.get(id),
    query: async (i: { windowId?: number }) => [...tabs.values()].filter((t) => i.windowId === undefined || t.windowId === i.windowId),
    create: async (o: any) => { const t = { id: ++nextTab, windowId: o.windowId, url: o.url }; tabs.set(t.id, t); return t; },
    update: async (id: number, changes: any) => { updates.push({ id, changes }); return Object.assign(tabs.get(id), changes); }
  },
  windows: {
    get: async (id: number) => windows.find((w) => w.id === id),
    getAll: async () => windows,
    getLastFocused: async () => windows.find((w) => w.id !== GAME) ?? windows[0],
    create: async (o: any) => {
      created.push(o);
      const w = { id: GAME, focused: false, type: 'normal', state: o.state ?? 'normal', left: o.left, top: o.top, width: o.width, height: o.height };
      windows.push(w);
      const anchor = { id: ANCHOR, windowId: GAME, url: o.url };
      tabs.set(ANCHOR, anchor);
      return { ...w, tabs: [anchor] };
    },
    update: async (id: number, c: any) => { const w = windows.find((x) => x.id === id); updates.push({ id, changes: c }); const { focused: _f, ...rest } = c; return Object.assign(w, rest); }
  }
};

// Created while Chrome is in front: small, visible, top-left of the user's window, never minimized.
reset({ userFocused: true, gameWindow: false });
await createPrivateGameTab('deepseek', 'https://chat.deepseek.com/');
assert.equal(created.length, 1);
assert.notEqual(created[0].state, 'minimized');
assert.equal(created[0].focused, false);
assert.deepEqual([created[0].left, created[0].top, created[0].width, created[0].height], [16, 16, 420, 320]);

// Created while ANOTHER application is in front (Explorer / WeChat): still not minimized,
// and nothing is focused or restored.
reset({ userFocused: false, gameWindow: false });
await createPrivateGameTab('deepseek', 'https://chat.deepseek.com/');
assert.equal(created.length, 1);
assert.notEqual(created[0].state, 'minimized', 'creating a minimized window activates it on Windows');
assert.equal(created[0].focused, false);
assert.equal(created[0].left, 16, 'falls back to the last-focused Chrome window for placement');
assert.equal(updates.some((u) => u.changes.focused === true), false);
assert.equal(windows.some((w) => w.focused), false);

// Idle (no game tab needs waking): the window must never be minimized, whoever is in front.
for (const userFocused of [false, true]) {
  reset({ userFocused, gameWindow: true });
  store[TABS_KEY] = {};
  await releaseInactivePrivateGamePages(new Set());
  assert.equal(windows.find((w) => w.id === GAME).state, 'normal');
  assert.equal(updates.some((u) => u.changes.state === 'minimized'), false, 'never minimize: Windows activates the next window in z-order');
}

// A window the user dragged somewhere is not moved or resized back.
reset({ userFocused: true, gameWindow: true });
tabs.set(60, { id: 60, windowId: GAME, url: 'https://chat.deepseek.com/', active: false });
store[TABS_KEY] = { '60': 'deepseek' };
await releaseInactivePrivateGamePages(new Set([60]));
const game = windows.find((w) => w.id === GAME);
assert.deepEqual([game.left, game.top, game.width, game.height], [300, 400, 420, 320]);
assert.equal(updates.some((u) => 'left' in u.changes || 'top' in u.changes || 'width' in u.changes), false);

console.log('private game helper window: small visible corner window, never minimized, never repositioned tests passed');
