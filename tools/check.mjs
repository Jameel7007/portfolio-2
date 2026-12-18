// Behaviour checks from the local preview server (port 5253):
//   frame times while scrolling the whole page (desktop, and a phone slowed 4x),
//   the still version, the GitHub error states, the 404 page, and a keyboard walk.
//   node tools/check.mjs [out-folder]
import { createRequire } from 'module';
import { homedir } from 'os';
import { mkdirSync } from 'fs';
const require = createRequire(`${homedir()}/Code/rosette/package.json`);
const { chromium } = require('playwright-core');
const BASE = process.env.BASE || 'http://127.0.0.1:5253/';
const out = `captures/review/${process.argv[2] || 'check'}`;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });

async function frames(name, viewport, throttle) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: viewport.dpr, isMobile: viewport.mobile, hasTouch: viewport.mobile });
  const page = await context.newPage();
  if (throttle > 1) { const cdp = await context.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle }); }
  await page.goto(BASE + '?motion=full', { waitUntil: 'load' });
  // the opening
  const opening = await page.evaluate(() => new Promise((resolve) => {
    const times = []; let last = performance.now(); const end = last + 6500;
    (function tick(now) { times.push(now - last); last = now; now < end ? requestAnimationFrame(tick) : resolve(times); })(last);
  }));
  // scroll the whole page down and back at a steady reading pace
  const scroll = await page.evaluate(() => new Promise((resolve) => {
    const times = []; let last = performance.now(); const max = document.documentElement.scrollHeight - innerHeight;
    let y = 0, dir = 1; const step = innerHeight / 22;
    (function tick(now) {
      times.push(now - last); last = now;
      y += dir * step; if (y >= max) { y = max; dir = -3; }
      window.scrollTo(0, y);
      y > 0 || dir > 0 ? requestAnimationFrame(tick) : resolve(times);
    })(last);
  }));
  const stat = (t) => { const s = t.slice(2).sort((a, b) => a - b); const at = (q) => s[Math.floor(s.length * q)].toFixed(1); return `median ${at(0.5)} ms, 95% ${at(0.95)} ms, worst ${s[s.length - 1].toFixed(0)} ms, over 34 ms: ${s.filter((v) => v > 34).length} of ${s.length}`; };
  console.log(`${name}\n  opening: ${stat(opening)}\n  scroll:  ${stat(scroll)}`);
  await context.close();
}
await frames('desktop 1440x900', { width: 1440, height: 900, dpr: 2 }, 1);
await frames('phone 390x844, CPU slowed 4x', { width: 390, height: 844, dpr: 3, mobile: true }, 4);

// States
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const log = [];
page.on('pageerror', (e) => log.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') log.push(m.text()); });
await page.goto(BASE, { waitUntil: 'load' }); await page.waitForTimeout(700);
console.log('reduced motion → html class:', await page.evaluate(() => document.documentElement.className), '| hero pieces:', await page.evaluate(() => document.querySelector('[data-hero-count]').textContent));
await page.screenshot({ path: `${out}/still-hero.jpg`, type: 'jpeg', quality: 80 });
await page.evaluate(() => document.getElementById('rosette').scrollIntoView()); await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}/still-chapter.jpg`, type: 'jpeg', quality: 80 });
for (const state of ['rate-limit', 'offline', 'offline&nofallback', 'not-found', 'empty']) {
  await page.goto(`${BASE}?gh=${state}#projects`, { waitUntil: 'load' }); await page.waitForTimeout(1200);
  console.log(`gh=${state}:`, await page.evaluate(() => document.querySelector('[data-status]').textContent), '| rows:', await page.evaluate(() => document.querySelectorAll('.schedule tbody tr').length));
  await page.screenshot({ path: `${out}/gh-${state.replace('&', '-')}.jpg`, type: 'jpeg', quality: 80 });
}
const r = await page.goto(BASE + 'nothing-here/at-all', { waitUntil: 'load' }); await page.waitForTimeout(1800);
console.log('404 status', r.status());
await page.screenshot({ path: `${out}/404.jpg`, type: 'jpeg', quality: 80 });

// Keyboard: tab through the page and list what takes focus, and whether it shows.
await page.goto(BASE, { waitUntil: 'load' }); await page.waitForTimeout(800);
const stops = [];
for (let i = 0; i < 60; i++) {
  await page.keyboard.press('Tab');
  await page.waitForTimeout(40); // still far faster than a person; lets the project list arrive
  const info = await page.evaluate(() => {
    const e = document.activeElement; if (!e || e === document.body) return null;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return { what: `${e.tagName.toLowerCase()} "${(e.textContent || '').trim().slice(0, 28)}"`, visible: r.width > 0 && r.bottom > 0 && r.top < innerHeight && s.visibility !== 'hidden', outline: s.outlineStyle !== 'none' };
  });
  if (!info) break;
  stops.push(info);
}
console.log('keyboard stops:', stops.length, '| not visible when focused:', stops.filter((s) => !s.visible).map((s) => s.what).join(', ') || 'none', '| no focus ring:', stops.filter((s) => !s.outline).map((s) => s.what).join(', ') || 'none');
console.log('first stops:', stops.slice(0, 12).map((s) => s.what).join(' → '));
console.log(log.length ? 'errors:\n' + [...new Set(log)].join('\n') : 'no script errors');
await browser.close();
