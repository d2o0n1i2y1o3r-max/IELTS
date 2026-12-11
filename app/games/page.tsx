'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Zap,
  Trophy,
  RotateCcw,
  Mic,
  MicOff,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Heart,
  Sparkles,
} from 'lucide-react';
import { awardLearnXp, readLocalProgressSafe } from '@/lib/learn-xp';

type ActiveGame = 'runner' | 'speak_or_die' | 'speaking_challenge';
type Difficulty = 'easy' | 'medium' | 'hard';
type Topic = 'Aralash' | 'Predloglar' | 'Kollokatsiyalar' | 'Idiomalar';

interface RunnerQuestion {
  topic: Exclude<Topic, 'Aralash'>;
  q: string;
  options: [string, string, string];
  answer: string;
}

const RUNNER_QUESTIONS: RunnerQuestion[] = [
  { topic: 'Predloglar', q: 'She is interested ___ learning academic English.', options: ['in', 'on', 'at'], answer: 'in' },
  { topic: 'Predloglar', q: 'The results depend ___ accurate data analysis.', options: ['on', 'of', 'for'], answer: 'on' },
  { topic: 'Predloglar', q: 'He is responsible ___ managing the whole project.', options: ['for', 'with', 'to'], answer: 'for' },
  { topic: 'Kollokatsiyalar', q: 'We need to ___ a decision before Friday.', options: ['make', 'do', 'take'], answer: 'make' },
  { topic: 'Kollokatsiyalar', q: 'Scientists ___ research on climate change.', options: ['conduct', 'make', 'create'], answer: 'conduct' },
  { topic: 'Kollokatsiyalar', q: 'The new policy had a ___ impact on sales.', options: ['profound', 'heavy', 'tall'], answer: 'profound' },
  { topic: 'Idiomalar', q: '"Once in a blue moon" nimani anglatadi?', options: ['Juda kamdan-kam', 'Har kuni', 'Kechasi'], answer: 'Juda kamdan-kam' },
  { topic: 'Idiomalar', q: '"A piece of cake" ma’nosi nima?', options: ['Juda oson ish', 'Shirin taom', 'Qiyin muammo'], answer: 'Juda oson ish' },
  { topic: 'Idiomalar', q: '"Break the ice" nimani bildiradi?', options: ['Suhbatni boshlash', 'Muzni sindirish', 'Urushish'], answer: 'Suhbatni boshlash' },
];

const SPEAKING_TOPICS = [
  'Describe a memorable journey you have taken.',
  'Talk about a skill you would like to learn in the future.',
  'Describe a book or movie that influenced you.',
  'What are the advantages and disadvantages of social media?',
  'Describe your favorite place in your hometown.',
  'Talk about an important goal you achieved recently.',
];

