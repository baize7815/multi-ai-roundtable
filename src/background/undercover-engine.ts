import { providerById } from '../shared/providers';
import { archiveGameForLeaderboard } from '../shared/leaderboard';
import { loadState } from '../shared/storage';
import type { ComposerPayload, PersistedState, ProviderEvent, ProviderId } from '../shared/types';
import { uniqueHighestTarget } from '../game/werewolf/core';
import {
  addUndercoverEvent,
  buildUndercoverPrompt,
  checkUndercoverWinner,
  createUndercoverGame,
  parseUndercoverAction,
  ucAliveSeats,
  ucId,
  ucPlayerAt,
  validateUndercoverAction
} from '../game/undercover/core';
import type {
  UndercoverActionType,
  UndercoverGameSession,
  UndercoverPendingTurn,
  UndercoverPhase,
  UndercoverSetupSettings,
  UndercoverTurnKind
} from '../game/undercover/types';
import { mutatePersistedState } from './state-store';

export interface UndercoverProviderBridge {
  createFreshConversation(provider: ProviderId, preferredTabId?: number): Promise<{ tabId: number; conversationUrl?: string }>;
  send(provider: ProviderId, operationId: string, payload: ComposerPayload, tabId?: number, conversationUrl?: string): Promise<{ tabId: number; conversationUrl?: string; submissionUnconfirmed?: boolean }>;
  cancel(provider: ProviderId, operationId?: string, tabId?: number): Promise<void>;
  closeTab(tabId: number): Promise<void>;
}

const advanceTails = new Map<string, Promise<void>>();

function gameById(state: PersistedState, gameId: string): UndercoverGameSession {
  const game = state.undercoverGames.find((item) => item.id === gameId);
  if (!game) throw new Error('谁是卧底对局不存在或已删除');
  return game;
}

function notify(gameId?: string): void {
  chrome.runtime.sendMessage({ source: 'background', type: 'STATE_UPDATED', undercoverGameId: gameId }).catch(() => undefined);
}

function setPhase(game: UndercoverGameSession, phase: UndercoverPhase, queue: number[] = [], runoffCandidates?: number[]): void {
  game.phase = phase;
  game.phaseId = ucId('uc-phase');
  game.cursor = { queue: [...queue], index: 0, runoffCandidates };
  game.pendingTurn = undefined;
  game.pendingHumanAction = undefined;
  game.updatedAt = Date.now();
}

function orderedSeats(game: UndercoverGameSession): number[] {
  const seats = ucAliveSeats(game);
  if (seats.length <= 1) return seats;
  const offset = (game.round - 1) % seats.length;
  return [...seats.slice(offset), ...seats.slice(0, offset)];
}

function tallyVotesText(votes: Record<string, number>): string {
  const byTarget = new Map<number, number[]>();
  for (const [voterStr, target] of Object.entries(votes)) {
    const voter = Number(voterStr);
    const list = byTarget.get(target) ?? [];
    if (Number.isInteger(voter)) list.push(voter);
    byTarget.set(target, list);
  }
  return [...byTarget.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([target, voters]) => `${target}号 ${voters.length}票（${voters.sort((a, b) => a - b).map((v) => `${v}号`).join('、')}投）`)
    .join('，') || '无人有效投票';
}

function revealSummary(game: UndercoverGameSession): string {
  return [...game.players]
    .sort((a, b) => a.seat - b.seat)
    .map((p) => `${p.seat}号(${p.role === 'undercover' ? '卧底' : '平民'}·${p.word})`)
    .join('；');
}

function prepareTurn(
  game: UndercoverGameSession,
  spec: { seat: number; kind: UndercoverTurnKind; allowedTargets: number[]; expectedActions: UndercoverActionType[]; retryCount?: number; correction?: string }
): { type: 'ai'; pending: UndercoverPendingTurn } | { type: 'human' } {
  const player = ucPlayerAt(game, spec.seat);
  if (!player) throw new Error('玩家不存在');
  const prompt = buildUndercoverPrompt({
    game,
    seat: spec.seat,
    kind: spec.kind,
    allowedTargets: spec.allowedTargets,
    expectedActions: spec.expectedActions,
    correction: spec.correction
  });
  const base = {
    turnId: ucId('uc-turn'),
    actionId: ucId('uc-action'),
    seat: spec.seat,
    phaseId: game.phaseId,
    kind: spec.kind,
    prompt,
    allowedTargets: [...spec.allowedTargets],
    expectedActions: [...spec.expectedActions]
  };
  if (player.controller === 'human') {
    game.pendingHumanAction = base;
    game.status = 'waiting_human';
    return { type: 'human' };
  }
  if (!player.providerId) throw new Error('AI 玩家缺少 Provider');
  const pending: UndercoverPendingTurn = {
    ...base,
    operationId: ucId('uc-op'),
    playerId: player.id,
    provider: player.providerId,
    retryCount: spec.retryCount ?? 0,
    startedAt: Date.now(),
    phase: 'preparing'
  };
  game.pendingTurn = pending;
  return { type: 'ai', pending };
}

