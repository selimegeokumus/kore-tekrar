// Sınav sekmesi: EK=./sinav_test.mjs node test/islev_test.mjs
const ekran = n => new URL('./ekran/sinav-' + n + '.png', import.meta.url).pathname;
export default async function ({ s, S, bekle, dogru }) {
  await s.goto(S.url + '#/sinav'); await bekle(300);
  dogru(await s.isVisible('text=Uygulama TOPIK sorusu uydurmaz'), 'Sınav: resmî sınav açıklaması');
  await s.click('[data-a=denemeEkle]'); await s.fill('#den-ad', '60. TOPIK II'); await s.click('[data-a=denemeKaydet]'); await bekle(300);
  dogru(/#\/sinav\/d\//.test(await s.evaluate(() => location.hash)), 'deneme eklendi');
  // yanlış anahtar reddedilir, doğru anahtar kaydedilir
  await s.fill('#an-d', '1234'); await s.dispatchEvent('#an-d', 'change'); await bekle(100);
  dogru(/Kaydedilmedi/.test(await s.textContent('#an-d-d')), 'eksik anahtar reddedildi');
  const anahtar = '12341234123412341234123412341234123412341234123412';
  await s.fill('#an-d', anahtar.replace(/(\d{5})/g, '$1 ')); await s.dispatchEvent('#an-d', 'change'); await bekle(100);
  dogru(await s.evaluate(a => Depo.D.sinav.denemeler[0].anahtar.d === a, anahtar), 'anahtar kaydedildi');
  // PDF ve MP3 ekle
  await s.setInputFiles('input[data-v=p1]', { name: 'soru1.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') }); await bekle(400);
  dogru(await s.isVisible('a[data-blob$=":p1"]'), 'PDF cihaza kaydedildi, açma bağlantısı var');
  await s.screenshot({ path: ekran('deneme'), fullPage: true });
  await s.click('a[href$="/d"]'); await bekle(300);
  dogru(/^(60|59):\d\d$/.test(await s.textContent('#kalan')), 'zamanlayıcı 60 dk: ' + await s.textContent('#kalan'));
  // 1–30 doğru, 31–40 yanlış, 41–50 boş
  for (let i = 1; i <= 40; i++) { const c = i <= 30 ? +anahtar[i - 1] : (+anahtar[i - 1] % 4) + 1; await s.click(`[data-a=isaret][data-v="${i}:${c}"]`); }
  dogru((await s.textContent('#isaretli')) === '40', '40 / 50 işaretli');
  await s.screenshot({ path: ekran('kagit') });
  await s.reload(); await bekle(500);
  dogru(await s.evaluate(() => Object.keys(Depo.D.sinav.denemeler[0].cevap.d).length === 40), 'yeniden açınca işaretler duruyor');
  await s.evaluate(() => { Depo.D.sinav.denemeler[0].bas.d -= 10 * 6e4; Depo.kaydet(); App.rota(); }); await bekle(1200);
  dogru(/^(50|49):\d\d$/.test(await s.textContent('#kalan')), 'süre başlangıçtan sayılıyor: ' + await s.textContent('#kalan'));
  await s.click('[data-a=kagitBitir]'); await s.click('[data-a=onayEvet]'); await bekle(300);
  dogru(await s.evaluate(() => Depo.D.sinav.denemeler[0].puan.d === 60), 'puan 30 doğru × 2 = 60');
  dogru(await s.evaluate(() => document.querySelectorAll('.kagit div.yanlis').length === 20), '20 satır yanlış/boş işaretli');
  await s.screenshot({ path: ekran('sonuc'), fullPage: true });
  // süre dolunca kendiliğinden biter (okuma)
  await s.evaluate(() => { const d = Depo.D.sinav.denemeler[0]; d.anahtar.o = d.anahtar.d; d.bas.o = Date.now() - 70 * 6e4 + 1500; Depo.kaydet(); location.hash = '#/sinav/d/' + d.id + '/o'; }); await bekle(3000);
  dogru(await s.evaluate(() => Depo.D.sinav.denemeler[0].puan.o === 0), 'süre dolunca okuma kendiliğinden puanlandı (0)');
  await s.goto(S.url + '#/sinav'); await bekle(300);
  dogru(/60 \/ 100/.test(await s.textContent('.hakim')), 'sonuç geçmişinde gerçek puan');
  await s.screenshot({ path: ekran('ana'), fullPage: true });
  // yazma
  await s.goto(S.url + '#/sinav/yazma/53'); await bekle(300);
  await s.fill('#yazi', '저는 학생이에요. 한국어를 공부한다.'); await bekle(100);
  const r = await s.evaluate(() => App.yazmaDenetle(document.getElementById('yazi').value, 53));
  dogru(r.say === 20 && r.yo === 1 && r.da === 1, `sayaç boşluk dahil ${r.say}, -요 ${r.yo}, -다 ${r.da}`);
  dogru(await s.isVisible('#yazi-sayac .rapor'), '-요 uyarısı ve aralık uyarısı');
  dogru(await s.evaluate(() => document.querySelectorAll('#yazi-wg .wg span').length === 20), '원고지 önizleme her karaktere bir kare');
  dogru(await s.evaluate(() => document.querySelectorAll('#yazi-sayac .baglac li').length >= 3), 'kitaptan bağlaç listesi (veriden)');
  await s.screenshot({ path: ekran('yazma'), fullPage: true });
  await s.reload(); await bekle(400);
  dogru((await s.inputValue('#yazi')).includes('공부한다'), 'yazı kalıcı');
  await s.click('[data-a=yazNo][data-v="51"]'); await bekle(300);
  dogru(await s.evaluate(() => document.querySelectorAll('[data-a=uniteCalis]').length >= 2), '51: kitabın -ㅂ니다 ve -아/어야 하다 gramerleri bağlantılı');
  await s.screenshot({ path: ekran('yazma51'), fullPage: true });
  // MP3: kesin adla kendiliğinden eşleme, diğerine kullanıcı seçer
  await s.goto(S.url + '#/sinav/mp3'); await bekle(300);
  const mp3 = Buffer.from([0xff, 0xfb, 0x90, 0x00]);
  await s.setInputFiles('input[data-d=mp3]', [{ name: 'VK1-2-1-diyalog.mp3', mimeType: 'audio/mpeg', buffer: mp3 }, { name: 'Track07.mp3', mimeType: 'audio/mpeg', buffer: mp3 }]); await bekle(500);
  dogru(await s.evaluate(() => Depo.D.mp3['VK1 2-1|' + Veri.CU['VK1 2-1'].filter(c => c.tur === 'diyalog')[0].bolum] === 'VK1-2-1-diyalog.mp3'), 'kesin adlı dosya eşlendi');
  dogru(await s.isVisible('select[data-d=mp3yuva]'), 'eşleşmeyen dosya için seçim istendi (tahmin yok)');
  await s.screenshot({ path: ekran('mp3'), fullPage: true });
  const yuva = await s.evaluate(() => Array.from(document.querySelectorAll('select[data-d=mp3yuva] option')).filter(o => /듣기 1|Dinleme/.test(o.value) || o.value.includes('VK1 2-1|') && !o.disabled)[1].value);
  await s.selectOption('select[data-d=mp3yuva]', yuva); await bekle(500);
  dogru(await s.evaluate(y => Depo.D.mp3[y] === 'Track07.mp3', yuva), 'seçilen yuvaya eşlendi');
  await s.goto(S.url + '#/u/VK1/2-1/diyalog'); await bekle(500);
  dogru(await s.evaluate(() => { const a = document.querySelector('audio'); return !!a && /^blob:/.test(a.src); }), 'diyalog sekmesinde kitabın kaydı çalar');
  // oturumda dinle ve oku
  await s.evaluate(() => { const o = App.mp3Ogeleri()[0]; Depo.D.oturum = { sorular: [{ tip: 'dn', key: o.key, m: o.m }], i: 0, sonuc: [], ts: Date.now(), kapsam: null, tekrar: [] }; location.hash = '#/oturum'; }); await bekle(400);
  dogru(await s.evaluate(() => document.getElementById('dn-metin').hidden), 'dinle ve oku: metin önce gizli');
  await s.click('[data-a=dnSonuc][data-v="1"]'); await bekle(200);
  dogru(await s.evaluate(() => !document.getElementById('dn-metin').hidden && Depo.D.log.slice(-1)[0][1].startsWith('m:')), 'cevap sonrası metin açık, kaydedildi');
  await s.screenshot({ path: ekran('dinle'), fullPage: true });
}
