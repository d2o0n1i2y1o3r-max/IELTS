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

  const theme = item.animeTheme?.replace(/^jjk-/, '');
  if (theme) {
    if (theme === 'gojo') {
      return (
        <g>
          {/* Gojo Satoru: fluffy spiky white hair + iconic black blindfold */}
          <path d="M66 44 L70 15 L82 24 L93 8 L103 21 L115 9 L124 25 L134 17 L132 44 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <path d="M74 28 L86 21 M100 18 L112 24" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="71" y="40" width="58" height="16" rx="4" fill="#090D16" />
          <path d="M75 48 Q100 50 125 48" stroke="#38BDF8" strokeWidth="1.2" opacity="0.6" fill="none" />
        </g>
      );
    }
    if (theme === 'sukuna') {
      return (
        <g>
          {/* Ryomen Sukuna: swept spiky pink hair + black cursed markings on forehead, nose & cheeks */}
          <path d="M70 43 L76 14 L88 23 L100 10 L112 23 L124 14 L130 43 C122 33, 110 30, 100 30 C90 30, 78 33, 70 43 Z" fill="#FDA4AF" stroke="#E11D48" strokeWidth="1.1" />
          {/* Forehead double curved mark */}
          <path d="M87 33 Q100 39 113 33" stroke="#0F172A" strokeWidth="2.4" fill="none" />
          <path d="M91 38 Q100 42 109 38" stroke="#0F172A" strokeWidth="1.8" fill="none" />
          {/* Nose bridge & cheek lines */}
          <rect x="96" y="45" width="8" height="4" rx="1.5" fill="#0F172A" />
          <path d="M76 54 L83 56 M77 58 L83 59" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M124 54 L117 56 M123 58 L117 59" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    }
    if (theme === 'itadori') {
      return (
        <g>
          {/* Yuji Itadori: spiky undercut salmon-pink hair + dark undercut sides */}
          <path d="M72 45 C71 21, 85 14, 100 15 C115 14, 129 21, 128 45 L121 32 L111 38 L100 29 L89 38 L79 32 Z" fill="#FB7185" />
          <path d="M72 46 L76 34 M128 46 L124 34" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    }
    if (theme === 'megumi') {
      return (
        <g>
          {/* Megumi Fushiguro: wild black sea-urchin spiky hair */}
          <path d="M64 46 L68 18 L80 27 L89 8 L100 22 L111 8 L120 27 L132 18 L136 46 L125 35 L114 40 L100 32 L86 40 L75 35 Z" fill="#090D16" stroke="#1E293B" strokeWidth="1" />
        </g>
      );
    }
    if (theme === 'nobara') {
      return (
        <g>
          {/* Nobara Kugisaki: short orange-brown bob hair with swept bangs */}
          <path d="M68 62 C67 24, 82 16, 100 16 C118 16, 133 24, 132 62 L126 62 L125 40 C118 33, 107 34, 100 38 C93 34, 82 33, 75 40 L74 62 Z" fill="#C2410C" stroke="#7C2D12" strokeWidth="1.2" />
          <path d="M84 30 L96 42" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }
    if (theme === 'yuta') {
      return (
        <g>
          {/* Yuta Okkotsu: messy dark blue-black parted hair */}
          <path d="M70 48 C69 22, 84 15, 100 16 C116 15, 131 22, 130 48 L121 35 L111 41 L101 32 L90 42 L80 35 Z" fill="#0F172A" />
          <path d="M96 20 L88 41 M104 20 L112 39" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    }
    if (theme === 'toji') {
      return (
        <g>
          {/* Toji Fushiguro: slick dark hair with forehead strands + lip-corner scar */}
          <path d="M71 45 C70 21, 84 16, 100 16 C116 16, 130 21, 129 45 L122 33 L107 39 L100 30 L91 40 L79 33 Z" fill="#090D16" />
          <path d="M108 61 L119 67" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }
    if (theme === 'nanami') {
      return (
        <g>
          {/* Kento Nanami: neatly parted blonde hair + green-tinted bridge-less sunglasses */}
          <path d="M72 44 C72 20, 86 16, 100 16 C114 16, 128 20, 128 44 C122 30, 108 26, 98 31 C88 26, 78 30, 72 44 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1" />
          <ellipse cx="86" cy="51" rx="7.5" ry="5.5" fill="#10B981" fillOpacity="0.45" stroke="#D97706" strokeWidth="1.8" />
          <ellipse cx="114" cy="51" rx="7.5" ry="5.5" fill="#10B981" fillOpacity="0.45" stroke="#D97706" strokeWidth="1.8" />
          <line x1="93.5" y1="51" x2="106.5" y2="51" stroke="#D97706" strokeWidth="1.8" />
        </g>
      );
    }
    if (theme === 'geto') {
      return (
        <g>
          {/* Suguru Geto: black hair in top bun + signature front bang + golden ear gauges */}
          <path d="M70 58 C69 24, 84 17, 100 17 C116 17, 131 24, 130 58 L125 58 L124 37 C115 31, 104 32, 99 35 L95 49 L92 34 C84 32, 77 35, 75 58 Z" fill="#090D16" />
          <circle cx="100" cy="13" r="8" fill="#090D16" />
          <circle cx="70" cy="56" r="3.2" fill="#F59E0B" />
          <circle cx="130" cy="56" r="3.2" fill="#F59E0B" />
        </g>
      );
    }
    if (theme === 'maki') {
      return (
        <g>
          {/* Maki Zenin: dark green hair with high ponytail + red-framed rectangular glasses */}
          <path d="M71 46 C70 23, 84 17, 100 17 C116 17, 130 23, 129 46 C121 34, 111 32, 100 34 C89 32, 79 34, 71 46 Z" fill="#14532D" />
          <path d="M96 16 Q100 5 113 10 Q107 19 102 18 Z" fill="#14532D" />
          <rect x="79" y="46" width="16" height="10" rx="2.5" fill="#A855F7" fillOpacity="0.22" stroke="#DC2626" strokeWidth="2" />
          <rect x="105" y="46" width="16" height="10" rx="2.5" fill="#A855F7" fillOpacity="0.22" stroke="#DC2626" strokeWidth="2" />
          <line x1="95" y1="50" x2="105" y2="50" stroke="#DC2626" strokeWidth="2" />
        </g>
      );
    }
    if (theme === 'todo') {
      return (
        <g>
          {/* Aoi Todo: black hair with topknot + signature left eye scar */}
          <path d="M72 43 C72 21, 86 17, 100 17 C114 17, 128 21, 128 43 C121 32, 110 30, 100 31 C90 30, 79 32, 72 43 Z" fill="#0F172A" />
          <circle cx="100" cy="14" r="6.5" fill="#0F172A" />
          <line x1="110" y1="41" x2="117" y2="62" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }
    if (theme === 'choso') {
      return (
        <g>
          {/* Choso: dark hair in twin high pigtails + iconic purple-red blood line across nose */}
          <path d="M71 45 C70 23, 85 18, 100 18 C115 18, 130 23, 129 45 Z" fill="#1E1B4B" />
          <circle cx="74" cy="23" r="6" fill="#1E1B4B" />
          <circle cx="126" cy="23" r="6" fill="#1E1B4B" />
          <rect x="83" y="51" width="34" height="4.5" rx="2" fill="#991B1B" />
        </g>
      );
    }
    if (theme === 'hakari') {
      return (
        <g>
          {/* Kinji Hakari: blonde-purple tinted spiky hair + trim goatee */}
          <path d="M71 43 L77 18 L89 24 L100 14 L111 24 L123 18 L129 43 C121 32, 110 30, 100 31 C90 30, 79 32, 71 43 Z" fill="#D97706" stroke="#FDE047" strokeWidth="1" />
          <path d="M95 73 L100 76 L105 73" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      );
    }
    if (theme === 'inumaki') {
      return (
        <g>
          {/* Toge Inumaki: platinum silver mushroom hair + zippered high collar covering mouth + cheek seal */}
          <path d="M70 46 C69 21, 84 15, 100 15 C116 15, 131 21, 130 46 C122 34, 111 33, 100 35 C89 33, 78 34, 70 46 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
          <path d="M72 58 L128 58 L124 84 L76 84 Z" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <line x1="100" y1="59" x2="100" y2="83" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="2 2" />
          <circle cx="84" cy="54" r="1.8" fill="#475569" />
          <circle cx="116" cy="54" r="1.8" fill="#475569" />
        </g>
      );
    }
  }

  if (item.id.includes('salla') || item.name.includes('Salla')) {
    return (
      <g>
        <ellipse cx="100" cy="24" rx="31" ry="14" fill={item.primaryColor} stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M72 23 Q100 32 128 23" stroke={item.accentColor} strokeWidth="2.2" fill="none" />
        <path d="M76 17 Q100 25 124 17" stroke="#CBD5E1" strokeWidth="1.5" fill="none" />
      </g>
    );
  }

  if (item.id.includes('chugurma') || item.name.includes('Chugurma') || item.id.includes('telpak') || item.name.includes('Telpak')) {
    return (
      <g>
        <path d="M68 35 C68 10, 132 10, 132 35 Z" fill={item.primaryColor} stroke={item.secondaryColor} strokeWidth="2.5" />
        <rect x="68" y="28" width="64" height="7" rx="3" fill={item.secondaryColor} />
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

function TorsoDetailsSvg({ item }: { item: OutfitItem }) {
  const theme = item.animeTheme?.replace(/^jjk-/, '');
  if (item.pattern === 'jujutsu' && theme) {
    if (theme === 'itadori') {
      // Navy Jujutsu uniform + iconic red hoodie & collar + gold button
      return (
        <g>
          <path d="M79 84 Q100 96 121 84 L117 100 Q100 108 83 100 Z" fill="#DC2626" />
          <line x1="100" y1="98" x2="100" y2="160" stroke="#334155" strokeWidth="2.5" />
          <circle cx="105" cy="108" r="3" fill="#FACC15" />
          <circle cx="105" cy="126" r="3" fill="#FACC15" />
        </g>
      );
    }
    if (theme === 'sukuna') {
      // White/cream kimono + red inner wrap + thick black obi sash
      return (
        <g>
          <path d="M84 84 L100 118 L116 84" stroke="#E11D48" strokeWidth="4" fill="none" />
          <path d="M88 84 L100 114 L112 84" stroke="#9F1239" strokeWidth="2.5" fill="none" />
          <rect x="65" y="132" width="70" height="16" rx="3" fill="#0F172A" />
          <path d="M84 132 L116 148" stroke="#E11D48" strokeWidth="2.2" />
        </g>
      );
    }
    if (theme === 'nanami') {
      // Cream suit jacket + blue dress shirt + yellow/black spotted tie
      return (
        <g>
          <path d="M90 84 L100 122 L110 84 Z" fill="#38BDF8" />
          <path d="M98 88 L102 88 L104 128 L100 134 L96 128 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.8" />
          <circle cx="100" cy="96" r="1.4" fill="#0F172A" />
          <circle cx="100" cy="106" r="1.4" fill="#0F172A" />
          <circle cx="100" cy="116" r="1.4" fill="#0F172A" />
          <path d="M85 85 L92 126 M115 85 L108 126" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    }
    if (theme === 'geto') {
      // Black Buddhist monk robe + iconic purple-gold kesa-goromo diagonal sash
      return (
        <g>
          <path d="M66 98 L134 148 L135 160 L65 110 Z" fill="#7E22CE" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="96" cy="118" r="4" fill="#F59E0B" />
        </g>
      );
    }
    if (theme === 'choso') {
      // Dark purple robe + white scarf wrap
      return (
        <g>
          <rect x="74" y="84" width="52" height="14" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <path d="M92 94 L87 125 L100 125 L103 94 Z" fill="#F8FAFC" />
          <rect x="65" y="136" width="70" height="10" rx="3" fill="#4C1D95" />
        </g>
      );
    }
    if (theme === 'hakari') {
      // White open jacket over black tee + gold chain/buckle
      return (
        <g>
          <rect x="86" y="84" width="28" height="76" fill="#0F172A" />
          <path d="M84 84 L86 158 M116 84 L114 158" stroke="#EAB308" strokeWidth="2.5" />
          <rect x="82" y="140" width="36" height="8" rx="3" fill="#EAB308" />
        </g>
      );
    }
    if (theme === 'toji') {
      // Tight black compression shirt with athletic lines
      return (
        <g>
          <path d="M82 104 Q100 112 118 104" stroke="#334155" strokeWidth="1.6" fill="none" />
          <line x1="100" y1="108" x2="100" y2="146" stroke="#334155" strokeWidth="1.4" />
          <rect x="65" y="146" width="70" height="10" rx="2" fill="#1E293B" />
        </g>
      );
    }
    if (theme === 'yuta') {
      // Iconic white Jujutsu jacket with dark inner collar + sword strap
      return (
        <g>
          <rect x="88" y="84" width="24" height="12" rx="4" fill="#0F172A" />
          <path d="M72 86 L128 152" stroke="#334155" strokeWidth="3.5" />
          <line x1="100" y1="96" x2="100" y2="160" stroke="#CBD5E1" strokeWidth="2" />
        </g>
      );
    }
    if (theme === 'todo') {
      // Kyoto Jujutsu vest + white martial sash
      return (
        <g>
          <path d="M88 85 L100 112 L112 85" stroke="#F8FAFC" strokeWidth="3" fill="none" />
          <rect x="65" y="138" width="70" height="12" rx="4" fill="#F8FAFC" />
        </g>
      );
    }
    // gojo, megumi, nobara, maki, inumaki: classic Jujutsu high-collar uniform + gold spiral button
    return (
      <g>
        <rect x="87" y="82" width="26" height="14" rx="4" fill={item.primaryColor} stroke={item.secondaryColor} strokeWidth="1.5" />
        <line x1="100" y1="96" x2="100" y2="160" stroke={item.secondaryColor} strokeWidth="2.2" />
        <circle cx="107" cy="108" r="3.2" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.8" />
        <circle cx="107" cy="126" r="2.8" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.8" />
        {(theme === 'nobara' || theme === 'maki') && (
          <rect x="65" y="138" width="70" height="9" rx="3" fill="#78350F" />
        )}
      </g>
    );
  }

  if (item.pattern === 'plain') {
    return <path d="M86 85 Q100 96 114 85" stroke="#94A3B8" strokeWidth="2.5" fill="none" />;
  }

  return (
    <>
      <path d="M90 85 L100 118 L110 85 Z" fill="#FFFFFF" />
      <path d="M87 85 L100 120 L113 85" stroke={item.secondaryColor} strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="65" y="138" width="70" height="12" rx="4" fill={item.secondaryColor} />
      <path d="M82 138 L88 150 L96 138 L104 150 L112 138" stroke={item.accentColor} strokeWidth="1.8" fill="none" />
      {item.pattern === 'zardozi' && (
        <>
          <line x1="100" y1="120" x2="100" y2="160" stroke={item.secondaryColor} strokeWidth="3" />
          <circle cx="79" cy="112" r="3" fill={item.accentColor} />
          <circle cx="121" cy="112" r="3" fill={item.accentColor} />
        </>
      )}
    </>
  );
}

/** Visual card thumbnail showing each clothing item or full skin directly */
export function OutfitItemPreview({ item, size = 64 }: { item: OutfitItem; size?: number }) {
  const uid = useId().replace(/:/g, '');

  if (item.slot === 'fullSkin') {
    const isJjk = item.collection === 'jujutsu' || Boolean(item.animeTheme);
    const badgeEmoji = isJjk ? '⚡' : '👑';
    return (
      <div
        style={{
          width: size,
          height: size,
          background: `linear-gradient(135deg, ${item.primaryColor} 0%, ${item.secondaryColor} 100%)`,
          borderColor: item.accentColor || '#38bdf8',
        }}
        className="rounded-xl border-2 flex flex-col items-center justify-center shadow-inner relative overflow-hidden"
      >
        <span className="text-xl drop-shadow">{badgeEmoji}</span>
        <span className="text-[8px] font-black uppercase tracking-wider text-white/90 mt-0.5 px-1 text-center truncate w-full">
          {isJjk ? 'JJK 3D' : 'MILLIY'}
        </span>
      </div>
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
        <TorsoDetailsSvg item={item} />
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
        <TorsoDetailsSvg item={topItem} />
      </g>

      {/* Neck & Realistic GTA-Style Sculpted Head */}
      <path d="M90 70 L90 88 Q100 92 110 88 L110 70 Z" fill={skinShadow} />
      <path d="M93 74 L96 86 M107 74 L104 86" stroke="#B47B56" strokeWidth="1.4" opacity="0.55" strokeLinecap="round" />

      {/* Ears with inner shadow */}
      <ellipse cx="72" cy="53" rx="4.5" ry="8" fill={skinShadow} />
      <path d="M71 49 Q69 53 71 57" stroke="#9C6644" strokeWidth="1.3" fill="none" />
      <ellipse cx="128" cy="53" rx="4.5" ry="8" fill={skinShadow} />
      <path d="M129 49 Q131 53 129 57" stroke="#9C6644" strokeWidth="1.3" fill="none" />

      {/* Sculpted Jawline & Face */}
      <path
        d="M74 42 C74 26, 86 21, 100 21 C114 21, 126 26, 126 42 L125 57 C124 66, 114 76, 100 78 C86 76, 76 66, 75 57 Z"
        fill={`url(#${skinGradId})`}
      />
      {/* Cheekbone & Jaw Shading */}
      <path
        d="M76 56 C78 65, 87 74, 100 76 C113 74, 122 65, 124 56"
        stroke="#B47B56"
        strokeWidth="2.2"
        opacity="0.35"
        fill="none"
      />
      {/* Hair with natural volume */}
      <path
        d="M73 45 C71 25, 84 17, 100 17 C116 17, 129 25, 127 45 C122 33, 112 29, 100 30 C88 29, 78 33, 73 45 Z"
        fill={hair}
      />
      {/* Expressive Eyebrows */}
      <path d="M80 43 Q87 39 94 42" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M106 42 Q113 39 120 43" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />

      {/* Realistic Eyes (Eyelid shadow + Iris + Specular Highlight) */}
      <ellipse cx="87" cy="49.5" rx="5.2" ry="3.4" fill="#FFFFFF" />
      <circle cx="87" cy="49.5" r="2.6" fill="#334155" />
      <circle cx="87" cy="49.5" r="1.4" fill="#0F172A" />
      <circle cx="88.1" cy="48.5" r="0.85" fill="#FFFFFF" />
      <path d="M81.5 48 Q87 45 92.5 48" stroke="#0F172A" strokeWidth="1.4" fill="none" />

      <ellipse cx="113" cy="49.5" rx="5.2" ry="3.4" fill="#FFFFFF" />
      <circle cx="113" cy="49.5" r="2.6" fill="#334155" />
      <circle cx="113" cy="49.5" r="1.4" fill="#0F172A" />
      <circle cx="114.1" cy="48.5" r="0.85" fill="#FFFFFF" />
      <path d="M107.5 48 Q113 45 118.5 48" stroke="#0F172A" strokeWidth="1.4" fill="none" />

      {/* Sculpted Nose & Nostril Shadow */}
      <path d="M100 47 L98.5 58 Q100 60 102.5 58.5" stroke="#B47B56" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <ellipse cx="98.5" cy="59.5" rx="1.4" ry="0.8" fill="#9C6644" opacity="0.6" />
      <ellipse cx="101.8" cy="59.5" rx="1.4" ry="0.8" fill="#9C6644" opacity="0.6" />

      {/* Realistic Lips */}
      <path d="M92 66 Q100 64.5 108 66 Q100 68.5 92 66 Z" fill="#B95C5C" opacity="0.85" />
      <path d="M93 67.5 Q100 71 107 67.5" stroke="#9F1239" strokeWidth="1.4" strokeLinecap="round" fill="none" />

      <HeadwearSvg item={headItem} />
    </svg>
  );
}
