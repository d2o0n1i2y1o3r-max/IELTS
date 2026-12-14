'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { ExamPart, Question, PracticeSession } from '@/lib/types';
import {
  Mic,
  ArrowRight,
  BookOpen,
  Award,
  History,
  Layers,
  MessageSquare,
  FileText,
  Users,
  Compass,
  MapPin,
  Briefcase,
  Cpu,
  Coffee,
  Star,
  UserCheck,
  Leaf,
  Globe,
  Grid,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LandingExperience from '@/components/LandingExperience';

export default function HomePage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { setSelectedPart, setSelectedTopic, setCurrentQuestion, setHistory, history } = useAppStore();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<ExamPart>('part1');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Topics');

  useEffect(() => {
    // Show clean landing page (O'yinlar, Vositalar, Qo'llanma) when user hasn't registered yet
    if (typeof window !== 'undefined') {
      try {
        const savedProfile = localStorage.getItem('ielts_user_profile');
        if (!savedProfile) {
          setHasProfile(false);
          setLoading(false);
          return;
        }
        setHasProfile(true);
      } catch (e) {
        console.warn('Profile check error:', e);
      }
    }

    async function loadData() {
      try {
        const [qRes, hRes] = await Promise.all([
          fetch('/api/questions'),
          fetch('/api/history')
        ]);
        const qData = await qRes.json();
        const hData = await hRes.json();

        if (qData.questions) setQuestions(qData.questions);
        if (hData.history) setHistory(hData.history);
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [setHistory]);

  const examFormats: { id: ExamPart; title: string; desc: string; badge: string; icon: React.ElementType }[] = [
    {
      id: 'part1',
      title: 'IELTS Part 1',
      desc: 'Everyday topics, introductions, and short personal questions.',
      badge: '4-5 Mins',
      icon: MessageSquare,
    },
    {
      id: 'part2',
      title: 'IELTS Part 2',
      desc: 'Long turn cue card with 1 minute preparation and 2 minutes speaking.',
      badge: '1m Prep + 2m Talk',
      icon: FileText,
    },
    {
      id: 'part3',
      title: 'IELTS Part 3',
      desc: 'Abstract discussion and analytical follow-up questions.',
      badge: '4-5 Mins',
      icon: Users,
    },
    {
      id: 'cefr',
      title: 'CEFR Speaking',
      desc: 'Structured B1–C1 proficiency assessment across everyday & academic themes.',
      badge: 'B1 - C1 Level',
      icon: Compass,
    },
  ];

  const topicsList: { name: string; icon: React.ElementType; partTag?: string }[] = [
    { name: 'All Topics', icon: Grid },
    { name: 'Hometown & Neighborhood', icon: MapPin, partTag: 'Part 1' },
    { name: 'Work & Education', icon: Briefcase, partTag: 'Part 1/3' },
    { name: 'Technology & Daily Life', icon: Cpu, partTag: 'Part 1/3' },
    { name: 'Free Time & Hobbies', icon: Coffee, partTag: 'Part 1' },
    { name: 'Memorable Experiences', icon: Star, partTag: 'Part 2' },
    { name: 'People & Role Models', icon: UserCheck, partTag: 'Part 2' },
    { name: 'Environment & Nature', icon: Leaf, partTag: 'Part 3' },
    { name: 'Tourism & Globalization', icon: Globe, partTag: 'Part 3' },
  ];

  const startPracticeSession = (questionToStart?: Question, partOverride?: ExamPart) => {
    const targetPart = partOverride || activeTab;
    let target = questionToStart;
    if (!target) {
      const filtered = questions.filter((q) => {
        const matchesPart = q.part === targetPart || targetPart === 'cefr';
        const matchesTopic = selectedCategory === 'All Topics' || q.topic === selectedCategory;
        return matchesPart && matchesTopic;
      });

      if (filtered.length > 0) {
        target = filtered[Math.floor(Math.random() * filtered.length)];
      } else {
        const partOnly = questions.filter((q) => q.part === targetPart || targetPart === 'cefr');
        target = partOnly.length > 0 ? partOnly[Math.floor(Math.random() * partOnly.length)] : questions[0];
      }
    }

    if (target) {
      setSelectedPart(target.part);
      setSelectedTopic(selectedCategory !== 'All Topics' ? selectedCategory : target.topic);
      setCurrentQuestion(target);
      router.push('/session');
    }
  };

  const completedCount = history.length;
  const latestSession: PracticeSession | undefined = history[0];
  const avgScore =
    completedCount > 0
      ? (history.reduce((acc, curr) => acc + (curr.evaluation?.overallBand || 6.0), 0) / completedCount).toFixed(1)
      : '0.0';

  if (hasProfile === false) {
    return <LandingExperience onStart={() => router.push('/auth?register=1')} />;
  }

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-brand-950 rounded-3xl p-8 sm:p-12 text-white shadow-2xl border border-slate-800">
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 text-slate-200 border border-white/10 text-xs font-semibold uppercase tracking-wider">
            <Mic className="w-3.5 h-3.5 text-brand-400" strokeWidth={1.5} />
            AI-Powered Speaking Examiner
          </div>

          <h1 className="text-3xl sm:text-5xl font-black leading-tight tracking-tight">
            Master IELTS & CEFR Speaking with Precision
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
            Practice realistic exam conditions with instant Band Score estimates, lexical upgrades, and Band 8.5+ rewrites.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => router.push('/full-test')}
              className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-500 to-blue-600 hover:from-brand-600 hover:to-blue-700 text-white font-bold rounded-2xl shadow-xl shadow-brand-500/30 hover:scale-[1.02] active:scale-95 transition-all text-base"
            >
              <Mic className="w-5 h-5" strokeWidth={1.5} />
              Start Full Mock Test
            </button>

            <button
              onClick={() => router.push('/questions')}
              className="flex items-center gap-2 px-6 py-4 bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-semibold rounded-2xl border border-slate-700 transition-all text-base"
            >
              <BookOpen className="w-5 h-5 text-slate-300" strokeWidth={1.5} />
              Browse Question Bank
            </button>
          </div>
        </div>

        {/* Decorative Blurred Orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full filter blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-blue-500/10 rounded-full filter blur-3xl pointer-events-none" />
      </section>

      {/* Quick Stats Overview (only when completedCount > 0) or Sample AI Evaluation Preview */}
      {completedCount > 0 ? (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl text-slate-700 dark:text-slate-200">
              <Award className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Latest Band Score
              </div>
              <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                {latestSession ? latestSession.evaluation?.overallBand.toFixed(1) : '—'}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl text-slate-700 dark:text-slate-200">
              <History className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Completed Sessions
              </div>
              <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                {completedCount}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl text-slate-700 dark:text-slate-200">
              <SlidersHorizontal className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Average Score
              </div>
              <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                {avgScore}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                Sample AI Evaluation Preview
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                What your instant feedback looks like
              </h2>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-black font-mono text-lg">
              Band 7.5
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Fluency & Coherence</p>
              <p className="text-xl font-black font-mono text-slate-900 dark:text-white mt-1">7.5</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Clear logical progression with natural discourse markers.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Lexical Resource</p>
              <p className="text-xl font-black font-mono text-slate-900 dark:text-white mt-1">7.5</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Effective idiomatic phrasing and topic-specific collocations.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Grammatical Range</p>
              <p className="text-xl font-black font-mono text-slate-900 dark:text-white mt-1">7.5</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Mix of complex clauses with minor article slips.</p>
            </div>
          </div>
        </section>
      )}

      {/* Select Practice Format Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {t('home.select_part')}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Choose your target IELTS module or CEFR speaking test module.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {examFormats.map((fmt) => {
            const isSelected = activeTab === fmt.id;
            const FormatIcon = fmt.icon;
            return (
              <div
                key={fmt.id}
                onClick={() => setActiveTab(fmt.id)}
                className={`cursor-pointer p-6 rounded-3xl border transition-all duration-200 space-y-4 relative flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 border-brand-500 shadow-xl shadow-brand-500/10 ring-2 ring-brand-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200">
                      <FormatIcon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
                      {fmt.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{fmt.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {fmt.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTab(fmt.id);
                    startPracticeSession(undefined, fmt.id);
                  }}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    isSelected
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-brand-500 hover:text-white'
                  }`}
                >
                  Start {fmt.title} <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Select Topic Category */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {t('home.select_topic')}
          </h2>
          <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950 px-3 py-1 rounded-full border border-brand-200 dark:border-brand-900">
            Selected: {selectedCategory}
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {topicsList.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            const TopicIcon = cat.icon;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.name);
                  setSelectedTopic(cat.name);
                }}
                className={`px-4 py-2.5 text-xs font-bold rounded-2xl border transition-all cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-600/30'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <TopicIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span>{cat.name}</span>
                {cat.partTag && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {cat.partTag}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Features Overview */}
      <section className="bg-slate-100/70 dark:bg-slate-900/60 rounded-3xl p-8 border border-slate-200/80 dark:border-slate-800 space-y-6">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white text-center">
          Why IELTSO?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200">
              <Mic className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">Real-Time Speech Transcription</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Speak naturally with continuous voice capture and zero premature cutoffs during thinking pauses.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200">
              <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">Band 8.5+ Rewrites & Feedback</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Detailed evaluation of Fluency & Coherence, Lexical Resource, Grammatical Range, and Band 8.5+ Rewrites.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200">
              <Layers className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">Full IELTS & CEFR Coverage</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Structured practice across Speaking, Writing, Reading, and Listening with progress tracking.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
