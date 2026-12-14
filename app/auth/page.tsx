'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Mic,
  PenTool,
  BookOpen,
  Headphones,
  Star,
  Zap,
  Trophy,
  User,
  Pencil,
  Clock,
  Target,
  Calendar,
  LogOut,
  Shirt,
  Camera,
  Crown,
  Award,
  Medal,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import UzbekAvatar from '@/components/UzbekAvatar';
import PlayerNameBadges from '@/components/PlayerNameBadges';
import ThemeToggle from '@/components/ThemeToggle';
import Logo from '@/components/Logo';
import {
  getEnergyState,
  getCupsProgress,
  getWardrobeState,
  getQuestPlayerState,
  grantAdminFullAccess,
  switchActiveUserStorage,
  AvatarLoadout,
} from '@/lib/gamification';
import { readLocalProgressSafe } from '@/lib/learn-xp';
import { upgradePlan } from '@/lib/userAuth';

// ─── Types ───────────────────────────────────────────────────────────────────
type Level = 'beginner' | 'elementary' | 'intermediate' | 'upper' | 'advanced';

interface LevelOption {
  value: Level;
  label: string;
  band: string;
  desc: string;
  color: string;
  bg: string;
  border: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────
const LEVELS: LevelOption[] = [
  {
    value: 'beginner',
    label: "Boshlang'ich",
    band: 'Band 1–3',
    desc: 'IELTS bilan endigina tanishyapman',
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/40',
    border: 'border-red-300 dark:border-red-800',
  },
  {
    value: 'elementary',
    label: 'Asosiy',
    band: 'Band 3.5–4.5',
    desc: "Ba'zi grammatika va so'zlarni bilaman",
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-950/40',
    border: 'border-orange-300 dark:border-orange-800',
  },
  {
    value: 'intermediate',
    label: "O'rta",
    band: 'Band 5–5.5',
    desc: 'Ingliz tilida muloqot qila olaman',
    color: 'text-yellow-600 dark:text-yellow-400',
    bg: 'bg-yellow-50 dark:bg-yellow-950/40',
    border: 'border-yellow-300 dark:border-yellow-800',
  },
  {
    value: 'upper',
    label: "Yuqori o'rta",
    band: 'Band 6–7',
    desc: "Ingliz tilida erkin so'zlasha olaman",
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-300 dark:border-blue-800',
  },
  {
    value: 'advanced',
    label: "Ilg'or",
    band: 'Band 7.5–9',
    desc: 'Ingliz tilini yaxshi bilaman',
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-300 dark:border-emerald-800',
  },
];

const TARGET_BANDS = [
  { value: '6.0', label: 'Band 6.0', desc: "Universitet yoki kollej talabi", emoji: '🎯' },
  { value: '6.5', label: 'Band 6.5', desc: "Xalqaro standart va viza talablari", emoji: '🚀' },
  { value: '7.0', label: 'Band 7.0', desc: "Top universitetlar va to'liq grantlar", emoji: '⭐' },
  { value: '7.5', label: 'Band 7.5', desc: "Magistratura va xalqaro stipendiyalar", emoji: '🔥' },
  { value: '8.0+', label: 'Band 8.0 - 9.0', desc: "Eng yuqori ekspert darajasi", emoji: '👑' },
];

const GOALS = [
  { value: 'study_abroad', label: "🎓 Chet elda o'qish", desc: 'Xalqaro universitetlar uchun IELTS' },
  { value: 'work_abroad', label: '💼 Xorijda ishlash', desc: 'Xalqaro kompaniyalarda karyera' },
  { value: 'immigration', label: '✈️ Immigratsiya', desc: "Doimiy yashash va ko'chib o'tish" },
  { value: 'local_degree', label: "🏛️ O'zbekistonda magistratura / ish", desc: 'Davlat granti yoki ish talabi' },
  { value: 'general', label: '📚 Shaxsiy rivojlanish', desc: 'Ingliz tili darajasini oshirish' },
];

const SKILL_EVAL_OPTIONS = [
  { value: 'low', label: "Boshlang'ich (Band 4.0 - 5.0)", desc: "Qiyinchilik bilan so'z topaman, tez toliqaman", emoji: '🔴' },
  { value: 'mid', label: "O'rta (Band 5.5 - 6.0)", desc: "Oddiy mavzularda tushunaman va fikrimni yetkaza olaman", emoji: '🟡' },
  { value: 'high', label: "Yaxshi (Band 6.5 - 7.0)", desc: "Erkin va deyarli xatolarsiz bajara olaman", emoji: '🟢' },
  { value: 'pro', label: "A'lo (Band 7.5+)", desc: "Murakkab mavzularda ham bemalol fikr yurita olaman", emoji: '🌟' },
];

const TIMELINES = [
  { value: '1_month', label: '⚡ 1 oy ichida', desc: 'Tezkor intensiv tayyorgarlik' },
  { value: '3_months', label: '📅 2-3 oy ichida', desc: "O'rtacha va tizimli tayyorgarlik" },
  { value: '6_months', label: '🗓️ 6 oy ichida', desc: "Har tomonlama chuqur o'rganish" },
  { value: '1_year', label: '🎓 1 yil ichida', desc: "Boshlang'ichdan yuqori darajagacha" },
  { value: 'not_set', label: '🤔 Hali aniq emas', desc: 'Shunchaki bilimimni sinash uchun' },
];

const DAILY_TIMES = [
  { value: 15, label: '15 daqiqa / kun', desc: 'Yengil rejim (Haftasiga ~1.5 soat)', emoji: '🌱' },
  { value: 30, label: '30 daqiqa / kun', desc: 'Optimal rejim (Haftasiga ~3.5 soat)', emoji: '⚡' },
  { value: 45, label: '45 daqiqa / kun', desc: 'Intensiv rejim (Haftasiga ~5.5 soat)', emoji: '🔥' },
  { value: 60, label: '1 soat+ / kun', desc: 'Maksimal rejim (Haftasiga 7+ soat)', emoji: '🏆' },
];

// ─── Storage helpers ──────────────────────────────────────────────────────────
const SAVED_ACCOUNTS_KEY = 'ielts_saved_accounts';

function isBlockedLocalAccount(u: Record<string, unknown> | null | undefined): boolean {
  if (!u) return false;
  const id = String(u.id || '').toLowerCase();
  const email = String(u.email || '').toLowerCase();
  const name = String(u.name || u.nickname || '').toLowerCase().replace(/['‘’`ʻʼ"]/g, '');
  return id === 'user-dilshod-01' || email === 'dilgan0819@gmail.com' || (name.includes('dilshod') && name.includes('ganiboyev'));
}

function rememberAccountInHistory(profile: Record<string, unknown>) {
  if (typeof window === 'undefined' || !profile || profile.isDemo || isBlockedLocalAccount(profile)) return;
  try {
    const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
    const list: Record<string, unknown>[] = raw ? JSON.parse(raw) : [];
    const pid = String(profile.id || '');
    const pemail = String(profile.email || '').toLowerCase();
    const filtered = list.filter(
      (a) =>
        !isBlockedLocalAccount(a) &&
        String(a.id || '') !== pid &&
        (!pemail || String(a.email || '').toLowerCase() !== pemail)
    );
    const next = [profile, ...filtered].slice(0, 5);
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(next));
  } catch {}
}

function loadSavedAccounts(): Record<string, unknown>[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
    const list: Record<string, unknown>[] = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((a) => !isBlockedLocalAccount(a) && !a.isDemo) : [];
  } catch {
    return [];
  }
}

function saveProfile(profile: Record<string, unknown>) {
  if (typeof window !== 'undefined') {
    const isAdminAcct =
      Boolean(profile.isAdmin) ||
      String(profile.id || '') === 'user-doniyor-admin' ||
      String(profile.email || '').toLowerCase() === 'd2o0n1i2y1o3r@gmail.com';
    switchActiveUserStorage(String(profile.id || ''), isAdminAcct);
    localStorage.setItem('ielts_user_profile', JSON.stringify(profile));
    rememberAccountInHistory(profile);
    window.dispatchEvent(new Event('ielts_auth_changed'));
  }
}

function loadProfile(): Record<string, unknown> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('ielts_user_profile');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AuthPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(0);
  const [nickname, setNickname] = useState('');
  const [overallLevel, setOverallLevel] = useState<Level | null>(null);
  const [targetBand, setTargetBand] = useState<string | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  const [speakingLevel, setSpeakingLevel] = useState<string | null>(null);
  const [writingLevel, setWritingLevel] = useState<string | null>(null);
  const [listeningLevel, setListeningLevel] = useState<string | null>(null);
  const [readingLevel, setReadingLevel] = useState<string | null>(null);
  const [examTimeline, setExamTimeline] = useState<string | null>(null);
  const [weeklyGoal, setWeeklyGoal] = useState<number | null>(null);

