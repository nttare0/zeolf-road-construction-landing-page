import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
const [w,h,path] = [Number(process.argv[2]),Number(process.argv[3]),process.argv[4]];
const browser = await pwChromium.launch({ executablePath: await sparticuz.executablePath(), args: [...sparticuz.args,'--no-sandbox','--disable-dev-shm-usage','--disable-gpu'], headless: true });
const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w<500, hasTouch: w<500 });
await page.goto('http://localhost:4173' + path, { waitUntil: 'networkidle' });
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let v = 0; v < H; v += 400) { await page.evaluate(p => window.scrollTo(0, p), v); await page.waitForTimeout(40); }
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1200);
// Measure the real hit area by probing: grow outwards from the text box until
// elementFromPoint stops resolving to this element.
const out = await page.evaluate(() => {
  const els = [...document.querySelectorAll('a,button')].filter(el => el.getBoundingClientRect().width > 1 && !el.classList.contains('sr-only'));
  const bad = [];
  for (const el of els) {
    el.scrollIntoView({ block: 'center' });
    const b = el.getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const mine = (x, y) => { const t = document.elementFromPoint(x, y); return t && (t === el || el.contains(t)); };
    let up = 0, down = 0, left = 0, right = 0;
    while (up < 40 && mine(cx, b.top - up - 1)) up++;
    while (down < 40 && mine(cx, b.bottom + down + 1)) down++;
    while (left < 40 && mine(b.left - left - 1, cy)) left++;
    while (right < 40 && mine(b.right + right + 1, cy)) right++;
    const hh = Math.round(b.height) + up + down, ww = Math.round(b.width) + left + right;
    if (hh < 24 || ww < 24) bad.push((el.textContent.trim().slice(0,20) || el.getAttribute('aria-label')) + ' ' + ww + 'x' + hh);
  }
  window.scrollTo(0, 0);
  return bad;
});
console.log('HITS', w, path, JSON.stringify(out));
await browser.close();
