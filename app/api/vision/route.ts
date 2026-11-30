import { NextResponse } from 'next/server';
import { callAIVision } from '@/lib/ai';
import { parseJSON } from '@/lib/cf-ai';
import { detectAIGeneratedText } from '@/lib/ai-detector';

export type TutorEmotion = 'calm' | 'happy' | 'strict' | 'angry' | 'suspicious' | 'disappointed';

export interface VisionErrorItem {
  location: string;
  mistake: string;
  correction: string;
  explanation: string;
}

export interface VisionAnalysisResponse {
  result: string;
  detectedApp: string;
  onTask: boolean;
  taskCompleted: boolean;
  aiDetected: boolean;
  aiEvidence: string;
  emotion: TutorEmotion;
  scoldMessage: string;
  feedback: string;
  errors: VisionErrorItem[];
  extractedText: string;
  bandEstimate: number | null;
}

function getLangName(lang?: string) {
  if (lang === 'ru') return 'Russian';
  if (lang === 'en') return 'English';
  return 'Uzbek (Latin script)';
}

function buildLocalizedScold(lang: string, reason: 'ai' | 'distracted' | 'incomplete', detectedApp?: string): string {
  if (lang === 'ru') {
    if (reason === 'ai') {
      return "Стоп! Почему ты используешь ChatGPT или другой ИИ?! Зачем ты так делаешь? На экзамене IELTS никто тебе не поможет! Удали это и пиши САМ!";
    }
    if (reason === 'distracted') {
      return `Эй! У тебя открыто "${detectedApp || 'постороннее приложение'}"! Почему ты так делаешь?! Почему ты не занимаешься уроком?! Немедленно закрой и вернись к IELTS!`;
    }
    return "Почему ты не делаешь урок?! Почему ты так бездельничаешь?! Нельзя лениться, садись и выполняй задание прямо сейчас!";
  }

  if (lang === 'en') {
    if (reason === 'ai') {
      return "Stop! Why are you using ChatGPT or AI?! Why are you doing this instead of learning yourself?! Erase it and write your own answer now!";
    }
    if (reason === 'distracted') {
      return `Hey! You are in "${detectedApp || 'another app'}"! Why are you doing this?! Why aren't you studying your lesson?! Close it and get back to IELTS right now!`;
    }
    return "Why aren't you doing your lesson?! Why are you wasting time?! Start working on your IELTS task immediately!";
  }

  if (reason === 'ai') {
    return "To'xta! Nima uchun ChatGPT yoki boshqa AI ishlatyapsan?! Nima uchun bunday qilyapsan?! Nima uchun o'zing dars qilmayapsan?! Haqiqiy IELTS imtihonida ChatGPT bo'lmaydi! Hoziroq o'chirib, O'ZING bajar!";
  }
  if (reason === 'distracted') {
    return `Hoy! Hozir "${detectedApp || 'boshqa ilova'}"da nima qilib o'tiribsan?! Nima uchun bunday qilyapsan?! Nima uchun dars qilmayapsan?! Darhol yopib, IELTS vazifangga qayt!`;
  }
  return "Nima uchun bunday qilyapsan?! Nima uchun dars qilmayapsan?! Berilgan vazifa hali ham bajarilmagan! Hoziroq o'tirib ishla!";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const image = typeof body.image === 'string' ? body.image : '';
    const langCode = body.language === 'ru' ? 'ru' : body.language === 'en' ? 'en' : 'uz';
    const langName = getLangName(langCode);
    const mode = body.mode === 'screen-watch' ? 'screen-watch' : 'submission';
    const assignedTask = typeof body.assignedTask === 'string' ? body.assignedTask : '';
    const task = typeof body.task === 'string' ? body.task : '';

    if (!image) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 });
    }

    const systemPrompt = `You are a strict, perceptive, caring IELTS teacher with live vision.
You MUST respond STRICTLY in ${langName} (for all text fields) and return ONLY valid JSON (no markdown fences).

Your job when inspecting this image (which may be a live shared screen, a webcam capture of a notebook/student, or an uploaded photo of handwritten/typed IELTS work):
1. Identify what app, website, or content is visible ("detectedApp": e.g. "IELTSPrep", "Handwritten Notebook", "YouTube", "Telegram", "Instagram", "Game", "ChatGPT / AI Tool", "Microsoft Word", "Blank / Nothing").
2. Determine what app or website is visible and whether the student is studying ("onTask": true/false, "taskCompleted": true/false).
   - If the screen shows ANY non-study app (YouTube, Telegram, Instagram, TikTok, WhatsApp, Discord, Games, Movies, Desktop/Home screen doing nothing, or unrelated browser tabs), set "onTask": false, "emotion": "angry", and in "scoldMessage" strictly name the app and directly ask them: "Nima uchun bunday qilyapsan? Nima uchun dars qilmayapsan?" (or in ${langName}).
3. CHECK STRICTLY FOR CHATGPT OR OTHER AI TOOLS:
   - Look visually for ChatGPT, OpenAI, Claude, Gemini, Copilot, QuillBot UI, browser tabs, copy-pasted AI formatting, OR robotic AI writing clichés ("delve", "tapestry", "multifaceted", "testament to", "pivotal role", "in today's fast-paced world").
   - If you detect ChatGPT/AI UI or strong AI-written essay hallmarks, set "aiDetected": true, explain why in "aiEvidence", set "emotion": "angry", and write a stern teacher scolding in "scoldMessage"!
4. FIND EXACT ERRORS ("Mana bu yerda xato bor"):
   - Carefully inspect every visible sentence/handwriting/answer.
   - List concrete errors in "errors" array: { "location": "paragraph/line/word area", "mistake": "exact wrong text", "correction": "correct text", "explanation": "why it's wrong in ${langName}" }.
5. Choose matching "emotion":
   - "angry": used ChatGPT/AI, caught slacking on YouTube/games/Telegram, or blatantly didn't do the task
   - "strict": distracted or ignoring task instructions, many careless mistakes
   - "suspicious": looks partially copied or suspiciously AI-polished
   - "disappointed": empty/incomplete work or very low effort
   - "happy": genuine student effort, good progress, honest work
   - "calm": neutral helpful inspection

Return strictly this JSON schema:
{
  "detectedApp": "string",
  "onTask": true,
  "taskCompleted": true,
  "aiDetected": false,
  "aiEvidence": "string",
  "emotion": "calm",
  "extractedText": "short transcription of key visible text or empty string",
  "errors": [
    { "location": "string", "mistake": "string", "correction": "string", "explanation": "string" }
  ],
  "scoldMessage": "string (empty if doing well)",
  "feedback": "string in ${langName}",
  "bandEstimate": 6.5
}`;

    const userPrompt = [
      `Inspection mode: ${mode === 'screen-watch' ? 'LIVE SCREEN / APP MONITORING' : 'STUDENT WORK / PHOTO CHECK'}.`,
      assignedTask ? `Assigned IELTS Task: "${assignedTask}"` : '',
      task ? `Additional instruction: ${task}` : '',
      'Inspect the image carefully now and return ONLY valid JSON.',
    ]
      .filter(Boolean)
      .join('\n');

    let raw = '';
    try {
      raw = await callAIVision(systemPrompt, userPrompt, image, 1100);
    } catch (visionErr: any) {
      console.warn('Vision providers unavailable:', visionErr?.message || visionErr);
      const fallbackMsg =
        langCode === 'ru'
          ? 'Не удалось подключиться к Vision AI серверу (проверьте API ключ или интернет). Попробуйте ещё раз или введите текст вручную.'
          : langCode === 'en'
          ? 'Could not reach the Vision AI provider right now. Please check connection or paste your text directly.'
          : "Rasmni tahlil qiluvchi Vision AI xizmatiga ulanib bo'lmadi (API kalit yoki tarmoqni tekshiring). Matnni yozib tekshirtirishingiz ham mumkin.";

      return NextResponse.json({
        result: fallbackMsg,
        detectedApp: 'Unknown',
        onTask: true,
        taskCompleted: false,
        aiDetected: false,
        aiEvidence: '',
        emotion: 'calm',
        scoldMessage: '',
        feedback: fallbackMsg,
        errors: [],
        extractedText: '',
        bandEstimate: null,
        providerUnavailable: true,
      });
    }

    const parsed = parseJSON<Partial<VisionAnalysisResponse>>(raw);

    if (!parsed) {
      const heuristic = detectAIGeneratedText(raw);
      return NextResponse.json({
        result: raw,
        detectedApp: 'Screen/Image',
        onTask: !heuristic.aiDetected,
        taskCompleted: true,
        aiDetected: heuristic.aiDetected,
        aiEvidence: heuristic.aiDetected ? heuristic.reasonUz : '',
        emotion: heuristic.aiDetected ? 'angry' : 'calm',
        scoldMessage: heuristic.aiDetected ? buildLocalizedScold(langCode, 'ai') : '',
        feedback: raw,
        errors: [],
        extractedText: '',
        bandEstimate: null,
      } satisfies VisionAnalysisResponse);
    }

    const extracted = typeof parsed.extractedText === 'string' ? parsed.extractedText : '';
    const heuristic = detectAIGeneratedText(extracted);
    const aiDetected = Boolean(parsed.aiDetected) || heuristic.aiDetected;

    const detectedApp = parsed.detectedApp || 'Screen';
    const onTask = parsed.onTask !== false && !aiDetected;
    const taskCompleted = Boolean(parsed.taskCompleted);

    let emotion: TutorEmotion =
      parsed.emotion && ['calm', 'happy', 'strict', 'angry', 'suspicious', 'disappointed'].includes(parsed.emotion)
        ? parsed.emotion
        : 'calm';

    let scoldMessage = typeof parsed.scoldMessage === 'string' ? parsed.scoldMessage.trim() : '';
    let aiEvidence = typeof parsed.aiEvidence === 'string' ? parsed.aiEvidence.trim() : '';

    if (aiDetected) {
      emotion = 'angry';
      if (!scoldMessage) scoldMessage = buildLocalizedScold(langCode, 'ai', detectedApp);
      if (!aiEvidence && heuristic.aiDetected) {
        aiEvidence = langCode === 'ru' ? heuristic.reasonRu : langCode === 'en' ? heuristic.reasonEn : heuristic.reasonUz;
      }
    } else if (!onTask) {
      emotion = emotion === 'calm' || emotion === 'happy' ? 'angry' : emotion;
      if (!scoldMessage) scoldMessage = buildLocalizedScold(langCode, 'distracted', detectedApp);
    }

    const errors = Array.isArray(parsed.errors) ? parsed.errors : [];
    const feedback = typeof parsed.feedback === 'string' ? parsed.feedback : '';

    const summaryParts: string[] = [];
    if (scoldMessage) summaryParts.push(`😠 ${scoldMessage}`);
    if (feedback) summaryParts.push(feedback);
    if (errors.length > 0) {
      const errHeader =
        langCode === 'ru'
          ? '❌ Найденные ошибки:'
          : langCode === 'en'
          ? '❌ Specific errors found:'
          : '❌ Mana bu yerlarda xato bor:';
      summaryParts.push(
        `${errHeader}\n` +
          errors
            .map(
              (e, i) =>
                `${i + 1}. [${e.location}] "${e.mistake}" → "${e.correction}" (${e.explanation})`
            )
            .join('\n')
      );
    }

    const responsePayload: VisionAnalysisResponse = {
      result: summaryParts.join('\n\n') || feedback || 'Tekshirildi.',
      detectedApp,
      onTask,
      taskCompleted,
      aiDetected,
      aiEvidence,
      emotion,
      scoldMessage,
      feedback,
      errors,
      extractedText: extracted,
      bandEstimate: aiDetected ? 0 : typeof parsed.bandEstimate === 'number' ? parsed.bandEstimate : null,
    };

    return NextResponse.json(responsePayload);
  } catch (error: any) {
    console.error('Vision API error:', error);
    return NextResponse.json(
      { error: error?.message || 'Image analysis failed' },
      { status: 500 }
    );
  }
}
