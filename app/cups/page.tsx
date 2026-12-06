'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Trophy,
  Lock,
  CheckCircle2,
  Sparkles,
  Zap,
  ArrowRight,
  MapPin,
  Flag,
} from 'lucide-react';
import UzbekAvatar from '@/components/UzbekAvatar';
import CupArt from '@/components/CupArt';
import TrophyTree from '@/components/TrophyTree';
import {
  AvatarLoadout,
  CUP_CATALOG,
  CUP_TIER_META,
  CupDefinition,
  CupRarity,
  TOTAL_CUPS,
  XP_PER_CUP,
  getCurrentCup,
  getCupsProgress,
  getWardrobeState,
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

// Alternating winding-road horizontal positions (%) for scenic S-curve path
const ROAD_CURVE_X = [18, 42, 68, 82, 62, 35, 18, 38, 66, 82];

export default function CupsPage() {
  const [xp, setXp] = useState(0);
  const [avatarLoadout, setAvatarLoadout] = useState<AvatarLoadout | null>(null);
  const [filter, setFilter] = useState<'all' | CupRarity>('all');
  const [selectedCupNum, setSelectedCupNum] = useState<number>(1);
  const [previewTreeCount, setPreviewTreeCount] = useState<number | null>(null);
  const roadItemRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const topStripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sync = () => {
      try {
        const stored = localStorage.getItem('ielts_user_profile');
        const profile = stored ? JSON.parse(stored) : null;
        const progress = readLocalProgressSafe(profile?.id);
        const totalXp = Math.max(Number(profile?.xp || 0), Number(progress?.xp || 0));
        setXp(totalXp);
        setAvatarLoadout(getWardrobeState().loadout);
        const cur = getCurrentCup(totalXp);
        setSelectedCupNum(cur.number);
      } catch {
        setXp(0);
      }
    };
    sync();
    window.addEventListener('ielts_auth_changed', sync);
    window.addEventListener('ielts_wardrobe_changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('ielts_auth_changed', sync);
      window.removeEventListener('ielts_wardrobe_changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const cupsProgress = useMemo(() => getCupsProgress(xp), [xp]);
  const currentCup = useMemo(() => getCurrentCup(xp), [xp]);

  const filteredCups = useMemo(
    () => (filter === 'all' ? CUP_CATALOG : CUP_CATALOG.filter((c) => c.rarity === filter)),
    [filter]
  );

  const selectedCup: CupDefinition = useMemo(
    () => CUP_CATALOG.find((c) => c.number === selectedCupNum) || CUP_CATALOG[0],
    [selectedCupNum]
  );

  const handleSelectCup = (cupNumber: number) => {
    setSelectedCupNum(cupNumber);
    setPreviewTreeCount(cupNumber);
    const el = roadItemRefs.current[cupNumber];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Next locked cup where the player is currently heading
  const nextTargetCupNum = Math.min(TOTAL_CUPS, cupsProgress.wonCount + 1);

  return (
    <div className="min-h-screen py-6 px-3 sm:px-6 max-w-6xl mx-auto space-y-5">
      {/* Compact Page Title + Links */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-500 text-xs font-extrabold uppercase tracking-wider mb-1">
            <Trophy className="w-3.5 h-3.5" />
            Kuboklar &amp; G‘alaba Yo‘li (Common → Divine)
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Kuboklar Yo‘li ({cupsProgress.wonCount}/{TOTAL_CUPS})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-500/15 text-amber-500 text-xs font-black">
            <Zap className="w-4 h-4" /> {xp.toLocaleString()} XP
          </span>
          <Link
            href="/quests"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-extrabold shadow-sm transition"
          >
            <Sparkles className="w-4 h-4" />
            Zadaniyalar
          </Link>
          <Link
            href="/badges"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-extrabold transition"
          >
            Ikonkalar
          </Link>
        </div>
      </div>

      {/* 1. TOP HORIZONTAL CUP BAR (Matches top orange box layout) */}
      <section
        aria-label="Kuboklar qatori"
        className="rounded-3xl border-2 border-orange-500/70 bg-slate-950/95 p-3 sm:p-4 shadow-lg shadow-orange-500/10"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-wider text-orange-400">
              Barcha Kuboklar ({TOTAL_CUPS} ta · Common → Divine)
            </span>
          </div>
          <span className="text-[11px] font-bold text-slate-400">
            Har {XP_PER_CUP.toLocaleString()} XP = 1 ta kubok · Chap-o‘ngga suring →
          </span>
        </div>

        {/* Horizontal scrollable strip of all 30 cups */}
        <div
          ref={topStripRef}
          className="relative flex items-center gap-2.5 overflow-x-auto pb-2 pt-1 px-1"
        >
          {CUP_CATALOG.map((cup, idx) => {
            const unlocked = xp >= cup.requiredXp;
            const isCurrent = currentCup.unlocked && currentCup.number === cup.number;
            const isSelected = selectedCupNum === cup.number;

            return (
              <div key={cup.number} className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={() => handleSelectCup(cup.number)}
                  className={`relative flex flex-col items-center w-24 sm:w-28 p-2.5 rounded-2xl border transition cursor-pointer ${
                    isSelected
                      ? 'bg-orange-500/20 border-orange-400 ring-2 ring-orange-400/60 scale-[1.02]'
                      : unlocked
                      ? `bg-slate-900 ${cup.borderClass}`
                      : 'bg-slate-900/60 border-slate-800 opacity-75 hover:opacity-100'
                  }`}
                >
                  {isCurrent && (
                    <span className="absolute -top-2 px-1.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[9px] font-black uppercase">
                      Joriy
                    </span>
                  )}
                  <div className="w-12 h-12 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center shadow-inner mb-1.5">
                    <CupArt cup={cup} size={44} locked={!unlocked} />
                  </div>
                  <span className="text-[10px] font-black text-slate-400">
                    #{cup.number} · {cup.tierLabel}
                  </span>
                  <span className="text-[11px] font-black text-white truncate w-full text-center mt-0.5">
                    {cup.name}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold mt-0.5 ${
                      unlocked ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {unlocked ? '✓ Ochiq' : `${(cup.requiredXp / 1000).toFixed(0)}k XP`}
                  </span>
                </button>

                {idx < CUP_CATALOG.length - 1 && (
                  <div
                    className={`w-4 h-1 rounded-full mx-0.5 ${
                      xp >= CUP_CATALOG[idx + 1].requiredXp
                        ? 'bg-emerald-500'
                        : unlocked
                        ? 'bg-orange-400'
                        : 'bg-slate-800'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. MAIN ROAD VIEW SECTION (Matches bottom red box: "unga bo'lgan yo'l ko'rinishida") */}
      <section
        aria-label="Kuboklarga olib boruvchi yo'l"
        className="relative overflow-hidden rounded-3xl border-2 border-rose-500/60 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-6 shadow-2xl"
      >
        {/* Top Road Status & Selected Cup Spotlight */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shadow-lg shrink-0 relative">
              <CupArt cup={selectedCup} size={56} locked={xp < selectedCup.requiredXp} />
              <span className="absolute -bottom-1.5 px-1.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[9px] font-black text-white">
                #{selectedCup.number}
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-rose-400">
                  Tanlangan manzil:
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${selectedCup.badgeClass}`}>
                  {selectedCup.tierLabel}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                {selectedCup.name} ({selectedCup.requiredXp.toLocaleString()} XP)
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">{selectedCup.description}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {xp >= selectedCup.requiredXp
                  ? 'Tabriklaymiz! Bu kubok marrasidan o‘tgansiz ✓'
                  : `Yo‘lda bu kubokgacha yana ${(selectedCup.requiredXp - xp).toLocaleString()} XP qoldi`}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="w-full sm:w-64 bg-slate-950/80 rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
                <span className="text-slate-400">Keyingi kubok yo‘li:</span>
                <span className="text-amber-400 font-black">
                  {cupsProgress.wonCount >= TOTAL_CUPS
                    ? 'MAX (30/30)'
                    : `${cupsProgress.currentCupXp.toLocaleString()} / ${XP_PER_CUP.toLocaleString()} XP`}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-amber-400 transition-all duration-500"
                  style={{ width: `${cupsProgress.wonCount >= TOTAL_CUPS ? 100 : cupsProgress.percent}%` }}
                />
              </div>
            </div>

            <Link
              href="/learn"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white text-xs font-black shadow-md transition shrink-0"
            >
              Yo‘lni davom ettirish
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Growing Cup Tree Visualizer (grows from sprout to Divine Tree with each cup won) */}
        <div className="mb-5 relative z-10">
          <TrophyTree
            wonCount={cupsProgress.wonCount}
            previewCount={previewTreeCount}
            onResetPreview={() => setPreviewTreeCount(null)}
          />
        </div>

        {/* Rarity Filter Bar along the Road */}
        <div className="flex flex-wrap items-center gap-1.5 mb-6 relative z-10">
          {RARITY_ORDER.map((r) => {
            const active = filter === r;
            const label = r === 'all' ? 'Barcha yo‘l (30)' : `${CUP_TIER_META[r].emoji} ${CUP_TIER_META[r].label}`;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setFilter(r)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-rose-500/50'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Winding Scenic Road Timeline */}
        <div className="relative py-4">
          {/* Start Milestone Node (0 XP) */}
          {filter === 'all' && (
            <div className="flex flex-col items-center mb-2 relative z-10">
              <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-slate-900 border-2 border-emerald-500/70 shadow-lg">
                <div className="w-9 h-9 rounded-xl overflow-hidden border border-emerald-400 shrink-0">
                  <UzbekAvatar loadout={avatarLoadout} variant="portrait" size={36} />
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase text-emerald-400 flex items-center gap-1">
                    <Flag className="w-3 h-3" /> Start · 0 XP
                  </div>
                  <div className="text-xs font-black text-white">
                    {cupsProgress.wonCount === 0
                      ? `Siz hozir shu boshlang‘ich bekatdasiz (${xp} XP)`
                      : `Yo‘l boshlanishi (Siz ${cupsProgress.wonCount}-kubokdasiz)`}
                  </div>
                </div>
              </div>
              {/* Vertical road connector from Start to Step 1 */}
              <div className="w-2.5 h-10 bg-slate-800 relative overflow-hidden rounded-full my-1">
                <div
                  className={`w-full h-full ${
                    xp > 0 ? 'bg-gradient-to-b from-emerald-500 to-orange-500' : 'bg-slate-700'
                  }`}
                />
                <div className="absolute inset-y-1 left-1/2 -translate-x-1/2 w-0.5 border-l-2 border-dashed border-white/50" />
              </div>
            </div>
          )}

          {/* Road Steps */}
          <div className="space-y-2 relative">
            {filteredCups.map((cup, idx) => {
              const unlocked = xp >= cup.requiredXp;
              const isNextTarget = cup.number === nextTargetCupNum && !unlocked;
              const isSelected = selectedCupNum === cup.number;
              const prevReq = cup.requiredXp - XP_PER_CUP;
              const stepPct = unlocked
                ? 100
                : xp <= prevReq
                ? 0
                : Math.min(99, Math.round(((xp - prevReq) / XP_PER_CUP) * 100));

              const xPos = ROAD_CURVE_X[idx % ROAD_CURVE_X.length];
              const nextXPos = ROAD_CURVE_X[(idx + 1) % ROAD_CURVE_X.length];
              const isRightSide = xPos > 55;
              const hasNext = idx < filteredCups.length - 1;
              const nextUnlocked = hasNext && xp >= filteredCups[idx + 1].requiredXp;

              return (
                <div
                  key={cup.number}
                  ref={(el) => {
                    roadItemRefs.current[cup.number] = el;
                  }}
                  className="relative"
                >
                  {/* Milestone Station */}
                  <div className="relative flex flex-col sm:block">
                    {/* Responsive winding card row */}
                    <div
                      className={`flex items-center gap-3 sm:gap-4 ${
                        isRightSide ? 'sm:justify-end sm:pr-6 md:pr-12' : 'sm:justify-start sm:pl-6 md:pl-12'
                      } justify-center`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCupNum(cup.number);
                          setPreviewTreeCount(cup.number);
                        }}
                        className={`group relative w-full max-w-md rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900 border-orange-400 ring-2 ring-orange-400/50 shadow-xl shadow-orange-500/10'
                            : unlocked
                            ? `bg-slate-900/95 ${cup.borderClass} shadow-lg`
                            : isNextTarget
                            ? 'bg-slate-900/90 border-rose-500/80 shadow-lg shadow-rose-500/10'
                            : 'bg-slate-900/60 border-slate-800 opacity-80 hover:opacity-100'
                        }`}
                      >
                        {/* Player avatar marker on the road if currently heading here or at current cup */}
                        {isNextTarget && (
                          <div className="mb-2.5 inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-rose-500/20 border border-rose-500/40">
                            <div className="w-6 h-6 rounded-lg overflow-hidden border border-rose-400">
                              <UzbekAvatar loadout={avatarLoadout} variant="portrait" size={24} />
                            </div>
                            <span className="text-[11px] font-black text-rose-300 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              Siz shu yo‘ldasiz ({stepPct}% · {Math.max(0, cup.requiredXp - xp).toLocaleString()} XP qoldi)
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-14 h-14 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-center justify-center shadow-md shrink-0">
                              <CupArt cup={cup} size={50} locked={!unlocked} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-black text-slate-400">#{cup.number}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${cup.badgeClass}`}>
                                  {cup.tierLabel}
                                </span>
                              </div>
                              <h3 className="text-sm sm:text-base font-black text-white truncate mt-0.5">
                                {cup.name}
                              </h3>
                              <p className="text-[11px] text-slate-400 line-clamp-1">{cup.description}</p>
                              <p className="text-[11px] font-bold text-amber-400/90">
                                Manzil: {cup.requiredXp.toLocaleString()} XP
                              </p>
                            </div>
                          </div>

                          {unlocked ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-400 text-[11px] font-black shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              O‘tildi
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800 text-slate-400 text-[11px] font-bold shrink-0">
                              <Lock className="w-3 h-3" />
                              {stepPct}%
                            </span>
                          )}
                        </div>

                        {/* Road segment progress inside station */}
                        <div className="mt-3 h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${cup.gradient} transition-all duration-500`}
                            style={{ width: `${stepPct}%` }}
                          />
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Curved SVG Highway Road connecting this station to the next station */}
                  {hasNext && (
                    <div className="w-full h-14 sm:h-16 relative pointer-events-none">
                      <svg
                        viewBox="0 0 1000 100"
                        preserveAspectRatio="none"
                        className="w-full h-full overflow-visible"
                      >
                        <defs>
                          <linearGradient id={`road-grad-${cup.number}`} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={unlocked ? '#f97316' : '#334155'} />
                            <stop offset="100%" stopColor={nextUnlocked ? '#10b981' : isNextTarget ? '#f43f5e' : '#1e293b'} />
                          </linearGradient>
                        </defs>
                        {/* Outer road asphalt */}
                        <path
                          d={`M ${isRightSide ? 760 : 240} 0 C ${isRightSide ? 760 : 240} 55, ${
                            nextXPos > 55 ? 760 : 240
                          } 45, ${nextXPos > 55 ? 760 : 240} 100`}
                          fill="none"
                          stroke={`url(#road-grad-${cup.number})`}
                          strokeWidth="16"
                          strokeLinecap="round"
                        />
                        {/* Center dashed lane line */}
                        <path
                          d={`M ${isRightSide ? 760 : 240} 0 C ${isRightSide ? 760 : 240} 55, ${
                            nextXPos > 55 ? 760 : 240
                          } 45, ${nextXPos > 55 ? 760 : 240} 100`}
                          fill="none"
                          stroke={unlocked ? '#fef08a' : '#64748b'}
                          strokeWidth="3"
                          strokeDasharray="12 10"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
