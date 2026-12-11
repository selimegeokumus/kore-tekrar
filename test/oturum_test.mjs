// Tekrar ve oturum: EK=./oturum_test.mjs node test/islev_test.mjs
const ekran = n => new URL('./ekran/' + n + '.png', import.meta.url).pathname;
export default async function ({ s, S, bekle, dogru }) {
  // Soruyu doğru ya da yanlış cevaplar
  async function cevapla(yanlis) {
    const x = await s.evaluate(() => App.oturumSoru());
    if (['ay', 'km', 'kr', 'ts'].includes(x.tip)) {
      const j = await s.evaluate(([x, y]) => {
        let k;
        if (x.tip === 'ay') k = x.sec.indexOf(x.key.slice(2));
        else if (x.tip === 'ts') k = App.topikSoru(x.key).dogru - 1;
        else k = x.sec.findIndex(i => Veri.P.kelimeler[i].en === Veri.W[x.key].en);
        return y ? (k + 1) % (x.tip === 'ts' ? 4 : x.sec.length) : k;
      }, [x, yanlis]);
      await s.click(`.secenekler button[data-v="${j}"]`); await s.click('[data-a=kontrol]');
    } else if (x.tip === 'sr') {
      const ids = await s.evaluate(k => Veri.D[k].ids, x.key);
      for (const id of (yanlis ? ids.slice().reverse() : ids)) await s.click(`[data-a=sirala][data-v="${id}"]`);
      await s.click('[data-a=kontrol]');
    } else {
      const c = await s.evaluate(() => App.dogruCevap(App.oturumSoru())[0]);
      await s.fill('#cevap', yanlis ? 'ㅁㅁ' : c); await s.click('[data-a=kontrol]');
    }
    await bekle(100);
    return x;
  }
  async function bitir(yanlis) {
    for (let k = 0; k < 80; k++) {
      if (!(await s.evaluate(() => location.hash === '#/oturum' && !!Depo.D.oturum && !!App.oturumSoru()))) break;
      await cevapla(yanlis); await s.click('[data-a=sonraki]'); await bekle(60);
    }
  }

  await s.goto(S.url + '#/bugun'); await bekle(300);
  const kat = await s.evaluate(() => Array.from(document.querySelectorAll('[data-a=kat]')).map(b => b.dataset.v).join(','));
  dogru(kat === 'karisik,g,w,d,k' || kat === 'karisik,g,w,d', 'Tekrar: kategoriler ' + kat + ' (Hangul ve kitap MP3 yok)');
  dogru(await s.isVisible('.bos-kat'), 'Yanlışlarım boşken açıklama kartı');
  dogru(await s.evaluate(() => { const g = document.querySelector('.gun'); return g && g.querySelector('.wg') && g.querySelector('.ko .hedef') && /çeviri/.test(g.textContent) && g.querySelector('.kaynak'); }), 'günün eki: ek, Türkçesi, kitap cümlesi, Türkçe çevirisi (işaretli), kaynak');
  dogru(await s.evaluate(() => !document.querySelector('.serit') && !/ dk/.test(document.getElementById('ekran').textContent)), 'günlük şerit / dakika hedefi yok');

  // Kelime: 20 çoktan seçmeli, iki kitaptan
  await s.click('[data-a=kat][data-v=w]'); await bekle(300);
  const kel = await s.evaluate(() => { const L = Depo.D.oturum.sorular; return [L.length, L.every(q => q.tip === 'km' || q.tip === 'kr'), [...new Set(L.map(q => Veri.W[q.key].kitap))].join(','), L.every(q => q.sec.length === 4 && q.sec.filter(i => Veri.P.kelimeler[i].en === Veri.W[q.key].en).length === 1)]; });
  dogru(kel[0] === 20 && kel[1] && kel[2].includes('VK1') && kel[2].includes('VK2') && kel[3], `Kelime: 20 çoktan seçmeli (Korece→anlam, anlam→Korece), 4 şık tek doğru, ${kel[2]}`);
  await s.screenshot({ path: ekran('tip-kelime') });
  for (let i = 0; i < 3; i++) { await cevapla(true); if (i === 0) await s.screenshot({ path: ekran('tip-kelime-yanlis'), fullPage: true }); await s.click('[data-a=sonraki]'); await bekle(60); }
  dogru(await s.evaluate(() => Object.keys(Depo.D.yanlis).length === 3), '3 yanlış Yanlışlarım\'a düştü');
  dogru(await s.evaluate(() => Depo.D.oturum.sorular.length === 23), 'yanlışlar tur sonuna da eklendi');
  await bitir(false);
  dogru(await s.isVisible('text=Tur bitti') && /3 soru Yanlışlarım/.test(await s.textContent('.ozet')), 'tur sonu: "3 soru Yanlışlarım\'a eklendi"');
  dogru(await s.evaluate(() => Object.keys(Depo.D.yanlis).length === 3), 'aynı turda tekrar doğru yapmak yanlışı silmez');
  await s.click('text=Kategorilere dön'); await bekle(300);
  const yk = await s.textContent('[data-a=kat][data-v=yanlis]');
  dogru(/Yanlışlarım · 3/.test(yk) && /3 kelime/.test(yk), 'Yanlışlarım kartı: ' + yk.trim());
  await s.screenshot({ path: ekran('tekrar'), fullPage: true });

  // Gramer: basamak yok, ilk turda bile karışık tipler
  await s.click('[data-a=kat][data-v=g]'); await bekle(300);
  const gt = await s.evaluate(() => [...new Set(Depo.D.oturum.sorular.map(q => q.tip))]);
  dogru(gt.length >= 3, 'Gramer: ilk turda karışık tipler (' + gt.join(' ') + ')');
  dogru(await s.evaluate(() => !('bas' in Depo.D)), 'gramer basamağı verisi yok');
  await cevapla(true); await s.click('[data-a=sonraki]'); await bekle(60);
  await cevapla(true); await s.click('[data-a=sonraki]'); await bekle(60);
  await s.click('[data-a=oturumKapat]'); await bekle(200);
  dogru(/Devam et · Gramer \(2\//.test(await s.textContent('[data-a=devam]')), 'Tekrar: "Devam et · Gramer (2/…)"');
  await s.reload(); await bekle(500);
  await s.click('[data-a=devam]'); await bekle(200);
  dogru(await s.evaluate(() => Depo.D.oturum.i === 2), 'yeniden açınca kaldığı yerden');
  const once = await s.evaluate(() => Depo.D.oturum.i);
  await s.click('#soru [data-a=hata]'); await s.click('[data-a=hataKaydet]'); await bekle(200);
  dogru(await s.evaluate(i => Depo.D.rapor.length === 1 && Depo.D.oturum.i === i + 1, once), 'hata bildirildi, soru atlandı');
  await bitir(false);
  await s.goto(S.url + '#/bugun'); await bekle(300);

  // Yanlışlarım: yalnızca yanlışlar; iki kez üst üste doğru → çıkar
  const yn = await s.evaluate(() => Object.keys(Depo.D.yanlis).length);
  await s.click('[data-a=kat][data-v=yanlis]'); await bekle(500);
  dogru(await s.evaluate(() => { const Y = Object.keys(Depo.D.yanlis); return Depo.D.oturum.kat === 'yanlis' && Depo.D.oturum.sorular.every(q => Y.some(y => y.startsWith(q.key))); }), `Yanlışlarım turu yalnızca yanlışlardan (${yn})`);
  await bitir(false);
  dogru(await s.evaluate(n => Object.keys(Depo.D.yanlis).length === n, yn), 'bir kez doğru: henüz çıkmadı');
  await s.click('[data-a=dahaFazla][data-v=yanlis]'); await bekle(500);
  await bitir(false);
  dogru(await s.evaluate(() => Object.keys(Depo.D.yanlis).length === 0), 'iki kez üst üste doğru: hepsi Yanlışlarım\'dan çıktı');
  dogru(/Yanlışlarım'dan çıktı/.test(await s.textContent('.ozet')), 'tur sonu: "Yanlışlarım\'dan çıktı"');
  await s.screenshot({ path: ekran('oturum-ozet') });

  // Karışık
  await s.goto(S.url + '#/bugun'); await bekle(300);
  await s.click('[data-a=kat][data-v=karisik]'); await bekle(300);
  const kr = await s.evaluate(() => { const L = Depo.D.oturum.sorular; return [L.length, new Set(L.map(q => q.tip)).size, L.every(q => /^(g|w|d|k):/.test(q.key))]; });
  dogru(kr[0] >= 20 && kr[0] <= 23 && kr[1] >= 4 && kr[2], `Karışık: ${kr[0]} soru (20 + karıştırılan ikizler), ${kr[1]} tip, Hangul/MP3 yok`);
  await s.click('[data-a=oturumKapat]'); await bekle(200);
  dogru(await s.evaluate(() => Object.entries(Depo.D.srs).filter(([k]) => k !== 'w:test').every(([, x]) => x.d - App.gunNo() >= 1 && x.d - App.gunNo() <= 30)), 'Leitner: sonraki tarih 1–30 gün içinde');
  await s.goto(S.url + '#/u/VK2/3-3/gramer/0'); await bekle(300);
  await s.click('[data-a=uniteCalis]'); await bekle(300);
  dogru(await s.evaluate(() => Depo.D.oturum.kapsam === 'VK2 3-3' && Depo.D.oturum.sorular.length >= 10), 'Bu üniteyi çalış: yalnızca o üniteden');
}
