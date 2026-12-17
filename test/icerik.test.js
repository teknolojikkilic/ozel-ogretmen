const { konular, siniflar, plan } = require('../icerik');
let hata = 0, n = 0;
const kotu = (m) => { hata++; console.log('HATA', m); };
for (const k of Object.values(konular)) {
  for (const a of ['ad', 'kazanim', 'kural', 'anlatim', 'ornek', 'baska']) if (!k[a] || !k[a].length) kotu(`${k.id} ${a} eksik`);
  k.anlatim.forEach((a) => { if (!a.b || !a.m) kotu(`${k.id} anlatım`); }); k.ornek.forEach((o) => { if (!o.s || !o.c || !o.c.length) kotu(`${k.id} örnek`); });
  k.on.forEach((o) => { if (!konular[o]) kotu(`${k.id} ön koşul yok: ${o}`); else if (konular[o].sinif > k.sinif) kotu(`${k.id} ön koşulu üst sınıftan: ${o}`); });
  const z = new Set(), g = new Set();
  k.sorular.forEach((q) => {
    n++; z.add(q[0]);
    if (g.has(q[1])) kotu(`${k.id} aynı soru iki kez: ${q[1]}`); g.add(q[1]);
    if (![1, 2, 3].includes(q[0]) || q.length !== 4 || q[2].length !== 4 || new Set(q[2]).size !== 4 || q[2].some((x) => typeof x !== 'string' || !x) || !q[3]) kotu(`${k.id} bozuk: ${q[1]}`);
  });
  k.uret.forEach((f) => { for (let i = 0; i < 300; i++) { const q = f(); if (q) z.add(q.z); } });
  if (z.size !== 3) kotu(`${k.id} üç zorluk düzeyi yok`);
  const yazi = [k.kural, k.baska, ...k.anlatim.map((a) => a.m), ...k.ornek.flatMap((o) => [o.s, ...o.c]), ...k.sorular.flatMap((q) => [q[1], ...q[2], q[3]])];
  yazi.forEach((t) => { if ((t.match(/\*\*/g) || []).length % 2 || (t.match(/\[\[/g) || []).length !== (t.match(/\]\]/g) || []).length || /undefined|NaN/.test(t) || /\{[^}]*$/.test(t)) kotu(`${k.id} biçim: ${t}`); });
}
const SIRA = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
for (const [s, l] of Object.entries(siniflar)) {
  if (l.length !== 5) kotu(`${s}. sınıfta ders eksik`);
  l.forEach((d) => d.birimler.forEach((b) => { if (!SIRA.includes(b.ay) || !b.ad || !b.konu.length) kotu(`${s} ${d.ad} ${b.ad}`); }));
  for (const id of Object.keys(plan[s])) konular[id].on.forEach((o) => { const a = plan[s][o]; if (a && SIRA.indexOf(a.ay) > SIRA.indexOf(plan[s][id].ay)) kotu(`${s}. sınıf: ${id} konusu, dayandığı ${o} konusundan önce`); });
  console.log(`${s}. sınıf: ${Object.keys(plan[s]).length} konu (${l.map((d) => `${d.id} ${d.birimler.flatMap((b) => b.konu).length}`).join(', ')})`);
}
console.log(`${Object.keys(konular).length} konu, ${n} yazılı soru, ${hata} hata`);
process.exit(hata ? 1 : 0);
