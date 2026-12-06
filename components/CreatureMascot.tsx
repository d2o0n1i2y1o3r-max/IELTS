'use client';

import React, { useEffect, useState } from 'react';
import { clsx } from 'clsx';

export type CreatureMood = 'calm' | 'happy' | 'proud' | 'encouraging' | 'warning';

interface CreatureMascotProps {
  mood?: CreatureMood;
  completedCount?: number;
  xp?: number;
  warningMessage?: string | null;
  onContinueClick?: () => void;
}

const MOOD_DATA: Record<
  CreatureMood,
  {
    emoji: string;
    label: string;
    thought: string;
    aura: string;
    badgeClass: string;
    animClass: string;
  }
> = {
  calm: {
    emoji: '✨',
    label: 'Ilhomlangan',
    thought: 'Qani boshlaymiz! ✨',
    aura: 'bg-purple-500/45',
    badgeClass: 'bg-purple-600 text-white',
    animClass: 'animate-[aiFloat_2.8s_ease-in-out_infinite]',
  },
  happy: {
    emoji: '😊',
    label: 'Xursand',
    thought: "Zo'r ketayapsiz! 🎉",
    aura: 'bg-emerald-400/55',
    badgeClass: 'bg-emerald-500 text-white',
    animClass: 'animate-[aiHappyBounce_1.2s_ease-in-out_infinite]',
  },
  proud: {
    emoji: '🔥',
    label: 'Faxrlanmoqda',
    thought: 'Siz chempionsiz! 🏆',
    aura: 'bg-amber-400/60',
    badgeClass: 'bg-amber-500 text-slate-950',
    animClass: 'animate-[aiHappyBounce_1s_ease-in-out_infinite]',
  },
  encouraging: {
    emoji: '💪',
    label: 'Kuch beryapti',
    thought: 'Davom eting, uddalaysiz! 💪',
    aura: 'bg-cyan-400/55',
    badgeClass: 'bg-cyan-600 text-white',
    animClass: 'animate-[aiFloat_2.2s_ease-in-out_infinite]',
  },
  warning: {
    emoji: '🥺',
    label: 'Diqqat',
    thought: 'Avval oldingi darsni bajaring! 🥺',
    aura: 'bg-rose-500/55',
    badgeClass: 'bg-rose-600 text-white',
    animClass: 'animate-[aiScoldShake_0.55s_ease-in-out_infinite]',
  },
};

const MOOD_CYCLE: CreatureMood[] = ['happy', 'proud', 'encouraging', 'calm'];

export default function CreatureMascot({
  mood = 'calm',
  completedCount = 0,
  xp = 0,
  warningMessage,
}: CreatureMascotProps) {
  const [clickedMood, setClickedMood] = useState<CreatureMood | null>(null);
  const [tapSpark, setTapSpark] = useState(false);

  const autoMood: CreatureMood = warningMessage
    ? 'warning'
    : xp >= 500 || completedCount >= 4
    ? 'proud'
    : completedCount >= 1 || xp >= 50
    ? 'happy'
    : mood;

  const activeMood = warningMessage ? 'warning' : clickedMood || autoMood;
  const info = MOOD_DATA[activeMood];

  useEffect(() => {
    if (!clickedMood) return;
    const id = setTimeout(() => setClickedMood(null), 3500);
    return () => clearTimeout(id);
  }, [clickedMood]);

  const handleTap = () => {
    const idx = MOOD_CYCLE.indexOf(activeMood);
    const next = MOOD_CYCLE[(idx + 1) % MOOD_CYCLE.length];
    setClickedMood(next);
    setTapSpark(true);
    setTimeout(() => setTapSpark(false), 600);
  };

  return (
    <div
      onClick={handleTap}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTap();
        }
      }}
      title="Emotsiyasini ko'rish uchun bosing!"
      className="pointer-events-auto cursor-pointer flex flex-col items-center group relative"
    >
      {/* Speech / Emotion thought bubble */}
      <div
        className={clsx(
          'mb-1.5 px-3 py-1 rounded-2xl text-[10px] font-extrabold shadow-lg border border-white/15 backdrop-blur-md transition-all duration-300 whitespace-nowrap',
          info.badgeClass,
          tapSpark && 'scale-110'
        )}
      >
        {info.thought}
      </div>

      {/* Creature container with dynamic mood aura & animations */}
      <div className={clsx('relative flex items-center justify-center', info.animClass)}>
        {/* Ambient emotion glow */}
        <div
          className={clsx(
            'absolute inset-2 rounded-full blur-2xl transition-colors duration-500',
            info.aura
          )}
        />

        {/* Sparkle particles */}
        {(activeMood === 'happy' || activeMood === 'proud' || tapSpark) && (
          <>
            <span className="absolute -top-1 left-2 text-xs animate-ping">✨</span>
            <span className="absolute top-3 -right-1 text-xs animate-bounce">⭐</span>
          </>
        )}

        {/* Exact 1:1 transparent fantasy creature */}
        <img
          src="/mascot-creature.png"
          alt="IELTS AI Maskot"
          className={clsx(
            'relative z-10 w-28 h-28 sm:w-32 sm:h-32 object-contain drop-shadow-[0_10px_20px_rgba(139,92,246,0.45)] select-none transition-transform duration-300 group-hover:scale-105',
            tapSpark && 'scale-110 -rotate-3'
          )}
          draggable={false}
        />

        {/* Floating emotion badge corner */}
        <span
          className={clsx(
            'absolute -bottom-0.5 right-0 z-20 px-2 py-0.5 rounded-full text-[10px] font-black shadow-md border border-white/20 flex items-center gap-1',
            info.badgeClass
          )}
        >
          <span>{info.emoji}</span>
          <span>{info.label}</span>
        </span>
      </div>

      <span className="mt-2 text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500 text-white shadow-xs">
        Davom et! 🚀
      </span>
    </div>
  );
}
