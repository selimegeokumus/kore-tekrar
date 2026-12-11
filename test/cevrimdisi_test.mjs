// Yayın derlemesi (dist/) WebKit'te: service worker, internetsiz açılış, manifest, simgeler, kitap verisinin yokluğu.
import { webkit } from 'playwright';
import { existsSync, readdirSync, statSync, readFileSync } from 'node:fs';
import { sunucu } from './sunucu.mjs';
const kok = new URL('../', import.meta.url).pathname;
const PAKET = kok + 'kitap_paketi.json';
const bekle = ms => new Promise(r => setTimeout(r, ms));
let hata = 0;
function dogru(k, ad) { console.log((k ? '✓ ' : '✗ ') + ad); if (!k) hata++; }
dogru(existsSync(kok + 'dist/index.html'), 'dist/ derlendi');
const dosyalar = readdirSync(kok + 'dist', { recursive: true });
dogru(!dosyalar.some(f => /kitap_paketi|topik_paketi|\.json$|\.mp3$|\.csv$|^data/.test(f)) && dosyalar.filter(f => /\.bin$/.test(f)).every(f => readFileSync(kok + 'dist/' + f).toString('latin1', 0, 3) === 'KT1'), 'dist içinde düz kitap verisi yok; paketler şifreli');
const js = dosyalar.filter(f => /\.js$/.test(f)).reduce((t, f) => t + statSync(kok + 'dist/' + f).size, 0);
dogru(js < 100 * 1024, `yayın JS toplamı ${(js / 1024).toFixed(1)} KB < 100 KB`);
const S = await sunucu(0, 'dist');
const t = await webkit.launch();
const b = await t.newContext({ viewport: { width: 375, height: 667 } });
const s = await b.newPage(); const hatalar = []; s.on('pageerror', e => hatalar.push(e.message));
await s.goto(S.url + '#/bugun'); // ana ekran simgesi (manifest start_url) böyle açar
const m = await (await s.request.get(S.url + 'manifest.webmanifest')).json();
dogru(m.display === 'standalone' && m.icons.length === 3, 'manifest: standalone, simgeler');
for (const i of ['ikon/ikon-180.png', 'ikon/ikon-192.png', 'ikon/ikon-512.png']) dogru((await s.request.get(S.url + i)).ok(), i);
dogru((await s.request.get(S.url + 'kitap_paketi.json')).status() === 404, 'sunucuda kitap paketi yok');
// ilk açılış: şifreyle kitap + sınav paketi (dist/paket/*.bin)
await s.fill('#parola', readFileSync(kok + 'paket_sifresi.txt', 'utf8').trim());
await s.click('[data-a=paketIndir]');
await s.waitForSelector('nav.sekme:not([hidden])', { timeout: 120000 });
await s.waitForFunction(() => /Yüklendi/.test((document.getElementById('paket-durum') || {}).textContent || '') || location.hash === '#/bugun', null, { timeout: 120000 });
await bekle(3000);
dogru(await s.evaluate(async () => !!(await Depo.al('kv', 'topik'))), 'ilk açılışta şifreyle kitap ve sınav paketi indirildi');
dogru(await s.evaluate(() => location.hash === '#/bugun' && !document.getElementById('parola') && document.querySelector('h1').textContent === 'Tekrar'), '#/bugun adresiyle açılınca da şifreden sonra Tekrar ekranına geçti');
const sw = await s.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });
dogru(sw, 'service worker etkin');
await bekle(1500);
await s.reload(); await bekle(800);
await b.setOffline(true);
await s.reload(); await bekle(1200);
dogru(await s.isVisible('nav.sekme'), 'internetsiz yeniden açıldı, paket IndexedDB\'den');
await s.goto(S.url + '#/u/VK1/5-1/gramer/0'); await bekle(800);
dogru(await s.evaluate(() => document.fonts.check('16px Pretendard') && !!document.querySelector('.tablo, .sahne')), 'internetsiz gramer kartı ve font');
await s.goto(S.url + '#/sinav'); await bekle(500);
dogru(await s.isVisible('h1:has-text("Sınav")'), 'internetsiz Sınav sekmesi');
dogru(hatalar.length === 0, 'sayfa hatası yok ' + hatalar.join(' | '));
await t.close(); S.kapat();
console.log(hata ? `BAŞARISIZ (${hata})` : 'HEPSİ GEÇTİ'); process.exit(hata ? 1 : 0);
