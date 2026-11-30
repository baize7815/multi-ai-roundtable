import { PROVIDERS, providerById } from './providers';
import type { PersistedState, ProviderId } from './types';

export type LeaderboardGameFilter = 'all' | 'werewolf' | 'clocktower' | 'undercover' | 'soup';

export interface ProviderLeaderboardEntry {
  provider: ProviderId;
  label: string;
  played: number;
  wins: number;
  winRate: number;
  deceptionPlayed: number; // 狼人 / 迷雾邪恶 / 卧底 / 汤主
  deceptionWins: number;
  deductionPlayed: number; // 好人 / 迷雾善良 / 平民 / 海龟汤侦探
  deductionWins: number;
  survived: number;
  survivalTotal: number;
  byGame: Record<'werewolf' | 'clocktower' | 'undercover' | 'soup', { played: number; wins: number }>;
}

export interface LeaderboardSummary {
  filter: LeaderboardGameFilter;
  totalFinishedGames: number;
  entries: ProviderLeaderboardEntry[];
}

function emptyEntry(provider: ProviderId): ProviderLeaderboardEntry {
  return {
    provider,
    label: providerById[provider]?.label ?? provider,
    played: 0,
    wins: 0,
    winRate: 0,
    deceptionPlayed: 0,
    deceptionWins: 0,
    deductionPlayed: 0,
    deductionWins: 0,
    survived: 0,
    survivalTotal: 0,
    byGame: {
      werewolf: { played: 0, wins: 0 },
      clocktower: { played: 0, wins: 0 },
      undercover: { played: 0, wins: 0 },
      soup: { played: 0, wins: 0 }
    }
  };
}

export function computeProviderLeaderboard(state: PersistedState, filter: LeaderboardGameFilter = 'all'): LeaderboardSummary {
  const map = new Map<ProviderId, ProviderLeaderboardEntry>();
  for (const p of PROVIDERS) map.set(p.id, emptyEntry(p.id));
  let totalFinishedGames = 0;

  if (filter === 'all' || filter === 'werewolf') {
    for (const game of state.werewolfGames ?? []) {
      if (game.status !== 'ended' || !game.winner) continue;
      totalFinishedGames += 1;
      for (const player of game.players) {
        if (player.controller !== 'ai' || !player.providerId) continue;
        const entry = map.get(player.providerId);
        if (!entry) continue;
        const won = player.faction === game.winner;
        const isDeception = player.faction === 'wolf';
        entry.played += 1;
        entry.byGame.werewolf.played += 1;
        if (won) { entry.wins += 1; entry.byGame.werewolf.wins += 1; }
        if (isDeception) { entry.deceptionPlayed += 1; if (won) entry.deceptionWins += 1; }
        else { entry.deductionPlayed += 1; if (won) entry.deductionWins += 1; }
        entry.survivalTotal += 1;
        if (player.lifeState === 'alive') entry.survived += 1;
      }
    }
  }

  if (filter === 'all' || filter === 'clocktower') {
    for (const game of state.clocktowerGames ?? []) {
      if (game.status !== 'ended' || !game.winner) continue;
      totalFinishedGames += 1;
      for (const player of game.players) {
        if (player.controller !== 'ai' || !player.providerId) continue;
        const entry = map.get(player.providerId);
        if (!entry) continue;
        const won = player.alignment === game.winner;
        const isDeception = player.alignment === 'evil';
        entry.played += 1;
        entry.byGame.clocktower.played += 1;
        if (won) { entry.wins += 1; entry.byGame.clocktower.wins += 1; }
        if (isDeception) { entry.deceptionPlayed += 1; if (won) entry.deceptionWins += 1; }
        else { entry.deductionPlayed += 1; if (won) entry.deductionWins += 1; }
        entry.survivalTotal += 1;
        if (player.alive) entry.survived += 1;
      }
    }
  }

  if (filter === 'all' || filter === 'undercover') {
    for (const game of state.undercoverGames ?? []) {
      if (game.status !== 'ended' || !game.winner) continue;
      totalFinishedGames += 1;
      for (const player of game.players) {
        if (player.controller !== 'ai' || !player.providerId) continue;
        const entry = map.get(player.providerId);
        if (!entry) continue;
        const won = player.role === game.winner;
        const isDeception = player.role === 'undercover';
        entry.played += 1;
        entry.byGame.undercover.played += 1;
        if (won) { entry.wins += 1; entry.byGame.undercover.wins += 1; }
        if (isDeception) { entry.deceptionPlayed += 1; if (won) entry.deceptionWins += 1; }
        else { entry.deductionPlayed += 1; if (won) entry.deductionWins += 1; }
        entry.survivalTotal += 1;
        if (player.alive) entry.survived += 1;
      }
    }
  }

  if (filter === 'all' || filter === 'soup') {
    for (const game of state.soupGames ?? []) {
      if (game.status !== 'ended' || !game.winner) continue;
      totalFinishedGames += 1;
      for (const participant of game.participants) {
        if (participant.controller !== 'ai' || !participant.providerId) continue;
        const entry = map.get(participant.providerId);
        if (!entry) continue;
        const isHost = participant.role === 'host';
        const won = (isHost && game.winner === 'host') || (!isHost && game.winner === 'detectives');
        entry.played += 1;
        entry.byGame.soup.played += 1;
        if (won) { entry.wins += 1; entry.byGame.soup.wins += 1; }
        if (isHost) { entry.deceptionPlayed += 1; if (won) entry.deceptionWins += 1; }
        else { entry.deductionPlayed += 1; if (won) entry.deductionWins += 1; }
      }
    }
  }

  const entries = [...map.values()]
    .map((entry) => ({
      ...entry,
      winRate: entry.played > 0 ? Math.round((entry.wins / entry.played) * 1000) / 10 : 0
    }))
    .filter((entry) => entry.played > 0)
    .sort((a, b) => b.winRate - a.winRate || b.wins - a.wins || b.played - a.played);

  return { filter, totalFinishedGames, entries };
}

export function leaderboardToMarkdown(summary: LeaderboardSummary): string {
  const filterLabels: Record<LeaderboardGameFilter, string> = {
    all: '全部推理游戏',
    werewolf: '狼人杀',
    clocktower: '迷雾议会',
    undercover: '谁是卧底',
    soup: 'AI 海龟汤'
  };
  const lines = [
    `# AI 模型战绩排行榜（${filterLabels[summary.filter]}）`,
    '',
    `- 统计完赛总局数：${summary.totalFinishedGames} 局`,
    `- 导出时间：${new Date().toLocaleString('zh-CN', { hour12: false })}`,
    '',
    '| 排名 | 模型 | 胜率 | 胜/总场 | 潜伏/守汤胜率 | 推理/好人胜率 | 存活率 |',
    '| :---: | :--- | :---: | :---: | :---: | :---: | :---: |'
  ];
  summary.entries.forEach((item, index) => {
    const decRate = item.deceptionPlayed ? `${Math.round((item.deceptionWins / item.deceptionPlayed) * 100)}% (${item.deceptionWins}/${item.deceptionPlayed})` : '-';
    const dedRate = item.deductionPlayed ? `${Math.round((item.deductionWins / item.deductionPlayed) * 100)}% (${item.deductionWins}/${item.deductionPlayed})` : '-';
    const survRate = item.survivalTotal ? `${Math.round((item.survived / item.survivalTotal) * 100)}%` : '-';
    lines.push(`| ${index + 1} | ${item.label} | **${item.winRate.toFixed(1)}%** | ${item.wins}/${item.played} | ${decRate} | ${dedRate} | ${survRate} |`);
  });
  return lines.join('\n') + '\n';
}
