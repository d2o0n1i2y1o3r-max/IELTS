'use client';

import React, { useEffect, useState } from 'react';
import { Award, Trophy, CheckCircle2, Lock } from 'lucide-react';
import { useAppStore } from '@/lib/store';

interface Milestone {
  id: string;
  title: string;
  description: string;
  icon: 'award' | 'trophy';
  unlocked: boolean;
  unlockedAt?: string;
  progressCurrent: number;
  progressTarget: number;
  progressLabel: string;
}

export default function AchievementsPage() {
  const { history, setHistory } = useAppStore();
  const [streakDays, setStreakDays] = useState<number>(1);

  useEffect(() => {
    if (history.length === 0) {
      fetch('/api/history')
        .then((r) => r.json())
        .then((d) => {
          if (d.history) setHistory(d.history);
        })
        .catch(() => {});
    }
    try {
      const s = Number(localStorage.getItem('ieltso_study_streak') || '1');
      setStreakDays(s > 0 ? s : 1);
    } catch {}
  }, [history.length, setHistory]);

  const completedCount = history.length;
  const highestBand = history.reduce((max, s) => Math.max(max, s.evaluation?.overallBand || 0), 0);
  const highestFluencyOrLexical = history.reduce((max, s) => {
    const ev = s.evaluation as Record<string, unknown> | undefined;
    const fc = Number(ev?.fluencyCoherence || ev?.fluency || 0);
    const lr = Number(ev?.lexicalResource || ev?.vocabulary || 0);
    return Math.max(max, fc, lr, s.evaluation?.overallBand || 0);
  }, 0);
  const uniqueTopics = new Set(
    history.map((s) => (s as unknown as Record<string, unknown>).topic as string | undefined).filter(Boolean)
  ).size;
  const hasFullPart2 = history.some((s) => {
    const rec = s as unknown as Record<string, unknown>;
    return rec.part === 'part2' && Number(rec.durationSeconds || rec.duration || 0) >= 115;
  });

  const milestones: Milestone[] = [
    {
      id: 'first-mock',
      title: 'First Mock Completed',
      description: 'Complete your first full IELTS Speaking simulation.',
      icon: 'award',
      unlocked: completedCount >= 1,
      unlockedAt: completedCount >= 1 ? history[history.length - 1]?.createdAt?.slice(0, 10) : undefined,
      progressCurrent: Math.min(1, completedCount),
      progressTarget: 1,
      progressLabel: `${Math.min(1, completedCount)}/1 session`,
    },
    {
      id: 'band-7',
      title: 'Band 7.0+ Club',
      description: 'Score Band 7.0 or higher in an AI evaluation.',
      icon: 'trophy',
      unlocked: highestBand >= 7.0,
      unlockedAt: highestBand >= 7.0 ? 'Achieved' : undefined,
      progressCurrent: Math.min(7.0, highestBand),
      progressTarget: 7.0,
      progressLabel: highestBand > 0 ? `Best: Band ${highestBand.toFixed(1)}` : '0.0 / 7.0',
    },
    {
      id: 'band-8',
      title: 'Band 8.0+ Mastery',
      description: 'Achieve Band 8.0+ in Fluency & Lexical Resource.',
      icon: 'trophy',
      unlocked: highestFluencyOrLexical >= 8.0,
      unlockedAt: highestFluencyOrLexical >= 8.0 ? 'Achieved' : undefined,
      progressCurrent: Math.min(8.0, highestFluencyOrLexical),
      progressTarget: 8.0,
      progressLabel:
        highestFluencyOrLexical > 0 ? `Best: ${highestFluencyOrLexical.toFixed(1)}` : '0.0 / 8.0',
    },
    {
      id: 'streak-7',
      title: '7-Day Consistency',
      description: 'Practice IELTS Speaking 7 days in a row.',
      icon: 'award',
      unlocked: streakDays >= 7,
      unlockedAt: streakDays >= 7 ? 'Achieved' : undefined,
      progressCurrent: Math.min(7, streakDays),
      progressTarget: 7,
      progressLabel: `${Math.min(7, streakDays)}/7 days`,
    },
    {
      id: 'topic-explorer',
      title: 'Topic Explorer',
      description: 'Complete sessions across at least 5 different IELTS topic categories.',
      icon: 'award',
      unlocked: uniqueTopics >= 5,
      unlockedAt: uniqueTopics >= 5 ? 'Achieved' : undefined,
      progressCurrent: Math.min(5, uniqueTopics),
      progressTarget: 5,
      progressLabel: `${Math.min(5, uniqueTopics)}/5 topics`,
    },
    {
      id: 'cue-card-pro',
      title: 'Cue Card Pro',
      description: 'Speak for the full 2 minutes in Part 2 without pausing prematurely.',
      icon: 'trophy',
      unlocked: hasFullPart2,
      unlockedAt: hasFullPart2 ? 'Achieved' : undefined,
      progressCurrent: hasFullPart2 ? 1 : 0,
      progressTarget: 1,
      progressLabel: hasFullPart2 ? '1/1 completed' : '0/1 completed',
    },
  ];

  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
            <Trophy className="w-4 h-4" strokeWidth={1.5} />
            Academic Milestones
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Achievements &amp; Trophies
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track your verified IELTS Speaking milestones and band score progression.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-sm font-bold text-slate-900 dark:text-white">
          {unlockedCount} / {milestones.length} Unlocked
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {milestones.map((m) => {
          const pct = Math.round((m.progressCurrent / m.progressTarget) * 100);
          const Icon = m.icon === 'trophy' ? Trophy : Award;

          return (
            <div
              key={m.id}
              className={`p-6 rounded-3xl border transition-all flex flex-col justify-between gap-4 ${
                m.unlocked
                  ? 'bg-white dark:bg-slate-900 border-amber-500/40 shadow-md shadow-amber-500/5'
                  : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-85'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                      m.unlocked
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="font-bold text-base text-slate-900 dark:text-white">
                      {m.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                </div>

                {m.unlocked ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0">
                    <Lock className="w-3 h-3" strokeWidth={1.5} />
                    In Progress
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    {m.unlocked && m.unlockedAt ? `Unlocked: ${m.unlockedAt}` : m.progressLabel}
                  </span>
                  <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {pct}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      m.unlocked ? 'bg-amber-500' : 'bg-slate-400 dark:bg-slate-600'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
