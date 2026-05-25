const puppeteer = require('puppeteer');
const fs = require('fs');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');

(async () => {
  try {
    const url = process.argv[2] || 'http://localhost:4321/';
    const refPath = process.argv[3] || 'brand_assets/guinndex.ai_.png';
    const outDir = 'screenshots';
    fs.mkdirSync(outDir, { recursive: true });

    const browser = await puppeteer.launch({ args: ['--no-sandbox','--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    console.log('Navigating to', url);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    const shotPath = `${outDir}/home.png`;
    await page.screenshot({ path: shotPath, fullPage: true });
    await browser.close();
    console.log('Saved screenshot to', shotPath);

    if (!fs.existsSync(refPath)) {
      console.error('Reference image not found at', refPath);
      process.exit(3);
    }

    const imgRef = PNG.sync.read(fs.readFileSync(refPath));
    const imgShot = PNG.sync.read(fs.readFileSync(shotPath));

    if (imgRef.width !== imgShot.width || imgRef.height !== imgShot.height) {
      console.warn('Dimension mismatch: reference', imgRef.width, imgRef.height, 'screenshot', imgShot.width, imgShot.height);
      // Create scaled screenshot to reference width preserving aspect ratio is complex; instead, produce resized canvas by centering smaller image.
      const width = Math.max(imgRef.width, imgShot.width);
      const height = Math.max(imgRef.height, imgShot.height);
      const refCanvas = new PNG({ width, height });
      const shotCanvas = new PNG({ width, height });
      // fill transparent
      refCanvas.data.fill(0);
      shotCanvas.data.fill(0);
      // copy ref into refCanvas
      PNG.bitblt(imgRef, refCanvas, 0, 0, imgRef.width, imgRef.height, 0, 0);
      PNG.bitblt(imgShot, shotCanvas, 0, 0, imgShot.width, imgShot.height, 0, 0);
      const diff = new PNG({ width, height });
      const numDiff = pixelmatch(refCanvas.data, shotCanvas.data, diff.data, width, height, { threshold: 0.1 });
      fs.writeFileSync(`${outDir}/diff.png`, PNG.sync.write(diff));
      console.log('Wrote diff to', `${outDir}/diff.png`, 'diffPixels=', numDiff);
      console.log('Ref and shot dimensions differ; inspect screenshots/home.png and screenshots/diff.png');
      process.exit(0);
    }

    const { width, height } = imgRef;
    const diff = new PNG({ width, height });
    const numDiff = pixelmatch(imgRef.data, imgShot.data, diff.data, width, height, { threshold: 0.1 });
    fs.writeFileSync(`${outDir}/diff.png`, PNG.sync.write(diff));
    console.log('Comparison complete. diffPixels=', numDiff);
    console.log('Files:');
    console.log('-', shotPath);
    console.log('-', refPath);
    console.log('-', `${outDir}/diff.png`);
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
})();
