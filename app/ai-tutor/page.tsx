'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AIMascot, { MascotMood } from '@/components/AIMascot';
import AITutorVision from '@/components/AITutorVision';
import { useAITutorMonitor } from '@/components/AITutorMonitorProvider';
import type { VisionAnalysisResponse, VisionErrorItem } from '@/app/api/vision/route';
import {
  AlertCircle,
  BookOpen,
  CheckCircle,
  Headphones,
  ImagePlus,
  LoaderCircle,
  Maximize2,
  Mic,
  MicOff,
  PenTool,
  RotateCcw,
  Settings,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  FileSpreadsheet,
  BrainCircuit,
  Clock,
  MonitorCheck,
  Send,
} from 'lucide-react';

type TutorSkill = 'writing-task2' | 'writing-task1' | 'speaking' | 'reading' | 'listening' | 'grammar';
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

interface GrammarItem {
  id: string;
  title: string;
  level: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

interface ExerciseBank {
  speaking: SpeakingQuestion[];
  writingTask2: WritingPrompt[];
  writingTask1: WritingPrompt[];
  reading: Passage[];
  listening: Passage[];
  grammar: GrammarItem[];
}

type TutorTask = SpeakingQuestion | WritingPrompt | Passage | GrammarItem;

interface Assignment {
  skill: TutorSkill;
  task: TutorTask;
}

interface ChatLogItem {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  emotion?: MascotMood;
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
  abort?: () => void;
}

type RecognitionConstructor = new () => RecognitionInstance;

const skillCards: { id: TutorSkill; label: string; detail: string; icon: typeof Mic }[] = [
  { id: 'writing-task2', label: 'Essay (Task 2)', detail: 'Akademik insho yozish', icon: PenTool },
  { id: 'writing-task1', label: 'Writing Task 1', detail: 'Grafik, jadval va xat', icon: FileSpreadsheet },
  { id: 'speaking', label: 'Speaking', detail: 'Part 1, 2 va 3 savollari', icon: Mic },
  { id: 'reading', label: 'Reading', detail: "Matn o'qish va tahlil", icon: BookOpen },
  { id: 'listening', label: 'Listening', detail: 'Audio tinglash mashqi', icon: Headphones },
  { id: 'grammar', label: 'Grammar & Vocab', detail: 'IELTS qoidalar va so‘zlar', icon: BrainCircuit },
];

const languageNames: Record<Language, string> = {
  uz: 'O‘zbekcha',
  ru: 'Русский',
  en: 'English',
};

function chooseItem<T extends { id: string }>(items: T[], previousId?: string): T | null {
  if (!items.length) return null;
  const alternatives = items.filter((item) => item.id !== previousId);
  const list = alternatives.length ? alternatives : items;
  return list[Math.floor(Math.random() * list.length)];
}

export default function AITutorPage() {
  const [skill, setSkill] = useState<TutorSkill>('writing-task2');
  const [language, setLanguage] = useState<Language>('uz');
  const [bank, setBank] = useState<ExerciseBank>({
    speaking: [],
    writingTask2: [],
    writingTask1: [],
    reading: [],
    listening: [],
    grammar: [],
  });

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [grammarChoice, setGrammarChoice] = useState('');

  // Emotional AI Ustoz state
  const [emotion, setEmotion] = useState<MascotMood>('calm');
  const [feedback, setFeedback] = useState('');
  const [band, setBand] = useState<number | null>(null);
  const [errorsList, setErrorsList] = useState<VisionErrorItem[]>([]);
  const [aiDetected, setAiDetected] = useState(false);
  const [aiEvidence, setAiEvidence] = useState('');
  const [detectedApp, setDetectedApp] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<ChatLogItem[]>([]);
  const [chatInput, setChatInput] = useState('');

  // Voice, Speech & PTT state
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [listening, setListening] = useState(false);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [error, setError] = useState('');
  const [pttNotice, setPttNotice] = useState('');
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [scriptVisible, setScriptVisible] = useState(false);

  // Screen permission (never nag again once answered)
  const [screenPref, setScreenPref] = useState<'unknown' | 'granted' | 'denied'>('denied');
  const [startScreenSignal, setStartScreenSignal] = useState(0);
  const [startCameraSignal, setStartCameraSignal] = useState(0);

  const { startScreenMonitor, lastDetectedApp, lastWarning, lastEmotion } = useAITutorMonitor();

  // Task accountability timer (scold if idle/not submitted after deadline or on check)
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [taskSubmittedOnce, setTaskSubmittedOnce] = useState(false);

  useEffect(() => {
    if (lastWarning) {
      setEmotion(lastEmotion || 'angry');
      setDetectedApp(lastDetectedApp || '');
      setFeedback(lastWarning);
    } else if (lastDetectedApp) {
      setDetectedApp(lastDetectedApp);
    }
  }, [lastWarning, lastDetectedApp, lastEmotion]);

  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const baseAnswerRef = useRef('');
  const spokenTextRef = useRef('');
  const keyboardPressRef = useRef(false);
  const touchHoldRef = useRef(false);
  const pttAllowedRef = useRef(false);
  const voiceMutedRef = useRef(false);

  useEffect(() => {
    voiceMutedRef.current = voiceMuted;
  }, [voiceMuted]);

  // Detect phone/tablet vs laptop/desktop
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const checkTouch = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches;
      const smallTouch = 'ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth < 1024;
      setIsTouchDevice(Boolean(coarse || smallTouch));
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);

