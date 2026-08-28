const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\Rao\\.gemini\\antigravity-ide\\brain\\acd64ea9-87f6-453b-b05b-a8c0e47b2daa';
const SCREENSHOT_DIR = path.join(ARTIFACT_DIR, 'screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function captureAdminSearch() {
  console.log('Launching headless browser to capture Admin Search verification screenshots...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  // 1. Open Admin Dashboard demo mode
  console.log('1. Navigating to http://localhost:3000/admin?demo=1...');
  await page.goto('http://localhost:3000/admin?demo=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Capture initial admin dashboard with search box
  const imgPath1 = path.join(SCREENSHOT_DIR, 'admin_dashboard_search_box.png');
  await page.screenshot({ path: imgPath1, fullPage: true });
  console.log('Saved:', imgPath1);

  // 2. Type partial search query
  console.log('2. Typing partial search query "7" into search box...');
  const searchInput = page.locator('#admin-search-input');
  await searchInput.fill('7');
  await page.waitForTimeout(500);

  // Capture filtered result screenshot
  const imgPath2 = path.join(SCREENSHOT_DIR, 'admin_dashboard_filtered.png');
  await page.screenshot({ path: imgPath2, fullPage: true });
  console.log('Saved:', imgPath2);

  // 3. Type non-matching search query
  console.log('3. Typing non-matching query into search box...');
  await searchInput.fill('NONEXISTENT_PARTICIPANT_999');
  await page.waitForTimeout(500);

  // Capture no matching result screenshot
  const imgPath3 = path.join(SCREENSHOT_DIR, 'admin_dashboard_no_match.png');
  await page.screenshot({ path: imgPath3, fullPage: true });
  console.log('Saved:', imgPath3);

  await browser.close();
  console.log('All admin search screenshots captured successfully!');
}

captureAdminSearch().catch((err) => {
  console.error('Screenshot capture error:', err);
  process.exit(1);
});
