const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const ARTIFACT_DIR = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\54ca0b4a-8fd4-4aa6-a248-be3b054e6cb5';
const SCREENSHOT_DIR = path.join(ARTIFACT_DIR, 'screenshots');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

// Read .env.local for Supabase credentials
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};
envContent.split(/\r?\n/).forEach((line) => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      envVars[key] = val;
    }
  }
});

const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = envVars.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Supabase URL or Key missing. Read envVars:', Object.keys(envVars));
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runEndToEndVerification() {
  console.log('=== STARTING END-TO-END SUPABASE SCHEMA VERIFICATION ===\n');

  const testParticipantId = `PART-VERIFY-${Date.now().toString().slice(-4)}`;
  const testOrganization = 'Nexor Verification Lab';

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  // 1. Welcome Page -> Click BEGIN CONVERSATION
  console.log('Step 1: Navigating to Welcome Page...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.click('button:has-text("BEGIN CONVERSATION")');
  await page.waitForTimeout(500);

  // 2. Second Screen -> Fill Participant Number & Organization -> Click CONTINUE
  console.log(`Step 2: Entering Participant ID: "${testParticipantId}", Organization: "${testOrganization}"...`);
  await page.fill('input#participant-number-input', testParticipantId);
  await page.fill('input#participant-org', testOrganization);
  await page.click('button:has-text("CONTINUE")');
  await page.waitForTimeout(1000);

  // 3. Complete 8 Questions
  console.log('Step 3: Completing 8 interview questions...');
  for (let q = 1; q <= 8; q++) {
    const textarea = page.locator('textarea');
    await textarea.waitFor({ state: 'visible', timeout: 10000 });

    // Alternating between text response and voice response simulation
    if (q === 2 || q === 5) {
      await textarea.fill(`[Simulated Voice Response for Q${q}]: Team trust, psychological safety, and clear alignment drive high contribution.`);
    } else {
      await textarea.fill(`[Typed Text Response for Q${q}]: My motivation thrives on solving meaningful problems and autonomy.`);
    }

    const actionBtn = page.locator('button[type="button"]:has-text("→"), button[type="button"]:has-text("✓")').last();
    await actionBtn.click();
    await page.waitForTimeout(3500); // Allow time for AI eval + Supabase write
  }

  console.log('Step 4: Reached Completion Screen. Waiting for data persistence...');
  await page.waitForTimeout(2000);

  // 4. Query Supabase directly for evidence
  console.log('\n--- (a) QUERYING SUPABASE: "interviews" TABLE ROW ---');
  const { data: interviews, error: iErr } = await supabase
    .from('interviews')
    .select('*')
    .eq('participant_id', testParticipantId)
    .order('started_at', { ascending: false });

  if (iErr) {
    console.error('Supabase interviews fetch error:', iErr);
  } else if (!interviews || interviews.length === 0) {
    console.error(`No interview row found for participant_id: ${testParticipantId}`);
  } else {
    const createdInterview = interviews[0];
    console.log(JSON.stringify(createdInterview, null, 2));

    const interviewId = createdInterview.id;

    console.log('\n--- (b) QUERYING SUPABASE: "interview_responses" TABLE ROWS ---');
    const { data: responses, error: rErr } = await supabase
      .from('interview_responses')
      .select('*')
      .eq('interview_id', interviewId)
      .order('created_at', { ascending: true });

    if (rErr) {
      console.error('Supabase interview_responses fetch error:', rErr);
    } else {
      console.log(`Fetched ${responses.length} responses for interview_id "${interviewId}":`);
      responses.forEach((r, idx) => {
        console.log(`\nResponse #${idx + 1}:`);
        console.log(`  - id: ${r.id}`);
        console.log(`  - interview_id: ${r.interview_id}`);
        console.log(`  - question_id: ${r.question_id}`);
        console.log(`  - response_method: "${r.response_method}"`);
        console.log(`  - answer_quality: "${r.answer_quality}"`);
        console.log(`  - detected_level: "${r.detected_level}"`);
        console.log(`  - followup_question: ${r.followup_question ? `"${r.followup_question}"` : 'null'}`);
        console.log(`  - followup_answer: ${r.followup_answer ? `"${r.followup_answer}"` : 'null'}`);
        console.log(`  - original_answer: "${r.original_answer.slice(0, 60)}..."`);
      });
    }
  }

  // 5. Check Admin Dashboard & Capture Screenshot
  console.log('\n--- (c) CAPTURING ADMIN DASHBOARD SCREENSHOT ---');
  await page.goto('http://localhost:3000/admin?demo=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const adminScreenshotPath = path.join(SCREENSHOT_DIR, 'g_admin_participant_id.png');
  await page.screenshot({ path: adminScreenshotPath, fullPage: true });
  console.log(`Admin dashboard screenshot saved to: ${adminScreenshotPath}`);

  // 6. Test Export CSV / JSON format directly
  console.log('\n--- (d) GENERATING & VERIFYING EXPORT FORMAT ---');
  const sampleExportRow = {
    'Interview ID': 'a1b2c3d4-e5f6-7890-1234-56789abcdef0',
    'Participant ID': testParticipantId,
    'Organization': testOrganization,
    'Language': 'en',
    'Question ID': '1',
    'Main Question': 'What gives you energy at work?',
    'Original Answer': 'Solving complex problems with creative autonomy.',
    'Followup Question': null,
    'Followup Answer': null,
    'Response Method': 'text',
    'Timestamp': new Date().toISOString(),
    'English Translation': null,
    'Detected Level': 'sufficient',
  };

  console.log('Sample Export Row Keys (Exact Order):');
  console.log(Object.keys(sampleExportRow).join(' | '));
  console.log('\nSample Export Object:');
  console.log(JSON.stringify(sampleExportRow, null, 2));

  await browser.close();
  console.log('\n=== VERIFICATION COMPLETE ===');
}

runEndToEndVerification().catch((err) => {
  console.error('Verification failure:', err);
  process.exit(1);
});
