'use client';

import React, { useEffect, useState } from 'react';
import UzbekAvatar, { OutfitItemPreview } from '@/components/UzbekAvatar';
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
import { Sparkles, Check, Lock, Gift, Zap, RotateCw, Shirt } from 'lucide-react';

const SLOT_TABS: { id: OutfitSlot; label: string }[] = [
  { id: 'fullSkin', label: "To'liq Skinlar" },
  { id: 'head', label: "Bosh kiyim" },
  { id: 'top', label: "Ustki kiyim" },
  { id: 'bottom', label: "Shim" },
  { id: 'shoes', label: "Oyoq kiyim" },
];

export default function WardrobePage() {
  const [wardrobe, setWardrobe] = useState<WardrobeState>(() => getWardrobeState());
  const [activeSlot, setActiveSlot] = useState<OutfitSlot>('fullSkin');
  const [collectionFilter, setCollectionFilter] = useState<'all' | 'uzbek' | 'jujutsu'>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | OutfitRarity>('all');
  const [userXp, setUserXp] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const iframeRef = React.useRef<HTMLIFrameElement | null>(null);

  const syncOutfitTo3D = (loadout: WardrobeState['loadout']) => {
    const full = loadout.fullSkin ? OUTFIT_CATALOG.find((o) => o.id === loadout.fullSkin) : null;
    const top = OUTFIT_CATALOG.find((o) => o.id === (full?.includes?.top || loadout.top));
    const head = OUTFIT_CATALOG.find((o) => o.id === (full?.includes?.head || loadout.head));
    const bottom = OUTFIT_CATALOG.find((o) => o.id === (full?.includes?.bottom || loadout.bottom));
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: 'APPLY_OUTFIT',
        outfit: {
          primaryColor: top?.primaryColor || full?.primaryColor || '#1e293b',
          secondaryColor: top?.secondaryColor || full?.secondaryColor || '#38bdf8',
          accentColor: top?.accentColor || full?.accentColor || '#f59e0b',
          bottomColor: bottom?.primaryColor || '#0f172a',
          headColor: head?.primaryColor || '#1c1917',
          animeTheme: full?.animeTheme || top?.animeTheme || '',
          name: full?.name || top?.name || 'Oddiy',
        },
      },
      '*'
    );
  };

  useEffect(() => {
    syncOutfitTo3D(wardrobe.loadout);
  }, [wardrobe.loadout]);

  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'SET_ROTATION', x: rotX, y: rotY, z: rotZ },
      '*'
    );
  }, [rotX, rotY, rotZ]);
  const [rotX, setRotX] = useState(6);
  const [rotY, setRotY] = useState(0);
  const [rotZ, setRotZ] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const dragRef = React.useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  useEffect(() => {
    if (!autoSpin) return;
    const id = setInterval(() => {
      setRotY((y) => (y + 2) % 360);
    }, 30);
    return () => clearInterval(id);
  }, [autoSpin]);

  useEffect(() => {
    setWardrobe(getWardrobeState());
    setUserXp(readLocalProgressSafe().xp || 0);
    const sync = () => {
      setWardrobe(getWardrobeState());
      setUserXp(readLocalProgressSafe().xp || 0);
    };
    window.addEventListener('ielts_wardrobe_changed', sync);
    window.addEventListener('ielts_auth_changed', sync);
    return () => {
      window.removeEventListener('ielts_wardrobe_changed', sync);
      window.removeEventListener('ielts_auth_changed', sync);
    };
  }, []);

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
    return { ...state, unlockedIds: Array.from(nextUnlocked) };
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
    if (item.slot === 'fullSkin') loadout.fullSkin = item.id;
    else {
      loadout.fullSkin = null;
      loadout[item.slot] = item.id;
    }
    next.loadout = loadout;
    saveWardrobeState(next);
    setWardrobe(next);
    showNotice(`🎁 "${item.name}" bepul olindi va kiyildi!`);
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
    if (item.slot === 'fullSkin') loadout.fullSkin = item.id;
    else {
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
    <div className="min-h-screen py-6 px-3 sm:px-6 max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-400 text-xs font-black uppercase tracking-wider mb-1">
            <Shirt className="w-3.5 h-3.5" /> 3D Garderob &amp; Skinlar
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Original Milliy &amp; Jodugarlar Jangi Kiyimlari
          </h1>
        </div>
        <span className="px-4 py-2 rounded-2xl bg-amber-500/15 text-amber-500 font-black text-xs flex items-center gap-1.5">
          <Zap className="w-4 h-4" /> {userXp.toLocaleString()} XP
        </span>
      </div>

      {!wardrobe.freeRareClaimed && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600/20 to-teal-600/20 border border-emerald-500/40 flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-500">
          <Gift className="w-5 h-5 shrink-0" />
          <span>Sizda 1 ta xohlagan Rare skinini BEPUL olish imkoniyati bor!</span>
        </div>
      )}

      {notice && (
        <div className="px-4 py-2.5 rounded-xl bg-blue-600/20 border border-blue-500/40 text-xs font-bold text-blue-400">
          {notice}
        </div>
      )}

      {/* SPLIT 50/50 LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT HALF: 3D Character Stage */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border border-slate-800 p-6 flex flex-col items-center justify-between space-y-5 shadow-2xl min-h-[480px]">
          <div className="w-full flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">
              3D Qahramon Ko&apos;rinishi
            </span>
            <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-black">
              3D · 1:1 Original
            </span>
          </div>

          {/* 3D Next-Gen Rigged GLB Viewer */}
          <div className="relative flex-1 w-full min-h-[380px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
            <iframe
              ref={iframeRef}
              src="/character3d.html?v=2"
              onLoad={() => syncOutfitTo3D(wardrobe.loadout)}
              title="3D Human Character Viewer"
              className="w-full h-[400px] border-0"
            />
          </div>

          {/* 360° X/Y/Z Rotation Controls + Auto-spin */}
          <div className="w-full space-y-2.5 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setAutoSpin((s) => !s)}
                className={`px-3 py-1.5 rounded-xl font-black flex items-center gap-1.5 cursor-pointer ${
                  autoSpin ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                <RotateCw className={`w-3.5 h-3.5 ${autoSpin ? 'animate-spin' : ''}`} />
                {autoSpin ? '360° Aylanmoqda' : '360° Avto-aylantirish'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRotX(6);
                  setRotY(0);
                  setRotZ(0);
                  setAutoSpin(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer"
              >
                Markazga
              </button>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 px-3 py-2 rounded-2xl space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-indigo-400 w-6">Y:</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={Math.round(rotY)}
                  onChange={(e) => setRotY(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
                <span className="font-mono text-slate-400 w-9 text-right">{Math.round(rotY)}°</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sky-400 w-6">X:</span>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  value={Math.round(rotX)}
                  onChange={(e) => setRotX(Number(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <span className="font-mono text-slate-400 w-9 text-right">{Math.round(rotX)}°</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-emerald-400 w-6">Z:</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={Math.round(rotZ)}
                  onChange={(e) => setRotZ(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <span className="font-mono text-slate-400 w-9 text-right">{Math.round(rotZ)}°</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetEveryday}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition cursor-pointer"
            >
              Oddiy kiyimga qaytarish
            </button>
          </div>
        </div>

        {/* RIGHT HALF: Outfits Catalog */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            {SLOT_TABS.map((t) => {
              const slotCount = OUTFIT_CATALOG.filter((it) => it.slot === t.id).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveSlot(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                    activeSlot === t.id
                      ? 'bg-brand-600 text-white shadow'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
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
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition cursor-pointer ${
                  collectionFilter === cf.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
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
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  rarityFilter === rf.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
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
              const rarityInfo = RARITY_BADGE[item.rarity];
              const canFreeRare = !unlocked && !wardrobe.freeRareClaimed && item.rarity === 'rare';

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 transition ${
                    isEquipped
                      ? 'bg-indigo-950/30 border-indigo-500 ring-1 ring-indigo-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-2">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black ${rarityInfo.color}`}>
                      {rarityInfo.label}
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                        <OutfitItemPreview item={item} size={58} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight">{item.name}</h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{item.description}</p>
                      </div>
                    </div>
                  </div>

                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => handleEquip(item)}
                      className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                        isEquipped
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {isEquipped ? 'Kiyilgan' : 'Kiyintirish'}
                    </button>
                  ) : canFreeRare ? (
                    <button
                      type="button"
                      onClick={() => handleClaimFreeRare(item)}
                      className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Gift className="w-3.5 h-3.5" /> Bepul olish!
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleBuyWithXp(item)}
                      className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" /> {item.xpCost} XP ga olish
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