function stripAccidentalWordLeak(text: string, word: string): string {
  if (!word || !text.includes(word)) return text;
  return text.replaceAll(word, '【某物】');
}

function nextStep(game: UndercoverGameSession): { pending?: UndercoverPendingTurn; waiting?: boolean; changed?: boolean } {
  if (game.status !== 'running' || game.pendingTurn || game.pendingHumanAction || game.winner) return { waiting: true };

  if (game.phase === 'describe') {
    if (game.cursor.index < game.cursor.queue.length) {
      const seat = game.cursor.queue[game.cursor.index];
      const res = prepareTurn(game, { seat, kind: 'describe', allowedTargets: [], expectedActions: [] });
      return res.type === 'ai' ? { pending: res.pending, changed: true } : { waiting: true, changed: true };
    }
    game.votes = {};
    setPhase(game, 'vote', ucAliveSeats(game));
    return { changed: true };
  }

  if (game.phase === 'vote') {
    if (game.cursor.index < game.cursor.queue.length) {
      const seat = game.cursor.queue[game.cursor.index];
      const targets = ucAliveSeats(game).filter((t) => t !== seat);
      const res = prepareTurn(game, { seat, kind: 'vote', allowedTargets: targets, expectedActions: targets.length ? ['vote'] : ['pass'] });
      return res.type === 'ai' ? { pending: res.pending, changed: true } : { waiting: true, changed: true };
    }
    const tally = uniqueHighestTarget(game.votes);
    addUndercoverEvent(game, 'vote_result', `第 ${game.round} 轮投票结果：${tallyVotesText(game.votes)}。`);
    if (tally.target) {
      game.exiledSeat = tally.target;
      setPhase(game, 'exile_resolution');
      return { changed: true };
    }
    if (tally.tied.length >= 2) {
      addUndercoverEvent(game, 'notice', `${tally.tied.map((s) => `${s}号`).join('、')} 平票，进入平票补充描述与重投。`);
      setPhase(game, 'tiebreak_describe', tally.tied, tally.tied);
      return { changed: true };
    }
    game.exiledSeat = undefined;
    setPhase(game, 'win_check');
    return { changed: true };
  }

  if (game.phase === 'tiebreak_describe') {
    if (game.cursor.index < game.cursor.queue.length) {
      const seat = game.cursor.queue[game.cursor.index];
      const res = prepareTurn(game, { seat, kind: 'tiebreak_describe', allowedTargets: [], expectedActions: [] });
      return res.type === 'ai' ? { pending: res.pending, changed: true } : { waiting: true, changed: true };
    }
    game.runoffVotes = {};
    const candidates = [...(game.cursor.runoffCandidates ?? [])];
    setPhase(game, 'tiebreak_vote', ucAliveSeats(game), candidates);
    return { changed: true };
  }

  if (game.phase === 'tiebreak_vote') {
    const candidates = game.cursor.runoffCandidates ?? [];
    if (game.cursor.index < game.cursor.queue.length) {
      const seat = game.cursor.queue[game.cursor.index];
      const targets = candidates.filter((t) => t !== seat);
      if (!targets.length) {
        game.cursor.index += 1;
        return { changed: true };
      }
      const res = prepareTurn(game, { seat, kind: 'vote', allowedTargets: targets, expectedActions: ['vote'] });
      return res.type === 'ai' ? { pending: res.pending, changed: true } : { waiting: true, changed: true };
    }
    const tally = uniqueHighestTarget(game.runoffVotes);
    game.exiledSeat = tally.target;
    addUndercoverEvent(
      game,
      'vote_result',
      `平票重投结果：${tallyVotesText(game.runoffVotes)}。${tally.target ? `${tally.target}号得票最高。` : '依然平票，本轮无人淘汰。'}`
    );
    setPhase(game, 'exile_resolution');
    return { changed: true };
  }

  if (game.phase === 'exile_resolution') {
    if (game.exiledSeat) {
      const target = ucPlayerAt(game, game.exiledSeat);
      if (target && target.alive) {
        target.alive = false;
        target.eliminatedRound = game.round;
        addUndercoverEvent(
          game,
          'elimination',
          `${target.seat}号被投票淘汰，其真实身份为【${target.role === 'undercover' ? '卧底' : '平民'}】。`
        );
      }
    }
    game.exiledSeat = undefined;
    setPhase(game, 'win_check');
    return { changed: true };
  }

  if (game.phase === 'win_check') {
    const checkOutcome = checkUndercoverWinner(game);
    if (checkOutcome) {
      game.winner = checkOutcome.winner;
      game.winnerReason = checkOutcome.reason;
      game.status = 'ended';
      game.phase = 'ended';
      game.endedAt = Date.now();
      addUndercoverEvent(
        game,
        'game_end',
        `${checkOutcome.winner === 'civilian' ? '平民阵营' : '卧底阵营'}获胜！${checkOutcome.reason}\n词牌揭晓：平民词「${game.wordPair.civilianWord}」 vs 卧底词「${game.wordPair.undercoverWord}」。\n全场底牌：${revealSummary(game)}`
      );
      return { waiting: true, changed: true };
    }
    game.round += 1;
    const postIncrementOutcome = checkUndercoverWinner(game);
    if (postIncrementOutcome) {
      game.winner = postIncrementOutcome.winner;
      game.winnerReason = postIncrementOutcome.reason;
      game.status = 'ended';
      game.phase = 'ended';
      game.endedAt = Date.now();
      addUndercoverEvent(
        game,
        'game_end',
        `卧底阵营获胜！${postIncrementOutcome.reason}\n词牌揭晓：平民词「${game.wordPair.civilianWord}」 vs 卧底词「${game.wordPair.undercoverWord}」。\n全场底牌：${revealSummary(game)}`
      );
      return { waiting: true, changed: true };
    }
    addUndercoverEvent(game, 'notice', `进入第 ${game.round} 轮描述阶段。`);
    setPhase(game, 'describe', orderedSeats(game));
    return { changed: true };
  }

  return { waiting: true };
}

