import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Heart, Music } from 'lucide-react';
import { GameResultPayload } from '../../types';
import { sfx } from '../../lib/audio';

interface ColorEchoGameProps {
  modeId: string;
  onExit: () => void;
  onComplete: (result: GameResultPayload) => void;
}

const PADS = [
  { id: 0, label: 'Sky', keyHint: '1', idle: 'from-[#7dd3fc] to-[#0284c7]', active: 'from-[#e0f2fe] to-[#38bdf8] ring-4 ring-sky-300 scale-[1.03]' },
  { id: 1, label: 'Sun', keyHint: '2', idle: 'from-[#fde68a] to-[#f59e0b]', active: 'from-[#fef9c3] to-[#fbbf24] ring-4 ring-amber-300 scale-[1.03]' },
  { id: 2, label: 'Mint', keyHint: '3', idle: 'from-[#6ee7b7] to-[#059669]', active: 'from-[#d1fae5] to-[#34d399] ring-4 ring-emerald-300 scale-[1.03]' },
  { id: 3, label: 'Coral', keyHint: '4', idle: 'from-[#fda4af] to-[#e11d48]', active: 'from-[#ffe4e6] to-[#fb7185] ring-4 ring-rose-300 scale-[1.03]' },
];

export function ColorEchoGame({ modeId, onExit, onComplete }: ColorEchoGameProps) {
  const isZen = modeId === 'zen';
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputStep, setInputStep] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [phase, setPhase] = useState<'SHOWING' | 'INPUT' | 'RETRY'>('SHOWING');
  const [lives, setLives] = useState(isZen ? 2 : 1);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const playSequence = useCallback((seq: number[]) => {
    clearTimers();
    setPhase('SHOWING');
    setInputStep(0);
    const stepMs = Math.max(420, 620 - seq.length * 16);

    seq.forEach((padId, idx) => {
      const startDelay = 420 + idx * stepMs;
      timersRef.current.push(
        window.setTimeout(() => {
          setActivePad(padId);
          sfx.echoNote(padId);
        }, startDelay)
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setActivePad(null);
        }, startDelay + stepMs * 0.62)
      );
    });

    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('INPUT');
      }, 420 + seq.length * stepMs + 80)
    );
  }, []);

  // Boot first sequence
  useEffect(() => {
    const first = [Math.floor(Math.random() * 4)];
    setSequence(first);
    playSequence(first);
  }, [playSequence]);

  const handlePadPress = useCallback(
    (padId: number) => {
      if (phase !== 'INPUT' || finishedRef.current) return;

      setActivePad(padId);
      sfx.echoNote(padId);
      timersRef.current.push(
        window.setTimeout(() => setActivePad((curr) => (curr === padId ? null : curr)), 180)
      );

      if (padId === sequence[inputStep]) {
        const nextStep = inputStep + 1;
        if (nextStep >= sequence.length) {
          const gained = sequence.length * 110;
          const nextScore = score + gained;
          const nextLevel = sequence.length + 1;
          setScore(nextScore);
          setLevel(nextLevel);
          const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
          setSequence(nextSeq);
          timersRef.current.push(window.setTimeout(() => playSequence(nextSeq), 420));
        } else {
          setInputStep(nextStep);
        }
      } else {
        sfx.wrong();
        if (lives > 1) {
          setLives((l) => l - 1);
          setPhase('RETRY');
          timersRef.current.push(window.setTimeout(() => playSequence(sequence), 850));
        } else {
          finishedRef.current = true;
          const reached = sequence.length;
          const extraBadges = reached >= 8 ? ['echo_virtuoso'] : [];
          onComplete({
            gameId: 'echo',
            mode: isZen ? 'Zen Retry' : 'Classic',
            score,
            metricLabel: `Reached level ${reached}`,
            xpEarned: Math.round(score / 8) + reached * 12,
            extraBadges,
            stats: [
              { label: 'Level Reached', value: String(reached) },
              { label: 'Mode', value: isZen ? 'Zen' : 'Classic' },
              { label: 'Score', value: score.toLocaleString() },
            ],
          });
        }
      }
    },
    [inputStep, isZen, lives, onComplete, phase, playSequence, score, sequence]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        handlePadPress(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePadPress]);

  return (
    <div className="max-w-lg w-full mx-auto flex flex-col gap-4 animate-channel-open">
      {/* Top HUD */}
      <div className="porcelain-stage px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            clearTimers();
            sfx.back();
            onExit();
          }}
          className="aero-btn-secondary px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Menu
        </button>

        <div className="flex items-center gap-4 text-xs sm:text-sm font-mono tabular-nums text-slate-700">
          <span>
            Level <strong>{level}</strong>
          </span>
          {isZen && (
            <span className="inline-flex items-center gap-1 text-rose-500">
              <Heart className="w-4 h-4 fill-current" />
              {lives}
            </span>
          )}
          <span className="font-bold text-indigo-700">{score.toLocaleString()}</span>
        </div>
      </div>

      {/* Melodic Pad Board */}
      <div className="porcelain-stage p-6 sm:p-8 flex flex-col items-center gap-6">
        <div className="text-center">
          <p className="text-sm font-semibold text-slate-700">
            {phase === 'SHOWING' && 'Watch & listen...'}
            {phase === 'INPUT' && `Repeat step ${inputStep + 1} of ${sequence.length}`}
            {phase === 'RETRY' && 'Close! Replaying the pattern...'}
          </p>
        </div>

        <div className="relative grid grid-cols-2 gap-4 w-full max-w-[330px]">
          {PADS.map((pad) => {
            const isLit = activePad === pad.id;
            return (
              <button
                key={pad.id}
                type="button"
                onClick={() => handlePadPress(pad.id)}
                aria-label={`${pad.label} chime pad`}
                className={`aspect-square rounded-[28px] bg-gradient-to-b border-2 border-white glass-sheen shadow-md transition-all duration-150 flex flex-col items-center justify-center text-white cursor-pointer select-none ${
                  isLit ? pad.active : `${pad.idle} opacity-90 hover:opacity-100`
                }`}
              >
                <span className="text-base font-display font-bold drop-shadow-sm relative z-10">
                  {pad.label}
                </span>
                <span className="text-xs font-mono opacity-80 mt-0.5 relative z-10">
                  {pad.keyHint}
                </span>
              </button>
            );
          })}
          <div className="w-12 h-12 rounded-full bg-white border-2 border-slate-200 shadow-lg absolute inset-0 m-auto flex items-center justify-center pointer-events-none">
            <Music className="w-5 h-5 text-slate-500" />
          </div>
        </div>
      </div>
    </div>
  );
}
