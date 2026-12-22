import { Award, CheckCircle2, Home, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { GameResultPayload } from '../types';
import { BADGES, formatScore, GAME_LABELS } from '../data/channels';
import { sfx } from '../lib/audio';

interface ResultSummaryProps {
  result: GameResultPayload;
  isNewBest: boolean;
  newlyUnlockedBadges: string[];
  isSignedIn: boolean;
  onPlayAgain: () => void;
  onReturnMenu: () => void;
  onPromptSignIn: () => void;
}

export function ResultSummary({
  result,
  isNewBest,
  newlyUnlockedBadges,
  isSignedIn,
  onPlayAgain,
  onReturnMenu,
  onPromptSignIn,
}: ResultSummaryProps) {
  const badgeDefs = newlyUnlockedBadges
    .map((id) => BADGES.find((b) => b.id === id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  return (
    <div className="porcelain-stage animate-channel-open max-w-2xl w-full mx-auto overflow-hidden">
      <div className="p-6 sm:p-8 text-center border-b border-slate-200/80 bg-gradient-to-b from-white to-sky-50/60">
        <p className="text-xs font-medium text-slate-500 mb-1">
          {GAME_LABELS[result.gameId]} · {result.mode}
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 tracking-tight mb-2">
          {isNewBest ? 'New Personal Best' : 'Round Complete'}
        </h2>
        <div className="font-mono tabular-nums text-5xl sm:text-6xl font-bold text-sky-600 tracking-tight my-3">
          {formatScore(result.gameId, result.score)}
        </div>
        <p className="text-sm text-slate-600">
          {result.metricLabel}
          <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
          <span className="font-semibold text-amber-600 font-mono tabular-nums">
            +{result.xpEarned} XP
          </span>
        </p>

        {badgeDefs.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-200/80 flex flex-col items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
              <Sparkles className="w-3.5 h-3.5" />
              New Trophy Unlocked
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {badgeDefs.map((b) => (
                <div
                  key={b.id}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900"
                >
                  <Award className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{b.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Round breakdown metrics */}
      {result.stats && result.stats.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 divide-x divide-slate-200/70 border-b border-slate-200/80 bg-white/70">
          {result.stats.map((item) => (
            <div key={item.label} className="p-4 text-center">
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="font-mono tabular-nums text-lg font-bold text-slate-800 mt-0.5">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Optional trivia/round review list */}
      {result.reviewItems && result.reviewItems.length > 0 && (
        <div className="max-h-56 overflow-y-auto divide-y divide-slate-200/60 px-6 py-2 bg-slate-50/50">
          {result.reviewItems.map((row, idx) => (
            <div key={idx} className="py-3 flex items-start gap-3 text-left">
              {row.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1 text-xs leading-relaxed">
                <p className="font-semibold text-slate-800">{row.prompt}</p>
                <p className="text-slate-600 mt-0.5">
                  Your answer: <span className={row.ok ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium'}>{row.userValue}</span>
                  {!row.ok && (
                    <>
                      <span className="mx-1.5 text-slate-300">·</span>
                      Correct: <span className="text-emerald-700 font-medium">{row.correctValue}</span>
                    </>
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isSignedIn && (
        <div className="px-6 py-3 bg-sky-50/80 border-t border-sky-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
          <span>Playing as guest — saved on this browser only.</span>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onPromptSignIn();
            }}
            className="font-semibold text-sky-700 hover:underline whitespace-nowrap cursor-pointer"
          >
            Sign in to sync across devices
          </button>
        </div>
      )}

      <div className="px-6 py-4 bg-gradient-to-b from-[#eef4fa] to-[#e1ebf4] border-t border-slate-200/80 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            sfx.back();
            onReturnMenu();
          }}
          className="aero-btn-secondary px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Home className="w-4 h-4" />
          Menu
        </button>
        <button
          type="button"
          onClick={() => {
            sfx.startGame();
            onPlayAgain();
          }}
          className="aero-btn-primary px-7 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Play Again
        </button>
      </div>
    </div>
  );
}
