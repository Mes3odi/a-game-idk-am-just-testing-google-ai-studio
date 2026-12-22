import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Delete, Flame, XCircle } from 'lucide-react';
import { GameResultPayload } from '../../types';
import { sfx } from '../../lib/audio';

interface SpeedMathGameProps {
  modeId: string;
  onExit: () => void;
  onComplete: (result: GameResultPayload) => void;
}

interface Equation {
  text: string;
  answer: number;
}

const ROUND_SECONDS = 60;

function makeEquation(modeId: string): Equation {
  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  if (modeId === 'addsub') {
    const isAdd = Math.random() > 0.45;
    if (isAdd) {
      const a = rand(6, 48);
      const b = rand(4, 39);
      return { text: `${a} + ${b}`, answer: a + b };
    }
    const a = rand(18, 65);
    const b = rand(4, a - 2);
    return { text: `${a} − ${b}`, answer: a - b };
  }

  if (modeId === 'expert') {
    const pick = Math.random();
    if (pick < 0.35) {
      const a = rand(11, 24);
      const b = rand(4, 12);
      return { text: `${a} × ${b}`, answer: a * b };
    }
    if (pick < 0.65) {
      const divisor = rand(3, 12);
      const quotient = rand(4, 18);
      return { text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient };
    }
    const a = rand(35, 140);
    const b = rand(14, 75);
    return Math.random() > 0.5
      ? { text: `${a} + ${b}`, answer: a + b }
      : { text: `${a} − ${b}`, answer: a - b };
  }

  // mixed default
  const pick = Math.random();
  if (pick < 0.38) {
    const a = rand(8, 55);
    const b = rand(6, 45);
    return { text: `${a} + ${b}`, answer: a + b };
  }
  if (pick < 0.72) {
    const a = rand(22, 85);
    const b = rand(6, a - 5);
    return { text: `${a} − ${b}`, answer: a - b };
  }
  const a = rand(3, 12);
  const b = rand(3, 12);
  return { text: `${a} × ${b}`, answer: a * b };
}

export function SpeedMathGame({ modeId, onExit, onComplete }: SpeedMathGameProps) {
  const [equation, setEquation] = useState<Equation>(() => makeEquation(modeId));
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [solved, setSolved] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<'ok' | 'bad' | null>(null);
  const finishedRef = useRef(false);

  const statsRef = useRef({ score: 0, solved: 0, attempts: 0, bestStreak: 0 });
  statsRef.current = { score, solved, attempts, bestStreak };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(timer);
          if (!finishedRef.current) {
            finishedRef.current = true;
            const s = statsRef.current;
            const acc = s.attempts > 0 ? Math.round((s.solved / s.attempts) * 100) : 0;
            const modeLabel =
              modeId === 'addsub' ? 'Add & Subtract' : modeId === 'expert' ? 'Expert Blitz' : 'Mixed Ops';
            onComplete({
              gameId: 'math',
              mode: modeLabel,
              score: s.score,
              metricLabel: `${s.solved} solved · ${acc}% accuracy`,
              xpEarned: Math.round(s.score / 12) + s.solved * 5,
              stats: [
                { label: 'Solved', value: String(s.solved) },
                { label: 'Accuracy', value: `${acc}%` },
                { label: 'Best Streak', value: String(s.bestStreak) },
              ],
            });
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [modeId, onComplete]);

  const submitAnswer = useCallback(() => {
    if (!input.trim() || timeLeft <= 0) return;
    const numeric = Number(input);
    setAttempts((a) => a + 1);
    if (numeric === equation.answer) {
      sfx.correct();
      const nextStreak = streak + 1;
      const mult = Math.min(4, 1 + Math.floor((nextStreak - 1) / 3));
      const base = modeId === 'expert' ? 120 : modeId === 'mixed' ? 95 : 75;
      setScore((sc) => sc + base * mult);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setSolved((n) => n + 1);
      setFeedback('ok');
      setInput('');
      setEquation(makeEquation(modeId));
    } else {
      sfx.wrong();
      setStreak(0);
      setFeedback('bad');
      setInput('');
    }
    window.setTimeout(() => setFeedback(null), 320);
  }, [equation.answer, input, modeId, streak, timeLeft]);

  const appendDigit = useCallback((d: string) => {
    sfx.hover();
    setInput((prev) => (prev.length >= 5 ? prev : prev + d));
  }, []);

  const backspace = useCallback(() => {
    setInput((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        backspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [appendDigit, backspace, submitAnswer]);

  return (
    <div className="max-w-xl w-full mx-auto flex flex-col gap-4 animate-channel-open">
      {/* Top HUD */}
      <div className="porcelain-stage px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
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

        <div className="flex items-center gap-4 text-xs sm:text-sm font-mono tabular-nums text-slate-700">
          <span
            className={`inline-flex items-center gap-1 font-bold ${
              timeLeft <= 10 ? 'text-rose-600' : 'text-sky-700'
            }`}
          >
            <Clock className="w-4 h-4" />
            {timeLeft}s
          </span>
          {streak > 1 && (
            <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
              <Flame className="w-4 h-4" />
              {streak}
            </span>
          )}
          <span className="font-bold text-slate-800">{score.toLocaleString()}</span>
        </div>
      </div>

      {/* Main Equation Display */}
      <div
        className={`porcelain-stage p-6 sm:p-8 text-center transition-colors ${
          feedback === 'ok'
            ? 'ring-3 ring-emerald-300'
            : feedback === 'bad'
            ? 'ring-3 ring-rose-300'
            : ''
        }`}
      >
        <p className="text-xs font-medium text-slate-500 mb-2">
          Solved {solved}
          <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
          Multiplier {Math.min(4, 1 + Math.floor(Math.max(0, streak) / 3))}×
        </p>

        <div className="font-mono tabular-nums text-5xl sm:text-6xl font-bold text-slate-800 tracking-tight my-3">
          {equation.text}
        </div>

        <div className="mt-4 mx-auto max-w-[220px] h-14 rounded-2xl bg-white border-2 border-sky-200 flex items-center justify-center gap-2 font-mono tabular-nums text-3xl font-bold text-sky-700 shadow-inner">
          <span>{input || '—'}</span>
          {feedback === 'ok' && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
          {feedback === 'bad' && <XCircle className="w-6 h-6 text-rose-500" />}
        </div>

        {/* Clickable tactile keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[280px] mx-auto mt-6">
          {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => appendDigit(digit)}
              className="aero-btn-secondary h-13 rounded-2xl font-mono text-xl font-bold text-slate-800 cursor-pointer"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={backspace}
            className="aero-btn-secondary h-13 rounded-2xl flex items-center justify-center text-slate-600 cursor-pointer"
            aria-label="Backspace"
          >
            <Delete className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => appendDigit('0')}
            className="aero-btn-secondary h-13 rounded-2xl font-mono text-xl font-bold text-slate-800 cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={submitAnswer}
            className="aero-btn-primary h-13 rounded-2xl text-sm font-bold cursor-pointer"
          >
            Enter
          </button>
        </div>
      </div>
    </div>
  );
}
