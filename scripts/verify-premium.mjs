// Verify premium pizzeria flow:
//   · Partner card has NO cover, NO crest, NO image
//   · Partner pins on the map are visually distinct (gold star + halo)
//   · Clicking a partner pin opens the premium modal (NOT the standard popup)
//   · Modal renders the "Perché sceglierci" block prominently with signatures
//   · Z-index: partner pin sits above any standard pin in its neighborhood
import puppeteer from 'puppeteer';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve('screenshots-premium');
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

const URL = process.env.URL || 'http://localhost:4321/PizzAI/';
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile',  width: 390,  height: 844 },
];

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const summary = {};

  for (const vp of VIEWPORTS) {
    summary[vp.name] = {};
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    page.on('pageerror', e => console.error(`[${vp.name}] PAGE ERROR`, e.message));
    page.on('console', msg => {
      if (msg.type() === 'error') console.log(`[${vp.name} console.error]`, msg.text());
    });

    console.log(`▶ ${vp.name}: opening ${URL}`);
    await page.goto(URL, { waitUntil: 'networkidle2', timeout: 45000 });
    await new Promise(r => setTimeout(r, 1500));

    // ── (A) Scroll to map, count partner markers + screenshot ──
    await page.evaluate(() => document.getElementById('mappa')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: `${OUT}/${vp.name}-A-map-with-premium-pins.png`, fullPage: false });

    const mapCheck = await page.evaluate(() => {
      const partnerEls = Array.from(document.querySelectorAll('.pizza-marker-partner'));
      const standardEls = Array.from(document.querySelectorAll('.pizza-marker:not(.pizza-marker-partner)'));
      const partnerSample = partnerEls[0];
      const rect = partnerSample?.getBoundingClientRect();
      const computed = partnerSample ? getComputedStyle(partnerSample.querySelector('.partner-marker-core') || partnerSample) : null;
      return {
        partners: partnerEls.length,
        standard: standardEls.length,
        partnerSize: rect ? { w: Math.round(rect.width), h: Math.round(rect.height) } : null,
        partnerCoreBg: computed?.backgroundImage,
        partnerHasPulse: !!partnerSample?.querySelector('.partner-marker-pulse'),
        partnerLeafletZ: partnerSample?.style.zIndex || null,
      };
    });
    summary[vp.name].markers = mapCheck;
    console.log(`  ▸ markers:`, mapCheck);

    // ── (B) Click a partner pin → premium modal opens, standard popup does NOT ──
    const beforeClick = await page.evaluate(() => ({
      modalHidden: document.getElementById('partner-modal').hidden,
      popupCount: document.querySelectorAll('.leaflet-popup').length,
    }));
    console.log(`  ▸ before click:`, beforeClick);

    // Trigger by name (deterministic across viewports)
    const opened = await page.evaluate(() => {
      const target = (window.PizzAIMap?.data || []).find(p => p.partner);
      if (!target) return null;
      window.PizzAIMap?.focus(target.name);
      return target.name;
    });
    console.log(`  ▸ focusing partner:`, opened);
    await new Promise(r => setTimeout(r, 1500));

    const afterClick = await page.evaluate(() => {
      const modal = document.getElementById('partner-modal');
      const popup = document.querySelector('.leaflet-popup');
      const name  = document.getElementById('pmod-name')?.textContent;
      const loc   = document.getElementById('pmod-loc')?.textContent;
      const why   = document.getElementById('pmod-why-text')?.textContent;
      const sigs  = document.querySelectorAll('#pmod-signatures .pmod-sig').length;
      const statsCount = document.querySelectorAll('#pmod-stats .pmod-stat').length;
      const actionCount = document.querySelectorAll('#pmod-actions .btn').length;
      const modalRect = modal?.querySelector('.modal-premium')?.getBoundingClientRect();
      return {
        modalVisible: !modal?.hidden,
        standardPopupShown: !!popup,
        name, loc,
        whyLen: (why || '').length,
        signatures: sigs,
        stats: statsCount,
        actions: actionCount,
        modalRect: modalRect ? { w: Math.round(modalRect.width), h: Math.round(modalRect.height), top: Math.round(modalRect.top) } : null,
      };
    });
    summary[vp.name].premiumModal = afterClick;
    console.log(`  ▸ after click:`, afterClick);

    await page.screenshot({ path: `${OUT}/${vp.name}-B-premium-modal-open.png`, fullPage: false });

    // Close and assert standard popup still works on non-partner pin
    await page.evaluate(() => { document.getElementById('partner-modal').hidden = true; });
    await new Promise(r => setTimeout(r, 300));

    const standardCheck = await page.evaluate(() => {
      const target = (window.PizzAIMap?.data || []).find(p => !p.partner);
      if (!target) return null;
      window.PizzAIMap?.focus(target.name);
      return target.name;
    });
    console.log(`  ▸ focusing standard pizzeria:`, standardCheck);
    await new Promise(r => setTimeout(r, 1700));
    const popupAfter = await page.evaluate(() => ({
      modalHidden: document.getElementById('partner-modal').hidden,
      popupShown: !!document.querySelector('.leaflet-popup'),
      popupName: document.querySelector('.leaflet-popup .pp-name')?.textContent,
    }));
    summary[vp.name].standardPopupCheck = popupAfter;
    console.log(`  ▸ standard pin behavior:`, popupAfter);
    await page.screenshot({ path: `${OUT}/${vp.name}-C-standard-popup.png`, fullPage: false });

    // ── (D) Partner card has no cover ──
    await page.evaluate(() => document.getElementById('partner')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await new Promise(r => setTimeout(r, 700));
    await page.screenshot({ path: `${OUT}/${vp.name}-D-partners-no-cover.png`, fullPage: false });
    const cardCheck = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.partner-card')).slice(0, 3);
      return cards.map(c => ({
        name: c.dataset.name,
        hasCover: !!c.querySelector('.partner-cover'),
        hasCrest: !!c.querySelector('.partner-crest'),
        hasImage: !!c.querySelector('.partner-image'),
        hasVerifiedPill: !!c.querySelector('.partner-verified'),
        firstChildTag: c.firstElementChild?.tagName + '.' + c.firstElementChild?.className,
      }));
    });
    summary[vp.name].partnerCards = cardCheck;
    console.log(`  ▸ cards:`, cardCheck);

    if (vp.name === 'desktop') {
      const card = await page.$('.partner-card');
      if (card) await card.screenshot({ path: `${OUT}/${vp.name}-E-partner-card-detail.png` });
    }

    await page.close();
  }

  await browser.close();
  console.log('\n=== SUMMARY ===');
  console.log(JSON.stringify(summary, null, 2));
  console.log('\nScreenshots saved in:', OUT);
})().catch(err => {
  console.error('FATAL', err);
  process.exit(1);
});
