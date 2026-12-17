// Her üreteci binlerce kez çalıştırır: 4 farklı şık, tek doğru, bozuk metin yok.
const { konular } = require('../icerik');
const deger = (t) => {
  t = t.replace(/°|(?<=\d) (?=\d{3})/g, '').replace(/ (cm|m|L|TL|km)[²³]?$/, '');
  const i = t[0] === '−' ? -1 : 1; if (i < 0) t = t.slice(1);
  let m = t.match(/^(\d*)\{(\d+)\/(\d+)\}$/); if (m) return i * ((+m[1] || 0) + m[2] / m[3]);
  if (/^\d+(,\d+)?$/.test(t)) return i * t.replace(',', '.');
  return null;
};
const tekrar = +process.env.TEKRAR || 3000;
let hata = 0, toplam = 0;
for (const [id, k] of Object.entries(konular)) k.uret.forEach((f, i) => {
  let gecerli = 0;
  for (let t = 0; t < tekrar; t++) {
    const q = f(); if (!q) continue; gecerli++; toplam++;
    const s = q.sik.map((x) => x.t), d = deger(s[0]);
    const esit = d !== null && s.slice(1).some((x) => deger(x) !== null && Math.abs(deger(x) - d) < 1e-9) && !/sade/.test(q.s);
    if (s.length !== 4 || new Set(s).size !== 4 || esit || s.some((x) => /undefined|NaN|null|false|^-/.test(x)) || /undefined|NaN|[(=× ]-\d/.test(q.s + ' ' + q.a)) { hata++; console.log('HATA', id, i, q.s, s, q.a); break; }
  }
  if (gecerli < tekrar / 10) { hata++; console.log('ÇOK AZ ÜRETİYOR', id, i, gecerli); }
});
console.log(`${toplam} üretilmiş soru denendi, ${hata} hata`);
process.exit(hata ? 1 : 0);
