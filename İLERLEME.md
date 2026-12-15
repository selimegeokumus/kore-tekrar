# İLERLEME

Uygulama: **Kore Tekrar** (Vitamin Korean 1–2 → TOPIK II 3. seviye tekrar uygulaması).
Tek kaynak: `TOPIK_proje_bilgi_paketi.md`. Bölüm 0 kuralları her şeyden önce gelir.

## Kararlar (emin olunamayan yerlerde bilgi paketine göre verilen kararlar)

- **K1 Git kimliği**: Bilgisayarda git kullanıcı adı tanımlı değildi; yalnızca bu depo için `Kore Tekrar <kore-tekrar@localhost>` ayarlandı (genel ayarlar değişmedi).
- **K2 Fontlar**: Pretendard (npm `pretendard`, OFL) ve Hahmlet (google/fonts, OFL) indirildi ve KS X 1001'in 2.350 hecesi + `data/`'da geçen bütün heceler + Latin/Türkçe harfler + uyumluluk jamoları ile alt kümelendi (`fonts/`). Lisans metinleri `fonts/OFL-*.txt`. Böylece uygulama internetsiz çalışır.
- **K3 Arayüzdeki sabit Korece**: Bölüm 0.1'e göre ekranda görünen Korece metnin tamamı `data/`'dan gelir. İstisna yalnızca bilgi paketinin kendisinin tanımladığı arayüz öğeleri: mühür "참 잘했어요" (bölüm 6) ve TOPIK bölüm adları (듣기/쓰기/읽기, bölüm 1). Bunlar kitap içeriği değil, belirtimdeki sabit arayüz öğeleridir.
- **K4 Paket**: `araclar/paket_uret.mjs` `data/`'dan `kitap_paketi.json` üretir ve sayıları (30 ünite, 81 gramer, 1150 cümle, 682 etiket, 203 tablo satırı, 6 Tip, 1126 kelime, 113+50 Hangul) doğrular; tutmazsa paket üretilmez. Uygulama da yüklerken aynı sayıları denetler. Paket `.gitignore`'da.
- **K5 İlk açılış karesi**: Tasarım örneğindeki "한국어" 원고지 kareleri paket yüklenmeden önce gösterilir; o anda `data/` yok, bu yüzden kareler boş bırakıldı (Korece metin üretilmez).
- **K6 Saydam perde**: Pencere arkasındaki karartma için `rgba()` yerine 8 haneli hex (`#1417288c`) kullanıldı: "yalnızca hex" kuralı (bölüm 7).

## Adım 1: İskelet, kitap paketi, otomatik kayıt, yedek (tamam)

- `index.html`, `css/app.css` (tasarım örneğinin jetonları ve bileşenleri aynen, ölçüler `rem`, `html { font: -apple-system-body }`), fontlar yerel (`fonts/`).
- `js/depo.js`: ilerleme `localStorage` (`{ v: 1, … }`), paket/MP3/PDF IndexedDB; `navigator.storage.persist()`; yedek al (panoya kopyala + `navigator.share`), yedek yükle (yapıştır → doğrula → birleştir).
- `js/veri.js`: paket doğrulama ve dizinler; yüklemede çekim motoru kitap testleri yeniden çalışır, biri bile geçmezse çekim alıştırması kapanır.
- `js/app.js`: yönlendirme, ilk açılış (paket yokken yalnızca talimat ve Ayarlar), Ayarlar (sınav tarihi, günlük süre, A−/A/A+, Türkçe anlam, paket, motor durumu, ses, yedek, hata bildirimleri, sıfırlama onaylı), hata bildir penceresi, ana ekran notu.
- Testler: `test/islev_test.mjs` (paket yükleme, yeniden açınca kalıcılık, ayar kaydı, bozuk yedeğin reddi, yedek birleştirme) **geçti**; `test/uyumluluk_test.mjs` (ES2019 ayrıştırma, yasak CSS/API, JS < 100 KB) **geçti**; `test/ekran.mjs` WebKit 4 boyut × açık/koyu (+ azaltılmış hareket) ekran görüntüleri alındı ve incelendi.
- Çekim motoru (`js/motor.js`) bu adımda yazıldı, kitap testleri adım 3'te ayrıntılı raporlandı.
- **K7 Kural açıklamalarındaki jamolar**: Hece ayrışma animasyonunun adım yazıları ("Son ㄷ, ㄹ olur" gibi) bölüm 2 tablosundaki kitabın kurallarını anlatır; içindeki tek harfler (jamo) cümle/kelime değildir. Animasyonda gösterilen hece ve harfler kitap kelimesinden Unicode ile ayrıştırılır, sonuç her zaman kitabın biçimidir (`hedef`/`sonuc`). Karıştırma seti adları Türkçe yazıldı; Korece gramer adları veriden (`yapi`) gelir. Animasyondaki ek gösterimi (-(으)ㄴ, -아/어 gibi) kitabın gramer gösterimiyle aynı biçimde motorun ekinden yazılır.
- **K8 Sözlük biçimi ↔ hedef boşluğu**: Motor testinde biçimler boşluk ve noktalama dışarıda bırakılarak karşılaştırılır (kitap bir yerde "마시면 안돼요" yazıyor; motor "안 돼요" üretiyor; ikisi aynı biçim). Yazılı cevaplarda da boşluk farkı tolere edilir; doğru cevap olarak hep kitabın yazımı gösterilir.

## Adım 2: Kitap sekmesi (tamam)

