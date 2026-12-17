// Sanal öğrencilerle uçtan uca dener: eksikler doğru bulunuyor mu, plan mantıklı mı?
const assert = require('assert');
const motor = require('../motor');
const { konular, dersler } = require('../icerik');
const bos = () => ({ konu: {}, tespit: {}, yanilgi: {}, test: {}, gecmis: [], odev: [], yapay: {}, ai: {} });
function coz(d, t, bilir) { let g = 0; while (!t.bitti && g++ < 200) { const i = t.cevap.length, q = t.sorular[i]; assert(q.sik.length === 4 && q.sik[q.d]); const b = bilir(q); motor.cevapla(d, t, i, b === true ? q.d : b === false ? (q.d + 1) % 4 : b, 20); } assert(t.bitti, 'test bitmedi'); return t.sonuc; }

{ // kesirleri bilmeyen öğrenci
  const d = bos(), zayif = new Set(['m02', 'm22', 'm23']);
  Object.keys(konular).forEach((id) => { motor.kd(d, id).okul = true; });
  const s = coz(d, motor.testBaslat(d, 'tespit', { ders: 'mat' }), (q) => !zayif.has(q.konu));
  assert.equal(s.toplam, dersler[0].birimler.flatMap((b) => b.konu).length * 2);
  for (const b of dersler[0].birimler) for (const id of b.konu) assert.equal(motor.seviye(d.konu[id]), zayif.has(id) ? 'eksik' : 'kazanildi', id);
  const p = motor.bugun(d);
  assert.equal(p.konu[0].konu, 'm02', 'önce temel kesir konusu önerilmeli'); assert.equal(p.konu[0].asama, 'ders');
  d.konu.m02.ders = true;
  coz(d, motor.testBaslat(d, 'alistirma', { konu: 'm02' }), () => true);
  assert.equal(motor.asama(d.konu.m02), 'kazanim');
  const f = coz(d, motor.testBaslat(d, 'kazanim', { konu: 'm02' }), (q) => q.z === 1);
  assert.equal(f.gecti, false); assert.equal(d.odev.length, 1); assert(Object.keys(d.yanilgi).length > 0); assert.equal(motor.asama(d.konu.m02), 'ders');
  coz(d, motor.testBaslat(d, 'odev', { odev: d.odev[0].id }), () => true); assert.equal(d.odev[0].durum, 'bitti');
  const g = coz(d, motor.testBaslat(d, 'kazanim', { konu: 'm02' }), () => true); assert(g.gecti); assert.equal(motor.seviye(d.konu.m02), 'kazanildi');
  assert.notEqual(motor.bugun(d).konu[0].konu, 'm02');
  Object.values(d.konu).forEach((k) => { if (k.tekrar) k.tekrar.t = 0; });
  const tk = motor.bugun(d).tekrar; assert.equal(tk.length, 3);
  coz(d, motor.testBaslat(d, 'tekrar'), () => false); tk.forEach((id) => assert.equal(d.konu[id].kazanildi, false));
  const r = motor.rapor(d); assert(r.eksik.length && r.yanilgi.length && r.ozet.soru > 50); JSON.stringify(r);
}
for (const x of dersler) { // "okulda görmedik" ve "bilmiyorum"
  const d = bos(); x.birimler.flatMap((b) => b.konu).forEach((id) => { motor.kd(d, id).okul = true; });
  const ilk = x.birimler[0].konu[0];
  coz(d, motor.testBaslat(d, 'tespit', { ders: x.id }), (q) => (q.konu === ilk ? -2 : -1));
  assert.equal(d.konu[ilk].okul, false); assert.equal(d.konu[ilk].n, 0);
  for (let i = 0; i < 6; i++) for (const id of Object.keys(x.konular)) coz(d, motor.testBaslat(d, i % 2 ? 'kazanim' : 'alistirma', { konu: id }), () => Math.random() < 0.6);
}
{ const d = bos(), t = motor.testBaslat(d, 'alistirma', { konu: 'f11' }); assert.equal(motor.testBaslat(d, 'alistirma', { konu: 'f11' }).id, t.id, 'yarım test devam etmeli'); assert.equal(motor.cevapla(d, t, 3, 0, 5), null); }
const y = require('../yapay'); assert.equal(y.gizle('ara 0532 123 45 67 ya da a.b@c.com, 12345678901'), 'ara [gizlendi] ya da [gizlendi], [gizlendi]'); assert.equal(y.gizle('3 + 5 = 8, 1453 ve 125000'), '3 + 5 = 8, 1453 ve 125000');
for (const t of ['Ölmek istiyorum', 'abim beni her gün dövüyor', 'Kendime zarar vermek istiyorum']) assert(y.tehlikeli(t), t);
for (const t of ['Bu soru beni öldürdü :)', 'kesirleri nasıl bölerim', 'bana payda eşitlemeyi anlat', 'Malazgirt savaşında kim öldü']) assert(!y.tehlikeli(t), t);
console.log('motor testleri geçti');
