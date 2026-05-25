const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });

  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', res => {
    if (res.status() >= 400 && !res.url().includes('favicon')) errors.push(`HTTP ${res.status()} - ${res.url()}`);
  });

  await page.goto('http://localhost:4321', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3500));

  await page.screenshot({ path: 'screenshots/hero_pizza_v2.png', fullPage: false });
  await page.screenshot({ path: 'screenshots/full_page_v2.png', fullPage: true });

  const bg  = await page.$eval('body', el => window.getComputedStyle(el).backgroundColor);
  const map = await page.$eval('#leaflet-map', el => el.classList.contains('leaflet-container'));
  const h1  = await page.$eval('h1', el => el.textContent.trim().substring(0, 50));

  console.log('BG:', bg);
  console.log('Map init:', map);
  console.log('H1:', h1);
  if (errors.length) { console.log('ERRORS:'); errors.forEach(e => console.log(' ', e)); }
  else console.log('No critical errors.');

  await browser.close();
  console.log('Screenshots saved.');
})().catch(e => { console.error(e.message); process.exit(1); });
