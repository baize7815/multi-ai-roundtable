import { providerById } from '../shared/providers';
import type { PersistedState, ProviderId } from '../shared/types';
import { undercoverViewerEvents } from '../game/undercover/core';
import type { UndercoverActionType, UndercoverGameSession } from '../game/undercover/types';
import { SOUP_VERDICT_LABELS, soupViewerEvents } from '../game/soup/core';
import type { SoupGameSession } from '../game/soup/types';

export interface GameUiHelpers {
  providerLabel: (provider?: ProviderId) => string;
  providerIconUrl: (provider: ProviderId) => string;
  renderMarkdown: (text: string) => string;
  decorateRenderedMarkdown: (el: HTMLElement) => void;
  createReplyActions: (text: string) => HTMLElement;
  createSpectatorToggle: (hasHuman: boolean, ended: boolean) => HTMLElement | null;
  privateGameErrorSummary: (error?: string) => string;
}

export function undercoverStatusLabel(game: UndercoverGameSession): string {
  if (game.status === 'ended') return game.winner === 'civilian' ? '平民阵营获胜' : '卧底阵营获胜';
  if (game.status === 'paused') return '已暂停';
  if (game.status === 'error') return '异常暂停';
  if (game.status === 'waiting_human') return '等待你的行动';
  const phaseMap: Record<UndercoverGameSession['phase'], string> = {
    setup: '准备中',
    describe: `第 ${game.round} 轮 · 轮流描述`,
    vote: `第 ${game.round} 轮 · 投票指认`,
    tiebreak_describe: `第 ${game.round} 轮 · 平票加赛描述`,
    tiebreak_vote: `第 ${game.round} 轮 · 平票重投`,
    exile_resolution: '淘汰结算',
    win_check: '胜负判定',
    ended: '已结束'
  };
  return phaseMap[game.phase] ?? game.phase;
}

export function soupStatusLabel(game: SoupGameSession): string {
  if (game.status === 'ended') return game.winner === 'detectives' ? '侦探团破案获胜' : '汤主守汤获胜';
  if (game.status === 'paused') return '已暂停';
  if (game.status === 'error') return '异常暂停';
  if (game.status === 'waiting_human') return '等待你提问/破案';
  const map: Record<SoupGameSession['phase'], string> = {
    setup: '准备中',
    host_compose: '汤主构思原创谜题中',
    question: `提问推理（${game.questionsAsked}/${game.maxQuestions}）`,
    host_judge: `汤主裁定中（${game.questionsAsked}/${game.maxQuestions}）`,
    final_solve: '最终破案陈述',
    final_judge: '汤主终局审判',
    ended: '已结束'
  };
  return map[game.phase] ?? game.phase;
}

