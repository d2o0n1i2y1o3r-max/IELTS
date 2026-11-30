import { NextResponse } from 'next/server';
import { callAIVision } from '@/lib/ai';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const image = typeof body.image === 'string' ? body.image : '';
    const language = body.language === 'ru' ? 'Russian' : body.language === 'uz' ? "Uzbek" : 'English';
    const task = typeof body.task === 'string' ? body.task : 'Describe what you see and help the student with the IELTS task.';

    if (!image) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 });
    }

    const result = await callAIVision(
      `You are an IELTS tutor. Answer strictly in ${language}. Be concise, constructive, and clearly distinguish observations from guesses.`,
      `${task}\nAnalyze the image, identify the IELTS task if present, point out visible errors, and give the next helpful action.`,
      image,
      700
    );

    return NextResponse.json({ result });
  } catch (error: any) {
    console.error('Vision API error:', error);
    return NextResponse.json(
      { error: error?.message || 'Image analysis failed' },
      { status: 500 }
    );
  }
}
