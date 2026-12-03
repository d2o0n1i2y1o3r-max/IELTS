import { NextResponse } from 'next/server';

const CYRILLIC_TO_LATIN: Record<string, string> = {
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'ye', 'ё': 'yo',
  'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
  'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
  'ф': 'f', 'х': 'x', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh',
  'ъ': "'", 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
  'ғ': "g'", 'қ': 'q', 'ҳ': 'h', 'ў': "o'", 'ҷ': 'j',
  'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'Ye', 'Ё': 'Yo',
  'Ж': 'J', 'З': 'Z', 'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M',
  'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R', 'С': 'S', 'Т': 'T', 'У': 'U',
  'Ф': 'F', 'Х': 'X', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Щ': 'Sh',
  'Ъ': "'", 'Ы': 'I', 'Ь': '', 'Э': 'E', 'Ю': 'Yu', 'Я': 'Ya',
  'Ғ': "G'", 'Қ': 'Q', 'Ҳ': 'H', 'Ў': "O'", 'Ҷ': 'J',
};

function cyrillicToLatin(text: string): string {
  if (!/[а-яёА-ЯЁғқҳўҷҒҚҲЎҶ]/.test(text)) return text;
  return text
    .split('')
    .map((ch) => CYRILLIC_TO_LATIN[ch] ?? ch)
    .join('');
}

function cleanSpeechText(raw: string): string {
  return raw
    .replace(/[*#`~_<>[\]]/g, ' ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function synthesizeWithMuxlisa(text: string, speaker: number, apiKey: string) {
  // Muxlisa Sync TTS v2 enforces a 512-character maximum per request
  const safeText = cyrillicToLatin(text).slice(0, 500).trim();
  if (!safeText) return null;

  const response = await fetch('https://service.muxlisa.uz/api/v2/tts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({
      text: safeText,
      speaker: speaker === 0 ? 0 : 1,
      language: 'uz',
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    console.error('[TTS/Muxlisa] error:', response.status, errBody);
    return null;
  }

  const audioBuffer = await response.arrayBuffer();
  return { buffer: audioBuffer, contentType: 'audio/wav' as const };
}

async function synthesizeWithElevenLabs(
  text: string,
  emotion: string,
  apiKey: string,
  voiceId: string
) {
  const isStrict = emotion === 'angry' || emotion === 'strict';
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: cyrillicToLatin(text),
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: isStrict ? 0.45 : 0.65,
        similarity_boost: 0.78,
        style: isStrict ? 0.45 : 0.15,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    console.error('[TTS/ElevenLabs] error:', response.status, errorText);
    return null;
  }

  const audioBuffer = await response.arrayBuffer();
  return { buffer: audioBuffer, contentType: 'audio/mpeg' as const };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      text,
      language = 'uz',
      speaker = 1,
      emotion = 'calm',
    } = body as {
      text?: string;
      language?: 'uz' | 'ru' | 'en';
      speaker?: number;
      emotion?: string;
    };

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const cleaned = cleanSpeechText(text);
    if (!cleaned) {
      return NextResponse.json({ error: 'Empty text after cleanup' }, { status: 400 });
    }

    const muxlisaKey = process.env.MUXLISA_API_KEY;
    const elevenKey = process.env.ELEVENLABS_API_KEY;
    const elevenVoice = process.env.ELEVENLABS_VOICE_ID;

    // Prefer Muxlisa for Uzbek (or whenever ElevenLabs is unavailable)
    const preferMuxlisa = Boolean(muxlisaKey) && (language === 'uz' || !elevenKey || !elevenVoice);

    if (preferMuxlisa && muxlisaKey) {
      const result = await synthesizeWithMuxlisa(cleaned, Number(speaker) === 0 ? 0 : 1, muxlisaKey);
      if (result) {
        return new NextResponse(result.buffer, {
          headers: {
            'Content-Type': result.contentType,
            'Content-Length': result.buffer.byteLength.toString(),
            'X-TTS-Provider': 'muxlisa',
          },
        });
      }
    }

    if (elevenKey && elevenVoice) {
      const result = await synthesizeWithElevenLabs(cleaned, emotion, elevenKey, elevenVoice);
      if (result) {
        return new NextResponse(result.buffer, {
          headers: {
            'Content-Type': result.contentType,
            'Content-Length': result.buffer.byteLength.toString(),
            'X-TTS-Provider': 'elevenlabs',
          },
        });
      }
    }

    // Secondary attempt with Muxlisa if English/ElevenLabs failed and Muxlisa key exists
    if (!preferMuxlisa && muxlisaKey) {
      const result = await synthesizeWithMuxlisa(cleaned, Number(speaker) === 0 ? 0 : 1, muxlisaKey);
      if (result) {
        return new NextResponse(result.buffer, {
          headers: {
            'Content-Type': result.contentType,
            'Content-Length': result.buffer.byteLength.toString(),
            'X-TTS-Provider': 'muxlisa',
          },
        });
      }
    }

    return NextResponse.json({ error: 'TTS not configured or unavailable' }, { status: 503 });
  } catch (error: any) {
    console.error('[TTS] Unexpected error:', error?.message);
    return NextResponse.json({ error: 'TTS request failed' }, { status: 500 });
  }
}
