import { NextResponse } from 'next/server';

/**
 * Server-side proxy for Muxlisa Sync Speech-to-Text API v2.
 * Keeps MUXLISA_API_KEY strictly on the server.
 */
export async function POST(request: Request) {
  try {
    const apiKey = process.env.MUXLISA_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'MUXLISA_API_KEY is not configured' }, { status: 503 });
    }

    const incoming = await request.formData();
    const audio = incoming.get('audio');
    const language = (incoming.get('language') as string) || 'uz';

    if (!audio || !(audio instanceof Blob)) {
      return NextResponse.json({ error: 'Audio file is required' }, { status: 400 });
    }

    // Muxlisa STT max file size: 5 MB
    if (audio.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Audio exceeds 5 MB limit' }, { status: 400 });
    }

    const forwardData = new FormData();
    forwardData.append('audio', audio, (audio as File).name || 'speech.webm');
    forwardData.append('language', language === 'qr' ? 'qr' : 'uz');

    const response = await fetch('https://service.muxlisa.uz/api/v2/stt', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
      },
      body: forwardData,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error('[STT/Muxlisa] error:', response.status, detail);
      return NextResponse.json({ error: 'Muxlisa STT failed', detail }, { status: response.status });
    }

    const data = (await response.json()) as { text?: string };
    return NextResponse.json({ text: data.text || '' });
  } catch (error: any) {
    console.error('[STT] Unexpected error:', error?.message);
    return NextResponse.json({ error: 'STT request failed' }, { status: 500 });
  }
}
