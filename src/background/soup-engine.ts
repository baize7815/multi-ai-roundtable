import { providerById } from '../shared/providers';
import { archiveGameForLeaderboard } from '../shared/leaderboard';
import { loadState } from '../shared/storage';
import type { ComposerPayload, PersistedState, ProviderEvent, ProviderId } from '../shared/types';
import {
  addSoupEvent,
  buildSoupComposePrompt,
  buildSoupDetectivePrompt,
  buildSoupHostPrompt,
  createSoupGame,
  parseSoupComposeReply,
  parseSoupDetectiveTurn,
  parseSoupHostVerdict,
  SOUP_VERDICT_LABELS,
  soupDetectiveSeats,
  soupId,
  soupParticipantBySeat
} from '../game/soup/core';
import { RANDOM_SOUP_PUZZLES } from '../game/soup/puzzles';
import type {
  SoupGameSession,
  SoupPendingTurn,
  SoupPhase,
  SoupSetupSettings
} from '../game/soup/types';
import { mutatePersistedState } from './state-store';

export interface SoupProviderBridge {
  createFreshConversation(provider: ProviderId, preferredTabId?: number): Promise<{ tabId: number; conversationUrl?: string }>;
  send(provider: ProviderId, operationId: string, payload: ComposerPayload, tabId?: number, conversationUrl?: string): Promise<{ tabId: number; conversationUrl?: string; submissionUnconfirmed?: boolean }>;
  cancel(provider: ProviderId, operationId?: string, tabId?: number): Promise<void>;
  closeTab(tabId: number): Promise<void>;
}

const advanceTails = new Map<string, Promise<void>>();

function gameById(state: PersistedState, gameId: string): SoupGameSession {
  const game = state.soupGames.find((item) => item.id === gameId);
  if (!game) throw new Error('海龟汤对局不存在或已删除');
  return game;
}

function notify(gameId?: string): void {
  chrome.runtime.sendMessage({ source: 'background', type: 'STATE_UPDATED', soupGameId: gameId }).catch(() => undefined);
}

function setPhase(game: SoupGameSession, phase: SoupPhase): void {
  game.phase = phase;
  game.phaseId = soupId('soup-phase');
  game.pendingTurn = undefined;
  game.pendingHumanAction = undefined;
  game.updatedAt = Date.now();
}

const MAX_PUZZLE_HISTORY = 80;

function recordPuzzleHistory(state: PersistedState, title: string, surface: string): void {
  state.soupPuzzleHistory ??= [];
  const gist = surface.replace(/\s+/g, ' ').slice(0, 40);
  if (state.soupPuzzleHistory.some((item) => item.title === title && item.gist === gist)) return;
  state.soupPuzzleHistory.push({ title, gist, at: Date.now() });
  if (state.soupPuzzleHistory.length > MAX_PUZZLE_HISTORY) {
    state.soupPuzzleHistory = state.soupPuzzleHistory.slice(-MAX_PUZZLE_HISTORY);
  }
}

function fallbackBuiltinPuzzle(game: SoupGameSession, state: PersistedState) {
  const played = new Set((state.soupPuzzleHistory ?? []).map((item) => item.title));
  const fresh = RANDOM_SOUP_PUZZLES.filter((item) => !played.has(item.title));
  const pool = fresh.length ? fresh : RANDOM_SOUP_PUZZLES;
  return structuredClone(pool[game.seed % pool.length]);
}

