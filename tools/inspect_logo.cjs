const { PNG } = require('pngjs');
const fs = require('fs');
const buf = fs.readFileSync('public/logo-brand.png');
const png = PNG.sync.read(buf);
const { width, height, data } = png;

const samples = [];
for (let row = 0; row < 10; row++) {
  for (let col = 0; col < 10; col++) {
    const px = Math.floor(row * height / 10) * width + Math.floor(col * width / 10);
    const i = px * 4;
    const a = data[i + 3];
    if (a > 30) {
      const r = data[i], g = data[i+1], b = data[i+2];
      samples.push({ r, g, b, a });
    }
  }
}

console.log('Image size: ' + width + 'x' + height);
console.log('Opaque pixels sampled:');
samples.forEach(function(s) {
  var hex = '#' + s.r.toString(16).padStart(2,'0') + s.g.toString(16).padStart(2,'0') + s.b.toString(16).padStart(2,'0');
  console.log('  rgb(' + s.r + ',' + s.g + ',' + s.b + ') a=' + s.a + '  ' + hex);
});
