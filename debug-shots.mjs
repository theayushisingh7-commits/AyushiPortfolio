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
await page.waitForTimeout(2500);
await page.screenshot({ path: 'debug-shots/2-home.png' });

// scroll through scenes
const vh = 900;
const stops = [
  ['home-mid', 1.5 * vh],
  ['about', 3.6 * vh],
  ['skills', 6.6 * vh],
  ['experience', 9.6 * vh],
  ['projects', 12.6 * vh],
  ['memories', 15.6 * vh],
  ['contact', 18.6 * vh],
];
for (const [name, y] of stops) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `debug-shots/scene-${name}.png` });
}

console.log('CONSOLE ISSUES:');
console.log(errors.slice(0, 30).join('\n') || 'none');
await browser.close();
