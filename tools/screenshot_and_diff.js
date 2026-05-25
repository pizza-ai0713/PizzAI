const fs = require('fs');
const path = require('path');
const PNG = require('pngjs').PNG;
const pixelmatch = require('pixelmatch');
const puppeteer = require('puppeteer');

const REF = path.resolve(__dirname, '../brand_assets/guinndex.ai_.png');
const OUT_DIR = path.resolve(__dirname, '../screenshots');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const URLS = ['http://localhost:4321', 'http://localhost:3000', 'http://localhost:5173'];

async function waitForServer(url, timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const res = await fetch(url, { method: 'GET' });
      if (res.ok) return true;
    } catch (e) {}
    await new Promise(r => setTimeout(r, 1000));
  }
  return false;
}

async function run() {
  let targetUrl = null;
  for (const u of URLS) {
    try {
      const ok = await waitForServer(u, 8000);
      if (ok) { targetUrl = u; break; }
    } catch (e) {}
  }
  if (!targetUrl) {
    console.error('Server not reachable on known ports');
    process.exit(2);
  }

  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 30000 });
  const outCurrent = path.join(OUT_DIR, 'current.png');
  await page.screenshot({ path: outCurrent, fullPage: true });
  console.log('Saved screenshot to', outCurrent);

  if (!fs.existsSync(REF)) {
    console.error('Reference image not found at', REF);
    await browser.close();
    process.exit(3);
  }

  const img1 = PNG.sync.read(fs.readFileSync(REF));
  const img2 = PNG.sync.read(fs.readFileSync(outCurrent));

  const width = Math.max(img1.width, img2.width);
  const height = Math.max(img1.height, img2.height);
  const img1Resized = new PNG({ width, height });
  const img2Resized = new PNG({ width, height });
  PNG.bitblt(img1, img1Resized, 0, 0, img1.width, img1.height, 0, 0);
  PNG.bitblt(img2, img2Resized, 0, 0, img2.width, img2.height, 0, 0);

  const diff = new PNG({ width, height });
  const mismatched = pixelmatch(img1Resized.data, img2Resized.data, diff.data, width, height, { threshold: 0.16 });
  const total = width * height;
  const pct = (mismatched / total) * 100;
  const diffPath = path.join(OUT_DIR, 'diff.png');
  fs.writeFileSync(diffPath, PNG.sync.write(diff));
  console.log(`Diff saved to ${diffPath}. Mismatch: ${mismatched}/${total} (${pct.toFixed(2)}%)`);

  await browser.close();
  process.exit(pct <= 2 ? 0 : 4);
}

run().catch(err => { console.error(err); process.exit(1); });
