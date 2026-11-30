'use client';

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export type MascotMood =
  | 'calm'
  | 'agitated'
  | 'happy'
  | 'strict'
  | 'angry'
  | 'suspicious'
  | 'disappointed';

interface AIMascotProps {
  mood: MascotMood;
  isThinking?: boolean;
  isSpeaking?: boolean;
  isListening?: boolean;
  className?: string;
}

const MOOD_STYLES: Record<
  MascotMood,
  { glow: string; body: string; label: string; badge: string }
> = {
  calm: {
    glow: 'bg-blue-400',
    body: 'from-blue-500 to-indigo-700',
    label: 'Tinch',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  },
  happy: {
    glow: 'bg-emerald-400',
    body: 'from-emerald-400 to-teal-600',
    label: 'Xursand 😊',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  },
  strict: {
    glow: 'bg-orange-500',
    body: 'from-amber-500 to-red-600',
    label: "Qattiqqo'l 😠",
    badge: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
  },
  angry: {
    glow: 'bg-red-500',
    body: 'from-red-600 to-rose-800',
    label: 'Urishyapti 🤬',
    badge: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  },
  agitated: {
    glow: 'bg-red-400',
    body: 'from-red-500 to-rose-700',
    label: 'Jiddiy 😤',
    badge: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  },
  suspicious: {
    glow: 'bg-purple-500',
    body: 'from-purple-500 to-indigo-800',
    label: 'Shubhalanyapti 🤨',
    badge: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  },
  disappointed: {
    glow: 'bg-amber-500',
    body: 'from-slate-600 to-amber-800',
    label: 'Xafa 😔',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  },
};

export default function AIMascot({
  mood,
  isThinking,
  isSpeaking,
  isListening,
  className,
}: AIMascotProps) {
  const style = MOOD_STYLES[mood] || MOOD_STYLES.calm;
  const isAngryOrStrict = mood === 'angry' || mood === 'strict' || mood === 'agitated';

  return (
    <div
      className={twMerge(
        'relative w-44 h-44 flex flex-col items-center justify-center transition-all duration-500 select-none',
        className
      )}
    >
      {/* Glow effect */}
      <div
        className={clsx(
          'absolute inset-2 rounded-full blur-3xl opacity-35 transition-colors duration-700 ease-in-out',
          style.glow,
          (isThinking || isListening || mood === 'angry') && 'animate-pulse opacity-60'
        )}
      />

      {/* Listening pulse ring */}
      {isListening && (
        <div className="absolute w-36 h-36 rounded-full border-4 border-cyan-400 animate-ping opacity-60 pointer-events-none" />
      )}

      {/* Main body */}
      <div
        className={clsx(
          'relative w-32 h-32 shadow-2xl transition-all duration-500 ease-in-out flex items-center justify-center overflow-hidden bg-gradient-to-br',
          style.body,
          mood === 'angry' && 'scale-110 ring-4 ring-red-400/70',
          isThinking
            ? 'animate-[bounce_1.4s_infinite]'
            : mood === 'angry'
            ? 'animate-[pulse_0.9s_infinite]'
            : 'animate-[pulse_4s_infinite]'
        )}
        style={{
          borderRadius: isThinking
            ? '50%'
            : isAngryOrStrict
            ? '30% 70% 40% 60% / 50% 30% 70% 50%'
            : '35% 65% 70% 30% / 35% 55% 65% 45%',
        }}
      >
        <div className="flex flex-col items-center justify-center gap-1.5 mt-1">
          {/* Eyebrows for rich emotion */}
          <div className="flex gap-5 h-2 items-center">
            <div
              className={clsx(
                'w-4 h-1 rounded-full bg-white/95 transition-all duration-300',
                mood === 'angry' && 'rotate-[26deg] translate-y-1',
                (mood === 'strict' || mood === 'agitated') && 'rotate-[16deg] translate-y-0.5',
                mood === 'suspicious' && '-rotate-[14deg] -translate-y-0.5',
                mood === 'disappointed' && '-rotate-[18deg] translate-y-0.5',
                mood === 'happy' && '-translate-y-1 -rotate-6',
                mood === 'calm' && 'opacity-0'
              )}
            />
            <div
              className={clsx(
                'w-4 h-1 rounded-full bg-white/95 transition-all duration-300',
                mood === 'angry' && '-rotate-[26deg] translate-y-1',
                (mood === 'strict' || mood === 'agitated') && '-rotate-[16deg] translate-y-0.5',
                mood === 'suspicious' && 'rotate-[4deg] translate-y-0.5',
                mood === 'disappointed' && 'rotate-[18deg] translate-y-0.5',
                mood === 'happy' && '-translate-y-1 rotate-6',
                mood === 'calm' && 'opacity-0'
              )}
            />
          </div>

          {/* Eyes */}
          <div className="flex gap-5 items-center">
            <div
              className={clsx(
                'bg-white rounded-full transition-all duration-300',
                mood === 'calm' && 'w-3 h-5',
                mood === 'happy' && 'w-4 h-2.5 rounded-t-full translate-y-0.5',
                (mood === 'angry' || mood === 'strict' || mood === 'agitated') && 'w-4 h-3 rotate-12',
                mood === 'suspicious' && 'w-4 h-4',
                mood === 'disappointed' && 'w-3.5 h-2.5 opacity-85',
                isThinking && 'h-2 w-4 animate-ping'
              )}
            />
            <div
              className={clsx(
                'bg-white rounded-full transition-all duration-300',
                mood === 'calm' && 'w-3 h-5',
                mood === 'happy' && 'w-4 h-2.5 rounded-t-full translate-y-0.5',
                (mood === 'angry' || mood === 'strict' || mood === 'agitated') && 'w-4 h-3 -rotate-12',
                mood === 'suspicious' && 'w-4 h-1.5',
                mood === 'disappointed' && 'w-3.5 h-2.5 opacity-85',
                isThinking && 'h-2 w-4 animate-ping'
              )}
            />
          </div>

          {/* Mouth */}
          <div
            className={clsx(
              'bg-white transition-all duration-300 mt-1',
              isSpeaking
                ? 'w-5 h-4 rounded-full animate-pulse'
                : mood === 'happy'
                ? 'w-7 h-3 rounded-b-full'
                : mood === 'angry'
                ? 'w-7 h-2.5 rounded-t-full opacity-95'
                : mood === 'strict' || mood === 'agitated'
                ? 'w-7 h-1 rounded-full opacity-90'
                : mood === 'suspicious'
                ? 'w-5 h-1 rounded-full -rotate-6'
                : mood === 'disappointed'
                ? 'w-6 h-1.5 rounded-t-full opacity-80'
                : 'w-6 h-2 rounded-full',
              isThinking && 'w-3 h-3 mt-1.5 rounded-full'
            )}
          />
        </div>
      </div>

      {/* Emotion pill */}
      <span
        className={clsx(
          'mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide shadow-xs',
          style.badge
        )}
      >
        {isListening ? '🎙️ Eshitmoqda...' : isSpeaking ? '🔊 Gapirmoqda...' : style.label}
      </span>
    </div>
  );
}