  const [existingProfile, setExistingProfile] = useState<Record<string, unknown> | null>(null);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const photoInputRef = React.useRef<HTMLInputElement | null>(null);
  const [avatarLoadout, setAvatarLoadout] = useState<AvatarLoadout | null>(null);
  const [equippedBadgeId, setEquippedBadgeId] = useState<string | null>(null);
  const [liveXp, setLiveXp] = useState(0);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [savedAccounts, setSavedAccounts] = useState<Record<string, unknown>[]>([]);
  const [recoverQuery, setRecoverQuery] = useState('');
  const [recoverOpen, setRecoverOpen] = useState(false);
  const [recoverError, setRecoverError] = useState<string | null>(null);
  const [recoverLoading, setRecoverLoading] = useState(false);
  const [pendingPaymentPlan, setPendingPaymentPlan] = useState<'pro' | 'pro_yearly' | 'plus' | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [paymentRequestedNotice, setPaymentRequestedNotice] = useState<string | null>(null);
  const [energyInfo, setEnergyInfo] = useState<{ energy: number; isUnlimited: boolean; daysLeft: number }>({
    energy: 20,
    isUnlimited: false,
    daysLeft: 0,
  });

  useEffect(() => {
    const syncWidgets = () => {
      const p = loadProfile();
      setAvatarLoadout(getWardrobeState().loadout);
      try {
        setProfilePhoto(localStorage.getItem('ieltso_profile_photo'));
      } catch {}
      setEquippedBadgeId(getQuestPlayerState().equippedBadgeId);
      setLiveXp(Math.max(Number(p?.xp || 0), readLocalProgressSafe().xp || 0));
      setEnergyInfo(getEnergyState(p?.plan as string));
    };
    syncWidgets();
    window.addEventListener('ielts_wardrobe_changed', syncWidgets);
    window.addEventListener('ielts_energy_changed', syncWidgets);
    window.addEventListener('ielts_badges_changed', syncWidgets);
    window.addEventListener('ielts_auth_changed', syncWidgets);
    return () => {
      window.removeEventListener('ielts_wardrobe_changed', syncWidgets);
      window.removeEventListener('ielts_energy_changed', syncWidgets);
      window.removeEventListener('ielts_badges_changed', syncWidgets);
      window.removeEventListener('ielts_auth_changed', syncWidgets);
    };
  }, []);

