// Verify the latest PizzAI refinement:
//   1. Hero: brand payoff present, "Filtra in 3 secondi" gone
//   2. Premium modal: vertical scroll works (max-height + overflow-y auto)
//   3. Landing page: no Partners section (only /partner page has it)
//   4. /partner page: hero, value, criteria, benefits, partners list, CTA all render
//   5. Navbar: Partner Premium link visible top-left, links to /partner
//   6. Side-by-side layout still fluid + locate button + user pin still work
import puppeteer from 'puppeteer';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve('screenshots-architecture');
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

const BASE = process.env.URL || 'http://localhost:4321/PizzAI/';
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
    page.on('console', m => {
      if (m.type() === 'error' && !m.text().includes('favicon')) console.log(`[${vp.name} console]`, m.text());
    });

    // ── HOME ───────────────────────────────────────────────────────────
    console.log(`▶ ${vp.name}: opening ${BASE}`);
    await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 });
    await new Promise(r => setTimeout(r, 1300));

    // (1) Hero: payoff + no "Filtra in 3 secondi"
    const heroCheck = await page.evaluate(() => {
      const payoff = document.querySelector('.hero-payoff')?.textContent.replace(/\s+/g, ' ').trim();
      const allText = document.body.innerText;
      const hasFiltra3 = /Filtra in 3 secondi/i.test(allText);
      return { payoff, hasFiltra3 };
    });
    summary[vp.name].hero = heroCheck;
    console.log(`  ▸ hero:`, heroCheck);
    await page.screenshot({ path: `${OUT}/${vp.name}-A-home-hero.png`, fullPage: false });

    // (3) Landing: no .partners-section on the home page
    const landingHasPartners = await page.evaluate(() => !!document.querySelector('.partners-section'));
    summary[vp.name].landingHasPartnersSection = landingHasPartners;
    console.log(`  ▸ landingHasPartnersSection (expect false):`, landingHasPartners);

    // (5) Navbar: partner link present + correct href
    const navCheck = await page.evaluate(() => {
      const link = document.querySelector('.nav-partner-link');
      const r = link?.getBoundingClientRect();
      return {
        present: !!link,
        href: link?.getAttribute('href'),
        offsetLeft: r ? Math.round(r.left) : null,
        text: link?.textContent.replace(/\s+/g, ' ').trim(),
        visible: !!link?.offsetParent,
      };
    });
    summary[vp.name].navPartnerLink = navCheck;
    console.log(`  ▸ navbar partner link:`, navCheck);

    // (2) Open a premium modal → scroll inside it
    await page.evaluate(() => document.getElementById('mappa')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await new Promise(r => setTimeout(r, 600));
    await page.evaluate(() => {
      const partner = (window.PizzAIMap?.data || []).find(p => p.partner);
      if (partner) window.PizzAIPartner?.open(partner.name);
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: `${OUT}/${vp.name}-B-premium-modal-top.png`, fullPage: false });

    const scrollMetricsBefore = await page.evaluate(() => {
      const s = document.querySelector('.pmod-scroll');
      if (!s) return null;
      const css = getComputedStyle(s);
      return {
        scrollTopBefore: s.scrollTop,
        scrollHeight: s.scrollHeight,
        clientHeight: s.clientHeight,
        canScroll: s.scrollHeight > s.clientHeight + 4,
        overflowY: css.overflowY,
      };
    });
    summary[vp.name].modalScrollMetrics = scrollMetricsBefore;
    console.log(`  ▸ modal scroll metrics:`, scrollMetricsBefore);

    // Scroll all the way down inside the modal scroll container
    await page.evaluate(() => {
      const s = document.querySelector('.pmod-scroll');
      if (s) s.scrollTop = 999999;
    });
    await new Promise(r => setTimeout(r, 500));
    const scrollMetricsAfter = await page.evaluate(() => {
      const s = document.querySelector('.pmod-scroll');
      if (!s) return null;
      return {
        scrollTopAfter: s.scrollTop,
        atBottom: Math.abs((s.scrollTop + s.clientHeight) - s.scrollHeight) < 4,
        actionsStillVisible: !!document.querySelector('.pmod-actions')?.offsetParent,
      };
    });
    summary[vp.name].modalScrollAfter = scrollMetricsAfter;
    console.log(`  ▸ modal scroll after:`, scrollMetricsAfter);
    await page.screenshot({ path: `${OUT}/${vp.name}-C-premium-modal-scrolled.png`, fullPage: false });

    // Close modal
    await page.evaluate(() => { document.getElementById('partner-modal').hidden = true; });
    await new Promise(r => setTimeout(r, 200));

    // (6) Side-by-side layout sanity (trigger search submit so the panel appears)
    await page.evaluate(() => document.getElementById('mappa')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await new Promise(r => setTimeout(r, 400));
    await page.evaluate(() => document.getElementById('sb-submit')?.click());
    await new Promise(r => setTimeout(r, 1600));
    const sideBySide = await page.evaluate(() => {
      const split = document.getElementById('map-split');
      const card  = document.getElementById('map-card');
      const panel = document.getElementById('search-results-panel');
      const cr = card?.getBoundingClientRect();
      const pr = panel?.getBoundingClientRect();
      return {
        hasResults: split?.classList.contains('has-results'),
        cardW: cr ? Math.round(cr.width) : null,
        panelW: pr ? Math.round(pr.width) : null,
        sideBySide: cr && pr ? Math.abs(cr.top - pr.top) < 4 : null,
      };
    });
    summary[vp.name].sideBySide = sideBySide;
    console.log(`  ▸ split layout:`, sideBySide);
    await page.screenshot({ path: `${OUT}/${vp.name}-D-side-by-side.png`, fullPage: false });

    // ── /partner ─────────────────────────────────────────────────────────
    console.log(`▶ ${vp.name}: opening ${BASE}partner`);
    await page.goto(BASE + 'partner', { waitUntil: 'networkidle2', timeout: 45000 });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: `${OUT}/${vp.name}-E-partner-hero.png`, fullPage: false });

    const partnerPage = await page.evaluate(() => {
      const sections = {
        hero:     !!document.querySelector('.partner-hero'),
        value:    !!document.querySelector('.partner-value'),
        criteria: !!document.querySelector('.partner-criteria'),
        benefits: !!document.querySelector('.partner-benefits'),
        list:     !!document.querySelector('.partners-section'),
        cta:      !!document.querySelector('.partner-cta'),
      };
      const cardsCount = document.querySelectorAll('.partner-card').length;
      const valueCardsCount = document.querySelectorAll('.partner-value-card').length;
      const criteriaCount = document.querySelectorAll('.partner-criteria-list > li').length;
      const benefitsCount = document.querySelectorAll('.partner-benefits-cell').length;
      const heroTitle = document.querySelector('.partner-hero-title')?.textContent.replace(/\s+/g, ' ').trim();
      const mapBtnHref = document.querySelector('.partner-actions a.btn-primary')?.getAttribute('href');
      return { sections, cardsCount, valueCardsCount, criteriaCount, benefitsCount, heroTitle, mapBtnHref };
    });
    summary[vp.name].partnerPage = partnerPage;
    console.log(`  ▸ partner page:`, partnerPage);

    // Scroll the whole partner page to verify it renders end-to-end
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: `${OUT}/${vp.name}-F-partner-bottom.png`, fullPage: false });
    await page.screenshot({ path: `${OUT}/${vp.name}-G-partner-fullpage.png`, fullPage: true });

    // Verify the partner deep-link (click the first "Apri scheda premium" → home with ?partner)
    const targetHref = await page.$eval('.partner-actions a.btn-primary', a => a.getAttribute('href'));
    console.log(`  ▸ first partner deep-link href:`, targetHref);
    await page.goto(BASE + targetHref.replace(BASE, ''), { waitUntil: 'networkidle2', timeout: 45000 });
    await new Promise(r => setTimeout(r, 2200)); // wait for deep-link handler
    const deepLinkResult = await page.evaluate(() => ({
      modalVisible: !document.getElementById('partner-modal')?.hidden,
      title: document.getElementById('pmod-name')?.textContent,
      urlClean: !/partner=/.test(window.location.search),
    }));
    summary[vp.name].deepLink = deepLinkResult;
    console.log(`  ▸ deep-link from /partner:`, deepLinkResult);
    await page.screenshot({ path: `${OUT}/${vp.name}-H-deeplink-modal.png`, fullPage: false });

    await page.close();
  }

  await browser.close();
  console.log('\n=== SUMMARY ===');
  console.log(JSON.stringify(summary, null, 2));
  console.log('\nScreenshots saved in:', OUT);
})().catch(err => { console.error('FATAL', err); process.exit(1); });
