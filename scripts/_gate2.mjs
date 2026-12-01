import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
const [w,h,path] = [Number(process.argv[2]),Number(process.argv[3]),process.argv[4]];
const browser = await pwChromium.launch({ executablePath: await sparticuz.executablePath(), args: [...sparticuz.args,'--no-sandbox','--disable-dev-shm-usage','--disable-gpu'], headless: true });
const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w<500, hasTouch: w<500 });
const bad = [];
page.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url().replace('http://localhost:4173','')); });
page.on('pageerror', e => bad.push('js:' + e.message.slice(0,50)));
await page.goto('http://localhost:4173' + path, { waitUntil: 'networkidle' });
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let v = 0; v < H; v += 500) { await page.evaluate(p => window.scrollTo(0, p), v); await page.waitForTimeout(60); }
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1500);
await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
const out = await page.evaluate(async () => {
  const res = await window.axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] });
  const name = el => (el.textContent.trim().slice(0, 18).replace(/\s+/g,' ') || el.tagName);
  const small = [...document.querySelectorAll('a,button')].filter(el => { const b = el.getBoundingClientRect(); return b.width > 1 && b.height > 1 && (b.height < 44 || b.width < 44); }).map(name);
  return { axe: res.violations.map(v => v.id + ' x' + v.nodes.length), small,
    hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    brokenImgs: [...document.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length };
});
console.log('GATE', w, path, JSON.stringify(out), 'http', JSON.stringify(bad.slice(0,3)));
await browser.close();
