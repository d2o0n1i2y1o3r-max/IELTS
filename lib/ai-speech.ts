export type SpeechLanguage = 'uz' | 'ru' | 'en';
export type SpeechMood =
  | 'calm'
  | 'happy'
  | 'strict'
  | 'angry'
  | 'suspicious'
  | 'disappointed'
  | 'agitated';

export interface SpeakOptions {
  language?: SpeechLanguage;
  mood?: SpeechMood;
  speaker?: 0 | 1;
  onStart?: () => void;
  onEnd?: () => void;
}

let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeAbortController: AbortController | null = null;
let activePlaybackId = 0;

/** Stops any currently playing AI audio or browser speech synthesis. */
export function stopAISpeech(): void {
  activePlaybackId += 1;
  try {
    activeAbortController?.abort();
  } catch {}
  activeAbortController = null;

  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {}
    activeAudio = null;
  }

  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {}
    activeObjectUrl = null;
  }

  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

function getStoredSpeaker(override?: 0 | 1): 0 | 1 {
  if (override === 0 || override === 1) return override;
  if (typeof window === 'undefined') return 1;
  try {
    const raw = localStorage.getItem('ielts_tutor_settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.voiceSpeaker === 0 || parsed?.voiceSpeaker === 1) {
        return parsed.voiceSpeaker;
      }
    }
  } catch {}
  return 1;
}

/** Splits text into <= maxLen chunks at sentence boundaries for Muxlisa's 512-char limit. */
export function splitTextChunks(text: string, maxLen = 460): string[] {
  const cleaned = text
    .replace(/[*#`~_<>[\]]/g, ' ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const s of sentences) {
    if (!s) continue;
    if ((current + ' ' + s).trim().length <= maxLen) {
      current = (current + ' ' + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        // Long sentence fallback split by words
        let rest = s;
        while (rest.length > maxLen) {
          let cut = rest.lastIndexOf(' ', maxLen);
          if (cut <= 0) cut = maxLen;
          chunks.push(rest.slice(0, cut).trim());
          rest = rest.slice(cut).trim();
        }
        current = rest;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function speakWithBrowserFallback(
  text: string,
  language: SpeechLanguage,
  mood: SpeechMood,
  playbackId: number,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !window.speechSynthesis || !text.trim()) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'uz-UZ';
    if (mood === 'angry' || mood === 'strict' || mood === 'agitated') {
      u.rate = 1.06;
      u.pitch = 0.85;
    } else if (mood === 'happy') {
      u.rate = 1.0;
      u.pitch = 1.1;
    } else {
      u.rate = 0.96;
      u.pitch = 1.0;
    }
    u.onstart = () => {
      if (playbackId === activePlaybackId) onStart?.();
    };
    u.onend = () => {
      if (playbackId === activePlaybackId) onEnd?.();
    };
    u.onerror = () => {
      if (playbackId === activePlaybackId) onEnd?.();
    };
    window.speechSynthesis.speak(u);
  } catch {
    onEnd?.();
  }
}

function playBlob(blob: Blob, mood: SpeechMood, playbackId: number): Promise<void> {
  return new Promise((resolve, reject) => {
    if (playbackId !== activePlaybackId) {
      resolve();
      return;
    }
    const url = URL.createObjectURL(blob);
    activeObjectUrl = url;
    const audio = new Audio(url);
    activeAudio = audio;

    // Subtle speed expression for scolding vs praise
    audio.playbackRate =
      mood === 'angry' || mood === 'agitated'
        ? 1.07
        : mood === 'strict'
        ? 1.03
        : mood === 'happy'
        ? 1.02
        : 1.0;

    const cleanup = () => {
      if (activeObjectUrl === url) {
        URL.revokeObjectURL(url);
        activeObjectUrl = null;
      } else {
        URL.revokeObjectURL(url);
      }
      if (activeAudio === audio) {
        activeAudio = null;
      }
    };

    audio.onended = () => {
      cleanup();
      resolve();
    };
    audio.onerror = () => {
      cleanup();
      reject(new Error('Audio playback failed'));
    };

    audio.play().catch((err) => {
      cleanup();
      reject(err);
    });
  });
}

/**
 * Speaks text using server AI TTS (Muxlisa v2 for Uzbek / ElevenLabs fallback),
 * falling back to browser SpeechSynthesis only if the server/network fails.
 */
export async function speakWithAI(text: string, options: SpeakOptions = {}): Promise<void> {
  if (typeof window === 'undefined') return;
  const language: SpeechLanguage = options.language || 'uz';
  const mood: SpeechMood = options.mood || 'calm';
  const speaker = getStoredSpeaker(options.speaker);

  stopAISpeech();
  const playbackId = activePlaybackId;
  const chunks = splitTextChunks(text, 460);
  if (chunks.length === 0) {
    options.onEnd?.();
    return;
  }

  const controller = new AbortController();
  activeAbortController = controller;
  let started = false;

  try {
    for (const chunk of chunks) {
      if (playbackId !== activePlaybackId) return;

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: chunk,
          language,
          speaker,
          emotion: mood,
        }),
      });

      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }

      const contentType = res.headers.get('content-type') || 'audio/wav';
      const arrayBuffer = await res.arrayBuffer();
      if (playbackId !== activePlaybackId) return;

      if (!started) {
        started = true;
        options.onStart?.();
      }

      const blob = new Blob([arrayBuffer], { type: contentType });
      await playBlob(blob, mood, playbackId);
    }

    if (playbackId === activePlaybackId) {
      options.onEnd?.();
    }
  } catch (err: any) {
    if (err?.name === 'AbortError' || playbackId !== activePlaybackId) {
      return;
    }
    console.warn('[ai-speech] Server TTS unavailable, using browser fallback:', err?.message);
    speakWithBrowserFallback(
      chunks.join(' '),
      language,
      mood,
      playbackId,
      started ? undefined : options.onStart,
      options.onEnd
    );
  }
}

/** Sends a recorded audio Blob to Muxlisa STT (/api/stt) and returns recognized text. */
export async function transcribeWithMuxlisa(blob: Blob, language: 'uz' | 'qr' = 'uz'): Promise<string> {
  const formData = new FormData();
  const ext = blob.type.includes('wav') ? 'wav' : blob.type.includes('mp4') ? 'mp4' : 'webm';
  formData.append('audio', blob, `voice.${ext}`);
  formData.append('language', language);

  const res = await fetch('/api/stt', {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`STT HTTP ${res.status}`);
  }

  const data = (await res.json()) as { text?: string };
  return (data.text || '').trim();
}
