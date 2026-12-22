import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { GameResultPayload } from '../../types';
import { sfx } from '../../lib/audio';

interface ReflexGameProps {
  modeId: string;
  onExit: () => void;
  onComplete: (result: GameResultPayload) => void;
}

type Phase = 'IDLE' | 'WAITING' | 'GO' | 'TOO_EARLY' | 'RESULT';

export function ReflexGame({ modeId, onExit, onComplete }: ReflexGameProps) {
  const totalRounds = modeId === 'quick' ? 3 : 5;
  const [phase, setPhase] = useState<Phase>('IDLE');
  const [rounds, setRounds] = useState<number[]>([]);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const waitTimeoutRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const clearTimer = () => {
    if (waitTimeoutRef.current !== null) {
      window.clearTimeout(waitTimeoutRef.current);
      waitTimeoutRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  const beginWait = useCallback(() => {
    clearTimer();
    sfx.ready();
    setPhase('WAITING');
    const delay = 1400 + Math.random() * 2600;
    waitTimeoutRef.current = window.setTimeout(() => {
      startTimeRef.current = performance.now();
      sfx.go();
      setPhase('GO');
    }, delay);
  }, []);

  const handlePadAction = useCallback(() => {
    if (phase === 'IDLE' || phase === 'TOO_EARLY' || phase === 'RESULT') {
      beginWait();
      return;
    }
    if (phase === 'WAITING') {
      clearTimer();
      sfx.falseStart();
      setPhase('TOO_EARLY');
      return;
    }
    if (phase === 'GO') {
      const ms = Math.max(80, Math.round(performance.now() - startTimeRef.current));
      sfx.correct();
      setLastMs(ms);
      const nextRounds = [...rounds, ms];
      setRounds(nextRounds);
      if (nextRounds.length >= totalRounds) {
        setPhase('RESULT');
        if (!finishedRef.current) {
          finishedRef.current = true;
          const avg = Math.round(nextRounds.reduce((a, b) => a + b, 0) / nextRounds.length);
          const fastest = Math.min(...nextRounds);
          window.setTimeout(() => {
            onComplete({
              gameId: 'reflex',
              mode: totalRounds === 3 ? '3 Rounds' : '5 Rounds',
              score: avg,
              metricLabel: `Average ${avg} ms · Best ${fastest} ms`,
              xpEarned: Math.max(40, Math.round((450 - Math.min(avg, 400)) * 0.45) + 40),
              stats: [
                { label: 'Average', value: `${avg} ms` },
                { label: 'Fastest', value: `${fastest} ms` },
                { label: 'Rounds', value: String(totalRounds) },
              ],
            });
          }, 520);
        }
      } else {
        setPhase('RESULT');
      }
    }
  }, [beginWait, onComplete, phase, rounds, totalRounds]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handlePadAction();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePadAction]);

  const padAppearance =
    phase === 'GO'
      ? 'from-emerald-400 to-emerald-600 border-emerald-300 text-white shadow-[0_0_0_10px_rgba(16,185,129,0.28)]'
      : phase === 'WAITING'
      ? 'from-sky-400 to-cyan-600 border-sky-200 text-white'
      : phase === 'TOO_EARLY'
      ? 'from-amber-400 to-orange-500 border-amber-200 text-white'
      : 'from-white to-sky-50 border-sky-300 text-slate-800 hover:border-sky-400';

  return (
    <div className="max-w-xl w-full mx-auto flex flex-col gap-4 animate-channel-open">
      {/* Top HUD */}
      <div className="porcelain-stage px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            clearTimer();
            sfx.back();
            onExit();
          }}
          className="aero-btn-secondary px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Menu
        </button>

        <div className="text-xs sm:text-sm font-mono tabular-nums text-slate-700">
          Round <strong>{Math.min(rounds.length + (phase === 'RESULT' ? 0 : 1), totalRounds)}</strong>/{totalRounds}
        </div>
      </div>

      {/* Tactile Circular Pulse Stage */}
      <div className="porcelain-stage p-8 sm:p-10 flex flex-col items-center gap-6">
        <button
          type="button"
          onClick={handlePadAction}
          className={`relative w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-gradient-to-b border-4 glass-sheen flex flex-col items-center justify-center p-6 text-center transition-all duration-150 cursor-pointer select-none ${padAppearance}`}
        >
          {phase === 'GO' && (
            <span className="absolute inset-0 rounded-full border-4 border-emerald-300/70 animate-ripple-ring pointer-events-none" />
          )}
          <span className="font-display text-2xl sm:text-3xl font-bold relative z-10">
            {phase === 'IDLE' && 'Tap to Begin'}
            {phase === 'WAITING' && 'Wait...'}
            {phase === 'GO' && 'Tap Now!'}
            {phase === 'TOO_EARLY' && 'Too Early'}
            {phase === 'RESULT' && (lastMs !== null ? `${lastMs} ms` : 'Done')}
          </span>
          <span className="text-xs opacity-85 mt-2 relative z-10">
            {phase === 'IDLE' && 'Or press Space'}
            {phase === 'WAITING' && 'Hold steady until emerald'}
            {phase === 'GO' && 'Strike as fast as you can'}
            {phase === 'TOO_EARLY' && 'Tap to retry this round'}
            {phase === 'RESULT' &&
              (rounds.length >= totalRounds ? 'Calculating average...' : 'Tap for next round')}
          </span>
        </button>

        {/* Recorded round times */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-slate-200/80 w-full text-xs font-mono tabular-nums text-slate-600">
          {Array.from({ length: totalRounds }).map((_, i) => (
            <div key={i} className="text-center min-w-[54px]">
              <p className="text-slate-400">R{i + 1}</p>
              <p className="font-bold text-slate-800 mt-0.5">
                {rounds[i] !== undefined ? `${rounds[i]} ms` : '—'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
