const { dersler, konular } = require('../icerik');
let hata = 0, n = 0;
const kotu = (m) => { hata++; console.log('HATA', m); };
for (const d of dersler) for (const id of Object.keys(d.konular)) if (!konular[id]) kotu(`${id} hiçbir birimde yok`);
for (const k of Object.values(konular)) {
  for (const a of ['ad', 'kazanim', 'kural', 'anlatim', 'ornek', 'baska']) if (!k[a] || !k[a].length) kotu(`${k.id} ${a} eksik`);
  k.on.forEach((o) => { if (!konular[o]) kotu(`${k.id} ön koşul yok: ${o}`); });
  const z = new Set(), g = new Set();
  k.sorular.forEach((q) => {
    n++; z.add(q[0]);
    if (g.has(q[1])) kotu(`${k.id} aynı soru iki kez: ${q[1]}`); g.add(q[1]);
    if (q.length !== 4 || q[2].length !== 4 || new Set(q[2]).size !== 4 || !q[3]) kotu(`${k.id} bozuk: ${q[1]}`);
  });
  k.uret.forEach((f) => { for (let i = 0; i < 500; i++) { const q = f(); if (!q) continue; z.add(q.z); const s = q.sik.map((x) => x.t); if (new Set(s).size !== 4 || /undefined|NaN/.test(q.s + q.a + s)) { kotu(`${k.id} üreteç: ${q.s} ${s}`); break; } } });
  if (z.size !== 3) kotu(`${k.id} üç zorluk düzeyi yok`);
}
console.log(`${Object.keys(konular).length} konu, ${n} yazılı soru, ${hata} hata`);
process.exit(hata ? 1 : 0);
