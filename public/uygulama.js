'use strict';
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const uyg = $('#uyg');
let ben = {}, cizim = 0;

/* ---------- yazı yardımcıları ---------- */
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yaz = (t) => esc(t)
  .replace(/\{([^{}\/\n]{1,14})\/([^{}\/\n]{1,14})\}/g, (_, a, b) => `<span class="kesir" role="img" aria-label="${a} bölü ${b}"><span>${a}</span><span>${b}</span></span>`)
  .replace(/\[\[([^\]\n]+)\]\]/g, '<u>$1</u>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
// Yanılgılar veliye "yapıyor", öğrenciye "yapıyorsun" diye söylenir.
const sen = (t) => String(t).replace(/([ıiuü]yor)(?![a-zçğıöşü])/g, '$1sun');
const tarih = (t) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'Europe/Istanbul' });
const saatli = (t) => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
const gunu = (t) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
const sonGun = (t) => { const f = Math.round((Date.parse(gunu(t)) - Date.parse(gunu(Date.now()))) / 864e5); return f < 0 ? 'Süresi geçti' : f === 0 ? 'Bugün bitmeli' : f === 1 ? 'Yarına kadar' : `${tarih(t)} gününe kadar`; };
const SEV = { eksik: 'Eksik', gelisiyor: 'Gelişiyor', kazanildi: 'Kazanıldı', bilinmiyor: 'Ölçülmedi' };
const kareler = (k) => { const n = k.m === null ? 0 : Math.max(k.m > 0 ? 1 : 0, Math.round(k.m / 10)); return `<span class="kareler s-${k.seviye}" role="img" aria-label="${k.m === null ? 'Ölçülmedi' : `Yüzde ${k.m}`}">${Array.from({ length: 10 }, (_, i) => `<i${i < n ? ' class="d"' : ''}></i>`).join('')}</span>`; };
const durumYazi = (s) => `<span class="durum s-${s}">${SEV[s]}</span>`;
const anahtar = '<p class="aciklama"><span class="s-kazanildi">Kazanıldı</span><span class="s-gelisiyor">Gelişiyor</span><span class="s-eksik">Eksik</span><span class="s-bilinmiyor">Ölçülmedi</span></p>';

function bildir(m) { const b = $('#bildirim'); b.textContent = m; b.classList.add('ac'); clearTimeout(bildir.z); bildir.z = setTimeout(() => b.classList.remove('ac'), 4000); }
async function api(yol, govde, yontem) {
  let r;
  for (let i = 0; ; i++) {
    try { r = await fetch('/api/' + yol, { method: yontem || (govde ? 'POST' : 'GET'), headers: govde ? { 'content-type': 'application/json' } : {}, body: govde ? JSON.stringify(govde) : undefined }); } catch { throw new Error('İnternet bağlantısı yok gibi. Kontrol edip tekrar dene.'); }
    if (r.status === 503 && yol === 'ben' && i < 20) { await new Promise((x) => setTimeout(x, 1500)); continue; }
    break;
  }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && yol !== 'giris') { await basla(); throw new Error(j.hata || 'Giriş yapman gerekiyor.'); }
  if (!r.ok) { const e = new Error(j.hata || 'Bir şeyler ters gitti. Tekrar dene.'); e.kod = r.status; e.veri = j; throw e; }
  return j;
}
// Düğme basılıyken kilitler, hatayı ekrana yazar.
const isle = (el, f) => el && el.addEventListener(el.tagName === 'FORM' ? 'submit' : 'click', async (o) => {
  o.preventDefault(); const d = el.tagName === 'FORM' ? $('button[type=submit],button:not([type])', el) : el; if (d.disabled) return; d.disabled = true;
  try { await f(o); } catch (e) { const h = $('.hata', el); if (h) h.textContent = e.message; else bildir(e.message); } finally { d.disabled = false; }
});
const git = (h) => { if (location.hash === h) yonlendir(); else location.hash = h; };
function ekran(html) { uyg.innerHTML = `${sekmeler()}<main class="ekran">${html}</main>`; document.body.classList.add('girisli'); scrollTo(0, 0); const b = $('h1', uyg); if (b) { b.tabIndex = -1; b.focus({ preventScroll: true }); b.style.outline = 'none'; } }
const hataEkrani = (e) => { ekran(`<section><h1>Bu sayfa açılamadı</h1><p>${esc(e.message)}</p><div class="dugmeler"><button class="dugme" id="yeniden">Tekrar dene</button></div></section>`); $('#yeniden').onclick = () => yonlendir(); };
function sekmeler() {
  const l = ben.rol === 'veli' ? [['ozet', 'Özet'], ['konular', 'Konular'], ['odev', 'Ödev'], ['sohbet', 'Sohbetler'], ['ayar', 'Ayarlar']] : [['bugun', 'Bugün'], ['dersler', 'Dersler'], ['sor', 'Öğretmene sor'], ['gelisim', 'Gelişimim']];
  const s = location.hash.slice(2).split(/[/?]/)[0], esle = { ders: 'dersler', konu: ben.rol === 'veli' ? 'konular' : 'dersler', tespit: 'dersler', test: ben.rol === 'veli' ? 'ozet' : 'bugun' };
  return `<nav class="sekme" aria-label="Bölümler">${l.map(([h, a]) => `<a href="#/${h}"${(esle[s] || s || l[0][0]) === h ? ' aria-current="page"' : ''}>${a}</a>`).join('')}</nav>`;
}

