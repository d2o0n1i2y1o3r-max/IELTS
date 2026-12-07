'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Gamepad2,
  Compass,
  Puzzle,
  Sparkles,
  Zap,
  Trophy,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Lock,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { awardLearnXp, readLocalProgressSafe } from '@/lib/learn-xp';

type GameTab = 'maze' | 'puzzle' | 'match' | 'blitz';

interface MazeGateQuiz {
  question: string;
  options: string[];
  answer: string;
  explain: string;
}

const MAZE_LEVELS = [
  {
    name: '1-Bosqich: 5+ Kalitli IELTS Labirinti (Oson)',
    grid: [
      'S..#C..K.',
      '##.#.##.#',
      'K.......C',
      '.###.###.',
      '.C.K#K...',
      '###.#.##.',
      '..K...K#.',
      '.#####.#.',
      '....C...E',
    ],
  },
  {
    name: '2-Bosqich: Akademik Labirint (O‘rta)',
    grid: [
      'S.#..C.K.',
      '.##.#.#.#',
      'K...K.#..',
      '###.#.###',
      'C..K#..K.',
      '.####.##.',
      '..K...K..',
      '.##.###.#',
      '....C...E',
    ],
  },
  {
    name: '3-Bosqich: Band 9.0 Labirint (Qiyin)',
    grid: [
      'S..#..K.#',
      '.#.#.##.#',
      'K....#..K',
      '.###.#.##',
      '..K..#.C.',
      '##.#.###.',
      '.K.#...K.',
      '.#.###.##',
      '...K....E',
    ],
  },
];

const GATE_QUESTIONS: MazeGateQuiz[] = [
  {
    question: '"Important" so‘zining Band 8.0+ akademik sinonimi qaysi?',
    options: ['Paramount', 'Casual', 'Tiny', 'Simple'],
    answer: 'Paramount',
    explain: 'Paramount = eng muhim / hal qiluvchi (Band 8+ akademik sinonim).',
  },
  {
    question: '"Despite _____ hard, he missed the bus." To‘g‘ri shaklni tanlang:',
    options: ['running', 'he ran', 'to run', 'of running'],
    answer: 'running',
    explain: 'Despite dan keyin gerund (V-ing) yoki ot keladi.',
  },
  {
    question: '"Mitigate" fe‘lining ma‘nosi nima?',
    options: ['Yumshatmoq / kamaytirmoq', 'Ko‘paytirmoq', 'Yashirmoq', 'Qat‘iy taqiqlamoq'],
    answer: 'Yumshatmoq / kamaytirmoq',
    explain: 'Mitigate the impact = salbiy ta‘sirni yumshatmoq.',
  },
  {
    question: '"Not only _____ the essay well, but he also gave examples."',
    options: ['did he write', 'he wrote', 'wrote he', 'was he write'],
    answer: 'did he write',
    explain: 'Not only boshida kelsa inversiya: did he write.',
  },
  {
    question: 'Qaysi ibora Writing Task 2 da xulosa uchun mos?',
    options: ['In conclusion,', 'At last time,', 'Finishly,', 'On the end,'],
    answer: 'In conclusion,',
    explain: 'Akademik xulosa uchun "In conclusion," yoki "To conclude," ishlatiladi.',
  },
  {
    question: '"Exacerbate" so‘zining ma‘nosi nima?',
    options: ['Yanada og‘irlashtirmoq', 'Yaxshilamoq', 'Tuzatmoq', 'Tekshirmoq'],
    answer: 'Yanada og‘irlashtirmoq',
    explain: 'Exacerbate the problem = muammoni yanada kuchaytirmoq.',
  },
  {
    question: 'Task 1 grafik tasvirida "keskin o‘sish" qanday aytiladi?',
    options: ['a sharp surge', 'a gentle sleep', 'a slow bottom', 'a flat walk'],
    answer: 'a sharp surge',
    explain: 'A sharp surge / dramatic rise = keskin o‘sish.',
  },
];

interface PuzzleItem {
  id: string;
  hint: string;
  answer: string;
  mode: 'word' | 'sentence';
}

