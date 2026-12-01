import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
const browser = await pwChromium.launch({ executablePath: await sparticuz.executablePath(), args: [...sparticuz.args,'--no-sandbox','--disable-dev-shm-usage','--disable-gpu'], headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const r = await page.evaluate(() => {
  const a = [...document.querySelectorAll('footer a')].find(x => x.textContent.trim() === 'Material Testing');
  const box = a.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const probe = (dy) => document.elementFromPoint(cx, box.top + dy)?.closest('a') === a;
  const rects = [...a.getClientRects()].map(r => Math.round(r.height));
  // how far above/below the text still hits this link
  let up = 0, down = 0;
  for (let d = 1; d < 30; d++) { if (probe(-d)) up = d; else break; }
  for (let d = 1; d < 30; d++) { if (probe(box.height + d)) down = d; else break; }
  const next = a.closest('li').nextElementSibling?.querySelector('a')?.getBoundingClientRect();
  const gap = next ? Math.round(next.top - box.bottom) : null;
  return { textH: Math.round(box.height), hitAbove: up, hitBelow: down, hitTotal: Math.round(box.height) + up + down, gapToNext: gap };
});
console.log('HIT', JSON.stringify(r));

const nav = await page.evaluate(() => {
  const a = [...document.querySelectorAll('header nav a')].find(x => x.textContent.trim() === 'Projects');
  const b = a.getBoundingClientRect();
  return { h: Math.round(b.height), top: Math.round(b.top) };
});
console.log('NAVLINK', JSON.stringify(nav));
await browser.close();
