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

  await shot(page, 'v4_desktop_01_landing.png');

  // Total count check
  const count = await page.evaluate(() => {
    const el = document.getElementById('pizzerie-data');
    return el ? JSON.parse(el.dataset.json).length : 0;
  });
  console.log('  pizzerie-count:', count);

  // Map section
  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'v4_desktop_02_map.png');

  // Open Filtri panel
  await page.evaluate(() => document.getElementById('filter-trigger').click());
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v4_desktop_03_filter_panel.png');

  // Click two fchips (Rende city + Napoletana type)
  await page.evaluate(() => {
    const cityChips = document.querySelectorAll('.filter-chips[data-group="city"] .fchip');
    const rende = Array.from(cityChips).find(c => c.dataset.filterValue === 'Rende');
    rende?.click();
    const typeChips = document.querySelectorAll('.filter-chips[data-group="tipo"] .fchip');
    const nap = Array.from(typeChips).find(c => c.dataset.filterValue === 'Napoletana');
    nap?.click();
  });
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v4_desktop_04_filter_active.png');
  const fState = await page.evaluate(() => ({
    counter: document.getElementById('filter-counter').textContent,
    counterHidden: document.getElementById('filter-counter').hidden,
    inlineResult: document.getElementById('filter-result-inline').textContent,
  }));
  console.log('  filter-state:', fState);

  // Apply (closes panel)
  await page.evaluate(() => document.getElementById('filter-panel-apply').click());
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v4_desktop_05_after_apply.png');

  // Reset all
  await page.evaluate(() => document.getElementById('reset-filters').click());
  await new Promise(r => setTimeout(r, 400));

  // Open popup
  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[0]?.click());
  await new Promise(r => setTimeout(r, 1000));
  await shot(page, 'v4_desktop_06_popup.png');
  const popupCheck = await page.evaluate(() => {
    const popup = document.querySelector('.leaflet-popup-content-wrapper');
    const overlayDimmed = document.getElementById('map-card').classList.contains('popup-open');
    return {
      hasPopup: !!popup,
      hasReviewsBtn: !!popup?.querySelector('[data-action="reviews"]'),
      hasCompareBtn: !!popup?.querySelector('[data-action="compare"]'),
      hasIndicazioni: !!popup?.querySelector('.pp-cta--ghost'),
      hasPrenota: !!popup?.querySelector('.pp-cta--primary'),
      overlayDimmed,
      popupZ: getComputedStyle(document.querySelector('.leaflet-popup-pane')).zIndex,
      overlayZ: getComputedStyle(document.getElementById('map-overlay')).zIndex,
    };
  });
  console.log('  popup-check:', popupCheck);

  // Click "Leggi recensioni"
  await page.evaluate(() => document.querySelector('.leaflet-popup [data-action="reviews"]')?.click());
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'v4_desktop_07_reviews_modal.png');
  const rvCheck = await page.evaluate(() => {
    const m = document.getElementById('reviews-modal');
    return {
      open: !m.hidden,
      reviewCount: m.querySelectorAll('.rv-card').length,
      title: document.getElementById('reviews-modal-title').textContent,
    };
  });
  console.log('  reviews-modal:', rvCheck);

  // Close modal
  await page.evaluate(() => document.querySelector('#reviews-modal [data-close-modal]')?.click());
  await new Promise(r => setTimeout(r, 300));

  // Click "Confronta" → adds to CompareBar
  await page.evaluate(() => document.querySelector('.leaflet-popup [data-action="compare"]')?.click());
  await new Promise(r => setTimeout(r, 300));
  await shot(page, 'v4_desktop_08_compare_one.png');

  // Close popup, open another, click compare
  await page.evaluate(() => document.querySelector('.leaflet-popup-close-button')?.click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[3]?.click());
  await new Promise(r => setTimeout(r, 800));
  await page.evaluate(() => document.querySelector('.leaflet-popup [data-action="compare"]')?.click());
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v4_desktop_09_compare_two.png');
  const cmpState = await page.evaluate(() => ({
    barVisible: !document.getElementById('cmp-bar').hidden,
    goEnabled: !document.getElementById('cmp-go').disabled,
    slot0: document.querySelector('[data-slot="0"] .cmp-slot-name')?.textContent || '',
    slot1: document.querySelector('[data-slot="1"] .cmp-slot-name')?.textContent || '',
  }));
  console.log('  compare-bar:', cmpState);

  // Click Confronta → modal opens
  await page.evaluate(() => document.getElementById('cmp-go').click());
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'v4_desktop_10_compare_modal.png');
  const cmpModal = await page.evaluate(() => {
    const m = document.getElementById('compare-modal');
    return {
      open: !m.hidden,
      rows: m.querySelectorAll('.cmp-row').length,
      winners: m.querySelectorAll('.cmp-cell.is-winner').length,
      title: document.getElementById('compare-modal-title').textContent,
    };
  });
  console.log('  compare-modal:', cmpModal);

  // Close compare modal + bar
  await page.evaluate(() => document.querySelector('#compare-modal [data-close-modal]')?.click());
  await page.evaluate(() => document.getElementById('cmp-clear').click());
  await new Promise(r => setTimeout(r, 300));

  // Rankings
  await page.evaluate(() => document.querySelector('.leaflet-popup-close-button')?.click());
  await page.evaluate(() => document.getElementById('classifiche').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'v4_desktop_11_rankings.png');

  // Expand a row → check actions exist
  await page.evaluate(() => document.querySelectorAll('.rank-row-clickable')[0].click());
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v4_desktop_12_rank_expanded.png');
  const rankCheck = await page.evaluate(() => {
    const open = document.querySelector('.rank-row-clickable.is-open');
    return {
      isOpen: !!open,
      hasMap: !!open?.querySelector('.rd-focus-map'),
      hasReviews: !!open?.querySelector('.rd-reviews'),
      hasCompare: !!open?.querySelector('.rd-compare'),
      hasPrenota: !!open?.querySelector('.btn-primary[href^="tel:"]'),
    };
  });
  console.log('  rank-actions:', rankCheck);

  // Chi siamo
  await page.goto(BASE + 'chi-siamo', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 800));
  await shot(page, 'v4_desktop_13_chisiamo.png');
  const chi = await page.evaluate(() => ({
    h1: document.querySelector('.chipage-h1')?.textContent.trim(),
    hasScalabile: document.body.textContent.toLowerCase().includes('scalabile'),
    hasMilanoRomaNapoli: /milano|roma|napoli/i.test(document.body.textContent),
    hasFrustrazione: /frustrazione/i.test(document.body.textContent),
    hasAccordi: /accordi commercia|nessun accordo/i.test(document.body.textContent),
  }));
  console.log('  chi-siamo:', chi);

  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  // ─────────── MOBILE ───────────
  console.log('\n── MOBILE 390×844 ──');
  ({ browser, page, errors } = await setup({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }));
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));
  await shot(page, 'v4_mobile_01_landing.png');

  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'v4_mobile_02_map.png');

  // Open popup
  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[0]?.click());
  await new Promise(r => setTimeout(r, 1000));
  await shot(page, 'v4_mobile_03_popup.png');

  // Compare add
  await page.evaluate(() => document.querySelector('.leaflet-popup [data-action="compare"]')?.click());
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v4_mobile_04_compare_bar.png');

  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  console.log('\nDone.');
})().catch(e => { console.error('FAIL:', e.message); process.exit(1); });
