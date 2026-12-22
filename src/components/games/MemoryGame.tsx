import { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  Compass,
  Feather,
  Flame,
  Flower2,
  Gem,
  Moon,
  Music,
  RotateCcw,
  Shell,
  Snowflake,
  Star,
  Sun,
  Umbrella,
} from 'lucide-react';
import { GameResultPayload } from '../../types';
import { sfx } from '../../lib/audio';

interface MemoryGameProps {
  modeId: string;
  onExit: () => void;
  onComplete: (result: GameResultPayload) => void;
}

interface CardItem {
  uid: number;
  pairId: number;
  matched: boolean;
}

const SYMBOLS = [
  { id: 0, Icon: Star, color: 'text-amber-500', tint: 'from-amber-50 to-orange-50', label: 'Star' },
  { id: 1, Icon: Sun, color: 'text-orange-500', tint: 'from-yellow-50 to-amber-50', label: 'Sun' },
  { id: 2, Icon: Moon, color: 'text-indigo-500', tint: 'from-indigo-50 to-blue-50', label: 'Moon' },
  { id: 3, Icon: Gem, color: 'text-cyan-600', tint: 'from-cyan-50 to-sky-50', label: 'Gem' },
  { id: 4, Icon: Snowflake, color: 'text-sky-500', tint: 'from-sky-50 to-blue-50', label: 'Snowflake' },
  { id: 5, Icon: Flower2, color: 'text-rose-500', tint: 'from-rose-50 to-pink-50', label: 'Flower' },
  { id: 6, Icon: Music, color: 'text-violet-500', tint: 'from-violet-50 to-purple-50', label: 'Music' },
  { id: 7, Icon: Feather, color: 'text-emerald-600', tint: 'from-emerald-50 to-teal-50', label: 'Feather' },
  { id: 8, Icon: Compass, color: 'text-blue-600', tint: 'from-blue-50 to-sky-50', label: 'Compass' },
  { id: 9, Icon: Anchor, color: 'text-slate-600', tint: 'from-slate-100 to-sky-50', label: 'Anchor' },
  { id: 10, Icon: Shell, color: 'text-pink-500', tint: 'from-pink-50 to-rose-50', label: 'Shell' },
  { id: 11, Icon: Umbrella, color: 'text-teal-600', tint: 'from-teal-50 to-cyan-50', label: 'Umbrella' },
];

function getBoardConfig(modeId: string): { pairs: number; colsClass: string; label: string } {
  if (modeId === 'easy') return { pairs: 6, colsClass: 'grid-cols-3 sm:grid-cols-4', label: '4×3 · 6 Pairs' };
  if (modeId === 'challenge') return { pairs: 12, colsClass: 'grid-cols-4 sm:grid-cols-6', label: '6×4 · 12 Pairs' };
  return { pairs: 8, colsClass: 'grid-cols-4', label: '4×4 · 8 Pairs' };
}

