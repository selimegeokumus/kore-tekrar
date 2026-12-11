// Playwright WebKit ekran görüntüleri (bilgi paketi bölüm 10): 375×667, 414×896, 768×1024, 1024×768; açık/koyu; azaltılmış hareket.
// Kullanım: node test/ekran.mjs [senaryo,senaryo...] [--hizli]
import { webkit } from 'playwright';
import { mkdirSync } from 'node:fs';
import { sunucu } from './sunucu.mjs';

const PAKET = new URL('../kitap_paketi.json', import.meta.url).pathname;
const CIKTI = new URL('./ekran/', import.meta.url).pathname;
const BOYUT = [[375, 667], [414, 896], [768, 1024], [1024, 768]];
const arg = process.argv.slice(2);
const hizli = arg.includes('--hizli');
const sec = (arg.find(a => !a.startsWith('--')) || '').split(',').filter(Boolean);

async function paketYukle(sayfa) {
  await sayfa.goto(S.url + '#/bugun');
  await sayfa.waitForSelector('input[data-d=paket]', { state: 'attached' });
  await sayfa.setInputFiles('input[data-d=paket]', PAKET);
  await sayfa.waitForSelector('nav.sekme:not([hidden])');
}
const bekle = ms => new Promise(r => setTimeout(r, ms));
async function git(s, h) { await s.goto(S.url + h); await bekle(450); }

// Her senaryo: sayfayı hazırlar; ekran görüntüsü sonra alınır
export const SENARYO = {
  ilk: async s => { await git(s, '#/bugun'); },
  bugun: async s => { await paketYukle(s); await git(s, '#/bugun'); },
  ayarlar: async s => { await paketYukle(s); await git(s, '#/ayarlar'); },
  yedek: async s => { await paketYukle(s); await git(s, '#/ayarlar'); await s.click('[data-a=yedekYukleAc]'); await bekle(200); },
  kitap: async s => { await paketYukle(s); await git(s, '#/kitap/VK1'); },
  kitap2: async s => { await paketYukle(s); await git(s, '#/kitap/VK2'); },
  unite: async s => { await paketYukle(s); await git(s, '#/u/VK1/2-1/gramer/0'); },
  unite_g3: async s => { await paketYukle(s); await git(s, '#/u/VK1/5-2/gramer/2'); await bekle(4300); },
  unite_diyalog: async s => { await paketYukle(s); await git(s, '#/u/VK1/2-1/diyalog'); },
  unite_kelime: async s => { await paketYukle(s); await git(s, '#/u/VK2/4-3/kelimeler'); },
  unite_dinleme: async s => { await paketYukle(s); await git(s, '#/u/VK2/5-2/dinleme'); },
  unite_tip: async s => { await paketYukle(s); await git(s, '#/u/VK2/4-3/gramer/1'); },
  ozet: async s => { await paketYukle(s); await git(s, '#/u/VK1/5-정리/dinleme'); },
  hangul: async s => { await paketYukle(s); await git(s, '#/u/VK1/1-3/harfler'); },
  hangul_okunus: async s => { await paketYukle(s); await git(s, '#/u/VK1/1-3/okunus'); },
  oturum: async s => { await paketYukle(s); await git(s, '#/bugun'); await s.click('[data-a=kat][data-v=karisik]'); await bekle(400); },
  sinav: async s => { await paketYukle(s); await git(s, '#/sinav'); },
  yazma: async s => { await paketYukle(s); await git(s, '#/sinav/yazma/53'); },
  mp3: async s => { await paketYukle(s); await git(s, '#/sinav/mp3'); },
};

let S;
async function calistir() {
  S = await sunucu();
  const tarayici = await webkit.launch();
  const hatalar = [];
  const adlar = sec.length ? sec : Object.keys(SENARYO);
  for (const ad of adlar) {
    const boyutlar = hizli ? [[414, 896]] : BOYUT;
    const temalar = hizli ? ['light'] : ['light', 'dark'];
    for (const [w, h] of boyutlar) for (const tema of temalar) {
      const az = tema === 'dark' && w === 375; // azaltılmış hareket: bir kombinasyonda
      const bag = await tarayici.newContext({ viewport: { width: w, height: h }, colorScheme: tema, reducedMotion: az ? 'reduce' : 'no-preference', deviceScaleFactor: 2, locale: 'tr-TR', hasTouch: w < 900 });
      const s = await bag.newPage();
      s.on('pageerror', e => hatalar.push(`${ad} ${w}x${h} ${tema}: ${e.message}`));
      s.on('console', m => { if (m.type() === 'error' && !/sw\.js|favicon|Failed to load resource/.test(m.text())) hatalar.push(`${ad} ${w}x${h} ${tema}: console ${m.text()}`); });
      try { await SENARYO[ad](s); } catch (e) { hatalar.push(`${ad} ${w}x${h} ${tema}: ${e.message.split('\n')[0]}`); }
      mkdirSync(CIKTI, { recursive: true });
      await s.screenshot({ path: `${CIKTI}${ad}-${w}x${h}-${tema}${az ? '-azhareket' : ''}.png`, fullPage: false });
      // yatay taşma kontrolü (bölüm 5 / skill: yatay kaydırma yok)
      const tas = await s.evaluate(() => { const e = document.getElementById('ekran'); return e && e.scrollWidth > e.clientWidth + 1; });
      if (tas) hatalar.push(`${ad} ${w}x${h} ${tema}: yatay taşma`);
      await bag.close();
    }
  }
  await tarayici.close(); S.kapat();
  console.log(hatalar.length ? 'SORUNLAR:\n' + hatalar.join('\n') : 'Ekran görüntüleri alındı, sayfa hatası yok.');
  process.exit(hatalar.length ? 1 : 0);
}
calistir();
