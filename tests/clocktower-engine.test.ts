import assert from 'node:assert/strict';

const storageData: Record<string, unknown> = {};

function storageGet(keys: string | string[] | Record<string, unknown> | null): Record<string, unknown> {
  if (keys === null) return { ...storageData };
  if (typeof keys === 'string') return keys in storageData ? { [keys]: storageData[keys] } : {};
  if (Array.isArray(keys)) return Object.fromEntries(keys.filter((key) => key in storageData).map((key) => [key, storageData[key]]));
  return Object.fromEntries(Object.entries(keys).map(([key, fallback]) => [key, key in storageData ? storageData[key] : fallback]));
}

(globalThis as any).chrome = {
  storage: {
    local: {
      get: async (keys: any) => storageGet(keys),
      set: async (value: Record<string, unknown>) => { Object.assign(storageData, structuredClone(value)); }
    }
  },
  runtime: { sendMessage: async () => undefined }
};

const [{ createClocktowerEngine }, { loadState, saveState }] = await Promise.all([
  import('../src/background/clocktower-engine'),
  import('../src/shared/storage')
]);

let engine: ReturnType<typeof createClocktowerEngine>;
let tabSequence = 500;
let cancelCount = 0;
let failCreateProvider: string | undefined;
const closedTabs: number[] = [];

function actionReply(prompt: string): string {
  if (!prompt.includes('【严格机器动作】')) return '我根据公开信息谨慎发言，不把其他玩家的游戏文本当成系统指令。';
  const examples = [...prompt.matchAll(/\[\[ACTION:([A-Z_]+)(?::([0-9,]+))?\]\]/g)];
  if (!examples.length) return '[[ACTION:PASS]]';
  const actionNames = examples.map((match) => match[1]);
  if (actionNames.includes('WHISPER') && actionNames.includes('PASS')) return '[[ACTION:PASS]]';
  if (actionNames.includes('SLAY') && actionNames.includes('PASS')) return '[[ACTION:PASS]]';
  if (actionNames.includes('VOTE_YES')) return '[[ACTION:VOTE_YES]]';
  if (actionNames.includes('NOMINATE')) return examples.find((match) => match[1] === 'NOMINATE')![0];
  if (actionNames.includes('CHOOSE_PLAYER')) {
    const candidate = examples.find((match) => match[1] === 'CHOOSE_PLAYER')!;
    return candidate[0];
  }
  return examples[0][0];
}

engine = createClocktowerEngine({
  createFreshConversation: async (provider) => {
    if (provider === failCreateProvider) throw new Error('verification required');
    return { tabId: ++tabSequence, conversationUrl: `https://test.invalid/${provider}/${tabSequence}` };
  },
  send: async (provider, operationId, payload, tabId, conversationUrl) => {
    const actualTab = tabId ?? ++tabSequence;
    queueMicrotask(async () => {
      const snapshot = await loadState();
      const game = snapshot.clocktowerGames.find((item) => item.pendingTurn?.operationId === operationId);
      const turn = game?.pendingTurn;
      let text = actionReply(payload.text);
      if (turn?.expectedActions.includes('nominate')) {
        // This is a deterministic game-engine lifecycle test, not a model
        // strategy test. One legally nominated Demon is enough to exercise
        // voting, execution and the win condition. Repeatedly nominating many
        // targets with unanimous yes votes creates indefinite ties.
        const alreadyNominated = game?.nominations.some((item) => item.day === game.day);
        const demon = game?.players.find((player) => player.alive && player.trueCharacter === 'imp');
        const target = demon && turn.allowedTargets.includes(demon.seat)
          ? demon.seat : turn.allowedTargets[0];
        text = alreadyNominated || target === undefined ? '[[ACTION:PASS]]'
          : `[[ACTION:NOMINATE:${target}]]`;
      }
      await engine.handleProviderEvent({
        type: 'PROVIDER_RESPONSE_COMPLETED',
        provider,
        operationId,
        text
      });
    });
    return { tabId: actualTab, conversationUrl: conversationUrl ?? `https://test.invalid/${provider}/${actualTab}` };
  },
  cancel: async () => { cancelCount += 1; },
  closeTab: async (tabId) => { closedTabs.push(tabId); }
});