export function renderUndercoverGameView(
  container: HTMLElement,
  game: UndercoverGameSession,
  state: PersistedState,
  helpers: GameUiHelpers,
  onSubmitVote: (actionType: UndercoverActionType, targetSeat?: number) => void
): void {
  container.replaceChildren();
  const dashboard = document.createElement('section');
  dashboard.className = 'werewolf-dashboard';

  const human = game.players.find((p) => p.controller === 'human');
  const godView = !human && Boolean(state.settings.spectatorGodView) && game.status !== 'ended';
  const revealIdentities = game.status === 'ended' || godView;

  const hero = document.createElement('div');
  hero.className = 'werewolf-hero';
  const heroTitle = document.createElement('div');
  heroTitle.className = 'werewolf-hero-title';
  const title = document.createElement('span');
  title.textContent = game.title;
  const status = document.createElement('span');
  status.textContent = undercoverStatusLabel(game);
  status.style.fontSize = '10px';
  status.style.color = game.status === 'error' || game.status === 'paused' ? 'var(--danger)' : 'var(--muted)';
  heroTitle.append(title, status);

  const sub = document.createElement('div');
  sub.className = 'werewolf-hero-sub';
  const subText = document.createElement('span');
  subText.textContent = `${game.players.length} 人局 · 类别：${game.wordPair.category} · 第 ${game.round}/${game.maxRounds} 轮`;
  sub.append(subText);
  const specBtn = helpers.createSpectatorToggle(Boolean(human), game.status === 'ended');
  if (specBtn) sub.append(specBtn);
  hero.append(heroTitle, sub);
  dashboard.append(hero);

  if (human) {
    const card = document.createElement('div');
    card.className = 'werewolf-role-private';
    card.textContent = `你是 ${human.seat}号 · 你的秘密词语是：「${human.word}」${game.status === 'ended' ? `（真实身份：${human.role === 'undercover' ? '卧底' : '平民'}）` : '（你不知道自己是平民还是卧底，请仔细听他人描述！）'}`;
    dashboard.append(card);
  } else if (revealIdentities) {
    const card = document.createElement('div');
    card.className = 'werewolf-role-private';
    card.textContent = `【词牌总览】平民词：「${game.wordPair.civilianWord}」 · 卧底词：「${game.wordPair.undercoverWord}」`;
    dashboard.append(card);
  }

  const seats = document.createElement('div');
  seats.className = 'werewolf-seat-grid';
  for (const player of [...game.players].sort((a, b) => a.seat - b.seat)) {
    const seat = document.createElement('div');
    seat.className = `werewolf-seat ${player.alive ? '' : 'dead'} ${player.controller === 'human' ? 'human' : ''}`;
    if (player.providerId) {
      const avatar = document.createElement('img');
      avatar.src = helpers.providerIconUrl(player.providerId);
      avatar.alt = '';
      seat.append(avatar);
    } else {
      const humanAvatar = document.createElement('div');
      humanAvatar.textContent = '你';
      humanAvatar.style.fontWeight = '650';
      seat.append(humanAvatar);
    }
    const name = document.createElement('strong');
    name.textContent = `${player.seat}号 · ${player.controller === 'human' ? '你' : helpers.providerLabel(player.providerId)}`;
    const roleSpan = document.createElement('span');
    if (revealIdentities) {
      roleSpan.textContent = `${player.role === 'undercover' ? '卧底' : '平民'} · ${player.word}`;
    } else if (!player.alive) {
      roleSpan.textContent = `已淘汰(${player.role === 'undercover' ? '卧底' : '平民'})`;
    } else {
      roleSpan.textContent = player.controller === 'human' ? `词:${player.word}` : '身份隐藏';
    }
    seat.append(name, roleSpan);
    seats.append(seat);
  }
  dashboard.append(seats);

  const events = document.createElement('div');
  events.className = 'werewolf-events';
  for (const event of undercoverViewerEvents(game, godView)) {
    if (!event.content || event.type === 'phase') continue;
    const row = document.createElement('article');
    const author = event.authorSeat ? game.players.find((p) => p.seat === event.authorSeat) : undefined;
    row.className = `werewolf-event ${author?.providerId ? providerById[author.providerId].colorClass : ''}`;
    const meta = document.createElement('div');
    meta.className = 'werewolf-event-meta';
    meta.textContent = event.authorSeat
      ? `${event.authorSeat}号 · ${author?.controller === 'human' ? '你' : helpers.providerLabel(author?.providerId)}`
      : '主持人';
    const body = document.createElement('div');
    body.className = 'werewolf-event-body';
    body.innerHTML = helpers.renderMarkdown(event.content);
    helpers.decorateRenderedMarkdown(body);
    row.append(meta, body);
    if (author?.controller === 'ai') row.append(helpers.createReplyActions(event.content));
    events.append(row);
  }
  dashboard.append(events);

  if (game.pendingTurn) {
    const thinking = document.createElement('div');
    thinking.className = 'werewolf-thinking';
    const progress = game.pendingTurn.phase === 'preparing' ? '正在发送提示'
      : game.pendingTurn.responseStartedAt ? '正在生成' : '等待网页响应';
    thinking.textContent = `${game.pendingTurn.seat}号 · ${helpers.providerLabel(game.pendingTurn.provider)} 正在${game.pendingTurn.kind === 'vote' ? '投票' : '构思描述'}… · ${progress}`;
    dashboard.append(thinking);
  }

  if ((game.status === 'paused' || game.status === 'error') && game.lastError) {
    const fail = document.createElement('div');
    fail.className = 'werewolf-thinking';
    fail.style.color = 'var(--danger)';
    fail.textContent = helpers.privateGameErrorSummary(game.lastError);
    dashboard.append(fail);
  }

  if (game.pendingHumanAction && game.pendingHumanAction.expectedActions.length > 0) {
    const panel = document.createElement('div');
    panel.className = 'werewolf-human-actions';
    const intro = document.createElement('div');
    intro.style.width = '100%';
    intro.style.fontSize = '11px';
    intro.style.color = 'var(--muted)';
    intro.textContent = '请选择你怀疑是卧底的玩家座位：';
    panel.append(intro);
    for (const target of game.pendingHumanAction.allowedTargets) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'werewolf-target-button';
      btn.textContent = `投给 ${target}号`;
      btn.addEventListener('click', () => onSubmitVote('vote', target));
      panel.append(btn);
    }
    dashboard.append(panel);
  }

  container.append(dashboard);
}

