import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      console.warn('[API /api/transcribe] Missing GROQ_API_KEY');
      return NextResponse.json({ error: 'Missing GROQ_API_KEY' }, { status: 500 });
    }

    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    // Build Groq transcription request payload
    const groqFormData = new FormData();
    groqFormData.append('file', file, 'recording.webm');
    groqFormData.append('model', 'whisper-large-v3-turbo');

    const groqResponse = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      body: groqFormData,
    });

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error(`[API /api/transcribe] Groq error (${groqResponse.status}):`, errorText);
      return NextResponse.json(
        { error: `Groq transcription failed with status ${groqResponse.status}` },
        { status: groqResponse.status }
      );
    }

    const result = await groqResponse.json();
    return NextResponse.json({ text: result.text || '' });
  } catch (error) {
    console.error('[API /api/transcribe] Internal error:', error);
    return NextResponse.json({ error: 'Transcription processing failed' }, { status: 500 });
  }
}
