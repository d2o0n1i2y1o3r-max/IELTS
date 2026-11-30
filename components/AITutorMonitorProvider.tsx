'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { MascotMood } from '@/components/AIMascot';
import type { VisionAnalysisResponse } from '@/app/api/vision/route';

export type MonitorLanguage = 'uz' | 'ru' | 'en';

export interface TutorMonitorSettings {
  watchAllApps: boolean;
  strictScolding: boolean;
  checkIntervalSec: 8 | 15 | 25;
  voiceEnabled: boolean;
  language: MonitorLanguage;
}

const DEFAULT_SETTINGS: TutorMonitorSettings = {
  watchAllApps: true,
  strictScolding: true,
  checkIntervalSec: 15,
  voiceEnabled: true,
  language: 'uz',
};

interface AITutorMonitorContextValue {
  settings: TutorMonitorSettings;
  updateSettings: (patch: Partial<TutorMonitorSettings>) => void;
  isScreenActive: boolean;
  screenStream: MediaStream | null;
  startScreenMonitor: () => Promise<boolean>;
  stopScreenMonitor: () => void;
  checkScreenNow: (assignedTask?: string) => Promise<VisionAnalysisResponse | null>;
  checking: boolean;
  lastDetectedApp: string;
  lastEmotion: MascotMood;
  lastWarning: string;
  lastAnalysis: VisionAnalysisResponse | null;
  monitorError: string;
  speakOutLoud: (text: string, mood?: MascotMood) => void;
}

const AITutorMonitorContext = createContext<AITutorMonitorContextValue | null>(null);

export function useAITutorMonitor() {
  const ctx = useContext(AITutorMonitorContext);
  if (!ctx) {
    throw new Error('useAITutorMonitor must be used within AITutorMonitorProvider');
  }
  return ctx;
}