/* ---------- giriş ve kurulum ---------- */
async function basla() {
  document.body.classList.remove('girisli');
  try { ben = await api('ben'); } catch (e) { uyg.innerHTML = `<div class="giris"><h1>Site açılamadı</h1><p>${esc(e.message)}</p><button class="dugme" id="yeniden">Tekrar dene</button></div>`; $('#yeniden').onclick = basla; return; }
  if (!ben.kurulu) return kurulum();
  if (!ben.rol) return giris();
  if (ben.rol === 'ogrenci') await yedekKontrol();
  yonlendir();
}
const sinifSec = (l, secili) => `<fieldset class="alan"><legend>Kaçıncı sınıfa gidiyor?</legend><div class="secici uc">${l.map((s) => `<label><input type="radio" name="sinif" value="${s}" required${s === secili ? ' checked' : ''}><span>${s}. sınıf</span></label>`).join('')}</div><small>Konular, sorular ve anlatım dili buna göre seçilir. Sonra Ayarlar’dan değiştirebilirsiniz.</small></fieldset>`;
function kurulum() {
  uyg.innerHTML = `<div class="giris"><div class="ust"><h1>Özel Öğretmen</h1><p>Bu ilk kurulum, bunu veli yapmalı. Bir dakika sürer.</p></div>
  <form autocomplete="off">
    <label class="alan"><span>Öğrencinin adı ya da takma adı</span><input name="ad" maxlength="24" required><small>Soyadı yazmayın. Bu ad yapay zekâya gönderilmez.</small></label>
    ${sinifSec(ben.siniflar)}
    <label class="alan"><span>Öğrencinin giriş kodu</span><input name="kod" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" required autocomplete="off"><small>4-8 rakam. Çocuğunuz bununla girecek.</small></label>
    <label class="alan"><span>Veli şifresi</span><input name="sifre" type="password" minlength="8" required autocomplete="new-password"><small>En az 8 karakter. Çocuğunuzun kodundan farklı olsun.</small></label>
    <p class="kucuk soluk">Öğretmen bir yapay zekâdır ve bazen yanılabilir. Çocuğunuzun onunla yazışmalarını veli panelinden görebilirsiniz.</p>
    <p class="hata" role="alert"></p><button class="dugme genis">Kurulumu bitir</button>
  </form></div>`;
  const f = $('form'); isle(f, async () => { await api('kurulum', Object.fromEntries(new FormData(f))); location.hash = '#/ozet'; await basla(); });
}
function giris() {
  let rol = 'ogrenci'; try { rol = localStorage.getItem('rol') || rol; } catch {}
  const ciz = () => {
    const o = rol === 'ogrenci';
    uyg.innerHTML = `<div class="giris"><h1>Özel Öğretmen</h1>
    <div class="secici" role="group" aria-label="Kim giriyor?"><button aria-pressed="${o}" data-r="ogrenci">Öğrenciyim</button><button aria-pressed="${!o}" data-r="veli">Veliyim</button></div>
    <form><label class="alan"><span>${o ? 'Giriş kodun' : 'Veli şifresi'}</span><input name="kod" ${o ? 'inputmode="numeric" maxlength="8" type="password" autocomplete="off"' : 'type="password" autocomplete="current-password"'} required></label>
    <p class="hata" role="alert"></p><button class="dugme genis">${o ? 'Derse başla' : 'Veli paneline gir'}</button></form></div>`;
    $$('.secici button').forEach((b) => { b.onclick = () => { rol = b.dataset.r; ciz(); }; });
    const f = $('form'); isle(f, async () => { await api('giris', { rol, kod: new FormData(f).get('kod').trim() }); try { localStorage.setItem('rol', rol); } catch {} if (!location.hash.startsWith('#/konu')) history.replaceState(null, '', rol === 'veli' ? '#/ozet' : '#/bugun'); await basla(); });
    $('input').focus();
  };
  ciz();
}
// Kalıcı veritabanı yokken ilerleme bu cihazda da tutulur ve sunucu boşalınca geri yüklenir.
async function yedekKontrol() {
  try {
    if (ben.bos) { const y = localStorage.getItem('yedek'); if (y && (await api('yedek', JSON.parse(y))).tamam) bildir('Önceki çalışmaların geri yüklendi.'); }
  } catch {}
}
async function yedekle() { if (ben.kalici || ben.rol !== 'ogrenci') return; try { localStorage.setItem('yedek', JSON.stringify(await api('yedek'))); } catch {} }

/* ---------- öğrenci: bugün ---------- */
const ASAMA = { ders: ['Konuyu öğren', 'Konu anlatımı'], alistirma: ['Alıştırma yap', 'Alıştırma'], kazanim: ['Kazanım testine gir', 'Kazanım testi'] };
async function bugun() {
  const b = await api('bugun'), l = [];
  b.yarim.forEach((t) => l.push({ b: `${t.turAd} yarım kaldı`, a: `${t.konu ? t.konu.ad + '. ' : ''}${t.yapilan} soru çözdün, ${t.toplam - t.yapilan} soru kaldı.`, d: 'Devam et', h: `#/test/${t.id}` }));
  b.odev.filter((o) => !b.yarim.some((t) => t.odev === o.id)).forEach((o) => l.push({ b: `Ödev: ${o.konular.map((k) => k.ad).join(', ')}`, a: `${o.adet} soru. ${sonGun(o.son)}.${o.not ? ` Not: ${o.not}` : ''}`, d: 'Ödevi yap', t: { tur: 'odev', odev: o.id } }));
  if (b.tekrar.length && !b.yarim.some((t) => t.tur === 'tekrar')) l.push({ b: 'Unutmadan tekrar', a: `${b.tekrar.map((k) => k.ad).join(', ')}. ${b.tekrar.length * 3} soru.`, d: 'Tekrar et', t: { tur: 'tekrar' } });
  b.konu.filter((k) => !b.yarim.some((t) => t.konu && t.konu.id === k.id)).forEach((k) => l.push({ b: k.ad, a: `${k.dersAd}. ${k.neden}`, d: ASAMA[k.asama][0], h: k.asama === 'ders' ? `#/konu/${k.id}` : null, t: k.asama === 'ders' ? null : { tur: k.asama, konu: k.id } }));
  b.tespit.filter((x) => !b.yarim.some((t) => t.ders === x.id)).forEach((x) => l.push({ b: `${x.ad} seviye tespiti`, a: 'Nereyi bildiğini, nerede eksiğin olduğunu bulalım. Not yok, yarıda bırakabilirsin.', d: 'Teste hazırlan', h: `#/tespit/${x.id}` }));
  const [ilk, ...kalan] = l, yap = b.bugun.soru ? `Bugün ${b.bugun.soru} soru çözdün${b.bugun.dk ? `, ${b.bugun.dk} dakika çalıştın` : ''}.` : '';
  ekran(`<div class="ust"><h1>${ilk ? `${esc(ben.ad)}, sıradaki işimiz bu` : `${esc(ben.ad)}, bugünlük işin bitti`}</h1>${yap ? `<p class="soluk">${yap}</p>` : ''}</div>
  ${ilk ? `<section class="ilk"><h2>${esc(ilk.b)}</h2><p>${esc(ilk.a)}</p><div class="dugmeler"><button class="dugme" data-i="0">${ilk.d}</button></div></section>` : `<section><p>Bekleyen ödevin ve tekrarın yok. İstersen bir konuyu kendin seç ya da merak ettiğini sor.</p><div class="dugmeler"><a class="dugme" href="#/dersler">Konu seç</a><a class="dugme ikinci" href="#/sor">Öğretmene sor</a></div></section>`}
  ${kalan.length ? `<section><h2>Sonra</h2><ul class="liste">${kalan.map((x, i) => `<li><button class="sira" data-i="${i + 1}"><span class="ad"><b>${esc(x.b)}</b><span class="soluk kucuk">${esc(x.a)}</span></span></button></li>`).join('')}</ul></section>` : ''}`);
  $$('[data-i]').forEach((d) => isle(d, async () => { const x = l[+d.dataset.i]; if (x.h) return git(x.h); await testAc(x.t); }));
  yedekle();
}
async function testAc(t) { const r = await api('test', t); git(`#/test/${r.id}`); }

