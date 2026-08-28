import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    // 1. Fetch all completed interviews
    const { data: interviews, error: iErr } = await supabaseAdmin
      .from('interviews')
      .select('*')
      .eq('status', 'completed')
      .order('completed_at', { ascending: false });

    if (iErr) {
      console.error('[API /api/admin/interviews] Error fetching interviews:', iErr);
      return NextResponse.json({ error: iErr.message }, { status: 500 });
    }

    if (!interviews || interviews.length === 0) {
      return NextResponse.json({ interviews: [] });
    }

    const interviewIds = interviews.map((i) => i.id);

    // 2. Fetch all responses associated with these completed interviews
    const { data: responses, error: rErr } = await supabaseAdmin
      .from('interview_responses')
      .select('*')
      .in('interview_id', interviewIds)
      .order('created_at', { ascending: true });

    if (rErr) {
      console.error('[API /api/admin/interviews] Error fetching responses:', rErr);
      return NextResponse.json({ error: rErr.message }, { status: 500 });
    }

    // Group responses by interview_id
    const responsesByInterview: Record<string, any[]> = {};
    (responses || []).forEach((resp) => {
      if (!responsesByInterview[resp.interview_id]) {
        responsesByInterview[resp.interview_id] = [];
      }
      responsesByInterview[resp.interview_id].push(resp);
    });

    const result = interviews.map((interview) => ({
      ...interview,
      responses: responsesByInterview[interview.id] || [],
    }));

    return NextResponse.json({ interviews: result });
  } catch (err: any) {
    console.error('[API /api/admin/interviews] Exception:', err);
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}
