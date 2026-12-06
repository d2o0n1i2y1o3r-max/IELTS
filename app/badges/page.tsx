'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Medal, Lock, CheckCircle2, Sparkles, Trophy, UserCheck } from 'lucide-react';
import {
  ALL_BADGE_ICONS,
  CUP_TIER_META,
  QuestPlayerState,
  equipPlayerIcon,
  getQuestPlayerState,
} from '@/lib/gamification';
import { readLocalProgressSafe } from '@/lib/learn-xp';
import PlayerNameBadges from '@/components/PlayerNameBadges';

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

  const handleEquip = async (badgeId: string | null) => {
    const next = equipPlayerIcon(badgeId);
    setQuestState(next);

    try {
      const stored = localStorage.getItem('ielts_user_profile');
      const profile = stored ? JSON.parse(stored) : null;
      if (profile?.id && profile?.name) {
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
              xp: Math.max(Number(profile.xp || 0), xp),
              overallLevel: profile.overallLevel || 'beginner',
              plan: profile.plan || 'free',
              equippedBadgeId: next.equippedBadgeId,
            },
          }),
        });
      }
      setSyncMsg(badgeId ? "Ikonka taqildi va do'stlarga yangilandi!" : 'Ikonka yechildi');
      setTimeout(() => setSyncMsg(''), 2500);
    } catch {}
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 text-violet-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            <Medal className="w-3.5 h-3.5" />
            O&apos;yinchi Ikonkalari
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Ikonkalar Kolleksiyasi ({questState.unlockedBadgeIds.length}/{ALL_BADGE_ICONS.length})
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Zadaniyalarni bajarib ikonkalarni oching. Bir vaqtda <strong className="text-slate-700 dark:text-slate-200">1 ta</strong> ikonkangiz ismingiz yonida (kubogingiz bilan birga) do&apos;stlaringizga ko&apos;rinadi.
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
            href="/cups"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-extrabold transition"
          >
            <Trophy className="w-4 h-4" />
            Kuboklar
          </Link>
        </div>
      </div>

      {/* Live Preview Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ALL_BADGE_ICONS.map((badge) => {
          const unlocked = questState.unlockedBadgeIds.includes(badge.id);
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
                  : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${meta.gradient} flex items-center justify-center text-3xl shadow-md shrink-0 ${
                      !unlocked ? 'grayscale opacity-60' : ''
                    }`}
                  >
                    {badge.emoji}
                  </div>
                  <div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                    <h2 className="text-base font-black text-slate-900 dark:text-white mt-1">{badge.name}</h2>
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
                  <Link
                    href="/quests"
                    className="block w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold text-center transition"
                  >
                    Zadaniya orqali ochish →
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
