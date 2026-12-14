'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, CheckCircle2, Circle, Flame, ArrowRight, Target } from 'lucide-react';

interface StudyTask {
  id: string;
  title: string;
  module: string;
  duration: string;
  href: string;
}

const DAILY_TASKS: StudyTask[] = [
  {
    id: 'part2-cue',
    title: 'Complete 1 IELTS Speaking Part 2 Cue Card',
    module: 'Speaking Part 2',
    duration: '5 mins',
    href: '/session',
  },
  {
    id: 'part3-abstract',
    title: 'Practice 5 Part 3 Abstract Questions',
    module: 'Speaking Part 3',
    duration: '10 mins',
    href: '/questions',
  },
  {
    id: 'collocations',
    title: 'Review 10 Band 8+ Academic Collocations',
    module: 'Lexical Resource',
    duration: '8 mins',
    href: '/guide',
  },
  {
    id: 'full-mock',
    title: 'Complete 1 Full Mock Interview',
    module: 'Full Simulation',
    duration: '15 mins',
    href: '/full-test',
  },
];

export default function StudyPlanPage() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [targetBand, setTargetBand] = useState<string>('7.5');
  const [streakDays, setStreakDays] = useState<number>(1);

  const todayKey = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`ieltso_study_plan_${todayKey}`);
      if (saved) setCompletedIds(JSON.parse(saved));
      const savedBand = localStorage.getItem('ieltso_target_band');
      if (savedBand) setTargetBand(savedBand);
      const savedStreak = Number(localStorage.getItem('ieltso_study_streak') || '1');
      setStreakDays(savedStreak > 0 ? savedStreak : 1);
    } catch {}
  }, [todayKey]);

  const toggleTask = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(`ieltso_study_plan_${todayKey}`, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleBandChange = (band: string) => {
    setTargetBand(band);
    try {
      localStorage.setItem('ieltso_target_band', band);
    } catch {}
  };

  const completedCount = completedIds.length;
  const totalCount = DAILY_TASKS.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            <CalendarCheck className="w-4 h-4" strokeWidth={1.5} />
            Daily Study Plan
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Structured IELTS Preparation
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Consistent daily practice tailored to your target Band {targetBand}+ goal.
          </p>
        </div>

        {/* Streak & Target Band */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <Flame className="w-4 h-4 text-amber-500" strokeWidth={1.5} />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {streakDays}-Day Streak
            </span>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <Target className="w-4 h-4 text-slate-500" strokeWidth={1.5} />
            <select
              value={targetBand}
              onChange={(e) => handleBandChange(e.target.value)}
              aria-label="Target Band Score"
              className="bg-transparent text-sm font-bold text-slate-900 dark:text-white outline-none cursor-pointer"
            >
              <option value="6.5" className="bg-slate-900">Target 6.5</option>
              <option value="7.0" className="bg-slate-900">Target 7.0</option>
              <option value="7.5" className="bg-slate-900">Target 7.5+</option>
              <option value="8.0" className="bg-slate-900">Target 8.0+</option>
            </select>
          </div>
        </div>
      </div>

      {/* Progress Bar Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Today&apos;s Progress: {completedCount}/{totalCount} Tasks Completed
          </span>
          <span className="font-mono font-bold text-brand-600 dark:text-brand-400">
            {progressPct}%
          </span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-blue-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-3">
        {DAILY_TASKS.map((task) => {
          const isDone = completedIds.includes(task.id);
          return (
            <div
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className={`cursor-pointer flex items-center justify-between gap-4 p-5 rounded-2xl border transition-all ${
                isDone
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <button
                  type="button"
                  aria-label={isDone ? 'Mark as incomplete' : 'Mark as complete'}
                  className="shrink-0 text-slate-400 hover:text-brand-500 transition-colors"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" strokeWidth={1.5} />
                  ) : (
                    <Circle className="w-6 h-6" strokeWidth={1.5} />
                  )}
                </button>
                <div className="min-w-0">
                  <p
                    className={`font-semibold text-sm sm:text-base ${
                      isDone
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {task.module} · {task.duration}
                  </p>
                </div>
              </div>

              <Link
                href={task.href}
                onClick={(e) => e.stopPropagation()}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-brand-600 hover:text-white transition-colors"
              >
                Start <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
