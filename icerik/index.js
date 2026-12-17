const dersler = [require('./matematik'), require('./fen'), require('./turkce'), require('./sosyal'), require('./ingilizce')];
const konular = {};
for (const d of dersler) d.birimler.forEach((b, bi) => b.konu.forEach((id) => {
  const k = d.konular[id];
  if (!k) throw new Error(`Konu yok: ${id}`);
  k.id = id; k.ders = d.id; k.dersAd = d.ad; k.birim = b.ad; k.birimNo = bi; k.ay = b.ay;
  k.uret = k.uret || []; k.sorular = k.sorular || [];
  konular[id] = k;
}));
module.exports = { dersler, konular };
