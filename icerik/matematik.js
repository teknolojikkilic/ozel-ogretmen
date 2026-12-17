const U = require('./uretec');
const S = require('./sekil');
const { tam, sec, karistir, obeb, okek, asalMi, bolenler, carpanlar, ondalik, kesir, ham, usluYaz, soru } = U;

const isim = () => sec(['Elif', 'Kerem', 'Zeynep', 'Mert', 'Defne', 'Emir', 'Ayşe', 'Yusuf', 'Ceren', 'Burak']);

const konular = {
/* ---------- 5. sınıftan gelen temel ---------- */
m01: {
  ad: 'Dört işlem ve işlem önceliği', on: [],
  kazanim: 'Parantez, üs, çarpma-bölme ve toplama-çıkarma sırasını doğru uygulayarak işlem yapar.',
  kural: 'Sıra: önce parantez, sonra üslü sayı, sonra çarpma-bölme, en son toplama-çıkarma. Aynı seviyedekiler soldan sağa yapılır.',
  anlatim: [
    { b: 'Neden sıra var?', m: 'Aynı işlemi herkes aynı bulsun diye bir sıra kuralı var. **2 + 3 × 4** işleminde önce çarparız: 3 × 4 = 12, sonra 2 + 12 = **14**. Soldan sağa gitseydik 20 bulurduk, bu yanlış olurdu.' },
    { b: 'Sıra kuralı', m: '1. Parantez içi\n2. Üslü sayılar (5² = 5 × 5)\n3. Çarpma ve bölme (soldan sağa)\n4. Toplama ve çıkarma (soldan sağa)' },
    { b: 'Parantez sırayı değiştirir', m: '**(2 + 3) × 4** işleminde parantez öne geçer: 5 × 4 = **20**. Sayılar aynı ama sonuç farklı.' }],
  ornek: [{ s: '3² + 4 × (9 − 6) kaçtır?', c: ['Parantez: 9 − 6 = 3', 'Üs: 3² = 9', 'Çarpma: 4 × 3 = 12', 'Toplama: 9 + 12 = 21'] }],
  baska: 'İşlemi bir market fişi gibi düşün: **20 + 3 × 5**, "20 liralık ekmek ve tanesi 5 liradan 3 su" demek. Önce suların tutarını bulursun (15), sonra ekmeği eklersin (35). 23 ile 5’i çarpmak, ekmeği de 5 kere almak olurdu.',
  uret: [
    () => { const a = tam(3, 20), b = tam(2, 9), c = tam(3, 9); return soru(1, `${a} + ${b} × ${c} işleminin sonucu kaçtır?`, a + b * c, [[(a + b) * c, 'İşlemi soldan sağa yapıyor, çarpmaya öncelik vermiyor'], [a * b + c, 'Toplama ile çarpmanın yerini karıştırıyor'], a + b + c, a + b * c + b], `Önce çarpma: ${b} × ${c} = ${b * c}. Sonra toplama: ${a} + ${b * c} = ${a + b * c}.`); },
    () => { const c = tam(2, 6), b = c * tam(2, 8), a = b / c + tam(5, 30); return soru(2, `${a} − ${b} : ${c} işleminin sonucu kaçtır?`, a - b / c, [a > b && (a - b) % c === 0 ? [(a - b) / c, 'İşlemi soldan sağa yapıyor, bölmeye öncelik vermiyor'] : [a + b / c, 'Çıkarma yerine toplama yapıyor'], b / c, a - b / c + c, a - b / c - 1], `Önce bölme: ${b} : ${c} = ${b / c}. Sonra çıkarma: ${a} − ${b / c} = ${a - b / c}.`); },
    () => { const a = tam(3, 9), b = tam(2, 6), c = tam(3, 8), d = tam(2, 9); const r = (a + b) * c - d; return soru(2, `(${a} + ${b}) × ${c} − ${d} işleminin sonucu kaçtır?`, r, [[a + b * c - d, 'Parantezi görmezden geliyor'], [c > d ? (a + b) * (c - d) : (a + b) * c + d, 'Çıkarmayı çarpmadan önce yapıyor'], r + d, r - c], `Parantez: ${a} + ${b} = ${a + b}. Çarpma: ${a + b} × ${c} = ${(a + b) * c}. Çıkarma: ${(a + b) * c} − ${d} = ${r}.`); },
    () => { const a = tam(3, 9), b = tam(2, 6), d = tam(2, 5), c = d + tam(2, 6); const r = a * a + b * (c - d); return soru(3, `${a}² + ${b} × (${c} − ${d}) işleminin sonucu kaçtır?`, r, [[a * 2 + b * (c - d), 'Üslü sayıyı tabanla üssü çarparak hesaplıyor (örneğin 5² = 10 sanıyor)'], [(a * a + b) * (c - d), 'İşlemi soldan sağa yapıyor, çarpmaya öncelik vermiyor'], [a * a + b * c - d, 'Parantezi görmezden geliyor'], r + 1], `${a}² = ${a * a}. Parantez: ${c - d}. Çarpma: ${b} × ${c - d} = ${b * (c - d)}. Toplam: ${r}.`); },
    () => { const k = tam(3, 8), f = tam(12, 35), p = sec([200, 250, 300, 500]); const r = p - k * f; if (r < 5) return null; return soru(3, `${isim()}, tanesi ${f} TL olan defterlerden ${k} tane aldı ve ${p} TL verdi. Kaç TL para üstü alır?`, r, [[k * f, 'Son adımı unutuyor: harcananı buluyor, para üstünü bulmuyor'], [p - f, 'Adet ile çarpmayı unutuyor'], p - k * f + 10, p - (k + f)], `Harcanan: ${k} × ${f} = ${k * f} TL. Para üstü: ${p} − ${k * f} = ${r} TL.`); }]
},
m02: {
  ad: 'Kesirlerin temeli: denklik, sıralama, bir çokluğun kesri', on: [],
  kazanim: 'Denk kesirleri bulur, kesirleri sıralar ve bir çokluğun istenen kesir kadarını hesaplar.',
  kural: 'Pay ve paydayı aynı sayıyla çarparsan kesrin değeri değişmez. Payları aynı olan kesirlerde paydası küçük olan daha büyüktür.',
  anlatim: [
    { b: 'Payda ne söyler?', m: 'Payda, bütünün kaç eş parçaya bölündüğünü; pay, kaç parça aldığımızı söyler. {3/4}: bütünü 4 parçaya böl, 3 tanesini al.' },
    { b: 'Denk kesir', m: 'Pay ve payda **aynı sayıyla çarpılır** ya da bölünür: {2/3} = {4/6} = {6/9}. Aynı sayıyı **toplamak** kesri değiştirir, bunu yapamayız.' },
    { b: 'Sıralama', m: 'Paylar aynıysa paydası küçük olan büyüktür: {3/4} > {3/7}, çünkü 4’e bölünen parçalar daha iridir. İkisi de farklıysa önce paydaları eşitle.' },
    { b: 'Bir çokluğun kesri', m: '60’ın {3/4}’ü: önce 60’ı 4’e böl (15), sonra 3 ile çarp (45).' }],
  ornek: [{ s: '{2/3} mü büyük, {3/5} mi?', c: ['Paydaları eşitle: {10/15} ve {9/15}', '10 > 9 olduğu için {2/3} daha büyük.'] }],
  baska: 'Bir pizzayı 4 kişi mi paylaşsın istersin, 8 kişi mi? 4 kişi paylaşırsa dilimin daha büyük olur. Payda büyüdükçe dilim **küçülür**. Bu yüzden {1/8} < {1/4}.',
  uret: [
    () => { const b = tam(3, 9), a = tam(1, b - 1); if (obeb(a, b) > 1) return null; const k = tam(2, 5), t = tam(2, 4); return soru(1, `${ham(a, b)} kesrine denk olan kesir hangisidir?`, ham(a * k, b * k), [[ham(a + t, b + t), 'Denk kesir bulurken pay ve paydaya aynı sayıyı topluyor'], [ham(a * k, b), 'Denk kesirde sadece payı çarpıyor'], [ham(a, b * k), 'Denk kesirde sadece paydayı çarpıyor'], ham(a + k, b + k)], `Pay ve payda aynı sayıyla (${k}) çarpılır: ${ham(a, b)} = ${ham(a * k, b * k)}.`); },
    () => { const a = tam(2, 5), p = karistir([5, 6, 7, 8, 9, 10, 11, 13].filter((x) => x > a)).slice(0, 4).sort((x, y) => x - y); return soru(1, 'Aşağıdaki kesirlerden hangisi en büyüktür?', ham(a, p[0]), [[ham(a, p[3]), 'Paydası büyük olan kesri daha büyük sanıyor'], ham(a, p[1]), ham(a, p[2])], `Payların hepsi ${a}. Paylar eşitse paydası en küçük olan en büyüktür: ${ham(a, p[0])}.`); },
    () => { const b = sec([3, 4, 5, 6, 8]), a = tam(2, b - 1), k = tam(4, 12), n = b * k; const r = a * k; return soru(2, `${n} sayısının ${ham(a, b)} kadarı kaçtır?`, r, [[k, 'Paydaya bölüyor ama payla çarpmayı unutuyor'], [n - r, 'İsteneni değil, geriye kalanı buluyor'], n - a, r + k], `${n} : ${b} = ${k}, sonra ${k} × ${a} = ${r}.`); },
    () => { const b = sec([4, 5, 6, 7, 8, 9]), a = tam(1, b - 1); if (obeb(a, b) > 1) return null; const k = tam(3, 7); return soru(2, `${ham(a * k, b * k)} kesrinin en sade hâli hangisidir?`, ham(a, b), [[ham(a, b * k), 'Sadeleştirirken sadece payı bölüyor'], [ham(a * k, b), 'Sadeleştirirken sadece paydayı bölüyor'], ham(a + 1, b), ham(a, b + 1)], `Pay ve payda ${k} ile bölünür: ${ham(a * k, b * k)} = ${ham(a, b)}.`); },
    () => { const b = sec([3, 4, 5, 6, 8]), a = tam(1, b - 1), k = tam(5, 15), n = b * k; const r = n - a * k; if (r === a * k) return null; return soru(3, `${n} soruluk bir testin ${ham(a, b)} kadarını çözen ${isim()}, geriye kaç soru bırakmıştır?`, r, [[a * k, 'İsteneni değil, çözülen kısmı buluyor'], [k, 'Paydaya bölüyor ama gerisini getirmiyor'], n - a, r + b], `Çözülen: ${n} : ${b} × ${a} = ${a * k}. Kalan: ${n} − ${a * k} = ${r}.`); },
    () => { const [p, q, r, t] = sec([[2, 3, 3, 5], [3, 4, 5, 7], [5, 6, 4, 5], [3, 5, 4, 7], [5, 8, 4, 7], [7, 9, 3, 4]]); const b1 = p / q > r / t; const B = b1 ? [p, q] : [r, t], K = b1 ? [r, t] : [p, q]; const e = okek(q, t); return soru(3, `${ham(p, q)} ve ${ham(r, t)} için hangisi doğrudur?`, `${ham(...B)} > ${ham(...K)}`, [[`${ham(...B)} < ${ham(...K)}`, 'Kesirleri karşılaştırırken payda eşitlemiyor'], [`${ham(...B)} = ${ham(...K)}`, 'Kesirleri karşılaştırırken payda eşitlemiyor'], 'Paydalar farklı olduğu için karşılaştırılamaz'], `Paydaları ${e} yap: ${ham(p, q)} = ${ham(p * e / q, e)}, ${ham(r, t)} = ${ham(r * e / t, e)}.`); }]
},
/* ---------- 1. Tema ---------- */
m11: {
  ad: 'Çarpanlar ve katlar', on: ['m01'],
  kazanim: 'Bir doğal sayının çarpanlarını (bölenlerini) ve katlarını belirler.',
  kural: 'Çarpan (bölen) sayıyı kalansız böler ve sayıdan büyük olamaz. Kat ise sayıyı 1, 2, 3… ile çarpınca çıkar ve sonsuz tanedir.',
  anlatim: [
    { b: 'Çarpan = bölen', m: '12’yi iki sayının çarpımı olarak yaz: 1 × 12, 2 × 6, 3 × 4. Çarpanları: **1, 2, 3, 4, 6, 12**.' },
    { b: 'Eksik bırakmamanın yolu', m: 'Çarpanları **çift çift** yaz: 1 ile 12, 2 ile 6, 3 ile 4. Sayılar ortada buluşunca hepsi bitmiş demektir.' },
    { b: 'Kat', m: '12’nin katları: 12, 24, 36, 48… Çarpanlar sayıya kadar biter, katlar bitmez.' }],
  ornek: [{ s: '30’un kaç tane çarpanı vardır?', c: ['1 × 30, 2 × 15, 3 × 10, 5 × 6', '4 çift var, yani 8 çarpan: 1, 2, 3, 5, 6, 10, 15, 30'] }],
  baska: '24 sandalyeyi eşit sıralara dizmek istiyorsun: 1 sıra 24’lü, 2 sıra 12’li, 3 sıra 8’li, 4 sıra 6’lı… Her düzgün diziliş sana iki çarpan verir. 5 sıra yapamazsın, sandalye artar; demek ki 5 çarpan değil.',
  uret: [
    () => { const n = sec([24, 30, 36, 40, 42, 48, 54, 60]); const B = bolenler(n).filter((x) => x > 1 && x < n); const d = sec([7, 8, 9, 11, 14, 16, 18, 5, 4].filter((x) => n % x !== 0)); const y = karistir(B).slice(0, 3); return soru(1, `Aşağıdakilerden hangisi ${n} sayısının çarpanı **değildir**?`, d, y.map((v) => [v, 'Bir sayının çarpanı olup olmadığını bölerek kontrol etmiyor']), `${n} : ${d} işleminde kalan ${n % d} olur. Kalan varsa çarpan değildir.`); },
    () => { const k = tam(6, 14), c = tam(4, 9); const d = k * c; return soru(1, `Aşağıdakilerden hangisi ${k} sayısının katıdır?`, d, [d + 1, d - 2, [k % 2 === 0 ? k / 2 : d + 3, k % 2 === 0 ? 'Çarpan ile katı karıştırıyor' : null], d + k - 1], `${k} × ${c} = ${d}. Katlar, sayının 1, 2, 3… ile çarpımıdır.`); },
    () => { const n = sec([18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50]); const r = bolenler(n).length; return soru(2, `${n} sayısının kaç tane çarpanı vardır?`, r, [[r - 2, 'Çarpanları sayarken 1’i ve sayının kendisini unutuyor'], [r - 1, 'Çarpanları sayarken 1’i ya da sayının kendisini unutuyor'], r + 1, r + 2], `${bolenler(n).join(', ')} → ${r} tane.`); },
    () => { const k = sec([6, 7, 8, 9, 12]), a = tam(20, 40), b = a + tam(40, 60); const l = []; for (let i = a + 1; i < b; i++) if (i % k === 0) l.push(i); const r = l.length; return soru(2, `${a} ile ${b} arasında ${k}’${{ 6: 'nın', 7: 'nin', 8: 'in', 9: 'un', 12: 'nin' }[k]} kaç tane katı vardır?`, r, [r + 1, r - 1, r + 2], `Katlar: ${l.join(', ')} → ${r} tane.`); },
    () => { const n = sec([24, 36, 48, 60, 72]); const B = bolenler(n); const c = B.filter((x) => x % 2 === 0).length, t = B.length - c; return soru(3, `${n} sayısının çarpanlarından kaç tanesi çift sayıdır?`, c, [[t, 'Soruda isteneni ters anlıyor (tekleri sayıyor)'], [B.length, 'Koşulu atlayıp tüm çarpanları sayıyor'], c - 1, c + 1], `Çarpanlar: ${B.join(', ')}. Çift olanlar ${c} tane.`); },
    () => { const n = sec([24, 30, 36, 40, 48]); const B = bolenler(n).length; return soru(3, `${n} öğrenci, her sırada eşit sayıda öğrenci olacak şekilde sıralanacak. 1 sıra ya da ${n} sıra olması istenmiyor. Kaç farklı sıra sayısı olabilir?`, B - 2, [[B, 'Sorudaki "istenmiyor" koşulunu atlıyor'], [B - 1, 'Sorudaki koşulun yarısını atlıyor'], (B - 2) / 2, B - 3], `Sıra sayısı, ${n} sayısının çarpanı olmalı: ${bolenler(n).join(', ')}. 1 ve ${n} çıkınca ${B - 2} kalır.`); }]
},
m12: {
  ad: 'Bölünebilme kuralları', on: ['m11'],
  kazanim: '2, 3, 4, 5, 6, 9 ve 10 ile kalansız bölünebilme kurallarını kullanır.',
  kural: '2: son basamak çift. 5: son basamak 0 ya da 5. 10: son basamak 0. 4: son iki basamak 4’ün katı. 3 ve 9: rakamlar toplamı 3’ün / 9’un katı. 6: hem 2’ye hem 3’e bölünür.',
  anlatim: [
    { b: 'Son basamağa bakanlar', m: '**2** → son basamak 0, 2, 4, 6, 8\n**5** → son basamak 0 veya 5\n**10** → son basamak 0\n**4** → son **iki** basamak 00 ya da 4’ün katı (1**32** gibi)' },
    { b: 'Rakamlarını toplayanlar', m: '**3** → rakamlar toplamı 3’ün katı\n**9** → rakamlar toplamı 9’un katı\n471 → 4 + 7 + 1 = 12. 12, 3’ün katı ama 9’un katı değil. Yani 471 üçe bölünür, dokuza bölünmez.' },
    { b: '6 ile bölünebilme', m: 'Sayı **hem 2’ye hem 3’e** bölünmeli. 114: çift ve 1 + 1 + 4 = 6 → bölünür.' }],
  ornek: [{ s: '5A4 üç basamaklı sayısı 9’a bölünüyorsa A kaçtır?', c: ['5 + 4 = 9, yani 9 + A toplamı 9’un katı olmalı', 'A = 0 → 9, A = 9 → 18', 'A yerine 0 veya 9 gelebilir.'] }],
  baska: '3 kuralı nereden geliyor? 100 tane bilyeyi 3’er gruplarsan 1 artar, 10 bilyeyi gruplarsan yine 1 artar. 471’de 4 yüzlükten 4, 7 onluktan 7, birliklerden 1 artar: toplam 12. Artanlar 3’er gruplanabiliyorsa sayı da 3’e bölünür.',
  uret: [
    () => { const r = []; while (r.length < 60) { const n = tam(102, 987); r.push(n); } const d = r.find((n) => n % 3 === 0 && n % 10 % 3 !== 0); const y1 = r.find((n) => n % 3 !== 0 && n % 10 % 3 === 0 && n % 10 > 0), y = r.filter((n) => n % 3 !== 0 && n !== y1); if (!d || !y1 || y.length < 2) return null; const T = String(d).split('').map(Number); return soru(1, 'Aşağıdaki sayılardan hangisi 3 ile kalansız bölünür?', d, [[y1, '3 ile bölünebilmede rakamları toplamak yerine son basamağa bakıyor'], y[0], y[1]], `${T.join(' + ')} = ${T.reduce((a, b) => a + b)}. Bu toplam 3’ün katı.`); },
    () => { const d = tam(26, 245) * 4; const y1 = tam(12, 98) * 10 + 2; const T1 = y1 % 4 === 0 ? y1 + 12 : y1; const y = [T1, d + 2, d + 1].filter((n) => n % 4 !== 0); if (y.length < 3) return null; return soru(1, 'Aşağıdaki sayılardan hangisi 4 ile kalansız bölünür?', d, [[y[0], '4 ile bölünebilmede çift olmasını yeterli sanıyor'], [y[1], '4 ile bölünebilmede çift olmasını yeterli sanıyor'], y[2]], `Son iki basamağa bak: ${String(d).slice(-2)}, 4’ün katıdır.`); },
    () => { const d = tam(18, 160) * 6; const a = [], b = []; for (let i = 0; i < 80; i++) { const n = tam(102, 960); if (n % 2 === 0 && n % 3) a.push(n); if (n % 3 === 0 && n % 2) b.push(n); } if (a.length < 2 || !b.length) return null; return soru(2, 'Aşağıdaki sayılardan hangisi 6 ile kalansız bölünür?', d, [[a[0], '6 ile bölünebilmede sadece çift olmasına bakıyor'], [b[0], '6 ile bölünebilmede sadece 3’e bölünmesine bakıyor'], [a[1], '6 ile bölünebilmede sadece çift olmasına bakıyor']], `${d} çifttir ve rakamları toplamı ${String(d).split('').reduce((x, y) => +x + +y, 0)}, 3’ün katıdır. Yani hem 2’ye hem 3’e bölünür.`); },
    () => { const x = tam(1, 8), y = tam(1, 8); const t = x + y; const A = (9 - (t % 9)) % 9; if (A === 0) return null; return soru(2, `${x}A${y} üç basamaklı sayısı 9 ile kalansız bölünebildiğine göre A kaçtır?`, A, [(A + 3) % 10, (A + 6) % 10, (A + 1) % 10, (A + 8) % 10].filter((v) => (t + v) % 9 !== 0).map((v) => [v, (t + v) % 3 === 0 ? '9 ile bölünebilme yerine 3 ile bölünebilme kuralını kullanıyor' : null]), `${x} + ${y} + A = ${t} + A, 9’un katı olmalı. ${t} + ${A} = ${t + A}.`); },
    () => { const x = tam(1, 8), y = tam(0, 8); const l = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((a) => (x + y + a) % 3 === 0); const r = l.reduce((a, b) => a + b, 0); return soru(3, `${x}A${y} üç basamaklı sayısı 3 ile kalansız bölünebilmektedir. A yerine yazılabilecek rakamların toplamı kaçtır?`, r, [[l[0], 'İlk bulunan değeri yazıyor, diğer olasılıkları aramıyor'], [l.length, 'Toplamı değil, kaç tane olduğunu yazıyor'], [r - l[l.length - 1], 'Bütün olasılıkları bulmadan duruyor'], r + 3, r + 1], `${x + y} + A, 3’ün katı olmalı. A: ${l.join(', ')}. Toplam ${r}.`); },
    () => { const x = tam(1, 8), A = (9 - ((x + 9) % 9)) % 9, A0 = (9 - ((x + 4) % 9)) % 9; return soru(3, `Dört basamaklı ${x}4AB sayısı hem 5 hem 9 ile kalansız bölünüyor ve B tek bir rakam. A kaçtır?`, A, [[A0, 'B’yi 5 yerine 0 alıyor, "tek" koşulunu atlıyor'], ...[1, 2, 3, 4, 6, 7, 8].filter((v) => (x + 9 + v) % 9 !== 0)], `5’e bölünen sayı 0 ya da 5 ile biter; B tek olduğu için 5. Rakamlar toplamı: ${x} + 4 + A + 5 = ${x + 9} + A, 9’un katı olmalı. A = ${A}.`); }]
},
m13: {
  ad: 'Asal sayılar ve asal çarpanlar', on: ['m11', 'm12'],
  kazanim: 'Asal sayıları belirler, bir sayıyı asal çarpanlarının çarpımı olarak yazar.',
  kural: 'Asal sayının tam 2 çarpanı vardır: 1 ve kendisi. 1 asal değildir. 2, tek çift asal sayıdır.',
  anlatim: [
    { b: 'Asal sayı', m: 'Sadece 1’e ve kendisine bölünen, 1’den büyük sayılardır: **2, 3, 5, 7, 11, 13, 17, 19, 23, 29…**\n1 asal değildir, çünkü tek çarpanı var.' },
    { b: 'Dikkat: tek olması yetmez', m: '9, 15, 21, 27, 39, 51, 57, 91 tek sayıdır ama asal **değildir**. 51 = 3 × 17, 91 = 7 × 13. Emin olmak için 2, 3, 5, 7 ile bölmeyi dene.' },
    { b: 'Asal çarpanlara ayırma', m: 'Sayıyı en küçük asaldan başlayarak böl: 60 → 30 → 15 → 5 → 1 (2, 2, 3, 5 ile böldük).\n60 = 2² × 3 × 5' }],
  ornek: [{ s: '84’ü asal çarpanlarına ayır.', c: ['84 : 2 = 42, 42 : 2 = 21', '21 : 3 = 7, 7 : 7 = 1', '84 = 2² × 3 × 7'] }],
  baska: 'Asal sayılar Lego’nun en küçük parçaları gibidir: daha küçük parçalara ayrılmazlar. 12’yi 2 × 2 × 3 parçalarından kurarsın. 7’yi parçalayamazsın, o zaten tek parça.',
  uret: [
    () => { const d = sec([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67]); const y = karistir([9, 15, 21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 87, 91]).slice(0, 3); return soru(1, 'Aşağıdakilerden hangisi asal sayıdır?', d, y.map((v) => [v, 'Tek olan sayıları asal sanıyor']), `${d} yalnızca 1’e ve kendisine bölünür. ${y.map((v) => `${v} = ${carpanlar(v)[0]} × ${v / carpanlar(v)[0]}`).join(', ')}.`); },
    () => { const a = tam(2, 4) * 10, l = []; for (let i = a; i < a + 10; i++) if (asalMi(i)) l.push(i); const tek = [1, 3, 5, 7, 9].length; return soru(2, `${a} ile ${a + 10} arasında kaç tane asal sayı vardır?`, l.length, [[tek, 'Tek olan sayıları asal sanıyor'], l.length + 1, l.length - 1, l.length + 2], `Asal olanlar: ${l.join(', ')}.`); },
    () => { const n = sec([36, 40, 48, 54, 56, 60, 72, 80, 84, 90, 100, 108, 120]); const c = carpanlar(n); const f = usluYaz(c); const tekil = [...new Set(c)]; const p0 = c[0]; return soru(2, `${n} sayısının asal çarpanlarına ayrılmış hâli hangisidir?`, f, [[tekil.join(' × '), 'Asal çarpanları yazarken tekrar edenleri (üsleri) atlıyor'], [`${n / c[c.length - 1]} × ${c[c.length - 1]}`, 'Asal olmayan çarpanı bölmeye devam etmiyor'], usluYaz([...c, p0]), usluYaz([...c.slice(1), 3]), usluYaz([...c, 3])], `Sırayla asal sayılara böl: ${c.join(' × ')} = ${f}.`); },
    () => { const n = sec([30, 42, 60, 66, 70, 78, 84, 90, 105, 110, 126, 130, 140, 150]); const c = carpanlar(n), t = [...new Set(c)]; const r = t.reduce((a, b) => a + b), h = c.reduce((a, b) => a + b); return soru(3, `${n} sayısının **farklı** asal çarpanlarının toplamı kaçtır?`, r, [[h, 'Tekrar eden asal çarpanları birden çok kez sayıyor'], [r + 1, '1’i asal sayı sanıyor'], [t.length, 'Toplamı değil, kaç tane olduğunu yazıyor'], r - 2, r + 3], `${n} = ${usluYaz(c)}. Farklı asal çarpanlar: ${t.join(', ')}. Toplam ${r}.`); },
    () => soru(1, 'Asal sayılarla ilgili hangisi doğrudur?', '2, çift olan tek asal sayıdır.', [['1, en küçük asal sayıdır.', '1’i asal sayı sanıyor'], ['Bütün tek sayılar asaldır.', 'Tek olan sayıları asal sanıyor'], 'Asal sayıların hiç çarpanı yoktur.'], 'Diğer çift sayılar 2’ye de bölünür, o yüzden asal olamaz. 1’in tek çarpanı olduğu için asal değildir.'),
    () => { const [p, q] = karistir([2, 3, 5, 7, 11, 13]).slice(0, 2).sort((a, b) => a - b); const t = p + q, c = p * q; if ([[2, 13], [3, 12]].some((x) => 0)) return null; return soru(3, `Toplamları ${t}, çarpımları ${c} olan iki asal sayıdan büyük olanı kaçtır?`, q, [[p, 'Büyük yerine küçük olanı yazıyor'], t, c / 1 === q ? q + 1 : q + 2, q + 4], `${c} = ${p} × ${q} ve ${p} + ${q} = ${t}. Büyük olan ${q}.`); }]
},
m14: {
  ad: 'Ortak bölen, ortak kat, aralarında asal', on: ['m13'],
  kazanim: 'İki doğal sayının ortak bölenlerini ve ortak katlarını bulur, aralarında asal sayıları belirler.',
  kural: 'Parçalara ayırma, eşit gruplama → ortak bölen. Yeniden buluşma, tekrar denk gelme → ortak kat. Tek ortak böleni 1 olan sayılar aralarında asaldır.',
  anlatim: [
    { b: 'Ortak bölen', m: '12’nin bölenleri: 1, 2, 3, 4, 6, 12\n18’in bölenleri: 1, 2, 3, 6, 9, 18\nOrtak bölenler: **1, 2, 3, 6**. En büyüğü 6.' },
    { b: 'Ortak kat', m: '4’ün katları: 4, 8, **12**, 16, 20, **24**…\n6’nın katları: 6, **12**, 18, **24**…\nOrtak katlar: 12, 24, 36… En küçüğü 12.' },
    { b: 'Aralarında asal', m: '8 ve 15: ortak bölenleri yalnızca 1. Aralarında asaldır. Sayıların **kendisinin asal olması gerekmez**; 8 de 15 de asal değil.' },
    { b: 'Problemde hangisi?', m: 'Büyük şeyi eşit küçük parçalara **bölüyorsan** ortak bölen; küçük şeyler tekrar ederek **buluşuyorsa** ortak kat.' }],
  ornek: [{ s: 'Biri 6, diğeri 8 dakikada bir çalan iki zil birlikte çaldı. Kaç dakika sonra yine birlikte çalar?', c: ['6: 6, 12, 18, 24…   8: 8, 16, 24…', 'İlk buluşma 24. dakikada.'] }],
  baska: 'İki arkadaş koşu parkında: biri turu 4 dakikada, öbürü 6 dakikada atıyor. Başlangıçta ne zaman yine yan yana gelirler? 12. dakikada. Bu **ortak kat**. Ama 12 elma ile 18 armudu hiç artmadan eş torbalara bölüyorsan en çok 6 torba yaparsın. Bu **ortak bölen**.',
  uret: [
    () => { const k = sec([4, 6, 8, 9, 10, 12]); const [x, y] = sec([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]); const a = k * x, b = k * y; const l = okek(a, b); return soru(2, `${a} ve ${b} sayılarının **en büyük** ortak böleni kaçtır?`, k, [[l, 'Ortak bölen ile ortak katı karıştırıyor'], [k % 2 === 0 ? k / 2 : k / 3, 'Bir ortak bölen buluyor ama en büyüğünü aramıyor'], a, 1], `${a}: ${bolenler(a).join(', ')}. ${b}: ${bolenler(b).join(', ')}. Ortakların en büyüğü ${k}.`); },
    () => { const [a, b] = sec([[4, 6], [6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [10, 12], [12, 15], [8, 10], [12, 18]]); const l = okek(a, b), g = obeb(a, b); return soru(2, `${a} ve ${b} sayılarının **en küçük** ortak katı kaçtır?`, l, [[g, 'Ortak kat ile ortak böleni karıştırıyor'], [a * b, 'En küçük ortak katı bulmak için sayıları doğrudan çarpıyor'], l * 2 === a * b ? l * 3 : l * 2, l + a], `${b}’nin katlarını say, ilk kez ${a}’ya bölünende dur: ${l}.`.replace(/’nin|’ya/g, (m) => (m === '’nin' ? ' sayısının' : ' sayısına'))); },
    () => { const D = sec([[8, 15], [9, 14], [4, 25], [9, 16], [14, 15], [10, 21], [12, 25], [16, 27]]); const Y = karistir([[6, 15], [14, 21], [12, 18], [10, 25], [9, 24], [8, 26], [15, 35]]).slice(0, 3); return soru(1, 'Aşağıdaki sayı çiftlerinden hangisi aralarında asaldır?', `${D[0]} ve ${D[1]}`, Y.map((v) => [`${v[0]} ve ${v[1]}`, 'Aralarında asal olmayı ortak bölenlere bakmadan tahmin ediyor']), `${D[0]} ve ${D[1]} sayılarının 1’den başka ortak böleni yok. ${Y.map((v) => `${v[0]} ve ${v[1]} → ${obeb(...v)}`).join(', ')} ortak bölenine sahip.`); },
    () => { const [a, b] = sec([[12, 18], [20, 30], [16, 24], [18, 27], [24, 36]]); const g = obeb(a, b); const or = bolenler(g); const d = sec(or.filter((x) => x > 1)); const y = karistir([...new Set([...bolenler(a), ...bolenler(b)])].filter((x) => g % x !== 0)).slice(0, 3); return soru(1, `Aşağıdakilerden hangisi ${a} ve ${b} sayılarının ortak bölenidir?`, d, y.map((v) => [v, 'Sayılardan yalnız birini bölen sayıyı ortak bölen sanıyor']), `${a} : ${d} = ${a / d} ve ${b} : ${d} = ${b / d}. İkisini de kalansız bölüyor.`, { yedek: () => a + b + tam(1, 5) }); },
    () => { const [a, b] = sec([[6, 8], [10, 15], [12, 18], [8, 12], [9, 12], [15, 20], [6, 10]]); const l = okek(a, b); return soru(3, `Bir otobüs ${a} dakikada bir, diğeri ${b} dakikada bir aynı duraktan geçiyor. İkisi birlikte geçtikten **en az** kaç dakika sonra yine birlikte geçer?`, l, [[obeb(a, b), 'Ortak kat gereken problemde ortak bölen kullanıyor'], [a + b, 'Ortak kat gereken problemde sayıları topluyor'], [a * b, 'En küçük ortak katı bulmak için sayıları doğrudan çarpıyor'], l * 2, l + a], `Tekrar buluşma → ortak kat. ${a} ve ${b} sayılarının en küçük ortak katı ${l}.`); },
    () => { const k = sec([4, 6, 8, 12]); const [x, y] = sec([[3, 4], [2, 5], [3, 5], [4, 5]]); const a = k * x, b = k * y; return soru(3, `${a} kırmızı ve ${b} mavi boncuk, hiç artmadan ve renkler karışmadan eşit sayıda boncuk alan kutulara konacak. Bir kutuya **en çok** kaç boncuk konabilir?`, k, [[okek(a, b), 'Ortak bölen gereken problemde ortak kat kullanıyor'], [x + y, 'Bir kutudaki boncuğu değil, kutu sayısını buluyor'], k / 2, a], `Eşit parçalara ayırma → ortak bölen. ${a} ve ${b} sayılarının en büyük ortak böleni ${k}.`); }]
},
/* ---------- 2. Tema ---------- */
m21: {
  ad: 'Ondalık gösterim, çözümleme, kesir-bölme ilişkisi', on: ['m02'],
  kazanim: 'Ondalık gösterimleri çözümler, karşılaştırır; kesri bölme işlemi olarak yorumlar.',
  kural: '{a/b} demek a : b demektir. Virgülden sonraki ilk basamak onda birler, ikincisi yüzde birler, üçüncüsü binde birler.',
  anlatim: [
    { b: 'Basamak adları', m: '**3,472** sayısında: 3 birler, 4 onda birler, 7 yüzde birler, 2 binde birler basamağında.' },
    { b: 'Çözümleme', m: '3,47 = 3 × 1 + 4 × {1/10} + 7 × {1/100}\nYani 3 + 0,4 + 0,07.' },
    { b: 'Karşılaştırma', m: 'Uzun olan büyük **değildir**. 0,5 ile 0,35: 0,50 ve 0,35 yaz → 50 > 35, yani 0,5 daha büyük.' },
    { b: 'Kesir bir bölmedir', m: '{3/4} = 3 : 4 = 0,75. Paydayı 10, 100 ya da 1000 yaparak da bulabilirsin: {3/4} = {75/100}.' }],
  ornek: [{ s: '3 pizzayı 4 kişi eşit paylaşırsa kişi başı kaç pizza düşer?', c: ['3 : 4 = {3/4}', '{3/4} = {75/100} = 0,75 pizza'] }],
  baska: 'Parayla düşün: 2,35 TL = 2 tane 1 TL, 3 tane 10 kuruş, 5 tane 1 kuruş. 10 kuruş liranın onda biri, 1 kuruş yüzde biridir. 0,5 TL 50 kuruştur; 0,35 TL 35 kuruş. Hangisi daha çok, belli.',
  uret: [
    () => { const [a, b] = sec([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [7, 10], [3, 20], [7, 20], [9, 20], [6, 25], [9, 25], [13, 50], [7, 50]]); const v = a / b; return soru(1, `${ham(a, b)} kesrinin ondalık gösterimi hangisidir?`, ondalik(v), [[`${a},${b}`, 'Kesirdeki pay ve paydayı virgülün iki yanına yazıyor'], [`0,${a}${b}`, 'Kesirdeki rakamları virgülden sonra diziyor'], ondalik(v / 10), ondalik(v + 0.1)], `${a} : ${b} = ${ondalik(v)}. (Paydayı 10 ya da 100 yap: ${100 % b === 0 ? ham(a * 100 / b, 100) : ham(a, b)}.)`); },
    () => { const r = karistir([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4); const n = `${r[0]},${r[1]}${r[2]}${r[3]}`; const i = tam(1, 3); const ad = ['birler', 'onda birler', 'yüzde birler', 'binde birler']; return soru(1, `${n} sayısında ${r[i]} rakamı hangi basamaktadır?`, ad[i], [[{ 1: 'onlar', 2: 'yüzler', 3: 'binler' }[i], 'Ondalık basamakları tam kısmın basamaklarıyla karıştırıyor'], ...ad.filter((x, j) => j !== i)], `Virgülden sonra sırayla: onda birler (${r[1]}), yüzde birler (${r[2]}), binde birler (${r[3]}).`); },
    () => { const a = tam(1, 9), b = tam(1, 9), c = tam(1, 9); return soru(2, `${a} × 1 + ${b} × {1/10} + ${c} × {1/1000} çözümlemesi verilen sayı hangisidir?`, `${a},${b}0${c}`, [[`${a},${b}${c}`, 'Çözümlemede boş basamağa 0 yazmayı unutuyor'], `${a},0${b}${c}`, `${a}${b},0${c}`, `${a},${b}00${c}`], `Yüzde birler basamağı verilmemiş, oraya 0 gelir: ${a},${b}0${c}.`); },
    () => { const x = tam(3, 8); const d = `0,${x}`; return soru(2, 'Aşağıdaki sayılardan hangisi en büyüktür?', d, [[`0,${x - 1}98`, 'Virgülden sonra daha çok rakamı olan sayıyı büyük sanıyor'], [`0,${x - 2}75`, 'Virgülden sonra daha çok rakamı olan sayıyı büyük sanıyor'], `0,0${x + 1}`], `Hepsini üç basamaklı yaz: 0,${x}00 en büyüğüdür.`); },
    () => { const [a, b] = sec([[7, 4], [9, 4], [13, 4], [7, 5], [9, 5], [13, 5], [11, 2], [9, 2], [17, 5], [15, 4], [13, 8], [11, 8]]); const n = isim(); return soru(3, `${n}, ${a} metre kurdeleyi ${b} eşit parçaya ayırıyor. Bir parça kaç metredir?`, ondalik(a / b), [[ondalik(b / a, 2), 'Bölmede bölünen ile bölenin yerini değiştiriyor'], [`${Math.floor(a / b)},${a % b}`, 'Kalanı doğrudan virgülden sonra yazıyor'], ondalik(a / b + 0.5), ondalik(a / b / 10)], `${a} : ${b} = ${ham(a, b)} = ${ondalik(a / b)} metre.`); },
    () => { const a = tam(2, 8); const l = [`${a},4`, `${a},35`, `${a},308`]; return soru(3, `${l[2]} – ${l[0]} – ${l[1]} sayılarının küçükten büyüğe sıralanışı hangisidir?`, `${l[2]} < ${l[1]} < ${l[0]}`, [[`${l[0]} < ${l[1]} < ${l[2]}`, 'Virgülden sonra daha çok rakamı olan sayıyı büyük sanıyor'], `${l[1]} < ${l[2]} < ${l[0]}`, `${l[2]} < ${l[0]} < ${l[1]}`], `Basamak sayılarını eşitle: ${a},400 – ${a},350 – ${a},308.`); }]
},
m22: {
  ad: 'Kesirlerle toplama ve çıkarma', on: ['m02'],
  kazanim: 'Paydaları farklı kesirlerle toplama ve çıkarma yapar, problem çözer.',
  kural: 'Önce paydaları eşitle (payı da aynı sayıyla çarp), sonra sadece payları topla ya da çıkar. Payda aynı kalır.',
  anlatim: [
    { b: 'Paydalar toplanmaz', m: '{1/2} + {1/3} işleminde payda 5 **olmaz**. Yarım pizza ile üçte bir pizza farklı büyüklükte dilimlerdir; önce dilimleri aynı boya getirmelisin.' },
    { b: 'Payda eşitleme', m: '2 ve 3’ün en küçük ortak katı 6.\n{1/2} = {3/6} ve {1/3} = {2/6}\n{3/6} + {2/6} = **{5/6}**' },
    { b: 'Tam sayılı kesir', m: '2{1/4} = {9/4} (2 × 4 + 1 = 9). İstersen önce bileşik kesre çevir, sonra işlem yap.' }],
  ornek: [{ s: '{3/4} − {1/6} kaçtır?', c: ['Ortak payda 12', '{3/4} = {9/12}, {1/6} = {2/12}', '{9/12} − {2/12} = {7/12}'] }],
  baska: '3 elma ile 2 armudu toplayınca "5 elma" demezsin, önce ortak bir ad bulursun: 5 meyve. Kesirlerde ortak ad **paydadır**. Yarımlar ile üçte birleri "altıda birler" diye adlandırınca toplayabilirsin: 3 altıda bir + 2 altıda bir = 5 altıda bir.',
  uret: [
    () => { const b = sec([2, 3, 4, 5]), k = sec([2, 3]), d = b * k; const a = tam(1, b - 1), c = tam(1, d - 1); if (obeb(a, b) > 1) return null; const p = a * k + c; return soru(1, `${ham(a, b)} + ${ham(c, d)} işleminin sonucu kaçtır?`, kesir(p, d), [[kesir(a + c, b + d), 'Kesirleri toplarken payları ve paydaları ayrı ayrı topluyor'], [kesir(a + c, d), 'Payda eşitlerken payı genişletmeyi unutuyor'], kesir(p + 1, d), kesir(p, d + b)], `${ham(a, b)} = ${ham(a * k, d)}. ${ham(a * k, d)} + ${ham(c, d)} = ${ham(p, d)}${kesir(p, d) === ham(p, d) ? '' : ' = ' + kesir(p, d)}.`); },
    () => { const [b, d] = sec([[3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [2, 3], [6, 8]]); const a = tam(1, b - 1), c = tam(1, d - 1); if (obeb(a, b) > 1 || obeb(c, d) > 1) return null; const e = okek(b, d), p = a * e / b + c * e / d; return soru(2, `${ham(a, b)} + ${ham(c, d)} işleminin sonucu kaçtır?`, kesir(p, e), [[kesir(a + c, b + d), 'Kesirleri toplarken payları ve paydaları ayrı ayrı topluyor'], [kesir(a + c, e), 'Payda eşitlerken payı genişletmeyi unutuyor'], kesir(p + 1, e), kesir(p - 1, e)], `Ortak payda ${e}: ${ham(a * e / b, e)} + ${ham(c * e / d, e)} = ${ham(p, e)}.`); },
    () => { const [b, d] = sec([[4, 3], [5, 2], [5, 3], [6, 4], [4, 5], [8, 6]]); const a = b - 1, c = 1; const e = okek(b, d), p = a * e / b - c * e / d; if (p <= 0) return null; return soru(2, `${ham(a, b)} − ${ham(c, d)} işleminin sonucu kaçtır?`, kesir(p, e), [b > d && a > c ? [kesir(a - c, b - d), 'Kesirleri çıkarırken payları ve paydaları ayrı ayrı çıkarıyor'] : [kesir(a - c, e), 'Payda eşitlerken payı genişletmeyi unutuyor'], [kesir(a - c || 1, e), 'Payda eşitlerken payı genişletmeyi unutuyor'], kesir(p + 1, e), kesir(p + 2, e)], `Ortak payda ${e}: ${ham(a * e / b, e)} − ${ham(c * e / d, e)} = ${ham(p, e)}.`); },
    () => { const t = tam(1, 3), [b, d] = sec([[4, 2], [6, 3], [3, 6], [4, 8], [5, 10]]); const a = 1, c = 1; const e = Math.max(b, d); const p = (t * b + a) * e / b + c * e / d; return soru(3, `${t}${ham(a, b)} + ${ham(c, d)} işleminin sonucu kaçtır?`, kesir(p, e), [[kesir((t + a) * e / b + c * e / d, e), 'Tam sayılı kesri bileşik kesre çevirirken tam kısmı paydayla çarpmıyor'], [kesir(a * e / b + c * e / d, e), 'Tam sayılı kesirde tam kısmı unutuyor'], kesir(p + 1, e), kesir(p - 1, e)], `${t}${ham(a, b)} = ${ham(t * b + a, b)}. Ortak payda ${e}: toplam ${ham(p, e)}${kesir(p, e) === ham(p, e) ? '' : ' = ' + kesir(p, e)}.`); },
    () => { const [b, d] = sec([[3, 4], [4, 5], [2, 5], [3, 5], [2, 7], [6, 4]]); const e = okek(b, d), p = e / b + e / d; return soru(3, `${isim()} bir kitabın ilk gün ${ham(1, b)} kadarını, ikinci gün ${ham(1, d)} kadarını okudu. Kitabın kaçta kaçı kaldı?`, kesir(e - p, e), [[kesir(p, e), 'Kalanı değil, okunan kısmı buluyor'], [kesir(b + d - 2, b + d), 'Kesirleri toplarken payları ve paydaları ayrı ayrı topluyor'], kesir(e - p + 1, e), kesir(e - p - 1 || 2, e)], `Okunan: ${ham(e / b, e)} + ${ham(e / d, e)} = ${ham(p, e)}. Kalan: ${ham(e, e)} − ${ham(p, e)} = ${ham(e - p, e)}.`); }]
},
m23: {
  ad: 'Kesirlerle çarpma ve bölme', on: ['m22'],
  kazanim: 'Kesirlerle çarpma ve bölme işlemlerini yapar, problem çözer.',
  kural: 'Çarpmada pay ile pay, payda ile payda çarpılır. Bölmede birinci kesir aynen kalır, ikinci ters çevrilip çarpılır.',
  anlatim: [
    { b: 'Çarpma', m: 'Payda eşitlemeye gerek yok: {2/3} × {4/5} = {8/15}. "×" işaretini **"-in/-ın"** diye oku: {1/2} × {1/4}, çeyreğin yarısıdır: {1/8}.' },
    { b: 'Tam sayı ile çarpma', m: '3 = {3/1}. Yani 3 × {2/5} = {6/5}. Sadece pay çarpılır.' },
    { b: 'Bölme', m: '**Birinci aynen, ikinci ters, çarp:**\n{3/4} : {2/5} = {3/4} × {5/2} = {15/8}' },
    { b: 'Sonuç neden büyüyebilir?', m: '3 : {1/2} = 6. Çünkü "3’ün içinde kaç tane yarım var?" diye soruyorsun.' }],
  ornek: [{ s: '{3/4} litre süt, {1/8} litrelik bardaklara doldurulursa kaç bardak dolar?', c: ['{3/4} : {1/8}', '{3/4} × {8/1} = {24/4} = 6 bardak'] }],
  baska: 'Bölmeyi "içinde kaç tane var?" diye sor. 2 : {1/4} → 2 pizzanın içinde kaç çeyrek var? Her pizzada 4 çeyrek, toplam 8. Yani {1/4}’e bölmek 4 ile çarpmakla aynı şey. İkinci kesri ters çevirmemizin sebebi bu.',
  uret: [
    () => { const b = tam(2, 7), d = tam(3, 8), a = tam(1, b), c = tam(1, d - 1); if (obeb(a, b) > 1 || obeb(c, d) > 1 || a === b) return null; return soru(1, `${ham(a, b)} × ${ham(c, d)} işleminin sonucu kaçtır?`, kesir(a * c, b * d), [[kesir(a * d, b * c), 'Çarpmada ikinci kesri ters çeviriyor (bölme kuralıyla karıştırıyor)'], [kesir(a + c, b + d), 'Kesirlerde çarpma yerine pay ve paydaları topluyor'], kesir(a * c, b + d), kesir(a * c + 1, b * d)], `Pay × pay, payda × payda: ${ham(a * c, b * d)}${kesir(a * c, b * d) === ham(a * c, b * d) ? '' : ' = ' + kesir(a * c, b * d)}.`); },
    () => { const k = tam(2, 6), b = tam(4, 9), a = tam(2, b - 1); if (obeb(a, b) > 1) return null; return soru(1, `${k} × ${ham(a, b)} işleminin sonucu kaçtır?`, kesir(k * a, b), [[ham(k * a, k * b), 'Tam sayıyla çarparken hem payı hem paydayı çarpıyor'], [kesir(a, k * b), 'Tam sayıyla çarparken payı değil paydayı çarpıyor'], kesir(k + a, b), kesir(k * a + 1, b)], `${k} = {${k}/1}. Sadece pay çarpılır: ${ham(k * a, b)}${kesir(k * a, b) === ham(k * a, b) ? '' : ' = ' + kesir(k * a, b)}.`); },
    () => { const b = tam(2, 7), d = tam(3, 7), a = tam(1, b - 1 || 1), c = tam(1, d - 1); if (obeb(a, b) > 1 || obeb(c, d) > 1 || (a === c && b === d)) return null; return soru(2, `${ham(a, b)} : ${ham(c, d)} işleminin sonucu kaçtır?`, kesir(a * d, b * c), [[kesir(a * c, b * d), 'Bölmede ikinci kesri ters çevirmeden çarpıyor'], [kesir(b * c, a * d), 'Bölmede ikinci yerine birinci kesri ters çeviriyor'], kesir(a * d + 1, b * c), kesir(a * d, b * c + 1)], `Birinci aynen, ikinci ters: ${ham(a, b)} × ${ham(d, c)} = ${ham(a * d, b * c)}${kesir(a * d, b * c) === ham(a * d, b * c) ? '' : ' = ' + kesir(a * d, b * c)}.`); },
    () => { const n = sec([4, 6, 8, 10, 12]), [a, b] = sec([[1, 2], [1, 3], [1, 4], [2, 3], [2, 5]]); if ((n * b) % a) return null; const r = n * b / a; const bol = n * a / b; return soru(2, `${n} : ${ham(a, b)} işleminin sonucu kaçtır?`, r, [[Number.isInteger(bol) ? bol : kesir(n * a, b), 'Bölmede ikinci kesri ters çevirmeden çarpıyor'], n * b === r ? n + b : n * b, r + a, r - 1], `${n} × ${ham(b, a)} = ${r}. Yani ${n} bütünün içinde ${r} tane ${ham(a, b)} var.`); },
    () => { const [b, d] = sec([[2, 8], [4, 8], [3, 6], [3, 9], [4, 12], [5, 10], [2, 10]]); const a = b - 1 || 1; const t = tam(1, 4); const p = t * b + a; const r = p * d / b; if (!Number.isInteger(r)) return null; return soru(3, `${t}${ham(a, b)} litre limonata, her biri ${ham(1, d)} litre alan bardaklara dolduruluyor. Kaç bardak dolar?`, r, [[t * d + a, 'Kesirli kısmı bardak sayısına çevirirken hata yapıyor'], [t * d, 'Tam sayılı kesirde kesirli kısmı unutuyor'], kesir(p, b * d), r + 2, r - 1], `${t}${ham(a, b)} = ${ham(p, b)}. ${ham(p, b)} : ${ham(1, d)} = ${ham(p, b)} × ${d} = ${r} bardak.`); },
    () => { const [a, b, c, d] = sec([[2, 3, 1, 4], [3, 5, 1, 3], [3, 4, 2, 3], [1, 2, 3, 5], [4, 5, 1, 2], [2, 5, 1, 4]]); const e = okek(b, b * d); return soru(3, `Bir bahçenin ${ham(a, b)} kadarına ağaç dikiliyor. Ağaç dikilen yerin ${ham(c, d)} kadarı elma ağacı. Bahçenin kaçta kaçı elma ağacıdır?`, kesir(a * c, b * d), [[kesir(a * d + c * b, b * d), '"…nın …kadarı" ifadesinde çarpma yerine toplama yapıyor'], [kesir(a * d, b * c), 'Çarpma yerine bölme yapıyor'], kesir(a * c + 1, b * d), kesir(c, d)], `"…nın …kadarı" çarpma demektir: ${ham(a, b)} × ${ham(c, d)} = ${ham(a * c, b * d)}${kesir(a * c, b * d) === ham(a * c, b * d) ? '' : ' = ' + kesir(a * c, b * d)}.`); }]
},
m24: {
  ad: 'Uzunluk ölçme birimleri', on: ['m21'],
  kazanim: 'Uzunluk ölçme birimlerini birbirine dönüştürür ve problemlerde kullanır.',
  kural: 'km → hm → dam → m → dm → cm → mm. Her adımda aşağı inerken 10 ile çarp, yukarı çıkarken 10’a böl.',
  anlatim: [
    { b: 'Merdiven', m: '**km – hm – dam – m – dm – cm – mm**\nSağa her adımda 10 ile çarp, sola her adımda 10’a böl.' },
    { b: 'En çok lazım olanlar', m: '1 km = 1000 m\n1 m = 100 cm = 1000 mm\n1 cm = 10 mm' },
    { b: 'Ondalıkla çevirme', m: '2,5 km: km’den m’ye 3 adım var, 1000 ile çarp → 2500 m.\n45 cm: cm’den m’ye 2 adım yukarı, 100’e böl → 0,45 m.' }],
  ornek: [{ s: '3 m 25 cm kaç milimetredir?', c: ['3 m = 3000 mm', '25 cm = 250 mm', 'Toplam 3250 mm'] }],
  baska: 'Küçük birimle ölçersen sayı **büyür**: boyun metreyle 1,5; santimetreyle 150. Birim küçüldükçe daha çok tane sığar, o yüzden çarparız. Cevabın mantıklı mı diye hep buna bak.',
  uret: [
    () => { const m = tam(2, 15); return soru(1, `${m} metre kaç santimetredir?`, m * 100, [[m * 10, 'Metre ile santimetre arasını 10 sanıyor'], [m * 1000, 'Santimetre yerine milimetreye çeviriyor'], ondalik(m / 100), m + 100], `1 m = 100 cm. ${m} × 100 = ${m * 100} cm.`); },
    () => { const k = tam(2, 9), y = tam(1, 9); return soru(2, `${k},${y} kilometre kaç metredir?`, k * 1000 + y * 100, [[k * 1000 + y, 'Ondalık kısmı doğrudan metre olarak ekliyor'], [k * 100 + y * 10, 'Kilometre ile metre arasını 100 sanıyor'], [k * 1000 + y * 10, 'Ondalık kısmın basamak değerini karıştırıyor'], k * 10000 + y * 1000], `1 km = 1000 m. ${k},${y} × 1000 = ${k * 1000 + y * 100} m.`); },
    () => { const c = tam(12, 98) * 5; return soru(2, `${c} santimetre kaç metredir?`, ondalik(c / 100), [[c * 100, 'Büyük birime çevirirken bölmek yerine çarpıyor'], [ondalik(c / 10), 'Metre ile santimetre arasını 10 sanıyor'], ondalik(c / 1000), c * 10], `Büyük birime geçerken böleriz: ${c} : 100 = ${ondalik(c / 100)} m.`); },
    () => { const m = tam(2, 8), c = tam(1, 9) * 5; return soru(2, `${m} m ${c} cm kaç santimetredir?`, m * 100 + c, [[m * 10 + c, 'Metre ile santimetre arasını 10 sanıyor'], [m + c, 'Farklı birimleri çevirmeden topluyor'], m * 1000 + c, m * 100 + c * 10], `${m} m = ${m * 100} cm. ${m * 100} + ${c} = ${m * 100 + c} cm.`); },
    () => { const m = tam(3, 8), p = sec([25, 40, 50, 20]); const n = m * 100 / p; if (!Number.isInteger(n)) return null; return soru(3, `${m} metrelik ip, ${p} santimetrelik parçalara ayrılıyor. Kaç parça elde edilir?`, n, [[m * 10 / p >= 1 && Number.isInteger(m * 10 / p) ? m * 10 / p : n * 10, 'Metre ile santimetre arasını 10 sanıyor'], [n - 1, 'Parça sayısı ile kesim sayısını karıştırıyor'], n + 1, n + 2], `${m} m = ${m * 100} cm. ${m * 100} : ${p} = ${n} parça.`); },
    () => { const k = tam(1, 4), a = tam(2, 9) * 100, g = tam(1, 9) * 100 + 50; const t = k * 1000 + a, r = t - g; return soru(3, `${isim()}, ${k} km ${a} m uzunluğundaki yolun ${g} metresini yürüdü. Geriye kaç metre kaldı?`, r, [[k * 100 + a - g > 0 ? k * 100 + a - g : r - 900, 'Kilometre ile metre arasını 100 sanıyor'], [t + g, 'Kalanı bulmak için çıkarmak yerine topluyor'], r + 100, r - 100], `${k} km ${a} m = ${t} m. ${t} − ${g} = ${r} m.`); }]
},
/* ---------- 3. Tema ---------- */
m31: {
  ad: 'Örüntüler ve kuralı', on: ['m01'],
  kazanim: 'Sayı örüntüsünün kuralını harfle ifade eder, istenen terimi bulur.',
  kural: 'Fark hep aynıysa kural: (fark) × n + (ilk terim − fark). Bulduğun kuralı n = 1 ve n = 2 ile dene.',
  anlatim: [
    { b: 'Farka bak', m: '5, 8, 11, 14… Her adımda 3 artıyor. Kuralın içinde **3n** olacak.' },
    { b: 'Kuralı tamamla', m: 'n = 1 için 3 × 1 = 3, ama ilk terim 5. 2 eklemek gerek: **3n + 2**.\nKontrol: n = 2 → 8 ✓' },
    { b: 'Uzak terim', m: '20. terim için tek tek saymana gerek yok: 3 × 20 + 2 = **62**.' }],
  ornek: [{ s: '7, 11, 15, 19… örüntüsünün 10. terimi kaçtır?', c: ['Fark 4 → 4n', '4 × 1 = 4, ilk terim 7 → 4n + 3', '4 × 10 + 3 = 43'] }],
  baska: 'Taksimetre gibi düşün: açılış ücreti sabit, her kilometrede aynı miktar eklenir. 3n + 2’de "her adımda 3" var, "2" ise açılış ücreti. n + 3 yazsaydın her adımda sadece 1 artardı.',
  uret: [
    () => { const f = tam(3, 9), a = tam(2, 12); const t = [0, 1, 2, 3].map((i) => a + i * f); return soru(1, `${t.join(', ')}, … örüntüsünün bir sonraki terimi kaçtır?`, a + 4 * f, [a + 4 * f + 1, a + 5 * f, a + 3 * f + 1, [a + 3 * f + a, 'Artış miktarını değil ilk terimi ekliyor']], `Her adımda ${f} artıyor: ${t[3]} + ${f} = ${a + 4 * f}.`); },
    () => { const f = tam(3, 8), k = tam(1, 6); const t = [1, 2, 3, 4].map((n) => f * n + k); return soru(2, `${t.join(', ')}, … örüntüsünün kuralı hangisidir? (n: sıra numarası)`, `${f}n + ${k}`, [[`n + ${f}`, 'Örüntüde artış miktarını n ile çarpmak yerine topluyor'], [`${f}n + ${t[0]}`, 'Kurala ilk terimi doğrudan ekliyor, n = 1 ile kontrol etmiyor'], `${k}n + ${f}`, `${f}n − ${k}`, `${f + 1}n + ${k}`], `Fark ${f}, yani ${f}n. n = 1 için ${f}, ilk terim ${t[0]} olduğundan ${k} eklenir: ${f}n + ${k}.`); },
    () => { const f = tam(3, 9), k = tam(1, 9), n = tam(10, 30); return soru(2, `Kuralı ${f}n + ${k} olan örüntünün ${n}. terimi kaçtır?`, f * n + k, [[f + n + k, '3n gibi bir ifadede çarpma olduğunu görmüyor'.replace('3n', 'Katsayı ile harfin yan yana yazıldığı')], [f * (n + k), 'Sabit terimi de çarpıyor'], f * n, f * n + k + f], `n yerine ${n} yaz: ${f} × ${n} + ${k} = ${f * n + k}.`); },
    () => { const f = tam(3, 7), k = tam(1, 5), n = tam(8, 15); const v = f * n + k; return soru(3, `Kuralı ${f}n + ${k} olan örüntünün kaçıncı terimi ${v}’${/[35]$/.test(String(v)) ? 'tir' : 'dir'}?`.replace(/’(tir|dir)\?/, ' olur?'), n, [n + 1, [n - 1, null], [f * v + k, 'Terim değeri ile sıra numarasını karıştırıyor'], n + 2], `${f}n + ${k} = ${v} → ${f}n = ${v - k} → n = ${n}.`); },
    () => { const f = tam(2, 5), k = tam(1, 4); const a = [1, 2, 3].map((n) => f * n + k), n = tam(8, 14); return soru(3, `Kibritlerle yapılan şekillerde 1. adımda ${a[0]}, 2. adımda ${a[1]}, 3. adımda ${a[2]} kibrit kullanılıyor. ${n}. adımda kaç kibrit kullanılır?`, f * n + k, [[a[0] * n, 'Terimi bulmak için ilk terimi sıra numarasıyla çarpıyor'], [f * n, 'Kuraldaki sabit terimi unutuyor'], f * n + k + f, f * n + k - 1], `Her adımda ${f} artıyor → ${f}n + ${k}. ${f} × ${n} + ${k} = ${f * n + k}.`); }]
},
m32: {
  ad: 'Cebirsel ifadeler', on: ['m31'],
  kazanim: 'Sözel durumu cebirsel ifadeye çevirir; terim, katsayı, sabit terimi belirler ve ifadenin değerini hesaplar.',
  kural: 'Harf, bilmediğimiz sayının yerini tutar. 3x = 3 × x. "2 fazlasının 3 katı" → 3 · (x + 2), "3 katının 2 fazlası" → 3x + 2.',
  anlatim: [
    { b: 'Harf ne işe yarar?', m: 'Bilmediğimiz ya da değişen sayıya bir harf veririz. Yaşın x ise 5 yıl sonra **x + 5** olursun.' },
    { b: 'Terim, katsayı, sabit terim', m: '**4x + 7** ifadesinde\nTerimler: 4x ve 7\nKatsayı: x’in önündeki sayı, 4\nSabit terim: harfsiz olan, 7' },
    { b: 'Sıraya dikkat', m: 'Bir sayının 3 katının 2 fazlası: 3x + 2\nBir sayının 2 fazlasının 3 katı: 3 · (x + 2)\nCümlede **son söylenen** işlem en son yapılır.' },
    { b: 'Değer bulma', m: 'x = 5 için 4x + 7 = 4 × 5 + 7 = 27. (45 + 7 değil!)' }],
  ornek: [{ s: 'x = 6 için 2x − 5 kaçtır?', c: ['2x = 2 × 6 = 12', '12 − 5 = 7'] }],
  baska: 'x’i kapalı bir kutu gibi düşün; içinde kaç şeker olduğunu bilmiyorsun. 3x + 2, "3 kutu ve 2 tane açıkta şeker" demek. Kutularda 5’er şeker varsa 3 × 5 + 2 = 17 şeker eder.',
  uret: [
    () => { const a = tam(2, 9), b = tam(2, 12); return soru(1, `"Bir sayının ${a} katının ${b} fazlası" ifadesi hangisidir?`, `${a}x + ${b}`, [[`${a}(x + ${b})`, '"Katının fazlası" ile "fazlasının katı" ifadelerini karıştırıyor'], `x + ${a + b}`, `${b}x + ${a}`, `${a}x − ${b}`], `Önce katı: ${a}x. Sonra fazlası: ${a}x + ${b}.`); },
    () => { const a = tam(2, 9), b = tam(2, 12); return soru(2, `"Bir sayının ${b} eksiğinin ${a} katı" ifadesi hangisidir?`, `${a}(x − ${b})`, [[`${a}x − ${b}`, '"Katının eksiği" ile "eksiğinin katı" ifadelerini karıştırıyor'], [`${a}(${b} − x)`, 'Eksiği yazarken sayıların yerini değiştiriyor'], `x − ${a * b}`, `${b}(x − ${a})`], `Önce eksiği: x − ${b}. Sonra hepsinin katı: ${a}(x − ${b}).`); },
    () => { const a = tam(2, 12), b = tam(2, 15); const k = sec(['katsayı', 'sabit terim']); const d = k === 'katsayı' ? a : b; return soru(1, `${a}x + ${b} ifadesinde ${k === 'katsayı' ? 'x’in katsayısı' : 'sabit terim'} kaçtır?`, d, [[d === a ? b : a, 'Katsayı ile sabit terimi karıştırıyor'], `${a}x`, a + b, 2], `x’in önündeki ${a} katsayı, harfsiz olan ${b} sabit terimdir.`); },
    () => { const a = tam(2, 9), b = tam(1, 15), x = tam(3, 9); return soru(2, `x = ${x} için ${a}x + ${b} ifadesinin değeri kaçtır?`, a * x + b, [[+`${a}${x}` + b, 'x yerine sayı yazarken çarpmak yerine yan yana yazıyor'], [a + x + b, 'Katsayı ile x arasında çarpma olduğunu görmüyor'], [a * (x + b), 'Sabit terimi de katsayıyla çarpıyor'], a * x - b], `${a} × ${x} + ${b} = ${a * x} + ${b} = ${a * x + b}.`); },
    () => { const a = tam(2, 6), b = tam(1, 6), x = b + tam(2, 8); return soru(3, `x = ${x} için ${a}(x − ${b}) + ${b} ifadesinin değeri kaçtır?`, a * (x - b) + b, [[a * x - b + b, 'Parantezi görmezden geliyor'], [a * (x - b), 'Son terimi unutuyor'], a * (x - b) - b, a * (x + b) + b], `Parantez: ${x} − ${b} = ${x - b}. ${a} × ${x - b} + ${b} = ${a * (x - b) + b}.`); },
    () => { const f = sec([15, 20, 25, 30]), d = sec([40, 50, 60]); return soru(3, `Bir spor salonu ${d} TL kayıt ücreti ve her giriş için ${f} TL alıyor. n kez giden biri toplam kaç TL öder?`, `${f}n + ${d}`, [[`${d}n + ${f}`, 'Sabit ücret ile tekrarlanan ücreti karıştırıyor'], [`${d + f}n`, 'Bir kez ödenen ücreti de her seferinde sayıyor'], `${f}(n + ${d})`], `Her giriş ${f} TL → ${f}n. Kayıt ücreti bir kez: + ${d}.`); }]
},
/* ---------- 4. Tema ---------- */
m41: {
  ad: 'Paralel doğrular ve kesenin açıları', on: [],
  kazanim: 'İki paralel doğruyla bir kesenin oluşturduğu yöndeş, iç ters ve dış ters açıları belirler ve ölçülerini bulur.',
  kural: 'Paralel doğrularda yöndeş, iç ters ve dış ters açılar eşittir. Bir dar, bir geniş açı varsa toplamları 180°’dir.',
  anlatim: [
    { b: '8 açı, 2 farklı ölçü', m: 'Bir kesen iki paralel doğruyu kesince 8 açı oluşur. Darların hepsi birbirine, genişlerin hepsi birbirine eşittir. Dar + geniş = 180°.' },
    { b: 'Yöndeş', m: 'İki kesişimde **aynı yerde** duran açılar (ikisi de sağ üst gibi). Eşittirler.' },
    { b: 'İç ters ve dış ters', m: '**İç ters:** paralellerin arasında, kesenin farklı yanlarında (Z harfi gibi).\n**Dış ters:** paralellerin dışında, kesenin farklı yanlarında. İkisi de eşittir.' }],
  ornek: [{ s: 'Bir açı 65° ise onun yöndeşi ve yanındaki bütünler açı kaç derecedir?', c: ['Yöndeşi eşit: 65°', 'Bütünleri: 180° − 65° = 115°'] }],
  baska: 'Merdiven boşluğu gibi düşün: iki kat birbirine paralel, tırabzan ikisini de aynı eğimle kesiyor. Alt katta tırabzanın yerle yaptığı açı neyse üst katta da odur. Bu, yöndeş açı.',
  uret: [
    () => { const t = tam(46, 80); const k = sec(['sagust', 'solust', 'sagalt', 'solalt']); const o = k === 'sagust' || k === 'solalt' ? t : 180 - t; return soru(1, 'Şekilde d // k. Buna göre x kaç derecedir?', `${o}°`, [[`${180 - o}°`, 'Eşit olan açıları bütünler sanıyor (180’den çıkarıyor)'], [o < 90 ? `${90 - o}°` : `${o - 90}°`, 'Açıları 90°’ye tamamlıyor'], `${o + 10}°`, `${o - 5}°`], `İki açı aynı konumda, yani yöndeş. Yöndeş açılar eşittir: x = ${o}°.`, { sekil: S.paralel(t, [k, o + '°'], [k, 'x']) }); },
    () => { const t = tam(46, 80); const [k1, k2] = sec([['sagust', 'solust'], ['solalt', 'sagalt'], ['sagalt', 'sagust'], ['solalt', 'solust']]); const o = k1 === 'sagust' || k1 === 'solalt' ? t : 180 - t; return soru(2, 'Şekilde d // k. Buna göre x kaç derecedir?', `${180 - o}°`, [[`${o}°`, 'Dar ve geniş açıyı eşit sanıyor'], [o < 90 ? `${90 - o}°` : `${o - 90}°`, 'Açıları 90°’ye tamamlıyor'], `${190 - o}°`, `${175 - o}°`], `Biri dar, biri geniş açı. Toplamları 180°: 180° − ${o}° = ${180 - o}°.`, { sekil: S.paralel(t, [k1, o + '°'], [k2, 'x']) }); },
    () => { const t = tam(50, 78); const [k1, k2, ad] = sec([['sagust', 'sagust', 'Yöndeş açılar'], ['solust', 'solust', 'Yöndeş açılar'], ['solalt', 'sagust', 'İç ters açılar'], ['sagalt', 'solust', 'İç ters açılar'], ['sagust', 'solalt', 'Dış ters açılar'], ['solust', 'sagalt', 'Dış ters açılar']]); const hepsi = ['Yöndeş açılar', 'İç ters açılar', 'Dış ters açılar', 'Ters açılar']; return soru(2, 'Şekilde d // k. a ve b açılarına ne ad verilir?', ad, hepsi.filter((x) => x !== ad).map((x) => [x, 'Yöndeş, iç ters ve dış ters açı adlarını karıştırıyor']), { 'Yöndeş açılar': 'İki kesişimde aynı yerde duruyorlar.', 'İç ters açılar': 'Paralellerin arasında ve kesenin farklı yanlarındalar.', 'Dış ters açılar': 'Paralellerin dışında ve kesenin farklı yanlarındalar.' }[ad], { sekil: S.paralel(t, [k1, 'a'], [k2, 'b']) }); },
    () => { const t = tam(50, 78); const e = tam(5, 25); const x = t - e; return soru(3, `Şekilde d // k. Verilenlere göre x kaçtır?`, x, [[t, 'Açıyı bulup x’i bulmayı unutuyor'], [180 - t - e, 'Eşit olan açıları bütünler sanıyor (180’den çıkarıyor)'], [t + e, 'Denklemi çözerken çıkarmak yerine topluyor'], x + 2], `Açılar iç ters, yani eşit: x + ${e} = ${t} → x = ${x}.`, { sekil: S.paralel(t, ['solalt', t + '°'], ['sagust', `x+${e}°`]) }); },
    () => { const a = tam(50, 80); return soru(3, `İki paralel doğruyu bir kesen kesiyor. Oluşan 8 açıdan biri ${a}° ise, bu 8 açıdan kaç tanesi ${180 - a}°’dir?`, 4, [[2, 'Sekiz açının yarısının dar, yarısının geniş olduğunu göremiyor'], 1, 6], `8 açının 4’ü ${a}°, 4’ü ${180 - a}°’dir.`); }]
},
m42: {
  ad: 'Üçgen ve dörtgenlerin açı, kenar, köşegen özellikleri', on: ['m41'],
  kazanim: 'Üçgenin açılarını bulur; yamuk, paralelkenar, eşkenar dörtgen, dikdörtgen ve karenin özelliklerini belirler.',
  kural: 'Üçgenin iç açıları toplamı 180°, dörtgeninki 360°. Paralelkenarda karşılıklı açılar eşit, komşu açıların toplamı 180°.',
  anlatim: [
    { b: 'Üçgen', m: 'İç açıların toplamı **180°**. İkizkenar üçgende taban açıları eşittir.\nBir dış açı, kendine komşu olmayan iki iç açının toplamıdır.' },
    { b: 'Dörtgen ailesi', m: '**Yamuk:** en az iki kenarı paralel\n**Paralelkenar:** karşılıklı kenarlar paralel ve eşit\n**Eşkenar dörtgen:** dört kenar eşit\n**Dikdörtgen:** dört açı 90°\n**Kare:** dört kenar eşit ve dört açı 90°' },
    { b: 'Köşegenler', m: 'Paralelkenarda köşegenler birbirini **ortalar**.\nDikdörtgende ayrıca **eşittir**.\nEşkenar dörtgende ayrıca **dik** kesişir.\nKarede hepsi vardır.' }],
  ornek: [{ s: 'Paralelkenarın bir açısı 70° ise diğerleri kaçtır?', c: ['Karşısındaki eşit: 70°', 'Komşuları: 180° − 70° = 110°', 'Açılar: 70°, 110°, 70°, 110°'] }],
  baska: 'Kâğıttan bir üçgen kes, üç köşesini yırt ve yan yana koy: dümdüz bir çizgi olur. Düz çizgi 180°’dir. Bir dörtgeni köşegeninden kesersen iki üçgen çıkar: 2 × 180° = 360°.',
  uret: [
    () => { const a = tam(35, 80), b = tam(35, 85), c = 180 - a - b; return soru(1, 'Şekildeki üçgende x kaç derecedir?', `${c}°`, [[`${360 - a - b}°`, 'Üçgenin iç açıları toplamını 360° sanıyor'], [`${a + b}°`, 'İki açıyı toplayıp 180’den çıkarmayı unutuyor'], `${c + 10}°`, `${c - 5}°`], `180° − (${a}° + ${b}°) = ${c}°.`, { sekil: S.ucgenAci(a + '°', b + '°', 'x') }); },
    () => { const t = tam(10, 60) * 2; const x = (180 - t) / 2; return soru(2, `Tepe açısı ${t}° olan ikizkenar üçgenin taban açılarından biri kaç derecedir?`, `${x}°`, [[`${180 - t}°`, 'İkizkenar üçgende kalan açıyı ikiye bölmeyi unutuyor'], [`${t}°`, 'İkizkenar üçgende tepe açısını taban açısına eşit sanıyor'], `${x + 5}°`, `${x - 5}°`], `180° − ${t}° = ${180 - t}°. İki taban açısı eşit: ${180 - t} : 2 = ${x}°.`); },
    () => { const a = tam(50, 85); return soru(2, `Bir paralelkenarın açılarından biri ${a}° ise bu açının **komşusu** kaç derecedir?`, `${180 - a}°`, [[`${a}°`, 'Paralelkenarda komşu açı ile karşı açıyı karıştırıyor'], [`${90 - a > 0 ? 90 - a : a - 45}°`, 'Komşu açıları 90°’ye tamamlıyor'], `${360 - a}°`, `${170 - a}°`], `Paralelkenarda komşu açıların toplamı 180°: 180° − ${a}° = ${180 - a}°.`); },
    () => { const a = tam(40, 75), c = tam(35, 70); return soru(3, 'Şekilde x kaç derecedir?', `${a + c}°`, [[`${180 - a - c}°`, 'Dış açı yerine içteki üçüncü açıyı buluyor'], `${180 - a}°`, `${a + c + 10}°`, `${a + c - 10}°`], `Dış açı, komşu olmayan iki iç açının toplamıdır: ${a}° + ${c}° = ${a + c}°.`, { sekil: S.disAci(a + '°', c + '°', 'x') }); },
    () => { const d = sec([['Dört kenarı eşit, köşegenleri dik kesişen ama açıları 90° olmak zorunda olmayan dörtgen hangisidir?', 'Eşkenar dörtgen', ['Dikdörtgen', 'Paralelkenar', 'Yamuk'], 'Dört kenarın eşit olması eşkenar dörtgeni tanımlar. Açılar da 90° olsaydı kare derdik.'], ['Köşegenleri birbirine eşit olan ama dik kesişmek zorunda olmayan dörtgen hangisidir?', 'Dikdörtgen', ['Eşkenar dörtgen', 'Paralelkenar', 'Yamuk'], 'Dikdörtgenin köşegenleri eşittir ve birbirini ortalar; dik kesişmeleri gerekmez.'], ['Köşegenleri hem birbirine eşit hem de dik kesişen, birbirini ortalayan dörtgen hangisidir?', 'Kare', ['Dikdörtgen', 'Eşkenar dörtgen', 'Paralelkenar'], 'Kare, dikdörtgenin (eşit köşegen) ve eşkenar dörtgenin (dik köşegen) özelliklerini birlikte taşır.']]); return soru(3, d[0], d[1], d[2].map((x) => [x, 'Dörtgenlerin köşegen özelliklerini karıştırıyor']), d[3]); },
    () => { const d = sec([['Hangisi her paralelkenar için **her zaman** doğrudur?', 'Karşılıklı kenarları eşittir.', ['Bütün açıları 90°’dir.', 'Köşegenleri eşittir.', 'Dört kenarı eşittir.'], 'Karşılıklı kenarların paralel ve eşit olması paralelkenarın temel özelliğidir.'], ['Hangisi doğrudur?', 'Her kare bir dikdörtgendir.', ['Her dikdörtgen bir karedir.', 'Her paralelkenar bir dikdörtgendir.', 'Eşkenar dörtgenin açıları hep 90°’dir.'], 'Karenin dört açısı da 90° olduğu için dikdörtgenin şartını sağlar. Tersi doğru değildir.']]); return soru(1, d[0], d[1], d[2].map((x) => [x, 'Dörtgenlerin kapsama ilişkisini karıştırıyor']), d[3]); }]
},
/* ---------- 5. Tema ---------- */
m51: {
  ad: 'Paralelkenar ve üçgenin alanı, alan birimleri', on: ['m42', 'm24'],
  kazanim: 'Paralelkenar ve üçgenin alanını hesaplar, alan ölçme birimlerini dönüştürür.',
  kural: 'Paralelkenar = taban × yükseklik. Üçgen = taban × yükseklik : 2. Yükseklik tabana diktir, eğik kenar değildir. 1 m² = 10 000 cm².',
  anlatim: [
    { b: 'Paralelkenar', m: 'Bir ucundaki üçgeni kesip öbür uca yapıştırırsan dikdörtgen olur. Bu yüzden alan **taban × yükseklik**.' },
    { b: 'Yükseklik hangisi?', m: 'Yükseklik tabana **dik** inen uzunluktur. Eğik kenarla çarpmak en sık yapılan hatadır.' },
    { b: 'Üçgen', m: 'Aynı üçgenden iki tanesi bir paralelkenar eder. O yüzden alan = taban × yükseklik **: 2**.' },
    { b: 'Alan birimleri', m: 'Uzunlukta her adım 10, alanda her adım **100**:\n1 cm² = 100 mm²\n1 m² = 10 000 cm²\n1 km² = 1 000 000 m²' }],
  ornek: [{ s: 'Tabanı 12 cm, yüksekliği 5 cm olan üçgenin alanı kaç cm²’dir?', c: ['12 × 5 = 60', '60 : 2 = 30 cm²'] }],
  baska: 'Bir deste oyun kâğıdını masaya koy: yandan bakınca dikdörtgen. Desteyi yana it: yandan paralelkenar oldu. Kâğıt sayısı (yükseklik) ve kâğıdın eni (taban) değişmedi, alan da değişmedi. Uzayan sadece eğik kenar.',
  uret: [
    () => { const t = tam(6, 15), h = tam(4, 10), y = h + tam(1, 4); return soru(1, 'Şekildeki paralelkenarın alanı kaç cm²’dir?', t * h, [[t * y, 'Yükseklik yerine eğik kenarla çarpıyor'], [2 * (t + y), 'Alan yerine çevreyi hesaplıyor'], t * h % 2 ? t * h + t : t * h / 2, t * h + h], `Taban × yükseklik = ${t} × ${h} = ${t * h} cm².`, { sekil: S.paralelkenar(t + ' cm', h + ' cm', y + ' cm') }); },
    () => { const t = tam(4, 12) * 2, h = tam(4, 11), y = h + tam(1, 3); return soru(2, 'Şekildeki üçgenin alanı kaç cm²’dir?', t * h / 2, [[t * h, 'Üçgenin alanında ikiye bölmeyi unutuyor'], [t * y / 2, 'Yükseklik yerine eğik kenarla çarpıyor'], t + h + y, t * h / 2 + h], `${t} × ${h} : 2 = ${t * h / 2} cm².`, { sekil: S.ucgenAlan(t + ' cm', h + ' cm', y + ' cm') }); },
    () => { const m = tam(2, 9); return soru(2, `${m} m² kaç cm²’dir?`, `${m}0 000`, [[`${m}00`, 'Alan birimlerini uzunluk birimi gibi çeviriyor (1 m² = 100 cm² sanıyor)'], `${m}000`, `${m}00 000`], `1 m² = 100 cm × 100 cm = 10 000 cm². ${m} × 10 000 = ${m}0 000.`); },
    () => { const h = tam(4, 12), t = tam(5, 14); return soru(2, `Alanı ${t * h} cm² olan paralelkenarın bir tabanı ${t} cm ise bu tabana ait yükseklik kaç cm’dir?`, h, [[h * 2, 'Paralelkenarda üçgen kuralını kullanıyor'], t * h - t, h + 1, h - 1], `Yükseklik = alan : taban = ${t * h} : ${t} = ${h} cm.`); },
    () => { const h = tam(4, 12), t = tam(3, 9) * 2; const A = t * h / 2; return soru(3, `Alanı ${A} cm² olan üçgenin tabanı ${t} cm ise bu tabana ait yükseklik kaç cm’dir?`, h, [[Number.isInteger(A / t) ? A / t : ondalik(A / t, 1), 'Üçgende yüksekliği bulurken alanı 2 ile çarpmayı unutuyor'], h * 2, h + 2, h - 1], `taban × yükseklik = 2 × ${A} = ${2 * A}. ${2 * A} : ${t} = ${h} cm.`); },
    () => { const t = tam(4, 9) * 2, h1 = tam(4, 8), h2 = tam(1, 4) * 2; const A = t * h1 + t * h2 / 2; return soru(3, `Bir ev çizimi, tabanı ${t} cm ve yüksekliği ${h1} cm olan dikdörtgen ile onun üstünde aynı tabanlı, yüksekliği ${h2} cm olan üçgenden oluşuyor. Çizimin alanı kaç cm²’dir?`, A, [[t * h1 + t * h2, 'Üçgenin alanında ikiye bölmeyi unutuyor'], [t * h1, 'Birleşik şeklin bir parçasını unutuyor'], t * (h1 + h2) / 2, A + t], `Dikdörtgen: ${t * h1}. Üçgen: ${t} × ${h2} : 2 = ${t * h2 / 2}. Toplam ${A} cm².`); }]
},
m52: {
  ad: 'Çemberin uzunluğu ve yay', on: ['m42'],
  kazanim: 'Çemberin uzunluğunu hesaplar, merkez açı ile yay uzunluğu arasındaki ilişkiyi kullanır.',
  kural: 'Çemberin uzunluğu = çap × π = 2 × π × yarıçap. Yay uzunluğu, çemberin {açı/360} kadarıdır.',
  anlatim: [
    { b: 'π nereden geliyor?', m: 'Hangi yuvarlağı ölçersen ölç, çevresini çapına bölünce hep yaklaşık **3,14** çıkar. Buna π (pi) deriz. Sorularda çoğu zaman 3 alınır.' },
    { b: 'Uzunluk', m: 'Uzunluk = çap × π\nÇap = 2 × yarıçap. Soruda **yarıçap mı, çap mı** verilmiş, önce ona bak.' },
    { b: 'Yay', m: 'Merkez açı 90° ise yay, çemberin {90/360} = {1/4} kadarıdır. Uzunluğu 60 cm olan çemberde bu yay 15 cm’dir.' }],
  ornek: [{ s: 'Yarıçapı 10 cm olan çemberin uzunluğu kaç cm’dir? (π = 3)', c: ['Çap = 20 cm', '20 × 3 = 60 cm'] }],
  baska: 'Bir ipi kavanozun çevresine sar, sonra ipi kavanozun ağzına çaplamasına uzat: 3 kere sığar, azıcık da artar. İşte π, "çap çevreye kaç kere sığar" sayısıdır. Yay ise pastanın dilimi kadar kenardır: çeyrek dilim, çevrenin çeyreği.',
  uret: [
    () => { const d = tam(4, 20); return soru(1, 'Şekildeki çemberin uzunluğu kaç cm’dir? (π = 3)', d * 3, [[d * 6, 'Çapı yarıçap sanıp bir daha 2 ile çarpıyor'], d * 3 / 2 % 1 ? d * 3 + 3 : d * 3 / 2, d + 3, d * 3 + d], `Çap × π = ${d} × 3 = ${d * 3} cm.`, { sekil: S.cember(d + ' cm', 'cap') }); },
    () => { const r = tam(3, 15); return soru(2, 'Şekildeki çemberin uzunluğu kaç cm’dir? (π = 3)', r * 6, [[r * 3, 'Yarıçapı 2 ile çarpıp çapa çevirmeyi unutuyor'], [3 * r * r, 'Çemberin uzunluğu yerine dairenin alanını hesaplıyor'], r * 6 + 6, r * 4], `Çap = ${2 * r} cm. ${2 * r} × 3 = ${6 * r} cm.`, { sekil: S.cember(r + ' cm', 'yaricap') }); },
    () => { const r = tam(3, 14); return soru(2, `Uzunluğu ${6 * r} cm olan çemberin **yarıçapı** kaç cm’dir? (π = 3)`, r, [[2 * r, 'Yarıçap yerine çapı yazıyor'], 3 * r, r + 1, r + 2], `Çap = ${6 * r} : 3 = ${2 * r} cm. Yarıçap = ${r} cm.`); },
    () => { const [a, p] = sec([[90, 4], [60, 6], [120, 3], [180, 2], [45, 8], [72, 5]]); const r = sec([4, 8, 10, 12, 20]); const C = 6 * r; if (C % p) return null; return soru(3, `Yarıçapı ${r} cm olan çemberde ${a}°’lik merkez açının gördüğü yay kaç cm’dir? (π = 3)`, C / p, [[C, 'Bütün çemberin uzunluğunu buluyor, yay kısmını almıyor'], [3 * r % p ? C / p + 4 : 3 * r / p, 'Yarıçapı 2 ile çarpıp çapa çevirmeyi unutuyor'], C / p + 3, C / p * 2 === C ? C / 4 : C / p * 2], `Çemberin uzunluğu ${2 * r} × 3 = ${C} cm. ${a}°, 360°’nin ${ham(1, p)} kadarı: ${C} : ${p} = ${C / p} cm.`, { sekil: S.yay(a, r + ' cm') }); },
    () => { const r = sec([20, 25, 30, 35, 40]), n = sec([10, 20, 50]); const m = 6 * r * n / 100; return soru(3, `Tekerleğinin yarıçapı ${r} cm olan bir bisiklet, tekerlek ${n} tur dönünce kaç **metre** yol alır? (π = 3)`, ondalik(m), [[ondalik(m / 2), 'Yarıçapı 2 ile çarpıp çapa çevirmeyi unutuyor'], [6 * r * n, 'Santimetreyi metreye çevirmeyi unutuyor'], ondalik(m * 2), ondalik(m + 10)], `Bir tur: ${2 * r} × 3 = ${6 * r} cm. ${n} tur: ${6 * r * n} cm = ${ondalik(m)} m.`); }]
},
/* ---------- 6. Tema ---------- */
m61: {
  ad: 'Ortalama, ortanca, tepe değer', on: ['m01'],
  kazanim: 'Veri grubunun aritmetik ortalamasını, ortancasını ve tepe değerini bulup yorumlar.',
  kural: 'Ortalama = toplam : veri sayısı. Ortanca = sıraya dizince ortadaki. Tepe değer = en çok tekrar eden.',
  anlatim: [
    { b: 'Aritmetik ortalama', m: 'Hepsini topla, kaç tane olduğuna böl. 4, 6, 8 → 18 : 3 = **6**.' },
    { b: 'Ortanca', m: 'Önce **küçükten büyüğe sırala**, sonra ortadakini al.\n7, 2, 9 → 2, **7**, 9.\nÇift sayıda veri varsa ortadaki ikisinin ortalamasını al.' },
    { b: 'Tepe değer', m: 'En çok tekrar eden değer. 3, 5, 5, 8, 5 → **5**.' },
    { b: 'Hangisi ne zaman?', m: 'Verilerden biri diğerlerinden çok farklıysa (10, 11, 12, 90) ortalama yanıltabilir, ortanca daha iyi anlatır.' }],
  ornek: [{ s: '12, 8, 15, 8, 7 verisinin ortalaması ve ortancası kaçtır?', c: ['Toplam 50, 50 : 5 = 10 → ortalama 10', 'Sırala: 7, 8, 8, 12, 15 → ortanca 8'] }],
  baska: 'Ortalama, herkesin cebindekini masaya koyup eşit paylaşmaktır. Ortanca, herkesi boy sırasına dizip tam ortadakine bakmaktır. Tepe değer ise "en moda olan" değerdir.',
  uret: [
    () => { const o = tam(6, 15), n = sec([4, 5]); const l = []; let t = 0; for (let i = 0; i < n - 1; i++) { const v = o + tam(-4, 4); l.push(v); t += v; } const s = o * n - t; if (s < 1 || s > 25) return null; l.push(s); return soru(1, `${karistir(l).join(', ')} sayılarının aritmetik ortalaması kaçtır?`, o, [[o * n, 'Toplamı veri sayısına bölmeyi unutuyor'], o + 1, o - 1, o + 2], `Toplam ${o * n}, ${n} tane sayı var: ${o * n} : ${n} = ${o}.`); },
    () => { const l = karistir([4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 19, 20]).slice(0, 5); const s = l.slice().sort((a, b) => a - b); const d = s[2]; if (l[2] === d) return null; const top = l.reduce((a, b) => a + b); return soru(2, `${l.join(', ')} verisinin ortancası (medyanı) kaçtır?`, d, [[l[2], 'Ortancayı bulurken verileri sıralamadan ortadakini alıyor'], [Number.isInteger(top / 5) ? top / 5 : s[4], Number.isInteger(top / 5) ? 'Ortanca yerine ortalamayı buluyor' : null], s[3], s[1]], `Sırala: ${s.join(', ')}. Ortadaki ${d}.`); },
    () => { const a = karistir([3, 4, 5, 6, 7, 8, 9]).slice(0, 4); const l = karistir([a[0], a[0], a[0], a[1], a[1], a[2], a[3]]); return soru(1, `${l.join(', ')} verisinin tepe değeri kaçtır?`, a[0], [[3, 'Tepe değer yerine kaç kez tekrar ettiğini yazıyor'], [Math.max(...l), 'Tepe değeri en büyük değer sanıyor'], a[1], a[2], a[3]], `${a[0]} sayısı 3 kez tekrar ediyor, diğerleri daha az.`); },
    () => { const l = karistir([10, 12, 13, 15, 16, 18, 21, 22, 24, 25, 27, 30]).slice(0, 6); const s = l.slice().sort((a, b) => a - b); const d = (s[2] + s[3]) / 2; return soru(3, `${l.join(', ')} verisinin ortancası kaçtır?`, ondalik(d), [[s[2], 'Çift sayıda veride ortadaki iki değerin ortalamasını almıyor'], [s[3], 'Çift sayıda veride ortadaki iki değerin ortalamasını almıyor'], [ondalik((l[2] + l[3]) / 2), 'Ortancayı bulurken verileri sıralamıyor'], ondalik(d + 1)], `Sırala: ${s.join(', ')}. Ortadaki iki sayı ${s[2]} ve ${s[3]}. (${s[2]} + ${s[3]}) : 2 = ${ondalik(d)}.`); },
    () => { const o = tam(60, 85), n = 4; const l = [o + tam(-12, 12), o + tam(-12, 12), o + tam(-12, 12)]; const t = l.reduce((a, b) => a + b), d = o * n - t; if (d < 30 || d > 100) return null; return soru(3, `${isim()}, ilk üç sınavdan ${l.join(', ')} aldı. Dört sınavın ortalamasının ${o} olması için dördüncü sınavdan kaç almalıdır?`, d, [[o, 'İstenen ortalamayı doğrudan cevap olarak yazıyor'], d + 4, d - 3, Math.round(t / 3) === d ? d + 7 : Math.round(t / 3)], `4 × ${o} = ${o * 4} toplam gerekir. Şimdiki toplam ${t}. ${o * 4} − ${t} = ${d}.`); }]
},
/* ---------- 7. Tema ---------- */
m71: {
  ad: 'Veriden olasılığa: deneysel olasılık', on: ['m02', 'm21'],
  kazanim: 'Deney sonuçlarından göreli sıklığı hesaplar ve olasılığı tahmin eder.',
  kural: 'Göreli sıklık = olayın gerçekleşme sayısı : toplam deneme sayısı. Deneme arttıkça tahmin daha güvenilir olur.',
  anlatim: [
    { b: 'Göreli sıklık', m: 'Raptiyeyi 50 kez attın, 30’unda iğnesi yukarı geldi. Göreli sıklık {30/50} = 0,6.' },
    { b: 'Tahmin', m: 'Aynı raptiyeyi 200 kez atsan yaklaşık kaç kez yukarı gelir? 200 × 0,6 = **120**. Kesin değil, tahmin.' },
    { b: 'Deneme sayısı önemli', m: '10 atışta 7 tura gelmesi "para hileli" demek değildir. Deneme sayısı arttıkça sonuç gerçek olasılığa yaklaşır.' }],
  ornek: [{ s: 'Torbadan 40 çekilişte 10 kez kırmızı çıktı. 120 çekilişte yaklaşık kaç kırmızı beklersin?', c: ['Göreli sıklık {10/40} = {1/4}', '120 × {1/4} = 30'] }],
  baska: 'Bir basketbolcu 20 atışın 15’ini soktuysa ona "dörtte üç" basketçi dersin. 40 atışta 30 basket beklersin. Ama tek atışta girip girmeyeceğini bilemezsin; olasılık **çok** denemede konuşur.',
  uret: [
    () => { const n = sec([20, 25, 40, 50, 60]), a = tam(3, n - 4); if (a * 2 === n) return null; return soru(1, `Bir para ${n} kez atılıyor ve ${a} kez tura geliyor. Tura gelmesinin göreli sıklığı kaçtır?`, kesir(a, n), [[kesir(a, n - a), 'Toplam deneme yerine diğer sonuca bölüyor'], [kesir(n - a, n), 'İstenen olayın değil, diğerinin sıklığını buluyor'], ham(1, 2), kesir(a + 1, n)], `Gerçekleşme : toplam = ${ham(a, n)}${kesir(a, n) === ham(a, n) ? '' : ' = ' + kesir(a, n)}. (${ham(1, 2)} teorik beklentidir, deneyin sonucu değil.)`); },
    () => { const [p, q] = sec([[1, 4], [2, 5], [3, 4], [3, 5], [3, 10], [7, 10]]); const n = q * sec([4, 5, 10]), k = sec([3, 4, 5]), N = n * k, a = n * p / q; return soru(2, `${n} atışta ${a} basket atan bir oyuncu, aynı başarıyla ${N} atışta yaklaşık kaç basket atar?`, a * k, [[N - a * k, 'İstenen olayın değil, diğerinin sayısını buluyor'], [a + N - n, 'Orantı kurmak yerine farkı ekliyor'], a * k + a, a * k - p], `Göreli sıklık ${ham(a, n)} = ${kesir(a, n)}. ${N} × ${kesir(a, n)} = ${a * k}.`); },
    () => { const [a, b] = [tam(8, 18), tam(8, 18)], c = 50 - a - b; if (c < 4 || a === b || a === c || b === c) return null; const x = sec([['kırmızı', a], ['mavi', b], ['sarı', c]]); return soru(2, `Bir torbadan 50 kez top çekilip geri atılıyor: ${a} kırmızı, ${b} mavi, ${c} sarı. ${x[0][0].toUpperCase() + x[0].slice(1)} gelme olasılığı için en iyi tahmin hangisidir?`, ondalik(x[1] / 50), [[ondalik(1 / 3, 2), 'Deney sonucuna bakmadan üç rengi eşit olasılıklı sayıyor'], [ondalik((50 - x[1]) / 50), 'İstenen olayın değil, diğerlerinin sıklığını buluyor'], ondalik(x[1] / 100), ondalik(x[1] / 10, 1)], `${x[1]} : 50 = ${ondalik(x[1] / 50)}.`); },
    () => soru(3, 'Ali 10, Beren 100, Can 1000 kez zar atıyor ve 6 gelme sıklığını buluyor. Kimin sonucunun gerçek olasılığa en yakın çıkması beklenir?', 'Can’ın, çünkü deneme sayısı en fazla', [['Ali’nin, çünkü az denemede hata az olur', 'Deneme sayısı arttıkça sonucun güvenilir olduğunu bilmiyor'], ['Hepsininki kesinlikle aynı çıkar', 'Deneysel sonuçların her seferinde değişebileceğini bilmiyor'], 'Beren’in, çünkü ortada olan en doğrusudur'], 'Deneme sayısı arttıkça göreli sıklık gerçek olasılığa yaklaşır.'),
    () => { const n = sec([5, 6, 8]); return soru(3, `Bir para ${n} kez atıldı ve hepsinde tura geldi. Bir sonraki atış için hangisi doğrudur? (Para hilesiz.)`, 'Yazı ve tura gelme olasılığı eşittir.', [['Artık yazı gelmesi gerekir.', 'Önceki atışların sonraki atışı etkilediğini sanıyor'], ['Yine tura gelmesi daha olasıdır.', 'Önceki atışların sonraki atışı etkilediğini sanıyor'], 'Yazı gelmesi imkânsızdır.'], 'Paranın hafızası yoktur; her atış öncekilerden bağımsızdır.'); },
    () => { const v = sec([[0.05, 'Çok düşük ihtimalle olur'], [0.95, 'Çok yüksek ihtimalle olur'], [0.5, 'Olması ile olmaması eşit ihtimallidir'], [1, 'Kesin olur']]); const h = ['Çok düşük ihtimalle olur', 'Çok yüksek ihtimalle olur', 'Olması ile olmaması eşit ihtimallidir', 'Kesin olur', 'Olması imkânsızdır']; return soru(1, `Bir olayın olasılığı ${ondalik(v[0])} ise bu olay için ne söylenir?`, v[1], h.filter((x) => x !== v[1]), 'Olasılık 0 ile 1 arasındadır: 0 imkânsız, 0,5 yarı yarıya, 1 kesin demektir.'); }]
}
};

module.exports = {
  id: 'mat', ad: 'Matematik', konular,
  birimler: [
    { ad: 'Temel (5. sınıftan)', ay: 9, konu: ['m01', 'm02'] },
    { ad: 'Sayılar ve nicelikler 1', ay: 9, konu: ['m11', 'm12', 'm13', 'm14'] },
    { ad: 'Sayılar ve nicelikler 2', ay: 10, konu: ['m21', 'm22', 'm23', 'm24'] },
    { ad: 'Cebirsel düşünme', ay: 12, konu: ['m31', 'm32'] },
    { ad: 'Geometrik şekiller', ay: 2, konu: ['m41', 'm42'] },
    { ad: 'Geometrik nicelikler', ay: 3, konu: ['m51', 'm52'] },
    { ad: 'Veriyle araştırma', ay: 4, konu: ['m61'] },
    { ad: 'Veriden olasılığa', ay: 5, konu: ['m71'] }]
};
