const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\acd64ea9-87f6-453b-b05b-a8c0e47b2daa';
const SCREENSHOT_DIR = path.join(ARTIFACT_DIR, 'screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function verifyFollowupTransition() {
  console.log('=== VERIFYING FOLLOW-UP TRANSITION & TEXTAREA RENDER ===\n');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  // 1. Go to homepage
  console.log('1. Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.click('button:has-text("BEGIN CONVERSATION")');
  await page.waitForTimeout(500);

  // 2. Fill intake
  const participantId = `PART-FOLLOWUP-TEST-${Date.now()}`;
  console.log(`2. Filling Intake with ID: ${participantId}...`);
  await page.fill('#participant-number-input', participantId);
  await page.fill('#participant-org', 'Transition Test Org');
  await page.click('button[type="submit"]:has-text("CONTINUE")');
  await page.waitForTimeout(1000);

  // 3. Question 1: Deliberately trigger follow-up with insufficient answer
  console.log('3. Question 1: Triggering follow-up question...');
  const mainAns1 = 'I feel satisfied whenever good work is accomplished by our department and everyone is happy.';
  await page.fill('textarea', mainAns1);
  await page.click('button[type="button"]:has-text("Next")');

  // Wait for evaluation to complete and follow-up question box to appear
  await page.waitForSelector('text=Follow-up Question', { timeout: 15000 });
  console.log('   ✓ Follow-up question 1 triggered successfully.');

  // Check textarea value right when follow-up opens
  const textareaFollowup1Val = await page.inputValue('textarea');
  console.log(`   Follow-up 1 initial textarea value: "${textareaFollowup1Val}" (Expected: "")`);

  // Type follow-up answer
  const followUpAns1 = 'I mainly worry when priorities change frequently without team alignment.';
  await page.fill('textarea', followUpAns1);

  // Capture screenshot of follow-up screen before clicking Next
  const imgBeforeNext1 = path.join(SCREENSHOT_DIR, 'q1_followup_before_next.png');
  await page.screenshot({ path: imgBeforeNext1 });
  console.log(`   Saved screenshot before clicking Next: ${imgBeforeNext1}`);

  // Click Next on follow-up answer and immediately inspect textarea content over the next 1 second
  console.log('4. Submitting Follow-up 1 answer and inspecting transition...');
  const nextBtn = page.locator('button[type="button"]:has-text("Next"), button[type="button"]:has-text("→")').last();

  let observedCombinedText = false;
  const inspectInterval = setInterval(async () => {
    try {
      const val = await page.inputValue('textarea');
      if (val.includes('[Follow-up]:') && val.includes(mainAns1)) {
        observedCombinedText = true;
        console.error('   ❌ ERROR: Stacked/combined text was visible in textarea:', val);
      }
    } catch {}
  }, 50);

  await nextBtn.click();
  await page.waitForTimeout(1500);
  clearInterval(inspectInterval);

  const imgAfterNext1 = path.join(SCREENSHOT_DIR, 'q1_followup_after_next.png');
  await page.screenshot({ path: imgAfterNext1 });
  console.log(`   Saved screenshot after submitting follow-up: ${imgAfterNext1}`);

  if (observedCombinedText) {
    throw new Error('FAILED: Textarea displayed stacked/combined text during transition!');
  } else {
    console.log('   ✓ Textarea did NOT show stacked/combined text during Question 1 transition!\n');
  }

  // 5. Question 2: Deliberately trigger follow-up again on Question 2
  console.log('5. Question 2: Triggering follow-up question...');
  const mainAns2 = 'In our department, planning is extremely critical during annual budget reviews and software releases.';
  await page.fill('textarea', mainAns2);
  await page.click('button[type="button"]:has-text("Next")');

  await page.waitForSelector('text=Follow-up Question', { timeout: 15000 });
  console.log('   ✓ Follow-up question 2 triggered successfully.');

  const followUpAns2 = 'We run annual security compliance courses for all new employees.';
  await page.fill('textarea', followUpAns2);

  let observedCombinedTextQ2 = false;
  const inspectInterval2 = setInterval(async () => {
    try {
      const val = await page.inputValue('textarea');
      if (val.includes('[Follow-up]:') && val.includes(mainAns2)) {
        observedCombinedTextQ2 = true;
        console.error('   ❌ ERROR Q2: Stacked/combined text was visible in textarea:', val);
      }
    } catch {}
  }, 50);

  await nextBtn.click();
  await page.waitForTimeout(1500);
  clearInterval(inspectInterval2);

  const imgAfterNext2 = path.join(SCREENSHOT_DIR, 'q2_followup_after_next.png');
  await page.screenshot({ path: imgAfterNext2 });
  console.log(`   Saved screenshot after Q2 follow-up transition: ${imgAfterNext2}`);

  if (observedCombinedTextQ2) {
    throw new Error('FAILED Q2: Textarea displayed stacked/combined text during Q2 transition!');
  } else {
    console.log('   ✓ Textarea did NOT show stacked/combined text during Question 2 transition!\n');
  }

  await browser.close();
  console.log('=== ALL TRANSITION VERIFICATIONS PASSED SUCCESSFULLY ===');
}

verifyFollowupTransition().catch((err) => {
  console.error('Transition test error:', err);
  process.exit(1);
});
