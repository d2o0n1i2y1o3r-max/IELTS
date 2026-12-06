'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Mic,
  PenTool,
  Headphones,
  Trophy,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

type GuideSection = 'speaking' | 'writing' | 'reading-listening' | 'platform';

export default function GuidePage() {
  const [section, setSection] = useState<GuideSection>('speaking');

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            Qulfdan Ochilgan To‘liq Qo‘llanma
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            IELTS Band 9.0 Qo‘llanmasi
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Har bir bo‘lim uchun strategiyalar, tayyor shablonlar va platformadan maksimal foydalanish qo‘llanmasi.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            Bosh sahifa
          </Link>
          <Link
            href="/games"
            className="px-4 py-2 rounded-2xl bg-orange-500/15 text-orange-500 text-xs font-extrabold hover:bg-orange-500/25 transition"
          >
            O&apos;yinlar
          </Link>
          <Link
            href="/tools"
            className="px-4 py-2 rounded-2xl bg-blue-500/15 text-blue-500 text-xs font-extrabold hover:bg-blue-500/25 transition"
          >
            Vositalar
          </Link>
          <Link
            href="/auth"
            className="px-4 py-2 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-extrabold transition"
          >
            Kirish / Profil
          </Link>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'speaking' as const, label: 'Speaking (Part 1–3)', icon: Mic },
          { id: 'writing' as const, label: 'Writing (Task 1 & 2)', icon: PenTool },
          { id: 'reading-listening' as const, label: 'Reading & Listening', icon: Headphones },
          { id: 'platform' as const, label: 'Platforma Tizimi', icon: Trophy },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition cursor-pointer ${
                section === tab.id
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SPEAKING */}
      {section === 'speaking' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Part 1: Tezkor Javob (A-R-E)',
              points: [
                'Answer: Savolga to‘g‘ridan-to‘g‘ri 1 jumla javob bering.',
                'Reason: "Mainly because..." bilan sabab qo‘shing.',
                'Example: Qisqa hayotiy misol keltiring (2–3 gap).',
              ],
            },
            {
              title: 'Part 2: Cue Card (PPF Usuli)',
              points: [
                'Past: Qachon va qayerda bo‘lganini aytib boshlang.',
                'Present: Hozirgi hissiyotingiz yoki holatni tasvirlang.',
                'Future: Kelajakda nima qilishingizni aytib 2 daqiqani to‘ldiring.',
              ],
            },
            {
              title: 'Part 3: Chuqur Muhokama',
              points: [
                '"From a broader perspective..." kabi kirish so‘zlari ishlating.',
                'Ikkala tomonni solishtiring ("Whereas some believe...").',
                'Yakuniy fikrni Band 8+ bog‘lovchilar bilan yakunlang.',
              ],
            },
          ].map((card) => (
            <div key={card.title} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
              <h2 className="font-black text-slate-900 dark:text-white">{card.title}</h2>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {card.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* WRITING */}
      {section === 'writing' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Writing Task 1 (150+ so‘z, 20 daqiqa)</h2>
            <p className="text-xs text-slate-500">4 paragraf tuzilmasi:</p>
            <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-decimal pl-4">
              <li><strong>Introduction:</strong> Savolni sinonimlar bilan qayta yozing ("The chart illustrates...").</li>
              <li><strong>Overview:</strong> Eng asosiy tendensiyalarni raqamsiz yozing ("Overall, it is evident that...").</li>
              <li><strong>Body 1:</strong> Eng yuqori ko‘rsatkichlar va aniq raqamlarni taqqoslang.</li>
              <li><strong>Body 2:</strong> Qolgan guruhlar va muhim farqlarni keltiring.</li>
            </ol>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Writing Task 2 (250+ so‘z, 40 daqiqa)</h2>
            <p className="text-xs text-slate-500">PEEL Body Paragraf qoidasi:</p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li><strong>Point:</strong> Paragrafning asosiy g‘oyasini ayting.</li>
              <li><strong>Explain:</strong> Nima uchun shunday ekanini mantiqan tushuntiring.</li>
              <li><strong>Example:</strong> Aniq ilmiy yoki ijtimoiy misol keltiring.</li>
              <li><strong>Link:</strong> Asosiy tezisga bog‘lab yakunlang.</li>
            </ul>
          </div>
        </div>
      )}

      {/* READING & LISTENING */}
      {section === 'reading-listening' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Reading Strategiyalari</h2>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Skimming &amp; Scanning: Avval kalit so‘zlar (yil, ism, atama) ni matndan tez toping.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>True / False / Not Given: Matnda umuman aytilmagan ma‘lumotni taxmin qilmang — bu Not Given.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Sinonimlar: Savoldagi so‘z matnda boshqa shaklda (paraphrase) beriladi.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Listening Sir-Asrorlari</h2>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                <span>Distractors: So‘zlovchi ko‘pincha birinchi raqamni aytib, keyin &quot;Actually, sorry...&quot; deb tuzatadi!</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                <span>Oldindan bashorat: Audio boshlanishidan oldin bo‘sh joyga qaysi turdagi so‘z (son, ism, fe‘l) kerakligini aniqlang.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                <span>So‘z limitiga (NO MORE THAN TWO WORDS) qat‘iy amal qiling.</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* PLATFORM SYSTEM */}
      {section === 'platform' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { title: '1. Kuboklar va O‘sadigan Daraxt', desc: 'Har 3,000 XP yig‘ganingizda Common dan Divine gacha yangi maxsus kubok ochiladi va Kubok Daraxtingiz niholdan Divine daraxtigacha o‘sib boradi.' },
            { title: '2. Zadaniyalar va 1,058 ta Ikonka', desc: 'Darslar, Battle va sandiqlar orqali zadaniyalarni bajaring, 1,058 ta ikonkadan birini tanlab ismingiz yoniga taqing.' },
            { title: '3. O‘zbek Milliy Garderobi', desc: 'Do‘ppi, Xon-Atlas va Zardo‘zi Choponlarni XP ga oling yoki sandiqlardan pazzl bo‘laklari yig‘ib oching.' },
            { title: '4. Do‘stlar & 20-Test Battle', desc: 'Do‘stlaringizga so‘rov yuboring (Rozilik jadvali orqali), chatda gaplashing va 20 ta testda birinchi tugatib +100 XP yuting!' },
          ].map((p) => (
            <div key={p.title} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
              <h2 className="font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {p.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-3xl bg-gradient-to-r from-emerald-500/15 to-blue-500/15 border border-emerald-500/25 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">Amaliyotga tayyormisiz?</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">Darslar yoki O‘yinlar orqali bilimingizni hoziroq sinab ko‘ring.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/games"
            className="px-4 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black transition inline-flex items-center gap-1.5"
          >
            O&apos;yinlar <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/learn"
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition inline-flex items-center gap-1.5"
          >
            Darslarni boshlash <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
