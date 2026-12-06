const puppeteer = require('puppeteer-core');
const fs = require('fs');
const BASE = process.env.BASE || 'http://127.0.0.1:3100';
const OUT = process.env.OUT || '/downloads/shots';
const W = parseInt(process.env.W || '1440', 10);
const H = parseInt(process.env.H || '1000', 10);
const routes = (process.env.ROUTES || '/,risk,interventions,advisor,admin,attendance,quizzes,login').split(',');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--hide-scrollbars'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  for (const r of routes) {
    const path = r.startsWith('/') ? r : '/' + r;
    const url = BASE + path;
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise(res => setTimeout(res, 2200));
    const name = (path === '/' ? 'home' : path.replace(/\//g, '')) + '-' + W + '.png';
    await page.screenshot({ path: `${OUT}/${name}`, fullPage: true });
    console.log('shot', name, await page.evaluate(() => document.documentElement.dataset.theme));
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
