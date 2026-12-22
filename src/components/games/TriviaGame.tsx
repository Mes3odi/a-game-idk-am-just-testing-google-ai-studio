import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Flame, XCircle } from 'lucide-react';
import { TRIVIA_BANK, TriviaQuestion } from '../../data/triviaBank';
import { GameResultPayload } from '../../types';
import { sfx } from '../../lib/audio';

interface TriviaGameProps {
  modeId: string;
  onExit: () => void;
  onComplete: (result: GameResultPayload) => void;
}

const TOTAL_QUESTIONS = 10;
const TIMED_SECONDS = 15;

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const CATEGORY_LABELS: Record<string, string> = {
  science: 'Science',
  geography: 'Geography',
  history: 'History & Tech',
  arts: 'Arts & Media',
  nature: 'Nature',
};

export function TriviaGame({ modeId, onExit, onComplete }: TriviaGameProps) {
  const isTimed = modeId === 'mix-timed';

  const questions = useMemo<TriviaQuestion[]>(() => {
    let pool = TRIVIA_BANK;
    if (modeId === 'science' || modeId === 'geography' || modeId === 'history' || modeId === 'arts') {
      pool = TRIVIA_BANK.filter((q) => q.category === modeId);
    }
    return shuffle(pool).slice(0, Math.min(TOTAL_QUESTIONS, pool.length));
  }, [modeId]);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIMED_SECONDS);
  const [answers, setAnswers] = useState<
    { prompt: string; userValue: string; correctValue: string; ok: boolean; note: string }[]
  >([]);
  const finishedRef = useRef(false);

  const current = questions[index];
  const answered = selected !== null || timedOut;

  const commitAnswer = useCallback(
    (choiceIdx: number | null) => {
      if (answered || !current) return;
      const isRight = choiceIdx !== null && choiceIdx === current.answerIndex;
      if (choiceIdx === null) {
        setTimedOut(true);
        sfx.wrong();
      } else {
        setSelected(choiceIdx);
        if (isRight) {
          sfx.correct();
        } else {
          sfx.wrong();
        }
      }

      if (isRight) {
        const nextStreak = streak + 1;
        const speedBonus = isTimed ? Math.max(0, timeLeft * 4) : 0;
        const earned = 100 + Math.min(nextStreak - 1, 5) * 20 + speedBonus;
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        setCorrectCount((c) => c + 1);
        setScore((s) => s + earned);
      } else {
        setStreak(0);
      }

      setAnswers((prev) => [
        ...prev,
        {
          prompt: current.question,
          userValue: choiceIdx === null ? 'Time expired' : current.options[choiceIdx],
          correctValue: current.options[current.answerIndex],
          ok: isRight,
          note: current.explanation,
        },
      ]);
    },
    [answered, current, isTimed, streak, timeLeft]
  );

  // Per-question countdown for Timed mode
  useEffect(() => {
    if (!isTimed || answered) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          commitAnswer(null);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimed, answered, index, commitAnswer]);

  const handleNext = useCallback(() => {
    if (!answered) return;
    if (index + 1 >= questions.length) {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const modeName =
        modeId === 'mix-timed'
          ? 'Mix · Timed'
          : modeId === 'mix-relaxed'
          ? 'Mix · Relaxed'
          : CATEGORY_LABELS[modeId] || 'Standard';
      const xpEarned = Math.round(score / 8) + correctCount * 10;
      const extraBadges = correctCount === questions.length ? ['trivia_perfect'] : [];
      onComplete({
        gameId: 'trivia',
        mode: modeName,
        score,
        metricLabel: `${correctCount}/${questions.length} correct · Best streak ${bestStreak}`,
        xpEarned,
        extraBadges,
        stats: [
          { label: 'Correct', value: `${correctCount}/${questions.length}` },
          { label: 'Accuracy', value: `${Math.round((correctCount / questions.length) * 100)}%` },
          { label: 'Best Streak', value: String(bestStreak) },
        ],
        reviewItems: answers,
      });
      return;
    }
    sfx.click();
    setIndex((i) => i + 1);
    setSelected(null);
    setTimedOut(false);
    setTimeLeft(TIMED_SECONDS);
  }, [answered, answers, bestStreak, correctCount, index, modeId, onComplete, questions.length, score]);

  // Keyboard shortcuts 1-4 to pick, Enter/Space to advance
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        commitAnswer(Number(e.key) - 1);
      } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, commitAnswer, handleNext]);

  if (!current) return null;

  return (
    <div className="max-w-3xl w-full mx-auto flex flex-col gap-4 animate-channel-open">
      {/* Unobtrusive Top HUD */}
      <div className="porcelain-stage px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            sfx.back();
            onExit();
          }}
          className="aero-btn-secondary px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Menu
        </button>

        <div className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-mono tabular-nums text-slate-700">
          <span>
            <span className="text-slate-400 mr-1">Q</span>
            <strong>{index + 1}</strong>/{questions.length}
          </span>
          {streak > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
              <Flame className="w-4 h-4" />
              {streak}
            </span>
          )}
          {isTimed && (
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                timeLeft <= 5 ? 'text-rose-600' : 'text-sky-700'
              }`}
            >
              <Clock className="w-4 h-4" />
              {timeLeft}s
            </span>
          )}
          <span className="font-bold text-sky-700">{score.toLocaleString()}</span>
        </div>
      </div>

      {/* Progress track */}
      <div className="h-2 w-full rounded-full bg-white/80 border border-slate-200/80 overflow-hidden shadow-inner">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-500 transition-all duration-300"
          style={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="porcelain-stage p-6 sm:p-8 flex flex-col gap-6">
        <div>
          <p className="text-xs font-medium text-sky-600 mb-2">
            {CATEGORY_LABELS[current.category] || current.category}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 leading-snug">
            {current.question}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.options.map((opt, idx) => {
            const isCorrect = idx === current.answerIndex;
            const isPicked = idx === selected;

            let classes =
              'bg-white border-slate-200 text-slate-800 hover:border-sky-400 hover:bg-sky-50/60';
            if (answered) {
              if (isCorrect) {
                classes = 'bg-emerald-50 border-emerald-400 text-emerald-900 ring-2 ring-emerald-200';
              } else if (isPicked) {
                classes = 'bg-rose-50 border-rose-400 text-rose-900';
              } else {
                classes = 'bg-slate-50 border-slate-200 text-slate-400';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => commitAnswer(idx)}
                className={`text-left px-4 py-3.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 min-h-[56px] cursor-pointer disabled:cursor-default ${classes}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-xs font-mono font-semibold text-slate-600 flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-sm sm:text-base font-medium leading-snug">{opt}</span>
                </div>
                {answered && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                {answered && isPicked && !isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate feedback & explanation */}
        {answered && (
          <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-soft-pop">
            <div className="text-sm text-slate-600 leading-relaxed">
              <span
                className={`font-semibold mr-2 ${
                  selected === current.answerIndex ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {timedOut
                  ? 'Time expired.'
                  : selected === current.answerIndex
                  ? 'Correct!'
                  : 'Not quite.'}
              </span>
              {current.explanation}
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="aero-btn-primary px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {index + 1 >= questions.length ? 'See Results' : 'Next Question'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
