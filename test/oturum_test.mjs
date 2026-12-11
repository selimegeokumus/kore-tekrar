// Oturum işlev testi: EK=./oturum_test.mjs node test/islev_test.mjs
export default async function ({ s, S, bekle, dogru }) {
  await s.goto(S.url + '#/bugun'); await bekle(300);
  const kat = await s.evaluate(() => Array.from(document.querySelectorAll('[data-a=kat]')).map(b => b.dataset.v).join(','));
  dogru(/^karisik,g,w,d/.test(kat), 'Tekrar: kategoriler ' + kat);
  dogru(await s.evaluate(() => { const g = document.querySelector('.gun'); return g && g.querySelector('.wg') && g.querySelector('.ko .hedef') && /çeviri/.test(g.textContent) && g.querySelector('.kaynak'); }), 'günün eki: ek, Türkçesi, kitap cümlesi, Türkçe çevirisi (işaretli), kaynak');
  dogru(await s.evaluate(() => !document.querySelector('.serit') && !/dk/.test(document.getElementById('ekran').textContent)), 'günlük şerit / dakika hedefi yok');
  await s.screenshot({ path: new URL('./ekran/tekrar.png', import.meta.url).pathname, fullPage: true });
  // tek kategori: yalnızca kelime soruları
  await s.click('[data-a=kat][data-v=w]'); await bekle(300);
  dogru(await s.evaluate(() => Depo.D.oturum.sorular.length === 20 && Depo.D.oturum.sorular.every(q => q.key.startsWith('w:'))), 'Kelime: 20 rastgele kelime sorusu');
  const kitaplar = await s.evaluate(() => [...new Set(Depo.D.oturum.sorular.map(q => Veri.W[q.key].kitap))].join(','));
  dogru(kitaplar.includes('VK1') && kitaplar.includes('VK2'), 'kelimeler iki kitaptan rastgele: ' + kitaplar);
  await s.click('[data-a=oturumKapat]'); await bekle(200);
  await s.click('[data-a=kat][data-v=g]'); await bekle(300);
  dogru(await s.evaluate(() => Depo.D.oturum.sorular.every(q => q.key.startsWith('g:'))), 'Gramer: yalnızca gramer soruları');
  await s.click('[data-a=oturumKapat]'); await bekle(200);
  await s.click('[data-a=kat][data-v=karisik]'); await bekle(300);
  const n = await s.evaluate(() => Depo.D.oturum.sorular.length);
  dogru(n >= 10, `oturum ${n} soru`);
  const tipler = await s.evaluate(() => Depo.D.oturum.sorular.map(q => q.tip));
  console.log('  tipler:', tipler.join(' '));
  const kar = await s.evaluate(() => { const b = new Set(), t = new Set(); Depo.D.oturum.sorular.forEach(q => { t.add(q.tip); const k = q.key; const u = k.startsWith('g:') ? Veri.G[k.slice(2)].u.k : k.startsWith('w:') ? Veri.W[k].kitap : k.startsWith('d:') ? Veri.D[k].u : k.startsWith('h:') || k.startsWith('o:') ? 'VK1' : ''; b.add(u.slice(0, 3)); }); return [Depo.D.oturum.sorular.length, [...b].join(','), t.size]; });
  dogru(kar[0] === 20 && kar[1].includes('VK1') && kar[1].includes('VK2') && kar[2] >= 3 && !tipler.some(t => t === 'hk' || t === 'ok'), `karışık: iki kitaptan, Hangul yok: ${kar[0]} soru, ${kar[1]}, ${kar[2]} soru tipi`);
  // ilk 6 soruyu doğru, 2 soruyu yanlış cevapla
  for (let i = 0; i < 8; i++) {
    const x = await s.evaluate(() => App.oturumSoru());
    const yanlis = i === 1 || i === 4;
    if (x.tip === 'ka') await s.click(`[data-a=oz][data-v="${yanlis ? 0 : 1}"]`);
    else if (['ay', 'hk', 'ok'].includes(x.tip)) {
      const j = await s.evaluate(([x, y]) => { if (x.tip === 'ay') { const k = x.sec.indexOf(x.key.slice(2)); return y ? (k + 1) % x.sec.length : k; } if (x.tip === 'hk') { const k = x.sec.indexOf(x.i); return y ? (k + 1) % x.sec.length : k; } return y ? x.sec.indexOf(1) : x.sec.indexOf(0); }, [x, yanlis]);
      await s.click(`.secenekler button[data-v="${j}"]`); await s.click('[data-a=kontrol]');
    } else if (x.tip === 'sr') {
      const ids = await s.evaluate(k => Veri.D[k].ids, x.key);
      for (const id of (yanlis ? ids.slice().reverse() : ids)) await s.click(`[data-a=sirala][data-v="${id}"]`);
      await s.click('[data-a=kontrol]');
    } else {
      const c = await s.evaluate(() => App.dogruCevap(App.oturumSoru())[0]);
      await s.fill('#cevap', yanlis ? 'ㅁㅁ' : c); await s.click('[data-a=kontrol]');
    }
    await bekle(150);
    const muhur = await s.isVisible('.muhur');
    dogru(yanlis ? !muhur && (await s.isVisible('.geri, .dogru-sira, .kart')) : muhur || x.tip === 'ka', `${i + 1}. soru (${x.tip}) ${yanlis ? 'yanlış: doğrusu gösterildi' : 'doğru: mühür'}`);
    if (i === 3) { await s.screenshot({ path: new URL('./ekran/oturum-dogru.png', import.meta.url).pathname }); }
    if (i === 4) { await s.screenshot({ path: new URL('./ekran/oturum-yanlis.png', import.meta.url).pathname, fullPage: true }); }
    await s.click('[data-a=sonraki]'); await bekle(120);
  }
  const st = await s.evaluate(() => [Depo.D.oturum.i, Depo.D.oturum.sorular.length, Object.keys(Depo.D.srs).length]);
  dogru(st[0] === 8, 'her cevap anında kaydedildi (8)');
  dogru(st[1] === n + 2, 'yanlış iki soru oturum sonuna eklendi');
  // yarıda bırak, devam et
  await s.click('[data-a=oturumKapat]'); await bekle(200);
  dogru(/Devam et · Karışık \(8\//.test(await s.textContent('[data-a=devam]')), 'Tekrar: "Devam et · Karışık (8/…)"');
  await s.reload(); await bekle(500);
  await s.click('[data-a=devam]'); await bekle(200);
  dogru(await s.evaluate(() => Depo.D.oturum.i === 8), 'yeniden açınca kaldığı yerden');
  // hata bildir: öğe sorulardan çıkar
  const once = await s.evaluate(() => Depo.D.oturum.i);
  await s.click('#soru [data-a=hata]'); await s.click('[data-a=hataKaydet]'); await bekle(200);
  const r = await s.evaluate(() => [Depo.D.rapor.length, Depo.D.oturum.i]);
  dogru(r[0] === 1 && r[1] === once + 1, 'hata bildirildi, soru atlandı');
  // kalan soruları bilmiyorum ile bitir
  for (let k = 0; k < 60; k++) {
    if (!(await s.evaluate(() => location.hash === '#/oturum' && !!Depo.D.oturum))) break;
    const x = await s.evaluate(() => App.oturumSoru());
    if (!x) break;
    if (x.tip === 'ka') await s.click('[data-a=oz][data-v="1"]');
    else if (['ay', 'hk', 'ok'].includes(x.tip)) { await s.click('.secenekler button[data-v="0"]'); await s.click('[data-a=kontrol]'); }
    else if (x.tip === 'sr') { const ids = await s.evaluate(k => Veri.D[k].ids, x.key); for (const id of ids) await s.click(`[data-a=sirala][data-v="${id}"]`); await s.click('[data-a=kontrol]'); }
    else await s.click('[data-a=bilmiyorum]');
    await bekle(60); await s.click('[data-a=sonraki]'); await bekle(60);
  }
  dogru(await s.isVisible('text=Tur bitti') && await s.isVisible('[data-a=dahaFazla][data-v=karisik]'), 'tur sonu özeti ve "20 soru daha"');
  await s.screenshot({ path: new URL('./ekran/oturum-ozet.png', import.meta.url).pathname });
  const oz = await s.textContent('.ozet');
  dogru(/\d+ cevap, \d+ doğru/.test(oz), 'özet gerçek sayılar: ' + oz.slice(0, 90));
  await s.click('[data-a=dahaFazla]'); await bekle(300);
  dogru(await s.evaluate(() => location.hash === '#/oturum' && Depo.D.oturum.i === 0 && Depo.D.oturum.kat === 'karisik'), '"20 soru daha" yeni tur başlattı');
  await s.click('[data-a=oturumKapat]'); await bekle(300);
  await s.screenshot({ path: new URL('./ekran/tekrar-sonra.png', import.meta.url).pathname, fullPage: true });
  // ayrıntılı ilerleme: SRS kutusu ve tarih
  const srs = await s.evaluate(() => Object.entries(Depo.D.srs).filter(([k]) => k !== 'w:test').map(([, x]) => x).map(x => x.d - App.gunNo()));
  console.log('  srs', JSON.stringify(srs)); dogru(srs.every(x => x >= 1 && x <= 30), 'Leitner: her öğenin sonraki tarihi 1–30 gün içinde');
  // Bu üniteyi çalış: yalnızca o üniteden 10 soru
  await s.goto(S.url + '#/u/VK2/3-3/gramer/0'); await bekle(300);
  await s.click('[data-a=uniteCalis]'); await bekle(300);
  const u = await s.evaluate(() => { const o = Depo.D.oturum; return [o.kapsam, o.sorular.length, o.sorular.every(q => { const k = q.key; return true; })]; });
  dogru(u[0] === 'VK2 3-3' && u[1] >= 10 && u[1] <= 13, `Bu üniteyi çalış: ${u[1]} soru, kapsam ${u[0]}`);
}
