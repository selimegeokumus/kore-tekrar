// data/ klasöründen kitap_paketi.json üretir (bilgi paketi bölüm 9).
// Paket telifli kitap verisi içerir: .gitignore'da, depoya girmez.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const oku = f => JSON.parse(readFileSync(join(kok, 'data', f), 'utf8'));

// RFC 4180 CSV (tırnaklı alanlar, alan içi virgül)
function csv(metin) {
  const satirlar = []; let alan = '', satir = [], tirnak = false;
  for (let i = 0; i < metin.length; i++) {
    const c = metin[i];
    if (tirnak) {
      if (c === '"' && metin[i + 1] === '"') { alan += '"'; i++; }
      else if (c === '"') tirnak = false;
      else alan += c;
    } else if (c === '"') tirnak = true;
    else if (c === ',') { satir.push(alan); alan = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && metin[i + 1] === '\n') i++;
      satir.push(alan); alan = '';
      if (satir.length > 1 || satir[0] !== '') satirlar.push(satir);
      satir = [];
    } else alan += c;
  }
  if (alan !== '' || satir.length) { satir.push(alan); satirlar.push(satir); }
  const [bas, ...gov] = satirlar;
  return gov.map(s => Object.fromEntries(bas.map((b, i) => [b, s[i] === undefined ? '' : s[i]])));
}

const kelimeler = [];
for (const f of ['vk1_kelimeler.csv', 'vk2_kelimeler.csv']) {
  for (const r of csv(readFileSync(join(kok, 'data', f), 'utf8'))) {
    if (!r.korece || !r.kitap) throw new Error(f + ': eksik satır ' + JSON.stringify(r));
    kelimeler.push({
      kitap: r.kitap, ko: r.korece, en: r.ingilizce_kitaptan,
      sayfa: r.sayfa.split(';').map(Number), unite: r.unite.split(';'),
      ilk: r.ilk_unite, tr: r.turkce, ck: r.ceviri_kontrol === '1'
    });
  }
}

// Zor kelimeler (TOPIK I–II): Ulusal Kore Dili Enstitüsü (NIKL) "한국어 학습용 어휘 목록" (2003), A (1. aşama) ve B (2. aşama);
// kitabın dizininde ve Hangul bölümünde olanlar çıkarıldı. Korece listeden aynen; İngilizce ve Türkçe anlam Claude çevirisi.
const nikl = {};
for (const l of readFileSync(join(kok, 'data', 'nikl_hakseupyong_eohwi.txt'), 'utf8').split(/\r?\n/).slice(2)) {
  const [, w, , , g] = l.split('\t'); if (!w) continue;
  const k = w.replace(/\d+$/, ''); if (g === 'A' || (g === 'B' && nikl[k] !== 'A')) nikl[k] = g;
}
const hangulKo = new Set(oku('hangul.json').kelimeler.map(h => h.ko));
const zor = [], zorGor = new Set();
for (const f of readdirSync(join(kok, 'data', 'zor')).filter(f => f.endsWith('.tsv')).sort()) {
  for (const l of readFileSync(join(kok, 'data', 'zor', f), 'utf8').split('\n')) {
    if (!l) continue;
    const [ko, en, tr, fazla] = l.split('\t');
    if (!ko || !en || !tr || fazla !== undefined) throw new Error('zor/' + f + ': bozuk satır ' + l);
    if (!nikl[ko]) throw new Error('zor/' + f + ': NIKL listesinde A/B olarak yok: ' + ko);
    if (zorGor.has(ko)) throw new Error('zor: iki kez ' + ko);
    zorGor.add(ko);
    if (hangulKo.has(ko) || kelimeler.some(w => w.ko.replace(/\s/g, '') === ko)) continue;
    zor.push({ ko, en, tr, s: nikl[ko] });
  }
}

const paket = {
  tur: 'kore-tekrar-kitap-paketi', v: 1,
  uretim: new Date().toISOString(),
  uniteler: oku('gramer_uniteler.json'),
  cumleler: oku('kitap_cumleleri.json'),
  ornekler: oku('gramer_ornekleri.json'),
  cekim: oku('cekim_tablolari.json'),
  ipuclari: oku('gramer_ipuclari.json'),
  hangul: oku('hangul.json'),
  kelimeler, zor
};
// Günün eki için cümle çevirileri (kitap vermiyor; Claude'un çevirisi, uygulamada "çeviri" işaretli)
const trYol = new URL('../data/cumle_tr.json', import.meta.url);
if (existsSync(trYol)) { const tr = JSON.parse(readFileSync(trYol, 'utf8')); paket.cumleler.forEach(c => { if (tr[c.id]) c.tr = tr[c.id]; }); }
paket.sayilar = {
  uniteler: paket.uniteler.length,
  gramer: paket.uniteler.reduce((t, u) => t + u.gramer.length, 0),
  cumleler: paket.cumleler.length, ornekler: paket.ornekler.length,
  cekim: paket.cekim.length, ipuclari: paket.ipuclari.length,
  kelimeler: kelimeler.length, hangulKelime: paket.hangul.kelimeler.length,
  hangulOkunus: paket.hangul.okunus.length, zor: zor.length
};
const bek = { uniteler: 30, gramer: 81, cumleler: 1150, ornekler: 682, cekim: 203, ipuclari: 6, kelimeler: 1126, hangulKelime: 113, hangulOkunus: 50 };
if (zor.length < 1900) throw new Error('Zor kelime sayısı beklenenden az: ' + zor.length);
for (const k in bek) if (paket.sayilar[k] !== bek[k]) throw new Error(`Sayı tutmuyor: ${k} ${paket.sayilar[k]} ≠ ${bek[k]}`);
writeFileSync(join(kok, 'kitap_paketi.json'), JSON.stringify(paket));
console.log('kitap_paketi.json yazıldı', paket.sayilar);