/* ---------- dersler ve konu ---------- */
async function dersListesi() {
  const { dersler } = await api('harita');
  ekran(`<div class="ust"><h1>Dersler</h1><p class="soluk">${ben.sinif}. sınıf konuları</p></div><section><ul class="liste">${dersler.map((d) => { const l = d.birimler.flatMap((b) => b.konular).filter((k) => k.okul), k = l.filter((x) => x.seviye === 'kazanildi').length; return `<li><a class="sira" href="#/ders/${d.id}"><span class="ad"><b>${d.ad}</b><span class="soluk kucuk">${d.tespit ? `Okulda işlenen ${l.length} konudan ${k} tanesini kazandın` : 'Seviye tespiti yapılmadı'}</span></span></a></li>`; }).join('')}</ul></section>`);
}
async function ders(id) {
  const d = (await api('harita')).dersler.find((x) => x.id === id); if (!d) return git('#/dersler');
  ekran(`<div class="ust"><button class="geri" data-g="#/dersler">Derslere dön</button><h1>${d.ad}</h1>${anahtar}</div>
  ${d.tespit ? '' : `<section class="ilk"><h2>Önce nerede olduğunu görelim</h2><p>Seviye tespiti, hangi konuları bildiğini ve nerede eksiğin olduğunu bulur.</p><div class="dugmeler"><a class="dugme" href="#/tespit/${d.id}">Teste hazırlan</a></div></section>`}
  ${d.birimler.map((b) => `<section><h2>${esc(b.ad)}</h2><ul class="liste">${b.konular.map((k) => `<li><a class="sira" href="#/konu/${k.id}"><span class="ad"><b>${esc(k.ad)}</b>${durumYazi(k.seviye)}</span>${kareler(k)}</a></li>`).join('')}</ul></section>`).join('')}
  ${d.tespit ? `<section><a class="dugme ikinci" href="#/tespit/${d.id}">Seviye tespitini yeniden yap</a></section>` : ''}`);
}
async function tespit(id) {
  const d = (await api('harita')).dersler.find((x) => x.id === id); if (!d) return git('#/dersler');
  ekran(`<div class="ust"><button class="geri" data-g="#/bugun">Bugüne dön</button><h1>${d.ad} seviye tespiti</h1><p>Okulda işlediğiniz konuları işaretle. Sadece onlardan soru soracağım.</p></div>
  <form>${d.birimler.map((b) => `<section><h2>${esc(b.ad)}</h2>${b.konular.map((k) => `<label class="secim"><input type="checkbox" name="${k.id}"${k.okul ? ' checked' : ''}><span>${esc(k.ad)}</span></label>`).join('')}</section>`).join('')}
  <p id="kac" class="soluk"></p><p class="hata" role="alert"></p><button class="dugme genis">Teste başla</button>
  <p class="kucuk soluk">Bilmediğin soruda "Bilmiyorum"a bas, tahmin etme. Böylece sana doğru konuyu anlatabilirim.</p></form>`);
  const f = $('form'), say = () => { const n = $$('input:checked', f).length; $('#kac').textContent = n ? `En fazla ${n * 2} soru, yaklaşık ${Math.max(5, Math.round(n * 1.6))} dakika. İstediğin yerde bırakıp sonra devam edebilirsin.` : 'En az bir konu seç.'; };
  f.onchange = say; say();
  isle(f, async () => { const l = Object.fromEntries($$('input', f).map((i) => [i.name, i.checked])); if (!Object.values(l).some(Boolean)) throw new Error('En az bir konu seç.'); await api('okulda', { konular: l }); await testAc({ tur: 'tespit', ders: id }); });
}
async function konu(id) {
  const k = await api('konu/' + encodeURIComponent(id)), o = ben.rol === 'ogrenci', zayif = k.on.filter((x) => x.seviye === 'eksik');
  ekran(`<div class="ust"><button class="geri" data-g="${o ? `#/ders/${k.ders}` : '#/konular'}">${o ? `${k.dersAd} konularına dön` : 'Konulara dön'}</button><h1>${esc(k.ad)}</h1><p class="sayi">${kareler(k.durum)} ${durumYazi(k.durum.seviye)}</p>
  ${k.durum.neden ? `<p class="soluk">${esc(k.durum.neden)}.</p>` : ''}${zayif.length ? `<p>Bu konu şuna dayanıyor, önce ona bakmanı öneririm: ${zayif.map((x) => `<a href="#/konu/${x.id}">${esc(x.ad)}</a>`).join(', ')}</p>` : ''}</div>
  <section class="not">${k.durum.deneme ? `<article><h2>Bu kez başka bir yoldan</h2><p class="el">${yaz(k.baska)}</p></article>` : ''}
  ${k.anlatim.map((a) => `<article><h2>${esc(a.b)}</h2><p>${yaz(a.m)}</p></article>`).join('')}<p class="kural">${yaz(k.kural)}</p></section>
  ${k.ornek.map((x) => `<section class="ornek"><h2>Birlikte çözelim</h2><p>${yaz(x.s)}</p><ol>${x.c.map((c, i) => `<li${i ? ' hidden' : ''}><span>${yaz(c)}</span></li>`).join('')}</ol>${x.c.length > 1 ? '<button class="baglanti" data-adim>Sonraki adımı göster</button>' : ''}</section>`).join('')}
  ${k.yanilgi.length ? `<section><h2>${o ? 'Dikkat edeceğin yerler' : 'Testlerde görülen hatalar'}</h2><ul class="liste">${k.yanilgi.map((y) => `<li><div class="sira">${esc(o ? sen(y) : y)}</div></li>`).join('')}</ul></section>` : ''}
  <section id="baska"></section>
  ${o ? `<section><h2>Anladıysan devam</h2><ol class="adimlar"><li><span class="ad"><b>Alıştırma</b><br><span class="soluk kucuk">Birkaç soru, her cevabın açıklaması hemen gelir</span></span><button class="dugme${k.durum.asama === 'kazanim' ? ' ikinci' : ''}" data-t="alistirma">Alıştırma yap</button></li>
  <li><span class="ad"><b>Kazanım testi</b><br><span class="soluk kucuk">5 soru, 4 doğru yapınca konu kazanılır</span></span><button class="dugme${k.durum.asama === 'kazanim' ? '' : ' ikinci'}" data-t="kazanim">Teste gir</button></li></ol>
  <div class="dugmeler"><a class="baglanti" href="#/sor?konu=${k.id}">Bu konuyu öğretmene sor</a></div></section>` : ''}`);
  $$('[data-adim]').forEach((b) => { b.onclick = () => { const l = $$('li[hidden]', b.parentElement); if (l[0]) l[0].hidden = false; if (l.length <= 1) b.remove(); }; });
  $$('[data-t]').forEach((b) => isle(b, async () => { await api(`konu/${k.id}/okudum`, {}); await testAc({ tur: b.dataset.t, konu: k.id }); }));
  const s = $('#baska'); let ek = k.ek && k.ek.metin, acik = !!k.durum.deneme;
  const ciz = () => {
    s.innerHTML = `${acik && !k.durum.deneme ? `<h2>Başka bir yoldan</h2><p class="el">${yaz(k.baska)}</p>` : ''}${acik && ek ? `<h2>Sana özel anlatım</h2><p>${yaz(ek)}</p><p class="kucuk soluk">Bu anlatımı yapay zekâ hazırladı. Kitabınla uyuşmayan bir yer görürsen öğretmenine sor.</p>` : ''}${!acik ? '<button class="dugme ikinci" id="bsk">Anlamadım, başka türlü anlat</button>' : o && ben.yapay ? `<button class="dugme ikinci" id="ozel">${ek ? 'Bir de farklı anlat' : 'Hâlâ anlamadım, bana özel anlat'}</button>` : ''}`;
    if ($('#bsk')) $('#bsk').onclick = () => { acik = true; ciz(); };
    isle($('#ozel'), async () => { $('#ozel').textContent = 'Hazırlıyorum…'; try { ek = (await api(`konu/${k.id}/anlat`, {})).metin; } finally { ciz(); } });
  };
  ciz();
}

/* ---------- test ---------- */
async function test(id) { const t = await api('test/' + encodeURIComponent(id)); t.bitti ? sonuc(t) : soru(t); }
function soru(t, izler = []) {
  const q = t.soru, no = q.no, bas = Date.now(); let sec = null;
  const sonra = () => ekranSoru();
  function ekranSoru() {
    ekran(`<div class="ust"><button class="geri" data-g="#/bugun">Ara ver</button><p class="soluk">${t.turAd}${t.dersAd ? `, ${t.dersAd}` : ''}: ${no + 1}. soru, toplam ${t.toplam}</p>
    <div class="ilerle" aria-hidden="true">${Array.from({ length: t.toplam }, (_, i) => `<i class="${i < no ? (izler[i] === true ? 'e' : izler[i] === false ? 'h' : 'y') : i === no ? 's' : ''}"></i>`).join('')}</div></div>
    <section><h1 class="soru" style="font:400 1.1875rem/1.7 var(--metin);text-wrap:wrap">${yaz(q.s)}</h1>${q.sekil ? q.sekil + (q.sekil.includes('sekil-izgara') ? '' : '<p class="kucuk soluk">Şekil ölçekli değildir.</p>') : ''}</section>
    <section><div class="siklar" role="radiogroup" aria-label="Seçenekler">${q.sik.map((x, i) => `<button class="sik" role="radio" aria-checked="false" data-s="${i}"><b>${'ABCD'[i]}</b><span>${yaz(x)}</span></button>`).join('')}</div>
    <div id="alt" class="dugmeler"><button class="dugme" id="ver" disabled>Cevabı ver</button><button class="dugme ikinci" id="bilmem">Bilmiyorum</button>${t.tur === 'tespit' ? '<button class="baglanti" id="gorme">Bunu okulda görmedik</button>' : ''}</div></section>
    <section><button class="baglanti" id="kar">Karalama kâğıdı aç</button><div id="kagit"></div></section>`);
    $$('.sik').forEach((b) => { b.onclick = () => { sec = +b.dataset.s; $$('.sik').forEach((x) => x.setAttribute('aria-checked', x === b)); $('#ver').disabled = false; }; });
    $('#ver').onclick = () => gonder(sec); $('#bilmem').onclick = () => gonder(-1); if ($('#gorme')) $('#gorme').onclick = () => gonder(-2);
    $('#kar').onclick = () => { const k = $('#kagit'); if (k.firstChild) { k.innerHTML = ''; $('#kar').textContent = 'Karalama kâğıdı aç'; } else { karalama(k); $('#kar').textContent = 'Karalama kâğıdını kapat'; } };
  }
  async function gonder(secim) {
    const d = $$('#alt button, .sik'); d.forEach((b) => { b.disabled = true; });
    let r;
    try { r = await api(`test/${t.id}/cevap`, { no, secim, sn: (Date.now() - bas) / 1000 }); } catch (e) {
      if (e.kod === 409) return test(t.id);
      bildir(e.message); d.forEach((b) => { b.disabled = false; }); $('#ver').disabled = sec === null; return;
    }
    const iz = izler.slice(); iz[no] = r.geri ? r.geri.dogru : null;
    const ileri = () => { if (r.test.bitti) { sonuc(r.test); } else soru(r.test, iz); };
    if (!r.geri) return ileri();
    const g = r.geri;
    $$('.sik').forEach((b, i) => { b.classList.toggle('dogru', i === g.dogruSik); b.classList.toggle('yanlis', i === secim && !g.dogru); });
    const alt = $('#alt'); alt.className = 'geribildirim'; alt.style.setProperty('--r', g.dogru ? 'var(--yesil)' : 'var(--pembe)');
    alt.innerHTML = `<h2 tabindex="-1">${g.dogru ? 'Doğru' : secim === -1 ? `Cevap ${'ABCD'[g.dogruSik]}, şöyle buluyoruz` : `Olmadı, doğru cevap ${'ABCD'[g.dogruSik]}`}</h2><p>${yaz(g.aciklama)}</p>${g.yanilgi ? `<p><b>Dikkat:</b> ${yaz(sen(g.yanilgi))}.</p>` : ''}${g.kural ? `<p class="soluk">Hatırla: ${yaz(g.kural)}</p>` : ''}
    <div class="dugmeler"><button class="dugme" id="ileri">${r.test.bitti ? 'Sonucu gör' : 'Sıradaki soru'}</button>${!g.dogru && ben.yapay ? '<button class="dugme ikinci" id="sorr">Öğretmene sor</button>' : ''}${q.yapay ? '<button class="baglanti" id="bozuk">Bu soruda hata var</button>' : ''}</div>`;
    $('h2', alt).focus({ preventScroll: true }); alt.scrollIntoView({ block: 'nearest' });
    $('#ileri').onclick = ileri;
    if ($('#sorr')) $('#sorr').onclick = () => { try { sessionStorage.setItem('taslak', `Şu soruyu anlamadım: ${q.s}\nSeçenekler: ${q.sik.join(' | ')}\n${secim >= 0 ? `Ben "${q.sik[secim]}" dedim.` : 'Nasıl başlayacağımı bilemedim.'}`.slice(0, 780)); } catch {} git(`#/sor?konu=${q.konu.id}`); };
    isle($('#bozuk'), () => hataBildir(t.id, no, $('#bozuk')));
  }
  sonra();
}
async function hataBildir(testId, no, d) { await api('bildir', { test: testId, no }); d.replaceWith(Object.assign(document.createElement('span'), { className: 'soluk', textContent: 'Bildirildi, velin de görecek.' })); }
function karalama(k) {
  k.innerHTML = '<div class="karalama"><canvas aria-label="Karalama kâğıdı"></canvas><div><button class="baglanti">Temizle</button></div></div>';
  const c = $('canvas', k), r = c.getBoundingClientRect(), o = devicePixelRatio || 1, x = c.getContext('2d'); c.width = r.width * o; c.height = r.height * o; x.scale(o, o); x.lineWidth = 2.5; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#f3f1e7';
  let son = null; const yer = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); son = yer(e); };
  c.onpointermove = (e) => { if (!son) return; const p = yer(e); x.beginPath(); x.moveTo(...son); x.lineTo(...p); x.stroke(); son = p; };
  c.onpointerup = c.onpointercancel = () => { son = null; };
  $('button', k).onclick = () => x.clearRect(0, 0, r.width, r.height);
}
function sonuc(t) {
  const s = t.sonuc, o = ben.rol === 'ogrenci', yanlis = s.sorular.filter((q) => !q.dogru && !q.gorulmedi), dogrular = s.sorular.filter((q) => q.dogru);
  const tek = s.konular[0], eksik = s.konular.filter((k) => k.seviye === 'eksik' || k.seviye === 'gelisiyor').sort((a, b) => (a.seviye === 'eksik' ? 0 : 1) - (b.seviye === 'eksik' ? 0 : 1));
  let baslik = `${t.turAd} bitti`, soz = '', dugme = '';
  if (t.tur === 'tespit') { baslik = eksik.length ? `${eksik.length} konuda çalışacak yerin var` : 'Sorulan bütün konuları biliyorsun'; soz = eksik.length ? 'Aşağıdaki sırayla ilerleyeceğiz. Her konuyu anlatacağım, sonra birlikte çözeceğiz.' : 'Unutmamak için bir hafta sonra kısa bir tekrar yapacağız.'; if (eksik[0]) dugme = `<a class="dugme" href="#/bugun">Çalışma planına geç</a>`; }
  if (t.tur === 'alistirma') { const iyi = s.dogru / s.toplam >= 0.6; baslik = iyi ? 'Alıştırma iyi gitti' : 'Biraz daha çalışmamız gerek'; soz = iyi ? 'Şimdi kazanım testine girebilirsin.' : 'Konuya bir kez daha bakıp yeniden deneyelim.'; dugme = iyi ? `<button class="dugme" data-y='${JSON.stringify({ tur: 'kazanim', konu: tek.id })}'>Kazanım testine gir</button><button class="dugme ikinci" data-y='${JSON.stringify({ tur: 'alistirma', konu: tek.id })}'>Bir alıştırma daha</button>` : `<a class="dugme" href="#/konu/${tek.id}">Konuya dön</a><button class="dugme ikinci" data-y='${JSON.stringify({ tur: 'alistirma', konu: tek.id })}'>Yeniden dene</button>`; }
  if (t.tur === 'kazanim') { baslik = s.gecti ? 'Bu konuyu kazandın' : 'Bu konu henüz oturmadı'; soz = s.gecti ? 'Üç gün sonra kısa bir tekrarla kalıcı hâle getireceğiz.' : `Geçmek için 4 doğru gerekiyordu. Konuyu başka bir yoldan anlatacağım.${s.odev ? ' Pekiştirmen için 8 soruluk ödev verdim.' : ''}`; dugme = s.gecti ? '<a class="dugme" href="#/bugun">Sıradaki işe geç</a>' : `<a class="dugme" href="#/konu/${tek.id}">Konuyu yeniden öğren</a>`; }
  if (t.tur === 'tekrar') { const u = s.konular.filter((k) => k.seviye !== 'kazanildi'); soz = u.length ? `Şunları biraz unutmuşsun, yeniden bakacağız: ${u.map((k) => k.ad).join(', ')}.` : 'Hepsini hatırladın. Sonraki tekrar daha uzun bir aradan sonra.'; dugme = '<a class="dugme" href="#/bugun">Bugüne dön</a>'; }
  if (t.tur === 'odev') { soz = yanlis.length ? 'Yanlışlarının açıklamaları aşağıda. Önce onlara bak.' : 'Hepsi doğru.'; dugme = '<a class="dugme" href="#/bugun">Bugüne dön</a>'; }
  if (!o) { soz = ''; dugme = ''; }
  const yanit = (q) => `<details class="yanit"${t.tur !== 'tespit' && !q.dogru && yanlis.length <= 3 ? ' open' : ''}><summary>${q.no + 1}. soru: ${esc(q.konuAd)}</summary><div><p>${yaz(q.s)}</p>${q.sekil || ''}<div class="siklar">${q.sik.map((x, i) => `<div class="sik ${i === q.d ? 'dogru' : i === q.secim ? 'yanlis' : ''}" style="cursor:default"><b>${'ABCD'[i]}</b><span>${yaz(x)}</span></div>`).join('')}</div>${q.secim === -1 ? '<p class="soluk">"Bilmiyorum" dendi.</p>' : ''}<p>${yaz(q.a)}</p>${o ? `<button class="baglanti" data-h="${q.no}">Bu soruda hata var</button>` : ''}</div></details>`;
  ekran(`<div class="ust">${o ? '' : '<button class="geri" data-g="#/ozet">Özete dön</button>'}<h1>${baslik}</h1><p class="puan">${s.dogru}/${s.toplam}</p><div class="ilerle" aria-hidden="true">${s.sorular.map((q) => `<i class="${q.gorulmedi ? '' : q.dogru ? 'e' : 'h'}"></i>`).join('')}</div>${soz ? `<p>${esc(soz)}</p>` : ''}</div>
  ${dugme ? `<div class="dugmeler">${dugme}</div>` : ''}
  ${s.yanilgilar.length ? `<section><h2>${o ? 'Karıştırdığın noktalar' : 'Karıştırdığı noktalar'}</h2><ul class="liste">${s.yanilgilar.map((y) => `<li><div class="sira"><span class="ad">${esc(o ? sen(y.y) : y.y)}</span>${y.n > 1 ? `<span class="soluk">${y.n} kez</span>` : ''}</div></li>`).join('')}</ul></section>` : ''}
  ${s.konular.length > 1 ? `<section><h2>Konu konu</h2><ul class="liste">${[...eksik, ...s.konular.filter((k) => !eksik.includes(k))].map((k) => `<li><a class="sira" href="#/konu/${k.id}"><span class="ad"><b>${esc(k.ad)}</b><span class="soluk kucuk">${esc(k.neden || '')}</span></span>${durumYazi(k.seviye)}</a></li>`).join('')}</ul></section>` : ''}
  ${yanlis.length ? `<section><h2>Yanlışlar ve boşlar</h2><div>${yanlis.map(yanit).join('')}</div></section>` : ''}
  ${dogrular.length ? `<section><details><summary>Doğru çözülen ${dogrular.length} soru</summary><div>${dogrular.map(yanit).join('')}</div></details></section>` : ''}`);
  if (location.hash !== `#/test/${t.id}`) history.replaceState(null, '', `#/test/${t.id}`);
  $$('[data-y]').forEach((b) => isle(b, () => testAc(JSON.parse(b.dataset.y))));
  $$('[data-h]').forEach((b) => isle(b, () => hataBildir(t.id, +b.dataset.h, b)));
  yedekle();
}

