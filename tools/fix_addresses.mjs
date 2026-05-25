// Nominatim reverse geocoding — returns real street addresses for all 20 pizzerie
const coords = [
  { name: 'Il Moro',                          lat: 39.298151746184224,  lng: 16.25318703961234  },
  { name: 'Voltasio',                          lat: 39.298118242949734,  lng: 16.255348381185087 },
  { name: 'Al Solito Porzio',                  lat: 39.2999895054191,    lng: 16.256403538857757 },
  { name: "L'Antica Pizzeria Da Michele",      lat: 39.30361241263041,   lng: 16.25608730751465  },
  { name: 'Pizzeria del Corso',                lat: 39.29158179944129,   lng: 16.260263764402406 },
  { name: 'MAD PIZZA',                         lat: 39.30344498910116,   lng: 16.250159450913696 },
  { name: 'ERA ORA',                           lat: 39.3123487909338,    lng: 16.244865595030184 },
  { name: 'Belle Arti',                        lat: 39.30135808714812,   lng: 16.24980582207894  },
  { name: 'La Locanda',                        lat: 39.2986315361743,    lng: 16.254402439170935 },
  { name: 'CRIVU Pizzeria',                    lat: 39.35363501637102,   lng: 16.23861906625574  },
  { name: 'Al Pachino',                        lat: 39.35619559251608,   lng: 16.239946064399835 },
  { name: 'Pizza Rosso',                       lat: 39.34563751543194,   lng: 16.24229713556545  },
  { name: 'Lievito Fresco',                    lat: 39.29246807475689,   lng: 16.25667134720369  },
  { name: 'Madì',                              lat: 39.3373019127688,    lng: 16.238926179751182 },
  { name: 'Le Magnolie',                       lat: 39.28440050455522,   lng: 16.27245984218771  },
  { name: 'IL TRANCIO Pizza Contemporanea',    lat: 39.29458071267523,   lng: 16.247480752767675 },
  { name: 'Voglia di Pizza',                   lat: 39.29506173864068,   lng: 16.25504646810156  },
  { name: 'La Rotonda',                        lat: 39.30311516481911,   lng: 16.247524534612    },
  { name: 'Spaccanapoli',                      lat: 39.30094947872328,   lng: 16.250015122070785 },
  { name: 'Speedy Pizza',                      lat: 39.2821483347822,    lng: 16.262128745879973 },
];

for (const p of coords) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${p.lat}&lon=${p.lng}&format=json`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'pizzAI-address-fix/1.0 (pizza.ai0713@gmail.com)' }
    });
    const data = await res.json();
    const a = data.address || {};
    const road    = a.road || a.pedestrian || a.footway || '';
    const housen  = a.house_number || '';
    const city    = a.city || a.town || a.village || a.municipality || '';
    const addr    = [road, housen].filter(Boolean).join(' ') + (city ? `, ${city}` : '');
    console.log(`  { name: '${p.name}', address: '${addr || data.display_name.split(',').slice(0,2).join(',')}' },`);
  } catch (e) {
    console.log(`  { name: '${p.name}', address: 'ERRORE: ${e.message}' },`);
  }
  // Nominatim rate limit: max 1 req/sec
  await new Promise(r => setTimeout(r, 1100));
}
