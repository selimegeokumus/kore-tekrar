// Her soru tipini doğru ve yanlış cevaplar: EK=./oturum_tip_test.mjs node test/islev_test.mjs
const ekran = n => new URL('./ekran/tip-' + n + '.png', import.meta.url).pathname;
export default async function ({ s, S, bekle, dogru }) {
  const gorulen = {}, sonuc = {};
  const tipSay = {};
  async function cevapla() {
    const x = await s.evaluate(() => App.oturumSoru());
    tipSay[x.tip] = (tipSay[x.tip] || 0) + 1; const yanlis = tipSay[x.tip] % 2 === 0;
    if (x.tip === 'dk' || x.tip === 'dn') { await s.click('[data-a=bilmiyorum]').catch(() => {}); return x; }
    if (['ay', 'km', 'kr'].includes(x.tip)) {
      const j = await s.evaluate(([x, y]) => { const k = x.tip === 'ay' ? x.sec.indexOf(x.key.slice(2)) : x.sec.findIndex(i => Veri.P.kelimeler[i].en === Veri.W[x.key].en); return y ? (k + 1) % x.sec.length : k; }, [x, yanlis]);
      await s.click(`.secenekler button[data-v="${j}"]`); await s.click('[data-a=kontrol]');
    } else if (x.tip === 'sr') {
      const ids = await s.evaluate(k => Veri.D[k].ids, x.key);
      for (const id of (yanlis ? ids.slice().reverse() : ids)) await s.click(`[data-a=sirala][data-v="${id}"]`);
      await s.click('[data-a=kontrol]');
    } else {
      const c = await s.evaluate(() => App.dogruCevap(App.oturumSoru())[0]);
      await s.fill('#cevap', yanlis ? c.slice(0, -1) + 'ㅁ' : c); await s.click('[data-a=kontrol]');
    }
    await bekle(120);
    const muhur = await s.isVisible('.muhur');
    if (x.tip === 'kr') {
      const sa = await s.evaluate(q => Array.from(document.querySelectorAll('.secenekler button')).map((b, j) => { const m = b.querySelector('.sik-anlam'); return !!m && m.textContent.startsWith(Veri.P.kelimeler[q.sec[j]].en); }), x);
      if (!sa.every(Boolean)) sonuc['kr-sik-anlam'] = false; else sonuc['kr-sik-anlam'] = sonuc['kr-sik-anlam'] !== false;
    }
    const key = x.tip + (yanlis ? '-yanlis' : '-dogru');
    if (!gorulen[key]) { gorulen[key] = 1; await s.screenshot({ path: ekran(key), fullPage: true }); }
    const ok = yanlis ? !muhur && await s.isVisible('#geri .yanlis, #geri .dogru-sira, #geri p') : muhur;
    sonuc[key] = (sonuc[key] || true) && ok;
    if (!x.tekrar) {
      // kaynak etiketi her soruda
      const kaynak = await s.evaluate(() => !!document.querySelector('#soru .kaynak, #geri .kaynak'));
      if (!kaynak) sonuc['kaynak-' + x.tip] = false;
    }
    return x;
  }
  async function calis(unite, b, sayac) {
    await s.evaluate(([u, b]) => {
      const d = Depo.D; d.oturum = null;
      (Veri.WU[u] || []).slice(0, 4).forEach(w => { d.srs[w.key] = { k: 2, n: 2, d: 0, s: 1 }; });
      Depo.kaydet();
    }, [unite, b]);
    await s.evaluate(() => { Depo.D.oturum = App.olustur('karisik'); Depo.kaydet(); location.hash = '#/oturum'; App.rota(); }); await bekle(250);
    let i = 0;
    while (i < 12 && await s.evaluate(() => location.hash === '#/oturum' && !!Depo.D.oturum && Depo.D.oturum.i < Depo.D.oturum.sorular.length)) {
      await cevapla(); i++;
      await s.click('[data-a=sonraki]'); await bekle(60);
    }
  }
  const sayac = { n: 0 };
  for (const u of ['VK1 2-1', 'VK1 3-2', 'VK1 4-1', 'VK2 3-3', 'VK2 5-2', 'VK1 5-1', 'VK2 1-2', 'VK2 1-3', 'VK2 4-3', 'VK2 5-1', 'VK2 2-1', 'VK1 5-2', 'VK1 3-3', 'VK2 3-1']) await calis(u, 0, sayac);
  // ipucu soruları rastgele seçimde seyrek: her ipucu sorusunu bir kez doğrudan sor
  await s.evaluate(() => {
    const sor = [];
    Veri.Gl.forEach(g => App.gramerSorulari(g).filter(q => q.tip === 'tp').forEach(q => { q.key = 'g:' + g.id; sor.push(q); }));
    // ayırt etme de seyrek çıkabiliyor: iki tanesini doğrudan sor (şıkları gramerSorusu karıştırır)
    Veri.Gl.filter(g => App.gramerSorulari(g).some(q => q.tip === 'ay')).slice(0, 2).forEach(g => { const q = App.gramerSorulari(g).find(q => q.tip === 'ay'); const st = App.SETLER.find(x => x.ad === q.s); q.key = 'g:' + g.id; q.sec = App.karistir([g.id].concat(st.uye.filter(u => u.id !== g.id).slice(0, 2).map(u => u.id))); sor.push(q); });
    Depo.D.oturum = { sorular: sor, i: 0, sonuc: [], ts: Date.now(), kapsam: null, kat: 'g', ek: 0, cik: 0 }; location.hash = '#/oturum'; App.rota();
  });
  await bekle(200);
  for (let i = 0; i < 6; i++) { await cevapla(); await s.click('[data-a=sonraki]'); await bekle(60); }
  console.log('  tp soru sayısı:', await s.evaluate(() => Veri.Gl.reduce((t, g) => t + g.I.length, 0)));
  console.log('  görülen:', Object.keys(gorulen).sort().join(' '));
  for (const t of ['bo', 'ck', 'tb', 'tp', 'ay', 'km', 'kr', 'ak', 'sr']) {
    dogru(gorulen[t + '-dogru'] && sonuc[t + '-dogru'], `${t}: doğru cevap → mühür`);
    dogru((gorulen[t + '-yanlis'] && sonuc[t + '-yanlis']), `${t}: yanlış cevap → fark + doğrusu`);
  }
  dogru(sonuc['kr-sik-anlam'] === true, 'kr: cevaptan sonra her Korece şıkkın İngilizcesi görünür');
  dogru(!Object.keys(sonuc).some(k => k.startsWith('kaynak-')), 'her soruda kaynak etiketi: ' + Object.keys(sonuc).filter(k => k.startsWith('kaynak-')).join(','));
  // soruda_kullanma ve tip_yanlis hiçbir soruda yok
  const yasak = await s.evaluate(() => { return Object.values(Veri.C).filter(c => c.soruda_kullanma).map(c => c.id); });
  const kullanilan = await s.evaluate(() => Depo.D.log.map(l => l[1]));
  dogru(!kullanilan.some(k => yasak.some(id => k.includes(id))), 'soruda_kullanma satırları sorulmadı');
}
