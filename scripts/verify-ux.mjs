// Puppeteer verification for the UX/branding refinement pass.
// Captures brand proportions, premium-modal tabs, scroll containment and
// the in-page partner-card detail flow. Run: node scripts/verify-ux.mjs
import puppeteer from 'puppeteer';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve('screenshots');
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

const ORIGIN = process.env.ORIGIN || 'http://localhost:4321/PizzAI';
const HOME = `${ORIGIN}/`;
const PARTNER = `${ORIGIN}/partner`;
const TAG = process.env.TAG || 'now';
const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function openPremiumModal(page) {
  return page.evaluate(() => {
    const data = window.PizzAIMap?.data || window.PizzAIData || [];
    const target = data.find(p => p.partner);
    if (target) window.PizzAIPartner?.open(target.name);
    return target?.name || null;
  });
}

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const log = [];

  for (const vp of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844 }]) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    page.on('pageerror', e => console.error(`[${vp.name}] PAGE ERROR`, e.message));
    page.on('console', m => { if (m.type() === 'error') console.log(`[${vp.name} err]`, m.text()); });

    // ── HOME: brand proportions ─────────────────────────────────────────
    await page.goto(HOME, { waitUntil: 'networkidle2', timeout: 45000 });
    await wait(1000);
    await page.screenshot({ path: `${OUT}/${TAG}-${vp.name}-1-brand.png`, fullPage: false });

    const brand = await page.evaluate(() => {
      const r = el => { const b = el?.getBoundingClientRect(); return b ? { w: Math.round(b.width), h: Math.round(b.height) } : null; };
      return {
        logo: r(document.querySelector('.search-hero-logo-wrap')),
        wordmark: r(document.querySelector('.search-hero-wordmark')),
        payoff: r(document.querySelector('.hero-payoff')),
      };
    });
    log.push(`[${vp.name}] brand sizes: ${JSON.stringify(brand)}`);

    // ── HOME: premium modal + tabs + scroll containment ─────────────────
    const name = await openPremiumModal(page);
    await wait(700);
    await page.screenshot({ path: `${OUT}/${TAG}-${vp.name}-2-premium-overview.png`, fullPage: false });
    log.push(`[${vp.name}] premium modal for: ${name}`);

    // Tabs present?
    const tabs = await page.evaluate(() => [...document.querySelectorAll('#partner-modal .pmod-tab')].map(t => t.textContent.trim()));
    log.push(`[${vp.name}] premium tabs: ${JSON.stringify(tabs)}`);

    for (const tab of ['menu', 'reviews', 'compare']) {
      const ok = await page.evaluate((t) => {
        const btn = document.querySelector(`#partner-modal .pmod-tab[data-tab="${t}"]`);
        if (!btn) return false; btn.click(); return true;
      }, tab);
      if (ok) { await wait(450); await page.screenshot({ path: `${OUT}/${TAG}-${vp.name}-3-tab-${tab}.png`, fullPage: false }); }
      log.push(`[${vp.name}] tab ${tab}: ${ok ? 'clicked' : 'MISSING'}`);
    }

    // Scroll containment: scroll inside modal to the bottom, confirm body Y unchanged
    const scrollTest = await page.evaluate(async () => {
      const sc = document.querySelector('#partner-modal .pmod-scroll');
      if (!sc) return { ok: false, reason: 'no .pmod-scroll' };
      window.scrollTo(0, 0);
      const bodyBefore = window.scrollY;
      sc.scrollTop = sc.scrollHeight; // bottom
      sc.dispatchEvent(new WheelEvent('wheel', { deltaY: 400, bubbles: true, cancelable: true }));
      await new Promise(r => setTimeout(r, 150));
      const cs = getComputedStyle(sc);
      return { ok: true, overscroll: cs.overscrollBehavior || cs.overscrollBehaviorY, bodyMoved: window.scrollY - bodyBefore };
    });
    log.push(`[${vp.name}] scroll containment: ${JSON.stringify(scrollTest)}`);

    // close
    await page.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(m => m.hidden = true));

    // ── PARTNER PAGE: card click stays on page, opens modal ─────────────
    await page.goto(PARTNER, { waitUntil: 'networkidle2', timeout: 45000 });
    await wait(900);
    await page.evaluate(() => document.getElementById('partner')?.scrollIntoView({ block: 'start' }));
    await wait(400);
    await page.screenshot({ path: `${OUT}/${TAG}-${vp.name}-4-partner-page.png`, fullPage: false });

    const beforeUrl = page.url();
    const clicked = await page.evaluate(() => {
      const btn = document.querySelector('.partner-card .btn');
      if (!btn) return null;
      btn.click();
      return btn.textContent.trim();
    });
    await wait(900);
    const afterUrl = page.url();
    const modalOpen = await page.evaluate(() => {
      const m = document.getElementById('partner-modal');
      return m ? !m.hidden : false;
    });
    await page.screenshot({ path: `${OUT}/${TAG}-${vp.name}-5-partner-detail.png`, fullPage: false });
    log.push(`[${vp.name}] partner card "${clicked}" → urlChanged: ${beforeUrl !== afterUrl} (was ${beforeUrl} now ${afterUrl}), modalOpen: ${modalOpen}`);

    await page.close();
  }

  await browser.close();
  console.log('\n──────── VERIFY-UX REPORT ────────');
  console.log(log.join('\n'));
  console.log('\nScreenshots in:', OUT);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