function buildDeck(pairs: number): CardItem[] {
  const deck: CardItem[] = [];
  let uid = 0;
  for (let p = 0; p < pairs; p += 1) {
    deck.push({ uid: uid++, pairId: p, matched: false });
    deck.push({ uid: uid++, pairId: p, matched: false });
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function MemoryGame({ modeId, onExit, onComplete }: MemoryGameProps) {
  const config = getBoardConfig(modeId);
  const [cards, setCards] = useState<CardItem[]>(() => buildDeck(config.pairs));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bonusPoints, setBonusPoints] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const finishedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const mismatchTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    timerRef.current = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mismatchTimeoutRef.current) window.clearTimeout(mismatchTimeoutRef.current);
    };
  }, []);

  const resetBoard = () => {
    sfx.click();
    if (mismatchTimeoutRef.current) window.clearTimeout(mismatchTimeoutRef.current);
    finishedRef.current = false;
    setCards(buildDeck(config.pairs));
    setFlipped([]);
    setLocked(false);
    setMoves(0);
    setStreak(0);
    setBonusPoints(0);
    setElapsed(0);
  };

  const handleFlip = (index: number) => {
    if (locked) return;
    if (flipped.includes(index) || cards[index].matched) return;

    sfx.flip();
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length < 2) return;

    const [a, b] = nextFlipped;
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (cards[a].pairId === cards[b].pairId) {
      sfx.match();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const nextBonus = bonusPoints + (nextStreak > 1 ? (nextStreak - 1) * 45 : 0);
      setBonusPoints(nextBonus);

      const updated = cards.map((card, i) =>
        i === a || i === b ? { ...card, matched: true } : card
      );
      setCards(updated);
      setFlipped([]);

      if (updated.every((c) => c.matched) && !finishedRef.current) {
        finishedRef.current = true;
        if (timerRef.current) window.clearInterval(timerRef.current);
        const parMoves = config.pairs * 2;
        const efficiency = Math.max(0, (parMoves * 2 - nextMoves) * 28);
        const timeBonus = Math.max(0, (config.pairs * 12 - elapsed) * 6);
        const finalScore = Math.max(
          150,
          config.pairs * 90 + efficiency + timeBonus + nextBonus
        );
        window.setTimeout(() => {
          onComplete({
            gameId: 'memory',
            mode: config.label,
            score: finalScore,
            metricLabel: `${nextMoves} moves · ${elapsed}s`,
            xpEarned: Math.round(finalScore / 10) + 25,
            stats: [
              { label: 'Pairs', value: String(config.pairs) },
              { label: 'Moves', value: String(nextMoves) },
              { label: 'Time', value: `${elapsed}s` },
            ],
          });
        }, 380);
      }
    } else {
      setLocked(true);
      setStreak(0);
      mismatchTimeoutRef.current = window.setTimeout(() => {
        setFlipped([]);
        setLocked(false);
      }, 720);
    }
  };

  const matchedCount = cards.filter((c) => c.matched).length / 2;

  return (
    <div className="max-w-3xl w-full mx-auto flex flex-col gap-4 animate-channel-open">
      {/* Top HUD */}
      <div className="porcelain-stage px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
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
          <button
            type="button"
            onClick={resetBoard}
            className="aero-btn-secondary w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            aria-label="Restart board"
            title="Restart board"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-4 sm:gap-5 text-xs sm:text-sm font-mono tabular-nums text-slate-700">
          <span>
            <strong className="text-sky-700">{matchedCount}</strong>/{config.pairs} pairs
          </span>
          <span>
            Moves <strong>{moves}</strong>
          </span>
          {streak > 1 && (
            <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
              <Flame className="w-4 h-4" />
              {streak}x
            </span>
          )}
          <span className="text-slate-500">{elapsed}s</span>
        </div>
      </div>

      {/* Porcelain Card Grid */}
      <div className="porcelain-stage p-4 sm:p-6">
        <div className={`grid ${config.colsClass} gap-3`}>
          {cards.map((card, idx) => {
            const isFaceUp = card.matched || flipped.includes(idx);
            const sym = SYMBOLS[card.pairId];
            const Icon = sym.Icon;

            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(idx)}
                aria-label={isFaceUp ? sym.label : `Hidden card ${idx + 1}`}
                className={`relative aspect-square rounded-2xl border-2 transition-all duration-200 flex items-center justify-center cursor-pointer select-none min-h-[64px] ${
                  card.matched
                    ? `bg-gradient-to-b ${sym.tint} border-emerald-300 shadow-inner scale-[0.98]`
                    : isFaceUp
                    ? `bg-gradient-to-b ${sym.tint} border-sky-400 shadow-[0_0_0_3px_rgba(56,189,248,0.22)] scale-[1.02]`
                    : 'bg-gradient-to-b from-sky-100 via-white to-sky-50 border-slate-200 hover:border-sky-400 hover:-translate-y-0.5 shadow-sm glass-sheen'
                }`}
              >
                {isFaceUp ? (
                  <Icon className={`w-8 h-8 sm:w-10 sm:h-10 ${sym.color} drop-shadow-sm`} />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-gradient-to-b from-sky-300 to-sky-500/80 opacity-65 ring-2 ring-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