export function createUndercoverEngine(bridge: UndercoverProviderBridge) {
  async function dispatchPending(gameId: string, pending: UndercoverPendingTurn): Promise<void> {
    const state = await loadState();
    const game = gameById(state, gameId);
    if (game.status !== 'running' || game.pendingTurn?.operationId !== pending.operationId) return;
    const binding = game.bindings[pending.playerId];
    try {
      const actual = await bridge.send(pending.provider, pending.operationId, { text: pending.prompt, attachments: [] }, binding?.tabId, binding?.conversationUrl);
      await mutatePersistedState((next) => {
        const current = gameById(next, gameId);
        if (current.pendingTurn?.operationId !== pending.operationId) return;
        current.pendingTurn.phase = 'active';
        current.pendingTurn.submissionUnconfirmedAt = actual.submissionUnconfirmed ? Date.now() : undefined;
        current.bindings[pending.playerId] = { provider: pending.provider, tabId: actual.tabId, conversationUrl: actual.conversationUrl };
        current.updatedAt = Date.now();
      });
      notify(gameId);
    } catch (error) {
      await mutatePersistedState((next) => {
        const current = gameById(next, gameId);
        if (current.pendingTurn?.operationId !== pending.operationId) return;
        current.suspendedTurn = structuredClone(current.pendingTurn);
        current.pendingTurn = undefined;
        current.status = 'paused';
        current.lastError = error instanceof Error ? error.message : String(error);
      });
      notify(gameId);
    }
  }

  async function advance(gameId: string): Promise<void> {
    for (let guard = 0; guard < 150; guard += 1) {
      const step = await mutatePersistedState((state) => {
        const game = gameById(state, gameId);
        const result = nextStep(game);
        return { result, pending: result.pending ? structuredClone(result.pending) : undefined };
      });
      if (step.result.changed) notify(gameId);
      if (step.pending) {
        await dispatchPending(gameId, step.pending);
        return;
      }
      if (step.result.waiting) return;
    }
    throw new Error('谁是卧底状态机超出安全步数');
  }

  function scheduleAdvance(gameId: string): Promise<void> {
    const tail = advanceTails.get(gameId) ?? Promise.resolve();
    const next = tail.catch(() => undefined).then(async () => {
      await new Promise<void>((r) => setTimeout(r, 0));
      return advance(gameId);
    });
    advanceTails.set(gameId, next);
    const clear = () => { if (advanceTails.get(gameId) === next) advanceTails.delete(gameId); };
    void next.then(clear, clear);
    return next;
  }

  async function createGame(setup: UndercoverSetupSettings): Promise<UndercoverGameSession> {
    const enabled = setup.providerIds.filter((id) => providerById[id]?.enabled);
    const needed = setup.playerCount - (setup.includeHuman ? 1 : 0);
    if (new Set(enabled).size < needed) throw new Error(`当前配置需要 ${needed} 个不同的可用 AI 模型`);
    const game = createUndercoverGame({ ...setup, providerIds: [...new Set(enabled)].slice(0, needed) });
    await mutatePersistedState((state) => {
      state.undercoverGames.push(game);
      state.activeUndercoverGameId = game.id;
      state.undercoverSetup = structuredClone(setup);
      state.activeMode = 'undercover';
      state.lastGameMode = 'undercover';
    });
    notify(game.id);
    return structuredClone(game);
  }

  async function startGame(gameId: string): Promise<void> {
    const snapshot = await loadState();
    const existing = gameById(snapshot, gameId);
    if (existing.phase !== 'setup' && existing.status !== 'setup') {
      if (existing.status === 'paused' || existing.status === 'error') return resumeGame(gameId);
      return;
    }
    const aiPlayers = existing.players.filter((p) => p.controller === 'ai' && p.providerId);
    const bindings: Array<{ playerId: string; provider: ProviderId; binding: { tabId: number; conversationUrl?: string } }> = [];
    try {
      for (const player of aiPlayers) {
        const binding = await bridge.createFreshConversation(player.providerId!, existing.bindings[player.id]?.tabId);
        bindings.push({ playerId: player.id, provider: player.providerId!, binding });
      }
    } catch (error) {
      await Promise.allSettled(bindings.map((b) => bridge.closeTab(b.binding.tabId)));
      await mutatePersistedState((state) => {
        const game = gameById(state, gameId);
        game.status = 'error';
        game.lastError = `开局失败：${error instanceof Error ? error.message : String(error)}`;
      });
      notify(gameId);
      throw error;
    }

    await mutatePersistedState((state) => {
      const game = gameById(state, gameId);
      for (const b of bindings) game.bindings[b.playerId] = { provider: b.provider, tabId: b.binding.tabId, conversationUrl: b.binding.conversationUrl };
      game.status = 'running';
      game.lastError = undefined;
      const ucCount = game.players.filter((p) => p.role === 'undercover').length;
      addUndercoverEvent(game, 'game_start', `谁是卧底开始！共 ${game.players.length} 名玩家（${game.players.length - ucCount} 平民 + ${ucCount} 卧底），词牌类别：${game.wordPair.category}。`);
      setPhase(game, 'describe', orderedSeats(game));
    });
    notify(gameId);
    await scheduleAdvance(gameId);
  }

  async function interruptGame(gameId: string): Promise<void> {
    const target = await mutatePersistedState((state) => {
      const game = gameById(state, gameId);
      const pending = game.pendingTurn;
      game.status = 'paused';
      game.suspendedTurn = pending ? structuredClone(pending) : undefined;
      game.suspendedHumanAction = game.pendingHumanAction ? structuredClone(game.pendingHumanAction) : undefined;
      game.pendingTurn = undefined;
      game.pendingHumanAction = undefined;
      if (!pending) return undefined;
      return { provider: pending.provider, operationId: pending.operationId, tabId: game.bindings[pending.playerId]?.tabId };
    });
    if (target) await bridge.cancel(target.provider, target.operationId, target.tabId).catch(() => undefined);
    notify(gameId);
  }

  async function resumeGame(gameId: string): Promise<void> {
    const recovery = await mutatePersistedState((state) => {
      const game = gameById(state, gameId);
      if (game.status === 'ended') return { ended: true as const };
      game.status = 'running';
      game.lastError = undefined;
      let replay: UndercoverPendingTurn | undefined;
      if (game.suspendedTurn) {
        replay = { ...game.suspendedTurn, operationId: ucId('uc-op'), turnId: ucId('uc-turn'), actionId: ucId('uc-action'), startedAt: Date.now(), phase: 'preparing' };
        game.pendingTurn = replay;
        game.suspendedTurn = undefined;
        game.suspendedHumanAction = undefined;
      } else if (game.suspendedHumanAction) {
        game.pendingHumanAction = structuredClone(game.suspendedHumanAction);
        game.suspendedHumanAction = undefined;
        game.status = 'waiting_human';
      }
      return { ended: false as const, replay: replay ? structuredClone(replay) : undefined, waitingHuman: game.status === 'waiting_human' };
    });
    notify(gameId);
    if (recovery.ended || recovery.waitingHuman) return;
    if (recovery.replay) { await dispatchPending(gameId, recovery.replay); return; }
    await scheduleAdvance(gameId);
  }

  async function submitHumanAction(gameId: string, submission: { text?: string; actionType?: UndercoverActionType; targetSeat?: number }): Promise<void> {
    await mutatePersistedState((state) => {
      const game = gameById(state, gameId);
      const pending = game.pendingHumanAction;
      if (!pending) throw new Error('当前没有等待中的人类行动');
      const player = ucPlayerAt(game, pending.seat)!;
      if (pending.expectedActions.length) {
        const parsed = { displayText: '', actionType: submission.actionType, targetSeat: submission.targetSeat };
        const valid = validateUndercoverAction(parsed, pending.expectedActions, pending.allowedTargets);
        if (!valid.ok) throw new Error(valid.error);
        if (parsed.actionType === 'vote' && parsed.targetSeat) {
          const targetMap = game.phase === 'tiebreak_vote' ? game.runoffVotes : game.votes;
          targetMap[String(pending.seat)] = parsed.targetSeat;
        }
      } else {
        const text = (submission.text ?? '').trim();
        if (!text) throw new Error('请输入你的词语描述');
        addUndercoverEvent(game, 'clue', stripAccidentalWordLeak(text, player.word), { type: 'public' }, pending.seat);
      }
      game.pendingHumanAction = undefined;
      game.status = 'running';
      game.cursor.index += 1;
    });
    notify(gameId);
    await scheduleAdvance(gameId);
  }

  async function handleProviderEvent(event: ProviderEvent): Promise<boolean> {
    if (!event.operationId) return false;
    const state = await loadState();
    const game = state.undercoverGames.find((item) => item.pendingTurn?.operationId === event.operationId);
    const pending = game?.pendingTurn;
    if (!game || !pending || pending.provider !== event.provider) return false;
    if (event.tabId && game.bindings[pending.playerId]?.tabId && game.bindings[pending.playerId]?.tabId !== event.tabId) return true;

    if (event.type === 'PROVIDER_RESPONSE_STARTED' || event.type === 'PROVIDER_RESPONSE_DELTA') {
      const now = Date.now();
      if ((event.type === 'PROVIDER_RESPONSE_STARTED' || Boolean(event.text?.trim())) && (!pending.responseStartedAt || now - (pending.responseLastActivityAt ?? 0) >= 15000)) {
        const first = await mutatePersistedState((next) => {
          const cur = gameById(next, game.id).pendingTurn;
          if (!cur || cur.operationId !== pending.operationId) return false;
          const isFirst = !cur.responseStartedAt;
          cur.responseStartedAt ??= now;
          cur.responseLastActivityAt = now;
          return isFirst;
        });
        if (first) notify(game.id);
      }
      return true;
    }

    if (event.type === 'PROVIDER_ERROR') {
      await mutatePersistedState((next) => {
        const cur = gameById(next, game.id);
        if (cur.pendingTurn?.operationId !== pending.operationId) return;
        cur.suspendedTurn = structuredClone(cur.pendingTurn);
        cur.pendingTurn = undefined;
        cur.status = 'paused';
        cur.lastError = event.error || `${providerById[pending.provider].label} 执行失败`;
      });
      notify(game.id);
      return true;
    }

    if (event.type === 'PROVIDER_RESPONSE_COMPLETED') {
      let retryTarget: UndercoverPendingTurn | undefined;
      await mutatePersistedState((next) => {
        const cur = gameById(next, game.id);
        if (cur.pendingTurn?.operationId !== pending.operationId) return;
        if (event.tabId) {
          cur.bindings[pending.playerId] = { provider: pending.provider, tabId: event.tabId, conversationUrl: event.url || cur.bindings[pending.playerId]?.conversationUrl };
        }
        const player = ucPlayerAt(cur, pending.seat)!;
        const parsed = parseUndercoverAction(event.text ?? '');
        if (pending.expectedActions.length) {
          const valid = validateUndercoverAction(parsed, pending.expectedActions, pending.allowedTargets);
          if (!valid.ok) {
            cur.pendingTurn = undefined;
            if (pending.retryCount < 1) {
              const res = prepareTurn(cur, {
                seat: pending.seat,
                kind: pending.kind,
                allowedTargets: pending.allowedTargets,
                expectedActions: pending.expectedActions,
                retryCount: pending.retryCount + 1,
                correction: valid.error
              });
              if (res.type === 'ai') retryTarget = structuredClone(res.pending);
              return;
            }
            // Fallback abstain so a stubborn model never bricks a quick undercover game.
            cur.cursor.index += 1;
            return;
          }
          if (parsed.actionType === 'vote' && parsed.targetSeat) {
            const targetMap = cur.phase === 'tiebreak_vote' ? cur.runoffVotes : cur.votes;
            targetMap[String(pending.seat)] = parsed.targetSeat;
          }
        } else {
          const clean = stripAccidentalWordLeak(parsed.displayText || (event.text ?? '').trim(), player.word);
          if (clean) addUndercoverEvent(cur, 'clue', clean, { type: 'public' }, pending.seat);
        }
        cur.pendingTurn = undefined;
        cur.cursor.index += 1;
      });
      notify(game.id);
      if (retryTarget) {
        void dispatchPending(game.id, retryTarget).catch(console.error);
        return true;
      }
      void scheduleAdvance(game.id).catch(console.error);
      return true;
    }
    return true;
  }

  async function deleteGame(gameId: string): Promise<void> {
    const tabs = await mutatePersistedState((state) => {
      const game = gameById(state, gameId);
      if (game.status === 'running' || game.status === 'waiting_human' || game.pendingTurn) throw new Error('请先中断正在运行的谁是卧底对局');
      archiveGameForLeaderboard(state, 'undercover', game);
      const ids = [...new Set(Object.values(game.bindings).map((b) => b.tabId))];
      state.undercoverGames = state.undercoverGames.filter((item) => item.id !== gameId);
      if (state.activeUndercoverGameId === gameId) state.activeUndercoverGameId = undefined;
      return ids;
    });
    notify();
    await Promise.allSettled(tabs.map((tabId) => bridge.closeTab(tabId)));
  }

  async function updateSetup(setup: UndercoverSetupSettings): Promise<void> {
    await mutatePersistedState((state) => { state.undercoverSetup = structuredClone(setup); });
    notify();
  }

  async function setActiveGame(gameId?: string): Promise<void> {
    await mutatePersistedState((state) => {
      state.activeUndercoverGameId = gameId;
      state.activeMode = 'undercover';
      state.lastGameMode = 'undercover';
    });
    notify(gameId);
  }

  async function attachBinding(operationId: string, provider: ProviderId, tabId: number, conversationUrl?: string): Promise<boolean> {
    return mutatePersistedState((state) => {
      const game = state.undercoverGames.find((item) => item.pendingTurn?.operationId === operationId);
      if (!game?.pendingTurn || game.pendingTurn.provider !== provider) return false;
      game.bindings[game.pendingTurn.playerId] = { provider, tabId, conversationUrl };
      return true;
    });
  }

  async function recover(dispatchPreparing = false): Promise<void> {
    const recovery = await mutatePersistedState((state) => {
      const ids: string[] = [];
      const preparing: Array<{ gameId: string; pending: UndercoverPendingTurn }> = [];
      const staleBefore = Date.now() - 30 * 60 * 1000;
      for (const game of state.undercoverGames ?? []) {
        const pending = game.pendingTurn;
        if (pending?.startedAt && pending.startedAt < staleBefore) {
          game.suspendedTurn = structuredClone(pending);
          game.pendingTurn = undefined;
          game.status = 'paused';
          game.lastError = '等待 AI 回复超过 30 分钟，已暂停本局';
          continue;
        }
        if (dispatchPreparing && pending?.phase === 'preparing') preparing.push({ gameId: game.id, pending: structuredClone(pending) });
        if (game.status === 'running' && !pending && !game.pendingHumanAction) ids.push(game.id);
      }
      return { ids, preparing };
    });
    for (const item of recovery.preparing) await dispatchPending(item.gameId, item.pending).catch(() => undefined);
    for (const id of recovery.ids) void scheduleAdvance(id).catch(console.error);
  }

  return {
    createGame,
    updateSetup,
    setActiveGame,
    startGame,
    interruptGame,
    resumeGame,
    submitHumanAction,
    deleteGame,
    attachBinding,
    handleProviderEvent,
    recover
  };
}
