'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Medal, Lock, CheckCircle2, Sparkles, Trophy, UserCheck, Search, Zap, Dices } from 'lucide-react';
import {
  ALL_BADGE_ICONS,
  BadgeIconItem,
  CUP_TIER_META,
  CupRarity,
  QuestPlayerState,
  equipPlayerIcon,
  getQuestPlayerState,
  unlockBadgeIdsInState,
} from '@/lib/gamification';
import { readLocalProgressSafe, spendLearnXp } from '@/lib/learn-xp';
import PlayerNameBadges from '@/components/PlayerNameBadges';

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

export default function BadgesPage() {
  const [questState, setQuestState] = useState<QuestPlayerState>({
    claimedQuestIds: [],
    unlockedBadgeIds: [],
    equippedBadgeId: null,
    battlesPlayed: 0,
    friendsAdded: 0,
  });
  const [displayName, setDisplayName] = useState("O'quvchi");
  const [xp, setXp] = useState(0);
  const [syncMsg, setSyncMsg] = useState('');
  const [rarityFilter, setRarityFilter] = useState<'all' | CupRarity>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  const refresh = useCallback(() => {
    try {
      const stored = localStorage.getItem('ielts_user_profile');
      const profile = stored ? JSON.parse(stored) : null;
      const lp = readLocalProgressSafe(profile?.id);
      setDisplayName(profile?.name || "O'quvchi");
      setXp(Math.max(Number(profile?.xp || 0), Number(lp?.xp || 0)));
      setQuestState(getQuestPlayerState());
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
    setSyncMsg(msg);
    setTimeout(() => setSyncMsg((p) => (p === msg ? '' : p)), 3000);
  };

  const syncProfileBadge = async (equippedBadgeId: string | null, nextXp?: number) => {
    try {
      const stored = localStorage.getItem('ielts_user_profile');
      const profile = stored ? JSON.parse(stored) : null;
      if (profile && typeof nextXp === 'number') {
        profile.xp = nextXp;
        localStorage.setItem('ielts_user_profile', JSON.stringify(profile));
      }
      if (profile?.id && profile?.name) {
        await fetch('/api/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'sync_profile',
            user: {
              id: profile.id,
              name: profile.name,
              email: profile.email || '',
              xp: typeof nextXp === 'number' ? nextXp : Math.max(Number(profile.xp || 0), xp),
              overallLevel: profile.overallLevel || 'beginner',
              plan: profile.plan || 'free',
              equippedBadgeId,
            },
          }),
        });
      }
    } catch {}
  };

  const handleEquip = async (badgeId: string | null) => {
    const next = equipPlayerIcon(badgeId);
    setQuestState(next);
    await syncProfileBadge(next.equippedBadgeId);
    showToast(badgeId ? "Ikonka taqildi va do'stlarga yangilandi!" : 'Ikonka yechildi');
  };

  const handleUnlockBadge = async (badge: BadgeIconItem) => {
    if (questState.unlockedBadgeIds.includes(badge.id)) return;
    const res = spendLearnXp(badge.xpCost);
    if (!res.ok) {
      showToast(`XP yetarli emas! Yana ${(badge.xpCost - res.xp).toLocaleString()} XP kerak.`);
      return;
    }
    setXp(res.xp);
    const next = unlockBadgeIdsInState([badge.id]);
    setQuestState(next);
    await syncProfileBadge(next.equippedBadgeId, res.xp);
    showToast(`🎉 "${badge.name}" (${badge.emoji}) ikonkasi ochildi!`);
  };

  const handleRandomRoll = async () => {
    const unlockedSet = new Set(questState.unlockedBadgeIds);
    const pool = ALL_BADGE_ICONS.filter(
      (b) => !unlockedSet.has(b.id) && (rarityFilter === 'all' || b.rarity === rarityFilter)
    );
    if (pool.length === 0) {
      showToast('Tanlangan bo‘limdagi barcha ikonkalar allaqachon ochilgan!');
      return;
    }
    const res = spendLearnXp(40);
    if (!res.ok) {
      showToast(`Tasodifiy ikonka ochish uchun 40 XP kerak (sizda ${res.xp} XP).`);
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setXp(res.xp);
    const next = unlockBadgeIdsInState([pick.id]);
    setQuestState(next);
    await syncProfileBadge(next.equippedBadgeId, res.xp);
    showToast(`🎲 Tabriklaymiz! "${pick.name}" (${pick.emoji} · ${CUP_TIER_META[pick.rarity].label}) tushdi!`);
  };

  const countsByRarity = useMemo(() => {
    const map: Record<string, number> = { all: ALL_BADGE_ICONS.length };
    for (const b of ALL_BADGE_ICONS) {
      map[b.rarity] = (map[b.rarity] || 0) + 1;
    }
    return map;
  }, []);

  const unlockedSet = useMemo(() => new Set(questState.unlockedBadgeIds), [questState.unlockedBadgeIds]);

  const filteredBadges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_BADGE_ICONS.filter((b) => {
      if (rarityFilter !== 'all' && b.rarity !== rarityFilter) return false;
      const isUnlocked = unlockedSet.has(b.id);
      if (statusFilter === 'unlocked' && !isUnlocked) return false;
      if (statusFilter === 'locked' && isUnlocked) return false;
      if (q && !b.name.toLowerCase().includes(q) && !b.emoji.includes(q)) return false;
      return true;
    });
  }, [rarityFilter, statusFilter, searchQuery, unlockedSet]);

  const visibleBadges = useMemo(
    () => filteredBadges.slice(0, visibleCount),
    [filteredBadges, visibleCount]
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 text-violet-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            <Medal className="w-3.5 h-3.5" />
            1,000+ O&apos;yinchi Ikonkalari (Common → Divine)
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Ikonkalar Kolleksiyasi ({questState.unlockedBadgeIds.length} / {ALL_BADGE_ICONS.length.toLocaleString()})
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Common darajadan Divine gacha <strong className="text-slate-700 dark:text-slate-200">{ALL_BADGE_ICONS.length.toLocaleString()} ta</strong> ikonka! Zadaniyalarni bajarib yoki XP ga oching — tanlangan <strong>1 ta</strong> ikonkangiz ismingiz yonida do&apos;stlarga ham ko&apos;rinadi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-2 rounded-2xl bg-amber-500/15 text-amber-500 text-xs font-black">
            <Zap className="w-4 h-4" /> {xp.toLocaleString()} XP
          </span>
          <button
            type="button"
            onClick={handleRandomRoll}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white text-xs font-extrabold shadow-sm cursor-pointer transition"
          >
            <Dices className="w-4 h-4" />
            Tasodifiy Ikonka (40 XP)
          </button>
          <Link
            href="/quests"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-extrabold shadow-sm transition"
          >
            <Sparkles className="w-4 h-4" />
            Zadaniyalar
          </Link>
          <Link
            href="/cups"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-extrabold transition"
          >
            <Trophy className="w-4 h-4" />
            Kuboklar
          </Link>
        </div>
      </div>

      {/* Live Preview Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-brand-500" />
            Profil va Do&apos;stlar ro&apos;yxatida ko&apos;rinishi:
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xl font-black text-slate-900 dark:text-white">{displayName}</span>
            <PlayerNameBadges xp={xp} badgeId={questState.equippedBadgeId} linkToPages />
          </div>
        </div>
        {syncMsg && (
          <div className="px-3.5 py-2 rounded-xl bg-emerald-500/15 text-emerald-500 text-xs font-extrabold">
            {syncMsg}
          </div>
        )}
      </div>

      {/* Filters: Search + Status + Rarity Tabs */}
      <div className="space-y-3 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ikonka nomi bo'yicha qidiring (masalan: Lochin, Ilohiy, Qilich)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="flex gap-1.5">
            {(
              [
                { id: 'all', label: 'Barchasi' },
                { id: 'unlocked', label: `Ochilgan (${questState.unlockedBadgeIds.length})` },
                { id: 'locked', label: 'Qulflangan' },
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
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold mb-4">
        <span>
          Ko&apos;rsatilmoqda: {visibleBadges.length.toLocaleString()} / {filteredBadges.length.toLocaleString()} ta ikonka
        </span>
      </div>

      {/* Badges Grid */}
      {visibleBadges.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-400">
          Mos keladigan ikonka topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleBadges.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            const equipped = questState.equippedBadgeId === badge.id;
            const meta = CUP_TIER_META[badge.rarity];

            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 transition ${
                  equipped
                    ? `bg-white dark:bg-slate-900 ${meta.borderClass} ring-2 ring-brand-500/60 shadow-md`
                    : unlocked
                    ? `bg-white dark:bg-slate-900 ${meta.borderClass} shadow-sm`
                    : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-85'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${meta.gradient} flex items-center justify-center text-2xl shadow-md shrink-0 ${
                        !unlocked ? 'grayscale opacity-65' : ''
                      }`}
                    >
                      {badge.emoji}
                    </div>
                    <div className="min-w-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      <h2 className="text-sm font-black text-slate-900 dark:text-white mt-1 truncate">
                        {badge.name}
                      </h2>
                    </div>
                  </div>
                  {equipped ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-brand-500/15 text-brand-500 text-[11px] font-extrabold shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Taqilgan
                    </span>
                  ) : !unlocked ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-400 text-[11px] font-bold shrink-0">
                      <Lock className="w-3 h-3" />
                      Qulflangan
                    </span>
                  ) : null}
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 min-h-[32px]">{badge.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {unlocked ? (
                    equipped ? (
                      <button
                        type="button"
                        onClick={() => handleEquip(null)}
                        className="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-extrabold cursor-pointer transition"
                      >
                        Yechish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleEquip(badge.id)}
                        className="w-full py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-extrabold cursor-pointer transition shadow-sm"
                      >
                        Ism yoniga taqish
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleUnlockBadge(badge)}
                      className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black cursor-pointer transition flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      {badge.xpCost.toLocaleString()} XP ga ochish
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load More Pagination */}
      {visibleCount < filteredBadges.length && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_STEP)}
            className="px-6 py-3 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-black shadow-md cursor-pointer transition"
          >
            Yana +{Math.min(PAGE_STEP, filteredBadges.length - visibleCount)} ta ko&apos;rsatish ({filteredBadges.length - visibleCount} ta qoldi)
          </button>
        </div>
      )}
    </div>
  );
}
