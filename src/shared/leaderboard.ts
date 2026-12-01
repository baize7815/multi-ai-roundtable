import { PROVIDERS, providerById } from './providers';
import type {
  ArchivedLeaderboardGame,
  ArchivedLeaderboardParticipant,
  LeaderboardGameType,
  PersistedState,
  ProviderId
} from './types';
import type { WerewolfGameSession } from '../game/werewolf/types';
import type { ClocktowerGameSession } from '../game/clocktower/types';
import type { UndercoverGameSession } from '../game/undercover/types';
import type { SoupGameSession } from '../game/soup/types';

export type LeaderboardGameFilter = 'all' | LeaderboardGameType;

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
  byGame: Record<LeaderboardGameType, { played: number; wins: number }>;
}

export interface LeaderboardSummary {
  filter: LeaderboardGameFilter;
  totalFinishedGames: number;
  entries: ProviderLeaderboardEntry[];
}

const MAX_ARCHIVED_LEADERBOARD_GAMES = 2000;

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

export function extractArchivedLeaderboardGame(
  gameType: 'werewolf',
  game: WerewolfGameSession
): ArchivedLeaderboardGame | undefined;
export function extractArchivedLeaderboardGame(
  gameType: 'clocktower',
  game: ClocktowerGameSession
): ArchivedLeaderboardGame | undefined;
export function extractArchivedLeaderboardGame(
  gameType: 'undercover',
  game: UndercoverGameSession
): ArchivedLeaderboardGame | undefined;
export function extractArchivedLeaderboardGame(
  gameType: 'soup',
  game: SoupGameSession
): ArchivedLeaderboardGame | undefined;
export function extractArchivedLeaderboardGame(
  gameType: LeaderboardGameType,
  game: WerewolfGameSession | ClocktowerGameSession | UndercoverGameSession | SoupGameSession
): ArchivedLeaderboardGame | undefined {
  if (game.status !== 'ended' || !game.winner) return undefined;
  const participants: ArchivedLeaderboardParticipant[] = [];

  if (gameType === 'werewolf') {
    const ww = game as WerewolfGameSession;
    for (const player of ww.players) {
      if (player.controller !== 'ai' || !player.providerId) continue;
      participants.push({
        provider: player.providerId,
        won: player.faction === ww.winner,
        isDeception: player.faction === 'wolf',
        countSurvival: true,
        survived: player.lifeState === 'alive'
      });
    }
  } else if (gameType === 'clocktower') {
    const ct = game as ClocktowerGameSession;
    for (const player of ct.players) {
      if (player.controller !== 'ai' || !player.providerId) continue;
      participants.push({
        provider: player.providerId,
        won: player.alignment === ct.winner,
        isDeception: player.alignment === 'evil',
        countSurvival: true,
        survived: player.alive
      });
    }
  } else if (gameType === 'undercover') {
    const uc = game as UndercoverGameSession;
    for (const player of uc.players) {
      if (player.controller !== 'ai' || !player.providerId) continue;
      participants.push({
        provider: player.providerId,
        won: player.role === uc.winner,
        isDeception: player.role === 'undercover',
        countSurvival: true,
        survived: player.alive
      });
    }
  } else if (gameType === 'soup') {
    const sp = game as SoupGameSession;
    for (const participant of sp.participants) {
      if (participant.controller !== 'ai' || !participant.providerId) continue;
      const isHost = participant.role === 'host';
      participants.push({
        provider: participant.providerId,
        won: (isHost && sp.winner === 'host') || (!isHost && sp.winner === 'detectives'),
        isDeception: isHost,
        countSurvival: false,
        survived: false
      });
    }
  }

  return {
    gameId: game.id,
    gameType,
    endedAt: game.endedAt ?? game.updatedAt ?? Date.now(),
    participants
  };
}

