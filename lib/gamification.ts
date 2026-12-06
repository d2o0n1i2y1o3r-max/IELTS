'use client';

export type OutfitRarity = 'common' | 'rare' | 'super-rare' | 'epic' | 'mythic';
export type OutfitSlot = 'fullSkin' | 'head' | 'top' | 'bottom' | 'shoes';

export interface OutfitItem {
  id: string;
  name: string;
  slot: OutfitSlot;
  rarity: OutfitRarity;
  xpCost: number;
  requiredPieces: number;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pattern?: 'atlas' | 'zardozi' | 'chust' | 'beqasam' | 'plain';
  includes?: {
    head?: string;
    top?: string;
    bottom?: string;
    shoes?: string;
  };
}

export interface AvatarLoadout {
  fullSkin?: string | null;
  head?: string | null;
  top?: string | null;
  bottom?: string | null;
  shoes?: string | null;
  skinTone?: string;
  hairColor?: string;
}

export interface WardrobeState {
  unlockedIds: string[];
  puzzlePieces: Record<string, number>;
  freeRareClaimed: boolean;
  loadout: AvatarLoadout;
}

export interface EnergyState {
  energy: number;
  lastDate: string;
  unlimitedUntil: string | null;
}

export const RARITY_PIECES: Record<OutfitRarity, number> = {
  common: 0,
  rare: 9,
  'super-rare': 12,
  epic: 16,
  mythic: 20,
};

export const RARITY_BADGE: Record<OutfitRarity, { label: string; color: string }> = {
  common: { label: 'Oddiy', color: 'bg-slate-600 text-white' },
  rare: { label: 'Rare (9 bo‘lak)', color: 'bg-emerald-600 text-white' },
  'super-rare': { label: 'Super Rare (12 bo‘lak)', color: 'bg-blue-600 text-white' },
  epic: { label: 'Epic (16 bo‘lak)', color: 'bg-purple-600 text-white' },
  mythic: { label: 'Mythic (20 bo‘lak)', color: 'bg-amber-500 text-slate-950' },
};

export const OUTFIT_CATALOG: OutfitItem[] = [
  // Default everyday clothes
  {
    id: 'default-head-none',
    name: 'Oddiy (Bosh kiyimsiz)',
    slot: 'head',
    rarity: 'common',
    xpCost: 0,
    requiredPieces: 0,
    description: 'Oddiy kundalik ko‘rinish.',
    primaryColor: '#1E293B',
    secondaryColor: '#334155',
    accentColor: '#94A3B8',
    pattern: 'plain',
  },
  {
    id: 'default-top-tee',
    name: 'Oddiy oq futbolka',
    slot: 'top',
    rarity: 'common',
    xpCost: 0,
    requiredPieces: 0,
    description: 'Oddiy kundalik oq kiyim.',
    primaryColor: '#E2E8F0',
    secondaryColor: '#CBD5E1',
    accentColor: '#64748B',
    pattern: 'plain',
  },
  {
    id: 'default-bottom-jeans',
    name: 'Oddiy jinsi shim',
    slot: 'bottom',
    rarity: 'common',
    xpCost: 0,
    requiredPieces: 0,
    description: 'Oddiy ko‘k shim.',
    primaryColor: '#334155',
    secondaryColor: '#1E293B',
    accentColor: '#94A3B8',
    pattern: 'plain',
  },
  {
    id: 'default-shoes-sneakers',
    name: 'Oddiy krossovka',
    slot: 'shoes',
    rarity: 'common',
    xpCost: 0,
    requiredPieces: 0,
    description: 'Oddiy sport poyabzali.',
    primaryColor: '#475569',
    secondaryColor: '#F8FAFC',
    accentColor: '#94A3B8',
    pattern: 'plain',
  },

  // FULL SKINS (To'liq skin — boshidan oyog'igacha!)
  {
    id: 'skin-chust-yaktak',
    name: 'Chust Do‘ppi & Oq Yaktak',
    slot: 'fullSkin',
    rarity: 'rare',
    xpCost: 600,
    requiredPieces: 9,
    description: 'Klassik Chust do‘ppisi, oq yaktak, qora belbog‘ va mahsi to‘plami.',
    primaryColor: '#F8FAFC',
    secondaryColor: '#0F172A',
    accentColor: '#E2E8F0',
    pattern: 'chust',
    includes: {
      head: 'head-chust-doppi',
      top: 'top-oq-yaktak',
      bottom: 'bottom-oq-ishton',
      shoes: 'shoes-qora-mahsi',
    },
  },
  {
    id: 'skin-xon-atlas',
    name: 'Marg‘ilon Xon-Atlas To‘plami',
    slot: 'fullSkin',
    rarity: 'rare',
    xpCost: 750,
    requiredPieces: 9,
    description: 'Marg‘ilon ipak Xon-Atlas ko‘ylagi, atlas do‘ppi va naqshli kovush.',
    primaryColor: '#EC4899',
    secondaryColor: '#F59E0B',
    accentColor: '#06B6D4',
    pattern: 'atlas',
    includes: {
      head: 'head-atlas-doppi',
      top: 'top-atlas-koylak',
      bottom: 'bottom-atlas-shim',
      shoes: 'shoes-qoqon-kovush',
    },
  },
  {
    id: 'skin-buxoro-zardozi',
    name: 'Buxoro Zardo‘zi Chopon',
    slot: 'fullSkin',
    rarity: 'super-rare',
    xpCost: 1400,
    requiredPieces: 12,
    description: 'Oltin zardo‘zi naqshli Buxoro choponi va zardo‘zi do‘ppi.',
    primaryColor: '#1E3A8A',
    secondaryColor: '#F59E0B',
    accentColor: '#FDE047',
    pattern: 'zardozi',
    includes: {
      head: 'head-zardozi-doppi',
      top: 'top-zardozi-chopon',
      bottom: 'bottom-zardozi-shim',
      shoes: 'shoes-zardozi-etik',
    },
  },
  {
    id: 'skin-registon-sulton',
    name: 'Samarqand Registon To‘ni',
    slot: 'fullSkin',
    rarity: 'epic',
    xpCost: 2400,
    requiredPieces: 16,
    description: 'Feruza va oltin naqshli shohona Samarqand to‘ni hamda oq salla.',
    primaryColor: '#0F766E',
    secondaryColor: '#FBBF24',
    accentColor: '#38BDF8',
    pattern: 'zardozi',
    includes: {
      head: 'head-oq-salla',
      top: 'top-registon-ton',
      bottom: 'bottom-zardozi-shim',
      shoes: 'shoes-oltin-mahsi',
    },
  },
  {
    id: 'skin-temuriy-mythic',
    name: 'Temuriylar Oltin Afsonasi',
    slot: 'fullSkin',
    rarity: 'mythic',
    xpCost: 4200,
    requiredPieces: 20,
    description: 'Eng oliy Mythic to‘plam: oltin hoshiyali shohona libos, telpak va oltin etik.',
    primaryColor: '#7C2D12',
    secondaryColor: '#FACC15',
    accentColor: '#FEF08A',
    pattern: 'zardozi',
    includes: {
      head: 'head-oltin-telpak',
      top: 'top-temuriy-chopon',
      bottom: 'bottom-oltin-shalvar',
      shoes: 'shoes-oltin-mahsi',
    },
  },

  // HEAD PIECES (Bosh kiyim)
  {
    id: 'head-chust-doppi',
    name: 'Chust Qalampir Do‘ppi',
    slot: 'head',
    rarity: 'rare',
    xpCost: 220,
    requiredPieces: 9,
    description: 'Qora baxmal va oq qalampir naqshli Chust do‘ppisi.',
    primaryColor: '#0F172A',
    secondaryColor: '#FFFFFF',
    accentColor: '#CBD5E1',
    pattern: 'chust',
  },
  {
    id: 'head-atlas-doppi',
    name: 'Marg‘ilon Atlas Do‘ppi',
    slot: 'head',
    rarity: 'rare',
    xpCost: 260,
    requiredPieces: 9,
    description: 'Yorqin Marg‘ilon ipak atlas naqshli do‘ppi.',
    primaryColor: '#DB2777',
    secondaryColor: '#FACC15',
    accentColor: '#22D3EE',
    pattern: 'atlas',
  },
  {
    id: 'head-zardozi-doppi',
    name: 'Buxoro Zardo‘zi Do‘ppi',
    slot: 'head',
    rarity: 'super-rare',
    xpCost: 450,
    requiredPieces: 12,
    description: 'Oltin ip bilan tikilgan zardo‘zi do‘ppi.',
    primaryColor: '#1E3A8A',
    secondaryColor: '#F59E0B',
    accentColor: '#FEF08A',
    pattern: 'zardozi',
  },
  {
    id: 'head-oq-salla',
    name: 'Oq Ipak Salla',
    slot: 'head',
    rarity: 'epic',
    xpCost: 750,
    requiredPieces: 16,
    description: 'Sharq allomalari uslubidagi oq ipak salla.',
    primaryColor: '#F8FAFC',
    secondaryColor: '#E2E8F0',
    accentColor: '#F59E0B',
    pattern: 'zardozi',
  },
  {
    id: 'head-oltin-telpak',
    name: 'Shohona Oltin Telpak',
    slot: 'head',
    rarity: 'mythic',
    xpCost: 1200,
    requiredPieces: 20,
    description: 'Oltin bezakli Mythic bosh kiyim.',
    primaryColor: '#78350F',
    secondaryColor: '#FACC15',
    accentColor: '#FEF08A',
    pattern: 'zardozi',
  },

  // TOP PIECES (Ustki kiyim)
  {
    id: 'top-oq-yaktak',
    name: 'Milliy Oq Yaktak',
    slot: 'top',
    rarity: 'rare',
    xpCost: 300,
    requiredPieces: 9,
    description: 'Yengil oq paxta yaktak va qora belbog‘.',
    primaryColor: '#F8FAFC',
    secondaryColor: '#1E293B',
    accentColor: '#CBD5E1',
    pattern: 'chust',
  },
  {
    id: 'top-atlas-koylak',
    name: 'Xon-Atlas Ko‘ylak',
    slot: 'top',
    rarity: 'rare',
    xpCost: 340,
    requiredPieces: 9,
    description: 'Kamalak rangli haqiqiy o‘zbek Xon-Atlas ko‘ylagi.',
    primaryColor: '#EC4899',
    secondaryColor: '#F59E0B',
    accentColor: '#06B6D4',
    pattern: 'atlas',
  },
  {
    id: 'top-zardozi-chopon',
    name: 'Buxoro Zardo‘zi Chopon',
    slot: 'top',
    rarity: 'super-rare',
    xpCost: 600,
    requiredPieces: 12,
    description: 'To‘q ko‘k baxmal ustiga oltin naqshli chopon.',
    primaryColor: '#1E3A8A',
    secondaryColor: '#F59E0B',
    accentColor: '#FDE047',
    pattern: 'zardozi',
  },
  {
    id: 'top-registon-ton',
    name: 'Samarqand Feruza To‘ni',
    slot: 'top',
    rarity: 'epic',
    xpCost: 950,
    requiredPieces: 16,
    description: 'Feruza rangli beqasam va oltin hoshiyali to‘n.',
    primaryColor: '#0F766E',
    secondaryColor: '#FBBF24',
    accentColor: '#38BDF8',
    pattern: 'beqasam',
  },
  {
    id: 'top-temuriy-chopon',
    name: 'Temuriylar Shohona Choponi',
    slot: 'top',
    rarity: 'mythic',
    xpCost: 1500,
    requiredPieces: 20,
    description: 'Yoqut va oltin ip bilan bezatilgan Mythic chopon.',
    primaryColor: '#7C2D12',
    secondaryColor: '#FACC15',
    accentColor: '#FEF08A',
    pattern: 'zardozi',
  },

  // BOTTOM PIECES (Shim)
  {
    id: 'bottom-oq-ishton',
    name: 'Oq Milliy Shim',
    slot: 'bottom',
    rarity: 'rare',
    xpCost: 200,
    requiredPieces: 9,
    description: 'Yaktakka mos oq klassik shim.',
    primaryColor: '#F1F5F9',
    secondaryColor: '#CBD5E1',
    accentColor: '#64748B',
    pattern: 'plain',
  },
  {
    id: 'bottom-atlas-shim',
    name: 'Beqasam Shim',
    slot: 'bottom',
    rarity: 'super-rare',
    xpCost: 380,
    requiredPieces: 12,
    description: 'Chiziqli milliy beqasam shim.',
    primaryColor: '#312E81',
    secondaryColor: '#EC4899',
    accentColor: '#F59E0B',
    pattern: 'beqasam',
  },
  {
    id: 'bottom-zardozi-shim',
    name: 'Baxmal Zardo‘zi Shim',
    slot: 'bottom',
    rarity: 'epic',
    xpCost: 580,
    requiredPieces: 16,
    description: 'Oltin chiziqli qora-ko‘k baxmal shim.',
    primaryColor: '#1E293B',
    secondaryColor: '#F59E0B',
    accentColor: '#FDE047',
    pattern: 'zardozi',
  },
  {
    id: 'bottom-oltin-shalvar',
    name: 'Oltin Hoshiyali Shalvar',
    slot: 'bottom',
    rarity: 'mythic',
    xpCost: 900,
    requiredPieces: 20,
    description: 'Shohona oltin hoshiyali Mythic shim.',
    primaryColor: '#451A03',
    secondaryColor: '#FACC15',
    accentColor: '#FEF08A',
    pattern: 'zardozi',
  },

  // SHOES PIECES (Oyoq kiyim)
  {
    id: 'shoes-qora-mahsi',
    name: 'Qora Teridan Mahsi',
    slot: 'shoes',
    rarity: 'rare',
    xpCost: 180,
    requiredPieces: 9,
    description: 'Yumshoq qora charm mahsi.',
    primaryColor: '#0F172A',
    secondaryColor: '#334155',
    accentColor: '#94A3B8',
    pattern: 'chust',
  },
  {
    id: 'shoes-qoqon-kovush',
    name: 'Qo‘qon Naqshli Kovush',
    slot: 'shoes',
    rarity: 'super-rare',
    xpCost: 320,
    requiredPieces: 12,
    description: 'Anʼanaviy Qo‘qon naqshli kovush.',
    primaryColor: '#7C2D12',
    secondaryColor: '#F59E0B',
    accentColor: '#FDE047',
    pattern: 'atlas',
  },
  {
    id: 'shoes-zardozi-etik',
    name: 'Buxoro Zardo‘zi Etik',
    slot: 'shoes',
    rarity: 'epic',
    xpCost: 520,
    requiredPieces: 16,
    description: 'Oltin naqshli bayramona etik.',
    primaryColor: '#1E3A8A',
    secondaryColor: '#FBBF24',
    accentColor: '#FEF08A',
    pattern: 'zardozi',
  },
  {
    id: 'shoes-oltin-mahsi',
    name: 'Samarqand Oltin Mahsisi',
    slot: 'shoes',
    rarity: 'mythic',
    xpCost: 850,
    requiredPieces: 20,
    description: 'Mythic darajadagi oltin naqshli mahsi.',
    primaryColor: '#78350F',
    secondaryColor: '#FACC15',
    accentColor: '#FEF08A',
    pattern: 'zardozi',
  },
];

