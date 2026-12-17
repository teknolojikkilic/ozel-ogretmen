const express = require('express');
const crypto = require('crypto');
const path = require('path');
const depo = require('./depo');
const motor = require('./motor');
const yapay = require('./yapay');
const { dersler, konular, siniflar } = require('./icerik');

const uyg = express();
const CANLI = process.env.NODE_ENV === 'production' || !!process.env.RENDER;
uyg.set('trust proxy', 1);
uyg.disable('x-powered-by');
uyg.use((q, r, n) => {
  r.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" });
  if (CANLI) r.set('Strict-Transport-Security', 'max-age=31536000');
  n();
});
uyg.get('/saglik', (q, r) => r.json({ tamam: true }));
uyg.use(express.static(path.join(__dirname, 'public'), { maxAge: 0, etag: true }));
uyg.use('/api', express.json({ limit: '1mb' }), (q, r, n) => {
  r.set('Cache-Control', 'no-store');
  if (!depo.hazir) return r.status(503).json({ hata: depo.hata ? 'Veritabanına bağlanılamıyor. MONGODB_URI ayarını ve MongoDB Atlas ağ iznini kontrol edin.' : 'Site uyanıyor, birkaç saniye bekle.' });
  n();
});

/* ---------- giriş ---------- */
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const sifrele = (s) => { const tuz = crypto.randomBytes(16).toString('hex'); return { tuz, ozet: crypto.scryptSync(String(s), tuz, 32).toString('hex') }; };
const uyar = (s, k) => !!k && crypto.timingSafeEqual(crypto.scryptSync(String(s), k.tuz, 32), Buffer.from(k.ozet, 'hex'));
const cerez = (q) => { const m = /(?:^|;\s*)oo=([a-f0-9]{64})/.exec(q.headers.cookie || ''); return m && m[1]; };
const deneme = new Map();
function cokDenedi(q) {
  const t = Date.now(), ip = q.headers['cf-connecting-ip'] || q.ip;
  for (const [k, sinir] of [[ip, 8], ['*', 80]]) { const l = (deneme.get(k) || []).filter((x) => t - x < 9e5); deneme.set(k, l); if (l.length >= sinir) return true; }
  return false;
}
const yanlisDeneme = (q) => { for (const k of [q.headers['cf-connecting-ip'] || q.ip, '*']) deneme.set(k, [...(deneme.get(k) || []), Date.now()]); };
setInterval(() => { const t = Date.now(); for (const [k, l] of deneme) if (!l.some((x) => t - x < 9e5)) deneme.delete(k); }, 6e5).unref();

function oturumAc(r, rol) {
  const j = crypto.randomBytes(32).toString('hex'), gun = rol === 'veli' ? 30 : 120;
  depo.d.oturum = depo.d.oturum.filter((o) => o.son > Date.now()).slice(-30);
  depo.d.oturum.push({ h: sha(j), rol, son: Date.now() + gun * motor.GUN });
  r.cookie('oo', j, { httpOnly: true, sameSite: 'lax', secure: CANLI, maxAge: gun * motor.GUN, path: '/' });
}
const rolu = (q) => { const c = cerez(q), o = c && depo.d.oturum.find((x) => x.h === sha(c) && x.son > Date.now()); return o ? o.rol : null; };
const kim = (...roller) => (q, r, n) => { q.rol = rolu(q); if (!q.rol) return r.status(401).json({ hata: 'Giriş yapman gerekiyor.' }); if (!roller.includes(q.rol)) return r.status(403).json({ hata: 'Bu bölüm sana kapalı.' }); n(); };
const ikisi = kim('ogrenci', 'veli'), ogr = kim('ogrenci'), veli = kim('veli');
const sar = (f) => async (q, r) => { try { await f(q, r); } catch (e) { if (e instanceof yapay.YapayHata) return r.status(503).json({ hata: e.message }); if (e.kullanici || /^(Önce|Ders|Konu|Ödev|Bu test)/.test(e.message)) return r.status(400).json({ hata: e.message }); console.error(e); r.status(500).json({ hata: 'Bir şeyler ters gitti. Tekrar dene.' }); } };
const red = (m) => { const e = new Error(m); e.kullanici = true; throw e; };

