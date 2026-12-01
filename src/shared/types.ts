import type { WerewolfGameSession, WerewolfSetupSettings } from '../game/werewolf/types';
import type { ClocktowerGameSession, ClocktowerSetupSettings } from '../game/clocktower/types';
import type { UndercoverGameSession, UndercoverSetupSettings } from '../game/undercover/types';
import type { SoupGameSession, SoupSetupSettings } from '../game/soup/types';

export const PROVIDER_IDS = [
  'doubao',
  'deepseek',
  'kimi',
  'qwen',
  'zhipu',
  'gpt',
  'gemini',
  'grok',
  'wenxin',
  'minimax',
  'workbuddy',
  'qwenwork',
  'yuanbao'
] as const;
export type ProviderId = (typeof PROVIDER_IDS)[number];

export type ConversationMode = 'qa' | 'roundtable' | 'expert';
export type GameSubMode = 'werewolf' | 'clocktower' | 'undercover' | 'soup' | 'leaderboard';
export type Mode = ConversationMode | GameSubMode;
export type SequentialMode = 'roundtable' | 'expert';

export type RoundtableStyle = 'free' | 'debate';
export type DebateRole = 'pro' | 'con' | 'judge';
export type CheckpointMode = 'off' | 'per_round' | 'per_turn';

export interface AttachmentPayload {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  kind: 'image' | 'attachment';
}

export interface ComposerPayload {
  text: string;
  attachments: AttachmentPayload[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  provider?: ProviderId;
  kind?: 'summary' | 'blind_review';
  blindMapping?: Record<string, ProviderId>;
  text: string;
  attachments?: Pick<AttachmentPayload, 'id' | 'name' | 'type' | 'size' | 'kind'>[];
  createdAt: number;
  status?: 'pending' | 'streaming' | 'completed' | 'error' | 'interrupted';
  error?: string;
}

export interface ProviderBinding {
  provider: ProviderId;
  tabId: number;
  conversationUrl?: string;
}

export interface ProviderCapabilities {
  text: boolean;
  images: boolean;
  attachments: boolean;
  cancel: boolean;
}

export type ReplyAccelerationMode = 'background_pump' | 'smart_wake' | 'foreground_rotate';

export interface AppSettings {
  replyAcceleration?: boolean; // compatibility with older saved settings
  replyAccelerationMode?: ReplyAccelerationMode;
  spectatorGodView?: boolean;
  qaProviders: ProviderId[];
  qaPresetByProvider: Partial<Record<ProviderId, string>>;
  roundtableProviders: ProviderId[];
  werewolfProviders: ProviderId[];
  clocktowerProviders: ProviderId[];
  undercoverProviders: ProviderId[];
  soupHostProvider: ProviderId;
  soupProviders: ProviderId[];
  expertPresetByProvider: Partial<Record<ProviderId, string>>;
}

export interface ExpertPreset {
  id: string;
  name: string;
  prompt: string;
  createdAt: number;
  updatedAt: number;
}

export interface ExpertAssignmentSnapshot {
  presetId: string;
  name: string;
  prompt: string;
}

export interface ProviderOperationState {
  operationId: string;
  messageId: string;
  provider: ProviderId;
  mode: ConversationMode;
  payload: ComposerPayload;
  qaPresetKey?: string;
  startedAt: number;
  phase?: 'preparing' | 'active';
}

export interface SequentialExecutionState {
  status: 'running' | 'paused';
  pausedAtCheckpoint?: boolean;
  providers: ProviderId[];
  targetRounds: number;
  roundIndex: number;
  providerIndex: number;
  payload: ComposerPayload;
  seenCurrentUserProviders: ProviderId[];
  currentOperationId?: string;
}

export interface ConversationSession {
  id: string;
  mode: ConversationMode;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  bindings: Partial<Record<ProviderId, ProviderBinding>>;
  needsFreshConversations: boolean;
  rounds: number;
  roundtableStyle?: RoundtableStyle;
  debateRoles?: Partial<Record<ProviderId, DebateRole>>;
  checkpointMode?: CheckpointMode;
  execution?: SequentialExecutionState;
  pendingOperations?: Record<string, ProviderOperationState>;
  qaPresetAssignments?: Partial<Record<ProviderId, ExpertAssignmentSnapshot>>;
  qaInitializedProviders?: ProviderId[];
  expertAssignments?: Partial<Record<ProviderId, ExpertAssignmentSnapshot>>;
  expertInitializedProviders?: ProviderId[];
}

export type LeaderboardGameType = 'werewolf' | 'clocktower' | 'undercover' | 'soup';

export interface ArchivedLeaderboardParticipant {
  provider: ProviderId;
  won: boolean;
  isDeception: boolean;
  countSurvival: boolean;
  survived: boolean;
}

export interface ArchivedLeaderboardGame {
  gameId: string;
  gameType: LeaderboardGameType;
  endedAt: number;
  participants: ArchivedLeaderboardParticipant[];
}

export interface SoupPuzzleHistoryEntry {
  title: string;
  gist: string;
  at: number;
}

export interface PersistedState {
  activeMode: Mode;
  lastGameMode?: GameSubMode;
  settings: AppSettings;
  expertPresets: ExpertPreset[];
  conversations: ConversationSession[];
  activeConversationIds: Partial<Record<ConversationMode, string>>;
  werewolfGames: WerewolfGameSession[];
  activeWerewolfGameId?: string;
  werewolfSetup: WerewolfSetupSettings;
  clocktowerGames: ClocktowerGameSession[];
  activeClocktowerGameId?: string;
  clocktowerSetup: ClocktowerSetupSettings;
  undercoverGames: UndercoverGameSession[];
  activeUndercoverGameId?: string;
  undercoverSetup: UndercoverSetupSettings;
  soupGames: SoupGameSession[];
  activeSoupGameId?: string;
  soupSetup: SoupSetupSettings;
  archivedLeaderboardGames?: ArchivedLeaderboardGame[];
  /** Puzzles already played/authored, so the AI host never repeats itself. */
  soupPuzzleHistory?: SoupPuzzleHistoryEntry[];
}

export type ProviderEventType =
  | 'PROVIDER_READY'
  | 'PROVIDER_RESPONSE_STARTED'
  | 'PROVIDER_RESPONSE_DELTA'
  | 'PROVIDER_RESPONSE_COMPLETED'
  | 'PROVIDER_ERROR';

export interface ProviderEvent {
  type: ProviderEventType;
  provider: ProviderId;
  operationId?: string;
  text?: string;
  error?: string;
  tabId?: number;
  url?: string;
}