/* ---------- öğretmene sor ---------- */
async function sor(p) {
  const id = p.get('konu'), v = await api('sohbet'), k = id ? await api('konu/' + encodeURIComponent(id)).catch(() => null) : null;
  const uygun = v.sohbet[0] && (v.sohbet[0].konu ? v.sohbet[0].konu.id : null) === (k ? k.id : null) && Date.now() - v.sohbet[0].son < 6 * 36e5; let s = uygun ? v.sohbet[0].mesaj : [], yeni = !uygun;
  if (!v.yapay) return ekran(`<h1>Öğretmene sor</h1><section><p>Soru sorma bölümü henüz açık değil. Velin, veli panelindeki "Özet" sayfasında nasıl açılacağını görebilir.</p><p>O zamana kadar konu anlatımları, alıştırmalar ve testler çalışıyor.</p><div class="dugmeler"><a class="dugme" href="#/dersler">Konulara git</a></div></section>`);
  ekran(`<div class="ust"><h1>${k ? esc(k.ad) : 'Öğretmene sor'}</h1><p class="soluk kucuk">Ben yapay zekâyım, insan değilim; bazen yanılabilirim. Adını, adresini, telefonunu, şifreni yazma. Yazdıklarımızı velin görebilir.</p>${k ? '<a class="baglanti" href="#/sor">Başka bir konu sor</a>' : ''}</div>
  <section class="konusma" id="kon" aria-live="polite"></section><form class="yazma"><textarea name="m" rows="2" maxlength="800" aria-label="Sorun" placeholder="${k ? 'Bu konuda nerede takıldın?' : 'Hangi derste, nerede takıldın?'}" required></textarea><button class="dugme">Sor</button></form>`);
  const kon = $('#kon'), f = $('form'), m = f.m;
  const ciz = (bekle) => { kon.innerHTML = s.map((x) => (x.r === 'o' ? `<div class="msj o">${esc(x.t).replace(/\n/g, '<br>')}</div>` : `<div class="msj a">${yaz(x.t)}</div>`)).join('') + (bekle ? '<p class="soluk nefes">Düşünüyorum…</p>' : ''); if (kon.lastElementChild) kon.lastElementChild.scrollIntoView({ block: s.length && !bekle ? 'start' : 'end' }); };
  ciz(); try { const t = sessionStorage.getItem('taslak'); if (t && k) { m.value = t; m.rows = 5; } sessionStorage.removeItem('taslak'); } catch {}
  m.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(hover:hover)').matches) { e.preventDefault(); f.requestSubmit(); } };
  isle(f, async () => {
    const t = m.value.trim(); if (!t) return; const eski = s; s = [...s, { r: 'o', t }]; m.value = ''; m.rows = 2; ciz(true);
    try { s = (await api('sor', { metin: t, konu: k ? k.id : null, yeni })).sohbet.mesaj; yeni = false; ciz(); } catch (e) { s = eski; ciz(); m.value = t; throw e; }
  });
}

