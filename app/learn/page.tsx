'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Unit, Lesson, LearnProgress, getLevelFromXP } from '@/lib/types';
import {
  BookOpen,
  Lock,
  Star,
  Trophy,
  Sparkles,
  Zap,
  Gift,
  Check,
  Flame,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getStoredUser, UserProfile } from '@/lib/userAuth';
import MysteryChestModal, { ChestRarity } from '@/components/MysteryChestModal';
import TopicTheoryModal from '@/components/TopicTheoryModal';
import GameModeModal from '@/components/GameModeModal';
import CreatureMascot from '@/components/CreatureMascot';
import { mergeAndSaveProgress, readLocalProgressSafe, readStoredUserSafe } from '@/lib/learn-xp';
import { getEnergyState, getCupsProgress, isAdminMode, TOTAL_CUPS, XP_PER_CUP } from '@/lib/gamification';
import { GameMode } from '@/lib/types';

type LevelKey = 'beginner' | 'elementary' | 'intermediate' | 'upper' | 'advanced';

interface LevelTab {
  id: LevelKey;
  label: string;
  cefr: string;
  band: string;
  color: string;
  bgColor: string;
  borderColor: string;
  requiredXp: number;
}

const LEVEL_ORDER: LevelKey[] = ['beginner', 'elementary', 'intermediate', 'upper', 'advanced'];

const LEVEL_TABS: LevelTab[] = [
  {
    id: 'beginner',
    label: "Boshlang'ich",
    cefr: 'A1 · A2',
    band: 'Band 3.5 – 4.0',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    borderColor: 'border-emerald-500',
    requiredXp: 0,
  },
  {
    id: 'elementary',
    label: 'Elementary',
    cefr: 'A2 · B1',
    band: 'Band 4.5 – 5.0',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10 dark:bg-blue-500/20',
    borderColor: 'border-blue-500',
    requiredXp: 3000,
  },
  {
    id: 'intermediate',
    label: "O'rta (Intermediate)",
    cefr: 'B1 · B2',
    band: 'Band 5.5 – 6.0',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10 dark:bg-purple-500/20',
    borderColor: 'border-purple-500',
    requiredXp: 8000,
  },
  {
    id: 'upper',
    label: 'Upper-Intermediate',
    cefr: 'B2 · C1',
    band: 'Band 6.5 – 7.0',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10 dark:bg-amber-500/20',
    borderColor: 'border-amber-500',
    requiredXp: 23000,
  },
  {
    id: 'advanced',
    label: 'Advanced (Yuqori)',
    cefr: 'C1 · C2',
    band: 'Band 7.5 – 9.0',
    color: 'text-rose-500',
    bgColor: 'bg-rose-500/10 dark:bg-rose-500/20',
    borderColor: 'border-rose-500',
    requiredXp: 68000,
  },
];

// Path horizontal offsets (in px) for serpentine 10-step Duolingo curve
const PATH_OFFSETS = [0, 75, 115, 65, 0, -65, -115, -75, -30, 0];