const ogrKod = (s) => { if (!/^\d{4,8}$/.test(String(s || ''))) red('Öğrenci kodu 4-8 rakam olmalı.'); return String(s); };
const veliKod = (s) => { if (String(s || '').length < 8 || String(s).length > 100) red('Veli şifresi en az 8 karakter olmalı.'); return String(s); };
const adi = (s) => { const a = String(s || '').trim().replace(/\s+/g, ' '); if (!a || a.length > 24) red('Bir ad ya da takma ad yazın (en fazla 24 harf).'); return a; };

const sinifNo = (s) => { const n = +s; if (!siniflar[n]) red('Önce öğrencinin kaçıncı sınıfta olduğunu seçin.'); return n; };

uyg.get('/api/ben', (q, r) => r.json({ sinif: depo.d.ayar && rolu(q) ? motor.sinifi(depo.d) : null, siniflar: Object.keys(siniflar).map(Number), kurulu: !!depo.d.ayar, rol: depo.d.ayar ? rolu(q) : null, ad: depo.d.ayar && rolu(q) ? depo.d.ayar.ad : null, yapay: yapay.acik(), kalici: depo.kalici, bos: !depo.d.gecmis.length }));
uyg.post('/api/kurulum', sar(async (q, r) => {
  if (depo.d.ayar) return r.status(409).json({ hata: 'Site zaten kurulmuş. Giriş yapın.' });
  const { ad, sinif, kod, sifre } = q.body || {};
  const ayar = { ad: adi(ad), sinif: sinifNo(sinif), ogrenci: sifrele(ogrKod(kod)), veli: sifrele(veliKod(sifre)), t: Date.now() };
  depo.d.ayar = ayar; oturumAc(r, 'veli'); await depo.simdi(); r.json({ tamam: true });
}));
uyg.post('/api/giris', sar(async (q, r) => {
  if (!depo.d.ayar) red('Önce kurulum yapılmalı.');
  if (cokDenedi(q)) return r.status(429).json({ hata: 'Çok fazla yanlış deneme oldu. 15 dakika sonra tekrar dene.' });
  const { rol, kod } = q.body || {}, yedek = process.env.YENI_VELI_SIFRESI;
  const dogru = rol === 'veli' ? uyar(kod || '', depo.d.ayar.veli) || (!!yedek && yedek.length >= 8 && sha(String(kod)) === sha(yedek)) : rol === 'ogrenci' && uyar(kod || '', depo.d.ayar.ogrenci);
  if (!dogru) { yanlisDeneme(q); return r.status(401).json({ hata: rol === 'veli' ? 'Şifre yanlış.' : 'Kod yanlış. Velinden kontrol etmesini iste.' }); }
  oturumAc(r, rol); depo.kaydet(); r.json({ tamam: true });
}));
uyg.post('/api/cikis', (q, r) => { const c = cerez(q); if (c) depo.d.oturum = depo.d.oturum.filter((o) => o.h !== sha(c)); depo.kaydet(); r.clearCookie('oo', { path: '/' }); r.json({ tamam: true }); });

