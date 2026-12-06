'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Gift, Sparkles, ArrowRight, Zap, Medal, Search } from 'lucide-react';
import {
  ALL_BADGE_ICONS,
  CUP_TIER_META,
  CupRarity,
  QUEST_CATALOG,
  QuestDefinition,
  QuestPlayerState,
  getQuestLiveMetrics,
  getQuestPlayerState,
  saveQuestPlayerState,
} from '@/lib/gamification';
import { awardLearnXp, readLocalProgressSafe } from '@/lib/learn-xp';

const RARITY_TABS: ('all' | CupRarity)[] = [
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

const PAGE_STEP = 60;

export default function QuestsPage() {
  const [questState, setQuestState] = useState<QuestPlayerState>({
    claimedQuestIds: [],
    unlockedBadgeIds: [],
    equippedBadgeId: null,
    battlesPlayed: 0,
    friendsAdded: 0,
  });
  const [metrics, setMetrics] = useState<Record<QuestDefinition['metric'], number>>({
    lessons: 0,
    xp: 0,
    chests: 0,
    outfits: 0,
    friends: 0,
    battles: 0,
    cups: 0,
    quests: 0,
  });
  const [rarityFilter, setRarityFilter] = useState<'all' | CupRarity>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ready' | 'progress' | 'claimed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);
  const [toastMsg, setToastMsg] = useState('');

  const refresh = useCallback(() => {
    try {
      const stored = localStorage.getItem('ielts_user_profile');
      const profile = stored ? JSON.parse(stored) : null;
      const lp = readLocalProgressSafe(profile?.id);
      const totalXp = Math.max(Number(profile?.xp || 0), Number(lp?.xp || 0));
      setQuestState(getQuestPlayerState(totalXp));
      setMetrics(getQuestLiveMetrics(totalXp));
    } catch {}
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener('ielts_auth_changed', refresh);
    window.addEventListener('ielts_badges_changed', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('ielts_auth_changed', refresh);
      window.removeEventListener('ielts_badges_changed', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [refresh]);

  useEffect(() => {
    setVisibleCount(PAGE_STEP);
  }, [rarityFilter, statusFilter, searchQuery]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((p) => (p === msg ? '' : p)), 3500);
  };

  const syncAfterClaim = async (totalRewardXp: number, equippedBadgeId: string | null) => {
    let profile: any = null;
    try {
      const stored = localStorage.getItem('ielts_user_profile');
      profile = stored ? JSON.parse(stored) : null;
      const updated = awardLearnXp(totalRewardXp, undefined, profile?.id);
      if (profile) {
        profile.xp = Math.max(Number(profile.xp || 0) + totalRewardXp, Number(updated?.xp || 0));
        localStorage.setItem('ielts_user_profile', JSON.stringify(profile));
      }
      window.dispatchEvent(new Event('ielts_auth_changed'));
    } catch {}

    if (profile?.id && profile?.name) {
      try {
        await fetch('/api/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'sync_profile',
            user: {
              id: profile.id,
              name: profile.name,
              email: profile.email || '',
              xp: profile.xp || 0,
              overallLevel: profile.overallLevel || 'beginner',
              plan: profile.plan || 'free',
              equippedBadgeId,
            },
          }),
        });
      } catch {}
    }
  };

  const handleClaimBatch = async (questsToClaim: QuestDefinition[]) => {
    const current = getQuestPlayerState();
    const claimedSet = new Set(current.claimedQuestIds);
    const unlockedSet = new Set(current.unlockedBadgeIds);

    const eligible = questsToClaim.filter(
      (q) => !claimedSet.has(q.id) && (metrics[q.metric] || 0) >= q.target
    );
    if (eligible.length === 0) return;

    let totalXp = 0;
    let firstUnlockedId: string | null = null;
    for (const q of eligible) {
      claimedSet.add(q.id);
      unlockedSet.add(q.rewardBadge.id);
      if (!firstUnlockedId) firstUnlockedId = q.rewardBadge.id;
      totalXp += q.rewardXp;

      if (q.bonusIconCount && q.bonusIconCount > 0) {
        const extra = ALL_BADGE_ICONS.filter(
          (b) => b.rarity === q.rewardBadge.rarity && !unlockedSet.has(b.id)
        ).slice(0, q.bonusIconCount);
        extra.forEach((b) => unlockedSet.add(b.id));
      }
    }

    const nextState: QuestPlayerState = {
      ...current,
      claimedQuestIds: Array.from(claimedSet),
      unlockedBadgeIds: Array.from(unlockedSet),
      equippedBadgeId: current.equippedBadgeId || firstUnlockedId,
    };
    saveQuestPlayerState(nextState);
    await syncAfterClaim(totalXp, nextState.equippedBadgeId);

    showToast(
      eligible.length === 1
        ? `🎉 "${eligible[0].title}" topshirildi: +${totalXp} XP va ${eligible[0].rewardBadge.emoji} ikonkasi ochildi!`
        : `🎉 ${eligible.length} ta zadaniya topshirildi: +${totalXp.toLocaleString()} XP va yangi ikonkalar ochildi!`
    );
    refresh();
  };

  const claimedSet = useMemo(() => new Set(questState.claimedQuestIds), [questState.claimedQuestIds]);

  const readyQuests = useMemo(
    () => QUEST_CATALOG.filter((q) => !claimedSet.has(q.id) && (metrics[q.metric] || 0) >= q.target),
    [claimedSet, metrics]
  );

  const countsByRarity = useMemo(() => {
    const map: Record<string, number> = { all: QUEST_CATALOG.length };
    for (const q of QUEST_CATALOG) {
      map[q.rewardBadge.rarity] = (map[q.rewardBadge.rarity] || 0) + 1;
    }
    return map;
  }, []);

  const filteredQuests = useMemo(() => {
    const qText = searchQuery.trim().toLowerCase();
    const list = QUEST_CATALOG.filter((q) => {
      if (rarityFilter !== 'all' && q.rewardBadge.rarity !== rarityFilter) return false;
      const isClaimed = claimedSet.has(q.id);
      const isReady = !isClaimed && (metrics[q.metric] || 0) >= q.target;
      if (statusFilter === 'ready' && !isReady) return false;
      if (statusFilter === 'claimed' && !isClaimed) return false;
      if (statusFilter === 'progress' && (isClaimed || isReady)) return false;
      if (
        qText &&
        !q.title.toLowerCase().includes(qText) &&
        !q.description.toLowerCase().includes(qText) &&
        !q.rewardBadge.name.toLowerCase().includes(qText)
      ) {
        return false;
      }
      return true;
    });

    // Prioritize ready-to-claim first, then closest to completion, then already claimed
    return [...list].sort((a, b) => {
      const aClaimed = claimedSet.has(a.id);
      const bClaimed = claimedSet.has(b.id);
      const aReady = !aClaimed && (metrics[a.metric] || 0) >= a.target;
      const bReady = !bClaimed && (metrics[b.metric] || 0) >= b.target;
      if (aReady !== bReady) return aReady ? -1 : 1;
      if (aClaimed !== bClaimed) return aClaimed ? 1 : -1;
      const aPct = Math.min(1, (metrics[a.metric] || 0) / Math.max(1, a.target));
      const bPct = Math.min(1, (metrics[b.metric] || 0) / Math.max(1, b.target));
      return bPct - aPct;
    });
  }, [rarityFilter, statusFilter, searchQuery, claimedSet, metrics]);

  const visibleQuests = useMemo(
    () => filteredQuests.slice(0, visibleCount),
    [filteredQuests, visibleCount]
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/15 text-brand-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            <Award className="w-3.5 h-3.5" />
            1,000+ Zadaniyalar (Common → Divine)
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Zadaniyalar ({questState.claimedQuestIds.length} / {QUEST_CATALOG.length.toLocaleString()})
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Common dan Divine gacha <strong className="text-slate-700 dark:text-slate-200">{QUEST_CATALOG.length.toLocaleString()} ta</strong> zadaniya — har birini bajarganda XP va unga mos noyob <strong>Ikonka</strong> beriladi!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {readyQuests.length > 0 && (
            <button
              type="button"
              onClick={() => handleClaimBatch(readyQuests)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black shadow-md cursor-pointer transition"
            >
              <Gift className="w-4 h-4" />
              Tayyorlarini olish ({readyQuests.length} ta)
            </button>
          )}
          <Link
            href="/badges"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold shadow-sm transition"
          >
            <Medal className="w-4 h-4" />
            Ikonkalar ({questState.unlockedBadgeIds.length}/{ALL_BADGE_ICONS.length.toLocaleString()})
          </Link>
          <Link
            href="/cups"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-extrabold transition"
          >
            Kuboklar
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-bold text-slate-500 uppercase">Bajarilgan zadaniyalar</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {questState.claimedQuestIds.length.toLocaleString()} / {QUEST_CATALOG.length.toLocaleString()}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-bold text-slate-500 uppercase">Olishga tayyor</div>
          <div className="text-2xl font-black text-emerald-500 mt-1">{readyQuests.length} ta</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-bold text-slate-500 uppercase">Ochilgan Ikonkalar</div>
          <div className="text-2xl font-black text-violet-500 mt-1">
            {questState.unlockedBadgeIds.length.toLocaleString()} / {ALL_BADGE_ICONS.length.toLocaleString()}
          </div>
        </div>
      </div>

      {toastMsg && (
        <div className="mb-5 px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-xs sm:text-sm font-extrabold">
          {toastMsg}
        </div>
      )}

      {/* Search + Filters */}
      <div className="space-y-3 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Zadaniya yoki mukofot ikonkasi bo'yicha qidiring..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'Barchasi' },
                { id: 'ready', label: `Tayyor (${readyQuests.length})` },
                { id: 'progress', label: 'Jarayonda' },
                { id: 'claimed', label: `Topshirilgan (${questState.claimedQuestIds.length})` },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {RARITY_TABS.map((r) => {
            const active = rarityFilter === r;
            const label =
              r === 'all'
                ? `Barchasi (${countsByRarity.all.toLocaleString()})`
                : `${CUP_TIER_META[r].emoji} ${CUP_TIER_META[r].label} (${countsByRarity[r] || 0})`;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRarityFilter(r)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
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
      </div>

      {/* Results Info */}
      <div className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-4">
        Ko&apos;rsatilmoqda: {visibleQuests.length.toLocaleString()} / {filteredQuests.length.toLocaleString()} ta zadaniya
      </div>

      {/* Quests List */}
      {visibleQuests.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-400">
          Mos keladigan zadaniya topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleQuests.map((quest) => {
            const claimed = claimedSet.has(quest.id);
            const curVal = Math.min(quest.target, metrics[quest.metric] || 0);
            const pct = Math.min(100, Math.round((curVal / Math.max(1, quest.target)) * 100));
            const canClaim = !claimed && (metrics[quest.metric] || 0) >= quest.target;
            const meta = CUP_TIER_META[quest.rewardBadge.rarity];

            return (
              <div
                key={quest.id}
                className={`rounded-3xl border p-5 transition ${
                  claimed
                    ? 'bg-emerald-500/5 border-emerald-500/30 dark:bg-slate-900/80'
                    : canClaim
                    ? 'bg-white dark:bg-slate-900 border-amber-400/70 shadow-md'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-500">
                        <Zap className="w-3 h-3" />+{quest.rewardXp} XP
                      </span>
                    </div>
                    <h2 className="text-base font-black text-slate-900 dark:text-white truncate">{quest.title}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{quest.description}</p>
                  </div>

                  {/* Reward Icon Box */}
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${meta.gradient} flex items-center justify-center text-2xl shadow-md shrink-0`}
                    title={quest.rewardBadge.name}
                  >
                    {quest.rewardBadge.emoji}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400 truncate pr-2">
                      Mukofot: <strong className="text-slate-800 dark:text-slate-200">{quest.rewardBadge.name}</strong>
                      {quest.bonusIconCount ? ` + ${quest.bonusIconCount} ta` : ''}
                    </span>
                    <span className="text-slate-700 dark:text-slate-200 shrink-0">
                      {curVal.toLocaleString()} / {quest.target.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${meta.gradient} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Action */}
                <div className="mt-4 flex items-center justify-between gap-2">
                  {claimed ? (
                    <div className="flex items-center justify-between w-full">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-500">
                        <CheckCircle2 className="w-4 h-4" />
                        Topshirilgan
                      </span>
                      <Link
                        href="/badges"
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-500 hover:underline"
                      >
                        Ikonkani taqish <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : canClaim ? (
                    <button
                      type="button"
                      onClick={() => handleClaimBatch([quest])}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition"
                    >
                      <Gift className="w-4 h-4" />
                      Mukofotni olish (+{quest.rewardXp} XP + {quest.rewardBadge.emoji})
                    </button>
                  ) : (
                    <div className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800/70 text-slate-400 text-xs font-bold text-center">
                      Jarayonda ({pct}%)
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load More Pagination */}
      {visibleCount < filteredQuests.length && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_STEP)}
            className="px-6 py-3 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-black shadow-md cursor-pointer transition"
          >
            Yana +{Math.min(PAGE_STEP, filteredQuests.length - visibleCount)} ta ko&apos;rsatish ({filteredQuests.length - visibleCount} ta qoldi)
          </button>
        </div>
      )}

      {/* Bottom Tip */}
      <div className="mt-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-brand-500 shrink-0" />
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Zadaniyalardan olgan ikonkangizni <strong>Ikonkalar</strong> bo&apos;limida tanlasangiz, u profilingizda va do&apos;stlaringizga ko&apos;rinib turadi!
          </p>
        </div>
        <Link
          href="/badges"
          className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-extrabold shrink-0 transition"
        >
          Ikonkalarni ko&apos;rish
        </Link>
      </div>
    </div>
  );
}
