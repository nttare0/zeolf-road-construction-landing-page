import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
const browser = await pwChromium.launch({ executablePath: await sparticuz.executablePath(), args: [...sparticuz.args,'--no-sandbox','--disable-dev-shm-usage','--disable-gpu'], headless: true });
const [w,h] = [Number(process.argv[2]), Number(process.argv[3])];
const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w<500, hasTouch: w<500 });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let v = 0; v < H; v += 500) { await page.evaluate(p => window.scrollTo(0, p), v); await page.waitForTimeout(50); }
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1500);
await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
const out = await page.evaluate(async () => {
  const res = await window.axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] });
  return res.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ t: n.target.join(' '), h: n.html.slice(0, 130), why: n.any.concat(n.all).map(a => a.message).join(' | ').slice(0, 150) })) }));
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
