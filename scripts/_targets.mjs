import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
const browser = await pwChromium.launch({ executablePath: await sparticuz.executablePath(), args: [...sparticuz.args,'--no-sandbox','--disable-dev-shm-usage','--disable-gpu'], headless: true });
const [w,h] = [Number(process.argv[2]), Number(process.argv[3])];
const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w<500, hasTouch: w<500 });
await page.goto('http://localhost:4173' + (process.argv[4]||'/'), { waitUntil: 'networkidle' });
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let v = 0; v < H; v += 500) { await page.evaluate(p => window.scrollTo(0, p), v); await page.waitForTimeout(50); }
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1200);
const out = await page.evaluate(() => [...document.querySelectorAll('a,button')].filter(el => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (b.height < 44 || b.width < 44); })
  .map(el => (el.textContent.trim().slice(0, 22).replace(/\s+/g,' ') || '[' + el.tagName + ']') + ' ' + Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height) + ' @' + el.closest('section,footer,header,div[class*="fixed"]')?.tagName + ':' + (el.closest('[aria-label]')?.getAttribute('aria-label') || el.closest('section')?.id || '') ));
console.log('SMALL', JSON.stringify(out, null, 1));
await browser.close();
