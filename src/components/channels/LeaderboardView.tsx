import { useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { ArrowLeft, LogIn, Trophy } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { GAME_IDS, GameId, isValidAvatarColor, isValidAvatarId } from '../../config/validation';
import { LeaderboardRow, PlayerProfile } from '../../types';
import { formatScore, GAME_LABELS } from '../../data/channels';
import { AvatarBadge } from '../AvatarBadge';
import { sfx } from '../../lib/audio';

interface LeaderboardViewProps {
  profile: PlayerProfile;
  isSignedIn: boolean;
  onExit: () => void;
  onPromptSignIn: () => void;
}

export function LeaderboardView({
  profile,
  isSignedIn,
  onExit,
  onPromptSignIn,
}: LeaderboardViewProps) {
  const [selectedGame, setSelectedGame] = useState<GameId>('trivia');
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!isSignedIn) {
      setRows([]);
      setLoading(false);
      setErrorText(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorText(null);

    const loadBoard = async () => {
      const path = 'leaderboards';
      try {
        const q = query(
          collection(db, path),
          where('gameId', '==', selectedGame),
          limit(25)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const parsed: LeaderboardRow[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          const avatarId =
            typeof data.avatarId === 'string' && isValidAvatarId(data.avatarId)
              ? data.avatarId
              : 'star';
          const avatarColor =
            typeof data.avatarColor === 'string' && isValidAvatarColor(data.avatarColor)
              ? data.avatarColor
              : 'sky';
          parsed.push({
            id: docSnap.id,
            userId: String(data.userId || ''),
            gameId: selectedGame,
            displayName: String(data.displayName || 'Player'),
            avatarId,
            avatarColor,
            score: typeof data.score === 'number' ? data.score : 0,
            isLowerBetter: selectedGame === 'reflex',
            metricLabel: String(data.metricLabel || ''),
            updatedAtMs:
              data.updatedAt && typeof data.updatedAt.toMillis === 'function'
                ? data.updatedAt.toMillis()
                : Date.now(),
          });
        });

        parsed.sort((a, b) =>
          selectedGame === 'reflex' ? a.score - b.score : b.score - a.score
        );
        setRows(parsed);
      } catch (err) {
        if (!cancelled) {
          setErrorText('Could not load rankings right now. Please try again shortly.');
          try {
            handleFirestoreError(err, OperationType.LIST, path);
          } catch {
            // Logged structured context for diagnostics without crashing the view
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadBoard();
    return () => {
      cancelled = true;
    };
  }, [isSignedIn, selectedGame]);

  const localBest = profile.bestScores[selectedGame];

  return (
    <div className="max-w-4xl w-full mx-auto flex flex-col gap-5 animate-channel-open pb-4">
      {/* Header */}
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

        <h1 className="text-lg sm:text-xl font-bold text-slate-800">Global Board</h1>

        <div className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
          Best: <strong className="text-sky-700">{formatScore(selectedGame, localBest)}</strong>
        </div>
      </div>

      {/* Game filter tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {GAME_IDS.map((gid) => {
          const active = selectedGame === gid;
          return (
            <button
              key={gid}
              type="button"
              onClick={() => {
                sfx.click();
                setSelectedGame(gid);
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                active
                  ? 'aero-btn-primary'
                  : 'aero-btn-secondary text-slate-600'
              }`}
            >
              {GAME_LABELS[gid]}
            </button>
          );
        })}
      </div>

      {/* Board Body */}
      <div className="porcelain-stage p-6">
        {!isSignedIn ? (
          <div className="py-10 text-center max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-b from-sky-100 to-sky-200 border border-sky-200 flex items-center justify-center">
              <Trophy className="w-8 h-8 text-sky-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Join the Global Board</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in with Google to view live top scores across devices and publish your personal bests under your chosen nickname.
            </p>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onPromptSignIn();
              }}
              className="aero-btn-primary px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-3 py-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-14 rounded-2xl bg-slate-200/60 animate-pulse" />
            ))}
          </div>
        ) : errorText ? (
          <p className="text-sm text-rose-600 text-center py-8">{errorText}</p>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-base font-semibold text-slate-700">No records posted yet</p>
            <p className="text-sm text-slate-500">
              Complete a round of {GAME_LABELS[selectedGame]} to claim the top spot.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70">
            {rows.map((row, idx) => {
              const isMe = row.userId === profile.userId;
              const rank = idx + 1;
              return (
                <div
                  key={row.id}
                  className={`py-3 px-3 rounded-2xl flex items-center justify-between gap-4 ${
                    isMe ? 'bg-sky-50/90 ring-1 ring-sky-200' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 text-center font-mono tabular-nums text-sm font-bold shrink-0 ${
                        rank === 1
                          ? 'text-amber-500'
                          : rank === 2
                          ? 'text-slate-500'
                          : rank === 3
                          ? 'text-amber-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {rank}
                    </span>
                    <AvatarBadge avatarId={row.avatarId} color={row.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {row.displayName}
                        {isMe && (
                          <span className="ml-2 text-xs font-medium text-sky-600">You</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{row.metricLabel}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono tabular-nums text-base sm:text-lg font-bold text-slate-800">
                      {formatScore(selectedGame, row.score)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
