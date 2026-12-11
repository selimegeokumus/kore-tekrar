// Teslim öncesi kontrol (ui-ux-pro-max Pre-Delivery Checklist'in ölçülebilen kısmı), WebKit:
// dokunma alanı ≥ 44 px, en büyük metin boyutunda taşma yok, ikonlar erişilebilir, açık/koyu kontrast.
import { webkit } from 'playwright';
import { sunucu } from './sunucu.mjs';
const PAKET = new URL('../kitap_paketi.json', import.meta.url).pathname;
const bekle = ms => new Promise(r => setTimeout(r, ms));
let hata = 0;
function dogru(k, ad) { console.log((k ? '✓ ' : '✗ ') + ad); if (!k) hata++; }
const ROTALAR = ['#/bugun', '#/kitap', '#/u/VK1/2-1/gramer/0', '#/u/VK1/2-1/diyalog', '#/u/VK1/2-1/kelimeler', '#/u/VK1/2-1/dinleme', '#/u/VK1/1-3/okunus', '#/u/VK2/3-3/gramer/2', '#/sinav', '#/sinav/yazma/53', '#/sinav/mp3', '#/ayarlar'];
const S = await sunucu(); const t = await webkit.launch();
for (const sema of ['light', 'dark']) {
  const b = await t.newContext({ viewport: { width: 375, height: 667 }, colorScheme: sema });
  const s = await b.newPage(); const he = []; s.on('pageerror', e => he.push(e.message));
  await s.goto(S.url); await s.setInputFiles('input[data-d=paket]', PAKET); await s.waitForSelector('nav.sekme:not([hidden])');
  await s.evaluate(() => { Depo.D.ayar.klavye = true; Depo.kaydet(); });
  const kucuk = [], tasma = [], ikon = [];
  for (const r of ROTALAR.concat(['#/oturum'])) {
    if (r === '#/oturum') { await s.goto(S.url + '#/bugun'); await bekle(200); await s.click('[data-a=kat][data-v=karisik]'); } else await s.goto(S.url + r);
    await bekle(300);
    kucuk.push(...(await s.evaluate(rt => Array.from(document.querySelectorAll('a[href],button,input,select,textarea,[role=button],summary')).filter(e => {
      const st = getComputedStyle(e), q = e.getBoundingClientRect();
      if (!q.width || st.visibility === 'hidden' || e.closest('[hidden]')) return false;
      if (st.display === 'inline' && e.closest('p,li,small')) return false; // metin içi bağlantı (WCAG 2.5.8 istisnası)
      if (e.type === 'file') return false; // görünmez; etiketin kendisi dokunma alanı
      return q.height < 43.5 || q.width < 24;
    }).map(e => rt + ' ' + (e.dataset.a || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height) + ' "' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20) + '"'), r)));
    ikon.push(...(await s.evaluate(rt => Array.from(document.querySelectorAll('svg')).filter(v => v.getAttribute('aria-hidden') !== 'true' && !v.getAttribute('aria-label')).map(() => rt), r)));
    // en büyük metin boyutu (A+ × Dinamik Yazı ~ %140)
    await s.evaluate(() => { document.documentElement.style.fontSize = '140%'; }); await bekle(100);
    if (await s.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 || document.getElementById('ekran').scrollWidth > document.getElementById('ekran').clientWidth + 1)) tasma.push(r);
    await s.evaluate(() => { document.documentElement.style.fontSize = ''; });
  }
  dogru(!kucuk.length, `${sema}: dokunma alanları ≥ 44 px` + (kucuk.length ? '\n   ' + [...new Set(kucuk)].join('\n   ') : ''));
  dogru(!tasma.length, `${sema}: %140 metinde yatay taşma yok ${tasma.join(' ')}`);
  dogru(!ikon.length, `${sema}: ikonlar aria-hidden ya da adlı ${[...new Set(ikon)].join(' ')}`);
  // kontrast: tasarım belirteçleri gerçek hesaplanmış renklerle
  const k = await s.evaluate(() => {
    const st = getComputedStyle(document.documentElement), v = n => st.getPropertyValue(n).trim();
    const l = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
    const o = (a, b) => { const x = l(a), y = l(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    return { murekkep: o(v('--murekkep'), v('--kagit')), soluk: o(v('--soluk'), v('--kagit')), kutu: o(v('--kutu'), v('--kagit')), muhur: o(v('--muhur'), v('--kagit')), vk2y: o(v('--vk2y'), v('--kagit')), dikkatz: o(v('--murekkep'), v('--dikkatz')) };
  });
  dogru(k.murekkep >= 4.5 && k.soluk >= 4.5 && k.muhur >= 4.5 && k.vk2y >= 4.5 && k.dikkatz >= 4.5 && k.kutu >= 3, `${sema}: kontrast ` + Object.entries(k).map(([a, x]) => a + ' ' + x.toFixed(1)).join(', '));
  dogru(!he.length, `${sema}: sayfa hatası yok ` + he.join(' | '));
  await b.close();
}
await t.close(); S.kapat();
console.log(hata ? `BAŞARISIZ (${hata})` : 'HEPSİ GEÇTİ'); process.exit(hata ? 1 : 0);
