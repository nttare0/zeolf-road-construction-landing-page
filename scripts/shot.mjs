import { chromium as pwChromium } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
import fs from 'node:fs';

const exe = await sparticuz.executablePath();
const browser = await pwChromium.launch({
  executablePath: exe,
  args: [...sparticuz.args, '--no-sandbox', '--disable-dev-shm-usage'],
  headless: true,
});

const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message.slice(0, 200)));

const url = process.argv[2] || 'https://zeolf-test-road.vercel.app/';
await page.goto(url + '?cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(1800);

const metrics = await page.evaluate(() => ({
  title: document.title,
  reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  docHeight: document.documentElement.scrollHeight,
  vh: window.innerHeight,
  h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()).join(' | ').slice(0, 90),
  sections: [...document.querySelectorAll('section[id]')].map((s) => ({
    id: s.id,
    top: Math.round(s.getBoundingClientRect().top + window.scrollY),
    h: Math.round(s.getBoundingClientRect().height),
  })),
  hiddenOnLoad: [...document.querySelectorAll('section[id] h2')].map((h) => ({
    text: h.textContent.trim().slice(0, 24),
    opacity: getComputedStyle(h).opacity,
  })),
}));

fs.mkdirSync('/tmp/shots', { recursive: true });
const shots = [];
for (const [name, sel] of [['01-hero', '#top'], ['02-divisions', '#divisions'], ['03-products', '#products'], ['04-anatomy', '#anatomy'], ['05-projects', '#projects']]) {
  await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ behavior: 'instant', block: 'start' }), sel);
  await page.waitForTimeout(1100);
  await page.screenshot({ path: `/tmp/shots/${name}.png` });
  shots.push(name);
}
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(900);
await page.screenshot({ path: '/tmp/shots/06-footer.png' });

console.log(JSON.stringify({ metrics, errors: errors.slice(0, 8), shots }, null, 2));
await browser.close();
