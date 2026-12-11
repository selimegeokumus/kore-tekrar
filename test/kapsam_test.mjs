// Kapsam testi (bilgi paketi bölüm 12.7): data/'daki her satır uygulamada bir yerde görünüyor mu?
// Uygulamayı WebKit'te açar, bütün üniteleri, sekmeleri ve gramer kartlarını gezer, gizli metinleri açar,
// ekranda görünen öğelerin data-k / data-l / data-c anahtarlarını toplar ve data/ ile karşılaştırır.
import { webkit } from 'playwright';
import { readFileSync } from 'node:fs';
import { sunucu } from './sunucu.mjs';
const P = JSON.parse(readFileSync(new URL('../kitap_paketi.json', import.meta.url)));
const oku = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url)));
const csvSatir = f => readFileSync(new URL('../data/' + f, import.meta.url), 'utf8').trim().split('\n').length - 1;

// Beklenen anahtarlar doğrudan data/ dosyalarından (paketten bağımsız sayım)
const bek = {
  u: oku('gramer_uniteler.json').map(u => 'u:' + u.kitap + ' ' + u.unite),
  g: oku('gramer_uniteler.json').flatMap(u => u.gramer.map((g, i) => 'g:' + u.kitap + ' ' + u.unite + ' ' + i)),
  c: oku('kitap_cumleleri.json').map(c => 'c:' + c.id),
  l: oku('gramer_ornekleri.json').map((x, i) => 'l:' + i),
  t: oku('cekim_tablolari.json').map((x, i) => 't:' + i),
  i: oku('gramer_ipuclari.json').map((x, i) => 'i:' + i),
  w: Array.from({ length: csvSatir('vk1_kelimeler.csv') + csvSatir('vk2_kelimeler.csv') }, (x, i) => 'w:' + i),
  hk: oku('hangul.json').kelimeler.map((x, i) => 'hk:' + i),
  ho: oku('hangul.json').okunus.map((x, i) => 'ho:' + i),
  hh: Object.entries(oku('hangul.json').harfler).flatMap(([u, l]) => l.map((x, i) => 'hh:' + u + ':' + i)),
  hi: oku('hangul.json').ipucu.map((x, i) => 'hi:' + i),
  hn: oku('hangul.json').notlar.map((x, i) => 'hn:' + i)
};
const S = await sunucu();
const tarayici = await webkit.launch();
const s = await (await tarayici.newContext({ viewport: { width: 414, height: 896 } })).newPage();
const hatalar = []; s.on('pageerror', e => hatalar.push(e.message));
await s.goto(S.url); await s.setInputFiles('input[data-d=paket]', new URL('../kitap_paketi.json', import.meta.url).pathname);
await s.waitForSelector('nav.sekme:not([hidden])');
const gorulen = new Set();
async function topla() {
  await s.evaluate(() => {
    document.querySelectorAll('[data-a=goster][aria-expanded=false]').forEach(b => b.click());
    document.querySelectorAll('[data-a=hepsiEn][aria-expanded=false]').forEach(b => b.click());
  });
  const k = await s.evaluate(() => {
    const out = [];
    document.querySelectorAll('[data-k],[data-l],[data-c]').forEach(e => {
      const r = e.getBoundingClientRect(), gorunur = r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
      if (!gorunur) return;
      if (e.dataset.k) out.push(e.dataset.k);
      if (e.dataset.c) out.push('c:' + e.dataset.c);
      if (e.dataset.l) e.dataset.l.split(' ').forEach(x => out.push('l:' + x));
    });
    return out;
  });
  k.forEach(x => gorulen.add(x));
}
const uniteler = await s.evaluate(() => Veri.hepsi.map(u => [u.kitap, u.unite, u.hangul, u.ozet, u.g.length]));
for (const [kitap, unite, hangul, ozet, ng] of uniteler) {
  const sek = hangul ? ['harfler', 'kelimeler', 'okunus'] : ozet ? ['dinleme', 'kelimeler'] : ['diyalog', 'kelimeler', 'dinleme'];
  for (const x of sek) { await s.goto(`${S.url}#/u/${kitap}/${unite}/${x}`); await s.waitForTimeout(60); await topla(); }
  for (let i = 0; i < ng; i++) { await s.goto(`${S.url}#/u/${kitap}/${unite}/gramer/${i}`); await s.waitForTimeout(60); await topla(); }
}
// Kelimeler: uygulama anahtarı w:<paket sırası>; paket sırası = vk1 + vk2 CSV sırası
let hata = 0;
for (const [tur, liste] of Object.entries(bek)) {
  const eksik = liste.filter(x => !gorulen.has(x));
  const ok = eksik.length === 0;
  if (!ok) hata++;
  console.log(`${ok ? '✓' : '✗'} ${tur.padEnd(2)} ${liste.length - eksik.length} / ${liste.length}` + (ok ? '' : '  eksik: ' + eksik.slice(0, 12).join(', ')));
}
const ozet = `30 ünite: ${bek.u.filter(x => gorulen.has(x)).length}, 81 gramer: ${bek.g.filter(x => gorulen.has(x)).length}, 1150 cümle: ${bek.c.filter(x => gorulen.has(x)).length}, 1126 kelime: ${bek.w.filter(x => gorulen.has(x)).length}, Hangul: ${bek.hk.filter(x => gorulen.has(x)).length}/113 kelime + ${bek.ho.filter(x => gorulen.has(x)).length}/50 okunuş`;
console.log(ozet);
if (bek.u.length !== 30 || bek.g.length !== 81 || bek.c.length !== 1150 || bek.w.length !== 1126) { hata++; console.log('✗ data/ sayıları bilgi paketiyle tutmuyor'); }
if (hatalar.length) { hata++; console.log('✗ sayfa hatası:', hatalar.join(' | ')); }
await tarayici.close(); S.kapat();
console.log(hata ? 'KAPSAM TESTİ BAŞARISIZ: teslim yok' : 'KAPSAM TESTİ GEÇTİ');
process.exit(hata ? 1 : 0);
