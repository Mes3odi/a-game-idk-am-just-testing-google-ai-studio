import { AvatarColor, AvatarId, GameId } from './config/validation';

export type ChannelId = GameId | 'trophies' | 'leaderboard';

export type GameLifecycle = 'PLAYING' | 'PAUSED' | 'SUMMARY';

export type BestScoresMap = Partial<Record<GameId, number>>;

export interface PlayerProfile {
  userId: string;
  displayName: string;
  avatarId: AvatarId;
  avatarColor: AvatarColor;
  soundEnabled: boolean;
  clock24h: boolean;
  totalXp: number;
  gamesPlayed: number;
  unlockedBadges: string[];
  bestScores: BestScoresMap;
}

export interface GameRunRecord {
  id: string;
  userId: string;
  gameId: GameId;
  mode: string;
  score: number;
  metricLabel: string;
  createdAtMs: number;
}

export interface LeaderboardRow {
  id: string;
  userId: string;
  gameId: GameId;
  displayName: string;
  avatarId: AvatarId;
  avatarColor: AvatarColor;
  score: number;
  isLowerBetter: boolean;
  metricLabel: string;
  updatedAtMs: number;
}

export interface GameModeOption {
  id: string;
  label: string;
  detail: string;
}

export interface ChannelDef {
  id: ChannelId;
  title: string;
  subtitle: string;
  description: string;
  rules: string[];
  accentHex: string;
  imageUrl?: string;
  imageScaleClass?: string;
  isGame: boolean;
  isLowerBetter?: boolean;
  modes?: GameModeOption[];
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: 'star' | 'zap' | 'flame' | 'trophy' | 'compass' | 'brain' | 'music' | 'clock' | 'layers' | 'award' | 'sparkles' | 'crown';
  color: AvatarColor;
}

export interface GameResultPayload {
  gameId: GameId;
  mode: string;
  score: number;
  metricLabel: string;
  xpEarned: number;
  extraBadges?: string[];
  stats?: { label: string; value: string }[];
  reviewItems?: { prompt: string; userValue: string; correctValue: string; ok: boolean; note?: string }[];
}
