# Kore Tekrar: TOPIK II 3. seviye için Vitamin Korean 1–2 tekrar uygulaması

Bu klasör, Claude Code'da yapılacak ücretsiz web uygulamasının **tek kaynağıdır**: içerik, öğretim yöntemi, tasarım, uyumluluk ve yapım sırası.
Kullanıcı: Vitamin Korean 1 (A1) ve 2'yi (A2) bitirmiş, TOPIK II'den 3. seviye (B1, 300 üzerinden 120+) hedefleyen, Türkçe konuşan bir öğrenci. Cihazlar: iPhone 11 ve ana ekran tuşlu eski bir iPad (modeli bilinmiyor).

---

## 0. Kesin kurallar (her şeyden önce gelir)

1. **Uygulamada görünen her Korece metin `data/` dosyalarından gelir ve kaynağını (kitap + sayfa) taşır.** Claude Code yeni Korece cümle, örnek, diyalog, soru metni veya kelime **üretmez**. Kaynağı olmayan içerik gösterilmez.
2. **Sorular veriden mekanik olarak üretilir**: kitap cümlesi + doğrulanmış hedef ifade (`gramer_ornekleri.json`) → boşluk; kitaptaki (sözlük biçimi → çekimli biçim) çiftleri → çekim sorusu; kitap diyaloğu → sıralama sorusu. Soru metni uydurmak yok.
3. **Çekim motoru kitapla test edilir**: İki test kaynağı var: (a) `cekim_tablolari.json`'daki kitabın kendi çekim tabloları (`sol + ek → sonuc`, 203 satır; `hatali: true` olan kitap dizgi hataları hariç), (b) `gramer_ornekleri.json`'da `sozluk_bicimi` dolu olan her etiket. Motor bunların **hepsini** doğru üretmeden çekim alıştırması açılmaz. Kitabın kuralına uymayan bir biçim üretirse alıştırmada kullanılmaz. `kurala_uymaz: true` etiketler kitabın gösterdiği istisnalardır (믿어요, 씻어야, 웃는, 붓고…): motor bunları da doğru üretmeli.
4. **Çeviri dürüstlüğü**: Kitap anlamları İngilizce verir (`ingilizce_kitaptan`, `en_kitaptan`). Bunlar asıl kaynaktır. Kelimelerin Türkçesi kelime dosyalarındaki `turkce` sütununda; `ceviri_kontrol: 1` = kitapta yok, kitabın İngilizcesinden çevrildi. Türkçenin yanında küçük "çeviri" işareti durur, kitabın İngilizcesi hep bir dokunuşla görünür. **Cümlelere Türkçe çeviri eklenmez**: cümlede kitabın kendi İngilizcesi gösterilir (dinleme metinlerinde kitap İngilizce vermediği için çeviri yok). Gramer kartlarındaki Türkçe açıklamalar kitabın açıklamasının (sayfa numarasıyla) özetidir; `gramer_ipuclari.json` ve `hangul.json`'daki Türkçe de `ceviri_kontrol` işaretli.
5. **Kitap dışı içerik varsayılan olarak kapalı.** "B1 köprü" modülü yalnızca resmî bir kaynaktan veri eklenince açılır (bölüm 3). Tahmini liste yok.
6. **TOPIK soruları uydurulmaz.** Deneme sınavı resmî geçmiş sınavlarla (topik.go.kr, ücretsiz PDF + MP3) yapılır; uygulama zamanlayıcı, cevap kâğıdı ve puanlayıcıdır. Cevap anahtarı resmî PDF'ten girilir.
7. **Dürüst ölçüm.** Uygulama "tahmini TOPIK puanı" uydurmaz. Gösterilen sayılar gerçektir: ünite hâkimiyeti (son denemelerdeki doğru oranı) ve resmî deneme sınavından alınan gerçek puan.
8. **Telif**: Kitap metinleri ve sesleri Darakwon'a ait. Herkese açık depoya/siteye konmaz (bölüm 9).
9. Bir şeyden emin olunamıyorsa: gösterme, işaretle, kullanıcıya sor.
10. **Yanlış örnekler asla doğru cevap olmaz.** `soruda_kullanma: true` olan satırlar (kitabın dizgi hatası olan cümle, Tip kutularındaki (×) örnekler) hiçbir soruda kullanılmaz. `tur: "tip_yanlis"` satırları yalnızca gramer kartında, "Kitabın yanlış örneği (×)" etiketiyle, üstü çizili gösterilir.
11. **Kapsam: A1–A2'nin tamamı.** İki kitabın 30 ünitesindeki her gramer, her gramer sayfası örneği, her diyalog, her dinleme metni, Hangul bölümü ve dizindeki her kelime uygulamada yer alır. "Önizleme / ilk sürüm / sonra eklenir" yok.

---

## 1A. Bir öğrenci bir dil çalışma uygulamasından ne ister?

Çıkış noktası: insanlar uygulamayı bırakır çünkü (a) açınca ne yapacaklarını bilmezler, (b) çalıştıkları hissi olur ama öğrenmezler, (c) içeriğe güvenmezler, (d) ilerlemeleri kaybolur veya görünmez. Bu uygulama bunların her birine bir cevap verir:

| İhtiyaç | Uygulamadaki karşılığı |
|---|---|
| Açınca ne yapacağımı bileyim | Bugün ekranında tek büyük **Başla** butonu: ~15 dakikalık, hazır karışık oturum. Karar yorgunluğu yok. |
| Kısa, bölünebilir oturumlar | Oturum 20 sorudan oluşur, her cevap anında kaydedilir; yarıda bırakılınca kaldığı yerden devam. |
| Gerçekten öğreneyim, oyalanmayayım | Önce hatırlamaya zorlayan sorular, aralıklı tekrar, karışık sıra, yazarak üretme (bölüm 1B). |
| İçeriğe güveneyim | Her cümlenin altında küçük kaynak satırı: "VK2 · 4-2 · s. 266". Uydurma yok (bölüm 0). |
| Neden yanlış yaptığımı anlayayım | Yanlışta: doğrusu + kitabın kuralı Türkçe + kitap sayfası + karıştırılan ikiz gramer bağlantısı. |
| İlerlememi göreyim, kaybetmeyeyim | Otomatik kayıt, haftalık çalışma şeridi, ünite hâkimiyeti, resmî deneme puanları; yedek al/yükle. |
| Doğru telaffuzu duyayım | Kitabın kendi MP3'leri (Darakwon ücretsiz veriyor); tek cümle dikte için iOS'un Korece sesi, "bilgisayar sesi" etiketiyle. |
| Sınava hazırlandığımı bileyim | Soru biçimleri TOPIK'e benzer (boşluk, sıralama, dinleme); resmî geçmiş sınavla süreli deneme. |
| Çocuksu olmasın ama keyifli olsun | Puan/rozet/can yok. Keyif; temiz tasarım, kitabın karakterleri, mühür anı ve görünür ilerlemeden gelir. |

