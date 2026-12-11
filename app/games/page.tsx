'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Car,
  Bomb,
  Crosshair,
  Layers,
  Gamepad2,
  Zap,
  Trophy,
  RotateCcw,
  Timer,
  Flame,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { awardLearnXp, readLocalProgressSafe } from '@/lib/learn-xp';

type GameTab = 'race' | 'bomb' | 'sniper' | 'memory';

interface QuizItem {
  q: string;
  opts: string[];
  a: string;
  explain: string;
}

const RACE_QUESTIONS: QuizItem[] = [
  { q: '"Ubiquitous" so‘zining ma’nosi nima?', opts: ['Hamma joyda uchraydigan', 'Juda kamyob', 'Qadimiy', 'Shubhali'], a: 'Hamma joyda uchraydigan', explain: 'Ubiquitous = found everywhere.' },
  { q: 'Qaysi gap grammatik jihatdan to‘g‘ri?', opts: ['Hardly had I arrived when it rained.', 'Hardly I arrived when it rained.', 'Hardly had I arrived than it rained.', 'Hardly did I arrived when it rained.'], a: 'Hardly had I arrived when it rained.', explain: 'Inversion: Hardly + had + S + V3 + when.' },
  { q: '"Mitigate" so‘zining sinonimi qaysi?', opts: ['Alleviate', 'Aggravate', 'Exacerbate', 'Proliferate'], a: 'Alleviate', explain: 'Mitigate / Alleviate = yumshatmoq, kamaytirmoq.' },
  { q: 'IELTS Writing Task 2 da "However" dan keyin nima qo‘yiladi?', opts: ['Vergul (,)', 'Ikki nuqta (:)', 'Nuqtali vergul (;)', 'Hech narsa'], a: 'Vergul (,)', explain: 'However, ... vergul bilan ajratiladi.' },
  { q: '"Proliferate" fe’lining ma’nosi:', opts: ['Tez ko‘paymoq', 'Yo‘qolib ketmoq', 'To‘xtab qolmoq', 'Kamaymoq'], a: 'Tez ko‘paymoq', explain: 'Proliferate = multiply or increase rapidly.' },
  { q: '"Ephemeral" so‘zining antonimi qaysi?', opts: ['Permanent', 'Brief', 'Temporary', 'Fleeting'], a: 'Permanent', explain: 'Ephemeral (qisqa muddatli) ↔ Permanent (doimiy).' },
  { q: 'Bo‘sh joyni to‘ldiring: "The data ___ that sales rose sharply."', opts: ['indicates', 'indicate', 'indicating', 'are indicate'], a: 'indicates', explain: 'Academic style: The data indicates (singular).' },
  { q: '"Exacerbate" nimani anglatadi?', opts: ['Yomonlashtirmoq', 'Yaxshilamoq', 'Tushuntirmoq', 'Tekshirmoq'], a: 'Yomonlashtirmoq', explain: 'Exacerbate = make a problem worse.' },
];

const BOMB_QUESTIONS: QuizItem[] = [
  { q: '"Scrutinize" — qaysi simni kesish kerak?', opts: ['Sinchkovlik bilan tekshirmoq', 'Tezda unutmoq', 'Yashirib qo‘ymoq', 'Buzib tashlamoq'], a: 'Sinchkovlik bilan tekshirmoq', explain: 'Scrutinize = examine closely.' },
  { q: '"Lucrative" — to‘g‘ri tarjimani tanlang!', opts: ['Serdaromad / foydali', 'Zararli', 'Xavfli', 'Zerikarli'], a: 'Serdaromad / foydali', explain: 'Lucrative = producing a great deal of profit.' },
  { q: '"Not only ___ smart, but also hardworking."', opts: ['is he', 'he is', 'does he', 'he does'], a: 'is he', explain: 'Inversion after Not only: is he.' },
  { q: '"Unprecedented" ma’nosi:', opts: ['Misli ko‘rilmagan', 'Oddiy', 'Kutilgan', 'Takroriy'], a: 'Misli ko‘rilmagan', explain: 'Unprecedented = never done or known before.' },
  { q: '"Plausible" so‘zining ma’nosi:', opts: ['Ishonarli / haqiqatga yaqin', 'Imkonsiz', 'Yolg‘on', 'Kulgili'], a: 'Ishonarli / haqiqatga yaqin', explain: 'Plausible = seeming reasonable or probable.' },
  { q: '"Despite ___ tired, she finished the essay."', opts: ['being', 'of being', 'she was', 'to be'], a: 'being', explain: 'Despite + V-ing / noun (never "Despite of").' },
];