// Expand catalog cleanly to exact requested counts:
// fullSkin > 40 (44), head > 30 (34), top = 40, bottom = 60, shoes = 50
(function buildExpandedUzbekCatalog() {
  const regions = [
    'Chust', 'Marg‘ilon', 'Buxoro', 'Samarqand', 'Xiva', 'Shahrisabz', 'Qo‘qon',
    'Toshkent', 'Farg‘ona', 'Andijon', 'Namangan', 'Termiz', 'Urganch', 'G‘ijduvon',
    'Karmana', 'Nurota', 'Rishton', 'Kitob', 'Boysun', 'Xorazm',
  ];
  const palettes: Array<{ p: string; s: string; a: string; pat: 'atlas' | 'zardozi' | 'chust' | 'beqasam'; label: string }> = [
    { p: '#0F172A', s: '#FFFFFF', a: '#CBD5E1', pat: 'chust', label: 'Qora-Oq Qalampir' },
    { p: '#DB2777', s: '#FACC15', a: '#22D3EE', pat: 'atlas', label: 'Kamalak Xon-Atlas' },
    { p: '#1E3A8A', s: '#F59E0B', a: '#FDE047', pat: 'zardozi', label: 'Zardo‘zi Baxmal' },
    { p: '#0F766E', s: '#FBBF24', a: '#5EEAD4', pat: 'beqasam', label: 'Feruza Beqasam' },
    { p: '#7C2D12', s: '#FACC15', a: '#FDBA74', pat: 'zardozi', label: 'Yoqut Shohona' },
    { p: '#4C1D95', s: '#F472B6', a: '#38BDF8', pat: 'atlas', label: 'Binafsha Ipak' },
    { p: '#065F46', s: '#FDE047', a: '#A7F3D0', pat: 'beqasam', label: 'Zumrad Naqshli' },
    { p: '#991B1B', s: '#FBBF24', a: '#FCA5A5', pat: 'atlas', label: 'Anor Adras' },
    { p: '#312E81', s: '#EC4899', a: '#FACC15', pat: 'beqasam', label: 'Ko‘k Ipak' },
    { p: '#78350F', s: '#F59E0B', a: '#FEF08A', pat: 'zardozi', label: 'Oltin O‘ymakor' },
  ];
  const rarities: OutfitRarity[] = ['rare', 'super-rare', 'epic', 'mythic'];

  const countSlot = (slot: OutfitSlot) => OUTFIT_CATALOG.filter((i) => i.slot === slot).length;
  const pickRarity = (idx: number): OutfitRarity => rarities[idx % rarities.length];

  const baseHeads = OUTFIT_CATALOG.filter((i) => i.slot === 'head' && i.id !== 'default-head-none').map((i) => i.id);
  const headStyles = ['Do‘ppi', 'Ipak Do‘ppi', 'Zardo‘zi Do‘ppi', 'Baxmal Do‘ppi', 'Milliy Telpak', 'Salla'];
  while (countSlot('head') < 34) {
    const i = countSlot('head');
    const reg = regions[i % regions.length];
    const pal = palettes[i % palettes.length];
    const r = pickRarity(i);
    const id = `head-uz-${i}`;
    baseHeads.push(id);
    OUTFIT_CATALOG.push({
      id,
      name: `${reg} ${pal.label} ${headStyles[i % headStyles.length]}`,
      slot: 'head',
      rarity: r,
      xpCost: r === 'mythic' ? 1150 : r === 'epic' ? 700 : r === 'super-rare' ? 420 : 240,
      requiredPieces: RARITY_PIECES[r],
      description: `${reg} hunarmandlari uslubidagi ${pal.label.toLowerCase()} bosh kiyimi.`,
      primaryColor: pal.p,
      secondaryColor: pal.s,
      accentColor: pal.a,
      pattern: pal.pat,
    });
  }

  const baseTops = OUTFIT_CATALOG.filter((i) => i.slot === 'top' && i.id !== 'default-top-tee').map((i) => i.id);
  const topStyles = ['Yaktak', 'Xon-Atlas Ko‘ylak', 'Zardo‘zi Chopon', 'Beqasam To‘n', 'Adras Nimcha'];
  while (countSlot('top') < 40) {
    const i = countSlot('top');
    const reg = regions[(i + 2) % regions.length];
    const pal = palettes[(i + 1) % palettes.length];
    const r = pickRarity(i);
    const id = `top-uz-${i}`;
    baseTops.push(id);
    OUTFIT_CATALOG.push({
      id,
      name: `${reg} ${pal.label} ${topStyles[i % topStyles.length]}`,
      slot: 'top',
      rarity: r,
      xpCost: r === 'mythic' ? 1450 : r === 'epic' ? 900 : r === 'super-rare' ? 560 : 320,
      requiredPieces: RARITY_PIECES[r],
      description: `${reg} milliy matolaridan tikilgan ${topStyles[i % topStyles.length].toLowerCase()}.`,
      primaryColor: pal.p,
      secondaryColor: pal.s,
      accentColor: pal.a,
      pattern: pal.pat,
    });
  }

  const baseBottoms = OUTFIT_CATALOG.filter((i) => i.slot === 'bottom' && i.id !== 'default-bottom-jeans').map((i) => i.id);
  const bottomStyles = ['Milliy Ishton', 'Beqasam Shim', 'Zardo‘zi Shalvar', 'Baxmal Shim', 'Ipak Shim'];
  while (countSlot('bottom') < 60) {
    const i = countSlot('bottom');
    const reg = regions[(i + 4) % regions.length];
    const pal = palettes[(i + 3) % palettes.length];
    const r = pickRarity(i);
    const id = `bottom-uz-${i}`;
    baseBottoms.push(id);
    OUTFIT_CATALOG.push({
      id,
      name: `${reg} ${pal.label} ${bottomStyles[i % bottomStyles.length]}`,
      slot: 'bottom',
      rarity: r,
      xpCost: r === 'mythic' ? 880 : r === 'epic' ? 550 : r === 'super-rare' ? 360 : 190,
      requiredPieces: RARITY_PIECES[r],
      description: `${reg} uslubidagi qulay va ko‘rkam milliy shim.`,
      primaryColor: pal.p,
      secondaryColor: pal.s,
      accentColor: pal.a,
      pattern: pal.pat,
    });
  }

  const baseShoes = OUTFIT_CATALOG.filter((i) => i.slot === 'shoes' && i.id !== 'default-shoes-sneakers').map((i) => i.id);
  const shoeStyles = ['Mahsi', 'Kovush', 'Zardo‘zi Etik', 'Charm Mahsi', 'Naqshli Kovush'];
  while (countSlot('shoes') < 50) {
    const i = countSlot('shoes');
    const reg = regions[(i + 6) % regions.length];
    const pal = palettes[(i + 5) % palettes.length];
    const r = pickRarity(i);
    const id = `shoes-uz-${i}`;
    baseShoes.push(id);
    OUTFIT_CATALOG.push({
      id,
      name: `${reg} ${pal.label} ${shoeStyles[i % shoeStyles.length]}`,
      slot: 'shoes',
      rarity: r,
      xpCost: r === 'mythic' ? 820 : r === 'epic' ? 500 : r === 'super-rare' ? 310 : 170,
      requiredPieces: RARITY_PIECES[r],
      description: `${reg} kosibchiligi uslubidagi milliy poyabzal.`,
      primaryColor: pal.p,
      secondaryColor: pal.s,
      accentColor: pal.a,
      pattern: pal.pat,
    });
  }

  const skinTitles = ['Shahzodasi', 'Malikasi', 'Sardori', 'Ustozi', 'Bayram To‘plami', 'Shohona Libosi'];
  while (countSlot('fullSkin') < 44) {
    const i = countSlot('fullSkin');
    const reg = regions[i % regions.length];
    const pal = palettes[i % palettes.length];
    const r = pickRarity(i);
    const hId = baseHeads[i % baseHeads.length];
    const tId = baseTops[i % baseTops.length];
    const bId = baseBottoms[i % baseBottoms.length];
    const sId = baseShoes[i % baseShoes.length];
    OUTFIT_CATALOG.push({
      id: `skin-uz-${i}`,
      name: `${reg} ${pal.label} ${skinTitles[i % skinTitles.length]}`,
      slot: 'fullSkin',
      rarity: r,
      xpCost: r === 'mythic' ? 4000 : r === 'epic' ? 2300 : r === 'super-rare' ? 1350 : 650,
      requiredPieces: RARITY_PIECES[r],
      description: `${reg} uslubidagi bosh-oyoq to‘liq o‘zbek milliy to‘plami.`,
      primaryColor: pal.p,
      secondaryColor: pal.s,
      accentColor: pal.a,
      pattern: pal.pat,
      includes: {
        head: hId,
        top: tId,
        bottom: bId,
        shoes: sId,
      },
    });
  }
})();

