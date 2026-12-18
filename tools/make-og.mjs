// Makes og.png (1200 x 630), the picture link previews show: the finished hero
// floor with the name, taken from the page itself.
//   node tools/make-og.mjs      (needs the preview server on port 5253)
import { createRequire } from 'module';
import { homedir } from 'os';
const require = createRequire(`${homedir()}/Code/rosette/package.json`);
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto((process.env.BASE || 'http://127.0.0.1:5253/') + '?motion=still', { waitUntil: 'load' });
await page.addStyleTag({ content: '.hero__note, .hero__nav, .bar, .skip, .cursor { display: none !important; } .hero__text { transform: translateY(-50%) !important; }' });
await page.evaluate(() => { window.dispatchEvent(new Event('resize')); return document.fonts.ready; });
await page.waitForTimeout(900);
await page.screenshot({ path: 'og.png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
console.log('og.png written');
