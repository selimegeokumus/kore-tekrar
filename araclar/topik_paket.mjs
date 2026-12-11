// topik_paketi.json üretir: topik.go.kr'deki 12 resmî TOPIK II geçmiş sınavı (dinleme + okuma).
// Metin, şıklar, resimler ve resmî cevap anahtarı aynen alınır; hiçbir soru üretilmez (bilgi paketi 0.6).
// Kaynak dosyalar sinavlar/ içinde (git'e girmez). Kaynak JS çalıştırılmaz, yalnızca ayrıştırılır.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { ayikla } from './topik_ayikla.mjs';
const kok = new URL('../', import.meta.url).pathname, kay = kok + 'sinavlar/';
const YIL = { 35: 2014, 36: 2014, 37: 2014, 41: 2015, 47: 2016, 52: 2017, 60: 2018, 64: 2019, 83: 2022, 91: 2023, 96: 2024, 102: 2025 };
const SITE = 'https://www.topik.go.kr';
mkdirSync(kay + 'img', { recursive: true });

// Yalnızca kaynakta görülen birkaç etiket korunur; geri kalan her şey metin olarak kaçışlanır.
function temiz(h) {
  if (h == null) return '';
  h = String(h).replace(/&nbsp;?/g, ' ').replace(/&middot;?/g, '·').replace(/&sup2;?/g, '²');
  return h.split(/(<\/?[a-zA-Z][^>]*>)/).map(p => {
    if (!/^<\/?[a-zA-Z]/.test(p)) return p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (/^<\/?br\s*\/?>$/i.test(p)) return "<br>";
    if (/^<div class='question_outline'>$/.test(p)) return '<div class="cerceve">';
    if (/^<div>$/.test(p) || p === '</div>') return p;
    if (/^<u( [^>]*)?>$/i.test(p)) return '<u>';
    if (/^<\/u>$/i.test(p)) return '</u>';
    throw new Error('Beklenmeyen etiket: ' + p);
  }).join('');
}
async function resim(yol) {
  const yer = kay + 'img/' + yol.replace(/\//g, '_');
  if (!existsSync(yer)) {
    const r = await fetch(SITE + yol, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!r.ok) throw new Error(r.status + ' ' + yol);
    writeFileSync(yer, Buffer.from(await r.arrayBuffer()));
  }
  // 800 px'ten geniş resimler sinavlar/img_k/ içinde küçültülmüş (macOS sips); varsa o kullanılır
  const kucuk = kay + 'img_k/' + yol.replace(/\//g, '_');
  const b = readFileSync(existsSync(kucuk) ? kucuk : yer);
  const tur = b.readUInt32BE(0) === 0x89504e47 ? 'png' : b.readUInt16BE(0) === 0xffd8 ? 'jpeg' : null;
  if (!tur) throw new Error('Resim değil: ' + yol);
  return 'data:image/' + tur + ';base64,' + b.toString('base64');
}
async function bolum(no, t) {
  const { deg, ogeler } = ayikla(kay + `exam_${no}_2_${t}.js`);
  const ca = String(deg.ca).replace(/,\s*$/, '').split(','), gr = String(deg.gr).replace(/,\s*$/, '').split(',').map(Number);
  if (ca.length !== 50 || !ca.every(x => /^[1-4]$/.test(x))) throw new Error(no + t + ' anahtar');
  if (gr.length !== 50) throw new Error(no + t + ' puan');
  const img = (q, i) => `/asset/exam/exam${no}/images/${deg.exam_url}_${q}${i ? '_' + i : ''}.png`;
  const out = [];
  for (const o of ogeler) {
    if (o.t === 'x') out.push({ t: 'x', b: temiz(o.baslik), o: o.son ? temiz(o.ornek) : '', s: o.son > 0 && o.son < 98 ? o.s.map(temiz) : null, d: o.son > 0 && o.son < 98 ? o.son : 0 });
    else out.push({ t: 'q', n: o.no, q: o.soru === 'img' ? { r: await resim(img(o.no)), a: o.sAlt0 || ('' + o.no) } : temiz(o.soru), e: temiz(o.ek),
      s: await Promise.all(o.s.map(async (x, i) => x === 'img' ? { r: await resim(img(o.no, i + 1)), a: o.sAlt[i] || '' } : temiz(x))) });
  }
  const nolar = out.filter(x => x.t === 'q').map(x => x.n);
  if (nolar.length !== 50 || nolar.some((x, i) => x !== i + 1)) throw new Error(no + t + ' soru numaraları');
  return { sure: deg.hour * 60 + deg.minute, anahtar: ca.join(''), puan: gr, ogeler: out };
}
const sinavlar = [];
for (const no of Object.keys(YIL).map(Number)) {
  const ses = ayikla(kay + `exam_${no}_2_h.js`).deg.Exam_mp3;
  if (!/^mp3\/[\w.-]+\.mp3$/.test(ses)) throw new Error(no + ' MP3 yolu');
  // Dinleme kaydı kopyalanmaz: uygulama resmî siteden akışla çalar
  sinavlar.push({ no, yil: YIL[no], ad: `${no}. TOPIK II (${YIL[no]})`, d: await bolum(no, 'h'), o: await bolum(no, 'r'), ses: `${SITE}/asset/exam/exam${no}/${ses}` });
  process.stdout.write(no + ' ');
}
const P = { tur: 'kore-tekrar-topik-paketi', v: 1, uretim: new Date().toISOString(), kaynak: '한국어능력시험 기출문제, 국립국제교육원 (topik.go.kr). Ticari olmayan kişisel çalışma için.', sinavlar };
writeFileSync(kok + 'topik_paketi.json', JSON.stringify(P));
console.log(`\ntopik_paketi.json: ${sinavlar.length} sınav, ${(Buffer.byteLength(JSON.stringify(P)) / 1048576).toFixed(1)} MB`);