/* ---------- konular ---------- */
const kisa = (id) => ({ id, ad: konular[id].ad, ders: konular[id].ders, dersAd: konular[id].dersAd });
const odevGorunum = (o) => ({ id: o.id, konular: o.konular.filter((x) => konular[x]).map(kisa), adet: o.adet, son: o.son, veren: o.veren, not: o.not, durum: o.durum, sonuc: o.sonuc || null, test: depo.d.test[o.test] ? o.test : null, gecikti: o.durum === 'bekliyor' && o.son < Date.now() });
uyg.get('/api/bugun', ikisi, (q, r) => {
  const b = motor.bugun(depo.d);
  const yarim = Object.values(depo.d.test).filter((t) => !t.bitti && (t.tur !== 'tespit' || (t.sinif || 6) === motor.sinifi(depo.d))).sort((a, b2) => b2.bas - a.bas).slice(0, 3).map((t) => ({ id: t.id, tur: t.tur, turAd: motor.TUR[t.tur], ders: t.ders, konu: t.konu ? kisa(t.konu) : null, odev: t.odev, yapilan: t.cevap.length, toplam: t.plan.length }));
  r.json({ odev: b.odev.map(odevGorunum), tekrar: b.tekrar.map(kisa), konu: b.konu.map((x) => ({ ...x, ...kisa(x.konu) })), tespit: b.tespit.map((id) => { const d = dersler.find((x) => x.id === id); return { id, ad: d.ad }; }), bugun: b.bugun, yarim });
});
uyg.get('/api/harita', ikisi, (q, r) => r.json({ dersler: motor.harita(depo.d) }));
uyg.post('/api/okulda', ikisi, sar(async (q, r) => {
  const l = (q.body && q.body.konular) || {};
  Object.entries(l).slice(0, 100).forEach(([id, v]) => { if (konular[id]) motor.kd(depo.d, id).okul = !!v; });
  depo.kaydet(); r.json({ tamam: true });
}));
uyg.get('/api/konu/:id', ikisi, sar(async (q, r) => {
  const k = Object.hasOwn(konular, q.params.id) && konular[q.params.id]; if (!k) red('Konu bulunamadı');
  const s = motor.bak(depo.d, k.id);
  r.json({ id: k.id, ad: k.ad, ders: k.ders, dersAd: k.dersAd, kazanim: k.kazanim, kural: k.kural, anlatim: k.anlatim, ornek: k.ornek, baska: k.baska, ek: depo.d.anlatim[k.id] || null,
    durum: { m: s.n ? Math.round(s.m * 100) : null, seviye: motor.seviye(s), asama: motor.asama(s), ders: s.ders, neden: s.neden, deneme: s.deneme || 0, okul: motor.okulda(depo.d, k.id) },
    on: k.on.map((o) => ({ ...kisa(o), seviye: motor.seviye(motor.bak(depo.d, o)) })), yanilgi: Object.values(depo.d.yanilgi).filter((y) => y.konu === k.id).map((y) => y.y) });
}));
uyg.post('/api/konu/:id/okudum', ogr, sar(async (q, r) => { if (!Object.hasOwn(konular, q.params.id)) red('Konu bulunamadı'); motor.kd(depo.d, q.params.id).ders = true; depo.kaydet(); r.json({ tamam: true }); }));
uyg.post('/api/konu/:id/anlat', ogr, sar(async (q, r) => {
  if (!Object.hasOwn(konular, q.params.id)) red('Konu bulunamadı');
  const metin = await yapay.anlat(depo.d, q.params.id);
  depo.d.anlatim[q.params.id] = { metin, t: Date.now() }; depo.kaydet(); r.json({ metin });
}));

/* ---------- testler ---------- */
const soruGorunum = (t) => {
  const i = t.cevap.length, s = t.sorular[i]; if (t.bitti || !s) return null;
  return { no: i, s: s.s, sik: s.sik.map((x) => x.t), sekil: s.sekil, konu: kisa(s.konu), yapay: s.kaynak === 'yapay', z: s.z };
};
const testGorunum = (t) => ({ id: t.id, tur: t.tur, turAd: motor.TUR[t.tur], ders: t.ders, dersAd: t.ders ? dersler.find((x) => x.id === t.ders).ad : null, konu: t.konu ? kisa(t.konu) : null, odev: t.odev, aninda: motor.aninda(t), toplam: t.bitti ? t.sorular.length : t.plan.length, soru: soruGorunum(t), bitti: !!t.bitti, sonuc: t.bitti ? sonucGorunum(t) : null });
const sonucGorunum = (t) => ({ ...t.sonuc, konular: t.sonuc.konular.map((x) => ({ ...x, ...kisa(x.konu), seviye: motor.seviye(motor.bak(depo.d, x.konu)), neden: motor.bak(depo.d, x.konu).neden })),
  sorular: t.sorular.map((s, i) => ({ no: i, s: s.s, sik: s.sik.map((x) => x.t), sekil: s.sekil, d: s.d, secim: t.cevap[i].secim, dogru: t.cevap[i].dogru, gorulmedi: t.cevap[i].gorulmedi, a: s.a, konu: s.konu, konuAd: konular[s.konu].ad, yapay: s.kaynak === 'yapay' })) });