export default function GamesPage() {
  const [activeGame, setActiveGame] = useState<ActiveGame>('runner');
  const [xp, setXp] = useState(0);
  const [toast, setToast] = useState('');
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  // Runner state
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [topic, setTopic] = useState<Topic>('Aralash');
  const [runnerPlaying, setRunnerPlaying] = useState(false);
  const [runnerOver, setRunnerOver] = useState(false);
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [jumping, setJumping] = useState(false);
  const [lives, setLives] = useState(3);
  const [runnerScore, setRunnerScore] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [gateProgress, setGateProgress] = useState(0); // 0..100

  // Speak or Die state
  const [sodActive, setSodActive] = useState(false);
  const [sodSeconds, setSodSeconds] = useState(60);
  const [sawDistance, setSawDistance] = useState(100); // 100 = safe, 0 = hits Preppy
  const [sodMicOn, setSodMicOn] = useState(false);
  const [sodResult, setSodResult] = useState<'won' | 'lost' | null>(null);
  const lastVoiceRef = useRef<number>(Date.now());

  // Speaking Challenge wheel state
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelTopic, setWheelTopic] = useState<string | null>(null);
  const [wheelTimer, setWheelTimer] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((p) => (p === msg ? '' : p)), 2800);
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

  const filteredQuestions = useMemo(() => {
    const list =
      topic === 'Aralash'
        ? RUNNER_QUESTIONS
        : RUNNER_QUESTIONS.filter((item) => item.topic === topic);
    return list.length > 0 ? list : RUNNER_QUESTIONS;
  }, [topic]);

  const currentRunnerQ = filteredQuestions[qIndex % filteredQuestions.length];

  // Keyboard controls for IELTS Runner
  useEffect(() => {
    if (activeGame !== 'runner' || !runnerPlaying || runnerOver) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2));
      } else if (e.key === 'ArrowUp' || e.key === ' ') {
        e.preventDefault();
        setJumping(true);
        setTimeout(() => setJumping(false), 380);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGame, runnerPlaying, runnerOver]);

  // Runner gate movement loop
  useEffect(() => {
    if (activeGame !== 'runner' || !runnerPlaying || runnerOver) return;
    const stepMs = difficulty === 'easy' ? 75 : difficulty === 'medium' ? 50 : 32;
    const id = setInterval(() => {
      setGateProgress((prev) => {
        if (prev >= 100) {
          const chosen = currentRunnerQ.options[lane];
          if (chosen === currentRunnerQ.answer) {
            setRunnerScore((s) => s + 1);
            grantXp(15);
            showToast('✅ To‘g‘ri yo‘lak! +15 XP!');
          } else {
            setLives((lv) => {
              const nextLv = lv - 1;
              if (nextLv <= 0) {
                setRunnerOver(true);
                setRunnerPlaying(false);
              }
              return nextLv;
            });
            showToast(`❌ Xato! To‘g‘ri javob: ${currentRunnerQ.answer}`);
          }
          setQIndex((i) => i + 1);
          return 0;
        }
        // Slow down near gate in easy mode
        const delta = difficulty === 'easy' && prev > 65 ? 1.4 : 2.5;
        return prev + delta;
      });
    }, stepMs);
    return () => clearInterval(id);
  }, [activeGame, runnerPlaying, runnerOver, difficulty, lane, currentRunnerQ, grantXp]);

  const startRunner = () => {
    setLives(3);
    setRunnerScore(0);
    setGateProgress(0);
    setLane(1);
    setRunnerOver(false);
    setRunnerPlaying(true);
  };

  // Speak or Die timer
  useEffect(() => {
    if (!sodActive || sodResult) return;
    const id = setInterval(() => {
      setSodSeconds((s) => {
        if (s <= 1) {
          setSodResult('won');
          setSodActive(false);
          grantXp(60);
          showToast('🏆 60 soniya chidadingiz! Preppy qutqarildi! +60 XP!');
          return 0;
        }
        return s - 1;
      });
      const silentMs = Date.now() - lastVoiceRef.current;
      setSawDistance((d) => {
        const next = silentMs > 2500 ? Math.max(0, d - 12) : Math.min(100, d + 6);
        if (next <= 0) {
          setSodResult('lost');
          setSodActive(false);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [sodActive, sodResult, grantXp]);

  // Speaking Challenge timer
  useEffect(() => {
    if (wheelTimer <= 0) return;
    const id = setInterval(() => {
      setWheelTimer((t) => {
        if (t <= 1) {
          grantXp(40);
          showToast('🎡 Speaking Challenge yakunlandi! +40 XP!');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [wheelTimer, grantXp]);

  const spinWheel = () => {
    if (wheelSpinning) return;
    setWheelSpinning(true);
    setTimeout(() => {
      const pick = SPEAKING_TOPICS[Math.floor(Math.random() * SPEAKING_TOPICS.length)];
      setWheelTopic(pick);
      setWheelSpinning(false);
      setWheelTimer(45);
    }, 900);
  };

  return (
    <div className="min-h-screen py-6 sm:py-8 px-3 sm:px-6 max-w-4xl mx-auto space-y-6">
      {/* Top Title matching GoPrep */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {activeGame === 'runner'
              ? "IELTS Runner – IELTS grammatikasi bo‘yicha bepul o‘yin"
              : activeGame === 'speak_or_die'
              ? 'Speak or Die – 60 soniya to‘xtamay gapiring'
              : 'Speaking Challenge – Barabanni aylantiring'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Uch yo‘lak, bitta to‘g‘ri javob. Predloglar, kollokatsiyalar va idiomalar tezlikda.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-500/15 text-amber-500 text-xs font-black self-start">
          <Zap className="w-4 h-4" /> {xp.toLocaleString()} XP
        </span>
      </div>

      {toast && (
        <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-500 text-xs sm:text-sm font-black text-center">
          {toast}
        </div>
      )}

      {/* MAIN GAME WINDOW (Dark Navy Card like Screenshot) */}
      <div
        className={`rounded-3xl bg-[#0B1120] border border-slate-800 shadow-2xl overflow-hidden text-white ${
          fullscreen ? 'fixed inset-3 z-50 flex flex-col' : ''
        }`}
      >
        {/* Top Bar inside Game Frame */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-[#0F172A]">
          <div className="flex items-center gap-2 text-xs font-black">
            <span className="w-2 h-2 rounded-full bg-sky-400" />
            <span>
              {activeGame === 'runner'
                ? 'IELTS Runner'
                : activeGame === 'speak_or_die'
                ? 'Speak or Die'
                : 'Speaking Challenge'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              title="Ovoz"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
            >
              {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {fullscreen ? 'Kichraytirish' : "To'liq ekran"}
            </button>
          </div>
        </div>

        {/* GAME 1: IELTS RUNNER */}
        {activeGame === 'runner' && (
          <div className="p-5 sm:p-8 flex-1 flex flex-col justify-center">
            {!runnerPlaying && !runnerOver ? (
              <div className="max-w-lg mx-auto w-full space-y-5">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black leading-tight">
                    Yugurishga<br />tayyormisiz?
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Chetlaning, sakrang va to‘g‘ri javob tomon yuguring.
                  </p>
                </div>

                {/* Qanday o'ynaladi */}
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5 text-xs">
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    QANDAY O&apos;YNALADI
                  </div>
                  <div className="flex items-center gap-3 text-slate-300">
                    <span className="px-2 py-1 rounded bg-slate-800 font-mono">← → ↑</span>
                    <span>Strelkalar — yo‘lak almashtiradi, probel tugmasi — sakratadi.</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-300">
                    <span className="px-2 py-1 rounded bg-slate-800 font-mono">📱</span>
                    <span>Yonga bosing — yo‘lak almashtiradi, yuqoriga bosing — sakraysiz.</span>
                  </div>
                </div>

                {/* Qiyinlik */}
                <div className="space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    QIYINLIK
                  </div>
                  {(
                    [
                      { id: 'easy' as Difficulty, title: 'Oson', band: 'Band 4.0–5.5', desc: 'Sekinroq yugurasiz, har bir javob darvozasi oldidan esa dunyo sekinlashadi.' },
                      { id: 'medium' as Difficulty, title: "O'rtacha", band: 'Band 6.0–7.0', desc: 'Bunda ham sekinroq yugurasiz, lekin savol oldidan dunyo sekinlashmaydi.' },
                      { id: 'hard' as Difficulty, title: 'Qiyin', band: 'Band 7.5–9.0', desc: 'To‘liq tezlik. Savolni u sizga uchib kelayotganda o‘qiysiz.' },
                    ]
                  ).map((d) => {
                    const active = difficulty === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDifficulty(d.id)}
                        className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                          active
                            ? 'bg-teal-950/60 border-teal-400'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-white">
                            {active ? '✓ ' : ''}{d.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] font-bold text-teal-300">
                            {d.band}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{d.desc}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Mavzu */}
                <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                  <span className="font-bold text-slate-400 uppercase text-[10px]">MAVZU</span>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as Topic)}
                    className="bg-transparent text-white font-bold outline-none cursor-pointer"
                  >
                    <option value="Aralash" className="bg-slate-900">Aralash</option>
                    <option value="Predloglar" className="bg-slate-900">Predloglar</option>
                    <option value="Kollokatsiyalar" className="bg-slate-900">Kollokatsiyalar</option>
                    <option value="Idiomalar" className="bg-slate-900">Idiomalar</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={startRunner}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/30 cursor-pointer transition"
                >
                  <Play className="w-4 h-4 fill-white" /> O&apos;ynash
                </button>
              </div>
            ) : runnerOver ? (
              <div className="max-w-md mx-auto text-center space-y-4 py-8">
                <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
                <h3 className="text-2xl font-black">O&apos;yin tugadi!</h3>
                <p className="text-sm text-slate-300">
                  Siz <strong>{runnerScore}</strong> ta to‘g‘ri darvozadan o‘tdingiz!
                </p>
                <button
                  type="button"
                  onClick={startRunner}
                  className="px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-black text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Qayta o&apos;ynash
                </button>
              </div>
            ) : (
              /* Active 3-Lane Runner Track */
              <div className="max-w-xl mx-auto w-full space-y-4">
                <div className="flex items-center justify-between text-xs font-black">
                  <div className="flex items-center gap-1 text-rose-400">
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <Heart key={idx} className={`w-4 h-4 ${idx < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-700'}`} />
                    ))}
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400">
                    Ball: {runnerScore}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRunnerPlaying(false)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    Chiqish
                  </button>
                </div>

                {/* Question Banner */}
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-700 text-center">
                  <p className="text-sm sm:text-base font-black text-white">{currentRunnerQ.q}</p>
                </div>

                {/* 3 Lanes */}
                <div className="relative h-64 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-3 overflow-hidden">
                  {/* Approaching Answer Gates */}
                  {[0, 1, 2].map((lIdx) => (
                    <div
                      key={lIdx}
                      onClick={() => setLane(lIdx as 0 | 1 | 2)}
                      className={`relative border-r last:border-r-0 border-slate-800/80 flex flex-col items-center justify-between p-2 cursor-pointer transition ${
                        lane === lIdx ? 'bg-sky-500/10' : ''
                      }`}
                    >
                      <div
                        className="w-full py-2 px-1 rounded-xl bg-indigo-600/90 border border-indigo-400 text-center text-xs font-black text-white shadow-md transition-all"
                        style={{ marginTop: `${Math.min(72, gateProgress * 0.72)}%` }}
                      >
                        {currentRunnerQ.options[lIdx]}
                      </div>

                      {lane === lIdx && (
                        <div className={`text-3xl transition-transform ${jumping ? '-translate-y-6 scale-110' : ''}`}>
                          🏃
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Mobile Touch Controls */}
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0))}
                    className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setJumping(true);
                      setTimeout(() => setJumping(false), 380);
                    }}
                    className="w-12 h-12 rounded-xl bg-orange-500 hover:bg-orange-600 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowUp className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2))}
                    className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* GAME 2: SPEAK OR DIE */}
        {activeGame === 'speak_or_die' && (
          <div className="p-6 sm:p-10 text-center space-y-5">
            <div className="text-4xl animate-spin inline-block">⚙️</div>
            <h2 className="text-2xl font-black">Speak or Die (60 soniya)</h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
              60 soniya to‘xtamay gapiring — aks holda arra Preppy&apos;ga yetadi! Har gapirganingizda &quot;Gapiryapman&quot; tugmasini bosing.
            </p>
            <div className="max-w-md mx-auto p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex justify-between text-xs font-black">
                <span className="text-rose-400">⏱️ {sodSeconds}s qoldi</span>
                <span className="text-emerald-400">Xavfsizlik: {sawDistance}%</span>
              </div>
              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-rose-500 to-emerald-500 transition-all" style={{ width: `${sawDistance}%` }} />
              </div>
            </div>
            {sodResult ? (
              <div className="space-y-3">
                <p className="text-lg font-black text-amber-400">
                  {sodResult === 'won' ? '🏆 Tabriklaymiz! Preppy qutqarildi! (+60 XP)' : '💥 Arra yetib keldi! Qayta urinib ko‘ring.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSodSeconds(60);
                    setSawDistance(100);
                    setSodResult(null);
                    setSodActive(true);
                    lastVoiceRef.current = Date.now();
                  }}
                  className="px-6 py-3 rounded-2xl bg-orange-500 font-black text-xs cursor-pointer"
                >
                  Qayta boshlash
                </button>
              </div>
            ) : sodActive ? (
              <button
                type="button"
                onClick={() => {
                  lastVoiceRef.current = Date.now();
                  setSodMicOn(true);
                  setTimeout(() => setSodMicOn(false), 300);
                }}
                className={`px-6 py-4 rounded-2xl font-black text-sm inline-flex items-center gap-2 cursor-pointer transition ${
                  sodMicOn ? 'bg-emerald-500 scale-105' : 'bg-sky-600 hover:bg-sky-500'
                }`}
              >
                {sodMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                Gapiryapman! (Bosib turing)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSodSeconds(60);
                  setSawDistance(100);
                  setSodResult(null);
                  setSodActive(true);
                  lastVoiceRef.current = Date.now();
                }}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 font-black text-sm cursor-pointer"
              >
                ▶ Boshlash
              </button>
            )}
          </div>
        )}

        {/* GAME 3: SPEAKING CHALLENGE */}
        {activeGame === 'speaking_challenge' && (
          <div className="p-6 sm:p-10 text-center space-y-5">
            <Sparkles className="w-10 h-10 text-amber-400 mx-auto" />
            <h2 className="text-2xl font-black">Speaking Challenge</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Barabanni aylantiring, tasodifiy IELTS Speaking mavzusini oling va 45 soniya to‘xtamay gapiring!
            </p>
            {wheelTopic && (
              <div className="max-w-md mx-auto p-4 rounded-2xl bg-slate-900 border border-amber-500/40 space-y-2">
                <div className="text-xs font-black text-amber-400">🎯 SIZNING MAVZUYINGIZ:</div>
                <p className="text-sm font-bold text-white">{wheelTopic}</p>
                {wheelTimer > 0 && (
                  <div className="text-xs font-black text-emerald-400">⏱️ {wheelTimer} soniya qoldi</div>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={spinWheel}
              disabled={wheelSpinning}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 hover:brightness-110 font-black text-sm cursor-pointer"
            >
              {wheelSpinning ? '🎡 Aylanmoqda...' : '🎡 Barabanni aylantirish'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom: "Yana bepul o'yinlar" section matching Screenshot 2 */}
      <div className="space-y-3 pt-2">
        <h2 className="text-lg font-black text-slate-900 dark:text-white">Yana bepul o&apos;yinlar</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#0B1120] border border-slate-800 p-5 text-white flex items-center justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-base font-black">
                {activeGame === 'speak_or_die' ? 'IELTS Runner' : 'Speak or Die'}
              </h3>
              <p className="text-xs text-slate-400">
                {activeGame === 'speak_or_die'
                  ? '3 yo‘lakli IELTS grammatika poygasi.'
                  : "60 soniya to'xtamay gapiring — aks holda arra Preppy'ga yetadi."}
              </p>
              <button
                type="button"
                onClick={() => setActiveGame(activeGame === 'speak_or_die' ? 'runner' : 'speak_or_die')}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Bepul o&apos;ynash
              </button>
            </div>
            <div className="text-4xl shrink-0">{activeGame === 'speak_or_die' ? '🏃' : '⚙️'}</div>
          </div>

          <div className="rounded-2xl bg-[#0B1120] border border-slate-800 p-5 text-white flex items-center justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-base font-black">
                {activeGame === 'speaking_challenge' ? 'IELTS Runner' : 'Speaking Challenge'}
              </h3>
              <p className="text-xs text-slate-400">
                {activeGame === 'speaking_challenge'
                  ? 'Predloglar, kollokatsiyalar va idiomalar tezlikda.'
                  : 'Barabanni aylantiring, mavzu oling, to‘xtamay gapiring.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveGame(activeGame === 'speaking_challenge' ? 'runner' : 'speaking_challenge')}
                className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Bepul o&apos;ynash
              </button>
            </div>
            <div className="text-4xl shrink-0">{activeGame === 'speaking_challenge' ? '🏃' : '🎡'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
