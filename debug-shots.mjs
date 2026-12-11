// Temporary diagnostic: screenshot the journey at desktop size.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const BASE = 'http://localhost:5173';
mkdirSync('debug-shots', { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${m.type()}] ${m.text()}`);
});
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.stack ?? e.message}`));

await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(3000);
await page.screenshot({ path: 'debug-shots/1-loader.png' });

// click Board the Train
const board = page.getByText('Board the Train');
console.log('board visible:', await board.isVisible().catch(() => false));
console.log('board enabled:', await board.isEnabled().catch(() => false));
await board.click().catch((e) => console.log('click fail', e.message));
await page.waitForTimeout(1200);
await page.screenshot({ path: 'debug-shots/2a-intro-early.png' });
await page.waitForTimeout(1800);
await page.screenshot({ path: 'debug-shots/2b-intro-board.png' });

// layout (vh): intro 170 + trans 100, then 7x300 scenes + 6x100 transitions
// scene starts (vh): home 270, about 670, skills 1070, experience 1470,
// projects 1870, memories 2270, contact 2670 — mid-scene = +150vh
const vh = 900 / 100;
const stops = [
  ['intro-mid', 85 * vh],
  ['intro-late', 255 * vh], // inside intro->home transition
  ['home-mid', 420 * vh],
  ['home-late', 500 * vh],
  ['about', 820 * vh],
  ['skills', 1220 * vh],
  ['experience', 1620 * vh],
  ['projects', 2020 * vh],
  ['memories', 2420 * vh],
  ['contact', 2820 * vh],
];
for (const [name, y] of stops) {
  await page.evaluate((yy) => window.__scrollEngine?.scrollToProgress(yy) ?? window.scrollTo(0, yy), y);
  await page.waitForTimeout(1400);
  await page.screenshot({ path: `debug-shots/scene-${name}.png` });
}

console.log('CONSOLE ISSUES:');
console.log(errors.slice(0, 30).join('\n') || 'none');
await browser.close();
