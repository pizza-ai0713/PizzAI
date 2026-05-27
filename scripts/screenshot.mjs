// Puppeteer screenshot loop for PizzAI verification.
// Captures: hero, structured-search use, map popup open, partners, reviews modal.
import puppeteer from 'puppeteer';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve('screenshots');
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

const URL = process.env.URL || 'http://localhost:4321/PizzAI/';
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile',  width: 390,  height: 844 },
];

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    page.on('pageerror', e => console.error(`[${vp.name}] PAGE ERROR`, e.message));
    page.on('console', msg => {
      if (['error', 'warning'].includes(msg.type())) console.log(`[${vp.name} console.${msg.type()}]`, msg.text());
    });

    console.log(`▶ ${vp.name}: opening ${URL}`);
    await page.goto(URL, { waitUntil: 'networkidle2', timeout: 45000 });
    await new Promise(r => setTimeout(r, 1200));

    // 1) Hero (structured search box visible)
    await page.screenshot({ path: `${OUT}/${vp.name}-1-hero.png`, fullPage: false });
    console.log(`  ✓ hero captured`);

    // 2) Full page
    await page.screenshot({ path: `${OUT}/${vp.name}-2-fullpage.png`, fullPage: true });
    console.log(`  ✓ fullpage captured`);

    // 3) Click structured search options: Napoletana + €€ + Q/P 4★
    await page.click('.sb-field[data-field="tipo"] .sb-opt[data-value="Napoletana"]');
    await new Promise(r => setTimeout(r, 200));
    await page.click('.sb-field[data-field="fascia"] .sb-opt[data-value="€€"]');
    await new Promise(r => setTimeout(r, 200));
    await page.click('.sb-field[data-field="qp"] .sb-opt[data-value="4"]');
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: `${OUT}/${vp.name}-3-search-selected.png`, fullPage: false });
    console.log(`  ✓ search-selected captured`);

    // 4) Submit — split-screen results panel should slide in next to map
    await page.click('#sb-submit');
    await new Promise(r => setTimeout(r, 1800)); // wait for slide animation + map invalidate
    // Scroll to map to make the split-screen visible
    await page.evaluate(() => document.getElementById('mappa')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: `${OUT}/${vp.name}-4-search-result-split.png`, fullPage: false });
    console.log(`  ✓ split-screen result captured`);

    // Check split-screen layout: map width should reduce when results panel is shown
    const splitLayout = await page.evaluate(() => {
      const split = document.getElementById('map-split');
      const card = document.getElementById('map-card');
      const panel = document.getElementById('search-results-panel');
      const cardRect = card?.getBoundingClientRect();
      const panelRect = panel?.getBoundingClientRect();
      return {
        hasResults: split?.classList.contains('has-results'),
        cardW: Math.round(cardRect?.width || 0),
        panelW: Math.round(panelRect?.width || 0),
        panelVisible: !panel?.hidden,
        sideBySide: cardRect && panelRect ? Math.abs(cardRect.top - panelRect.top) < 4 : false,
      };
    });
    console.log(`  ▸ split layout:`, splitLayout);

    // 5) Popup
    const popped = await page.evaluate(() => {
      const data = window.PizzAIMap?.data || [];
      const target = data.find(p => p.partner);
      if (target) window.PizzAIMap?.focus(target.name);
      return target?.name || null;
    });
    console.log(`  ▸ focusing popup on: ${popped || '(none)'}`);
    await new Promise(r => setTimeout(r, 1800));
    await page.screenshot({ path: `${OUT}/${vp.name}-5-popup.png`, fullPage: false });
    console.log(`  ✓ popup captured`);

    const popupCheck = await page.evaluate(() => {
      const pop = document.querySelector('.leaflet-popup-content');
      if (!pop) return { ok: false, reason: 'no popup' };
      const r = pop.getBoundingClientRect();
      const el = document.elementFromPoint(r.left + r.width / 2, r.top + 10);
      return {
        ok: !!el?.closest('.leaflet-popup'),
        topElTag: el?.tagName,
        topElClass: el?.className,
      };
    });
    console.log(`  ▸ popup top-of-stack:`, popupCheck);

    // 6) Partners section
    await page.evaluate(() => {
      const el = document.getElementById('partner');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    await new Promise(r => setTimeout(r, 700));
    await page.screenshot({ path: `${OUT}/${vp.name}-6-partners.png`, fullPage: false });
    console.log(`  ✓ partners captured`);

    // 7) Partner detail (a single tall partner card)
    if (vp.name === 'desktop') {
      const card = await page.$('.partner-card');
      if (card) {
        await card.screenshot({ path: `${OUT}/${vp.name}-7-partner-card.png` });
        console.log(`  ✓ partner-card detail captured`);
      }
    }

    // 8) Reviews modal
    await page.evaluate(() => { window.PizzAIReviews?.open('Il Moro'); });
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: `${OUT}/${vp.name}-8-reviews-modal.png`, fullPage: false });
    console.log(`  ✓ reviews-modal captured`);

    await page.close();
  }
  await browser.close();
  console.log('\nAll screenshots saved in:', OUT);
})().catch(err => {
  console.error('FATAL', err);
  process.exit(1);
});