    // Load remembered screen monitoring preference (zero-nagging)
    const savedPref = localStorage.getItem('ielts_tutor_screen_pref');
    if (savedPref === 'granted' || savedPref === 'denied') {
      setScreenPref(savedPref);
    } else {
      setScreenPref('unknown');
    }

    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const speakWithEmotion = useCallback(
    (text: string, moodToUse: MascotMood = 'calm') => {
      if (voiceMutedRef.current || typeof window === 'undefined' || !window.speechSynthesis || !text.trim()) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text.replace(/[*#`😠🚨❌✅]/g, ''));
        utterance.lang = language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'uz-UZ';
        if (moodToUse === 'angry' || moodToUse === 'strict') {
          utterance.rate = 1.05;
          utterance.pitch = 0.85;
        } else if (moodToUse === 'happy') {
          utterance.rate = 1.0;
          utterance.pitch = 1.1;
        } else {
          utterance.rate = 0.95;
          utterance.pitch = 1.0;
        }
        utterance.onstart = () => setIsAISpeaking(true);
        utterance.onend = () => setIsAISpeaking(false);
        utterance.onerror = () => setIsAISpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsAISpeaking(false);
      }
    },
    [language]
  );

  // Initial voice greeting when first opening (asks screen share permission once if unknown)
  const greetedRef = useRef(false);
  useEffect(() => {
    if (loading || greetedRef.current) return;
    greetedRef.current = true;
    if (screenPref === 'unknown') {
      speakWithEmotion(
        language === 'ru'
          ? 'Привет! Я твой строгий учитель IELTS. Разреши видеть твой экран и приложения, чтобы я проверял твою работу?'
          : language === 'en'
          ? 'Hello! I am your strict IELTS tutor. May I view your screen and apps to monitor your progress and check your work?'
          : "Salom! Men sening qattiqqo'l AI IELTS ustozingman. Qaysi ilovaga kirganingni va vazifangni ko'rib tekshirib borishimga ruxsat berasanmi?",
        'calm'
      );
    }
  }, [loading, screenPref, language, speakWithEmotion]);

  const selectAssignment = useCallback((nextSkill: TutorSkill, source: ExerciseBank, oldId?: string) => {
    let item: TutorTask | null = null;
    if (nextSkill === 'speaking') item = chooseItem(source.speaking, oldId);
    else if (nextSkill === 'writing-task2') item = chooseItem(source.writingTask2, oldId);
    else if (nextSkill === 'writing-task1') item = chooseItem(source.writingTask1, oldId);
    else if (nextSkill === 'reading') item = chooseItem(source.reading, oldId);
    else if (nextSkill === 'listening') item = chooseItem(source.listening, oldId);
    else if (nextSkill === 'grammar') item = chooseItem(source.grammar, oldId);

    if (!item) {
      setError('Bu mashq uchun topshiriqlar topilmadi.');
      return;
    }

    setSkill(nextSkill);
    setAssignment({ skill: nextSkill, task: item });
    setAnswer('');
    setAnswers({});
    setGrammarChoice('');
    setFeedback('');
    setBand(null);
    setErrorsList([]);
    setAiDetected(false);
    setAiEvidence('');
    setError('');
    setEmotion('calm');
    setScriptVisible(false);
    setSecondsElapsed(0);
    setTaskSubmittedOnce(false);
  }, []);

  useEffect(() => {
    let active = true;
    const loadExercises = async () => {
      try {
        const [speakingRes, writingRes, readingRes, listeningRes, lessonsRes] = await Promise.all([
          fetch('/api/questions?part=all'),
          fetch('/api/writing-prompts'),
          fetch('/api/reading-passages'),
          fetch('/api/listening-passages'),
          fetch('/api/learn/lessons'),
        ]);

        const [speakingData, writingData, readingData, listeningData, lessonsData] = await Promise.all([
          speakingRes.ok ? speakingRes.json() : { questions: [] },
          writingRes.ok ? writingRes.json() : { prompts: [] },
          readingRes.ok ? readingRes.json() : { passages: [] },
          listeningRes.ok ? listeningRes.json() : { passages: [] },
          lessonsRes.ok ? lessonsRes.json() : { lessons: [] },
        ]);

        const allWriting: WritingPrompt[] = writingData.prompts || [];
        const writingTask2 = allWriting.filter((p) => p.taskType === 'task2');
        const writingTask1 = allWriting.filter((p) => p.taskType === 'task1');

        const grammarPool: GrammarItem[] = [];
        for (const lesson of lessonsData.lessons || []) {
          for (const ex of lesson.exercises || []) {
            if (ex.type === 'multiple-choice' || ex.type === 'error-correction' || ex.type === 'fill-blank') {
              grammarPool.push({
                id: ex.id,
                title: lesson.title || 'IELTS Grammar & Vocabulary',
                level: lesson.level || 'intermediate',
                question: ex.question,
                options: ex.options,
                correctAnswer: ex.correctAnswer,
                explanation: ex.explanation,
              });
            }
            if (grammarPool.length >= 120) break;
          }
          if (grammarPool.length >= 120) break;
        }

        const loadedBank: ExerciseBank = {
          speaking: speakingData.questions || [],
          writingTask2: writingTask2.length ? writingTask2 : allWriting,
          writingTask1: writingTask1.length ? writingTask1 : allWriting,
          reading: readingData.passages || [],
          listening: listeningData.passages || [],
          grammar: grammarPool,
        };

        if (!active) return;
        setBank(loadedBank);
        selectAssignment('writing-task2', loadedBank);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Mashqlarni yuklashda xatolik.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadExercises();
    return () => {
      active = false;
      recognitionRef.current?.abort?.();
      window.speechSynthesis?.cancel();
    };
  }, [selectAssignment]);

  // Task progress timer
  useEffect(() => {
    if (loading || !assignment) return;
    const t = setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [loading, assignment]);

  const getAssignedPromptText = useCallback(() => {
    if (!assignment) return '';
    const t = assignment.task as any;
    return t.prompt || t.question || t.title || 'IELTS Task';
  }, [assignment]);

  // Send spoken PTT utterance to AI Ustoz when not purely filling Speaking answer
  const handleTutorConversation = useCallback(
    async (userUtterance: string) => {
      const cleaned = userUtterance.trim();
      if (!cleaned) return;
      setChatHistory((prev) => [...prev, { id: Date.now().toString(), role: 'user', text: cleaned }]);
      setSubmitting(true);
      try {
        const res = await fetch('/api/ai-tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'chat',
            language,
            skill,
            taskTitle: getAssignedPromptText(),
            message: cleaned,
            currentApp: detectedApp || 'IELTSPrep / AI Ustoz',
            history: chatHistory.slice(-4).map((c) => ({ role: c.role, content: c.text })),
          }),
        });
        const data = await res.json();
        const nextMood: MascotMood = data.emotion || 'calm';
        setEmotion(nextMood);
        if (data.aiDetected) {
          setAiDetected(true);
          setAiEvidence(data.aiEvidence || '');
        }
        if (data.errors?.length) {
          setErrorsList(data.errors);
        }
        if (data.reply) {
          setChatHistory((prev) => [
            ...prev,
            { id: (Date.now() + 1).toString(), role: 'tutor', text: data.reply, emotion: nextMood },
          ]);
          setFeedback(data.reply);
          speakWithEmotion(data.reply, nextMood);
        }
      } catch {
        setError("AI Ustoz bilan bog'lanishda xatolik yuz berdi.");
      } finally {
        setSubmitting(false);
      }
    },
    [language, skill, getAssignedPromptText, detectedApp, chatHistory, speakWithEmotion]
  );

  // STRICT Push-To-Talk SpeechRecognition: NEVER runs unless PTT trigger is actively held!
  const getSpeechRecognition = () => {
    const speechWindow = window as Window & {
      SpeechRecognition?: RecognitionConstructor;
      webkitSpeechRecognition?: RecognitionConstructor;
    };
    return speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
  };

  const startListening = useCallback(
    (source: 'space' | 'touch') => {
      if (!pttAllowedRef.current) return;
      if (listening || submitting) return;
      const SpeechRecognition = getSpeechRecognition();
      if (!SpeechRecognition) {
        setError('Ovozli kiritish bu brauzerda yo‘q. Chrome/Edge brauzeridan foydalaning.');
        return;
      }

      setError('');
      setPttNotice('');
      window.speechSynthesis?.cancel();
      setIsAISpeaking(false);

      baseAnswerRef.current = skill === 'speaking' ? answer.trim() : '';
      spokenTextRef.current = '';

      const recognition = new SpeechRecognition();
      recognition.lang =
        skill === 'speaking' ? 'en-US' : language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'uz-UZ';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => setListening(true);
      recognition.onresult = (event: any) => {
        // Hard guard: if PTT was released, ignore any trailing audio!
        if (!pttAllowedRef.current) return;
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += `${event.results[i][0].transcript} `;
        }
        spokenTextRef.current = transcript.trim();
        if (skill === 'speaking') {
          const combined = [baseAnswerRef.current, spokenTextRef.current].filter(Boolean).join(' ');
          setAnswer(combined);
        }
      };
      recognition.onerror = (event: any) => {
        setListening(false);
        if (event.error === 'not-allowed') {
          setError('Mikrofon ruxsati berilmadi. Brauzer sozlamalaridan ruxsat bering.');
        } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
          setError(`Ovozni aniqlashda xatolik: ${event.error}`);
        }
      };
      recognition.onend = () => {
        setListening(false);
        const spoken = spokenTextRef.current.trim();
        spokenTextRef.current = '';
        if (spoken && skill !== 'speaking') {
          handleTutorConversation(spoken);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (err) {
        setListening(false);
        pttAllowedRef.current = false;
        setError(err instanceof Error ? err.message : 'Mikrofonni ishga tushirib bo‘lmadi.');
      }
      void source;
    },
    [listening, submitting, skill, answer, language, handleTutorConversation]
  );

  const stopListening = useCallback(() => {
    pttAllowedRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {}
    setListening(false);
  }, []);

  // Desktop: STRICT Spacebar Push-To-Talk (only listens while Space is held!)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat) return;
      const target = event.target as HTMLElement | null;
      const isTextInput = Boolean(target?.matches('input, textarea, select, [contenteditable="true"]'));
      // Allow Ctrl+Space even inside textarea, or plain Space anywhere outside text inputs
      if (isTextInput && !event.ctrlKey) return;
      event.preventDefault();
      keyboardPressRef.current = true;
      pttAllowedRef.current = true;
      startListening('space');
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || !keyboardPressRef.current) return;
      keyboardPressRef.current = false;
      event.preventDefault();
      stopListening();
    };

    const onBlur = () => {
      if (keyboardPressRef.current || touchHoldRef.current) {
        keyboardPressRef.current = false;
        touchHoldRef.current = false;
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

  // Scold if student missed / didn't do task
  const triggerIncompleteScold = async () => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'scold-incomplete',
          language,
          skill,
          taskTitle: getAssignedPromptText(),
        }),
      });
      const data = await res.json();
      setEmotion('angry');
      setFeedback(data.reply);
      setBand(null);
      setChatHistory((prev) => [
        ...prev,
        { id: Date.now().toString(), role: 'tutor', text: data.reply, emotion: 'angry' },
      ]);
      speakWithEmotion(data.reply, 'angry');
    } catch {
      const msg = "Berilgan topshiriqni bajarmading! Dangasalikni bas qil va hoziroq boshla!";
      setEmotion('angry');
      setFeedback(msg);
      speakWithEmotion(msg, 'angry');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Vision (Photo upload / Camera / Live Screen monitoring) results
  const handleVisionAnalysis = useCallback(
    (analysis: VisionAnalysisResponse) => {
      setDetectedApp(analysis.detectedApp || '');
      const nextMood: MascotMood = analysis.emotion || (analysis.aiDetected || !analysis.onTask ? 'angry' : 'calm');
      setEmotion(nextMood);
      setAiDetected(Boolean(analysis.aiDetected));
      setAiEvidence(analysis.aiEvidence || '');
      setErrorsList(analysis.errors || []);
      if (typeof analysis.bandEstimate === 'number') {
        setBand(analysis.bandEstimate);
      } else if (analysis.aiDetected) {
        setBand(0);
      }

      const mainText = analysis.scoldMessage
        ? `${analysis.scoldMessage}${analysis.feedback ? `\n\n${analysis.feedback}` : ''}`
        : analysis.feedback || analysis.result;

      setFeedback(mainText);
      setChatHistory((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'tutor',
          text: `[${analysis.detectedApp}] ${mainText}`,
          emotion: nextMood,
        },
      ]);

      // Speak the scolding or feedback immediately
      const toSpeak = analysis.scoldMessage || analysis.feedback || analysis.result;
      speakWithEmotion(toSpeak, nextMood);
    },
    [speakWithEmotion]
  );

  // Submit current IELTS task answer (with ChatGPT/AI detection + exact errors + emotion!)
  const submitAnswer = async () => {
    if (!assignment) return;
    setError('');
    setSubmitting(true);
    setTaskSubmittedOnce(true);

    try {
      // Grammar drill local + AI check
      if (assignment.skill === 'grammar') {
        const g = assignment.task as GrammarItem;
        const userAns = (grammarChoice || answer).trim();
        if (!userAns) {
          await triggerIncompleteScold();
          return;
        }
        const isCorrect = userAns.toLowerCase() === g.correctAnswer.toLowerCase();
        const nextMood: MascotMood = isCorrect ? 'happy' : 'strict';
        setEmotion(nextMood);
        const msg = isCorrect
          ? `Barakalla! To'g'ri javob: "${g.correctAnswer}". ${g.explanation}`
          : `Mana bu yerda xato bor: siz "${userAns}" tanladingiz, lekin to'g'ri javob "${g.correctAnswer}". ${g.explanation}`;
        setFeedback(msg);
        setErrorsList(
          isCorrect
            ? []
            : [{ location: g.title, mistake: userAns, correction: g.correctAnswer, explanation: g.explanation }]
        );
        setBand(isCorrect ? 7.5 : 5.0);
        speakWithEmotion(msg, nextMood);
        return;
      }

      // Reading / Listening
      if (assignment.skill === 'reading' || assignment.skill === 'listening') {
        const task = assignment.task as Passage;
        const unanswered = task.questions.filter((q) => !answers[q.id]?.trim());
        if (unanswered.length) {
          setEmotion('angry');
          const msg = `Hali ${unanswered.length} ta savolga javob bermading! Barcha savollarni to'liq bajar!`;
          setFeedback(msg);
          speakWithEmotion(msg, 'angry');
          setSubmitting(false);
          return;
        }
        const endpoint = assignment.skill === 'reading' ? '/api/evaluate-reading' : '/api/evaluate-listening';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language,
            passageId: task.id,
            answers,
            passageTitle: task.title,
            topic: task.topic,
          }),
        });
        const data = await res.json();
        const evaluation = data.evaluation || data;
        const score = evaluation.overallBand ?? evaluation.band ?? null;
        setBand(typeof score === 'number' ? score : null);
        const nextMood: MascotMood = typeof score === 'number' && score >= 6.5 ? 'happy' : 'strict';
        setEmotion(nextMood);
        const fb = evaluation.detailedFeedback || evaluation.feedback || 'Tekshirildi.';
        setFeedback(fb);
        speakWithEmotion(fb, nextMood);
        return;
      }

      // Writing & Speaking — routed through strict AI Tutor evaluator with ChatGPT detection & exact errors!
      const textToCheck = answer.trim();
      if (!textToCheck || textToCheck.split(/\s+/).filter(Boolean).length < 4) {
        await triggerIncompleteScold();
        return;
      }

      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'evaluate',
          language,
          skill: assignment.skill,
          taskTitle: getAssignedPromptText(),
          promptText: getAssignedPromptText(),
          answer: textToCheck,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Baholashda xatolik');

      const nextMood: MascotMood = data.emotion || 'calm';
      setEmotion(nextMood);
      setAiDetected(Boolean(data.aiDetected));
      setAiEvidence(data.aiEvidence || '');
      setErrorsList(Array.isArray(data.errors) ? data.errors : []);
      setBand(typeof data.band === 'number' ? data.band : null);
      setFeedback(data.reply || 'Tekshirildi.');
      speakWithEmotion(data.reply || '', nextMood);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Javobni yuborishda xatolik.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePermissionChoice = async (allow: boolean) => {
    const val = allow ? 'granted' : 'denied';
    setScreenPref(val);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ielts_tutor_screen_pref', val);
    }
    if (allow) {
      await startScreenMonitor();
    } else {
      speakWithEmotion("Tushunarli. Istagan paytda rasm tashlashingiz yoki kamerani yoqishingiz mumkin.", 'calm');
    }
  };

  const handleManualChatSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || submitting) return;
    const text = chatInput.trim();
    setChatInput('');
    await handleTutorConversation(text);
  };

  const isWriting = assignment?.skill === 'writing-task2' || assignment?.skill === 'writing-task1';
  const currentWritingPrompt = isWriting ? (assignment?.task as WritingPrompt) : null;
  const currentPassage =
    assignment && (assignment.skill === 'reading' || assignment.skill === 'listening')
      ? (assignment.task as Passage)
      : null;
  const currentGrammar = assignment?.skill === 'grammar' ? (assignment.task as GrammarItem) : null;
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-28">
      {/* Header & Voice/Language Controls */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <Sparkles className="h-4 w-4" /> QATTIQQO‘L AI USTOZ • KO‘RISH VA OVOZ
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">AI Ustoz</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Barcha IELTS mashqlarini beradi, rasm/kamera/ekran orqali xatolarni topadi, ChatGPT ishlatganlarni aniqlab urishadi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/ai-live"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:brightness-110 transition"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Katta Ekran AI
          </Link>

          <Link
            href="/settings"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            <Settings className="h-3.5 w-3.5" />
            Sozlamalar
          </Link>

          <button
            type="button"
            onClick={() => {
              const next = !voiceMuted;
              setVoiceMuted(next);
              if (next) window.speechSynthesis?.cancel();
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              voiceMuted
                ? 'border-red-200 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/40'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {voiceMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {voiceMuted ? 'Ovoz o‘chiq' : 'AI ovozi yoqiq'}
          </button>

          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
            <span className="text-slate-500">Til:</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
              className="bg-transparent font-bold text-slate-800 outline-none dark:text-white"
            >
              {(['uz', 'en', 'ru'] as const).map((item) => (
                <option key={item} value={item}>
                  {languageNames[item]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      {/* One-time Screen Permission Greeting Banner (never nags once answered!) */}
      {screenPref === 'unknown' && (
        <div className="rounded-3xl border-2 border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 shadow-md dark:border-blue-800 dark:from-blue-950/60 dark:to-indigo-950/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-blue-900 dark:text-blue-200 flex items-center gap-2">
                <MonitorCheck className="w-5 h-5 text-blue-600" />
                AI Ustoz ekran va ilovalaringizni ko‘rib nazorat qilsinmi?
              </p>
              <p className="text-xs text-blue-800/80 dark:text-blue-300/80">
                “Ha” desangiz, qaysi ilovaga kirsangiz ham AI Ustoz ko‘rib turadi: chalg‘isangiz urishadi, vazifangizni tekshiradi.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handlePermissionChoice(true)}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
              >
                Ha, ruxsat beraman
              </button>
              <button
                type="button"
                onClick={() => handlePermissionChoice(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold"
              >
                Yo‘q
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Skill Selector Grid (ALL IELTS Exercises) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {skillCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => selectAssignment(card.id, bank, assignment?.skill === card.id ? assignment.task.id : undefined)}
              className={`rounded-2xl border p-3.5 text-left transition ${
                skill === card.id
                  ? 'border-brand-500 bg-brand-50 shadow-sm dark:bg-brand-950/50'
                  : 'border-slate-200 bg-white hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <Icon className={`mb-2 h-5 w-5 ${skill === card.id ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500'}`} />
              <span className="block text-sm font-bold text-slate-900 dark:text-white">{card.label}</span>
              <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">{card.detail}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {/* Main Grid: Left = Emotional Mascot + Vision + PTT + Chat, Right = Active IELTS Task */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: AI Ustoz Avatar, PTT, Vision & Live Chat */}
        <aside className="lg:col-span-5 space-y-4">
          {/* Mascot & Emotion Card */}
          <div
            className={`rounded-3xl border p-5 flex flex-col items-center text-center transition-colors ${
              emotion === 'angry'
                ? 'border-red-400 bg-red-50/70 dark:border-red-800 dark:bg-red-950/30'
                : emotion === 'strict' || emotion === 'suspicious'
                ? 'border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/20'
                : emotion === 'happy'
                ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/20'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <AIMascot mood={emotion} isThinking={submitting} isSpeaking={isAISpeaking} isListening={listening} />

            {detectedApp && (
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Ko‘rilgan oyna: <strong>{detectedApp}</strong>
              </span>
            )}

            {/* Strict Push-To-Talk Control Box */}
            <div className="mt-4 w-full space-y-2">
              {!isTouchDevice ? (
                <button
                  type="button"
                  onClick={() => {
                    setPttNotice(
                      "Kompyuter/noutbukda sichqoncha bilan emas, faqat SPACE tugmasini bosib turib gapiring! (Yozayotganda Ctrl+Space)"
                    );
                    speakWithEmotion("Kompyuterda gapirish uchun Space tugmasini bosib turing!", 'strict');
                  }}
                  className={`w-full rounded-2xl border-2 px-4 py-3 text-xs font-bold transition flex items-center justify-center gap-2 ${
                    listening
                      ? 'border-red-500 bg-red-600 text-white animate-pulse'
                      : 'border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {listening ? <Mic className="w-4 h-4 animate-bounce" /> : <MicOff className="w-4 h-4" />}
                  {listening
                    ? 'EShitilmoqda... SPACE ni qo‘yib yuboring'
                    : 'Noutbuk / PC: [SPACE] ni bosib turib gapiring (aks holda AI eshitmaydi)'}
                </button>
              ) : (
                <div className="rounded-2xl border border-brand-200 dark:border-brand-800 bg-brand-50/60 dark:bg-brand-950/30 p-3 text-xs text-brand-800 dark:text-brand-200 font-semibold">
                  📱 Telefon / Planshet rejimi: Pastdagi <strong>ekran o‘rtasidagi</strong> tugmani bosib turib gapiring — qo‘yib yuborsangiz AI eshitmaydi.
                </div>
              )}

              {pttNotice && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">{pttNotice}</p>
              )}
            </div>

            {/* Quick text question to AI Ustoz */}
            <form onSubmit={handleManualChatSend} className="mt-3 flex w-full gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="AI Ustozga yozing..."
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                disabled={submitting || !chatInput.trim()}
                className="rounded-xl bg-brand-600 px-3 py-2 text-white hover:bg-brand-700 disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Vision Module: Upload Photo ("Rasm tashlash"), Camera & Live Screen Share */}
          <AITutorVision
            language={language}
            assignedTask={getAssignedPromptText()}
            onVisionAnalysis={handleVisionAnalysis}
            startScreenSignal={startScreenSignal}
            startCameraSignal={startCameraSignal}
            compact
          />

          {/* Recent Conversation / Scold Log */}
          {chatHistory.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 max-h-60 overflow-y-auto">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Ustoz bilan muloqot
              </p>
              {chatHistory.slice(-6).map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl p-2.5 text-xs leading-relaxed ${
                    item.role === 'user'
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 ml-6'
                      : item.emotion === 'angry'
                      ? 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-900 mr-4'
                      : 'bg-brand-50 dark:bg-brand-950/40 text-slate-800 dark:text-slate-100 mr-4'
                  }`}
                >
                  <span className="font-bold block mb-0.5">
                    {item.role === 'user' ? 'Siz:' : 'AI Ustoz:'}
                  </span>
                  {item.text}
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* RIGHT COLUMN: Assigned IELTS Exercise + Feedback + Errors + ChatGPT Alert */}
        <div className="lg:col-span-7 space-y-5">
          {assignment && (
            <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                      IELTS {assignment.skill.toUpperCase()}
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      <Clock className="w-3 h-3" /> {formatTimer(secondsElapsed)}
                    </span>
                  </div>
                  {'title' in assignment.task && assignment.task.title && (
                    <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                      {assignment.task.title}
                    </h2>
                  )}
                  {currentPassage && (
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{currentPassage.topic}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={triggerIncompleteScold}
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 px-3 py-2 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-100"
                    title="Vazifa bajarilmaganini tekshirish"
                  >
                    Bajara olmadim
                  </button>
                  <button
                    type="button"
                    onClick={() => selectAssignment(skill, bank, assignment.task.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Boshqa mashq
                  </button>
                </div>
              </div>

              {/* Speaking UI */}
              {assignment.skill === 'speaking' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold leading-relaxed text-slate-900 dark:text-white">
                    {(assignment.task as SpeakingQuestion).question}
                  </h3>
                  {(assignment.task as SpeakingQuestion).instructions && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {(assignment.task as SpeakingQuestion).instructions}
                    </p>
                  )}
                  {!!(assignment.task as SpeakingQuestion).bulletPoints?.length && (
                    <ul className="list-inside list-disc space-y-1 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {(assignment.task as SpeakingQuestion).bulletPoints?.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    rows={5}
                    placeholder="Gapirgan matningiz shu yerda ko‘rinadi (yoki yozishingiz mumkin)..."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => speakWithEmotion((assignment.task as SpeakingQuestion).question, 'calm')}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-300"
                  >
                    <Volume2 className="h-4 w-4" /> Savolni ovoz bilan eshitish
                  </button>
                </div>
              )}

              {/* Writing Task 1 & 2 UI */}
              {currentWritingPrompt && (
                <div className="space-y-4">
                  <h3 className="text-base font-bold leading-relaxed text-slate-900 dark:text-white">
                    {currentWritingPrompt.prompt}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{currentWritingPrompt.instructions}</p>
                  <textarea
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    rows={10}
                    placeholder="Insho yoki javobingizni shu yerga yozing (yoki daftarga yozib chap tomondan rasmga olib tashlang)..."
                    className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Talab: {currentWritingPrompt.minWords}–{currentWritingPrompt.maxWords} so‘z (yoki rasm yuklang)
                    </span>
                    <span className="font-bold">{wordCount} so‘z</span>
                  </div>
                </div>
              )}

              {/* Reading UI */}
              {currentPassage?.passage && (
                <div className="max-h-72 overflow-y-auto whitespace-pre-line rounded-2xl bg-slate-50 p-5 text-sm leading-7 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {currentPassage.passage}
                </div>
              )}

              {/* Listening UI */}
              {currentPassage?.script && (
                <div className="space-y-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Avval audioni tinglang, so‘ngra pastdagi savollarga javob bering.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => speakWithEmotion(currentPassage.script || '', 'calm')}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                    >
                      <Volume2 className="h-4 w-4" /> Audioni tinglash
                    </button>
                    <button
                      type="button"
                      onClick={() => setScriptVisible((prev) => !prev)}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-200"
                    >
                      {scriptVisible ? 'Skriptni yashirish' : 'Skriptni ko‘rish'}
                    </button>
                  </div>
                  {scriptVisible && (
                    <p className="whitespace-pre-line text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {currentPassage.script}
                    </p>
                  )}
                </div>
              )}

              {/* Reading / Listening Questions */}
              {currentPassage && (
                <div className="space-y-3">
                  {currentPassage.questions.map((question, index) => (
                    <div key={question.id} className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        {index + 1}. {question.question}
                      </p>
                      {question.options?.length ? (
                        <div className="grid gap-2 sm:grid-cols-2">
                          {question.options.map((option) => (
                            <label
                              key={option}
                              className="flex cursor-pointer items-start gap-2 rounded-lg bg-slate-50 p-2.5 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            >
                              <input
                                type="radio"
                                name={question.id}
                                checked={answers[question.id] === option}
                                onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: option }))}
                                className="mt-0.5 accent-blue-600"
                              />
                              {option}
                            </label>
                          ))}
                        </div>
                      ) : (
                        <input
                          value={answers[question.id] || ''}
                          onChange={(event) => setAnswers((prev) => ({ ...prev, [question.id]: event.target.value }))}
                          placeholder="Javobingiz..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Grammar & Vocab UI */}
              {currentGrammar && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50 p-4">
                    <span className="text-[11px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                      Daraja: {currentGrammar.level}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                      {currentGrammar.question}
                    </h3>
                  </div>
                  {currentGrammar.options?.length ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {currentGrammar.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setGrammarChoice(opt)}
                          className={`rounded-xl border-2 p-3 text-left text-sm font-semibold transition ${
                            grammarChoice === opt
                              ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300'
                              : 'border-slate-200 dark:border-slate-700 hover:border-brand-300'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="To'g'ri javobni yozing..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <span className="text-xs text-slate-500">
                  Vazifani yozib yoki rasm qilib tashlab tekshirtiring.
                </span>
                <button
                  type="button"
                  onClick={submitAnswer}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 shadow-sm"
                >
                  {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                  {submitting ? 'Tekshirilmoqda...' : 'Javobni tekshirtirish'}
                </button>
              </div>
            </section>
          )}

          {/* ChatGPT / AI Detection Warning Banner */}
          {aiDetected && (
            <div className="rounded-3xl border-2 border-red-500 bg-red-50 p-5 dark:bg-red-950/50 space-y-2 shadow-lg shadow-red-500/10">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-300 font-black text-lg">
                <ShieldAlert className="w-6 h-6 animate-bounce" />
                CHATGPT / AI YORDAMI ANIQLANDI!
              </div>
              {aiEvidence && (
                <p className="text-xs font-semibold text-red-800 dark:text-red-200">
                  Sabab: {aiEvidence}
                </p>
              )}
            </div>
          )}

          {/* Feedback & Exact Error Highlighting Card */}
          {(feedback || errorsList.length > 0) && (
            <section
              className={`space-y-4 rounded-3xl border p-5 sm:p-7 ${
                emotion === 'angry'
                  ? 'border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/30'
                  : emotion === 'strict' || emotion === 'disappointed' || emotion === 'suspicious'
                  ? 'border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30'
                  : 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                  {emotion === 'angry' ? '🤬 AI Ustoz urishyapti!' : emotion === 'strict' ? '😠 Ustoz tanbehi' : '✅ Ustoz tahlili'}
                </h2>
                {band !== null && (
                  <span
                    className={`rounded-xl px-3 py-1.5 text-lg font-black ${
                      band === 0
                        ? 'bg-red-600 text-white'
                        : 'bg-white text-emerald-700 dark:bg-slate-900 dark:text-emerald-300'
                    }`}
                  >
                    Band {band}
                  </span>
                )}
              </div>

              {feedback && (
                <p className="whitespace-pre-line text-sm leading-7 text-slate-800 dark:text-slate-100">
                  {feedback}
                </p>
              )}

              {/* Exact Errors ("Mana bu yerda xato bor") */}
              {errorsList.length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-red-600 dark:text-red-400">
                    ❌ Mana bu yerlarda xato bor:
                  </p>
                  {errorsList.map((err, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 p-3 text-xs space-y-1"
                    >
                      <span className="inline-block font-bold text-slate-500 dark:text-slate-400">
                        📍 {err.location}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="line-through text-red-600 font-bold">{err.mistake}</span>
                        <span>→</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">{err.correction}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{err.explanation}</p>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => speakWithEmotion(feedback, emotion)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <Volume2 className="h-4 w-4" /> Qayta ovoz chiqarib eshitish
              </button>
            </section>
          )}
        </div>
      </div>

      {/* MOBILE & TABLET ONLY: Fixed Center-of-Screen Press-and-Hold-to-Talk Button */}
      {isTouchDevice && (
        <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              touchHoldRef.current = true;
              pttAllowedRef.current = true;
              startListening('touch');
            }}
            onPointerUp={() => {
              touchHoldRef.current = false;
              stopListening();
            }}
            onPointerCancel={() => {
              touchHoldRef.current = false;
              stopListening();
            }}
            onContextMenu={(e) => e.preventDefault()}
            className={`pointer-events-auto select-none touch-none flex flex-col items-center justify-center rounded-full shadow-2xl transition-all border-4 ${
              listening
                ? 'w-32 h-32 bg-red-600 border-red-300 text-white scale-110'
                : 'w-20 h-20 bg-brand-600/85 hover:bg-brand-600 border-white/80 text-white backdrop-blur-md opacity-85 hover:opacity-100'
            }`}
          >
            {listening ? <Mic className="w-8 h-8 animate-pulse" /> : <Mic className="w-6 h-6" />}
            <span className="text-[10px] font-extrabold mt-1 px-2 text-center leading-tight">
              {listening ? 'Gapiring...' : 'Bosib turing'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
