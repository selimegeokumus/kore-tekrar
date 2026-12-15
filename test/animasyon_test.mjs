// Hece ayrışma animasyonu: 7 düzensiz gramerin hepsinde sahne var mı, adımlar sırayla görünüyor mu, azaltılmış harekette son adım mı?
import { webkit } from 'playwright';
import { sunucu } from './sunucu.mjs';
const PAKET = new URL('../kitap_paketi.json', import.meta.url).pathname;
const S = await sunucu(), t = await webkit.launch();
let hata = 0; const dogru = (k, a) => { console.log((k ? '✓ ' : '✗ ') + a); if (!k) hata++; };
for (const az of [false, true]) {
  const s = await (await t.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 2, reducedMotion: az ? 'reduce' : 'no-preference' })).newPage();
  await s.goto(S.url); await s.setInputFiles('input[data-d=paket]', PAKET); await s.waitForSelector('nav.sekme:not([hidden])');
  const duz = await s.evaluate(() => Veri.Gl.filter(g => /불규칙$/.test(g.yapi)).map(g => [g.kitap, g.unite, g.i, g.yapi]));
  if (!az) dogru(duz.length === 7, '7 düzensiz gramer kartı var');
  for (const [k, u, i, y] of duz) {
    await s.goto(`${S.url}#/u/${k}/${u}/gramer/${i}`);
    await s.waitForSelector('.sahne');
    if (az) {
      const op = await s.evaluate(() => [...document.querySelectorAll('.katman')].map(e => getComputedStyle(e).opacity));
      dogru(op.join() === '0,0,0,1', `${y}: azaltılmış harekette yalnızca son adım (${op.join()})`);
    } else {
      const kare = [];
      for (const ms of [500, 1200, 1200, 1800]) { await s.waitForTimeout(ms); kare.push(await s.evaluate(() => [...document.querySelectorAll('.katman')].map(e => +getComputedStyle(e).opacity > 0.5 ? 1 : 0).join(''))); }
      dogru(kare.join(' ') === '1000 0100 0010 0001', `${y}: adımlar sırayla, son adım kalıyor (${kare.join(' ')})`);
    }
  }
  if (!az) {
    await s.goto(`${S.url}#/u/VK1/5-2/gramer/2`); await s.waitForSelector('.sahne');
    for (const [j, ms] of [[1, 600], [2, 1200], [3, 1200], [4, 1600]]) { await s.waitForTimeout(ms); await s.locator('.sahne').screenshot({ path: new URL(`./ekran/animasyon-adim${j}.png`, import.meta.url).pathname }); }
    await s.click('[data-a=tekrarOynat]'); await s.waitForTimeout(300);
    const op = await s.evaluate(() => getComputedStyle(document.querySelector('.k1')).opacity);
    dogru(+op > 0.5, 'Tekrar oynat ilk adıma döndürüyor');
    // Tekrar oynatınca alt yazılar da sırayla gelmeli; aynı anda en çok biri görünür (üst üste binmez)
    const yazi = () => s.evaluate(() => [...document.querySelectorAll('.aciklama-adim span')].map(e => +getComputedStyle(e).opacity > 0.05 ? 1 : 0).join(''));
    const ky = [await yazi()];
    for (const ms of [1100, 1200, 1800]) { await s.waitForTimeout(ms); ky.push(await yazi()); }
    await s.click('[data-a=tekrarOynat]'); await s.waitForTimeout(300);
    const kt = [await yazi()];
    for (const ms of [1100, 1200, 1800]) { await s.waitForTimeout(ms); kt.push(await yazi()); }
    dogru(ky.join(' ') === '1000 0100 0010 0001' && kt.join(' ') === ky.join(' '), `alt yazılar sırayla, tekrar oynatınca da (${ky.join(' ')} / ${kt.join(' ')})`);
  }
}
await t.close(); S.kapat();
console.log(hata ? 'BAŞARISIZ' : 'HEPSİ GEÇTİ'); process.exit(hata ? 1 : 0);
