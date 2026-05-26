const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const SCREENS = path.resolve(__dirname, '..', 'screenshots');
if (!fs.existsSync(SCREENS)) fs.mkdirSync(SCREENS, { recursive: true });

const BASE = 'http://localhost:4321/PizzAI/';

async function setup(viewport) {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport(viewport);
  const errors = [];
  page.on('pageerror', err => errors.push('JS: ' + err.message));
  page.on('response', res => {
    if (res.status() >= 400 && !res.url().includes('favicon')) errors.push(`HTTP ${res.status()} ${res.url()}`);
  });
  return { browser, page, errors };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(SCREENS, name), fullPage: false });
  console.log('  saved', name);
}

(async () => {
  // ─────────── DESKTOP ───────────
  console.log('\n── DESKTOP 1440×900 ──');
  let { browser, page, errors } = await setup({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));

  await shot(page, 'v3_desktop_01_landing.png');

  // Map section
  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'v3_desktop_02_map.png');

  // Switch metric tab → classiche, drag slider, screenshot
  await page.evaluate(() => document.querySelector('.metric-tab[data-metric="classiche"]').click());
  await new Promise(r => setTimeout(r, 400));
  await page.evaluate(() => {
    const s = document.getElementById('metric-slider');
    s.value = '7'; s.dispatchEvent(new Event('input'));
  });
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'v3_desktop_03_metric_classiche.png');

  // Switch to qp
  await page.evaluate(() => document.querySelector('.metric-tab[data-metric="qp"]').click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => { const s = document.getElementById('metric-slider'); s.value = '4'; s.dispatchEvent(new Event('input')); });
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'v3_desktop_04_metric_qp.png');

  // Reset
  await page.evaluate(() => document.getElementById('reset-filters').click());
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v3_desktop_05_after_reset.png');
  const resetState = await page.evaluate(() => ({
    metric: document.querySelector('.metric-tab.metric-tab-active').dataset.metric,
    slider: document.getElementById('metric-slider').value,
    label:  document.getElementById('metric-label').textContent,
    chip:   document.querySelector('.chip.chip-active').dataset.filter,
    search: document.getElementById('map-search-input').value,
  }));
  console.log('  reset-state:', resetState);

  // Open popup, check z-index
  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[0]?.click());
  await new Promise(r => setTimeout(r, 1000));
  await shot(page, 'v3_desktop_06_popup.png');
  const overlap = await page.evaluate(() => {
    const o = document.querySelector('.map-overlay');
    const p = document.querySelector('.leaflet-popup-content-wrapper');
    if (!o || !p) return { hasPopup: !!p };
    const ob = o.getBoundingClientRect(), pb = p.getBoundingClientRect();
    return {
      intersect: !(pb.right < ob.left || pb.left > ob.right || pb.bottom < ob.top || pb.top > ob.bottom),
      popupZ: getComputedStyle(document.querySelector('.leaflet-popup-pane')).zIndex,
      overlayZ: getComputedStyle(o).zIndex,
      hasDirections: !!p.querySelector('.pp-cta--ghost'),
      hasPrenota: !!p.querySelector('.pp-cta--primary'),
      hasAddress: !!p.querySelector('.pp-addr'),
    };
  });
  console.log('  popup-checks:', overlap);

  // Close popup, scroll to classifiche
  await page.evaluate(() => document.querySelector('.leaflet-popup-close-button')?.click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => document.getElementById('classifiche').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 600));
  await shot(page, 'v3_desktop_07_rankings_qp.png');

  // Switch to "In evidenza"
  await page.evaluate(() => document.querySelector('.rtab[data-tab="evidenza"]').click());
  await new Promise(r => setTimeout(r, 300));
  await shot(page, 'v3_desktop_08_rankings_evidenza.png');

  // Click first row to expand
  await page.evaluate(() => {
    const row = document.querySelectorAll('#panel-evidenza .rank-row-clickable')[0];
    row.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await shot(page, 'v3_desktop_09_rank_expanded.png');
  const rankCheck = await page.evaluate(() => {
    const open = document.querySelector('.rank-row-clickable.is-open');
    return {
      isOpen: !!open,
      hasMargherita: !!open?.querySelector('.rd-stat'),
      hasMapBtn: !!open?.querySelector('.rd-focus-map'),
    };
  });
  console.log('  rank-detail:', rankCheck);

  // Reviews
  await page.evaluate(() => document.getElementById('recensioni').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v3_desktop_10_reviews.png');

  // Chi siamo
  await page.goto(BASE + 'chi-siamo', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 800));
  await shot(page, 'v3_desktop_11_chisiamo.png');
  const chiText = await page.$eval('.chi-siamo-story p', el => el.textContent.trim().substring(0, 110));
  console.log('  chi-siamo-first-p:', chiText);
  const hasFrustrazione = await page.evaluate(() => document.querySelector('.chi-siamo-story').textContent.toLowerCase().includes('frustrazione'));
  console.log('  has-frustrazione:', hasFrustrazione);
  const hasAccordi = await page.evaluate(() => document.querySelector('.chi-siamo-story').textContent.toLowerCase().includes('accordo commerciale') || document.querySelector('.chi-siamo-story').textContent.toLowerCase().includes('nessun accordo'));
  console.log('  has-accordi-commerciali:', hasAccordi);

  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  // ─────────── TABLET ───────────
  console.log('\n── TABLET 820×1180 ──');
  ({ browser, page, errors } = await setup({ width: 820, height: 1180, deviceScaleFactor: 1 }));
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));
  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1200));
  await shot(page, 'v3_tablet_01_map.png');
  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[0]?.click());
  await new Promise(r => setTimeout(r, 1000));
  await shot(page, 'v3_tablet_02_popup.png');
  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  // ─────────── MOBILE ───────────
  console.log('\n── MOBILE 390×844 ──');
  ({ browser, page, errors } = await setup({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }));
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));
  await shot(page, 'v3_mobile_01_landing.png');

  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'v3_mobile_02_map.png');

  // Expand overlay, switch metric
  await page.evaluate(() => document.getElementById('overlay-toggle').click());
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'v3_mobile_03_overlay.png');
  await page.evaluate(() => document.querySelector('.metric-tab[data-metric="qp"]').click());
  await new Promise(r => setTimeout(r, 300));
  await shot(page, 'v3_mobile_04_metric_qp.png');

  // Collapse + popup
  await page.evaluate(() => document.getElementById('overlay-toggle').click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[0]?.click());
  await new Promise(r => setTimeout(r, 1000));
  await shot(page, 'v3_mobile_05_popup.png');

  // Rankings
  await page.evaluate(() => document.querySelector('.leaflet-popup-close-button')?.click());
  await page.evaluate(() => document.getElementById('classifiche').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 500));
  await page.evaluate(() => document.querySelector('.rtab[data-tab="evidenza"]').click());
  await new Promise(r => setTimeout(r, 300));
  await shot(page, 'v3_mobile_06_rankings_evidenza.png');
  await page.evaluate(() => document.querySelectorAll('#panel-evidenza .rank-row-clickable')[0].click());
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'v3_mobile_07_rank_expanded.png');

  // Reviews
  await page.evaluate(() => document.getElementById('recensioni').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v3_mobile_08_reviews.png');

  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  console.log('\nDone.');
})().catch(e => { console.error('FAIL:', e.message); process.exit(1); });
