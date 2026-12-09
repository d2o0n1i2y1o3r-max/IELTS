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
  pattern?: 'atlas' | 'zardozi' | 'chust' | 'beqasam' | 'plain' | 'jujutsu';
  collection?: 'everyday' | 'uzbek' | 'jujutsu';
  animeTheme?: string;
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
    collection: 'everyday',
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
    collection: 'everyday',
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
    collection: 'everyday',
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
    collection: 'everyday',
  },
];

// 1) 10 Uzbek Regional Sets (Excluding Andijon & Surxondaryo): each has 1 fullSkin + 1 head + 1 top + 1 bottom + 1 shoes
(function buildTenUzbekRegionOutfits() {
  const uzbekRegions: Array<{
    slug: string;
    region: string;
    title: string;
    headName: string;
    topName: string;
    bottomName: string;
    shoesName: string;
    rarity: OutfitRarity;
    xpCost: number;
    p: string;
    s: string;
    a: string;
    pat: 'atlas' | 'zardozi' | 'chust' | 'beqasam';
  }> = [
    {
      slug: 'toshkent',
      region: 'Toshkent',
      title: 'Toshkent Zardo‘zi To‘plami',
      headName: 'Toshkent Oltin Do‘ppisi',
      topName: 'Toshkent Zardo‘zi To‘ni',
      bottomName: 'Toshkent Qora-Zar Shimi',
      shoesName: 'Toshkent Oltin Mahsisi',
      rarity: 'rare',
      xpCost: 550,
      p: '#1E3A8A',
      s: '#F59E0B',
      a: '#FDE047',
      pat: 'zardozi',
    },
    {
      slug: 'samarqand',
      region: 'Samarqand',
      title: 'Samarqand Registon Feruza To‘plami',
      headName: 'Samarqand Oq Salla',
      topName: 'Registon Feruza Choponi',
      bottomName: 'Samarqand Feruza Shimi',
      shoesName: 'Registon Naqshli Mahsi',
      rarity: 'epic',
      xpCost: 1400,
      p: '#0F766E',
      s: '#FBBF24',
      a: '#38BDF8',
      pat: 'zardozi',
    },
    {
      slug: 'buxoro',
      region: 'Buxoro',
      title: 'Buxoro Ark Shohona To‘plami',
      headName: 'Buxoro Zardo‘zi Do‘ppisi',
      topName: 'Buxoro Shohona Choponi',
      bottomName: 'Buxoro Baxmal Shimi',
      shoesName: 'Buxoro Zardo‘zi Etigi',
      rarity: 'mythic',
      xpCost: 2200,
      p: '#7C2D12',
      s: '#FACC15',
      a: '#FEF08A',
      pat: 'zardozi',
    },
    {
      slug: 'xorazm',
      region: 'Xorazm',
      title: 'Xorazm Xiva Chugurma To‘plami',
      headName: 'Xorazm Oq-Qora Chugurmasi',
      topName: 'Xiva Yo‘l-Yo‘l Doni',
      bottomName: 'Xorazm Qulay Ishtoni',
      shoesName: 'Xiva Charm Etigi',
      rarity: 'super-rare',
      xpCost: 950,
      p: '#78350F',
      s: '#F59E0B',
      a: '#FDE68A',
      pat: 'beqasam',
    },
    {
      slug: 'fargona',
      region: 'Farg‘ona',
      title: 'Farg‘ona Marg‘ilon Xon-Atlas To‘plami',
      headName: 'Marg‘ilon Atlas Do‘ppisi',
      topName: 'Marg‘ilon Xon-Atlas Ko‘ylagi',
      bottomName: 'Farg‘ona Ipak Shimi',
      shoesName: 'Qo‘qon Naqshli Kovushi',
      rarity: 'rare',
      xpCost: 600,
      p: '#DB2777',
      s: '#FACC15',
      a: '#22D3EE',
      pat: 'atlas',
    },
    {
      slug: 'namangan',
      region: 'Namangan',
      title: 'Namangan Chust Do‘ppi & Yaktak To‘plami',
      headName: 'Chust Qalampir Do‘ppisi',
      topName: 'Namangan Oq Yaktak',
      bottomName: 'Chust Milliy Ishtoni',
      shoesName: 'Namangan Qora Mahsisi',
      rarity: 'rare',
      xpCost: 500,
      p: '#0F172A',
      s: '#FFFFFF',
      a: '#CBD5E1',
      pat: 'chust',
    },
    {
      slug: 'qashqadaryo',
      region: 'Qashqadaryo',
      title: 'Qashqadaryo Shahrisabz Iroqi To‘plami',
      headName: 'Shahrisabz Iroqi Do‘ppisi',
      topName: 'Qashqadaryo Anor Adrasi',
      bottomName: 'Shahrisabz Naqshli Shimi',
      shoesName: 'Qashqadaryo Charm Kovushi',
      rarity: 'super-rare',
      xpCost: 1050,
      p: '#991B1B',
      s: '#FBBF24',
      a: '#FCA5A5',
      pat: 'atlas',
    },
    {
      slug: 'navoiy',
      region: 'Navoiy',
      title: 'Navoiy Nurota Kumush-Zar To‘plami',
      headName: 'Nurota Kashtali Telpagi',
      topName: 'Navoiy Binafsha To‘ni',
      bottomName: 'Nurota Kumush Shimi',
      shoesName: 'Navoiy Naqshli Etigi',
      rarity: 'epic',
      xpCost: 1500,
      p: '#4C1D95',
      s: '#F472B6',
      a: '#38BDF8',
      pat: 'zardozi',
    },
    {
      slug: 'jizzax',
      region: 'Jizzax',
      title: 'Jizzax Zomin Zumrad To‘plami',
      headName: 'Zomin Yashil Do‘ppisi',
      topName: 'Jizzax Zumrad Choponi',
      bottomName: 'Zomin Baxmal Shimi',
      shoesName: 'Jizzax Tog‘ Mahsisi',
      rarity: 'rare',
      xpCost: 650,
      p: '#065F46',
      s: '#FDE047',
      a: '#A7F3D0',
      pat: 'beqasam',
    },
    {
      slug: 'sirdaryo',
      region: 'Sirdaryo',
      title: 'Sirdaryo Guliston Beqasam To‘plami',
      headName: 'Guliston Ipak Do‘ppisi',
      topName: 'Sirdaryo Ko‘k Beqasami',
      bottomName: 'Guliston Ipak Shimi',
      shoesName: 'Sirdaryo Oq-Ko‘k Kovushi',
      rarity: 'super-rare',
      xpCost: 900,
      p: '#312E81',
      s: '#EC4899',
      a: '#FACC15',
      pat: 'beqasam',
    },
  ];

  for (const r of uzbekRegions) {
    const pcs = RARITY_PIECES[r.rarity];
    const hId = `uz-head-${r.slug}`;
    const tId = `uz-top-${r.slug}`;
    const bId = `uz-bottom-${r.slug}`;
    const sId = `uz-shoes-${r.slug}`;

    OUTFIT_CATALOG.push(
      {
        id: `uz-skin-${r.slug}`,
        name: r.title,
        slot: 'fullSkin',
        rarity: r.rarity,
        xpCost: r.xpCost,
        requiredPieces: pcs,
        description: `${r.region} viloyati an’anaviy to‘liq milliy libosi (boshidan oyog‘igacha).`,
        primaryColor: r.p,
        secondaryColor: r.s,
        accentColor: r.a,
        pattern: r.pat,
        collection: 'uzbek',
        includes: { head: hId, top: tId, bottom: bId, shoes: sId },
      },
      {
        id: hId,
        name: r.headName,
        slot: 'head',
        rarity: r.rarity,
        xpCost: Math.round(r.xpCost * 0.3),
        requiredPieces: pcs,
        description: `${r.region} viloyati milliy bosh kiyimi.`,
        primaryColor: r.p,
        secondaryColor: r.s,
        accentColor: r.a,
        pattern: r.pat,
        collection: 'uzbek',
      },
      {
        id: tId,
        name: r.topName,
        slot: 'top',
        rarity: r.rarity,
        xpCost: Math.round(r.xpCost * 0.45),
        requiredPieces: pcs,
        description: `${r.region} viloyati milliy ustki kiyimi.`,
        primaryColor: r.p,
        secondaryColor: r.s,
        accentColor: r.a,
        pattern: r.pat,
        collection: 'uzbek',
      },
      {
        id: bId,
        name: r.bottomName,
        slot: 'bottom',
        rarity: r.rarity,
        xpCost: Math.round(r.xpCost * 0.25),
        requiredPieces: pcs,
        description: `${r.region} viloyati milliy shimi.`,
        primaryColor: r.p,
        secondaryColor: r.s,
        accentColor: r.a,
        pattern: r.pat,
        collection: 'uzbek',
      },
      {
        id: sId,
        name: r.shoesName,
        slot: 'shoes',
        rarity: r.rarity,
        xpCost: Math.round(r.xpCost * 0.22),
        requiredPieces: pcs,
        description: `${r.region} viloyati milliy oyoq kiyimi.`,
        primaryColor: r.p,
        secondaryColor: r.s,
        accentColor: r.a,
        pattern: r.pat,
        collection: 'uzbek',
      }
    );
  }
})();

