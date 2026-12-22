import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, HelpCircle, Shuffle, SkipForward, Trash2 } from 'lucide-react';
import { WORD_BANK, WordPuzzle } from '../../data/wordBank';
import { GameResultPayload } from '../../types';
import { sfx } from '../../lib/audio';

interface WordScrambleGameProps {
  modeId: string;
  onExit: () => void;
  onComplete: (result: GameResultPayload) => void;
}

const TOTAL_WORDS = 8;

interface LetterTile {
  id: number;
  char: string;
  used: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function scrambleWord(word: string): LetterTile[] {
  const chars = word.split('');
  let mixed = shuffle(chars);
  let guard = 0;
  while (mixed.join('') === word && word.length > 1 && guard < 8) {
    mixed = shuffle(chars);
    guard += 1;
  }
  return mixed.map((char, id) => ({ id, char, used: false }));
}

export function WordScrambleGame({ modeId, onExit, onComplete }: WordScrambleGameProps) {
  const puzzles = useMemo<WordPuzzle[]>(() => {
    const pool =
      modeId === 'animals' || modeId === 'space' || modeId === 'travel'
        ? WORD_BANK.filter((w) => w.theme === modeId)
        : WORD_BANK;
    return shuffle(pool).slice(0, TOTAL_WORDS);
  }, [modeId]);

  const [index, setIndex] = useState(0);
  const [tiles, setTiles] = useState<LetterTile[]>(() => scrambleWord(puzzles[0].word));
  const [pickedIds, setPickedIds] = useState<number[]>([]);
  const [hintLevel, setHintLevel] = useState(0);
  const [score, setScore] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [status, setStatus] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const finishedRef = useRef(false);

  const current = puzzles[index];
  const currentGuess = pickedIds.map((id) => tiles.find((t) => t.id === id)?.char || '').join('');

  const advance = useCallback(
    (nextScore: number, nextSolved: number, nextStreak: number) => {
      if (index + 1 >= puzzles.length) {
        if (finishedRef.current) return;
        finishedRef.current = true;
        const modeLabel =
          modeId === 'animals'
            ? 'Animals'
            : modeId === 'space'
            ? 'Space'
            : modeId === 'travel'
            ? 'Travel'
            : 'Mixed Themes';
        onComplete({
          gameId: 'scramble',
          mode: modeLabel,
          score: nextScore,
          metricLabel: `${nextSolved}/${puzzles.length} solved`,
          xpEarned: Math.round(nextScore / 9) + nextSolved * 10,
          stats: [
            { label: 'Solved', value: `${nextSolved}/${puzzles.length}` },
            { label: 'Score', value: nextScore.toLocaleString() },
            { label: 'Final Streak', value: String(nextStreak) },
          ],
        });
        return;
      }
      const nextIdx = index + 1;
      setIndex(nextIdx);
      setTiles(scrambleWord(puzzles[nextIdx].word));
      setPickedIds([]);
      setHintLevel(0);
      setStatus('idle');
    },
    [index, modeId, onComplete, puzzles]
  );

  const checkWord = useCallback(
    (guessIds: number[]) => {
      const word = guessIds.map((id) => tiles.find((t) => t.id === id)?.char || '').join('');
      if (word.length !== current.word.length) return;
      if (word === current.word) {
        sfx.correct();
        setStatus('ok');
        const nextStreak = streak + 1;
        const gained = Math.max(60, 140 - hintLevel * 30 + Math.min(nextStreak - 1, 4) * 20);
        const nextScore = score + gained;
        const nextSolved = solvedCount + 1;
        setScore(nextScore);
        setSolvedCount(nextSolved);
        setStreak(nextStreak);
        window.setTimeout(() => advance(nextScore, nextSolved, nextStreak), 520);
      } else {
        sfx.wrong();
        setStatus('wrong');
        setStreak(0);
        window.setTimeout(() => {
          setPickedIds([]);
          setTiles((prev) => prev.map((t) => ({ ...t, used: false })));
          setStatus('idle');
        }, 420);
      }
    },
    [advance, current.word, hintLevel, score, solvedCount, streak, tiles]
  );

  const pickTile = useCallback(
    (id: number) => {
      if (status !== 'idle') return;
      const tile = tiles.find((t) => t.id === id);
      if (!tile || tile.used) return;
      sfx.flip();
      const nextPicked = [...pickedIds, id];
      setPickedIds(nextPicked);
      setTiles((prev) => prev.map((t) => (t.id === id ? { ...t, used: true } : t)));
      if (nextPicked.length === current.word.length) {
        checkWord(nextPicked);
      }
    },
    [checkWord, current.word.length, pickedIds, status, tiles]
  );

  const removeLast = useCallback(() => {
    if (status !== 'idle' || pickedIds.length === 0) return;
    const lastId = pickedIds[pickedIds.length - 1];
    setPickedIds((prev) => prev.slice(0, -1));
    setTiles((prev) => prev.map((t) => (t.id === lastId ? { ...t, used: false } : t)));
  }, [pickedIds, status]);

  const clearGuess = () => {
    if (status !== 'idle') return;
    sfx.click();
    setPickedIds([]);
    setTiles((prev) => prev.map((t) => ({ ...t, used: false })));
  };

  const handleShuffle = () => {
    if (status !== 'idle') return;
    sfx.click();
    setTiles((prev) => shuffle(prev));
  };

  const handleHint = () => {
    if (hintLevel >= 2 || status !== 'idle') return;
    sfx.ready();
    setHintLevel((h) => h + 1);
  };

  const handleSkip = () => {
    if (status !== 'idle') return;
    sfx.back();
    setStreak(0);
    advance(score, solvedCount, 0);
  };

  // Keyboard support for typing letters directly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status !== 'idle') return;
      if (e.key === 'Backspace') {
        removeLast();
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key)) {
        const ch = e.key.toUpperCase();
        const available = tiles.find((t) => !t.used && t.char === ch);
        if (available) pickTile(available.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pickTile, removeLast, status, tiles]);

