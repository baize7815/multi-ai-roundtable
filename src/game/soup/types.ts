import type { ProviderBinding, ProviderId } from '../../shared/types';

export type SoupVerdict = 'yes' | 'no' | 'both' | 'irrelevant' | 'solved';
export type SoupGameStatus = 'setup' | 'running' | 'paused' | 'waiting_human' | 'ended' | 'error';
export type SoupPhase = 'setup' | 'question' | 'host_judge' | 'final_solve' | 'final_judge' | 'ended';
export type SoupTurnKind = 'question' | 'host_judge' | 'final_solve' | 'final_judge';

export interface SoupPuzzle {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  surface: string;
  truth: string;
  keyClues: string[];
}

export interface SoupParticipant {
  id: string;
  seat: number; // 0 = AI Host (汤主), 1..N = Detectives (推理玩家)
  role: 'host' | 'detective';
  controller: 'ai' | 'human';
  providerId?: ProviderId;
}

export interface SoupEvent {
  id: string;
  round: number;
  phaseId: string;
  type: 'game_start' | 'surface' | 'question' | 'verdict' | 'solve_attempt' | 'truth_reveal' | 'game_end' | 'notice';
  authorSeat?: number;
  verdict?: SoupVerdict;
  content: string;
  visibility: { type: 'public' } | { type: 'host' };
  createdAt: number;
}

export interface SoupPendingTurn {
  operationId: string;
  turnId: string;
  playerId: string;
  seat: number;
  provider: ProviderId;
  phaseId: string;
  kind: SoupTurnKind;
  prompt: string;
  retryCount: number;
  startedAt: number;
  phase: 'preparing' | 'active';
  responseStartedAt?: number;
  responseLastActivityAt?: number;
  submissionUnconfirmedAt?: number;
  questionText?: string;
  questionAuthorSeat?: number;
}

export interface SoupPendingHumanAction {
  turnId: string;
  seat: number;
  phaseId: string;
  kind: 'question' | 'final_solve';
  prompt: string;
}

export interface SoupGameSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  status: SoupGameStatus;
  round: number;
  maxQuestions: number;
  questionsAsked: number;
  phase: SoupPhase;
  phaseId: string;
  seed: number;
  puzzle: SoupPuzzle;
  participants: SoupParticipant[];
  events: SoupEvent[];
  bindings: Record<string, ProviderBinding>;
  detectiveCursor: number;
  pendingQuestion?: { seat: number; text: string; isSolveAttempt: boolean };
  pendingTurn?: SoupPendingTurn;
  pendingHumanAction?: SoupPendingHumanAction;
  suspendedTurn?: SoupPendingTurn;
  suspendedHumanAction?: SoupPendingHumanAction;
  winner?: 'detectives' | 'host';
  solverSeat?: number;
  winnerReason?: string;
  endedAt?: number;
  lastError?: string;
}

export interface SoupSetupSettings {
  detectiveCount: 2 | 3 | 4 | 5;
  hostProviderId: ProviderId;
  detectiveProviderIds: ProviderId[];
  includeHuman: boolean;
  humanSeat: 0 | 1 | 2 | 3 | 4 | 5;
  maxQuestions: number;
  puzzleId: string; // 'random' or specific puzzle ID or 'custom'
  customSurface?: string;
  customTruth?: string;
}
