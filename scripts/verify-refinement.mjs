// Targeted verification for the latest PizzAI refinement:
//  · Margherita chip in the Tipo di pizza filter
//  · No "57 pizzerie" total counter in the hero tagline
//  · Partner card cover with elegant SVG icon (no monogram letter)
//  · Partner card without the "Fonte:" line
//  · Floating "Ritorna alla mia posizione" map button + pulsing blue user pin
import puppeteer from 'puppeteer';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve('screenshots-refinement');
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

const URL = process.env.URL || 'http://localhost:4321/PizzAI/';
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile',  width: 390,  height: 844 },
];
// Simulated user position near Cosenza centro so the marker lands inside the visible map
const USER_POS = { latitude: 39.2985, longitude: 16.2535 };

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const summary = {};

  for (const vp of VIEWPORTS) {
    summary[vp.name] = {};
    const context = browser.defaultBrowserContext();
    await context.overridePermissions(URL, ['geolocation']);

    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    await page.setGeolocation(USER_POS);
    page.on('pageerror', e => console.error(`[${vp.name}] PAGE ERROR`, e.message));

    console.log(`▶ ${vp.name}: opening ${URL}`);
    await page.goto(URL, { waitUntil: 'networkidle2', timeout: 45000 });
    await new Promise(r => setTimeout(r, 1500));

    // ── (A) Hero — Margherita chip + no 57 counter ──
    await page.screenshot({ path: `${OUT}/${vp.name}-A-hero.png`, fullPage: false });
    const heroCheck = await page.evaluate(() => {
      const chips = Array.from(document.querySelectorAll('.sb-field[data-field="tipo"] .sb-opt')).map(b => b.textContent.trim());
      const tagline = document.querySelector('.search-hero-tagline')?.textContent.trim() || '';
      return { chips, tagline, has57: /\b57\b/.test(tagline) };
    });
    summary[vp.name].hero = heroCheck;
    console.log(`  ▸ tipo chips:`, heroCheck.chips);
    console.log(`  ▸ tagline:`, JSON.stringify(heroCheck.tagline), '— has57:', heroCheck.has57);

    // ── (B) Locate button position ──
    await page.evaluate(() => document.getElementById('mappa')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await new Promise(r => setTimeout(r, 700));
    await page.screenshot({ path: `${OUT}/${vp.name}-B-map-with-locate-btn.png`, fullPage: false });
    const btnGeom = await page.evaluate(() => {
      const card = document.getElementById('map-card');
      const btn  = document.getElementById('map-locate-btn');
      if (!card || !btn) return null;
      const cr = card.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      const insideCard =
        br.left >= cr.left - 2 && br.right <= cr.right + 2 &&
        br.top  >= cr.top  - 2 && br.bottom <= cr.bottom + 2;
      // Sample the pixel under the button to make sure it is the button, not a marker
      const sample = document.elementFromPoint(br.left + br.width/2, br.top + br.height/2);
      return {
        cardBox: { x: Math.round(cr.left), y: Math.round(cr.top), w: Math.round(cr.width), h: Math.round(cr.height) },
        btnBox:  { x: Math.round(br.left), y: Math.round(br.top), w: Math.round(br.width), h: Math.round(br.height) },
        offsetTop:   Math.round(br.top  - cr.top),
        offsetRight: Math.round(cr.right - br.right),
        insideCard,
        topElTag: sample?.tagName,
        topElClass: sample?.className,
        visible: !!btn.offsetParent,
      };
    });
    summary[vp.name].locateButton = btnGeom;
    console.log(`  ▸ locate-btn geom:`, btnGeom);

    // ── (C) Click locate button — should center on user, drop pulsing blue pin ──
    await page.click('#map-locate-btn');
    await new Promise(r => setTimeout(r, 2200)); // geolocation + map fly + pulse cycle
    await page.screenshot({ path: `${OUT}/${vp.name}-C-after-locate.png`, fullPage: false });
    const pinCheck = await page.evaluate(() => {
      const pin   = document.querySelector('.user-marker');
      const dot   = document.querySelector('.user-marker .user-marker-dot');
      const pulse = document.querySelector('.user-marker .user-marker-pulse');
      if (!pin) return { exists: false };
      const r = pin.getBoundingClientRect();
      const card = document.getElementById('map-card').getBoundingClientRect();
      const dotStyle   = dot   ? getComputedStyle(dot)   : null;
      const pulseStyle = pulse ? getComputedStyle(pulse) : null;
      return {
        exists: true,
        pinBox: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
        insideMap: r.left >= card.left && r.right <= card.right && r.top >= card.top && r.bottom <= card.bottom,
        dotBg: dotStyle?.backgroundImage || dotStyle?.backgroundColor,
        dotBorder: dotStyle?.borderColor,
        pulseBg: pulseStyle?.backgroundColor,
        pulseAnimation: pulseStyle?.animationName,
        btnClasses: document.getElementById('map-locate-btn')?.className,
      };
    });
    summary[vp.name].userPin = pinCheck;
    console.log(`  ▸ user-pin:`, pinCheck);

    // ── (D) Zoom-into pin (use a tighter framing for the screenshot) ──
    const pinFrame = await page.evaluate(() => {
      const pin = document.querySelector('.user-marker');
      if (!pin) return null;
      const r = pin.getBoundingClientRect();
      return { x: Math.max(0, Math.round(r.left) - 80), y: Math.max(0, Math.round(r.top) - 80), width: 200, height: 200 };
    });
    if (pinFrame) {
      await page.screenshot({
        path: `${OUT}/${vp.name}-D-pin-closeup.png`,
        clip: pinFrame,
      });
    }

    // ── (E) Partner card — icon crest, no letter, no source ──
    await page.evaluate(() => document.getElementById('partner')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await new Promise(r => setTimeout(r, 700));
    await page.screenshot({ path: `${OUT}/${vp.name}-E-partners.png`, fullPage: false });
    const partnerCheck = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.partner-card')).slice(0, 3);
      return cards.map(c => ({
        name: c.dataset.name,
        hasIcon: !!c.querySelector('.partner-crest-icon'),
        hasLetter: !!c.querySelector('.partner-crest-letter'),
        hasAccentEmoji: !!c.querySelector('.partner-crest-accent'),
        hasSource: !!c.querySelector('.partner-why-source'),
        iconWrapBg: getComputedStyle(c.querySelector('.partner-crest-icon-wrap') || document.body).backgroundImage,
      }));
    });
    summary[vp.name].partners = partnerCheck;
    console.log(`  ▸ partners:`, partnerCheck);

    if (vp.name === 'desktop') {
      const firstCard = await page.$('.partner-card');
      if (firstCard) await firstCard.screenshot({ path: `${OUT}/${vp.name}-F-partner-card-detail.png` });
    }

    await page.close();
  }

  await browser.close();
  console.log('\n=== SUMMARY ===');
  console.log(JSON.stringify(summary, null, 2));
  console.log('\nAll verification screenshots saved in:', OUT);
})().catch(err => {
  console.error('FATAL', err);
  process.exit(1);
});
