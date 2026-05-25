const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:4321', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));

  const info = await page.evaluate(() => {
    const root = document.documentElement;
    const styles = window.getComputedStyle(root);
    const body = document.body;
    const bodyStyles = window.getComputedStyle(body);
    const hero = document.querySelector('.hero');
    const heroStyles = hero ? window.getComputedStyle(hero) : null;
    return {
      bgVar: styles.getPropertyValue('--bg'),
      goldVar: styles.getPropertyValue('--gold'),
      bodyBg: bodyStyles.backgroundColor,
      bodyFont: bodyStyles.fontFamily,
      heroDisplay: heroStyles ? heroStyles.display : 'NO HERO',
      heroGrid: heroStyles ? heroStyles.gridTemplateColumns : 'N/A',
      stylesheets: Array.from(document.styleSheets).map(s => ({ href: s.href, rules: s.cssRules ? s.cssRules.length : 'blocked' })),
    };
  });

  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
