// İşlev testleri (WebKit): paket yükleme, kalıcılık, yedek al/yükle, oturum, sınav.
import { webkit } from 'playwright';
import { sunucu } from './sunucu.mjs';
const PAKET = new URL('../kitap_paketi.json', import.meta.url).pathname;
const bekle = ms => new Promise(r => setTimeout(r, ms));
let hata = 0;
function dogru(kosul, ad) { console.log((kosul ? '✓ ' : '✗ ') + ad); if (!kosul) hata++; }

const S = await sunucu();
const tarayici = await webkit.launch();
const bag = await tarayici.newContext({ viewport: { width: 414, height: 896 }, locale: 'tr-TR' });
const s = await bag.newPage();
const sayfaHata = [];
s.on('pageerror', e => sayfaHata.push(e.message));
s.on('dialog', d => d.accept());

// 1. İlk açılış ve paket
await s.goto(S.url);
dogru(await s.isVisible('text=Kitap paketi gerekli'), 'paket yokken ilk açılış ekranı');
dogru(await s.isHidden('nav.sekme'), 'paket yokken sekmeler gizli');
await s.setInputFiles('input[data-d=paket]', PAKET);
await s.waitForSelector('nav.sekme:not([hidden])');
dogru(true, 'paket yüklendi, sekmeler açıldı');
await s.reload(); await bekle(500);
dogru(await s.isVisible('nav.sekme'), 'yeniden açınca paket IndexedDB\'den okundu');

// 2. Otomatik kayıt
await s.goto(S.url + '#/ayarlar'); await bekle(300);
await s.fill('input[data-d=sinavTarihi]', '2027-05-15');
await s.dispatchEvent('input[data-d=sinavTarihi]', 'change');
await s.selectOption('select[data-d=gunluk]', '20');
await s.click('[data-a=boyut][data-v="2"]');
await s.reload(); await bekle(400);
dogru(await s.inputValue('input[data-d=sinavTarihi]') === '2027-05-15', 'sınav tarihi kalıcı');
dogru(await s.inputValue('select[data-d=gunluk]') === '20', 'günlük süre kalıcı');
dogru(await s.getAttribute('[data-a=boyut][data-v="2"]', 'aria-pressed') === 'true', 'metin boyutu kalıcı');

// 3. Yedek al / yükle (birleştirme)
const yedek = await s.evaluate(() => Depo.yedekMetni());
dogru(JSON.parse(yedek).tur === 'kore-tekrar-yedek', 'yedek metni üretildi');
dogru(!/"cumleler"|"kelimeler"/.test(yedek), 'yedekte kitap metni yok');
const y = JSON.parse(yedek);
y.veri.srs['w:test'] = { k: 3, d: 1, n: 2, s: Date.now() };
y.veri.log.push([Date.now(), 'w:test', 'VK1 2-1', 1]);
await s.click('[data-a=yedekYukleAc]');
await s.fill('#yedek-metin', 'bozuk metin');
await s.click('[data-a=yedekYukle]');
dogru(/Yüklenemedi/.test(await s.textContent('#yedek-durum')), 'bozuk yedek reddedildi');
await s.fill('#yedek-metin', JSON.stringify(y));
await s.click('[data-a=yedekYukle]'); await bekle(300);
const birles = await s.evaluate(() => [!!Depo.D.srs['w:test'], Depo.D.ayar.sinavTarihi]);
dogru(birles[0] && birles[1] === '2027-05-15', 'yedek birleştirildi, mevcut ayar korundu');

// 4. Çekim motoru uygulama içinde de kitap testlerini geçiyor
const motor = await s.evaluate(() => [Veri.motorTamam, Veri.motorHata.length, Veri.P.ornekler.filter(l => l.sozluk_bicimi && l.yol).length, Veri.P.cekim.filter(t => t.ok).length]);
dogru(motor[0] && motor[1] === 0 && motor[2] === 186 && motor[3] === 201, `uygulama içi motor: 186/186 etiket, 201/201 tablo (${motor.join(', ')})`);

export { s, S, tarayici, bekle, dogru };
if (process.argv[1].endsWith('islev_test.mjs')) {
  const ek = process.env.EK ? await import(process.env.EK) : null;
  if (ek && ek.default) await ek.default({ s, S, bekle, dogru });
  dogru(sayfaHata.length === 0, 'sayfa hatası yok' + (sayfaHata.length ? ': ' + sayfaHata.join(' | ') : ''));
  await tarayici.close(); S.kapat();
  console.log(hata ? `BAŞARISIZ (${hata})` : 'HEPSİ GEÇTİ');
  process.exit(hata ? 1 : 0);
}