// ─── 30 Cups (Common → Uncommon → Rare → Super Rare → Epic → Mythic → Legendary → Divine) ───
export type CupRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'super-rare'
  | 'epic'
  | 'mythic'
  | 'legendary'
  | 'divine';

export type CupMotif =
  | 'tree'
  | 'bamboo'
  | 'stone'
  | 'candle'
  | 'leaf'
  | 'wave'
  | 'wind'
  | 'chinor'
  | 'ice'
  | 'dome'
  | 'atlas'
  | 'lightning'
  | 'shield'
  | 'eagle'
  | 'mountain'
  | 'lotus'
  | 'stars'
  | 'crystal'
  | 'moon'
  | 'lion'
  | 'flame'
  | 'volcano'
  | 'phoenix'
  | 'swords'
  | 'dragon'
  | 'sun'
  | 'crown-champ'
  | 'angel'
  | 'galaxy'
  | 'divine-throne';

export interface CupDefinition {
  number: number;
  name: string;
  rarity: CupRarity;
  tierLabel: string;
  requiredXp: number;
  emoji: string;
  motif: CupMotif;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  description: string;
  gradient: string;
  borderClass: string;
  badgeClass: string;
}

export const TOTAL_CUPS = 30;
export const XP_PER_CUP = 3000;

export const CUP_TIER_META: Record<
  CupRarity,
  { label: string; emoji: string; gradient: string; borderClass: string; badgeClass: string }
> = {
  common: {
    label: 'Common',
    emoji: '🌳',
    gradient: 'from-emerald-700 to-amber-900',
    borderClass: 'border-amber-700/60',
    badgeClass: 'bg-slate-600 text-white',
  },
  uncommon: {
    label: 'Uncommon',
    emoji: '🌿',
    gradient: 'from-emerald-600 to-teal-800',
    borderClass: 'border-emerald-500/60',
    badgeClass: 'bg-emerald-600 text-white',
  },
  rare: {
    label: 'Rare',
    emoji: '💎',
    gradient: 'from-sky-500 to-blue-700',
    borderClass: 'border-sky-400/70',
    badgeClass: 'bg-sky-600 text-white',
  },
  'super-rare': {
    label: 'Super Rare',
    emoji: '🔷',
    gradient: 'from-indigo-500 to-violet-700',
    borderClass: 'border-indigo-400/70',
    badgeClass: 'bg-indigo-600 text-white',
  },
  epic: {
    label: 'Epic',
    emoji: '🔮',
    gradient: 'from-purple-500 to-fuchsia-700',
    borderClass: 'border-purple-400/80',
    badgeClass: 'bg-purple-600 text-white',
  },
  mythic: {
    label: 'Mythic',
    emoji: '🔥',
    gradient: 'from-rose-500 to-red-700',
    borderClass: 'border-rose-400/80',
    badgeClass: 'bg-rose-600 text-white',
  },
  legendary: {
    label: 'Legendary',
    emoji: '🏆',
    gradient: 'from-amber-400 to-orange-600',
    borderClass: 'border-amber-400',
    badgeClass: 'bg-amber-500 text-slate-950',
  },
  divine: {
    label: 'Divine',
    emoji: '👑',
    gradient: 'from-yellow-300 via-cyan-300 to-amber-500',
    borderClass: 'border-yellow-300 ring-2 ring-cyan-300/60',
    badgeClass: 'bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950',
  },
};

