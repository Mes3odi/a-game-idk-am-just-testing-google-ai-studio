export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export const GAME_IDS = ['trivia', 'memory', 'math', 'scramble', 'reflex', 'echo'] as const;
export type GameId = (typeof GAME_IDS)[number];

export const AVATAR_IDS = ['star', 'cloud', 'drop', 'leaf', 'note', 'spark', 'orb', 'crown'] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];

export const AVATAR_COLORS = ['sky', 'aqua', 'emerald', 'amber', 'rose', 'indigo'] as const;
export type AvatarColor = (typeof AVATAR_COLORS)[number];

export const LIMITS = {
  idMaxLength: 128,
  displayNameMin: 1,
  displayNameMax: 24,
  modeMaxLength: 32,
  metricLabelMax: 48,
  maxBadges: 30,
  maxXp: 10000000,
  maxGamesPlayed: 1000000,
  maxScore: 1000000,
  maxLeaderboardQuery: 50,
  maxRunsQuery: 25,
} as const;

export function sanitizeDisplayName(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) return 'Player';
  return trimmed.slice(0, LIMITS.displayNameMax);
}

export function sanitizeMetricLabel(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'Completed';
  return trimmed.slice(0, LIMITS.metricLabelMax);
}

export function sanitizeMode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'Standard';
  return trimmed.slice(0, LIMITS.modeMaxLength);
}

export function clampScore(score: number): number {
  if (!Number.isFinite(score) || score < 0) return 0;
  return Math.min(LIMITS.maxScore, Math.round(score));
}

export function isValidAvatarId(value: string): value is AvatarId {
  return (AVATAR_IDS as readonly string[]).includes(value);
}

export function isValidAvatarColor(value: string): value is AvatarColor {
  return (AVATAR_COLORS as readonly string[]).includes(value);
}