function nextStep(game: SoupGameSession): { pending?: SoupPendingTurn; waiting?: boolean; changed?: boolean } {
  if (game.status !== 'running' || game.pendingTurn || game.pendingHumanAction || game.winner) return { waiting: true };

  const detectives = soupDetectiveSeats(game);
  const host = soupParticipantBySeat(game, 0);
  if (!host?.providerId) throw new Error('汤主缺少 AI 模型配置');

  if (game.phase === 'host_compose') {
    const pending: SoupPendingTurn = {
      operationId: soupId('soup-op'),
      turnId: soupId('soup-turn'),
      playerId: host.id,
      seat: 0,
      provider: host.providerId,
      phaseId: game.phaseId,
      kind: 'host_compose',
      prompt: buildSoupComposePrompt(game),
      retryCount: 0,
      startedAt: Date.now(),
      phase: 'preparing'
    };
    game.pendingTurn = pending;
    return { pending, changed: true };
  }

  if (game.phase === 'question' || game.phase === 'final_solve') {
    const finalMode = game.phase === 'final_solve';
    const seat = detectives[game.detectiveCursor % detectives.length];
    const participant = soupParticipantBySeat(game, seat);
    if (!participant) throw new Error('侦探席位不存在');
    const prompt = buildSoupDetectivePrompt(game, seat, finalMode);

    if (participant.controller === 'human') {
      game.pendingHumanAction = {
        turnId: soupId('soup-turn'),
        seat,
        phaseId: game.phaseId,
        kind: finalMode ? 'final_solve' : 'question',
        prompt
      };
      game.status = 'waiting_human';
      return { waiting: true, changed: true };
    }

    const pending: SoupPendingTurn = {
      operationId: soupId('soup-op'),
      turnId: soupId('soup-turn'),
      playerId: participant.id,
      seat,
      provider: participant.providerId!,
      phaseId: game.phaseId,
      kind: finalMode ? 'final_solve' : 'question',
      prompt,
      retryCount: 0,
      startedAt: Date.now(),
      phase: 'preparing'
    };
    game.pendingTurn = pending;
    return { pending, changed: true };
  }

  if (game.phase === 'host_judge' || game.phase === 'final_judge') {
    const q = game.pendingQuestion;
    if (!q) {
      setPhase(game, 'question');
      return { changed: true };
    }
    const prompt = buildSoupHostPrompt({
      game,
      questionSeat: q.seat,
      questionText: q.text,
      isSolveAttempt: q.isSolveAttempt
    });
    const pending: SoupPendingTurn = {
      operationId: soupId('soup-op'),
      turnId: soupId('soup-turn'),
      playerId: host.id,
      seat: 0,
      provider: host.providerId,
      phaseId: game.phaseId,
      kind: game.phase,
      prompt,
      retryCount: 0,
      startedAt: Date.now(),
      phase: 'preparing',
      questionText: q.text,
      questionAuthorSeat: q.seat
    };
    game.pendingTurn = pending;
    return { pending, changed: true };
  }

  return { waiting: true };
}

