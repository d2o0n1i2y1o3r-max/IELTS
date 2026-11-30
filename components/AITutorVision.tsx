'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  MonitorUp,
  Square,
  Sparkles,
  AlertCircle,
  ImagePlus,
  RefreshCw,
  Eye,
  X,
} from 'lucide-react';
import type { VisionAnalysisResponse } from '@/app/api/vision/route';

type Language = 'uz' | 'ru' | 'en';

interface AITutorVisionProps {
  language: Language;
  onResult?: (text: string) => void;
  onVisionAnalysis?: (analysis: VisionAnalysisResponse) => void;
  assignedTask?: string;
  compact?: boolean;
  startScreenSignal?: number;
  startCameraSignal?: number;
}

export default function AITutorVision({
  language,
  onResult,
  onVisionAnalysis,
  assignedTask = '',
  compact = false,
  startScreenSignal = 0,
  startCameraSignal = 0,
}: AITutorVisionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [source, setSource] = useState<'camera' | 'screen' | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [autoWatch, setAutoWatch] = useState(true);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setSource(null);
    setStatus('');
  }, []);

  useEffect(() => () => stop(), [stop]);

  const attachStream = async (stream: MediaStream, nextSource: 'camera' | 'screen') => {
    stop();
    streamRef.current = stream;
    setUploadedPreview(null);
    setSource(nextSource);
    setError('');
    setStatus(
      nextSource === 'camera'
        ? "Kamera faol — daftaringizni yoki o'zingizni ko'rsating"
        : "Ekran ulashuvi faol — qaysi ilovaga kirsangiz ham AI Ustoz ko'rib turadi"
    );
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }
  };

  const startCamera = useCallback(
    async (modeOverride?: 'environment' | 'user') => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Bu brauzer kamera ishlatishni qo‘llab-quvvatlamaydi.');
        return;
      }
      const nextFacing = modeOverride || facingMode;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: nextFacing, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        await attachStream(stream, 'camera');
      } catch (err: any) {
        setError(
          err?.name === 'NotAllowedError'
            ? 'Kamera ruxsati berilmadi.'
            : 'Kamerani ishga tushirib bo‘lmadi.'
        );
      }
    },
    [facingMode]
  );

  const flipCamera = async () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (source === 'camera') {
      await startCamera(next);
    }
  };

  const startScreen = useCallback(async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setError('Bu brauzer ekran ulashishni qo‘llab-quvvatlamaydi.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'monitor', frameRate: { ideal: 15, max: 30 } } as MediaTrackConstraints,
        audio: false,
      });
      await attachStream(stream, 'screen');
      stream.getVideoTracks()[0]?.addEventListener('ended', stop, { once: true });
    } catch (err: any) {
      setError(
        err?.name === 'NotAllowedError'
          ? 'Ekran ulashish ruxsati berilmadi.'
          : 'Ekranni ulashib bo‘lmadi.'
      );
    }
  }, [stop]);

  // Allow parent component ("Ha, ruxsat beraman") to trigger screen/camera directly
  const prevScreenSig = useRef(startScreenSignal);
  useEffect(() => {
    if (startScreenSignal > prevScreenSig.current) {
      prevScreenSig.current = startScreenSignal;
      startScreen();
    }
  }, [startScreenSignal, startScreen]);

  const prevCameraSig = useRef(startCameraSignal);
  useEffect(() => {
    if (startCameraSignal > prevCameraSig.current) {
      prevCameraSig.current = startCameraSignal;
      startCamera();
    }
  }, [startCameraSignal, startCamera]);

  const sendImageToVision = useCallback(
    async (imageDataUrl: string, mode: 'submission' | 'screen-watch') => {
      setAnalyzing(true);
      setError('');
      try {
        const response = await fetch('/api/vision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: imageDataUrl,
            language,
            mode,
            assignedTask,
            task:
              mode === 'screen-watch'
                ? 'Identify EVERY visible app or window on screen. If the student is NOT studying IELTS (YouTube, Telegram, Instagram, TikTok, Games, ChatGPT/AI, Movies, Idle desktop), set onTask=false, emotion="angry", and ask them directly: "Nima uchun bunday qilyapsan? Nima uchun dars qilmayapsan?"'
                : 'Check this uploaded/captured student IELTS work thoroughly. Identify exact mistakes ("mana bu yerda xato bor"), check whether it was written by ChatGPT/AI, and evaluate.',
          }),
        });
        const data: VisionAnalysisResponse = await response.json();
        if (!response.ok) throw new Error((data as any).error || 'AI analysis failed');
        onResult?.(data.result);
        onVisionAnalysis?.(data);
        setStatus(
          data.aiDetected
            ? '⚠️ ChatGPT / AI aniqlandi!'
            : !data.onTask
            ? `😠 Chalg‘ish aniqlandi: ${data.detectedApp}`
            : `✅ Tekshirildi (${data.detectedApp || 'Rasm'})`
        );
      } catch (err: any) {
        setError(err?.message || 'Rasmni tahlil qilib bo‘lmadi.');
      } finally {
        setAnalyzing(false);
      }
    },
    [language, assignedTask, onResult, onVisionAnalysis]
  );

  const captureAndAnalyze = useCallback(
    async (mode: 'submission' | 'screen-watch' = 'submission') => {
      if (uploadedPreview) {
        await sendImageToVision(uploadedPreview, 'submission');
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || !streamRef.current) {
        setError('Avval rasm yuklang, kamerani yoki ekranni yoqing.');
        return;
      }

      const width = video.videoWidth;
      const height = video.videoHeight;
      if (!width || !height) {
        setError('Tasvir hali tayyor emas. Bir soniya kuting.');
        return;
      }

      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d')?.drawImage(video, 0, 0, width, height);
      const image = canvas.toDataURL('image/jpeg', 0.8);
      await sendImageToVision(image, mode);
    },
    [uploadedPreview, sendImageToVision]
  );

  // Automatic periodic monitoring when live screen share is active & Avto-nazorat enabled
  useEffect(() => {
    if (source !== 'screen' || !autoWatch) return;
    const timer = setInterval(() => {
      if (!analyzing) {
        captureAndAnalyze('screen-watch');
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [source, autoWatch, analyzing, captureAndAnalyze]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Faqat rasm faylini (.jpg, .png, .webp) tashlang.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      stop();
      setUploadedPreview(dataUrl);
      setError('');
      setStatus("Rasm yuklandi — AI tekshirishi uchun tugmani bosing!");
      // Automatically analyze immediately on upload so student gets instant feedback
      sendImageToVision(dataUrl, 'submission');
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 ${
        compact ? 'p-3' : 'p-4'
      } space-y-3`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Eye className="w-4 h-4 text-brand-500" />
          <span>AI Ko‘rish va Tekshirish</span>
        </div>
        <div className="flex items-center gap-2">
          {source === 'screen' && (
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={autoWatch}
                onChange={(e) => setAutoWatch(e.target.checked)}
                className="accent-brand-600"
              />
              Avto-nazorat (10s)
            </label>
          )}
          {source === 'camera' && (
            <button
              type="button"
              onClick={flipCamera}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400"
            >
              <RefreshCw size={12} /> Kamera
            </button>
          )}
          {(source || uploadedPreview) && (
            <button
              onClick={() => {
                stop();
                setUploadedPreview(null);
              }}
              className="flex items-center gap-1 text-xs font-semibold text-red-500"
              type="button"
            >
              {uploadedPreview ? <X size={13} /> : <Square size={12} />} Yopish
            </button>
          )}
        </div>
      </div>

      {/* Live Video Preview (Screen or Camera) */}
      <video
        ref={videoRef}
        muted
        playsInline
        className={`w-full rounded-xl bg-slate-950 object-contain ${compact ? 'h-40' : 'h-56'} ${
          source ? 'block' : 'hidden'
        }`}
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Uploaded Image Preview */}
      {uploadedPreview && (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950">
          <img
            src={uploadedPreview}
            alt="Yuklangan ish"
            className={`w-full object-contain mx-auto ${compact ? 'max-h-48' : 'max-h-64'}`}
          />
        </div>
      )}

      {/* Hidden File Input for Rasm tashlash */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Action Buttons: Upload Photo + Camera + Screen Share */}
      {!source && !uploadedPreview ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-xs"
          >
            <ImagePlus size={15} /> Rasm tashlash
          </button>
          <button
            type="button"
            onClick={() => startCamera()}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
          >
            <Camera size={15} /> Kameradan ko‘rsatish
          </button>
          <button
            type="button"
            onClick={startScreen}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold shadow-xs"
          >
            <MonitorUp size={15} /> Ekranni ko‘rsatish
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => captureAndAnalyze(source === 'screen' ? 'screen-watch' : 'submission')}
            disabled={analyzing}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-xs font-bold"
          >
            <Sparkles size={15} className={analyzing ? 'animate-spin' : ''} />
            {analyzing ? 'AI Ustoz tekshirmoqda...' : 'Hoziroq tekshirish'}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={analyzing}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ImagePlus size={14} /> Boshqa rasm
          </button>
        </div>
      )}

      {(status || error) && (
        <div
          className={`flex items-start gap-2 text-xs ${
            error ? 'text-red-500 font-medium' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {error && <AlertCircle size={13} className="shrink-0 mt-0.5" />}
          <span>{error || status}</span>
        </div>
      )}
    </div>
  );
}
