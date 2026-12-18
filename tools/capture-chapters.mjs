// Chapter captures: each selected project at a finished or telling moment,
// 1600 x 1000, taken from the live site in headless Chrome on the real GPU.
// Then: tools/make-images.sh turns them into the WebP files the page loads.
import { createRequire } from 'module';
import { homedir } from 'os';
const require = createRequire(`${homedir()}/Code/rosette/package.json`);
const { chromium } = require('playwright-core');

const scrollTo = (f) => async (page) => {
  const h = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const steps = 40;
  for (let s = 0; s < steps; s++) { await page.mouse.wheel(0, (h * f) / steps); await page.waitForTimeout(70); }
  await page.waitForTimeout(6000);
};
const SHOTS = {
  'from-the-point': ['https://jameel7007.github.io/from-the-point-site/', scrollTo(0.7)],
  'rosette': ['https://jameel7007.github.io/rosette/', async (page) => {
    await page.getByText('Finish', { exact: true }).click();
    await page.waitForTimeout(9000);
  }],
  'zellige-configurator': ['https://jameel7007.github.io/zellige-configurator/', async (page) => { await page.waitForTimeout(3000); }],
  'muqarnas': ['https://jameel7007.github.io/muqarnas/', scrollTo(0.7)],
  'order-in-space': ['https://jameel7007.github.io/order-in-space/', scrollTo(0.35)],
  'mashrabiya-light': ['https://jameel7007.github.io/mashrabiya-light/', async (page) => {
    await page.mouse.move(700, 500); await page.waitForTimeout(4000);
  }],
  'endless-rose': ['https://jameel7007.github.io/endless-rose/?t=16:30', async (page) => {
    await page.getByText('Begin', { exact: false }).first().click().catch(() => {});
    await page.waitForTimeout(4000);
  }],
};
const only = process.argv.slice(2);
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});
for (const [name, [url, act]] of Object.entries(SHOTS)) {
  if (only.length && !only.includes(name)) continue;
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(6000);
    await act(page);
    await page.screenshot({ path: `captures/chapters/${name}.png` });
    console.log(name, 'ok');
  } catch (e) { console.log(name, 'FAILED', e.message.split('\n')[0]); }
  await page.close();
}
await browser.close();
