import { google } from 'googleapis';
import { supabaseAdmin } from './supabase';

export const EXPORT_HEADERS = [
  'Interview ID',
  'Participant ID',
  'Organization',
  'Language',
  'Question ID',
  'Main Question',
  'Original Answer',
  'Followup Question',
  'Followup Answer',
  'Answer Quality',
  'Response Method',
  'Timestamp',
];

export async function syncInterviewToGoogleSheets(interviewId: string) {
  try {
    const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
    const sheetId = process.env.GOOGLE_SHEET_ID;

    if (!rawKey || !sheetId) {
      console.warn('[GoogleSheets] Missing GOOGLE_SERVICE_ACCOUNT_KEY or GOOGLE_SHEET_ID');
      return;
    }

    let credentials;
    try {
      if (typeof rawKey === 'object' && rawKey !== null) {
        credentials = rawKey;
      } else {
        const cleanKey = String(rawKey).trim();
        credentials = JSON.parse(cleanKey);
      }
    } catch (e) {
      console.error('[GoogleSheets] Failed to parse GOOGLE_SERVICE_ACCOUNT_KEY JSON:', e);
      return;
    }

    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    // Fetch interview and responses from Supabase
    const { data: interview, error: iErr } = await supabaseAdmin
      .from('interviews')
      .select('*')
      .eq('id', interviewId)
      .single();

    if (iErr || !interview) {
      console.warn('[GoogleSheets] Interview not found in Supabase for sync:', interviewId);
      return;
    }

    const { data: responses, error: rErr } = await supabaseAdmin
      .from('interview_responses')
      .select('*')
      .eq('interview_id', interviewId)
      .order('created_at', { ascending: true });

    if (rErr || !responses || responses.length === 0) {
      console.warn('[GoogleSheets] No responses found for interview:', interviewId);
      return;
    }

    // Check if sheet currently has headers in row 1
    const existingSheetData = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: 'Sheet1!A1:A1',
    });

    const hasHeaders = existingSheetData.data.values && existingSheetData.data.values.length > 0;

    const rowsToAppend: string[][] = [];

    if (!hasHeaders) {
      rowsToAppend.push(EXPORT_HEADERS);
    }

    const formattedDateTime = interview.completed_at || interview.started_at || new Date().toISOString();

    for (const resp of responses) {
      const dateTime = resp.created_at || formattedDateTime;
      rowsToAppend.push([
        interview.id || interviewId || '',
        interview.participant_id || '',
        resp.organization || interview.organization || '',
        interview.language || resp.detected_language || '',
        resp.question_id || '',
        resp.main_question || '',
        resp.original_answer || '',
        resp.followup_question || resp.follow_up_question || '',
        resp.followup_answer || resp.follow_up_answer || '',
        resp.answer_quality || resp.answer_quality_flag || 'sufficient',
        resp.response_method || resp.answer_source || '',
        dateTime,
      ]);
    }

    if (rowsToAppend.length > 0) {
      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: 'Sheet1!A1',
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: rowsToAppend,
        },
      });
      console.log(`[GoogleSheets] Successfully synced ${responses.length} responses for interview ${interviewId}`);
    }
  } catch (err: any) {
    console.error('[GoogleSheets] Sync error (non-blocking):', err?.message || err);
  }
}
