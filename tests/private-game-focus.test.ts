import assert from 'node:assert/strict';
import { pulsePrivateGamePage, releaseInactivePrivateGamePages } from '../src/background/private-game-pages';

const GAME_WINDOW = 50, GAME_ANCHOR = 51, GAME_TAB = 52, USER_WINDOW = 10;
const windows: any[] = [
  { id: USER_WINDOW, focused: true, type: 'normal', state: 'normal', left: 50, top: 30, width: 1000, height: 700 },
  { id: GAME_WINDOW, focused: false, type: 'normal', state: 'normal', left: 0, top: 0, width: 420, height: 320 }
];
let chromeStealsFocusOnRestore = false;
const tabs = new Map<number, any>([
  [GAME_ANCHOR, { id: GAME_ANCHOR, windowId: GAME_WINDOW, url: 'chrome-extension://test/game-background.html' }],
  [GAME_TAB, { id: GAME_TAB, windowId: GAME_WINDOW, url: 'https://chat.deepseek.com/', active: false }]
]);
const records: Record<string, unknown> = {
  multiAiRoundtablePrivateGameWindowV2: { windowId: GAME_WINDOW, anchorTabId: GAME_ANCHOR },
  multiAiRoundtablePrivateGameTabsV1: { [String(GAME_TAB)]: 'deepseek' }
};
const focusEvents: number[] = [];
const activated: number[] = [];
(globalThis as any).chrome = {
  runtime: { getURL: (path: string) => 'chrome-extension://test/' + path },
  storage: {
    local: {
      get: async (key: string) => ({ [key]: records[key] })
    }
  },
  tabs: {
    get: async (id: number) => tabs.get(id),
    query: async (info: { windowId?: number }) => [...tabs.values()].filter((tab) => info.windowId === undefined || tab.windowId === info.windowId),
    update: async (id: number, changes: Record<string, unknown>) => {
      activated.push(id);
      Object.assign(tabs.get(id), changes);
      return tabs.get(id);
    }
  },
  windows: {
    get: async (id: number) => windows.find((item) => item.id === id),
    getAll: async () => windows,
    update: async (id: number, changes: Record<string, unknown>) => {
      const target = windows.find((item) => item.id === id)!;
      if (changes.focused === true) {
        for (const item of windows) item.focused = item.id === id;
        focusEvents.push(id);
      }
      // Windows activates a minimized window when it is restored.
      if (changes.state === 'normal' && target.state === 'minimized' && chromeStealsFocusOnRestore) {
        for (const item of windows) item.focused = item.id === id;
      }
      // `focused: false` does not hand the foreground back on a real desktop.
      const { focused: _ignored, ...applied } = changes;
      Object.assign(target, applied, changes.focused === true ? { focused: true } : {});
      return target;
    }
  }
};

assert.equal(await pulsePrivateGamePage(GAME_TAB, 'deepseek', 0), true);
assert.deepEqual(focusEvents, [GAME_WINDOW, USER_WINDOW], 'private game wake must restore the normal Chrome window');
assert.deepEqual(activated, [GAME_TAB], 'only the managed private tab may be activated');
assert.equal(windows[0].focused, true);
assert.equal(await pulsePrivateGamePage(GAME_TAB, 'gpt', 0), false, 'wrong provider must never receive focus');
assert.deepEqual(focusEvents, [GAME_WINDOW, USER_WINDOW]);
windows[0].focused = false;
windows[1].focused = false;
assert.equal(await pulsePrivateGamePage(GAME_TAB, 'deepseek', 0), false,
  'when Chrome is not the foreground application, do not interrupt the user');
assert.deepEqual(focusEvents, [GAME_WINDOW, USER_WINDOW]);

// --- Game start must never pull focus away from the user ---------------------
// (a) Another application is in front and the helper window is parked (minimized):
//     it must stay parked instead of being restored (restoring activates it).
focusEvents.length = 0;
windows[0].focused = false;
windows[1].focused = false;
windows[1].state = 'minimized';
chromeStealsFocusOnRestore = true;
await releaseInactivePrivateGamePages(new Set([GAME_TAB]));
assert.equal(windows[1].state, 'minimized', 'another application is in front: never restore/activate the helper window');
assert.equal(windows.some((item) => item.focused), false, 'no Chrome window may take the foreground from another application');
assert.deepEqual(focusEvents, []);

// (b) The user is in a Chrome window: restore is allowed, but if Chrome hands the
//     foreground to the helper window it must be returned immediately.
windows[0].focused = true;
await releaseInactivePrivateGamePages(new Set([GAME_TAB]));
assert.equal(windows[1].state, 'normal');
assert.equal(windows[0].focused, true, 'foreground must be handed back to the user\'s Chrome window');
assert.equal(windows[1].focused, false);
assert.deepEqual(focusEvents, [USER_WINDOW]);
chromeStealsFocusOnRestore = false;
console.log('private game real-focus wake, ownership and original-focus restoration tests passed');