const PUZZLE_ITEMS: PuzzleItem[] = [
  { id: 'p1', hint: 'Barqaror rivojlanish (IELTS Writing Task 2 kalit so‘zi)', answer: 'SUSTAINABLE', mode: 'word' },
  { id: 'p2', hint: 'Mantiqiy bog‘liqlik va izchillik (IELTS mezoni)', answer: 'COHERENCE', mode: 'word' },
  { id: 'p3', hint: 'Ta‘sirni yumshatmoq / kamaytirmoq', answer: 'MITIGATE', mode: 'word' },
  { id: 'p4', hint: 'Keng tarqalgan / hamma joyda mavjud', answer: 'UBIQUITOUS', mode: 'word' },
  { id: 'p5', hint: 'IELTS Task 2 akademik gapni to‘g‘ri tartibda tuzing:', answer: 'Education plays a crucial role in society', mode: 'sentence' },
  { id: 'p6', hint: 'Band 8.0 bog‘lovchili gapni yig‘ing:', answer: 'Although technology brings benefits it poses risks', mode: 'sentence' },
  { id: 'p7', hint: 'Inversiya (Band 8.5 grammatika) gapini tuzing:', answer: 'Not only did she pass but she excelled', mode: 'sentence' },
  { id: 'p8', hint: 'Muhim muammoni hal qilish haqida gap:', answer: 'Governments should invest heavily in public transport', mode: 'sentence' },
];

const SYNONYM_PAIRS = [
  { id: '1', basic: 'Important', academic: 'Paramount' },
  { id: '2', basic: 'Reduce', academic: 'Mitigate' },
  { id: '3', basic: 'Show', academic: 'Illustrate' },
  { id: '4', basic: 'Big', academic: 'Substantial' },
  { id: '5', basic: 'Fast', academic: 'Rapid' },
  { id: '6', basic: 'Problem', academic: 'Dilemma' },
];

const BLITZ_QUESTIONS = [
  { q: 'She is keen _____ learning academic vocabulary.', opts: ['on', 'at', 'with', 'for'], a: 'on' },
  { q: 'The graph _____ a sharp rise between 2015 and 2020.', opts: ['illustrates', 'tells', 'speaks', 'talks'], a: 'illustrates' },
  { q: 'This policy has a profound _____ on the economy.', opts: ['impact', 'affect', 'impaction', 'resulted'], a: 'impact' },
  { q: 'Had I studied earlier, I _____ scored Band 8.0.', opts: ['would have', 'will have', 'had', 'would'], a: 'would have' },
  { q: 'People tend to _____ urban areas for better jobs.', opts: ['migrate to', 'migrate on', 'migrate at', 'migrate by'], a: 'migrate to' },
  { q: '_____ the heavy rain, the outdoor event continued.', opts: ['Despite', 'Although', 'Even', 'However'], a: 'Despite' },
];