// 2) Jodugarlar Jangi (Jujutsu Kaisen) Full Collection (Head -> Shoes + Full Skins)
(function buildJujutsuKaisenOutfits() {
  const jjkCharacters: Array<{
    slug: string;
    name: string;
    skinDesc: string;
    headName: string;
    topName: string;
    bottomName: string;
    shoesName: string;
    rarity: OutfitRarity;
    xpCost: number;
    p: string;
    s: string;
    a: string;
  }> = [
    {
      slug: 'gojo',
      name: 'Gojo Satoru (Cheksizlik Ustoz)',
      skinDesc: 'Oq soch, qora ko‘z bog‘ich va to‘q ko‘k Jujutsu ustoz formasi.',
      headName: 'Gojo Qora Bog‘ichi & Oq Sochi',
      topName: 'Gojo Oliy Jujutsu Kurtkasi',
      bottomName: 'Gojo To‘q Ko‘k Shimi',
      shoesName: 'Gojo Qora Klassik Tuflisi',
      rarity: 'mythic',
      xpCost: 2800,
      p: '#0F172A',
      s: '#38BDF8',
      a: '#F8FAFC',
    },
    {
      slug: 'sukuna',
      name: 'Ryomen Sukuna (La’natlar Qiroli)',
      skinDesc: 'Sukuna yuz muhrlari, qadimiy oq-qora kimono va qizil belbog‘.',
      headName: 'Sukuna Muhrlari & Qizil Sochi',
      topName: 'Sukuna Qirollik Kimonosi',
      bottomName: 'Sukuna Qora Hakama Shimi',
      shoesName: 'Sukuna Yog‘och Geta Shippagi',
      rarity: 'mythic',
      xpCost: 3000,
      p: '#F8FAFC',
      s: '#DC2626',
      a: '#0F172A',
    },
    {
      slug: 'itadori',
      name: 'Yuji Itadori (Tokio Jujutsu)',
      skinDesc: 'Pushti tik soch, qizil kapyushonli qora Jujutsu forma va qizil krossovka.',
      headName: 'Itadori Pushti Sochi',
      topName: 'Itadori Qizil Kapyushon Formasi',
      bottomName: 'Itadori Qora Jujutsu Shimi',
      shoesName: 'Itadori Qizil Sport Krossovkasi',
      rarity: 'rare',
      xpCost: 700,
      p: '#1E293B',
      s: '#EF4444',
      a: '#F472B6',
    },
    {
      slug: 'megumi',
      name: 'Megumi Fushiguro (O‘n Soya)',
      skinDesc: 'Tik qora soch va to‘q ko‘k-yashil Tokio Jujutsu maktab formasi.',
      headName: 'Megumi Tik Qora Sochi',
      topName: 'Megumi O‘n Soya Formasi',
      bottomName: 'Megumi Jujutsu Shimi',
      shoesName: 'Megumi Qora Jangovar Etigi',
      rarity: 'super-rare',
      xpCost: 1100,
      p: '#1E3A8A',
      s: '#0F172A',
      a: '#38BDF8',
    },
    {
      slug: 'nobara',
      name: 'Nobara Kugisaki',
      skinDesc: 'Kashtan soch, Jujutsu forma va jigarrang etik to‘plami.',
      headName: 'Nobara Kashtan Sochi',
      topName: 'Nobara Jujutsu Kurtkasi',
      bottomName: 'Nobara Ko‘k Yubka-Shimi',
      shoesName: 'Nobara Jigarrang Etigi',
      rarity: 'rare',
      xpCost: 750,
      p: '#1E293B',
      s: '#F59E0B',
      a: '#FB7185',
    },
    {
      slug: 'yuta',
      name: 'Yuta Okkotsu (Maxsus Daraja)',
      skinDesc: 'Oq Jujutsu kurtkasi, qora shim va qora tufli.',
      headName: 'Yuta Qora Sochi',
      topName: 'Yuta Oq Maxsus Daraja Kurtkasi',
      bottomName: 'Yuta Qora Shimi',
      shoesName: 'Yuta Qora Tuflisi',
      rarity: 'epic',
      xpCost: 1750,
      p: '#F1F5F9',
      s: '#0F172A',
      a: '#6366F1',
    },
    {
      slug: 'toji',
      name: 'Toji Fushiguro (Jismoniy Chegara)',
      skinDesc: 'Qora yopishgan futbolka, keng kulrang shalvar va qora shippak.',
      headName: 'Toji Qora Soch & Chandig‘i',
      topName: 'Toji Qora Jangchi Ko‘ylagi',
      bottomName: 'Toji Keng Kulrang Shalvari',
      shoesName: 'Toji Qora Shippagi',
      rarity: 'epic',
      xpCost: 1850,
      p: '#0F172A',
      s: '#CBD5E1',
      a: '#94A3B8',
    },
    {
      slug: 'nanami',
      name: 'Kento Nanami (7:3 Nisbat)',
      skinDesc: 'Yashil ko‘zoynak, sariq kostyum va nuqtali galstuk.',
      headName: 'Nanami Sariq Soch & Ko‘zoynagi',
      topName: 'Nanami Bej Kostyum & Galstugi',
      bottomName: 'Nanami Klassik Shimi',
      shoesName: 'Nanami Jigarrang Tuflisi',
      rarity: 'super-rare',
      xpCost: 1200,
      p: '#D6B88D',
      s: '#22C55E',
      a: '#FACC15',
    },
    {
      slug: 'geto',
      name: 'Suguru Geto (Rohib Ridosi)',
      skinDesc: 'Uzun qora soch va oltin-binafsha Kesa-goromo ridosi.',
      headName: 'Geto Uzun Sochi',
      topName: 'Geto Oltin-Binafsha Ridosi',
      bottomName: 'Geto Keng Hakama Shimi',
      shoesName: 'Geto Oq Paypoq & Geta',
      rarity: 'epic',
      xpCost: 1900,
      p: '#312E81',
      s: '#FACC15',
      a: '#A855F7',
    },
    {
      slug: 'maki',
      name: 'Maki Zenin (Jangovar Ko‘zoynak)',
      skinDesc: 'Yashil soch, qora-binafsha jangovar ko‘zoynak va Jujutsu formasi.',
      headName: 'Maki Ko‘zoynagi & Yashil Sochi',
      topName: 'Maki Yashil-Qora Formasi',
      bottomName: 'Maki Qora Jang Shimi',
      shoesName: 'Maki Qora Etigi',
      rarity: 'super-rare',
      xpCost: 1150,
      p: '#065F46',
      s: '#A855F7',
      a: '#34D399',
    },
    {
      slug: 'todo',
      name: 'Aoi Todo (Kioto Kuchli)',
      skinDesc: 'Kioto Jujutsu maktabi shiddatli jangchi kiyimi.',
      headName: 'Todo Jangovar Soch Bog‘ichi',
      topName: 'Todo Qora-Oq Kamzuli',
      bottomName: 'Todo Keng Kulrang Shimi',
      shoesName: 'Todo Qora Krossovkasi',
      rarity: 'rare',
      xpCost: 800,
      p: '#334155',
      s: '#F8FAFC',
      a: '#F97316',
    },
    {
      slug: 'choso',
      name: 'Choso (Qon Manipulyatori)',
      skinDesc: 'Ikki bog‘lam soch, yuz chizig‘i va binafsha sharfli kimono.',
      headName: 'Choso Sochi & Yuz Chizig‘i',
      topName: 'Choso Binafsha-Oq Libosi',
      bottomName: 'Choso Qora Hakamasi',
      shoesName: 'Choso Oq-Qora Etigi',
      rarity: 'epic',
      xpCost: 1700,
      p: '#581C87',
      s: '#E2E8F0',
      a: '#EF4444',
    },
    {
      slug: 'hakari',
      name: 'Kinji Hakari (Omad Ustasi)',
      skinDesc: 'Oltin-oq pidjak, ochiq ko‘ylak va zamonaviy Jujutsu uslubi.',
      headName: 'Hakari Oltin Sochi',
      topName: 'Hakari Oq-Oltin Pidjagi',
      bottomName: 'Hakari Keng Qora Shimi',
      shoesName: 'Hakari Oq Krossovkasi',
      rarity: 'mythic',
      xpCost: 2600,
      p: '#F8FAFC',
      s: '#EAB308',
      a: '#22C55E',
    },
    {
      slug: 'inumaki',
      name: 'Toge Inumaki (La’natli Nutq)',
      skinDesc: 'Og‘iz yopuvchi baland yoqali Jujutsu formasi.',
      headName: 'Inumaki Baland Yoqa & Kumush Sochi',
      topName: 'Inumaki Niqobli Jujutsu Formasi',
      bottomName: 'Inumaki Qora Shimi',
      shoesName: 'Inumaki Qora Krossovkasi',
      rarity: 'super-rare',
      xpCost: 1250,
      p: '#1E293B',
      s: '#94A3B8',
      a: '#E2E8F0',
    },
  ];

  for (const ch of jjkCharacters) {
    const pcs = RARITY_PIECES[ch.rarity];
    const theme = `jjk-${ch.slug}`;
    const hId = `jjk-head-${ch.slug}`;
    const tId = `jjk-top-${ch.slug}`;
    const bId = `jjk-bottom-${ch.slug}`;
    const sId = `jjk-shoes-${ch.slug}`;

    OUTFIT_CATALOG.push(
      {
        id: `jjk-skin-${ch.slug}`,
        name: ch.name,
        slot: 'fullSkin',
        rarity: ch.rarity,
        xpCost: ch.xpCost,
        requiredPieces: pcs,
        description: `Jodugarlar jangi to‘plami: ${ch.skinDesc}`,
        primaryColor: ch.p,
        secondaryColor: ch.s,
        accentColor: ch.a,
        pattern: 'jujutsu',
        collection: 'jujutsu',
        animeTheme: theme,
        includes: { head: hId, top: tId, bottom: bId, shoes: sId },
      },
      {
        id: hId,
        name: ch.headName,
        slot: 'head',
        rarity: ch.rarity,
        xpCost: Math.round(ch.xpCost * 0.3),
        requiredPieces: pcs,
        description: `Jodugarlar jangi bosh kiyim / uslubi.`,
        primaryColor: ch.p,
        secondaryColor: ch.s,
        accentColor: ch.a,
        pattern: 'jujutsu',
        collection: 'jujutsu',
        animeTheme: theme,
      },
      {
        id: tId,
        name: ch.topName,
        slot: 'top',
        rarity: ch.rarity,
        xpCost: Math.round(ch.xpCost * 0.45),
        requiredPieces: pcs,
        description: `Jodugarlar jangi ustki kiyimi.`,
        primaryColor: ch.p,
        secondaryColor: ch.s,
        accentColor: ch.a,
        pattern: 'jujutsu',
        collection: 'jujutsu',
        animeTheme: theme,
      },
      {
        id: bId,
        name: ch.bottomName,
        slot: 'bottom',
        rarity: ch.rarity,
        xpCost: Math.round(ch.xpCost * 0.25),
        requiredPieces: pcs,
        description: `Jodugarlar jangi shimi.`,
        primaryColor: ch.p,
        secondaryColor: ch.s,
        accentColor: ch.a,
        pattern: 'jujutsu',
        collection: 'jujutsu',
        animeTheme: theme,
      },
      {
        id: sId,
        name: ch.shoesName,
        slot: 'shoes',
        rarity: ch.rarity,
        xpCost: Math.round(ch.xpCost * 0.22),
        requiredPieces: pcs,
        description: `Jodugarlar jangi poyabzali.`,
        primaryColor: ch.p,
        secondaryColor: ch.s,
        accentColor: ch.a,
        pattern: 'jujutsu',
        collection: 'jujutsu',
        animeTheme: theme,
      }
    );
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

const USER_BUCKET_KEYS = [
  'ielts_learn_progress',
  'ielts_wardrobe_state',
  'ielts_quests_badges_state',
  'ielts_energy_state',
  'ielts_seen_exercises',
] as const;

export function switchActiveUserStorage(newUserId: string | null, isAdmin = false): void {
  if (typeof window === 'undefined') return;
  try {
    const prevId = localStorage.getItem('ielts_active_bucket_user_id');
    const cleanNewId = newUserId ? String(newUserId).trim() : null;

    // 1. Snapshot current active user's gamification data into their own bucket
    if (prevId && prevId !== cleanNewId) {
      const snapshot: Record<string, string | null> = {};
      for (const k of USER_BUCKET_KEYS) {
        snapshot[k] = localStorage.getItem(k);
      }
      localStorage.setItem(`ielts_bucket_${prevId}`, JSON.stringify(snapshot));
    }

    // 2. Always enforce admin session state for the target account
    if (!isAdmin) {
      localStorage.removeItem('ieltsprep_admin_session');
    }

    // 3. If switching to a different user (or logging out), swap in the target user's bucket (or clean slate)
    if (prevId !== cleanNewId) {
      for (const k of USER_BUCKET_KEYS) {
        localStorage.removeItem(k);
      }
      if (cleanNewId) {
        const rawBucket = localStorage.getItem(`ielts_bucket_${cleanNewId}`);
        if (rawBucket) {
          const parsed = JSON.parse(rawBucket) as Record<string, string | null>;
          for (const k of USER_BUCKET_KEYS) {
            if (typeof parsed[k] === 'string') {
              localStorage.setItem(k, parsed[k] as string);
            }
          }
        }
        localStorage.setItem('ielts_active_bucket_user_id', cleanNewId);
      } else {
        localStorage.removeItem('ielts_active_bucket_user_id');
      }

      window.dispatchEvent(new Event('ielts_wardrobe_changed'));
      window.dispatchEvent(new Event('ielts_badges_changed'));
      window.dispatchEvent(new Event('ielts_energy_changed'));
    }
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

// ─── Quests & Icons (50 Challenging Quests & 50 Matching Icons from Common -> Divine) ───
const HARD_FIFTY_SPEC: Array<{
  id: string;
  title: string;
  metric: QuestDefinition['metric'];
  target: number;
  rewardXp: number;
  badgeId: string;
  badgeName: string;
  emoji: string;
  rarity: CupRarity;
}> = [
  // Common (6)
  { id: 'q-c1', title: 'Qattiq Boshlanish: 10 Dars', metric: 'lessons', target: 10, rewardXp: 60, badgeId: 'badge-target', badgeName: 'Nishonchi', emoji: '🎯', rarity: 'common' },
  { id: 'q-c2', title: 'Ilk Energiya: 500 XP', metric: 'xp', target: 500, rewardXp: 60, badgeId: 'badge-spark', badgeName: 'Chaqmoq', emoji: '⚡', rarity: 'common' },
  { id: 'q-c3', title: 'Sandiq Ovchisi: 5 Sandiq', metric: 'chests', target: 5, rewardXp: 70, badgeId: 'badge-c3', badgeName: 'Oltin Qulf', emoji: '🗝️', rarity: 'common' },
  { id: 'q-c4', title: 'Garderob Boshlanishi: 6 Kiyim', metric: 'outfits', target: 6, rewardXp: 70, badgeId: 'badge-c4', badgeName: 'Do‘ppi', emoji: '🧢', rarity: 'common' },
  { id: 'q-c5', title: 'Jamoa Yig‘ish: 4 Do‘st', metric: 'friends', target: 4, rewardXp: 75, badgeId: 'badge-c5', badgeName: 'Hamkor', emoji: '🤝', rarity: 'common' },
  { id: 'q-c6', title: 'Sabr Sinovi: 20 ta Dars', metric: 'lessons', target: 20, rewardXp: 90, badgeId: 'badge-c6', badgeName: 'Qalam', emoji: '✏️', rarity: 'common' },
  // Uncommon (6)
  { id: 'q-u1', title: 'Bilim Mash’alasi: 1 500 XP', metric: 'xp', target: 1500, rewardXp: 110, badgeId: 'badge-u1', badgeName: 'Chiroq', emoji: '🕯️', rarity: 'uncommon' },
  { id: 'q-u2', title: 'Arena Jangchisi: 5 Battle', metric: 'battles', target: 5, rewardXp: 120, badgeId: 'badge-u2', badgeName: 'Nayza', emoji: '🔱', rarity: 'uncommon' },
  { id: 'q-u3', title: 'Chidamli O‘quvchi: 35 Dars', metric: 'lessons', target: 35, rewardXp: 130, badgeId: 'badge-notebook', badgeName: 'Oltin Qayd', emoji: '📓', rarity: 'uncommon' },
  { id: 'q-u4', title: 'Xazina Izlovchi: 10 Sandiq', metric: 'chests', target: 10, rewardXp: 140, badgeId: 'badge-u4', badgeName: 'Kompas', emoji: '🧭', rarity: 'uncommon' },
  { id: 'q-u5', title: 'Libos Ustasi: 12 ta Kiyim', metric: 'outfits', target: 12, rewardXp: 140, badgeId: 'badge-silk', badgeName: 'Ipak Ustasi', emoji: '🧵', rarity: 'uncommon' },
  { id: 'q-u6', title: 'Tinimsiz Mehnat: 3 000 XP', metric: 'xp', target: 3000, rewardXp: 160, badgeId: 'badge-u6', badgeName: 'Yashil Yaproq', emoji: '🌿', rarity: 'uncommon' },
  // Rare (7)
  { id: 'q-r1', title: 'Vazifa Ustasi: 8 Zadaniya', metric: 'quests', target: 8, rewardXp: 180, badgeId: 'badge-r1', badgeName: 'Zehn', emoji: '💡', rarity: 'rare' },
  { id: 'q-r2', title: 'Ellik Besh Qadam: 55 Dars', metric: 'lessons', target: 55, rewardXp: 200, badgeId: 'badge-r2', badgeName: 'Kristall', emoji: '💠', rarity: 'rare' },
  { id: 'q-r3', title: 'Yuqori Marra: 6 000 XP', metric: 'xp', target: 6000, rewardXp: 220, badgeId: 'badge-gem', badgeName: 'Gavhar', emoji: '💎', rarity: 'rare' },
  { id: 'q-r4', title: 'Jangovor Qilich: 12 Battle', metric: 'battles', target: 12, rewardXp: 230, badgeId: 'badge-sword', badgeName: 'Jangchi', emoji: '⚔️', rarity: 'rare' },
  { id: 'q-r5', title: 'Katta Jamoa: 8 Do‘st', metric: 'friends', target: 8, rewardXp: 220, badgeId: 'badge-friend', badgeName: 'Hamroh', emoji: '🛡️', rarity: 'rare' },
  { id: 'q-r6', title: 'Uch Kubok Sohibi: 3 Kubok', metric: 'cups', target: 3, rewardXp: 250, badgeId: 'badge-r6', badgeName: 'Ilk Daraxt', emoji: '🌳', rarity: 'rare' },
  { id: 'q-r7', title: 'O‘n Besh Sandiq: 15 Sandiq', metric: 'chests', target: 15, rewardXp: 240, badgeId: 'badge-r7', badgeName: 'Feruza', emoji: '🌊', rarity: 'rare' },
  // Super Rare (7)
  { id: 'q-sr1', title: 'Temir Iroda: 80 ta Dars', metric: 'lessons', target: 80, rewardXp: 280, badgeId: 'badge-sr1', badgeName: 'Qalqon', emoji: '🔰', rarity: 'super-rare' },
  { id: 'q-sr2', title: 'Kuchli Oqim: 12 000 XP', metric: 'xp', target: 12000, rewardXp: 300, badgeId: 'badge-fire', badgeName: 'Alanga', emoji: '🔥', rarity: 'super-rare' },
  { id: 'q-sr3', title: 'Boy Kolleksiya: 20 Kiyim', metric: 'outfits', target: 20, rewardXp: 310, badgeId: 'badge-sr3', badgeName: 'Xon-Atlas', emoji: '👘', rarity: 'super-rare' },
  { id: 'q-sr4', title: 'Yengilmas Sarkarda: 20 Battle', metric: 'battles', target: 20, rewardXp: 330, badgeId: 'badge-sr4', badgeName: 'Arslon', emoji: '🦁', rarity: 'super-rare' },
  { id: 'q-sr5', title: 'Olti Kubok: 6 ta Kubok', metric: 'cups', target: 6, rewardXp: 350, badgeId: 'badge-sr5', badgeName: 'Bambuk', emoji: '🎋', rarity: 'super-rare' },
  { id: 'q-sr6', title: 'Yigirma Ikki Sandiq: 22 Sandiq', metric: 'chests', target: 22, rewardXp: 340, badgeId: 'badge-sr6', badgeName: 'Dovul', emoji: '🌪️', rarity: 'super-rare' },
  { id: 'q-sr7', title: 'O‘n Sakkiz Zadaniya', metric: 'quests', target: 18, rewardXp: 370, badgeId: 'badge-sr7', badgeName: 'Burgut', emoji: '🦅', rarity: 'super-rare' },
  // Epic (7)
  { id: 'q-e1', title: 'Buyuk Alloma: 115 ta Dars', metric: 'lessons', target: 115, rewardXp: 420, badgeId: 'badge-owl', badgeName: 'Alloma', emoji: '🦉', rarity: 'epic' },
  { id: 'q-e2', title: 'Yigirma Ikki Ming: 22 000 XP', metric: 'xp', target: 22000, rewardXp: 450, badgeId: 'badge-eagle', badgeName: 'Lochin', emoji: '🪶', rarity: 'epic' },
  { id: 'q-e3', title: 'O‘n To‘rt Do‘st: 14 Do‘st', metric: 'friends', target: 14, rewardXp: 440, badgeId: 'badge-e3', badgeName: 'Yulduzlar', emoji: '✨', rarity: 'epic' },
  { id: 'q-e4', title: 'O‘n Kubok Sohibi: 10 Kubok', metric: 'cups', target: 10, rewardXp: 480, badgeId: 'badge-e4', badgeName: 'Rasadxona', emoji: '🔭', rarity: 'epic' },
  { id: 'q-e5', title: 'Epik Garderob: 32 ta Kiyim', metric: 'outfits', target: 32, rewardXp: 480, badgeId: 'badge-tailor', badgeName: 'Zardo‘z', emoji: '🎭', rarity: 'epic' },
  { id: 'q-e6', title: 'O‘ttiz Ikki Jangi: 32 Battle', metric: 'battles', target: 32, rewardXp: 520, badgeId: 'badge-e6', badgeName: 'Ametist', emoji: '🔮', rarity: 'epic' },
  { id: 'q-e7', title: 'O‘ttiz Besh Ming: 35 000 XP', metric: 'xp', target: 35000, rewardXp: 560, badgeId: 'badge-e7', badgeName: 'Hilol Oy', emoji: '🌙', rarity: 'epic' },
  // Mythic (6)
  { id: 'q-m1', title: 'Mifik Ustoz: 160 Dars', metric: 'lessons', target: 160, rewardXp: 620, badgeId: 'badge-castle', badgeName: 'Qal’a', emoji: '🏰', rarity: 'mythic' },
  { id: 'q-m2', title: 'O‘ttiz Ikki Sandiq: 32 Sandiq', metric: 'chests', target: 32, rewardXp: 650, badgeId: 'badge-m2', badgeName: 'Vulqon', emoji: '🌋', rarity: 'mythic' },
  { id: 'q-m3', title: 'Mifik Jang: 50 ta Battle', metric: 'battles', target: 50, rewardXp: 700, badgeId: 'badge-shield-gold', badgeName: 'Sarkarda', emoji: '☄️', rarity: 'mythic' },
  { id: 'q-m4', title: 'O‘n Olti Kubok: 16 Kubok', metric: 'cups', target: 16, rewardXp: 750, badgeId: 'badge-trophy', badgeName: 'G‘olib', emoji: '🏆', rarity: 'mythic' },
  { id: 'q-m5', title: 'Ellik Besh Ming: 55 000 XP', metric: 'xp', target: 55000, rewardXp: 800, badgeId: 'badge-m5', badgeName: 'Feniks', emoji: '🐦‍🔥', rarity: 'mythic' },
  { id: 'q-m6', title: 'O‘ttiz Ikki Zadaniya', metric: 'quests', target: 32, rewardXp: 850, badgeId: 'badge-m6', badgeName: 'Yoqut', emoji: '❤️‍🔥', rarity: 'mythic' },
  // Legendary (6)
  { id: 'q-l1', title: 'Afsonaviy Ustoz: 220 Dars', metric: 'lessons', target: 220, rewardXp: 950, badgeId: 'badge-l1', badgeName: 'Imperator', emoji: '🎖️', rarity: 'legendary' },
  { id: 'q-l2', title: 'Ellikta Libos: 50 Kiyim', metric: 'outfits', target: 50, rewardXp: 980, badgeId: 'badge-l2', badgeName: 'Zafar', emoji: '🥇', rarity: 'legendary' },
  { id: 'q-l3', title: 'Sakson Besh Ming: 85 000 XP', metric: 'xp', target: 85000, rewardXp: 1050, badgeId: 'badge-dragon', badgeName: 'Afsona', emoji: '🐉', rarity: 'legendary' },
  { id: 'q-l4', title: 'Yigirma To‘rt Kubok', metric: 'cups', target: 24, rewardXp: 1100, badgeId: 'badge-crown-leg', badgeName: 'Sulton Toji', emoji: '🌞', rarity: 'legendary' },
  { id: 'q-l5', title: 'Yetmish Besh Battle', metric: 'battles', target: 75, rewardXp: 1150, badgeId: 'badge-l5', badgeName: 'Oltin Qanot', emoji: '🦚', rarity: 'legendary' },
  { id: 'q-l6', title: 'Qirq Ikki Zadaniya', metric: 'quests', target: 42, rewardXp: 1250, badgeId: 'badge-l6', badgeName: 'Quyosh', emoji: '☀️', rarity: 'legendary' },
  // Divine (5)
  { id: 'q-d1', title: 'Mutlaq Master: 300 Dars', metric: 'lessons', target: 300, rewardXp: 1400, badgeId: 'badge-d1', badgeName: 'Farishta', emoji: '🪽', rarity: 'divine' },
  { id: 'q-d2', title: 'Ellik Sandiq Ustasi', metric: 'chests', target: 50, rewardXp: 1500, badgeId: 'badge-d2', badgeName: 'Galaktika', emoji: '🌌', rarity: 'divine' },
  { id: 'q-d3', title: 'Ilohiy 150 000 XP!', metric: 'xp', target: 150000, rewardXp: 1800, badgeId: 'badge-d3', badgeName: 'Koinot', emoji: '🌠', rarity: 'divine' },
  { id: 'q-d4', title: 'Barcha 30 Kubok Sohibi', metric: 'cups', target: 30, rewardXp: 2000, badgeId: 'badge-divine', badgeName: 'Ilohiy Nur', emoji: '🌟', rarity: 'divine' },
  { id: 'q-d5', title: 'Oliy Cho‘qqi: 49 Zadaniya', metric: 'quests', target: 49, rewardXp: 2500, badgeId: 'badge-divine-phoenix', badgeName: 'Ilohiy Simurg‘', emoji: '👑', rarity: 'divine' },
];

function buildHardQuestDesc(metric: QuestDefinition['metric'], target: number): string {
  switch (metric) {
    case 'lessons': return `${target.toLocaleString()} ta dars/mashqni muvaffaqiyatli yakunlang.`;
    case 'xp': return `Jami ${target.toLocaleString()} XP to‘plang.`;
    case 'chests': return `${target.toLocaleString()} ta sehrli sandiqni oching.`;
    case 'outfits': return `Garderobdan ${target.toLocaleString()} ta kiyim yoki skin oching.`;
    case 'friends': return `${target.toLocaleString()} ta do‘st qo‘shing.`;
    case 'battles': return `Do‘stlar bilan ${target.toLocaleString()} ta Battle o‘tkazing.`;
    case 'cups': return `Kamida ${target.toLocaleString()} ta Kubokni yuting.`;
    case 'quests': return `${target.toLocaleString()} ta qiyin zadaniyani bajaring.`;
  }
}

export const ALL_BADGE_ICONS: BadgeIconItem[] = HARD_FIFTY_SPEC.map((item) => ({
  id: item.badgeId,
  name: item.badgeName,
  emoji: item.emoji,
  rarity: item.rarity,
  xpCost: BADGE_XP_COST_BY_RARITY[item.rarity],
  description: `${CUP_TIER_META[item.rarity].label} darajadagi maxsus ikonka (${item.title}).`,
}));

export const QUEST_CATALOG: QuestDefinition[] = HARD_FIFTY_SPEC.map((item, idx) => ({
  id: item.id,
  title: item.title,
  description: buildHardQuestDesc(item.metric, item.target),
  metric: item.metric,
  target: item.target,
  rewardXp: item.rewardXp,
  rewardBadge: ALL_BADGE_ICONS[idx],
}));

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
