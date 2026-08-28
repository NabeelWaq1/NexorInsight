import { NextRequest, NextResponse } from 'next/server';
import { evaluateAnswer } from '@/lib/evaluator';
import { Language } from '@/content/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { questionNumber, questionText, participantAnswer, language } = body;

    if (!questionNumber || !questionText || typeof participantAnswer !== 'string') {
      return NextResponse.json(
        { error: 'Missing required fields: questionNumber, questionText, participantAnswer' },
        { status: 400 }
      );
    }

    const result = await evaluateAnswer(
      Number(questionNumber),
      String(questionText),
      String(participantAnswer),
      (language as Language) || 'en'
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error('[API /api/eval] Request processing failed:', error);
    return NextResponse.json(
      {
        sufficient: true,
        gapType: null,
        detectedLevel: 'unclear',
        followUpIndex: null,
        followUpQuestion: null,
      },
      { status: 200 }
    );
  }
}