export function AITutorMonitorProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<TutorMonitorSettings>(DEFAULT_SETTINGS);
  const [isScreenActive, setIsScreenActive] = useState(false);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [checking, setChecking] = useState(false);
  const [lastDetectedApp, setLastDetectedApp] = useState('');
  const [lastEmotion, setLastEmotion] = useState<MascotMood>('calm');
  const [lastWarning, setLastWarning] = useState('');
  const [lastAnalysis, setLastAnalysis] = useState<VisionAnalysisResponse | null>(null);
  const [monitorError, setMonitorError] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const checkingRef = useRef(false);

  // Load persisted settings
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem('ielts_tutor_settings');
      if (raw) {
        const parsed = JSON.parse(raw);
        setSettings((prev) => ({ ...prev, ...parsed }));
      }
    } catch {}
  }, []);

  const updateSettings = useCallback((patch: Partial<TutorMonitorSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem('ielts_tutor_settings', JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const speakOutLoud = useCallback(
    (text: string, mood: MascotMood = 'calm') => {
      if (!settings.voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis || !text.trim()) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text.replace(/[*#`😠🚨❌✅]/g, ''));
        utterance.lang = settings.language === 'ru' ? 'ru-RU' : settings.language === 'en' ? 'en-US' : 'uz-UZ';
        if (mood === 'angry' || mood === 'strict') {
          utterance.rate = 1.05;
          utterance.pitch = 0.84;
        } else if (mood === 'happy') {
          utterance.rate = 1.0;
          utterance.pitch = 1.1;
        } else {
          utterance.rate = 0.95;
          utterance.pitch = 1.0;
        }
        window.speechSynthesis.speak(utterance);
      } catch {}
    },
    [settings.voiceEnabled, settings.language]
  );

  const stopScreenMonitor = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setScreenStream(null);
    setIsScreenActive(false);
    setMonitorError('');
  }, []);

  const startScreenMonitor = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !navigator.mediaDevices?.getDisplayMedia) {
      setMonitorError('Bu brauzer barcha ilovalarni ko‘rish (Screen Share) funksiyasini qo‘llab-quvvatlamaydi.');
      return false;
    }
    try {
      setMonitorError('');
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'monitor',
          frameRate: { ideal: 10, max: 20 },
        } as MediaTrackConstraints,
        audio: false,
      });

      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = stream;
      setScreenStream(stream);
      setIsScreenActive(true);
      localStorage.setItem('ielts_tutor_screen_pref', 'granted');

      if (!videoRef.current) {
        const vid = document.createElement('video');
        vid.muted = true;
        vid.playsInline = true;
        videoRef.current = vid;
      }
      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      stream.getVideoTracks()[0]?.addEventListener(
        'ended',
        () => {
          stopScreenMonitor();
        },
        { once: true }
      );

      // Request desktop notification permission silently if possible so alerts work while user is in another app
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }

      speakOutLoud(
        settings.language === 'ru'
          ? 'Отлично! Теперь я вижу весь твой экран и все приложения. Не отвлекайся, занимайся IELTS!'
          : settings.language === 'en'
          ? 'Great! I can now see all your apps across the screen. Stay focused on your IELTS study!'
          : "Ajoyib! Endi barcha ilovalaringni ko'rib turibman. Chalg'imasdan IELTS darsini bajar!",
        'happy'
      );

      return true;
    } catch (err: any) {
      setMonitorError(
        err?.name === 'NotAllowedError'
          ? 'Ekran ulashish bekor qilindi. Barcha ilovalarni ko‘rish uchun “Entire Screen (Butun ekran)”ni tanlang.'
          : 'Ekranni ulab bo‘lmadi.'
      );
      return false;
    }
  }, [settings.language, speakOutLoud, stopScreenMonitor]);

  const checkScreenNow = useCallback(
    async (assignedTask = 'IELTS dars va mashqlarni bajarish'): Promise<VisionAnalysisResponse | null> => {
      const video = videoRef.current;
      if (!video || !streamRef.current || checkingRef.current) return null;
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (!w || !h) return null;

      if (!canvasRef.current) {
        canvasRef.current = document.createElement('canvas');
      }
      const canvas = canvasRef.current;
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d')?.drawImage(video, 0, 0, w, h);
      const image = canvas.toDataURL('image/jpeg', 0.72);

      checkingRef.current = true;
      setChecking(true);
      try {
        const res = await fetch('/api/vision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image,
            language: settings.language,
            mode: 'screen-watch',
            assignedTask,
            task:
              'Identify EVERY visible app or window on screen. If the student is NOT studying IELTS (e.g. YouTube, Telegram, Instagram, TikTok, Games, ChatGPT/AI, Movies, Idle desktop), set onTask=false, emotion="angry", and ask them directly: "Nima uchun bunday qilyapsan? Nima uchun dars qilmayapsan?"',
          }),
        });
        const data: VisionAnalysisResponse = await res.json();
        if (!res.ok) return null;

        setLastDetectedApp(data.detectedApp || '');
        setLastEmotion(data.emotion || 'calm');
        setLastAnalysis(data);

        if (settings.strictScolding && (data.aiDetected || !data.onTask)) {
          const warning =
            data.scoldMessage ||
            `Hoy! Hozir "${data.detectedApp || 'boshqa ilova'}"da o'tiribsan! Nima uchun bunday qilyapsan?! Nima uchun dars qilmayapsan?!`;
          setLastWarning(warning);
          speakOutLoud(warning, 'angry');

          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted' && document.hidden) {
            new Notification('AI Ustoz Nazorati!', { body: warning });
          }
        } else {
          setLastWarning('');
        }

        return data;
      } catch {
        return null;
      } finally {
        checkingRef.current = false;
        setChecking(false);
      }
    },
    [settings.language, settings.strictScolding, speakOutLoud]
  );

  // Automatic periodic check across ALL apps when screen share is active & watchAllApps is enabled
  useEffect(() => {
    if (!isScreenActive || !settings.watchAllApps) return;
    const ms = Math.max(8, settings.checkIntervalSec) * 1000;
    const id = setInterval(() => {
      checkScreenNow();
    }, ms);
    return () => clearInterval(id);
  }, [isScreenActive, settings.watchAllApps, settings.checkIntervalSec, checkScreenNow]);

  useEffect(() => () => stopScreenMonitor(), [stopScreenMonitor]);

  return (
    <AITutorMonitorContext.Provider
      value={{
        settings,
        updateSettings,
        isScreenActive,
        screenStream,
        startScreenMonitor,
        stopScreenMonitor,
        checkScreenNow,
        checking,
        lastDetectedApp,
        lastEmotion,
        lastWarning,
        lastAnalysis,
        monitorError,
        speakOutLoud,
      }}
    >
      {children}
    </AITutorMonitorContext.Provider>
  );
}
