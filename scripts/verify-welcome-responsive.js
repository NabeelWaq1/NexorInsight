const { chromium } = require('playwright');
const path = require('path');

async function verifyResponsiveWelcome() {
  console.log('=== CAPTURING 4-BREAKPOINT RESPONSIVE WELCOME PAGE SCREENSHOTS ===\n');
  const browser = await chromium.launch();

  const artifactDir = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\acd64ea9-87f6-453b-b05b-a8c0e47b2daa\\screenshots';

  const viewports = [
    { label: 'Desktop (~1440px)', name: 'welcome_responsive_desktop_1440', width: 1440, height: 900 },
    { label: 'Laptop (~1024px)',  name: 'welcome_responsive_laptop_1024',  width: 1024, height: 768 },
    { label: 'Tablet (~768px)',   name: 'welcome_responsive_tablet_768',   width: 768,  height: 1024 },
    { label: 'Mobile (~375px)',   name: 'welcome_responsive_mobile_375',   width: 375,  height: 812 },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto('http://localhost:3000');
    await page.waitForTimeout(1000);

    const screenshotPath = path.join(artifactDir, `${vp.name}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`✓ [${vp.label}] Saved screenshot to: ${screenshotPath}`);
    await page.close();
  }

  await browser.close();
  console.log('\n=== ALL 4 RESPONSIVE BREAKPOINT SCREENSHOTS CAPTURED SUCCESSFULLY ===');
}

verifyResponsiveWelcome().catch((err) => {
  console.error('Responsive verification error:', err);
  process.exit(1);
});