## 1B. Uygulama nasıl öğretir (öğrenme bilimi → özellik)

1. **Hatırlayarak öğrenme (retrieval practice)**: Okumak yerine hatırlamaya çalışmak kalıcılığı artırır. Her ekran önce soru sorar; çeviri, cevap ve kural ancak deneme yapıldıktan sonra (veya "Bilmiyorum"a basınca) açılır.
2. **Aralıklı tekrar (spacing)**: Her öğe (kelime, gramer, cümle) kendi takvimiyle döner. Leitner kutuları: 1 → 2 → 4 → 7 → 15 → 30 gün. Yanlış → kutu 1 (ertesi gün). Oturumdaki her yanlış öğe aynı oturumun sonunda bir kez daha sorulur.
3. **Karıştırma (interleaving)**: Günlük oturum tek bir üniteden değil, farklı ünitelerden ve özellikle **birbirine karıştırılan gramerlerden** soru getirir (bölüm 2B). TOPIK'in istediği şey ayırt etmektir: 에 mi 에서 mi, -아서 mı -니까 mı.
4. **Üretim tanımadan güçlüdür**: Gramer ve çekim cevapları **yazdırılır**. Çoktan seçmeli yalnızca TOPIK biçimine alışmak ve "ayırt et" soruları için.
5. **Üç basamak (hâkimiyet)**: Her gramer için tanı (doğru biçimi seç) → tamamla (kitap cümlesinde boşluğu yaz) → üret (sözlük biçiminden çekimi yaz). Bir basamakta 3 doğru üst üste → bir sonraki basamak.
6. **Anında ve açıklayıcı geri bildirim**: Cevaptan hemen sonra doğrusu, kısa kural ve kitap sayfası. Suçlamayan dil.
7. **Görsel + sözel (dual coding)**: Düzensiz fiillerde hecenin harflerine ayrılıp değişmesi animasyonla gösterilir (bölüm 6). Kural görülerek öğrenilir.
8. **Bağlam**: Örnekler kitabın diyaloglarından, konuşmacı adlarıyla (제인, 민호…). Tanıdık karakterler hatırlamayı kolaylaştırır.
9. **Zorluğu kullanıcı değil veri ayarlar**: Doğru oranı %90'ın üstündeyse yeni ünite/biçim eklenir; %70'in altındaysa yeni öğe gelmez, tekrar artar.
10. **Kısa ve düzenli > uzun ve seyrek**: Günlük hedef süre ayarlanabilir (10/15/20 dk), haftalık şeritte görünür. Kaçırılan gün cezalandırılmaz (seri kırma baskısı yok).

---

## 1. Sınav bilgileri

### TOPIK II, PBT (kâğıt sınav)
| Bölüm | Süre | Soru | Puan |
|---|---|---|---|
| 1. oturum: Dinleme (듣기) | 60 dk | 50 çoktan seçmeli | 100 |
| 1. oturum: Yazma (쓰기) | 50 dk | 4 yazılı soru (51–54) | 100 |
| 2. oturum: Okuma (읽기) | 70 dk | 50 çoktan seçmeli | 100 |
| **Toplam** | 180 dk | 104 | **300** |

Seviye eşikleri (PBT): **3급 = 120–149**, 4급 = 150–189, 5급 = 190–229, 6급 = 230–300. 119 ve altında sertifika verilmez.

### TOPIK II, IBT (bilgisayar sınavı)
Dinleme 30 soru (35 dk), Okuma 30 soru (40 dk), Yazma 3 soru (50 dk), toplam 600 puan. IBT puan aralıkları PBT'den farklıdır, PBT tablosuyla karşılaştırılmamalı.

### Yazma bölümü (PBT)
| No | Tür | Puan | Ne isteniyor |
|---|---|---|---|
| 51 | Pratik metinde (duyuru, mesaj, e-posta) 2 boşluk | 10 | Bağlama uyan cümle, **resmî üslup (-ㅂ니다/습니다)** |
| 52 | Açıklayıcı paragrafta 2 boşluk | 10 | Yazı dili **-다/-ㄴ다/-는다** |
| 53 | Grafik/tablo yorumlama | 30 | 200–300 karakter, -다 üslubu |
| 54 | Fikir yazısı | 50 | 600–700 karakter, giriş-gelişme-sonuç |

Gerçek bir puanlama anahtarından örnek (60. TOPIK, soru 51): 3. seviye düzeyindeki boşluklarda **-다고 하다 (dolaylı anlatım)** ve **-아/어야 하다** bekleniyor, resmî üslup da şart. -아/어야 하다 kitapta var (VK2 1-2); -다고 하다 yok, köprü modülünde öncelikli.

