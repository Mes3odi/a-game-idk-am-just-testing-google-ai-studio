import {
  ArrowLeft,
  Award,
  Brain,
  Clock,
  Compass,
  Crown,
  Flame,
  Layers,
  Lock,
  Music,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { BadgeDef, GameRunRecord, PlayerProfile } from '../../types';
import { GAME_IDS } from '../../config/validation';
import { AVATAR_COLOR_STYLES, BADGES, formatScore, GAME_LABELS } from '../../data/channels';
import { getXpLevel } from '../../lib/storage';
import { sfx } from '../../lib/audio';

interface TrophyCaseViewProps {
  profile: PlayerProfile;
  runs: GameRunRecord[];
  onExit: () => void;
}

function renderBadgeIcon(icon: BadgeDef['icon'], className: string) {
  switch (icon) {
    case 'star':
      return <Star className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'crown':
      return <Crown className={className} />;
  }
}

export function TrophyCaseView({ profile, runs, onExit }: TrophyCaseViewProps) {
  const lvl = getXpLevel(profile.totalXp);
  const unlockedSet = new Set(profile.unlockedBadges);

  return (
    <div className="max-w-5xl w-full mx-auto flex flex-col gap-5 animate-channel-open pb-4">
      {/* Header bar */}
      <div className="porcelain-stage px-5 py-3.5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            sfx.back();
            onExit();
          }}
          className="aero-btn-secondary px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Menu
        </button>

        <h1 className="text-lg sm:text-xl font-bold text-slate-800">Trophy Case</h1>

        <div className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
          {profile.unlockedBadges.length}/{BADGES.length} unlocked
        </div>
      </div>

      {/* Level & Personal Bests row */}
      <div className="porcelain-stage p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">Player Level</p>
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-4xl font-bold text-slate-800">
              Lv. {lvl.level}
            </span>
            <span className="font-mono tabular-nums text-sm text-sky-700 font-semibold">
              {profile.totalXp.toLocaleString()} XP
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-sky-500 transition-all duration-300"
              style={{ width: `${lvl.pct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            {lvl.intoLevel}/{lvl.needed} XP to Level {lvl.level + 1} · {profile.gamesPlayed} played
          </p>
        </div>

        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {GAME_IDS.map((gid) => (
            <div
              key={gid}
              className="rounded-2xl bg-white/85 border border-slate-200/80 px-4 py-3 flex flex-col gap-0.5"
            >
              <span className="text-xs text-slate-500 truncate">{GAME_LABELS[gid]}</span>
              <span className="font-mono tabular-nums text-lg font-bold text-slate-800">
                {formatScore(gid, profile.bestScores[gid])}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Glossy Badge Shelf */}
      <div className="porcelain-stage p-6">
        <h2 className="text-base font-bold text-slate-800 mb-4">Collection</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {BADGES.map((badge) => {
            const isUnlocked = unlockedSet.has(badge.id);
            const palette = AVATAR_COLOR_STYLES[badge.color];
            return (
              <div
                key={badge.id}
                className={`flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all ${
                  isUnlocked
                    ? 'bg-white border-sky-200/90 shadow-sm'
                    : 'bg-slate-50/70 border-slate-200/70 opacity-65'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 glass-sheen ${
                    isUnlocked
                      ? `bg-gradient-to-b ${palette.bg} text-white shadow-sm ring-1 ring-white/80`
                      : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {isUnlocked ? (
                    renderBadgeIcon(badge.icon, 'w-6 h-6 relative z-10')
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{badge.title}</p>
                  <p className="text-xs text-slate-500 leading-snug mt-0.5">{badge.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Runs History */}
      <div className="porcelain-stage p-6">
        <h2 className="text-base font-bold text-slate-800 mb-3">Recent Matches</h2>
        {runs.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">
            Play any game channel to build your match history.
          </p>
        ) : (
          <div className="divide-y divide-slate-200/70">
            {runs.slice(0, 12).map((run) => (
              <div
                key={run.id}
                className="py-2.5 flex items-center justify-between gap-4 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">
                    {GAME_LABELS[run.gameId]}
                    <span className="text-slate-400 font-normal mx-1.5">·</span>
                    <span className="text-slate-500 font-normal text-xs">{run.mode}</span>
                  </p>
                  <p className="text-xs text-slate-500">{run.metricLabel}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono tabular-nums font-bold text-sky-700">
                    {formatScore(run.gameId, run.score)}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(run.createdAtMs).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
