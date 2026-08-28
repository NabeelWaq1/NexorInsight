import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { syncInterviewToGoogleSheets } from '@/lib/googleSheets';

const TIER1_LANGUAGES = ['en', 'sv', 'ar', 'so', 'fa', 'ku', 'pl', 'fi'];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, participant_id, respondent_name, organization, language, language_selected, interview_id } = body;

    const pId = String(participant_id || respondent_name || '').trim();
    const org = String(organization || '').trim();
    const lang = String(language || language_selected || 'en').trim();

    if (action === 'create') {
      if (!pId || !org || !lang) {
        return NextResponse.json(
          { error: 'Missing required fields for interview creation' },
          { status: 400 }
        );
      }

      // 1. Database lookup to check if participant_id already has an interview record
      const { data: existing, error: checkError } = await supabaseAdmin
        .from('interviews')
        .select('*')
        .eq('participant_id', pId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (checkError) {
        console.error('[API /api/supabase/interview] Check error:', checkError);
      }

      if (existing && existing.length > 0) {
        const interviewRecord = existing[0];

        // IF status === 'completed': block with error message (unchanged)
        if (interviewRecord.status === 'completed') {
          return NextResponse.json(
            {
              success: false,
              error: 'This participant number has already been used. Please check your number and try again.',
              isDuplicate: true,
            },
            { status: 409 }
          );
        }

        // IF status === 'in_progress': RESUME CASE
        if (interviewRecord.status === 'in_progress') {
          // Look up saved responses for this interview_id
          const { data: respData } = await supabaseAdmin
            .from('interview_responses')
            .select('question_id')
            .eq('interview_id', interviewRecord.id);

          let maxQ = 0;
          if (respData && respData.length > 0) {
            respData.forEach((r) => {
              const qNum = parseInt(String(r.question_id || '0'), 10);
              if (!isNaN(qNum) && qNum > maxQ) {
                maxQ = qNum;
              }
            });
          }

          // Resume at the next question (e.g. if Q1-Q3 answered (maxQ=3), resume at Q4 (index 3))
          const resumeQuestionIndex = maxQ >= 1 ? Math.min(maxQ, 7) : 0;

          return NextResponse.json({
            success: true,
            isResumed: true,
            interview_id: interviewRecord.id,
            participant_id: interviewRecord.participant_id,
            organization: interviewRecord.organization,
            language: interviewRecord.language,
            resumeQuestionIndex,
            resumeMessage: 'Welcome back — continuing where you left off.',
          });
        }
      }

      const langCode = lang.toLowerCase();
      const language_tier = TIER1_LANGUAGES.includes(langCode) ? 'tier1' : 'tier2';

      const { data, error } = await supabaseAdmin
        .from('interviews')
        .insert({
          participant_id: pId,
          organization: org,
          language: lang,
          language_tier,
          status: 'in_progress',
        })
        .select('id, participant_id')
        .single();

      if (error || !data) {
        console.error('[API /api/supabase/interview] Insert error:', error);

        // SAFETY NET: Gracefully catch database-level UNIQUE constraint error
        const isUniqueConstraint =
          error?.code === '23505' ||
          error?.message?.toLowerCase().includes('unique') ||
          error?.message?.toLowerCase().includes('duplicate') ||
          error?.details?.toLowerCase().includes('already exists');

        if (isUniqueConstraint) {
          return NextResponse.json(
            {
              success: false,
              error: 'This participant number has already been used. Please check your number and try again.',
              isDuplicate: true,
            },
            { status: 409 }
          );
        }

        return NextResponse.json(
          { success: false, error: error?.message || 'Insert failed' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        interview_id: data.id,
        participant_id: data.participant_id,
      });
    }

    if (action === 'complete') {
      if (!interview_id) {
        return NextResponse.json({ error: 'Missing interview_id' }, { status: 400 });
      }

      const { error } = await supabaseAdmin
        .from('interviews')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', interview_id);

      if (error) {
        console.error('[API /api/supabase/interview] Complete update error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      // Automatically push data to Google Sheets in background (non-blocking)
      syncInterviewToGoogleSheets(interview_id).catch((err) => {
        console.error('[API /api/supabase/interview] Google Sheets sync background error:', err);
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    console.error('[API /api/supabase/interview] Exception:', err);
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}
