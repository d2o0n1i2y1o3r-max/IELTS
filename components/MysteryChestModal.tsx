'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Trophy, X, Zap, Crown, Flame, Puzzle, Star } from 'lucide-react';
import { awardLearnXp, readLocalProgressSafe, readStoredUserSafe } from '@/lib/learn-xp';
import { addPuzzlePiecesFromChest, OutfitItem } from '@/lib/gamification';

export type ChestRarity =
  | 'rare'
  | 'super-rare'
  | 'epic'
  | 'mythic'
  | 'legendary'
  | 'ultra-legendary';

interface MysteryChestModalProps {
  isOpen: boolean;
  chestId: string;
  onClose: () => void;
  onClaim: (xpWon: number, rarity: ChestRarity) => void;
  userId?: string;
}

interface RarityConfig {
  name: string;
  title: string;
  xp: number;
  badgeColor: string;
  chestBg: string;
  lidBg: string;
  glowColor: string;
  borderColor: string;
  progressBg: string;
  icon: any;
  textColor: string;
  pillBg: string;
}

const RARITY_ORDER: ChestRarity[] = [
  'rare',
  'super-rare',
  'epic',
  'mythic',
  'legendary',
  'ultra-legendary',
];

const RARITY_CONFIGS: Record<ChestRarity, RarityConfig> = {
  rare: {
    name: 'Rare',
    title: "Yashil Noyob Sovg'a (Rare)",
    xp: 25,
    badgeColor: 'bg-emerald-500',
    chestBg: 'from-emerald-500 via-emerald-600 to-green-800',
    lidBg: 'bg-emerald-400/90 border-emerald-900',
    glowColor: 'shadow-emerald-500/60',
    borderColor: 'border-emerald-400',
    progressBg: 'from-emerald-500 to-green-400',
    icon: Sparkles,
    textColor: 'text-emerald-400',
    pillBg: 'bg-emerald-500 text-slate-950',
  },
  'super-rare': {
    name: 'Super Rare',
    title: "Ko'k Super Noyob Sovg'a (Super Rare)",
    xp: 50,
    badgeColor: 'bg-blue-500',
    chestBg: 'from-blue-500 via-blue-600 to-indigo-800',
    lidBg: 'bg-sky-400/90 border-blue-900',
    glowColor: 'shadow-blue-500/60',
    borderColor: 'border-blue-400',
    progressBg: 'from-blue-500 to-sky-400',
    icon: Zap,
    textColor: 'text-blue-400',
    pillBg: 'bg-blue-500 text-white',
  },
  epic: {
    name: 'Epic',
    title: "Pushti Epik Sovg'a (Epic)",
    xp: 85,
    badgeColor: 'bg-pink-500',
    chestBg: 'from-pink-500 via-rose-500 to-fuchsia-800',
    lidBg: 'bg-pink-300/90 border-pink-900',
    glowColor: 'shadow-pink-500/60',
    borderColor: 'border-pink-400',
    progressBg: 'from-pink-500 to-rose-400',
    icon: Star,
    textColor: 'text-pink-400',
    pillBg: 'bg-pink-500 text-white',
  },
  mythic: {
    name: 'Mythic',
    title: "Qizil Mifik Sovg'a (Mythic)",
    xp: 140,
    badgeColor: 'bg-red-600',
    chestBg: 'from-red-500 via-red-600 to-rose-900',
    lidBg: 'bg-red-400/90 border-red-950',
    glowColor: 'shadow-red-500/70',
    borderColor: 'border-red-400',
    progressBg: 'from-red-600 to-orange-500',
    icon: Flame,
    textColor: 'text-red-400',
    pillBg: 'bg-red-600 text-white',
  },
  legendary: {
    name: 'Legendary',
    title: "Sariq Afsonaviy Sovg'a (Legendary)",
    xp: 230,
    badgeColor: 'bg-yellow-400',
    chestBg: 'from-yellow-400 via-amber-500 to-yellow-700',
    lidBg: 'bg-yellow-300/95 border-amber-800',
    glowColor: 'shadow-yellow-400/80',
    borderColor: 'border-yellow-300',
    progressBg: 'from-yellow-400 to-amber-500',
    icon: Crown,
    textColor: 'text-yellow-300',
    pillBg: 'bg-yellow-400 text-slate-950',
  },
  'ultra-legendary': {
    name: 'Ultra Legendary',
    title: "Kamalak Ultra Afsonaviy Sovg'a (Ultra Legendary)",
    xp: 400,
    badgeColor: 'bg-gradient-to-r from-rose-500 via-yellow-400 via-emerald-400 via-cyan-400 to-fuchsia-500',
    chestBg: 'from-rose-500 via-amber-400 via-emerald-400 via-cyan-400 to-violet-600',
    lidBg: 'bg-gradient-to-r from-pink-400 via-yellow-300 to-cyan-300 border-violet-900',
    glowColor: 'shadow-cyan-400/80',
    borderColor: 'border-cyan-300 ring-2 ring-fuchsia-400/70',
    progressBg: 'from-rose-500 via-yellow-400 via-emerald-400 to-violet-500',
    icon: Crown,
    textColor: 'text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-yellow-300 via-emerald-300 to-cyan-300',
    pillBg: 'bg-gradient-to-r from-rose-500 via-yellow-400 via-emerald-400 to-violet-500 text-slate-950',
  },
};