const CUP_BLUEPRINTS: Array<{
  name: string;
  emoji: string;
  motif: CupMotif;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  description: string;
}> = [
  // Common (#1-#4)
  { name: 'Daraxt Kubogi', emoji: '🌳', motif: 'tree', primaryColor: '#92400e', secondaryColor: '#78350f', accentColor: '#22c55e', description: 'Tiriklik ildizlari va yashil shoxlardan o‘yilgan yog‘och kubok.' },
  { name: 'Bambuk Nihol Kubogi', emoji: '🎋', motif: 'bamboo', primaryColor: '#15803d', secondaryColor: '#14532d', accentColor: '#86efac', description: 'Tez o‘suvchi yashil bambuk novdalaridan yasalgan kubok.' },
  { name: 'Tosh-Qoya Kubogi', emoji: '🪨', motif: 'stone', primaryColor: '#64748b', secondaryColor: '#334155', accentColor: '#4ade80', description: 'Mox bosgan qadimiy tog‘ toshidan o‘yilgan mustahkam kubok.' },
  { name: 'Shamchiroq Kubogi', emoji: '🕯️', motif: 'candle', primaryColor: '#b45309', secondaryColor: '#78350f', accentColor: '#fde047', description: 'Bilim yo‘lini yorituvchi iliq alangali mis shamdon kubok.' },
  // Uncommon (#5-#8)
  { name: 'Zumrad Yaproq Kubogi', emoji: '🌿', motif: 'leaf', primaryColor: '#059669', secondaryColor: '#064e3b', accentColor: '#a7f3d0', description: 'Zumrad barglar chirmab olgan tabiiy o‘sish kubogi.' },
  { name: 'Moviy Tolqin Kubogi', emoji: '🌊', motif: 'wave', primaryColor: '#0284c7', secondaryColor: '#0c4a6e', accentColor: '#7dd3fc', description: 'Dengiz to‘lqinlaridek jo‘shqin harakat kubogi.' },
  { name: 'Kumush Shamol Kubogi', emoji: '🍃', motif: 'wind', primaryColor: '#94a3b8', secondaryColor: '#475569', accentColor: '#5eead4', description: 'Shamoldek tez fikrlovchilar uchun nafis kumush kubok.' },
  { name: 'Samarqand Chinor Kubogi', emoji: '🍂', motif: 'chinor', primaryColor: '#d97706', secondaryColor: '#7c2d12', accentColor: '#facc15', description: 'Kuzgi chinor yaproqlari bilan bezatilgan qadimiy kubok.' },
  // Rare (#9-#12)
  { name: 'Kristall Muz Kubogi', emoji: '❄️', motif: 'ice', primaryColor: '#38bdf8', secondaryColor: '#0369a1', accentColor: '#e0f2fe', description: 'Muz kristallaridan sayqallangan shaffof qimmatbaho kubok.' },
  { name: 'Feruza Gumbaz Kubogi', emoji: '🕌', motif: 'dome', primaryColor: '#06b6d4', secondaryColor: '#155e75', accentColor: '#fbbf24', description: 'Registon feruza gumbazi shaklida bezatilgan sharqona kubok.' },
  { name: 'Marg‘ilon Atlas Kubogi', emoji: '🧣', motif: 'atlas', primaryColor: '#ec4899', secondaryColor: '#7e22ce', accentColor: '#facc15', description: 'Xon-atlas naqshlari tovlanadigan noyob ipak kubok.' },
  { name: 'Yashin Chaqmoq Kubogi', emoji: '⚡', motif: 'lightning', primaryColor: '#2563eb', secondaryColor: '#1e3a8a', accentColor: '#fde047', description: 'Chaqmoq quvvati bilan chaqnab turuvchi tezkor kubok.' },
  // Super Rare (#13-#16)
  { name: 'Zardo‘zi Qalqon Kubogi', emoji: '🛡️', motif: 'shield', primaryColor: '#4f46e5', secondaryColor: '#312e81', accentColor: '#f59e0b', description: 'Buxoro zardo‘zi naqshli qalqon bilan himoyalangan kubok.' },
  { name: 'Burgut Qanot Kubogi', emoji: '🦅', motif: 'eagle', primaryColor: '#6366f1', secondaryColor: '#1e1b4b', accentColor: '#e2e8f0', description: 'Baland parvoz qiluvchi burgut qanotli ulug‘vor kubok.' },
  { name: 'Qorli Cho‘qqi Kubogi', emoji: '🏔️', motif: 'mountain', primaryColor: '#3b82f6', secondaryColor: '#1e293b', accentColor: '#f8fafc', description: 'Osmono‘par qorli cho‘qqilar timsolidagi qat’iyat kubogi.' },
  { name: 'Nilufar Gavhar Kubogi', emoji: '🪷', motif: 'lotus', primaryColor: '#8b5cf6', secondaryColor: '#4c1d95', accentColor: '#f9a8d4', description: 'Ochilgan nilufar ichida nurli marvarid tutgan kubok.' },
  // Epic (#17-#20)
  { name: 'Ulug‘bek Yulduz Kubogi', emoji: '🔭', motif: 'stars', primaryColor: '#7c3aed', secondaryColor: '#3b0764', accentColor: '#fde047', description: 'Yulduzlar xaritasi va rasadxona nuri tushirilgan kubok.' },
  { name: 'Ametist Sehr Kubogi', emoji: '🔮', motif: 'crystal', primaryColor: '#a855f7', secondaryColor: '#581c87', accentColor: '#e879f9', description: 'Ustida sehrli ametist shari suzib yuruvchi sirli kubok.' },
  { name: 'Tungi Oy Kubogi', emoji: '🌙', motif: 'moon', primaryColor: '#9333ea', secondaryColor: '#1e1b4b', accentColor: '#fef08a', description: 'Hilol oy va yulduzlar bilan qurshalgan tungi kubok.' },
  { name: 'Sher-Dor Arslon Kubogi', emoji: '🦁', motif: 'lion', primaryColor: '#c026d3', secondaryColor: '#701a75', accentColor: '#fbbf24', description: 'Sher-Dor arsloni haybati tushirilgan jasorat kubogi.' },
  // Mythic (#21-#24)
  { name: 'Yoqut Olov Kubogi', emoji: '🔥', motif: 'flame', primaryColor: '#e11d48', secondaryColor: '#881337', accentColor: '#fb923c', description: 'So‘nmas alanga bilan yonib turuvchi yoqut kubok.' },
  { name: 'Vulqon Magma Kubogi', emoji: '🌋', motif: 'volcano', primaryColor: '#dc2626', secondaryColor: '#1c1917', accentColor: '#facc15', description: 'Qora bazalt yoriqlaridan issiq magma oquvchi qudratli kubok.' },
  { name: 'Feniks Qanoti Kubogi', emoji: '🐦‍🔥', motif: 'phoenix', primaryColor: '#f43f5e', secondaryColor: '#9f1239', accentColor: '#fde047', description: 'Olovli Feniks qushining yorqin patlaridan yaratilgan kubok.' },
  { name: 'Temuriy Shamshir Kubogi', emoji: '⚔️', motif: 'swords', primaryColor: '#be123c', secondaryColor: '#4c0519', accentColor: '#fcd34d', description: 'Ikki keskir shamshir bilan bezatilgan sarkarda kubogi.' },
  // Legendary (#25-#27)
  { name: 'Oltin Ajdar Kubogi', emoji: '🐉', motif: 'dragon', primaryColor: '#f59e0b', secondaryColor: '#78350f', accentColor: '#fef08a', description: 'Oltin ajdar o‘rab olgan afsonaviy imperator kubogi.' },
  { name: 'Quyosh Imperiyasi Kubogi', emoji: '☀️', motif: 'sun', primaryColor: '#eab308', secondaryColor: '#b45309', accentColor: '#ffffff', description: 'Quyosh nurlari sochib turuvchi yorqin zafar kubogi.' },
  { name: 'Jahon Chempioni Toji', emoji: '🏆', motif: 'crown-champ', primaryColor: '#fbbf24', secondaryColor: '#92400e', accentColor: '#38bdf8', description: 'Dafna yaproqlari va oltin toj bilan bezalgan chempion kubogi.' },
  // Divine (#28-#30)
  { name: 'Samoviy Farishta Kubogi', emoji: '🪽', motif: 'angel', primaryColor: '#38bdf8', secondaryColor: '#f59e0b', accentColor: '#ffffff', description: 'Nurli farishta qanotlari va samoviy xalqa tutgan kubok.' },
  { name: 'Koinot Galaktika Kubogi', emoji: '🌌', motif: 'galaxy', primaryColor: '#22d3ee', secondaryColor: '#6d28d9', accentColor: '#fef08a', description: 'Ichida sayyoralar va yulduz tumanligi aylanuvchi koinot kubogi.' },
  { name: 'Oliy Divine 9.0 Arshi', emoji: '👑', motif: 'divine-throne', primaryColor: '#fde047', secondaryColor: '#06b6d4', accentColor: '#f472b6', description: 'IELTS & CEFR cho‘qqisining eng oliy ilohiy arsh kubogi.' },
];

export const CUP_CATALOG: CupDefinition[] = Array.from({ length: TOTAL_CUPS }, (_, i) => {
  const num = i + 1;
  const rarity: CupRarity =
    num <= 4
      ? 'common'
      : num <= 8
      ? 'uncommon'
      : num <= 12
      ? 'rare'
      : num <= 16
      ? 'super-rare'
      : num <= 20
      ? 'epic'
      : num <= 24
      ? 'mythic'
      : num <= 27
      ? 'legendary'
      : 'divine';
  const meta = CUP_TIER_META[rarity];
  const bp = CUP_BLUEPRINTS[i];
  return {
    number: num,
    name: bp.name,
    rarity,
    tierLabel: meta.label,
    requiredXp: num * XP_PER_CUP,
    emoji: bp.emoji,
    motif: bp.motif,
    primaryColor: bp.primaryColor,
    secondaryColor: bp.secondaryColor,
    accentColor: bp.accentColor,
    description: bp.description,
    gradient: meta.gradient,
    borderClass: meta.borderClass,
    badgeClass: meta.badgeClass,
  };
});

export function getCupsProgress(xp: number) {
  const safeXp = Math.max(0, xp || 0);
  const wonCount = Math.min(TOTAL_CUPS, Math.floor(safeXp / XP_PER_CUP));
  const currentCupXp = safeXp % XP_PER_CUP;
  const percent = wonCount >= TOTAL_CUPS ? 100 : Math.floor((currentCupXp / XP_PER_CUP) * 100);
  return { wonCount, totalCups: TOTAL_CUPS, xpPerCup: XP_PER_CUP, currentCupXp, percent };
}

export function getCurrentCup(xp: number): CupDefinition & { unlocked: boolean } {
  const { wonCount } = getCupsProgress(xp);
  if (wonCount <= 0) {
    return { ...CUP_CATALOG[0], unlocked: false };
  }
  return { ...CUP_CATALOG[wonCount - 1], unlocked: true };
}

// ─── Energy State (LocalStorage Sync) ───
const ENERGY_KEY = 'ielts_energy_state';
const WARDROBE_KEY = 'ielts_wardrobe_state';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isAdminMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem('ieltsprep_admin_session')) return true;
    const raw = localStorage.getItem('ielts_user_profile');
    if (raw) {
      const p = JSON.parse(raw);
      if (p?.isAdmin) return true;
    }
  } catch {}
  return false;
}

export function grantAdminFullAccess(): void {
  if (typeof window === 'undefined') return;
  try {
    const allOutfitIds = OUTFIT_CATALOG.map((o) => o.id);
    const currentW = getWardrobeState();
    localStorage.setItem(
      WARDROBE_KEY,
      JSON.stringify({
        ...currentW,
        unlockedIds: allOutfitIds,
        freeRareClaimed: true,
      })
    );

    const allQuestIds = QUEST_CATALOG.map((q) => q.id);
    const allBadgeIds = ALL_BADGE_ICONS.map((b) => b.id);
    let existingEquipped: string | null = null;
    try {
      const qRaw = localStorage.getItem(QUEST_STATE_KEY);
      if (qRaw) existingEquipped = JSON.parse(qRaw)?.equippedBadgeId || null;
    } catch {}
    localStorage.setItem(
      QUEST_STATE_KEY,
      JSON.stringify({
        claimedQuestIds: allQuestIds,
        unlockedBadgeIds: allBadgeIds,
        equippedBadgeId: existingEquipped || 'badge-divine-phoenix',
        battlesPlayed: 99,
        friendsAdded: 50,
        baselineVersion: 2,
        baseline: { lessons: 0, xp: 0, chests: 0, outfits: 0, friends: 0, battles: 0, cups: 0 },
      })
    );

    localStorage.setItem(
      ENERGY_KEY,
      JSON.stringify({
        energy: 999,
        lastDate: todayKey(),
        unlimitedUntil: new Date(Date.now() + 3650 * 86400000).toISOString(),
      })
    );

    const lpRaw = localStorage.getItem('ielts_learn_progress');
    const lp = lpRaw ? JSON.parse(lpRaw) : { userId: 'user-doniyor-admin', completedLessons: {}, xp: 90000 };
    lp.xp = Math.max(Number(lp.xp || 0), 90000);
    lp.lastActiveDate = new Date().toISOString();
    localStorage.setItem('ielts_learn_progress', JSON.stringify(lp));

    window.dispatchEvent(new Event('ielts_wardrobe_changed'));
    window.dispatchEvent(new Event('ielts_badges_changed'));
    window.dispatchEvent(new Event('ielts_energy_changed'));
    window.dispatchEvent(new Event('ielts_auth_changed'));
  } catch {}
}

