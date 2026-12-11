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
