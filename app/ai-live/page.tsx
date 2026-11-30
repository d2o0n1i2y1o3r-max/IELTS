'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AIMascot, { MascotMood } from '@/components/AIMascot';
import { useAITutorMonitor } from '@/components/AITutorMonitorProvider';
import type { VisionAnalysisResponse } from '@/app/api/vision/route';
import {
  Camera,
  ImagePlus,
  Mic,
  MicOff,
  MonitorUp,
  MonitorStop,
  Settings,
  X,
  Volume2,
  VolumeX,
  RefreshCw,
} from 'lucide-react';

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
  abort?: () => void;
}

type RecognitionConstructor = new () => RecognitionInstance;

/**
 * Full-Screen Speaking AI Stage:
 * - Zero memory / chat history ("bunda xotira bo'lmasin")
 * - Zero typing / text inputs ("yozib ham bo'lmasin")
 * - Pure live voice + vision (All apps screen share, camera, photo upload)
 * - Strict PTT: Laptop/PC = hold Space; Phone/Tablet = hold center of screen
 */
export default function AILiveFullScreenPage() {
  const {
    settings,
    updateSettings,
    isScreenActive,
    startScreenMonitor,
    stopScreenMonitor,
    lastEmotion,
    lastWarning,
    lastDetectedApp,
  } = useAITutorMonitor();

  const [emotion, setEmotion] = useState<MascotMood>('calm');
  const [statusLabel, setStatusLabel] = useState('Gapirishga tayyor');
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const pttAllowedRef = useRef(false);
  const spaceHeldRef = useRef(false);
  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const spokenRef = useRef('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const detect = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches;
      const smallTouch = 'ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth < 1024;
      setIsTouchDevice(Boolean(coarse || smallTouch));
    };
    detect();
    window.addEventListener('resize', detect);
    return () => window.removeEventListener('resize', detect);
  }, []);

  // Sync background app-monitor emotion & voice alert into big screen
  useEffect(() => {
    if (lastWarning) {
      setEmotion(lastEmotion || 'angry');
      setStatusLabel(lastWarning);
    } else if (lastDetectedApp) {
      setEmotion(lastEmotion || 'calm');
    }
  }, [lastEmotion, lastWarning, lastDetectedApp]);

  const stopCamera = useCallback(() => {
    cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
    cameraStreamRef.current = null;
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      recognitionRef.current?.abort?.();
      window.speechSynthesis?.cancel();
    };
  }, [stopCamera]);

  const speakResponse = useCallback(
    (text: string, mood: MascotMood = 'calm') => {
      if (!settings.voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis || !text.trim()) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text.replace(/[*#`😠🚨❌✅]/g, ''));
        u.lang = settings.language === 'ru' ? 'ru-RU' : settings.language === 'en' ? 'en-US' : 'uz-UZ';
        if (mood === 'angry' || mood === 'strict') {
          u.rate = 1.06;
          u.pitch = 0.84;
        } else if (mood === 'happy') {
          u.rate = 1.0;
          u.pitch = 1.1;
        } else {
          u.rate = 0.96;
          u.pitch = 1.0;
        }
        u.onstart = () => setIsSpeaking(true);
        u.onend = () => setIsSpeaking(false);
        u.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(u);
      } catch {
        setIsSpeaking(false);
      }
    },
    [settings.voiceEnabled, settings.language]
  );

  // Stateless single-turn voice request — NO history stored or sent ("bunda xotira bo'lmasin")
  const handleSpokenQuery = useCallback(
    async (spokenText: string) => {
      const cleaned = spokenText.trim();
      if (!cleaned) return;
      setIsThinking(true);
      setStatusLabel('O‘ylayapti...');
      try {
        const res = await fetch('/api/ai-tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'chat',
            language: settings.language,
            skill: 'speaking-live',
            taskTitle: 'IELTS Jonli Dars va Nazorat',
            message: cleaned,
            currentApp: lastDetectedApp || 'Katta Ekran AI',
            history: [], // Stateless: no memory retained!
          }),
        });
        const data = await res.json();
        const nextMood: MascotMood = data.emotion || 'calm';
        setEmotion(nextMood);
        const replyText = data.reply || 'Tushundim, darsni davom ettiring!';
        setStatusLabel(replyText);
        speakResponse(replyText, nextMood);
      } catch {
        setEmotion('strict');
        setStatusLabel("Tarmoq bilan aloqa uzildi.");
      } finally {
        setIsThinking(false);
      }
    },
    [settings.language, lastDetectedApp, speakResponse]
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
    const SpeechRecognition =
      (
        window as Window & {
          SpeechRecognition?: RecognitionConstructor;
          webkitSpeechRecognition?: RecognitionConstructor;
        }
      ).SpeechRecognition ||
      (window as Window & { webkitSpeechRecognition?: RecognitionConstructor }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatusLabel('Brauzer ovoz tanishni qo‘llab-quvvatlamaydi (Chrome/Edge ishlating).');
      return;
    }

    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    spokenRef.current = '';

    const rec = new SpeechRecognition();
    rec.lang = settings.language === 'ru' ? 'ru-RU' : settings.language === 'en' ? 'en-US' : 'uz-UZ';
    rec.continuous = true;
    rec.interimResults = true;

    rec.onstart = () => {
      setListening(true);
      setStatusLabel('Eshitmoqda...');
    };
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
      if (said) {
        handleSpokenQuery(said);
      } else {
        setStatusLabel('Gapirishga tayyor');
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setListening(false);
      pttAllowedRef.current = false;
    }
  }, [listening, isThinking, settings.language, handleSpokenQuery]);

  // Desktop: ONLY Spacebar hold triggers mic
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      e.preventDefault();
      spaceHeldRef.current = true;
      pttAllowedRef.current = true;
      startListening();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || !spaceHeldRef.current) return;
      spaceHeldRef.current = false;
      e.preventDefault();
      stopListening();
    };
    const onBlur = () => {
      if (spaceHeldRef.current) {
        spaceHeldRef.current = false;
        stopListening();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [startListening, stopListening]);

  // Vision helper for Photo upload / Camera capture (zero memory stored)
  const analyzeImage = async (dataUrl: string) => {
    setIsThinking(true);
    setStatusLabel('Tasvir tekshirilmoqda...');
    try {
      const res = await fetch('/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: dataUrl,
          language: settings.language,
          mode: 'submission',
          task: 'Check if student is doing IELTS study or using another app/ChatGPT. Identify exact errors if this is written work, or scold and ask "Nima uchun bunday qilyapsan? Nima uchun dars qilmayapsan?" if off-task/AI.',
        }),
      });
      const data: VisionAnalysisResponse = await res.json();
      const nextMood: MascotMood = data.emotion || (data.aiDetected || !data.onTask ? 'angry' : 'calm');
      setEmotion(nextMood);
      const spoken = data.scoldMessage || data.feedback || data.result || 'Tekshirildi.';
      setStatusLabel(spoken);
      speakResponse(spoken, nextMood);
    } catch {
      setStatusLabel('Rasmni tekshirib bo‘lmadi.');
    } finally {
      setIsThinking(false);
    }
  };

  const openCamera = async (modeOverride?: 'environment' | 'user') => {
    if (!navigator.mediaDevices?.getUserMedia) return;
    const nextFacing = modeOverride || facingMode;
    try {
      cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: nextFacing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      cameraStreamRef.current = stream;
      setCameraOpen(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setStatusLabel('Kamera ruxsati berilmadi.');
    }
  };

  const captureCameraAndCheck = async () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c || !v.videoWidth) return;
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')?.drawImage(v, 0, 0, v.videoWidth, v.videoHeight);
    const dataUrl = c.toDataURL('image/jpeg', 0.8);
    await analyzeImage(dataUrl);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        analyzeImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const bgGradient =
    emotion === 'angry'
      ? 'from-red-950 via-rose-950 to-slate-950'
      : emotion === 'strict' || emotion === 'disappointed'
      ? 'from-amber-950 via-slate-950 to-red-950'
      : emotion === 'happy'
      ? 'from-emerald-950 via-teal-950 to-slate-950'
      : emotion === 'suspicious'
      ? 'from-purple-950 via-indigo-950 to-slate-950'
      : 'from-slate-950 via-blue-950 to-indigo-950';

  return (
    <div
      className={`fixed inset-0 z-50 bg-gradient-to-br ${bgGradient} text-white flex flex-col justify-between p-4 sm:p-8 select-none overflow-hidden transition-colors duration-700`}
    >
      {/* Top minimal bar */}
      <header className="flex items-center justify-between gap-3 z-20">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              isScreenActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
            }`}
          />
          <span className="text-xs font-bold tracking-wider uppercase text-white/80">
            {isScreenActive
              ? `Barcha ilovalar kuzatuvda ${lastDetectedApp ? `• ${lastDetectedApp}` : ''}`
              : 'Katta Ekran AI (Xotirasiz • Yozishsiz)'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateSettings({ voiceEnabled: !settings.voiceEnabled })}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition"
            title="Ovoz"
          >
            {settings.voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-red-300" />}
          </button>
          <Link
            href="/settings"
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition"
            title="Sozlamalar"
          >
            <Settings className="w-5 h-5" />
          </Link>
          <Link
            href="/ai-tutor"
            className="p-2.5 rounded-full bg-white/10 hover:bg-red-500/40 backdrop-blur-md transition"
            title="Chiqish"
          >
            <X className="w-5 h-5" />
          </Link>
        </div>
      </header>

      {/* Center Stage: Giant AI Mascot (On Phone/Tablet, holding center talks!) */}
      <main
        onPointerDown={(e) => {
          if (!isTouchDevice) return;
          e.preventDefault();
          pttAllowedRef.current = true;
          startListening();
        }}
        onPointerUp={() => {
          if (!isTouchDevice) return;
          stopListening();
        }}
        onPointerCancel={() => {
          if (!isTouchDevice) return;
          stopListening();
        }}
        onContextMenu={(e) => e.preventDefault()}
        className="flex-1 flex flex-col items-center justify-center text-center relative touch-none cursor-pointer"
      >
        <div className="transform scale-125 sm:scale-150 my-8">
          <AIMascot
            mood={emotion}
            isThinking={isThinking}
            isSpeaking={isSpeaking}
            isListening={listening}
          />
        </div>

        {/* Live ephemeral voice caption (NEVER saved, NO history, NO text input) */}
        <p className="mt-8 max-w-2xl px-4 text-base sm:text-xl font-bold text-white/95 leading-relaxed drop-shadow">
          {statusLabel}
        </p>

        {/* Clear PTT instruction */}
        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur-md">
          {listening ? <Mic className="w-4 h-4 text-red-400 animate-pulse" /> : <MicOff className="w-4 h-4" />}
          {isTouchDevice
            ? listening
              ? 'Gapiring... qo‘yib yuborsangiz to‘xtaydi'
              : 'Telefon / Planshet: Ekran o‘rtasini bosib turib gapiring'
            : listening
            ? 'Eshitilmoqda... [SPACE] ni qo‘yib yuboring'
            : 'Noutbuk / PC: [SPACE] tugmasini bosib turib gapiring (aks holda AI eshitmaydi)'}
        </div>

        {/* Camera live overlay preview if user opened camera */}
        <video
          ref={videoRef}
          muted
          playsInline
          className={`mt-4 w-64 h-40 rounded-2xl object-cover border-2 border-white/30 shadow-xl ${
            cameraOpen ? 'block' : 'hidden'
          }`}
        />
        <canvas ref={canvasRef} className="hidden" />
      </main>

      {/* Bottom Vision Quick Controls ONLY (Zero Text Inputs) */}
      <footer className="flex flex-wrap items-center justify-center gap-3 z-20 pb-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isThinking}
          className="inline-flex items-center gap-2 rounded-2xl bg-purple-600/90 hover:bg-purple-500 px-4 py-3 text-xs font-bold shadow-lg backdrop-blur-md transition"
        >
          <ImagePlus className="w-4 h-4" /> Rasm tashlash
        </button>

        {!cameraOpen ? (
          <button
            type="button"
            onClick={() => openCamera()}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600/90 hover:bg-blue-500 px-4 py-3 text-xs font-bold shadow-lg backdrop-blur-md transition"
          >
            <Camera className="w-4 h-4" /> Kamera
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={captureCameraAndCheck}
              disabled={isThinking}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 px-4 py-3 text-xs font-bold shadow-lg"
            >
              <Camera className="w-4 h-4" /> Kameradan tekshirish
            </button>
            <button
              type="button"
              onClick={() => {
                const next = facingMode === 'environment' ? 'user' : 'environment';
                setFacingMode(next);
                openCamera(next);
              }}
              className="p-3 rounded-2xl bg-white/15 hover:bg-white/25"
              title="Kamerani aylantirish"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="p-3 rounded-2xl bg-red-600/80 hover:bg-red-500"
              title="Kamerani yopish"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {!isScreenActive ? (
          <button
            type="button"
            onClick={startScreenMonitor}
            className="inline-flex items-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 px-4 py-3 text-xs font-bold backdrop-blur-md transition"
          >
            <MonitorUp className="w-4 h-4" /> Barcha ilovalarni ko‘rish
          </button>
        ) : (
          <button
            type="button"
            onClick={stopScreenMonitor}
            className="inline-flex items-center gap-2 rounded-2xl bg-red-600/90 hover:bg-red-500 px-4 py-3 text-xs font-bold backdrop-blur-md transition"
          >
            <MonitorStop className="w-4 h-4" /> Ekran kuzatuvini to‘xtatish
          </button>
        )}
      </footer>
    </div>
  );
}
