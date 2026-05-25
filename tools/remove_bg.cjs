/**
 * Removes white/near-white background from a PNG using pngjs.
 * Uses a smooth alpha transition at edges to handle anti-aliasing.
 */
const { PNG } = require('pngjs');
const fs = require('fs');

const src = 'brand_assets/Alternativa logo.png';
const dst = 'public/logo-brand.png';

const buffer = fs.readFileSync(src);
const png = PNG.sync.read(buffer);
const { width, height, data } = png;

const THRESHOLD_HIGH = 240; // fully transparent above this brightness
const THRESHOLD_LOW  = 160; // fully opaque below this brightness

for (let i = 0; i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];

  // Perceived brightness
  const brightness = 0.299 * r + 0.587 * g + 0.114 * b;

  // Saturation (how colorful the pixel is)
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;

  // If pixel is bright AND unsaturated → it's the white background
  if (brightness > THRESHOLD_HIGH && sat < 0.15) {
    data[i + 3] = 0; // fully transparent
  } else if (brightness > THRESHOLD_LOW && sat < 0.1) {
    // Soft edge: partial transparency
    const alpha = Math.round(255 * (1 - (brightness - THRESHOLD_LOW) / (THRESHOLD_HIGH - THRESHOLD_LOW)));
    data[i + 3] = alpha;
  }
  // Otherwise keep original alpha (opaque)
}

const out = PNG.sync.write(png);
fs.writeFileSync(dst, out);
console.log(`Done: ${dst} (${width}x${height})`);
