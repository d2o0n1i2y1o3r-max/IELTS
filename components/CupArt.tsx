'use client';

import React, { useId } from 'react';
import { CupDefinition } from '@/lib/gamification';

interface CupArtProps {
  cup: CupDefinition;
  size?: number;
  locked?: boolean;
  className?: string;
}

/**
 * Handcrafted SVG cup trophy illustration that evolves from Common (#1 Tree Cup)
 * up to Divine (#30 Cosmic Throne), with artwork matching each cup's exact name/motif.
 */
export default function CupArt({ cup, size = 48, locked = false, className = '' }: CupArtProps) {
  const uid = useId().replace(/:/g, '');
  const { motif, primaryColor, secondaryColor, accentColor, rarity } = cup;

  const isRoyal = rarity === 'epic' || rarity === 'mythic' || rarity === 'legendary' || rarity === 'divine';
  const isLegendaryPlus = rarity === 'legendary' || rarity === 'divine';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${locked ? 'grayscale opacity-70' : ''} shrink-0 ${className}`}
      aria-label={cup.name}
    >
      <defs>
        <linearGradient id={`cupBody-${uid}`} x1="16" y1="14" x2="64" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accentColor} stopOpacity="0.95" />
          <stop offset="45%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={secondaryColor} />
        </linearGradient>
        <linearGradient id={`cupBase-${uid}`} x1="22" y1="58" x2="58" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={secondaryColor} />
        </linearGradient>
        <radialGradient id={`cupAura-${uid}`} cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor={accentColor} stopOpacity="0.5" />
          <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Divine / Legendary Radiant Aura */}
      {isRoyal && <circle cx="40" cy="38" r="34" fill={`url(#cupAura-${uid})`} />}
      {isLegendaryPlus && (
        <g opacity="0.7" stroke={accentColor} strokeWidth="2" strokeLinecap="round">
          <line x1="40" y1="3" x2="40" y2="9" />
          <line x1="14" y1="14" x2="19" y2="19" />
          <line x1="66" y1="14" x2="61" y2="19" />
          <line x1="6" y1="36" x2="12" y2="36" />
          <line x1="74" y1="36" x2="68" y2="36" />
        </g>
      )}

      {/* Side Attachments / Wings / Swords / Dragon / Flame / Waves behind cup */}
      {(motif === 'eagle' || motif === 'phoenix' || motif === 'angel' || motif === 'divine-throne') && (
        <g>
          <path
            d="M22 36 C8 28, 6 16, 14 14 C16 20, 20 24, 24 27 Z"
            fill={accentColor}
            stroke={secondaryColor}
            strokeWidth="1.5"
          />
          <path
            d="M58 36 C72 28, 74 16, 66 14 C64 20, 60 24, 56 27 Z"
            fill={accentColor}
            stroke={secondaryColor}
            strokeWidth="1.5"
          />
          <path
            d="M20 42 C10 38, 9 30, 15 28 C18 32, 21 35, 24 37 Z"
            fill={primaryColor}
          />
          <path
            d="M60 42 C70 38, 71 30, 65 28 C62 32, 59 35, 56 37 Z"
            fill={primaryColor}
          />
        </g>
      )}

      {motif === 'swords' && (
        <g stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round">
          <path d="M12 14 Q28 32 58 60" />
          <path d="M68 14 Q52 32 22 60" />
          <circle cx="13" cy="15" r="2.5" fill={accentColor} stroke="none" />
          <circle cx="67" cy="15" r="2.5" fill={accentColor} stroke="none" />
        </g>
      )}

      {motif === 'dragon' && (
        <g>
          <path
            d="M17 48 C10 36, 12 20, 22 18 C19 25, 21 31, 25 35"
            stroke={accentColor}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M63 48 C70 36, 68 20, 58 18 C61 25, 59 31, 55 35"
            stroke={accentColor}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <polygon points="22,12 26,20 18,20" fill={accentColor} />
          <polygon points="58,12 62,20 54,20" fill={accentColor} />
        </g>
      )}

      {/* Standard or Stylized Cup Handles (for cups without full wings) */}
      {!(motif === 'eagle' || motif === 'phoenix' || motif === 'angel' || motif === 'divine-throne' || motif === 'tree' || motif === 'stone') && (
        <g stroke={accentColor} strokeWidth="3.5" fill="none" strokeLinecap="round">
          <path d="M23 26 C13 26, 13 42, 26 44" />
          <path d="M57 26 C67 26, 67 42, 54 44" />
        </g>
      )}

      {/* Tree Roots / Branches Handles specifically for #1 Daraxt Kubogi */}
      {motif === 'tree' && (
        <g>
          {/* Left & right wooden branch handles */}
          <path d="M23 28 C14 24, 13 18, 17 15" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M57 28 C66 24, 67 18, 63 15" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Gnarled roots at base */}
          <path d="M32 66 C25 69, 20 71, 17 70" stroke="#78350f" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M48 66 C55 69, 60 71, 63 70" stroke="#78350f" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* Main Chalice Stem & Pedestal Base */}
      <path
        d="M35 51 L45 51 L47 62 L33 62 Z"
        fill={`url(#cupBase-${uid})`}
        stroke={secondaryColor}
        strokeWidth="1.5"
      />
      <rect
        x="24"
        y="62"
        width="32"
        height="8"
        rx="3.5"
        fill={`url(#cupBase-${uid})`}
        stroke={accentColor}
        strokeWidth="1.2"
      />

      {/* Main Chalice Bowl (adapts silhouette cleanly to motif) */}
      <path
        d={
          motif === 'stone'
            ? 'M22 22 L58 22 L53 49 L40 54 L27 49 Z'
            : motif === 'bamboo'
            ? 'M25 22 L55 22 L54 50 C54 54, 26 54, 26 50 Z'
            : 'M21 22 C21 44, 30 53, 40 53 C50 53, 59 44, 59 22 Z'
        }
        fill={`url(#cupBody-${uid})`}
        stroke={accentColor}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Rim Highlight */}
      <ellipse cx="40" cy="22" rx="19" ry="3.5" fill={secondaryColor} stroke={accentColor} strokeWidth="1.4" />

      {/* ─── Name-Specific Center & Top Motifs ─── */}
      {motif === 'tree' && (
        <g>
          {/* Wood bark vertical lines */}
          <path d="M33 29 Q35 38 34 46 M46 28 Q44 37 45 47" stroke="#451a03" strokeWidth="1.6" strokeLinecap="round" />
          {/* Lush green leafy tree canopy sprouting out of the cup */}
          <circle cx="40" cy="14" r="9" fill="#22c55e" stroke="#15803d" strokeWidth="1.5" />
          <circle cx="30" cy="17" r="6.5" fill="#16a34a" />
          <circle cx="50" cy="17" r="6.5" fill="#16a34a" />
          <circle cx="40" cy="9" r="5.5" fill="#4ade80" />
          <ellipse cx="16" cy="14" rx="4" ry="2.2" transform="rotate(-25 16 14)" fill="#4ade80" />
          <ellipse cx="64" cy="14" rx="4" ry="2.2" transform="rotate(25 64 14)" fill="#4ade80" />
        </g>
      )}

      {motif === 'bamboo' && (
        <g>
          <line x1="25" y1="32" x2="55" y2="32" stroke="#86efac" strokeWidth="2" />
          <line x1="26" y1="42" x2="54" y2="42" stroke="#86efac" strokeWidth="2" />
          <path d="M36 22 L36 9 M44 22 L44 12" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="31" cy="12" rx="5" ry="2" transform="rotate(-30 31 12)" fill="#4ade80" />
          <ellipse cx="49" cy="14" rx="5" ry="2" transform="rotate(30 49 14)" fill="#4ade80" />
        </g>
      )}

      {motif === 'stone' && (
        <g>
          <path d="M29 29 L36 35 L33 43 M48 27 L44 36 L50 42" stroke="#cbd5e1" strokeWidth="1.5" fill="none" />
          <path d="M25 22 Q30 16 36 20 Q42 15 49 21 Q54 18 56 22 Z" fill="#4ade80" />
        </g>
      )}

      {motif === 'candle' && (
        <g>
          <rect x="36" y="13" width="8" height="10" rx="1.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
          <path d="M40 3 C45 9, 44 13, 40 14 C36 13, 35 9, 40 3 Z" fill="#f97316" />
          <path d="M40 6 C42.5 9.5, 42 12, 40 12.5 C38 12, 37.5 9.5, 40 6 Z" fill="#fde047" />
        </g>
      )}

      {motif === 'leaf' && (
        <g>
          <path d="M40 46 Q29 36 33 25 Q40 30 40 46 Z" fill="#a7f3d0" />
          <path d="M40 46 Q51 36 47 25 Q40 30 40 46 Z" fill="#4ade80" />
          <path d="M40 20 C34 10, 46 6, 40 20 Z" fill="#34d399" />
        </g>
      )}

      {motif === 'wave' && (
        <g>
          <path d="M24 34 Q32 28 40 34 T56 34" stroke="#e0f2fe" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M27 42 Q34 37 40 42 T53 42" stroke="#7dd3fc" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M32 21 C34 11, 46 10, 49 17 C45 15, 42 17, 40 21 Z" fill="#38bdf8" />
        </g>
      )}

      {motif === 'wind' && (
        <g stroke="#e2e8f0" strokeWidth="2.2" fill="none" strokeLinecap="round">
          <path d="M26 32 Q38 26 49 32 Q53 34 50 37" />
          <path d="M29 40 Q40 36 50 41" />
          <path d="M32 16 Q42 9 48 15" stroke="#5eead4" />
        </g>
      )}

      {motif === 'chinor' && (
        <g>
          <path
            d="M40 26 L43 32 L49 31 L45 36 L49 41 L42 40 L40 46 L38 40 L31 41 L35 36 L31 31 L37 32 Z"
            fill="#facc15"
            stroke="#92400e"
            strokeWidth="1"
          />
          <circle cx="34" cy="14" r="3" fill="#f97316" />
          <circle cx="46" cy="13" r="2.5" fill="#eab308" />
        </g>
      )}

      {motif === 'ice' && (
        <g>
          <polygon points="40,6 46,21 34,21" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1" />
          <polygon points="29,12 35,21 26,21" fill="#bae6fd" />
          <polygon points="51,12 54,21 45,21" fill="#bae6fd" />
          <path d="M40 28 L40 44 M33 36 L47 36 M35 31 L45 41 M45 31 L35 41" stroke="#e0f2fe" strokeWidth="1.8" />
        </g>
      )}

      {motif === 'dome' && (
        <g>
          {/* Registon turquoise ribbed cupola on top */}
          <path d="M28 22 C28 11, 35 7, 40 5 C45 7, 52 11, 52 22 Z" fill="#06b6d4" stroke="#fbbf24" strokeWidth="1.4" />
          <line x1="40" y1="2" x2="40" y2="6" stroke="#fbbf24" strokeWidth="2" />
          <path d="M33 44 L33 34 C33 29, 47 29, 47 34 L47 44 Z" fill="#164e63" stroke="#fbbf24" strokeWidth="1.2" />
        </g>
      )}

      {motif === 'atlas' && (
        <g>
          <path d="M24 30 L32 37 L40 30 L48 37 L56 30" stroke="#facc15" strokeWidth="2.5" fill="none" />
          <path d="M26 39 L33 46 L40 39 L47 46 L54 39" stroke="#38bdf8" strokeWidth="2.5" fill="none" />
          <polygon points="40,10 46,18 40,21 34,18" fill="#f472b6" stroke="#facc15" strokeWidth="1" />
        </g>
      )}

      {motif === 'lightning' && (
        <g>
          <polygon
            points="43,7 31,26 39,26 35,44 50,24 41,24"
            fill="#fde047"
            stroke="#f59e0b"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      )}

      {motif === 'shield' && (
        <g>
          <path
            d="M32 28 L48 28 L48 38 C48 44, 40 48, 40 48 C40 48, 32 44, 32 38 Z"
            fill="#f59e0b"
            stroke="#fef3c7"
            strokeWidth="1.5"
          />
          <polygon points="40,32 42,36 46,36 43,39 44,43 40,40 36,43 37,39 34,36 38,36" fill="#312e81" />
        </g>
      )}

      {(motif === 'eagle' || motif === 'mountain') && (
        <g>
          {motif === 'mountain' ? (
            <>
              <polygon points="26,44 40,25 54,44" fill="#cbd5e1" />
              <polygon points="35,32 40,25 45,32 42,31 40,33 38,31" fill="#ffffff" />
              <polygon points="40,9 46,20 34,20" fill="#e2e8f0" />
            </>
          ) : (
            <polygon points="40,28 44,36 40,45 36,36" fill="#e2e8f0" stroke="#4f46e5" strokeWidth="1" />
          )}
        </g>
      )}

      {motif === 'lotus' && (
        <g>
          <path d="M40 19 C35 12, 35 7, 40 5 C45 7, 45 12, 40 19 Z" fill="#f9a8d4" />
          <path d="M35 21 C26 16, 25 10, 30 9 C34 11, 37 15, 35 21 Z" fill="#f472b6" />
          <path d="M45 21 C54 16, 55 10, 50 9 C46 11, 43 15, 45 21 Z" fill="#f472b6" />
          <circle cx="40" cy="36" r="6" fill="#fdf4ff" stroke="#f472b6" strokeWidth="1.5" />
        </g>
      )}

      {motif === 'stars' && (
        <g fill="#fde047">
          <circle cx="40" cy="36" r="5" />
          <ellipse cx="40" cy="36" rx="13" ry="5" transform="rotate(-25 40 36)" fill="none" stroke="#fde047" strokeWidth="1.4" />
          <circle cx="31" cy="14" r="2" />
          <circle cx="40" cy="9" r="2.5" />
          <circle cx="49" cy="14" r="2" />
        </g>
      )}

      {motif === 'crystal' && (
        <g>
          <circle cx="40" cy="13" r="8" fill="#e879f9" stroke="#fdf4ff" strokeWidth="1.5" />
          <circle cx="37" cy="10" r="2" fill="#ffffff" opacity="0.85" />
          <polygon points="40,28 47,36 40,45 33,36" fill="#f0abfc" />
        </g>
      )}

      {motif === 'moon' && (
        <g>
          <path d="M44 10 A9 9 0 1 0 44 24 A6.5 7 0 1 1 44 10 Z" fill="#fef08a" />
          <circle cx="49" cy="15" r="1.8" fill="#fef08a" />
          <circle cx="40" cy="36" r="4.5" fill="#fde047" />
        </g>
      )}

      {motif === 'lion' && (
        <g>
          <circle cx="40" cy="36" r="8.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
          <circle cx="37" cy="34" r="1.3" fill="#451a03" />
          <circle cx="43" cy="34" r="1.3" fill="#451a03" />
          <polygon points="40,36 38,39 42,39" fill="#451a03" />
          <polygon points="31,20 35,12 40,17 45,12 49,20" fill="#fbbf24" />
        </g>
      )}

      {(motif === 'flame' || motif === 'volcano' || motif === 'phoenix') && (
        <g>
          <path d="M40 4 C48 13, 47 20, 40 22 C33 20, 32 13, 40 4 Z" fill="#fb923c" />
          <path d="M40 9 C44 15, 43 19, 40 20 C37 19, 36 15, 40 9 Z" fill="#fef08a" />
          {motif === 'volcano' && (
            <path d="M31 32 L38 38 L35 46 M48 31 L42 39 L46 45" stroke="#fb923c" strokeWidth="2.2" fill="none" />
          )}
          {motif !== 'volcano' && (
            <polygon points="40,28 46,36 40,45 34,36" fill="#fde047" stroke="#f97316" strokeWidth="1.2" />
          )}
        </g>
      )}

      {(motif === 'swords' || motif === 'dragon') && (
        <g>
          <polygon points="40,27 47,36 40,46 33,36" fill="#fef08a" stroke={secondaryColor} strokeWidth="1.2" />
          <polygon points="32,20 36,11 40,16 44,11 48,20" fill={accentColor} />
        </g>
      )}

      {motif === 'sun' && (
        <g>
          <circle cx="40" cy="13" r="6.5" fill="#fde047" stroke="#ffffff" strokeWidth="1.4" />
          <circle cx="40" cy="36" r="6" fill="#ffffff" stroke="#f59e0b" strokeWidth="1.8" />
        </g>
      )}

      {motif === 'crown-champ' && (
        <g>
          <polygon points="28,21 31,10 36,16 40,7 44,16 49,10 52,21" fill="#fde047" stroke="#92400e" strokeWidth="1.2" />
          <circle cx="40" cy="36" r="6" fill="#38bdf8" stroke="#fef08a" strokeWidth="1.8" />
        </g>
      )}

      {motif === 'angel' && (
        <g>
          <ellipse cx="40" cy="11" rx="12" ry="3.2" fill="none" stroke="#fde047" strokeWidth="2.5" />
          <polygon points="40,28 46,36 40,45 34,36" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.4" />
        </g>
      )}

      {motif === 'galaxy' && (
        <g>
          <circle cx="40" cy="13" r="6" fill="#a855f7" stroke="#22d3ee" strokeWidth="1.4" />
          <ellipse cx="40" cy="13" rx="12" ry="3.5" transform="rotate(-18 40 13)" fill="none" stroke="#fde047" strokeWidth="1.6" />
          <circle cx="40" cy="36" r="5" fill="#22d3ee" />
          <circle cx="32" cy="32" r="1.5" fill="#fef08a" />
          <circle cx="48" cy="40" r="1.5" fill="#f472b6" />
        </g>
      )}

      {motif === 'divine-throne' && (
        <g>
          {/* Celestial halo + royal 5-point crown + prismatic diamond */}
          <ellipse cx="40" cy="8" rx="13" ry="3" fill="none" stroke="#ffffff" strokeWidth="1.8" />
          <polygon points="27,21 30,10 36,15 40,6 44,15 50,10 53,21" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
          <polygon points="40,27 48,36 40,46 32,36" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
