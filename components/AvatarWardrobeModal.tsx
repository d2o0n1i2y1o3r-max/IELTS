'use client';

import React, { useEffect, useState } from 'react';
import UzbekAvatar, { OutfitItemPreview } from './UzbekAvatar';
import {
  OUTFIT_CATALOG,
  OutfitItem,
  OutfitRarity,
  OutfitSlot,
  RARITY_BADGE,
  WardrobeState,
  getWardrobeState,
  saveWardrobeState,
} from '@/lib/gamification';
import { readLocalProgressSafe, spendLearnXp } from '@/lib/learn-xp';
import { X, Sparkles, Check, Lock, Gift, Zap, Puzzle } from 'lucide-react';

interface AvatarWardrobeModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
}

const SLOT_TABS: { id: OutfitSlot; label: string }[] = [
  { id: 'fullSkin', label: "To'liq Skinlar" },
  { id: 'head', label: "Bosh kiyim" },
  { id: 'top', label: "Ustki kiyim" },
  { id: 'bottom', label: "Shim" },
  { id: 'shoes', label: "Oyoq kiyim" },
];

export default function AvatarWardrobeModal({
  isOpen,
  onClose,
  userName,
}: AvatarWardrobeModalProps) {
  const [wardrobe, setWardrobe] = useState<WardrobeState>(() => getWardrobeState());
  const [activeSlot, setActiveSlot] = useState<OutfitSlot>('fullSkin');
  const [collectionFilter, setCollectionFilter] = useState<'all' | 'uzbek' | 'jujutsu'>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | OutfitRarity>('all');
  const [userXp, setUserXp] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setWardrobe(getWardrobeState());
    setUserXp(readLocalProgressSafe().xp || 0);
  }, [isOpen]);

  if (!isOpen) return null;

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((p) => (p === msg ? null : p)), 3000);
  };

  const unlockItemInState = (state: WardrobeState, item: OutfitItem): WardrobeState => {
    const nextUnlocked = new Set(state.unlockedIds);
    nextUnlocked.add(item.id);
    if (item.includes) {
      Object.values(item.includes).forEach((subId) => {
        if (subId) nextUnlocked.add(subId);
      });
    }
    return {
      ...state,
      unlockedIds: Array.from(nextUnlocked),
    };
  };

  const handleEquip = (item: OutfitItem) => {
    const nextLoadout = { ...wardrobe.loadout };
    if (item.slot === 'fullSkin') {
      nextLoadout.fullSkin = nextLoadout.fullSkin === item.id ? null : item.id;
    } else {
      nextLoadout.fullSkin = null;
      nextLoadout[item.slot] = item.id;
    }
    const updated = saveWardrobeState({ ...wardrobe, loadout: nextLoadout });
    setWardrobe(updated);
    showNotice(`✅ "${item.name}" kiyintirildi!`);
  };

  const handleClaimFreeRare = (item: OutfitItem) => {
    if (wardrobe.freeRareClaimed || item.rarity !== 'rare') return;
    let next = unlockItemInState(wardrobe, item);
    next = { ...next, freeRareClaimed: true };
    const loadout = { ...next.loadout };
    if (item.slot === 'fullSkin') {
      loadout.fullSkin = item.id;
    } else {
      loadout.fullSkin = null;
      loadout[item.slot] = item.id;
    }
    next.loadout = loadout;
    saveWardrobeState(next);
    setWardrobe(next);
    showNotice(`🎁 Tabriklaymiz! "${item.name}" bepul olindi va kiyildi!`);
  };

  const handleBuyWithXp = (item: OutfitItem) => {
    const res = spendLearnXp(item.xpCost);
    if (!res.ok) {
      showNotice(`❌ XP yetarli emas! Yana ${item.xpCost - res.xp} XP kerak.`);
      return;
    }
    setUserXp(res.xp);
    const next = unlockItemInState(wardrobe, item);
    const loadout = { ...next.loadout };
    if (item.slot === 'fullSkin') {
      loadout.fullSkin = item.id;
    } else {
      loadout.fullSkin = null;
      loadout[item.slot] = item.id;
    }
    next.loadout = loadout;
    saveWardrobeState(next);
    setWardrobe(next);
    showNotice(`🎉 "${item.name}" ${item.xpCost} XP ga sotib olindi!`);
  };

  const handleResetEveryday = () => {
    const updated = saveWardrobeState({
      ...wardrobe,
      loadout: {
        fullSkin: null,
        head: 'default-head-none',
        top: 'default-top-tee',
        bottom: 'default-bottom-jeans',
        shoes: 'default-shoes-sneakers',
      },
    });
    setWardrobe(updated);
    showNotice('Oddiy kundalik kiyimga qaytarildi.');
  };

  const itemsForSlot = OUTFIT_CATALOG.filter(
    (it) =>
      it.slot === activeSlot &&
      (collectionFilter === 'all' || it.collection === collectionFilter) &&
      (rarityFilter === 'all' || it.rarity === rarityFilter)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm">
      <div className="bg-slate-900 text-white border border-slate-800 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              {userName} — O&apos;zbek Milliy Garderobi
            </h2>
            <p className="text-xs text-slate-400">
              Oddiy kiyimdan Do&apos;ppi, Xon-Atlas, Zardo&apos;zi Chopon va Mahsilargacha kiyintiring
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 font-black text-xs flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> {userXp} XP
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Rare Skin Banner */}
        {!wardrobe.freeRareClaimed && (
          <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600/30 to-teal-600/30 border border-emerald-500/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-200">
              <Gift className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Sizda 1 ta xohlagan <strong>Rare</strong> skinini BEPUL olish imkoniyati bor!</span>
            </div>
          </div>
        )}

        {notice && (
          <div className="mx-6 mt-3 px-4 py-2 rounded-xl bg-blue-600/25 border border-blue-500/40 text-xs font-bold text-blue-200">
            {notice}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left: Full Character Standing Preview Only Here */}
          <div className="md:col-span-4 bg-slate-950/70 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between items-center space-y-4">
            <div className="w-full flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Qahramon ko‘rinishi:
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                1:1 Ko‘rinish
              </span>
            </div>

            <div className="flex-1 w-full flex flex-col items-center justify-center py-2 min-h-[260px] rounded-2xl bg-gradient-to-b from-slate-900/90 via-slate-950 to-slate-900 border border-slate-800/80 relative overflow-hidden">
              <div className="absolute bottom-4 w-32 h-5 rounded-full bg-indigo-500/20 blur-md" />
              <UzbekAvatar
                loadout={wardrobe.loadout}
                variant="full"
                size={175}
                className="relative z-10 drop-shadow-[0_12px_20px_rgba(0,0,0,0.6)]"
              />
            </div>

            <button
              type="button"
              onClick={handleResetEveryday}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition"
            >
              Oddiy kiyimga qaytarish
            </button>
          </div>

          {/* Right: Slot Tabs + Catalog */}
          <div className="md:col-span-8 flex flex-col space-y-4">
            <div className="flex flex-wrap gap-2">
              {SLOT_TABS.map((t) => {
                const slotCount = OUTFIT_CATALOG.filter((it) => it.slot === t.id).length;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveSlot(t.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                      activeSlot === t.id
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {t.label} ({slotCount})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: '🌐 Hamma to‘plam' },
                  { id: 'uzbek', label: '🇺🇿 10 Viloyat' },
                  { id: 'jujutsu', label: '⚡ Jodugarlar jangi' },
                ] as const
              ).map((cf) => (
                <button
                  key={cf.id}
                  type="button"
                  onClick={() => setCollectionFilter(cf.id)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition ${
                    collectionFilter === cf.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  {cf.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Barchasi' },
                  { id: 'rare', label: 'Rare' },
                  { id: 'super-rare', label: 'Super Rare' },
                  { id: 'epic', label: 'Epic' },
                  { id: 'mythic', label: 'Mythic' },
                ] as const
              ).map((rf) => (
                <button
                  key={rf.id}
                  type="button"
                  onClick={() => setRarityFilter(rf.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    rarityFilter === rf.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800/80 text-slate-400 hover:text-white'
                  }`}
                >
                  {rf.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {itemsForSlot.map((item) => {
                const unlocked = wardrobe.unlockedIds.includes(item.id);
                const isEquipped =
                  item.slot === 'fullSkin'
                    ? wardrobe.loadout.fullSkin === item.id
                    : !wardrobe.loadout.fullSkin && wardrobe.loadout[item.slot] === item.id;
                const pieces = wardrobe.puzzlePieces[item.id] || 0;
                const rarityInfo = RARITY_BADGE[item.rarity];
                const canFreeRare = !unlocked && !wardrobe.freeRareClaimed && item.rarity === 'rare';

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 transition ${
                      isEquipped
                        ? 'bg-brand-950/40 border-brand-500 ring-1 ring-brand-500'
                        : 'bg-slate-800/60 border-slate-700'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${rarityInfo.color}`}>
                          {rarityInfo.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-xl bg-slate-950/75 border border-slate-700/80 flex items-center justify-center shrink-0 overflow-hidden">
                          <OutfitItemPreview item={item} size={58} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-sm text-white leading-tight">{item.name}</h4>
                          <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{item.description}</p>
                        </div>
                      </div>
                    </div>

                    {!unlocked && item.requiredPieces > 0 && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-300">
                          <span className="flex items-center gap-1">
                            <Puzzle className="w-3 h-3 text-purple-400" /> Pazzl bo‘laklari
                          </span>
                          <span>
                            {pieces} / {item.requiredPieces}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                            style={{ width: `${Math.min(100, Math.round((pieces / item.requiredPieces) * 100))}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="pt-1 flex flex-wrap gap-2">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => handleEquip(item)}
                          className={`w-full py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                            isEquipped
                              ? 'bg-emerald-600 text-white'
                              : 'bg-blue-600 hover:bg-blue-500 text-white'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          {isEquipped ? 'Kiyilgan' : 'Kiyish'}
                        </button>
                      ) : canFreeRare ? (
                        <button
                          type="button"
                          onClick={() => handleClaimFreeRare(item)}
                          className="w-full py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-1.5"
                        >
                          <Gift className="w-3.5 h-3.5" /> Bepul olish (Rare)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleBuyWithXp(item)}
                          className="w-full py-2 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center gap-1.5"
                        >
                          <Lock className="w-3.5 h-3.5" /> {item.xpCost} XP ga olish
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
