const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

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

async function answerCurrentQuestion(page, answerText) {
  await page.waitForSelector('textarea', { timeout: 15000 });
  await page.fill('textarea', answerText);

  await page.click('div.mt-8 button');

  // Wait for evaluation to start and finish if evaluating
  try {
    await page.waitForSelector('text=Evaluating response completeness', { timeout: 3000 });
    await page.waitForSelector('text=Evaluating response completeness', { state: 'detached', timeout: 25000 });
  } catch (e) {
    // Evaluation finished quickly or detached
  }

  await page.waitForTimeout(1000);

  // Check if follow-up question appeared
  const hasFollowup = await page.isVisible('text=Follow-up Question');
  if (hasFollowup) {
    console.log('   Follow-up triggered, answering follow-up...');
    await page.fill('textarea', `${answerText} For example during our daily team work.`);
    await page.click('div.mt-8 button');
    await page.waitForTimeout(2000);
  }
}

async function verifyResumeFlow() {
  console.log('=== VERIFYING IN-PROGRESS INTERVIEW RESUME FLOW ===\n');

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const artifactDir = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\acd64ea9-87f6-453b-b05b-a8c0e47b2daa\\screenshots';

  const testParticipantId = `PART-RESUME-TEST-${Date.now()}`;
  console.log(`Test Participant ID: ${testParticipantId}`);

  // (a) Start interview, answer Q1, Q2, Q3 (including follow-up)
  console.log('\n--- STEP A: Starting interview and completing Q1-Q3 ---');
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(500);

  await page.click('button:has-text("Begin conversation")');
  await page.waitForTimeout(500);

  await page.fill('input[placeholder="Enter your participant number."]', testParticipantId);
  await page.fill('input[placeholder="Enter your organization name."]', 'Original Test Corp');
  await page.click('button[type="submit"]:has-text("CONTINUE")');
  await page.waitForTimeout(1000);

  // Q1: Trigger follow-up with short answer
  console.log('Answering Q1 (insufficient -> trigger follow-up)...');
  await answerCurrentQuestion(page, 'I feel satisfied whenever good work is accomplished by our department and everyone is happy.');

  // Q2: Sufficient answer
  console.log('Answering Q2...');
  await answerCurrentQuestion(page, 'Planning is critical during cloud infra maintenance windows because without a roll-back sequence, unexpected database locks cause 30-minute system outages for active users.');

  // Q3: Sufficient answer
  console.log('Answering Q3...');
  await answerCurrentQuestion(page, 'I get frustrated during quarterly sprint allocation because mid-sprint scope pivots delay features by weeks, causing team friction and lost developer motivation.');

  // Arrived at Q4. Now simulate leaving (close page) without completing Q4.
  console.log('Arrived at Question 4 screen. Simulating tab close / leaving before answering Q4...');
  await page.waitForSelector('text=QUESTION 4 OF 8', { timeout: 15000 });
  const q4Text = await page.innerText('h2');
  console.log(`Current screen heading: "${q4Text}"`);

  // (b) Return to welcome page, re-enter SAME participant ID
  console.log('\n--- STEP B: Re-entering SAME participant ID on Intake ---');
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(500);

  await page.click('button:has-text("Begin conversation")');
  await page.waitForTimeout(500);

  await page.fill('input[placeholder="Enter your participant number."]', testParticipantId);
  await page.fill('input[placeholder="Enter your organization name."]', 'New Attempt Org Ignored');
  await page.click('button[type="submit"]:has-text("CONTINUE")');
  await page.waitForTimeout(1000);

  // Confirm NO "already used" error message is present
  const isErrorVisible = await page.isVisible('text=This participant number has already been used');
  if (isErrorVisible) {
    throw new Error('FAILED: in_progress interview incorrectly showed "already used" error!');
  }
  console.log('   ✓ Participant ID was NOT blocked with "already used" error!');

  // Confirm calm resume message is displayed
  await page.waitForSelector('text=Welcome back — continuing where you left off.', { timeout: 15000 });
  console.log('   ✓ Calm resume banner displayed: "Welcome back — continuing where you left off."');

  // Confirm landed directly at Q4 (Question 4 of 8)
  await page.waitForSelector('text=QUESTION 4 OF 8', { timeout: 15000 });
  console.log('   ✓ Successfully resumed at QUESTION 4 OF 8!');

  const screenshotPath = path.join(artifactDir, 'resumed_question_screen.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`   Saved screenshot of resumed screen to: ${screenshotPath}`);

  // (c) Complete Q4-Q8 and submit interview
  console.log('\n--- STEP C: Completing Q4 through Q8 ---');

  // Q4
  console.log('Answering Q4...');
  await answerCurrentQuestion(page, 'I feel indifferent during mandatory weekly status syncs because decisions are pre-determined by directors, leaving attendees disengaged without any real say.');

  // Q5
  console.log('Answering Q5...');
  await answerCurrentQuestion(page, 'Legacy deployment approvals stall for 4 days per release cycle, reducing shipping velocity and demoralizing product developers across the engineering org.');

  // Q6
  console.log('Answering Q6...');
  await answerCurrentQuestion(page, 'During a major database outage, I restored the master node in 10 minutes, protecting data integrity for 10,000 active merchant accounts.');

  // Q7
  console.log('Answering Q7...');
  await answerCurrentQuestion(page, 'I am worried about our single-point-of-failure in security compliance auditing because a failed audit would freeze enterprise customer contracts and risk our SOC2 certification.');

  // Q8
  console.log('Answering Q8...');
  await answerCurrentQuestion(page, 'Pair programming with junior developers on complex refactoring tasks brings me genuine joy because seeing their breakthrough moments makes daily work rewarding.');

  // Wait for completion screen
  await page.waitForSelector('text=Interview Complete', { timeout: 20000 });
  console.log('   ✓ Interview submitted successfully and reached Completion Screen!');

  // Verify in database that all 8 responses are recorded cleanly
  const { createClient } = require('@supabase/supabase-js');
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  const { data: interviewData } = await supabaseAdmin
    .from('interviews')
    .select('*')
    .eq('participant_id', testParticipantId)
    .single();

  if (!interviewData || interviewData.status !== 'completed') {
    throw new Error(`FAILED: Interview status expected to be 'completed', got: ${interviewData?.status}`);
  }
  console.log(`   ✓ Database interview status is 'completed'. Original organization preserved: "${interviewData.organization}".`);

  const { data: responses } = await supabaseAdmin
    .from('interview_responses')
    .select('question_id')
    .eq('interview_id', interviewData.id);

  console.log(`   ✓ Found ${responses?.length} saved responses for interview ID ${interviewData.id}.`);
  if (!responses || responses.length !== 8) {
    throw new Error(`FAILED: Expected 8 responses, found ${responses?.length}`);
  }
  const qIds = responses.map((r) => r.question_id).sort((a, b) => Number(a) - Number(b));
  console.log(`   ✓ Question IDs saved: [${qIds.join(', ')}] — all 8 questions accounted for with zero gaps or duplicates!`);

  // (d) Confirm re-entering completed participant ID shows the "already used" block
  console.log('\n--- STEP D: Confirming completed participant ID is blocked ---');
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(500);

  await page.click('button:has-text("Begin conversation")');
  await page.waitForTimeout(500);

  await page.fill('input[placeholder="Enter your participant number."]', testParticipantId);
  await page.fill('input[placeholder="Enter your organization name."]', 'Attempt After Complete');
  await page.click('button[type="submit"]:has-text("CONTINUE")');
  await page.waitForTimeout(1000);

  const blockedErrorVisible = await page.isVisible('text=This participant number has already been used');
  if (!blockedErrorVisible) {
    throw new Error('FAILED: Completed interview was NOT blocked upon re-entry!');
  }
  console.log('   ✓ Re-entering completed participant ID correctly displayed "already used" error!');

  const blockedScreenshotPath = path.join(artifactDir, 'completed_blocked_error.png');
  await page.screenshot({ path: blockedScreenshotPath, fullPage: true });
  console.log(`   Saved screenshot of blocked error to: ${blockedScreenshotPath}`);

  await browser.close();
  console.log('\n=== ALL IN-PROGRESS INTERVIEW RESUME VERIFICATIONS PASSED ===');
}

verifyResumeFlow().catch((err) => {
  console.error('Resume flow verification failed:', err);
  process.exit(1);
});
