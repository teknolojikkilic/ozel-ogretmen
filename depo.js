// Kayıt katmanı. MONGODB_URI varsa kalıcı; yoksa geçici dosya (Render ücretsiz planda
// sunucu uyuyunca silinir, arayüz bunu veliye söyler).
const fs = require('fs');
const path = require('path');

const URI = (process.env.MONGODB_URI || '').trim();
const DOSYA = path.join(__dirname, 'veri', 'durum.json');
const bos = () => ({ _id: 'aile', v: 1, ayar: null, oturum: [], konu: {}, tespit: {}, yanilgi: {}, test: {}, gecmis: [], odev: [], sohbet: [], yapay: {}, bildiri: [], ai: { gun: '', n: 0 }, anlatim: {} });

let durum = null, hazir = false, hata = null, koleksiyon = null, zaman = null, yaziliyor = Promise.resolve(), kirli = false;

async function baglan() {
  if (!URI) {
    try { durum = { ...bos(), ...JSON.parse(fs.readFileSync(DOSYA, 'utf8')) }; } catch { durum = bos(); }
    hazir = true; return;
  }
  const { MongoClient } = require('mongodb');
  for (let bekle = 2000; ; bekle = Math.min(bekle * 2, 60000)) {
    try {
      const c = new MongoClient(URI, { serverSelectionTimeoutMS: 10000 });
      await c.connect();
      koleksiyon = c.db('ozel-ogretmen').collection('durum');
      durum = { ...bos(), ...(await koleksiyon.findOne({ _id: 'aile' }) || {}) };
      hazir = true; hata = null; console.log('Veritabanı bağlandı'); return;
    } catch (e) {
      // Bağlantı metni loglara yazılmasın
      hata = 'Veritabanına bağlanılamadı'; console.error(hata, e.name);
      await new Promise((r) => setTimeout(r, bekle));
    }
  }
}
async function yaz() {
  if (!hazir || !kirli) return;
  kirli = false;
  try {
    if (koleksiyon) await koleksiyon.replaceOne({ _id: 'aile' }, durum, { upsert: true });
    else { fs.mkdirSync(path.dirname(DOSYA), { recursive: true }); fs.writeFileSync(DOSYA + '.tmp', JSON.stringify(durum)); fs.renameSync(DOSYA + '.tmp', DOSYA); }
  } catch (e) { kirli = true; console.error('Kayıt yazılamadı', e.name); setTimeout(() => simdi(), 5000); }
}
function simdi() { clearTimeout(zaman); zaman = null; yaziliyor = yaziliyor.then(yaz); return yaziliyor; }
function kaydet() { kirli = true; if (!zaman) zaman = setTimeout(simdi, 700); }

module.exports = {
  baglan, kaydet, simdi: () => { kirli = true; return simdi(); }, bitir: simdi,
  get d() { return durum; }, get hazir() { return hazir; }, get hata() { return hata; }, kalici: !!URI,
  sifirla() { durum = bos(); kirli = true; return simdi(); }
};
