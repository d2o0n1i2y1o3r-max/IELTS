'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Wrench,
  Calculator,
  FileText,
  Clock,
  Mic,
  PenTool,
  BookOpen,
  Headphones,
  GraduationCap,
  Bot,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

function roundIeltsBand(avg: number) {
  return Math.round(avg * 2) / 2;
}

const ACADEMIC_UPGRADES = [
  { basic: 'good', academic: 'beneficial / advantageous / exemplary' },
  { basic: 'bad', academic: 'detrimental / adverse / harmful' },
  { basic: 'important', academic: 'paramount / pivotal / indispensable' },
  { basic: 'big', academic: 'substantial / considerable / immense' },
  { basic: 'show', academic: 'illustrate / demonstrate / elucidate' },
  { basic: 'use', academic: 'utilize / employ / harness' },
  { basic: 'make', academic: 'generate / foster / cultivate' },
  { basic: 'think', academic: 'contend / assert / maintain' },
];

export default function ToolsPage() {
  // 1. Band Score Calculator
  const [lBand, setLBand] = useState(6.5);
  const [rBand, setRBand] = useState(6.5);
  const [wBand, setWBand] = useState(6.0);
  const [sBand, setSBand] = useState(6.5);

  const overallBand = useMemo(
    () => roundIeltsBand((lBand + rBand + wBand + sBand) / 4),
    [lBand, rBand, wBand, sBand]
  );

  const cefrLevel = useMemo(() => {
    if (overallBand >= 8.5) return 'C2 (Mastery)';
    if (overallBand >= 7.0) return 'C1 (Advanced)';
    if (overallBand >= 5.5) return 'B2 (Upper-Intermediate)';
    if (overallBand >= 4.0) return 'B1 (Intermediate)';
    return 'A2 (Elementary)';
  }, [overallBand]);

  // 2. Essay Word Counter
  const [essayText, setEssayText] = useState('');
  const wordCount = useMemo(
    () => essayText.trim().split(/\s+/).filter(Boolean).length,
    [essayText]
  );
  const sentenceCount = useMemo(
    () => essayText.split(/[.!?]+/).filter((s) => s.trim().length > 0).length,
    [essayText]
  );

  // 3. IELTS Exam Timer
  const [secondsLeft, setSecondsLeft] = useState(40 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 text-blue-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            <Wrench className="w-3.5 h-3.5" />
            Qulfdan Ochilgan IELTS Vositalari
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Vositalar Markazi
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Band kalkulyator, insho so‘z hisoblagich, akademik lug‘at kuchaytirgich, imtihon taymeri va barcha AI modullar ochiq!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            Bosh sahifa
          </Link>
          <Link
            href="/games"
            className="px-4 py-2 rounded-2xl bg-orange-500/15 text-orange-500 text-xs font-extrabold hover:bg-orange-500/25 transition"
          >
            O&apos;yinlar
          </Link>
          <Link
            href="/guide"
            className="px-4 py-2 rounded-2xl bg-emerald-500/15 text-emerald-500 text-xs font-extrabold hover:bg-emerald-500/25 transition"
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

      {/* Quick Unlocked AI Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { href: '/speaking', icon: Mic, title: 'Speaking AI', desc: 'Part 1/2/3 intervyu va jonli tahlil', color: 'text-orange-500 bg-orange-500/10' },
          { href: '/writing', icon: PenTool, title: 'Writing Tekshiruv', desc: 'Task 1 va Task 2 insholarni tekshirish', color: 'text-blue-500 bg-blue-500/10' },
          { href: '/reading', icon: BookOpen, title: 'Reading Mashqlari', desc: 'Akademik matnlar va savollar', color: 'text-emerald-500 bg-emerald-500/10' },
          { href: '/listening', icon: Headphones, title: 'Listening Moduli', desc: 'Audio testlar va tahlil', color: 'text-violet-500 bg-violet-500/10' },
          { href: '/ai-tutor', icon: GraduationCap, title: 'AI Ustoz (Katta Ekran)', desc: 'Shaxsiy AI ustoz bilan mashg‘ulot', color: 'text-rose-500 bg-rose-500/10' },
          { href: '/mascot', icon: Bot, title: 'AI Maskot', desc: 'Interaktiv suhbatdosh yordamchi', color: 'text-amber-500 bg-amber-500/10' },
        ].map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-brand-500/50 shadow-xs transition flex items-start justify-between gap-3 group"
            >
              <div className="flex items-start gap-3">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${mod.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-black text-slate-900 dark:text-white group-hover:text-brand-500 transition">
                    {mod.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{mod.desc}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition shrink-0 mt-1" />
            </Link>
          );
        })}
      </div>

      {/* Interactive Calculator & Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Band Score Calculator */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator className="w-5 h-5 text-blue-500" />
              IELTS Overall Band Kalkulyatori
            </h2>
            <span className="px-3 py-1 rounded-full bg-brand-500/15 text-brand-500 text-xs font-black">
              {cefrLevel}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Listening', val: lBand, set: setLBand },
              { label: 'Reading', val: rBand, set: setRBand },
              { label: 'Writing', val: wBand, set: setWBand },
              { label: 'Speaking', val: sBand, set: setSBand },
            ].map((item) => (
              <div key={item.label} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 space-y-2">
                <div className="flex justify-between text-xs font-black">
                  <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
                  <span className="text-blue-500">Band {item.val.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={9}
                  step={0.5}
                  value={item.val}
                  onChange={(e) => item.set(parseFloat(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase opacity-80">Yakuniy IELTS Ballingiz</div>
              <div className="text-3xl font-black mt-0.5">Band {overallBand.toFixed(1)}</div>
            </div>
            <div className="text-right text-xs opacity-90">
              <div>CEFR: {cefrLevel}</div>
              <div>Rasmiy 0.5 yaxlitlash qoidasi</div>
            </div>
          </div>
        </div>

        {/* IELTS Exam Timer */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-5 shadow-sm">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              Imtihon Taymeri
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Writing Task 1/2 yoki Reading mashqi uchun vaqtni nazorat qiling.</p>
          </div>

          <div className="text-center py-6 rounded-2xl bg-slate-950 text-white border border-slate-800">
            <div className="text-5xl font-black tracking-wider font-mono">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {[20, 40, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(m * 60);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold cursor-pointer"
              >
                {m} daq
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="flex-1 py-3 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'To‘xtatish' : 'Boshlash'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(40 * 60);
              }}
              className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Essay Word Counter + Academic C1/C2 Upgrades */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" />
              Insho So‘z Hisoblagichi (Task 1: 150+ · Task 2: 250+)
            </h2>
            <div className="flex gap-2 text-xs font-black">
              <span className={`px-2.5 py-1 rounded-full ${wordCount >= 250 ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>
                {wordCount} so‘z
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                {sentenceCount} gap
              </span>
            </div>
          </div>

          <textarea
            rows={7}
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            placeholder="IELTS Writing Task 1 yoki Task 2 inshoingizni shu yerga yozib so‘zlar sonini tekshiring..."
            className="w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-500" />
            Band 8.0+ Akademik So‘z Almashtirish
          </h2>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {ACADEMIC_UPGRADES.map((u) => (
              <div
                key={u.basic}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-bold text-slate-400 line-through">{u.basic}</span>
                <span className="font-black text-emerald-500 text-right">{u.academic}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
