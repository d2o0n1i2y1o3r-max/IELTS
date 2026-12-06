'use client';

import React from 'react';
import Link from 'next/link';
import CupArt from './CupArt';
import {
  ALL_BADGE_ICONS,
  CUP_TIER_META,
  getCurrentCup,
} from '@/lib/gamification';

interface PlayerNameBadgesProps {
  xp?: number;
  badgeId?: string | null;
  linkToPages?: boolean;
  compact?: boolean;
}

export default function PlayerNameBadges({
  xp = 0,
  badgeId,
  linkToPages = false,
  compact = false,
}: PlayerNameBadgesProps) {
  const badge = badgeId ? ALL_BADGE_ICONS.find((b) => b.id === badgeId) : null;
  const badgeMeta = badge ? CUP_TIER_META[badge.rarity] : null;
  const cup = getCurrentCup(xp);

  const iconEl = badge && badgeMeta ? (
    <span
      title={`${badge.name} (${badgeMeta.label}) — Ikonka`}
      className={`inline-flex items-center gap-1 rounded-full font-extrabold shadow-xs ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${badgeMeta.badgeClass}`}
    >
      <span>{badge.emoji}</span>
      <span>{badge.name}</span>
    </span>
  ) : null;

  const cupEl = (
    <span
      title={`${cup.name} (${cup.tierLabel} · ${cup.unlocked ? 'Yutilgan' : "Yo'lda"})`}
      className={`inline-flex items-center gap-1 rounded-full font-extrabold shadow-xs ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${cup.badgeClass}`}
    >
      <CupArt cup={cup} size={compact ? 15 : 18} locked={!cup.unlocked} />
      <span>{cup.name}</span>
    </span>
  );

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 align-middle">
      {linkToPages ? (
        <>
          {iconEl ? (
            <Link href="/badges" className="hover:scale-105 transition">
              {iconEl}
            </Link>
          ) : (
            <Link
              href="/badges"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-500/15 hover:text-brand-500 transition"
            >
              🏅 Ikonka tanlash
            </Link>
          )}
          <Link href="/cups" className="hover:scale-105 transition">
            {cupEl}
          </Link>
        </>
      ) : (
        <>
          {iconEl}
          {cupEl}
        </>
      )}
    </span>
  );
}
