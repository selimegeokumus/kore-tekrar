// Çekim motoru kitap testleri (bilgi paketi bölüm 0.3). Hepsi geçmeli.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const M = require('../js/motor.js');
const oku = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));

let hata = 0, a = 0, b = 0, ku = 0;
for (const r of oku('cekim_tablolari.json')) {
  if (r.hatali) continue;
  a++;
  if (!M.tabloDogru(r)) { hata++; console.log('TABLO ✗', r.kitap, r.unite, r.gramer, '|', r.sol, '+', r.ek, '→', r.sonuc, ' motor:', M.tablo(r.sol, r.ek, r.gramer).join(' / ')); }
}
for (const r of oku('gramer_ornekleri.json')) {
  if (!r.sozluk_bicimi) continue;
  b++; if (r.kurala_uymaz) ku++;
  const s = M.bul(r.sozluk_bicimi, r.hedef);
  if (!s) { hata++; console.log('ÖRNEK ✗', r.kitap, r.unite, r.gramer, '|', r.sozluk_bicimi, '→', r.hedef, r.kurala_uymaz ? '(kurala_uymaz)' : ''); }
}
console.log(`Kitap tablosu: ${a} satır · gramer_ornekleri (sozluk_bicimi dolu): ${b} etiket (${ku} kurala_uymaz) · hata: ${hata}`);
if (hata) { console.log('BAŞARISIZ'); process.exit(1); } else console.log('HEPSİ GEÇTİ');
