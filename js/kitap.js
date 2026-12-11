/* Kitap sekmesi: kitap/ünite listesi, Hangul, ünite sayfası (gramer kartları, tablo, Tip, diyalog, kelimeler, dinleme), 정리, karıştırma setleri, hece ayrışması. */
(function (A) {
  'use strict';
  var esc = A.esc, E = A.eylem;
  // Karıştırma setleri (bölüm 2B): üyeler "kitap ünite sıra"; ayrım metni kitabın 한국어 문법 설명 tanımlarından (bilgi paketi)
  var SETLER = [
    ['Özne/konu', [['VK1 2-1 1', 'Yeni bilgi, özne'], ['VK1 2-2 1', 'Konu, karşılaştırma']]],
    ['Yer/zaman', [['VK1 3-1 1', 'Zaman'], ['VK1 4-1 1', 'Bulunma yeri'], ['VK1 4-2 0', 'Eylemin yapıldığı yer'], ['VK1 4-3 0', 'Gidilen/gelinen hedef']]],
    ['Olumsuzluk', [['VK1 4-2 2', 'Olumsuzluk ("değil"); öteki "değil" yapısıyla birbirinin yerine kullanılır, emir/öneride kullanılmaz'], ['VK1 3-2 2', 'Olumsuzluk ("değil"); öteki "değil" yapısıyla birbirinin yerine kullanılır, emir/öneride kullanılmaz'], ['VK2 2-3 1', 'Yetenek ya da imkân yokluğu']]],
    ['Anlatım/rica', [['VK1 2-3 2', 'Saygılı anlatım (şimdiki zaman)'], ['VK1 4-3 2', 'Kibar rica']]],
    ['Neden/sıra', [['VK1 5-1 1', 'Neden'], ['VK2 1-3 2', 'Önce-sonra, aynı bağlam']]],
    ['Sebep', [['VK1 5-1 1', 'Sebep; emir ve öneriyle kullanılmaz'], ['VK2 1-2 2', 'Sebep; emir ve öneriyle kullanılır'], ['VK2 2-3 2', 'Sebep; emir ve öneriyle kullanılmaz']]],
    ['Sıra', [['VK1 3-3 0', 'Sıralama'], ['VK1 3-3 1', '"-dıktan sonra"'], ['VK2 5-3 0', '"-dıktan sonra"']]],
    ['Öneri', [['VK2 2-1 2', 'Birlikte yapmayı önerme ya da fikir sorma'], ['VK2 2-1 1', 'Birlikte yapmayı önerme (cevap olarak da)'], ['VK2 5-2 2', 'Fikir sorma, hafifçe önerme ya da rica']]],
    ['Gelecek/niyet', [['VK1 5-1 2', 'Plan'], ['VK1 5-2 0', 'Niyet'], ['VK2 4-3 2', 'Dinleyene söz']]],
    ['Zıtlık/arka plan', [['VK2 3-3 0', 'Zıtlık: "ama"'], ['VK2 4-2 0', 'Arka plan: "…yorum da"']]],
    ['Tahmin', [['VK2 3-2 1', 'Tahmin'], ['VK2 5-3 2', 'Tahmin']], 'Kitap ikisini de "tahmin" diye tanımlıyor, aralarında ayrım vermiyor. Bu set için ayırt et sorusu yok.'],
    ['İzin/yasak', [['VK2 2-2 0', 'İzin'], ['VK2 4-1 2', 'Yasak'], ['VK2 2-2 2', 'Rica (yapma)']]],
    ['Deneyim', [['VK2 2-1 0', 'Denemek'], ['VK2 5-1 1', 'Deneyimi olmak']]],
    ['Yön/araç', [['VK1 4-3 1', 'Yön: "-e doğru"'], ['VK2 1-1 0', 'Araç: "ile"']]],
    ['Sıfat-fiil', [['VK2 3-1 1', 'Sıfat'], ['VK2 4-2 1', 'Fiilin geçmiş/şimdi/gelecek biçimi']]],
    ['Düzensizler', [['VK1 5-1 0', 'Düzensiz fiil'], ['VK1 5-2 2', 'Düzensiz fiil'], ['VK2 1-3 0', 'Düzensiz fiil'], ['VK2 3-1 0', 'Düzensiz fiil'], ['VK2 3-3 2', 'Düzensiz fiil'], ['VK2 4-1 0', 'Düzensiz fiil'], ['VK2 4-2 2', 'Düzensiz fiil']], 'Her birinin istisnaları kendi kartında.']
  ].map(function (s) { return { ad: s[0], uye: s[1].map(function (u) { return { id: u[0], ayrim: u[1] }; }), not: s[2] || '', mc: s[0] !== 'Tahmin' }; });
  A.SETLER = SETLER;
  A.setleri = function (gid) { return SETLER.filter(function (s) { return s.uye.some(function (u) { return u.id === gid; }); }); };

  function link(g, metin) { return '<a class="bag" href="#/u/' + g.kitap + '/' + g.unite + '/gramer/' + g.i + '">' + (metin || esc(g.yapi)) + '</a>'; }
  A.gLink = link;
  function sayfaKaynak(g) {
    return esc(g.u.ham.aciklama_kaynagi.replace(/s\. \d+/, 's. ' + g.sayfa));
  }
  A.gKaynak = sayfaKaynak;

  // Ünite hâkimiyeti: o ünitedeki son 20 denemenin doğru oranı (bölüm 0.7)
  A.hakim = function (filtre, n) {
    var L = Depo.D.log, say = 0, d = 0;
    for (var i = L.length - 1; i >= 0 && say < (n || 20); i--) if (filtre(L[i][2])) { say++; d += L[i][3]; }
    return say ? Math.round(d * 100 / say) : null;
  };
  function yuzde(p) { return p == null ? '<b>—</b>' : '<b' + (p < 60 ? ' class="zayif"' : '') + '>' + p + '%</b>'; }
  A.yuzde = yuzde;

  // ——— hece ayrışması (bölüm 6): Unicode ile harflere ayırıp yeniden birleştirir ———
  var DEGISIM = { 'ㄷ': 'Son ㄷ, ㄹ olur', 'ㅂ': 'ㅂ düşer, yerine 우 gelir', 'ㅅ': 'ㅅ düşer', 'ㅎ': 'ㅎ düşer', 'ㅡ': 'ㅡ düşer', '르': '르, ㄹ + 라/러 olur', 'ㄹ': 'ㄹ düşer' };
  function ekAd(e) {
    if (e.t === 'A') return '-아/어' + e.e.slice(1);
    if (e.t === 'E') return '-(으)' + e.e;
    return '-' + e.e;
  }
  A.ekAd = ekAd;
  A.sahne = function (sozluk, ek, hedef) {
    var z = Motor.iz(sozluk, ek);
    if (!z) return '';
    var son = z.sonra.slice(), deg = DEGISIM[z.tur];
    if (z.tur === 'ㅂ' && ek.t === 'A' && z.kok.length === 1 && z.once[1] === 'ㅗ') { son[2] = '오'; deg = 'ㅂ düşer, yerine 오 gelir'; }
    function j(h, d) { return '<span class="j' + (d ? ' deg' : '') + '">' + esc(h) + '</span>'; }
    var k2 = z.once.map(function (h, i) { return j(h, i === z.once.length - 1 || (z.tur === 'ㅡ' || z.tur === '르') && i === 1); }).join('');
    var k3 = son.map(function (h, i) { return j(h, h !== z.once[i]); }).join('');
    var on = z.kok.slice(0, -1);
    return '<div class="sahne" role="img" aria-label="' + esc(sozluk + ' + ' + ekAd(ek) + ': ' + z.hece + ' hecesi ' + z.once.join(', ') + ' harflerine ayrılır; ' + deg + '; sonuç ' + hedef) + '">' +
      '<div class="katman k1"><div class="adim">' + (on ? '<span class="ok">' + esc(on) + '</span>' : '') + j(z.hece) + '<span class="ok">+</span><span class="j ek">' + esc(ekAd(ek)) + '</span></div></div>' +
      '<div class="katman k2"><div class="adim">' + k2 + '</div></div>' +
      '<div class="katman k3"><div class="adim">' + k3 + '</div></div>' +
      '<div class="katman k4"><div class="adim">' + A.wg(hedef) + '</div></div>' +
      '<div class="aciklama-adim"><span style="animation-delay:0s">' + esc(sozluk) + ' kökü + ' + esc(ekAd(ek)) + '</span><span style="animation-delay:1.2s">Hece harflerine ayrılır</span><span style="animation-delay:2.4s">' + esc(deg) + '</span><span>Sonuç: ' + esc(hedef) + '</span></div>' +
      '</div><div class="tekrar"><small class="kaynak" style="margin:0">Örnek kitaptan</small><button class="acik" type="button" data-a="tekrarOynat">Animasyonu tekrar oynat</button></div>';
  };
  E.tekrarOynat = function (el) {
    var s = el.closest('.tekrar').previousElementSibling;
    Array.prototype.forEach.call(s.querySelectorAll('.katman,.aciklama-adim span'), function (x) { x.style.animation = 'none'; void x.offsetWidth; x.style.animation = ''; });
  };
  // Bir düzensiz gramer için kitaptan örnek: önce doğrulanmış etiket, yoksa kitap tablosu
  A.sahneOrnek = function (g) {
    if (!/불규칙$/.test(g.yapi)) return '';
    for (var i = 0; i < g.L.length; i++) { var l = g.L[i]; if (l.yol && !l.kurala_uymaz && Motor.iz(l.sozluk_bicimi, l.yol.yol[0])) return { s: l.sozluk_bicimi, e: l.yol.yol[0], h: l.hedef }; }
    for (i = 0; i < g.T.length; i++) { var t = g.T[i], e = Motor.genel(t.ek, true); if (t.ok && Motor.iz(t.sol, e)) return { s: t.sol, e: e, h: t.sonuc }; }
    return '';
  };

  // ——— Kitap listesi ———
  function liste(kitap, secili) {
    var D = Depo.D, s = '<div class="ekran"><div class="ust"><h1>Kitap</h1></div>' +
      '<div class="secim" role="group" aria-label="Kitap seç">' + ['VK1', 'VK2'].map(function (b) { return '<button type="button" data-a="kitapSec" data-v="' + b + '" aria-pressed="' + (b === kitap) + '">' + b + ' · ' + (b === 'VK1' ? 'A1' : 'A2') + '</button>'; }).join('') + '</div>';
    var bolum = -1;
    Veri.sira[kitap].forEach(function (u) {
      var b = Veri.bolumNo(u.unite);
      if (b !== bolum) {
        bolum = b;
        s += '<p class="bolum">' + b + '. Bölüm' + (u.hangul ? ' · Hangul' : '') + '</p>';
        if (u.hangul) s += '<div class="atla"><small class="kaynak" style="margin:0">' + (D.ayar.hangulAtla ? 'Hangul atlandı: sorularda gelmez.' : 'Hangul\'u biliyorsan atla.') + '</small><button class="acik" type="button" data-a="hangulAtla">' + (D.ayar.hangulAtla ? 'Hangul\'u geri al' : 'Biliyorum, atla') + '</button></div>';
      }
      var alt = u.hangul ? u.ham.islev : u.ozet ? 'Bölüm tekrarı: dinleme ve kelimeler' : u.g.map(function (g) { return g.yapi; }).join(' · ');
      var bas = u.ozet ? u.unite : u.ham.baslik_ko;
      var p = A.hakim(function (k) { return k === u.k; });
      s += '<a class="unite ' + kitap.toLowerCase() + (u.k === secili ? ' secili" aria-current="page' : '') + '" href="#/u/' + kitap + '/' + u.unite + '"><span class="no">' + esc(u.ozet ? u.unite.split('-')[0] : u.unite) + '</span><span class="bas ko" style="font-size:1.0625rem">' + esc(bas) + '</span>' + yuzde(p) + '<small>' + esc(alt) + '</small></a>';
    });
    return s + '</div>';
  }
  E.kitapSec = function (el) { location.hash = '#/kitap/' + el.dataset.v; };
  E.hangulAtla = function () {
    var D = Depo.D; D.ayar.hangulAtla = !D.ayar.hangulAtla;
    if (D.acik.indexOf('VK1 2-1') < 0) D.acik.push('VK1 2-1');
    Depo.kaydet(); A.rota();
  };
  var sonKitap = 'VK1';
  A.ekranlar.kitap = function (p) {
    var kitap = p[0] === 'VK2' ? 'VK2' : p[0] === 'VK1' ? 'VK1' : sonKitap; sonKitap = kitap;
    A.ciz('<div class="duzen liste"><div class="sol">' + liste(kitap) + '</div><div class="sag"><div class="ekran"><p class="bos">Soldan bir ünite seç.</p></div></div></div>');
    if (innerWidth >= 900) document.getElementById('ekran').classList.add('ic-kaydir');
  };

  // ——— Ünite sayfası ———
  var en = 0;
  function enAlan(c) { return c.en_kitaptan ? '<span class="en" id="en' + (++en) + '" hidden>' + esc(c.en_kitaptan) + '</span>' : ''; }
  // Satıra dokununca kitabın İngilizcesi açılır (çeviri gizli başlar, bölüm 8)
  function satir(c, hedefler, ek) {
    var h = enAlan(c);
    return '<div class="ornek" data-k="c:' + esc(c.id) + '"' + (ek || '') + '><p class="ko"' + (h ? ' role="button" tabindex="0" data-a="satir" aria-expanded="false"' : '') + '>' + A.cumle(c.ko, hedefler) + (h ? '<br>' + h : '') + '</p>' + A.kaynak(c) + '</div>';
  }
  A.satir = satir;
  E.satir = function (el) {
    var e = el.querySelector('.en'); if (!e) return;
    e.hidden = !e.hidden; el.setAttribute('aria-expanded', String(!e.hidden));
  };
  E.hepsiEn = function (el) {
    var k = el.closest('section'), ac = el.getAttribute('aria-expanded') !== 'true';
    Array.prototype.forEach.call(k.querySelectorAll('.en'), function (e) { e.hidden = !ac; });
    Array.prototype.forEach.call(k.querySelectorAll('[data-a=satir]'), function (e) { e.setAttribute('aria-expanded', String(ac)); });
    el.setAttribute('aria-expanded', String(ac)); el.textContent = ac ? 'İngilizcesini gizle' : 'İngilizcesini göster';
  };
  function hepsiBtn() { return '<button class="acik" type="button" data-a="hepsiEn" aria-expanded="false">İngilizcesini göster</button>'; }

  function gramerKart(g) {
    var D = Depo.D, s = '<section class="gkart">';
    s += '<div class="ust" style="margin-bottom:0">' + A.etiket(g.kitap, g.kitap + ' ' + g.unite) + '<span><small>Gramer ' + (g.i + 1) + ' / ' + g.u.g.length + '</small>' + A.bayrak('g:' + g.id) + '</span></div>';
    s += '<p class="yapi" data-k="g:' + esc(g.id) + '">' + esc(g.yapi) + '</p><p class="kural">' + esc(g.tr) + '</p><p class="kaynak">' + sayfaKaynak(g) + ' · Türkçe özet</p>';
    var o = A.sahneOrnek(g);
    if (o) s += A.sahne(o.s, o.e, o.h);
    // Kitabın çekim tablosu (bağlanma kuralı)
    if (g.T.length) {
      s += '<h3>Kitabın tablosu</h3><table class="tablo ko" aria-label="Kitabın çekim tablosu">' + g.T.map(function (t) {
        return '<tr data-k="t:' + t.i + '"' + (t.hatali ? ' class="hatali"' : '') + '><td>' + esc(t.sol) + ' + ' + esc(t.ek) + '</td><td class="ok">→</td><td>' + esc(t.sonuc) + '</td></tr>' + (t.hatali ? '<tr class="hatali"><td colspan="3" class="hata-not" style="text-align:left">Kitaptaki dizgi hatası, soru olmaz. ' + esc(t.not) + '</td></tr>' : '');
      }).join('') + '</table><p class="kaynak">Kitabın tablosu · ' + g.kitap + ' s. ' + g.T[0].sayfa + '</p>';
    }
    // Gramer sayfası örnekleri (hedef kalın + alt çizgi); diğer kitap cümlelerindeki etiketler
    var bu = {}, diger = [];
    g.L.forEach(function (l) { if (l.c.tur === 'ornek' && l.c.gramer === g.yapi && l.c.unite === g.unite) (bu[l.cumle_id] = bu[l.cumle_id] || []).push(l); else diger.push(l); });
    if (g.O.length) s += '<section><h3>Gramer sayfası örnekleri</h3>' + hepsiBtn() + g.O.map(function (c) {
      var ls = bu[c.id] || [];
      return satir(c, ls.map(function (l) { return l.hedef; }), ls.length ? ' data-l="' + ls.map(function (l) { return l.i; }).join(' ') + '"' : '');
    }).join('') + '</section>';
    if (diger.length) s += '<section><h3>Kitabın diğer cümlelerinde</h3>' + hepsiBtn() + diger.map(function (l) {
      return satir(l.c, [l.hedef], ' data-l="' + l.i + '"').replace('</div>', (l.sozluk_bicimi ? '<p class="hata-not">Sözlük biçimi: ' + esc(l.sozluk_bicimi) + (l.kurala_uymaz ? ' · kitabın gösterdiği istisna (kurala uymaz)' : '') + '</p>' : '') + '</div>');
    }).join('') + '</section>';
    // Tip kutusu (bölüm 0.10: × örnekler yalnızca burada, üstü çizili)
    g.I.forEach(function (t) {
      s += '<div class="tip" data-k="i:' + t.i + '"><h3>Kitabın ipucu ' + A.etiket(t.kitap, t.kitap + ' ' + t.unite) + '</h3><p>' + esc(t.aciklama_tr) + (t.ceviri_kontrol ? ' <span class="ceviri"><span class="ck">çeviri</span></span>' : '') + '</p>' +
        '<p class="hata-not" id="tip' + t.i + '" hidden>Kitabın İngilizcesi: ' + esc(t.aciklama_en_kitaptan) + '</p>' + A.cevirmeBtn('tip' + t.i, 'Kitabın İngilizcesini göster') +
        t.dogru.map(function (id) { var c = Veri.C[id]; return '<p class="ko" data-k="c:' + esc(id) + '"><span class="isaret" aria-label="Kitabın doğru örneği">○</span>' + esc(c.ko) + '</p>'; }).join('') +
        t.yanlis.map(function (id) { var c = Veri.C[id]; return '<p class="ko" data-k="c:' + esc(id) + '"><span class="isaret" aria-label="Kitabın yanlış örneği">×</span><span class="x">' + esc(c.ko) + '</span></p>'; }).join('') +
        '<p class="kaynak">Kitabın yanlış örneği (×) üstü çizili · ' + t.kitap + ' s. ' + t.sayfa + '</p></div>';
    });
    // Karıştırma seti bağlantısı
    A.setleri(g.id).forEach(function (st) {
      s += '<div class="tip"><h3>Karıştırılan gramerler: ' + esc(st.ad) + '</h3>' + st.uye.map(function (u) {
        var x = Veri.G[u.id]; return '<p>' + (x === g ? '<b class="ko">' + esc(x.yapi) + '</b>' : link(x, '<span class="ko">' + esc(x.yapi) + '</span>')) + ' ' + A.etiket(x.kitap, x.kitap + ' ' + x.unite) + '<br><small>' + esc(u.ayrim) + '</small></p>';
      }).join('') + (st.not ? '<p class="not">' + esc(st.not) + '</p>' : '') + '</div>';
    });
    return s + '</section>';
  }
  A.gramerKart = gramerKart;

  function kelimeler(u) {
    var W = Veri.WU[u.k] || [];
    if (!W.length) return '<p class="bos">Bu ünitenin dizinde kelimesi yok.</p>';
    return '<section><p class="not" style="margin-top:0">Kelimeye dokun: kitabın İngilizcesi ve Türkçesi açılır.</p>' + hepsiBtn() + W.map(function (w) {
      var j = w.unite.indexOf(u.unite), sy = w.sayfa[j] || w.sayfa[0];
      return '<div class="kelime" role="button" tabindex="0" data-a="satir" aria-expanded="false" data-k="w:' + w.i + '"><span class="ko">' + esc(w.ko) + '</span><small>' + w.kitap + ' s. ' + w.sayfa.join(', ') + '</small><span class="en ceviri" hidden>' + A.anlam(w) + '</span></div>';
    }).join('') + '</section>';
  }
  function dinleme(u) {
    var C = (Veri.CU[u.k] || []).filter(function (c) { return !c.tur && c.bolum !== 'ünite başlığı'; });
    if (!C.length) return '<p class="bos">Bu ünitede dinleme metni yok.</p>';
    var gr = {}, sira = [];
    C.forEach(function (c) { if (!gr[c.bolum]) { gr[c.bolum] = []; sira.push(c.bolum); } gr[c.bolum].push(c); });
    return sira.map(function (b) {
      var dinle = /^듣기/.test(b), id = 'm' + (++en);
      return '<section><h3>' + esc(A.bolumAd(b).replace(/^./, function (x) { return x.toUpperCase(); })) + '</h3>' + (A.mp3Oynatici ? A.mp3Oynatici(u, b) : '') +
        (dinle ? '<button class="acik" type="button" data-a="goster" data-v="' + id + '" aria-expanded="false">Metni göster</button><div id="' + id + '" hidden>' : '<div>') +
        '<div class="diyalog' + (u.kitap === 'VK2' ? ' vk2' : '') + ' ko">' + gr[b].map(function (c) {
          return '<p data-k="c:' + esc(c.id) + '" data-a="vurgu" role="button" tabindex="0"><span class="kim">' + esc(c.konusan) + '</span><span>' + esc(c.ko) + (c.en_kitaptan ? '<span class="en" hidden>' + esc(c.en_kitaptan) + '</span>' : '') + '</span></p>' + (c.not ? '<p class="hata-not" style="display:block">' + esc(c.not) + '</p>' : '');
        }).join('') + '</div><p class="kaynak">' + A.etiket(u.kitap, u.k) + '&nbsp; ' + esc(A.bolumAd(b)) + ', s. ' + uniq(gr[b].map(function (c) { return c.sayfa; })).join(', ') + (dinle ? ' · Kitap bu metinler için İngilizce vermiyor' : '') + '</p></div></section>';
    }).join('');
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  E.vurgu = function (el) {
    Array.prototype.forEach.call(el.parentNode.querySelectorAll('.vurgu'), function (p) { if (p !== el) p.classList.remove('vurgu'); });
    el.classList.toggle('vurgu');
  };
  function diyalog(u) {
    var C = (Veri.CU[u.k] || []).filter(function (c) { return c.tur === 'diyalog'; });
    if (!C.length) return '<p class="bos">Bu ünitede diyalog yok.</p>';
    return '<section>' + (A.mp3Oynatici ? A.mp3Oynatici(u, '대화') : '') + '<p class="not" style="margin-top:0">Satıra dokun: kitabın İngilizcesi açılır.</p>' + hepsiBtn() + '<div class="diyalog' + (u.kitap === 'VK2' ? ' vk2' : '') + ' ko" style="margin-top:.5rem">' + C.map(function (c) {
      return '<p data-k="c:' + esc(c.id) + '" data-a="satir" role="button" tabindex="0" aria-expanded="false"><span class="kim">' + esc(c.konusan) + '</span><span>' + esc(c.ko) + '<span class="en" hidden>' + esc(c.en_kitaptan) + '</span></span></p>' + (c.not ? '<p class="hata-not" style="display:block;padding-left:3.75rem">' + esc(c.not) + '</p>' : '');
    }).join('') + '</div><p class="kaynak">' + esc(C[0].bolum) + ' · ' + u.kitap + ' s. ' + uniq(C.map(function (c) { return c.sayfa; })).join(', ') + '</p></section>';
  }
  // Hangul (VK1 1-1 ~ 1-3)
  function hangul(u, sekme) {
    var H = Veri.P.hangul, s = '';
    if (sekme === 'kelimeler') {
      var K = H.kelimeler.filter(function (k) { return k.unite === u.unite; });
      s = '<section><p class="not" style="margin-top:0">Kitaptaki resimli kelimeler (resimler kitapta). Dokun: anlamı açılır.</p>' + hepsiBtn() + K.map(function (k) {
        return '<div class="kelime" role="button" tabindex="0" data-a="satir" aria-expanded="false" data-k="hk:' + k.i + '"><span class="ko" style="font:700 1.5rem/1.4 var(--han)">' + esc(k.ko) + '</span><small>s. ' + k.sayfa + '</small><span class="en ceviri" hidden>' + A.anlam({ en: k.en_kitaptan, tr: k.turkce, ck: k.ceviri_kontrol }) + '</span></div>';
      }).join('') + '</section>';
    } else if (sekme === 'okunus') {
      var O = H.okunus.filter(function (o) { return o.unite === u.unite; }), gr = {}, sira = [];
      O.forEach(function (o) { if (!gr[o.konu]) { gr[o.konu] = []; sira.push(o.konu); } gr[o.konu].push(o); });
      s = sira.length ? sira.map(function (k) {
        return '<h3 class="ko">' + esc(k) + '</h3><div class="okunus">' + gr[k].map(function (o) { return '<span class="y" data-k="ho:' + o.i + '">' + esc(o.yazilis) + '</span><span class="o">[' + esc(o.okunus) + ']</span>'; }).join('') + '</div><p class="kaynak">VK1 s. ' + uniq(gr[k].map(function (o) { return o.sayfa; })).join(', ') + '</p>';
      }).join('') : '<p class="bos">Bu ünitede okunuş tablosu yok.</p>';
      (H.ipucu || []).forEach(function (t, i) {
        if (t.unite !== u.unite) return;
        s += '<div class="tip" data-k="hi:' + i + '"><h3>Kitabın ipucu: ' + esc(t.konu) + '</h3><p>' + esc(t.aciklama_tr) + (t.ceviri_kontrol ? ' <span class="ceviri"><span class="ck">çeviri</span></span>' : '') + '</p><p class="hata-not" id="hip' + i + '" hidden>Kitabın İngilizcesi: ' + esc(t.aciklama_en_kitaptan) + '</p>' + A.cevirmeBtn('hip' + i, 'Kitabın İngilizcesini göster') +
          t.dogru.map(function (x) { return '<p class="ko"><span class="isaret">○</span>' + esc(x) + '</p>'; }).join('') +
          t.yanlis.map(function (x) { return '<p class="ko"><span class="isaret" aria-label="Kitabın yanlış örneği">×</span><span class="x">' + esc(x) + '</span></p>'; }).join('') + '<p class="kaynak">Kitabın yanlış örneği (×) üstü çizili · VK1 s. ' + t.sayfa + '</p></div>';
      });
      if (u.unite === '1-3') s += (H.notlar || []).map(function (n, i) { return '<p class="hata-not" data-k="hn:' + i + '">Not: ' + esc(n) + '</p>'; }).join('');
    } else {
      s = (H.harfler[u.unite] || []).map(function (h, i) {
        var p = h.split(': ');
        return p.length > 1 ? '<h3 class="ko">' + esc(p[0]) + '</h3><p class="harfler" data-k="hh:' + u.unite + ':' + i + '">' + esc(p.slice(1).join(': ')) + '</p>' : '<h3 class="ko" data-k="hh:' + u.unite + ':' + i + '">' + esc(h) + '</h3><p class="not" style="margin-top:0">Örnekler Okunuş sekmesinde.</p>';
      }).join('') + '<p class="kaynak">' + esc(H.aciklama) + '</p>';
    }
    return s;
  }

  A.ekranlar.u = function (p) {
    var u = Veri.U[p[0] + ' ' + p[1]];
    if (!u) { location.hash = '#/kitap'; return; }
    sonKitap = u.kitap; en = 0;
    var SEK = u.hangul ? [['harfler', 'Harfler'], ['kelimeler', 'Kelimeler'], ['okunus', 'Okunuş']] : u.ozet ? [['dinleme', 'Dinleme'], ['kelimeler', 'Kelimeler ' + (Veri.WU[u.k] || []).length]] : [['gramer', 'Gramer'], ['diyalog', 'Diyalog'], ['kelimeler', 'Kelimeler ' + (Veri.WU[u.k] || []).length], ['dinleme', 'Dinleme']];
    var sek = p[2] && SEK.some(function (x) { return x[0] === p[2]; }) ? p[2] : SEK[0][0];
    var bas = (Veri.CU[u.k] || []).filter(function (c) { return c.bolum === 'ünite başlığı'; })[0];
    var h = '<div class="ekran ' + u.kitap.toLowerCase() + '"><div class="ust"><a href="#/kitap/' + u.kitap + '" class="acik sade tek-dar">← ' + u.kitap + '</a>' + A.etiket(u.kitap, u.k) + '</div>';
    h += '<h1 class="baslik ko" data-k="u:' + esc(u.k) + '"' + (bas ? ' data-c="' + esc(bas.id) + '"' : '') + '>' + esc(bas ? bas.ko : u.ham ? u.ham.baslik_ko : u.unite) + '</h1>';
    h += '<p class="kaynak">' + (u.ham ? esc(u.ham.baslik_en) + ' (kitabın İngilizcesi) · ' + esc(u.ham.islev) : 'Bölüm tekrarı') + (bas ? ' · ünite başlığı, s. ' + bas.sayfa : '') + '</p>';
    var pr = A.hakim(function (k) { return k === u.k; });
    h += '<div class="hakim" style="grid-template-columns:1fr auto;margin-top:.75rem"><span>Ünite hâkimiyeti <small class="kaynak">(son denemelerin doğru oranı)</small></span>' + yuzde(pr) + '</div>';
    h += '<button class="buton ikinci" type="button" data-a="uniteCalis" data-v="' + esc(u.k) + '" style="margin-top:.75rem">Bu üniteyi çalış</button>';
    h += '<div class="sekmeler" role="tablist" aria-label="Ünite bölümleri">' + SEK.map(function (x) { return '<button type="button" role="tab" data-a="uSekme" data-v="#/u/' + u.kitap + '/' + u.unite + '/' + x[0] + '"' + (x[0] === sek ? ' aria-current="page" aria-selected="true"' : ' aria-selected="false"') + '>' + x[1] + '</button>'; }).join('') + '</div>';
    if (u.hangul) h += hangul(u, sek);
    else if (sek === 'gramer') {
      var gi = Math.min(+p[3] || 0, u.g.length - 1);
      h += '<div class="gsec" role="group" aria-label="Gramer seç">' + u.g.map(function (g, i) { return '<button type="button" class="ko" data-a="uSekme" data-v="#/u/' + u.kitap + '/' + u.unite + '/gramer/' + i + '" aria-pressed="' + (i === gi) + '">' + esc(g.yapi) + '</button>'; }).join('') + '</div>' + gramerKart(u.g[gi]);
    } else if (sek === 'diyalog') h += diyalog(u);
    else if (sek === 'kelimeler') h += kelimeler(u);
    else h += dinleme(u);
    h += '</div>';
    A.ciz('<div class="duzen ayrinti"><div class="sol">' + liste(u.kitap, u.k) + '</div><div class="sag">' + h + '</div></div>');
    if (innerWidth >= 900) {
      document.getElementById('ekran').classList.add('ic-kaydir');
      var s = document.querySelector('.sol .secili'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'center' });
    }
  };
  E.uSekme = function (el) { history.replaceState(null, '', el.dataset.v); A.rota(); var s = document.querySelector('.sag'); if (s) s.scrollTop = 0; };
  E.uniteCalis = function (el) { if (A.uniteOturumu) A.uniteOturumu(el.dataset.v); };
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute && t.getAttribute('role') === 'button' && t.dataset.a) { e.preventDefault(); t.click(); }
  });
})(App);