const SNIPER_ROUNDS: Array<{ prompt: string; targets: string[]; correct: string }> = [
  { prompt: '🎯 "IMPORTANT" ning Band 8.5 sinonimini nishonga oling!', targets: ['Paramount', 'Trivial', 'Obsolete', 'Ambiguous'], correct: 'Paramount' },
  { prompt: '🎯 "REDUCE" ning akademik sinonimini oting!', targets: ['Mitigate', 'Amplify', 'Escalate', 'Provoke'], correct: 'Mitigate' },
  { prompt: '🎯 "SHOW / EXPLAIN" ning akademik sinonimini oting!', targets: ['Illustrate', 'Conceal', 'Neglect', 'Distort'], correct: 'Illustrate' },
  { prompt: '🎯 "BIG / LARGE" ning Band 8.5 sinonimini oting!', targets: ['Substantial', 'Meager', 'Negligible', 'Fragile'], correct: 'Substantial' },
  { prompt: '🎯 "PROBLEM" ning akademik sinonimini oting!', targets: ['Predicament', 'Triumph', 'Harmony', 'Remedy'], correct: 'Predicament' },
  { prompt: '🎯 "FAST / QUICK" ning akademik sinonimini oting!', targets: ['Accelerated', 'Sluggish', 'Stagnant', 'Dormant'], correct: 'Accelerated' },
];

