// Öğretmenin "aklı": seviye tespiti, soru seçimi, eksik analizi, kazanım, ödev ve tekrar planı.
const { konular, siniflar, plan } = require('./icerik');
const { karistir, sec } = require('./icerik/uretec');
const crypto = require('crypto');

const GUN = 864e5;
const ADIM = [3, 7, 21, 45]; // kazanılan konunun tekrar aralıkları (gün)
const kimlik = () => crypto.randomBytes(6).toString('hex');
const yAnahtar = (konu, y) => konu + '|' + y.replace(/[.$]/g, ''); // MongoDB alan adında nokta olmasın
const ozet = (s) => crypto.createHash('sha1').update(s).digest('base64').slice(0, 8);
const gunAdi = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
const gunSonu = (gun) => new Date(gun + 'T23:59:59+03:00').getTime();
const TUR = { tespit: 'Seviye tespiti', alistirma: 'Alıştırma', kazanim: 'Kazanım testi', tekrar: 'Tekrar', odev: 'Ödev' };

function kd(d, id) { // konunun öğrenci durumu
  return (d.konu[id] = d.konu[id] || { m: 0, n: 0, dogru: 0, kazanildi: false, okul: null, ders: false, son: 0, tekrar: null, gorulen: [], neden: null, deneme: 0 });
}
const bak = (d, id) => d.konu[id] || { m: 0, n: 0, dogru: 0, kazanildi: false, okul: null, ders: false, son: 0, tekrar: null, gorulen: [], neden: null, deneme: 0 };
const seviye = (k) => (k.kazanildi ? 'kazanildi' : k.n === 0 ? 'bilinmiyor' : k.m < 0.45 ? 'eksik' : 'gelisiyor');

// Öğrencinin sınıfı ve o sınıfın dersleri. Sınıf sorulmadan önce açılmış kayıtlar 6. sınıftır.
const sinifi = (d) => (d.ayar && siniflar[d.ayar.sinif] ? d.ayar.sinif : 6);
const dersleri = (d) => siniflar[sinifi(d)];
const uygun = (d, id) => !!plan[sinifi(d)][id] || konular[id].sinif < sinifi(d); // bu yılın ya da önceki yılların konusu
const tespitAdi = (sinif, ders) => (sinif === 6 ? ders : `${sinif}-${ders}`);
const tespitVar = (d, ders) => !!d.tespit[tespitAdi(sinifi(d), ders)];
function sinifDegistir(d, yeni) {
  const eski = sinifi(d); d.ayar = { ...d.ayar, sinif: yeni };
  // Sınıf büyüyünce geçen yıl "işlenmedi" denen konular artık işlenmiş sayılır. Kazanılanlar ve eksikler aynen kalır.
  if (yeni > eski) for (const [id, k] of Object.entries(d.konu)) if (konular[id] && konular[id].sinif < yeni && k.okul === false) k.okul = null;
}

const SIRA = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
function okulda(d, id, t = Date.now()) {
  const o = bak(d, id).okul;
  if (o !== null && o !== undefined) return o;
  const yer = plan[sinifi(d)][id]; if (!yer) return uygun(d, id);
  const [, ay, gun] = gunAdi(t).split('-').map(Number);
  if (ay === 7 || ay === 8) return true;
  const i = SIRA.indexOf(ay), j = SIRA.indexOf(yer.ay);
  return j < i || (j === i && gun >= 15);
}

/* ---------- soru seçimi ---------- */
function soruSec(d, id, z, yasak = new Set()) {
  const k = konular[id], durum = bak(d, id);
  const sira = new Map(durum.gorulen.map((h, i) => [h, i]));
  const hazirla = (q, kaynak) => ({ konu: id, z: q.z, s: q.s, sik: q.sik, a: q.a, sekil: q.sekil || null, kaynak });
  for (const zz of [z, z === 2 ? 1 : 2, z === 3 ? 1 : 3]) {
    const aday = [];
    k.sorular.filter((q) => q[0] === zz).forEach((q) => aday.push(hazirla({ z: zz, s: q[1], sik: q[2].map((t) => ({ t, y: null })), a: q[3] }, 'banka')));
    (d.yapay[id] || []).filter((q) => q.z === zz).forEach((q) => aday.push(hazirla({ ...q, sik: q.sik.map((t) => ({ t, y: null })) }, 'yapay')));
    for (const f of k.uret) for (let i = 0; i < 25; i++) { const q = f(); if (q && q.z === zz) { aday.push(hazirla(q, 'uretec')); break; } if (q) break; }
    const uygun = aday.filter((q) => !yasak.has(ozet(q.s)));
    if (!uygun.length) continue;
    const taze = uygun.filter((q) => !sira.has(ozet(q.s)));
    const s = taze.length ? sec(taze) : uygun.sort((a, b) => sira.get(ozet(a.s)) - sira.get(ozet(b.s)))[0];
    const sik = karistir(s.sik.map((x, i) => ({ ...x, d: i === 0 })));
    return { konu: id, z: s.z, s: s.s, a: s.a, sekil: s.sekil, kaynak: s.kaynak, sik: sik.map(({ t, y }) => ({ t, y })), d: sik.findIndex((x) => x.d) };
  }
  return null;
}
const tazeSayisi = (d, id) => { const g = new Set(bak(d, id).gorulen); const u = konular[id].uret.length; return u > 2 ? 99 : u + [...konular[id].sorular.map((q) => q[1]), ...(d.yapay[id] || []).map((q) => q.s)].filter((s) => !g.has(ozet(s))).length; };