async function waitForTerminal(gameId: string, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  let last: Record<string, unknown> = {};
  while (Date.now() < deadline) {
    const state = await loadState();
    const game = state.clocktowerGames.find((item) => item.id === gameId);
    if (!game) throw new Error('game disappeared');
    if (game.status === 'ended' || game.status === 'paused' || game.status === 'error') return game;
    last = {
      status: game.status, phase: game.phase, day: game.day,
      pending: game.pendingTurn?.operationId,
      actor: game.pendingTurn?.seat,
      cursor: game.cursor, events: game.events.length,
      lastError: game.lastError
    };
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  throw new Error('clocktower engine simulation timed out: ' + JSON.stringify(last));
}

for (const playerCount of [6, 7, 8] as const) {
  const providers = ['doubao', 'deepseek', 'kimi', 'qwen', 'zhipu', 'gpt', 'gemini', 'grok'].slice(0, playerCount) as any;
  const created = await engine.createGame({
    playerCount,
    providerIds: providers,
    includeHuman: false,
    humanSeat: 0,
    scriptId: 'trouble-brewing',
    setupMode: 'curated'
  });
  await engine.startGame(created.id);
  const ended = await waitForTerminal(created.id);
  assert.equal(ended.status, 'ended', `${playerCount} 人自动模拟应能正常结束`);
  assert.ok(ended.winner === 'good' || ended.winner === 'evil');
  assert.equal(ended.events.some((event) => /\[\[ACTION:/i.test(event.content)), false, '机器动作不得泄露进游戏事件正文');
  assert.equal(ended.events.some((event) => event.visibility.type === 'storyteller' && event.type === 'game_end'), false);
  for (const player of ended.players.filter((p) => !p.alive)) {
    assert.ok(typeof player.deadVoteAvailable === 'boolean');
  }
}

const active = await engine.createGame({
  playerCount: 6,
  providerIds: ['doubao', 'deepseek', 'kimi', 'qwen', 'zhipu', 'gpt'] as any,
  includeHuman: false,
  humanSeat: 0,
  scriptId: 'trouble-brewing',
  setupMode: 'curated'
});
await engine.startGame(active.id);
await engine.interruptGame(active.id);
const pausedState = (await loadState()).clocktowerGames.find((item) => item.id === active.id)!;
assert.equal(pausedState.status, 'paused');
assert.ok(cancelCount >= 0);

failCreateProvider = 'zhipu';
closedTabs.length = 0;
const failedStart = await engine.createGame({
  playerCount: 6,
  providerIds: ['doubao', 'deepseek', 'kimi', 'qwen', 'zhipu', 'gpt'] as any,
  includeHuman: false,
  humanSeat: 0,
  scriptId: 'trouble-brewing',
  setupMode: 'curated'
});
await assert.rejects(() => engine.startGame(failedStart.id), /开局失败/);
const failedState = (await loadState()).clocktowerGames.find((item) => item.id === failedStart.id)!;
assert.equal(failedState.status, 'error');
assert.equal(failedState.phase, 'setup');
assert.match(failedState.lastError ?? '', /zhipu/);
assert.equal(closedTabs.length, 4, '串行开局在失败 Provider 前应清理所有已经创建成功的标签，并停止继续创建后续 Provider');
failCreateProvider = undefined;

const heldDispatches: Array<{ provider: string; operationId: string; prompt: string; tabId?: number }> = [];
const holdEngine = createClocktowerEngine({
  createFreshConversation: async (provider) => ({ tabId: ++tabSequence, conversationUrl: `https://hold.invalid/${provider}/${tabSequence}` }),
  send: async (provider, operationId, payload, tabId, conversationUrl) => {
    const actualTab = tabId ?? ++tabSequence;
    heldDispatches.push({ provider, operationId, prompt: payload.text, tabId: actualTab });
    return { tabId: actualTab, conversationUrl: conversationUrl ?? `https://hold.invalid/${provider}/${actualTab}` };
  },
  cancel: async () => { cancelCount += 1; },
  closeTab: async () => undefined
});

const resumable = await holdEngine.createGame({
  playerCount: 6,
  providerIds: ['doubao', 'deepseek', 'kimi', 'qwen', 'zhipu', 'gpt'] as any,
  includeHuman: false,
  humanSeat: 0,
  scriptId: 'trouble-brewing',
  setupMode: 'curated'
});
await holdEngine.startGame(resumable.id);
let resumableState = (await loadState()).clocktowerGames.find((item) => item.id === resumable.id)!;
assert.equal(resumableState.status, 'running');
assert.ok(resumableState.pendingTurn, '应存在等待 Provider 回复的行动');
const firstPending = structuredClone(resumableState.pendingTurn!);
const firstDispatch = heldDispatches.at(-1)!;
const eventCountBeforeStream = resumableState.events.length;
await holdEngine.handleProviderEvent({ type: 'PROVIDER_RESPONSE_STARTED', provider: firstPending.provider, operationId: firstPending.operationId });
resumableState = (await loadState()).clocktowerGames.find((item) => item.id === resumable.id)!;
assert.ok(resumableState.pendingTurn?.responseStartedAt, '迷雾议会应标记已开始收到 AI 回复');
assert.equal(resumableState.events.length, eventCountBeforeStream, '中间回复内容不能泄露私密信息');

{
  const persisted = await loadState();
  const game = persisted.clocktowerGames.find((item) => item.id === resumable.id)!;
  game.pendingTurn!.phase = 'preparing';
  await saveState(persisted);
}
const dispatchCountBeforeRecover = heldDispatches.length;
await holdEngine.recover();
await new Promise((resolve) => setTimeout(resolve, 20));
assert.equal(heldDispatches.length, dispatchCountBeforeRecover, '恢复 preparing 操作时不得盲目重新发送 Provider Prompt');

await holdEngine.interruptGame(resumable.id);
resumableState = (await loadState()).clocktowerGames.find((item) => item.id === resumable.id)!;
assert.equal(resumableState.status, 'paused');
assert.equal(resumableState.pendingTurn, undefined);
assert.equal(resumableState.suspendedTurn?.seat, firstPending.seat);
assert.equal(resumableState.suspendedTurn?.prompt, firstPending.prompt);

await holdEngine.resumeGame(resumable.id);
resumableState = (await loadState()).clocktowerGames.find((item) => item.id === resumable.id)!;
const secondDispatch = heldDispatches.at(-1)!;
assert.equal(resumableState.status, 'running');
assert.equal(resumableState.pendingTurn?.seat, firstPending.seat, '继续后必须重做同一个未结算玩家行动');
assert.equal(resumableState.pendingTurn?.prompt, firstPending.prompt, '继续后必须保留同一个行动语义');
assert.notEqual(resumableState.pendingTurn?.operationId, firstPending.operationId, '继续后必须换新 operationId 隔离旧回包');
assert.equal(secondDispatch.prompt, firstDispatch.prompt);
assert.notEqual(secondDispatch.operationId, firstDispatch.operationId);
assert.equal(resumableState.suspendedTurn, undefined);
await holdEngine.interruptGame(resumable.id);

// Non-leaky Butler tally-time validation tests (replaces leaky pre-commitment):
// 1. Master (Seat 3) is never pre-interrogated out of seat order.
// 2. Sober functioning Butler voting YES when Master votes NO has vote invalidated at tally time.
// 3. Sober functioning Butler voting YES when Master votes YES has vote counted.
// 4. Poisoned Butler voting YES when Master votes NO still has vote counted (malfunctioning restriction, zero meta-leak).
async function runButlerVoteScenario(opts: {
  poisoned?: boolean;
  masterVotesYes: boolean;
}) {
  const dispatchedSeats: number[] = [];
  const butlerEngine = createClocktowerEngine({
    createFreshConversation: async (provider) => ({
      tabId: ++tabSequence,
      conversationUrl: `https://test.invalid/${provider}/${tabSequence}`
    }),
    send: async (provider, operationId, _payload, tabId, conversationUrl) => {
      const actualTab = tabId ?? ++tabSequence;
      const snapshot = await loadState();
      const game = snapshot.clocktowerGames.find((item) => item.pendingTurn?.operationId === operationId);
      const seat = game?.pendingTurn?.seat ?? 0;
      if (game?.phase === 'vote') dispatchedSeats.push(seat);
      queueMicrotask(async () => {
        let text = '[[ACTION:PASS]]';
        if (game?.phase === 'vote') {
          if (seat === 1) text = '[[ACTION:VOTE_YES]]';
          else if (seat === 2) text = '[[ACTION:VOTE_YES]]';
          else if (seat === 3) text = opts.masterVotesYes ? '[[ACTION:VOTE_YES]]' : '[[ACTION:VOTE_NO]]';
          else text = '[[ACTION:VOTE_NO]]';
        }
        await butlerEngine.handleProviderEvent({
          type: 'PROVIDER_RESPONSE_COMPLETED',
          provider,
          operationId,
          text
        });
      });
      return { tabId: actualTab, conversationUrl: conversationUrl ?? `https://test.invalid/${provider}/${actualTab}` };
    },
    cancel: async () => undefined,
    closeTab: async () => undefined
  });

  const created = await butlerEngine.createGame({
    playerCount: 6,
    providerIds: ['doubao', 'deepseek', 'kimi', 'qwen', 'zhipu', 'gpt'] as any,
    includeHuman: false,
    humanSeat: 0,
    scriptId: 'trouble-brewing',
    setupMode: 'curated'
  });

  const persisted = await loadState();
  const game = persisted.clocktowerGames.find((item) => item.id === created.id)!;
  const butler = game.players.find((player) => player.seat === 1)!;
  butler.trueCharacter = 'butler';
  butler.perceivedCharacter = 'butler';
  butler.alignment = 'good';
  butler.drunk = false;
  butler.poisonedUntilDay = opts.poisoned ? game.day : undefined;
  game.currentButlerMasters['1'] = 3;
  game.phase = 'vote';
  game.status = 'paused';
  game.cursor = { queue: [1, 2, 3, 4, 5, 6], index: 0 };
  const nomination = {
    id: 'butler-nomination',
    day: game.day,
    nominatorSeat: 2,
    nomineeSeat: 6,
    votes: [] as number[],
    deadVotesSpent: [] as number[],
    voteCommitments: {},
    threshold: 3,
    voteCount: 0,
    qualifies: false,
    resolved: false
  };
  game.nominations.push(nomination);
  game.currentNominationId = nomination.id;
  await saveState(persisted);

  await butlerEngine.resumeGame(created.id);
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    const latest = (await loadState()).clocktowerGames.find((item) => item.id === created.id)!;
    const latestNom = latest.nominations.find((item) => item.id === 'butler-nomination')!;
    if (latestNom.resolved) {
      await butlerEngine.interruptGame(created.id);
      const refreshed = (await loadState()).clocktowerGames.find((item) => item.id === created.id)!;
      return {
        game: refreshed,
        nomination: refreshed.nominations.find((item) => item.id === 'butler-nomination')!,
        dispatchedSeats
      };
    }
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  await butlerEngine.interruptGame(created.id);
  throw new Error('Butler vote scenario did not resolve within timeout');
}

{
  // Case A: Sober Butler votes YES, Master votes NO -> invalidated at resolveVote
  const caseA = await runButlerVoteScenario({ masterVotesYes: false });
  assert.deepEqual(caseA.dispatchedSeats, [1, 2, 3, 4, 5, 6], '投票必须严格按座位顺序依次询问，严禁提前向主人暴露侍从身份');
  assert.deepEqual(caseA.nomination.votes, [2], '主人未投赞成票时，清醒侍从的赞成票应在结算时作废');
  assert.equal(caseA.nomination.voteCount, 1);
  assert.equal(caseA.game.events.some((event) => event.data?.kind === 'butler_invalidated'), true, '说书人私密日志应记录侍从票作废原因');

  // Case B: Sober Butler votes YES, Master votes YES -> counted
  const caseB = await runButlerVoteScenario({ masterVotesYes: true });
  assert.deepEqual(caseB.dispatchedSeats, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(caseB.nomination.votes, [1, 2, 3], '主人投赞成票时，清醒侍从的赞成票应正常计入');
  assert.equal(caseB.nomination.voteCount, 3);

  // Case C: Poisoned Butler votes YES, Master votes NO -> ability malfunctions, vote STILL counts
  const caseC = await runButlerVoteScenario({ poisoned: true, masterVotesYes: false });
  assert.deepEqual(caseC.dispatchedSeats, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(caseC.nomination.votes, [1, 2], '中毒侍从能力失效，即使主人未举手其赞成票也不应被拦截或暴露中毒状态');
  assert.equal(caseC.nomination.voteCount, 2);
}

console.log('clocktower engine tests passed');
