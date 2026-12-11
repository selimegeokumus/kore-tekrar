// Yayın derlemesi (K9): dist/ içine yalnızca uygulama kabuğu. Kitap verisi (data/, kitap_paketi.json, MP3) asla girmez.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { minify } from 'terser';
const kok = new URL('../', import.meta.url).pathname, dist = kok + 'dist/';
rmSync(dist, { recursive: true, force: true });
for (const d of ['js', 'css', 'fonts', 'ikon']) mkdirSync(dist + d, { recursive: true });
const ozet = createHash('sha256');
let jsToplam = 0;
for (const f of readdirSync(kok + 'js')) {
  const k = (await minify(readFileSync(kok + 'js/' + f, 'utf8'), { ecma: 2019, safari10: true })).code;
  writeFileSync(dist + 'js/' + f, k); ozet.update(k); jsToplam += Buffer.byteLength(k);
}
const css = readFileSync(kok + 'css/app.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n');
writeFileSync(dist + 'css/app.css', css); ozet.update(css);
for (const d of ['fonts', 'ikon']) for (const f of readdirSync(kok + d)) { copyFileSync(kok + d + '/' + f, dist + d + '/' + f); ozet.update(readFileSync(kok + d + '/' + f)); }
for (const f of ['index.html', 'manifest.webmanifest']) { copyFileSync(kok + f, dist + f); ozet.update(readFileSync(kok + f)); }
const surum = ozet.digest('hex').slice(0, 10);
writeFileSync(dist + 'sw.js', (await minify(readFileSync(kok + 'sw.js', 'utf8').replace('__SURUM__', surum), { ecma: 2019 })).code);
writeFileSync(dist + '.nojekyll', '');
const yasak = readdirSync(dist, { recursive: true }).filter(f => /kitap_paketi|\.json$|\.mp3$|\.csv$|data\//.test(f));
if (yasak.length) { console.error('✗ dist içinde kitap verisi:', yasak); process.exit(1); }
console.log(`dist/ hazır · sürüm ${surum} · JS ${(jsToplam / 1024).toFixed(1)} KB (+ sw.js)`);
