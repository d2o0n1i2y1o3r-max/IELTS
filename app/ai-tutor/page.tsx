'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AIMascot, { MascotMood } from '@/components/AIMascot';
import { useAITutorMonitor } from '@/components/AITutorMonitorProvider';
import { speakWithAI, stopAISpeech, transcribeWithMuxlisa } from '@/lib/ai-speech';
import type { VisionAnalysisResponse, VisionErrorItem } from '@/app/api/vision/route';
import {
  Camera,
  ImagePlus,
  Mic,
  MicOff,
  MonitorUp,
  MonitorStop,
  RefreshCw,
  Settings,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Maximize2,
  Minimize2,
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

const IELTS_VOICE_TASKS: Record<'uz' | 'ru' | 'en', string[]> = {
  uz: [
    "IELTS Writing Task 2: Texnologiyaning ta'limga foydasi va zarari haqida daftarga 150-250 so'zli essay yozing va rasmga olib tashlang!",
    "IELTS Speaking Part 2: O'zingiz o'qigan eng foydali kitob haqida 1-2 daqiqa ingliz tilida gapirib bering!",
    "IELTS Writing Task 1: Shaharingizdagi transport muammolari va yechimlari haqida rasmiy xat/insho yozing va rasmni ko'rsating!",
    "IELTS Grammar & Essay: 'Global warming can only be solved by governments.' Fikringizni ingliz tilida ovoz bilan tushuntiring yoki daftarga yozib rasmga oling!",
  ],
  ru: [
    "IELTS Writing Task 2: Напишите в тетради эссе (150–250 слов) о плюсах и минусах технологий в образовании и отправьте фото!",
    "IELTS Speaking Part 2: Расскажите на английском языке о самой полезной книге, которую вы прочитали!",
    "IELTS Writing Task 1: Опишите проблему транспорта в вашем городе и отправьте фото своей работы!",
  ],
  en: [
    "IELTS Writing Task 2: Write a 150-250 word essay in your notebook about the pros and cons of technology in education, then upload a photo!",
    "IELTS Speaking Part 2: Speak for 1-2 minutes in English about the most useful book you have ever read!",
    "IELTS Writing Task 1: Write a formal letter proposing improvements to public transport in your city and show it on camera or photo!",
  ],
};

export default function AITutorPage() {
  const {
    settings,
    updateSettings,
    isScreenActive,
    startScreenMonitor,
    stopScreenMonitor,
    checkScreenNow,
    checking,
    lastEmotion,
    lastWarning,
    lastDetectedApp,
  } = useAITutorMonitor();

  const [emotion, setEmotion] = useState<MascotMood>('calm');
  const [liveMessage, setLiveMessage] = useState(
    'Gapirish uchun Space (telefonda ekran o‘rtasini) bosib turing yoki rasm / kamera / ekran ulang.'
  );
  const [currentTaskText, setCurrentTaskText] = useState('');
  const [errorsList, setErrorsList] = useState<VisionErrorItem[]>([]);
  const [aiDetected, setAiDetected] = useState(false);
  const [aiEvidence, setAiEvidence] = useState('');
  const [bandEstimate, setBandEstimate] = useState<number | null>(null);

  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isFullScreen, setIsFullScreen] = useState(true);

  const pttAllowedRef = useRef(false);
  const spaceHeldRef = useRef(false);
  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);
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

  // Sync alerts from background all-app screen monitor
  useEffect(() => {
    if (lastWarning) {
      setEmotion(lastEmotion || 'angry');
      setLiveMessage(lastWarning);
    } else if (lastDetectedApp) {
      setEmotion(lastEmotion || 'calm');
    }
  }, [lastWarning, lastDetectedApp, lastEmotion]);

  const stopCamera = useCallback(() => {
    cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
    cameraStreamRef.current = null;
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      recognitionRef.current?.abort?.();
      try {
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      } catch {}
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      stopAISpeech();
    };
  }, [stopCamera]);

  const speakResponse = useCallback(
    (text: string, mood: MascotMood = 'calm') => {
      if (!settings.voiceEnabled || !text.trim()) {
        stopAISpeech();
        return;
      }
      speakWithAI(text, {
        language: settings.language,
        mood,
        speaker: settings.voiceSpeaker,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [settings.voiceEnabled, settings.language, settings.voiceSpeaker]
  );

  // Give a random IELTS assignment by voice — NEVER angry when assigning homework!
  const assignTaskByVoice = () => {
    const pool = IELTS_VOICE_TASKS[settings.language] || IELTS_VOICE_TASKS.uz;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setCurrentTaskText(next);
    setErrorsList([]);
    setAiDetected(false);
    setAiEvidence('');
    setBandEstimate(null);
    setEmotion('happy');
    setLiveMessage(next);
    speakResponse(next, 'happy');
  };

  // Stateless voice query — zero memory/history retained!
  const handleSpokenQuery = useCallback(
    async (spokenText: string) => {
      const cleaned = spokenText.trim();
      if (!cleaned) return;
      setIsThinking(true);
      setErrorsList([]);
      setAiDetected(false);
      setAiEvidence('');
      setLiveMessage('Tekshirmoqda...');
      try {
        const res = await fetch('/api/ai-tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'chat',
            language: settings.language,
            skill: 'ielts-voice',
            taskTitle: currentTaskText || 'IELTS Nazorat',
            message: cleaned,
            currentApp: lastDetectedApp || 'AI Ustoz',
            history: [], // Stateless: NO memory!
          }),
        });
        const data = await res.json();
        const nextMood: MascotMood = data.emotion || 'calm';
        setEmotion(nextMood);
        if (data.aiDetected) {
          setAiDetected(true);
          setAiEvidence(data.aiEvidence || '');
        }
        if (Array.isArray(data.errors)) {
          setErrorsList(data.errors);
        }
        const replyText = data.reply || 'Tushundim!';
        setLiveMessage(replyText);
        speakResponse(replyText, nextMood);
      } catch {
        setEmotion('strict');
        setLiveMessage("Tarmoq bilan aloqa uzildi.");
      } finally {
        setIsThinking(false);
      }
    },
    [settings.language, currentTaskText, lastDetectedApp, speakResponse]
  );

  const stopListening = useCallback(() => {
    pttAllowedRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {}
    try {
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    } catch {}
    setListening(false);
  }, []);

  const startMuxlisaRecorder = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setLiveMessage('Mikrofon qo‘llab-quvvatlanmaydi.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!pttAllowedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      mediaStreamRef.current = stream;
      mediaChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) mediaChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        setListening(false);
        const blob = new Blob(mediaChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        mediaChunksRef.current = [];
        if (blob.size < 400) return;
        setIsThinking(true);
        setLiveMessage('Ovoz aniqlanmoqda...');
        try {
          const text = await transcribeWithMuxlisa(blob, 'uz');
          if (text) {
            await handleSpokenQuery(text);
          } else {
            setIsThinking(false);
            setLiveMessage('Ovoz eshitilmadi, qayta urinib ko‘ring.');
          }
        } catch {
          setIsThinking(false);
          setLiveMessage('Ovozni tanib bo‘lmadi.');
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setListening(true);
      setLiveMessage('Eshitmoqda...');
    } catch {
      setListening(false);
      pttAllowedRef.current = false;
      setLiveMessage('Mikrofon ruxsati berilmadi.');
    }
  }, [handleSpokenQuery]);

  const startListening = useCallback(() => {
    if (!pttAllowedRef.current || listening || isThinking) return;
    stopAISpeech();
    setIsSpeaking(false);

    const SpeechRecognition =
      (
        window as Window & {
          SpeechRecognition?: RecognitionConstructor;
          webkitSpeechRecognition?: RecognitionConstructor;
        }
      ).SpeechRecognition ||
      (window as Window & { webkitSpeechRecognition?: RecognitionConstructor }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      startMuxlisaRecorder();
      return;
    }

    spokenRef.current = '';

    const rec = new SpeechRecognition();
    rec.lang = settings.language === 'ru' ? 'ru-RU' : settings.language === 'en' ? 'en-US' : 'uz-UZ';
    rec.continuous = true;
    rec.interimResults = true;

    rec.onstart = () => {
      setListening(true);
      setLiveMessage('Eshitmoqda...');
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
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setListening(false);
      pttAllowedRef.current = false;
    }
  }, [listening, isThinking, settings.language, handleSpokenQuery, startMuxlisaRecorder]);

  // Desktop: ONLY holding Space opens mic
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

  // Photo upload / Camera capture vision inspection
  const analyzeImage = async (dataUrl: string) => {
    setIsThinking(true);
    setErrorsList([]);
    setAiDetected(false);
    setAiEvidence('');
    setBandEstimate(null);
    setLiveMessage('Rasm / kamera tekshirilmoqda...');
    try {
      const res = await fetch('/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: dataUrl,
          language: settings.language,
          mode: 'submission',
          assignedTask: currentTaskText,
          task: 'Check this IELTS student work or screen. Identify exact mistakes ("Mana bu yerda xato bor"), detect ChatGPT/AI usage or distraction, and if off-task/AI ask "Nima uchun bunday qilyapsan? Nima uchun dars qilmayapsan?"',
        }),
      });
      const data: VisionAnalysisResponse = await res.json();
      const nextMood: MascotMood = data.emotion || (data.aiDetected || !data.onTask ? 'angry' : 'calm');
      setEmotion(nextMood);
      setAiDetected(Boolean(data.aiDetected));
      setAiEvidence(data.aiEvidence || '');
      setErrorsList(Array.isArray(data.errors) ? data.errors : []);
      setBandEstimate(typeof data.bandEstimate === 'number' ? data.bandEstimate : null);

      const spoken = data.scoldMessage || data.feedback || data.result || 'Tekshirildi.';
      setLiveMessage(spoken);
      speakResponse(spoken, nextMood);
    } catch {
      setLiveMessage('Rasmni tekshirib bo‘lmadi.');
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
      setLiveMessage('Kamera ruxsati berilmadi.');
    }
  };

  const captureCameraAndCheck = async () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c || !v.videoWidth) return;
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')?.drawImage(v, 0, 0, v.videoWidth, v.videoHeight);
    await analyzeImage(c.toDataURL('image/jpeg', 0.82));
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
      ? 'from-red-950/85 via-rose-950/75 to-slate-950/85'
      : emotion === 'strict' || emotion === 'disappointed'
      ? 'from-amber-950/80 via-slate-950/75 to-red-950/80'
      : emotion === 'happy'
      ? 'from-emerald-950/70 via-teal-950/65 to-slate-950/75'
      : emotion === 'suspicious'
      ? 'from-purple-950/75 via-indigo-950/70 to-slate-950/80'
      : 'from-slate-950/70 via-indigo-950/55 to-slate-950/75';

  return (
    <div
      className={`${
        isFullScreen
          ? 'fixed inset-0 z-50 p-4 sm:p-8'
          : 'min-h-[82vh] rounded-3xl p-5 sm:p-8 border border-slate-800 relative'
      } text-white flex flex-col justify-between select-none overflow-y-auto`}
      style={{
        backgroundImage: "url('/ai-tutor-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Atmospheric tint overlay keeping the enchanted forest visible & text readable */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${bgGradient} transition-colors duration-700`}
      />
      {/* Top minimal bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 z-20">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              isScreenActive ? 'bg-emerald-400 animate-ping' : 'bg-blue-400'
            }`}
          />
          <span className="text-xs font-bold tracking-wider uppercase text-white/85">
            {isScreenActive
              ? `Barcha ilovalar kuzatuvda ${lastDetectedApp ? `• ${lastDetectedApp}` : ''}`
              : 'AI Ustoz • Katta Ekran (Xotirasiz • Yozishsiz)'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={assignTaskByVoice}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs font-bold backdrop-blur-md transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Vazifa ber
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ voiceEnabled: !settings.voiceEnabled })}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition"
            title="Ovoz"
          >
            {settings.voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-300" />}
          </button>
          <button
            type="button"
            onClick={() => setIsFullScreen((f) => !f)}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition"
            title={isFullScreen ? 'Kichiklashtirish' : 'Katta ekran'}
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <Link
            href="/settings"
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition"
            title="Sozlamalar"
          >
            <Settings className="w-4 h-4" />
          </Link>
          <Link
            href="/learn"
            className="p-2.5 rounded-full bg-white/10 hover:bg-red-500/40 backdrop-blur-md transition"
            title="Chiqish"
          >
            <X className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Center Stage: Huge AI Mascot (On Phone/Tablet, pressing & holding center speaks!) */}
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
        className="flex-1 flex flex-col items-center justify-center text-center relative z-10 touch-none py-4"
      >
        <div className="transform scale-125 sm:scale-150 my-6">
          <AIMascot
            mood={emotion}
            isThinking={isThinking || checking}
            isSpeaking={isSpeaking}
            isListening={listening}
          />
        </div>

        {/* Ephemeral spoken message only (ZERO chat memory / history, ZERO text input) */}
        <p className="mt-6 max-w-2xl px-4 text-base sm:text-xl font-bold text-white leading-relaxed drop-shadow whitespace-pre-line">
          {liveMessage}
        </p>

        {bandEstimate !== null && (
          <span
            className={`mt-3 inline-block rounded-full px-4 py-1 text-sm font-black ${
              bandEstimate === 0 ? 'bg-red-600 text-white' : 'bg-emerald-500 text-white'
            }`}
          >
            Band {bandEstimate}
          </span>
        )}

        {/* ChatGPT / AI Cheating Alert */}
        {aiDetected && (
          <div className="mt-3 max-w-xl rounded-2xl border-2 border-red-400 bg-red-900/60 px-4 py-2.5 text-xs font-extrabold text-red-100 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 shrink-0 text-red-300 animate-bounce" />
            <span>CHATGPT / AI ANIQLANDI! {aiEvidence}</span>
          </div>
        )}

        {/* Exact Errors Found in Photo/Camera */}
        {errorsList.length > 0 && (
          <div className="mt-4 max-w-xl w-full space-y-2 text-left bg-black/35 border border-white/15 rounded-2xl p-4 backdrop-blur-md">
            <p className="text-xs font-extrabold uppercase tracking-wider text-red-300">
              ❌ Mana bu yerlarda xato bor:
            </p>
            {errorsList.slice(0, 5).map((err, i) => (
              <div key={i} className="text-xs space-y-0.5 border-b border-white/10 pb-2 last:border-none last:pb-0">
                <span className="text-white/60 font-semibold">[{err.location}]</span>{' '}
                <span className="line-through text-red-300 font-bold">{err.mistake}</span> →{' '}
                <span className="text-emerald-300 font-bold">{err.correction}</span>
                <p className="text-white/80">{err.explanation}</p>
              </div>
            ))}
          </div>
        )}

        {/* Push-To-Talk Status Pill */}
        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-2 text-xs font-semibold text-white/85 backdrop-blur-md">
          {listening ? <Mic className="w-4 h-4 text-red-400 animate-pulse" /> : <MicOff className="w-4 h-4" />}
          {isTouchDevice
            ? listening
              ? 'Gapiring... qo‘yib yuborsangiz to‘xtaydi'
              : 'Telefon / Planshet: Ekran o‘rtasini bosib turib gapiring'
            : listening
            ? 'Eshitilmoqda... [SPACE] ni qo‘yib yuboring'
            : 'Noutbuk / PC: [SPACE] tugmasini bosib turib gapiring (aks holda AI eshitmaydi)'}
        </div>

        {/* Camera live overlay */}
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

      {/* Bottom Vision Controls ONLY — Zero text boxes, zero history */}
      <footer className="flex flex-wrap items-center justify-center gap-3 z-20 pt-2">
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => checkScreenNow(currentTaskText)}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 px-4 py-3 text-xs font-bold shadow-lg"
            >
              <Sparkles className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
              Hozir tekshir
            </button>
            <button
              type="button"
              onClick={stopScreenMonitor}
              className="inline-flex items-center gap-2 rounded-2xl bg-red-600/90 hover:bg-red-500 px-4 py-3 text-xs font-bold backdrop-blur-md transition"
            >
              <MonitorStop className="w-4 h-4" /> To‘xtatish
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
