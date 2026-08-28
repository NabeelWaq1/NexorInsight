import { NextRequest, NextResponse } from 'next/server';
import { getTranslatedContent } from '@/lib/translator';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const lang = searchParams.get('lang') || '';

    const result = await getTranslatedContent(lang);
    return NextResponse.json(result);
  } catch (error) {
    console.error('[API /api/translate] Error:', error);
    return NextResponse.json(
      {
        content: null,
        supported: false,
        notice: "This language isn't fully supported yet — continuing in English",
      },
      { status: 200 }
    );
  }
}
