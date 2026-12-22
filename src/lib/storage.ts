import { BestScoresMap, GameRunRecord, PlayerProfile } from '../types';
import {
  GAME_IDS,
  GameId,
  isValidAvatarColor,
  isValidAvatarId,
  LIMITS,
  sanitizeDisplayName,
} from '../config/validation';

const GUEST_PROFILE_KEY = 'breezebox_guest_profile_v1';
const GUEST_RUNS_KEY = 'breezebox_guest_runs_v1';

export function createDefaultProfile(userId = 'guest', displayName = 'Guest Player'): PlayerProfile {
  return {
    userId,
    displayName: sanitizeDisplayName(displayName),
    avatarId: 'star',
    avatarColor: 'sky',
    soundEnabled: true,
    clock24h: false,
    totalXp: 0,
    gamesPlayed: 0,
    unlockedBadges: [],
    bestScores: {},
  };
}

export function loadGuestProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(GUEST_PROFILE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    const bestScores: BestScoresMap = {};
    if (parsed.bestScores && typeof parsed.bestScores === 'object') {
      for (const gid of GAME_IDS) {
        const val = parsed.bestScores[gid];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
          bestScores[gid] = Math.min(LIMITS.maxScore, Math.round(val));
        }
      }
    }
    return {
      userId: 'guest',
      displayName: sanitizeDisplayName(parsed.displayName || 'Guest Player'),
      avatarId: parsed.avatarId && isValidAvatarId(parsed.avatarId) ? parsed.avatarId : 'star',
      avatarColor:
        parsed.avatarColor && isValidAvatarColor(parsed.avatarColor) ? parsed.avatarColor : 'sky',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      clock24h: typeof parsed.clock24h === 'boolean' ? parsed.clock24h : false,
      totalXp:
        typeof parsed.totalXp === 'number' && parsed.totalXp >= 0
          ? Math.min(LIMITS.maxXp, Math.round(parsed.totalXp))
          : 0,
      gamesPlayed:
        typeof parsed.gamesPlayed === 'number' && parsed.gamesPlayed >= 0
          ? Math.min(LIMITS.maxGamesPlayed, Math.round(parsed.gamesPlayed))
          : 0,
      unlockedBadges: Array.isArray(parsed.unlockedBadges)
        ? parsed.unlockedBadges.filter((b): b is string => typeof b === 'string').slice(0, LIMITS.maxBadges)
        : [],
      bestScores,
    };
  } catch {
    return createDefaultProfile();
  }
}

export function saveGuestProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify({ ...profile, userId: 'guest' }));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function clearGuestProgress(): void {
  try {
    localStorage.removeItem(GUEST_PROFILE_KEY);
    localStorage.removeItem(GUEST_RUNS_KEY);
  } catch {
    // Ignore
  }
}

export function loadGuestRuns(): GameRunRecord[] {
  try {
    const raw = localStorage.getItem(GUEST_RUNS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, LIMITS.maxRunsQuery);
  } catch {
    return [];
  }
}

export function saveGuestRuns(runs: GameRunRecord[]): void {
  try {
    localStorage.setItem(GUEST_RUNS_KEY, JSON.stringify(runs.slice(0, LIMITS.maxRunsQuery)));
  } catch {
    // Ignore
  }
}

export function isBetterScore(gameId: GameId, candidate: number, current?: number): boolean {
  if (current === undefined) return true;
  if (gameId === 'reflex') {
    return candidate < current;
  }
  return candidate > current;
}

export function mergeBestScores(a: BestScoresMap, b: BestScoresMap): BestScoresMap {
  const merged: BestScoresMap = { ...a };
  for (const gid of GAME_IDS) {
    const valB = b[gid];
    if (typeof valB === 'number' && Number.isFinite(valB) && valB >= 0) {
      if (isBetterScore(gid, valB, merged[gid])) {
        merged[gid] = Math.round(valB);
      }
    }
  }
  return merged;
}

export function getXpLevel(totalXp: number): { level: number; intoLevel: number; needed: number; pct: number } {
  const perLevel = 250;
  const level = Math.floor(Math.max(0, totalXp) / perLevel) + 1;
  const intoLevel = Math.max(0, totalXp) % perLevel;
  return {
    level,
    intoLevel,
    needed: perLevel,
    pct: Math.min(100, Math.round((intoLevel / perLevel) * 100)),
  };
}
