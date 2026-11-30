import type { ProviderBinding, ProviderId } from '../../shared/types';

export type UndercoverRole = 'civilian' | 'undercover';
export type UndercoverGameStatus = 'setup' | 'running' | 'paused' | 'waiting_human' | 'ended' | 'error';
export type UndercoverPhase =
  | 'setup'
  | 'describe'
  | 'vote'
  | 'tiebreak_describe'
  | 'tiebreak_vote'
  | 'exile_resolution'
  | 'win_check'
  | 'ended';

export type UndercoverActionType = 'vote' | 'pass';
export type UndercoverTurnKind = 'describe' | 'tiebreak_describe' | 'vote';

export type UndercoverVisibility =
  | { type: 'public' }
  | { type: 'private'; seat: number }
  | { type: 'post_game' };

export interface UndercoverWordPair {
  id: string;
  category: string;
  civilianWord: string;
  undercoverWord: string;
}

export interface UndercoverPlayer {
  id: string;
  seat: number;
  controller: 'ai' | 'human';
  providerId?: ProviderId;
  role: UndercoverRole;
  word: string;
  alive: boolean;
  eliminatedRound?: number;
}

export interface UndercoverEvent {
  id: string;
  round: number;
  phaseId: string;
  type: 'game_start' | 'phase' | 'clue' | 'vote_result' | 'elimination' | 'game_end' | 'notice';
  authorSeat?: number;
  content: string;
  visibility: UndercoverVisibility;
  createdAt: number;
}

export interface UndercoverPendingTurn {
  operationId: string;
  turnId: string;
  actionId: string;
  playerId: string;
  seat: number;
  provider: ProviderId;
  phaseId: string;
  kind: UndercoverTurnKind;
  prompt: string;
  allowedTargets: number[];
  expectedActions: UndercoverActionType[];
  retryCount: number;
  startedAt: number;
  phase: 'preparing' | 'active';
  responseStartedAt?: number;
  responseLastActivityAt?: number;
  submissionUnconfirmedAt?: number;
}

export interface UndercoverPendingHumanAction {
  turnId: string;
  actionId: string;
  seat: number;
  phaseId: string;
  kind: UndercoverTurnKind;
  prompt: string;
  allowedTargets: number[];
  expectedActions: UndercoverActionType[];
}

export interface UndercoverGameSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  status: UndercoverGameStatus;
  round: number;
  maxRounds: number;
  phase: UndercoverPhase;
  phaseId: string;
  seed: number;
  wordPair: UndercoverWordPair;
  players: UndercoverPlayer[];
  events: UndercoverEvent[];
  bindings: Record<string, ProviderBinding>;
  cursor: {
    queue: number[];
    index: number;
    runoffCandidates?: number[];
  };
  votes: Record<string, number>;
  runoffVotes: Record<string, number>;
  exiledSeat?: number;
  pendingTurn?: UndercoverPendingTurn;
  pendingHumanAction?: UndercoverPendingHumanAction;
  suspendedTurn?: UndercoverPendingTurn;
  suspendedHumanAction?: UndercoverPendingHumanAction;
  winner?: UndercoverRole;
  winnerReason?: string;
  endedAt?: number;
  lastError?: string;
}

export interface UndercoverSetupSettings {
  playerCount: 4 | 5 | 6 | 7 | 8;
  providerIds: ProviderId[];
  includeHuman: boolean;
  humanSeat: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  undercoverCount: 1 | 2;
  customCivilianWord?: string;
  customUndercoverWord?: string;
}

export interface ParsedUndercoverAction {
  displayText: string;
  actionType?: UndercoverActionType;
  targetSeat?: number;
}