export default function MysteryChestModal({
  isOpen,
  chestId,
  onClose,
  onClaim,
  userId = 'user-default',
}: MysteryChestModalProps) {
  const [tapCount, setTapCount] = useState(0);
  const [burstTarget, setBurstTarget] = useState(6);
  const [shaking, setShaking] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [rarity, setRarity] = useState<ChestRarity>('rare');
  const [claiming, setClaiming] = useState(false);
  const [puzzleDrop, setPuzzleDrop] = useState<{
    item: OutfitItem;
    piecesAdded: number;
    currentPieces: number;
    unlockedNow: boolean;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTapCount(0);
      setBurstTarget(5 + Math.floor(Math.random() * 5)); // Opens randomly after 5..9 Brawl Stars taps!
      setRarity('rare'); // Always starts at Rare (Green) and upgrades per tap!
      setIsOpened(false);
      setShaking(false);
      setClaiming(false);
      setPuzzleDrop(null);
    }
  }, [isOpen, chestId]);

  if (!isOpen) return null;

  const playHitSound = (freq = 150) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.14);

      gain.gain.setValueAtTime(0.28, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch {}
  };

  const playVictoryFanfare = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [261.63, 329.63, 392.0, 523.25, 659.25];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.09);
        gain.gain.setValueAtTime(0.2, ctx.currentTime + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + idx * 0.09 + 0.3);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.09);
        osc.stop(ctx.currentTime + idx * 0.09 + 0.3);
      });
    } catch {}
  };

  const handleHit = () => {
    if (isOpened) return;

    const nextTap = tapCount + 1;
    setTapCount(nextTap);

    setShaking(true);
    setTimeout(() => setShaking(false), 220);

    // Brawl Stars Starr Drop style: each tap can upgrade rarity up to Ultra Legendary!
    const currentIdx = RARITY_ORDER.indexOf(rarity);
    let nextRarity = rarity;
    if (currentIdx < RARITY_ORDER.length - 1) {
      // High upgrade chance at lower tiers, thrilling rarer jumps at top tiers
      const upgradeChance =
        currentIdx === 0 ? 0.65 : currentIdx === 1 ? 0.52 : currentIdx === 2 ? 0.44 : currentIdx === 3 ? 0.36 : 0.3;
      if (Math.random() < upgradeChance) {
        nextRarity = RARITY_ORDER[currentIdx + 1];
        setRarity(nextRarity);
      }
    }

    if (nextTap >= burstTarget) {
      setIsOpened(true);
      setPuzzleDrop(addPuzzlePiecesFromChest(nextRarity));
      playVictoryFanfare();
    } else {
      playHitSound(140 + nextTap * 55 + RARITY_ORDER.indexOf(nextRarity) * 40);
    }
  };

  const handleClaimReward = async () => {
    if (claiming) return;
    setClaiming(true);

    const config = RARITY_CONFIGS[rarity];
    const storedUser = readStoredUserSafe();
    const effectiveUserId = storedUser?.id || userId || 'user-default';

    // Guard against re-claiming an already opened chest
    const existingProg = readLocalProgressSafe(effectiveUserId);
    if (chestId && existingProg.completedLessons?.[`chest-${chestId}`]) {
      onClose();
      return;
    }

    awardLearnXp(
      config.xp,
      chestId
        ? {
            [`chest-${chestId}`]: {
              stars: 3,
              completedAt: new Date().toISOString(),
            },
          }
        : undefined,
      effectiveUserId
    );

    try {
      await fetch('/api/learn/chest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: effectiveUserId,
          chestId,
          xpReward: config.xp,
          rarity,
        }),
      });
    } catch (err) {
      console.error('Failed to sync chest reward:', err);
    }

    onClaim(config.xp, rarity);
    onClose();
  };

  const currentConfig = RARITY_CONFIGS[rarity];
  const RarityIcon = currentConfig.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Ambient Glow matching live Brawl-Stars-style rarity color */}
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-3xl opacity-40 pointer-events-none transition-all duration-500 ${currentConfig.badgeColor}`}
        />

        {!isOpened ? (
          <div className="space-y-5 relative z-10">
            {/* Title */}
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Trophy className="w-3.5 h-3.5" />
                Sehrli Sovg&apos;a Sandig&apos;i
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Ochilgunicha bosing!
              </h2>

              {/* Rarity Progression Pills (Rare -> Super Rare -> Epic -> Mythic -> Legendary -> Ultra Legendary) */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                {RARITY_ORDER.map((r) => {
                  const cfg = RARITY_CONFIGS[r];
                  const active = rarity === r;
                  return (
                    <span
                      key={r}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide transition-all ${
                        active
                          ? `${cfg.pillBg} scale-110 shadow-lg ring-2 ring-white/70`
                          : 'bg-slate-800/80 text-slate-500 border border-slate-700/70'
                      }`}
                    >
                      {cfg.name}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Interactive Chest Graphic colored by live rarity */}
            <div className="py-3 flex flex-col items-center justify-center">
              <button
                type="button"
                onClick={handleHit}
                className={`relative group cursor-pointer transition-all active:scale-90 select-none ${
                  shaking ? 'animate-bounce scale-105' : 'hover:scale-105'
                }`}
              >
                <div
                  className={`w-44 h-40 bg-gradient-to-b ${currentConfig.chestBg} rounded-2xl border-4 ${currentConfig.borderColor} shadow-2xl ${currentConfig.glowColor} flex flex-col justify-between p-3 relative overflow-hidden transition-all duration-300`}
                >
                  {/* Metal bands */}
                  <div className="absolute inset-y-0 left-6 w-3 bg-black/25 border-x border-white/25" />
                  <div className="absolute inset-y-0 right-6 w-3 bg-black/25 border-x border-white/25" />

                  {/* Chest Lid Rim */}
                  <div className={`w-full h-8 rounded-lg border-b-2 shadow-inner flex items-center justify-center ${currentConfig.lidBg}`}>
                    <div className="w-6 h-6 rounded-full bg-white/90 border-2 border-slate-900 flex items-center justify-center">
                      <RarityIcon className="w-3.5 h-3.5 text-slate-900" />
                    </div>
                  </div>

                  {/* Dynamic Cracks */}
                  {tapCount >= 1 && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <svg className="w-full h-full stroke-white/80 fill-none" viewBox="0 0 100 100">
                        <path d="M 30,30 L 45,55 L 40,75" strokeWidth="2.5" strokeDasharray="2,1" />
                      </svg>
                    </div>
                  )}

                  {tapCount >= 3 && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <svg className="w-full h-full stroke-white fill-none" viewBox="0 0 100 100">
                        <path d="M 70,25 L 55,50 L 65,80" strokeWidth="3" />
                      </svg>
                    </div>
                  )}

                  {tapCount >= 4 && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center animate-pulse">
                      <svg className="w-full h-full stroke-white fill-none" viewBox="0 0 100 100">
                        <path d="M 50,20 L 50,85 M 20,50 L 80,50" strokeWidth="3.5" />
                      </svg>
                    </div>
                  )}

                  {/* Current Rarity Pill on Chest */}
                  <div className={`px-3 py-1 mx-auto rounded-xl shadow-md text-[11px] font-black uppercase ${currentConfig.pillBg}`}>
                    {currentConfig.name}
                  </div>
                </div>

                <div className={`mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-black text-xs shadow-lg animate-pulse ${currentConfig.pillBg}`}>
                  👆 Bosing! Daraja ko‘tarilishi mumkin ({tapCount} zarba)
                </div>
              </button>
            </div>

            {/* Brawl Stars style open-ended power bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold text-slate-400">
                <span>Hozirgi daraja: <strong className="text-white">{currentConfig.name}</strong></span>
                <span>Vaqti kelganda ochiladi ⚡</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                <div
                  className={`h-full bg-gradient-to-r ${currentConfig.progressBg} rounded-full transition-all duration-300`}
                  style={{ width: `${Math.min(96, Math.max(12, Math.round((tapCount / burstTarget) * 100)))}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          /* Burst Open Reward Screen */
          <div className="space-y-6 animate-in zoom-in-90 duration-300 relative z-10">
            <div>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 shadow-lg ${currentConfig.pillBg}`}
              >
                <RarityIcon className="w-4 h-4" />
                {currentConfig.name} Sovg&apos;a!
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white">
                TABRIKLAYMIZ! 🎉
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Sandiq {tapCount} ta zarbada ochildi! Sizga quyidagi sovrin tushdi:
              </p>
            </div>

            {/* Glowing Reward Card */}
            <div
              className={`p-6 rounded-3xl bg-slate-800/80 border-2 ${currentConfig.borderColor} shadow-2xl ${currentConfig.glowColor} space-y-3 relative overflow-hidden`}
            >
              <div className="w-20 h-20 mx-auto rounded-3xl bg-slate-900 border-2 border-white/10 flex items-center justify-center shadow-inner">
                <RarityIcon className={`w-10 h-10 ${rarity === 'ultra-legendary' ? 'text-yellow-300' : currentConfig.textColor} animate-pulse`} />
              </div>

              <div>
                <div className={`text-3xl sm:text-4xl font-black ${currentConfig.textColor}`}>
                  +{currentConfig.xp} XP
                </div>
                <div className="text-sm font-bold text-white mt-1">
                  {currentConfig.title}
                </div>
              </div>

              {puzzleDrop && (
                <div className="mt-3 pt-3 border-t border-slate-700/80 text-xs space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-600/30 text-purple-200 font-extrabold">
                    <Puzzle className="w-3.5 h-3.5" />
                    +{puzzleDrop.piecesAdded} ta Pazzl bo‘lagi tushdi!
                  </div>
                  <p className="font-bold text-white">
                    {puzzleDrop.item.name} ({puzzleDrop.currentPieces} / {puzzleDrop.item.requiredPieces})
                  </p>
                  {puzzleDrop.unlockedNow && (
                    <p className="text-emerald-400 font-black">
                      🎉 To‘liq yig‘ildi! Kiyim ochildi (Profil → Kiyintirish)!
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Claim Button */}
            <button
              type="button"
              onClick={handleClaimReward}
              disabled={claiming}
              className={`w-full py-4 rounded-2xl font-black text-sm shadow-xl transition-all transform active:scale-95 ${currentConfig.pillBg} hover:brightness-110 flex items-center justify-center gap-2`}
            >
              {claiming ? (
                <span>Saqlanmoqda...</span>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  XP ni qabul qilish va davom etish
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