export function renderSoupGameView(
  container: HTMLElement,
  game: SoupGameSession,
  state: PersistedState,
  helpers: GameUiHelpers
): void {
  container.replaceChildren();
  const dashboard = document.createElement('section');
  dashboard.className = 'werewolf-dashboard';

  const human = game.participants.find((p) => p.controller === 'human');
  const godView = !human && Boolean(state.settings.spectatorGodView) && game.status !== 'ended';

  const hero = document.createElement('div');
  hero.className = 'werewolf-hero';
  const heroTitle = document.createElement('div');
  heroTitle.className = 'werewolf-hero-title';
  const title = document.createElement('span');
  title.textContent = game.title;
  const status = document.createElement('span');
  status.textContent = soupStatusLabel(game);
  status.style.fontSize = '10px';
  status.style.color = game.status === 'error' || game.status === 'paused' ? 'var(--danger)' : 'var(--muted)';
  heroTitle.append(title, status);

  const sub = document.createElement('div');
  sub.className = 'werewolf-hero-sub';
  const subText = document.createElement('span');
  subText.textContent = `已提问 ${game.questionsAsked}/${game.maxQuestions} 次 · ${game.participants.length - 1} 名侦探协作破案`;
  sub.append(subText);
  const specBtn = helpers.createSpectatorToggle(Boolean(human), game.status === 'ended');
  if (specBtn) sub.append(specBtn);
  hero.append(heroTitle, sub);
  dashboard.append(hero);

  const surfaceCard = document.createElement('div');
  surfaceCard.className = 'soup-surface-card';
  if (game.puzzle.surface) {
    const heading = document.createElement('strong');
    heading.textContent = `🥣 汤面《${game.puzzle.title}》`;
    const surfaceBody = document.createElement('div');
    surfaceBody.style.marginTop = '4px';
    surfaceBody.innerHTML = helpers.renderMarkdown(game.puzzle.surface);
    surfaceCard.append(heading, surfaceBody);
  } else {
    surfaceCard.textContent = '🥣 汤主正在构思一道全新的原创谜题，汤面稍后公布…';
  }
  dashboard.append(surfaceCard);

  if ((godView || game.status === 'ended') && game.puzzle.truth) {
    const truthCard = document.createElement('div');
    truthCard.className = 'werewolf-role-private';
    truthCard.textContent = `【${game.status === 'ended' ? '汤底揭晓' : '上帝视角 · 汤底真相'}】${game.puzzle.truth}`;
    dashboard.append(truthCard);
  }

  const seats = document.createElement('div');
  seats.className = 'werewolf-seat-grid';
  for (const p of game.participants) {
    const seat = document.createElement('div');
    seat.className = `werewolf-seat ${p.controller === 'human' ? 'human' : ''}`;
    if (p.providerId) {
      const avatar = document.createElement('img');
      avatar.src = helpers.providerIconUrl(p.providerId);
      avatar.alt = '';
      seat.append(avatar);
    } else {
      const humanAvatar = document.createElement('div');
      humanAvatar.textContent = '你';
      humanAvatar.style.fontWeight = '650';
      seat.append(humanAvatar);
    }
    const name = document.createElement('strong');
    name.textContent = p.role === 'host'
      ? `🎩 汤主 · ${helpers.providerLabel(p.providerId)}`
      : `${p.seat}号侦探 · ${p.controller === 'human' ? '你' : helpers.providerLabel(p.providerId)}`;
    const roleSpan = document.createElement('span');
    roleSpan.textContent = p.role === 'host' ? '主持裁定' : (game.solverSeat === p.seat ? '🏆 破案MVP' : '推理提问');
    seat.append(name, roleSpan);
    seats.append(seat);
  }
  dashboard.append(seats);

  const events = document.createElement('div');
  events.className = 'werewolf-events';
  for (const event of soupViewerEvents(game, godView)) {
    if (!event.content || event.type === 'surface' || event.type === 'truth_reveal') continue;
    const row = document.createElement('article');
    const author = event.authorSeat !== undefined ? game.participants.find((p) => p.seat === event.authorSeat) : undefined;
    row.className = `werewolf-event ${author?.providerId ? providerById[author.providerId].colorClass : ''}`;
    const meta = document.createElement('div');
    meta.className = 'werewolf-event-meta';
    const who = document.createElement('span');
    who.textContent = event.authorSeat === 0
      ? `🎩 汤主 · ${helpers.providerLabel(author?.providerId)}`
      : event.authorSeat
        ? `${event.authorSeat}号侦探 · ${author?.controller === 'human' ? '你' : helpers.providerLabel(author?.providerId)}${event.type === 'solve_attempt' ? '（尝试还原真相）' : ''}`
        : '系统播报';
    meta.append(who);
    if (event.verdict) {
      const badge = document.createElement('span');
      badge.className = `soup-verdict-badge ${event.verdict}`;
      badge.textContent = SOUP_VERDICT_LABELS[event.verdict];
      meta.append(badge);
    }
    const body = document.createElement('div');
    body.className = 'werewolf-event-body';
    body.innerHTML = helpers.renderMarkdown(event.content);
    helpers.decorateRenderedMarkdown(body);
    row.append(meta, body);
    if (author?.controller === 'ai') row.append(helpers.createReplyActions(event.content));
    events.append(row);
  }
  dashboard.append(events);

  if (game.pendingTurn) {
    const thinking = document.createElement('div');
    thinking.className = 'werewolf-thinking';
    const progress = game.pendingTurn.phase === 'preparing' ? '正在发送'
      : game.pendingTurn.responseStartedAt ? '正在生成' : '等待网页响应';
    const actorLabel = game.pendingTurn.kind === 'host_compose'
      ? `🎩 汤主（${helpers.providerLabel(game.pendingTurn.provider)}）正在原创一道全新的海龟汤…`
      : game.pendingTurn.seat === 0
        ? `🎩 汤主（${helpers.providerLabel(game.pendingTurn.provider)}）正在比对汤底裁定…`
        : `${game.pendingTurn.seat}号侦探（${helpers.providerLabel(game.pendingTurn.provider)}）正在推理发问…`;
    thinking.textContent = `${actorLabel} · ${progress}`;
    dashboard.append(thinking);
  }

  if ((game.status === 'paused' || game.status === 'error') && game.lastError) {
    const fail = document.createElement('div');
    fail.className = 'werewolf-thinking';
    fail.style.color = 'var(--danger)';
    fail.textContent = helpers.privateGameErrorSummary(game.lastError);
    dashboard.append(fail);
  }

  container.append(dashboard);
}

