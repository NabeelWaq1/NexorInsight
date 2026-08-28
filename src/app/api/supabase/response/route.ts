import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

async function translateToEnglish(text: string): Promise<string> {
  if (!text || !text.trim()) return text;
  const apiKey = process.env.DEEPL_API_KEY;
  if (!apiKey) return text;

  try {
    const res = await fetch('https://api-free.deepl.com/v2/translate', {
      method: 'POST',
      headers: {
        'Authorization': `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: [text],
        target_lang: 'EN-US',
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.translations && data.translations[0] && data.translations[0].text) {
        return data.translations[0].text;
      }
    }
  } catch (err) {
    console.error('[Response API] DeepL translation error:', err);
  }
  return text;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      interview_id,
      organization,
      question_id,
      main_question,
      original_answer,
      follow_up_question,
      followup_question,
      follow_up_answer,
      followup_answer,
      sufficient,
      detected_level,
      answer_source,
      response_method,
      detected_language,
    } = body;

    if (!interview_id || !organization || !question_id || !main_question) {
      return NextResponse.json(
        { error: 'Missing required fields for response record' },
        { status: 400 }
      );
    }

    // 1. Determine answer_quality ('sufficient' | 'enriched' | 'insufficient')
    let answer_quality: 'sufficient' | 'enriched' | 'insufficient' = 'sufficient';
    const fuAnsText = (followup_answer || follow_up_answer) ? String(followup_answer || follow_up_answer).trim() : '';
    if (sufficient) {
      answer_quality = 'sufficient';
    } else {
      if (fuAnsText.length >= 15) {
        answer_quality = 'enriched';
      } else {
        answer_quality = 'insufficient';
      }
    }

    // 2. Determine translation and export_ready_text
    const langClean = String(detected_language || 'en').toLowerCase().trim();
    const isEnglish = langClean === 'en' || langClean === 'english';

    let english_translation: string | null = null;
    let export_ready_text = '';

    const origAns = String(original_answer || '').trim();
    const fuQ = (followup_question || follow_up_question) ? String(followup_question || follow_up_question).trim() : null;
    const fuAns = fuAnsText.length > 0 ? fuAnsText : null;

    if (!isEnglish) {
      english_translation = await translateToEnglish(origAns);
      let translatedFuAns = fuAns ? await translateToEnglish(fuAns) : null;

      if (fuQ && fuAns) {
        export_ready_text = `${english_translation} | Follow-up: ${fuQ} → ${translatedFuAns}`;
      } else {
        export_ready_text = english_translation;
      }
    } else {
      english_translation = null;
      if (fuQ && fuAns) {
        export_ready_text = `${origAns} | Follow-up: ${fuQ} → ${fuAns}`;
      } else {
        export_ready_text = origAns;
      }
    }

    // Strictly 'text' or 'voice'
    const methodClean: 'text' | 'voice' = (response_method === 'voice' || answer_source === 'spoken' || answer_source === 'voice') ? 'voice' : 'text';

    // 3. Save row to interview_responses
    const { data, error } = await supabaseAdmin
      .from('interview_responses')
      .insert({
        interview_id,
        organization: String(organization).trim(),
        question_id: String(question_id),
        main_question: String(main_question),
        original_answer: origAns,
        response_method: methodClean,
        detected_language: String(detected_language || 'en'),
        english_translation,
        followup_question: fuQ,
        followup_answer: fuAns,
        answer_quality,
        detected_level: String(detected_level || 'unclear'),
        export_ready_text,
      })
      .select()
      .single();

    if (error) {
      console.error('[API /api/supabase/response] Insert error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error('[API /api/supabase/response] Exception:', err);
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}
