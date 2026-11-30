import { computeProviderLeaderboard, leaderboardToMarkdown, type LeaderboardGameFilter } from '../shared/leaderboard';
import type { PersistedState, ProviderId } from '../shared/types';

export function renderLeaderboardView(options: {
  container: HTMLElement;
  state: PersistedState;
  filter: LeaderboardGameFilter;
  onFilterChange: (next: LeaderboardGameFilter) => void;
  providerIconUrl: (provider: ProviderId) => string;
  onToast: (msg: string) => void;
}): void {
  const { container, state, filter, onFilterChange, providerIconUrl, onToast } = options;
  container.replaceChildren();

  const panel = document.createElement('section');
  panel.className = 'leaderboard-panel';

  const toolbar = document.createElement('div');
  toolbar.className = 'leaderboard-toolbar';

  const filters = document.createElement('div');
  filters.className = 'leaderboard-filters';
  const filterItems: Array<[LeaderboardGameFilter, string]> = [
    ['all', '全部'],
    ['werewolf', '狼人杀'],
    ['clocktower', '迷雾议会'],
    ['undercover', '谁是卧底'],
    ['soup', '海龟汤']
  ];
  for (const [value, label] of filterItems) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `game-subtab ${filter === value ? 'active' : ''}`;
    btn.textContent = label;
    btn.addEventListener('click', () => onFilterChange(value));
    filters.append(btn);
  }

  const summary = computeProviderLeaderboard(state, filter);

  const exportBtn = document.createElement('button');
  exportBtn.type = 'button';
  exportBtn.className = 'secondary-button';
  exportBtn.textContent = '导出战绩';
  exportBtn.disabled = summary.entries.length === 0;
  exportBtn.addEventListener('click', () => {
    const md = leaderboardToMarkdown(summary);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `ai-roundtable-leaderboard-${filter}-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast('已导出 AI 战绩排行榜 Markdown');
  });

  toolbar.append(filters, exportBtn);
  panel.append(toolbar);

  const hero = document.createElement('div');
  hero.className = 'werewolf-hero';
  const heroTitle = document.createElement('div');
  heroTitle.className = 'werewolf-hero-title';
  const hSpan = document.createElement('span');
  hSpan.textContent = '🏆 AI 模型社交推理战绩榜';
  const countSpan = document.createElement('span');
  countSpan.style.fontSize = '11px';
  countSpan.style.color = 'var(--muted)';
  countSpan.textContent = `累计完赛 ${summary.totalFinishedGames} 局`;
  heroTitle.append(hSpan, countSpan);
  const sub = document.createElement('div');
  sub.className = 'werewolf-hero-sub';
  sub.textContent = '自动汇总本地已完结的狼人杀、迷雾议会、谁是卧底与海龟汤对局，区分潜伏伪装与好人推理表现。';
  hero.append(heroTitle, sub);
  panel.append(hero);

  if (!summary.entries.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = '当前分类下还没有已完结的对局记录。先开一局 AI 对战来看看谁是最强戏精吧！';
    panel.append(empty);
    container.append(panel);
    return;
  }

  summary.entries.forEach((entry, idx) => {
    const card = document.createElement('article');
    card.className = 'leaderboard-card';

    const head = document.createElement('div');
    head.className = 'leaderboard-card-head';

    const rank = document.createElement('span');
    rank.className = `leaderboard-rank ${idx < 3 ? `top-${idx + 1}` : ''}`;
    rank.textContent = String(idx + 1);

    const avatar = document.createElement('img');
    avatar.className = 'provider-avatar';
    avatar.src = providerIconUrl(entry.provider);
    avatar.alt = '';

    const name = document.createElement('strong');
    name.textContent = entry.label;

    const gamesBadge = document.createElement('span');
    gamesBadge.style.fontSize = '11px';
    gamesBadge.style.color = 'var(--muted)';
    gamesBadge.textContent = `${entry.wins}胜 / ${entry.played}场`;

    const rate = document.createElement('span');
    rate.className = 'leaderboard-rate';
    rate.textContent = `${entry.winRate.toFixed(1)}%`;

    head.append(rank, avatar, name, gamesBadge, rate);

    const bar = document.createElement('div');
    bar.className = 'leaderboard-bar';
    const fill = document.createElement('span');
    fill.style.width = `${Math.max(4, Math.min(100, entry.winRate))}%`;
    bar.append(fill);

    const metrics = document.createElement('div');
    metrics.className = 'leaderboard-metrics';
    const decText = entry.deceptionPlayed
      ? `潜伏/守汤：${Math.round((entry.deceptionWins / entry.deceptionPlayed) * 100)}% (${entry.deceptionWins}/${entry.deceptionPlayed})`
      : '潜伏/守汤：-';
    const dedText = entry.deductionPlayed
      ? `好人/推理：${Math.round((entry.deductionWins / entry.deductionPlayed) * 100)}% (${entry.deductionWins}/${entry.deductionPlayed})`
      : '好人/推理：-';
    const survText = entry.survivalTotal
      ? `终局存活率：${Math.round((entry.survived / entry.survivalTotal) * 100)}%`
      : '';
    for (const text of [decText, dedText, survText].filter(Boolean)) {
      const m = document.createElement('span');
      m.textContent = text;
      metrics.append(m);
    }

    card.append(head, bar, metrics);
    panel.append(card);
  });

  container.append(panel);
}
