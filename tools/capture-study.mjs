// Study captures: opens each live site in headless Chrome (real GPU) and saves
// a first-view screenshot plus one part-way through the scroll.
// Borrows playwright-core from ~/Code/rosette so this folder needs no install.
import { createRequire } from 'module';
import { homedir } from 'os';
const require = createRequire(`${homedir()}/Code/rosette/package.json`);
const { chromium } = require('playwright-core');

const SITES = {
  'from-the-point': 'https://jameel7007.github.io/from-the-point-site/',
  'rosette': 'https://jameel7007.github.io/rosette/',
  'zellige-configurator': 'https://jameel7007.github.io/zellige-configurator/',
  'endless-rose': 'https://jameel7007.github.io/endless-rose/',
  'mashrabiya-light': 'https://jameel7007.github.io/mashrabiya-light/',
  'muqarnas': 'https://jameel7007.github.io/muqarnas/',
  'order-in-space': 'https://jameel7007.github.io/order-in-space/',
  'misbaha': 'https://jameel7007.github.io/misbaha/',
  'masters-of-the-design': 'https://jameel7007.github.io/masters-of-design-geometry-study/',
  'fatihah-v2': 'https://jameel7007.github.io/fatihah-v2/',
  'error-tracker': 'https://jameel7007.github.io/error-tracker/',
  'muhammadjameel': 'https://muhammadjameel.com/',
  'thomasclassroom': 'https://thomasclassroom.com/',
};
const only = process.argv.slice(2);
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});
for (const [name, url] of Object.entries(SITES)) {
  if (only.length && !only.includes(name)) continue;
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(7000);
    await page.screenshot({ path: `captures/study/${name}-1.jpg`, quality: 82, type: 'jpeg' });
    const info = await page.evaluate(() => ({
      title: document.title,
      h: document.documentElement.scrollHeight,
      fonts: [...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family))],
      bg: getComputedStyle(document.body).backgroundColor,
      color: getComputedStyle(document.body).color,
      bodyFont: getComputedStyle(document.body).fontFamily,
    }));
    console.log(name, JSON.stringify(info));
    if (info.h > 1800) {
      for (const [i, f] of [[2, 0.35], [3, 0.7]]) {
        const y = Math.round((info.h - 900) * f);
        // wheel in steps so scroll-driven pieces follow as they would for a reader
        const steps = 30;
        const cur = await page.evaluate(() => scrollY);
        for (let s = 0; s < steps; s++) { await page.mouse.wheel(0, (y - cur) / steps); await page.waitForTimeout(60); }
        await page.waitForTimeout(5000);
        await page.screenshot({ path: `captures/study/${name}-${i}.jpg`, quality: 82, type: 'jpeg' });
      }
    }
  } catch (e) { console.log(name, 'FAILED', e.message.split('\n')[0]); }
  await page.close();
}
await browser.close();
