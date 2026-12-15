# Kore Tekrar — devam notu (Claude için)

Bu dosya, projeye yeni bir Claude oturumunda kaldığı yerden devam etmek içindir. Ayrıntılı geçmiş ve tüm kararlar (K1–K17) `İLERLEME.md`'de; asıl şartname `TOPIK_proje_bilgi_paketi.md` (bölüm 0 kuralları).

## Kullanıcı ve amaç
- Kullanıcı Türkçe konuşur; iki kişi (kullanıcı + sevgilisi) TOPIK II'ye hazırlanıyor. **Vitamin Korean 1–2'yi bitirdiler**; uygulama yalnızca **tekrar** için.
- İstekleri: kategori kategori **rastgele** tekrar, **Yanlışlarım**, resmî sınavlar. İstemedikleri: günlük dakika hedefi, haftalık şerit, ünite kilidi/kitap sırası, gramer basamağı, yazma alanı (51–54), Hangul soruları, kitap MP3 özelliği. Bunları geri getirme.
- Adımlar arasında soru sormadan ilerlemeyi sever; ama dışa dönük/geri alınamaz işlerde (indirme, yayın) onay al.

## Canlı durum
- Site: https://selimegeokumus.github.io/kore-tekrar/ (GitHub Pages, Actions ile `dist/` yayını: `.github/workflows/pages.yml`, dal `master`).
- Depo: https://github.com/selimegeokumus/kore-tekrar (herkese açık; içinde düz kitap verisi YOK). `gh` bu Mac'te kurulu ve oturum açık; `git push` sonrası Pages kendiliğinden yayınlar (`gh run watch` ile izle; "Deployment failed, try again later" geçici hatasında `gh run rerun`).
- Gerçek iPhone/iPad'de hiç denenmedi; testler Playwright WebKit'te.

## Telif ve gizlilik (kesin kurallar)
- `data/`, `kitap_paketi.json`, `topik_paketi.json`, `sinavlar/`, MP3'ler, `paket_sifresi.txt`, `dist/` git'e girmez (`.gitignore`).
- Kitap ve sınav içeriği sitede yalnızca **şifreli** durur: `paket/kitap.bin`, `paket/topik.bin` (PBKDF2-SHA256 200k + AES-GCM-256, biçim `"KT1"+tuz16+iv12+veri`). Şifre `paket_sifresi.txt`'de; **bu dosyayı ya da şifreyi depoya/koda yazma.**
- Düz kitap verisini herkese açık yere koyma (kullanıcı istese de; şifreli yol bu yüzden var).
- TOPIK sınav MP3'leri kopyalanmaz; uygulama `https://www.topik.go.kr/asset/exam/examNN/mp3/NN_2.mp3` adresinden akışla çalar.
- İndirilen topik.go.kr JS dosyaları **çalıştırılmaz**; `araclar/topik_ayikla.mjs` acorn ile yalnızca ayrıştırır.
- Korece metin üretilmez: her şey veriden, kaynak etiketiyle. İstisnalar İLERLEME.md'de (K3, K7, K10, K18: zor kelimelerin İng./Türkçe anlamı Claude çevirisi `data/zor/*.tsv`, Korece NIKL `data/nikl_hakseupyong_eohwi.txt`; K15: günün eki için 322 cümlenin Claude çevirisi, "çeviri" işaretli, `data/cumle_tr.json`).