/* ---------- test akışı ---------- */
function testBaslat(d, tur, o = {}) {
  const acik = Object.values(d.test).find((t) => !t.bitti && t.tur === tur && (tur !== 'tespit' || (t.sinif || 6) === sinifi(d)) && (t.ders || null) === (o.ders || null) && (t.konu || null) === (o.konu || null) && (t.odev || null) === (o.odev || null));
  if (acik) return acik;
  let sorulacak = [];
  if (tur === 'tespit') {
    const ders = dersleri(d).find((x) => x.id === o.ders); if (!ders) throw new Error('Ders bulunamadı');
    const l = ders.birimler.flatMap((b) => b.konu).filter((id) => okulda(d, id));
    if (!l.length) throw new Error('Önce okulda işlenen konuları seçin');
    sorulacak = [...l.map((konu) => ({ konu, tur: 1 })), ...l.map((konu) => ({ konu, tur: 2 }))];
  } else if (tur === 'alistirma') {
    // Yazılı sorusu az olan konuda alıştırma kısa tutulur ki kazanım testine yeni soru kalsın.
    if (!konular[o.konu]) throw new Error('Konu bulunamadı');
    sorulacak = Array.from({ length: tazeSayisi(d, o.konu) >= 11 ? 6 : 4 }, () => ({ konu: o.konu }));
  }
  else if (tur === 'kazanim') sorulacak = [1, 2, 2, 3, 3].map((z) => ({ konu: o.konu, z }));
  else if (tur === 'tekrar') sorulacak = tekrarKonulari(d).slice(0, 3).flatMap((konu) => [2, 2, 3].map((z) => ({ konu, z })));
  else if (tur === 'odev') {
    const v = d.odev.find((x) => x.id === o.odev); if (!v) throw new Error('Ödev bulunamadı');
    sorulacak = Array.from({ length: v.adet }, (_, i) => ({ konu: v.konular[i % v.konular.length], z: [1, 2, 2, 3][Math.floor(i / v.konular.length) % 4] }));
  }
  if (!sorulacak.length) throw new Error('Bu test için soru bulunamadı');
  if (sorulacak.some((p) => !konular[p.konu])) throw new Error('Konu bulunamadı');
  const t = { id: kimlik(), tur, sinif: sinifi(d), ders: o.ders || null, konu: o.konu || null, odev: o.odev || null, plan: sorulacak, sorular: [], cevap: [], bas: Date.now(), bitti: null, sonuc: null };
  d.test[t.id] = t;
  siradaki(d, t);
  return t;
}
function siradaki(d, t) {
  while (t.sorular.length < t.plan.length) {
    const p = t.plan[t.sorular.length];
    let z = p.z;
    if (t.tur === 'tespit') {
      if (p.tur === 1) z = 2;
      else {
        const ilk = t.sorular.findIndex((s) => s && s.konu === p.konu);
        if (ilk < 0 || t.cevap[ilk].gorulmedi) { t.plan.splice(t.sorular.length, 1); continue; }
        z = t.cevap[ilk].dogru ? 3 : 1;
      }
    } else if (t.tur === 'alistirma') {
      const c = t.cevap, n = c.length;
      if (!n) { const m = bak(d, p.konu).m; z = m < 0.45 ? 1 : m < 0.75 ? 2 : 3; }
      else z = Math.max(1, Math.min(3, t.sorular[n - 1].z + (c[n - 1].dogru ? 1 : -1)));
    }
    const q = soruSec(d, p.konu, z, new Set(t.sorular.map((s) => ozet(s.s))));
    if (!q) { t.plan.splice(t.sorular.length, 1); continue; }
    t.sorular.push(q);
    const k = kd(d, p.konu), h = ozet(q.s);
    k.gorulen = k.gorulen.filter((x) => x !== h); k.gorulen.push(h); if (k.gorulen.length > 80) k.gorulen.shift();
    return true;
  }
  return false;
}
const aninda = (t) => t.tur === 'alistirma' || t.tur === 'tekrar';

