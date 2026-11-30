'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, MonitorUp, Square, Sparkles, AlertCircle } from 'lucide-react';

type Language = 'uz' | 'ru' | 'en';

interface AITutorVisionProps {
  language: Language;
  onResult: (text: string) => void;
  compact?: boolean;
}

export default function AITutorVision({ language, onResult, compact = false }: AITutorVisionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [source, setSource] = useState<'camera' | 'screen' | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const stop = () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setSource(null);
  };

  useEffect(() => () => stop(), []);

  const attachStream = async (stream: MediaStream, nextSource: 'camera' | 'screen') => {
    stop();
    streamRef.current = stream;
    setSource(nextSource);
    setError('');
    setStatus(nextSource === 'camera' ? 'Kamera faol' : 'Ekran ulashuvi faol');
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Bu brauzer kamera ishlatishni qo‘llab-quvvatlamaydi.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      await attachStream(stream, 'camera');
    } catch (err: any) {
      setError(err?.name === 'NotAllowedError'
        ? 'Kamera ruxsati berilmadi.'
        : 'Kamerani ishga tushirib bo‘lmadi.');
    }
  };

  const startScreen = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setError('Bu brauzer ekran ulashishni qo‘llab-quvvatlamaydi.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 15, max: 30 } },
        audio: false,
      });
      await attachStream(stream, 'screen');
      stream.getVideoTracks()[0]?.addEventListener('ended', stop, { once: true });
    } catch (err: any) {
      setError(err?.name === 'NotAllowedError'
        ? 'Ekran ulashish ruxsati berilmadi.'
        : 'Ekranni ulashib bo‘lmadi.');
    }
  };

  const captureAndAnalyze = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) {
      setError('Avval kamerani yoki ekranni yoqing.');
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
    const image = canvas.toDataURL('image/jpeg', 0.82);

    setAnalyzing(true);
    setError('');
    try {
      const response = await fetch('/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image,
          language,
          task: 'Check this student work for the assigned IELTS task. If it is an essay or answer, identify visible spelling, grammar, structure, task-response, and formatting issues. If it is an app or exercise, explain what to do next.',
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI analysis failed');
      onResult(data.result);
      setStatus('AI tahlili tayyor');
    } catch (err: any) {
      setError(err?.message || 'Rasmni tahlil qilib bo‘lmadi.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 ${compact ? 'p-3' : 'p-4'} space-y-3`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-bold text-slate-800 dark:text-slate-100">AI ko‘rish rejimi</div>
        {source && (
          <button onClick={stop} className="flex items-center gap-1 text-xs font-semibold text-red-500" type="button">
            <Square size={12} /> To‘xtatish
          </button>
        )}
      </div>

      <video
        ref={videoRef}
        muted
        playsInline
        className={`w-full rounded-xl bg-slate-950 object-contain ${compact ? 'h-36' : 'h-52'} ${source ? 'block' : 'hidden'}`}
      />
      <canvas ref={canvasRef} className="hidden" />

      {!source ? (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={startCamera} className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">
            <Camera size={15} /> Kamerani yoqish
          </button>
          <button type="button" onClick={startScreen} className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold">
            <MonitorUp size={15} /> Ekranni ulashish
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={captureAndAnalyze}
          disabled={analyzing}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-xs font-bold"
        >
          <Sparkles size={15} className={analyzing ? 'animate-spin' : ''} />
          {analyzing ? 'Tahlil qilinmoqda...' : 'Rasmni tahlil qilish'}
        </button>
      )}

      {(status || error) && (
        <div className={`flex items-start gap-2 text-xs ${error ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
          {error && <AlertCircle size={13} className="shrink-0 mt-0.5" />}
          <span>{error || status}</span>
        </div>
      )}
    </div>
  );
}
