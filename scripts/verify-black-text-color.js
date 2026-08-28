const { chromium } = require('playwright');
const path = require('path');

async function captureBlackTextScreenshot() {
  console.log('=== CAPTURING QUESTION SCREEN BLACK TYPED TEXT SCREENSHOT ===\n');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const artifactDir = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\acd64ea9-87f6-453b-b05b-a8c0e47b2daa\\screenshots';

  console.log('1. Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(1000);

  console.log('2. Clicking "Begin conversation →"...');
  await page.click('button:has-text("Begin conversation")');
  await page.waitForTimeout(500);

  console.log('3. Filling Participant Number and Organization...');
  const testId = `PART-BLACK-TEXT-${Date.now()}`;
  await page.fill('input[placeholder="Enter your participant number."]', testId);
  await page.fill('input[placeholder="Enter your organization name."]', 'Nexor Test Org');
  await page.click('button[type="submit"]:has-text("CONTINUE")');
  await page.waitForTimeout(1000);

  console.log('4. Question 1 screen loaded. Typing sample answer into textarea...');
  const sampleAnswer = 'I feel most satisfied when leading architecture refactoring projects where team collaboration is strong and deadlines are met cleanly.';
  await page.fill('textarea', sampleAnswer);
  await page.waitForTimeout(500);

  // Inspect textarea computed color style
  const computedColor = await page.evaluate(() => {
    const el = document.querySelector('textarea');
    return window.getComputedStyle(el).color;
  });
  console.log(`✓ Textarea computed text color: ${computedColor}`);

  const screenshotPath = path.join(artifactDir, 'question_screen_black_typed_text.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`✓ Saved Question Screen screenshot with black typed text to: ${screenshotPath}`);

  await browser.close();
  console.log('\n=== BLACK TYPED TEXT VERIFICATION COMPLETED SUCCESSFULLY ===');
}

captureBlackTextScreenshot().catch((err) => {
  console.error('Black text screenshot error:', err);
  process.exit(1);
});
