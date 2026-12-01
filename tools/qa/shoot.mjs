import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'path';
import { fileURLToPath } from 'url';
const OUT = process.env.OUT || path.join(path.dirname(fileURLToPath(import.meta.url)), 'out');
const [mode, ...names] = process.argv.slice(2);
const vps = mode === 'm' ? [['m', { width: 390, height: 844 }]] : mode === 'd' ? [['d', { width: 1440, height: 900 }]] : [['d', { width: 1440, height: 900 }], ['m', { width: 390, height: 844 }]];
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
for (const [label, vp] of vps) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  for (const n of names) {
    await page.goto(`file://${OUT}/${n}.html`, { waitUntil: 'load', timeout: 60000 }).catch(() => {});
    await page.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach((i) => (i.loading = 'eager')); document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible')); await Promise.all([...document.images].map((i) => (i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); })))); });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/${n}.${label}.png`, fullPage: true });
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log(n, label, 'overflow', ov, errs.length ? 'JSERR ' + errs.join(' | ').slice(0, 200) : '');
    errs.length = 0;
  }
  await ctx.close();
}
await browser.close();