export function archiveGameForLeaderboard(
  state: PersistedState,
  gameType: 'werewolf',
  game: WerewolfGameSession
): void;
export function archiveGameForLeaderboard(
  state: PersistedState,
  gameType: 'clocktower',
  game: ClocktowerGameSession
): void;
export function archiveGameForLeaderboard(
  state: PersistedState,
  gameType: 'undercover',
  game: UndercoverGameSession
): void;
export function archiveGameForLeaderboard(
  state: PersistedState,
  gameType: 'soup',
  game: SoupGameSession
): void;
export function archiveGameForLeaderboard(
  state: PersistedState,
  gameType: LeaderboardGameType,
  game: WerewolfGameSession | ClocktowerGameSession | UndercoverGameSession | SoupGameSession
): void {
  const archived = extractArchivedLeaderboardGame(gameType as 'werewolf', game as WerewolfGameSession);
  if (!archived) return;
  state.archivedLeaderboardGames ??= [];
  if (state.archivedLeaderboardGames.some((item) => item.gameId === archived.gameId)) return;
  state.archivedLeaderboardGames.push(archived);
  if (state.archivedLeaderboardGames.length > MAX_ARCHIVED_LEADERBOARD_GAMES) {
    state.archivedLeaderboardGames = state.archivedLeaderboardGames.slice(-MAX_ARCHIVED_LEADERBOARD_GAMES);
  }
}

function applyParticipantRecord(
  map: Map<ProviderId, ProviderLeaderboardEntry>,
  gameType: LeaderboardGameType,
  participant: ArchivedLeaderboardParticipant
): void {
  const entry = map.get(participant.provider);
  if (!entry) return;
  entry.played += 1;
  entry.byGame[gameType].played += 1;
  if (participant.won) {
    entry.wins += 1;
    entry.byGame[gameType].wins += 1;
  }
  if (participant.isDeception) {
    entry.deceptionPlayed += 1;
    if (participant.won) entry.deceptionWins += 1;
  } else {
    entry.deductionPlayed += 1;
    if (participant.won) entry.deductionWins += 1;
  }
  if (participant.countSurvival) {
    entry.survivalTotal += 1;
    if (participant.survived) entry.survived += 1;
  }
}

export function computeProviderLeaderboard(state: PersistedState, filter: LeaderboardGameFilter = 'all'): LeaderboardSummary {
  const map = new Map<ProviderId, ProviderLeaderboardEntry>();
  for (const p of PROVIDERS) map.set(p.id, emptyEntry(p.id));
  let totalFinishedGames = 0;
  const seenGameIds = new Set<string>();

  const recordSnapshot = (snapshot: ArchivedLeaderboardGame | undefined) => {
    if (!snapshot || seenGameIds.has(snapshot.gameId)) return;
    if (filter !== 'all' && snapshot.gameType !== filter) return;
    seenGameIds.add(snapshot.gameId);
    totalFinishedGames += 1;
    for (const participant of snapshot.participants) {
      applyParticipantRecord(map, snapshot.gameType, participant);
    }
  };

  if (filter === 'all' || filter === 'werewolf') {
    for (const game of state.werewolfGames ?? []) {
      recordSnapshot(extractArchivedLeaderboardGame('werewolf', game));
    }
  }
  if (filter === 'all' || filter === 'clocktower') {
    for (const game of state.clocktowerGames ?? []) {
      recordSnapshot(extractArchivedLeaderboardGame('clocktower', game));
    }
  }
  if (filter === 'all' || filter === 'undercover') {
    for (const game of state.undercoverGames ?? []) {
      recordSnapshot(extractArchivedLeaderboardGame('undercover', game));
    }
  }
  if (filter === 'all' || filter === 'soup') {
    for (const game of state.soupGames ?? []) {
      recordSnapshot(extractArchivedLeaderboardGame('soup', game));
    }
  }
  for (const archived of state.archivedLeaderboardGames ?? []) {
    recordSnapshot(archived);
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
