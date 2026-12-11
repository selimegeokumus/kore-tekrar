// Resmî sınav paketi: EK=./topik_test.mjs node test/islev_test.mjs
import { readFileSync } from 'node:fs';
const TP = new URL('../topik_paketi.json', import.meta.url).pathname;
const ekran = n => new URL('./ekran/topik-' + n + '.png', import.meta.url).pathname;
export default async function ({ s, S, bekle, dogru }) {
  await s.goto(S.url + '#/sinav'); await bekle(400);
  await s.setInputFiles('input[data-d=topikPaket]', { name: 'yanlis.json', mimeType: 'application/json', buffer: Buffer.from('{"tur":"baska"}') }); await bekle(300);
  dogru(/resmî sınav paketi değil/.test(await s.textContent('#topik-durum')), 'yanlış dosya reddedildi');
  await s.setInputFiles('input[data-d=topikPaket]', TP); await s.waitForSelector('a[href="#/sinav/t/102"]', { timeout: 60000 });
  dogru(await s.evaluate(() => document.querySelectorAll('a[href^="#/sinav/t/"]').length === 12), '12 resmî sınav listelendi');
  await s.screenshot({ path: ekran('liste'), fullPage: true });
  await s.reload(); await bekle(1500);
  dogru(await s.isVisible('a[href="#/sinav/t/102"]'), 'yeniden açınca paket IndexedDB\'den');
  // MP3 adından eşleme
  await s.setInputFiles('input[data-d=topikMp3]', [{ name: 'topik-102-dinleme.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from([0xff, 0xfb, 0x90, 0]) }, { name: 'baska.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from([1]) }]); await bekle(600);
  dogru(await s.evaluate(() => { const d = Depo.D.sinav.denemeler.find(x => x.paket === 102); return d && d.dosya.m === 'topik-102-dinleme.mp3'; }), 'MP3 dosya adından 102. sınava eşlendi');
  await s.click('a[href="#/sinav/t/102"]'); await bekle(500);
  const P = JSON.parse(readFileSync(TP, 'utf8')), t = P.sinavlar.find(x => x.no === 102);
  dogru(await s.evaluate(() => !document.querySelector('textarea[data-d=anahtar]')), 'anahtar elle girilmiyor (paketten)');
  await s.click('a[href$="/d"]'); await bekle(800);
  const n = await s.evaluate(() => [document.querySelectorAll('.ts-soru').length, document.querySelectorAll('.ts-soru img').length, !!document.querySelector('audio[data-blob]')]);
  dogru(n[0] === 50 && n[1] > 0 && n[2], `dinleme: 50 soru, ${n[1]} resim, MP3 çalar`);
  await s.screenshot({ path: ekran('dinleme') });
  for (let i = 1; i <= 10; i++) await s.click(`[data-a=isaret][data-v="${i}:${t.d.anahtar[i - 1]}"]`);
  for (let i = 11; i <= 15; i++) await s.click(`[data-a=isaret][data-v="${i}:${(+t.d.anahtar[i - 1] % 4) + 1}"]`);
  dogru((await s.textContent('#isaretli')) === '15', '15 işaret');
  await s.click('[data-a=kagitBitir]'); await s.click('[data-a=onayEvet]'); await bekle(600);
  dogru(await s.evaluate(() => Depo.D.sinav.denemeler.find(x => x.paket === 102).puan.d === 20), 'resmî anahtarla puan: 10 doğru × 2 = 20');
  dogru(await s.evaluate(() => document.querySelectorAll('.ts-soru.yanlis').length === 40), '40 soru yanlış/boş gösterildi');
  await s.screenshot({ path: ekran('sonuc') });
  await s.goto(S.url + '#/sinav/t/60'); await bekle(500); await s.click('a[href$="/o"]'); await bekle(800);
  const o = await s.evaluate(() => [document.querySelectorAll('.ts-soru').length, document.querySelectorAll('.ts-yon').length, /\d/.test(document.querySelector('#kalan').textContent)]);
  dogru(o[0] === 50 && o[1] > 5 && o[2], `okuma (60. sınav): 50 soru, ${o[1]} yönerge, zamanlayıcı`);
  await s.screenshot({ path: ekran('okuma'), fullPage: false });
  // güvenlik: paketteki zararlı HTML çalışmaz
  const kotu = { tur: 'kore-tekrar-topik-paketi', v: 1, kaynak: 'test', sinavlar: [{ no: 1, ad: 'X', d: { sure: 60, anahtar: '1'.repeat(50), puan: [], ogeler: [{ t: 'q', n: 1, q: '<img src=x onerror="window.kotu=1"><script>window.kotu=1</script>a<br>b', e: '', s: ['<b onclick=1>x</b>', { r: 'javascript:1', a: '' }, '', ''] }] }, o: { sure: 70, anahtar: '1'.repeat(50), puan: [], ogeler: [] } }] };
  await s.evaluate(async p => { await Depo.koy('kv', 'topik', p); }, kotu);
  await s.goto(S.url + '#/bugun'); await s.reload(); await bekle(500);
  await s.goto(S.url + '#/sinav/t/1'); await bekle(500); await s.click('a[href$="/d"]'); await bekle(500);
  dogru(await s.evaluate(() => !window.kotu && !document.querySelector('.ts-soru script, .ts-soru img[onerror], .ts-sec b, .ts-sec img') && document.querySelector('.ts-sec span').innerHTML.includes('&lt;b') && document.querySelector('.ts-q').innerHTML.includes('&lt;script&gt;')), 'zararlı HTML metin olarak gösterildi, çalışmadı');
}
