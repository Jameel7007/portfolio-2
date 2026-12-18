// Review screenshots: every section at desktop and phone size, from the local
// preview server (python3 tools/serve.py, port 5253).
//   node tools/shots.mjs [round-name] [--only desktop|phone]
// Writes captures/review/<round>/<size>-<nn>-<what>.jpg and prints console errors.
import { createRequire } from 'module';
import { homedir } from 'os';
import { mkdirSync } from 'fs';
const require = createRequire(`${homedir()}/Code/rosette/package.json`);
const { chromium } = require('playwright-core');

const args = process.argv.slice(2);
const round = args.find((a) => !a.startsWith('--')) || 'round';
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const BASE = process.env.BASE || 'http://127.0.0.1:5253/';
const out = `captures/review/${round}`;
mkdirSync(out, { recursive: true });

const SIZES = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1 },
  phone: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});
for (const [size, viewport] of Object.entries(SIZES)) {
  if (only && only !== size) continue;
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: viewport.deviceScaleFactor, isMobile: viewport.isMobile, hasTouch: viewport.hasTouch });
  const page = await context.newPage();
  const log = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') log.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => log.push(`[pageerror] ${e.message}`));
  await page.goto(BASE + '?motion=full&debug', { waitUntil: 'load' });
  let n = 0;
  const shot = async (what) => { n++; await page.screenshot({ path: `${out}/${size}-${String(n).padStart(2, '0')}-${what}.jpg`, type: 'jpeg', quality: 80 }); };
  const scrollTo = async (y) => { await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(350); };

  // The opening: part-way, then finished.
  await page.waitForTimeout(2600); await shot('hero-opening');
  await page.waitForTimeout(4200); await shot('hero');

  // Each chapter: its figure early, half-way and finished, then its capture.
  const chapters = await page.evaluate(() => [...document.querySelectorAll('.chapter')].map((c) => c.id));
  for (const id of chapters) {
    const m = await page.evaluate((cid) => {
      const c = document.getElementById(cid), pin = c.querySelector('.chapter__pin'), fig = c.querySelector('.figure'), plate = c.querySelector('.plate');
      const top = (e) => e.getBoundingClientRect().top + scrollY;
      return { pinTop: top(pin), pinH: pin.offsetHeight, figTop: top(fig), plateTop: top(plate), vh: innerHeight, wide: innerWidth >= 900 };
    }, id);
    const at = (p) => (m.wide ? m.pinTop - m.vh * 0.3 + p * (m.pinH - m.vh * 0.95) : m.figTop - m.vh * 0.95 + p * m.vh * 0.8);
    for (const [name, p] of [['a', 0.3], ['b', 0.62], ['c', 1]]) {
      await scrollTo(Math.max(0, at(p) + (p === 1 ? 2 : 0)));
      await page.waitForTimeout(id === 'rosette' || id === 'zellige-configurator' ? 900 : 250);
      await shot(`${id}-${name}`);
    }
    if (!m.wide) { await scrollTo(m.figTop + 420); await shot(`${id}-text`); }
    await scrollTo(m.plateTop - (m.wide ? 90 : 120)); await page.waitForTimeout(500); await shot(`${id}-plate`);
  }
  for (const id of ['projects', 'about', 'skills', 'contact']) {
    const y = await page.evaluate((sid) => document.getElementById(sid).getBoundingClientRect().top + scrollY, id);
    await scrollTo(y - 60); await page.waitForTimeout(id === 'projects' ? 1500 : 300); await shot(id);
  }
  await scrollTo(1e7); await shot('end');
  console.log(size, n, 'shots.', log.length ? '\n' + [...new Set(log)].join('\n') : 'console clean');
  await context.close();
}
await browser.close();
