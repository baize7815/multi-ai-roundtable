import assert from 'node:assert/strict';
import { BUILTIN_SOUP_PUZZLES, RANDOM_SOUP_PUZZLES } from '../src/game/soup/puzzles';
import { createSoupGame } from '../src/game/soup/core';
import { normalizeLoadedState, DEFAULT_STATE } from '../src/shared/storage';

// --- bank integrity ----------------------------------------------------------
const ids = BUILTIN_SOUP_PUZZLES.map((p) => p.id);
const titles = BUILTIN_SOUP_PUZZLES.map((p) => p.title);
assert.equal(new Set(ids).size, ids.length, 'puzzle ids must be unique');
assert.equal(new Set(titles).size, titles.length, 'puzzle titles must be unique');
for (const p of BUILTIN_SOUP_PUZZLES) {
  assert.ok(p.surface.length >= 20 && p.surface.length <= 220, `${p.id} surface length`);
  assert.ok(p.truth.length >= 40, `${p.id} truth must spell out the causal chain`);
  assert.ok(p.keyClues.length >= 2 && p.keyClues.every((c) => c.trim()), `${p.id} key clues`);
  assert.ok(!p.truth.includes(p.surface), `${p.id} truth must not just repeat the surface`);
  assert.ok(p.surface.endsWith('？'), `${p.id} surface should end by asking a question`);
}

// --- random pool: 20+ puzzles, medium and hard only ---------------------------
assert.ok(RANDOM_SOUP_PUZZLES.length >= 20, `random pool has ${RANDOM_SOUP_PUZZLES.length} puzzles`);
assert.ok(RANDOM_SOUP_PUZZLES.every((p) => p.difficulty === 'medium' || p.difficulty === 'hard'));
assert.ok(RANDOM_SOUP_PUZZLES.some((p) => p.difficulty === 'medium') && RANDOM_SOUP_PUZZLES.some((p) => p.difficulty === 'hard'));

const setup = {
  detectiveCount: 3 as const, hostProviderId: 'deepseek' as const, detectiveProviderIds: ['doubao', 'kimi', 'qwen'] as any,
  includeHuman: false, humanSeat: 0 as const, maxQuestions: 8, puzzleId: 'random'
};
const seen = new Set<string>();
for (let seed = 1; seed <= 400; seed += 1) {
  const game = createSoupGame(setup, seed);
  assert.notEqual(game.puzzle.difficulty, 'easy', 'a random draw must never produce an easy puzzle');
  seen.add(game.puzzle.id);
}
assert.ok(seen.size >= 15, `random draws should spread over the bank (saw ${seen.size})`);
// an empty custom puzzle falls back to the random pool as well
assert.notEqual(createSoupGame({ ...setup, puzzleId: 'custom' }, 7).puzzle.difficulty, 'easy');

// --- saves from older versions: the built-in bank is no longer selectable ------
for (const old of ['random', 'soup-03', 'whatever']) {
  const state = normalizeLoadedState({ soupSetup: { ...DEFAULT_STATE.soupSetup, puzzleId: old } });
  assert.equal(state.soupSetup.puzzleId, 'ai_host', `puzzleId "${old}" must migrate to the AI host`);
}
assert.equal(normalizeLoadedState({ soupSetup: { ...DEFAULT_STATE.soupSetup, puzzleId: 'custom' } }).soupSetup.puzzleId, 'custom');
assert.equal(normalizeLoadedState({ soupSetup: { ...DEFAULT_STATE.soupSetup, puzzleId: 'ai_host' } }).soupSetup.puzzleId, 'ai_host');
assert.equal(normalizeLoadedState({}).soupSetup.puzzleId, 'ai_host');

console.log(`soup puzzle bank (${BUILTIN_SOUP_PUZZLES.length} puzzles, ${RANDOM_SOUP_PUZZLES.length} in the medium/hard random pool) tests passed`);
