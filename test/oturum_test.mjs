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
  async function coz(n, yanlis) { for (let k = 0; k < n; k++) { await cevapla(yanlis); await s.click('[data-a=sonraki]'); await bekle(60); } }
  async function bitir(yanlis) {
    for (let k = 0; k < 80; k++) {
      if (!(await s.evaluate(() => location.hash === '#/oturum' && !!Depo.D.oturum && !!App.oturumSoru()))) break;
      await cevapla(yanlis); await s.click('[data-a=sonraki]'); await bekle(60);
    }
  }

  await s.goto(S.url + '#/bugun'); await bekle(300);
  const kat = await s.evaluate(() => Array.from(document.querySelectorAll('[data-a=kat]')).map(b => b.dataset.v).join(','));
  dogru(kat === 'karisik,g,w,z,d', 'Tekrar: kategoriler ' + kat + ' (dikte, Hangul, kitap MP3 yok)');
  dogru(await s.evaluate(() => { const b = document.querySelector('[data-a=kat][data-v=z]'), c = getComputedStyle(b.querySelector('b')).color; return /ZOR KELİMELER/.test(b.textContent) && c === getComputedStyle(document.querySelector('.kat-y.zayif') || document.body).getPropertyValue('--muhur') || /rgb\(201, 48, 41\)|rgb\(246, 110, 96\)/.test(c); }), 'ZOR KELİMELER kategorisi kırmızı yazıyla, Kelime\'nin altında');
  // Zor kelimeler: TOPIK II kelime listesi (2.661), yalnız listenin İngilizcesi; 4 şık tek doğru, çeldiriciler de zor kelimelerden
  await s.click('[data-a=kat][data-v=z]'); await bekle(300);
  const zr = await s.evaluate(() => { const L = Depo.D.oturum.sorular; return [L.length, L.every(q => q.key.startsWith('z:') && Veri.W[q.key].zor), L.every(q => q.sec.length === 4 && q.sec.every(i => Veri.P.kelimeler[i].zor) && q.sec.filter(i => Veri.P.kelimeler[i].en === Veri.W[q.key].en).length === 1), Veri.P.zor.length, Veri.P.kelimeler.filter(w => w.zor).every(w => w.en && !w.tr)]; });
  dogru(zr[0] === 20 && zr[1] && zr[2] && zr[3] === 2661 && zr[4], `Zor kelimeler: 20 soru, hepsi zor listeden (${zr[3]} kelime), şıklar tek doğru, yalnız İngilizce (Türkçe yok)`);
  dogru(await s.evaluate(() => Array.from(document.querySelectorAll('.kaynak')).some(k => /learning-korean\.com\), no\. \d+/.test(k.textContent)) && !/çeviri/.test(document.getElementById('ekran').textContent)), 'zor kelime sorusunda kaynak (liste + numara), çeviri yok');
  await s.screenshot({ path: ekran('tip-zor') });
  const zt = await s.evaluate(() => {
    const tur = e => /^to /i.test(e) ? 'f' : /^being /i.test(e) ? 's' : 'i';
    let kotu = 0, being = 0, ak = 0; const eskiSrs = Depo.D.srs, eskiO = Depo.D.oturum;
    Depo.D.srs = {}; Veri.P.kelimeler.forEach(w => { Depo.D.srs[w.key] = { k: 3, n: 1, d: 0, s: 1 }; });
    for (let i = 0; i < 40; i++) {
      Depo.D.oturum = null; const o = App.olustur(i % 2 ? 'z' : 'w');
      o.sorular.forEach(q => { const w = Veri.W[q.key];
        if (q.tip === 'ak') { if (!/^[가-힣 ]+$/.test(w.ko)) ak++; return; }
        if (tur(w.en) === 's') being++;
        q.sec.forEach(j => { if (tur(Veri.P.kelimeler[j].en) !== tur(w.en)) kotu++; }); });
    }
    const z = Veri.W[Object.keys(Veri.W).find(k => Veri.W[k].ko === '~회')], N = Veri.P.kelimeler.find(w => w.ko === 'N년');
    let akVar = false; for (let i = 0; i < 200; i++) { const q = App.soruUret({ t: 'z', key: z.key, w: z }); const q2 = App.soruUret({ t: 'w', key: N.key, w: N }); if (q.tip === 'ak' || q2.tip === 'ak') akVar = true; }
    Depo.D.srs = eskiSrs; Depo.D.oturum = eskiO; Depo.kaydet();
    return [kotu, being, ak, akVar];
  });
  dogru(zt[0] === 0 && zt[1] > 0 && zt[2] === 0 && !zt[3], `şıklar aynı türden ("being …" sorusu ${zt[1]}, uygunsuz çeldirici ${zt[0]}); "~회", "N년" yazarak sorulmuyor`);
  await cevapla(true); await s.click('[data-a=sonraki]'); await bekle(60);
  dogru(await s.evaluate(() => Object.keys(Depo.D.yanlis).some(k => k.startsWith('z:'))), 'yanlış zor kelime Yanlışlarım\'a düştü');
  await s.click('[data-a=kaydetCik]'); await bekle(300);
  dogru(/zor kelime/.test(await s.textContent('.yanlis-kat')), 'Yanlışlarım kartında "zor kelime" sayısı');
  await s.evaluate(() => { Depo.D.yanlis = {}; Object.keys(Depo.D.srs).forEach(k => { if (k.startsWith('z:')) delete Depo.D.srs[k]; }); Depo.D.log = []; Depo.kaydet(); }); await s.goto(S.url + '#/bugun'); await bekle(300);
  // Tur sayacı: kartta "yapılan / toplam"; çözüp çıkınca artar; hepsi bitince 0'a döner, "2. tur"
  const say = k => s.evaluate(k => document.querySelector(`[data-a=kat][data-v=${k}] .sayac`).textContent, k);
  await s.evaluate(() => { Depo.D.srs = {}; Depo.D.tur = {}; Depo.D.yanlis = {}; Depo.D.oturum = null; Depo.kaydet(); }); await s.goto(S.url + '#/bugun'); await bekle(300);
  const s0 = await say('d'), sw0 = await say('w');
  dogru(/^0 \/ 56$/.test(s0) && /^0 \/ 1126$/.test(sw0), 'tur sayacı başta 0: Diyalog ' + s0 + ', Kelime ' + sw0);
  await s.click('[data-a=kat][data-v=d]'); await bekle(300); await coz(3, false); await s.click('[data-a=kaydetCik]'); await bekle(300);
  const s1 = await say('d');
  dogru(/^3 \/ 56$/.test(s1) && await s.evaluate(() => !document.querySelector('[data-a=kat][data-v=karisik] .sayac')), '3 diyalog çözüp çıkınca: Diyalog ' + s1 + '; Karışık kartında sayaç yok');
  await s.click('[data-a=kat][data-v=d]'); await bekle(300); await coz(5, false); await s.click('[data-a=kaydetCik]'); await bekle(300);
  dogru(/^8 \/ 56$/.test(await say('d')), 'yeniden girip 5 daha: sayaç birikiyor (' + await say('d') + ')');
  dogru(await s.evaluate(() => !/Sayaç|tur/.test(document.querySelector('#ekran > .ekran > .kaynak:last-child, .ekran > p.kaynak:last-of-type').textContent)), 'alttaki sayaç notu yok');
  await s.click('[data-a=kat][data-v=d]'); await bekle(300);
  const yeni = await s.evaluate(() => Depo.D.oturum.sorular.slice(0, 20).filter(q => !Depo.D.srs[q.key]).length);
  dogru(yeni === 20, 'yeni oturum önce bu turda yapılmamışlardan: ' + yeni + '/20');
  await s.evaluate(() => { const t = Date.now(); Object.keys(Veri.D).forEach(k => { Depo.D.srs[k] = { k: 2, n: 1, d: App.gunNo() + 2, s: t }; }); Depo.D.oturum = null; Depo.kaydet(); }); await s.goto(S.url + '#/bugun'); await bekle(300);
  const s2 = await say('d');
  dogru(/^0 \/ 56$/.test(s2), 'hepsi yapılınca sayaç sıfırlandı: ' + s2);
  await s.click('[data-a=kat][data-v=d]'); await bekle(300); await coz(1, false); await s.click('[data-a=kaydetCik]'); await bekle(300);
  dogru(/^1 \/ 56$/.test(await say('d')), 'sıfırlandıktan sonra sayaç yeniden artıyor');
  await s.screenshot({ path: ekran('tur-sayac') });
  await s.evaluate(() => { Depo.D.srs = {}; Depo.D.tur = {}; Depo.D.log = []; Depo.D.yanlis = {}; Depo.D.oturum = null; Depo.kaydet(); }); await s.goto(S.url + '#/bugun'); await bekle(300);
  dogru(await s.evaluate(() => !document.querySelector('.hakim, .cubuk') && !/Sınava/.test(document.getElementById('ekran').textContent)), 'Tekrar: hâkimiyet çubukları ve sınav sayacı yok');
  // Yanlış yapılmadıysa "Kaydet ve çık" özet göstermez: hiç çözmeden ve 1 doğruyla
  await s.click('[data-a=kat][data-v=w]'); await bekle(300);
  dogru(await s.evaluate(() => document.querySelector('.oturum-ust small').textContent === ''), 'hiç cevap yokken sayaç boş');
  await s.click('[data-a=kaydetCik]'); await bekle(300);
  dogru(await s.evaluate(() => location.hash === '#/bugun' && !document.querySelector('.ozet')), 'hiç çözmeden Kaydet ve çık: özet yok');
  await s.click('[data-a=kat][data-v=w]'); await bekle(300);
  await coz(1, false); await s.click('[data-a=kaydetCik]'); await bekle(300);
  dogru(await s.evaluate(() => location.hash === '#/bugun' && !document.querySelector('.ozet')), '1 doğru, yanlış yok: özet yok');
  await s.evaluate(() => { Object.keys(Depo.D.srs).forEach(k => { if (k.startsWith('w:')) delete Depo.D.srs[k]; }); Depo.D.log = []; Depo.kaydet(); });
  dogru(await s.isVisible('.bos-kat'), 'Yanlışlarım boşken açıklama kartı');
  dogru(await s.evaluate(() => { const g = document.querySelector('.gun'); return g && g.querySelector('.wg') && g.querySelector('.ko .hedef') && /çeviri/.test(g.textContent) && g.querySelector('.kaynak'); }), 'günün eki: ek, Türkçesi, kitap cümlesi, Türkçe çevirisi (işaretli), kaynak');
  dogru(await s.evaluate(() => !document.querySelector('.serit') && !/ dk/.test(document.getElementById('ekran').textContent)), 'günlük şerit / dakika hedefi yok');

  // Kelime: çoktan seçmeli, iki kitaptan; 20'lik gruplar halinde durmadan gelir
  await s.click('[data-a=kat][data-v=w]'); await bekle(300);
  const kel = await s.evaluate(() => { const L = Depo.D.oturum.sorular; return [L.length, L.every(q => q.tip === 'km' || q.tip === 'kr'), [...new Set(L.map(q => Veri.W[q.key].kitap))].join(','), L.every(q => q.sec.length === 4 && q.sec.filter(i => Veri.P.kelimeler[i].en === Veri.W[q.key].en).length === 1)]; });
  dogru(kel[0] === 20 && kel[1] && kel[2].includes('VK1') && kel[2].includes('VK2') && kel[3], `Kelime: ilk grup 20 çoktan seçmeli (Korece→anlam, anlam→Korece), 4 şık tek doğru, ${kel[2]}`);
  await s.screenshot({ path: ekran('tip-kelime') });
  for (let i = 0; i < 3; i++) { await cevapla(true); if (i === 0) await s.screenshot({ path: ekran('tip-kelime-yanlis'), fullPage: true }); await s.click('[data-a=sonraki]'); await bekle(60); }
  dogru(await s.evaluate(() => Object.keys(Depo.D.yanlis).length === 3), '3 yanlış Yanlışlarım\'a düştü');
  dogru(await s.evaluate(() => { const L = Depo.D.oturum.sorular; return L.length === 23 && [5, 6, 7].every(i => L[i].tekrar); }), 'yanlışlar birkaç soru sonra bir kez daha soruluyor');
  dogru(await s.evaluate(() => !/\d+\/\d+|tur/i.test(document.querySelector('.oturum-ust').textContent)), 'soru ekranında i/n sayacı ve "tur" yok');
  await coz(25, false);
  dogru(await s.evaluate(() => location.hash === '#/oturum' && Depo.D.oturum.top === 28 && !!App.oturumSoru()), '20 sınırı yok: 28 cevaptan sonra sorular gelmeye devam ediyor');
  dogru(/28 soru · 25 doğru/.test(await s.textContent('.oturum-ust')), 'üstte o ana kadarki sayı');
  await s.screenshot({ path: ekran('oturum-akis') });
  await s.click('[data-a=kaydetCik]'); await bekle(300);
  const oz = await s.textContent('.ozet');
  dogru(await s.evaluate(() => location.hash === '#/bugun' && Depo.D.oturum === null) && /28 soru, 25 doğru/.test(oz) && /3 soru Yanlışlarım'a eklendi/.test(oz), 'Kaydet ve çık: Tekrar ekranında özet: ' + oz.trim());
  await s.screenshot({ path: ekran('oturum-ozet') });
  dogru(await s.evaluate(() => Object.keys(Depo.D.yanlis).length === 3), 'aynı oturumda tekrar doğru yapmak yanlışı silmez');
  dogru(!/Tur bitti|soru daha|Devam et/.test(await s.textContent('#ekran')), '"Tur bitti", "20 soru daha", "Devam et" yok');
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
      Depo.D.oturum = null; const o = App.olustur('w'); const q = o.sorular[0], w = Veri.W[q.key];
      q.sec.forEach(i => { const v = Veri.P.kelimeler[i]; if (v.i === w.i) return; if (/^to /.test(v.en) !== /^to /.test(w.en) || soz(v.en).some(x => soz(w.en).includes(x))) kotu++; if (v.kitap === w.kitap && v.ilk === w.ilk) ayniUnite++; });
    }
    return [kotu, ayniUnite];
  });
  dogru(sik[0] === 0 && sik[1] > 300, `kelime şıkları: 300 soruda eş anlamlı/farklı tür çeldirici ${sik[0]}, aynı üniteden ${sik[1]}/900`);
  // Görülmeyenler öne: 1000 kelimeyi "bugün görüldü" yap, kalanlardan gelmeli
  const gor = await s.evaluate(() => {
    const W = Veri.P.kelimeler, gun = App.gunNo(); W.slice(0, 1000).forEach(w => { Depo.D.srs[w.key] = { k: 3, n: 1, d: gun + 4, s: Date.now() }; });
    const o = App.olustur('w'); return o.sorular.filter(q => Veri.W[q.key].i >= 1000).length;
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
  await coz(3, true);
  await s.click('[data-a=kaydetCik]'); await bekle(300);

  // Gramer: basamak yok, ilk turda bile karışık tipler
  await s.click('[data-a=kat][data-v=g]'); await bekle(300);
  const gt = await s.evaluate(() => [...new Set(Depo.D.oturum.sorular.map(q => q.tip))]);
  dogru(gt.length >= 3, 'Gramer: ilk grupta karışık tipler (' + gt.join(' ') + ')');
  dogru(await s.evaluate(() => !('bas' in Depo.D)), 'gramer basamağı verisi yok');
  await cevapla(true); await s.click('[data-a=sonraki]'); await bekle(60);
  await cevapla(true); await s.click('[data-a=sonraki]'); await bekle(60);
  await s.reload(); await bekle(500);
  dogru(await s.evaluate(() => Depo.D.oturum.i === 2 && Depo.D.oturum.top === 2 && location.hash === '#/oturum'), 'her cevap anında kaydedildi: yeniden açınca kaldığı yerden');
  const once = await s.evaluate(() => Depo.D.oturum.i);
  await s.click('#soru [data-a=hata]'); await s.click('[data-a=hataKaydet]'); await bekle(200);
  dogru(await s.evaluate(i => Depo.D.rapor.length === 1 && Depo.D.oturum.i === i + 1, once), 'hata bildirildi, soru atlandı');
  await coz(2, false);
  // Yarım oturum varken başka kategori: soru sormadan başlar
  await s.goto(S.url + '#/bugun'); await bekle(300);
  dogru(await s.evaluate(() => !document.querySelector('[data-a=devam]')), 'Tekrar: "Devam et" butonu yok');
  await s.click('[data-a=kat][data-v=d]'); await bekle(300);
  dogru(await s.evaluate(() => !document.querySelector('.pencere') && location.hash === '#/oturum' && Depo.D.oturum.kat === 'd' && Depo.D.oturum.top === 0), 'yarımken başka kategori: uyarısız, doğrudan Diyalog başladı');
  await s.goto(S.url + '#/bugun'); await bekle(300);

  // Yanlışlarım: yalnızca yanlışlar; iki kez üst üste doğru → çıkar
  const yn = await s.evaluate(() => Object.keys(Depo.D.yanlis).length);
  await s.click('[data-a=kat][data-v=yanlis]'); await bekle(500);
  dogru(await s.evaluate(() => { const Y = Object.keys(Depo.D.yanlis); return Depo.D.oturum.kat === 'yanlis' && Depo.D.oturum.sorular.every(q => Y.some(y => y.startsWith(q.key))); }), `Yanlışlarım yalnızca yanlışlardan (${yn})`);
  await coz(await s.evaluate(() => Depo.D.oturum.sorular.length), false);
  dogru(await s.evaluate(n => Object.keys(Depo.D.yanlis).length === n && location.hash === '#/oturum', yn), 'bir kez doğru: henüz çıkmadı, sorular yeniden geliyor');
  await bitir(false);
  dogru(await s.evaluate(() => Object.keys(Depo.D.yanlis).length === 0 && location.hash === '#/bugun'), 'iki kez üst üste doğru: hepsi çıktı, liste boşalınca Tekrar ekranına dönüldü');
  dogru(await s.evaluate(() => !document.querySelector('.ozet')), 'hepsi doğru: özet yok');

  // Karışık
  await s.goto(S.url + '#/bugun'); await bekle(300);
  await s.click('[data-a=kat][data-v=karisik]'); await bekle(300);
  const kr = await s.evaluate(() => { const L = Depo.D.oturum.sorular; return [L.length, new Set(L.map(q => q.tip)).size, L.every(q => /^(g|w|z|d):/.test(q.key))]; });
  // Karışık tamamen rastgele: 30 grupta dört tür de geliyor (zor kelimeler dahil), sıra kalıplı değil
  const kd = await s.evaluate(() => { const say = { g: 0, w: 0, z: 0, d: 0 }, desen = new Set(); const o0 = Depo.D.oturum;
    for (let i = 0; i < 30; i++) { const L = App.olustur('karisik').sorular; L.forEach(q => say[q.key[0]]++); desen.add(L.slice(0, 7).map(q => q.key[0]).join('')); }
    Depo.D.oturum = o0; return [say, desen.size]; });
  dogru(['g', 'w', 'z', 'd'].every(k => kd[0][k] > 60) && kd[1] > 20, `Karışık rastgele: ${JSON.stringify(kd[0])}, 30 grupta ${kd[1]} farklı sıra`);
  dogru(kr[0] >= 20 && kr[0] <= 23 && kr[1] >= 4 && kr[2], `Karışık: ilk grup ${kr[0]} soru (20 + karıştırılan ikizler), ${kr[1]} tip, dikte/Hangul/MP3 yok`);
  await coz(25, false);
  dogru(await s.evaluate(() => location.hash === '#/oturum' && Depo.D.oturum.top === 25 && !!App.oturumSoru()), 'Karışık: 25 cevaptan sonra da sürüyor');
  await s.click('[data-a=kaydetCik]'); await bekle(200);
  dogru(await s.evaluate(() => Object.entries(Depo.D.srs).filter(([k]) => k !== 'w:test').every(([, x]) => x.d - App.gunNo() >= 1 && x.d - App.gunNo() <= 30)), 'Leitner: sonraki tarih 1–30 gün içinde');
  await s.goto(S.url + '#/u/VK2/3-3/gramer/0'); await bekle(300);
  dogru(await s.evaluate(() => !document.querySelector('[data-a=uniteCalis], .hakim') && !/hâkimiyet/i.test(document.getElementById('ekran').textContent) && !document.querySelector('.unite b')), 'Kitap: "Bu üniteyi çalış" ve ünite hâkimiyeti yok');
  await s.screenshot({ path: ekran('kitap-unite') });
}
