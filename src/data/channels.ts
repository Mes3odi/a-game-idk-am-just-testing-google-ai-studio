import { BadgeDef, ChannelDef, PlayerProfile } from '../types';
import { AvatarColor, GameId } from '../config/validation';

export const CHANNELS: ChannelDef[] = [
  {
    id: 'trivia',
    title: 'Trivia Splash',
    subtitle: 'Quiz · 10 Questions',
    description: 'Test your knowledge across science, geography, history, arts, and nature with streaks and explanations.',
    rules: [
      'Pick a category or play the Random Mix of 10 questions.',
      'Build consecutive correct streaks for extra bonus points.',
      'Timed mode rewards faster answers; keys 1–4 select choices.',
    ],
    accentHex: '#0ea5e9',
    imageUrl: '/src/assets/images/channel_trivia_splash_1797956903902.jpg',
    isGame: true,
    modes: [
      { id: 'mix-relaxed', label: 'Mix · Relaxed', detail: 'All topics, no timer' },
      { id: 'mix-timed', label: 'Mix · Timed', detail: '15s per question' },
      { id: 'science', label: 'Science', detail: '10 science picks' },
      { id: 'geography', label: 'Geography', detail: 'World capitals & landmarks' },
      { id: 'history', label: 'History & Tech', detail: 'Inventors & milestones' },
      { id: 'arts', label: 'Arts & Media', detail: 'Music, books & film' },
    ],
  },
  {
    id: 'memory',
    title: 'Memory Pairs',
    subtitle: 'Cards · Match Emblems',
    description: 'Flip glossy porcelain tiles to uncover matching emblem pairs with fewer moves and steady streaks.',
    rules: [
      'Flip two tiles at a time to locate matching pairs.',
      'Consecutive matches build your streak multiplier.',
      'Finish with fewer moves and faster time for top scores.',
    ],
    accentHex: '#06b6d4',
    imageUrl: '/src/assets/images/channel_memory_pairs_1797956905204.jpg',
    isGame: true,
    modes: [
      { id: 'easy', label: '4×3 · 6 Pairs', detail: 'Warm-up board' },
      { id: 'standard', label: '4×4 · 8 Pairs', detail: 'Classic balance' },
      { id: 'challenge', label: '6×4 · 12 Pairs', detail: 'Full tray challenge' },
    ],
  },
  {
    id: 'math',
    title: 'Speed Math',
    subtitle: 'Sprint · 60 Seconds',
    description: 'Race a crisp 60-second clock solving quick mental arithmetic problems with escalating streak bonuses.',
    rules: [
      'Solve as many equations as you can before 60s runs out.',
      'Type digits on your keyboard or tap the glass keypad.',
      'Every correct answer in a row raises your bonus multiplier.',
    ],
    accentHex: '#2563eb',
    imageUrl: '/src/assets/images/channel_speed_math_1797956906546.jpg',
    imageScaleClass: 'scale-[1.24]',
    isGame: true,
    modes: [
      { id: 'addsub', label: 'Add & Subtract', detail: 'Breezy warm-up' },
      { id: 'mixed', label: 'Mixed Ops', detail: 'Includes multiply' },
      { id: 'expert', label: 'Expert Blitz', detail: 'Bigger numbers & divide' },
    ],
  },
  {
    id: 'scramble',
    title: 'Word Scramble',
    subtitle: 'Puzzle · 8 Words',
    description: 'Rearrange glazed letter tiles to spell themed words before moving on, with helpful hints on standby.',
    rules: [
      'Tap letter tiles or type directly to spell the hidden word.',
      'Use Shuffle to re-order tiles or Reveal Letter for a hint.',
      'Solve 8 words cleanly for a high streak score.',
    ],
    accentHex: '#f59e0b',
    imageUrl: '/src/assets/images/channel_word_scramble_1797956904418.jpg',
    isGame: true,
    modes: [
      { id: 'mix', label: 'Mixed Themes', detail: '8 varied words' },
      { id: 'animals', label: 'Animals', detail: 'Wildlife vocabulary' },
      { id: 'space', label: 'Space', detail: 'Stars & cosmos' },
      { id: 'travel', label: 'Travel', detail: 'World & adventure' },
    ],
  },
  {
    id: 'reflex',
    title: 'Reflex Pulse',
    subtitle: 'Timing · 5 Rounds',
    description: 'Wait for the rippling aqua ring to flash emerald, then tap or hit Space as quickly as you can.',
    rules: [
      'Click inside the disc or press Space only when it turns Go!',
      'Tapping early triggers a gentle false-start retry.',
      'Your lower 5-round average (in ms) becomes your best record.',
    ],
    accentHex: '#0891b2',
    imageUrl: '/src/assets/images/channel_reflex_pulse_1797956905562.jpg',
    isGame: true,
    isLowerBetter: true,
    modes: [
      { id: 'standard', label: '5 Rounds', detail: 'Balanced average' },
      { id: 'quick', label: '3 Rounds', detail: 'Quick calibration' },
    ],
  },
  {
    id: 'echo',
    title: 'Color Echo',
    subtitle: 'Memory · Melodic Pads',
    description: 'Watch and listen to glowing pentatonic chimes, then repeat the growing pattern step by step.',
    rules: [
      'Each round adds one more chime to the sequence.',
      'Tap the four pads or press keys 1–4 to replay the tune.',
      'Zen mode allows one extra retry before the run ends.',
    ],
    accentHex: '#6366f1',
    isGame: true,
    modes: [
      { id: 'classic', label: 'Classic', detail: '1 miss ends the run' },
      { id: 'zen', label: 'Zen Retry', detail: '2 tries per run' },
    ],
  },
  {
    id: 'trophies',
    title: 'Trophy Case',
    subtitle: 'Badges · Match History',
    description: 'Inspect unlocked milestones, level progress, personal records, and your latest completed runs.',
    rules: [],
    accentHex: '#f59e0b',
    isGame: false,
  },
  {
    id: 'leaderboard',
    title: 'Global Board',
    subtitle: 'Rankings · Cloud Sync',
    description: 'Compare your account’s best scores against players across every game channel.',
    rules: [],
    accentHex: '#0284c7',
    isGame: false,
  },
];

