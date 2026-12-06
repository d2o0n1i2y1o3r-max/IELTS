'use client';

import React, { useId } from 'react';
import { CUP_CATALOG, TOTAL_CUPS } from '@/lib/gamification';
import { Sprout, TreePine, Sparkles } from 'lucide-react';

interface TrophyTreeProps {
  wonCount: number;
  previewCount?: number | null;
  onResetPreview?: () => void;
}

function getTreeStageInfo(count: number) {
  if (count <= 0) {
    return { title: 'Urug‘ va Ilk Nihol', sub: '1-kubokni (3,000 XP) oling va nihol daraxtga aylansin!', heightLabel: '12 sm' };
  }
  if (count <= 4) {
    return { title: 'Yosh Yashil Nihol (Common)', sub: `${count} ta kubok bilan ildiz otib o‘smoqda.`, heightLabel: `${45 + count * 25} sm` };
  }
  if (count <= 8) {
    return { title: 'Baquvvat Daraxt (Uncommon)', sub: 'Shoxlari kengayib, yam-yashil barglar yozmoqda.', heightLabel: `${160 + (count - 4) * 35} sm` };
  }
  if (count <= 12) {
    return { title: 'Feruza Gullagan Daraxt (Rare)', sub: 'Noyob moviy gullar va kristal mevalar tugmoqda.', heightLabel: `${320 + (count - 8) * 50} sm` };
  }
  if (count <= 16) {
    return { title: 'Ulug‘vor Chinor (Super Rare)', sub: 'Kuchli tanasi va baland shoxlari bilan ajralib turadi.', heightLabel: `${550 + (count - 12) * 70} sm` };
  }
  if (count <= 20) {
    return { title: 'Sehrli Rasad Daraxti (Epic)', sub: 'Yulduzcha va binafsha nurlar sochib turibdi.', heightLabel: `${850 + (count - 16) * 90} sm` };
  }
  if (count <= 24) {
    return { title: 'Olovli Feniks Daraxti (Mythic)', sub: 'Yorqin alanga barglari va yoqut mevalar porlayapti!', heightLabel: `${1250 + (count - 20) * 120} sm` };
  }
  if (count <= 27) {
    return { title: 'Oltin Imperator Daraxti (Legendary)', sub: 'Oltin mevali shohona daraxt!', heightLabel: `${1800 + (count - 24) * 200} sm` };
  }
  return { title: 'Oliy Divine Hayot Daraxti', sub: 'Samoviy nur, koinot yulduzlari va 30 kubok cho‘qqisi!', heightLabel: `${2500 + (count - 27) * 180} sm` };
}

// Deterministic canopy fruit positions for up to 30 cups
const FRUIT_OFFSETS = [
  [-12, -18], [14, -22], [-26, -8], [28, -10], [0, -34],
  [-38, 4], [38, 2], [-18, -38], [20, -40], [-48, -12],
  [48, -14], [-8, -50], [10, -52], [-34, -26], [34, -28],
  [-56, 8], [56, 8], [-24, -54], [24, -54], [0, -64],
  [-44, -38], [44, -38], [-62, -16], [62, -16], [-14, -68],
  [16, -68], [-38, -54], [38, -54], [0, -78], [0, -90],
];

