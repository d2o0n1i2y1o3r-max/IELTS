'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import LanguageSwitcher from './LanguageSwitcher';
import {
  ArrowRight,
  Gamepad2,
  Wrench,
  BookOpen,
  Trophy,
  Zap,
  Swords,
  Mic,
  PenTool,
  Headphones,
  GraduationCap,
} from 'lucide-react';

interface LandingExperienceProps {
  onStart: () => void;
}

type SectionKey = 'all' | 'games' | 'tools' | 'guide';

export default function LandingExperience({ onStart }: LandingExperienceProps) {
  const [activeNav, setActiveNav] = useState<SectionKey>('all');

  const scrollTo = (id: string, key: SectionKey) => {
    setActiveNav(key);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Clean Top Header — O'yinlar, Vositalar, Qo'llanma (Kafolat yo'q!) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Logo size={34} />
            <div className="leading-tight">
              <span className="text-lg font-black tracking-tight text-slate-900">IELTSPrep</span>
              <span className="block text-[10px] font-semibold text-slate-400">AI tayyorgarlik platformasi</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <Link
              href="/games"
              onClick={() => setActiveNav('games')}
              className={`hover:text-slate-950 transition ${activeNav === 'games' ? 'text-orange-600 font-bold' : ''}`}
            >
              O&apos;yinlar
            </Link>
            <Link
              href="/tools"
              onClick={() => setActiveNav('tools')}
              className={`hover:text-slate-950 transition ${activeNav === 'tools' ? 'text-orange-600 font-bold' : ''}`}
            >
              Vositalar
            </Link>
            <Link
              href="/guide"
              onClick={() => setActiveNav('guide')}
              className={`hover:text-slate-950 transition ${activeNav === 'guide' ? 'text-orange-600 font-bold' : ''}`}
            >
              Qo&apos;llanma
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <button
              type="button"
              onClick={onStart}
              className="text-sm font-bold text-slate-700 hover:text-slate-950 px-3 py-1.5"
            >
              Kirish
            </button>
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 px-5 py-2.5 text-xs font-black tracking-wider text-white shadow-lg shadow-orange-500/25 transition active:scale-95"
            >
              BOSHLASH <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Centerpiece (9.0 + Golden Laurel) */}
      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-4 pt-14 pb-16 text-center space-y-6">
          <div className="inline-flex items-center justify-center gap-3 sm:gap-5 select-none">
            {/* Left Golden Laurel */}
            <svg className="w-16 h-24 sm:w-20 sm:h-28 text-amber-500" viewBox="0 0 64 96" fill="currentColor">
              <path d="M46 88 C22 76, 10 52, 22 14 C16 32, 20 56, 36 74 Z" opacity="0.2" />
              <ellipse cx="32" cy="78" rx="10" ry="4.5" transform="rotate(-20 32 78)" />
              <ellipse cx="22" cy="65" rx="10" ry="4.5" transform="rotate(-35 22 65)" />
              <ellipse cx="16" cy="50" rx="10" ry="4.5" transform="rotate(-55 16 50)" />
              <ellipse cx="15" cy="34" rx="10" ry="4.5" transform="rotate(-70 15 34)" />
              <ellipse cx="20" cy="19" rx="9" ry="4" transform="rotate(-85 20 19)" />
            </svg>

            <span className="text-7xl sm:text-9xl font-black tracking-tighter text-slate-950 leading-none">
              9.0
            </span>

            {/* Right Golden Laurel */}
            <svg className="w-16 h-24 sm:w-20 sm:h-28 text-amber-500 scale-x-[-1]" viewBox="0 0 64 96" fill="currentColor">
              <path d="M46 88 C22 76, 10 52, 22 14 C16 32, 20 56, 36 74 Z" opacity="0.2" />
              <ellipse cx="32" cy="78" rx="10" ry="4.5" transform="rotate(-20 32 78)" />
              <ellipse cx="22" cy="65" rx="10" ry="4.5" transform="rotate(-35 22 65)" />
              <ellipse cx="16" cy="50" rx="10" ry="4.5" transform="rotate(-55 16 50)" />
              <ellipse cx="15" cy="34" rx="10" ry="4.5" transform="rotate(-70 15 34)" />
              <ellipse cx="20" cy="19" rx="9" ry="4" transform="rotate(-85 20 19)" />
            </svg>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-950 leading-[1.08] max-w-2xl mx-auto">
            Orzu qilgan ballni birinchi urinishdayoq oling
          </h1>

          <p className="text-base sm:text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
            Academic va General Training IELTS uchun AI yordamida tayyorgarlik — barcha vositalar, o&apos;yinlar va qo&apos;llanma bitta joyda.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 px-8 py-4 text-sm font-black tracking-wide text-white shadow-xl shadow-orange-500/30 transition hover:scale-[1.02] active:scale-95"
            >
              TAYYORGARLIKNI BOSHLASH <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo('section-tools', 'tools')}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-8 py-4 text-sm font-extrabold tracking-wide text-slate-800 shadow-xs transition"
            >
              PLATFORMA
            </button>
          </div>
        </section>

        {/* O'YINLAR */}
        <section id="section-games" className="border-t border-slate-100 bg-slate-50/70 py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600">
                  <Gamepad2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">O&apos;yinlar</h2>
                  <p className="text-sm text-slate-500">IELTS Labirint, So‘z Pazzl, Sinonim Juftligi va 30 ta Kubok</p>
                </div>
              </div>
              <Link
                href="/games"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-black transition"
              >
                O&apos;yinlarni ochish <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-xs">
                <Trophy className="w-7 h-7 text-amber-500" />
                <h3 className="font-black text-lg">30 ta Kubok &amp; 50 Mavzu</h3>
                <p className="text-sm text-slate-500">
                  Har bir daraja orasida 50 ta mavzu bor. Har 3 000 XP to&apos;plaganingizda yangi kubok yutasiz!
                </p>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-xs">
                <Swords className="w-7 h-7 text-rose-500" />
                <h3 className="font-black text-lg">Do&apos;stlar Battle (20 ta test)</h3>
                <p className="text-sm text-slate-500">
                  Do&apos;stingizga qarshi 20 ta testda musobaqalashing — birinchi tugatgan g&apos;olibga +100 XP!
                </p>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-xs">
                <Zap className="w-7 h-7 text-blue-500" />
                <h3 className="font-black text-lg">Energiya &amp; Milliy Skinlar</h3>
                <p className="text-sm text-slate-500">
                  Kirishda 20 energiya (+10 har kuni), sandiqlardan pazzl bo&apos;laklari va do&apos;ppi/atlas skinlar!
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* VOSITALAR */}
        <section id="section-tools" className="border-t border-slate-100 py-14 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-blue-100 text-blue-600">
                  <Wrench className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">Vositalar</h2>
                  <p className="text-sm text-slate-500">IELTS ning barcha bo&apos;limlari uchun sun&apos;iy intellekt yordamchisi va kalkulyatorlar</p>
                </div>
              </div>
              <Link
                href="/tools"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition"
              >
                Vositalarni ochish <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: Mic, title: 'Speaking AI', desc: 'Real ovozli intervyu va Band tahlili' },
                { icon: PenTool, title: 'Writing Tekshiruv', desc: 'Task 1/2 insholar xatosini va AI izini topish' },
                { icon: Headphones, title: 'Listening & Reading', desc: 'IELTS formatidagi mashqlar va testlar' },
                { icon: GraduationCap, title: 'AI Ustoz (Katta Ekran)', desc: 'Muxlisa ovozida suhbat va daftar rasmi tekshiruvi' },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <div key={tool.title} className="rounded-3xl border border-slate-200 p-5 space-y-2 hover:border-orange-300 transition">
                    <Icon className="w-6 h-6 text-orange-500" />
                    <h3 className="font-bold text-base">{tool.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{tool.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* QO'LLANMA */}
        <section id="section-guide" className="border-t border-slate-100 bg-slate-50/70 py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-emerald-100 text-emerald-600">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">Qo&apos;llanma</h2>
                  <p className="text-sm text-slate-500">Qisqa qadamlar bilan Band 9.0 sari tizimli yo&apos;l xaritasi</p>
                </div>
              </div>
              <Link
                href="/guide"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition"
              >
                Qo&apos;llanmani ochish <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2">
                <span className="text-xs font-black text-orange-600 uppercase">1-Qadam</span>
                <h3 className="font-black">10 ta savollik testdan o&apos;ting</h3>
                <p className="text-sm text-slate-500">Darajangiz aniqlanadi va birinchi bepul Rare milliy kiyim skinini tanlaysiz.</p>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2">
                <span className="text-xs font-black text-orange-600 uppercase">2-Qadam</span>
                <h3 className="font-black">Kunlik 50 mavzuni bajaring</h3>
                <p className="text-sm text-slate-500">Energiya bilan darslarni yeching, XP yig&apos;ing va sandiqlardan pazzl bo&apos;laklari oling.</p>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2">
                <span className="text-xs font-black text-orange-600 uppercase">3-Qadam</span>
                <h3 className="font-black">Do&apos;stlar bilan bellashing</h3>
                <p className="text-sm text-slate-500">Do&apos;stlaringizni toping, chat qiling va 20 ta testli Battle orqali +100 XP yuting.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