### 120 puana gerçekçi yol (öneri, resmî değil)
- Dinleme ≈ 45, Okuma ≈ 45, Yazma ≈ 30 (51+52'den ~15, 53'ten ~10–15, 54'e kısa ama düzgün bir deneme).
- Dinleme ve okumada ilk ~20 soru en kolay kısım, puanın çoğu buradan gelir.
- 51–52'yi boş bırakmamak en ucuz puan.

### Dürüst not: A1–A2 tekrarı 3. seviyeye yeter mi?
VK1–2 A1–A2 kapsar; 3. seviye (B1) bunun üstünde gramer ve okuma hızı ister. Bu uygulama temeli sağlamlaştırır, tek başına 3. seviyeyi garanti etmez. Eksik kalan kısım için iki gerçek kaynak: (1) **Vitamin Korean 3 (B1)**: aynı veri yöntemiyle eklenebilir (köprü modülü, bölüm 3), (2) **resmî geçmiş TOPIK II sınavları**: Sınav sekmesinde süreli çözülür. Önerilen denge: günlük oturum + haftada bir resmî sınavın bir bölümü.

### 2027 tarihleri (geçici, topik.go.kr'de henüz onaylanmadı)
Yurtdışında yapılabilen PBT turları: 111. (10/11 Nisan), 112. (15/16 Mayıs), 113. (3/4 Temmuz), 114. (16/17 Ekim), 115. (14 Kasım). Her ülke hepsini yapmaz; Türkiye için Kore İstanbul Başkonsolosluğu / Ankara Büyükelçiliği duyuruları takip edilmeli. Kayıt dönemi kısa olur ve sınavdan aylar önce açılır.
Kore Eğitim Bakanlığı, Haziran 2027'ye kadar yeni bir sınav çerçevesi hazırlanacağını açıkladı; 2027 sınavları mevcut formatta.

---

## 2. Kitap kapsamı (kitapların 교재 구성표 sayfasından)

Her ünitede 3 gramer var. ① / ② işaretli yapılar kitapta iki ayrı anlamla iki kez öğretiliyor; uygulamada ayrı kart olsunlar.

### Vitamin Korean 1 (A1)
| Ünite | Başlık | İşlev | Gramer |
|---|---|---|---|
| 1-1 | 한글을 배워요 ① | Tek ünlü/ünsüz, hece yapısı | — |
| 1-2 | 한글을 배워요 ② | Sert/aspirasyonlu ünsüz, çift ünlü | — |
| 1-3 | 한글을 배워요 ③ | 받침, çift 받침, 연음 | — |
| 2-1 | 만나서 반갑습니다 | Selamlaşma, isim söyleme | -ㅂ니다/습니다, -ㅂ니까?/습니까? · 이/가 · 입니다/입니까? |
| 2-2 | 저는 제인입니다 | Kendini tanıtma | 어느 · 은/는 · 이/가 아닙니다 |
| 2-3 | 이 사람은 누구예요? | Aileyi tanıtma | 이에요/예요 · 이/가 아니에요 · -(으)세요 ① (saygılı şimdiki zaman) |
| 3-1 | 몇 시에 일어나요? | Saat söyleme | 을/를 · 에 ① (zaman) · -아요/어요 |
| 3-2 | 오늘은 몇 월 며칠이에요? | Tarih, gün | 부터 ~까지 · 무슨 · -지 않다 |
| 3-3 | 주말에 무엇을 했어요? | Geçmişi anlatma | -고 · -(으)ㄴ 후에 · -았어요/었어요 |
| 4-1 | 가방 안에 책과 공책이 있어요 | Konum | 이/가 있다/없다 · 에 ② (bulunma yeri) · 와/과 |
| 4-2 | 도서관에서 공부를 해요 | Bir yerde yapılan eylem | 에서 · -기 전에 · 안 |
| 4-3 | 오른쪽으로 가세요 | Yön tarifi | 에 가다/오다 · (으)로 (yön) · -(으)세요 ② (kibar rica) |
| 5-1 | 산책을 할 거예요 | Gelecek | ㅂ 불규칙 · -아서/어서 (sebep) · -(으)ㄹ 거예요 |
| 5-2 | 영화를 보려고 해요 | Gelecek planı | -(으)려고 해요 · -지만 · ㄷ 불규칙 |
| 5-3 | 여행을 가고 싶어요 | Gelecek dileği | 동안/-는 동안 · -(으)면 · -고 싶다 |

### Vitamin Korean 2 (A2)
| Ünite | Başlık | İşlev | Gramer |
|---|---|---|---|
| 1-1 | 학교에서 명동까지 지하철로 얼마나 걸려요? | Yol sorma | (으)로 (araç) · 에서 ~까지 · 이/가 걸리다 |
| 1-2 | 인사동에 가려면 몇 번 버스를 타야 해요? | Yol sorma | -아/어야 하다 · -(으)려면 · -(으)니까 |
| 1-3 | 육교를 지나서 우체국 앞에서 세워 주세요 | Taksi | ㄹ 불규칙 · -아/어 주세요 · -아서/어서 (sıra) |
| 2-1 | 점심에 무엇을 먹을까요? | Deneyim, öneri | -아/어 보다 · -ㅂ시다/읍시다 · -(으)ㄹ까요? |
| 2-2 | 기숙사에서 요리해도 돼요? | Kurallar, yasaklar | -아/어도 되다 · -(으)ㄹ 때 · -지 마세요 |
| 2-3 | 저는 수영을 할 수 있어요 | Telefonla randevu, yetenek | -(으)ㄹ 수 있다/없다 · 못 · -기 때문에 |
| 3-1 | 옷을 사러 가요 | Amaç | ㅎ 불규칙 · -(으)ㄴ (sıfat) · -(으)러 가다/오다 |
| 3-2 | 조금 작은 것 같아요 | Karşılaştırma, tahmin | 보다 · -(으)ㄴ/는/(으)ㄹ 것 같다 · 에게 |
| 3-3 | 더 컸으면 좋겠어요 | Fikir belirtme | -(으)ㄴ/는데 ① (zıtlık) · -았/었으면 좋겠다 · ㅅ 불규칙 |
| 4-1 | 감기가 더 심해졌어요 | Hastane, belirtiler | ㅡ 불규칙 · -아/어지다 · -(으)면 안 되다 |
| 4-2 | 뉴욕으로 소포를 보내려고 하는데 얼마나 걸려요? | Postane | -(으)ㄴ/는데 ② (arka plan) · -(으)ㄴ/는/(으)ㄹ (fiil sıfat-fiili) · 르 불규칙 |
| 4-3 | 10만 원만 환전할게요 | Banka, döviz, hesap açma | -아/어 드릴까요? · 만 · -(으)ㄹ게요 |
| 5-1 | 경주에 간 적이 있어요? | Geçmiş deneyim | -거나 · -(으)ㄴ 적이 있다/없다 · -(으)ㄴ 지 ~이/가 되다 |
| 5-2 | 음악을 들으면서 운동을 하고 있어요 | Şu an yapılan, öneri | -고 있다 · -(으)면서 · -(으)ㄹ래요? |
| 5-3 | 모르는 것이 있으면 언제든지 물어보세요 | Tahmin | -고 나서 · -게 · -겠어요 |

Kelime konuları ve her gramerin Türkçe açıklaması `data/gramer_uniteler.json` içinde.

### İki kitapta öğretilen düzensiz fiiller (çekim motoru için)
| Tür | Kitap | Kitabın tablosu | İstisna / not (kitaptan) |
|---|---|---|---|
| ㅂ | VK1 5-1 | 돕다 → 도와요, 덥다 → 더워요 | 입다, 씹다, 잡다, 접다, 집다, 좁다 düzenli |
| ㄷ | VK1 5-2 | 묻다 → 물었어요, 듣다 → 들은 후에 | 받다, 믿다, 얻다, 닫다 düzenli |
| ㄹ | VK2 1-3 | 살다 → 살아요, 사니까, 삽니다, 사세요, 살 거예요, 살려면 | |
| ㅎ | VK2 3-1 | 빨갛다 → 빨개요, 이렇다 → 이러면 | 좋다 düzenli |
| ㅅ | VK2 3-3 | 낫다 → 나아요, 붓다 → 부으니까 | 웃다, 씻다 düzenli (kitabın örnek cümleleri); ünsüzle başlayan ekte ㅅ kalır: 붓고 |
| ㅡ | VK2 4-1 | 아프다 → 아픕니다, 아파요, 아파서 | |
| 르 | VK2 4-2 | 빠르다 → 빠릅니다, 빠르니까, 빠를 거예요, 빨라요, 빨라서 | Ünsüzle başlayan ekte değişmez: 부르고 |

Tablo kitabın çekim tablolarından (`cekim_tablolari.json`) ve gramer sayfalarındaki istisna listelerinden alındı. Tabloda olmayan bir istisna motora eklenmez.

---

## 2B. Kitabın birbirinden ayırdığı gramerler (karıştırma setleri)

Bu setlerin hepsi kitabın kendi gramerleridir; ayırt et sorularında yalnızca bunlar karşılaştırılır. Ayrım sütunu yalnızca kitabın 한국어 문법 설명 sayfalarındaki tanımlardan alındı. Çeldirici, yalnızca aynı setten ve kitabın tanımına göre o cümlede **yanlış** olduğu açık olan biçimden seçilir. Emin olunamayan durumda o set için çoktan seçmeli üretilmez, yalnızca yazma sorusu kullanılır.

| Set | Gramerler (kitap · ünite) | Ayrım (kitabın açıklamasına göre) |
|---|---|---|
| Özne/konu | 이/가 (VK1 2-1) ↔ 은/는 (VK1 2-2) | Yeni bilgi/özne ↔ konu, karşılaştırma |
| Yer/zaman | 에 ① (3-1) ↔ 에 ② (4-1) ↔ 에서 (4-2) ↔ 에 가다/오다 (4-3) | Zaman ↔ bulunma yeri ↔ eylemin yeri ↔ hedef |
| Olumsuzluk | 안 (VK1 4-2) ↔ -지 않다 (VK1 3-2) ↔ 못 (VK2 2-3) | Olumsuzluk ("değil"; ikisi birbirinin yerine kullanılabilir, emir/öneride kullanılmaz) ↔ yetenek/imkân yokluğu |
| -(으)세요 | ① saygılı şimdiki (VK1 2-3) ↔ ② kibar rica (VK1 4-3) | Anlatım ↔ istek |
| -아서/어서 | sebep (VK1 5-1) ↔ sıra (VK2 1-3) | Neden ↔ önce-sonra, aynı bağlam |
| Sebep | -아서/어서 (VK1 5-1) ↔ -(으)니까 (VK2 1-2) ↔ -기 때문에 (VK2 2-3) | -아서 ve -기 때문에 emir/öneriyle kullanılmaz; -(으)니까 kullanılır |
| Sıra | -고 (VK1 3-3) ↔ -(으)ㄴ 후에 (VK1 3-3) ↔ -고 나서 (VK2 5-3) | Sıralama ↔ "-dıktan sonra" |
| Öneri | -(으)ㄹ까요? ↔ -ㅂ시다/읍시다 (VK2 2-1) ↔ -(으)ㄹ래요? (VK2 5-2) | Birlikte yapmayı önerme veya fikir sorma ↔ birlikte yapmayı önerme (cevap olarak da) ↔ fikir sorma, hafifçe önerme/rica |
| Gelecek/niyet | -(으)ㄹ 거예요 (VK1 5-1) ↔ -(으)려고 해요 (VK1 5-2) ↔ -(으)ㄹ게요 (VK2 4-3) | Plan ↔ niyet ↔ dinleyene söz |
| -는데 | ① zıtlık (VK2 3-3) ↔ ② arka plan (VK2 4-2) | "ama" ↔ "…yorum da" |
| Tahmin | -(으)ㄴ/는/(으)ㄹ 것 같다 (VK2 3-2) ↔ -겠어요 (VK2 5-3) | Kitap ikisini de "tahmin" diye tanımlıyor, aralarında ayrım vermiyor. **Bu set için ayırt et sorusu üretilmez**; yalnızca her biri kendi yazma sorusunda. |
| İzin/yasak | -아/어도 되다 (VK2 2-2) ↔ -(으)면 안 되다 (VK2 4-1) ↔ -지 마세요 (VK2 2-2) | İzin ↔ yasak ↔ rica |
| Deneyim | -아/어 보다 (VK2 2-1) ↔ -(으)ㄴ 적이 있다 (VK2 5-1) | Denemek ↔ deneyimi olmak |
| (으)로 | yön (VK1 4-3) ↔ araç (VK2 1-1) | -e doğru ↔ ile |
| Sıfat-fiil | -(으)ㄴ (sıfat, VK2 3-1) ↔ -(으)ㄴ/는/(으)ㄹ (fiil, VK2 4-2) | Sıfat ↔ fiilin geçmiş/şimdi/gelecek biçimi |
| Düzensizler | ㅂ, ㄷ (VK1) ↔ ㄹ, ㅎ, ㅅ, ㅡ, 르 (VK2) | Her birinin istisnaları ayrı kart (bölüm 2 tablosu) |

## 2C. Soru tipleri (hepsi veriden, hiçbiri uydurma değil)

| Tip | Kaynak | Nasıl üretilir | Cevap |
|---|---|---|---|
| Kelime → anlam | `vk*_kelimeler.csv` | Korece göster | "Bildim / Bilemedim" (kendini değerlendirme), sonra anlam açılır |
| Anlam → kelime | aynı | Kitabın İngilizcesi (+ Türkçe varsa) | Korece yazılır; boşluk/noktalama farkı tolere edilir |
| Boşluk yaz | `gramer_ornekleri.json` | Kitap cümlesinde `hedef` boş, `sozluk_bicimi` ipucu | Yazılır; yalnızca `hedef` kabul |
| Çekim yaz | aynı + çekim motoru | `sozluk_bicimi` + gramer | Yazılır |
| Ayırt et | 2B setleri | Kitap cümlesi + aynı setten 2–3 seçenek | Seçilir |
| Diyalog sırala | `kitap_cumleleri.json` | Aynı ünite + aynı bölümdeki ardışık konuşma satırları karıştırılır | Sürükle/dokun ile sırala (TOPIK okuma 13–15'e benzer) |
| Dikte | aynı | Cümle sesli okunur (cihaz sesi) | Yazılır; hece hece karşılaştırılıp farklar gösterilir |
| Dinle ve oku | kitabın MP3'leri | Parça çalınır, metin önce gizli | Metin açılır, cümleye dokununca o satır vurgulanır |
| Harf / okunuş | `hangul.json` | Resimli kelime veya yazılış gösterilir | Kelimeyi seç/yaz; 연음/받침 sorusunda kitabın `[okunuş]`u seçilir |
| Kitap tablosu | `cekim_tablolari.json` | `sol + ek → ?` | Yazılır; yalnızca kitabın `sonuc`u kabul |
| Tip kutusu | `gramer_ipuclari.json` | Kitabın (○) cümlesi gösterilir, gramer boş | Yazılır. (×) cümleler soru olmaz, yalnızca kartta görünür |
| Resmî deneme | topik.go.kr PDF + MP3 | Süreli cevap kâğıdı (1–50 dinleme, 1–50 okuma) | Resmî anahtarla puanlanır; yazma 51–54 için 원고지 alanı |

Korece yazma girişinde iOS Korece klavyesi gerekir; ilk kullanımda klavye ekleme talimatı gösterilsin (Ayarlar → Genel → Klavye → Klavyeler → Korece). Yazılan cevap Unicode NFC'ye çevrilip karşılaştırılsın.

---

## 3. Kitap sonrası köprü (B1): yalnızca resmî kaynaktan

Resmî müfredat: Kore Ulusal Dil Enstitüsü'nün **국제 통용 한국어 표준 교육과정** (Uluslararası Standart Korece Müfredatı). 3. seviye için **67 gramer maddesi** tanımlar. Tam liste 2017 tarihli 4. aşama raporunun (《국제 통용 한국어 표준 교육과정 적용 연구》, 김중섭 외) ekindedir; internette açık bir sayfada bulunamadı.
- Bu modül **varsayılan olarak kapalı**. Şu iki kaynaktan biri `data/kopru.json` olarak eklenince açılır: (a) resmî rapordaki 3. seviye listesi, (b) serinin devamı **Vitamin Korean 3 (B1)**: aynı yöntemle (içindekiler, gramer açıklamaları, dinleme metinleri) çıkarılır.
- Kaynağı belli olan tek nokta: gerçek bir TOPIK puanlama anahtarında (60. sınav, soru 51) 3. seviye için -다고 하다 (dolaylı anlatım) ve resmî üslup bekleniyor.

## 4. TOPIK II soru tipleri (bilgi)

Yaklaşık dağılım; resmî geçmiş sınavlardan doğrulanmalı. Okuma: 1–2 boşluğa gramer, 3–4 eş anlamlı gramer, 5–8 metin ne hakkında, 9–12 içerikle uyuşan, 13–15 sıralama, 16 ve sonrası boşluk/ana fikir/uzun metin. Dinleme: 1–3 resim/grafik, 4–8 sonraki cevap, 9–12 sonraki eylem, 13 ve sonrası içerik/ana fikir. Yazma: 51–52 boşluk (resmî üslup ve -다 üslubu), 53 grafik (200–300 karakter), 54 fikir yazısı (600–700 karakter).

---

## 5. Ekranlar (az sayfa: 3 sekme + Ayarlar)

Alt sekmeler: **Bugün · Kitap · Sınav**. Ayarlar sağ üstte dişli ikonu. Telefonda tek sütun; iPad yatayda iki sütun (solda liste, sağda içerik).

**Bugün**
- Günün eki: 원고지 karelerinde, bir gramer + kitaptan bir örnek cümle (her 6 saatte bir değişir). Dokununca o gramer kartı açılır.
- **Başla** butonu: ~15 dk, 20 soru (bölüm 1B'ye göre karışık). Yarıda kalmışsa "Devam et (12/20)".
- Haftalık şerit: 7 kare, çalışılan günler dolu. Sınava kalan gün.
- Bitince özet: "8 kelime pekişti, 2 gramer zorlandı: -아서 ↔ -니까. Yarın tekrar gelecekler." Gerçek sayılar.

**Oturum** (tam ekran, sekmesiz): Üstte ilerleme çizgisi, ortada tek soru kartı, altta tek ana buton ("Kontrol et" → "Sonraki"). Kapatma her zaman mümkün, ilerleme kaydedilir.

**Kitap**: VK1 / VK2 geçişi → bölümler → üniteler (Korece başlık, ünite kodu, 3 gramer, hâkimiyet). VK1'in başında **Hangul** (1-1 ~ 1-3): harf grupları, resimli kelimeler, okunuş tabloları; Hangul'u bilen kullanıcı için "biliyorum, atla" seçeneği. Ünite sayfası:
- Gramer kartları: kitap kuralı (Türkçe özet + "VK2 s. 270"), bağlanma kuralı, çekim animasyonu, kitaptan örnek cümleler (kaynaklı, İngilizce/Türkçe dokununca), karıştırma seti bağlantısı.
- Kitabın çekim tablosu (`cekim_tablolari.json`), Tip kutusu varsa (○ ve × örnekleriyle), ünitenin diyaloğu (konuşmacılı, satır satır İngilizcesi gizli).
- Kelimeler (o ünitenin dizin kelimeleri), dinleme metni (MP3 varsa çalar), "Bu üniteyi çalış" (yalnızca bu üniteden 10 soru).

**Sınav**: Resmî deneme (PDF açılır, uygulama süre + cevap kâğıdı), yazma alanı (원고지 görünümlü, karakter sayacı, 51–54 hedef aralıkları), sonuç geçmişi (gerçek puanlar, bölüm bölüm).

**Ayarlar**: Sınav tarihi, günlük süre, metin boyutu, kitap paketini yükle (bölüm 9), MP3'leri yükle, Türkçe çevirileri göster, yedek al/yükle, "Hata bildir" geçmişi, verileri sıfırla (onaylı).

## 5A. Kaydetme
- Her cevap/ayar sonrası otomatik kayıt: ilerleme `localStorage` (sürümlü JSON `{ v: 1, ... }`); kitap paketi ve MP3'ler **IndexedDB**'de. Destekleniyorsa `navigator.storage.persist()` istenir.
- Uygulama hep **ana ekrandaki simgeden** açılmalı (iOS'ta verisi Safari sekmesinden ayrı ve 7 günlük silme kuralından muaf). İlk açılışta tek satırla söylenir.
- **Yedek al / yükle**: JSON'u panoya kopyala + paylaşım menüsü (`navigator.share` varsa); yükle = yapıştır, doğrula, birleştir. iPhone ↔ iPad aktarımı böyle (AirDrop/Notlar).
- İsteğe bağlı: Firebase ücretsiz plan + 6 haneli eşleştirme koduyla otomatik senkron (yalnızca ilerleme; kitap metni buluta gitmez).

## 5B. Hata bildir
- Her kart ve sorunun köşesinde küçük bayrak ikonu: **Hata bildir**. Kullanıcı "Korece yanlış / çeviri yanlış / soru hatalı / diğer" seçer, isterse not yazar.
- Bildirim cihazda saklanır ve o öğe kullanıcı onaylayana kadar sorulardan çıkarılır. Ayarlar'da liste; "Dışa aktar" ile metin olarak kopyalanır (Claude Code'a verilip veri dosyası düzeltilir).
- Çeviri bildirimleri en sık beklenen hata türü (`ceviri_kontrol` işaretli satırlar).

## 5C. Yazma alıştırması (51–54'e hazırlık, dürüst geri bildirim)
- Uygulama yazıyı **puanlamaz** ve "doğru/yanlış" demez; yapay puanlama yok.
- Mekanik ve doğru olan kontroller yapılır: karakter sayacı (boşluk dahil, TOPIK sayımı), hedef aralık (53: 200–300, 54: 600–700), üslup kontrolü (cümle sonları -다/-ㄴ다/-는다 mı, -요 ile biten cümle var mı: 52–54'te uyarı), kitapta öğrenilen bağlaçların listesi (그리고, 그래서, 그런데, 하지만…) ve hangilerinin kullanıldığı.
- 51–52 için: kitap cümlelerinden **resmî üsluba çevirme** alıştırması yok (kitap bu çiftleri vermiyor); bunun yerine kitabın -ㅂ니다/습니다 örnekleri (VK1 2-1, 2-2) ve -아/어야 하다 örnekleri tekrar edilir.
- Gerçek değerlendirme için resmî geçmiş sınavların örnek cevapları (topik.go.kr) yan yana açılabilir.
---

## 6. Animasyon (az, amaçlı, öğretici)

Kural: Animasyon ya **bir şey öğretir** ya da **bir sonucu gösterir**. Dekorasyon için animasyon yok. Hepsi CSS veya Web Animations API ile; `prefers-reduced-motion` açıkken anında geçiş.

| Animasyon | Ne zaman | Ne öğretir/gösterir | Süre |
|---|---|---|---|
| **Hece ayrışması** | Gramer kartı ve yanlış çekim sonrası | 듣 → ㄷ+ㅡ+ㄷ → son ㄷ, ㄹ olur → 들 + 으 + 면서. Hangul'u Unicode ile harflerine ayırıp yeniden birleştirir. Düzensizlerin hepsi için. | 4 adım × 1,2 sn, **bir kez** oynar, son adım ekranda kalır; "Tekrar oynat" butonu. Döngü yok. |
| 원고지'ye düşen hece | Yazarken | Her hece kendi karesine oturur; hecenin bir blok olduğunu hissettirir | 120 ms |
| **Mühür** "참 잘했어요" | Doğru cevap | Kore okulunun öğretmen mührü: sonuç | 450 ms, yaylı |
| Doğrusu altta belirir | Yanlış cevap | Yazılan solda kalır, doğru hece hece altına yerleşir; farklı heceler turuncu altı çizili. Sallanma yok (suçlayıcı). | 300 ms |
| Kart çevirme | Kelime kartı | Soru ↔ cevap | 350 ms |
| Şerit karesi dolar | Oturum sonu | Bugünün emeği görünür | 500 ms |
| Ekran geçişi | Sekmeler | Yalnızca 120 ms solma | 120 ms |

Performans: yalnızca `transform` ve `opacity` canlandırılır; bulanıklık/filtre canlandırılmaz (eski iPad'de takılır).

## 7. Renk sistemi (renk teorisiyle)

**Yaklaşım**: Renkler algısal olarak eşit bir uzayda (OKLCH) seçildi ve hex'e çevrildi (Safari 15'te `oklch()` CSS'i yok; uygulamada **yalnızca hex** kullanılır).
- **60 / 30 / 10**: %60 kâğıt (zemin), %30 mürekkep (metin, gezinme, ana buton), %10 vurgu (kitap işaretleri, mühür). Vurgular küçük alanlarda kalır ki dikkat çeksin.
- **Kitap renkleri eşit ağırlıkta**: VK1 (menekşe, ton 300°) ve VK2 (yeşil, 140°) aynı açıklık ve doygunlukta (L 0,56, C 0,12): biri diğerinden "önemli" görünmez. Renk çemberinde neredeyse karşıt (160° fark) oldukları için en kolay ayırt edilen ikili. Kaynağı kitapların kendi renkleri (VK1 lavanta başlıklar, VK2 yeşil başlıklar).
- **Mürekkep saf siyah değil**: çivit (ton 275°) ve kâğıtla aynı ton ailesi; uzun okumada saf siyah/beyazın sert parlamasını azaltırken 13,9:1 kontrast korur. Karanlık zemin de aynı tonda (saf siyah değil; OLED'de yazı kenarı titremesini azaltır).
- **Doğru = kırmızı mühür, yanlış = turuncu**: Kore okulunda kırmızı mühür övgüdür; kırmızı bu uygulamada **yalnızca** mühürde ve zayıf ünite yüzdesinde kullanılır. Yanlış cevap kırmızı değil turuncu altı çizgiyle gösterilir: kaygı değil dikkat. Doğru/yanlış **asla yalnızca renkle** anlatılmaz (mühür şekli + yazı; yanlışta "Doğrusu:" metni).
- **Renk körlüğü**: Döteranopi ve protanopi simülasyonunda VK1↔VK2 ayrımı yeterli (OKLab ΔE 0,18–0,21). Mühür kırmızısı ile VK2 yeşili döteranopide yaklaşıyor (0,04), bu yüzden ikisi hiçbir zaman aynı bilgiyi ayırt etmek için yan yana kullanılmaz.

| Token | Açık | Koyu | Kullanım | Kontrast (açık / koyu) |
|---|---|---|---|---|
| kagit | `#ffffff` | `#141728` | Zemin | |
| yuzey | `#ffffff` | `#1c2035` | Kart/sayfa üstü alan | |
| murekkep | `#232953` | `#e8ebf6` | Metin, ana buton | 13,9 / 14,9 |
| soluk | `#5b6180` | `#a9b0cb` | İkincil metin, kaynak satırı | 6,1 / 8,3 |
| cizgi | `#dfe0ef` | `#2f3147` | Ayraçlar (süs) | |
| kutu | `#8281a9` | `#6e6d94` | 원고지 kareleri, giriş kutuları | 3,7 / 3,6 (≥3) |
| vk1 | `#8062b0` | `#b59be6` | VK1 çizgi/işaret | 4,9 / 7,4 |
| vk2 | `#4b853e` | `#81bd74` | VK2 çizgi/işaret | 4,5 / 8,0 |
| vk1-zemin | `#f1eaff` | `#322843` | VK1 etiket zemini (yazı mürekkep) | 11,9 / 11,6 |
| vk2-zemin | `#e3f5df` | `#20341b` | VK2 etiket zemini | 12,2 / 11,3 |
| kopru | `#f4cd4b` | `#f4cd4b` | Köprü modülü (yazı her zaman `#232953`) | 9,0 |
| muhur | `#c93029` | `#f66e60` | Yalnızca mühür ve zayıf yüzde | 5,3 / 6,2 |
| dikkat | `#c8741d` | `#f2a359` | Yanlış cevap altı çizgisi (metin değil) | 3,5 / 8,6 (≥3) |
| dikkat-zemin | `#ffeed6` | `#402811` | Yanlış cevap kutusu zemini | 12,2 / 11,5 |

## 8. Okunabilirlik

- **Korece daha büyük**: Hangul glifleri karmaşık; Korece gövde metni **18px**, Türkçe 16–17px. Korece satır aralığı **1,7**, Türkçe 1,55.
- **Font**: Ekran okuması için Korece ve Türkçe gövde **Pretendard** (gotik/sans; küçük boyda en okunur), yedek Apple SD Gothic Neo. **Hahmlet** (명조) yalnızca 26px üstü: 원고지 kareleri ve ünite başlıkları. Fontlar yerel dosya olarak pakete eklenir (internetsiz çalışsın), `font-display: swap`.
- **Satır bölme**: Korece metinde `word-break: keep-all` (boşluktan böl), `overflow-wrap: anywhere` yedek. Satır uzunluğu en fazla ~34 Hangul / ~65 Latin karakter.
- **Vurgu renkle değil biçimle**: Cümlede hedef ifade kalın + alt çizgi; renk ek olarak.
- **Romanizasyon yok**: TOPIK'te yok; Hangul okumayı geciktirir.
- **Çeviri gizli başlar** (hatırlama ilkesi), dokununca açılır; kitap İngilizcesi ve Türkçe ayrı satırlarda.
- **Metin boyutu**: `html { font: -apple-system-body; }` ile iOS'un yazı boyutu ayarına uyulur; tüm ölçüler `rem`. Ayrıca uygulama içi A−/A+ (3 kademe).
- Sayılar `font-variant-numeric: tabular-nums`. Dokunma hedefleri ≥ 44px; giriş alanları ≥ 16px (iOS'un otomatik yakınlaştırmasını önler).
- Boş ve hata durumları ne yapılacağını söyler: "Bugün tekrar edecek kart yok. Kitap'tan yeni bir ünite aç."

## 8A. Arayüz dili (Türkçe)
Kısa, eylem odaklı, cümle düzeninde. Buton ne yapıyorsa onu söyler ve akış boyunca aynı kalır ("Kontrol et" → "Sonraki"; "Yedek al" → "Yedek kopyalandı"). Yanlışta suçlamayan dil: "Doğrusu: 들으면서. ㄷ düzensiz: ünlüden önce ㄷ, ㄹ olur. (VK1 s. 271)". Emoji yok; ikonlar tek aileden (Lucide SVG, 2px, 24px), ikon-yalnız butonlarda `aria-label`.

---

## 9. Telif, yayın ve kitap paketi

- **Kod** herkese açık bir GitHub deposunda durabilir ve GitHub Pages'te ücretsiz yayınlanır (ücretsiz GitHub'da Pages yalnızca herkese açık depolarla çalışır).
- **Kitap verisi depoya konmaz.** `data/` klasörü (kelime dizinleri, kitap cümleleri, gramer örnekleri) ve MP3'ler `.gitignore`'da. Uygulama ilk açılışta "Kitap paketini yükle" ister: `kitap_paketi.json` (Claude Code `data/`'dan üretir) Dosyalar/AirDrop ile cihaza gönderilir, uygulama bir kez okuyup IndexedDB'ye yazar. Paket yokken uygulama yalnızca Ayarlar ve talimat ekranını gösterir.
- MP3'ler Darakwon'un sitesinden ücretsiz indirilir; Ayarlar → "MP3'leri yükle" ile cihaza eklenir, dosya adlarından üniteye eşlenir (eşleşmeyen dosya kullanıcıya sorulur, tahmin edilmez).
- Bu yapı hem ücretsiz hem kitabın içeriğini herkese açık bir siteye koymadan kişisel kullanımı sağlar.

## 10. Uyumluluk (iPhone 11 + eski iPad)

iPad modeli bilinmediği için taban **Safari 15** (iPadOS 15'te kalan en eski tuşlu iPad'ler dahil).
- **Kullanma**: CSS iç içe yazım, `:has()`, `@container`, `color-mix()`, `light-dark()`, `oklch()`, `dvh/svh/lvh`, `<dialog>`, `structuredClone`, `Array.prototype.at`, `Object.hasOwn`, View Transitions, `text-wrap: balance`. Hepsi Safari 15.0'da yok ya da daha yeni.
- **Kullan**: düz CSS değişkenleri, flex/grid ve `gap`, `aspect-ratio`, `@media (prefers-color-scheme / prefers-reduced-motion)`, ES2019 JavaScript, Service Worker, IndexedDB, Web Animations API, `-webkit-backdrop-filter` (gerekirse, canlandırmadan).
- **Yükseklik**: `100vh` yerine `height: 100%` zinciri; `viewport-fit=cover` + `env(safe-area-inset-*)`.
- **Ses**: Oynatma yalnızca dokunuşla başlar. `speechSynthesis` için `ko-KR` sesi yoksa "Bu cihazda Korece ses yok: Ayarlar → Erişilebilirlik → Seslendirilen İçerik → Sesler → Korece" yönergesi.
- **Hafiflik**: Çerçeve/framework yok, toplam JS < 100 KB, DOM küçük; eski iPad'in A9/A10 işlemcisinde akıcı olmalı.
- **Test**: Claude Code Mac'te Playwright **WebKit** ile 375×667, 414×896 (iPhone 11) ve 768×1024 / 1024×768 (iPad) boyutlarında, açık/koyu ve azaltılmış hareket modlarında ekran görüntüsü alıp kontrol etsin. Mümkünse gerçek cihazda Safari'nin Web Inspector'ı (Mac'e kabloyla) ile denensin.

---

## 11. Veri dosyaları

| Dosya | İçerik | Kaynak |
|---|---|---|
| `data/gramer_uniteler.json` | 30 ünite, 81 gramer: yapı, Türkçe anlam, ünite işlevi, kelime konuları | Kitapların 교재 구성표 ve 한국어 문법 설명 sayfaları |
| `data/vk1_kelimeler.csv`, `data/vk2_kelimeler.csv` | 526 + 600 kelime: Korece, kitabın İngilizcesi, sayfa, ünite, `turkce`, `ceviri_kontrol` | Kitapların 색인 (dizin) sayfaları, elle aktarıldı, OCR ile çapraz kontrol edildi. Türkçe: kitabın İngilizcesinden çeviri. |
| `data/kitap_cumleleri.json` | 1150 satır. `tur`: `ornek` (27 dersin 81 gramer sayfasındaki tüm örnekler, `gramer` alanlı), `diyalog` (27 dersin 대화 sayfası, konuşmacılı), `tip_dogru` / `tip_yanlis` (Tip kutuları); `tur` alanı olmayanlar: 듣기 대본 (dinleme metinleri), ünite başlıkları, 쓰기 cevapları, 연습 보기 | Kitap sayfaları tek tek okunarak aktarıldı; her satırda sayfa |
| `data/gramer_ornekleri.json` | 682 doğrulanmış etiket: gramer → kitap cümlesi + `hedef` (+ varsa `sozluk_bicimi`, `kurala_uymaz`) | Her hedefin cümlede birebir geçtiği programla doğrulandı. Her gramerde en az 4 etiket. `kaynak: "gramer sayfası"` olanların sözlük biçimi yalnızca düzensizlerde dolu. Bir cümlede hedef iki kez geçiyorsa (먹을래요? … 먹을래요?) iki geçiş de boşluk olur. |
| `data/cekim_tablolari.json` | 203 kitap çekim tablosu satırı: `sol + ek → sonuc`, gramer, sayfa | Gramer sayfalarının üst tablosu. `hatali: true` = kitap dizgi hatası, testte kullanılmaz. |
| `data/gramer_ipuclari.json` | 6 Tip kutusu: Türkçe özet, kitabın İngilizcesi, doğru/yanlış örnek kimlikleri | -아서 ↔ -니까, -고 ↔ -아서, 만 ↔ 밖에, -ㄹ게요 ↔ -ㄹ 거예요, -거나 ↔ (이)나, -아 본 적 |
| `data/hangul.json` | VK1 1. bölüm: harf grupları, 113 resimli kelime (İngilizce + Türkçe), 50 okunuş çifti (받침, 겹받침, 연음), ㅇ/ㅎ 받침 ipucu | VK1 s. 16–57 |

Notlar: Kitap, ünite 3-2'nin başlığını bir yerde "오늘은", dinleme metninde "오늘이" diye yazıyor; ikisi de kitaptaki gibi saklandı. Kitaptaki dizgi hataları ve İngilizce tutarsızlıkları satırların `not` alanında açıklandı (ör. VK1 s. 132 "4월 21일" / "April 4th", VK1 s. 234 "한 달" / "one year", VK2 s. 97 bozuk cümle → `soruda_kullanma`). `*` işaretli kitap örnekleri (주무세요, 드세요, 말씀하세요) özel saygı fiilleri olarak notlu.

## 12. Yapım sırası (Claude Code)

Tek teslim: **tam uygulama**. Aşağıdaki adımlar yalnızca iş sırasıdır; hiçbiri ayrı bir "sürüm" değildir ve uygulama hepsi bitmeden "hazır" sayılmaz. Her adımın sonunda: bölüm 0 kontrolü, `.claude/skills/ui-ux-pro-max` Pre-Delivery Checklist, bölüm 10'daki WebKit ekran görüntüleri.
1. İskelet, kitap paketi üretimi ve yükleme (ilk açılış ekranı), otomatik kayıt, yedek al/yükle.
2. **Kitap** sekmesi: Hangul bölümü (harf grupları, resimli kelimeler, okunuş tabloları), 27 ders × (3 gramer kartı + kitabın çekim tablosu + gramer sayfası örnekleri + Tip kutusu + diyalog + dinleme metni + kelimeler), 정리 üniteleri.
3. Çekim motoru + kitap testleri (bölüm 0/3, hepsi geçmeli) + hece ayrışma animasyonu.
4. **Bugün** + oturum motoru (aralıklı tekrar, karıştırma, üç basamak) + bölüm 2C'deki **bütün** soru tipleri + mühür + hata bildir.
5. **Sınav** sekmesi (resmî deneme cevap kâğıdı, zamanlayıcı, puanlama, 원고지 yazma alanı ve 5C kontrolleri) + MP3 yükleme, dinleme metni senkronu, dikte.
6. Ana ekrana ekleme, Service Worker (internetsiz), GitHub Pages yayını (kitap verisi hariç), iPad iki sütun düzeni.
7. Son kontrol: `data/`'daki her satırın uygulamada bir yerde göründüğünü sayan bir test (kapsam testi: 30 ünite, 81 gramer, 1150 cümle, 1.126 kelime, Hangul). Sayı tutmazsa teslim yok.
8. (İsteğe bağlı) Firebase ücretsiz senkron; köprü modülü (resmî kaynak veya VK3 eklenirse).

**Claude Code'a başlangıç komutu (kopyala-yapıştır)**
> Bu klasördeki TOPIK_proje_bilgi_paketi.md dosyasını baştan sona oku; bölüm 0'daki kesin kurallar her şeyden önce gelir. data/ klasörü, tasarim/tasarim_ornegi.html ve .claude/skills/ui-ux-pro-max skill'i de projenin parçası. Bölüm 12'deki sırayla, tam kapsamla (önizleme sürümü yok), saf HTML/CSS/JS ile, Safari 15 uyumlu, internetsiz çalışan ücretsiz bir web uygulaması yap. Tasarımı tasarım örneğindeki CSS'e ve bölüm 6–8'e birebir uydur. Hiçbir Korece metin üretme; her şey data/ dosyalarından ve kaynak etiketiyle gelsin. Kitap verisini git'e ekleme. Her adımın sonunda dur, Playwright WebKit ile ekran görüntülerini kontrol et ve bana nasıl deneyeceğimi anlat.

---

## 13. UI/UX Pro Max skill'i
`.claude/skills/ui-ux-pro-max/` (nextlevelbuilder/ui-ux-pro-max-skill, MIT). Tasarım bölüm 6–8'de belirlendi; skill'in otomatik `--design-system` önerisi (çocuk uygulaması tarzı, Korece desteklemeyen fontlar) **kullanılmasın**. Skill kontrol listesi olarak kullanılsın: `references/quick-reference.md` §1–§3 ve `references/pro-rules.md` Pre-Delivery Checklist. Web'e özel: iOS Safari `navigator.vibrate` desteklemez; sabit alt sekme içeriği örtmesin.

## 14. Kaynaklar
- TOPIK resmî sitesi ve geçmiş sınavlar: https://www.topik.go.kr
- Darakwon (kitapların MP3 dosyaları): https://www.darakwon.co.kr
- Kore Ulusal Dil Enstitüsü öğrenici sözlüğü (Türkçe karşılıklı): https://krdict.korean.go.kr
- Uluslararası standart müfredat (국제 통용 한국어 표준 교육과정) tanıtımı: https://www.korean.go.kr/nkview/nklife/2018_2/28_0203.pdf
- 2027 TOPIK takvimi (geçici): https://www.topikguide.com/topik-test-schedule/
