'use client';

import React from 'react';
import Link from 'next/link';
import { useAITutorMonitor, MonitorLanguage } from '@/components/AITutorMonitorProvider';
import {
  MonitorUp,
  MonitorStop,
  ShieldAlert,
  Volume2,
  VolumeX,
  Clock,
  Sparkles,
  Maximize2,
  Eye,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    isScreenActive,
    startScreenMonitor,
    stopScreenMonitor,
    checkScreenNow,
    checking,
    lastDetectedApp,
    lastWarning,
    monitorError,
    speakOutLoud,
  } = useAITutorMonitor();

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <Eye className="w-4 h-4" /> AI NAZORAT VA SOZLAMALAR
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Sozlamalar</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            AI Ustoz barcha ilovalarni ko‘rishi, “Nima uchun dars qilmayapsan?” deb so‘rashi va qattiqqo‘l nazorat sozlamalari.
          </p>
        </div>

        <Link
          href="/ai-live"
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition"
        >
          <Maximize2 className="w-4 h-4" />
          Katta Ekran AI (Gaplashish)
        </Link>
      </header>

      {/* 1. Barcha ilovalarni ko'rish (Screen / App Monitoring) */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <MonitorUp className="w-5 h-5 text-brand-600" />
              Barcha ilovalarni ko‘rish va nazorat qilish
            </h2>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Yoqilganida AI Ustoz butun ekraningizni kuzatib turadi: qaysi ilovaga (Telegram, YouTube, Instagram, o‘yinlar, ChatGPT) kirganingizni ko‘radi va dars qilmasangiz darhol gapirib so‘roqqa tutadi.
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isScreenActive
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {isScreenActive ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
            {isScreenActive ? 'Faol (Ko‘rib turibdi)' : 'O‘chiq'}
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          {!isScreenActive ? (
            <button
              type="button"
              onClick={startScreenMonitor}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm"
            >
              <MonitorUp className="w-4 h-4" />
              Butun ekranni ulash (Barcha ilovalarni ko‘rish)
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => checkScreenNow()}
                disabled={checking}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-5 py-3 text-sm font-bold text-white shadow-sm"
              >
                <Sparkles className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
                {checking ? 'Tekshirilmoqda...' : 'Hozir ekranimni tekshir'}
              </button>
              <button
                type="button"
                onClick={stopScreenMonitor}
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-700 px-5 py-3 text-sm font-bold text-white shadow-sm"
              >
                <MonitorStop className="w-4 h-4" />
                Kuzatuvni to‘xtatish
              </button>
            </>
          )}
        </div>

        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          💡 Maslahat: Brauzer oynasi ochilganda <strong>“Entire Screen (Butun ekran)”</strong> ni tanlang — shunda boshqa ilovalarga o‘tsangiz ham AI Ustoz ko‘rib turadi.
        </p>

        {monitorError && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{monitorError}</span>
          </div>
        )}

        {(lastDetectedApp || lastWarning) && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2">
            {lastDetectedApp && (
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Oxirgi ko‘rilgan ilova: <span className="text-brand-600 dark:text-brand-400">{lastDetectedApp}</span>
              </p>
            )}
            {lastWarning && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                😠 {lastWarning}
              </p>
            )}
          </div>
        )}
      </section>

      {/* 2. Qattiqqo'l rejim & So'roq sozlamalari */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xs">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-500" />
          Qattiqqo‘l nazorat va so‘roq sozlamalari
        </h2>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {/* Avto-kuzatuv toggle */}
          <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Avtomatik ilovalarni tekshirish
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ekran ulanganda belgilangan soniyada bir marta qaysi ilovada ekanligingizni tekshiradi.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.watchAllApps}
              onChange={(e) => updateSettings({ watchAllApps: e.target.checked })}
              className="w-5 h-5 accent-brand-600"
            />
          </label>

          {/* Strict Scolding toggle */}
          <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                “Nima uchun bunday qilyapsan? Nima uchun dars qilmayapsan?” so‘rog‘i
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Boshqa ilovaga kirsangiz yoki dars qilmay o‘tirsangiz, AI ovoz chiqarib urishadi va sababini so‘raydi.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.strictScolding}
              onChange={(e) => updateSettings({ strictScolding: e.target.checked })}
              className="w-5 h-5 accent-red-600"
            />
          </label>

          {/* Voice toggle */}
          <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
            <div className="flex items-center gap-2">
              {settings.voiceEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  AI ovozli gapirishi va ogohlantirishi
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Boshqa ilovaga o‘tganingizda ham ovozli tanbeh beradi.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.voiceEnabled}
              onChange={(e) => updateSettings({ voiceEnabled: e.target.checked })}
              className="w-5 h-5 accent-brand-600"
            />
          </label>

          {/* Interval selector */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Ekranni tekshirish tezligi
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Har necha soniyada boshqa ilovaga o‘tganingiz tekshirilsin?
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {([8, 15, 25] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => updateSettings({ checkIntervalSec: sec })}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                    settings.checkIntervalSec === sec
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {sec} soniya
                </button>
              ))}
            </div>
          </div>

          {/* Language selector */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">AI Ustoz tili</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gapirish va tekshirish tili.
              </p>
            </div>
            <select
              value={settings.language}
              onChange={(e) => updateSettings({ language: e.target.value as MonitorLanguage })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-white outline-none"
            >
              <option value="uz">O‘zbekcha</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </div>

          {/* Muxlisa AI Voice Speaker selector + Test */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3.5">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Muxlisa AI ovozi
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tabiiy o‘zbekcha AI diktor ovozini tanlang va sinab ko‘ring.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {([
                { id: 1 as const, label: 'Asomiddin (Erkak)' },
                { id: 0 as const, label: 'Maftuna (Ayol)' },
              ]).map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => updateSettings({ voiceSpeaker: sp.id })}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    settings.voiceSpeaker === sp.id
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  speakOutLoud(
                    "Salom! Men sening IELTS AI Ustozingman. Bugungi vazifalaringni vaqtida bajar!",
                    'strict'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Ovozni sinash
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