- `js/kitap.js`: VK1/VK2 geçişi → bölümler → üniteler (Korece başlık, ünite kodu, 3 gramer, hâkimiyet yüzdesi); VK1 başında Hangul (1-1 ~ 1-3) ve "Biliyorum, atla"; her bölüm sonunda 정리 ünitesi (dinleme + kelimeler).
- Ünite sayfası: kitabın ünite başlığı (sayfasıyla), sekmeler Gramer · Diyalog · Kelimeler N · Dinleme; "Bu üniteyi çalış".
- Gramer kartı: yapı, Türkçe özet + "VKx 한국어 문법 설명, s. N", düzensizlerde hece ayrışma animasyonu (4 adım × 1,2 sn, bir kez, "tekrar oynat"; azaltılmış harekette son adım), kitabın çekim tablosu (dizgi hatalı satırlar notuyla, soru olmaz), gramer sayfası örnekleri (hedef kalın + alt çizgi, İngilizcesi dokununca), kitabın diğer cümlelerindeki etiketler, Tip kutusu (○ ve üstü çizili × "Kitabın yanlış örneği"), karıştırma seti bağlantıları (bölüm 2B).
- Diyalog (konuşmacılı, satır satır İngilizcesi gizli), kelimeler (dokununca kitabın İngilizcesi + "çeviri" işaretli Türkçe), dinleme metinleri (metin önce gizli; satıra dokununca vurgu; kitap İngilizce vermediği için çeviri yok), 연습 보기 ve 쓰기 정답 satırları.
- Hangul: harf grupları, 113 resimli kelime (resimler kitapta; anlam İngilizce + çeviri işaretli Türkçe), okunuş tabloları, Tip (ㅇ/ㅎ받침; × örnekler üstü çizili), kitap notları.
- iPad yatay (≥ 900 px): solda ünite listesi, sağda içerik (iki ayrı kaydırma).
- `test/kapsam_test.mjs` (bölüm 12.7 testi) şimdiden yazıldı ve **geçti**: 30/30 ünite, 81/81 gramer, 1150/1150 cümle, 682/682 etiket, 203/203 tablo satırı, 6/6 Tip, 1126/1126 kelime, Hangul 113/113 kelime + 50/50 okunuş + 10/10 harf grubu + ipucu + notlar. Test her öğenin ekranda görünür olduğunu (boyutu > 0) da denetler.
- WebKit ekran görüntüleri (4 boyut × açık/koyu) incelendi; okunuş tablosu geniş ekranda sıkılaştırıldı, boş görünen harf grubu düzeltildi.

## Adım 3: Çekim motoru, kitap testleri, hece ayrışması (tamam)