export const GAME_LABELS: Record<GameId, string> = {
  trivia: 'Trivia Splash',
  memory: 'Memory Pairs',
  math: 'Speed Math',
  scramble: 'Word Scramble',
  reflex: 'Reflex Pulse',
  echo: 'Color Echo',
};

export const AVATAR_COLOR_STYLES: Record<AvatarColor, { bg: string; ring: string; label: string }> = {
  sky: {
    bg: 'from-[#68d2ff] via-[#1aa7f2] to-[#0369a1]',
    ring: 'ring-sky-300',
    label: 'Sky',
  },
  aqua: {
    bg: 'from-[#67e8f9] via-[#06b6d4] to-[#0e7490]',
    ring: 'ring-cyan-300',
    label: 'Aqua',
  },
  emerald: {
    bg: 'from-[#6ee7b7] via-[#10b981] to-[#047857]',
    ring: 'ring-emerald-300',
    label: 'Mint',
  },
  amber: {
    bg: 'from-[#fcd34d] via-[#f59e0b] to-[#b45309]',
    ring: 'ring-amber-300',
    label: 'Sun',
  },
  rose: {
    bg: 'from-[#fda4af] via-[#f43f5e] to-[#be123c]',
    ring: 'ring-rose-300',
    label: 'Coral',
  },
  indigo: {
    bg: 'from-[#a5b4fc] via-[#6366f1] to-[#4338ca]',
    ring: 'ring-indigo-300',
    label: 'Iris',
  },
};

export const BADGES: BadgeDef[] = [
  { id: 'first_play', title: 'First Launch', description: 'Complete any game channel once.', icon: 'star', color: 'sky' },
  { id: 'five_games', title: 'Regular Guest', description: 'Finish 5 total matches across channels.', icon: 'compass', color: 'aqua' },
  { id: 'twenty_games', title: 'Living Room Legend', description: 'Finish 20 total matches.', icon: 'crown', color: 'amber' },
  { id: 'all_channels', title: 'Channel Surfer', description: 'Record a score in all 6 games.', icon: 'layers', color: 'indigo' },
  { id: 'trivia_ace', title: 'Quiz Maestro', description: 'Score 900+ points in Trivia Splash.', icon: 'brain', color: 'sky' },
  { id: 'trivia_perfect', title: 'Flawless Splash', description: 'Answer all 10 trivia questions right.', icon: 'sparkles', color: 'emerald' },
  { id: 'memory_sharp', title: 'Clear Recall', description: 'Score 800+ points in Memory Pairs.', icon: 'award', color: 'aqua' },
  { id: 'math_sprinter', title: 'Quick Calculator', description: 'Score 1,200+ points in Speed Math.', icon: 'zap', color: 'indigo' },
  { id: 'word_smith', title: 'Ceramic Speller', description: 'Score 900+ points in Word Scramble.', icon: 'flame', color: 'amber' },
  { id: 'reflex_flash', title: 'Swift Pulse', description: 'Average under 260 ms in Reflex Pulse.', icon: 'clock', color: 'emerald' },
  { id: 'echo_virtuoso', title: 'Melodic Mind', description: 'Reach level 8+ in Color Echo.', icon: 'music', color: 'rose' },
  { id: 'level_5', title: 'Rising Star', description: 'Earn 1,000+ total XP.', icon: 'trophy', color: 'amber' },
];

export function formatScore(gameId: GameId, score: number | undefined): string {
  if (score === undefined || !Number.isFinite(score)) return '—';
  if (gameId === 'reflex') return `${Math.round(score)} ms`;
  return score.toLocaleString();
}

export function evaluateNewBadges(
  profile: PlayerProfile,
  gameId: GameId,
  score: number,
  extraBadges: string[] = []
): string[] {
  const owned = new Set(profile.unlockedBadges);
  const newlyUnlocked: string[] = [];

  const grant = (id: string) => {
    if (!owned.has(id)) {
      owned.add(id);
      newlyUnlocked.push(id);
    }
  };

  if (profile.gamesPlayed >= 1) grant('first_play');
  if (profile.gamesPlayed >= 5) grant('five_games');
  if (profile.gamesPlayed >= 20) grant('twenty_games');
  if (profile.totalXp >= 1000) grant('level_5');

  const playedAll = (['trivia', 'memory', 'math', 'scramble', 'reflex', 'echo'] as GameId[]).every(
    (gid) => profile.bestScores[gid] !== undefined
  );
  if (playedAll) grant('all_channels');

  if (gameId === 'trivia' && score >= 900) grant('trivia_ace');
  if (gameId === 'memory' && score >= 800) grant('memory_sharp');
  if (gameId === 'math' && score >= 1200) grant('math_sprinter');
  if (gameId === 'scramble' && score >= 900) grant('word_smith');
  if (gameId === 'reflex' && score > 0 && score <= 260) grant('reflex_flash');

  for (const extra of extraBadges) {
    grant(extra);
  }

  return newlyUnlocked;
}