uyg.post('/api/test', ogr, sar(async (q, r) => {
  const { tur, ders, konu, odev } = q.body || {};
  if (!motor.TUR[tur]) red('Bu test türü yok');
  if ((tur === 'alistirma' || tur === 'kazanim') && !Object.hasOwn(konular, konu)) red('Konu bulunamadı');
  const t = motor.testBaslat(depo.d, tur, { ders: tur === 'tespit' ? ders : null, konu: tur === 'alistirma' || tur === 'kazanim' ? konu : null, odev: tur === 'odev' ? odev : null });
  depo.kaydet(); r.json(testGorunum(t));
  // Alıştırma çözülürken kazanım testi için yeni soru hazırlanır.
  if (tur === 'alistirma' && !t.cevap.length && motor.tazeSayisi(depo.d, konu) - t.plan.length < 5) yeniSoru([konu]);
}));
async function yeniSoru(l) { if (yapay.acik()) for (const k of l) if (await yapay.soruUret(depo.d, k)) depo.kaydet(); }
uyg.get('/api/test/:id', ikisi, sar(async (q, r) => { const t = Object.hasOwn(depo.d.test, q.params.id) && depo.d.test[q.params.id]; if (!t) red('Bu test bulunamadı'); if (q.rol === 'veli' && !t.bitti) red('Bu test henüz bitmedi'); r.json(testGorunum(t)); }));
uyg.post('/api/test/:id/cevap', ogr, sar(async (q, r) => {
  const t = Object.hasOwn(depo.d.test, q.params.id) && depo.d.test[q.params.id]; if (!t) red('Bu test bulunamadı');
  const { no, secim, sn } = q.body || {};
  if (!Number.isInteger(no) || !Number.isInteger(secim) || secim < -2 || secim > 3) red('Bu test cevabı okunamadı');
  const c = motor.cevapla(depo.d, t, no, secim, sn);
  if (!c) return r.status(409).json({ hata: 'Bu soru zaten cevaplanmış.', test: testGorunum(t) });
  if (c.bitti) {
    await depo.simdi();
    // Yazılı sorusu azalan konuya arka planda yeni soru hazırla
    yeniSoru(t.sonuc.konular.map((k) => k.konu).filter((k) => motor.tazeSayisi(depo.d, k) < 5));
  } else depo.kaydet();
  r.json({ geri: c.geri, test: testGorunum(t) });
}));
uyg.post('/api/bildir', ogr, sar(async (q, r) => {
  const { test, no } = q.body || {}, t = Object.hasOwn(depo.d.test, String(test)) && depo.d.test[test], s = t && t.sorular[no]; if (!s) red('Bu test sorusu bulunamadı');
  if (s.kaynak === 'yapay') depo.d.yapay[s.konu] = (depo.d.yapay[s.konu] || []).filter((x) => x.s !== s.s);
  if (!depo.d.bildiri.some((b) => b.s === s.s)) depo.d.bildiri.push({ t: Date.now(), konu: s.konu, s: s.s, dogru: s.sik[s.d].t, yapay: s.kaynak === 'yapay' });
  depo.d.bildiri = depo.d.bildiri.slice(-50); depo.kaydet(); r.json({ tamam: true });
}));

/* ---------- öğretmene sor ---------- */
uyg.get('/api/sohbet', ikisi, (q, r) => r.json({ yapay: yapay.acik(), sohbet: depo.d.sohbet.slice(q.rol === 'veli' ? -60 : -1).map((s) => ({ ...s, konu: s.konu && konular[s.konu] ? kisa(s.konu) : null })) }));
let soruyor = false;
uyg.post('/api/sor', ogr, sar(async (q, r) => {
  const metin = String((q.body && q.body.metin) || '').trim(), konu = q.body && Object.hasOwn(konular, String(q.body.konu)) ? q.body.konu : null;
  if (!metin) red('Önce sorunu yaz.'); if (metin.length > 800) red('Önce sorunu biraz kısalt (en fazla 800 harf).');
  if (soruyor) return r.status(429).json({ hata: 'Önceki sorunun cevabı geliyor, biraz bekle.' });
  let s = q.body.yeni ? null : depo.d.sohbet[depo.d.sohbet.length - 1];
  if (!s || s.konu !== konu || Date.now() - s.son > 6 * 36e5 || s.mesaj.length >= 60) s = { id: motor.kimlik(), konu, t: Date.now(), son: Date.now(), mesaj: [] };
  soruyor = true;
  try {
    const temiz = yapay.gizle(metin);
    const son = s.mesaj.slice(-8); while (son.length && son[0].r !== 'o') son.shift();
    const cevap = await yapay.sor(depo.d, konu, [...son, { r: 'o', t: temiz }]);
    s.mesaj.push({ r: 'o', t: temiz, z: Date.now() }, { r: 'a', t: cevap, z: Date.now() }); s.son = Date.now();
    if (!depo.d.sohbet.includes(s)) { depo.d.sohbet.push(s); if (depo.d.sohbet.length > 80) depo.d.sohbet.shift(); }
    depo.kaydet(); r.json({ sohbet: { ...s, konu: konu ? kisa(konu) : null } });
  } finally { soruyor = false; }
}));