export default function LearnPage() {
  const router = useRouter();
  const { t } = useTranslation();

  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<LearnProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState<LevelKey>('beginner');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Modals & Toast state
  const [activeChestId, setActiveChestId] = useState<string | null>(null);
  const [activeTheoryUnit, setActiveTheoryUnit] = useState<Unit | null>(null);
  const [pendingLessonId, setPendingLessonId] = useState<string | null>(null);
  const [pendingStepKey, setPendingStepKey] = useState<string | null>(null);
  const [lockToast, setLockToast] = useState<string | null>(null);
  const [gameModeTarget, setGameModeTarget] = useState<{ id: string; stepKey: string; title: string } | null>(null);
  const [chapterPage, setChapterPage] = useState<number>(0); // 5 chapters x 10 topics = 50 topics
  const [showCupsModal, setShowCupsModal] = useState(false);
  const [energyInfo, setEnergyInfo] = useState<{ energy: number; isUnlimited: boolean; daysLeft: number }>({
    energy: 20,
    isUnlimited: false,
    daysLeft: 0,
  });

  useEffect(() => {
    const syncEnergy = () => setEnergyInfo(getEnergyState(userProfile?.plan));
    syncEnergy();
    window.addEventListener('ielts_energy_changed', syncEnergy);
    return () => window.removeEventListener('ielts_energy_changed', syncEnergy);
  }, [userProfile]);

  const showLockMessage = (msg: string) => {
    setLockToast(msg);
    setTimeout(() => {
      setLockToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    async function loadData() {
      try {
        const storedUser = readStoredUserSafe();
        setUserProfile(storedUser);

        const userId = storedUser?.id || 'user-default';
        const initialProgress = readLocalProgressSafe(userId);
        setProgress(initialProgress);

        // Determine user's initial level cleanly
        let initialLevel: LevelKey = 'beginner';
        if (storedUser && storedUser.overallLevel) {
          const regLvl = storedUser.overallLevel as LevelKey;
          if (LEVEL_ORDER.includes(regLvl)) {
            initialLevel = regLvl;
          }
        }
        const regIdx = LEVEL_ORDER.indexOf(initialLevel);
        const baseOffsetXp = LEVEL_TABS[Math.max(0, regIdx)]?.requiredXp || 0;
        const effectiveRank = getLevelFromXP(Math.max(initialProgress.xp, baseOffsetXp + initialProgress.xp)).level;
        if (LEVEL_ORDER.indexOf(effectiveRank) > regIdx) {
          initialLevel = effectiveRank;
        }
        setSelectedLevel(initialLevel);

        // 2. Fetch server data
        const [unitsRes, lessonsRes, progressRes] = await Promise.all([
          fetch('/api/learn/units'),
          fetch('/api/learn/lessons'),
          fetch(`/api/learn/progress?userId=${userId}`),
        ]);

        const unitsData = await unitsRes.json();
        const lessonsData = await lessonsRes.json();
        const progressData = await progressRes.json();

        setUnits(unitsData.units || []);
        setLessons(lessonsData.lessons || []);

        const mergedProgress = mergeAndSaveProgress(progressData, userId);
        setProgress(mergedProgress);
      } catch (error) {
        console.error('Error loading learn data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const currentXp = progress?.xp || 0;

  // User's registered level from auth (e.g. elementary / intermediate)
  const userRegisteredLevel: LevelKey =
    ((userProfile as any)?.overallLevel as LevelKey) || 'beginner';
  const registeredIndex = Math.max(0, LEVEL_ORDER.indexOf(userRegisteredLevel));
  const registeredBaseXp = LEVEL_TABS[registeredIndex]?.requiredXp || 0;
  // Combine registered starting level floor with earned XP so rank card reflects true level & promotes cleanly every 1000 XP
  const effectiveRankXp = Math.max(currentXp, registeredBaseXp + currentXp);
  const levelInfo = getLevelFromXP(effectiveRankXp);
  const xpLevelIndex = Math.max(0, LEVEL_ORDER.indexOf(levelInfo.level));
  // The maximum level index the user has currently unlocked
  const maxUnlockedLevelIndex = Math.max(registeredIndex, xpLevelIndex);

  const adminUnlocked = isAdminMode();

  const isLevelUnlocked = (levelId: LevelKey) => {
    if (adminUnlocked) return true;
    const idx = LEVEL_ORDER.indexOf(levelId);
    return idx <= maxUnlockedLevelIndex;
  };

  const handleLevelTabClick = (levelId: LevelKey) => {
    if (isLevelUnlocked(levelId)) {
      setSelectedLevel(levelId);
      setChapterPage(0);
    } else {
      const targetTab = LEVEL_TABS.find((t) => t.id === levelId);
      const neededXp = (targetTab?.requiredXp || 1000) - currentXp;
      showLockMessage(
        `🔒 ${targetTab?.label} darajasi qulflangan! Ochish uchun yana ${Math.max(
          5,
          neededXp
        )} XP to'plang (Har bir mashq +5 XP).`
      );
    }
  };

  // Filter 50 units for the selected level, paginated cleanly in chapters of 10
  const filteredUnitsAll = units.filter((u) => {
    if (u.level) return u.level === selectedLevel;
    return selectedLevel === 'intermediate';
  });
  const totalChapters = Math.max(1, Math.ceil(filteredUnitsAll.length / 10));
  const safeChapter = Math.min(chapterPage, totalChapters - 1);
  const filteredUnits = filteredUnitsAll.slice(safeChapter * 10, (safeChapter + 1) * 10);
  const cupsInfo = getCupsProgress(currentXp);

  const getStars = (stepKey: string) => {
    return progress?.completedLessons?.[stepKey]?.stars || 0;
  };

  const isChestOpened = (chestKey: string) => {
    return Boolean(progress?.completedLessons?.[`chest-${chestKey}`]);
  };

  const handleOpenChest = (chestKey: string, canOpen: boolean) => {
    if (isChestOpened(chestKey)) {
      showLockMessage(
        "✅ Bu sandiq allaqachon ochilgan! Har bir sandiq faqat 1 marta ochiladi."
      );
      return;
    }
    if (!canOpen) {
      showLockMessage(
        "🔒 Sandiq hali qulflangan! Sandiqqa yetib borish uchun oldingi 4 ta mashqni bajaring."
      );
      return;
    }
    setActiveChestId(chestKey);
  };

  const handleClaimChestReward = (_xpWon: number, _rarity: ChestRarity) => {
    // MysteryChestModal already persisted XP atomically via awardLearnXp — sync state cleanly without double-adding
    setProgress(readLocalProgressSafe(progress?.userId || 'user-default'));
  };

  const handleNodeClick = (lessonId: string, stepKey: string, unit: Unit, isUnlocked: boolean) => {
    if (!isUnlocked) {
      showLockMessage("🔒 Ushbu mashq qulflangan! Avval oldingi mashqni yakunlang.");
      return;
    }
    setPendingLessonId(lessonId);
    setPendingStepKey(stepKey);
    setActiveTheoryUnit(unit);
  };

  const handleStartExercise = () => {
    if (pendingLessonId) {
      const target = pendingLessonId;
      const stepKey = pendingStepKey || target;
      const lessonObj = lessons.find((l) => l.id === target);
      const title = lessonObj?.title || 'IELTS Mashg\'ulot';

      setPendingLessonId(null);
      setPendingStepKey(null);
      setActiveTheoryUnit(null);

      // Open Game Mode selector (Oddiy, Oltin, Olmos)
      setGameModeTarget({ id: target, stepKey, title });
    }
  };

  const handleLaunchWithMode = (mode: GameMode) => {
    if (gameModeTarget) {
      const lessonId = gameModeTarget.id;
      const stepKey = gameModeTarget.stepKey;
      setGameModeTarget(null);
      router.push(`/learn/lesson/${lessonId}?mode=${mode}&stepKey=${encodeURIComponent(stepKey)}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500" />
        <p className="text-xs text-slate-500">IELTS darslar va xarita yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-24 px-4 relative">
      {/* ─── Lock Warning Floating Toast ─── */}
      {lockToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-in slide-in-from-bottom-5 duration-200">
          <div className="p-4 rounded-2xl bg-slate-900/95 border-2 border-amber-500/80 text-white shadow-2xl backdrop-blur-md flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-amber-400 shrink-0" />
            <p className="text-xs sm:text-sm font-bold text-amber-200 leading-snug">
              {lockToast}
            </p>
          </div>
        </div>
      )}

      {/* ─── Level & XP Promotion Progress Card (Duolingo Header) ─── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Sizning Hozirgi Darajangiz
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
              <span>{levelInfo.label}</span>
              <span className="text-xs px-2.5 py-1 rounded-xl bg-blue-500 text-white font-bold">
                {levelInfo.band}
              </span>
              {adminUnlocked && (
                <span className="text-xs px-2.5 py-1 rounded-xl bg-amber-500 text-slate-950 font-black">
                  🛡️ Admin: Hamma mashqlar ochiq
                </span>
              )}
            </h1>
          </div>

          {/* Current XP, Energy & Cups Display */}
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-blue-500/10 border border-blue-500/30">
              <Zap className="w-5 h-5 text-blue-500" />
              <div>
                <div className="text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase">Energiya</div>
                <div className="text-base font-black text-blue-600 dark:text-blue-400">
                  {energyInfo.isUnlimited ? `∞ (${energyInfo.daysLeft}k)` : `${energyInfo.energy} ⚡`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowCupsModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 transition text-left"
              title="30 ta kubok va qanday yutishni ko'rish"
            >
              <span className="text-xl">🏆</span>
              <div>
                <div className="text-[9px] font-bold text-purple-600 dark:text-purple-400 uppercase">Kuboklar</div>
                <div className="text-base font-black text-purple-600 dark:text-purple-400">
                  {cupsInfo.wonCount} / {cupsInfo.totalCups}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30">
              <Trophy className="w-5 h-5 text-amber-500" />
              <div>
                <div className="text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase">Jami XP</div>
                <div className="text-base font-black text-amber-600 dark:text-amber-400">{currentXp} XP</div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Level XP Promotion Progress Bar */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-600 dark:text-slate-400">
              Keyingi darajaga:{' '}
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                {levelInfo.currentLevelXp.toLocaleString()} / {levelInfo.nextLevelXp.toLocaleString()} XP
              </span>
            </span>
            <span className="text-slate-500 text-[11px]">
              {levelInfo.nextLevelXp - levelInfo.currentLevelXp > 0
                ? `Yana ${(levelInfo.nextLevelXp - levelInfo.currentLevelXp).toLocaleString()} XP • Navbatdagi kubok: ${cupsInfo.currentCupXp}/${XP_PER_CUP} XP`
                : 'Daraja oshirildi! 🎉'}
            </span>
          </div>

          <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full p-0.5 border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-green-500 to-teal-400 rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* ─── Level Selector Tabs (Locked vs Unlocked) ─── */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            CEFR Darajalari:
          </span>
          <span className="text-[11px] text-slate-500">
            {maxUnlockedLevelIndex > 0 ? "Har bir darajada 50 ta mavzu • Qaytish mumkin ✓" : "3 000 XP to'plab Elementary darajasini oching"}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {LEVEL_TABS.map((tab, idx) => {
            const isSelected = selectedLevel === tab.id;
            const isUnlocked = idx <= maxUnlockedLevelIndex;
            const isUserCurrent = levelInfo.level === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleLevelTabClick(tab.id)}
                className={`relative p-3 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? `${tab.bgColor} ${tab.borderColor} ring-2 ring-emerald-500/40 shadow-sm`
                    : isUnlocked
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 cursor-pointer'
                    : 'bg-slate-100/60 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-800 opacity-60 cursor-not-allowed'
                }`}
              >
                {/* Badges */}
                {isUserCurrent && (
                  <span className="absolute -top-1.5 right-2 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-emerald-600 text-white shadow-xs">
                    Faol
                  </span>
                )}
                {!isUnlocked && (
                  <span className="absolute -top-1.5 right-2 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-slate-400 dark:bg-slate-700 text-white flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" />
                  </span>
                )}

                <div
                  className={`text-xs font-bold truncate flex items-center gap-1 ${
                    isSelected
                      ? tab.color
                      : isUnlocked
                      ? 'text-slate-800 dark:text-slate-200'
                      : 'text-slate-400'
                  }`}
                >
                  {!isUnlocked && <Lock className="w-3 h-3 text-slate-400" />}
                  <span>{tab.label}</span>
                </div>
                <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                  {tab.cefr}
                </div>
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-1">
                  {isUnlocked ? tab.band : `${tab.requiredXp} XP da`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 50-Topic Chapter Pagination */}
      {filteredUnitsAll.length > 10 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3">
          <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
            Mavzular ({filteredUnitsAll.length} ta mavzu):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: totalChapters }, (_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setChapterPage(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  safeChapter === idx
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {idx * 10 + 1}–{Math.min((idx + 1) * 10, filteredUnitsAll.length)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 30 Cups Modal */}
      {showCupsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 text-white border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black flex items-center gap-2">🏆 30 ta IELTS Kubogi</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Qanday yutiladi: Har <strong>3 000 XP</strong> to&apos;plaganingizda bitta kubok yutasiz! Hozir: {cupsInfo.wonCount}/{TOTAL_CUPS} ta.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCupsModal(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold"
              >
                Yopish
              </button>
            </div>
            <div className="overflow-y-auto grid grid-cols-3 sm:grid-cols-5 gap-2.5 pr-1">
              {Array.from({ length: TOTAL_CUPS }, (_, i) => {
                const cupNum = i + 1;
                const reqXp = cupNum * XP_PER_CUP;
                const unlocked = currentXp >= reqXp;
                return (
                  <div
                    key={cupNum}
                    className={`p-3 rounded-2xl border text-center space-y-1 ${
                      unlocked
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-800/60 border-slate-700 text-slate-500 opacity-70'
                    }`}
                  >
                    <div className="text-2xl">{unlocked ? '🏆' : '🔒'}</div>
                    <div className="text-xs font-black">Kubok #{cupNum}</div>
                    <div className="text-[10px] font-bold">{reqXp.toLocaleString()} XP</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─── Units with Duolingo Winding Paths ─── */}
      <div className="space-y-12">
        {filteredUnits.length === 0 ? (
          <div className="text-center py-12 p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">
              Ushbu daraja darslari tayyorlanmoqda
            </h3>
            <p className="text-xs text-slate-500">
              Boshqa ochilgan darajalarni tanlab mashqlarni bajarishingiz mumkin.
            </p>
          </div>
        ) : (
          filteredUnits.map((unit, unitIdx) => {
            const unitLessons = unit.lessons
              .map((lid) => lessons.find((l) => l.id === lid))
              .filter(Boolean) as Lesson[];

            // Construct 10 checkpoints:
            // 0..3: Lessons
            // 4: Mystery Chest
            // 5..8: Lessons
            // 9: Trophy
            const steps = Array.from({ length: 10 }, (_, stepIdx) => {
              if (stepIdx === 4) {
                const chestKey = `${unit.id}-chest`;
                const opened = isChestOpened(chestKey);
                return {
                  type: 'chest' as const,
                  index: stepIdx,
                  chestKey,
                  opened,
                  title: "Sehrli Sovg'a Sandig'i",
                  stars: opened ? 3 : 0,
                };
              }

              if (stepIdx === 9) {
                const targetLesson = unitLessons[unitLessons.length - 1] || unitLessons[0];
                const stepKey = `${unit.id}::s-${stepIdx}`;
                const stars = targetLesson ? getStars(stepKey) : 0;
                return {
                  type: 'trophy' as const,
                  index: stepIdx,
                  stepKey,
                  lesson: targetLesson,
                  stars,
                  title: `${unit.topic} - Imtihon`,
                };
              }

              const lessonOffset = stepIdx > 4 ? stepIdx - 1 : stepIdx;
              const lesson = unitLessons[lessonOffset % (unitLessons.length || 1)] || unitLessons[0];
              const stepKey = `${unit.id}::s-${stepIdx}`;
              const stars = lesson ? getStars(stepKey) : 0;

              return {
                type: 'lesson' as const,
                index: stepIdx,
                stepKey,
                lesson,
                stars,
                title: lesson?.title || `Mashq ${stepIdx + 1}`,
              };
            });

            // Check if all lessons before chest (0, 1, 2, 3) are completed
            const areLessonsBeforeChestDone = steps
              .slice(0, 4)
              .every((s) => s.stars > 0);

            // Sequential node unlocking:
            // Admin sees and can play every single exercise; normal users unlock sequentially.
            const isStepUnlocked = (sIdx: number): boolean => {
              if (adminUnlocked) return true;
              if (sIdx === 0) return true;
              if (sIdx === 4) {
                // Chest unlocks only if lessons 0, 1, 2, 3 are all done!
                return areLessonsBeforeChestDone;
              }
              const prev = steps[sIdx - 1];
              if (prev.type === 'chest') {
                // To pass chest, it must be opened
                return prev.opened;
              }
              return prev.stars > 0;
            };

            // Active step is the first uncompleted unlocked step
            let activeStepIndex = 0;
            for (let i = 0; i < steps.length; i++) {
              const s = steps[i];
              if (s.type === 'chest' && !s.opened && areLessonsBeforeChestDone) {
                activeStepIndex = i;
                break;
              }
              if (s.type !== 'chest' && s.stars === 0 && isStepUnlocked(i)) {
                activeStepIndex = i;
                break;
              }
            }

            return (
              <div
                key={unit.id}
                className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-8"
              >
                {/* Unit Header with Theory Guidebook Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                  <div className="space-y-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Mavzu {unit.order || unitIdx + 1} / 50
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                      {unit.topic}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTheoryUnit(unit)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 text-xs font-black transition active:scale-95 self-start sm:self-auto"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Mavzu Qoidalari & Nazariya</span>
                  </button>
                </div>

                {/* ─── Duolingo Serpentine Winding Path ─── */}
                <div className="relative py-10 flex flex-col items-center justify-center min-h-[750px] select-none">
                  {/* Subtle Snake Trail in background */}
                  <div className="absolute inset-y-0 w-32 pointer-events-none flex justify-center">
                    <div className="w-3 h-full bg-slate-200/60 dark:bg-slate-800/80 rounded-full" />
                  </div>

                  {/* Mascot: Interactive 1:1 creature cheering with emotions near the active node */}
                  <div
                    className="absolute z-10 transition-all duration-700 hidden sm:block"
                    style={{
                      top: `${Math.max(10, activeStepIndex * 82)}px`,
                      left: PATH_OFFSETS[activeStepIndex] > 0 ? '10%' : '66%',
                    }}
                  >
                    <CreatureMascot
                      xp={currentXp}
                      completedCount={steps.filter((s) => s.stars > 0).length}
                      warningMessage={lockToast}
                    />
                  </div>

                  {/* Render 10 Serpentine Nodes */}
                  <div className="w-full space-y-8 relative z-20">
                    {steps.map((step, sIdx) => {
                      const offsetPx = PATH_OFFSETS[sIdx] || 0;
                      const unlocked = isStepUnlocked(sIdx);
                      const isActive = sIdx === activeStepIndex && unlocked;

                      // 1. CHEST NODE (Checkpoint 5)
                      if (step.type === 'chest') {
                        const canOpen = (areLessonsBeforeChestDone || adminUnlocked) && !step.opened;
                        return (
                          <div
                            key={`chest-${sIdx}`}
                            className="flex justify-center transition-all duration-300 translate-x-[calc(var(--tx)*0.45)] sm:translate-x-[var(--tx)]"
                            style={{ '--tx': `${offsetPx}px` } as React.CSSProperties}
                          >
                            <button
                              type="button"
                              disabled={step.opened}
                              onClick={() => handleOpenChest(step.chestKey, canOpen)}
                              className={`relative group flex flex-col items-center transition-transform active:scale-95 ${
                                step.opened
                                  ? 'opacity-80 cursor-not-allowed'
                                  : canOpen
                                  ? 'hover:scale-110 cursor-pointer'
                                  : 'opacity-60 cursor-not-allowed'
                              }`}
                            >
                              {/* Chest Visual */}
                              <div
                                className={`w-20 h-16 rounded-2xl flex items-center justify-center border-4 shadow-xl transition-all relative ${
                                  step.opened
                                    ? 'bg-amber-700/60 border-amber-900/60 shadow-none text-amber-200'
                                    : canOpen
                                    ? 'bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 border-amber-300 shadow-amber-500/50 animate-pulse text-white'
                                    : 'bg-slate-300 dark:bg-slate-800 border-slate-400 dark:border-slate-700 text-slate-500 shadow-none'
                                }`}
                              >
                                {canOpen && !step.opened ? (
                                  <Gift className="w-8 h-8 text-white drop-shadow-md" />
                                ) : step.opened ? (
                                  <Gift className="w-8 h-8 text-amber-300" />
                                ) : (
                                  <div className="flex flex-col items-center gap-0.5">
                                    <Lock className="w-6 h-6 text-slate-400" />
                                  </div>
                                )}
                              </div>

                              {/* Chest Badge */}
                              <span
                                className={`mt-1.5 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1 ${
                                  step.opened
                                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                                    : canOpen
                                    ? 'bg-amber-500 text-white animate-bounce'
                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                                }`}
                              >
                                {!canOpen && <Lock className="w-2.5 h-2.5" />}
                                {step.opened
                                  ? 'Ochilgan ✓'
                                  : canOpen
                                  ? "Sandiqni Ochish! 🎁"
                                  : '4 ta mashqdan so\'ng'}
                              </span>
                            </button>
                          </div>
                        );
                      }

                      // 2. TROPHY NODE (Checkpoint 10)
                      if (step.type === 'trophy') {
                        const isDone = step.stars > 0;
                        return (
                          <div
                            key={`trophy-${sIdx}`}
                            className="flex justify-center transition-all duration-300 translate-x-[calc(var(--tx)*0.45)] sm:translate-x-[var(--tx)]"
                            style={{ '--tx': `${offsetPx}px` } as React.CSSProperties}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (step.lesson) {
                                  handleNodeClick(step.lesson.id, step.stepKey, unit, unlocked);
                                }
                              }}
                              className={`relative group flex flex-col items-center transition-transform active:scale-95 ${
                                unlocked ? 'hover:scale-105 cursor-pointer' : 'opacity-60 cursor-not-allowed'
                              }`}
                            >
                              <div
                                className={`w-20 h-20 rounded-full flex items-center justify-center border-4 shadow-xl transition-all ${
                                  isDone
                                    ? 'bg-amber-400 border-amber-200 text-amber-950 shadow-amber-400/50'
                                    : isActive
                                    ? 'bg-emerald-500 border-emerald-300 text-white ring-4 ring-emerald-300/50 animate-pulse'
                                    : 'bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
                                }`}
                              >
                                {unlocked ? (
                                  <Trophy className="w-9 h-9 drop-shadow-md" />
                                ) : (
                                  <Lock className="w-7 h-7 text-slate-400" />
                                )}
                              </div>

                              <span className="mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                {!unlocked && <Lock className="w-2.5 h-2.5" />}
                                {isDone ? 'Yakunlangan 🏆' : 'Mavzu Imtihoni'}
                              </span>
                            </button>
                          </div>
                        );
                      }

                      // 3. REGULAR LESSON NODE
                      const isDone = step.stars > 0;
                      return (
                        <div
                          key={`lesson-${sIdx}`}
                          className="flex justify-center relative transition-all duration-300 translate-x-[calc(var(--tx)*0.45)] sm:translate-x-[var(--tx)]"
                          style={{ '--tx': `${offsetPx}px` } as React.CSSProperties}
                        >
                          {/* Active "START" Speech Bubble */}
                          {isActive && (
                            <div className="absolute -top-10 flex flex-col items-center z-30 animate-bounce">
                              <div className="bg-emerald-600 text-white font-black text-[11px] px-3.5 py-1 rounded-xl shadow-lg tracking-wider">
                                START
                              </div>
                              <div className="w-2 h-2 bg-emerald-600 rotate-45 -mt-1" />
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              if (step.lesson) {
                                handleNodeClick(step.lesson.id, step.stepKey, unit, unlocked);
                              }
                            }}
                            className={`relative group flex flex-col items-center transition-transform active:scale-95 ${
                              unlocked ? 'hover:scale-105 cursor-pointer' : 'opacity-60 cursor-not-allowed'
                            }`}
                          >
                            {/* Outer Pulsing Ring for Active Node */}
                            {isActive && (
                              <div className="absolute -inset-2 rounded-full border-4 border-dashed border-emerald-400 animate-spin-slow pointer-events-none" />
                            )}

                            {/* Circular 3D Node */}
                            <div
                              className={`w-16 h-16 rounded-full flex items-center justify-center border-b-4 transition-all shadow-lg ${
                                isDone
                                  ? 'bg-amber-400 border-amber-600 text-amber-950 shadow-amber-400/30'
                                  : isActive
                                  ? 'bg-[#58CC02] border-[#46A302] text-white shadow-emerald-500/50 ring-4 ring-emerald-300/40'
                                  : 'bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
                              }`}
                            >
                              {isDone ? (
                                <Check className="w-8 h-8 stroke-[3]" />
                              ) : unlocked ? (
                                <BookOpen className="w-7 h-7" />
                              ) : (
                                <Lock className="w-6 h-6 text-slate-400" />
                              )}
                            </div>

                            {/* Node Label / Stars */}
                            <div className="mt-1 text-center">
                              {isDone ? (
                                <div className="flex items-center gap-0.5 text-amber-500 font-black text-[10px]">
                                  <Star className="w-3 h-3 fill-amber-500" />
                                  <span>{step.stars}/3</span>
                                </div>
                              ) : (
                                <span className="text-[10px] font-bold text-slate-500 flex items-center justify-center gap-1">
                                  {!unlocked && <Lock className="w-2.5 h-2.5" />}
                                  {step.title.slice(0, 16)}...
                                </span>
                              )}
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ─── Mystery Treasure Chest Modal ─── */}
      {activeChestId && (
        <MysteryChestModal
          isOpen={Boolean(activeChestId)}
          chestId={activeChestId}
          onClose={() => setActiveChestId(null)}
          onClaim={handleClaimChestReward}
          userId={progress?.userId || 'user-default'}
        />
      )}

      {/* ─── Topic Theory Guidebook Modal ─── */}
      {activeTheoryUnit && (
        <TopicTheoryModal
          isOpen={Boolean(activeTheoryUnit)}
          onClose={() => {
            setActiveTheoryUnit(null);
            setPendingLessonId(null);
          }}
          onStart={handleStartExercise}
          theory={activeTheoryUnit.theory}
          title={activeTheoryUnit.topic}
          level={activeTheoryUnit.level}
        />
      )}

      {/* ─── Game Mode Selection Modal (Oddiy, Oltin, Olmos) ─── */}
      {gameModeTarget && (
        <GameModeModal
          isOpen={Boolean(gameModeTarget)}
          lessonTitle={gameModeTarget.title}
          onClose={() => setGameModeTarget(null)}
          onSelectMode={handleLaunchWithMode}
        />
      )}
    </div>
  );
}
