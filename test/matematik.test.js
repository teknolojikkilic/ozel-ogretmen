// Her üreteci binlerce kez çalıştırır: 4 farklı şık, tek doğru, bozuk metin yok.
const M = require('../icerik/matematik');
const deger = (t) => {
  t = t.replace(/°| /g, '');
  let m = t.match(/^(\d*)\{(\d+)\/(\d+)\}$/); if (m) return (+m[1] || 0) + m[2] / m[3];
  if (/^\d+(,\d+)?$/.test(t)) return +t.replace(',', '.');
  return null;
};
let hata = 0, toplam = 0;
for (const [id, k] of Object.entries(M.konular)) {
  const zorluk = new Set();
  k.uret.forEach((f, i) => {
    let gecerli = 0;
    for (let t = 0; t < 4000; t++) {
      const q = f(); if (!q) continue; gecerli++; toplam++; zorluk.add(q.z);
      const s = q.sik.map((x) => x.t), d = deger(s[0]);
      const esit = d !== null && s.slice(1).some((x) => deger(x) !== null && Math.abs(deger(x) - d) < 1e-9) && !/sade/.test(q.s);
      if (new Set(s).size !== 4 || esit || s.some((x) => /undefined|NaN|null|false|^-/.test(x)) || /undefined|NaN/.test(q.s + q.a)) { hata++; console.log('HATA', id, i, q.s, s, q.a); break; }
    }
    if (gecerli < 400) { hata++; console.log('ÇOK AZ ÜRETİYOR', id, i, gecerli); }
  });
  if (zorluk.size !== 3) { hata++; console.log('ZORLUK EKSİK', id, [...zorluk]); }
}
console.log(`${toplam} matematik sorusu denendi, ${hata} hata`);
process.exit(hata ? 1 : 0);
