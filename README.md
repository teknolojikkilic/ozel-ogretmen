# Özel Öğretmen

5, 6 ve 7. sınıf öğrencisi için, eksiklerini bulup ona göre çalıştıran özel öğretmen sitesi.

## Ne yapar?

1. **Seviye tespiti:** Okulda işlenen konulardan sorar. Cevaba göre bir sonraki soru zorlaşır ya da kolaylaşır.
2. **Eksik analizi:** Matematikte yanlış şıklar gerçek öğrenci hatalarından üretilir. Böylece yalnız "yanlış" değil, "paydaları da topluyor" gibi sebep de görünür.
3. **Konu anlatımı:** Üç sınıf için 140'tan fazla konu; kural, adım adım örnek ve ikinci bir anlatım yolu.
4. **Alıştırma, kazanım testi, ödev:** 5 soruda 4 doğru yapınca konu kazanılır. Yapamazsa konu yeniden anlatılır ve ödev verilir.
5. **Tekrar:** Kazanılan konu 3, 7, 21 ve 45 gün sonra yeniden sorulur.
6. **Öğretmene sor:** Yapay zekâ cevabı hemen vermez, ipucuyla ilerletir.
7. **Sınıf seçimi:** Kurulumda sorulur, Ayarlar'dan değiştirilir; ilerleme silinmez.
8. **Veli paneli:** Eksikler, sık yapılan hatalar, testler, ödev verme, yapay zekâ yazışmaları.

Dersler: Matematik, Fen Bilimleri, Türkçe, Sosyal Bilgiler, İngilizce. Konu sırası 2026-2027 Türkiye Yüzyılı Maarif Modeli programına göredir.

## Ayarlar (Render → Environment)

| Ad | Ne işe yarar | Yoksa |
|---|---|---|
| `MONGODB_URI` | Kayıtları kalıcı tutar (`ozel-ogretmen` veritabanına yazar) | Sunucu uyuyunca kayıtlar silinir |
| `GROQ_API_KEY` | "Öğretmene sor", kişiye özel anlatım, yeni soru üretimi (ücretsiz, console.groq.com/keys) | Bu üçü kapalı, gerisi çalışır |
| `ANTHROPIC_API_KEY` | Groq yerine Claude kullanmak istersen (ücretli). Groq anahtarı varsa o kullanılır | |
| `AI_GUNLUK_SINIR` | Günlük yapay zekâ çağrısı sınırı | Groq 90, Claude 150 |
| `AI_MODEL` | Kullanılacak model | Groq `openai/gpt-oss-120b` (dolunca `qwen/qwen3.8-27b`), Claude `claude-haiku-5-5` |
| `YENI_VELI_SIFRESI` | Veli şifresi unutulursa geçici giriş şifresi | |

## Çalıştırma

```bash
npm install
npm start      # http://localhost:3000
npm test       # soruları ve öğretmen mantığını dener
```

## Dosyalar

- `icerik/`: `index.js` sınıf planlarını birleştirir; `matematik/fen/turkce/sosyal/ingilizce.js` 6. sınıf, `sinif5*.js` ve `sinif7*.js` öbür sınıflar. Ders notları, sorular, matematik soru üreteçleri, geometri çizimleri
- `motor.js`: seviye tespiti, soru seçimi, eksik analizi, kazanım, tekrar planı
- `yapay.js`: yapay zekâ bağlantısı ve çocuk güvenliği kuralları
- `sunucu.js`, `depo.js`: API, giriş, kayıt
- `public/`: arayüz

## Çocuk güvenliği

- Yapay zekâ kendini yapay zekâ olarak tanıtır, yalnız ders konuşur, kişisel bilgi istemez.
- Öğrencinin adı yapay zekâya gönderilmez. Telefon, e-posta ve kimlik numarası gönderilmeden silinir.
- Yazışmaları veli görebilir, öğrenci de bunu bilir.
- Yapay zekânın yazdığı soru, cevap anahtarını görmeyen ikinci bir kontrolde aynı cevabı vermezse gösterilmez.
- Öğrenci tehlikede olduğunu yazarsa cevap yapay zekâya bırakılmaz; 112 ve ALO 183'ü içeren sabit destek mesajı gösterilir.
- Gemini API kullanılmadı; kullanım şartları 18 yaş altına yönelik uygulamalara izin vermiyor.

Yazı tipleri: Andika ve Playpen Sans (SIL Open Font License, `public/font/`).
