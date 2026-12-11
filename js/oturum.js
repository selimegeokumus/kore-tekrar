/* Tekrar ekranı + oturum motoru: kategori kategori rastgele tekrar, Yanlışlarım, Leitner (yanlışlar geri gelir), soru tipleri, mühür, hata bildir. */
(function (A) {
  'use strict';
  var esc = A.esc, E = A.eylem, V = Veri;
  var ARALIK = [1, 2, 4, 7, 15, 30], N = 20;
  function D() { return Depo.D; }

  // ——— öğe havuzu ———
  function havuz() {
    var h = [];
    V.P.kelimeler.forEach(function (w) { h.push({ key: w.key, t: 'w', u: w.kitap + ' ' + w.ilk, r: ['w:' + w.i], w: w }); });
    V.Gl.forEach(function (g) { h.push({ key: 'g:' + g.id, t: 'g', u: g.u.k, r: ['g:' + g.id], g: g }); });
    Object.keys(V.D).forEach(function (k) { var d = V.D[k]; h.push({ key: k, t: 'd', u: d.u, r: d.ids.map(function (i) { return 'c:' + i; }), d: d }); });
    if (A.sesVarMi()) V.P.cumleler.forEach(function (c) { if (c.tur === 'diyalog' && !c.soruda_kullanma && c.ko.length <= 40) h.push({ key: 'k:' + c.id, t: 'k', u: c.kitap + ' ' + c.unite, r: ['c:' + c.id], c: c }); });
    return h.filter(function (o) { return !A.raporlu(o.r) && soruVar(o); });
  }
  function soruVar(o) { return o.t !== 'g' || gramerSorulari(o.g).length > 0; }

  // Gramer soruları: basamak yok (iki kitap bitti); her seferinde rastgele bir soru tipi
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
  function gramerTurleri(g) {
    var T = {
      bo: g.L.filter(temizEtiket).map(function (l) { return { tip: 'bo', l: l.i }; }),
      tb: g.T.filter(function (t) { return t.ok && !A.raporlu(['t:' + t.i]); }).map(function (t) { return { tip: 'tb', t: t.i }; }),
      ay: ayirtEtiketleri(g), tp: tipSorulari(g),
      ck: V.motorTamam ? g.L.filter(function (l) { return temizEtiket(l) && l.yol; }).map(function (l) { return { tip: 'ck', l: l.i }; }) : []
    };
    return Object.keys(T).filter(function (k) { return T[k].length; }).map(function (k) { return T[k]; });
  }
  function gramerSorulari(g) { return [].concat.apply([], gramerTurleri(g)); }
  A.gramerSorulari = gramerSorulari;
  function rastgele(a) { return a[Math.floor(Math.random() * a.length)]; }

  // Anlamın sözcükleri ("to go (somewhere)" → go, somewhere): eş anlamlı şıkları elemek için
  function sozler(en) { return en.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/^to /, '').split(/[^a-z']+/).filter(function (x) { return x.length > 2 && !/^(the|and|for|someone|something|one's|with)$/.test(x); }); }
  function fiil(w) { return /^to /i.test(w.en); }
  function kelimeSec(w) {
    var S = sozler(w.en), gor = {}, sec = [w.i];
    gor[w.en] = gor[w.ko] = 1;
    function uygun(v) { return !gor[v.en] && !gor[v.ko] && fiil(v) === fiil(w) && !sozler(v.en).some(function (x) { return S.indexOf(x) >= 0; }); }
    // çeldiriciler: önce aynı ünite, sonra aynı kitap, sonra her yer
    [function (v) { return v.kitap === w.kitap && v.ilk === w.ilk; }, function (v) { return v.kitap === w.kitap; }, function () { return true; }].forEach(function (f) {
      A.karistir(V.P.kelimeler.filter(f)).forEach(function (v) { if (sec.length < 4 && uygun(v)) { gor[v.en] = gor[v.ko] = 1; sec.push(v.i); } });
    });
    return A.karistir(sec);
  }
  function soruUret(o) {
    var s = D().srs[o.key];
    if (o.t === 'w') {
      // Kelime: Korece → anlam ya da anlam → Korece (çoktan seçmeli); bilinen kelimede yazarak da sorulur
      var tip = rastgele(s && s.k >= 2 ? ['km', 'kr', 'ak'] : ['km', 'kr']);
      return tip === 'ak' ? { tip: 'ak', key: o.key } : { tip: tip, key: o.key, sec: kelimeSec(o.w) };
    }
    if (o.t === 'g') return gramerSorusu(o.g, rastgele(rastgele(gramerTurleri(o.g))));
    if (o.t === 'd') return { tip: 'sr', key: o.key, sira: karisikSira(o.d.ids) };
    if (o.t === 'k') return { tip: 'dk', key: o.key, c: o.c.id };
  }
  function karisikSira(ids) { var k; do { k = A.karistir(ids.slice()); } while (k.join() === ids.join()); return k; }
  function gramerSorusu(g, q) {
    q = JSON.parse(JSON.stringify(q)); q.key = 'g:' + g.id;
    if (q.tip === 'ay') {
      var st = A.SETLER.filter(function (x) { return x.ad === q.s; })[0];
      q.sec = A.karistir([g.id].concat(A.karistir(st.uye.filter(function (u) { return u.id !== g.id; })).slice(0, 2).map(function (u) { return u.id; })));
    }
    return q;
  }

  // ——— oturum oluşturma ———
  // İki kitap da bitti (kullanıcı isteği): kitap sırası, ünite kilidi, günlük hedef yok.
  // Kategori seçilir (kelime, gramer…); önce o kategoride vadesi gelenler (yanlış yapılanlar geri gelir), kalan yer rastgele.
  var KAT = [
    ['karisik', 'Karışık', 'Gramer, kelime, diyalog, dikte', 'gwdk'],
    ['g', 'Gramer', 'Boşluk, çekim, tablo, ayırt etme', 'g'],
    ['w', 'Kelime', 'Çoktan seçmeli, iki yönlü', 'w'],
    ['d', 'Diyalog', 'Satırları konuşma sırasına diz', 'd'],
    ['k', 'Dikte', 'Cümleyi dinle, yaz (cihaz sesi)', 'k']
  ];
  function gorulme(o) { var x = D().srs[o.key]; return x ? x.s || 1 : 0; }
  function olustur(kapsam, kat) {
    var d = D(), bugun = A.gunNo(), n = kapsam ? 10 : N, K = KAT.filter(function (x) { return x[0] === kat; })[0] || KAT[0];
    var H = havuz();
    var uygun = function (o) {
      if (kapsam) return o.u === kapsam;
      return K[3].indexOf(o.t) >= 0;
    };
    var secilen = A.karistir(H.filter(function (o) { return uygun(o) && d.srs[o.key] && d.srs[o.key].d <= bugun; })).slice(0, kapsam ? n : Math.ceil(n / 2));
    // Karışıkta türler sırayla gelir: 8 yerde gramer 3, kelime 3, diyalog ve dikte birer
    var tur = {};
    // Her türde: hiç görülmeyenler, sonra en uzun süredir görülmeyenler (eşitlikte rastgele); kuyruğun sonundan alınır
    A.karistir(H.filter(function (o) { return uygun(o) && secilen.indexOf(o) < 0; }))
      .sort(function (a, b) { return gorulme(b) - gorulme(a); })
      .forEach(function (o) { (tur[o.t] = tur[o.t] || []).push(o); });
    var DONGU = K[0] === 'karisik' && !kapsam ? 'gwgwdkgw' : K[3] + 'gwdk';
    for (var k = 0, bos = 0; secilen.length < n && bos < DONGU.length; k++) {
      var t = tur[DONGU[k % DONGU.length]];
      if (t && t.length) { secilen.push(t.pop()); bos = 0; } else bos++;
    }
    // Karıştırma: seçilen gramerin karıştırılan ikizi de gelir (bölüm 1B.3)
    secilen.slice().forEach(function (o) {
      if (o.t !== 'g' || secilen.length >= n + 3) return;
      A.setleri(o.g.id).forEach(function (s) {
        s.uye.forEach(function (u) {
          var x = H.filter(function (h) { return h.key === 'g:' + u.id; })[0];
          if (x && secilen.indexOf(x) < 0 && uygun(x) && d.srs[x.key] && secilen.length < n + 3) secilen.push(x);
        });
      });
    });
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
    return { sorular: sira.map(soruUret).filter(Boolean), i: 0, sonuc: [], ts: Date.now(), kapsam: kapsam || null, kat: K[0], ek: 0, cik: 0 };
  }
  A.olustur = olustur;

  // ——— Yanlışlarım: yanlış yapılan (ve sınavda boş bırakılan) her soru buraya düşer;
  // sonradan iki kez üst üste doğru yapılınca çıkar. Kelimede yön önemsiz (kelime kendisi), gramerde aynı cümle sorulur.
  function yid(q) { return q.key.indexOf('w:') === 0 ? q.key : q.key + '|' + q.tip + '|' + (q.l != null ? q.l : q.t != null ? q.t : q.c || ''); }
  function sade(q) { var x = JSON.parse(JSON.stringify(q)); delete x.tekrar; delete x.sec; delete x.sira; return x; }
  A.yanlisEkle = function (q) {
    var Y = D().yanlis, k = yid(q), y = Y[k] || { q: sade(q), n: 0 };
    y.n++; y.d = 0; y.s = Date.now(); Y[k] = y;
    return y.n === 1;
  };
  function yanlisDogru(q) {
    var Y = D().yanlis, k = yid(q), y = Y[k];
    if (!y || q.tekrar) return false;
    y.d = (y.d || 0) + 1;
    if (y.d >= 2) { delete Y[k]; return true; }
    return false;
  }
  function yanlisSorusu(y) {
    var q = y.q, w;
    if (q.tip === 'ts') return A.topikSoru(q.key) ? { tip: 'ts', key: q.key } : null;
    if (q.key.indexOf('w:') === 0) { w = V.W[q.key]; return w && soruUret({ t: 'w', key: q.key, w: w }); }
    if (q.key.indexOf('g:') === 0) { var g = V.G[q.key.slice(2)]; return g && gramerSorusu(g, q); }
    if (q.tip === 'sr') return V.D[q.key] && { tip: 'sr', key: q.key, sira: karisikSira(V.D[q.key].ids) };
    return q.tip === 'dk' && !A.sesVarMi() ? null : q;
  }
  function yanlisOturumu() {
    var Y = D().yanlis, L = A.karistir(Object.keys(Y).map(function (k) { return Y[k]; })).sort(function (a, b) { return (a.d || 0) - (b.d || 0); });
    var S = [];
    L.forEach(function (y) { if (S.length < N) { var q = yanlisSorusu(y); if (q && !A.raporlu([q.key])) S.push(q); } });
    return S.length ? { sorular: S, i: 0, sonuc: [], ts: Date.now(), kapsam: null, kat: 'yanlis', ek: 0, cik: 0 } : null;
  }
  function yanlisOzet() {
    var Y = D().yanlis, n = { w: 0, g: 0, d: 0, k: 0, t: 0 };
    Object.keys(Y).forEach(function (k) { n[k.charAt(0)] = (n[k.charAt(0)] || 0) + 1; });
    return [[n.w, 'kelime'], [n.g, 'gramer'], [n.d, 'diyalog'], [n.k, 'dikte'], [n.t, 'sınav sorusu']].filter(function (x) { return x[0]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join(' · ');
  }

  // Yanlışlarım listesi: hepsini gör, bildiğini çıkar
  function yanlisSatir(k, y) {
    var q = y.q, b, a = '', w, l, t;
    if (q.key.indexOf('w:') === 0) { w = V.W[q.key]; if (!w) return ''; b = '<span class="ko">' + esc(w.ko) + '</span>'; a = esc(w.en) + (D().ayar.tr && w.tr ? ' · ' + esc(w.tr) : ''); }
    else if (q.tip === 'bo' || q.tip === 'ck' || q.tip === 'ay') { l = V.P.ornekler[q.l]; b = '<span class="ko">' + A.cumle(l.c.ko, [l.hedef]) + '</span>'; a = '<span class="ko">' + esc(l.g.yapi) + '</span> · ' + l.c.kitap + ' ' + l.c.unite; }
    else if (q.tip === 'tb') { t = V.P.cekim[q.t]; b = '<span class="ko">' + esc(t.sol + ' + ' + t.ek + ' → ' + t.sonuc) + '</span>'; a = 'kitabın tablosu · ' + t.kitap + ' s. ' + t.sayfa; }
    else if (q.tip === 'tp') { b = '<span class="ko">' + esc(V.C[q.c].ko) + '</span>'; a = 'Tip cümlesi'; }
    else if (q.tip === 'sr') { b = 'Diyalog sıralama'; a = esc(V.D[q.key] ? V.D[q.key].u : ''); }
    else if (q.tip === 'dk') { b = '<span class="ko">' + esc(V.C[q.c].ko) + '</span>'; a = 'dikte'; }
    else if (q.tip === 'ts') { var p = q.key.split(':'); b = p[1] + '. TOPIK II · okuma ' + p[3]; a = 'resmî sınav sorusu'; }
    else return '';
    return '<li><span><b>' + b + '</b><small>' + a + ' · ' + y.n + ' kez yanlış' + (y.d ? ', 1 kez doğru' : '') + '</small></span><button class="acik" type="button" data-a="yanlisCikar" data-v="' + esc(k) + '">Çıkar</button></li>';
  }
  A.ekranlar.yanlislar = function () {
    dinlemeTemizle();
    var Y = D().yanlis, K = Object.keys(Y).sort(function (a, b) { return Y[b].s - Y[a].s; });
    A.ciz('<div class="ekran"><div class="ust"><a class="ikon sol" href="#/bugun" aria-label="Tekrar">' + A.ikon('geri') + '</a><h1>Yanlışlarım</h1><small class="sayi">' + K.length + '</small></div>' +
      (K.length ? '<button class="buton" type="button" data-a="kat" data-v="yanlis">Çalış</button><p class="not">En yeniler üstte. Bildiğin bir şeyi "Çıkar" ile listeden at; iki kez üst üste doğru yapınca kendiliğinden çıkar.</p><ul class="yanlis-liste">' + K.map(function (k) { return yanlisSatir(k, Y[k]); }).join('') + '</ul>' : '<p class="bos">Yanlışın yok.</p>') + '</div>');
  };
  E.yanlisCikar = function (el) {
    delete D().yanlis[el.dataset.v]; Depo.kaydet();
    var li = el.parentNode; li.parentNode.removeChild(li);
    var n = Object.keys(D().yanlis).length, sy = document.querySelector('.ust .sayi'); if (sy) sy.textContent = n;
    if (!n) A.rota();
  };

  // ——— kayıt ———
  function kaydetCevap(q, ok) {
    var d = D(), bugun = A.gunNo(), o = d.oturum;
    if (q.tip !== 'ts') {
      var s = d.srs[q.key] || { k: 0, n: 0 };
      // aynı tur sonunda tekrar sorulan yanlış: doğru cevap kutuyu yükseltmez, yarın yine gelir
      if (!(q.tekrar && ok)) { s.k = ok ? Math.min(6, s.k + 1) : 1; s.d = bugun + ARALIK[s.k - 1]; }
      s.n++; s.s = Date.now(); d.srs[q.key] = s;
    }
    d.log.push([Date.now(), q.key, birim(q), ok ? 1 : 0]);
    if (d.log.length > 6000) d.log = d.log.slice(-6000);
    o.sonuc[o.i] = ok ? 1 : 0;
    if (ok) { if (yanlisDogru(q)) o.cik++; } else if (A.yanlisEkle(q)) o.ek++;
    if (!ok && !q.tekrar) { var t = JSON.parse(JSON.stringify(q)); t.tekrar = 1; o.sorular.push(t); }
    Depo.kaydet();
  }
  function birim(q) {
    var k = q.key;
    if (k.indexOf('w:') === 0) { var w = V.W[k]; return w.kitap + ' ' + w.ilk; }
    if (k.indexOf('g:') === 0) return V.G[k.slice(2)].u.k;
    if (k.indexOf('d:') === 0) return V.D[k].u;
    if (k.indexOf('k:') === 0) { var c = V.C[k.slice(2)]; return c.kitap + ' ' + c.unite; }
    return '';
  }

  // ——— Tekrar ekranı: kategoriler ———
  function katSayi(H, K) { return H.filter(function (o) { return K[3].indexOf(o.t) >= 0; }).length; }
  function katYuzde(K) {
    var L = D().log.filter(function (l) { return K[3].indexOf(l[1].charAt(0)) >= 0; }).slice(-100);
    return L.length < 5 ? null : Math.round(L.reduce(function (t, l) { return t + l[3]; }, 0) / L.length * 100);
  }
  // Günün eki: her gün sıradaki gramer (81 günde bir tur), kitabın en kısa 4 örneğinden biri; Türkçe "çeviri" işaretli
  function gununEki(gun) {
    var g = V.Gl[gun % V.Gl.length], L = g.L.filter(temizEtiket).sort(function (a, b) { return a.c.ko.length - b.c.ko.length; }).slice(0, 4);
    var T = L.filter(function (l) { return l.c.tr; }), K = T.length ? T : L;
    return { g: g, l: K[Math.floor(gun / V.Gl.length) % K.length] };
  }
  // Dinleme soruları Yanlışlarım'a girmez (kullanıcı isteği); eski kayıtlar temizlenir
  function dinlemeTemizle() { var Y = D().yanlis; Object.keys(Y).forEach(function (k) { if (/^ts:\d+:d:/.test(k)) delete Y[k]; }); }
  A.ekranlar.bugun = function () {
    dinlemeTemizle();
    var d = D(), ay = d.ayar, bugun = A.gunNo(), H = havuz(), s = '<div class="ekran">';
    var kalan = ay.sinavTarihi ? Math.ceil((new Date(ay.sinavTarihi + 'T00:00:00').getTime() - new Date(A.gunStr(bugun) + 'T00:00:00').getTime()) / 864e5) : null;
    s += '<div class="ust"><h1>Tekrar</h1><span>' + (kalan != null && kalan >= 0 ? '<small class="sayi">Sınava ' + kalan + ' gün</small>' : '') + '<a class="ikon" href="#/ayarlar" aria-label="Ayarlar">' + A.ikon('ayar') + '</a></span></div>';
    var ge = gununEki(bugun), g = ge.g, l = ge.l;
    if (l) s += '<div class="gun"><p class="bolum" style="margin:0 0 .5rem">Günün eki</p><a href="#/u/' + g.kitap + '/' + g.unite + '/gramer/' + g.i + '" style="color:inherit;text-decoration:none;display:block" aria-label="Günün eki: ' + esc(g.yapi) + ', gramer kartını aç">' + A.wg(g.yapi) + '<p class="anlam">' + esc(g.tr) + '</p></a>' +
      '<p class="ko">' + A.cumle(l.c.ko, [l.hedef]) + '</p>' + (l.c.tr ? '<p class="ceviri" style="font-size:1rem">' + esc(l.c.tr) + '<span class="ck" title="Kitapta yok; kitabın İngilizcesinden çevrildi">çeviri</span></p>' : '') + A.kaynak(l.c) +
      (l.c.en_kitaptan ? '<p class="ceviri" id="gun-en" hidden>' + esc(l.c.en_kitaptan) + '</p>' + A.cevirmeBtn('gun-en', 'Kitabın İngilizcesi') : '') + '</div>';
    var o = d.oturum;
    if (o && o.i > 0 && o.i < o.sorular.length) {
      var ka = o.kapsam ? o.kapsam : o.kat === 'yanlis' ? 'Yanlışlarım' : (KAT.filter(function (x) { return x[0] === o.kat; })[0] || KAT[0])[1];
      s += '<button class="buton" type="button" data-a="devam">Devam et · ' + esc(ka) + ' (' + o.i + '/' + o.sorular.length + ')</button>';
    }
    var yn = Object.keys(d.yanlis).length;
    s += '<div class="katlar">' + (yn ? '<div class="yanlis-blok"><button class="kat yanlis-kat" type="button" data-a="kat" data-v="yanlis"><span><b>Yanlışlarım · ' + yn + '</b><small>' + yanlisOzet() + '</small></span></button><a class="acik" href="#/yanlislar">Listeyi gör</a></div>' :
      '<div class="kat yanlis-kat bos-kat"><span><b>Yanlışlarım</b><small>Yanlış yaptığın her soru buraya düşer; iki kez üst üste doğru yapınca çıkar.</small></span></div>') + KAT.map(function (K) {
      var n = katSayi(H, K); if (!n) return '';
      var y = katYuzde(K);
      return '<button class="kat' + (K[0] === 'karisik' ? ' ana' : '') + '" type="button" data-a="kat" data-v="' + K[0] + '"><span><b>' + K[1] + '</b><small>' + K[2] + ' · ' + n + '</small></span>' + (y == null ? '' : '<span class="sayi kat-y' + (y < 60 ? ' zayif' : '') + '" aria-label="son cevaplarda doğru oranı">%' + y + '</span>') + '</button>';
    }).join('') + '</div><p class="not" id="bos-not" role="status"></p>';
    var p1 = A.hakim(function (k) { return k.indexOf('VK1') === 0; }, 100), p2 = A.hakim(function (k) { return k.indexOf('VK2') === 0; }, 100);
    s += '<div class="hakim" aria-label="Hâkimiyet: son 100 cevabın doğru oranı">' + [['VK1', p1], ['VK2', p2]].map(function (x) {
      return A.etiket(x[0], x[0]) + '<div class="cubuk"><i style="width:' + (x[1] || 0) + '%;background:var(--' + x[0].toLowerCase() + ')"></i></div>' + A.yuzde(x[1]);
    }).join('') + '</div><p class="kaynak">Yüzdeler: son cevaplarındaki doğru oranı. Yanlış yaptıkların ertesi gün öncelikle geri gelir.</p></div>';
    A.ciz(s);
  };
  function baslat(kat) {
    if (kat === 'yanlis') { A.topikYukle().then(function () { ac(yanlisOturumu()); }); return; }
    ac(olustur(null, kat));
  }
  function ac(o) {
    if (!o || !o.sorular.length) { var b = document.getElementById('bos-not'); if (b) b.textContent = 'Bu kategoride soru yok.'; else location.hash = '#/bugun'; return; }
    D().oturum = o; Depo.kaydet(); git();
  }
  E.kat = function (el) {
    var o = D().oturum;
    if (o && o.i > 0 && o.i < o.sorular.length) A.onay('Yarım kalan tekrar silinsin, yenisi başlasın mı?', 'Yeni başlat', function () { baslat(el.dataset.v); });
    else baslat(el.dataset.v);
  };
  E.dahaFazla = function (el) { baslat(el.dataset.v); };
  function git() { if (location.hash === '#/oturum') A.rota(); else location.hash = '#/oturum'; }
  E.devam = function () { git(); };
  A.uniteOturumu = function (uk) {
    var o = olustur(uk);
    if (!o) { A.bildir('Bu ünitede şu an sorulacak öğe yok.'); return; }
    D().oturum = o; Depo.kaydet(); git();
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
  function wKaynak(w) { return '<p class="kaynak">' + A.etiket(w.kitap, w.kitap + ' ' + w.ilk) + '&nbsp; dizin, s. ' + w.sayfa.join(', ') + '</p>'; }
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
      case 'km': w = V.W[x.key]; return soruBasi('Anlamı hangisi?', 'w:' + w.i) + '<div class="kart" style="animation:none"><span class="buyuk">' + esc(w.ko) + '</span></div>' + wKaynak(w) +
          '<div class="secenekler" role="group" aria-label="Seçenekler">' + x.sec.map(function (i, j) { var v = V.P.kelimeler[i]; return '<button type="button" data-a="sec" data-v="' + j + '" aria-pressed="false">' + esc(v.en) + (D().ayar.tr && v.tr ? ' <small>' + esc(v.tr) + '</small>' : '') + '</button>'; }).join('') + '</div>';
      case 'kr': w = V.W[x.key]; return soruBasi('Korecesi hangisi?', 'w:' + w.i) + '<div class="kart" style="animation:none">' + A.anlam(w) + '</div>' + wKaynak(w) +
          '<div class="secenekler ikili" role="group" aria-label="Seçenekler">' + x.sec.map(function (i, j) { return '<button type="button" data-a="sec" data-v="' + j + '" aria-pressed="false" class="ko" style="font-size:1.25rem;text-align:center">' + esc(V.P.kelimeler[i].ko) + '</button>'; }).join('') + '</div>';
      case 'ts': var ts = A.topikSoru(x.key); return ts ? soruBasi('Resmî sınav sorusu · ' + esc(ts.ad), x.key) + ts.html + ts.sec() : '';
      case 'ak': w = V.W[x.key]; return soruBasi('Korecesini yaz', 'w:' + w.i) + '<div class="kart" style="animation:none">' + A.anlam(w) + '</div>' + wKaynak(w) + giris();
      case 'sr':
        var dd = V.D[x.key];
        return soruBasi('Diyaloğu sırala: satırlara konuşma sırasıyla dokun', 'c:' + dd.ids[0]) + '<div class="sira" role="group" aria-label="Diyalog satırları">' + x.sira.map(function (id) {
          var cc = V.C[id]; return '<button type="button" data-a="sirala" data-v="' + esc(id) + '"><b aria-hidden="true"></b><span class="ko"><span class="kim">' + esc(cc.konusan) + '</span>' + esc(cc.ko) + '</span></button>';
        }).join('') + '</div>' + A.kaynak(V.C[dd.ids[0]]);
      case 'dk': c = V.C[x.c]; return soruBasi('Dinle ve yaz', 'c:' + c.id) + '<div class="ikili" style="margin:.5rem 0"><button class="buton ikinci" type="button" data-a="soyle" data-v="1">' + A.ikon('ses', 20) + ' Dinle</button><button class="buton ikinci" type="button" data-a="soyle" data-v="0.6">Yavaş</button></div><p class="kaynak">Bilgisayar sesi (iOS Korece sesi), kitabın kaydı değil · ' + c.kitap + ' ' + c.unite + ', s. ' + c.sayfa + '</p>' + giris('Duyduğunu Korece yaz');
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
  var YAZILI = { bo: 1, ck: 1, tb: 1, tp: 1, dk: 1, ak: 1 }, SECMELI = { ay: 1, km: 1, kr: 1, ts: 1 };

  A.ekranlar.oturum = function () {
    var o = D().oturum;
    if (!o) { location.hash = '#/bugun'; return; }
    if (o.i >= o.sorular.length) return bitir();
    var x = q(); durum = { secim: null, sira: [], bitti: false, t: Date.now() };
    // Resmî sınav sorusu: paket bellekte değilse önce yüklenir; paket yoksa soru atlanır
    if (x.tip === 'ts' && !A.topikSoru(x.key)) {
      A.ciz('<div class="ekran"></div>');
      A.topikYukle().then(function () { if (location.hash !== '#/oturum') return; if (!A.topikSoru(x.key)) { o.i++; Depo.kaydet(); } A.rota(); });
      return;
    }
    var s = '<div class="ekran"><div class="oturum-ust"><button class="ikon sol" type="button" data-a="oturumKapat" aria-label="Oturumu kapat (ilerleme kaydedilir)">' + A.ikon('kapat') + '</button>' +
      '<div class="ilerleme" role="progressbar" aria-label="İlerleme" aria-valuenow="' + o.i + '" aria-valuemin="0" aria-valuemax="' + o.sorular.length + '"><i style="transform:scaleX(' + (o.i / o.sorular.length) + ')"></i></div><small class="sayi kaynak" style="margin:0">' + (o.i + 1) + '/' + o.sorular.length + '</small></div>';
    if (x.tekrar) s += '<p class="kaynak" style="margin:0 0 .5rem">Bu turda yanlış yapılan soru, bir kez daha</p>';
    s += '<div id="soru">' + govde(x) + '</div><div id="geri" aria-live="polite"></div><div id="dugmeler">';
 s += '<button class="buton" type="button" data-a="kontrol"' + (SECMELI[x.tip] || x.tip === 'sr' ? ' disabled' : '') + '>Kontrol et</button>' + (YAZILI[x.tip] ? '<button class="acik" type="button" data-a="bilmiyorum" style="display:block;margin:4px auto 0">Bilmiyorum</button>' : '');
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
  E.sonraki = sonraki;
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
  function imza(r) {
    var e = r.yol.map(function (x) { return x.e; }).join('+');
    return e.replace(/었다\+ㅂ니다$/, '었어요').replace(/(^|\+)ㅂ니다$/, '$1어요');
  }
  // Kitaptaki biçimle aynı ekler, yalnızca üslubu farklı mı? (ör. 가요 ↔ 갑니다, 먹었어요 ↔ 먹었습니다)
  function uslupFarki(x, v) {
    if (x.tip !== 'bo' && x.tip !== 'ck') return false;
    var l = V.P.ornekler[x.l]; if (!l.sozluk_bicimi || !l.yol || !V.motorTamam) return false;
    var r = Motor.bul(l.sozluk_bicimi, A.nfc(v).trim());
    return !!r && imza(r) === imza(l.yol);
  }
  function degerlendir(v) {
    var x = q(), ok, dogru = dogruCevap(x), geri = '', g = x.key.indexOf('g:') === 0 ? V.G[x.key.slice(2)] : null, ac = '', uf = false;
    if (YAZILI[x.tip]) { ok = v !== '' && dogru.some(function (d) { return A.esit(v, d); }); if (!ok && v && uslupFarki(x, v)) ok = uf = true; }
    else if (x.tip === 'ay') ok = x.sec[durum.secim] === x.key.slice(2);
    else if (x.tip === 'km' || x.tip === 'kr') ok = V.P.kelimeler[x.sec[durum.secim]].en === V.W[x.key].en;
    else if (x.tip === 'ts') ok = durum.secim + 1 === A.topikSoru(x.key).dogru;
    else if (x.tip === 'sr') ok = durum.sira.join() === V.D[x.key].ids.join();
    var d0 = dogru[0];
    // İngilizcesi ancak denemeden sonra açılır (bölüm 1B.1)
    var cEn = { bo: 1, ck: 1, tp: 1, dk: 1, ay: 1 }[x.tip] ? (x.c ? V.C[x.c] : V.P.ornekler[x.l].c) : null;
    if (cEn && cEn.en_kitaptan) ac = '<p class="ceviri" id="s-en" hidden>' + esc(cEn.en_kitaptan) + '</p>' + A.cevirmeBtn('s-en');
    if (ok) {
      var not = g ? kural(g) : '';
      if (x.tip === 'tp') { var t = V.P.ipuclari[x.ti]; not = '<p>' + esc(t.aciklama_tr) + '</p><p class="kaynak" style="margin:0">Kitabın ipucu · ' + t.kitap + ' s. ' + t.sayfa + '</p>'; }
      if (x.tip === 'ay') { var sg = V.G[x.key.slice(2)]; not = kural(sg); }
      if (uf) not = '<p><b>Kabul edildi:</b> ekler doğru, yalnızca üslup farklı. Kitapta: <span class="ko">' + esc(dogru[0]) + '</span></p>' + not;
      geri = (YAZILI[x.tip] ? '<div class="cevap-d">' + A.wg(A.nfc(v).trim()) + '<div class="muhur" role="img" aria-label="Doğru">참<br>잘했어요</div></div>' : '<div class="cevap-d"><div class="muhur" role="img" aria-label="Doğru" style="top:-10px">참<br>잘했어요</div></div>') + (not ? '<div class="dogru-not">' + not + '</div>' : '') + ac;
    } else {
      var y = '';
      if (YAZILI[x.tip]) {
        y = (v ? '<div class="cevap-al"><small>Senin cevabın</small>' + fark(v.trim(), d0) + '</div>' : '') + '<div class="cevap-al dogrusu"><small>Doğrusu</small>' + A.wg(d0) + '</div>';
      }
      if (x.tip === 'ay') y = '<p><b>Doğrusu:</b> <span class="ko">' + esc(V.G[x.key.slice(2)].yapi) + '</span></p>';
      if (x.tip === 'km' || x.tip === 'kr') { var ww = V.W[x.key]; y = '<div class="kart" style="animation:none"><span class="buyuk">' + esc(ww.ko) + '</span>' + A.anlam(ww) + '</div>'; }
      if (x.tip === 'ts') y = '<p><b>Doğrusu:</b> ' + A.topikSoru(x.key).dogru + '. şık</p>';
      if (x.tip === 'sr') y = '<div class="dogru-sira"><p><b>Doğrusu:</b></p><div class="diyalog ko">' + V.D[x.key].ids.map(function (id) { var c = V.C[id]; return '<p><span class="kim">' + esc(c.konusan) + '</span><span>' + esc(c.ko) + '</span></p>'; }).join('') + '</div></div>';
      var anim = '';
      if (x.tip === 'ck') { var l = V.P.ornekler[x.l]; anim = A.sahne(l.sozluk_bicimi, l.yol.yol[0], l.hedef); }
      var acik = g ? kural(g) + ikiz(g) : '';
      if (x.tip === 'tp') { var t2 = V.P.ipuclari[x.ti]; acik = '<p>' + esc(t2.aciklama_tr) + '</p><p class="kaynak" style="margin:0">Kitabın ipucu · ' + t2.kitap + ' s. ' + t2.sayfa + '</p>'; }
      if (x.tip === 'ak') acik = '<p>Kelime dizini: ' + V.W[x.key].kitap + ' s. ' + V.W[x.key].sayfa.join(', ') + '</p>';
      geri = y + anim + '<div class="geri">' + acik + '<p class="ikiz">Yanlışlarım\'a eklendi' + (x.tekrar ? '.' : '; bu turun sonunda bir kez daha gelecek.') + '</p></div>' + ac;
    }
    sonuc(ok, geri);
  }
  function sonuc(ok, geri) {
    var x = q();
    durum.bitti = true;
    kaydetCevap(x, ok);
    var inp = document.getElementById('cevap'); if (inp) { inp.readOnly = true; inp.blur(); }
    Array.prototype.forEach.call(document.querySelectorAll('.secenekler button,.sira button'), function (b) { b.disabled = true; });
    var bs = document.querySelectorAll('.secenekler button');
    if (durum.secim != null && bs[durum.secim]) bs[durum.secim].classList.add(ok ? 'dogru-sec' : 'yanlis-sec');
    if (!ok && x.tip === 'ts') bs[A.topikSoru(x.key).dogru - 1].classList.add('dogru-sec');
    if (!ok && (x.tip === 'km' || x.tip === 'kr')) x.sec.forEach(function (i, j) { if (V.P.kelimeler[i].en === V.W[x.key].en) bs[j].classList.add('dogru-sec'); });
    document.getElementById('geri').innerHTML = geri;
    document.getElementById('dugmeler').innerHTML = '<button class="buton" type="button" data-a="sonraki">Sonraki</button>';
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
      (o.ek ? '<p>' + o.ek + ' soru Yanlışlarım\'a eklendi.</p>' : '') + (o.cik ? '<p>' + o.cik + ' soru Yanlışlarım\'dan çıktı (iki kez üst üste doğru).</p>' : '') +
      (gy.length ? '<p>' + gy.length + ' gramer zorlandı: <span class="ko">' + esc(cift.length ? cift.join(', ') : gy.map(function (g) { return g.yapi; }).join(', ')) + '</span>. Yarın tekrar gelecekler.</p>' : '');
    var kat = o.kapsam ? null : o.kat;
    d.oturum = null; Depo.kaydet();
    A.ciz('<div class="ekran"><h1>Tur bitti</h1><div class="ozet" role="status">' + html + '</div>' +
      (kat && (kat !== 'yanlis' || Object.keys(d.yanlis).length) ? '<button class="buton" type="button" data-a="dahaFazla" data-v="' + kat + '" style="margin-top:1.25rem">' + (kat === 'yanlis' ? 'Yanlışlarım: devam' : N + ' soru daha') + '</button>' : '') +
      '<a class="buton ikinci" href="#/bugun" style="margin-top:.5rem">Kategorilere dön</a></div>');
  }
})(App);