/* ---------- gelişim ---------- */
const pano = (dersler) => `<div class="pano">${dersler.map((d) => `<div class="satir"><span>${d.ad}</span><div class="kutu">${d.birimler.flatMap((b) => b.konular).map((k) => `<a class="s-${k.seviye}" href="#/konu/${k.id}" title="${esc(k.ad)}" aria-label="${esc(k.ad)}: ${SEV[k.seviye]}"></a>`).join('')}</div></div>`).join('')}</div>`;
const gunCubuk = (g) => { const en = Math.max(30, ...g.map((x) => x.dk)); return `<div class="gunler">${g.map((x) => `<div><div class="cubuk" title="${x.soru} soru"><b>${x.dk || ''}</b><i style="height:${(x.dk / en) * 78}%"></i></div>${new Date(x.gun + 'T12:00').toLocaleDateString('tr-TR', { weekday: 'short' })}</div>`).join('')}</div>`; };
async function gelisim() {
  const r = await api('rapor'), z = r.ozet;
  ekran(`<div class="ust"><h1>${z.kazanilan ? `Şimdiye kadar ${z.kazanilan} konu kazandın` : 'Gelişimim'}</h1><p class="soluk">${z.soru ? `Son 7 günde ${z.soru} soru çözdün, ${z.dogru} tanesi doğru.` : 'Son 7 günde soru çözmedin.'}</p></div>
  <section><h2>Konu panosu</h2><p class="soluk kucuk">Her kare bir konu. Dokununca o konu açılır.</p>${pano(r.harita)}${anahtar}</section>
  <section><h2>Dakika olarak çalışman</h2>${gunCubuk(r.gunler)}</section>
  ${r.eksik.length ? `<section><h2>Sırada bunlar var</h2><ul class="liste">${r.eksik.map((k) => `<li><a class="sira" href="#/konu/${k.id}"><span class="ad"><b>${esc(k.ad)}</b><span class="soluk kucuk">${k.ders}</span></span>${kareler(k)}</a></li>`).join('')}</ul></section>` : ''}
  <section><button class="dugme ikinci" id="cik">Çıkış yap</button></section>`);
  isle($('#cik'), cikis);
}
async function cikis() { await api('cikis', {}); history.replaceState(null, '', '#/'); await basla(); }