export function getEnergyState(userPlan?: string): EnergyState & { isUnlimited: boolean; daysLeft: number } {
  if (typeof window === 'undefined') {
    return { energy: 20, lastDate: todayKey(), unlimitedUntil: null, isUnlimited: false, daysLeft: 0 };
  }
  if (isAdminMode()) {
    return {
      energy: 999,
      lastDate: todayKey(),
      unlimitedUntil: new Date(Date.now() + 3650 * 86400000).toISOString(),
      isUnlimited: true,
      daysLeft: 999,
    };
  }

  let state: EnergyState = { energy: 20, lastDate: todayKey(), unlimitedUntil: null };
  try {
    const raw = localStorage.getItem(ENERGY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = {
        energy: typeof parsed.energy === 'number' ? parsed.energy : 20,
        lastDate: parsed.lastDate || todayKey(),
        unlimitedUntil: parsed.unlimitedUntil || null,
      };
    } else {
      // First visit: grant 20 energy!
      localStorage.setItem(ENERGY_KEY, JSON.stringify(state));
    }
  } catch {}

  // Daily +10 recharge
  const today = todayKey();
  if (state.lastDate && state.lastDate < today) {
    const prevMs = new Date(state.lastDate).getTime();
    const todayMs = new Date(today).getTime();
    const days = Math.max(1, Math.min(30, Math.round((todayMs - prevMs) / 86400000)));
    state.energy = Math.min(60, state.energy + days * 10);
    state.lastDate = today;
    try {
      localStorage.setItem(ENERGY_KEY, JSON.stringify(state));
    } catch {}
  }

  // Only verified paid plans (or Admin) unlock unlimited energy
  let isPaidVerified = false;
  try {
    const profRaw = localStorage.getItem('ielts_user_profile');
    if (profRaw) {
      const prof = JSON.parse(profRaw);
      isPaidVerified = Boolean(prof?.planPaid || prof?.isAdmin);
    }
  } catch {}

  const now = Date.now();
  let untilMs = state.unlimitedUntil ? new Date(state.unlimitedUntil).getTime() : 0;
  if (!isPaidVerified) {
    // Clear any stale unverified unlimited flag if user has not paid
    if (untilMs > 0) {
      state.unlimitedUntil = null;
      untilMs = 0;
      try {
        localStorage.setItem(ENERGY_KEY, JSON.stringify(state));
      } catch {}
    }
  } else if (
    (!untilMs || untilMs < now) &&
    (userPlan === 'pro' || userPlan === 'pro_yearly' || userPlan === 'plus')
  ) {
    const days = userPlan === 'pro_yearly' ? 30 : userPlan === 'plus' ? 15 : 7;
    untilMs = now + days * 86400000;
    state.unlimitedUntil = new Date(untilMs).toISOString();
    try {
      localStorage.setItem(ENERGY_KEY, JSON.stringify(state));
    } catch {}
  }

  const isUnlimited = isPaidVerified && untilMs > now;
  const daysLeft = isUnlimited ? Math.max(1, Math.ceil((untilMs - now) / 86400000)) : 0;
  return { ...state, isUnlimited, daysLeft };
}

export function grantPlanUnlimitedEnergy(plan: string): EnergyState {
  const days = plan === 'pro_yearly' ? 30 : plan === 'plus' ? 15 : plan === 'pro' ? 7 : 0;
  const current = getEnergyState();
  const next: EnergyState = {
    energy: current.energy,
    lastDate: todayKey(),
    unlimitedUntil: days > 0 ? new Date(Date.now() + days * 86400000).toISOString() : null,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ENERGY_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event('ielts_energy_changed'));
    } catch {}
  }
  return next;
}

export function consumeWrongAnswerEnergy(userPlan?: string): EnergyState & { isUnlimited: boolean } {
  const current = getEnergyState(userPlan);
  if (current.isUnlimited) {
    return { ...current, isUnlimited: true };
  }
  const next: EnergyState = {
    energy: Math.max(0, current.energy - 2),
    lastDate: current.lastDate,
    unlimitedUntil: current.unlimitedUntil,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ENERGY_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event('ielts_energy_changed'));
    } catch {}
  }
  return { ...next, isUnlimited: false };
}

// ─── Wardrobe / Skins / Puzzle Pieces ───
const DEFAULT_WARDROBE: WardrobeState = {
  unlockedIds: [
    'default-head-none',
    'default-top-tee',
    'default-bottom-jeans',
    'default-shoes-sneakers',
  ],
  puzzlePieces: {},
  freeRareClaimed: false,
  loadout: {
    fullSkin: null,
    head: 'default-head-none',
    top: 'default-top-tee',
    bottom: 'default-bottom-jeans',
    shoes: 'default-shoes-sneakers',
  },
};

export function getWardrobeState(): WardrobeState {
  if (typeof window === 'undefined') return DEFAULT_WARDROBE;
  const admin = isAdminMode();
  try {
    const raw = localStorage.getItem(WARDROBE_KEY);
    if (!raw) {
      if (!admin) return DEFAULT_WARDROBE;
      return {
        ...DEFAULT_WARDROBE,
        unlockedIds: OUTFIT_CATALOG.map((o) => o.id),
        freeRareClaimed: true,
      };
    }
    const parsed = JSON.parse(raw);
    const unlockedIds = Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : DEFAULT_WARDROBE.unlockedIds;
    return {
      unlockedIds: admin ? OUTFIT_CATALOG.map((o) => o.id) : unlockedIds,
      puzzlePieces: parsed.puzzlePieces || {},
      freeRareClaimed: admin ? true : Boolean(parsed.freeRareClaimed),
      loadout: { ...DEFAULT_WARDROBE.loadout, ...(parsed.loadout || {}) },
    };
  } catch {
    return DEFAULT_WARDROBE;
  }
}

export function saveWardrobeState(state: WardrobeState): WardrobeState {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(WARDROBE_KEY, JSON.stringify(state));
      // Sync loadout onto profile so friends & admin see the dressed avatar
      const profRaw = localStorage.getItem('ielts_user_profile');
      if (profRaw) {
        const prof = JSON.parse(profRaw);
        prof.avatarLoadout = state.loadout;
        localStorage.setItem('ielts_user_profile', JSON.stringify(prof));
        fetch('/api/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'sync_profile',
            user: {
              id: prof.id,
              name: prof.name || prof.nickname,
              email: prof.email,
              xp: prof.xp || 0,
              overallLevel: prof.overallLevel || 'beginner',
              plan: prof.plan || 'free',
              avatarLoadout: state.loadout,
            },
          }),
        }).catch(() => {});
      }
      window.dispatchEvent(new Event('ielts_wardrobe_changed'));
    } catch {}
  }
  return state;
}

export function addPuzzlePiecesFromChest(chestRarity: string): {
  item: OutfitItem;
  piecesAdded: number;
  currentPieces: number;
  unlockedNow: boolean;
} | null {
  const state = getWardrobeState();
  const locked = OUTFIT_CATALOG.filter(
    (it) => it.rarity !== 'common' && !state.unlockedIds.includes(it.id)
  );
  if (locked.length === 0) return null;

  const piecesToGive =
    chestRarity === 'ultra-legendary'
      ? 4
      : chestRarity === 'legendary'
      ? 3
      : chestRarity === 'mythic' || chestRarity === 'epic'
      ? 2
      : 1;
  const pick = locked[Math.floor(Math.random() * locked.length)];
  const prev = state.puzzlePieces[pick.id] || 0;
  const nextCount = Math.min(pick.requiredPieces, prev + piecesToGive);
  state.puzzlePieces[pick.id] = nextCount;

  let unlockedNow = false;
  if (nextCount >= pick.requiredPieces && !state.unlockedIds.includes(pick.id)) {
    state.unlockedIds.push(pick.id);
    if (pick.includes) {
      Object.values(pick.includes).forEach((subId) => {
        if (subId && !state.unlockedIds.includes(subId)) {
          state.unlockedIds.push(subId);
        }
      });
    }
    unlockedNow = true;
  }

  saveWardrobeState(state);
  return {
    item: pick,
    piecesAdded: piecesToGive,
    currentPieces: nextCount,
    unlockedNow,
  };
}

// ─── Quests (Zadaniyalar) & Collectible Player Icons (Ikonkalar) ───
export interface BadgeIconItem {
  id: string;
  name: string;
  emoji: string;
  rarity: CupRarity;
  description: string;
  xpCost: number;
}

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  metric: 'lessons' | 'xp' | 'chests' | 'outfits' | 'friends' | 'battles' | 'cups' | 'quests';
  target: number;
  rewardXp: number;
  rewardBadge: BadgeIconItem;
  bonusIconCount?: number;
}

export interface QuestPlayerState {
  claimedQuestIds: string[];
  unlockedBadgeIds: string[];
  equippedBadgeId: string | null;
  battlesPlayed: number;
  friendsAdded: number;
  baselineVersion?: number;
  baseline?: Partial<Record<QuestDefinition['metric'], number>>;
}

const QUEST_STATE_KEY = 'ielts_quests_badges_state';

export const BADGE_XP_COST_BY_RARITY: Record<CupRarity, number> = {
  common: 25,
  uncommon: 50,
  rare: 100,
  'super-rare': 200,
  epic: 400,
  mythic: 750,
  legendary: 1500,
  divine: 3000,
};

