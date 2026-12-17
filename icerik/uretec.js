// Matematik sorularını her seferinde farklı sayılarla üreten küçük yardımcılar.
// Her yanlış şık, öğrencinin yapabileceği gerçek bir hatadan gelir; böylece
// yanlış cevaptan "neyi karıştırdığını" anlayabiliriz.
const tam = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sec = (d) => d[Math.floor(Math.random() * d.length)];
const karistir = (d) => {
  const k = d.slice();
  for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; }
  return k;
};
const obeb = (a, b) => (b ? obeb(b, a % b) : Math.abs(a));
const okek = (a, b) => (a * b) / obeb(a, b);
const asalMi = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const bolenler = (n) => { const r = []; for (let i = 1; i <= n; i++) if (n % i === 0) r.push(i); return r; };
const carpanlar = (n) => { const r = []; let p = 2; while (n > 1) { while (n % p === 0) { r.push(p); n /= p; } p++; } return r; };
const ondalik = (x, b = 4) => String(+x.toFixed(b)).replace('.', ',');
// En sade hâliyle kesir yazısı: {a/b} arayüzde üst üste kesir olarak çizilir.
const kesir = (a, b) => { const g = obeb(a, b); a /= g; b /= g; return b === 1 ? String(a) : `{${a}/${b}}`; };
const ham = (a, b) => `{${a}/${b}}`;
const us = (n) => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
const usluYaz = (l) => { const m = {}; l.forEach((p) => { m[p] = (m[p] || 0) + 1; }); return Object.keys(m).map(Number).sort((a, b) => a - b).map((p) => p + (m[p] > 1 ? us(m[p]) : '')).join(' × '); };

// s: soru, d: doğru, y: [[yanlış, yanılgı], ...], a: açıklama, yedek: ek yanlış üreten fonksiyon
function soru(z, s, d, y, a, ek = {}) {
  const gorulen = new Set([String(d)]);
  const yanlis = [];
  const ekle = (v, n) => { if (typeof v === 'number' && !Number.isInteger(v)) return; v = String(v); if (v[0] === '-') return; if (!gorulen.has(v) && v !== 'NaN' && yanlis.length < 3) { gorulen.add(v); yanlis.push({ t: v, y: n || null }); } };
  y.forEach((k) => (Array.isArray(k) ? ekle(k[0], k[1]) : ekle(k)));
  let guvenlik = 0;
  while (yanlis.length < 3 && ek.yedek && guvenlik++ < 80) ekle(ek.yedek());
  if (yanlis.length < 3) return null; // çağıran yeniden dener
  return { z, s, sik: [{ t: String(d), y: null }, ...yanlis], a, sekil: ek.sekil || null };
}
// Büyük sayıyı üçerli ayırarak yazar: 1 234 567. Eksi işareti için gerçek eksi karakteri kullanılır.
const bin = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const ts = (n) => (n < 0 ? '−' + -n : String(n));
const tp = (n) => (n < 0 ? `(−${-n})` : String(n));
// Konu yazarken kısa yazım: K(ad, kazanım, kural, [[başlık, metin]...], [örnek soru, adımlar...], başka anlatım, sorular, ekler)
const K = (ad, kazanim, kural, notlar, ornek, baska, sorular, ek = {}) => ({ ad, on: [], kazanim, kural, anlatim: notlar.map(([b, m]) => ({ b, m })), ornek: [{ s: ornek[0], c: ornek.slice(1) }], baska, sorular: sorular || [], ...ek });
module.exports = { bin, ts, tp, K, tam, sec, karistir, obeb, okek, asalMi, bolenler, carpanlar, ondalik, kesir, ham, us, usluYaz, soru };