// secim: 0-3, -1 = bilmiyorum, -2 = okulda görmedik (yalnız tespitte)
function cevapla(d, t, no, secim, sn) {
  if (t.bitti || no !== t.cevap.length || !t.sorular[no]) return null;
  const q = t.sorular[no], gorulmedi = secim === -2 && t.tur === 'tespit';
  const dogru = secim === q.d;
  t.cevap.push({ secim, dogru, gorulmedi, sn: Math.max(1, Math.min(180, Math.round(+sn || 0))) });
  const k = kd(d, q.konu);
  if (gorulmedi) k.okul = false;
  else {
    k.n++; if (dogru) k.dogru++; k.son = Date.now();
    if (t.tur !== 'tespit') {
      const g = dogru ? [0.10, 0.17, 0.24][q.z - 1] : [0.24, 0.18, 0.12][q.z - 1];
      k.m += g * ((dogru ? 1 : 0) - k.m);
    }
    const y = secim >= 0 && !dogru && q.sik[secim].y;
    if (y) { const a = yAnahtar(q.konu, y), v = d.yanilgi[a] || { konu: q.konu, y, n: 0, temiz: 0 }; v.n++; v.temiz = 0; v.son = Date.now(); d.yanilgi[a] = v; }
    // Aynı tuzağın bulunduğu soruyu doğru çözerse yanılgı yavaş yavaş silinir.
    if (dogru) q.sik.forEach((s) => { const a = s.y && yAnahtar(q.konu, s.y); if (a && d.yanilgi[a] && ++d.yanilgi[a].temiz >= 3) delete d.yanilgi[a]; });
  }
  const geri = aninda(t) ? { dogru, dogruSik: q.d, aciklama: q.a, yanilgi: secim >= 0 && !dogru ? q.sik[secim].y : null, kural: !dogru ? konular[q.konu].kural : null } : null;
  const devam = siradaki(d, t);
  if (!devam) bitir(d, t);
  return { geri, bitti: !devam };
}