/* ---------- veli ---------- */
uyg.get('/api/rapor', ikisi, (q, r) => { const x = motor.rapor(depo.d); if (q.rol !== 'veli') delete x.gecmis; r.json({ ...x, ad: depo.d.ayar.ad, kalici: depo.kalici, yapay: yapay.acik(), odev: depo.d.odev.slice().reverse().slice(0, 40).map(odevGorunum), bildiri: q.rol === 'veli' ? depo.d.bildiri.slice().reverse().map((b) => ({ ...b, konu: konular[b.konu].ad })) : undefined }); });
uyg.post('/api/odev', veli, sar(async (q, r) => {
  const { konular: l, adet, gun, not } = q.body || {};
  const k = Array.isArray(l) ? [...new Set(l)].filter((x) => Object.hasOwn(konular, x)).slice(0, 5) : [];
  if (!k.length) red('Ödev için en az bir konu seçin.');
  if (!/^\d{4}-\d\d-\d\d$/.test(gun || '') || isNaN(Date.parse(gun)) || gun < motor.gunAdi()) red('Ödev için bugün ya da sonrası bir gün seçin.');
  const o = motor.odevVer(depo.d, { konular: k, adet: Math.max(4, Math.min(20, Math.round(+adet) || 8)), gun, veren: 'veli', not: String(not || '').trim() });
  await depo.simdi(); r.json({ odev: odevGorunum(o) });
}));
uyg.delete('/api/odev/:id', veli, sar(async (q, r) => {
  for (const t of Object.values(depo.d.test)) if (t.odev === q.params.id && !t.bitti) delete depo.d.test[t.id];
  depo.d.odev = depo.d.odev.filter((o) => o.id !== q.params.id); await depo.simdi(); r.json({ tamam: true });
}));
uyg.post('/api/ayar', veli, sar(async (q, r) => {
  const { ad, sinif, kod, sifre } = q.body || {}, a = { ...depo.d.ayar }, yeniSinif = sinif ? sinifNo(sinif) : null;
  if (ad) a.ad = adi(ad);
  if (kod) { a.ogrenci = sifrele(ogrKod(kod)); depo.d.oturum = depo.d.oturum.filter((o) => o.rol !== 'ogrenci'); }
  if (sifre) { a.veli = sifrele(veliKod(sifre)); const c = sha(cerez(q)); depo.d.oturum = depo.d.oturum.filter((o) => o.rol !== 'veli' || o.h === c); }
  depo.d.ayar = a; if (yeniSinif && yeniSinif !== motor.sinifi(depo.d)) motor.sinifDegistir(depo.d, yeniSinif);
  await depo.simdi(); r.json({ tamam: true, ad: a.ad, sinif: motor.sinifi(depo.d) });
}));
uyg.post('/api/sifirla', veli, sar(async (q, r) => {
  if (cokDenedi(q)) return r.status(429).json({ hata: 'Çok fazla yanlış deneme oldu. 15 dakika sonra tekrar deneyin.' });
  if (!uyar((q.body && q.body.sifre) || '', depo.d.ayar.veli)) { yanlisDeneme(q); red('Önce veli şifrenizi doğru yazın.'); }
  await depo.sifirla(); r.clearCookie('oo', { path: '/' }); r.json({ tamam: true });
}));