## Yapı
- Saf HTML/CSS/JS, ES2019, Safari 15 uyumlu, çerçevesiz. `index.html` → `js/motor.js, depo.js, veri.js, app.js, kitap.js, oturum.js, sinav.js`, `css/app.css`, `sw.js`.
- **Bütçe:** yayındaki (küçültülmüş) JS toplamı < 100 KB (şu an ~85 KB). Yasak API/CSS listesi `test/uyumluluk_test.mjs`'de.
- `app.js`: yönlendirme (`#/bugun` = Tekrar, `#/kitap`, `#/u/…`, `#/sinav/…`, `#/yanlislar`, `#/oturum`, `#/ayarlar`), ilk açılış (şifreyle paket indirme `paketIndir`, dosyadan yükleme yedek yol), Ayarlar, hata bildir, `data-a` olay delegasyonu (`App.eylem`).
- `depo.js`: localStorage `koreTekrar` `{v:1, ayar, srs, log, yanlis, oturum, rapor, sinav:{denemeler}}`; IndexedDB `kore-tekrar` › `kv` (`paket`, `topik`). Yedek al/yükle/birleştir.
- `veri.js`: paketi indeksler (`Veri.U, G, Gl, C, W, D …`).
- `oturum.js`: Tekrar ekranı (günün eki, Yanlışlarım kartı, kategoriler `KAT`: karisik/g/w/z/d; `z` = kırmızı ZOR KELİMELER, NIKL listesi, anahtar `z:`, `Veri` bunları `P.kelimeler` sonuna `zor:true` ile ekler), oturum motoru, soru tipleri, Yanlışlarım (`A.yanlisEkle`, iki kez üst üste doğru → çıkar), Yanlışlarım listesi.
  - Soru tipleri: gramer `bo` boşluk, `ck` çekim, `tb` kitap tablosu, `tp` Tip cümlesi, `ay` ayırt etme; kelime `km` Korece→anlam, `kr` anlam→Korece (4 şık), `ak` yazarak; `sr` diyalog sıralama; `ts` resmî okuma sorusu (yalnız Yanlışlarım'da).
  - Seçim: önce vadesi gelenler (Leitner 1-2-4-7-15-30, 20'lik grubun en çok yarısı; oturum sınırsız, liste bitince `doldur` yeni grup ekler; "Kaydet ve çık" özeti yalnız yanlış varsa Tekrar ekranının başında), sonra hiç/en uzun süredir görülmeyenler. Üslup farkı (-아/어요 ↔ -ㅂ/습니다) `Motor.bul` ile kabul.
- `kitap.js`: Kitap sekmesi, gramer kartları, hece animasyonu (`A.sahne`), karıştırma setleri `SETLER`.
- `sinav.js`: 12 resmî TOPIK II sınavı (35…102), soru kâğıdı + zamanlayıcı + puan, geçmiş (`d.gecmis`), soru türü dökümü; yalnızca **okuma** yanlışları Yanlışlarım'a düşer.
- `motor.js`: Hangul çekim motoru (Node'da da `require` edilir).

## Araçlar
- `npm run paket` → `data/`'dan `kitap_paketi.json` (`data/cumle_tr.json` varsa çevirileri ekler).
- `npm run topik` → `sinavlar/`'dan `topik_paketi.json` (resimler `sinavlar/img_k` küçültülmüş).
- `npm run sifrele` → iki paketi şifreleyip `paket/*.bin`'e yazar. **Paket içeriği değişince çalıştır ve `paket/*.bin`'i commit et.** Kullanıcı telefonda Ayarlar → "Paketleri yeniden indir".
- `npm run derle` → `dist/` (terser; şifresiz paket varsa durur).

## Test
- Hepsi: `npm test` (WebKit; birkaç dakika). Tekil: `node test/islev_test.mjs`, `EK=./oturum_test.mjs node test/islev_test.mjs` (aynı şekilde `oturum_tip_test`, `sinav_test`), `node test/motor_test.mjs`, `node test/kapsam_test.mjs`, `node test/uyumluluk_test.mjs`, `npm run test:cevrimdisi`, `node test/kontrol_test.mjs`, ekran görüntüleri `node test/ekran.mjs [senaryo,…] [--hizli]` → `test/ekran/*.png`.
- Testler `kitap_paketi.json` ve `paket_sifresi.txt`'ye ihtiyaç duyar (yerelde var, depoda yok).
- Her değişiklikten sonra: ilgili testler + ekran görüntüsüne bak + `İLERLEME.md`'ye kısa not + commit (sonu `Co-Authored-By` satırı) + push + yayını doğrula.

## Açık kalanlar / fikirler
- Dinleme sorularına kayıt içi zaman damgası (soruya atlama) yok; bu yüzden dinleme yanlışları Yanlışlarım'a girmiyor.
- Cihazlar/kişiler arası eşitleme yok (yalnız elle yedek).
- 1.995 zor kelimenin anlamları (`data/zor/*.tsv`) ve 322 Türkçe cümle çevirisi ve ayırt etme setlerindeki Türkçe açıklamalar kimse tarafından kontrol edilmedi.
- Gerçek cihazda performans (23 MB sınav paketi) denenmedi.
