import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
const [w,h,tag,y,path] = [Number(process.argv[2]),Number(process.argv[3]),process.argv[4],Number(process.argv[5]),process.argv[6]||'/'];
const browser = await pwChromium.launch({ executablePath: await sparticuz.executablePath(), args: [...sparticuz.args,'--no-sandbox','--disable-dev-shm-usage','--disable-gpu'], headless: true });
const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w<500, hasTouch: w<500, deviceScaleFactor: 2 });
await page.goto('http://localhost:4173' + path, { waitUntil: 'networkidle' });
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let v = 0; v < H; v += 400) { await page.evaluate(p => window.scrollTo(0, p), v); await page.waitForTimeout(50); }
await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(1800);
await page.screenshot({ path: `/tmp/shots/v-${tag}.png` });
console.log('shot', tag);
await browser.close();
