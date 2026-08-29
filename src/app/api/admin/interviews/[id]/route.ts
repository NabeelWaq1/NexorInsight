import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Interview ID is required' }, { status: 400 });
    }

    // First delete responses associated with this interview
    const { error: rErr } = await supabaseAdmin
      .from('interview_responses')
      .delete()
      .eq('interview_id', id);

    if (rErr) {
      console.error(`[API /api/admin/interviews/${id}] Error deleting responses:`, rErr);
      return NextResponse.json({ error: rErr.message }, { status: 500 });
    }

    // Then delete the interview itself
    const { error: iErr } = await supabaseAdmin
      .from('interviews')
      .delete()
      .eq('id', id);

    if (iErr) {
      console.error(`[API /api/admin/interviews/${id}] Error deleting interview:`, iErr);
      return NextResponse.json({ error: iErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error(`[API /api/admin/interviews/] Exception:`, err);
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}