export function undercoverGameToMarkdown(game: UndercoverGameSession, providerLabel: (id?: ProviderId) => string): string {
  const lines = [
    `# ${game.title}`,
    '',
    '- 类型：谁是卧底',
    `- 状态：${undercoverStatusLabel(game)}`,
    `- 词牌类别：${game.wordPair.category}`,
    ...(game.status === 'ended' ? [
      `- 平民词：${game.wordPair.civilianWord} · 卧底词：${game.wordPair.undercoverWord}`,
      `- 获胜阵营：${game.winner === 'civilian' ? '平民阵营' : '卧底阵营'}`
    ] : []),
    '',
    '## 对局记录',
    ''
  ];
  for (const event of undercoverViewerEvents(game, false)) {
    if (!event.content || event.type === 'phase') continue;
    const author = event.authorSeat ? game.players.find((p) => p.seat === event.authorSeat) : undefined;
    const who = event.authorSeat ? `${event.authorSeat}号 · ${author?.controller === 'human' ? '你' : providerLabel(author?.providerId)}` : '主持人';
    lines.push(`### ${who}`, '', event.content, '');
  }
  return lines.join('\n').trimEnd() + '\n';
}

export function soupGameToMarkdown(game: SoupGameSession, providerLabel: (id?: ProviderId) => string): string {
  const lines = [
    `# ${game.title}`,
    '',
    '- 类型：AI 海龟汤',
    `- 状态：${soupStatusLabel(game)}`,
    `- 提问进度：${game.questionsAsked}/${game.maxQuestions}`,
    '',
    '## 汤面',
    '',
    game.puzzle.surface,
    ''
  ];
  if (game.status === 'ended') {
    lines.push('## 汤底真相', '', game.puzzle.truth, '');
  }
  lines.push('## 推理问答记录', '');
  for (const event of soupViewerEvents(game, false)) {
    if (!event.content || event.type === 'surface' || event.type === 'truth_reveal') continue;
    const author = event.authorSeat !== undefined ? game.participants.find((p) => p.seat === event.authorSeat) : undefined;
    const who = event.authorSeat === 0
      ? `汤主 · ${providerLabel(author?.providerId)}`
      : event.authorSeat
        ? `${event.authorSeat}号侦探 · ${author?.controller === 'human' ? '你' : providerLabel(author?.providerId)}`
        : '系统';
    lines.push(`### ${who}`, '', event.content, '');
  }
  return lines.join('\n').trimEnd() + '\n';
}
