import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
const browser = await pwChromium.launch({ executablePath: await sparticuz.executablePath(), args: [...sparticuz.args,'--no-sandbox','--disable-dev-shm-usage','--disable-gpu'], headless: true });
const cases = [['/nope',390,844]];
for (const [path,w,h] of cases) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w<500, hasTouch: w<500 });
  page.on('pageerror', e => console.log('JSERR', path, e.message.slice(0,60)));
  await page.goto('http://localhost:4173' + path, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const out = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] });
    return { axe: r.violations.map(v=>v.id + ':' + v.nodes.map(n=>n.target.join(' ')).join('|').slice(0,80)) };
  });
  console.log('CASE', path, w, JSON.stringify(out));
  await page.close();
}
await browser.close();