const CORE_QUESTS: QuestDefinition[] = [
  {
    id: 'q-first-lesson',
    title: 'Birinchi Qadam',
    description: 'Istalgan 1 ta mashq/darsni yakunlang.',
    metric: 'lessons',
    target: 1,
    rewardXp: 30,
    bonusIconCount: 5,
    rewardBadge: { id: 'badge-target', name: 'Nishonchi', emoji: '🎯', rarity: 'common', xpCost: 25, description: 'Birinchi darsni tugatgan o‘quvchi.' },
  },
  {
    id: 'q-xp-50',
    title: 'Ilk Quvvat',
    description: 'Kamida 50 XP to‘plang.',
    metric: 'xp',
    target: 50,
    rewardXp: 25,
    bonusIconCount: 5,
    rewardBadge: { id: 'badge-spark', name: 'Chaqmoq', emoji: '⚡', rarity: 'common', xpCost: 25, description: '50 XP marrasini zabt etgan.' },
  },
  {
    id: 'q-lessons-3',
    title: 'Izchil O‘quvchi',
    description: '3 ta darsni tugating.',
    metric: 'lessons',
    target: 3,
    rewardXp: 45,
    bonusIconCount: 6,
    rewardBadge: { id: 'badge-notebook', name: 'Oltin Qayd', emoji: '📓', rarity: 'uncommon', xpCost: 50, description: '3 ta darsni yakunlagan.' },
  },
  {
    id: 'q-dress-uzbek',
    title: 'Milliy Libos',
    description: 'Garderobdan kamida 1 ta O‘zbek kiyimi yoki skinini oching.',
    metric: 'outfits',
    target: 1,
    rewardXp: 40,
    bonusIconCount: 6,
    rewardBadge: { id: 'badge-silk', name: 'Ipak Ustasi', emoji: '🧵', rarity: 'uncommon', xpCost: 50, description: 'O‘zbek milliy kiyimini qo‘lga kiritgan.' },
  },
  {
    id: 'q-open-chest',
    title: 'Sandiq Ovchisi',
    description: '1 ta sehrli sandiqni oching.',
    metric: 'chests',
    target: 1,
    rewardXp: 50,
    bonusIconCount: 7,
    rewardBadge: { id: 'badge-gem', name: 'Gavhar', emoji: '💎', rarity: 'rare', xpCost: 100, description: 'Sirli sandiq ochgan o‘quvchi.' },
  },
  {
    id: 'q-add-friend',
    title: 'Sodiq Hamroh',
    description: 'Do‘stlar bo‘limida kamida 1 ta do‘st qo‘shing.',
    metric: 'friends',
    target: 1,
    rewardXp: 50,
    bonusIconCount: 7,
    rewardBadge: { id: 'badge-friend', name: 'Hamroh', emoji: '🤝', rarity: 'rare', xpCost: 100, description: 'Jamoa bilan o‘rganuvchi.' },
  },
  {
    id: 'q-battle-1',
    title: 'Battle Jangchisi',
    description: 'Do‘stlar bilan 20 testlik Battle o‘ynang.',
    metric: 'battles',
    target: 1,
    rewardXp: 75,
    bonusIconCount: 8,
    rewardBadge: { id: 'badge-sword', name: 'Jangchi', emoji: '⚔️', rarity: 'super-rare', xpCost: 200, description: '20 ta testlik Battle ishtirokchisi.' },
  },
  {
    id: 'q-xp-500',
    title: 'Alangali Harakat',
    description: '500 XP to‘plang.',
    metric: 'xp',
    target: 500,
    rewardXp: 80,
    bonusIconCount: 8,
    rewardBadge: { id: 'badge-fire', name: 'Alanga', emoji: '🔥', rarity: 'super-rare', xpCost: 200, description: '500 XP dan oshgan faol o‘quvchi.' },
  },
  {
    id: 'q-lessons-5',
    title: 'Tizimli Bilim',
    description: '5 ta darsni muvaffaqiyatli yakunlang.',
    metric: 'lessons',
    target: 5,
    rewardXp: 100,
    bonusIconCount: 10,
    rewardBadge: { id: 'badge-owl', name: 'Alloma', emoji: '🦉', rarity: 'epic', xpCost: 400, description: '5 ta darsni tugatgan bilimdon.' },
  },
  {
    id: 'q-outfits-10',
    title: 'Saroy Garderobi',
    description: '10 ta milliy kiyim yoki skin oching.',
    metric: 'outfits',
    target: 10,
    rewardXp: 120,
    bonusIconCount: 10,
    rewardBadge: { id: 'badge-tailor', name: 'Zardo‘z', emoji: '👘', rarity: 'epic', xpCost: 400, description: '10 ta libos yig‘gan uslub ustasi.' },
  },
  {
    id: 'q-xp-1500',
    title: 'Yuksalish Lochini',
    description: '1 500 XP to‘plang.',
    metric: 'xp',
    target: 1500,
    rewardXp: 120,
    bonusIconCount: 10,
    rewardBadge: { id: 'badge-eagle', name: 'Lochin', emoji: '🦅', rarity: 'epic', xpCost: 400, description: 'Tez sur’atda yuksalayotgan o‘quvchi.' },
  },
  {
    id: 'q-first-cup',
    title: 'Ilk Kubok Sohibi',
    description: '1-Kubokni (3 000 XP) yuting.',
    metric: 'cups',
    target: 1,
    rewardXp: 150,
    bonusIconCount: 12,
    rewardBadge: { id: 'badge-trophy', name: 'G‘olib', emoji: '🏆', rarity: 'mythic', xpCost: 750, description: 'Ilk Kubokni qo‘lga kiritgan.' },
  },
  {
    id: 'q-lessons-20',
    title: 'Bilim Qo‘rg‘oni',
    description: '20 ta darsni muvaffaqiyatli yakunlang.',
    metric: 'lessons',
    target: 20,
    rewardXp: 200,
    bonusIconCount: 12,
    rewardBadge: { id: 'badge-castle', name: 'Qal’a', emoji: '🏰', rarity: 'mythic', xpCost: 750, description: '20 ta dars bosqichidan o‘tgan.' },
  },
  {
    id: 'q-battles-5',
    title: 'Arena Sarkardasi',
    description: 'Do‘stlar bilan 5 ta Battle o‘tkazing.',
    metric: 'battles',
    target: 5,
    rewardXp: 220,
    bonusIconCount: 12,
    rewardBadge: { id: 'badge-shield-gold', name: 'Sarkarda', emoji: '🛡️', rarity: 'mythic', xpCost: 750, description: '5 ta Battle jangida qatnashgan.' },
  },
  {
    id: 'q-xp-6000',
    title: 'Afsonaviy Ustoz',
    description: '6 000 XP to‘plang.',
    metric: 'xp',
    target: 6000,
    rewardXp: 250,
    bonusIconCount: 15,
    rewardBadge: { id: 'badge-dragon', name: 'Afsona', emoji: '🐉', rarity: 'legendary', xpCost: 1500, description: '6 000 XP dan oshgan afsona.' },
  },
  {
    id: 'q-cups-5',
    title: 'Besh Kubok Sohibi',
    description: '5 ta Kubokni qo‘lga kiriting.',
    metric: 'cups',
    target: 5,
    rewardXp: 300,
    bonusIconCount: 15,
    rewardBadge: { id: 'badge-crown-leg', name: 'Sulton Toji', emoji: '🔱', rarity: 'legendary', xpCost: 1500, description: '5 ta kubokni zabt etgan.' },
  },
  {
    id: 'q-master-8',
    title: 'Ilohiy Yo‘lboshchi',
    description: 'Kamida 8 ta zadaniyani bajaring.',
    metric: 'quests',
    target: 8,
    rewardXp: 350,
    bonusIconCount: 20,
    rewardBadge: { id: 'badge-divine', name: 'Ilohiy Nur', emoji: '🌟', rarity: 'divine', xpCost: 3000, description: 'Zadaniyalarning mutlaq ustasi (Divine).' },
  },
  {
    id: 'q-xp-30000',
    title: 'Oliy Divine Imperator',
    description: '30 000 XP (10 ta Kubok) marrasiga yeting.',
    metric: 'xp',
    target: 30000,
    rewardXp: 500,
    bonusIconCount: 25,
    rewardBadge: { id: 'badge-divine-phoenix', name: 'Ilohiy Simurg‘', emoji: '👑', rarity: 'divine', xpCost: 3000, description: 'Eng oliy IELTS va CEFR cho‘qqisi.' },
  },
];

const BADGE_TIER_BLUEPRINTS: Record<
  CupRarity,
  { emojis: string[]; adjectives: string[]; nouns: string[]; descPrefix: string }
