// Resmî TOPIK geçmiş sınav dosyalarını (topik.go.kr) ÇALIŞTIRMADAN okur: acorn ile sözdizimi ağacı,
// yalnızca sabit değerler (metin/sayı) alınır. Kod yürütülmez.
import { parse } from 'acorn';
import { readFileSync } from 'node:fs';
export function ayikla(dosya) {
  const ag = parse(readFileSync(dosya, 'utf8'), { ecmaVersion: 2020, sourceType: 'script' });
  const deg = {}, ogeler = [];
  const sabit = n => n && n.type === 'Literal' ? n.value : n && n.type === 'UnaryExpression' && n.operator === '-' && n.argument.type === 'Literal' ? -n.argument.value : undefined;
  (function gez(n) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'VariableDeclarator' && n.init) { const v = sabit(n.init); if (v !== undefined) deg[n.id.name] = v; }
    if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier') { const v = sabit(n.right); if (v !== undefined) deg[n.left.name] = v; }
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && /^Display_Exam(ple)?$/.test(n.callee.name)) {
      const a = n.arguments.map(sabit);
      if (n.callee.name === 'Display_Example') ogeler.push({ t: 'x', tur: a[0], baslik: a[1], ornek: a[2], s: a.slice(3, 7), son: a[7] });
      else ogeler.push({ t: 'q', no: a[0], tur: a[1], soru: a[2], ek: a[3], s: a.slice(4, 8), sAlt: a.slice(8, 12), sAlt0: a[12] });
    }
    for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(gez); else if (v && typeof v === 'object') gez(v); }
  })(ag);
  return { deg, ogeler };
}
if (process.argv[2]) { const r = ayikla(process.argv[2]); console.log(JSON.stringify(r.deg), '\n', JSON.stringify(r.ogeler.slice(0, 12), null, 1)); }
