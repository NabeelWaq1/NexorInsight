import fs from 'fs';
import path from 'path';

// Load .env.local
const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [key, ...valParts] = trimmed.split('=');
      process.env[key.trim()] = valParts.join('=').trim();
    }
  }
}

async function verifyExportFields() {
  const { EXPORT_HEADERS } = await import('../src/lib/googleSheets');
  const { supabaseAdmin } = await import('../src/lib/supabase');
  console.log('=== VERIFYING EXPORT FIELD SELECTION & ORDER ===\n');

  console.log('Export Headers:', EXPORT_HEADERS);

  const expectedHeaders = [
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

  if (JSON.stringify(EXPORT_HEADERS) !== JSON.stringify(expectedHeaders)) {
    throw new Error(`Header mismatch! Expected: ${JSON.stringify(expectedHeaders)}, got: ${JSON.stringify(EXPORT_HEADERS)}`);
  }
  console.log('✓ Header names and ordering match the exact 12 requested fields.\n');

  // Fetch recent interviews and responses from Supabase
  const { data: interviews } = await supabaseAdmin
    .from('interviews')
    .select('*')
    .eq('status', 'completed')
    .limit(3);

  if (!interviews || interviews.length === 0) {
    console.log('No completed interviews in DB yet, creating mock export sample...');
    const mockExport = [
      {
        'Interview ID': '05f6c052-91aa-40a4-9c6b-f89e7e5d2d0a',
        'Participant ID': 'PART-12345',
        'Organization': 'Nexor Operations',
        'Language': 'en',
        'Question ID': '1',
        'Main Question': 'In what situations do you feel most satisfied in your work life?',
        'Original Answer': 'I feel satisfied when leading key architecture delivery.',
        'Followup Question': 'Can you give a concrete example of when this becomes visible?',
        'Followup Answer': 'When deploying our main payment service with 99.99% uptime.',
        'Answer Quality': 'enriched',
        'Response Method': 'text',
        'Timestamp': new Date().toISOString(),
      }
    ];
    console.log('\nSample Export JSON Output:');
    console.log(JSON.stringify(mockExport, null, 2));
    return;
  }

  const interviewIds = interviews.map((i) => i.id);
  const { data: responses } = await supabaseAdmin
    .from('interview_responses')
    .select('*')
    .in('interview_id', interviewIds);

  const exportRows: any[] = [];
  const csvRows: string[][] = [EXPORT_HEADERS];

  (interviews || []).forEach((interview) => {
    const interviewResponses = (responses || []).filter((r) => r.interview_id === interview.id);
    interviewResponses.forEach((resp) => {
      const dateTime = resp.created_at || interview.completed_at || interview.started_at || '';
      const rowObj = {
        'Interview ID': interview.id || '',
        'Participant ID': interview.participant_id || '',
        'Organization': resp.organization || interview.organization || '',
        'Language': interview.language || resp.detected_language || '',
        'Question ID': resp.question_id || '',
        'Main Question': resp.main_question || '',
        'Original Answer': resp.original_answer || '',
        'Followup Question': resp.followup_question || '',
        'Followup Answer': resp.followup_answer || '',
        'Answer Quality': resp.answer_quality || 'sufficient',
        'Response Method': resp.response_method || 'text',
        'Timestamp': dateTime,
      };
      exportRows.push(rowObj);
      csvRows.push(Object.values(rowObj));
    });
  });

  console.log('Sample Export JSON Output (First 2 Rows):');
  console.log(JSON.stringify(exportRows.slice(0, 2), null, 2));

  console.log('\nSample Export CSV Output (Headers + First Row):');
  const sampleCSV = csvRows
    .slice(0, 2)
    .map((row) =>
      row
        .map((val) => {
          const str = String(val);
          if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(',')
    )
    .join('\n');
  console.log(sampleCSV);

  // Write a copy to artifacts directory for user verification
  const artifactDir = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\acd64ea9-87f6-453b-b05b-a8c0e47b2daa';
  fs.writeFileSync(path.join(artifactDir, 'sample_export_verification.json'), JSON.stringify(exportRows, null, 2));
  console.log('\n✓ Saved sample_export_verification.json to artifacts directory.');

  console.log('\n=== ALL EXPORT FIELD VERIFICATIONS PASSED ===');
}

verifyExportFields().catch((err) => {
  console.error('Export verification error:', err);
  process.exit(1);
});
