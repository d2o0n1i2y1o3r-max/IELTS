'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import AIMascot, { MascotMood } from '@/components/AIMascot';
import AITutorVision from '@/components/AITutorVision';
import type { VisionAnalysisResponse } from '@/app/api/vision/route';
import { GraduationCap, Mic, MicOff, X, ExternalLink, Send, Volume2 } from 'lucide-react';

interface RecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type RecognitionConstructor = new () => RecognitionInstance;

export default function GlobalAITutor() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [emotion, setEmotion] = useState<MascotMood>('calm');
  const [reply, setReply] = useState("Salom! Men AI Ustozingman. Savol ber, rasm tashla yoki ekraningni ko‘rsat!");
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [textInput, setTextInput] = useState('');

  const pttAllowedRef = useRef(false);
  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const spokenRef = useRef('');
  const spaceHeldRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    const smallTouch = 'ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth < 1024;
    setIsTouchDevice(Boolean(coarse || smallTouch));
  }, []);

  const speak = useCallback((text: string, moodToUse: MascotMood = 'calm') => {
    if (typeof window === 'undefined' || !window.speechSynthesis || !text.trim()) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[*#`😠🚨❌✅]/g, ''));
      u.lang = 'uz-UZ';
      u.rate = moodToUse === 'angry' || moodToUse === 'strict' ? 1.05 : 0.95;
      u.pitch = moodToUse === 'angry' ? 0.85 : moodToUse === 'happy' ? 1.1 : 1.0;
      u.onstart = () => setIsSpeaking(true);
      u.onend = () => setIsSpeaking(false);
      u.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(u);
    } catch {
      setIsSpeaking(false);
    }
  }, []);

  const sendMessage = useCallback(
    async (msg: string) => {
      if (!msg.trim() || isThinking) return;
      setIsThinking(true);
      try {
        const res = await fetch('/api/ai-tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'chat',
            language: 'uz',
            skill: pathname || 'general',
            taskTitle: `Sahifa: ${pathname}`,
            message: msg.trim(),
            currentApp: `IELTSPrep (${pathname})`,
          }),
        });
        const data = await res.json();
        const nextMood: MascotMood = data.emotion || 'calm';
        setEmotion(nextMood);
        if (data.reply) {
          setReply(data.reply);
          speak(data.reply, nextMood);
        }
      } catch {
        setReply("Ulanishda xatolik yuz berdi.");
      } finally {
        setIsThinking(false);
      }
    },
    [isThinking, pathname, speak]
  );

  const stopListening = useCallback(() => {
    pttAllowedRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {}
    setListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (!pttAllowedRef.current || listening || isThinking) return;
    const SpeechRecognition = (
      window as Window & {
        SpeechRecognition?: RecognitionConstructor;
        webkitSpeechRecognition?: RecognitionConstructor;
      }
    ).SpeechRecognition || (
      window as Window & { webkitSpeechRecognition?: RecognitionConstructor }
    ).webkitSpeechRecognition;

    if (!SpeechRecognition) return;
    window.speechSynthesis?.cancel();
    spokenRef.current = '';

    const rec = new SpeechRecognition();
    rec.lang = 'uz-UZ';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onstart = () => setListening(true);
    rec.onresult = (event: any) => {
      if (!pttAllowedRef.current) return;
      let t = '';
      for (let i = 0; i < event.results.length; i += 1) {
        t += `${event.results[i][0].transcript} `;
      }
      spokenRef.current = t.trim();
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => {
      setListening(false);
      const said = spokenRef.current.trim();
      spokenRef.current = '';
      if (said) sendMessage(said);
    };
    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setListening(false);
      pttAllowedRef.current = false;
    }
  }, [listening, isThinking, sendMessage]);

  // Desktop Spacebar PTT ONLY when GlobalAITutor drawer is open
  useEffect(() => {
    if (!open || isTouchDevice) return;
    const onDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target?.matches('input, textarea, select, [contenteditable="true"]') && !e.ctrlKey) return;
      e.preventDefault();
      spaceHeldRef.current = true;
      pttAllowedRef.current = true;
      startListening();
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || !spaceHeldRef.current) return;
      spaceHeldRef.current = false;
      e.preventDefault();
      stopListening();
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [open, isTouchDevice, startListening, stopListening]);

  // Hide on dedicated full-screen / auth / active lesson pages
  if (
    pathname === '/ai-tutor' ||
    pathname === '/ai-live' ||
    pathname === '/voice-only' ||
    pathname === '/auth' ||
    pathname?.startsWith('/learn/lesson/')
  ) {
    return null;
  }

  const handleVisionResult = (analysis: VisionAnalysisResponse) => {
    const nextMood: MascotMood = analysis.emotion || (analysis.aiDetected || !analysis.onTask ? 'angry' : 'calm');
    setEmotion(nextMood);
    const msg = analysis.scoldMessage || analysis.feedback || analysis.result;
    setReply(msg);
    speak(msg, nextMood);
  };

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-indigo-600 px-4 py-3 text-xs font-extrabold text-white shadow-xl shadow-brand-500/30 hover:scale-105 active:scale-95 transition"
          title="AI Ustozni ochish"
        >
          <GraduationCap className="w-5 h-5" />
          <span>AI Ustoz</span>
        </button>
      ) : (
        <div className="fixed bottom-4 right-4 z-50 w-[340px] max-w-[calc(100vw-2rem)] rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl p-4 space-y-3 max-h-[85vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-brand-600" />
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">AI Ustoz Nazorati</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Link
                href="/ai-tutor"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40"
                title="To'liq AI Ustoz sahifasi"
              >
                <ExternalLink className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  setOpen(false);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <AIMascot
              mood={emotion}
              isThinking={isThinking}
              isSpeaking={isSpeaking}
              isListening={listening}
              className="w-32 h-32 scale-90"
            />
            <div
              className={`mt-1 w-full rounded-2xl p-3 text-xs leading-relaxed ${
                emotion === 'angry'
                  ? 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/50 dark:text-red-200 dark:border-red-900'
                  : 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <p className="whitespace-pre-line">{reply}</p>
              <button
                type="button"
                onClick={() => speak(reply, emotion)}
                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-400"
              >
                <Volume2 className="w-3.5 h-3.5" /> Eshitish
              </button>
            </div>
          </div>

          {/* Device-aware PTT reminder / Touch button */}
          {!isTouchDevice ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-3 py-2 text-[11px] font-semibold text-center text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1.5">
              {listening ? <Mic className="w-3.5 h-3.5 text-red-500 animate-pulse" /> : <MicOff className="w-3.5 h-3.5" />}
              {listening ? 'Eshitilmoqda... SPACE qo‘yib yuboring' : '[SPACE] ni bosib turib gapiring'}
            </div>
          ) : (
            <div className="text-[11px] text-center font-semibold text-brand-600 dark:text-brand-400">
              Ekran o‘rtasidagi tugmani bosib turib gapiring
            </div>
          )}

          {/* Vision upload/camera/screen inside widget */}
          <AITutorVision
            language="uz"
            assignedTask={`Current page: ${pathname}`}
            onVisionAnalysis={handleVisionResult}
            compact
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!textInput.trim()) return;
              const q = textInput;
              setTextInput('');
              sendMessage(q);
            }}
            className="flex gap-2"
          >
            <input
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Ustozga yozing..."
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs outline-none"
            />
            <button
              type="submit"
              disabled={isThinking || !textInput.trim()}
              className="rounded-xl bg-brand-600 px-3 py-2 text-white disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Centered screen hold-to-talk for Phone/Tablet when widget is open */}
      {open && isTouchDevice && (
        <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[60]">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              pttAllowedRef.current = true;
              startListening();
            }}
            onPointerUp={stopListening}
            onPointerCancel={stopListening}
            onContextMenu={(e) => e.preventDefault()}
            className={`select-none touch-none flex flex-col items-center justify-center rounded-full shadow-2xl border-4 transition-all ${
              listening
                ? 'w-28 h-28 bg-red-600 border-red-200 text-white scale-110'
                : 'w-20 h-20 bg-brand-600/90 border-white text-white'
            }`}
          >
            <Mic className="w-6 h-6" />
            <span className="text-[10px] font-extrabold mt-0.5">
              {listening ? 'Gapiring' : 'Bosib turing'}
            </span>
          </button>
        </div>
      )}
    </>
  );
}