function bitir(d, t) {
  t.bitti = Date.now();
  const grup = {};
  t.sorular.forEach((q, i) => { const c = t.cevap[i]; if (c.gorulmedi) return; const g = (grup[q.konu] = grup[q.konu] || { konu: q.konu, dogru: 0, toplam: 0, dizi: [] }); g.toplam++; if (c.dogru) g.dogru++; g.dizi.push(c.dogru); });
  const liste = Object.values(grup), dogru = liste.reduce((a, g) => a + g.dogru, 0), toplam = liste.reduce((a, g) => a + g.toplam, 0);
  const sn = t.cevap.reduce((a, c) => a + c.sn, 0);
  const s = { dogru, toplam, sn, konular: liste.map(({ konu, dogru: x, toplam: y }) => ({ konu, dogru: x, toplam: y })), yanilgilar: [], gecti: null };
  const ys = {}; t.sorular.forEach((q, i) => { const c = t.cevap[i]; const y = c.secim >= 0 && !c.dogru && q.sik[c.secim].y; if (y) ys[y] = (ys[y] || 0) + 1; });
  s.yanilgilar = Object.entries(ys).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([y, n]) => ({ y, n }));

  if (t.tur === 'tespit') {
    liste.forEach((g) => {
      const k = kd(d, g.konu), [a, b] = g.dizi;
      k.m = b === undefined ? (a ? 0.6 : 0.3) : a && b ? 0.86 : a ? 0.6 : b ? 0.4 : 0.15;
      k.kazanildi = !!(a && b); k.ders = k.kazanildi || k.ders; k.deneme = 0;
      k.tekrar = k.kazanildi ? { t: Date.now() + 7 * GUN, adim: 1 } : null;
      k.neden = a && b ? 'Seviye tespitinde orta ve zor soru doğru çözüldü' : a ? 'Orta soru çözüldü, zor soruda takılma var' : b ? 'Kolay soru çözüldü, orta soruda takılma var' : 'Seviye tespitinde iki soru da çözülemedi';
    });
    d.tespit[tespitAdi(t.sinif || 6, t.ders)] = { t: Date.now() };
  }
  if (t.tur === 'kazanim') {
    const k = kd(d, t.konu); s.gecti = dogru >= 4;
    if (s.gecti) { k.kazanildi = true; k.m = Math.max(k.m, 0.85); k.tekrar = { t: Date.now() + ADIM[0] * GUN, adim: 0 }; k.deneme = 0; k.neden = `Kazanım testi ${dogru}/${toplam} ile geçildi`; }
    else {
      k.kazanildi = false; k.tekrar = null; k.deneme = (k.deneme || 0) + 1; k.m = Math.min(k.m, dogru >= 3 ? 0.6 : 0.4); k.ders = false;
      k.neden = `Kazanım testi ${dogru}/${toplam} oldu, konu tekrar çalışılacak`;
      if (d.odev.filter((o) => o.durum === 'bekliyor' && o.veren === 'ogretmen').length < 3 && !d.odev.some((o) => o.durum === 'bekliyor' && o.konular.includes(t.konu)))
        s.odev = odevVer(d, { konular: [t.konu], adet: 8, gun: gunAdi(Date.now() + 2 * GUN), veren: 'ogretmen', not: 'Kazanım testinde takıldığın konu' }).id;
    }
  }
  if (t.tur === 'tekrar') liste.forEach((g) => {
    const k = kd(d, g.konu);
    if (g.dogru >= Math.ceil(g.toplam * 0.6)) { const a = Math.min(ADIM.length - 1, (k.tekrar ? k.tekrar.adim : 0) + 1); k.tekrar = { t: Date.now() + ADIM[a] * GUN, adim: a }; k.neden = 'Tekrarda hatırlandı'; }
    else { k.kazanildi = false; k.tekrar = null; k.m = Math.min(k.m, 0.55); k.ders = false; k.neden = 'Tekrarda unutulduğu görüldü'; }
  });
  if (t.tur === 'odev') { const o = d.odev.find((x) => x.id === t.odev); if (o) { o.durum = 'bitti'; o.test = t.id; o.sonuc = { dogru, toplam }; o.bitis = Date.now(); } }
  if (toplam) d.gecmis.push({ t: Date.now(), gun: gunAdi(), tur: t.tur, id: t.id, ders: t.ders || konular[t.sorular[0].konu].ders, konular: liste.map((g) => g.konu), dogru, toplam, sn, gecti: s.gecti });
  if (d.gecmis.length > 1500) d.gecmis.splice(0, d.gecmis.length - 1500);
  t.sonuc = s; delete t.plan;
  const biten = Object.values(d.test).filter((x) => x.bitti).sort((a, b) => a.bitti - b.bitti);
  biten.slice(0, Math.max(0, biten.length - 40)).forEach((x) => delete d.test[x.id]);
}