const MEMORY_PAIRS = [
  { id: 'm1', a: 'Important', b: 'Paramount' },
  { id: 'm2', a: 'Reduce', b: 'Alleviate' },
  { id: 'm3', a: 'Big', b: 'Substantial' },
  { id: 'm4', a: 'Problem', b: 'Dilemma' },
  { id: 'm5', a: 'Show', b: 'Illustrate' },
  { id: 'm6', a: 'Fast', b: 'Rapid' },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function GamesPage() {
  const [tab, setTab] = useState<GameTab>('race');
  const [xp, setXp] = useState(0);
  const [toast, setToast] = useState('');

  // 1. RACE STATE
  const [raceStarted, setRaceStarted] = useState(false);
  const [playerPos, setPlayerPos] = useState(0); // 0..100
  const [aiPos, setAiPos] = useState(0); // 0..100
  const [raceQIdx, setRaceQIdx] = useState(0);
  const [raceWinner, setRaceWinner] = useState<'player' | 'ai' | null>(null);

  // 2. BOMB STATE
  const [bombActive, setBombActive] = useState(false);
  const [bombTimeLeft, setBombTimeLeft] = useState(15);
  const [bombStage, setBombStage] = useState(0); // 0..4
  const [bombStatus, setBombStatus] = useState<'playing' | 'defused' | 'exploded'>('playing');

  // 3. SNIPER STATE
  const [sniperIdx, setSniperIdx] = useState(0);
  const [sniperScore, setSniperScore] = useState(0);
  const [sniperStreak, setSniperStreak] = useState(0);

  // 4. MEMORY STATE
  const [cards, setCards] = useState<Array<{ uid: string; pairId: string; text: string }>>([]);
  const [flippedIdx, setFlippedIdx] = useState<number[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);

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

  // Init memory cards
  const resetMemory = useCallback(() => {
    const raw: Array<{ uid: string; pairId: string; text: string }> = [];
    MEMORY_PAIRS.forEach((p) => {
      raw.push({ uid: `${p.id}-a`, pairId: p.id, text: p.a });
      raw.push({ uid: `${p.id}-b`, pairId: p.id, text: p.b });
    });
    setCards(shuffleArray(raw));
    setFlippedIdx([]);
    setMatchedPairIds([]);
    setMemoryMoves(0);
  }, []);

  useEffect(() => {
    resetMemory();
  }, [resetMemory]);

  // Race AI movement
  useEffect(() => {
    if (!raceStarted || raceWinner) return;
    const id = setInterval(() => {
      setAiPos((prev) => {
        const next = Math.min(100, prev + 2.8);
        if (next >= 100) {
          setRaceWinner('ai');
          setRaceStarted(false);
        }
        return next;
      });
    }, 600);
    return () => clearInterval(id);
  }, [raceStarted, raceWinner]);

  const currentRaceQ = useMemo(() => {
    const q = RACE_QUESTIONS[raceQIdx % RACE_QUESTIONS.length];
    return { ...q, opts: shuffleArray(q.opts) };
  }, [raceQIdx]);

  const handleRaceAnswer = (opt: string) => {
    if (!raceStarted || raceWinner) return;
    if (opt === currentRaceQ.a) {
      const nextPos = Math.min(100, playerPos + 20);
      setPlayerPos(nextPos);
      grantXp(10);
      if (nextPos >= 100) {
        setRaceWinner('player');
        setRaceStarted(false);
        grantXp(60);
        showToast('🏆 POYGA G‘OLIBI! Finishga birinchi yetdingiz! +60 XP!');
      } else {
        showToast('🏎️ NITRO! +20% oldinga! +10 XP');
      }
    } else {
      showToast('❌ Xato! Mashina sekinlashdi!');
    }
    setRaceQIdx((i) => i + 1);
  };

  // Bomb countdown
  useEffect(() => {
    if (!bombActive || bombStatus !== 'playing') return;
    const id = setInterval(() => {
      setBombTimeLeft((prev) => {
        if (prev <= 1) {
          setBombStatus('exploded');
          setBombActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [bombActive, bombStatus]);

  const currentBombQ = useMemo(() => {
    const q = BOMB_QUESTIONS[bombStage % BOMB_QUESTIONS.length];
    return { ...q, opts: shuffleArray(q.opts) };
  }, [bombStage]);

  const handleCutWire = (opt: string) => {
    if (!bombActive || bombStatus !== 'playing') return;
    if (opt === currentBombQ.a) {
      if (bombStage >= 4) {
        setBombStatus('defused');
        setBombActive(false);
        grantXp(50);
        showToast('💣 Bomba zararsizlantirildi! +50 XP!');
      } else {
        setBombStage((s) => s + 1);
        setBombTimeLeft((t) => Math.min(20, t + 4));
        grantXp(10);
        showToast('✅ To‘g‘ri sim kesildi! +4 soniya va +10 XP!');
      }
    } else {
      setBombTimeLeft((t) => Math.max(0, t - 5));
      showToast('⚡ Noto‘g‘ri sim! -5 soniya!');
    }
  };

  // Sniper shuffled targets
  const currentSniper = useMemo(() => {
    const r = SNIPER_ROUNDS[sniperIdx % SNIPER_ROUNDS.length];
    return { ...r, targets: shuffleArray(r.targets) };
  }, [sniperIdx]);

  const handleSniperShot = (target: string) => {
    if (target === currentSniper.correct) {
      setSniperScore((s) => s + 1);
      setSniperStreak((s) => s + 1);
      grantXp(15);
      showToast('🎯 Aniq nishon! +15 XP!');
      setSniperIdx((i) => i + 1);
    } else {
      setSniperStreak(0);
      showToast('❌ Nishondan adashdingiz! Qayta oting.');
    }
  };

  const handleFlipCard = (idx: number) => {
    if (flippedIdx.length >= 2 || flippedIdx.includes(idx)) return;
    const card = cards[idx];
    if (matchedPairIds.includes(card.pairId)) return;

    const nextFlipped = [...flippedIdx, idx];
    setFlippedIdx(nextFlipped);

    if (nextFlipped.length === 2) {
      setMemoryMoves((m) => m + 1);
      const c1 = cards[nextFlipped[0]];
      const c2 = cards[nextFlipped[1]];
      if (c1.pairId === c2.pairId) {
        const nextMatched = [...matchedPairIds, c1.pairId];
        setMatchedPairIds(nextMatched);
        setFlippedIdx([]);
        grantXp(10);
        if (nextMatched.length === MEMORY_PAIRS.length) {
          grantXp(40);
          showToast('🧠 Barcha juftliklar topildi! +40 XP!');
        }
      } else {
        setTimeout(() => setFlippedIdx([]), 700);
      }
    }
  };

  return (
    <div className="min-h-screen py-6 sm:py-8 px-3 sm:px-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 text-orange-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            <Gamepad2 className="w-3.5 h-3.5" />
            IELTS Prep Haqiqiy O&apos;yinlari
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Poyga, Bomba, Snayper va Xotira
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Haqiqiy bellashuv o&apos;yinlarini o&apos;ynab IELTS so&apos;z boyligi va tezligingizni oshiring!
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-500/15 text-amber-500 text-xs font-black self-start">
          <Zap className="w-4 h-4" /> {xp.toLocaleString()} XP
        </span>
      </div>

      {toast && (
        <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-500 text-xs sm:text-sm font-black text-center animate-bounce">
          {toast}
        </div>
      )}

      {/* Game Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { id: 'race' as GameTab, label: 'IELTS Poyga', icon: Car, activeCls: 'bg-gradient-to-r from-orange-500 to-rose-600 text-white' },
          { id: 'bomb' as GameTab, label: 'Bomba Zararsizlantirish', icon: Bomb, activeCls: 'bg-gradient-to-r from-red-600 to-amber-600 text-white' },
          { id: 'sniper' as GameTab, label: 'Snayper Nishoni', icon: Crosshair, activeCls: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white' },
          { id: 'memory' as GameTab, label: 'Xotira Kartalari', icon: Layers, activeCls: 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white' },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-center gap-2 px-3 py-3 rounded-2xl text-xs font-black transition cursor-pointer ${
                active
                  ? `${t.activeCls} shadow-lg`
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. IELTS POYGA */}
      {tab === 'race' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                🏎️ IELTS Poyga (Siz vs AI)
              </h2>
              <p className="text-xs text-slate-500">5 ta to‘g‘ri javob bilan finishga birinchi yeting va +60 XP yuting!</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPlayerPos(0);
                setAiPos(0);
                setRaceWinner(null);
                setRaceStarted(true);
                setRaceQIdx((i) => i + 1);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {raceStarted ? 'Qayta boshlash' : 'Poygani boshlash'}
            </button>
          </div>

          {/* Race Track */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-black text-emerald-400">
                <span>🏎️ SIZNING MASHINANGIZ</span>
                <span>{Math.round(playerPos)}% 🏁</span>
              </div>
              <div className="relative h-8 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center px-2">
                <div
                  className="h-full bg-emerald-500/20 absolute left-0 top-0 transition-all duration-300"
                  style={{ width: `${playerPos}%` }}
                />
                <span
                  className="text-xl transition-all duration-300 relative z-10"
                  style={{ marginLeft: `calc(${Math.min(90, playerPos)}%)` }}
                >
                  🏎️
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-black text-rose-400">
                <span>🤖 AI RAQIB</span>
                <span>{Math.round(aiPos)}% 🏁</span>
              </div>
              <div className="relative h-8 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center px-2">
                <div
                  className="h-full bg-rose-500/20 absolute left-0 top-0 transition-all duration-300"
                  style={{ width: `${aiPos}%` }}
                />
                <span
                  className="text-xl transition-all duration-300 relative z-10"
                  style={{ marginLeft: `calc(${Math.min(90, aiPos)}%)` }}
                >
                  🚓
                </span>
              </div>
            </div>
          </div>

          {raceWinner ? (
            <div className={`p-5 rounded-2xl text-center space-y-2 border ${raceWinner === 'player' ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-rose-500/15 border-rose-500/40'}`}>
              <Trophy className={`w-10 h-10 mx-auto ${raceWinner === 'player' ? 'text-amber-400' : 'text-rose-400'}`} />
              <h3 className="text-lg font-black">
                {raceWinner === 'player' ? 'TABRIKLAYMIZ! Siz poygada g‘olib bo‘ldingiz! 🏆 (+60 XP)' : 'AI raqib birinchi yetib keldi! Qayta urinib ko‘ring.'}
              </h3>
            </div>
          ) : raceStarted ? (
            <div className="space-y-3">
              <p className="text-base font-black text-slate-900 dark:text-white">{currentRaceQ.q}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentRaceQ.opts.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleRaceAnswer(opt)}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-orange-500 hover:text-white text-left text-xs sm:text-sm font-bold transition cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-center text-xs text-slate-400 py-4">Boshlash uchun &quot;Poygani boshlash&quot; tugmasini bosing!</p>
          )}
        </div>
      )}

      {/* 2. BOMBA ZARARSIZLANTIRISH */}
      {tab === 'bomb' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                💣 Bomba Zararsizlantirish (5 bosqich)
              </h2>
              <p className="text-xs text-slate-500">Vaqt tugamasidan to‘g‘ri simni kesing! Barcha 5 sim kesilsa +50 XP!</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setBombStage(0);
                setBombTimeLeft(15);
                setBombStatus('playing');
                setBombActive(true);
              }}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black cursor-pointer"
            >
              {bombActive ? 'Qayta boshlash' : 'Bombani ishga tushirish'}
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
            <div className="flex items-center gap-2 text-rose-500 font-black text-lg">
              <Timer className="w-5 h-5 animate-pulse" /> {bombTimeLeft} soniya
            </div>
            <div className="text-xs font-black text-amber-400">
              Bosqich: {bombStage + 1} / 5
            </div>
          </div>

          {bombStatus === 'defused' ? (
            <div className="p-6 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-black text-emerald-500">Bomba muvaffaqiyatli zararsizlantirildi! (+50 XP)</h3>
            </div>
          ) : bombStatus === 'exploded' ? (
            <div className="p-6 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-center space-y-2">
              <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
              <h3 className="text-lg font-black text-rose-500">💥 BOOM! Vaqt tugadi! Qayta urinib ko‘ring.</h3>
            </div>
          ) : bombActive ? (
            <div className="space-y-3">
              <p className="text-base font-black">{currentBombQ.q}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentBombQ.opts.map((opt, idx) => {
                  const wireColors = ['border-red-500', 'border-blue-500', 'border-emerald-500', 'border-amber-500'];
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleCutWire(opt)}
                      className={`p-3.5 rounded-2xl border-l-4 ${wireColors[idx % 4]} border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-left text-xs sm:text-sm font-black transition cursor-pointer`}
                    >
                      ✂️ {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-center text-xs text-slate-400 py-4">&quot;Bombani ishga tushirish&quot; tugmasini bosing!</p>
          )}
        </div>
      )}

      {/* 3. SNAYPER NISHONI */}
      {tab === 'sniper' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black">
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500">Aniq zarba: {sniperScore}</span>
              <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-500 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" /> Seriya: {sniperStreak}
              </span>
            </div>
            <span className="text-xs text-slate-400 font-bold">Har aniq zarba = +15 XP</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <p className="text-base sm:text-lg font-black text-emerald-400">{currentSniper.prompt}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {currentSniper.targets.map((target) => (
              <button
                key={target}
                type="button"
                onClick={() => handleSniperShot(target)}
                className="group p-5 sm:p-6 rounded-2xl border-2 border-emerald-500/30 bg-slate-50 dark:bg-slate-800/80 hover:border-emerald-400 hover:bg-emerald-500/10 flex flex-col items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
              >
                <Crosshair className="w-6 h-6 text-emerald-500 group-hover:scale-125 transition" />
                <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white">{target}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. XOTIRA KARTALARI */}
      {tab === 'memory' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">🧠 Xotira Kartalari (Sinonim Juftligi)</h2>
              <p className="text-xs text-slate-500">Yopiq kartalarni ochib, oddiy so‘z va uning Band 8.5 sinonimini juftlang! Urinishlar: {memoryMoves}</p>
            </div>
            <button
              type="button"
              onClick={resetMemory}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black cursor-pointer"
            >
              Qayta aralashtirish
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {cards.map((c, idx) => {
              const isMatched = matchedPairIds.includes(c.pairId);
              const isFlipped = flippedIdx.includes(idx) || isMatched;
              return (
                <button
                  key={c.uid}
                  type="button"
                  onClick={() => handleFlipCard(idx)}
                  className={`h-20 sm:h-24 rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center justify-center p-2 transition cursor-pointer ${
                    isMatched
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                      : isFlipped
                      ? 'bg-indigo-600 text-white border-indigo-400'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 hover:border-indigo-400'
                  }`}
                >
                  {isFlipped ? c.text : '❓'}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