  useEffect(() => {
    const isRegisterMode =
      typeof window !== 'undefined' &&
      (window.location.search.includes('register') || window.location.search.includes('mode=new'));

    const profile = loadProfile();
    if (profile) {
      rememberAccountInHistory(profile);
    }
    setSavedAccounts(loadSavedAccounts());

    if (profile && !isRegisterMode) {
      // Clear any unverified local paid plan flag if user hasn't paid yet
      const isVerifiedAdmin = Boolean(profile.isAdmin || localStorage.getItem('ieltsprep_admin_session'));
      if (!isVerifiedAdmin && !profile.planPaid && (profile.plan === 'pro' || profile.plan === 'plus' || profile.plan === 'pro_yearly')) {
        profile.plan = 'free';
        saveProfile(profile);
      }
      setExistingProfile(profile);

      // Verify server plan status (if Admin approved payment in /admin)
      fetch(`/api/register?userId=${encodeURIComponent(String(profile.id || ''))}&email=${encodeURIComponent(String(profile.email || ''))}`)
        .then((r) => r.json())
        .then((srv) => {
          if (srv?.planPaid && srv.plan && srv.plan !== 'free') {
            const nextProf = { ...profile, plan: srv.plan, planPaid: true };
            saveProfile(nextProf);
            setExistingProfile(nextProf);
          }
        })
        .catch(() => {});

      // Sync already-registered profile to server so it always appears in Admin Panel
      const profEmail =
        (profile.email as string) ||
        `${String(profile.name || profile.nickname || 'user').toLowerCase().replace(/\s+/g, '')}@ieltsprep.uz`;
      const profName = String(profile.name || profile.nickname || '').trim();
      if (profName.length >= 2 && !profile.isDemo) {
        fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            id: profile.id,
            name: profName,
            email: profEmail,
            overallLevel: profile.overallLevel,
            targetBand: profile.targetBand,
            goal: profile.goal,
            weeklyGoalMinutes: profile.weeklyGoalMinutes,
            xp: profile.xp,
            plan: profile.plan,
            activeModel: profile.activeModel,
          }),
        }).catch(() => {});
      }
    } else {
      setStep(1);
    }
  }, []);

  // ── Step helpers ────────────────────────────────────────────────────────────
  const totalSteps = 10; // Exactly 10 questions
  const currentStepNum = step; // 1-based questions start at step 1

  const canProceed = () => {
    if (step === 1) return nickname.trim().length >= 2;
    if (step === 2) return overallLevel !== null;
    if (step === 3) return targetBand !== null;
    if (step === 4) return goal !== null;
    if (step === 5) return speakingLevel !== null;
    if (step === 6) return writingLevel !== null;
    if (step === 7) return listeningLevel !== null;
    if (step === 8) return readingLevel !== null;
    if (step === 9) return examTimeline !== null;
    if (step === 10) return weeklyGoal !== null;
    return true;
  };

  const handleNext = () => {
    if (!canProceed()) return;

    if (step < 10) {
      setStep(step + 1);
    } else {
      // Step 10 finished -> Preserve existing id/xp when editing so XP never resets to 0
      let bestXp = Number((existingProfile as any)?.xp || 0);
      try {
        const lpRaw = localStorage.getItem('ielts_learn_progress');
        if (lpRaw) {
          const lp = JSON.parse(lpRaw);
          bestXp = Math.max(bestXp, Number(lp?.xp || 0));
        }
      } catch {}

      const profile = {
        id: (existingProfile as any)?.id || `user-${Date.now()}`,
        name: nickname.trim(),
        nickname: nickname.trim(),
        email:
          (existingProfile as any)?.email ||
          `${nickname.trim().toLowerCase().replace(/\s+/g, '')}@ieltsprep.uz`,
        overallLevel,
        targetBand,
        goal,
        skillLevels: {
          Speaking: speakingLevel,
          Writing: writingLevel,
          "Tinglash (Listening)": listeningLevel,
          "O'qish (Reading)": readingLevel,
        },
        examTimeline,
        weeklyGoalMinutes: weeklyGoal,
        createdAt: (existingProfile as any)?.createdAt || new Date().toISOString(),
        xp: bestXp,
        streak: Number((existingProfile as any)?.streak || 1),
        isDemo: false,
        plan: (existingProfile as any)?.plan || 'free',
        activeModel: (existingProfile as any)?.activeModel || 'gemini',
      };

      saveProfile(profile);
      setExistingProfile(profile);
      setEditMode(false);
      setStep(11);

      // Async sync to server (including level, targetBand, goal & xp for Admin Panel)
      try {
        fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            id: profile.id,
            name: profile.name,
            email: profile.email,
            overallLevel: profile.overallLevel,
            targetBand: profile.targetBand,
            goal: profile.goal,
            weeklyGoalMinutes: profile.weeklyGoalMinutes,
            xp: profile.xp,
            plan: profile.plan,
            activeModel: profile.activeModel,
          }),
        }).catch(() => {});
      } catch {}
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleStartEdit = () => {
    if (existingProfile) {
      setNickname((existingProfile.nickname as string) || (existingProfile.name as string) || '');
      setOverallLevel((existingProfile.overallLevel as Level) || null);
      setTargetBand((existingProfile.targetBand as string) || null);
      setGoal((existingProfile.goal as string) || null);

      const skills = (existingProfile.skillLevels as Record<string, string>) || {};
      setSpeakingLevel(skills['Speaking'] || null);
      setWritingLevel(skills['Writing'] || null);
      setListeningLevel(skills['Tinglash (Listening)'] || null);
      setReadingLevel(skills["O'qish (Reading)"] || null);

      setExamTimeline((existingProfile.examTimeline as string) || null);
      setWeeklyGoal((existingProfile.weeklyGoalMinutes as number) || null);

      setEditMode(true);
      setStep(1);
    }
  };

  const handleLogout = () => {
    if (confirm("Hisobingizdan chiqmoqchimisiz?")) {
      if (typeof window !== 'undefined') {
        if (existingProfile) rememberAccountInHistory(existingProfile);
        switchActiveUserStorage(null, false);
        localStorage.removeItem('ielts_user_profile');
        localStorage.removeItem('ieltsprep_admin_session');
        window.dispatchEvent(new Event('ielts_auth_changed'));
      }
      setSavedAccounts(loadSavedAccounts());
      setExistingProfile(null);
      setEditMode(false);
      setStep(1);
    }
  };

  const handleEnterPreviousAccount = (acct: Record<string, unknown>) => {
    const isAdminAcct =
      Boolean(acct.isAdmin) ||
      String(acct.id || '') === 'user-doniyor-admin' ||
      String(acct.email || '').toLowerCase() === 'd2o0n1i2y1o3r@gmail.com';
    if (isAdminAcct) {
      setAdminOpen(true);
      setAdminEmail(String(acct.email || ''));
      setAdminError('Admin hisobi uchun parolni kiriting');
      return;
    }
    saveProfile(acct);
    setExistingProfile(acct);
    setEditMode(false);
    setStep(0);
  };

  const handleServerRecoverAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoverError(null);
    setRecoverLoading(true);
    try {
      const res = await fetch('/api/auth/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: recoverQuery.trim() }),
      });
      const data = await res.json();
      if (data.requiresAdminPassword) {
        setAdminOpen(true);
        setAdminEmail(data.email || '');
        setAdminError(data.error);
        setRecoverOpen(false);
        return;
      }
      if (!res.ok || !data.user) {
        setRecoverError(data.error || 'Akkaunt topilmadi');
        return;
      }
      saveProfile(data.user);
      setExistingProfile(data.user);
      setEditMode(false);
      setStep(0);
    } catch {
      setRecoverError('Tarmoq xatosi');
    } finally {
      setRecoverLoading(false);
    }
  };

  const handleAdminRegisterLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    setAdminLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail.trim(), password: adminPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setAdminError(data.error || "Gmail yoki parol noto'g'ri!");
        return;
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('ieltsprep_admin_session', data.admin.token);
      }

      const adminProfile = {
        id: 'user-doniyor-admin',
        name: 'Doniyor (Admin)',
        nickname: 'Doniyor (Admin)',
        email: data.admin.email,
        isAdmin: true,
        isDemo: false,
        plan: 'plus',
        activeModel: 'chatgpt',
        overallLevel: 'advanced' as Level,
        targetBand: '9.0',
        goal: 'general',
        weeklyGoalMinutes: 60,
        xp: 90000,
        streak: 30,
        createdAt: new Date().toISOString(),
      };

      saveProfile(adminProfile);
      grantAdminFullAccess();
      setExistingProfile(adminProfile);
      setEditMode(false);
      setStep(0);
    } catch {
      setAdminError('Tarmoq xatosi. Qayta urinib ko‘ring.');
    } finally {
      setAdminLoading(false);
    }
  };

  const handleStartFresh = () => {
    if (existingProfile) rememberAccountInHistory(existingProfile);
    switchActiveUserStorage(null, false);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ielts_user_profile');
      localStorage.removeItem('ieltsprep_admin_session');
      window.dispatchEvent(new Event('ielts_auth_changed'));
    }
    setSavedAccounts(loadSavedAccounts());
    setExistingProfile(null);
    setLiveXp(0);
    setNickname('');
    setOverallLevel(null);
    setTargetBand(null);
    setGoal(null);
    setSpeakingLevel(null);
    setWritingLevel(null);
    setListeningLevel(null);
    setReadingLevel(null);
    setExamTimeline(null);
    setWeeklyGoal(null);
    setEditMode(false);
    setStep(1);
  };

  // ── Render: Existing Profile Dashboard (Step 0) ───────────────────────────
  if (existingProfile && step === 0) {
    const lvl = LEVELS.find((l) => l.value === existingProfile.overallLevel);
    const displayName = (existingProfile.nickname as string) || (existingProfile.name as string) || 'Foydalanuvchi';
    const shownXp = Math.max(liveXp, (existingProfile.xp as number) || 0);
    const cupsInfo = getCupsProgress(shownXp);

    const handleSelectPlanForPayment = (plan: 'pro' | 'pro_yearly' | 'plus') => {
      setPendingPaymentPlan(plan);
      setPaymentRequestedNotice(null);
    };

    const handleSendPaymentRequest = async () => {
      if (!pendingPaymentPlan) return;
      try {
        await fetch('/api/admin/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'request_plan_payment',
            userId: existingProfile.id,
            email: existingProfile.email,
            requestedPlan: pendingPaymentPlan,
          }),
        });
      } catch {}
      setPaymentRequestedNotice(
        "To'lov so'rovi yuborildi! Pul tashlangach va Admin tasdiqlagach obuna avtomatik faollashadi."
      );
    };

    return (
      <div className="max-w-2xl mx-auto space-y-6 py-4">
        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-4">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const img = new Image();
                    img.onload = () => {
                      const canvas = document.createElement('canvas');
                      const size = 256;
                      canvas.width = size;
                      canvas.height = size;
                      const ctx = canvas.getContext('2d');
                      if (ctx) {
                        const minSide = Math.min(img.width, img.height);
                        const sx = (img.width - minSide) / 2;
                        const sy = (img.height - minSide) / 2;
                        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
                        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
                        try {
                          localStorage.setItem('ieltso_profile_photo', dataUrl);
                          setProfilePhoto(dataUrl);
                          window.dispatchEvent(new Event('ieltso_photo_changed'));
                        } catch {}
                      }
                    };
                    img.src = String(reader.result || '');
                  };
                  reader.readAsDataURL(file);
                }}
              />
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-brand-500/40 hover:border-brand-500 shadow-md transition shrink-0 group cursor-pointer"
                title="Upload profile photo"
              >
                {profilePhoto ? (
                  <img src={profilePhoto} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <UzbekAvatar loadout={avatarLoadout} variant="portrait" size={64} />
                )}
                <span
                  className="absolute bottom-0.5 right-0.5 w-5 h-5 rounded-lg bg-brand-500 text-white flex items-center justify-center shadow"
                  aria-hidden="true"
                >
                  <Camera className="w-3 h-3" strokeWidth={1.5} />
                </span>
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">{displayName}</h2>
                  <PlayerNameBadges xp={shownXp} badgeId={equippedBadgeId} linkToPages />
                </div>
                {lvl && (
                  <span
                    className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${lvl.bg} ${lvl.color} border ${lvl.border}`}
                  >
                    {lvl.label} · {lvl.band}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-black flex items-center gap-1">
                <Zap className="w-4 h-4" />
                {energyInfo.isUnlimited ? `∞ (${energyInfo.daysLeft}k)` : energyInfo.energy}
              </span>
              <ThemeToggle />
              <button
                type="button"
                onClick={handleStartEdit}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <Pencil className="w-4 h-4" />
                Tahrirlash
              </button>
              <button
                type="button"
                onClick={handleStartFresh}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/40 hover:bg-brand-100 dark:hover:bg-brand-900/40 transition"
              >
                <User className="w-4 h-4" />
                Qayta o'tish
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/50 transition border border-red-200 dark:border-red-900/50"
              >
                <LogOut className="w-4 h-4" />
                Chiqish
              </button>
            </div>
          </div>

          {/* Stats Row: Jami XP, Energiya, Kuboklar, Seriya, Maqsad */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Jami XP', value: shownXp, icon: <Trophy className="w-4 h-4" />, href: null },
              {
                label: 'Energiya',
                value: energyInfo.isUnlimited ? `∞ (${energyInfo.daysLeft} kun)` : `${energyInfo.energy}`,
                icon: <Zap className="w-4 h-4" />,
                href: null,
              },
              {
                label: 'Kuboklar',
                value: `${cupsInfo.wonCount} / ${cupsInfo.totalCups}`,
                icon: '🏆',
                href: '/cups',
              },
              {
                label: 'Seriya / Maqsad',
                value: `${(existingProfile.streak as number) || 1} 🔥 · ${existingProfile.weeklyGoalMinutes || 30}d`,
                icon: <Star className="w-4 h-4" />,
                href: null,
              },
            ].map((stat) =>
              stat.href ? (
                <Link
                  key={stat.label}
                  href={stat.href}
                  className="text-center p-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-amber-500/10 rounded-2xl transition block border border-transparent hover:border-amber-500/30"
                >
                  <div className="flex justify-center mb-1 text-brand-500">
                    {typeof stat.icon === 'string' ? <span className="text-lg">{stat.icon}</span> : stat.icon}
                  </div>
                  <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">{stat.value}</div>
                  <div className="text-[11px] text-slate-500">{stat.label} →</div>
                </Link>
              ) : (
                <div
                  key={stat.label}
                  className="text-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl"
                >
                  <div className="flex justify-center mb-1 text-brand-500">
                    {typeof stat.icon === 'string' ? <span className="text-lg">{stat.icon}</span> : stat.icon}
                  </div>
                  <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">{stat.value}</div>
                  <div className="text-[11px] text-slate-500">{stat.label}</div>
                </div>
              )
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
            <Link
              href="/cups"
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-extrabold transition"
            >
              <Trophy className="w-4 h-4" />
              Kuboklar (Common → Divine)
            </Link>
            <Link
              href="/quests"
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-600 dark:text-brand-400 text-xs font-extrabold transition"
            >
              <Award className="w-4 h-4" />
              Zadaniyalar
            </Link>
            <Link
              href="/badges"
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-violet-500/10 hover:bg-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-extrabold transition"
            >
              <Medal className="w-4 h-4" />
              Ikonkalar
            </Link>
          </div>
        </div>

        {/* Unlimited Energy Plans (Requires real payment / Admin verification) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" /> Cheksiz Energiya Obunalari
            </h3>
            <span className="text-[11px] font-bold text-emerald-500">
              {energyInfo.isUnlimited ? `Faol: ${energyInfo.daysLeft} kun qoldi` : 'Kuniga +10 ⚡ bepul'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleSelectPlanForPayment('pro')}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                existingProfile.plan === 'pro' && (existingProfile.planPaid || existingProfile.isAdmin)
                  ? 'border-blue-500 bg-blue-500/10'
                  : pendingPaymentPlan === 'pro'
                  ? 'border-blue-400 bg-blue-500/5'
                  : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              <div className="text-xs font-black text-blue-500">PRO Oylik · 10 000 so&apos;m</div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">1 hafta cheksiz ⚡</div>
            </button>
            <button
              type="button"
              onClick={() => handleSelectPlanForPayment('plus')}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                existingProfile.plan === 'plus' && (existingProfile.planPaid || existingProfile.isAdmin)
                  ? 'border-purple-500 bg-purple-500/10'
                  : pendingPaymentPlan === 'plus'
                  ? 'border-purple-400 bg-purple-500/5'
                  : 'border-slate-200 dark:border-slate-800 hover:border-purple-400'
              }`}
            >
              <div className="text-xs font-black text-purple-500">PLUS Tarifi · 20 000 so&apos;m</div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">Yarim oy (15 kun) ∞</div>
            </button>
            <button
              type="button"
              onClick={() => handleSelectPlanForPayment('pro_yearly')}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                existingProfile.plan === 'pro_yearly' && (existingProfile.planPaid || existingProfile.isAdmin)
                  ? 'border-amber-500 bg-amber-500/10'
                  : pendingPaymentPlan === 'pro_yearly'
                  ? 'border-amber-400 bg-amber-500/5'
                  : 'border-slate-200 dark:border-slate-800 hover:border-amber-400'
              }`}
            >
              <div className="text-xs font-black text-amber-500">PRO Yillik · 90 000 so&apos;m</div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">1 oy cheksiz ⚡</div>
            </button>
          </div>

          {pendingPaymentPlan && !(existingProfile.planPaid || existingProfile.isAdmin) && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
              <div className="relative w-full max-w-4xl rounded-3xl bg-[#141413] border border-zinc-800 shadow-2xl p-5 sm:p-8 text-zinc-100 my-auto">
                <button
                  type="button"
                  onClick={() => setPendingPaymentPlan(null)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-300 text-sm font-black cursor-pointer"
                >
                  ✕
                </button>

                <h2 className="text-xl sm:text-2xl font-bold text-white mb-5">Tarifni sozlash</h2>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Plan Cards + Billing Info */}
                  <div className="lg:col-span-7 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {(
                        [
                          { id: 'pro' as const, title: 'PRO Oylik', price: "10 000 so'm", sub: '1 hafta cheksiz' },
                          { id: 'plus' as const, title: 'PLUS Tarifi', price: "20 000 so'm", sub: '15 kun cheksiz' },
                          { id: 'pro_yearly' as const, title: 'PRO Yillik', price: "90 000 so'm", sub: '1 oy cheksiz · -25%' },
                        ]
                      ).map((p) => {
                        const active = pendingPaymentPlan === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setPendingPaymentPlan(p.id)}
                            className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                              active
                                ? 'bg-blue-950/40 border-blue-500 ring-1 ring-blue-500'
                                : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                  active ? 'border-blue-500' : 'border-zinc-600'
                                }`}
                              >
                                {active && <span className="w-2 h-2 rounded-full bg-blue-500" />}
                              </span>
                              <span className="text-xs font-bold text-white">{p.title}</span>
                            </div>
                            <div className="text-sm font-black text-white">{p.price}</div>
                            <div className="text-[11px] text-zinc-400 mt-0.5">{p.sub}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-3 pt-1">
                      <h3 className="text-sm font-bold text-zinc-200">To‘lov ma&apos;lumotlari</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-zinc-400 mb-1">Ism, familiya</label>
                          <input
                            type="text"
                            defaultValue={displayName}
                            className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-zinc-400 mb-1">Mamlakat yoki hudud</label>
                          <select
                            defaultValue="O'zbekiston"
                            className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-blue-500"
                          >
                            {[
                              "O'zbekiston", "Afg'oniston", "Albaniya", "Jazoir", "Andorra", "Angola", "Antigua va Barbuda",
                              "Argentina", "Armaniston", "Avstraliya", "Avstriya", "Ozarbayjon", "Bagama orollari", "Bahrayn",
                              "Bangladesh", "Barbados", "Belarus", "Belgiya", "Beliz", "Benin", "Butan", "Boliviya",
                              "Bosniya va Gersegovina", "Botsvana", "Braziliya", "Bruney", "Bolgariya", "Burkina-Faso", "Burundi",
                              "Kambodja", "Kamerun", "Kanada", "Kabo-Verde", "Markaziy Afrika Respublikasi", "Chad", "Chili",
                              "Xitoy", "Kolumbiya", "Komor orollari", "Kongo", "Kosta-Rika", "Xorvatiya", "Kuba", "Kipr",
                              "Chexiya", "Daniya", "Jibuti", "Dominika", "Dominikan Respublikasi", "Ekvador", "Misr",
                              "Salvador", "Ekvatorial Gvineya", "Eritreya", "Estoniya", "Esvatini", "Efiopiya", "Fiji",
                              "Finlandiya", "Fransiya", "Gabon", "Gambiya", "Gruziya", "Germaniya", "Gana", "Gretsiya",
                              "Grenada", "Gvatemala", "Gvineya", "Gvineya-Bisau", "Gayana", "Gaiti", "Gonduras", "Vengriya",
                              "Islandiya", "Hindiston", "Indoneziya", "Eron", "Iroq", "Irlandiya", "Isroil", "Italiya",
                              "Yamayka", "Yaponiya", "Iordaniya", "Qozog'iston", "Keniya", "Kiribati", "Shimoliy Koreya",
                              "Janubiy Koreya", "Quvayt", "Qirg'iziston", "Laos", "Latviya", "Livan", "Lesoto", "Liberiya",
                              "Liviya", "Lixtenshteyn", "Litva", "Lyuksemburg", "Madagaskar", "Malavi", "Malayziya", "Maldiv orollari",
                              "Mali", "Malta", "Marshall orollari", "Mavritaniya", "Mavrikiy", "Meksika", "Mikroneziya", "Moldova",
                              "Monako", "Mongoliya", "Chernogoriya", "Marokash", "Mozambik", "Myanma", "Namibiya", "Nauru",
                              "Nepal", "Niderlandiya", "Yangi Zelandiya", "Nikaragua", "Niger", "Nigeriya", "Shimoliy Makedoniya",
                              "Norvegiya", "Ummon", "Pokiston", "Palau", "Falastin", "Panama", "Papua-Yangi Gvineya", "Paragvay",
                              "Peru", "Filippin", "Polsha", "Portugaliya", "Qatar", "Ruminiya", "Rossiya", "Ruanda",
                              "Sent-Kits va Nevis", "Sent-Lyusiya", "Sent-Vinsent va Grenadinlar", "Samoa", "San-Marino",
                              "San-Tome va Prinsipi", "Saudiya Arabistoni", "Senegal", "Serbiya", "Seyshel orollari", "Syerra-Leone",
                              "Singapur", "Slovakiya", "Sloveniya", "Solomon orollari", "Somali", "Janubiy Afrika", "Janubiy Sudan",
                              "Ispaniya", "Shri-Lanka", "Sudan", "Surinam", "Shvetsiya", "Shveysariya", "Suriya", "Tayvan",
                              "Tojikiston", "Tanzaniya", "Tailand", "Timor-Leste", "Togo", "Tonga", "Trinidad va Tobago", "Tunis",
                              "Turkiya", "Turkmaniston", "Tuvalu", "Uganda", "Ukraina", "Birlashgan Arab Amirliklari",
                              "Buyuk Britaniya", "AQSh", "Urugvay", "Vanuatu", "Vatikan", "Venesuela", "Vyetnam", "Yaman",
                              "Zambiya", "Zimbabve",
                            ].map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-zinc-400 mb-1">Shahar / Manzil</label>
                          <input
                            type="text"
                            autoComplete="off"
                            value={billingAddress}
                            onChange={(e) => setBillingAddress(e.target.value)}
                            placeholder="Masalan: Toshkent, Sergeli"
                            className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      {/* Visa Card Box */}
                      <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-zinc-300">
                            Karta ma&apos;lumotlari (Faqat VISA)
                          </span>
                          <span className="px-2 py-0.5 rounded bg-blue-600/20 text-blue-400 font-black text-[10px]">
                            VISA
                          </span>
                        </div>
                        <div>
                          <label className="block text-zinc-400 mb-1">Visa karta raqami</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                              setCardNumber(digits.replace(/(.{4})/g, '$1 ').trim());
                            }}
                            placeholder="4916 0000 0000 0000"
                            className="w-full px-3 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-white font-mono outline-none focus:border-blue-500"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-zinc-400 mb-1">Amal qilish muddati</label>
                            <input
                              type="text"
                              inputMode="numeric"
                              autoComplete="off"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => {
                                const d = e.target.value.replace(/\D/g, '').slice(0, 4);
                                setCardExpiry(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                              }}
                              placeholder="MM/YY"
                              className="w-full px-3 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-white font-mono outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-zinc-400 mb-1">CVC / CVV</label>
                            <input
                              type="text"
                              inputMode="numeric"
                              autoComplete="off"
                              maxLength={4}
                              value={cardCvc}
                              onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                              placeholder="123"
                              className="w-full px-3 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-white font-mono outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Summary Card */}
                  <div className="lg:col-span-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 p-5 space-y-4">
                    <h3 className="text-xl font-bold text-white">
                      {pendingPaymentPlan === 'pro'
                        ? 'PRO Tarif'
                        : pendingPaymentPlan === 'plus'
                        ? 'PLUS Tarif'
                        : 'PRO Yillik'}
                    </h3>

                    <div className="space-y-2 text-xs border-b border-zinc-800 pb-4">
                      <div className="flex justify-between text-zinc-300">
                        <span>Tanlangan tarif</span>
                        <span className="font-bold text-white">
                          {pendingPaymentPlan === 'pro'
                            ? "10 000 so'm"
                            : pendingPaymentPlan === 'plus'
                            ? "20 000 so'm"
                            : "90 000 so'm"}
                        </span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Soliq / Komissiya</span>
                        <span>0 so&apos;m</span>
                      </div>
                      <div className="flex justify-between text-sm font-black text-white pt-2">
                        <span>Bugungi to‘lov jami</span>
                        <span>
                          {pendingPaymentPlan === 'pro'
                            ? "10 000 so'm"
                            : pendingPaymentPlan === 'plus'
                            ? "20 000 so'm"
                            : "90 000 so'm"}
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      Obunani rasmiylashtirish tugmasini bosish orqali siz Visa kartangizdan ko‘rsatilgan summani yechib olishga rozilik bildirasiz.
                    </p>

                    {paymentRequestedNotice ? (
                      <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center">
                        {paymentRequestedNotice}
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={
                          cardNumber.replace(/\s/g, '').length < 16 ||
                          cardExpiry.length < 5 ||
                          cardCvc.length < 3 ||
                          !billingAddress.trim()
                        }
                        onClick={handleSendPaymentRequest}
                        className="w-full py-3 rounded-xl bg-white hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-zinc-950 font-black text-xs cursor-pointer transition"
                      >
                        Obunani rasmiylashtirish
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Target Band & Goal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
              Maqsadli IELTS Balli
            </h3>
            <p className="text-lg font-black text-brand-600 dark:text-brand-400">
              Band {(existingProfile.targetBand as string) || '7.0'}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
              Asosiy Maqsad
            </h3>
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              {GOALS.find((g) => g.value === existingProfile.goal)?.label || "Chet elda o'qish"}
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
          >
            Bosh sahifaga o'tish
          </button>
          <button
            type="button"
            onClick={() => router.push('/speaking')}
            className="flex-1 py-4 bg-gradient-to-r from-brand-500 to-blue-600 hover:from-brand-600 hover:to-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-brand-500/25 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <Trophy className="w-5 h-5" />
            Mashqni boshlash
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  // ── Render: Done Screen (Step 11) ──────────────────────────────────────────
  if (step === 11) {
    const lvl = LEVELS.find((l) => l.value === overallLevel);
    return (
      <div className="max-w-md mx-auto text-center py-8 space-y-6">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-500 to-blue-600 flex items-center justify-center mx-auto shadow-2xl shadow-brand-500/30">
          <Trophy className="w-12 h-12 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Tabriklaymiz, {nickname}! 🎉</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">
            10 ta savol yakunlandi. Shaxsiy IELTS o'quv rejangiz tayyorlandi!
          </p>
        </div>

        {lvl && (
          <div className={`inline-block px-4 py-2 rounded-2xl text-sm font-bold ${lvl.bg} ${lvl.color} border ${lvl.border}`}>
            Boshlang'ich darajangiz: {lvl.label} ({lvl.band}) → Maqsad: Band {targetBand}
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 text-left space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Sizning tayyorgarlik parametrlaringiz:
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            🎯 <strong>Kunlik vaqt:</strong> {weeklyGoal} daqiqa
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            📅 <strong>Imtihon muddati:</strong> {TIMELINES.find((t) => t.value === examTimeline)?.label}
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            ✨ Barcha IELTS modullari (Speaking, Writing, Reading, Listening) ochildi!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => { setStep(0); router.push('/'); }}
            className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
          >
            Bosh sahifaga o'tish
          </button>
          <button
            type="button"
            onClick={() => { setStep(0); router.push('/speaking'); }}
            className="flex-1 py-4 bg-gradient-to-r from-brand-500 to-blue-600 hover:from-brand-600 hover:to-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-brand-500/25 hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
          >
            Mashqni boshlash
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  // ── Render: 10 Questions Steps (Step 1 to 10) ─────────────────────────────
  return (
    <div className="min-h-screen flex flex-col">
      {!existingProfile && (
        <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => router.push('/')}
              className="flex items-center gap-2.5"
            >
              <Logo size={32} />
              <span className="text-lg font-black text-slate-900 dark:text-white">IELTSO</span>
            </button>
            <nav className="flex items-center gap-5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
              <button type="button" onClick={() => router.push('/games')} className="hover:text-orange-500">
                O&apos;yinlar
              </button>
              <button type="button" onClick={() => router.push('/tools')} className="hover:text-orange-500">
                Vositalar
              </button>
              <button type="button" onClick={() => router.push('/guide')} className="hover:text-orange-500">
                Qo&apos;llanma
              </button>
            </nav>
          </div>
        </header>
      )}
      <div className="max-w-xl w-full mx-auto py-8 px-4 space-y-6">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Savol {currentStepNum} / {totalSteps}</span>
          <span>{Math.round((currentStepNum / totalSteps) * 100)}%</span>
        </div>
        <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${(currentStepNum / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* ── 1-savol: Ism / Nickname ─────────────────────────────────────── */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <User className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              1-savol: Ismingiz nima?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Platformada sizga murojaat qilishimiz uchun ismingizni yozing
            </p>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              autoFocus
              placeholder="Masalan: Doniyor, Kamola, Jasur..."
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && canProceed() && handleNext()}
              maxLength={25}
              minLength={2}
              className="w-full px-5 py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-lg font-semibold focus:outline-none focus:border-brand-500 dark:focus:border-brand-400 transition"
            />
            <p className="text-xs text-slate-400 text-right">{nickname.length}/25 belgi</p>
          </div>

          {/* Oldingi akkauntga kirish (if previously signed in on this device or saved on server) */}
          <div className="rounded-2xl border border-brand-500/35 bg-brand-500/5 dark:bg-slate-900/90 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-black text-brand-600 dark:text-brand-400">
                <User className="w-4 h-4" />
                Oldingi akkauntga kirish
              </span>
              <button
                type="button"
                onClick={() => {
                  setRecoverOpen((v) => !v);
                  setRecoverError(null);
                }}
                className="text-[11px] font-bold text-slate-500 hover:text-brand-500 cursor-pointer"
              >
                {recoverOpen ? 'Yopish ▲' : 'Ism / Email bilan izlash ▼'}
              </button>
            </div>

            {savedAccounts.length > 0 && (
              <div className="space-y-2">
                {savedAccounts.map((acct) => {
                  const aName = String(acct.nickname || acct.name || 'Foydalanuvchi');
                  const aXp = Number(acct.xp || 0);
                  return (
                    <button
                      key={String(acct.id || aName)}
                      type="button"
                      onClick={() => handleEnterPreviousAccount(acct)}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:border-brand-500 border border-slate-200 dark:border-slate-700 text-left transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-black text-slate-900 dark:text-white truncate">
                          {aName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {(acct.email as string) || 'Avvalgi hisob'} · {aXp.toLocaleString()} XP
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-lg bg-brand-500 text-white text-xs font-black shrink-0">
                        Kirish →
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {recoverOpen && (
              <form onSubmit={handleServerRecoverAccount} className="space-y-2.5 pt-2 border-t border-brand-500/20">
                {recoverError && (
                  <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-500">
                    {recoverError}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={recoverQuery}
                    onChange={(e) => setRecoverQuery(e.target.value)}
                    placeholder="Oldingi ism yoki email..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm outline-none focus:border-brand-500"
                  />
                  <button
                    type="submit"
                    disabled={recoverLoading}
                    className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-black shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {recoverLoading ? '...' : 'Kirish'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Admin Login directly under name input */}
          <div className="rounded-2xl border border-amber-500/35 bg-amber-500/5 dark:bg-slate-900/90 p-4 space-y-3">
            <button
              type="button"
              onClick={() => {
                setAdminOpen((v) => !v);
                setAdminError(null);
              }}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-black text-amber-600 dark:text-amber-400">
                <ShieldCheck className="w-4 h-4" />
                Admin (Gmail va parol bilan barcha narsani ochish)
              </span>
              <span className="text-xs font-bold text-slate-500">
                {adminOpen ? 'Yopish ▲' : 'Ochish ▼'}
              </span>
            </button>

            {adminOpen && (
              <form onSubmit={handleAdminRegisterLogin} className="space-y-3 pt-2 border-t border-amber-500/20">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Admin hisobi bilan kirsangiz barcha darslar, mashqlar, 1,058 ta zadaniya, barcha ikonkalar, barcha skinlar va 30 ta kubok ochiladi!
                </p>
                {adminError && (
                  <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-500">
                    {adminError}
                  </div>
                )}
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="Admin Gmail (masalan: ...@gmail.com)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:border-amber-500"
                />
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Admin paroli"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  disabled={adminLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  {adminLoading ? 'Tekshirilmoqda...' : 'Admin bo‘lib kirish (Hammasini olish)'}
                </button>
              </form>
            )}
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-2xl border border-blue-200 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-300">
            ✨ O&apos;yinlar, Vositalar va Qo&apos;llanma hamma uchun ochiq — ro&apos;yxatdan o&apos;tsangiz natijalaringiz saqlanadi.
          </div>
        </div>
      )}

      {/* ── 2-savol: Hozirgi umumiy daraja ────────────────────────────────── */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <Star className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              2-savol: Hozirgi ingliz tili darajangiz qanday?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Taxminiy darajangizni tanlang — savollar shunga moslashtiriladi
            </p>
          </div>

          <div className="space-y-3">
            {LEVELS.map((lvl) => (
              <button
                key={lvl.value}
                type="button"
                onClick={() => setOverallLevel(lvl.value)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                  overallLevel === lvl.value
                    ? `${lvl.bg} ${lvl.border} shadow-sm`
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-black text-base ${overallLevel === lvl.value ? lvl.color : 'text-slate-800 dark:text-slate-200'}`}>
                      {lvl.label}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${lvl.bg} ${lvl.color} border ${lvl.border}`}>
                      {lvl.band}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{lvl.desc}</p>
                </div>
                {overallLevel === lvl.value && (
                  <CheckCircle className={`w-5 h-5 flex-shrink-0 ${lvl.color}`} />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── 3-savol: Maqsadli IELTS balli ───────────────────────────────── */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <Target className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              3-savol: Qanday IELTS ballini maqsad qilgansiz?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Siz erishmoqchi bo'lgan maqsadli ball
            </p>
          </div>

          <div className="space-y-3">
            {TARGET_BANDS.map((tb) => (
              <button
                key={tb.value}
                type="button"
                onClick={() => setTargetBand(tb.value)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                  targetBand === tb.value
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{tb.emoji}</span>
                  <div>
                    <div className={`font-bold ${targetBand === tb.value ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {tb.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{tb.desc}</div>
                  </div>
                </div>
                {targetBand === tb.value && (
                  <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── 4-savol: Asosiy maqsad ───────────────────────────────────────── */}
      {step === 4 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <Trophy className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              4-savol: IELTS sizga nima uchun kerak?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Asosiy motivatsiyangizni belgilang
            </p>
          </div>

          <div className="space-y-3">
            {GOALS.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => setGoal(g.value)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${
                  goal === g.value
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className={`font-bold ${goal === g.value ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-200'}`}>
                    {g.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{g.desc}</div>
                </div>
                {goal === g.value && <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── 5-savol: Speaking ko'nikmasi ─────────────────────────────────── */}
      {step === 5 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <Mic className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              5-savol: Speaking (Gapirish) darajangiz qanday?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Ingliz tilida gapirish bo'yicha o'zingizni baholang
            </p>
          </div>

          <div className="space-y-3">
            {SKILL_EVAL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSpeakingLevel(opt.value)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${
                  speakingLevel === opt.value
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{opt.emoji}</span>
                  <div>
                    <div className={`font-bold text-sm ${speakingLevel === opt.value ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {opt.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                  </div>
                </div>
                {speakingLevel === opt.value && <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── 6-savol: Writing ko'nikmasi ──────────────────────────────────── */}
      {step === 6 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <PenTool className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              6-savol: Writing (Insho va xat) darajangiz qanday?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Yozma fikr bildirish ko'nikmangizni baholang
            </p>
          </div>

          <div className="space-y-3">
            {SKILL_EVAL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setWritingLevel(opt.value)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${
                  writingLevel === opt.value
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{opt.emoji}</span>
                  <div>
                    <div className={`font-bold text-sm ${writingLevel === opt.value ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {opt.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                  </div>
                </div>
                {writingLevel === opt.value && <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── 7-savol: Listening ko'nikmasi ────────────────────────────────── */}
      {step === 7 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <Headphones className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              7-savol: Listening (Tinglab tushunish) darajangiz?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Ingliz tilidagi audio va nutqlarni tushunish darajangiz
            </p>
          </div>

          <div className="space-y-3">
            {SKILL_EVAL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setListeningLevel(opt.value)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${
                  listeningLevel === opt.value
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{opt.emoji}</span>
                  <div>
                    <div className={`font-bold text-sm ${listeningLevel === opt.value ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {opt.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                  </div>
                </div>
                {listeningLevel === opt.value && <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── 8-savol: Reading ko'nikmasi ──────────────────────────────────── */}
      {step === 8 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <BookOpen className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              8-savol: Reading (Matn o'qish) darajangiz qanday?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Ingliz tilidagi ilmiy va badiiy matnlarni tushunish darajangiz
            </p>
          </div>

          <div className="space-y-3">
            {SKILL_EVAL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setReadingLevel(opt.value)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${
                  readingLevel === opt.value
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{opt.emoji}</span>
                  <div>
                    <div className={`font-bold text-sm ${readingLevel === opt.value ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {opt.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                  </div>
                </div>
                {readingLevel === opt.value && <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── 9-savol: Imtihon topshirish vaqti ────────────────────────────── */}
      {step === 9 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <Calendar className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              9-savol: Imtihonni qachon topshirmoqchisiz?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Tayyorgarlik sur'atini belgilash uchun muhim
            </p>
          </div>

          <div className="space-y-3">
            {TIMELINES.map((tm) => (
              <button
                key={tm.value}
                type="button"
                onClick={() => setExamTimeline(tm.value)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${
                  examTimeline === tm.value
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className={`font-bold text-sm ${examTimeline === tm.value ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-200'}`}>
                    {tm.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{tm.desc}</div>
                </div>
                {examTimeline === tm.value && <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── 10-savol: Kunlik o'rganish vaqti ─────────────────────────────── */}
      {step === 10 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8 text-brand-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              10-savol: Kuniga qancha vaqt ajrata olasiz?
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Kunlik o'rganish maqsadingizni belgilang
            </p>
          </div>

          <div className="space-y-3">
            {DAILY_TIMES.map((dt) => (
              <button
                key={dt.value}
                type="button"
                onClick={() => setWeeklyGoal(dt.value)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                  weeklyGoal === dt.value
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <span className="text-2xl">{dt.emoji}</span>
                <div className="flex-1">
                  <div className={`font-bold text-sm ${weeklyGoal === dt.value ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-200'}`}>
                    {dt.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{dt.desc}</div>
                </div>
                {weeklyGoal === dt.value && (
                  <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex gap-3 pt-2">
        {step > 1 && (
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center gap-2 px-5 py-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Orqaga
          </button>
        )}
        <button
          type="button"
          onClick={handleNext}
          disabled={!canProceed()}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all ${
            canProceed()
              ? 'bg-gradient-to-r from-brand-500 to-blue-600 hover:from-brand-600 hover:to-blue-700 text-white shadow-lg shadow-brand-500/25 hover:scale-[1.01] active:scale-[0.99]'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
          }`}
        >
          {step === 10 ? (
            <>
              <Trophy className="w-4 h-4" />
              Profil yaratish va Boshlash
            </>
          ) : (
            <>
              Keyingi savol
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
      </div>
    </div>
  );
}
