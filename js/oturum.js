/* Bugün + oturum motoru (bölüm 1B, 2C, 5): Leitner aralıklı tekrar, karıştırma, üç basamak, bütün soru tipleri, mühür, hata bildir. */
(function (A) {
  'use strict';
  var esc = A.esc, E = A.eylem, V = Veri;
  var ARALIK = [1, 2, 4, 7, 15, 30], N = 20;
  function D() { return Depo.D; }

  // ——— öğe havuzu ———
  function sesVar() { return A.sesVarMi(); }
  function okunusFarkli(o) { return o.yazilis !== o.okunus; }
  function havuz() {
    var h = [];
    V.P.kelimeler.forEach(function (w) { h.push({ key: w.key, t: 'w', u: w.kitap + ' ' + w.ilk, r: ['w:' + w.i], w: w }); });
    V.Gl.forEach(function (g) { h.push({ key: 'g:' + g.id, t: 'g', u: g.u.k, r: ['g:' + g.id], g: g }); });
    Object.keys(V.D).forEach(function (k) { var d = V.D[k]; h.push({ key: k, t: 'd', u: d.u, r: d.ids.map(function (i) { return 'c:' + i; }), d: d }); });
    if (sesVar()) V.P.cumleler.forEach(function (c) { if (c.tur === 'diyalog' && !c.soruda_kullanma && c.ko.length <= 40) h.push({ key: 'k:' + c.id, t: 'k', u: c.kitap + ' ' + c.unite, r: ['c:' + c.id], c: c }); });
    if (!D().ayar.hangulAtla) {
      V.P.hangul.kelimeler.forEach(function (x) { h.push({ key: x.key, t: 'h', u: 'VK1 ' + x.unite, r: ['hk:' + x.i], x: x }); });
      V.P.hangul.okunus.forEach(function (x) { if (okunusFarkli(x)) h.push({ key: x.key, t: 'o', u: 'VK1 ' + x.unite, r: ['ho:' + x.i], x: x }); });
    }
    if (A.mp3Ogeleri) h = h.concat(A.mp3Ogeleri());
    h = h.filter(function (o) { return !A.raporlu(o.r) && soruVar(o); });
    // Yeni öğeler ünite içinde türleri sırayla karıştırarak gelsin (gramer, kelime, diyalog…)
    var say = {}, TS = { g: 0, w: 1, d: 2, h: 3, o: 4, k: 5, m: 6 };
    h.forEach(function (o) { var k = o.u + o.t; say[k] = (say[k] || 0) + 1; o.sn = say[k] * 10 + (TS[o.t] || 0); });
    return h;
  }
  function soruVar(o) { return o.t !== 'g' || gramerSorulari(o.g, 2).length > 0; }

  // Gramer soruları: basamağa göre (1 tanı / 2 tamamla / 3 üret)
  function temizEtiket(l) { return !l.c.soruda_kullanma && !A.raporlu(['l:' + l.i, 'c:' + l.c.id]); }
  function ayirtEtiketleri(g) {
    var setler = A.setleri(g.id).filter(function (s) { return s.mc; });
    if (!setler.length) return [];
    var out = [];
    g.L.forEach(function (l) {
      if (!temizEtiket(l) || l.kurala_uymaz) return;
      setler.forEach(function (s) {
        // aynı cümle + hedef setin başka bir üyesinde de etiketliyse belirsiz: kullanılmaz
        var cakisma = s.uye.some(function (u) { var x = V.G[u.id]; return x !== g && x.L.some(function (m) { return m.cumle_id === l.cumle_id && (m.hedef.indexOf(l.hedef) >= 0 || l.hedef.indexOf(m.hedef) >= 0); }); });
        if (!cakisma) out.push({ tip: 'ay', l: l.i, s: s.ad });
      });
    });
    return out;
  }
  function tipSorulari(g) {
    var out = [];
    g.I.forEach(function (t) {
      t.dogru.forEach(function (id) {
        var c = V.C[id], en = '';
        if (A.raporlu(['c:' + id])) return;
        // Kitabın (○) cümlesinde kitapla doğrulanmış bir hedef birebir geçiyorsa boşluk olur
        var adaylar = [t.g].concat(A.setleri(t.g.id).reduce(function (a, s) { return a.concat(s.uye.map(function (u) { return V.G[u.id]; })); }, []));
        adaylar.forEach(function (x) { x.L.forEach(function (l) { if (c.ko.indexOf(l.hedef) >= 0 && l.hedef.length > en.length) en = l.hedef; }); });
        if (en) out.push({ tip: 'tp', c: id, h: en, ti: t.i });
      });
    });
    return out;
  }
  function gramerSorulari(g, b) {
    var bos = g.L.filter(temizEtiket).map(function (l) { return { tip: 'bo', l: l.i }; });
    if (b === 1) { var ay = ayirtEtiketleri(g); if (ay.length) return ay; }
    if (b === 3 && V.motorTamam) {
      var ck = g.L.filter(function (l) { return temizEtiket(l) && l.yol; }).map(function (l) { return { tip: 'ck', l: l.i }; });
      if (ck.length) return ck;
    }
    var tb = g.T.filter(function (t) { return t.ok && !A.raporlu(['t:' + t.i]); }).map(function (t) { return { tip: 'tb', t: t.i }; });
    var tp = tipSorulari(g);
    return bos.concat(tb.length && bos.length ? [tb[Math.floor(Math.random() * tb.length)]] : tb, tp);
  }
  A.gramerSorulari = gramerSorulari;
  function rastgele(a) { return a[Math.floor(Math.random() * a.length)]; }

  function soruUret(o) {
    var s = D().srs[o.key], k = s ? s.k : 0;
    if (o.t === 'w') return { tip: k >= 2 && (s.n % 2 === 0) ? 'ak' : 'ka', key: o.key };
    if (o.t === 'g') {
      var bas = D().bas[o.g.id] || { b: 1 }, q = rastgele(gramerSorulari(o.g, bas.b));
      if (q.tip === 'ay') {
        var st = A.SETLER.filter(function (x) { return x.ad === q.s; })[0];
        var dig = A.karistir(st.uye.filter(function (u) { return u.id !== o.g.id; })).slice(0, 2);
        q.sec = A.karistir([o.g.id].concat(dig.map(function (u) { return u.id; })));
      }
      q.key = o.key; q.b = bas.b; return q;
    }
    if (o.t === 'd') {
      var ids = o.d.ids.slice(), k2;
      do { k2 = A.karistir(ids.slice()); } while (k2.join() === ids.join());
      return { tip: 'sr', key: o.key, sira: k2 };
    }
    if (o.t === 'k') return { tip: 'dk', key: o.key, c: o.c.id };
    if (o.t === 'h') {
      var ayni = V.P.hangul.kelimeler.filter(function (x) { return x.unite === o.x.unite && x.ko !== o.x.ko && x.en_kitaptan !== o.x.en_kitaptan; });
      var sec = [], gor = {};
      A.karistir(ayni).forEach(function (x) { if (sec.length < 3 && !gor[x.ko]) { gor[x.ko] = 1; sec.push(x.i); } });
      return { tip: 'hk', key: o.key, i: o.x.i, sec: A.karistir(sec.concat([o.x.i])) };
    }
    if (o.t === 'o') return { tip: 'ok', key: o.key, i: o.x.i, sec: A.karistir([0, 1]) };
    if (o.t === 'm') return { tip: 'dn', key: o.key, m: o.m };
  }

  // ——— oturum oluşturma ———
  function sonOran() {
    var L = D().log; if (L.length < 10) return null;
    var s = L.slice(-40); return s.reduce(function (t, l) { return t + l[3]; }, 0) / s.length;
  }
  function acik(u) { return D().acik.indexOf(u) >= 0; }
  function ilkAc() {
    var d = D();
    if (!d.acik.length) d.acik.push(d.ayar.hangulAtla ? 'VK1 2-1' : 'VK1 1-1');
    if (d.ayar.hangulAtla && !acik('VK1 2-1')) d.acik.push('VK1 2-1');
  }
  function siradakiUnite() {
    var d = D();
    for (var i = 0; i < V.hepsi.length; i++) { var u = V.hepsi[i]; if (!acik(u.k) && !(d.ayar.hangulAtla && u.hangul)) return u.k; }
    return null;
  }
  function olustur(kapsam) {
    var d = D(), bugun = A.gunNo(), n = kapsam ? 10 : N;
    ilkAc();
    var H = havuz(), oran = sonOran();
    var uygun = function (o) { return kapsam ? o.u === kapsam : acik(o.u); };
    var tekrar = H.filter(function (o) { return uygun(o) && d.srs[o.key] && d.srs[o.key].d <= bugun; }).sort(function (a, b) { return d.srs[a.key].d - d.srs[b.key].d; });
    var secilen = tekrar.slice(0, n);
    var yeniLimit = kapsam ? n : oran == null ? 10 : oran < 0.7 ? 0 : oran > 0.9 ? 10 : 6;
    function yeniler() { return H.filter(function (o) { return uygun(o) && !d.srs[o.key] && secilen.indexOf(o) < 0; }).sort(function (a, b) { return V.U[a.u].i - V.U[b.u].i || a.sn - b.sn; }); }
    var y = yeniler();
    // Doğru oranı %90'ın üstündeyse (ya da henüz ölçüm yoksa) sıradaki ünite açılır (bölüm 1B.9)
    while (!kapsam && y.length < yeniLimit && (oran == null || oran > 0.9) && siradakiUnite()) { d.acik.push(siradakiUnite()); y = yeniler(); }
    secilen = secilen.concat(y.slice(0, Math.max(0, Math.min(yeniLimit, n - secilen.length))));
    // Karıştırma: seçilen gramerin karıştırılan ikizi de gelir (bölüm 1B.3)
    secilen.slice().forEach(function (o) {
      if (o.t !== 'g' || secilen.length >= n + 3) return;
      A.setleri(o.g.id).forEach(function (s) {
        s.uye.forEach(function (u) {
          var x = H.filter(function (h) { return h.key === 'g:' + u.id; })[0];
          if (x && secilen.indexOf(x) < 0 && acik(x.u) && d.srs[x.key] && secilen.length < n + 3) secilen.push(x);
        });
      });
    });
    // Az kaldıysa erken tekrar (en düşük kutudan)
    if (secilen.length < n && secilen.length > 0 || (secilen.length === 0 && oran != null && oran < 0.7)) {
      H.filter(function (o) { return uygun(o) && d.srs[o.key] && secilen.indexOf(o) < 0; }).sort(function (a, b) { return d.srs[a.key].k - d.srs[b.key].k; })
        .slice(0, n - secilen.length).forEach(function (o) { secilen.push(o); });
    }
    if (!secilen.length) return null;
    // Sıra: karışık; aynı ünite ya da aynı tip art arda gelmesin
    var kar = A.karistir(secilen), sira = [];
    while (kar.length) {
      var son = sira[sira.length - 1], j = 0;
      if (son) for (j = 0; j < kar.length && (kar[j].u === son.u || kar[j].t === son.t); j++) {}
      if (j >= kar.length) j = 0;
      sira.push(kar.splice(j, 1)[0]);
    }
    Depo.kaydet();
    return { sorular: sira.map(soruUret).filter(Boolean), i: 0, sonuc: [], ts: Date.now(), kapsam: kapsam || null, tekrar: [] };
  }
  A.olustur = olustur;

  // ——— kayıt (bölüm 1B.2, 5A) ———
  var sonEylem = Date.now();
  function kaydetCevap(q, ok) {
    var d = D(), bugun = A.gunNo(), s = d.srs[q.key] || { k: 0, n: 0 };
    // aynı gün sonda tekrar sorulan yanlış: doğru cevap kutuyu yükseltmez, yarın yine gelir
    if (!(q.tekrar && ok)) { s.k = ok ? Math.min(6, s.k + 1) : 1; s.d = bugun + ARALIK[s.k - 1]; }
    s.n++; s.s = Date.now();
    d.srs[q.key] = s;
    if (q.key.indexOf('g:') === 0) {
      var gid = q.key.slice(2), b = d.bas[gid] || { b: 1, seri: 0 };
      if (ok) { b.seri++; if (b.seri >= 3 && b.b < 3) { b.b++; b.seri = 0; } } else b.seri = 0;
      d.bas[gid] = b;
    }
    d.log.push([Date.now(), q.key, birim(q), ok ? 1 : 0]);
    if (d.log.length > 6000) d.log = d.log.slice(-6000);
    var gs = A.gunStr(bugun), sn = Math.min(120, Math.round((Date.now() - sonEylem) / 1000));
    d.gunler[gs] = (d.gunler[gs] || 0) + Math.max(sn, 1); sonEylem = Date.now();
    var o = d.oturum; o.sonuc[o.i] = ok ? 1 : 0;
    if (!ok && !q.tekrar) { var t = JSON.parse(JSON.stringify(q)); t.tekrar = 1; o.sorular.push(t); }
    Depo.kaydet();
  }
  function birim(q) {
    var k = q.key;
    if (k.indexOf('w:') === 0) { var w = V.W[k]; return w.kitap + ' ' + w.ilk; }
    if (k.indexOf('g:') === 0) return V.G[k.slice(2)].u.k;
    if (k.indexOf('d:') === 0) return V.D[k].u;
    if (k.indexOf('k:') === 0) { var c = V.C[k.slice(2)]; return c.kitap + ' ' + c.unite; }
    if (k.indexOf('h:') === 0) return 'VK1 ' + V.P.hangul.kelimeler[+k.slice(2)].unite;
    if (k.indexOf('o:') === 0) return 'VK1 ' + V.P.hangul.okunus[+k.slice(2)].unite;
    if (k.indexOf('m:') === 0) return k.slice(2).split('|')[0];
    return q.u || '';
  }

  // ——— Bugün (bölüm 5) ———
  function gununEki() {
    var dil = Math.floor(Date.now() / 216e5), G = V.Gl.filter(function (g) { return g.L.some(temizEtiket); });
    var g = G[dil % G.length], L = g.L.filter(temizEtiket).sort(function (a, b) { return a.c.ko.length - b.c.ko.length; });
    var l = L.filter(function (x) { return x.c.en_kitaptan; })[0] || L[0];
    return { g: g, l: L[dil % Math.min(L.length, 4)] || l };
  }
  A.ekranlar.bugun = function () {
    var d = D(), ay = d.ayar, bugun = A.gunNo(), s = '<div class="ekran">';
    var kalan = ay.sinavTarihi ? Math.ceil((new Date(ay.sinavTarihi + 'T00:00:00').getTime() - new Date(A.gunStr(bugun) + 'T00:00:00').getTime()) / 864e5) : null;
    s += '<div class="ust"><h1>Bugün</h1><span>' + (kalan != null && kalan >= 0 ? '<small class="sayi">Sınava ' + kalan + ' gün</small>' : '') + '<a class="ikon" href="#/ayarlar" aria-label="Ayarlar">' + A.ikon('ayar') + '</a></span></div>';
    var ge = gununEki(), g = ge.g, l = ge.l;
    s += '<div class="gun"><a href="#/u/' + g.kitap + '/' + g.unite + '/gramer/' + g.i + '" style="color:inherit;text-decoration:none;display:block" aria-label="Günün eki: ' + esc(g.yapi) + ', gramer kartını aç">' + A.wg(g.yapi) + '<p class="anlam">' + esc(g.tr) + '</p></a>' +
      '<p class="ko">' + A.cumle(l.c.ko, [l.hedef]) + '</p>' + A.kaynak(l.c) +
      (l.c.en_kitaptan ? '<p class="ceviri" id="gun-en" hidden>' + esc(l.c.en_kitaptan) + '</p>' + A.cevirmeBtn('gun-en') : '') + '</div>';
    // Haftalık şerit (Pazartesi başlar); kaçırılan gün cezalandırılmaz
    var pzt = bugun - ((new Date().getDay() + 6) % 7), kare = '', sayi = 0;
    for (var i = 0; i < 7; i++) {
      var g2 = A.gunStr(pzt + i), dolu = (d.gunler[g2] || 0) > 0; if (dolu) sayi++;
      kare += '<i class="' + (dolu ? 'd' : '') + (pzt + i === bugun ? ' b' : '') + (pzt + i === bugun && A.seritAnim ? ' yeni' : '') + '"></i>';
    }
    A.seritAnim = false;
    var dk = Math.round((d.gunler[A.gunStr(bugun)] || 0) / 60);
    s += '<div class="serit" role="img" aria-label="Bu hafta ' + sayi + ' gün çalışıldı">' + kare + '</div><div class="gunler" aria-hidden="true"><span>Pt</span><span>Sa</span><span>Ça</span><span>Pe</span><span>Cu</span><span>Ct</span><span>Pz</span></div>';
    s += '<p class="kaynak sayi">Bugün ' + dk + ' / ' + ay.gunluk + ' dk</p>';
    var o = d.oturum, devam = o && !o.kapsam && o.i < o.sorular.length;
    s += '<div class="basla">' + (devam ? '<button class="buton" type="button" data-a="devam">Devam et (' + o.i + '/' + o.sorular.length + ')</button>' : '<button class="buton" type="button" data-a="basla">Başla</button>') +
      '<small>En çok ' + N + ' soru · günlük hedef ' + D().ayar.gunluk + ' dk</small><p class="not" id="bos-not" role="status"></p></div>';
    if (d.sonOzet && d.sonOzet.gun === bugun) s += '<div class="ozet" role="status"><p><b>Son oturum</b></p>' + d.sonOzet.html + '</div>';
    var p1 = A.hakim(function (k) { return k.indexOf('VK1') === 0; }, 100), p2 = A.hakim(function (k) { return k.indexOf('VK2') === 0; }, 100);
    s += '<div class="hakim" aria-label="Hâkimiyet: son 100 denemenin doğru oranı">' + [['VK1', p1], ['VK2', p2]].map(function (x) {
      return A.etiket(x[0], x[0]) + '<div class="cubuk"><i style="width:' + (x[1] || 0) + '%;background:var(--' + x[0].toLowerCase() + ')"></i></div>' + A.yuzde(x[1]);
    }).join('') + '</div><p class="kaynak">Hâkimiyet: son denemelerdeki doğru oranı. Tahmini TOPIK puanı yok; gerçek puan Sınav sekmesinde.</p></div>';
    A.ciz(s);
  };
  E.basla = function () {
    var o = olustur(null);
    if (!o) { document.getElementById('bos-not').textContent = 'Bugün tekrar edecek kart yok. Kitap\'tan yeni bir ünite aç.'; return; }
    D().oturum = o; Depo.kaydet(); sonEylem = Date.now(); git();
  };
  function git() { if (location.hash === '#/oturum') A.rota(); else location.hash = '#/oturum'; }
  E.devam = function () { sonEylem = Date.now(); git(); };
  A.uniteOturumu = function (uk) {
    var d = D(); if (!acik(uk)) d.acik.push(uk);
    var o = olustur(uk);
    if (!o) { A.bildir('Bu ünitede şu an sorulacak öğe yok.'); return; }
    d.oturum = o; Depo.kaydet(); sonEylem = Date.now(); git();
  };

  // ——— soru ekranı ———
  var durum = null; // { secim, cevap, bitti }
  function q() { var o = D().oturum; return o && o.sorular[o.i]; }
  function giris(ph) {
    var k = D().ayar.klavye ? '' : '<p class="not" id="klavye-not">Korece klavye gerekli: Ayarlar → Genel → Klavye → Klavyeler → Korece. <button class="acik" type="button" data-a="klavyeTamam" style="padding:0;min-height:44px">Tamam</button></p>';
    return k + '<label class="gizli" for="cevap">Cevabın</label><input id="cevap" class="giris ko" lang="ko" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="' + (ph || 'Korece yaz') + '"><div id="onizleme" aria-hidden="true"></div>';
  }
  E.klavyeTamam = function () { D().ayar.klavye = true; Depo.kaydet(); var n = document.getElementById('klavye-not'); if (n) n.remove(); };
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'cevap') return;
    var v = e.target.value, p = document.getElementById('onizleme'), eski = p.dataset.v || '';
    p.innerHTML = v.trim() ? A.wg(v.trim(), 'kucuk') : '';
    if (v.length > eski.length) { var sp = p.querySelectorAll('span'); if (sp.length) sp[sp.length - 1].classList.add('d'); }
    p.dataset.v = v;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.id === 'cevap') { e.preventDefault(); var b = document.querySelector('[data-a=kontrol]'); if (b) b.click(); }
  });
  function kaynakSoru(c) { return A.kaynak(c); }
  function cumleSoru(c, h) { return '<p class="ko" style="margin:0">' + A.cumle(c.ko, [h], true) + '</p>' + kaynakSoru(c); }
  function soruBasi(metin, anahtar) { return '<p class="soru">' + A.bayrak(anahtar) + metin + '</p>'; }
  function govde(x) {
    var l, c, w, g, t;
    switch (x.tip) {
      case 'bo': l = V.P.ornekler[x.l]; return soruBasi('Boşluğu doldur' + (l.sozluk_bicimi ? ' (' + esc(l.sozluk_bicimi) + ')' : '') + ' · <span class="ko">' + esc(l.g.yapi) + '</span>', 'l:' + l.i) + cumleSoru(l.c, l.hedef) + giris();
      case 'ck': l = V.P.ornekler[x.l]; return soruBasi('Çekimi yaz (' + esc(l.sozluk_bicimi) + ' + <span class="ko">' + esc(l.g.yapi) + '</span>)', 'l:' + l.i) + cumleSoru(l.c, l.hedef) + giris();
      case 'tb': t = V.P.cekim[x.t]; return soruBasi('Kitabın tablosu: sonucu yaz', 't:' + t.i) + '<p class="yapi ko" style="font-size:1.5rem">' + esc(t.sol) + ' + ' + esc(t.ek) + ' → ?</p><p class="kaynak">' + A.etiket(t.kitap, t.kitap + ' ' + t.unite) + '&nbsp; kitabın tablosu, s. ' + t.sayfa + ' · ' + esc(t.gramer) + '</p>' + giris();
      case 'tp': c = V.C[x.c]; return soruBasi('Kitabın ipucundaki doğru (○) cümle: boşluğu doldur', 'c:' + c.id) + cumleSoru(c, x.h) + giris();
      case 'ay':
        l = V.P.ornekler[x.l];
        return soruBasi('Altı çizili yapı hangisi? (' + esc(x.s) + ')', 'l:' + l.i) + '<p class="ko" style="margin:0">' + A.cumle(l.c.ko, [l.hedef]) + '</p>' + kaynakSoru(l.c) +
          '<div class="secenekler" role="group" aria-label="Seçenekler">' + x.sec.map(function (id, i) {
            var gg = V.G[id], st = A.SETLER.filter(function (s) { return s.ad === x.s; })[0], ay = st.uye.filter(function (u) { return u.id === id; })[0];
            return '<button type="button" data-a="sec" data-v="' + i + '" aria-pressed="false"><span class="ko">' + esc(gg.yapi) + '</span> <small>' + esc(ay.ayrim) + ' · ' + gg.kitap + ' ' + gg.unite + '</small></button>';
          }).join('') + '</div>';
      case 'ka': w = V.W[x.key]; return soruBasi('Bu kelimeyi biliyor musun?', 'w:' + w.i) + '<div class="kart" id="kart"><span class="buyuk">' + esc(w.ko) + '</span></div><p class="kaynak">' + A.etiket(w.kitap, w.kitap + ' ' + w.ilk) + '&nbsp; dizin, s. ' + w.sayfa.join(', ') + '</p>';
      case 'ak': w = V.W[x.key]; return soruBasi('Korecesini yaz', 'w:' + w.i) + '<div class="kart" style="animation:none">' + A.anlam(w) + '</div><p class="kaynak">' + A.etiket(w.kitap, w.kitap + ' ' + w.ilk) + '&nbsp; dizin, s. ' + w.sayfa.join(', ') + '</p>' + giris();
      case 'sr':
        var dd = V.D[x.key];
        return soruBasi('Diyaloğu sırala: satırlara konuşma sırasıyla dokun', 'c:' + dd.ids[0]) + '<div class="sira" role="group" aria-label="Diyalog satırları">' + x.sira.map(function (id) {
          var cc = V.C[id]; return '<button type="button" data-a="sirala" data-v="' + esc(id) + '"><b aria-hidden="true"></b><span class="ko"><span class="kim">' + esc(cc.konusan) + '</span>' + esc(cc.ko) + '</span></button>';
        }).join('') + '</div>' + A.kaynak(V.C[dd.ids[0]]);
      case 'dk': c = V.C[x.c]; return soruBasi('Dinle ve yaz', 'c:' + c.id) + '<div class="ikili" style="margin:.5rem 0"><button class="buton ikinci" type="button" data-a="soyle" data-v="1">' + A.ikon('ses', 20) + ' Dinle</button><button class="buton ikinci" type="button" data-a="soyle" data-v="0.6">Yavaş</button></div><p class="kaynak">Bilgisayar sesi (iOS Korece sesi), kitabın kaydı değil · ' + c.kitap + ' ' + c.unite + ', s. ' + c.sayfa + '</p>' + giris('Duyduğunu Korece yaz');
      case 'hk':
        var hk = V.P.hangul.kelimeler[x.i];
        return soruBasi('Hangi kelime?', 'hk:' + hk.i) + '<div class="kart" style="animation:none">' + A.anlam({ en: hk.en_kitaptan, tr: hk.turkce, ck: hk.ceviri_kontrol }) + '</div><p class="kaynak">VK1 ' + esc(hk.unite) + ' · resim kitapta s. ' + hk.sayfa + '</p>' +
          '<div class="secenekler ikili" role="group" aria-label="Seçenekler">' + x.sec.map(function (i, j) { return '<button type="button" data-a="sec" data-v="' + j + '" aria-pressed="false" class="ko" style="font:700 1.5rem var(--han);text-align:center">' + esc(V.P.hangul.kelimeler[i].ko) + '</button>'; }).join('') + '</div>';
      case 'ok':
        var o = V.P.hangul.okunus[x.i], s = [o.okunus, o.yazilis];
        return soruBasi('Nasıl okunur?', 'ho:' + o.i) + '<p class="okunus" style="display:block"><span class="y" style="font-size:2.125rem">' + esc(o.yazilis) + '</span></p><p class="kaynak">VK1 1-3 ' + esc(o.konu) + ', s. ' + o.sayfa + '</p>' +
          '<div class="secenekler ikili" role="group" aria-label="Seçenekler">' + x.sec.map(function (i, j) { return '<button type="button" data-a="sec" data-v="' + j + '" aria-pressed="false" style="text-align:center;font-size:1.25rem">[' + esc(s[i]) + ']</button>'; }).join('') + '</div>';
      case 'dn': return A.dinleSoru ? A.dinleSoru(x) : '';
    }
    return '';
  }
  function dogruCevap(x) {
    switch (x.tip) {
      case 'bo': case 'ck': return [V.P.ornekler[x.l].hedef];
      case 'tb': return [V.P.cekim[x.t].sonuc];
      case 'tp': return [x.h];
      case 'dk': return [V.C[x.c].ko];
      case 'ak': var w = V.W[x.key]; return V.P.kelimeler.filter(function (v) { return v.en === w.en; }).map(function (v) { return v.ko; });
    }
    return [];
  }
  var YAZILI = { bo: 1, ck: 1, tb: 1, tp: 1, dk: 1, ak: 1 }, SECMELI = { ay: 1, hk: 1, ok: 1 };

  A.ekranlar.oturum = function () {
    var o = D().oturum;
    if (!o) { location.hash = '#/bugun'; return; }
    if (o.i >= o.sorular.length) return bitir();
    var x = q(); durum = { secim: null, sira: [], bitti: false, t: Date.now() };
    var s = '<div class="ekran"><div class="oturum-ust"><button class="ikon sol" type="button" data-a="oturumKapat" aria-label="Oturumu kapat (ilerleme kaydedilir)">' + A.ikon('kapat') + '</button>' +
      '<div class="ilerleme" role="progressbar" aria-label="İlerleme" aria-valuenow="' + o.i + '" aria-valuemin="0" aria-valuemax="' + o.sorular.length + '"><i style="transform:scaleX(' + (o.i / o.sorular.length) + ')"></i></div><small class="sayi kaynak" style="margin:0">' + (o.i + 1) + '/' + o.sorular.length + '</small></div>';
    if (x.tekrar) s += '<p class="kaynak" style="margin:0 0 .5rem">Bu oturumda yanlış yapılan soru, bir kez daha</p>';
    s += '<div id="soru">' + govde(x) + '</div><div id="geri" aria-live="polite"></div><div id="dugmeler">';
    if (x.tip === 'ka') s += '<div class="ikili"><button class="buton" type="button" data-a="oz" data-v="1">Bildim</button><button class="buton ikinci" type="button" data-a="oz" data-v="0">Bilemedim</button></div>';
    else if (x.tip === 'dn') s += '';
    else s += '<button class="buton" type="button" data-a="kontrol"' + (SECMELI[x.tip] || x.tip === 'sr' ? ' disabled' : '') + '>Kontrol et</button>' + (YAZILI[x.tip] ? '<button class="acik" type="button" data-a="bilmiyorum" style="display:block;margin:4px auto 0">Bilmiyorum</button>' : '');
    A.ciz(s + '</div></div>');
    var inp = document.getElementById('cevap');
    if (inp && !('ontouchstart' in window)) inp.focus();
  };
  E.oturumKapat = function () { location.hash = '#/bugun'; };
  E.sec = function (el) {
    if (durum.bitti) return;
    Array.prototype.forEach.call(el.parentNode.children, function (b) { b.setAttribute('aria-pressed', String(b === el)); });
    durum.secim = +el.dataset.v; document.querySelector('[data-a=kontrol]').disabled = false;
  };
  E.sirala = function (el) {
    if (durum.bitti) return;
    var id = el.dataset.v, i = durum.sira.indexOf(id);
    if (i >= 0) durum.sira.splice(i); else durum.sira.push(id);
    Array.prototype.forEach.call(el.parentNode.children, function (b) {
      var j = durum.sira.indexOf(b.dataset.v); b.querySelector('b').textContent = j >= 0 ? j + 1 : ''; b.classList.toggle('secili', j >= 0);
      b.setAttribute('aria-label', (j >= 0 ? (j + 1) + '. satır: ' : 'Sıralanmadı: ') + b.textContent.replace(/^\d+/, ''));
    });
    document.querySelector('[data-a=kontrol]').disabled = durum.sira.length !== el.parentNode.children.length;
  };
  E.soyle = function (el) {
    var c = V.C[q().c], u = new SpeechSynthesisUtterance(c.ko), v = speechSynthesis.getVoices().filter(function (x) { return /^ko/i.test(x.lang); })[0];
    if (!v) { A.bildir('Bu cihazda Korece ses yok: Ayarlar → Erişilebilirlik → Seslendirilen İçerik → Sesler → Korece'); return; }
    u.voice = v; u.lang = v.lang; u.rate = +el.dataset.v; speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  E.bilmiyorum = function () { degerlendir(''); };
  E.kontrol = function () {
    var x = q();
    if (durum.bitti) return sonraki();
    if (YAZILI[x.tip]) { var v = document.getElementById('cevap').value; if (!v.trim()) { document.getElementById('cevap').focus(); return; } degerlendir(v); }
    else degerlendir(null);
  };
  E.oz = function (el) {
    if (durum.bitti) return;
    var ok = el.dataset.v === '1', w = V.W[q().key], k = document.getElementById('kart');
    k.outerHTML = '<div class="kart" id="kart"><div><span class="buyuk">' + esc(w.ko) + '</span>' + A.anlam(w) + '</div></div>';
    sonuc(ok, ok ? '' : '<div class="geri"><p>Anlamı yukarıda. Bu kelime yarın tekrar gelecek.</p></div>', true);
  };
  // "Bildim" dedikten sonra anlam farklı çıktıysa: yanlış olarak düzeltilir
  E.aslinda = function () {
    var x = q(), d = D(), o = d.oturum, s = d.srs[x.key];
    s.k = 1; s.d = A.gunNo() + 1; d.log[d.log.length - 1][3] = 0; o.sonuc[o.i] = 0;
    if (!x.tekrar) { var t = JSON.parse(JSON.stringify(x)); t.tekrar = 1; o.sorular.push(t); }
    Depo.kaydet(); document.getElementById('aslinda').remove(); A.bildir('Bilemedim olarak kaydedildi');
  };
  E.sonraki = sonraki;
  A.oturumSonuc = function (ok, geri) { sonuc(ok, geri); };
  A.oturumSoru = q; A.dogruCevap = dogruCevap;

  // Hece hece karşılaştırma: yazılanın kitaptaki biçimde olmayan heceleri işaretlenir (LCS)
  function fark(y, d) {
    y = A.nfc(y); d = A.nfc(d);
    var m = y.length, n = d.length, T = [], i, j;
    for (i = 0; i <= m; i++) { T[i] = []; for (j = 0; j <= n; j++) T[i][j] = 0; }
    for (i = m - 1; i >= 0; i--) for (j = n - 1; j >= 0; j--) T[i][j] = y[i] === d[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
    var iy = {}; i = 0; j = 0;
    while (i < m && j < n) { if (y[i] === d[j]) { iy[i] = 1; i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
    var s = '';
    for (i = 0; i < m; i++) s += '<span' + (iy[i] || y[i] === ' ' ? (/[가-힣]/.test(y[i]) || y[i] === ' ' ? '' : ' class="n"') : ' class="yanlis"') + '>' + (y[i] === ' ' ? '&nbsp;' : esc(y[i])) + '</span>';
    return '<div class="wg" aria-label="Senin cevabın: ' + esc(y) + '">' + s + '</div>';
  }
  function kural(g) { return '<p><b class="ko">' + esc(g.yapi) + ':</b> ' + esc(g.tr) + '</p><p class="kaynak" style="margin:0">' + A.gKaynak(g) + '</p>'; }
  function ikiz(g) {
    var s = A.setleri(g.id), l = [];
    s.forEach(function (st) { st.uye.forEach(function (u) { if (u.id !== g.id) l.push(A.gLink(V.G[u.id], '<span class="ko">' + esc(V.G[u.id].yapi) + '</span>')); }); });
    return l.length ? '<p class="ikiz">Karıştırılan: ' + l.slice(0, 3).join(' · ') + '</p>' : '';
  }
  function degerlendir(v) {
    var x = q(), ok, dogru = dogruCevap(x), geri = '', g = x.key.indexOf('g:') === 0 ? V.G[x.key.slice(2)] : null, ac = '';
    if (YAZILI[x.tip]) ok = v !== '' && dogru.some(function (d) { return A.esit(v, d); });
    else if (x.tip === 'ay') ok = x.sec[durum.secim] === x.key.slice(2);
    else if (x.tip === 'hk') ok = x.sec[durum.secim] === x.i;
    else if (x.tip === 'ok') ok = x.sec[durum.secim] === 0;
    else if (x.tip === 'sr') ok = durum.sira.join() === V.D[x.key].ids.join();
    var d0 = dogru[0];
    // İngilizcesi ancak denemeden sonra açılır (bölüm 1B.1)
    var cEn = { bo: 1, ck: 1, tp: 1, dk: 1, ay: 1 }[x.tip] ? (x.c ? V.C[x.c] : V.P.ornekler[x.l].c) : null;
    if (cEn && cEn.en_kitaptan) ac = '<p class="ceviri" id="s-en" hidden>' + esc(cEn.en_kitaptan) + '</p>' + A.cevirmeBtn('s-en');
    if (ok) {
      var not = g ? kural(g) : x.tip === 'ok' || x.tip === 'hk' ? '<p>Kitaptaki gibi.</p>' : '';
      if (x.tip === 'tp') { var t = V.P.ipuclari[x.ti]; not = '<p>' + esc(t.aciklama_tr) + '</p><p class="kaynak" style="margin:0">Kitabın ipucu · ' + t.kitap + ' s. ' + t.sayfa + '</p>'; }
      if (x.tip === 'ay') { var sg = V.G[x.key.slice(2)]; not = kural(sg); }
      geri = (YAZILI[x.tip] ? '<div class="cevap-d">' + A.wg(A.nfc(v).trim()) + '<div class="muhur" role="img" aria-label="Doğru">참<br>잘했어요</div></div>' : '<div class="cevap-d"><div class="muhur" role="img" aria-label="Doğru" style="top:-10px">참<br>잘했어요</div></div>') + (not ? '<div class="dogru-not">' + not + '</div>' : '') + ac;
    } else {
      var y = '';
      if (YAZILI[x.tip]) {
        y = (v ? '<div class="cevap-al"><small>Senin cevabın</small>' + fark(v.trim(), d0) + '</div>' : '') + '<div class="cevap-al dogrusu"><small>Doğrusu</small>' + A.wg(d0) + '</div>';
      }
      if (x.tip === 'ay') y = '<p><b>Doğrusu:</b> <span class="ko">' + esc(V.G[x.key.slice(2)].yapi) + '</span></p>';
      if (x.tip === 'hk') y = '<p><b>Doğrusu:</b> <span class="ko">' + esc(V.P.hangul.kelimeler[x.i].ko) + '</span></p>';
      if (x.tip === 'ok') y = '<p><b>Doğrusu:</b> [' + esc(V.P.hangul.okunus[x.i].okunus) + ']</p>';
      if (x.tip === 'sr') y = '<div class="dogru-sira"><p><b>Doğrusu:</b></p><div class="diyalog ko">' + V.D[x.key].ids.map(function (id) { var c = V.C[id]; return '<p><span class="kim">' + esc(c.konusan) + '</span><span>' + esc(c.ko) + '</span></p>'; }).join('') + '</div></div>';
      var anim = '';
      if (x.tip === 'ck') { var l = V.P.ornekler[x.l]; anim = A.sahne(l.sozluk_bicimi, l.yol.yol[0], l.hedef); }
      var acik = g ? kural(g) + ikiz(g) : '';
      if (x.tip === 'tp') { var t2 = V.P.ipuclari[x.ti]; acik = '<p>' + esc(t2.aciklama_tr) + '</p><p class="kaynak" style="margin:0">Kitabın ipucu · ' + t2.kitap + ' s. ' + t2.sayfa + '</p>'; }
      if (x.tip === 'ok') { var hp = (V.P.hangul.ipucu || [])[0]; acik = '<p>Kitabın okunuş tablosu: VK1 s. ' + V.P.hangul.okunus[x.i].sayfa + '</p>'; void hp; }
      if (x.tip === 'ak' || x.tip === 'hk') acik = '<p>Kelime dizini: ' + (x.tip === 'ak' ? V.W[x.key].kitap + ' s. ' + V.W[x.key].sayfa.join(', ') : 'VK1 s. ' + V.P.hangul.kelimeler[x.i].sayfa) + '</p>';
      geri = y + anim + '<div class="geri">' + acik + '<p class="ikiz">Bu soru yarın tekrar gelecek' + (x.tekrar ? '.' : ', bu oturumun sonunda da bir kez.') + '</p></div>' + ac;
    }
    sonuc(ok, geri);
  }
  function sonuc(ok, geri, oz) {
    var x = q();
    durum.bitti = true;
    kaydetCevap(x, ok);
    var inp = document.getElementById('cevap'); if (inp) { inp.readOnly = true; inp.blur(); }
    Array.prototype.forEach.call(document.querySelectorAll('.secenekler button,.sira button'), function (b) { b.disabled = true; });
    if (durum.secim != null) { var bs = document.querySelectorAll('.secenekler button'); if (bs[durum.secim]) bs[durum.secim].classList.add(ok ? 'dogru-sec' : 'yanlis-sec'); }
    document.getElementById('geri').innerHTML = geri;
    document.getElementById('dugmeler').innerHTML = (oz && ok ? '<button class="acik" id="aslinda" type="button" data-a="aslinda" style="display:block;margin:0 auto">Aslında bilemedim</button>' : '') + '<button class="buton" type="button" data-a="sonraki">Sonraki</button>';
    var b = document.querySelector('[data-a=sonraki]'); if (b) b.focus();
  }
  function sonraki() { var o = D().oturum; o.i++; Depo.kaydet(); if (o.i >= o.sorular.length) bitir(); else A.rota(); var e = document.getElementById('ekran'); e.scrollTop = 0; }
  A.raporSonrasi = function () {
    if (location.hash !== '#/oturum') return;
    var o = D().oturum; if (!o || durum.bitti) return;
    o.sonuc[o.i] = null; sonraki();
  };

  // ——— oturum sonu özeti (gerçek sayılar) ———
  function bitir() {
    var d = D(), o = d.oturum, w = 0, gy = [], top = 0, dg = 0, gor = {};
    o.sorular.forEach(function (x, i) {
      var r = o.sonuc[i]; if (r == null) return; top++; dg += r;
      if (x.key.indexOf('w:') === 0 && r && !x.tekrar) w++;
      if (x.key.indexOf('g:') === 0 && !r && !gor[x.key]) { gor[x.key] = 1; gy.push(V.G[x.key.slice(2)]); }
    });
    var cift = [];
    gy.forEach(function (g, i) { gy.slice(i + 1).forEach(function (h) { if (A.setleri(g.id).some(function (s) { return s.uye.some(function (u) { return u.id === h.id; }); })) cift.push(g.yapi + ' ↔ ' + h.yapi); }); });
    var html = '<p class="sayi">' + top + ' cevap, ' + dg + ' doğru.</p>' + (w ? '<p>' + w + ' kelime pekişti.</p>' : '') +
      (gy.length ? '<p>' + gy.length + ' gramer zorlandı: <span class="ko">' + esc(cift.length ? cift.join(', ') : gy.map(function (g) { return g.yapi; }).join(', ')) + '</span>. Yarın tekrar gelecekler.</p>' : '<p>Zorlanılan gramer yok.</p>');
    d.sonOzet = { gun: A.gunNo(), html: html };
    d.oturum = null; Depo.kaydet(); A.seritAnim = true;
    A.ciz('<div class="ekran"><h1>Oturum bitti</h1><div class="ozet" role="status">' + html + '</div><a class="buton" href="#/bugun" style="display:grid;place-items:center;text-decoration:none;margin-top:1.25rem">Bugün\'e dön</a></div>');
  }
})(App);
