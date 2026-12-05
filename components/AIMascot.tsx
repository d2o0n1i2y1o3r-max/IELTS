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
  { glow: string; jacket: string; accent: string; label: string; badge: string }
> = {
  calm: {
    glow: 'bg-sky-400',
    jacket: '#2563EB',
    accent: '#38BDF8',
    label: 'Tinch',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300',
  },
  happy: {
    glow: 'bg-emerald-400',
    jacket: '#059669',
    accent: '#34D399',
    label: 'Xursand 😊',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300',
  },
  strict: {
    glow: 'bg-amber-500',
    jacket: '#D97706',
    accent: '#FBBF24',
    label: "Qattiqqo'l 😠",
    badge: 'bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300',
  },
  angry: {
    glow: 'bg-red-500',
    jacket: '#DC2626',
    accent: '#FCA5A5',
    label: 'Urishyapti 🤬',
    badge: 'bg-red-100 text-red-700 dark:bg-red-950/80 dark:text-red-300',
  },
  agitated: {
    glow: 'bg-rose-500',
    jacket: '#E11D48',
    accent: '#FDA4AF',
    label: 'Jiddiy 😤',
    badge: 'bg-red-100 text-red-700 dark:bg-red-950/80 dark:text-red-300',
  },
  suspicious: {
    glow: 'bg-purple-500',
    jacket: '#7C3AED',
    accent: '#C4B5FD',
    label: 'Shubhalanyapti 🤨',
    badge: 'bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300',
  },
  disappointed: {
    glow: 'bg-amber-600',
    jacket: '#475569',
    accent: '#FCD34D',
    label: 'Xafa 😔',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300',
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
  const isAngry = mood === 'angry' || mood === 'agitated';
  const isStrict = mood === 'strict';
  const isHappy = mood === 'happy';
  const isSuspicious = mood === 'suspicious' || isThinking;
  const isDisappointed = mood === 'disappointed';

  // Body animation matches current emotional/activity state
  const bodyAnim = isAngry
    ? 'animate-[aiScoldShake_0.45s_ease-in-out_infinite]'
    : isHappy
    ? 'animate-[aiHappyBounce_1.1s_ease-in-out_infinite]'
    : isListening
    ? 'animate-[aiListenTilt_1.4s_ease-in-out_infinite]'
    : 'animate-[aiFloat_3s_ease-in-out_infinite]';

  // Left arm gesture based on state
  const leftArmAnim = isSpeaking
    ? 'animate-[aiTalkLeft_0.65s_ease-in-out_infinite]'
    : isHappy
    ? 'animate-[aiCheerLeft_0.9s_ease-in-out_infinite]'
    : isAngry
    ? 'animate-[aiCheerLeft_0.45s_ease-in-out_infinite]'
    : '';

  // Right arm gesture based on state
  const rightArmAnim = isListening
    ? 'animate-[aiListenTilt_0.9s_ease-in-out_infinite]'
    : isSpeaking
    ? 'animate-[aiTalkRight_0.6s_ease-in-out_infinite]'
    : isHappy
    ? 'animate-[aiCheerRight_0.9s_ease-in-out_infinite]'
    : isStrict || isAngry
    ? 'animate-[aiStrictPoint_0.5s_ease-in-out_infinite]'
    : isSuspicious
    ? ''
    : 'animate-[aiWaveRight_2.4s_ease-in-out_infinite]';

  return (
    <div
      className={twMerge(
        'relative w-48 h-48 flex flex-col items-center justify-center transition-all duration-500 select-none',
        className
      )}
    >
      {/* Ambient aura */}
      <div
        className={clsx(
          'absolute inset-3 rounded-full blur-3xl opacity-45 transition-colors duration-700',
          style.glow,
          (isThinking || isListening || isAngry || isSpeaking) && 'animate-pulse opacity-70'
        )}
      />

      {/* Listening wave rings */}
      {isListening && (
        <div className="absolute w-40 h-40 rounded-full border-4 border-cyan-400/80 animate-ping pointer-events-none" />
      )}

      {/* Humanoid Character SVG */}
      <div className={clsx('relative z-10 w-40 h-40', bodyAnim)}>
        <svg
          viewBox="0 0 220 215"
          className="w-full h-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)] overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFE1C6" />
              <stop offset="100%" stopColor="#F5BA93" />
            </linearGradient>
            <linearGradient id="hairGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id="shirtGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>

          {/* Thinking floating sparks */}
          {isThinking && (
            <g>
              <circle cx="164" cy="28" r="4" fill="#FDE047" className="animate-ping" />
              <circle cx="178" cy="42" r="3" fill="#38BDF8" className="animate-bounce" />
              <circle cx="52" cy="36" r="3.5" fill="#C084FC" className="animate-pulse" />
            </g>
          )}

          {/* Happy celebration sparkles */}
          {isHappy && (
            <g>
              <path d="M36 42 L39 34 L42 42 L50 45 L42 48 L39 56 L36 48 L28 45 Z" fill="#FDE047" className="animate-pulse" />
              <path d="M178 40 L180 34 L182 40 L188 42 L182 44 L180 50 L178 44 L172 42 Z" fill="#34D399" className="animate-pulse" />
            </g>
          )}

          {/* ─── LEFT ARM & HAND (Viewer's left = character's right) ─── */}
          <g
            style={{ transformOrigin: '72px 134px' }}
            className={leftArmAnim}
          >
            {isHappy || isAngry ? (
              // Raised cheering / scolding left arm
              <g>
                <path
                  d="M72 134 Q42 114 34 78"
                  stroke={style.jacket}
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                {/* Hand */}
                <circle cx="33" cy="73" r="10" fill="url(#skinGrad)" stroke="#E2A47E" strokeWidth="1.5" />
                <path d="M26 67 L24 58 M31 64 L31 55 M36 64 L38 56 M41 68 L45 61" stroke="#F5BA93" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            ) : isDisappointed ? (
              // Resting low arm
              <g>
                <path d="M72 136 Q52 160 58 186" stroke={style.jacket} strokeWidth="17" strokeLinecap="round" />
                <circle cx="58" cy="190" r="9" fill="url(#skinGrad)" stroke="#E2A47E" strokeWidth="1.5" />
              </g>
            ) : (
              // Natural gesturing left arm
              <g>
                <path
                  d="M72 136 Q42 152 38 172"
                  stroke={style.jacket}
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                {/* Cuff */}
                <path d="M40 165 L37 172" stroke="#FFFFFF" strokeWidth="19" strokeLinecap="round" />
                {/* Open hand with fingers */}
                <circle cx="35" cy="177" r="9.5" fill="url(#skinGrad)" stroke="#E2A47E" strokeWidth="1.5" />
                <path d="M27 177 L21 174 M28 183 L23 187 M35 185 L34 192" stroke="#F5BA93" strokeWidth="3" strokeLinecap="round" />
              </g>
            )}
          </g>

          {/* ─── RIGHT ARM & HAND (Viewer's right = character's left) ─── */}
          <g
            style={{ transformOrigin: '148px 134px' }}
            className={rightArmAnim}
          >
            {isListening ? (
              // Hand cupped near ear
              <g>
                <path d="M148 134 Q182 122 172 86" stroke={style.jacket} strokeWidth="18" strokeLinecap="round" />
                <circle cx="169" cy="82" r="10" fill="url(#skinGrad)" stroke="#E2A47E" strokeWidth="1.5" />
                <path d="M167 74 L165 65 M172 74 L173 65 M176 77 L181 70" stroke="#F5BA93" strokeWidth="3" strokeLinecap="round" />
              </g>
            ) : isSuspicious ? (
              // Hand touching chin thinking pose
              <g>
                <path d="M148 136 Q178 148 132 122" stroke={style.jacket} strokeWidth="17" strokeLinecap="round" />
                <circle cx="127" cy="119" r="9" fill="url(#skinGrad)" stroke="#E2A47E" strokeWidth="1.5" />
              </g>
            ) : isDisappointed ? (
              // Hand near forehead
              <g>
                <path d="M148 134 Q184 114 148 70" stroke={style.jacket} strokeWidth="17" strokeLinecap="round" />
                <circle cx="144" cy="68" r="9.5" fill="url(#skinGrad)" stroke="#E2A47E" strokeWidth="1.5" />
              </g>
            ) : isStrict || isAngry ? (
              // Teacher strict pointing upward / scolding finger
              <g>
                <path d="M148 134 Q182 118 184 82" stroke={style.jacket} strokeWidth="18" strokeLinecap="round" />
                <circle cx="184" cy="78" r="9.5" fill="url(#skinGrad)" stroke="#E2A47E" strokeWidth="1.5" />
                <path d="M184 71 L184 54" stroke="#FFE1C6" strokeWidth="4.5" strokeLinecap="round" />
              </g>
            ) : (
              // Friendly raised waving / cheering right hand
              <g>
                <path d="M148 134 Q182 118 186 80" stroke={style.jacket} strokeWidth="18" strokeLinecap="round" />
                <path d="M185 88 L186 82" stroke="#FFFFFF" strokeWidth="19" strokeLinecap="round" />
                <circle cx="187" cy="74" r="10" fill="url(#skinGrad)" stroke="#E2A47E" strokeWidth="1.5" />
                <path
                  d="M179 68 L175 59 M184 65 L184 55 M190 65 L192 56 M195 69 L200 62"
                  stroke="#F5BA93"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>

          {/* ─── TORSO / TEACHER JACKET ─── */}
          <path
            d="M66 196 C66 150, 74 128, 110 128 C146 128, 154 150, 154 196 Z"
            fill={style.jacket}
          />
          {/* White shirt V-collar */}
          <path d="M92 128 L110 166 L128 128 Z" fill="url(#shirtGrad)" />
          {/* Tie / Badge */}
          <path d="M106 135 L114 135 L116 158 L110 166 L104 158 Z" fill={style.accent} />
          {/* Glowing AI emblem on lapel */}
          <circle cx="131" cy="156" r="6" fill={style.accent} opacity="0.9" />
          <circle cx="131" cy="156" r="2.8" fill="#FFFFFF" />

          {/* Neck */}
          <rect x="98" y="110" width="24" height="24" rx="10" fill="#F5BA93" />

          {/* ─── HEAD & HAIR ─── */}
          {/* Ears */}
          <ellipse cx="64" cy="80" rx="8" ry="12" fill="#F5BA93" />
          <ellipse cx="156" cy="80" rx="8" ry="12" fill="#F5BA93" />
          {/* Headset mic tip for AI Ustoz */}
          <circle cx="158" cy="80" r="6" fill="#0F172A" stroke={style.accent} strokeWidth="2.5" />
          <path d="M158 84 Q152 103 125 104" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="123" cy="104" r="3" fill={style.accent} />

          {/* Face oval */}
          <rect x="68" y="34" width="84" height="86" rx="40" fill="url(#skinGrad)" />

          {/* Stylized Hair */}
          <path
            d="M66 68 C64 36, 86 18, 112 20 C138 20, 156 38, 154 68 C148 48, 134 42, 112 44 C94 45, 76 48, 66 68 Z"
            fill="url(#hairGrad)"
          />
          <path
            d="M84 30 Q108 16 132 32"
            stroke="#334155"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Cheeks blush */}
          <ellipse cx="83" cy="88" rx="7" ry="4" fill="#FB7185" opacity={isAngry ? 0.5 : 0.25} />
          <ellipse cx="137" cy="88" rx="7" ry="4" fill="#FB7185" opacity={isAngry ? 0.5 : 0.25} />

          {/* Eyebrows */}
          <g>
            {isAngry || isStrict ? (
              <>
                <path d="M80 62 L98 69" stroke="#0F172A" strokeWidth="4.2" strokeLinecap="round" />
                <path d="M140 62 L122 69" stroke="#0F172A" strokeWidth="4.2" strokeLinecap="round" />
              </>
            ) : isSuspicious ? (
              <>
                <path d="M80 62 Q89 56 98 62" stroke="#0F172A" strokeWidth="3.8" strokeLinecap="round" />
                <path d="M122 66 L140 64" stroke="#0F172A" strokeWidth="3.8" strokeLinecap="round" />
              </>
            ) : isDisappointed ? (
              <>
                <path d="M80 68 L98 62" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M140 68 L122 62" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M80 63 Q89 58 98 63" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M122 63 Q131 58 140 63" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* Eyes */}
          <g style={{ transformOrigin: '110px 76px' }} className="animate-[aiBlink_4.5s_infinite]">
            {isHappy ? (
              <>
                <path d="M82 78 Q89 70 96 78" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" fill="none" />
                <path d="M124 78 Q131 70 138 78" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" fill="none" />
              </>
            ) : (
              <>
                <circle cx="89" cy="76" r="7" fill="#FFFFFF" />
                <circle cx="89" cy="76" r="4.3" fill="#0F172A" />
                <circle cx="91" cy="74" r="1.6" fill="#FFFFFF" />

                <circle cx="131" cy="76" r="7" fill="#FFFFFF" />
                <circle cx="131" cy="76" r="4.3" fill="#0F172A" />
                <circle cx="133" cy="74" r="1.6" fill="#FFFFFF" />
              </>
            )}
          </g>

          {/* Smart lightweight glasses frame */}
          <g stroke="#334155" strokeWidth="2.2" opacity="0.85">
            <rect x="77" y="67" width="24" height="18" rx="6" fill="none" />
            <rect x="119" y="67" width="24" height="18" rx="6" fill="none" />
            <line x1="101" y1="75" x2="119" y2="75" />
          </g>

          {/* Nose */}
          <path d="M110 78 Q113 87 108 89" stroke="#D99B72" strokeWidth="2.3" strokeLinecap="round" fill="none" />

          {/* Mouth */}
          <g style={{ transformOrigin: '110px 101px' }} className={isSpeaking ? 'animate-[aiMouthTalk_0.28s_ease-in-out_infinite]' : ''}>
            {isSpeaking ? (
              <ellipse cx="110" cy="101" rx="8" ry="6" fill="#7F1D1D" stroke="#0F172A" strokeWidth="2" />
            ) : isHappy ? (
              <path d="M96 97 Q110 111 124 97 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
            ) : isAngry ? (
              <path d="M97 105 Q110 95 123 105" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            ) : isStrict ? (
              <line x1="99" y1="102" x2="121" y2="102" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
            ) : isSuspicious ? (
              <path d="M100 102 Q112 100 120 97" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
            ) : isDisappointed ? (
              <path d="M99 105 Q110 98 121 105" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
            ) : (
              <path d="M98 99 Q110 108 122 99" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            )}
          </g>
        </svg>
      </div>

      {/* Emotion badge */}
      <span
        className={clsx(
          'relative z-10 mt-1 px-3 py-0.5 rounded-full text-[11px] font-bold tracking-wide shadow-sm backdrop-blur-md',
          style.badge
        )}
      >
        {isListening ? '🎙️ Eshitmoqda...' : isSpeaking ? '🔊 Gapirmoqda...' : style.label}
      </span>
    </div>
  );
}