/* ---------- plan, ödev, rapor ---------- */
const tekrarKonulari = (d, t = Date.now()) => Object.keys(d.konu).filter((id) => konular[id] && uygun(d, id) && d.konu[id].kazanildi && d.konu[id].tekrar && d.konu[id].tekrar.t <= t).sort((a, b) => d.konu[a].tekrar.t - d.konu[b].tekrar.t);
function odevVer(d, o) {
  const v = { id: kimlik(), konular: o.konular, adet: o.adet, son: gunSonu(o.gun), gun: o.gun, veren: o.veren, not: (o.not || '').slice(0, 200), durum: 'bekliyor', t: Date.now() };
  d.odev.push(v); if (d.odev.length > 200) d.odev.splice(0, d.odev.length - 200);
  return v;
}
// Temeli sallanan konuyu değil, önce onun altındaki eksik konuyu öner.
function kokeIn(d, id, iz = new Set()) {
  iz.add(id);
  for (const o of konular[id].on) if (!iz.has(o)) { const k = bak(d, o); if (k.n > 0 && !k.kazanildi && k.m < 0.45) return kokeIn(d, o, iz); }
  return id;
}
const asama = (k) => (!k.ders ? 'ders' : k.m < 0.6 ? 'alistirma' : 'kazanim');
function siradakiKonu(d, haric = []) {
  const son = d.gecmis.length ? d.gecmis[d.gecmis.length - 1] : null;
  const l = Object.values(konular).filter((k) => { const x = bak(d, k.id); return x.n > 0 && !x.kazanildi && uygun(d, k.id) && okulda(d, k.id) && !haric.includes(k.id); })
    .map((k) => ({ id: k.id, p: bak(d, k.id).m + (son && son.ders === k.ders && son.gun !== gunAdi() ? 0.2 : 0) - (Date.now() - bak(d, k.id).son < 2 * GUN && bak(d, k.id).ders ? 0.25 : 0) }))
    .sort((a, b) => a.p - b.p);
  if (!l.length) return null;
  const id = kokeIn(d, l[0].id), k = bak(d, id);
  const neden = id !== l[0].id ? `"${konular[l[0].id].ad}" konusu buna dayanıyor, önce temeli sağlamlaştıralım.` : (k.neden || 'Bu konuda eksiğin var.') + (/[.!?]$/.test(k.neden || '.') ? '' : '.');
  return { konu: id, asama: asama(k), neden };
}
function bugun(d) {
  const odev = d.odev.filter((o) => o.durum === 'bekliyor').sort((a, b) => a.son - b.son);
  const tekrar = tekrarKonulari(d).slice(0, 3);
  const ilk = siradakiKonu(d);
  const ikinci = ilk && siradakiKonu(d, [ilk.konu, ...Object.keys(konular).filter((x) => konular[x].ders === konular[ilk.konu].ders)]);
  const tespit = dersleri(d).filter((x) => !tespitVar(d, x.id)).map((x) => x.id);
  const b = gunAdi(), bg = d.gecmis.filter((g) => g.gun === b);
  return { odev, tekrar, konu: [ilk, ikinci].filter(Boolean), tespit, bugun: { soru: bg.reduce((a, g) => a + g.toplam, 0), dk: Math.round(bg.reduce((a, g) => a + g.sn, 0) / 60) } };
}
function harita(d) {
  return dersleri(d).map((x) => ({
    id: x.id, ad: x.ad, tespit: tespitVar(d, x.id),
    birimler: x.birimler.map((b) => ({ ad: b.ad, konular: b.konu.map((id) => { const k = bak(d, id); return { id, ad: konular[id].ad, m: k.n ? Math.round(k.m * 100) : null, seviye: seviye(k), okul: okulda(d, id), n: k.n, dogru: k.dogru, neden: k.neden, tekrar: k.tekrar ? k.tekrar.t : null }; }) }))
  }));
}
function rapor(d) {
  const h = harita(d), simdi = Date.now();
  const tum = h.flatMap((x) => x.birimler.flatMap((b) => b.konular.map((k) => ({ ...k, ders: x.ad }))));
  const gunler = Array.from({ length: 7 }, (_, i) => { const g = gunAdi(simdi - (6 - i) * GUN), l = d.gecmis.filter((x) => x.gun === g); return { gun: g, soru: l.reduce((a, x) => a + x.toplam, 0), dk: Math.round(l.reduce((a, x) => a + x.sn, 0) / 60) }; });
  const hafta = d.gecmis.filter((x) => simdi - x.t < 7 * GUN);
  const eksik = tum.filter((k) => k.okul && (k.seviye === 'eksik' || k.seviye === 'gelisiyor')).sort((a, b) => a.m - b.m).slice(0, 8);
  const yanilgi = Object.values(d.yanilgi).filter((y) => konular[y.konu]).sort((a, b) => b.n - a.n || b.son - a.son).slice(0, 8).map((y) => ({ y: y.y, n: y.n, konu: konular[y.konu].ad, ders: konular[y.konu].dersAd }));
  return {
    gunler, eksik, yanilgi, harita: h,
    ozet: { soru: hafta.reduce((a, x) => a + x.toplam, 0), dogru: hafta.reduce((a, x) => a + x.dogru, 0), dk: Math.round(hafta.reduce((a, x) => a + x.sn, 0) / 60), kazanilan: Object.entries(d.konu).filter(([id, k]) => konular[id] && k.kazanildi).length, bakilan: tum.filter((k) => k.n > 0).length, toplam: tum.filter((k) => k.okul).length },
    dersler: h.map((x) => { const l = x.birimler.flatMap((b) => b.konular).filter((k) => k.okul); return { id: x.id, ad: x.ad, tespit: x.tespit, kazanildi: l.filter((k) => k.seviye === 'kazanildi').length, gelisiyor: l.filter((k) => k.seviye === 'gelisiyor').length, eksik: l.filter((k) => k.seviye === 'eksik').length, bilinmiyor: l.filter((k) => k.seviye === 'bilinmiyor').length }; }),
    gecmis: d.gecmis.slice(-25).reverse().map((g) => ({ ...g, turAd: TUR[g.tur], konular: g.konular.map((id) => konular[id] && konular[id].ad).filter(Boolean), detay: !!d.test[g.id] }))
  };
}
module.exports = { sinifi, sinifDegistir, tespitAdi, kd, bak, seviye, okulda, testBaslat, cevapla, bugun, harita, rapor, odevVer, asama, aninda, tazeSayisi, gunAdi, TUR, GUN, kimlik, soruSec, yAnahtar };
