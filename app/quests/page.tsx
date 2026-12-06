'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Gift, Sparkles, ArrowRight, Zap, Medal } from 'lucide-react';
import {
  ALL_BADGE_ICONS,
  CUP_TIER_META,
  QUEST_CATALOG,
  QuestDefinition,
  QuestPlayerState,
  getQuestLiveMetrics,
  getQuestPlayerState,
  saveQuestPlayerState,
} from '@/lib/gamification';
import { awardLearnXp, readLocalProgressSafe } from '@/lib/learn-xp';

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
  const [justClaimed, setJustClaimed] = useState<string | null>(null);

  const refresh = useCallback(() => {
    try {
      const stored = localStorage.getItem('ielts_user_profile');
      const profile = stored ? JSON.parse(stored) : null;
      const lp = readLocalProgressSafe(profile?.id);
      const totalXp = Math.max(Number(profile?.xp || 0), Number(lp?.xp || 0));
      setQuestState(getQuestPlayerState());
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

  const handleClaim = async (quest: QuestDefinition) => {
    const current = getQuestPlayerState();
    if (current.claimedQuestIds.includes(quest.id)) return;
    const curVal = metrics[quest.metric] || 0;
    if (curVal < quest.target) return;

    const unlockedSet = new Set(current.unlockedBadgeIds);
    unlockedSet.add(quest.rewardBadge.id);

    const bonusTarget = quest.bonusIconCount || 5;
    const sameTierLocked = ALL_BADGE_ICONS.filter(
      (b) => b.rarity === quest.rewardBadge.rarity && !unlockedSet.has(b.id)
    );
    const otherLocked = ALL_BADGE_ICONS.filter(
      (b) => b.rarity !== quest.rewardBadge.rarity && !unlockedSet.has(b.id)
    );
    const pool = [...sameTierLocked, ...otherLocked];
    for (let i = 0; i < Math.min(bonusTarget, pool.length); i++) {
      unlockedSet.add(pool[i].id);
    }

    const nextState: QuestPlayerState = {
      ...current,
      claimedQuestIds: [...current.claimedQuestIds, quest.id],
      unlockedBadgeIds: Array.from(unlockedSet),
      equippedBadgeId: current.equippedBadgeId || quest.rewardBadge.id,
    };
    saveQuestPlayerState(nextState);

    let profile: any = null;
    try {
      const stored = localStorage.getItem('ielts_user_profile');
      profile = stored ? JSON.parse(stored) : null;
      const updated = awardLearnXp(quest.rewardXp, undefined, profile?.id);
      if (profile) {
        profile.xp = Math.max(Number(profile.xp || 0) + quest.rewardXp, Number(updated?.xp || 0));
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
            userId: profile.id,
            profile: {
              id: profile.id,
              name: profile.name,
              email: profile.email || '',
              xp: profile.xp || 0,
              overallLevel: profile.overallLevel || 'beginner',
              plan: profile.plan || 'free',
              equippedBadgeId: nextState.equippedBadgeId,
            },
          }),
        });
      } catch {}
    }

    setJustClaimed(quest.id);
    setTimeout(() => setJustClaimed((prev) => (prev === quest.id ? null : prev)), 3000);
    refresh();
  };

  const claimedCount = questState.claimedQuestIds.length;
  const readyCount = QUEST_CATALOG.filter(
    (q) => !questState.claimedQuestIds.includes(q.id) && (metrics[q.metric] || 0) >= q.target
  ).length;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/15 text-brand-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            <Award className="w-3.5 h-3.5" />
            Zadaniyalar va Mukofotlar
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Zadaniyalar ({claimedCount}/{QUEST_CATALOG.length})
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Har bir zadaniyani bajarganingizda XP va noyob <strong className="text-slate-700 dark:text-slate-200">Ikonka</strong> qo&apos;lga kiritasiz.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/badges"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold shadow-sm transition"
          >
            <Medal className="w-4 h-4" />
            Ikonkalarim ({questState.unlockedBadgeIds.length})
          </Link>
          <Link
            href="/cups"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-extrabold transition"
          >
            Kuboklar
          </Link>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-bold text-slate-500 uppercase">Bajarilgan zadaniyalar</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {claimedCount} / {QUEST_CATALOG.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-bold text-slate-500 uppercase">Olishga tayyor</div>
          <div className="text-2xl font-black text-emerald-500 mt-1">{readyCount} ta</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-bold text-slate-500 uppercase">Ochilgan Ikonkalar</div>
          <div className="text-2xl font-black text-violet-500 mt-1">
            {questState.unlockedBadgeIds.length} / {ALL_BADGE_ICONS.length.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Quests List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {QUEST_CATALOG.map((quest) => {
          const claimed = questState.claimedQuestIds.includes(quest.id);
          const curVal = Math.min(quest.target, metrics[quest.metric] || 0);
          const pct = Math.min(100, Math.round((curVal / quest.target) * 100));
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
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.badgeClass}`}>
                      {meta.label} Ikonka
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-500">
                      <Zap className="w-3 h-3" />+{quest.rewardXp} XP
                    </span>
                  </div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white">{quest.title}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{quest.description}</p>
                </div>

                {/* Reward Icon Box */}
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${meta.gradient} flex flex-col items-center justify-center text-white shadow-md shrink-0`}
                  title={quest.rewardBadge.name}
                >
                  <span className="text-2xl leading-none">{quest.rewardBadge.emoji}</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-500 dark:text-slate-400">
                    Mukofot: <strong className="text-slate-800 dark:text-slate-200">{quest.rewardBadge.name}</strong>
                    {quest.bonusIconCount ? ` + ${quest.bonusIconCount} ta ikonka` : ''}
                  </span>
                  <span className="text-slate-700 dark:text-slate-200">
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
                      {justClaimed === quest.id ? 'Ikonka va XP olindi!' : 'Topshirilgan'}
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
                    onClick={() => handleClaim(quest)}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <Gift className="w-4 h-4" />
                    Mukofotni olish (+{quest.rewardXp} XP + {quest.rewardBadge.emoji})
                  </button>
                ) : (
                  <div className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800/70 text-slate-400 text-xs font-bold text-center">
                    Hali bajarilmagan ({pct}%)
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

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
