const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const SCREENS = path.resolve(__dirname, '..', 'screenshots');
if (!fs.existsSync(SCREENS)) fs.mkdirSync(SCREENS, { recursive: true });

const BASE = 'http://localhost:4321/PizzAI/';

async function setup(viewport) {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page    = await browser.newPage();
  await page.setViewport(viewport);
  const errors = [];
  page.on('pageerror', err => errors.push('JS: ' + err.message));
  page.on('response',  res => {
    if (res.status() >= 400 && !res.url().includes('favicon')) errors.push(`HTTP ${res.status()} ${res.url()}`);
  });
  return { browser, page, errors };
}

async function shot(page, name) {
  const fp = path.join(SCREENS, name);
  await page.screenshot({ path: fp, fullPage: false });
  console.log('  saved', name);
}

async function checkOverlap(page, label) {
  const r = await page.evaluate(() => {
    const overlay = document.querySelector('.map-overlay');
    const popup   = document.querySelector('.leaflet-popup-content-wrapper');
    if (!overlay || !popup) return { hasPopup: !!popup, hasOverlay: !!overlay };
    const ob = overlay.getBoundingClientRect();
    const pb = popup.getBoundingClientRect();
    const intersect = !(pb.right < ob.left || pb.left > ob.right || pb.bottom < ob.top || pb.top > ob.bottom);
    const popupZ   = parseInt(getComputedStyle(document.querySelector('.leaflet-popup-pane')).zIndex, 10);
    const overlayZ = parseInt(getComputedStyle(overlay).zIndex, 10);
    return { intersect, popupZ, overlayZ, overlayCollapsed: overlay.classList.contains('is-collapsed') };
  });
  console.log(`  [${label}] overlap-check:`, r);
  return r;
}

(async () => {
  // ─────────── DESKTOP ───────────
  console.log('\n── DESKTOP 1440×900 ──');
  let { browser, page, errors } = await setup({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500)); // tiles load

  await shot(page, 'desktop_01_landing.png');

  // Scroll to map
  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'desktop_02_map.png');

  // Open a popup (click a marker) — pick one near top-left of viewport to ensure overlay overlap potential
  await page.evaluate(() => {
    const markers = document.querySelectorAll('.pizza-marker');
    if (!markers.length) return;
    // Pick the first marker for predictable click
    const m = markers[0];
    m.click();
  });
  await new Promise(r => setTimeout(r, 1200));
  await shot(page, 'desktop_03_popup_open.png');
  const overlapDesk = await checkOverlap(page, 'desktop');

  // Test reset
  await page.evaluate(() => {
    document.getElementById('slider-price').value = '5';
    document.getElementById('slider-price').dispatchEvent(new Event('input'));
    document.getElementById('slider-qp').value = '3';
    document.getElementById('slider-qp').dispatchEvent(new Event('input'));
    document.querySelector('.chip[data-filter="rende"]').click();
  });
  await new Promise(r => setTimeout(r, 600));
  await shot(page, 'desktop_04_filters_applied.png');
  await page.evaluate(() => document.getElementById('reset-filters').click());
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'desktop_05_after_reset.png');
  const resetState = await page.evaluate(() => ({
    price:   document.getElementById('slider-price').value,
    qp:      document.getElementById('slider-qp').value,
    search:  document.getElementById('map-search-input').value,
    chip:    document.querySelector('.chip.chip-active').dataset.filter,
  }));
  console.log('  reset-state:', resetState);

  // Chi siamo (methodology)
  await page.goto(BASE + 'chi-siamo', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 800));
  await shot(page, 'desktop_06_chisiamo.png');
  await page.evaluate(() => document.getElementById('metodologia').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'desktop_07_methodology.png');

  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  // ─────────── TABLET ───────────
  console.log('\n── TABLET 820×1180 (iPad) ──');
  ({ browser, page, errors } = await setup({ width: 820, height: 1180, deviceScaleFactor: 1 }));
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));
  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1200));
  await shot(page, 'tablet_01_map.png');
  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[0]?.click());
  await new Promise(r => setTimeout(r, 1000));
  await shot(page, 'tablet_02_popup.png');
  await checkOverlap(page, 'tablet');
  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  // ─────────── MOBILE ───────────
  console.log('\n── MOBILE 390×844 (iPhone 14) ──');
  ({ browser, page, errors } = await setup({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }));
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));
  await shot(page, 'mobile_01_landing.png');
  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'mobile_02_map_collapsed.png');
  // Expand overlay
  await page.evaluate(() => document.getElementById('overlay-toggle').click());
  await new Promise(r => setTimeout(r, 600));
  await shot(page, 'mobile_03_overlay_expanded.png');
  // Collapse and open a popup
  await page.evaluate(() => document.getElementById('overlay-toggle').click());
  await new Promise(r => setTimeout(r, 400));
  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[0]?.click());
  await new Promise(r => setTimeout(r, 1000));
  await shot(page, 'mobile_04_popup.png');
  await checkOverlap(page, 'mobile');
  await page.goto(BASE + 'chi-siamo', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 700));
  await page.evaluate(() => document.getElementById('metodologia').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'mobile_05_methodology.png');
  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  console.log('\nDone.');
})().catch(e => { console.error('FAIL:', e.message); process.exit(1); });
