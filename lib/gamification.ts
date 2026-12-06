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

// 30 Cups — every 3,000 XP wins one cup!
export const TOTAL_CUPS = 30;
export const XP_PER_CUP = 3000;

export function getCupsProgress(xp: number) {
  const safeXp = Math.max(0, xp || 0);
  const wonCount = Math.min(TOTAL_CUPS, Math.floor(safeXp / XP_PER_CUP));
  const currentCupXp = safeXp % XP_PER_CUP;
  const percent = wonCount >= TOTAL_CUPS ? 100 : Math.floor((currentCupXp / XP_PER_CUP) * 100);
  return { wonCount, totalCups: TOTAL_CUPS, xpPerCup: XP_PER_CUP, currentCupXp, percent };
}

// ─── Energy State (LocalStorage Sync) ───
const ENERGY_KEY = 'ielts_energy_state';
const WARDROBE_KEY = 'ielts_wardrobe_state';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getEnergyState(userPlan?: string): EnergyState & { isUnlimited: boolean; daysLeft: number } {
  if (typeof window === 'undefined') {
    return { energy: 20, lastDate: todayKey(), unlimitedUntil: null, isUnlimited: false, daysLeft: 0 };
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

  // Ensure Pro/Plus plan unlimited status if not yet set
  const now = Date.now();
  let untilMs = state.unlimitedUntil ? new Date(state.unlimitedUntil).getTime() : 0;
  if ((!untilMs || untilMs < now) && (userPlan === 'pro' || userPlan === 'pro_yearly' || userPlan === 'plus')) {
    const days = userPlan === 'pro_yearly' ? 30 : userPlan === 'plus' ? 15 : 7;
    untilMs = now + days * 86400000;
    state.unlimitedUntil = new Date(untilMs).toISOString();
    try {
      localStorage.setItem(ENERGY_KEY, JSON.stringify(state));
    } catch {}
  }

  const isUnlimited = untilMs > now;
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
  try {
    const raw = localStorage.getItem(WARDROBE_KEY);
    if (!raw) return DEFAULT_WARDROBE;
    const parsed = JSON.parse(raw);
    return {
      unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : DEFAULT_WARDROBE.unlockedIds,
      puzzlePieces: parsed.puzzlePieces || {},
      freeRareClaimed: Boolean(parsed.freeRareClaimed),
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
    chestRarity === 'legendary' ? 3 : chestRarity === 'mythic' ? 2 : chestRarity === 'super-rare' ? 2 : 1;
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
