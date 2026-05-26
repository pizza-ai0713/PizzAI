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

  await shot(page, 'v5_desktop_01_landing.png');

  // Logo wordmark colors check
  const wordmarkCheck = await page.evaluate(() => {
    const pizz = document.querySelector('.landing-wordmark .wm-pizz');
    const ai   = document.querySelector('.landing-wordmark .wm-ai');
    const mark = document.querySelector('.landing-wordmark');
    if (!pizz || !ai || !mark) return { error: 'missing nodes' };
    const csPizz = getComputedStyle(pizz);
    const csAi   = getComputedStyle(ai);
    const csMark = getComputedStyle(mark);
    return {
      pizzText: pizz.textContent,
      aiText: ai.textContent,
      pizzBg: csPizz.backgroundImage.includes('gradient') ? 'gradient(green)' : csPizz.color,
      aiBg:   csAi.backgroundImage.includes('gradient')   ? 'gradient(red)'   : csAi.color,
      fontSize: csMark.fontSize,
      fontFamily: csMark.fontFamily,
    };
  });
  console.log('  wordmark:', wordmarkCheck);

  // Scroll to map, test popup centering with different markers (corners + center)
  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'v5_desktop_02_map.png');

  // Open popup on first marker
  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[0]?.click());
  await new Promise(r => setTimeout(r, 1200));
  await shot(page, 'v5_desktop_03_popup_first.png');

  // Check popup is fully inside map bounds (not clipped)
  const popupBounds = await page.evaluate(() => {
    const map  = document.getElementById('leaflet-map').getBoundingClientRect();
    const popup = document.querySelector('.leaflet-popup-content-wrapper')?.getBoundingClientRect();
    if (!popup) return { error: 'no popup' };
    return {
      mapTop: map.top, mapBottom: map.bottom, mapLeft: map.left, mapRight: map.right,
      popTop: popup.top, popBottom: popup.bottom, popLeft: popup.left, popRight: popup.right,
      fullyInside: popup.top >= map.top - 2 && popup.bottom <= map.bottom + 2 && popup.left >= map.left - 2 && popup.right <= map.right + 2,
      topClippedBy: Math.max(0, map.top - popup.top),
      bottomClippedBy: Math.max(0, popup.bottom - map.bottom),
    };
  });
  console.log('  popup-bounds:', popupBounds);

  // Verify Vedi Menu / Recensioni / Confronta buttons present
  const popupBtns = await page.evaluate(() => {
    const popup = document.querySelector('.leaflet-popup-content-wrapper');
    return {
      menu: !!popup?.querySelector('[data-action="menu"]'),
      reviews: !!popup?.querySelector('[data-action="reviews"]'),
      compare: !!popup?.querySelector('[data-action="compare"]'),
    };
  });
  console.log('  popup-buttons:', popupBtns);

  // Click Vedi Menu → modal opens
  await page.evaluate(() => document.querySelector('.leaflet-popup [data-action="menu"]')?.click());
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'v5_desktop_04_menu_modal.png');
  const menuCheck = await page.evaluate(() => {
    const m = document.getElementById('menu-modal');
    return {
      open: !m.hidden,
      itemCount: m.querySelectorAll('.mn-item').length,
      signatureCount: m.querySelectorAll('.mn-item--signature').length,
      caratCount: m.querySelectorAll('.mn-carat li').length,
      hasBookingBtn: !!m.querySelector('.btn-primary[href^="http"]'),
      hasPhoneBtn: !!m.querySelector('.btn-secondary[href^="tel:"]'),
      title: document.getElementById('menu-modal-title').textContent,
    };
  });
  console.log('  menu-modal:', menuCheck);

  // Close modal, open reviews modal → check tone matches quality (Il Moro is 5★)
  await page.evaluate(() => document.querySelector('#menu-modal [data-close-modal]')?.click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => document.querySelector('.leaflet-popup [data-action="reviews"]')?.click());
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v5_desktop_05_reviews_modal.png');
  const reviewCheck = await page.evaluate(() => {
    const m = document.getElementById('reviews-modal');
    const cards = Array.from(m.querySelectorAll('.rv-card'));
    return {
      open: !m.hidden,
      reviewCount: cards.length,
      sampleStars: cards[0]?.querySelector('.rv-stars')?.textContent || '',
      sampleText: cards[0]?.querySelector('.rv-text')?.textContent.substring(0, 80) || '',
      hasEnthusiasticTone: cards.some(c => /eccellent|altissim|miglior|ne è valsa la pena|altis/i.test(c.textContent)),
    };
  });
  console.log('  reviews-modal:', reviewCheck);

  // Close modal, test popup centering at a corner marker
  await page.evaluate(() => document.querySelector('#reviews-modal [data-close-modal]')?.click());
  await page.evaluate(() => document.querySelector('.leaflet-popup-close-button')?.click());
  await new Promise(r => setTimeout(r, 300));
  // Click marker far in the corner (e.g. last one = Hops Rende, Quattromiglia)
  await page.evaluate(() => {
    const markers = document.querySelectorAll('.pizza-marker');
    markers[markers.length - 1]?.click();
  });
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'v5_desktop_06_popup_corner.png');
  const cornerBounds = await page.evaluate(() => {
    const map  = document.getElementById('leaflet-map').getBoundingClientRect();
    const popup = document.querySelector('.leaflet-popup-content-wrapper')?.getBoundingClientRect();
    if (!popup) return { error: 'no popup' };
    return {
      fullyInside: popup.top >= map.top - 2 && popup.bottom <= map.bottom + 2 && popup.left >= map.left - 2 && popup.right <= map.right + 2,
      topClippedBy: Math.max(0, map.top - popup.top),
      bottomClippedBy: Math.max(0, popup.bottom - map.bottom),
    };
  });
  console.log('  corner-popup-bounds:', cornerBounds);

  // Rankings — expand row, verify Vedi Menu present
  await page.evaluate(() => document.querySelector('.leaflet-popup-close-button')?.click());
  await page.evaluate(() => document.getElementById('classifiche').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 600));
  await page.evaluate(() => document.querySelectorAll('.rank-row-clickable')[0].click());
  await new Promise(r => setTimeout(r, 400));
  await shot(page, 'v5_desktop_07_rank_expanded.png');
  const rankActions = await page.evaluate(() => {
    const open = document.querySelector('.rank-row-clickable.is-open');
    return {
      hasMap: !!open?.querySelector('.rd-focus-map'),
      hasMenu: !!open?.querySelector('.rd-menu'),
      hasReviews: !!open?.querySelector('.rd-reviews'),
      hasCompare: !!open?.querySelector('.rd-compare'),
      hasPrenota: !!open?.querySelector('a[href^="tel:"]'),
    };
  });
  console.log('  rank-actions:', rankActions);

  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  // ─────────── MOBILE ───────────
  console.log('\n── MOBILE 390×844 ──');
  ({ browser, page, errors } = await setup({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }));
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));
  await shot(page, 'v5_mobile_01_landing.png');

  await page.evaluate(() => document.getElementById('mappa').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise(r => setTimeout(r, 1500));

  await page.evaluate(() => document.querySelectorAll('.pizza-marker')[0]?.click());
  await new Promise(r => setTimeout(r, 1500));
  await shot(page, 'v5_mobile_02_popup_centered.png');

  // Click Vedi Menu on mobile
  await page.evaluate(() => document.querySelector('.leaflet-popup [data-action="menu"]')?.click());
  await new Promise(r => setTimeout(r, 500));
  await shot(page, 'v5_mobile_03_menu_modal.png');

  if (errors.length) { console.log('  ERRORS:'); errors.forEach(e => console.log('   ', e)); }
  await browser.close();

  console.log('\nDone.');
})().catch(e => { console.error('FAIL:', e.message); process.exit(1); });