  return (
    <div className="max-w-2xl w-full mx-auto flex flex-col gap-4 animate-channel-open">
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
          <span>
            Word <strong>{index + 1}</strong>/{puzzles.length}
          </span>
          <span className="font-bold text-amber-600">{score.toLocaleString()}</span>
        </div>
      </div>

      {/* Main Puzzle Stage */}
      <div className="porcelain-stage p-6 sm:p-8 flex flex-col items-center gap-6 text-center">
        <div>
          <p className="text-xs font-medium text-amber-700 capitalize mb-1">
            Theme · {current.theme}
          </p>
          <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto">
            {current.hint}
          </p>
          {hintLevel >= 1 && (
            <p className="text-xs text-sky-700 font-medium mt-2 animate-soft-pop">
              Starts with <strong>{current.word[0]}</strong>
              {hintLevel >= 2 && (
                <>
                  <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                  Ends with <strong>{current.word[current.word.length - 1]}</strong>
                </>
              )}
            </p>
          )}
        </div>

        {/* Answer slots */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {current.word.split('').map((_, slotIdx) => {
            const ch = currentGuess[slotIdx];
            return (
              <div
                key={slotIdx}
                className={`w-11 h-12 sm:w-12 sm:h-14 rounded-2xl border-2 flex items-center justify-center font-display text-xl sm:text-2xl font-bold transition-all ${
                  status === 'ok'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                    : status === 'wrong'
                    ? 'bg-rose-50 border-rose-400 text-rose-800'
                    : ch
                    ? 'bg-white border-sky-400 text-slate-800 shadow-sm'
                    : 'bg-slate-100/80 border-slate-200 text-transparent'
                }`}
              >
                {ch || '_'}
              </div>
            );
          })}
          {status === 'ok' && <CheckCircle2 className="w-6 h-6 text-emerald-500 ml-1" />}
        </div>

        {/* Scrambled ceramic letter tiles */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {tiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              disabled={tile.used || status !== 'idle'}
              onClick={() => pickTile(tile.id)}
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl font-display text-xl font-bold transition-all cursor-pointer ${
                tile.used
                  ? 'bg-slate-100 border border-slate-200 text-slate-300 scale-95 cursor-default'
                  : 'aero-btn-secondary text-slate-800 hover:text-sky-700'
              }`}
            >
              {tile.char}
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 border-t border-slate-200/80 w-full">
          <button
            type="button"
            onClick={clearGuess}
            className="aero-btn-secondary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            className="aero-btn-secondary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={handleHint}
            disabled={hintLevel >= 2}
            className="aero-btn-secondary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {hintLevel === 0 ? 'Hint' : hintLevel === 1 ? 'Extra Hint' : 'Hints Used'}
          </button>
          <button
            type="button"
            onClick={handleSkip}
            className="aero-btn-secondary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
