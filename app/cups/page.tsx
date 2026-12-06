'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Trophy, Lock, CheckCircle2, Sparkles, Zap, ArrowRight, Flame, Shield } from 'lucide-react';
import {
  CUP_CATALOG,
  CUP_TIER_META,
  CupRarity,
  TOTAL_CUPS,
  XP_PER_CUP,
  getCurrentCup,
  getCupsProgress,
} from '@/lib/gamification';
import { readLocalProgressSafe } from '@/lib/learn-xp';

const RARITY_ORDER: ('all' | CupRarity)[] = [
  'all',
  'common',
  'uncommon',
  'rare',
  'super-rare',
  'epic',
  'mythic',
  'legendary',
  'divine',
];

export default function CupsPage() {
  const [xp, setXp] = useState(0);
  const [filter, setFilter] = useState<'all' | CupRarity>('all');

  useEffect(() => {
    const sync = () => {
      try {
        const stored = localStorage.getItem('ielts_user_profile');
        const profile = stored ? JSON.parse(stored) : null;
        const progress = readLocalProgressSafe(profile?.id);
        setXp(Math.max(Number(profile?.xp || 0), Number(progress?.xp || 0)));
      } catch {
        setXp(0);
      }
    };
    sync();
    window.addEventListener('ielts_auth_changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('ielts_auth_changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const cupsProgress = useMemo(() => getCupsProgress(xp), [xp]);
  const currentCup = useMemo(() => getCurrentCup(xp), [xp]);

  const filteredCups = useMemo(
    () => (filter === 'all' ? CUP_CATALOG : CUP_CATALOG.filter((c) => c.rarity === filter)),
    [filter]
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            <Trophy className="w-3.5 h-3.5" />
            Liga &amp; Kuboklar Tizimi (Common → Divine)
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            30 ta Kuboklar Kolleksiyasi
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Har <strong className="text-slate-700 dark:text-slate-200">{XP_PER_CUP.toLocaleString()} XP</strong>{' '}
            yig&apos;ganingizda yangi kubok ochiladi. Hozirgi kubogingiz ismingiz yonida do&apos;stlaringizga ham ko&apos;rinib turadi!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/quests"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-extrabold shadow-sm transition"
          >
            <Sparkles className="w-4 h-4" />
            Zadaniyalar
          </Link>
          <Link
            href="/badges"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-extrabold transition"
          >
            Ikonkalar
          </Link>
        </div>
      </div>

      {/* Current Cup Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm mb-8">
        <div
          className={`absolute -right-12 -top-12 w-56 h-56 rounded-full bg-gradient-to-br ${currentCup.gradient} opacity-15 blur-2xl pointer-events-none`}
        />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div
              className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${currentCup.gradient} flex flex-col items-center justify-center text-white shadow-xl shrink-0 border-2 border-white/25`}
            >
              <span className="text-3xl leading-none">{currentCup.emoji}</span>
              <span className="text-[10px] font-black uppercase tracking-wider mt-1">
                #{currentCup.number}
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${currentCup.badgeClass}`}>
                  {currentCup.tierLabel}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {currentCup.unlocked ? 'Faol kubogingiz' : "Keyingi nishon: 3,000 XP"}
                </span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                {currentCup.name}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Sizning XP: <strong className="text-amber-500">{xp.toLocaleString()} XP</strong> · Yutilgan kuboklar:{' '}
                <strong className="text-emerald-500">
                  {cupsProgress.wonCount} / {TOTAL_CUPS}
                </strong>
              </p>
            </div>
          </div>

          <div className="w-full md:w-80 bg-slate-50 dark:bg-slate-800/70 rounded-2xl p-4 border border-slate-200/70 dark:border-slate-700/70">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Navbatdagi kubok progressi
              </span>
              <span className="text-amber-500 font-black">
                {cupsProgress.wonCount >= TOTAL_CUPS
                  ? 'MAX (30/30)'
                  : `${cupsProgress.currentCupXp.toLocaleString()} / ${XP_PER_CUP.toLocaleString()} XP`}
              </span>
            </div>
            <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${currentCup.gradient} transition-all duration-500`}
                style={{ width: `${cupsProgress.wonCount >= TOTAL_CUPS ? 100 : cupsProgress.percent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              Darslar yechish, Battle g&apos;alabasi (+100 XP) va Zadaniyalarni bajarish orqali XP to&apos;plang.
            </p>
          </div>
        </div>
      </div>

      {/* How Tiers Work */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">8 ta Nadir Daraja</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Common (#1–4) → Uncommon (#5–8) → Rare (#9–12) → Super Rare (#13–16) → Epic (#17–20) → Mythic (#21–24) → Legendary (#25–27) → Divine (#28–30).
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">Har Kubok 3,000 XP</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Jami 30 ta kubok mavjud (90,000 XP gacha). Har 3,000 XP yangi kubokni avtomatik ochadi.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/15 text-brand-500 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">Ism Yonida Ko&apos;rinadi</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Siz yetib kelgan eng baland kubok profilingizda ham, Do&apos;stlar &amp; Battle ro&apos;yxatida ham ko&apos;rinadi.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {RARITY_ORDER.map((r) => {
          const active = filter === r;
          const label = r === 'all' ? 'Barchasi (30)' : `${CUP_TIER_META[r].emoji} ${CUP_TIER_META[r].label}`;
          return (
            <button
              key={r}
              type="button"
              onClick={() => setFilter(r)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                active
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-brand-500/40'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Cups Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCups.map((cup) => {
          const unlocked = xp >= cup.requiredXp;
          const isCurrent = currentCup.number === cup.number && currentCup.unlocked;
          const xpRemaining = Math.max(0, cup.requiredXp - xp);

          return (
            <div
              key={cup.number}
              className={`relative rounded-2xl border p-5 transition ${
                unlocked
                  ? `bg-white dark:bg-slate-900 ${cup.borderClass} shadow-sm`
                  : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800/80 opacity-85'
              } ${isCurrent ? 'ring-2 ring-amber-400/70' : ''}`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cup.gradient} flex items-center justify-center text-2xl shadow-md shrink-0 ${
                      !unlocked ? 'grayscale opacity-70' : ''
                    }`}
                  >
                    {cup.emoji}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-black text-slate-400">#{cup.number}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${cup.badgeClass}`}>
                        {cup.tierLabel}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                      {cup.name}
                    </h3>
                  </div>
                </div>

                {unlocked ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isCurrent ? 'Joriy' : 'Ochiq'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 bg-slate-200/60 dark:bg-slate-800 px-2 py-1 rounded-full shrink-0">
                    <Lock className="w-3 h-3" />
                    Qulflangan
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="font-bold text-slate-500 dark:text-slate-400">
                  Talab: <strong className="text-slate-800 dark:text-slate-200">{cup.requiredXp.toLocaleString()} XP</strong>
                </span>
                {unlocked ? (
                  <span className="text-emerald-500 font-extrabold">Yutilgan</span>
                ) : (
                  <span className="text-amber-500 font-extrabold">Yana {xpRemaining.toLocaleString()} XP</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="mt-8 rounded-3xl bg-gradient-to-r from-brand-500/15 via-violet-500/15 to-amber-500/15 border border-brand-500/20 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">
            Tezroq kubok olishni xohlaysizmi?
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Darslarni bajaring, do&apos;stlar bilan 20-test Battle o&apos;ynang (+100 XP) va Zadaniyalarni topshiring!
          </p>
        </div>
        <Link
          href="/learn"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-black shadow-md transition shrink-0"
        >
          Darslarga o&apos;tish
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
