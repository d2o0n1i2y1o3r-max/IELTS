'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import AITutorVision from '@/components/AITutorVision';
import {
  AlertCircle,
  BookOpen,
  CheckCircle,
  Headphones,
  ImagePlus,
  LoaderCircle,
  Mic,
  MicOff,
  PenTool,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';

type TutorSkill = 'speaking' | 'writing' | 'reading' | 'listening';
type Language = 'uz' | 'ru' | 'en';

interface SpeakingQuestion {
  id: string;
  part: string;
  topic: string;
  question: string;
  instructions?: string;
  bulletPoints?: string[];
}

interface WritingPrompt {
  id: string;
  taskType: 'task1' | 'task2';
  title: string;
  prompt: string;
  instructions: string;
  minWords: number;
  maxWords: number;
  sampleTopic: string;
}

interface ExerciseQuestion {
  id: string;
  question: string;
  options?: string[];
  matchItems?: string[];
}

interface Passage {
  id: string;
  title: string;
  topic: string;
  passage?: string;
  script?: string;
  questions: ExerciseQuestion[];
}

interface ExerciseBank {
  speaking: SpeakingQuestion[];
  writing: WritingPrompt[];
  reading: Passage[];
  listening: Passage[];
}

interface Assignment {
  skill: TutorSkill;
  task: SpeakingQuestion | WritingPrompt | Passage;
}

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

const skillCards: { id: TutorSkill; label: string; detail: string; icon: typeof Mic }[] = [
  { id: 'speaking', label: 'Speaking', detail: 'Gapirib yoki yozib javob bering', icon: Mic },
  { id: 'writing', label: 'Writing & Essay', detail: 'Task 1 va Task 2 insholari', icon: PenTool },
  { id: 'reading', label: 'Reading', detail: 'Matnni o‘qib savollarga javob bering', icon: BookOpen },
  { id: 'listening', label: 'Listening', detail: 'Audio topshiriqni tinglang', icon: Headphones },
];

const languageNames: Record<Language, string> = {
  uz: 'O‘zbekcha',
  ru: 'Русский',
  en: 'English',
};

function chooseItem<T extends { id: string }>(items: T[], previousId?: string): T | null {
  if (!items.length) return null;
  const alternatives = items.filter(item => item.id !== previousId);
  const list = alternatives.length ? alternatives : items;
  return list[Math.floor(Math.random() * list.length)];
}

export default function AITutorPage() {
  const [skill, setSkill] = useState<TutorSkill>('speaking');
  const [language, setLanguage] = useState<Language>('uz');
  const [bank, setBank] = useState<ExerciseBank>({
    speaking: [],
    writing: [],
    reading: [],
    listening: [],
  });
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState('');
  const [band, setBand] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [imageFeedback, setImageFeedback] = useState('');
  const [scriptVisible, setScriptVisible] = useState(false);
  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const baseAnswerRef = useRef('');
  const spokenTextRef = useRef('');
  const keyboardPressRef = useRef(false);

  const selectAssignment = useCallback((nextSkill: TutorSkill, source: ExerciseBank, oldId?: string) => {
    const item = nextSkill === 'speaking'
      ? chooseItem(source.speaking, oldId)
      : nextSkill === 'writing'
        ? chooseItem(source.writing, oldId)
        : nextSkill === 'reading'
          ? chooseItem(source.reading, oldId)
          : chooseItem(source.listening, oldId);
    if (!item) {
      setError('Bu mashq uchun topshiriqlar topilmadi. Keyinroq qayta urinib ko‘ring.');
      return;
    }
    setSkill(nextSkill);
    setAssignment({ skill: nextSkill, task: item });
    setAnswer('');
    setAnswers({});
    setFeedback('');
    setBand(null);
    setError('');
    setImageFeedback('');
    setScriptVisible(false);
  }, []);

  useEffect(() => {
    let active = true;
    const loadExercises = async () => {
      try {
        const [speakingRes, writingRes, readingRes, listeningRes] = await Promise.all([
          fetch('/api/questions?part=all'),
          fetch('/api/writing-prompts'),
          fetch('/api/reading-passages'),
          fetch('/api/listening-passages'),
        ]);
        if (![speakingRes, writingRes, readingRes, listeningRes].every(response => response.ok)) {
          throw new Error('Mashqlarni yuklab bo‘lmadi.');
        }
        const [speakingData, writingData, readingData, listeningData] = await Promise.all([
          speakingRes.json(),
          writingRes.json(),
          readingRes.json(),
          listeningRes.json(),
        ]);
        const loadedBank: ExerciseBank = {
          speaking: speakingData.questions || [],
          writing: writingData.prompts || [],
          reading: readingData.passages || [],
          listening: listeningData.passages || [],
        };
        if (!active) return;
        setBank(loadedBank);
        const firstSkill = (Object.keys(loadedBank) as TutorSkill[]).find(key => loadedBank[key].length);
        if (firstSkill) selectAssignment(firstSkill, loadedBank);
        else setError('Hozircha mashq topshiriqlari mavjud emas.');
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Mashqlarni yuklashda xatolik.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadExercises();
    return () => {
      active = false;
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, [selectAssignment]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target?.matches('input, textarea, select, [contenteditable="true"]')) return;
      if (skill !== 'speaking') return;
      event.preventDefault();
      keyboardPressRef.current = true;
      startListening();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || !keyboardPressRef.current) return;
      keyboardPressRef.current = false;
      event.preventDefault();
      stopListening();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  });

  const getSpeechRecognition = () => {
    const speechWindow = window as Window & {
      SpeechRecognition?: RecognitionConstructor;
      webkitSpeechRecognition?: RecognitionConstructor;
    };
    return speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
  };

  const startListening = () => {
    if (listening || submitting || skill !== 'speaking') return;
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      setError('Ovozli kiritish bu brauzerda yo‘q. Matn maydoniga javob yozishingiz mumkin.');
      return;
    }

    setError('');
    baseAnswerRef.current = answer.trim();
    spokenTextRef.current = '';
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'uz-UZ';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onstart = () => setListening(true);
    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let index = 0; index < event.results.length; index += 1) {
        transcript += `${event.results[index][0].transcript} `;
      }
      spokenTextRef.current = transcript.trim();
      const combined = [baseAnswerRef.current, spokenTextRef.current].filter(Boolean).join('\n');
      setAnswer(combined);
    };
    recognition.onerror = (event: any) => {
      setListening(false);
      if (event.error === 'not-allowed') setError('Mikrofon ruxsati berilmadi. Brauzer sozlamalaridan ruxsat bering.');
      else if (event.error !== 'aborted' && event.error !== 'no-speech') {
        setError(`Ovozni aniqlashda xatolik: ${event.error}`);
      }
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (startError) {
      setListening(false);
      setError(startError instanceof Error ? startError.message : 'Mikrofonni ishga tushirib bo‘lmadi.');
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const speakTeacher = (text: string) => {
    if (!window.speechSynthesis) {
      setError('Brauzer ovoz chiqarishni qo‘llab-quvvatlamaydi.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const submitAnswer = async () => {
    if (!assignment) return;
    setError('');
    setFeedback('');
    setBand(null);
    setSubmitting(true);

    try {
      let endpoint = '';
      let payload: Record<string, unknown> = { language };

      if (assignment.skill === 'speaking') {
        if (answer.trim().length < 10) throw new Error('Speaking javobingizni kamida bir to‘liq gap bilan yuboring.');
        const task = assignment.task as SpeakingQuestion;
        endpoint = '/api/evaluate/speaking';
        payload = {
          ...payload,
          transcript: answer.trim(),
          question: task.question,
          part: task.part,
          topic: task.topic,
        };
      } else if (assignment.skill === 'writing') {
        const task = assignment.task as WritingPrompt;
        const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
        if (!answer.trim() || wordCount < task.minWords) {
          throw new Error(`Javobingiz kamida ${task.minWords} ta so‘zdan iborat bo‘lsin.`);
        }
        endpoint = '/api/evaluate-writing';
        payload = {
          ...payload,
          essay: answer.trim(),
          promptText: task.prompt,
          taskType: task.taskType,
          topic: task.sampleTopic,
        };
      } else {
        const task = assignment.task as Passage;
        const unanswered = task.questions.filter(question => !answers[question.id]?.trim());
        if (unanswered.length) throw new Error('Iltimos, barcha savollarga javob bering.');
        endpoint = assignment.skill === 'reading' ? '/api/evaluate-reading' : '/api/evaluate-listening';
        payload = {
          ...payload,
          passageId: task.id,
          answers,
          passageTitle: task.title,
          topic: task.topic,
        };
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Javobni baholab bo‘lmadi.');

      const evaluation = data.evaluation || data;
      const score = evaluation.overallBand ?? evaluation.band;
      setBand(typeof score === 'number' ? score : null);
      setFeedback(
        evaluation.detailedFeedback ||
        evaluation.feedback ||
        'Javob tekshirildi. Tahlil tafsilotlari mavjud emas.'
      );
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Javobni yuborishda xatolik.');
    } finally {
      setSubmitting(false);
    }
  };

  const taskTitle = assignment && 'title' in assignment.task ? assignment.task.title : '';
  const isWriting = assignment?.skill === 'writing';
  const currentWritingPrompt = isWriting ? assignment.task as WritingPrompt : null;
  const currentPassage = assignment && (assignment.skill === 'reading' || assignment.skill === 'listening')
    ? assignment.task as Passage
    : null;
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-12">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <Sparkles className="h-4 w-4" /> IELTS PRACTICE
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">AI Ustoz</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Speaking, Writing, Essay, Reading va Listening mashqlarini tanlang. Javobni matn qilib yozing yoki Speakingda tugmani bosib gapiring.
          </p>
        </div>
        <label className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          <span className="text-slate-500">Til:</span>
          <select
            value={language}
            onChange={event => setLanguage(event.target.value as Language)}
            className="bg-transparent font-semibold text-slate-800 outline-none dark:text-white"
          >
            {(['uz', 'en', 'ru'] as const).map(item => (
              <option key={item} value={item}>{languageNames[item]}</option>
            ))}
          </select>
        </label>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {skillCards.map(card => {
          const Icon = card.icon;
          const disabled = bank[card.id].length === 0;
          return (
            <button
              key={card.id}
              type="button"
              disabled={disabled}
              onClick={() => selectAssignment(card.id, bank, assignment?.skill === card.id ? assignment.task.id : undefined)}
              className={`rounded-2xl border p-4 text-left transition ${
                skill === card.id
                  ? 'border-brand-500 bg-brand-50 shadow-sm dark:bg-brand-950/50'
                  : 'border-slate-200 bg-white hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900'
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              <Icon className={`mb-3 h-5 w-5 ${skill === card.id ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500'}`} />
              <span className="block font-bold text-slate-900 dark:text-white">{card.label}</span>
              <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{card.detail}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {assignment && (
        <>
          <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  IELTS {assignment.skill} {currentWritingPrompt ? currentWritingPrompt.taskType.toUpperCase() : ''}
                </p>
                {taskTitle && <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{taskTitle}</h2>}
                {currentPassage && (
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{currentPassage.topic}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => selectAssignment(skill, bank, assignment.task.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" /> Boshqa topshiriq
              </button>
            </div>

            {assignment.skill === 'speaking' && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold leading-relaxed text-slate-900 dark:text-white">
                  {(assignment.task as SpeakingQuestion).question}
                </h3>
                {(assignment.task as SpeakingQuestion).instructions && (
                  <p className="text-sm text-slate-500 dark:text-slate-400">{(assignment.task as SpeakingQuestion).instructions}</p>
                )}
                {!!(assignment.task as SpeakingQuestion).bulletPoints?.length && (
                  <ul className="list-inside list-disc space-y-1 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {(assignment.task as SpeakingQuestion).bulletPoints?.map(point => <li key={point}>{point}</li>)}
                  </ul>
                )}
                <button
                  type="button"
                  onPointerDown={event => { event.preventDefault(); startListening(); }}
                  onPointerUp={stopListening}
                  onPointerCancel={stopListening}
                  onContextMenu={event => event.preventDefault()}
                  disabled={submitting}
                  className={`mx-auto flex min-h-24 w-full max-w-sm select-none flex-col items-center justify-center gap-2 rounded-2xl px-5 py-4 font-bold text-white touch-none ${
                    listening ? 'bg-red-600' : 'bg-brand-600 hover:bg-brand-700'
                  }`}
                >
                  {listening ? <MicOff className="h-6 w-6 animate-pulse" /> : <Mic className="h-6 w-6" />}
                  {listening ? 'Gapiryapsiz — tugmani qo‘yib yuboring' : 'Gapirish uchun bosib turing'}
                  <span className="text-[11px] font-medium opacity-80">Kompyuterda Space tugmasini bosib turing</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakTeacher((assignment.task as SpeakingQuestion).question)}
                  className="mx-auto flex items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-300"
                >
                  <Volume2 className="h-4 w-4" /> Savolni eshitish
                </button>
              </div>
            )}

            {currentWritingPrompt && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold leading-relaxed text-slate-900 dark:text-white">{currentWritingPrompt.prompt}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{currentWritingPrompt.instructions}</p>
                <textarea
                  value={answer}
                  onChange={event => setAnswer(event.target.value)}
                  rows={12}
                  placeholder="Essay javobingizni shu yerga yozing..."
                  className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Talab: {currentWritingPrompt.minWords}–{currentWritingPrompt.maxWords} so‘z</span>
                  <span>{wordCount} so‘z</span>
                </div>
                <AITutorVision
                  language={language}
                  compact
                  onResult={text => {
                    setImageFeedback(text);
                    setFeedback(text);
                    setBand(null);
                  }}
                />
              </div>
            )}

            {currentPassage?.passage && (
              <div className="whitespace-pre-line rounded-2xl bg-slate-50 p-5 text-sm leading-7 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {currentPassage.passage}
              </div>
            )}

            {currentPassage?.script && (
              <div className="space-y-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Avval audio topshiriqni tinglang. Skriptni keyin tekshirish uchun ochishingiz mumkin.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => speakTeacher(currentPassage.script || '')}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
                  >
                    <Volume2 className="h-4 w-4" /> Audioni tinglash
                  </button>
                  <button
                    type="button"
                    onClick={() => setScriptVisible(previous => !previous)}
                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-200"
                  >
                    {scriptVisible ? 'Skriptni yashirish' : 'Skriptni ko‘rish'}
                  </button>
                </div>
                {scriptVisible && (
                  <p className="whitespace-pre-line text-sm leading-6 text-slate-600 dark:text-slate-300">{currentPassage.script}</p>
                )}
              </div>
            )}

            {currentPassage && (
              <div className="space-y-4">
                {currentPassage.questions.map((question, index) => (
                  <div key={question.id} className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{index + 1}. {question.question}</p>
                    {question.options?.length ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {question.options.map(option => (
                          <label key={option} className="flex cursor-pointer items-start gap-2 rounded-lg bg-slate-50 p-2.5 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <input
                              type="radio"
                              name={question.id}
                              checked={answers[question.id] === option}
                              onChange={() => setAnswers(previous => ({ ...previous, [question.id]: option }))}
                              className="mt-0.5 accent-blue-600"
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                    ) : (
                      <input
                        value={answers[question.id] || ''}
                        onChange={event => setAnswers(previous => ({ ...previous, [question.id]: event.target.value }))}
                        placeholder="Javobingiz"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <span className="text-xs text-slate-500">
                {assignment.skill === 'speaking' ? 'Ovoz avtomatik eshitilmaydi — tugmani bosib turganingizdagina yoziladi.' : 'Javoblaringizni yuborgach ustoz tekshiradi.'}
              </span>
              <button
                type="button"
                onClick={submitAnswer}
                disabled={submitting || (assignment.skill === 'speaking' && answer.trim().length < 10) || (assignment.skill === 'writing' && wordCount < (currentWritingPrompt?.minWords || 20))}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                {submitting ? 'Tekshirilmoqda...' : 'Javobni topshirish'}
              </button>
            </div>
          </section>

          {(feedback || imageFeedback) && (
            <section className="space-y-3 rounded-3xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-emerald-900 dark:text-emerald-200">
                  <CheckCircle className="h-5 w-5" /> Ustoz fikri
                </h2>
                {band !== null && <span className="rounded-xl bg-white px-3 py-1.5 text-lg font-black text-emerald-700 dark:bg-slate-900 dark:text-emerald-300">Band {band}</span>}
              </div>
              <p className="whitespace-pre-line text-sm leading-7 text-emerald-950 dark:text-emerald-100">{feedback || imageFeedback}</p>
              {assignment?.skill === 'speaking' && (
                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                  Eslatma: matndan talaffuzni to‘liq baholab bo‘lmaydi; Band va talaffuz izohi taxminiy bo‘lishi mumkin.
                </p>
              )}
              <button
                type="button"
                onClick={() => speakTeacher(feedback || imageFeedback)}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:text-emerald-200"
              >
                <Volume2 className="h-4 w-4" /> Javobni ovoz chiqarib eshitish
              </button>
            </section>
          )}

          {skill === 'writing' && !imageFeedback && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ImagePlus className="h-4 w-4" /> Qo‘l yozuvi yoki ekran rasmini AI ko‘rish rejimida ko‘rsatib, xatolar haqida fikr oling.
            </div>
          )}
        </>
      )}
    </div>
  );
}