> = {
  common: {
    emojis: ['📝', '📓', '✏️', '📏', '📎', '🎒', '🌱', '📘', '🥉', '🔔', '🕯️', '🧭', '📌', '🪙', '🍀', '🌾', '📜', '🪨'],
    adjectives: ['Oddiy', 'Tinch', 'Yangi', 'Sodda', 'Toza', 'Samimiy', 'Sabrli', 'Mehnatkash', 'Quvnoq', 'Muntazam', 'Zehnli', 'Umidli', 'Ilk'],
    nouns: ['Qalam', 'Daftar', 'Sahifa', 'Nishon', 'Nihol', 'Chiroq', 'Tanga', 'Harf', 'So‘z', 'Qadam'],
    descPrefix: 'Common darajadagi boshlang‘ich kolleksiya ikonkasi.',
  },
  uncommon: {
    emojis: ['🌿', '🎋', '🧪', '🔭', '⚙️', '🧵', '🪁', '📯', '🪵', '🪴', '📗', '🧶', '🛡️', '🪄', '🐚', '🪶', '🦋', '🌾'],
    adjectives: ['Yashil', 'Tezkor', 'Chaqqon', 'Fasohatli', 'Nozik', 'Mohir', 'Serharakat', 'Tirishqoq', 'Mustahkam', 'Uyg‘oq', 'O‘tkir', 'Ravon', 'Qat’iy'],
    nouns: ['Yaproq', 'Ipak', 'Nayza', 'Shabnam', 'Kamon', 'Durbin', 'Kalit', 'Qo‘ng‘iroq', 'Soya', 'Ruh'],
    descPrefix: 'Uncommon darajadagi kamyob bilim ikonkasi.',
  },
  rare: {
    emojis: ['💎', '💠', '🔷', '🌊', '❄️', '🪩', '🏔️', '🐋', '🦋', '🕊️', '💙', '🧿', '💍', '🫧', '🧊', '⛵', '🦢', '🌀'],
    adjectives: ['Moviy', 'Kristall', 'Tiniq', 'Sokin', 'Chuqur', 'Samarqand', 'Marg‘ilon', 'Buxoro', 'Zarafshon', 'Nilufar', 'Dengiz', 'Yaxlit', 'Nurli'],
    nouns: ['Gavhar', 'Feruza', 'Tolqin', 'Qor', 'Kumush', 'Ko‘zmunchoq', 'Marvarid', 'Kema', 'Oqqush', 'Gumbaz'],
    descPrefix: 'Rare darajadagi qimmatbaho o‘yinchi nishoni.',
  },
  'super-rare': {
    emojis: ['⚔️', '🗡️', '🛡️', '☄️', '⚡', '🌪️', '🦁', '🐺', '🦅', '🔥', '🏹', '🎯', '🚀', '🧿', '🎆', '💠', '🐎', '🌋'],
    adjectives: ['Jasur', 'Po‘lat', 'Chaqmoq', 'Dovul', 'Temir', 'Shiddatli', 'G‘olib', 'Qudratli', 'Mag‘rur', 'Hujumkor', 'Alp', 'Boz', 'Yengilmas'],
    nouns: ['Qilich', 'Qalqon', 'Tulpor', 'Lochin', 'Arslon', 'Bo‘ron', 'Nayza', 'O‘q', 'Zafar', 'Yelkan'],
    descPrefix: 'Super Rare darajadagi jangovar va tezkor ikonka.',
  },
  epic: {
    emojis: ['🔮', '🦄', '🦉', '🌙', '⭐', '🌌', '🎭', '🏺', '⛩️', '🍇', '🪻', '🛸', '🎇', '🃏', '♟️', '⚜️', '🕊️', '🧿'],
    adjectives: ['Sehrli', 'Binafsha', 'Sirli', 'Tungi', 'Donishmand', 'Ulug‘bek', 'Registon', 'Afsona', 'Xorazm', 'Shahrisabz', 'Minorai', 'Tilsimli', 'Rasad'],
    nouns: ['Boyo‘g‘li', 'Shar', 'Oy', 'Minor', 'Qasr', 'Shohmot', 'Tilsim', 'Fano', 'Rasadxona', 'Nilufar'],
    descPrefix: 'Epic darajadagi donishmand va sehrli ikonka.',
  },
  mythic: {
    emojis: ['🔥', '❤️‍🔥', '🐉', '🦚', '🌺', '⚡', '🌋', '🏮', '👹', '🦊', '🐯', '🔱', '🌹', '🍷', '🗡️', '☄️', '☀️', '🐦‍🔥'],
    adjectives: ['Olovli', 'Yoqut', 'Simurg‘', 'Temuriy', 'Qirmizi', 'Alangali', 'Ajdaho', 'Shohona', 'Sarkarda', 'Fath', 'Qahramon', 'Barq', 'Qizg‘in'],
    nouns: ['Cho‘g‘', 'Simurg‘', 'Yoqut', 'Bayroq', 'Shamshir', 'Xanjar', 'Toj', 'Qanot', 'Shula', 'Haybat'],
    descPrefix: 'Mythic darajadagi olovli ustalar belgisi.',
  },
  legendary: {
    emojis: ['🏆', '🥇', '🎖️', '👑', '🌞', '🦁', '🦅', '⚡', '🔱', '⚱️', '💰', '🗝️', '🌞', '🌠', '🪙', '⚜️', '🗿', '🏯'],
    adjectives: ['Oltin', 'Zardo‘zi', 'Imperator', 'Sulton', 'Afsonaviy', 'Shonli', 'Buyuk', 'Muazzam', 'Zafarli', 'Jahon', 'Tilla', 'Shahanshoh', 'Oliyjanob'],
    nouns: ['Kubok', 'Toj', 'Saltanat', 'Taxt', 'Tamg‘a', 'Qanot', 'Shon', 'Zafar', 'Hazina', 'Quyosh'],
    descPrefix: 'Legendary darajadagi oliy chempionlar nishoni.',
  },
  divine: {
    emojis: ['👑', '🌟', '✨', '☀️', '🕊️', '🔱', '🌠', '💫', '🌌', '💎', '🦚', '🦄', '☄️', '🏆', '🎆', '🪷', '🌞', '🪽'],
    adjectives: ['Ilohiy', 'Arshiy', 'Samoviy', 'Mutlaq', 'Abadiy', 'Nurlangan', 'Muqaddas', 'Cheksiz', 'Oliy', 'Yagona', 'Ziyo', 'Samo', 'Koinot'],
    nouns: ['Nur', 'Arsh', 'Qanot', 'Toj', 'Yulduz', 'Koinot', 'Ziyo', 'Farishta', 'Simurg‘', 'Cho‘qqi'],
    descPrefix: 'Eng oliy Divine darajadagi noyob ikonka.',
  },
};

export const ALL_BADGE_ICONS: BadgeIconItem[] = (() => {
  const result: BadgeIconItem[] = [];
  const usedIds = new Set<string>();

  for (const q of CORE_QUESTS) {
    if (!usedIds.has(q.rewardBadge.id)) {
      usedIds.add(q.rewardBadge.id);
      result.push(q.rewardBadge);
    }
  }

  const rarities: CupRarity[] = [
    'common',
    'uncommon',
    'rare',
    'super-rare',
    'epic',
    'mythic',
    'legendary',
    'divine',
  ];

  // Generate 130 unique icons per rarity tier (13 adjectives * 10 nouns * 8 tiers = 1,040 generated + quest badges = 1,058 total!)
  for (const rarity of rarities) {
    const bp = BADGE_TIER_BLUEPRINTS[rarity];
    const xpCost = BADGE_XP_COST_BY_RARITY[rarity];
    let idx = 0;
    for (let a = 0; a < bp.adjectives.length; a++) {
      for (let n = 0; n < bp.nouns.length; n++) {
        idx++;
        const id = `badge-${rarity}-${idx}`;
        if (usedIds.has(id)) continue;
        usedIds.add(id);
        const emoji = bp.emojis[(a * 7 + n * 3) % bp.emojis.length];
        result.push({
          id,
          name: `${bp.adjectives[a]} ${bp.nouns[n]}`,
          emoji,
          rarity,
          xpCost,
          description: `${bp.descPrefix} (#${idx})`,
        });
      }
    }
  }

  return result;
})();

const QUEST_REWARD_XP_BY_RARITY: Record<CupRarity, number> = {
  common: 20,
  uncommon: 35,
  rare: 60,
  'super-rare': 90,
  epic: 140,
  mythic: 210,
  legendary: 320,
  divine: 500,
};

const QUEST_METRIC_RANGES: Record<
  CupRarity,
  Record<QuestDefinition['metric'], [number, number]>
> = {
  common: { lessons: [1, 8], xp: [15, 250], chests: [1, 3], outfits: [1, 4], friends: [1, 2], battles: [1, 2], cups: [1, 1], quests: [1, 5] },
  uncommon: { lessons: [4, 18], xp: [150, 700], chests: [2, 6], outfits: [2, 10], friends: [1, 3], battles: [2, 5], cups: [1, 1], quests: [4, 20] },
  rare: { lessons: [10, 35], xp: [600, 2200], chests: [4, 12], outfits: [6, 24], friends: [2, 5], battles: [3, 9], cups: [1, 2], quests: [12, 55] },
  'super-rare': { lessons: [20, 60], xp: [1800, 5500], chests: [8, 20], outfits: [14, 42], friends: [3, 8], battles: [6, 16], cups: [1, 4], quests: [35, 110] },
  epic: { lessons: [35, 95], xp: [4000, 12000], chests: [14, 32], outfits: [25, 70], friends: [5, 14], battles: [12, 28], cups: [2, 7], quests: [75, 210] },
  mythic: { lessons: [60, 145], xp: [9000, 26000], chests: [22, 52], outfits: [45, 110], friends: [8, 20], battles: [20, 48], cups: [4, 13], quests: [150, 380] },
  legendary: { lessons: [95, 220], xp: [22000, 56000], chests: [35, 80], outfits: [75, 165], friends: [12, 28], battles: [35, 78], cups: [8, 21], quests: [280, 650] },
  divine: { lessons: [150, 340], xp: [45000, 90000], chests: [55, 120], outfits: [110, 224], friends: [15, 45], battles: [55, 115], cups: [14, 30], quests: [480, 950] },
};

function formatGeneratedQuestDesc(metric: QuestDefinition['metric'], target: number): { titlePrefix: string; desc: string } {
  switch (metric) {
    case 'lessons':
      return { titlePrefix: 'Darslar', desc: `${target.toLocaleString()} ta dars/mashqni muvaffaqiyatli yakunlang.` };
    case 'xp':
      return { titlePrefix: 'XP Marra', desc: `Jami ${target.toLocaleString()} XP to‘plang.` };
    case 'chests':
      return { titlePrefix: 'Sandiqlar', desc: `${target.toLocaleString()} ta sehrli sandiqni oching.` };
    case 'outfits':
      return { titlePrefix: 'Garderob', desc: `${target.toLocaleString()} ta milliy kiyim yoki skin oching.` };
    case 'friends':
      return { titlePrefix: 'Do‘stlik', desc: `${target.toLocaleString()} ta do‘st orttiring.` };
    case 'battles':
      return { titlePrefix: 'Battle', desc: `Do‘stlar bilan ${target.toLocaleString()} ta Battle o‘tkazing.` };
    case 'cups':
      return { titlePrefix: 'Kuboklar', desc: `Kamida ${target.toLocaleString()} ta Kubokni yuting.` };
    case 'quests':
      return { titlePrefix: 'Zadaniyalar', desc: `${target.toLocaleString()} ta zadaniyani topshiring.` };
  }
}