export function createSoupEngine(bridge: SoupProviderBridge) {
  async function dispatchPending(gameId: string, pending: SoupPendingTurn): Promise<void> {
    const state = await loadState();
    const game = gameById(state, gameId);
    if (game.status !== 'running' || game.pendingTurn?.operationId !== pending.operationId) return;
    const binding = game.bindings[pending.playerId];
    try {
      const actual = await bridge.send(pending.provider, pending.operationId, { text: pending.prompt, attachments: [] }, binding?.tabId, binding?.conversationUrl);
      await mutatePersistedState((next) => {
        const cur = gameById(next, gameId);
        if (cur.pendingTurn?.operationId !== pending.operationId) return;
        cur.pendingTurn.phase = 'active';
        cur.pendingTurn.submissionUnconfirmedAt = actual.submissionUnconfirmed ? Date.now() : undefined;
        cur.bindings[pending.playerId] = { provider: pending.provider, tabId: actual.tabId, conversationUrl: actual.conversationUrl };
        cur.updatedAt = Date.now();
      });
      notify(gameId);
    } catch (error) {
      await mutatePersistedState((next) => {
        const cur = gameById(next, gameId);
        if (cur.pendingTurn?.operationId !== pending.operationId) return;
        cur.suspendedTurn = structuredClone(cur.pendingTurn);
        cur.pendingTurn = undefined;
        cur.status = 'paused';
        cur.lastError = error instanceof Error ? error.message : String(error);
      });
      notify(gameId);
    }
  }

  async function advance(gameId: string): Promise<void> {
    for (let guard = 0; guard < 120; guard += 1) {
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
    throw new Error('海龟汤状态机超出安全步数');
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

  async function createGame(setup: SoupSetupSettings): Promise<SoupGameSession> {
    if (!providerById[setup.hostProviderId]?.enabled) throw new Error('请选择可用的汤主模型');
    const history = (await loadState()).soupPuzzleHistory ?? [];
    const game = createSoupGame(setup, undefined, history);
    await mutatePersistedState((state) => {
      state.soupGames.push(game);
      state.activeSoupGameId = game.id;
      state.soupSetup = structuredClone(setup);
      state.activeMode = 'soup';
      state.lastGameMode = 'soup';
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
    const aiParticipants = existing.participants.filter((p) => p.controller === 'ai' && p.providerId);
    const bindings: Array<{ playerId: string; provider: ProviderId; binding: { tabId: number; conversationUrl?: string } }> = [];
    try {
      for (const p of aiParticipants) {
        const binding = await bridge.createFreshConversation(p.providerId!, existing.bindings[p.id]?.tabId);
        bindings.push({ playerId: p.id, provider: p.providerId!, binding });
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
      if (game.puzzle.aiGenerated && !game.puzzle.surface) {
        addSoupEvent(game, 'notice', `🎩 汤主（${providerById[game.participants[0].providerId!]?.label ?? '汤主'}）正在构思一道全新的原创谜题…`);
        setPhase(game, 'host_compose');
      } else {
        addSoupEvent(game, 'surface', `【汤面 · ${game.puzzle.title}】\n${game.puzzle.surface}`);
        addSoupEvent(game, 'truth_reveal', `【汤主秘密汤底】\n${game.puzzle.truth}`, { visibility: { type: 'host' } });
        recordPuzzleHistory(state, game.puzzle.title, game.puzzle.surface);
        setPhase(game, 'question');
      }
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
      let replay: SoupPendingTurn | undefined;
      if (game.suspendedTurn) {
        replay = { ...game.suspendedTurn, operationId: soupId('soup-op'), turnId: soupId('soup-turn'), startedAt: Date.now(), phase: 'preparing' };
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

  async function submitHumanAction(gameId: string, submission: { text?: string; isSolveAttempt?: boolean }): Promise<void> {
    await mutatePersistedState((state) => {
      const game = gameById(state, gameId);
      const pending = game.pendingHumanAction;
      if (!pending) throw new Error('当前没有等待中的人类提问');
      const raw = (submission.text ?? '').trim();
      if (!raw) throw new Error('请输入你的问题或破案推理');
      const parsed = parseSoupDetectiveTurn(raw);
      const isSolve = Boolean(submission.isSolveAttempt || pending.kind === 'final_solve' || parsed.isSolveAttempt);
      const content = parsed.displayText || raw;
      addSoupEvent(game, isSolve ? 'solve_attempt' : 'question', content, { authorSeat: pending.seat });
      game.pendingQuestion = { seat: pending.seat, text: content, isSolveAttempt: isSolve };
      game.questionsAsked += 1;
      game.pendingHumanAction = undefined;
      game.status = 'running';
      setPhase(game, pending.kind === 'final_solve' ? 'final_judge' : 'host_judge');
    });
    notify(gameId);
    await scheduleAdvance(gameId);
  }

  async function handleProviderEvent(event: ProviderEvent): Promise<boolean> {
    if (!event.operationId) return false;
    const state = await loadState();
    const game = state.soupGames.find((item) => item.pendingTurn?.operationId === event.operationId);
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
      let retryTurn: SoupPendingTurn | undefined;
      await mutatePersistedState((next) => {
        const cur = gameById(next, game.id);
        if (cur.pendingTurn?.operationId !== pending.operationId) return;
        if (event.tabId) {
          cur.bindings[pending.playerId] = { provider: pending.provider, tabId: event.tabId, conversationUrl: event.url || cur.bindings[pending.playerId]?.conversationUrl };
        }

        if (pending.kind === 'host_compose') {
          const composed = parseSoupComposeReply(event.text ?? '');
          if (!composed.ok) {
            if (pending.retryCount < 1) {
              retryTurn = {
                ...pending,
                operationId: soupId('soup-op'),
                turnId: soupId('soup-turn'),
                prompt: buildSoupComposePrompt(cur, composed.error),
                retryCount: pending.retryCount + 1,
                startedAt: Date.now(),
                phase: 'preparing',
                responseStartedAt: undefined,
                responseLastActivityAt: undefined,
                submissionUnconfirmedAt: undefined
              };
              cur.pendingTurn = structuredClone(retryTurn);
              return;
            }
            // The host failed twice: fall back to a built-in puzzle so the game still starts.
            cur.puzzle = fallbackBuiltinPuzzle(cur, next);
            addSoupEvent(cur, 'notice', `汤主未能按格式出题（${composed.error}），本局改用题库《${cur.puzzle.title}》。`);
          } else {
            cur.puzzle = {
              id: `ai-${cur.id}`,
              title: composed.title,
              difficulty: cur.composeBrief?.difficulty ?? 'medium',
              surface: composed.surface,
              truth: composed.truth,
              keyClues: composed.keyClues,
              aiGenerated: true
            };
          }
          cur.title = `海龟汤《${cur.puzzle.title}》· ${new Date(cur.createdAt).toLocaleString('zh-CN', { hour12: false })}`;
          addSoupEvent(cur, 'surface', `【汤面 · ${cur.puzzle.title}】\n${cur.puzzle.surface}`);
          addSoupEvent(cur, 'truth_reveal', `【汤主秘密汤底】\n${cur.puzzle.truth}`, { visibility: { type: 'host' } });
          recordPuzzleHistory(next, cur.puzzle.title, cur.puzzle.surface);
          setPhase(cur, 'question');
          return;
        }

        if (pending.kind === 'question' || pending.kind === 'final_solve') {
          const parsed = parseSoupDetectiveTurn(event.text ?? '');
          const isSolve = pending.kind === 'final_solve' || parsed.isSolveAttempt;
          const content = parsed.displayText || (event.text ?? '').trim() || '这是意外事故吗？';
          addSoupEvent(cur, isSolve ? 'solve_attempt' : 'question', content, { authorSeat: pending.seat });
          cur.pendingQuestion = { seat: pending.seat, text: content, isSolveAttempt: isSolve };
          cur.questionsAsked += 1;
          setPhase(cur, pending.kind === 'final_solve' ? 'final_judge' : 'host_judge');
          return;
        }

        // Host judgment turn
        const judged = parseSoupHostVerdict(event.text ?? '');
        if (!judged.verdict) {
          if (pending.retryCount < 1 && cur.pendingQuestion) {
            const host = soupParticipantBySeat(cur, 0)!;
            retryTurn = {
              ...pending,
              operationId: soupId('soup-op'),
              turnId: soupId('soup-turn'),
              prompt: buildSoupHostPrompt({
                game: cur,
                questionSeat: cur.pendingQuestion.seat,
                questionText: cur.pendingQuestion.text,
                isSolveAttempt: cur.pendingQuestion.isSolveAttempt,
                correction: '必须输出 [[VERDICT:YES/NO/BOTH/IRRELEVANT/SOLVED]] 标签'
              }),
              retryCount: pending.retryCount + 1,
              startedAt: Date.now(),
              phase: 'preparing'
            };
            cur.pendingTurn = structuredClone(retryTurn);
            void host;
            return;
          }
        }

        const verdict = judged.verdict ?? 'irrelevant';
        const authorSeat = cur.pendingQuestion?.seat;
        cur.pendingQuestion = undefined;
        cur.pendingTurn = undefined;

        if (verdict === 'solved') {
          addSoupEvent(cur, 'verdict', `【${SOUP_VERDICT_LABELS.solved}】${judged.displayText}`, { authorSeat: 0, verdict: 'solved' });
          cur.winner = 'detectives';
          cur.solverSeat = authorSeat;
          cur.winnerReason = `${authorSeat ?? '?'}号侦探成功还原了海龟汤真相！`;
          cur.status = 'ended';
          cur.phase = 'ended';
          cur.endedAt = Date.now();
          addSoupEvent(cur, 'game_end', `推理侦探团获胜（破案MVP：${authorSeat ?? '?'}号）！\n\n【完整汤底揭晓】\n${cur.puzzle.truth}`);
          return;
        }

        addSoupEvent(cur, 'verdict', `【${SOUP_VERDICT_LABELS[verdict]}】${judged.displayText}`, { authorSeat: 0, verdict });
        cur.detectiveCursor += 1;
        cur.round = Math.floor(cur.questionsAsked / Math.max(1, soupDetectiveSeats(cur).length)) + 1;

        if (pending.kind === 'final_judge') {
          cur.winner = 'host';
          cur.winnerReason = `提问次数耗尽且最终推理未能命中完整真相，汤主守汤成功！`;
          cur.status = 'ended';
          cur.phase = 'ended';
          cur.endedAt = Date.now();
          addSoupEvent(cur, 'game_end', `汤主守汤获胜！\n\n【完整汤底揭晓】\n${cur.puzzle.truth}`);
          return;
        }

        if (cur.questionsAsked >= cur.maxQuestions) {
          addSoupEvent(cur, 'notice', `常规提问已达上限（${cur.maxQuestions} 问），进入最后一次破案总结机会！`);
          setPhase(cur, 'final_solve');
          return;
        }

        setPhase(cur, 'question');
      });
      notify(game.id);
      if (retryTurn) {
        void dispatchPending(game.id, retryTurn).catch(console.error);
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
      if (game.status === 'running' || game.status === 'waiting_human' || game.pendingTurn) throw new Error('请先中断正在运行的海龟汤对局');
      archiveGameForLeaderboard(state, 'soup', game);
      const ids = [...new Set(Object.values(game.bindings).map((b) => b.tabId))];
      state.soupGames = state.soupGames.filter((item) => item.id !== gameId);
      if (state.activeSoupGameId === gameId) state.activeSoupGameId = undefined;
      return ids;
    });
    notify();
    await Promise.allSettled(tabs.map((tabId) => bridge.closeTab(tabId)));
  }

  async function updateSetup(setup: SoupSetupSettings): Promise<void> {
    await mutatePersistedState((state) => { state.soupSetup = structuredClone(setup); });
    notify();
  }

  async function setActiveGame(gameId?: string): Promise<void> {
    await mutatePersistedState((state) => {
      state.activeSoupGameId = gameId;
      state.activeMode = 'soup';
      state.lastGameMode = 'soup';
    });
    notify(gameId);
  }

  async function attachBinding(operationId: string, provider: ProviderId, tabId: number, conversationUrl?: string): Promise<boolean> {
    return mutatePersistedState((state) => {
      const game = state.soupGames.find((item) => item.pendingTurn?.operationId === operationId);
      if (!game?.pendingTurn || game.pendingTurn.provider !== provider) return false;
      game.bindings[game.pendingTurn.playerId] = { provider, tabId, conversationUrl };
      return true;
    });
  }

  async function recover(dispatchPreparing = false): Promise<void> {
    const recovery = await mutatePersistedState((state) => {
      const ids: string[] = [];
      const preparing: Array<{ gameId: string; pending: SoupPendingTurn }> = [];
      const staleBefore = Date.now() - 30 * 60 * 1000;
      for (const game of state.soupGames ?? []) {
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
