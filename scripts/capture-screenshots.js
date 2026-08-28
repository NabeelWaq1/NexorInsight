const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\54ca0b4a-8fd4-4aa6-a248-be3b054e6cb5';
const SCREENSHOT_DIR = path.join(ARTIFACT_DIR, 'screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function capture() {
  const browser = await chromium.launch({ headless: true });
  let context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  let page = await context.newPage();

  // 1. WELCOME PAGE (Content ONLY, NO Input Fields)
  console.log('1. Capturing Welcome Page (Content Only, No Inputs)...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'a_welcome_desktop.png'), fullPage: true });

  await page.setViewportSize({ width: 768, height: 1024 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'a_welcome_tablet.png'), fullPage: true });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'a_welcome_mobile.png'), fullPage: true });

  // 2. NAVIGATE TO SECOND SCREEN (INTAKE)
  console.log('2. Clicking BEGIN CONVERSATION to navigate to second screen...');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.click('button:has-text("BEGIN CONVERSATION")');
  await page.waitForTimeout(500);

  // 3. CAPTURE SECOND SCREEN (ONLY 2 INPUTS: PARTICIPANT NUMBER & ORGANIZATION)
  console.log('3. Capturing Second Screen (Only 2 Inputs)...');
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'b_intake_desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'b_intake_mobile.png'), fullPage: true });

  // 4. FILL BOTH INPUTS AND CLICK CONTINUE -> NAVIGATE TO QUESTION 1
  console.log('4. Filling Participant Number & Organization, clicking CONTINUE...');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.fill('input#participant-number-input', 'PART-98765');
  await page.fill('input#participant-org', 'Nexor Creative Studio');
  await page.click('button:has-text("CONTINUE")');
  await page.waitForTimeout(500);

  // 5. QUESTION SCREEN MID-INTERVIEW
  console.log('5. Capturing Question Screen mid-interview...');
  await page.fill('textarea', 'I experience high motivation when collaborating with creative peers and solving complex qualitative problems.');
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'c_question_desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'c_question_mobile.png'), fullPage: true });

  // 6. ADVANCE THROUGH QUESTIONS UNTIL COMPLETION
  console.log('6. Advancing through all questions until completion...');
  await page.setViewportSize({ width: 1280, height: 800 });

  for (let loop = 0; loop < 20; loop++) {
    const completionMessage = page.locator('h1:has-text("Thank"), h1:has-text("Complete")');
    if (await completionMessage.count() > 0) {
      console.log('Successfully reached completion screen!');
      break;
    }

    const textarea = page.locator('textarea');
    if (await textarea.count() > 0) {
      const val = await textarea.inputValue();
      if (!val) {
        await textarea.fill('Clear communication and supportive leadership make a huge difference in my daily productivity.');
      }
    }

    const actionBtn = page.locator('button[type="button"]:has-text("→"), button[type="button"]:has-text("✓"), button:has-text("Submit")').last();
    if (await actionBtn.count() > 0) {
      if (await actionBtn.isEnabled()) {
        await actionBtn.click();
        await page.waitForTimeout(3000);
      } else {
        await page.waitForTimeout(1000);
      }
    } else {
      await page.waitForTimeout(1000);
    }
  }

  // 7. COMPLETION SCREEN
  console.log('7. Capturing Completion Screen...');
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'd_completion_desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'd_completion_mobile.png'), fullPage: true });

  // 8. ADMIN LOGIN SCREEN
  console.log('8. Capturing Admin Login Screen...');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000/admin', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'e_admin_login_desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'e_admin_login_mobile.png'), fullPage: true });

  // 9. ADMIN DASHBOARD WITH DATA TABLE
  console.log('9. Capturing Admin Dashboard with Data Table...');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000/admin?demo=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'f_admin_dashboard_desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'f_admin_dashboard_mobile.png'), fullPage: true });

  await browser.close();
  console.log('All verification screenshots captured successfully!');
}

capture().catch((err) => {
  console.error('Capture error:', err);
  process.exit(1);
});
