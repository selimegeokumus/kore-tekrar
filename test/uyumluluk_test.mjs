// Safari 15 uyumluluğu (bilgi paketi bölüm 10): JS ES2019 olarak ayrıştırılmalı; yasak CSS/API yok; toplam JS < 100 KB.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { parse } from 'acorn';
const kok = new URL('../', import.meta.url).pathname;
const js = readdirSync(kok + 'js').map(f => 'js/' + f).concat(existsSync(kok + 'sw.js') ? ['sw.js'] : []);
let hata = 0, toplam = 0;
const YASAK_JS = [/\?\./, /\?\?/, /\.at\(/, /structuredClone/, /Object\.hasOwn/, /replaceAll/, /startViewTransition/, /matchAll/, /Promise\.allSettled/, /\bstatic\s+\w+\s*=/, /#\w+\s*=/];
for (const f of js) {
  const src = readFileSync(kok + f, 'utf8'); toplam += Buffer.byteLength(src);
  try { parse(src, { ecmaVersion: 2019, sourceType: 'script' }); } catch (e) { hata++; console.log('✗ ES2019 değil:', f, e.message); }
  const kodsuz = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, "''");
  for (const r of YASAK_JS) if (r.test(kodsuz)) { hata++; console.log('✗ yasak:', f, r); }
}
const css = readFileSync(kok + 'css/app.css', 'utf8') + readFileSync(kok + 'index.html', 'utf8');
for (const r of [/:has\(/, /@container/, /color-mix/, /light-dark/, /oklch/, /\d(dvh|svh|lvh)\b/, /<dialog/, /text-wrap/, /100vh/, /@layer/, /&\s*\{/])
  if (r.test(css)) { hata++; console.log('✗ yasak CSS/HTML:', r); }
const hexDisi = css.match(/(?:rgb|hsl)a?\([^)]*\)/g) || [];
console.log(`JS toplam: ${(toplam / 1024).toFixed(1)} KB (${js.length} dosya)`);
if (toplam >= 100 * 1024) { hata++; console.log('✗ toplam JS 100 KB sınırını aşıyor'); }
console.log('Hex dışı renk:', hexDisi.join(', ') || 'yok');
console.log(hata ? 'BAŞARISIZ' : 'UYUMLU'); process.exit(hata ? 1 : 0);