export default function TrophyTree({ wonCount, previewCount = null, onResetPreview }: TrophyTreeProps) {
  const uid = useId().replace(/:/g, '');
  const activeCount = Math.max(0, Math.min(TOTAL_CUPS, previewCount ?? wonCount));
  const isPreviewing = previewCount !== null && previewCount !== wonCount;
  const stage = getTreeStageInfo(activeCount);

  // Smooth growth ratios across 0..30 cups
  const ratio = activeCount / TOTAL_CUPS;
  const trunkTopY = activeCount === 0 ? 182 : 162 - ratio * 84; // grows upward from 182 -> 78
  const trunkWidth = activeCount === 0 ? 3 : 6 + ratio * 18;
  const canopyRadius = activeCount === 0 ? 0 : 18 + ratio * 48;
  const branchSpread = activeCount === 0 ? 0 : 12 + ratio * 52;

  // Color evolution by cup tier
  const leafColors =
    activeCount >= 28
      ? ['#67e8f9', '#fde047', '#c084fc']
      : activeCount >= 25
      ? ['#fde047', '#f59e0b', '#fbbf24']
      : activeCount >= 21
      ? ['#fb7185', '#f97316', '#fde047']
      : activeCount >= 17
      ? ['#a855f7', '#c084fc', '#e879f9']
      : activeCount >= 9
      ? ['#06b6d4', '#38bdf8', '#34d399']
      : ['#16a34a', '#22c55e', '#4ade80'];

  const trunkColor = activeCount >= 25 ? '#b45309' : activeCount >= 17 ? '#581c87' : '#78350f';

  return (
    <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-slate-950 via-emerald-950/35 to-slate-950 p-4 sm:p-5 relative overflow-hidden">
      <div className="flex flex-col md:flex-row items-center gap-5">
        {/* SVG Growing Tree Canvas */}
        <div className="w-full md:w-64 h-52 rounded-2xl bg-slate-950/90 border border-slate-800/90 flex items-center justify-center relative shrink-0 overflow-hidden">
          <svg viewBox="0 0 220 210" className="w-full h-full">
            <defs>
              <radialGradient id={`treeAura-${uid}`} cx="50%" cy="45%" r="50%">
                <stop offset="0%" stopColor={leafColors[1]} stopOpacity="0.35" />
                <stop offset="100%" stopColor={leafColors[0]} stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`soil-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="100%" stopColor="#451a03" />
              </linearGradient>
            </defs>

            {/* Sky stars for Epic+ / Divine */}
            {activeCount >= 17 && (
              <g fill="#fef08a" opacity="0.8">
                <circle cx="28" cy="30" r="1.5" />
                <circle cx="190" cy="35" r="2" />
                <circle cx="45" cy="70" r="1.3" />
                <circle cx="176" cy="75" r="1.6" />
                <circle cx="110" cy="18" r="2" />
              </g>
            )}

            {/* Glow Aura */}
            <circle cx="110" cy={Math.max(60, trunkTopY)} r={30 + ratio * 65} fill={`url(#treeAura-${uid})`} />

            {/* Ground & Rich Soil Mound */}
            <ellipse cx="110" cy="190" rx="85" ry="12" fill="#0f172a" />
            <path d="M55 190 Q110 172 165 190 Z" fill={`url(#soil-${uid})`} stroke="#92400e" strokeWidth="1.5" />

            {/* Stage 0: Baby Sprout (0 cups) */}
            {activeCount === 0 ? (
              <g>
                <ellipse cx="110" cy="181" rx="7" ry="5" fill="#d97706" stroke="#fbbf24" strokeWidth="1.2" />
                <path d="M110 179 Q110 164 110 160" stroke="#4ade80" strokeWidth="3" strokeLinecap="round" />
                <path d="M110 163 Q96 155 98 166 Q104 170 110 165 Z" fill="#22c55e" />
                <path d="M110 161 Q124 152 122 164 Q116 168 110 163 Z" fill="#4ade80" />
              </g>
            ) : (
              <g>
                {/* Trunk + Roots */}
                <path
                  d={`M${110 - trunkWidth * 0.9} 184 Q${110 - trunkWidth * 0.45} ${(184 + trunkTopY) / 2} ${
                    110 - trunkWidth * 0.28
                  } ${trunkTopY} L${110 + trunkWidth * 0.28} ${trunkTopY} Q${110 + trunkWidth * 0.45} ${
                    (184 + trunkTopY) / 2
                  } ${110 + trunkWidth * 0.9} 184 Z`}
                  fill={trunkColor}
                  stroke="#451a03"
                  strokeWidth="1.4"
                />

                {/* Growing Side Branches */}
                {activeCount >= 2 && (
                  <g stroke={trunkColor} strokeWidth={Math.max(2.5, trunkWidth * 0.35)} strokeLinecap="round" fill="none">
                    <path d={`M110 ${trunkTopY + 26} Q${110 - branchSpread * 0.65} ${trunkTopY + 12} ${110 - branchSpread * 0.9} ${trunkTopY - 4}`} />
                    <path d={`M110 ${trunkTopY + 24} Q${110 + branchSpread * 0.65} ${trunkTopY + 10} ${110 + branchSpread * 0.9} ${trunkTopY - 6}`} />
                  </g>
                )}
                {activeCount >= 6 && (
                  <g stroke={trunkColor} strokeWidth={Math.max(2, trunkWidth * 0.26)} strokeLinecap="round" fill="none">
                    <path d={`M110 ${trunkTopY + 14} Q${110 - branchSpread * 0.5} ${trunkTopY - 6} ${110 - branchSpread * 0.7} ${trunkTopY - 22}`} />
                    <path d={`M110 ${trunkTopY + 14} Q${110 + branchSpread * 0.5} ${trunkTopY - 6} ${110 + branchSpread * 0.7} ${trunkTopY - 22}`} />
                  </g>
                )}

                {/* Layered Foliage Canopy */}
                <circle cx={110 - branchSpread * 0.55} cy={trunkTopY + 4} r={canopyRadius * 0.62} fill={leafColors[0]} opacity="0.92" />
                <circle cx={110 + branchSpread * 0.55} cy={trunkTopY + 4} r={canopyRadius * 0.62} fill={leafColors[0]} opacity="0.92" />
                <circle cx={110 - branchSpread * 0.28} cy={trunkTopY - canopyRadius * 0.3} r={canopyRadius * 0.72} fill={leafColors[1]} opacity="0.95" />
                <circle cx={110 + branchSpread * 0.28} cy={trunkTopY - canopyRadius * 0.3} r={canopyRadius * 0.72} fill={leafColors[1]} opacity="0.95" />
                <circle cx="110" cy={trunkTopY - canopyRadius * 0.45} r={canopyRadius * 0.78} fill={leafColors[2]} opacity="0.9" />

                {/* Divine Crown Halo above tree at 28+ cups */}
                {activeCount >= 28 && (
                  <ellipse
                    cx="110"
                    cy={Math.max(16, trunkTopY - canopyRadius * 1.1)}
                    rx="32"
                    ry="7"
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="2.5"
                  />
                )}

                {/* Hanging Glowing Cup Fruits (1 fruit for each unlocked cup!) */}
                {Array.from({ length: activeCount }).map((_, idx) => {
                  const cup = CUP_CATALOG[idx];
                  const [ox, oy] = FRUIT_OFFSETS[idx] || [0, -25];
                  const scale = 0.45 + ratio * 0.6;
                  const fx = 110 + ox * scale;
                  const fy = trunkTopY + oy * scale;
                  return (
                    <g key={cup.number}>
                      <circle
                        cx={fx}
                        cy={fy}
                        r={3.5 + (cup.rarity === 'divine' ? 1.5 : 0)}
                        fill={cup.accentColor}
                        stroke={cup.primaryColor}
                        strokeWidth="1.2"
                      />
                    </g>
                  );
                })}
              </g>
            )}
          </svg>

          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between px-2">
            <span className="px-2 py-0.5 rounded-full bg-slate-900/90 border border-slate-700 text-[10px] font-black text-emerald-400">
              Bo‘yi: {stage.heightLabel}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-900/90 border border-slate-700 text-[10px] font-black text-amber-400">
              {activeCount} / {TOTAL_CUPS} 🌳
            </span>
          </div>
        </div>

        {/* Info & Growth Details */}
        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-extrabold">
              {activeCount === 0 ? <Sprout className="w-3.5 h-3.5" /> : <TreePine className="w-3.5 h-3.5" />}
              {isPreviewing ? `Ko‘rik: #${activeCount} kubokdagi holati` : 'Mening Kubok Daraxtim'}
            </div>
            {isPreviewing && onResetPreview && (
              <button
                type="button"
                onClick={onResetPreview}
                className="text-[11px] font-extrabold text-amber-400 hover:underline cursor-pointer"
              >
                Haqiqiy holatga qaytish ({wonCount} ta)
              </button>
            )}
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              {stage.title}
              {activeCount >= 28 && <Sparkles className="w-4 h-4 text-yellow-300" />}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{stage.sub}</p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-slate-400">Daraxt o‘sishi (har 1 kubok = +1 yangi shox va meva):</span>
              <span className="text-emerald-400 font-black">
                {Math.round((activeCount / TOTAL_CUPS) * 100)}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-amber-400 transition-all duration-500"
                style={{ width: `${Math.max(4, Math.round((activeCount / TOTAL_CUPS) * 100))}%` }}
              />
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Istalgan kubokni yuqoridan yoki yo‘ldan bossangiz, daraxtingiz o‘sha kubokda qanday o‘sishini ham ko‘rishingiz mumkin!
          </p>
        </div>
      </div>
    </div>
  );
}
