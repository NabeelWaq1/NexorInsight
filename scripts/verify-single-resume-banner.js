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

async function verifySingleResumeBanner() {
  console.log('=== VERIFYING SINGLE RESUME BANNER PERSISTENCE FIX ===\n');

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const artifactDir = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\acd64ea9-87f6-453b-b05b-a8c0e47b2daa\\screenshots';

  const testParticipantId = `PART-SINGLE-BANNER-${Date.now()}`;
  console.log(`Test Participant ID: ${testParticipantId}`);

  // Step 1: Complete Q1 and Q2, then interrupt after Q2
  console.log('1. Starting interview and completing Q1 and Q2...');
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(500);

  await page.click('button:has-text("Begin conversation")');
  await page.waitForTimeout(500);

  await page.fill('input[placeholder="Enter your participant number."]', testParticipantId);
  await page.fill('input[placeholder="Enter your organization name."]', 'Single Banner Corp');
  await page.click('button[type="submit"]:has-text("CONTINUE")');
  await page.waitForTimeout(1000);

  console.log('Answering Q1...');
  await answerCurrentQuestion(page, 'I felt satisfied when leading the Q3 payment gateway migration for the backend team. Completing it on time gave us high reliability.');

  console.log('Answering Q2...');
  await answerCurrentQuestion(page, 'Planning is critical during cloud infra maintenance windows because without a roll-back sequence, unexpected database locks cause system outages.');

  // Arrived at Q3. Now simulate interrupting / leaving after Q2.
  console.log('Arrived at Question 3 screen. Simulating tab exit...');
  await page.waitForSelector('text=QUESTION 3 OF 8', { timeout: 15000 });

  // Step 2: Return with SAME participant number
  console.log('2. Returning to welcome page and re-entering SAME participant number...');
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(500);

  await page.click('button:has-text("Begin conversation")');
  await page.waitForTimeout(500);

  await page.fill('input[placeholder="Enter your participant number."]', testParticipantId);
  await page.fill('input[placeholder="Enter your organization name."]', 'Single Banner Corp');
  await page.click('button[type="submit"]:has-text("CONTINUE")');
  await page.waitForTimeout(1000);

  // Confirm dropped back at Question 3 (Q3)
  await page.waitForSelector('text=QUESTION 3 OF 8', { timeout: 15000 });
  console.log('   ✓ Landed on Question 3 OF 8');

  // Confirm "Welcome back" banner IS VISIBLE on Q3
  const bannerOnQ3 = await page.isVisible('text=Welcome back — continuing where you left off.');
  if (!bannerOnQ3) {
    throw new Error('FAILED: "Welcome back" banner was missing on resumed question Q3!');
  }
  console.log('   ✓ CONFIRMED: "Welcome back — continuing where you left off." banner IS VISIBLE on Q3!');

  const q3Screenshot = path.join(artifactDir, 'resume_banner_q3_visible.png');
  await page.screenshot({ path: q3Screenshot, fullPage: true });
  console.log(`   Saved screenshot of Q3 with banner to: ${q3Screenshot}`);

  // Step 3: Answer Q3 and proceed to Q4
  console.log('3. Answering Q3 and proceeding to Q4...');
  await answerCurrentQuestion(page, 'I get frustrated during quarterly sprint allocation because mid-sprint scope pivots delay features by weeks causing friction.');

  // Confirm on Question 4 (Q4)
  await page.waitForSelector('text=QUESTION 4 OF 8', { timeout: 15000 });
  console.log('   ✓ Landed on Question 4 OF 8');

  // Confirm "Welcome back" banner is NOT VISIBLE on Q4
  const bannerOnQ4 = await page.isVisible('text=Welcome back — continuing where you left off.');
  if (bannerOnQ4) {
    throw new Error('FAILED: "Welcome back" banner incorrectly persisted onto Q4!');
  }
  console.log('   ✓ CONFIRMED: "Welcome back" banner IS NOT VISIBLE on Q4! (Successfully cleared)');

  const q4Screenshot = path.join(artifactDir, 'resume_banner_q4_cleared.png');
  await page.screenshot({ path: q4Screenshot, fullPage: true });
  console.log(`   Saved screenshot of Q4 (cleared banner) to: ${q4Screenshot}`);

  // Step 4: Proceed to Q5 and confirm banner is NOT VISIBLE on Q5
  console.log('4. Answering Q4 and proceeding to Q5...');
  await answerCurrentQuestion(page, 'I feel indifferent during mandatory weekly status syncs because decisions are pre-determined by directors leaving attendees disengaged.');

  await page.waitForSelector('text=QUESTION 5 OF 8', { timeout: 15000 });
  console.log('   ✓ Landed on Question 5 OF 8');

  const bannerOnQ5 = await page.isVisible('text=Welcome back — continuing where you left off.');
  if (bannerOnQ5) {
    throw new Error('FAILED: "Welcome back" banner incorrectly persisted onto Q5!');
  }
  console.log('   ✓ CONFIRMED: "Welcome back" banner IS NOT VISIBLE on Q5!');

  await browser.close();
  console.log('\n=== SINGLE RESUME BANNER VERIFICATION PASSED PERFECTLY ===');
}

verifySingleResumeBanner().catch((err) => {
  console.error('Single resume banner verification failed:', err);
  process.exit(1);
});
