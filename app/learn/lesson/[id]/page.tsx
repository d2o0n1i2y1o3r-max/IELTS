'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { Lesson, Exercise, LearnProgress, GameMode, GAME_MODES } from '@/lib/types';
import { awardLearnXp, mergeAndSaveProgress, readLocalProgressSafe, readStoredUserSafe } from '@/lib/learn-xp';
import { consumeWrongAnswerEnergy, getEnergyState } from '@/lib/gamification';
import { ArrowRight, CheckCircle, AlertCircle, Loader2, BookOpen, Crown, Gem, Shield, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

// Exercise components
import MultipleChoiceExercise from '@/components/exercises/MultipleChoiceExercise';
import FillBlankExercise from '@/components/exercises/FillBlankExercise';
import MatchPairsExercise from '@/components/exercises/MatchPairsExercise';
import ErrorCorrectionExercise from '@/components/exercises/ErrorCorrectionExercise';
import ListeningExercise from '@/components/exercises/ListeningExercise';
import SpeakingExercise from '@/components/exercises/SpeakingExercise';
import WritingExercise from '@/components/exercises/WritingExercise';
import ReadingExercise from '@/components/exercises/ReadingExercise';
import TopicTheoryModal from '@/components/TopicTheoryModal';

function normalizeAnswerText(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:()]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\bhe's\b/g, 'he is')
    .replace(/\bshe's\b/g, 'she is')
    .replace(/\bit's\b/g, 'it is')
    .replace(/\bthey're\b/g, 'they are')
    .replace(/\bwe're\b/g, 'we are')
    .replace(/\byou're\b/g, 'you are')
    .replace(/\bdon't\b/g, 'do not')
    .replace(/\bdoesn't\b/g, 'does not')
    .replace(/\bdidn't\b/g, 'did not')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/\bcan't\b/g, 'cannot');
}

function normalizeQuestionKey(ex: Exercise): string {
  const q = (ex.question || '').toLowerCase().trim().replace(/\s+/g, ' ');
  const a = (ex.correctAnswer || '').toLowerCase().trim().replace(/\s+/g, ' ');
  return `${ex.type}|${q}|${a}`;
}

function getSeenExerciseSet(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem('ielts_seen_exercises');
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function markExerciseSeen(ex: Exercise) {
  if (typeof window === 'undefined') return;
  try {
    const seen = getSeenExerciseSet();
    seen.add(ex.id);
    seen.add(normalizeQuestionKey(ex));
    const arr = Array.from(seen).slice(-1500);
    localStorage.setItem('ielts_seen_exercises', JSON.stringify(arr));
  } catch {}
}

function checkIsAnswerCorrect(userAns: string, correctAns: string, exerciseType?: string): boolean {
  if (!userAns || !correctAns) return false;

  const normUser = normalizeAnswerText(userAns);
  const normCorrect = normalizeAnswerText(correctAns);

  if (normUser === normCorrect) return true;

  if (exerciseType === 'error-correction') {
    const userWords = normUser.split(' ').filter(Boolean);
    const correctWords = normCorrect.split(' ').filter(Boolean);

    // If user typed the corrected verb or word directly (e.g. 'is' or 'are -> is')
    if (userWords.length <= 3 && userWords.every((w) => correctWords.includes(w) || w === 'to' || w === '->')) {
      return true;
    }
  }

  if (normUser.replace(/\s/g, '') === normCorrect.replace(/\s/g, '')) return true;

  return false;
}

export default function LessonPlayerPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { language, setCurrentLesson, addExerciseResult, exerciseResults } = useAppStore();
  const { t } = useTranslation();

  const modeParam = (searchParams.get('mode') as GameMode) || 'normal';
  const stepKeyParam = searchParams.get('stepKey');
  const gameMode = GAME_MODES[modeParam] || GAME_MODES.normal;

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<LearnProgress | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [showTheoryModal, setShowTheoryModal] = useState(false);
  const [resultsMap, setResultsMap] = useState<Record<string, boolean>>({});
  const [earnedSessionXp, setEarnedSessionXp] = useState(0);
  const [lastXpDelta, setLastXpDelta] = useState(0);
  const [energyLost, setEnergyLost] = useState(0);
  const [energyInfo, setEnergyInfo] = useState<{ energy: number; isUnlimited: boolean }>({
    energy: 20,
    isUnlimited: false,
  });

  useEffect(() => {
    async function loadData() {
      try {
        let userData: any = null;
        let localProgress: any = null;
        if (typeof window !== 'undefined') {
          const raw = localStorage.getItem('ielts_user_profile') || localStorage.getItem('registered_user');
          try {
            userData = raw ? JSON.parse(raw) : null;
          } catch {}

          const progRaw = localStorage.getItem('ielts_learn_progress');
          try {
            localProgress = progRaw ? JSON.parse(progRaw) : null;
          } catch {}
        }

        const effectiveUserId = userData?.id || 'user-default';

        // Set fallback progress immediately so user is never blocked
        const defaultProg = readLocalProgressSafe(effectiveUserId);
        setProgress(defaultProg);

        const [lessonsRes, progressRes] = await Promise.all([
          fetch('/api/learn/lessons'),
          fetch(`/api/learn/progress?userId=${effectiveUserId}`),
        ]);

        const lessonsData = await lessonsRes.json();
        const progressData = await progressRes.json();

        const lessonData = lessonsData.lessons.find((l: Lesson) => l.id === params.id);

        if (!lessonData) {
          router.push('/learn');
          return;
        }

        // Deduplicate & prioritize exercises the user has NOT done before ("bitta bo'lgan mashq qayta bo'lmasin")
        const seenSet = getSeenExerciseSet();
        const sessionKeys = new Set<string>();
        const dedupedLesson: Exercise[] = [];
        for (const ex of lessonData.exercises || []) {
          const key = normalizeQuestionKey(ex);
          if (!sessionKeys.has(key) && !sessionKeys.has(ex.id)) {
            sessionKeys.add(key);
            sessionKeys.add(ex.id);
            dedupedLesson.push(ex);
          }
        }

        const isUnseen = (ex: Exercise) => !seenSet.has(ex.id) && !seenSet.has(normalizeQuestionKey(ex));
        const unseenInLesson = dedupedLesson.filter(isUnseen);
        const alreadySeenInLesson = dedupedLesson.filter((ex) => !isUnseen(ex));

        // If current lesson lacks enough unseen unique exercises, pull unseen unique ones from same CEFR level
        const sameLevelExtra: Exercise[] = [];
        if (unseenInLesson.length < gameMode.questionCount) {
          for (const other of lessonsData.lessons as Lesson[]) {
            if (other.id === lessonData.id) continue;
            if (lessonData.level && other.level !== lessonData.level) continue;
            for (const ex of other.exercises || []) {
              const key = normalizeQuestionKey(ex);
              if (!sessionKeys.has(key) && !sessionKeys.has(ex.id) && isUnseen(ex)) {
                sessionKeys.add(key);
                sessionKeys.add(ex.id);
                sameLevelExtra.push(ex);
              }
            }
          }
        }

        const orderedPool = [...unseenInLesson, ...sameLevelExtra, ...alreadySeenInLesson].map((ex) => {
          if (Array.isArray(ex.options) && ex.options.length > 1) {
            const shuffled = [...ex.options];
            for (let i = shuffled.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            return { ...ex, options: shuffled };
          }
          return ex;
        });
        const targetCount = Math.min(gameMode.questionCount, orderedPool.length);
        const configuredLesson: Lesson = {
          ...lessonData,
          exercises: orderedPool.slice(0, Math.max(targetCount, Math.min(5, orderedPool.length))),
        };

        // Merge server and local progress without losing higher XP
        const mergedProg = mergeAndSaveProgress(progressData, effectiveUserId);

        setLesson(configuredLesson);
        setProgress(mergedProg);
        setCurrentLesson(configuredLesson);
        setEnergyInfo(getEnergyState(userData?.plan));
        setStartTime(Date.now());
      } catch (error) {
        console.error('Error loading lesson:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [params.id, router, setCurrentLesson]);

  const currentExercise = lesson?.exercises[currentExerciseIndex];
  const progressPercent = lesson ? ((currentExerciseIndex) / lesson.exercises.length) * 100 : 0;

  const handleAnswer = async (answer: string) => {
    if (!currentExercise) return;

    setSubmitting(true);

    const correct = checkIsAnswerCorrect(
      answer,
      currentExercise.correctAnswer,
      currentExercise.type
    );
    setIsCorrect(correct);
    setShowFeedback(true);

    setResultsMap((prev) => ({ ...prev, [currentExercise.id]: correct }));
    addExerciseResult(currentExercise.id, correct);
    markExerciseSeen(currentExercise);

    // Award XP on correct answer; lose -2 Energy on wrong answer (unless PRO/Plus unlimited)
    const userPlan = readStoredUserSafe()?.plan;
    if (!correct) {
      const updatedEnergy = consumeWrongAnswerEnergy(userPlan);
      setEnergyInfo(updatedEnergy);
      setEnergyLost(updatedEnergy.isUnlimited ? 0 : 2);
    } else {
      setEnergyLost(0);
    }

    const perQuestionXp = correct ? Math.round(5 * gameMode.multiplier) : 1;
    setLastXpDelta(perQuestionXp);
    setEarnedSessionXp((prev) => prev + perQuestionXp);
    const updatedProg = awardLearnXp(perQuestionXp, undefined, progress?.userId || 'user-default');
    setProgress(updatedProg);

    // Best-effort live server XP sync
    fetch('/api/learn/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        userId: updatedProg.userId,
        updates: { xp: updatedProg.xp, lastActiveDate: updatedProg.lastActiveDate },
      }),
    }).catch(() => {});

    setSubmitting(false);
  };

  const handleContinue = () => {
    setShowFeedback(false);
    setLastXpDelta(0);
    setEnergyLost(0);

    if (currentExerciseIndex < (lesson?.exercises.length || 0) - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
    } else {
      // Lesson complete
      completeLesson();
    }
  };

  const completeLesson = async () => {
    if (!lesson) return;

    // Calculate correct answers
    const totalExercises = lesson.exercises.length;
    const correctCount = Object.values(resultsMap).filter(Boolean).length;
    const effectiveCorrect = Math.max(1, correctCount);
    const duration = Math.floor((Date.now() - startTime) / 1000);

    const isPerfect = effectiveCorrect >= totalExercises;
    const bonusXp = isPerfect ? Math.round(10 * gameMode.multiplier) : Math.round(5 * gameMode.multiplier);
    const totalSessionEarned = earnedSessionXp + bonusXp;

    const accuracy = effectiveCorrect / totalExercises;
    let stars = 1;
    if (accuracy >= 0.8) stars = 2;
    if (accuracy >= 0.95) stars = 3;

    // 1. Direct Atomic LocalStorage Save (Guaranteed persistence on Vercel & Client)
    const completionKey = stepKeyParam || lesson.id;
    const finalProg = awardLearnXp(
      bonusXp,
      {
        [completionKey]: {
          stars,
          completedAt: new Date().toISOString(),
        },
      },
      progress?.userId || 'user-default'
    );
    const currentXp = finalProg.xp;

    // 2. Async Server Sync (keepalive so navigation doesn't cancel request)
    try {
      fetch('/api/learn/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          userId: finalProg.userId,
          lessonId: lesson.id,
          exercisesCompleted: lesson.exercises.map((e) => e.id),
          correctCount: effectiveCorrect,
          totalExercises,
          duration,
          totalXpOverride: currentXp,
        }),
      }).catch((e) => console.warn('Server session sync error:', e));
    } catch {}

    // 3. Navigate to complete screen with earned XP and new total XP
    router.push(
      `/learn/complete?lessonId=${lesson.id}&stars=${stars}&xpEarned=${totalSessionEarned}&totalXp=${currentXp}&mode=${gameMode.id}`
    );
  };

  const renderExercise = () => {
    if (!currentExercise) return null;

    const components: Record<string, any> = {
      'multiple-choice': MultipleChoiceExercise,
      'fill-blank': FillBlankExercise,
      'match-pairs': MatchPairsExercise,
      'error-correction': ErrorCorrectionExercise,
      'listening': ListeningExercise,
      'speaking': SpeakingExercise,
      'writing': WritingExercise,
      'reading': ReadingExercise,
    };

    const ExerciseComponent = components[currentExercise.type];

    if (!ExerciseComponent) {
      return <div className="text-red-500">Unknown exercise type</div>;
    }

    return (
      <ExerciseComponent
        exercise={currentExercise}
        onAnswer={handleAnswer}
        language={language as 'en' | 'uz' | 'ru'}
      />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-10 h-10 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!lesson) {
    return <div className="text-center text-slate-500">Lesson not found</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      {/* Progress Bar & Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-slate-900 dark:text-white">
              {lesson.title}
            </span>
            {/* Game Mode Badge */}
            <span
              className={`text-[10px] font-black px-2.5 py-0.5 rounded-full text-white bg-gradient-to-r ${gameMode.gradient} flex items-center gap-1 shadow-xs`}
            >
              {gameMode.id === 'diamond' ? (
                <Gem className="w-3 h-3" />
              ) : gameMode.id === 'gold' ? (
                <Crown className="w-3 h-3" />
              ) : (
                <Shield className="w-3 h-3" />
              )}
              {gameMode.name} ({gameMode.multiplierText})
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
              {currentExerciseIndex + 1} / {lesson.exercises.length}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold">
              ⚡ {progress?.xp || 0} XP
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 font-extrabold inline-flex items-center gap-1">
              <Zap className="w-3 h-3" />
              {energyInfo.isUnlimited ? '∞' : energyInfo.energy}
            </span>
          </div>

          {/* Theory Guidebook Button */}
          <button
            type="button"
            onClick={() => setShowTheoryModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition active:scale-95"
            title="Mavzu qoidalari va tushuntirishlarni ko'rish"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Mavzu Qoidalari</span>
          </button>
        </div>
        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-blue-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Topic Theory Modal */}
      <TopicTheoryModal
        isOpen={showTheoryModal}
        onClose={() => setShowTheoryModal(false)}
        onStart={() => setShowTheoryModal(false)}
        theory={lesson.theory}
        title={lesson.title}
        level={lesson.level}
      />

      {/* Exercise */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        {showFeedback ? (
          <div className="space-y-6">
            <div
              className={`p-4 rounded-xl border-2 ${
                isCorrect
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900'
                  : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-900'
              }`}
            >
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle className="w-6 h-6 text-emerald-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className={`font-semibold ${isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                      {isCorrect ? t('learn.correct') : t('learn.incorrect')}
                    </p>
                    <div className="flex items-center gap-1.5">
                      {energyLost > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-xs font-black">
                          -{energyLost} ⚡ Energiya
                        </span>
                      )}
                      {lastXpDelta > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-xs font-black">
                          +{lastXpDelta} XP
                        </span>
                      )}
                    </div>
                  </div>
                  {!isCorrect && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                      {t('learn.correct_answer')}: {currentExercise?.correctAnswer}
                    </p>
                  )}
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                    {currentExercise?.explanation}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleContinue}
              disabled={submitting}
              className="w-full py-4 px-6 bg-gradient-to-r from-brand-500 to-blue-600 hover:from-brand-600 hover:to-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-brand-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all text-lg flex items-center justify-center gap-2"
            >
              {t('learn.continue')}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        ) : (
          renderExercise()
        )}
      </div>
    </div>
  );
}
