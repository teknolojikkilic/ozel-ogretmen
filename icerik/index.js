// Konular tek listede durur; her sınıfın planı hangi konunun hangi ay işlendiğini söyler.
// Aynı konu (ör. "Yazım kuralları") birden çok sınıfın planında olabilir.
const altinci = [require('./matematik'), require('./fen'), require('./turkce'), require('./sosyal'), require('./ingilizce')];
const ek = { 5: require('./sinif5'), 7: require('./sinif7') };
const dersler = altinci.map(({ id, ad }) => ({ id, ad }));

const konular = {}, siniflar = {}, plan = {};
for (const d of altinci) for (const [id, k] of Object.entries(d.konular)) konular[id] = k;
for (const s of [5, 7]) for (const [id, k] of Object.entries(ek[s].konular)) { if (konular[id]) throw new Error(`Konu iki kez var: ${id}`); konular[id] = k; }

for (const s of [5, 6, 7]) {
  siniflar[s] = dersler.map((d, i) => ({ ...d, birimler: s === 6 ? altinci[i].birimler : ek[s].dersler[d.id] }));
  plan[s] = {};
  for (const d of siniflar[s]) for (const b of d.birimler) for (const id of b.konu) {
    if (!konular[id]) throw new Error(`Konu yok: ${id}`);
    if (plan[s][id]) throw new Error(`${s}. sınıf planında iki kez: ${id}`);
    plan[s][id] = { ay: b.ay, birim: b.ad, ders: d.id };
  }
}
for (const [id, k] of Object.entries(konular)) {
  const ilk = [5, 6, 7].find((s) => plan[s][id]); if (!ilk) throw new Error(`${id} hiçbir birimde yok`); // ilk işlendiği sınıf
  const yer = plan[ilk][id]; k.sinif = ilk;
  Object.assign(k, { id, ders: yer.ders, dersAd: dersler.find((d) => d.id === yer.ders).ad, on: k.on || [], uret: k.uret || [], sorular: k.sorular || [] });
}
module.exports = { dersler, konular, siniflar, plan };