/* ---------- cihaz yedeği (kalıcı veritabanı bağlanana kadar) ---------- */
const YEDEK = ['konu', 'tespit', 'yanilgi', 'gecmis', 'odev'];
uyg.get('/api/yedek', ogr, (q, r) => r.json(Object.fromEntries(YEDEK.map((a) => [a, depo.d[a]]))));
uyg.post('/api/yedek', ogr, sar(async (q, r) => {
  if (depo.d.gecmis.length) return r.json({ tamam: false });
  const b = q.body || {}, say = (x, e = 0) => (Number.isFinite(x) ? x : e), m = (x, n = 200) => (typeof x === 'string' ? x.slice(0, n) : null), o = (x) => (x && typeof x === 'object' ? x : {});
  for (const [id, k] of Object.entries(o(b.konu))) if (Object.hasOwn(konular, id) && k) Object.assign(motor.kd(depo.d, id), { m: Math.max(0, Math.min(1, say(k.m))), n: say(k.n), dogru: say(k.dogru), kazanildi: !!k.kazanildi, okul: typeof k.okul === 'boolean' ? k.okul : null, ders: !!k.ders, son: say(k.son), deneme: say(k.deneme), neden: m(k.neden), tekrar: k.tekrar ? { t: say(k.tekrar.t), adim: Math.max(0, Math.min(3, Math.round(say(k.tekrar.adim)))) } : null, gorulen: Array.isArray(k.gorulen) ? k.gorulen.filter((x) => typeof x === 'string').map((x) => x.slice(0, 8)).slice(-80) : [] });
  for (const s of Object.keys(siniflar)) for (const x of dersler) { const a = motor.tespitAdi(+s, x.id); if (o(b.tespit)[a]) depo.d.tespit[a] = { t: say(b.tespit[a].t) }; }
  Object.values(o(b.yanilgi)).slice(0, 200).forEach((y) => { if (y && Object.hasOwn(konular, y.konu) && m(y.y)) depo.d.yanilgi[motor.yAnahtar(y.konu, m(y.y))] = { konu: y.konu, y: m(y.y), n: say(y.n, 1), temiz: say(y.temiz), son: say(y.son) }; });
  (Array.isArray(b.gecmis) ? b.gecmis.slice(-1500) : []).forEach((g) => { if (g && motor.TUR[g.tur] && dersler.some((x) => x.id === g.ders)) depo.d.gecmis.push({ t: say(g.t), gun: m(g.gun, 10) || motor.gunAdi(say(g.t)), tur: g.tur, id: m(g.id, 20), ders: g.ders, konular: (Array.isArray(g.konular) ? g.konular : []).filter((x) => Object.hasOwn(konular, x)), dogru: say(g.dogru), toplam: say(g.toplam), sn: say(g.sn), gecti: g.gecti === true ? true : g.gecti === false ? false : null }); });
  (Array.isArray(b.odev) ? b.odev.slice(-200) : []).forEach((v) => { const l = v && Array.isArray(v.konular) ? v.konular.filter((x) => Object.hasOwn(konular, x)).slice(0, 5) : []; if (l.length && !depo.d.odev.some((x) => x.id === v.id)) depo.d.odev.push({ id: /^[a-f0-9]{12}$/.test(v.id) ? v.id : motor.kimlik(), konular: l, adet: Math.max(4, Math.min(20, Math.round(say(v.adet, 8)))), son: say(v.son), gun: m(v.gun, 10), veren: v.veren === 'veli' ? 'veli' : 'ogretmen', not: m(v.not) || '', durum: v.durum === 'bitti' ? 'bitti' : 'bekliyor', t: say(v.t), sonuc: v.sonuc ? { dogru: say(v.sonuc.dogru), toplam: say(v.sonuc.toplam) } : undefined }); });
  await depo.simdi(); r.json({ tamam: true });
}));

uyg.use('/api', (q, r) => r.status(404).json({ hata: 'Bulunamadı' }));
uyg.use((e, q, r, n) => { if (e.type === 'entity.parse.failed' || e.type === 'entity.too.large') return r.status(400).json({ hata: 'İstek okunamadı' }); console.error(e); r.status(500).json({ hata: 'Bir şeyler ters gitti.' }); });

const kapi = process.env.PORT || 3000;
if (require.main === module) {
  const s = uyg.listen(kapi, () => console.log(`Özel Öğretmen ${kapi} kapısında. Yapay zekâ: ${yapay.acik() ? yapay.saglayici() : 'kapalı'}, kayıt: ${depo.kalici ? 'MongoDB' : 'geçici'}`));
  depo.baglan();
  const kapat = async () => { s.close(); try { await depo.bitir(); } finally { process.exit(0); } };
  process.on('SIGTERM', kapat); process.on('SIGINT', kapat);
}
module.exports = uyg;
