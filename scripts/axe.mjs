import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
import fs from 'node:fs';
const axe = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const browser = await pwChromium.launch({ executablePath: await sparticuz.executablePath(), args: [...sparticuz.args,'--no-sandbox','--disable-dev-shm-usage','--disable-gpu'], headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
// reveal everything so hidden elements aren't skipped
for (const id of ['divisions','products','anatomy','projects']) {
  await page.evaluate((s) => document.querySelector('#'+s).scrollIntoView(), id);
  await page.waitForTimeout(700);
}
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(600);
await page.addScriptTag({ content: axe });
const r = await page.evaluate(async () => {
  const res = await window.axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice'] });
  return res.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help.slice(0,80), sample: v.nodes[0]?.html.slice(0,100) }));
});
console.log(JSON.stringify(r, null, 2));
await browser.close();
