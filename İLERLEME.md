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