export default function GamesPage() {
  const [tab, setTab] = useState<GameTab>('maze');
  const [xp, setXp] = useState(0);
  const [toast, setToast] = useState('');

  // Maze state
  const [mazeLevelIdx, setMazeLevelIdx] = useState(0);
  const [playerPos, setPlayerPos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [openedGates, setOpenedGates] = useState<string[]>([]);
  const [collectedCoins, setCollectedCoins] = useState<string[]>([]);
  const [pendingGate, setPendingGate] = useState<{ r: number; c: number; quiz: MazeGateQuiz } | null>(null);
  const [mazeWon, setMazeWon] = useState(false);

  // Puzzle state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [puzzlePicked, setPuzzlePicked] = useState<number[]>([]);
  const [puzzleSolved, setPuzzleSolved] = useState(false);

  // Match state
  const [selectedBasic, setSelectedBasic] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [failedPairIds, setFailedPairIds] = useState<string[]>([]);
  const [matchError, setMatchError] = useState(false);

  // Blitz state
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzStreak, setBlitzStreak] = useState(0);
  const [blitzScore, setBlitzScore] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((p) => (p === msg ? '' : p)), 3000);
  };

  const grantXp = useCallback((amount: number) => {
    try {
      const stored = localStorage.getItem('ielts_user_profile');
      const profile = stored ? JSON.parse(stored) : null;
      const updated = awardLearnXp(amount, undefined, profile?.id);
      if (profile) {
        profile.xp = Math.max(Number(profile.xp || 0) + amount, Number(updated?.xp || 0));
        localStorage.setItem('ielts_user_profile', JSON.stringify(profile));
      }
      setXp(updated.xp);
      window.dispatchEvent(new Event('ielts_auth_changed'));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('ielts_user_profile');
      const profile = stored ? JSON.parse(stored) : null;
      const lp = readLocalProgressSafe(profile?.id);
      setXp(Math.max(Number(profile?.xp || 0), Number(lp?.xp || 0)));
    } catch {}
  }, []);

  const currentMaze = MAZE_LEVELS[mazeLevelIdx];

  const resetMaze = useCallback((lvl = mazeLevelIdx) => {
    const g = MAZE_LEVELS[lvl].grid;
    let start = { r: 0, c: 0 };
    g.forEach((row, r) => {
      const c = row.indexOf('S');
      if (c >= 0) start = { r, c };
    });
    setPlayerPos(start);
    setOpenedGates([]);
    setCollectedCoins([]);
    setPendingGate(null);
    setMazeWon(false);
  }, [mazeLevelIdx]);

  const movePlayer = useCallback(
    (dr: number, dc: number) => {
      if (pendingGate || mazeWon) return;
      const nr = playerPos.r + dr;
      const nc = playerPos.c + dc;
      const grid = currentMaze.grid;
      if (nr < 0 || nr >= grid.length || nc < 0 || nc >= grid[0].length) return;
      const cell = grid[nr][nc];
      if (cell === '#') return;

      const key = `${nr}-${nc}`;
      if (cell === 'K' && !openedGates.includes(key)) {
        const baseQuiz = GATE_QUESTIONS[(nr * 3 + nc + mazeLevelIdx + openedGates.length) % GATE_QUESTIONS.length];
        const shuffledOpts = [...baseQuiz.options];
        for (let i = shuffledOpts.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffledOpts[i], shuffledOpts[j]] = [shuffledOpts[j], shuffledOpts[i]];
        }
        setPendingGate({ r: nr, c: nc, quiz: { ...baseQuiz, options: shuffledOpts } });
        return;
      }

      if (cell === 'E' && openedGates.length < 5) {
        showToast(`🔒 Chiqish eshigi yopiq! Avval testlarni yechib kamida 5 ta kalit oling (${openedGates.length}/5).`);
        return;
      }

      setPlayerPos({ r: nr, c: nc });

      if (cell === 'C' && !collectedCoins.includes(key)) {
        setCollectedCoins((prev) => [...prev, key]);
        grantXp(5);
        showToast('🪙 +5 XP olindi!');
      }

      if (cell === 'E') {
        setMazeWon(true);
        grantXp(50);
        showToast('🏆 Barcha kalitlar bilan labirintdan chiqdingiz! +50 XP!');
      }
    },
    [pendingGate, mazeWon, playerPos, currentMaze, openedGates, mazeLevelIdx, collectedCoins, grantXp]
  );

  useEffect(() => {
    if (tab !== 'maze') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        movePlayer(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        movePlayer(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        movePlayer(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        movePlayer(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, movePlayer]);

  // Puzzle tiles calculation
  const currentPuzzle = PUZZLE_ITEMS[puzzleIdx];
  const puzzleTokens = useMemo(() => {
    const raw =
      currentPuzzle.mode === 'word'
        ? currentPuzzle.answer.split('')
        : currentPuzzle.answer.split(' ');
    // Deterministic scramble so SSR matches client cleanly
    return raw
      .map((t, i) => ({ token: t, origIdx: i, sortKey: ((i * 7 + puzzleIdx * 3) % raw.length) }))
      .sort((a, b) => a.sortKey - b.sortKey);
  }, [currentPuzzle, puzzleIdx]);

  const assembledAnswer = useMemo(() => {
    const sep = currentPuzzle.mode === 'word' ? '' : ' ';
    return puzzlePicked.map((idx) => puzzleTokens[idx]?.token || '').join(sep);
  }, [currentPuzzle.mode, puzzlePicked, puzzleTokens]);

  useEffect(() => {
    if (!puzzleSolved && assembledAnswer === currentPuzzle.answer) {
      setPuzzleSolved(true);
      grantXp(20);
      showToast('🧩 Pazzl yechildi! +20 XP!');
    }
  }, [assembledAnswer, currentPuzzle.answer, puzzleSolved, grantXp]);

  const shuffledAcademics = useMemo(
    () => [SYNONYM_PAIRS[2], SYNONYM_PAIRS[5], SYNONYM_PAIRS[0], SYNONYM_PAIRS[4], SYNONYM_PAIRS[1], SYNONYM_PAIRS[3]],
    []
  );

  const blitzShuffledOpts = useMemo(() => {
    const opts = [...BLITZ_QUESTIONS[blitzIdx].opts];
    for (let i = opts.length - 1; i > 0; i--) {
      const j = (i * 3 + blitzIdx * 5 + 1) % (i + 1);
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return opts;
  }, [blitzIdx]);

  const handleMatchAcademic = (pairId: string) => {
    if (!selectedBasic || matchedIds.includes(pairId) || failedPairIds.includes(selectedBasic)) return;
    if (selectedBasic === pairId) {
      const next = [...matchedIds, pairId];
      setMatchedIds(next);
      setSelectedBasic(null);
      if (next.length === SYNONYM_PAIRS.length) {
        grantXp(30);
        showToast('🃏 Barcha C1/C2 sinonimlar topildi! +30 XP!');
      }
    } else {
      setFailedPairIds((prev) => (prev.includes(selectedBasic) ? prev : [...prev, selectedBasic]));
      setMatchError(true);
      showToast('❌ Xato juftlik! Bu so‘zni endi tuzatib bo‘lmaydi.');
      setTimeout(() => {
        setMatchError(false);
        setSelectedBasic(null);
      }, 450);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 text-orange-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            <Gamepad2 className="w-3.5 h-3.5" />
            IELTS O&apos;yinlar Arenasi
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            O&apos;yin Orqali IELTS O&apos;rganing
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Labirint, So‘z Pazzl, Sinonim Juftligi va Tezkor Blitz o‘ynab qo‘shimcha XP yig‘ing!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-500/15 text-amber-500 text-xs font-black">
            <Zap className="w-4 h-4" /> {xp.toLocaleString()} XP
          </span>
          <Link
            href="/"
            className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-extrabold transition"
          >
            Bosh sahifa
          </Link>
          <Link
            href="/tools"
            className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-extrabold transition"
          >
            Vositalar
          </Link>
          <Link
            href="/guide"
            className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-extrabold transition"
          >
            Qo&apos;llanma
          </Link>
          <Link
            href="/auth"
            className="px-4 py-2 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-extrabold transition"
          >
            Kirish / Profil
          </Link>
        </div>
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-500 text-sm font-black">
          {toast}
        </div>
      )}

      {/* Game Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'maze' as const, label: 'IELTS Labirint', icon: Compass },
          { id: 'puzzle' as const, label: 'So‘z & Gap Pazzl', icon: Puzzle },
          { id: 'match' as const, label: 'Sinonim Juftligi', icon: Sparkles },
          { id: 'blitz' as const, label: 'Tezkor Blitz', icon: Zap },
        ].map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setTab(g.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition cursor-pointer ${
                tab === g.id
                  ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {g.label}
            </button>
          );
        })}
      </div>

      {/* GAME 1: LABIRINT */}
      {tab === 'maze' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                <span>{currentMaze.name}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                    openedGates.length >= 5
                      ? 'bg-emerald-500/20 text-emerald-500'
                      : 'bg-amber-500/20 text-amber-500'
                  }`}
                >
                  🗝️ Kalitlar: {openedGates.length} / 5 {openedGates.length >= 5 ? '(Chiqish ochiq!)' : ''}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                🗝️ Kalit joyiga boring va testni yechib kalit oling. Chiqish eshigini ochish uchun kamida 5 ta kalit kerak!
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MAZE_LEVELS.map((m, idx) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => {
                    setMazeLevelIdx(idx);
                    resetMaze(idx);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                    mazeLevelIdx === idx
                      ? 'bg-brand-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {idx + 1}-daraja
                </button>
              ))}
              <button
                type="button"
                onClick={() => resetMaze(mazeLevelIdx)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Qayta
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Maze Grid */}
            <div className="md:col-span-7 flex justify-center">
              <div className="grid grid-cols-9 gap-1 sm:gap-1.5 p-3 rounded-2xl bg-slate-950 border border-slate-800 shadow-inner">
                {currentMaze.grid.map((row, r) =>
                  row.split('').map((cell, c) => {
                    const isPlayer = playerPos.r === r && playerPos.c === c;
                    const key = `${r}-${c}`;
                    const keyTaken = cell === 'K' && openedGates.includes(key);
                    const coinTaken = cell === 'C' && collectedCoins.includes(key);
                    const exitUnlocked = cell === 'E' && openedGates.length >= 5;

                    return (
                      <div
                        key={key}
                        className={`w-7 h-7 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-xs sm:text-base font-black transition ${
                          isPlayer
                            ? 'bg-orange-500 text-white scale-105 shadow-md ring-2 ring-amber-300'
                            : cell === '#'
                            ? 'bg-slate-800 border border-slate-700'
                            : cell === 'E'
                            ? exitUnlocked
                              ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-300 animate-pulse'
                              : 'bg-rose-900/40 border border-rose-500/60 text-rose-300'
                            : cell === 'K' && !keyTaken
                            ? 'bg-amber-500/25 border border-amber-400/70'
                            : 'bg-slate-900/90 border border-slate-800/60'
                        }`}
                      >
                        {isPlayer
                          ? '🧑‍🎓'
                          : cell === 'E'
                          ? exitUnlocked
                            ? '🏆'
                            : '🚪'
                          : cell === 'K' && !keyTaken
                          ? '🗝️'
                          : cell === 'C' && !coinTaken
                          ? '🪙'
                          : ''}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Controls & Status */}
            <div className="md:col-span-5 space-y-4">
              {mazeWon ? (
                <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-3">
                  <Trophy className="w-10 h-10 text-amber-400 mx-auto" />
                  <h3 className="text-lg font-black text-emerald-500">Tabriklaymiz! Band 9.0 chiqishiga yetdingiz!</h3>
                  <p className="text-xs text-slate-400">+50 XP hisobingizga qo‘shildi.</p>
                  <button
                    type="button"
                    onClick={() => {
                      const next = (mazeLevelIdx + 1) % MAZE_LEVELS.length;
                      setMazeLevelIdx(next);
                      resetMaze(next);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
                  >
                    Keyingi labirint →
                  </button>
                </div>
              ) : pendingGate ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-500 uppercase">
                    <Lock className="w-4 h-4" /> Kalit olish testi (+1 🗝️ · +15 XP)
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{pendingGate.quiz.question}</p>
                  <div className="grid grid-cols-1 gap-2">
                    {pendingGate.quiz.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (opt === pendingGate.quiz.answer) {
                            const k = `${pendingGate.r}-${pendingGate.c}`;
                            const nextCount = openedGates.length + 1;
                            setOpenedGates((prev) => [...prev, k]);
                            setPlayerPos({ r: pendingGate.r, c: pendingGate.c });
                            setPendingGate(null);
                            grantXp(15);
                            showToast(`🗝️ Kalit olindi (${nextCount}/5)! +15 XP · ${pendingGate.quiz.explain}`);
                          } else {
                            showToast('❌ Noto‘g‘ri! Kalit olish uchun to‘g‘ri javobni tanlang.');
                          }
                        }}
                        className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-brand-500 hover:text-white border border-slate-200 dark:border-slate-700 text-left text-xs font-bold transition cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                  <p className="text-xs font-bold text-slate-500 text-center">
                    Harakat boshqaruvi (Strelka tugmalari)
                  </p>
                  <div className="flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => movePlayer(-1, 0)}
                      className="w-12 h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-white flex items-center justify-center shadow cursor-pointer"
                    >
                      <ArrowUp className="w-5 h-5" />
                    </button>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => movePlayer(0, -1)}
                        className="w-12 h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-white flex items-center justify-center shadow cursor-pointer"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePlayer(1, 0)}
                        className="w-12 h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-white flex items-center justify-center shadow cursor-pointer"
                      >
                        <ArrowDown className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePlayer(0, 1)}
                        className="w-12 h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-white flex items-center justify-center shadow cursor-pointer"
                      >
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 text-center">
                    🗝️ Test yechib kalit oling (5/5) · 🪙 +5 XP · 🏆 Finish: +50 XP
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GAME 2: SO'Z & GAP PAZZL */}
      {tab === 'puzzle' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-black uppercase text-violet-500">
                Pazzl #{puzzleIdx + 1} / {PUZZLE_ITEMS.length} · {currentPuzzle.mode === 'word' ? 'Akademik So‘z' : 'Akademik Gap'}
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">{currentPuzzle.hint}</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setPuzzlePicked([]);
                setPuzzleSolved(false);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Tozalash
            </button>
          </div>

          {/* Answer Box */}
          <div className="min-h-16 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-wrap items-center gap-2">
            {puzzlePicked.length === 0 ? (
              <span className="text-xs text-slate-400">Pastdagi bo‘laklarni ketma-ket bosing...</span>
            ) : (
              puzzlePicked.map((pIdx, orderIdx) => (
                <button
                  key={`${pIdx}-${orderIdx}`}
                  type="button"
                  onClick={() =>
                    !puzzleSolved &&
                    setPuzzlePicked((prev) => prev.filter((_, i) => i !== orderIdx))
                  }
                  className="px-3 py-2 rounded-xl bg-violet-600 text-white font-black text-sm shadow cursor-pointer"
                >
                  {puzzleTokens[pIdx]?.token}
                </button>
              ))
            )}
          </div>

          {/* Scrambled Tiles */}
          <div className="flex flex-wrap gap-2">
            {puzzleTokens.map((item, idx) => {
              const used = puzzlePicked.includes(idx);
              return (
                <button
                  key={`${item.origIdx}-${idx}`}
                  type="button"
                  disabled={used || puzzleSolved}
                  onClick={() => setPuzzlePicked((prev) => [...prev, idx])}
                  className={`px-3.5 py-2 rounded-xl font-black text-sm border transition cursor-pointer ${
                    used
                      ? 'opacity-30 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-violet-500 text-slate-900 dark:text-white'
                  }`}
                >
                  {item.token}
                </button>
              );
            })}
          </div>

          {puzzleSolved && (
            <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-500 font-black text-sm">
                <CheckCircle2 className="w-5 h-5" />
                Barakalla! To‘g‘ri yig‘dingiz (+20 XP)
              </div>
              <button
                type="button"
                onClick={() => {
                  setPuzzleIdx((prev) => (prev + 1) % PUZZLE_ITEMS.length);
                  setPuzzlePicked([]);
                  setPuzzleSolved(false);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
              >
                Keyingi pazzl →
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME 3: SINONIM JUFTLIGI */}
      {tab === 'match' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">Band 5.0 → Band 8.5 Sinonim Juftligi</h2>
              <p className="text-xs text-slate-500">Chapdan oddiy so‘zni, o‘ngdan uning IELTS akademik juftini tanlang.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMatchedIds([]);
                setFailedPairIds([]);
                setSelectedBasic(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer shrink-0"
            >
              Qayta boshlash
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            <div className="space-y-2.5">
              {SYNONYM_PAIRS.map((p) => {
                const done = matchedIds.includes(p.id);
                const failed = failedPairIds.includes(p.id);
                const active = selectedBasic === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={done || failed}
                    onClick={() => setSelectedBasic(p.id)}
                    className={`w-full p-2.5 sm:p-3.5 rounded-2xl border text-left font-black text-xs sm:text-sm transition ${
                      done
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500 cursor-default'
                        : failed
                        ? 'bg-rose-500/15 border-rose-500/50 text-rose-500 opacity-80 cursor-not-allowed'
                        : active
                        ? matchError
                          ? 'bg-rose-500/20 border-rose-500 text-rose-500'
                          : 'bg-brand-500 text-white border-brand-500 shadow cursor-pointer'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 cursor-pointer'
                    }`}
                  >
                    {p.basic} {done && '✓'} {failed && '❌ Xato'}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {shuffledAcademics.map((p) => {
                const done = matchedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={done || !selectedBasic}
                    onClick={() => handleMatchAcademic(p.id)}
                    className={`w-full p-2.5 sm:p-3.5 rounded-2xl border text-left font-black text-xs sm:text-sm transition cursor-pointer ${
                      done
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                        : 'bg-slate-50 dark:bg-slate-800 hover:border-amber-500 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {p.academic} {done && '✓'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GAME 4: TEZKOR BLITZ */}
      {tab === 'blitz' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black">
              <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-500">Seriya: {blitzStreak} 🔥</span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500">To‘g‘ri: {blitzScore}</span>
            </div>
            <span className="text-xs text-slate-400 font-bold">
              Savol {blitzIdx + 1} / {BLITZ_QUESTIONS.length}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 text-xs font-black text-brand-500 mb-2">
              <HelpCircle className="w-4 h-4" /> Bo‘sh joyni to‘ldiring (+10 XP)
            </div>
            <p className="text-lg font-black text-slate-900 dark:text-white">{BLITZ_QUESTIONS[blitzIdx].q}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {blitzShuffledOpts.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  if (opt === BLITZ_QUESTIONS[blitzIdx].a) {
                    setBlitzStreak((s) => s + 1);
                    setBlitzScore((s) => s + 1);
                    grantXp(10);
                    showToast('⚡ To‘g‘ri! +10 XP!');
                    setBlitzIdx((i) => (i + 1) % BLITZ_QUESTIONS.length);
                  } else {
                    setBlitzStreak(0);
                    showToast('❌ Xato javob, qayta urinib ko‘ring.');
                  }
                }}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-brand-500 hover:text-white font-black text-sm text-left transition cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