/* ---------- veli ---------- */
const kurulumUyari = (r) => (r.kalici && r.yapay ? '' : `<section class="uyari"><h2>Kurulumda eksik kalanlar</h2>${r.kalici ? '' : '<p><b>Kalıcı kayıt kapalı.</b> Sunucu uyuyunca kayıtlar silinir. İlerleme çocuğunuzun cihazında yedekleniyor ama bu yeterli değil. Render’da <code>MONGODB_URI</code> ayarını ekleyin.</p>'}${r.yapay ? '' : '<p><b>Yapay zekâ kapalı.</b> "Öğretmene sor", kişiye özel anlatım ve yeni soru üretimi için Render’da <code>GROQ_API_KEY</code> ayarını ekleyin. Ücretsiz anahtar: <b>console.groq.com/keys</b>. Testler, konu anlatımı ve ödevler onsuz da çalışıyor.</p>'}<ol><li>Render’da <b>ozel-ogretmen</b> servisini açın</li><li><b>Environment</b> bölümüne girin</li><li>Yukarıdaki adla yeni bir değişken ekleyip kaydedin</li></ol></section>`);
async function ozet() {
  const r = await api('rapor'), z = r.ozet, b = r.odev.filter((o) => o.durum === 'bekliyor');
  ekran(`<div class="ust"><h1>${esc(r.ad)} bu hafta ${z.soru ? `${z.soru} soru çözdü` : 'henüz çalışmadı'}</h1><p class="soluk">${z.soru ? `${z.dogru} doğru, ${z.soru - z.dogru} yanlış ya da boş. Toplam ${z.dk} dakika çalıştı. ` : ''}${z.kazanilan ? `Şimdiye kadar ${z.kazanilan} konu kazandı.` : ''}</p></div>${kurulumUyari(r)}
  ${z.bakilan ? '' : `<section><h2>İlk adım</h2><p>Çıkış yapıp çocuğunuzun koduyla girin ve bir dersin seviye tespitini çözdürün. Eksikler burada görünecek.</p></section>`}
  ${r.eksik.length ? `<section><h2>Eksik konular</h2><ul class="liste">${r.eksik.map((k) => `<li><div class="sira"><span class="ad"><a href="#/konu/${k.id}"><b>${esc(k.ad)}</b></a><span class="soluk kucuk">${k.ders}. ${esc(k.neden || '')}</span></span>${kareler(k)}${b.some((o) => o.konular.some((x) => x.id === k.id)) ? '<span class="soluk kucuk">Ödevi var</span>' : `<button class="dugme ikinci" data-o="${k.id}">Ödev ver</button>`}</div></li>`).join('')}</ul></section>` : ''}
  ${r.yanilgi.length ? `<section><h2>Sık yaptığı hatalar</h2><ul class="liste">${r.yanilgi.map((y) => `<li><div class="sira"><span class="ad"><b>${esc(y.y)}</b><span class="soluk kucuk">${y.ders}: ${esc(y.konu)}</span></span><span class="soluk">${y.n} kez</span></div></li>`).join('')}</ul></section>` : ''}
  <section><h2>Konu panosu</h2>${pano(r.harita)}${anahtar}</section>
  <section><h2>Günlük çalışma (dakika)</h2>${gunCubuk(r.gunler)}</section>
  ${r.gecmis.length ? `<section><h2>Son testler</h2><ul class="liste">${r.gecmis.map((g) => { const ic = `<span class="ad"><b>${g.turAd}</b><span class="soluk kucuk">${esc(g.tur === 'tespit' ? r.harita.find((d) => d.id === g.ders).ad : g.konular.join(', '))}, ${saatli(g.t)}</span></span><span>${g.dogru}/${g.toplam}</span>`; return `<li>${g.detay ? `<a class="sira" href="#/test/${g.id}">${ic}</a>` : `<div class="sira">${ic}</div>`}</li>`; }).join('')}</ul></section>` : ''}
  ${r.bildiri.length ? `<section><h2>Hatalı diye bildirdiği sorular</h2><ul class="liste">${r.bildiri.slice(0, 10).map((x) => `<li><div class="sira"><span class="ad"><span>${yaz(x.s)}</span><span class="soluk kucuk">${esc(x.konu)}. Cevap anahtarı: ${yaz(x.dogru)}${x.yapay ? '. Yapay zekâ sorusuydu, kaldırıldı.' : ''}</span></span></div></li>`).join('')}</ul></section>` : ''}`);
  $$('[data-o]').forEach((d) => { d.onclick = () => git(`#/odev?konu=${d.dataset.o}`); });
}
async function veliKonular() {
  const { dersler } = await api('harita');
  ekran(`<div class="ust"><h1>${ben.sinif}. sınıf konuları</h1><p>İşaretli konular okulda işlenmiş sayılır; öğretmen plan yaparken yalnızca onlara bakar. Okul ilerledikçe kendiliğinden işaretlenir, farklıysa buradan düzeltin.</p>${anahtar}</div>
  ${dersler.map((d) => `<section><h2>${d.ad}</h2><ul class="liste">${d.birimler.flatMap((b) => b.konular).map((k) => `<li><div class="sira"><label class="secim ad" style="display:flex;padding:0"><input type="checkbox" data-k="${k.id}"${k.okul ? ' checked' : ''} aria-label="${esc(k.ad)} okulda işlendi"><span><a href="#/konu/${k.id}">${esc(k.ad)}</a><br>${durumYazi(k.seviye)}</span></label>${kareler(k)}</div></li>`).join('')}</ul></section>`).join('')}`);
  $$('[data-k]').forEach((i) => { i.onchange = async () => { try { await api('okulda', { konular: { [i.dataset.k]: i.checked } }); bildir('Kaydedildi'); } catch (e) { i.checked = !i.checked; bildir(e.message); } }; });
}
async function veliOdev(p) {
  const [r, h] = [await api('rapor'), (await api('harita')).dersler], sec = p.get('konu');
  const gun = (n) => gunu(Date.now() + n * 864e5);
  ekran(`<h1>Ödev</h1><section><form><label class="alan"><span>Konu</span><select name="konu">${h.map((d) => `<optgroup label="${d.ad}">${d.birimler.flatMap((b) => b.konular).map((k) => `<option value="${k.id}"${k.id === sec ? ' selected' : ''}>${esc(k.ad)}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <label class="alan"><span>Soru sayısı</span><select name="adet"><option>5</option><option selected>8</option><option>12</option><option>16</option><option>20</option></select></label>
  <label class="alan"><span>Son gün</span><input type="date" name="gun" value="${gun(2)}" min="${gun(0)}" required></label>
  <label class="alan"><span>Not (isteğe bağlı)</span><input name="not" maxlength="200"></label><p class="hata" role="alert"></p><button class="dugme">Ödevi ver</button></form></section>
  <section><h2>Verilen ödevler</h2>${r.odev.length ? `<ul class="liste">${r.odev.map((o) => `<li><div class="sira"><span class="ad"><b>${esc(o.konular.map((k) => k.ad).join(', '))}</b><span class="soluk kucuk">${o.adet} soru, ${o.veren === 'veli' ? 'siz verdiniz' : 'öğretmen verdi'}. ${o.durum === 'bitti' ? 'Yapıldı.' : sonGun(o.son) + '.'}${o.not ? ` ${esc(o.not)}` : ''}</span></span>${o.sonuc ? (o.test ? `<a href="#/test/${o.test}">${o.sonuc.dogru}/${o.sonuc.toplam}, incele</a>` : `<span>${o.sonuc.dogru}/${o.sonuc.toplam}</span>`) : `<button class="baglanti" data-sil="${o.id}">Ödevi kaldır</button>`}</div></li>`).join('')}</ul>` : '<p class="soluk">Henüz ödev yok. Yukarıdan bir konu seçip verin.</p>'}</section>`);
  const f = $('form'); isle(f, async () => { const v = Object.fromEntries(new FormData(f)); await api('odev', { konular: [v.konu], adet: +v.adet, gun: v.gun, not: v.not }); bildir('Ödev verildi'); await veliOdev(new URLSearchParams()); });
  $$('[data-sil]').forEach((b) => isle(b, async () => { await api('odev/' + b.dataset.sil, null, 'DELETE'); bildir('Ödev kaldırıldı'); await veliOdev(p); }));
}
async function veliSohbet() {
  const v = await api('sohbet');
  ekran(`<div class="ust"><h1>Sohbetler</h1><p class="soluk">Çocuğunuzun yapay zekâ öğretmenle yazışmaları. Görebildiğinizi o da biliyor.</p></div><section><div>${v.sohbet.slice().reverse().map((s) => `<details class="yanit"><summary>${saatli(s.t)}: ${s.konu ? esc(s.konu.ad) : 'Genel soru'} (${s.mesaj.length / 2} soru)</summary><div class="konusma">${s.mesaj.map((x) => `<div class="msj ${x.r}">${x.r === 'a' ? yaz(x.t) : esc(x.t).replace(/\n/g, '<br>')}</div>`).join('')}</div></details>`).join('') || '<p class="soluk">Henüz yazışma yok.</p>'}</div></section>`);
}
async function ayar() {
  ekran(`<h1>Ayarlar</h1><section><h2>Giriş bilgileri</h2><form id="a"><label class="alan"><span>Öğrencinin adı</span><input name="ad" maxlength="24" value="${esc(ben.ad)}"></label>
  ${sinifSec(ben.siniflar, ben.sinif).replace('Sonra Ayarlar’dan değiştirebilirsiniz.', 'Değiştirirseniz şimdiye kadarki ilerlemesi silinmez.')}
  <label class="alan"><span>Yeni öğrenci kodu</span><input name="kod" inputmode="numeric" maxlength="8" autocomplete="off"><small>Değiştirmeyecekseniz boş bırakın.</small></label><label class="alan"><span>Yeni veli şifresi</span><input name="sifre" type="password" autocomplete="new-password"><small>Değiştirmeyecekseniz boş bırakın.</small></label><p class="hata" role="alert"></p><button class="dugme">Kaydet</button></form></section>
  <section><h2>Nasıl karar veriyor?</h2><p>Bir konu, kazanım testinde 5 sorudan 4’ü doğru yapılınca ya da seviye tespitinde orta ve zor soru birlikte çözülünce "kazanıldı" sayılır. Sonra 3, 7, 21 ve 45 gün arayla tekrar sorulur; unutulduysa konu yeniden açılır.</p>
  <p>Yapay zekâya çocuğunuzun adı gönderilmez; telefon, e-posta ve kimlik numarası gibi bilgiler yazılırsa silinip öyle gönderilir. Yapay zekânın yazdığı sorular, ikinci bir kontrolde aynı cevap çıkmazsa hiç gösterilmez. Çocuğunuz kendisinin tehlikede olduğunu yazarsa ona hep aynı, önceden yazılmış destek mesajı (112 ve ALO 183) gösterilir.</p></section>
  <section><button class="dugme ikinci" id="cik">Çıkış yap</button></section>
  <section><h2>Her şeyi sil</h2><p>Bütün ilerleme, ödev, sohbet ve giriş bilgileri kalıcı olarak silinir. Geri alınamaz.</p><form id="s"><label class="alan"><span>Veli şifresi</span><input name="sifre" type="password" autocomplete="current-password" required></label><p class="hata" role="alert"></p><button class="dugme tehlike">Bütün kayıtları sil</button></form></section>`);
  const a = $('#a'), s = $('#s');
  isle(a, async () => { const v = Object.fromEntries(new FormData(a)); const r = await api('ayar', v); ben.ad = r.ad; ben.sinif = r.sinif; $('.hata', a).textContent = ''; a.kod.value = a.sifre.value = ''; bildir('Kaydedildi'); });
  isle(s, async () => { if (!confirm('Bütün kayıtlar kalıcı olarak silinecek. Emin misiniz?')) return; await api('sifirla', { sifre: s.sifre.value }); try { localStorage.removeItem('yedek'); } catch {} history.replaceState(null, '', '#/'); await basla(); });
  isle($('#cik'), cikis);
}

/* ---------- yönlendirme ---------- */
async function yonlendir() {
  if (!ben.rol) return basla();
  const no = ++cizim, [yol, sorgu] = location.hash.slice(2).split('?'), [s, id] = yol.split('/'), p = new URLSearchParams(sorgu || '');
  const O = { bugun, dersler: dersListesi, ders: () => ders(id), tespit: () => tespit(id), konu: () => konu(id), test: () => test(id), sor: () => sor(p), gelisim }, V = { ozet, konular: veliKonular, odev: () => veliOdev(p), sohbet: veliSohbet, ayar, konu: () => konu(id), test: () => test(id) };
  const l = ben.rol === 'veli' ? V : O, f = l[s] || (ben.rol === 'veli' ? ozet : bugun);
  if (!l[s]) history.replaceState(null, '', ben.rol === 'veli' ? '#/ozet' : '#/bugun');
  try { await f(); } catch (e) { if (no === cizim && ben.rol) hataEkrani(e); }
}
addEventListener('hashchange', yonlendir);
document.addEventListener('click', (e) => { const g = e.target.closest('[data-g]'); if (g) git(g.dataset.g); });
basla();
