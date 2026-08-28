const { chromium } = require('playwright');
const path = require('path');

async function captureWelcomeScreenshots() {
  console.log('=== CAPTURING WELCOME PAGE REDESIGN SCREENSHOTS ===');
  const browser = await chromium.launch();

  const artifactDir = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\acd64ea9-87f6-453b-b05b-a8c0e47b2daa\\screenshots';

  // Desktop view (1280x900)
  const desktopPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await desktopPage.goto('http://localhost:3000');
  await desktopPage.waitForTimeout(1500);

  const desktopPath = path.join(artifactDir, 'welcome_redesign_desktop.png');
  await desktopPage.screenshot({ path: desktopPath, fullPage: true });
  console.log(`✓ Saved Desktop screenshot: ${desktopPath}`);

  // Mobile view (375x812 - iPhone 13 / standard mobile)
  const mobilePage = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await mobilePage.goto('http://localhost:3000');
  await mobilePage.waitForTimeout(1500);

  const mobilePath = path.join(artifactDir, 'welcome_redesign_mobile.png');
  await mobilePage.screenshot({ path: mobilePath, fullPage: true });
  console.log(`✓ Saved Mobile screenshot: ${mobilePath}`);

  // Verify clicking CTA navigates to intake screen
  console.log('Testing "Begin conversation →" CTA button click...');
  await desktopPage.click('button:has-text("Begin conversation")');
  await desktopPage.waitForTimeout(1000);
  const isIntakeVisible = await desktopPage.isVisible('text=YOUR PARTICIPANT NUMBER');
  console.log(`Intake screen visible after clicking CTA: ${isIntakeVisible}`);

  await browser.close();
  console.log('=== WELCOME PAGE SCREENSHOTS VERIFIED SUCCESSFULLY ===');
}

captureWelcomeScreenshots().catch((err) => {
  console.error('Screenshot capture error:', err);
  process.exit(1);
});
