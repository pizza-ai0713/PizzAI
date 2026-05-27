// Geocode every pizzeria via OpenStreetMap Nominatim and report deltas
// from the coords saved in src/pages/index.astro.
//
// Usage: node scripts/audit-coords.mjs
//
// Nominatim policy: max 1 req/sec, set User-Agent. No API key required.
// Output: prints a markdown table with status (OK / off by Xm / not found).
// Pizzerie flagged as off > 200m should be reviewed/fixed manually.

import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const INDEX_PATH = resolve('src/pages/index.astro');
const UA = 'PizzAI-coord-audit/1.0 (pizza.ai0713@gmail.com)';

// Parse the raw array from index.astro (lightweight regex — handles the schema we use)
async function readPizzerie() {
  const src = await readFile(INDEX_PATH, 'utf8');
  const start = src.indexOf('const raw = [');
  const end   = src.indexOf('\n];', start);
  if (start < 0 || end < 0) throw new Error('Could not locate `const raw = [...]` block');
  const block = src.slice(start + 'const raw = ['.length, end);
  // Each entry is one `{ name: 'X', location: 'Y', ... },` line
  // Anchor to `name → location` (always adjacent in top-level entries; signatures inside
  // an entry have only `name` so they're not matched).
  const entries = [];
  // Each pizzeria entry sits on a single line that starts with `  { name:` and ends with `},`.
  // This is much more reliable than trying to balance quotes across the multi-line block.
  const nameRe = /name:\s*(['"`])(.*?)\1\s*,\s*location/;
  const coordsRe = /coords:\s*\[\s*([0-9.+-]+)\s*,\s*([0-9.+-]+)\s*\]/;
  const addrRe = /address:\s*(['"`])((?:\\.|(?!\1).)*)\1/;
  for (const line of block.split('\n')) {
    if (!line.trim().startsWith('{ name:')) continue;
    const n = line.match(nameRe);
    const c = line.match(coordsRe);
    const a = line.match(addrRe);
    if (!n || !c || !a) continue;
    entries.push({
      name: n[2],
      lat: parseFloat(c[1]),
      lon: parseFloat(c[2]),
      address: a[2],
    });
  }
  return entries;
}

// Haversine distance in meters
function distanceM([a1, a2], [b1, b2]) {
  const toRad = (d) => d * Math.PI / 180;
  const R = 6371000;
  const dLat = toRad(b1 - a1);
  const dLon = toRad(b2 - a2);
  const lat1 = toRad(a1);
  const lat2 = toRad(b1);
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

async function geocode(q) {
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', q);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '1');
  url.searchParams.set('countrycodes', 'it');
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'it' } });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data?.length) return null;
  return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon), display: data[0].display_name };
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  const pizzerie = await readPizzerie();
  console.log(`Found ${pizzerie.length} pizzerie. Geocoding via Nominatim (1 req/sec)…\n`);

  const rows = [];
  for (let i = 0; i < pizzerie.length; i++) {
    const p = pizzerie[i];
    const q = `${p.address}, Italia`;
    let report = { name: p.name, query: q, status: 'unknown', delta_m: null, hint: '' };
    try {
      const geo = await geocode(q);
      if (!geo) {
        report.status = 'NOT FOUND';
      } else {
        const delta = distanceM([p.lat, p.lon], [geo.lat, geo.lon]);
        report.delta_m = delta;
        if (delta <= 100) report.status = 'OK';
        else if (delta <= 300) report.status = 'small drift';
        else report.status = 'OFF';
        report.hint = `${geo.lat.toFixed(5)}, ${geo.lon.toFixed(5)}  ← ${geo.display.slice(0, 70)}`;
      }
    } catch (e) {
      report.status = 'ERROR';
      report.hint = e.message;
    }
    rows.push(report);
    console.log(`${String(i+1).padStart(2,' ')}/${pizzerie.length}  [${report.status.padEnd(10)}] ${p.name}  ${report.delta_m != null ? `Δ ${report.delta_m}m` : ''}`);
    await sleep(1100); // Be polite — Nominatim limit
  }

  // Write markdown report
  const md = [
    '# PizzAI Coord Audit',
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    '| # | Status | Δ (m) | Pizzeria | Address queried | Nominatim hint |',
    '|---|---|---:|---|---|---|',
    ...rows.map((r, i) => `| ${i+1} | ${r.status} | ${r.delta_m ?? '—'} | ${r.name} | ${r.query} | ${r.hint} |`),
    '',
    '## Legend',
    '- **OK**: pin entro 100m, nessuna azione richiesta',
    '- **small drift**: 100–300m, valutare se rifinire',
    '- **OFF**: >300m, da correggere (sostituire le coords con quelle nella colonna hint, dopo verifica visiva)',
    '- **NOT FOUND**: indirizzo non trovato — controllare/aggiornare il campo `address` in index.astro',
  ].join('\n');

  await writeFile('coord-audit.md', md, 'utf8');
  console.log('\n✓ Report written to coord-audit.md');
})().catch(err => {
  console.error('FATAL', err);
  process.exit(1);
});
