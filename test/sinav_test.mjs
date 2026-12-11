// Sınav sekmesi: şifreli paket indirme, resmî sınav, puan, Yanlışlarım'a düşen sınav soruları, yazma alanı.
// EK=./sinav_test.mjs node test/islev_test.mjs
import { readFileSync } from 'node:fs';
const kok = new URL('../', import.meta.url).pathname;
const SIFRE = readFileSync(kok + 'paket_sifresi.txt', 'utf8').trim();
const ekran = n => new URL('./ekran/sinav-' + n + '.png', import.meta.url).pathname;
export default async function ({ s, S, bekle, dogru }) {
  await s.goto(S.url + '#/sinav'); await bekle(500);
  dogru(await s.isVisible('#parola'), 'paket yokken şifre formu');
  await s.fill('#parola', 'YANLIS-SIFRE'); await s.click('[data-a=paketIndir]');
  await s.waitForFunction(() => /Şifre yanlış/.test(document.getElementById('paket-durum').textContent), null, { timeout: 60000 });
  dogru(true, 'yanlış şifre reddedildi');
  await s.fill('#parola', SIFRE.toLowerCase()); await s.click('[data-a=paketIndir]');
  await s.waitForSelector('a[href="#/sinav/t/102"]', { timeout: 120000 });
  dogru(await s.evaluate(() => document.querySelectorAll('a[href^="#/sinav/t/"]').length === 12), 'şifreyle indirildi: 12 resmî sınav (küçük harf şifre de kabul)');
  await s.screenshot({ path: ekran('ana'), fullPage: true });
  await s.reload(); await bekle(1500);
  dogru(await s.isVisible('a[href="#/sinav/t/102"]'), 'yeniden açınca paket IndexedDB\'den');
  await s.click('a[href="#/sinav/t/102"]'); await bekle(500);
  await s.click('a[href$="/d"]'); await bekle(800);
  const n = await s.evaluate(() => { const a = document.querySelector('audio'); return [document.querySelectorAll('.ts-soru').length, document.querySelectorAll('.ts-soru img').length, a && a.getAttribute('src')]; });
  dogru(n[0] === 50 && n[1] > 0 && n[2] === 'https://www.topik.go.kr/asset/exam/exam102/mp3/102_2.mp3', `dinleme: 50 soru, ${n[1]} resim, ses resmî siteden`);
  dogru(/^(60|59):\d\d$/.test(await s.textContent('#kalan')), 'zamanlayıcı 60 dk');
  await s.screenshot({ path: ekran('dinleme') });
  const an = await s.evaluate(() => Depo.D.sinav.denemeler.find(x => x.paket === 102).anahtar.d);
  for (let i = 1; i <= 45; i++) await s.click(`[data-a=isaret][data-v="${i}:${i <= 40 ? an[i - 1] : (+an[i - 1] % 4) + 1}"]`);
  dogru((await s.textContent('#isaretli')) === '45', '45 işaret');
  await s.reload(); await bekle(1500);
  dogru(await s.evaluate(() => Object.keys(Depo.D.sinav.denemeler.find(x => x.paket === 102).cevap.d).length === 45), 'yeniden açınca işaretler duruyor');
  await s.click('[data-a=kagitBitir]'); await s.click('[data-a=onayEvet]'); await bekle(600);
  dogru(await s.evaluate(() => Depo.D.sinav.denemeler.find(x => x.paket === 102).puan.d === 80), 'resmî anahtarla puan: 40 doğru × 2 = 80');
  dogru(await s.evaluate(() => document.querySelectorAll('.ts-soru.yanlis').length === 10), '10 soru yanlış/boş gösterildi');
  dogru(await s.evaluate(() => Object.keys(Depo.D.yanlis).filter(k => k.startsWith('ts:102:d:')).length === 10), '5 yanlış + 5 boş Yanlışlarım\'a düştü');
  await s.screenshot({ path: ekran('sonuc') });
  // Yanlışlarım'da sınav sorusu
  await s.goto(S.url + '#/bugun'); await bekle(400);
  dogru(/10 sınav sorusu/.test(await s.textContent('[data-a=kat][data-v=yanlis]')), 'Yanlışlarım kartı: 10 sınav sorusu');
  await s.click('[data-a=kat][data-v=yanlis]'); await bekle(1500);
  const x = await s.evaluate(() => App.oturumSoru());
  dogru(x.tip === 'ts' && await s.isVisible('.secenekler.ts-sec') && await s.isVisible('audio'), 'Yanlışlarım: resmî sınav sorusu, kaydıyla');
  await s.screenshot({ path: ekran('yanlis-soru'), fullPage: true });
  const dg = await s.evaluate(k => App.topikSoru(k).dogru, x.key);
  await s.click(`.secenekler button[data-v="${dg % 4}"]`); await s.click('[data-a=kontrol]'); await bekle(200);
  dogru(await s.evaluate(d => document.querySelectorAll('.secenekler button')[d - 1].classList.contains('dogru-sec'), dg) && !(await s.isVisible('.muhur')), 'yanlış cevapta doğru şık gösterildi');
  await s.click('[data-a=oturumKapat]'); await bekle(300);
  // baştan çöz
  await s.goto(S.url + '#/sinav/t/102'); await bekle(500);
  await s.click('[data-a=yenidenCoz][data-v=d]'); await s.click('[data-a=onayEvet]'); await bekle(300);
  dogru(await s.evaluate(() => { const d = Depo.D.sinav.denemeler.find(x => x.paket === 102); return d.puan.d == null && !Object.keys(d.cevap.d).length; }), 'Baştan çöz: puan ve işaretler sıfırlandı');
  // okuma, süre dolunca kendiliğinden biter
  await s.evaluate(() => { const d = Depo.D.sinav.denemeler.find(x => x.paket === 102); d.bas.o = Date.now() - 70 * 6e4 + 1500; Depo.kaydet(); location.hash = '#/sinav/t/102/o'; }); await bekle(3500);
  dogru(await s.evaluate(() => Depo.D.sinav.denemeler.find(x => x.paket === 102).puan.o === 0 && !Object.keys(Depo.D.yanlis).some(k => k.startsWith('ts:102:o:'))), 'süre dolunca okuma kendiliğinden puanlandı; hiç işaret yoksa Yanlışlarım dolmadı');
  // güvenlik: paketteki zararlı HTML çalışmaz
  const kotu = { tur: 'kore-tekrar-topik-paketi', v: 1, kaynak: 'test', sinavlar: [{ no: 1, ad: 'X', ses: 'javascript:alert(1)', d: { sure: 60, anahtar: '1'.repeat(50), puan: [], ogeler: [{ t: 'q', n: 1, q: '<img src=x onerror="window.kotu=1"><script>window.kotu=1</script>a<br>b', e: '', s: ['<b onclick=1>x</b>', { r: 'javascript:1', a: '' }, '', ''] }] }, o: { sure: 70, anahtar: '1'.repeat(50), puan: [], ogeler: [] } }] };
  await s.evaluate(async p => { await App.topikKoy(p); }, kotu);
  await s.goto(S.url + '#/sinav/t/1/d'); await bekle(600);
  dogru(await s.evaluate(() => !window.kotu && !document.querySelector('audio') && !document.querySelector('.ts-soru script, .ts-soru img[onerror], .ts-sec b, .ts-sec img') && document.querySelector('.ts-q').innerHTML.includes('&lt;script&gt;')), 'zararlı HTML ve ses adresi engellendi');
  // yazma alanı
  await s.goto(S.url + '#/sinav/yazma/53'); await bekle(300);
  await s.fill('#yazi', '저는 학생이에요. 한국어를 공부한다.'); await bekle(100);
  const r = await s.evaluate(() => App.yazmaDenetle(document.getElementById('yazi').value));
  dogru(r.say === 20 && r.yo === 1 && r.da === 1, `yazma: karakter ${r.say} (boşluk dahil), -요 ${r.yo}, -다 ${r.da}`);
  dogru(await s.isVisible('#yazi-sayac .rapor') && await s.evaluate(() => document.querySelectorAll('#yazi-wg .wg span').length === 20 && document.querySelectorAll('#yazi-sayac .baglac li').length >= 3), 'uyarılar, kareli önizleme, kitaptan bağlaçlar');
  await s.screenshot({ path: ekran('yazma'), fullPage: true });
  await s.reload(); await bekle(400);
  dogru((await s.inputValue('#yazi')).includes('공부한다'), 'yazı kalıcı');
}
