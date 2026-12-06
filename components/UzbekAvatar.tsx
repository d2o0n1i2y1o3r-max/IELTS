'use client';

import React, { useId } from 'react';
import { AvatarLoadout, OUTFIT_CATALOG, OutfitItem } from '@/lib/gamification';

interface UzbekAvatarProps {
  loadout?: AvatarLoadout | null;
  variant?: 'portrait' | 'full';
  size?: number;
  className?: string;
}

function resolvePiece(id: string | null | undefined, fallbackId: string): OutfitItem {
  return (
    OUTFIT_CATALOG.find((item) => item.id === id) ||
    OUTFIT_CATALOG.find((item) => item.id === fallbackId) ||
    OUTFIT_CATALOG[0]
  );
}

function HeadwearSvg({ item }: { item: OutfitItem }) {
  if (item.id === 'default-head-none') return null;

  if (item.id === 'head-oq-salla' || item.name.includes('Salla')) {
    return (
      <g>
        <ellipse cx="100" cy="24" rx="31" ry="14" fill={item.primaryColor} stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M72 23 Q100 32 128 23" stroke={item.accentColor} strokeWidth="2.2" fill="none" />
        <path d="M76 17 Q100 25 124 17" stroke="#CBD5E1" strokeWidth="1.5" fill="none" />
      </g>
    );
  }

  if (item.id === 'head-oltin-telpak' || item.name.includes('Telpak')) {
    return (
      <g>
        <path d="M71 33 C71 14, 129 14, 129 33 Z" fill={item.primaryColor} stroke={item.secondaryColor} strokeWidth="2.5" />
        <rect x="70" y="28" width="60" height="7" rx="3" fill={item.secondaryColor} />
        <circle cx="100" cy="20" r="4" fill={item.accentColor} />
      </g>
    );
  }

  return (
    <g>
      <path
        d="M74 33 L79 16 Q100 11 121 16 L126 33 Q100 29 74 33 Z"
        fill={item.primaryColor}
        stroke={item.secondaryColor}
        strokeWidth="2"
      />
      <path
        d="M84 26 Q88 20 92 25 M108 25 Q112 20 116 26 M98 20 Q100 15 102 20"
        stroke={item.secondaryColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <line x1="75" y1="30" x2="125" y2="30" stroke={item.accentColor} strokeWidth="1.8" />
    </g>
  );
}

/** Visual card thumbnail showing each clothing item or full skin directly */
export function OutfitItemPreview({ item, size = 64 }: { item: OutfitItem; size?: number }) {
  const uid = useId().replace(/:/g, '');

  if (item.slot === 'fullSkin') {
    return (
      <UzbekAvatar
        loadout={{ fullSkin: item.id }}
        variant="full"
        size={Math.round(size * 0.72)}
        className="drop-shadow-md"
      />
    );
  }

  if (item.slot === 'head') {
    if (item.id === 'default-head-none') {
      return (
        <svg width={size} height={size} viewBox="62 12 76 42">
          <path d="M74 42 C74 24, 126 24, 126 42" stroke="#64748B" strokeWidth="3" strokeDasharray="4 4" fill="none" />
          <text x="100" y="42" textAnchor="middle" fill="#94A3B8" fontSize="9" fontWeight="bold">
            ODDIY
          </text>
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="62 6 76 40">
        <HeadwearSvg item={item} />
      </svg>
    );
  }

  if (item.slot === 'top') {
    const atlasId = `p-atlas-${uid}`;
    const beqId = `p-beq-${uid}`;
    const fillVal =
      item.pattern === 'atlas'
        ? `url(#${atlasId})`
        : item.pattern === 'beqasam'
        ? `url(#${beqId})`
        : item.primaryColor;
    return (
      <svg width={size} height={size} viewBox="36 78 128 92">
        <defs>
          <pattern id={atlasId} width="14" height="14" patternUnits="userSpaceOnUse">
            <rect width="14" height="14" fill={item.primaryColor} />
            <path d="M0 7 Q3.5 1 7 7 T14 7" stroke={item.secondaryColor} strokeWidth="2.5" fill="none" />
          </pattern>
          <pattern id={beqId} width="8" height="16" patternUnits="userSpaceOnUse">
            <rect width="8" height="16" fill={item.primaryColor} />
            <line x1="2" y1="0" x2="2" y2="16" stroke={item.secondaryColor} strokeWidth="2" />
          </pattern>
        </defs>
        <path d="M66 96 Q50 116 49 146" stroke={fillVal} strokeWidth="16" strokeLinecap="round" />
        <path d="M134 96 Q150 116 151 146" stroke={fillVal} strokeWidth="16" strokeLinecap="round" />
        <path d="M64 160 L66 102 C66 90, 82 84, 100 84 C118 84, 134 90, 134 102 L136 160 Z" fill={fillVal} />
        {item.pattern !== 'plain' && (
          <>
            <path d="M90 85 L100 118 L110 85 Z" fill="#FFFFFF" />
            <path d="M87 85 L100 120 L113 85" stroke={item.secondaryColor} strokeWidth="4" strokeLinecap="round" fill="none" />
            <rect x="65" y="138" width="70" height="12" rx="4" fill={item.secondaryColor} />
          </>
        )}
      </svg>
    );
  }

  if (item.slot === 'bottom') {
    return (
      <svg width={size} height={size} viewBox="58 150 84 82">
        <rect x="74" y="156" width="22" height="68" rx="8" fill={item.primaryColor} />
        <rect x="104" y="156" width="22" height="68" rx="8" fill={item.primaryColor} />
        <rect x="74" y="154" width="52" height="10" rx="4" fill={item.secondaryColor} />
        {item.pattern !== 'plain' && (
          <>
            <line x1="76" y1="162" x2="76" y2="220" stroke={item.accentColor} strokeWidth="2.5" />
            <line x1="124" y1="162" x2="124" y2="220" stroke={item.accentColor} strokeWidth="2.5" />
          </>
        )}
      </svg>
    );
  }

  // shoes
  return (
    <svg width={size} height={size} viewBox="62 206 76 42">
      <path d="M68 218 Q68 236 84 236 L98 236 L98 216 Z" fill={item.primaryColor} />
      <path d="M102 216 L102 236 L116 236 Q132 236 132 218 Z" fill={item.primaryColor} />
      <path d="M72 227 L96 227" stroke={item.secondaryColor} strokeWidth="2.5" />
      <path d="M104 227 L128 227" stroke={item.secondaryColor} strokeWidth="2.5" />
    </svg>
  );
}

export default function UzbekAvatar({
  loadout,
  variant = 'portrait',
  size = 56,
  className = '',
}: UzbekAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const fullSkin = loadout?.fullSkin
    ? OUTFIT_CATALOG.find((item) => item.id === loadout.fullSkin)
    : undefined;

  const headItem = resolvePiece(fullSkin?.includes?.head || loadout?.head, 'default-head-none');
  const topItem = resolvePiece(fullSkin?.includes?.top || loadout?.top, 'default-top-tee');
  const bottomItem = resolvePiece(fullSkin?.includes?.bottom || loadout?.bottom, 'default-bottom-jeans');
  const shoesItem = resolvePiece(fullSkin?.includes?.shoes || loadout?.shoes, 'default-shoes-sneakers');

  const isPortrait = variant === 'portrait';
  const viewBox = isPortrait ? '35 6 130 128' : '25 4 150 256';
  const skin = loadout?.skinTone || '#F6C6A5';
  const skinShadow = '#DDA27D';
  const hair = loadout?.hairColor || '#1E293B';

  const skinGradId = `ua-skin-${uid}`;
  const atlasPatId = `ua-atlas-${uid}`;
  const beqPatId = `ua-beq-${uid}`;

  return (
    <svg
      width={size}
      height={isPortrait ? size : Math.round(size * 1.55)}
      viewBox={viewBox}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={skinGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skin} />
          <stop offset="100%" stopColor={skinShadow} />
        </linearGradient>
        <pattern id={atlasPatId} width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill={topItem.primaryColor} />
          <path d="M0 7 Q3.5 1 7 7 T14 7" stroke={topItem.secondaryColor} strokeWidth="2.5" fill="none" />
          <path d="M0 13 Q3.5 8 7 13 T14 13" stroke={topItem.accentColor} strokeWidth="2" fill="none" />
        </pattern>
        <pattern id={beqPatId} width="8" height="16" patternUnits="userSpaceOnUse">
          <rect width="8" height="16" fill={topItem.primaryColor} />
          <line x1="2" y1="0" x2="2" y2="16" stroke={topItem.secondaryColor} strokeWidth="2" />
          <line x1="6" y1="0" x2="6" y2="16" stroke={topItem.accentColor} strokeWidth="1.2" />
        </pattern>
      </defs>

      {isPortrait && <rect x="35" y="6" width="130" height="128" rx="22" fill="#0F172A" />}

      {!isPortrait && (
        <g>
          <rect x="74" y="156" width="22" height="68" rx="8" fill={bottomItem.primaryColor} />
          <rect x="104" y="156" width="22" height="68" rx="8" fill={bottomItem.primaryColor} />
          {bottomItem.pattern !== 'plain' && (
            <>
              <line x1="76" y1="160" x2="76" y2="220" stroke={bottomItem.secondaryColor} strokeWidth="2.5" />
              <line x1="124" y1="160" x2="124" y2="220" stroke={bottomItem.secondaryColor} strokeWidth="2.5" />
            </>
          )}
          <path d="M70 222 Q70 236 84 236 L98 236 L98 220 Z" fill={shoesItem.primaryColor} />
          <path d="M102 220 L102 236 L116 236 Q130 236 130 222 Z" fill={shoesItem.primaryColor} />
          {shoesItem.pattern !== 'plain' && (
            <>
              <path d="M73 229 L95 229" stroke={shoesItem.secondaryColor} strokeWidth="2" />
              <path d="M105 229 L127 229" stroke={shoesItem.secondaryColor} strokeWidth="2" />
            </>
          )}
        </g>
      )}

      {/* Arms & Hands */}
      <g>
        <path
          d="M66 96 Q50 116 49 146"
          stroke={
            topItem.pattern === 'atlas'
              ? `url(#${atlasPatId})`
              : topItem.pattern === 'beqasam'
              ? `url(#${beqPatId})`
              : topItem.primaryColor
          }
          strokeWidth="16"
          strokeLinecap="round"
        />
        <circle cx="49" cy="151" r="7.5" fill={`url(#${skinGradId})`} />
        <path d="M44 155 L43 161 M48 156 L48 163 M52 156 L53 161" stroke={skinShadow} strokeWidth="2.2" strokeLinecap="round" />

        <path
          d="M134 96 Q150 116 151 146"
          stroke={
            topItem.pattern === 'atlas'
              ? `url(#${atlasPatId})`
              : topItem.pattern === 'beqasam'
              ? `url(#${beqPatId})`
              : topItem.primaryColor
          }
          strokeWidth="16"
          strokeLinecap="round"
        />
        <circle cx="151" cy="151" r="7.5" fill={`url(#${skinGradId})`} />
        <path d="M147 156 L146 161 M151 156 L151 163 M155 155 L156 161" stroke={skinShadow} strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* Torso */}
      <g>
        <path
          d="M64 160 L66 102 C66 90, 82 84, 100 84 C118 84, 134 90, 134 102 L136 160 Z"
          fill={
            topItem.pattern === 'atlas'
              ? `url(#${atlasPatId})`
              : topItem.pattern === 'beqasam'
              ? `url(#${beqPatId})`
              : topItem.primaryColor
          }
        />
        {topItem.pattern === 'plain' ? (
          <path d="M86 85 Q100 96 114 85" stroke="#94A3B8" strokeWidth="2.5" fill="none" />
        ) : (
          <>
            <path d="M90 85 L100 118 L110 85 Z" fill="#FFFFFF" />
            <path d="M87 85 L100 120 L113 85" stroke={topItem.secondaryColor} strokeWidth="4" strokeLinecap="round" fill="none" />
            <rect x="65" y="138" width="70" height="12" rx="4" fill={topItem.secondaryColor} />
            <path d="M82 138 L88 150 L96 138 L104 150 L112 138" stroke={topItem.accentColor} strokeWidth="1.8" fill="none" />
            {topItem.pattern === 'zardozi' && (
              <>
                <line x1="100" y1="120" x2="100" y2="160" stroke={topItem.secondaryColor} strokeWidth="3" />
                <circle cx="79" cy="112" r="3" fill={topItem.accentColor} />
                <circle cx="121" cy="112" r="3" fill={topItem.accentColor} />
              </>
            )}
          </>
        )}
      </g>

      {/* Neck & Head */}
      <rect x="91" y="70" width="18" height="18" rx="7" fill={skinShadow} />
      <ellipse cx="70" cy="54" rx="5.5" ry="8.5" fill={skinShadow} />
      <ellipse cx="130" cy="54" rx="5.5" ry="8.5" fill={skinShadow} />
      <rect x="73" y="25" width="54" height="54" rx="26" fill={`url(#${skinGradId})`} />
      <path
        d="M72 48 C70 28, 84 19, 100 19 C116 19, 130 28, 128 48 C123 35, 113 31, 100 32 C87 32, 77 35, 72 48 Z"
        fill={hair}
      />
      <path d="M81 44 Q87 40 93 44" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M107 44 Q113 40 119 44" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="87" cy="51" rx="4.4" ry="4" fill="#FFFFFF" />
      <circle cx="87" cy="51" r="2.7" fill="#1E293B" />
      <circle cx="88" cy="50" r="1" fill="#FFFFFF" />
      <ellipse cx="113" cy="51" rx="4.4" ry="4" fill="#FFFFFF" />
      <circle cx="113" cy="51" r="2.7" fill="#1E293B" />
      <circle cx="114" cy="50" r="1" fill="#FFFFFF" />
      <path d="M100 52 Q102 58 98.5 60" stroke={skinShadow} strokeWidth="2" strokeLinecap="round" />
      <path d="M91 66 Q100 72 109 66" stroke="#9F1239" strokeWidth="2.3" strokeLinecap="round" />

      <HeadwearSvg item={headItem} />
    </svg>
  );
}