- `js/motor.js` (Node ve tarayıcıda aynı dosya): Hangul Unicode ayrıştırma/birleştirme; ek türleri (-아/어, -(으), -ㅂ니다/습니다, -는, ünsüzle başlayan, isim ekleri ünsüz/ünlü alomorfları, 안/못); kitabın 7 düzensizliği ve yalnızca bölüm 2 tablosundaki istisnalar (ㅂ: 입다 씹다 잡다 접다 집다 좁다; ㄷ: 받다 믿다 얻다 닫다; ㅎ: 좋다; ㅅ: 웃다 씻다); 르 ve ㅅ'nin ünsüzle başlayan ekte değişmemesi; 하다 → 해; ünlü kaynaşmaları.
- Kitap testi (a) `cekim_tablolari.json`: 201/201 satır (2 `hatali` satır hariç). Motor alomorfu kendisi seçer: kitabın eki (ör. `으세요`, `었어요`, `해요`) önce genel biçime (`-(으)세요`, `-아/어…`) çevrilir, motor doğru alomorfu üretmek zorundadır. Saat okunuşu (1시 → 한 시) VK1 3-1 s. 113'teki okunuşla.
- Kitap testi (b) `gramer_ornekleri.json`: `sozluk_bicimi` dolu 186/186 etiket, 7 `kurala_uymaz` istisna dahil (믿어요, 닫았어요, 파랗고, 웃는, 씻어야, 붓고, 부르고). Motor sözlük biçiminden kitabın hedefine en çok 3 ekli bir zincir arar; zincir yoksa o öğe alıştırmada kullanılmaz.
- Testin gerçekten hata yakaladığı mutasyonla doğrulandı (믿다'yı istisnadan çıkarmak, 좋다'yı çıkarmak, 돕다'nın 오'sunu kaldırmak, ㄹ eki kuralını ya da ㅣ+어 kaynaşmasını bozmak → 1–11 hata).
- Uygulama paketi yüklerken iki test kaynağını yeniden çalıştırır; biri bile geçmezse çekim alıştırması kapanır (Ayarlar'da durum yazar). Uygulama içinde de 186/186 + 201/201 (işlev testi).
- Hece ayrışması: 7 düzensizin hepsinde kartta sahne var; adımlar 1,2 sn arayla sırayla, son adım kalıyor, "Animasyonu tekrar oynat" çalışıyor, azaltılmış harekette yalnızca son adım (`test/animasyon_test.mjs` geçti; ara kareler incelendi). Yalnızca `transform` ve `opacity` canlandırılıyor.

## Adım 4: Bugün, oturum motoru, soru tipleri, mühür, hata bildir (tamam)

- `js/oturum.js`: Bugün ekranı (sınava kalan gün, 6 saatte bir değişen günün eki 원고지 karelerinde, kaynağıyla; haftalık şerit Pt–Pz; "Bugün X / Y dk"; tek **Başla**, yarıda kalınca "Devam et (i/n)"; son oturum özeti; VK1/VK2 hâkimiyet çubukları ve "tahmini TOPIK puanı yok" notu).
- Oturum: 20 soru; vadesi gelen tekrarlar önce, sonra yeni öğeler. Son 40 cevabın doğru oranı < %70 ise yeni öğe yok, > %90 ise (ya da ölçüm yoksa) sıradaki ünite açılır. Seçilen gramerin karıştırma ikizi de gelir; aynı ünite/aynı tür art arda gelmez. Yeni öğeler ünite içinde türleri sırayla karıştırır (gramer, kelime, diyalog…).
- Leitner kutuları 1-2-4-7-15-30 gün; yanlış → kutu 1, yarın + oturum sonunda bir kez daha. Sonda tekrar sorulan doğru cevap kutuyu yükseltmez (yarın yine gelir). Her cevap anında kaydedilir.
- Gramer üç basamak (3 doğru üst üste → sonraki): 1 tanı (karıştırma setinden "altı çizili yapı hangisi?", belirsiz/çakışan etiketler ve `kurala_uymaz` hariç), 2 tamamla (boşluk, kitabın tablosu, Tip'in ○ cümlesi), 3 üret (motor testleri tamamsa sözlük biçiminden çekim). Kelime: kendini sına → kutu 2'den sonra yazarak. Diyalog sıralama, dikte (cihazda Korece ses varsa), Hangul resimli kelime ve okunuş.
- Doğru: 원고지 + "참 잘했어요" mührü + kural notu; yanlış: harf harf fark (turuncu), "Doğrusu" kareleri, kural + sayfa + ikiz bağlantıları, düzensizde hece sahnesi. İngilizce cevaptan sonra açılır. "Aslında bilemedim" düzeltmesi.
- Hata bildir: soru o an atlanır, öğe sorulardan çıkar (Ayarlar'dan geri alınır).
- **K9 JS bütçesi**: Kaynak dosyalar okunur kalsın diye küçültülmez; telefona `dist/` içindeki küçültülmüş (terser, ES2019) JS iner. "Toplam JS < 100 KB" bütçesi bu yayın dosyaları üzerinden ölçülür (`test/uyumluluk_test.mjs`).
- Testler: `test/oturum_test.mjs` (oturum akışı, anında kayıt, yanlışların sona eklenmesi, Devam et, yeniden açınca kaldığı yer, hata bildir, özet, şerit, Leitner tarihleri, "Bu üniteyi çalış") ve `test/oturum_tip_test.mjs` (bo, ck, tb, tp, ay, ka, ak, sr, hk, ok: her biri doğru → mühür, yanlış → fark + doğrusu; her soruda kaynak etiketi; `soruda_kullanma` hiç sorulmadı) **geçti**. Ekran görüntüleri incelendi; "20 soru, yaklaşık 15 dakika" sabit yazısı gerçek ayarla değiştirildi.

## Adım 5: Sınav sekmesi, MP3, dinleme metni, dikte (tamam)

- `js/sinav.js` — Resmî deneme: "Yeni deneme ekle" (adı PDF'teki gibi), 1. ve 2. oturum PDF'i ve dinleme MP3'ü cihaza (IndexedDB) kaydedilir ve uygulamadan açılır/çalınır. Resmî cevap anahtarı PDF'ten 1–50 sırayla girilir (tam 50 rakam, yalnızca 1–4; değilse kaydedilmez). Uygulama soru üretmez.
- Cevap kâğıdı: 50 satır × 4 daire (44 px dokunma alanı), işaret anında kaydedilir, ikinci dokunuş siler. Zamanlayıcı dinleme 60 dk, okuma 70 dk, yazma 50 dk; başlangıç zamanı kaydedilir, uygulama kapanıp açılsa da gerçek süre sayılır; süre dolunca bölüm kendiliğinden puanlanır. "Bitir ve puanla" onaylı. Puan = doğru × 2 (TOPIK II PBT'de her soru 2 puan). Sonuçta yanlış/boş satırlar turuncu kenarlı, resmî cevap kesik çizgili daire.
- Sonuç geçmişi: bölüm bölüm gerçek puan. Yazma puanlanmadığı için toplam puan ve seviye hesaplanmaz (dürüst ölçüm).
- Yazma alanı 51–54 (bölüm 5C): kareli önizleme (her karakter bir kare), karakter sayacı boşluk dahil (satır sonu sayılmaz), hedef aralık 53: 200–300, 54: 600–700, -요 ile biten cümle sayısı (51–54 uyarı), 52–54'te -다 ile bitmeyen cümle, 51'de -ㅂ니다/습니다 ile bitmeyen cümle uyarısı; kitabın kelime dizinindeki bağlaçlar (그리고, 그래서, 그런데, 하지만, 그러면, 그럼, 또; sayfasıyla) ve hangilerinin kullanıldığı (kelime sınırıyla). Yazı puanlanmaz. 51–52 hazırlığı: kitabın -ㅂ니다/습니다 ve -아/어야 하다 gramer kartlarına bağlantı ve "Çalış". Yazı her tuşta belleğe, 0,4 sn sonra ve uygulama arka plana geçerken diske kaydedilir.
- **K10 Yazma denetimindeki ek gösterimleri**: Mekanik üslup denetiminin aradığı cümle sonları (-요, -다, -ㅂ니다/습니다) K7'deki gibi kural gösterimidir, cümle değildir. Bağlaç listesindeki Korece kelimeler kodda yalnızca arama anahtarıdır; ekranda yalnızca kitabın kelime dizininde bulunanlar, kitabın İngilizcesi ve sayfasıyla gösterilir.
- MP3 (`#/sinav/mp3`): Kitabın dinleme ve diyalog bölümleri (94 yuva) için tek kesin dosya adı biçimi (ör. `vk1-2-1-diyalog.mp3`, `vk1-2-1-dinleme-yazma-2.mp3`, `vk1-2-ozet-dinleme-1.mp3`); bu biçimde olmayan dosya için kullanıcı ünite ve bölümü seçer, uygulama tahmin etmez. Kitap sekmesinde diyalog/dinleme metinlerinin üstünde kitabın kaydı çalar; metin önce gizli, satıra dokununca vurgulanır.
- **K11 Dosya saklama**: PDF ve MP3 IndexedDB'ye Blob olarak değil ArrayBuffer olarak yazılır; WebKit'in bazı sürümlerinde Blob/File yazılamıyor (testte görüldü), ArrayBuffer her sürümde yazılır.
- Oturumda "Dinle ve oku" (MP3'ü eşlenen her bölüm bir öğe): parça çalınır, metin gizli; "Anladım/Anlamadım" sonrası metin açılır. Dikte (adım 4) cihazın Korece sesiyle, "Bilgisayar sesi, kitabın kaydı değil" etiketiyle; ses yoksa iOS'ta Korece ses ekleme yolu yazılır.
- Testler: `test/sinav_test.mjs` (eksik anahtarın reddi, anahtar, PDF kaydı ve açma bağlantısı, zamanlayıcı, 40 işaret, yeniden açınca işaretler, süre sayımı, puan 60, 20 yanlış satır, süre dolunca kendiliğinden puanlama, sonuç geçmişi, yazma sayacı/üslup/kareler/bağlaçlar, yazının kalıcılığı, 51 hazırlık bağlantıları, MP3 kesin adla eşleme, eşleşmeyene seçim, seçilen yuvaya eşleme, diyalogda çalma, oturumda dinle ve oku) **geçti**. Tüm önceki testler (motor, kapsam, oturum, tip) yeniden **geçti**. JS yayın boyutu 93 KB.

## Adım 6: Ana ekran, çevrimdışı, yayın derlemesi, iPad (tamam; yayın için kullanıcı adımı gerekli)

- `manifest.webmanifest` (standalone, `./#/bugun`), simgeler `ikon/` (180, 192, 512, maskable 512): lacivert zemin, 원고지 kareleri ve kırmızı mühür halkası, **yazısız** (`araclar/ikon_uret.py` üretir). iOS için `apple-touch-icon` ve `apple-mobile-web-app-*` etiketleri.
- `sw.js`: uygulama kabuğu (HTML, CSS, 7 JS, 2 font, simgeler) yüklemede önbelleğe alınır; sayfa açılışları önbellekten; yeni sürümde eski önbellek silinir (sürüm = içerik özeti). Kitap paketi ve MP3/PDF IndexedDB'de, ağa hiç gidilmez.
- `araclar/derle.mjs` → `dist/`: JS küçültülür (terser, ES2019, safari10), kitap verisi girerse derleme durur. Yayın JS toplamı 94,5 KB (< 100 KB, K9).
- `test/cevrimdisi_test.mjs` (WebKit, dist üzerinden) **geçti**: manifest, simgeler, sunucuda kitap paketi yok, service worker etkin, **internet kesikken** yeniden açılış, gramer kartı + font, Sınav sekmesi.
- iPad: yatay 1180×820 ve 1024×768'de iki sütun (solda 320 px ünite listesi, seçili ünite görünür, sağda içerik; ayrı kaydırma); dikey 820×1180 ve 768×1024'te tek sütun. Yatay taşma yok.
- `.github/workflows/pages.yml`: depoya her gönderimde `dist/` derlenip GitHub Pages'e yayınlanır. Depoya yalnızca kod girer (`data/`, `kitap_paketi.json`, MP3, `dist/` `.gitignore`'da; doğrulandı).
- **K12 Yayın**: Bu makinede `gh` aracı ve GitHub oturumu yok, depo uzak adresi yok. Kullanıcının hesabına giriş yapmak ve parola/anahtar girmek bu çalışmada yapılamaz (güvenlik kuralı). Bu yüzden yayın tamamen hazırlandı ama GitHub'a gönderme adımı kullanıcıya bırakıldı: GitHub'da boş bir depo açıp iki komutla göndermek ve Settings → Pages → Source: GitHub Actions seçmek yeterli (son raporda adım adım). Depo herkese açık olsa da içinde kitap verisi yoktur; kitap paketi cihaza AirDrop/Dosyalar ile ayrıca gelir.

## Adım 7: Kapsam testi ve teslim öncesi kontrol (tamam)

- `test/kapsam_test.mjs` **geçti**: 30/30 ünite, 81/81 gramer, 1150/1150 cümle, 682/682 etiket, 203/203 tablo satırı, 6/6 Tip, 1126/1126 kelime, Hangul 113/113 kelime + 50/50 okunuş + 10/10 harf grubu; her öğe ekranda görünür.
- Çekim motoru kitap testleri **geçti**: 201/201 tablo satırı, 186/186 etiket (7 `kurala_uymaz` dahil), 0 hata.
- `test/kontrol_test.mjs` (ui-ux-pro-max Pre-Delivery Checklist'in ölçülebilen kısmı, açık + koyu, 13 ekran + oturum): tüm dokunulabilir öğeler ≥ 44 px (diyalog/örnek satırları, 51–54 sekmeleri, Ayarlar seçim kutusu ve anahtar büyütüldü), %140 metinde yatay taşma yok, ikonlar `aria-hidden` ya da adlı, kontrast ≥ 4,5 (metin) / ≥ 3 (kutu çizgisi), sayfa hatası yok — **geçti**.
- **K13 VK2 yeşili metinde**: Tasarımın `vk2` rengi (#4b853e) beyaz üstünde ölçülünce 4,45:1 (tablo 4,5 diyor). Çizgi ve işaretlerde tasarım rengi aynen kaldı; yalnızca yeşil **metin** (VK2 ünite numarası, VK2 diyalog konuşmacısı) için gözle ayırt edilmeyecek kadar yakın `--vk2y` #48823b (4,63:1) eklendi. Koyu temada değişiklik yok (8,0:1).
- Tam ekran görüntüsü seti alındı (189 görüntü; 375×667, 414×896, 768×1024, 1024×768 × açık/koyu, 375 koyu azaltılmış hareket; ayrıca iPad 1180×820 / 820×1180), sayfa hatası yok, incelendi.
- Bölüm 0 son denetimi: Arayüzdeki tüm Korece metin paketten ve kaynak etiketiyle (kitap + sayfa) geliyor; kodda Korece yalnızca biçimbilim kuralları (motor), veri eşleme anahtarları ve K3/K7/K10 sabitleri. `soruda_kullanma` hiçbir soruda yok (test), `tip_yanlis` yalnızca gramer kartında üstü çizili. Türkçe çeviriler "çeviri" işaretli, cümlelere Türkçe çeviri yok. TOPIK sorusu üretilmiyor; tahmini puan yok. `data/`, `kitap_paketi.json`, MP3, `dist/` depoda yok (doğrulandı).
- Tüm testler tek komutla: `npm test`.

## Yayın (tamam)

- Kullanıcının izniyle `gh` kuruldu, kullanıcı tarayıcıdan giriş onayı verdi. Depo: https://github.com/selimegeokumus/kore-tekrar (herkese açık, kitap verisi yok). Pages kaynağı GitHub Actions.
- Uygulama: https://selimegeokumus.github.io/kore-tekrar/ — `kitap_paketi.json` ve `data/` 404 (yayında yok, doğrulandı). Canlı adreste WebKit'te paket yükleme ve service worker denendi, sayfa hatası yok.

## Ek: Resmî geçmiş TOPIK II sınavları uygulamanın içinde (tamam)

- Kullanıcı istedi ve indirmeye izin verdi ("her şey"). topik.go.kr → 토픽 기출문제 풀어보기'daki 12 TOPIK II sınavı (35, 36, 37, 41, 47, 52, 60, 64, 83, 91, 96, 102): dinleme + okuma soru dosyaları, resimler (216) ve dinleme MP3'leri (12 dosya, ~640 MB) `sinavlar/` içine indirildi (git'e girmez). Sitede yazma bölümü yok.
- **K14 Kaynak dosyalar çalıştırılmaz**: Sitenin soru dosyaları JavaScript; güvenlik için yürütülmez, `araclar/topik_ayikla.mjs` acorn ile sözdizimi ağacından yalnızca sabit metinleri alır. `araclar/topik_paket.mjs` → `topik_paketi.json` (22,8 MB; 800 px'ten geniş resimler macOS sips ile küçültüldü). Etiketler süzülür (yalnızca br, u, div); her bölümde 50 soru, resmî anahtar 50 rakam 1–4 doğrulanır. Soru üretilmez, metin ve anahtar aynen (bilgi paketi 0.6). Sitenin notu: ticari olmayan kullanım serbest; paket depoya ve yayına konmaz.
- Uygulama: Sınav → "Resmî sınav paketini yükle" (cihaza bir kez, IndexedDB). 12 sınav listelenir; sınav açılınca resmî anahtar paketten gelir. Dinleme/okuma ekranında sorular, şıklar ve resimler; şıkka dokunmak işaretler; aynı zamanlayıcı (60/70 dk) ve "Bitir ve puanla"; yanlış sorular turuncu kenarlı, doğru şık kesik çizgili. "Sınav MP3'lerini ekle": `topik-102-dinleme.mp3` biçimindeki dosyalar sınavına kendiliğinden eşlenir.
- Güvenlik: paket dosyadan geldiği için uygulama HTML'i yeniden süzer; resimler yalnızca `data:image/png|jpeg;base64`. Zararlı HTML'li sahte paketle denendi: metin olarak görünür, çalışmaz.
- `test/topik_test.mjs` **geçti** (yanlış dosyanın reddi, 12 sınav, kalıcılık, MP3 eşleme, 50 soru + resim + MP3, puan 20, 40 yanlış, okuma 50 soru, zararlı HTML). Önceki testlerin hepsi yeniden geçti. Yayın JS 97,6 KB.

## Ek: Kategori kategori rastgele tekrar (tamam)

- Kullanıcı ve partneri iki kitabı bitirdi; uygulama yalnızca tekrar için kullanılacak (kullanıcı isteği). "Bugün" sekmesi **Tekrar** oldu: Karışık, Gramer, Kelime, Diyalog, Dikte (cihazda Korece ses varsa), Dinleme (kitabın MP3'leri eklendiyse), Hangul ve okunuş. Dokununca o kategoriden 20 soruluk tur başlar; tur sonunda "20 soru daha".
- Sorular iki kitabın her yerinden rastgele. Kitap sırası, ünite kilidi ve doğruluk eşiği kaldırıldı. Yanlış yapılanlar (Leitner, vadesi gelenler) her turun en çok yarısını doldurur, gerisi rastgele. Karışıkta türler dengeli (9 yerde gramer 3, kelime 3, diyalog/dikte/dinleme birer); Hangul yalnızca kendi kategorisinde.
- Kaldırılanlar: günlük süre ayarı (10/15/20 dk), "Bugün X / Y dk", haftalık şerit, günün eki, süre sayımı. Kategori kartlarında son cevapların doğru oranı (%) ve VK1/VK2 hâkimiyet çubukları kaldı.
- Testler güncellendi (kategori seçimi, yalnızca kelime/gramer turu, iki kitaptan karışım, Hangul'suz karışık, "20 soru daha") ve tüm testler yeniden **geçti**.

## Ek: Günün eki geri geldi, Türkçe cümle çevirisiyle (tamam)

- Kullanıcı istedi: Tekrar ekranının üstünde **Günün eki**; her gün farklı. Gün sırasıyla 81 gramerin biri (81 günde bir tur), kitabın o gramerdeki en kısa 4 örnek cümlesinden biri (tur başına değişir; ~320 gün tekrar etmez). Gösterilen: ek (kareli), Türkçe açıklaması (veriden), kitap cümlesi (hedef vurgulu, kaynak etiketiyle), cümlenin Türkçesi, isteğe bağlı kitabın İngilizcesi.
- **K15 Cümle çevirisi**: Bilgi paketi 0.4 cümlelere Türkçe çeviri koymuyordu; kullanıcı açıkça istedi. Kitap Türkçe vermediği için 322 cümle kitabın İngilizcesine bakılarak Claude tarafından çevrildi, `data/cumle_tr.json` (git'e girmez) → `kitap_paketi.json` içinde `tr`. Ekranda kelime çevirileri gibi **"çeviri"** işaretli; hatalıysa Hata bildir ile bildirilebilir. Yalnızca günün eki cümleleri çevrildi; sorularda Türkçe cümle yok.
- Yeni `kitap_paketi.json` cihazlara yeniden yüklenmeli (eski pakette çeviriler yok; çeviri yoksa cümle Türkçesiz görünür).

## Ek: Yanlışlarım, çoktan seçmeli kelime, basamaksız gramer, şifreli paketler, sadeleştirme (tamam)

- **Yanlışlarım** (Tekrar'ın en üstünde): Yanlış cevaplanan her soru buraya düşer; resmî sınavda yanlış ya da boş bırakılan sorular da (bölümde en az bir işaret varsa). Kelimede kelimenin kendisi, gramerde aynı cümle/aynı soru, sınavda aynı resmî soru (yönergesi ve dinlemede kaydıyla) yeniden sorulur. Sonraki turlarda **iki kez üst üste doğru** yapılınca çıkar; aynı tur içindeki tekrar sayılmaz. Kartta sayı ve dağılım (ör. "3 kelime · 10 sınav sorusu"); tur sonunda kaç soru eklendi/çıktı yazar.
- **Kelime: çoktan seçmeli, iki yönlü.** "Bildim/Bilemedim" kaldırıldı. Korece → anlam (kitabın İngilizcesi + işaretli Türkçe) ya da anlam → Korece; 4 şık, aynı kitaptan, anlamı ya da yazılışı aynı olan çeldirici yok. Bilinen kelimede (kutu ≥ 2) yazarak da sorulur.
- **Gramer basamağı kaldırıldı**: her gramer sorusu için rastgele bir tip (boşluk, çekim, kitabın tablosu, Tip cümlesi, ayırt etme), ilk turdan itibaren.
- **Kaldırılanlar** (kullanılmıyordu): Hangul ve okunuş soruları (Kitap'taki Hangul bölümü duruyor), "Biliyorum, atla", kitabın MP3'leri (Darakwon dosyaları hiç yoktu) ve dinle-oku sorusu, elle deneme ekleme/PDF/cevap anahtarı girme, cevap kâğıdı ızgarası, eski alanlar (bas, gunler, acik, mp3, hangulAtla) ve CSS'leri. Yedek birleştirmedeki var olmayan alana (`sonuclar`) erişen hata giderildi. Yayın JS 97 KB → 86,7 KB.
- **K16 Şifreli paketler** (kullanıcı isteği: AirDrop'suz kurulum; içerik başkasına açık olmasın): `araclar/sifrele.mjs` kitap ve sınav paketlerini PBKDF2-SHA256 (200 000 tur) + AES-GCM-256 ile şifreler → `paket/kitap.bin`, `paket/topik.bin` (depoda ve sitede yalnızca şifreli). Şifre `paket_sifresi.txt` (git'e girmez). İlk açılışta şifre girilir; iki paket indirilip çözülür ve IndexedDB'ye yazılır. Yanlış şifre reddedilir. Düz kitap verisi depoya/siteye hiç konmadı. Dosyadan yükleme yedek yol olarak duruyor.
- **K17 Resmî sınav kaydı akışla**: Dinleme MP3'leri kopyalanmaz, cihaza yüklenmez; uygulama topik.go.kr'deki resmî adresten çalar (WebKit'te denendi, 61 dk'lık dosya). Adres yalnızca `https://www.topik.go.kr/asset/exam/…mp3` biçimindeyse kullanılır. Dinleme için internet gerekir.
- Testler yeniden yazıldı ve **geçti**: `oturum_test` (kategoriler, Yanlışlarım'a düşme/çıkma, kelime çoktan seçmeli, karışık gramer tipleri, devam, hata bildir), `oturum_tip_test` (bo, ck, tb, tp, ay, km, kr, ak, sr doğru/yanlış), `sinav_test` (yanlış/doğru şifre, 12 sınav, resmî ses adresi, puan, Yanlışlarım'da sınav sorusu, baştan çöz, süre dolması, zararlı HTML, yazma), `cevrimdisi_test` (ilk açılışta şifreyle indirme, dist'te yalnız şifreli paket, internetsiz açılış); motor, kapsam, animasyon, işlev, uyumluluk, kontrol testleri.

## Ek: Görülmeyenler öne, zor şıklar, üslup farkı kabulü, Yanlışlarım listesi, sınav geçmişi (tamam)

- **Görülmeyenler öne**: Turdaki yeni yerler hiç görülmeyenlerden, sonra en uzun süredir görülmeyenlerden doldurulur (eşitlikte rastgele). Test: 1000 kelime "bugün görüldü" iken 20 sorunun 20'si kalan 126 kelimeden.
- **Kelime şıkları**: Çeldiriciler önce aynı üniteden, sonra aynı kitaptan; aynı tür (fiil "to …" ↔ fiil, değil ↔ değil); anlamında ortak sözcük olan (eş anlamlı) şık yok. Test: 300 soruda uygunsuz çeldirici 0, çeldiricilerin %99'u aynı üniteden.
- **Üslup farkı kabulü** (boşluk ve çekim sorularında): Motor, yazılan biçimin aynı sözlük biçiminden aynı eklerle üretildiğini ve tek farkın üslup olduğunu (-아/어요 ↔ -ㅂ/습니다, -었어요 ↔ -었습니다) görürse doğru sayar ve "Kabul edildi: … Kitapta: …" yazar. Başka bir ek (ör. geçmiş zaman) kabul edilmez.
- **Yanlışlarım listesi** (`#/yanlislar`, karttaki "Listeyi gör"): hepsi en yeniler üstte, kaç kez yanlış yapıldığıyla; "Çıkar" ile elle silinir.
- **Sınav geçmişi ve soru türü dökümü**: Her bitirilen bölüm geçmişe yazılır ("Baştan çöz" artık puanı silmez, yalnız işaretleri sıfırlar); deneme sayfasında "Geçmiş: 1. 80 · 2. 100, +20 puan". Sonuçta resmî yönerge bloklarına göre (ör. 1–3, 4–8 …) doğru/toplam; yarısından azı doğru olan tür kırmızı. Yedek birleştirmede geçmişler birleşir.
- **Kaldırılan**: Yazma alanı (51–54) ve verisi. **Dinleme soruları Yanlışlarım'a düşmez** (kayıtta soruya atlanamıyor; kullanıcı isteği); eski dinleme kayıtları temizlenir.
- Testler güncellendi, hepsi **geçti**. Yayın JS 85,4 KB.

## Ek: Sınırsız tekrar akışı, "Kaydet ve çık" (tamam)

- **20 soru sınırı kalktı** (kullanıcı isteği): Kategoriye basınca sorular durmadan gelir. Liste bitince aynı kategoriden 20'lik yeni grup eklenir (önce vadesi gelenler, sonra hiç/en uzun süredir görülmeyenler; Leitner aynen). Yanlışlarım'da liste boşalana kadar sürer; boşalınca Tekrar ekranına döner.
- **"Kaydet ve çık"** soru ekranının üstünde (yanında "28 soru · 25 doğru"). Basınca Tekrar ekranına dönülür ve bir kez kısa özet görünür: kaç soru, kaç doğru, Yanlışlarım'a kaç tane eklendi (çıkan varsa o da).
- **Kaldırılanlar**: "Yarım kalan tekrar silinsin…" uyarısı (başka kategoriye basınca doğrudan başlar), "Devam et (i/n)" butonu, "20 soru daha", "Tur bitti" ekranı, i/n sayacı ve ilerleme çubuğu, "tur" geçen yazılar. Yanlış yapılan soru artık 4 soru sonra bir kez daha gelir ("birkaç soru sonra").
- Her cevap anında kaydedilir (sayfa yenilenince kaldığı sorudan sürer). Testler güncellendi, hepsi **geçti**. Yayın JS 85,3 KB.

## Ek: Özet yalnız yanlışta; dikte, hâkimiyet, sınav sayacı, "Bu üniteyi çalış" kaldırıldı (tamam)

- **"Kaydet ve çık" özeti** artık yalnızca oturumda en az bir yanlış varsa çıkar ve Tekrar ekranının en üstünde görünür. "0 soru Yanlışlarım'a eklendi" gibi sıfır satırlar yazılmaz. Soru ekranındaki sayaç ilk cevaptan önce boş durur.
- **Kaldırılanlar** (kullanıcı kararı): Dikte kategorisi ve soru tipi (cihaz sesi, Ayarlar'daki Korece ses satırı); Tekrar'daki VK1/VK2 hâkimiyet çubukları; "Sınava N gün" sayacı ve Ayarlar'daki sınav tarihi; Kitap'taki "Bu üniteyi çalış", ünite hâkimiyeti ve ünite listesindeki yüzdeler. Eski kayıtlardaki dikte yanlışları Yanlışlarım'dan temizlenir; kayıtlı yarım oturumda dikte sorusu varsa atlanır.
- **Kod artıkları**: `o.sonuc`, `kapsam` (ünite oturumu), `birim`, `A.hakim/yuzde/uniteOturumu/sesVarMi/doldur/ekAd/gramerKart/satir/kopyala/standalone/pencere/kapatPencere/D` dışa açımları. Günlükteki 3. alan boş yazılır (yedek biçimi aynı).
- Karışık sırası artık 7'lik: gramer 3, kelime 3, diyalog 1. Testler güncellendi, hepsi **geçti**. Yayın JS 85,3 → 81,2 KB.

## Düzeltme: Şifreden sonra ilk ekranda kalma (tamam)

- **Hata** (gerçek iPhone'da görüldü): Ana ekran simgesi uygulamayı `#/bugun` ile açar (manifest `start_url`). Paketler indikten sonra kod `location.hash = '#/bugun'` yapıyordu; adres zaten bu olduğu için `hashchange` olmadı ve ekran "Yüklendi." yazısıyla şifre ekranında kaldı (paketler aslında kaydedilmişti; uygulamayı kapatıp açınca açılıyordu).
- **Düzeltme**: `bugune()` adres aynıysa ekranı elle çizer. Kitap paketi indiği halde sınav paketi inmezse de uygulamaya geçilir, uyarı verilir (Ayarlar → Paketleri yeniden indir).
- `cevrimdisi_test` artık `#/bugun` adresiyle açıyor ve şifreden sonra Tekrar ekranını bekliyor (eski kodda bu test takılıyor). Hepsi **geçti**.

## Ek: Korece şıklarda cevaptan sonra anlamlar (tamam)

- "Korecesi hangisi?" (`kr`) sorusunda cevap verildikten sonra (doğru ya da yanlış) her Korece şıkkın altında kitabın İngilizcesi görünür; Türkçe kelime anlamı ayarı açıksa yanında Türkçesi ("to meet · buluşmak"). Cevaptan önce görünmez. `oturum_tip_test` her `kr` sorusunda dört şıkkı denetliyor; hepsi **geçti**.

## Ek: ZOR KELİMELER (TOPIK I–II kelime listesi) (tamam)

- **Kaynak**: Resmî bir "TOPIK kelime listesi" yok; TOPIK kelime listelerinin hepsi Ulusal Kore Dili Enstitüsü'nün (국립국어원, NIKL) **한국어 학습용 어휘 목록**'ne (2003, 5.965 kelime, A/B/C aşama) dayanır. Dosya korean.go.kr → Other Public Sources'tan indirildi (CP949 → UTF-8), `data/nikl_hakseupyong_eohwi.txt` (git'e girmez).
- **Seçim**: A (1. aşama, ~TOPIK I) + B (2. aşama, ~TOPIK II orta); C (ileri) alınmadı. Yardımcı fiiller ve özel adlar (yer, ülke) çıkarıldı. Kitabın kelime dizininde (öbekler dahil: "여행을 하다" → 여행, 여행하다; "꽃가게" → 가게) ve Hangul bölümünde olanlar çıkarıldı. Aynı yazılışlı sesteş kelimeler tek kartta (ör. 가리다: "to cover, to block; to tell apart"). Sonuç **1.995 kelime**.
- **K18 Anlamlar çeviri**: NIKL listesi anlam vermez. Korece yazılış listeden aynen; İngilizce ve Türkçe anlamı Claude listenin hanja ve örnek ipuçlarına bakarak yazdı (`data/zor/*.tsv`, git'e girmez). Uygulamada "çeviri" işaretli, kaynak satırı "TOPIK · NIKL kelime listesi, A (başlangıç) / B (orta) · anlamlar çeviri". Kimse kontrol etmedi; hatalıysa Hata bildir.
- `araclar/paket_uret.mjs` her satırı NIKL listesinde A/B olarak doğrular, çift satırı reddeder; `kitap_paketi.json` → `zor` (şifreli `paket/kitap.bin`). Eski pakette `zor` yoksa kategori görünmez (Ayarlar → Paketleri yeniden indir).
- **Uygulama**: Tekrar ekranında Kelime'nin altında kırmızı **ZOR KELİMELER** kategorisi. Sorular kelime ile aynı: Korece → anlam, anlam → Korece (4 şık, çeldiriciler aynı aşamadaki zor kelimelerden), bilinen kelimede yazarak. Leitner, Yanlışlarım ("zor kelime"), doğru oranı aynı. Anahtar `z:`; Karışık'a girmez.
- Testler: `oturum_test` (kategori sırası ve kırmızı yazı, 20 soru hepsi zor listeden, şıklar tek doğru, kitap kelimesi yok, kaynak + çeviri işareti, Yanlışlarım'a düşme).

## Ek: Kategori kartlarında tur sayacı (tamam)

- Her kategori kartında **yapılan / toplam** (ör. "100 / 1126"): bu turda en az bir kez cevaplanan öğe sayısı. Çözüp "Kaydet ve çık" deyince artar. Karışık kendi turunu sayar (gramer + kelime + diyalog); Karışık'ta çözülen kelime Kelime kartında da sayılır.
- Ayrı sayaç tutulmaz: öğenin son görülme zamanı (`srs.s`) kategorinin tur başlangıcıyla (`tur[kat] = { b: başlangıç, n: tur no }`) karşılaştırılır. Hepsi görülünce yeni tur başlar, sayaç 0'a döner, kartta "· 2. tur" yazar. Soru seçimi zaten en uzun süredir görülmeyenleri öne aldığından tur sırayla ilerler (test: yeni oturumun 20 sorusu da bu turda yapılmamışlardan).
- Yedek birleştirmede daha yeni başlayan tur kazanır. Hata bildirilip çıkarılan öğe toplamdan düşer.
- Test: `oturum_test` (başta 0, 3 diyalog sonrası Diyalog ve Karışık 3, tamamlanınca 0 + "2. tur", yeni turda artış). Hepsi **geçti**. Yayın JS 82,8 KB.

## Değişiklik: ZOR KELİMELER artık yalnız TOPIK II kelime listesi (tamam)

- Kullanıcı istedi: learning-korean.com'daki "TOPIK II Vocabulary (Intermediate)" PDF'i (`https://learning-korean.com/DL/topik-2662.pdf`, 34 sayfa, 2.662 kelime) **yalnızca PDF'teki İngilizcesiyle**; Türkçe çeviri yok, Claude çevirisi yok. Önceki NIKL listesi ve Claude çevirileri (K18) **tamamen silindi** (`data/zor/`, `data/nikl_hakseupyong_eohwi.txt`), çünkü kalanların anlamı Claude çevirisiydi.
- **K19 PDF ayıklama**: Metin PDFKit ile alındı. PDF'in metin katmanında "세" hecesi hiç yok (fontta kayıp): 세금 → "금", 자세히 → "자히" gibi 23 kelime bozuk çıkıyordu. Sayfalar görüntüye çevrilip macOS Vision ile OCR yapıldı; her kelime OCR'la karşılaştırıldı. OCR'daki yazılış, metin katmanındakine yalnız "세" eklenmiş hâliyse düzeltildi (23); diğer farkların hepsi OCR hatası (metin katmanı doğru). Başka kayıp hece yok. İngilizce sütunu da OCR'la karşılaştırıldı: anlamca fark yok. Sıra (가나다) ve çift kontrolü temiz.
- 2334 취업: PDF'te İngilizcesi boş (görüntüden doğrulandı) → alınmadı. Sonuç **2.661 kelime** (`data/topik2662.tsv`: no, Korece, İngilizce; git'e girmez; şifreli kitap paketinde). Kitapta da olan kelimeler çıkarılmadı (kullanıcı "hepsini" dedi).
- Ekranda: kaynak satırı "TOPIK II · kelime listesi (learning-korean.com), no. N"; anlam yalnız listenin İngilizcesi, "çeviri" işareti yok. Listede olmayan eski zor kelime yanlışları Yanlışlarım'dan temizlenir.
- Testler güncellendi, hepsi **geçti**.

## Düzeltme: zor kelime pürüzleri; sıfırdan kurulum için eski veri kodu kaldırıldı (tamam)

- **Yazma sorusu** yalnız düz Korece kelimede: "~회" ve kitaptaki işaretli girişler ("N년", "드시다(먹다/마시다)", "이/가 있다" … 24 kelime) artık yazdırılmaz, yalnız çoktan seçmeli sorulur.
- **Şık türü**: Çeldirici aynı türden seçilir: "to …" (fiil/sıfat), "being …" (zor listedeki -적 sözcükleri, 64 kelime), diğerleri. Eş anlam süzgecinde "being" de atılır. Test: 40 oturumda uygunsuz çeldirici 0.
- **Sıfırdan kurulum** (kullanıcı kararı: geçmiş silinip yeniden kurulacak): eski kayıt temizleyicileri (dinleme/dikte/eski zor yanlışları), dikte soru tipi kalıntısı, IndexedDB'deki boş `mp3` deposu kaldırıldı. Kitap paketinde `zor` artık zorunlu (2.661, sayı denetimi `Veri` ve `paket_uret`'te). Yedek biçimi aynı.
- Testler hepsi **geçti**. Yayın JS 82,6 KB.

## Düzeltme: "Animasyonu tekrar oynat"ta alt yazılar üst üste biniyordu (tamam)

- **Hata** (kullanıcı gördü): Tekrar oynatma, animasyonu yeniden başlatmak için satır içi `animation`'ı sıfırlıyordu; alt yazıların gecikmesi (`animation-delay: 1.2s / 2.4s`) da satır içinde olduğundan siliniyor, üç yazı aynı anda görünüyordu. Görsel katmanların gecikmesi CSS'te olduğu için onlar bozulmuyordu.
- **Düzeltme**: Yazı gecikmeleri CSS'e (`.aciklama-adim span:nth-child(…)`) taşındı. `animasyon_test`: alt yazılar ilk oynatmada ve tekrar oynatmada sırayla (1000 0100 0010 0001).
- Ayrıca geçmiş zaman örneğinde ek adı "-아/어어요" yazıyordu → "-았/었어요" (짓다 → 지었어요). Dar ekran (320 px, A+) yazılarda taşma yok.

## Değişiklik: Karışık tamamen rastgele (zor kelimeler dahil), sayaç sadeleşti (tamam)

- **Karışık**: Gramer, kelime, zor kelime ve diyalogdan; her soru için tür rastgele (dördü eşit şans), o türden rastgele öğe. Sabit sıra (eski 7'lik desen) ve "önce görülmeyenler" Karışık'ta yok; diğer kategorilerde aynen. Vadesi gelen yanlışlar ve karıştırılan gramer ikizi aynen. Test: 30 grupta dört tür de 140+ kez, 30 grupta 30 farklı sıra.
- **Sayaç**: Karışık kartında yok. Diğerlerinde "kaç farklı öğe yapıldı / toplam": 10 soru → 10, sonra 20 daha → 30 (aynı öğe tekrar gelirse bir kez). Hepsi yapılınca sessizce 0'dan başlar; "N. tur" yazısı ve Tekrar ekranının altındaki sayaç açıklaması kaldırıldı.
- Testler hepsi **geçti**.

## Temizlik (tamam)

- Kullanılmayanlar silindi: `A.katTur` dışa açımı, sayaçtaki tur numarası (`tur[kat].n`), günlükteki boş eski alan (artık `[zaman, anahtar, doğru]`; yeni kurulumdan beri), eski yazma alanından kalan `.sayac b.uyari`, kullanılmayan `.ses` ve `--kopru`, MP3/PDF'ten söz eden eski yorum. Tarama: tek geçen fonksiyon yok; kalan "kullanılmıyor" görünenler test kancaları ya da dinamik sınıflar (`vk1`, `isaret`).
- Hızlı kontrol: tüm testler ve tüm ekranlar (sayfa hatası yok) **geçti**. Yayın JS 82,3 KB.
