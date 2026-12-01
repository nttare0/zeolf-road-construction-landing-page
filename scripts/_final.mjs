import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
const [w,h,tag,path] = [Number(process.argv[2]),Number(process.argv[3]),process.argv[4],process.argv[5]];
const browser = await pwChromium.launch({ executablePath: await sparticuz.executablePath(), args: [...sparticuz.args,'--no-sandbox','--disable-dev-shm-usage','--disable-gpu'], headless: true });
const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w<500, hasTouch: w<500 });
const bad = [];
page.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url().replace('http://localhost:4173','')); });
page.on('pageerror', e => bad.push('js ' + e.message.slice(0,40)));
await page.goto('http://localhost:4173' + path, { waitUntil: 'networkidle' });
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let v = 0; v < H; v += 500) { await page.evaluate(p => window.scrollTo(0, p), v); await page.waitForTimeout(60); }
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1200);
const r = await page.evaluate(() => {
  // every button and link inside the last two sections must be reachable and unique
  const quoteBtns = [...document.querySelectorAll('button')].filter(b => /quote|order in bulk/i.test(b.textContent)).map(b => b.textContent.trim());
  const rows = [...document.querySelectorAll('.catalogue-card dl > div')];
  return {
    hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    quoteBtns, specs: rows.length,
    overlap: rows.filter(x => x.querySelector('dt').getBoundingClientRect().right > x.querySelector('dd').getBoundingClientRect().left + 1).length,
    brokenImgs: [...document.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length,
    footerClosing: !!document.querySelector('footer') && /next corridor/.test(document.querySelector('footer').textContent),
    smallTargets: [...document.querySelectorAll('a,button')].filter(el => { const b = el.getBoundingClientRect(); return b.width > 0 && (b.height < 44 || b.width < 44) && !el.closest('[aria-hidden="true"]'); }).length,
    docH: document.documentElement.scrollHeight,
  };
});
console.log('FINAL', tag, path, JSON.stringify(r), 'problems', JSON.stringify(bad.slice(0,4)));
await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] })).violations.map(v => v.id));
console.log('AXE', tag, path, JSON.stringify(axe));
await browser.close();
