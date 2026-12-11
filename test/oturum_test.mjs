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

  // Yanlışlarım listesi: gör ve çıkar
  await s.click('a[href="#/yanlislar"]'); await bekle(300);
  dogru(await s.evaluate(() => document.querySelectorAll('.yanlis-liste li').length === 3), 'Yanlışlarım listesi: 3 satır');
  await s.screenshot({ path: ekran('yanlislar'), fullPage: true });
  await s.click('.yanlis-liste [data-a=yanlisCikar]'); await bekle(200);
  dogru(await s.evaluate(() => Object.keys(Depo.D.yanlis).length === 2 && document.querySelectorAll('.yanlis-liste li').length === 2), '"Çıkar": listeden ve Yanlışlarım\'dan çıktı');
  await s.goto(S.url + '#/bugun'); await bekle(300);
  // Kelime şıkları: aynı tür (fiil/fiil değil), ortak anlam sözcüğü yok; 300 soru üretip denetle
  const sik = await s.evaluate(() => {
    const soz = en => en.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/^to /, '').split(/[^a-z']+/).filter(x => x.length > 2 && !/^(the|and|for|someone|something|one's|with)$/.test(x));
    let kotu = 0, ayniUnite = 0;
    for (let n = 0; n < 300; n++) {
      Depo.D.oturum = null; const o = App.olustur(null, 'w'); const q = o.sorular[0], w = Veri.W[q.key];
      q.sec.forEach(i => { const v = Veri.P.kelimeler[i]; if (v.i === w.i) return; if (/^to /.test(v.en) !== /^to /.test(w.en) || soz(v.en).some(x => soz(w.en).includes(x))) kotu++; if (v.kitap === w.kitap && v.ilk === w.ilk) ayniUnite++; });
    }
    return [kotu, ayniUnite];
  });
  dogru(sik[0] === 0 && sik[1] > 300, `kelime şıkları: 300 soruda eş anlamlı/farklı tür çeldirici ${sik[0]}, aynı üniteden ${sik[1]}/900`);
  // Görülmeyenler öne: 1000 kelimeyi "bugün görüldü" yap, kalanlardan gelmeli
  const gor = await s.evaluate(() => {
    const W = Veri.P.kelimeler, gun = App.gunNo(); W.slice(0, 1000).forEach(w => { Depo.D.srs[w.key] = { k: 3, n: 1, d: gun + 4, s: Date.now() }; });
    const o = App.olustur(null, 'w'); return o.sorular.filter(q => Veri.W[q.key].i >= 1000).length;
  });
  dogru(gor >= 18, `en uzun süredir görülmeyenler öne: 20 sorunun ${gor}'i hiç görülmeyen 126 kelimeden`);
  // Üslup farkı kabul: kitapta 가요 iken 갑니다
  const uf = await s.evaluate(() => {
    const L = Veri.P.ornekler.filter(l => l.yol && /^어요$/.test(l.yol.yol.map(e => e.e).join('+')) && !l.c.soruda_kullanma);
    const l = L[0], alt = Motor.liste(Motor.cek(l.sozluk_bicimi, Motor.ENV.find(e => e.e === 'ㅂ니다')))[0];
    Depo.D.oturum = { sorular: [{ tip: 'bo', l: l.i, key: 'g:' + l.g.id }], i: 0, sonuc: [], ts: Date.now(), kapsam: null, kat: 'g', ek: 0, cik: 0 };
    return [l.hedef, alt];
  });
  await s.goto(S.url + '#/oturum'); await bekle(300);
  await s.fill('#cevap', uf[1]); await s.click('[data-a=kontrol]'); await bekle(200);
  dogru(await s.isVisible('.muhur') && /Kabul edildi/.test(await s.textContent('#geri')), `üslup farkı kabul: kitapta ${uf[0]}, yazılan ${uf[1]}`);
  await s.screenshot({ path: ekran('uslup-kabul'), fullPage: true });
  await s.evaluate(() => { Depo.D.oturum = null; Depo.kaydet(); });
  const uf2 = await s.evaluate(() => {
    const l = Veri.P.ornekler.find(l => l.yol && /^어요$/.test(l.yol.yol.map(e => e.e).join('+')) && !l.c.soruda_kullanma);
    const alt = Motor.liste(Motor.cek(l.sozluk_bicimi, Motor.ENV.find(e => e.e === '었어요')))[0];
    Depo.D.oturum = { sorular: [{ tip: 'bo', l: l.i, key: 'g:' + l.g.id }], i: 0, sonuc: [], ts: Date.now(), kapsam: null, kat: 'g', ek: 0, cik: 0 };
    return alt;
  });
  await s.goto(S.url + '#/bugun'); await s.goto(S.url + '#/oturum'); await bekle(300);
  await s.fill('#cevap', uf2); await s.click('[data-a=kontrol]'); await bekle(200);
  dogru(!(await s.isVisible('.muhur')), `başka gramer (geçmiş zaman ${uf2}) kabul edilmedi`);
  await s.evaluate(() => { Depo.D.oturum = null; Object.keys(Depo.D.srs).forEach(k => { if (k.startsWith('w:')) delete Depo.D.srs[k]; }); Depo.D.yanlis = {}; Depo.kaydet(); });
  await s.goto(S.url + '#/bugun'); await bekle(300);
  // Kelime yanlışları için 3 yeni yanlış yap (sonraki bölümler bunları bekler)
  await s.click('[data-a=kat][data-v=w]'); await bekle(300);
  for (let i = 0; i < 3; i++) { await cevapla(true); await s.click('[data-a=sonraki]'); await bekle(60); }
  await bitir(false);
  await s.goto(S.url + '#/bugun'); await bekle(300);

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