export const QUEST_CATALOG: QuestDefinition[] = (() => {
  const quests: QuestDefinition[] = [...CORE_QUESTS];
  const coveredBadges = new Set(CORE_QUESTS.map((q) => q.rewardBadge.id));
  const lastTargetByMetric: Record<QuestDefinition['metric'], number> = {
    lessons: 5,
    xp: 1500,
    chests: 1,
    outfits: 10,
    friends: 1,
    battles: 5,
    cups: 1,
    quests: 8,
  };
  for (const cq of CORE_QUESTS) {
    lastTargetByMetric[cq.metric] = Math.max(lastTargetByMetric[cq.metric], cq.target);
  }
  // Reset starting thresholds for generated Common -> Divine quests so every generated quest has a clean strictly ascending target
  const generatedStartByMetric: Record<QuestDefinition['metric'], number> = {
    lessons: 2,
    xp: 80,
    chests: 2,
    outfits: 2,
    friends: 2,
    battles: 2,
    cups: 1,
    quests: 1,
  };
  const tierCounters: Record<CupRarity, number> = {
    common: 0,
    uncommon: 0,
    rare: 0,
    'super-rare': 0,
    epic: 0,
    mythic: 0,
    legendary: 0,
    divine: 0,
  };
  const allMetrics: QuestDefinition['metric'][] = [
    'lessons',
    'xp',
    'chests',
    'outfits',
    'friends',
    'battles',
    'cups',
    'quests',
  ];

  for (const badge of ALL_BADGE_ICONS) {
    if (coveredBadges.has(badge.id)) continue;
    coveredBadges.add(badge.id);

    const tierIdx = tierCounters[badge.rarity];
    tierCounters[badge.rarity] = tierIdx + 1;

    let metric = allMetrics[tierIdx % allMetrics.length];
    if ((badge.rarity === 'common' || badge.rarity === 'uncommon') && metric === 'cups') {
      metric = tierIdx % 2 === 0 ? 'lessons' : 'xp';
    }

    const [minT, maxT] = QUEST_METRIC_RANGES[badge.rarity][metric];
    const progressRatio = tierIdx / 129;
    const rawTarget = Math.round(minT + (maxT - minT) * progressRatio);
    const minStep = metric === 'xp' ? 30 : 1;
    const floorTarget = generatedStartByMetric[metric];
    const roundedTarget =
      metric === 'xp' ? Math.max(80, Math.round(rawTarget / 10) * 10) : Math.max(1, rawTarget);
    const target = Math.max(floorTarget, roundedTarget);
    generatedStartByMetric[metric] = target + minStep;
    const { titlePrefix, desc } = formatGeneratedQuestDesc(metric, target);

    quests.push({
      id: `q-${badge.id}`,
      title: `${titlePrefix}: ${badge.name}`,
      description: desc,
      metric,
      target,
      rewardXp: QUEST_REWARD_XP_BY_RARITY[badge.rarity],
      rewardBadge: badge,
    });
  }

  return quests;
})();

export function unlockBadgeIdsInState(badgeIds: string[]): QuestPlayerState {
  const s = getQuestPlayerState();
  const next = new Set(s.unlockedBadgeIds);
  for (const id of badgeIds) {
    if (id) next.add(id);
  }
  s.unlockedBadgeIds = Array.from(next);
  return saveQuestPlayerState(s);
}

function readRawPreQuestSnapshot(xpOverride?: number, battlesPlayed = 0, friendsAdded = 0) {
  if (typeof window === 'undefined') {
    return { lessons: 0, xp: xpOverride || 0, chests: 0, outfits: 0, friends: 0, battles: 0, cups: 0 };
  }
  let completedMap: Record<string, any> = {};
  let storedXp = xpOverride || 0;
  try {
    const lpRaw = localStorage.getItem('ielts_learn_progress');
    if (lpRaw) {
      const lp = JSON.parse(lpRaw);
      completedMap = lp.completedLessons || {};
      storedXp = Math.max(storedXp, Number(lp.xp || 0));
    }
    const profRaw = localStorage.getItem('ielts_user_profile') || localStorage.getItem('registered_user');
    if (profRaw) {
      const p = JSON.parse(profRaw);
      storedXp = Math.max(storedXp, Number(p.xp || 0));
    }
  } catch {}

  const keys = Object.keys(completedMap);
  const chests = keys.filter((k) => k.startsWith('chest-')).length;
  const lessons = keys.filter((k) => !k.startsWith('chest-')).length;
  const wardrobe = getWardrobeState();
  const outfits = wardrobe.unlockedIds.filter((id) => !id.startsWith('default-')).length;
  const cups = getCupsProgress(storedXp).wonCount;

  return {
    lessons,
    xp: storedXp,
    chests,
    outfits,
    friends: friendsAdded,
    battles: battlesPlayed,
    cups,
  };
}

export function getQuestPlayerState(xpHint?: number): QuestPlayerState {
  if (typeof window === 'undefined') {
    return { claimedQuestIds: [], unlockedBadgeIds: [], equippedBadgeId: null, battlesPlayed: 0, friendsAdded: 0 };
  }
  const admin = isAdminMode();
  try {
    const raw = localStorage.getItem(QUEST_STATE_KEY);
    if (!raw) {
      if (admin) {
        return {
          claimedQuestIds: QUEST_CATALOG.map((q) => q.id),
          unlockedBadgeIds: ALL_BADGE_ICONS.map((b) => b.id),
          equippedBadgeId: 'badge-divine-phoenix',
          battlesPlayed: 99,
          friendsAdded: 50,
          baselineVersion: 2,
          baseline: { lessons: 0, xp: 0, chests: 0, outfits: 0, friends: 0, battles: 0, cups: 0 },
        };
      }
      const snap = readRawPreQuestSnapshot(xpHint || 0, 0, 0);
      const initial: QuestPlayerState = {
        claimedQuestIds: [],
        unlockedBadgeIds: [],
        equippedBadgeId: null,
        battlesPlayed: 0,
        friendsAdded: 0,
        baselineVersion: 2,
        baseline: snap,
      };
      localStorage.setItem(QUEST_STATE_KEY, JSON.stringify(initial));
      return initial;
    }
    const p = JSON.parse(raw);
    if (admin) {
      return {
        claimedQuestIds: QUEST_CATALOG.map((q) => q.id),
        unlockedBadgeIds: ALL_BADGE_ICONS.map((b) => b.id),
        equippedBadgeId: p.equippedBadgeId || 'badge-divine-phoenix',
        battlesPlayed: Math.max(99, Number(p.battlesPlayed || 0)),
        friendsAdded: Math.max(50, Number(p.friendsAdded || 0)),
        baselineVersion: 2,
        baseline: p.baseline || { lessons: 0, xp: 0, chests: 0, outfits: 0, friends: 0, battles: 0, cups: 0 },
      };
    }
    const state: QuestPlayerState = {
      claimedQuestIds: Array.isArray(p.claimedQuestIds) ? p.claimedQuestIds : [],
      unlockedBadgeIds: Array.isArray(p.unlockedBadgeIds) ? p.unlockedBadgeIds : [],
      equippedBadgeId: p.equippedBadgeId || null,
      battlesPlayed: Number(p.battlesPlayed || 0),
      friendsAdded: Number(p.friendsAdded || 0),
      baselineVersion: Number(p.baselineVersion || 0),
      baseline: p.baseline || undefined,
    };

    // Anchor pre-existing local stats so quests never auto-complete before user acts in quests system
    if (state.baselineVersion !== 2 || !state.baseline) {
      state.baselineVersion = 2;
      state.baseline = readRawPreQuestSnapshot(xpHint || 0, state.battlesPlayed, state.friendsAdded);
      localStorage.setItem(QUEST_STATE_KEY, JSON.stringify(state));
    }
    return state;
  } catch {
    return { claimedQuestIds: [], unlockedBadgeIds: [], equippedBadgeId: null, battlesPlayed: 0, friendsAdded: 0 };
  }
}

export function saveQuestPlayerState(state: QuestPlayerState): QuestPlayerState {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(QUEST_STATE_KEY, JSON.stringify(state));
      const profRaw = localStorage.getItem('ielts_user_profile');
      if (profRaw) {
        const prof = JSON.parse(profRaw);
        prof.equippedBadgeId = state.equippedBadgeId;
        localStorage.setItem('ielts_user_profile', JSON.stringify(prof));
        fetch('/api/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'sync_profile',
            user: {
              id: prof.id,
              name: prof.name || prof.nickname,
              email: prof.email,
              xp: prof.xp || 0,
              overallLevel: prof.overallLevel || 'beginner',
              plan: prof.plan || 'free',
              avatarLoadout: prof.avatarLoadout || null,
              equippedBadgeId: state.equippedBadgeId,
            },
          }),
        }).catch(() => {});
      }
      window.dispatchEvent(new Event('ielts_badges_changed'));
    } catch {}
  }
  return state;
}

export function recordQuestEvent(field: 'battlesPlayed' | 'friendsAdded', delta = 1) {
  const s = getQuestPlayerState();
  s[field] = Math.max(0, (s[field] || 0) + delta);
  saveQuestPlayerState(s);
}

export function equipPlayerIcon(badgeId: string | null) {
  const s = getQuestPlayerState();
  s.equippedBadgeId = s.equippedBadgeId === badgeId ? null : badgeId;
  return saveQuestPlayerState(s);
}

export function getQuestLiveMetrics(xpOverride?: number): Record<QuestDefinition['metric'], number> {
  if (typeof window === 'undefined') {
    return { lessons: 0, xp: 0, chests: 0, outfits: 0, friends: 0, battles: 0, cups: 0, quests: 0 };
  }
  const qs = getQuestPlayerState(xpOverride);
  const raw = readRawPreQuestSnapshot(xpOverride, qs.battlesPlayed, qs.friendsAdded);
  const base = qs.baseline || {};

  return {
    lessons: Math.max(0, raw.lessons - Number(base.lessons || 0)),
    xp: Math.max(0, raw.xp - Number(base.xp || 0)),
    chests: Math.max(0, raw.chests - Number(base.chests || 0)),
    outfits: Math.max(0, raw.outfits - Number(base.outfits || 0)),
    friends: Math.max(0, raw.friends - Number(base.friends || 0)),
    battles: Math.max(0, raw.battles - Number(base.battles || 0)),
    cups: Math.max(0, raw.cups - Number(base.cups || 0)),
    quests: qs.claimedQuestIds.length,
  };
}
