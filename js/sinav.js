// Sınav sekmesi: topik.go.kr'deki resmî TOPIK II geçmiş sınavları (sorular ve anahtar şifreli paketten,
// dinleme kaydı resmî siteden akışla) + yazma alanı 51–54 (puanlamaz; sayar ve üslubu denetler).
(function (A) {
  'use strict';
  var esc = A.esc, E = A.eylem, V = Veri;
  function D() { return Depo.D; }
  function S() { return D().sinav; }
  var BOLUM = { d: { ad: 'Dinleme', sure: 60 }, o: { ad: 'Okuma', sure: 70 } };

  // ——— resmî sınav paketi (IndexedDB 'kv' > 'topik') ———
  var TP = null;
  A.topikYukle = function () { return TP ? Promise.resolve(TP) : Depo.al('kv', 'topik').then(function (x) { TP = x || null; return TP; }); };
  A.topikKoy = function (P) {
    if (!P || P.tur !== 'kore-tekrar-topik-paketi' || !P.sinavlar || !P.sinavlar.every(function (t) { return /^[1-4]{50}$/.test(t.d.anahtar) && /^[1-4]{50}$/.test(t.o.anahtar); })) return Promise.reject(new Error('Resmî sınav paketi değil'));
    return Depo.koy('kv', 'topik', P).then(function () { TP = P; });
  };
  function topik(no) { return TP && TP.sinavlar.filter(function (x) { return x.no === no; })[0]; }
  // Paket dışarıdan geldiği için HTML yeniden süzülür: yalnızca br, u, div kalır
  function guvenli(h) {
    return String(h || '').split(/(<\/?[a-zA-Z][^>]*>)/).map(function (p) {
      if (/^<br>$|^<u>$|^<\/u>$|^<div>$|^<\/div>$|^<div class="cerceve">$/.test(p)) return p;
      return p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/&amp;(lt|gt|amp);/g, '&$1;');
    }).join('');
  }
  function resim(r) { return /^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(r.r) ? '<img src="' + r.r + '" alt="' + esc(r.a || 'Resim') + '" loading="lazy">' : ''; }
  function ic(x) { return typeof x === 'string' ? guvenli(x) : resim(x); }
  function sesHtml(t) { return /^https:\/\/www\.topik\.go\.kr\/asset\/exam\/exam\d+\/mp3\/[\w.-]+\.mp3$/.test(t.ses) ? '<audio controls preload="none" src="' + t.ses + '" aria-label="Dinleme kaydı (topik.go.kr)"></audio>' : ''; }
  function yon(x) {
    return '<div class="ts-yon"><p><b>' + guvenli(x.b) + '</b></p>' + (x.o ? '<div class="ts-metin">' + guvenli(x.o) + '</div>' : '') +
      (x.s ? '<ol class="ts-ornek">' + x.s.map(function (o, k) { return '<li' + (k + 1 === x.d ? ' class="secili"' : '') + '>' + guvenli(o) + '</li>'; }).join('') + '</ol>' : '') + '</div>';
  }
  function soruGovde(x) { return '<div class="ts-q"><b>' + x.n + '.</b> ' + ic(x.q) + '</div>' + (x.e ? '<div class="ts-metin">' + guvenli(x.e) + '</div>' : ''); }
  function secenek(x, i, sec, dg, kapali, eylem) {
    return '<div class="ts-sec' + (x.s.some(function (o) { return typeof o !== 'string'; }) ? ' resim' : '') + '" role="group" aria-label="Soru ' + x.n + '">' + x.s.map(function (o, k) {
      var j = k + 1;
      return '<button type="button" data-a="' + eylem + '" data-v="' + (eylem === 'isaret' ? i + ':' + j : k) + '" aria-pressed="' + (sec === j) + '"' + (kapali ? ' disabled' + (j === dg ? ' class="anah"' : '') : '') + '><i>' + j + '</i><span>' + ic(o) + '</span></button>';
    }).join('') + '</div>';
  }
  // Yanlışlarım için: 'ts:NO:b:i' anahtarlı tek resmî soru (yönergesi ve dinlemede kaydıyla)
  A.topikSoru = function (key) {
    var p = key.split(':'), t = topik(+p[1]); if (!t) return null;
    var O = t[p[2]].ogeler, i = +p[3], y = null, x = null;
    O.forEach(function (o) { if (x) return; if (o.t === 'x') y = o; else if (o.n === i) x = o; });
    if (!x) return null;
    return {
      dogru: +t[p[2]].anahtar[i - 1], ad: t.ad + ' · ' + BOLUM[p[2]].ad + ' ' + i,
      html: (p[2] === 'd' ? sesHtml(t) + '<p class="kaynak" style="margin-top:0">Dinleme sorusu: kayıtta ' + i + '. soruyu bul.</p>' : '') + (y ? yon(y) : '') + soruGovde(x),
      sec: function () { return secenek(x, i, 0, 0, false, 'sec').replace('class="ts-sec', 'class="secenekler ts-sec'); }
    };
  };

  // ——— denemeler: her resmî sınavın kendi kaydı ———
  function den(no) {
    var t = topik(no), d = S().denemeler.filter(function (x) { return x.paket === no; })[0];
    if (!d && t) { d = { id: 't' + no, paket: no, ad: t.ad, anahtar: { d: t.d.anahtar, o: t.o.anahtar }, cevap: { d: {}, o: {} }, bas: {}, puan: {} }; S().denemeler.push(d); Depo.kaydet(); }
    return d;
  }
  function kalan(d, b) { return d.bas[b] ? d.bas[b] + BOLUM[b].sure * 6e4 - Date.now() : BOLUM[b].sure * 6e4; }
  function saat(ms) { ms = Math.max(0, ms); var s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function durum(d, b) { return d.puan[b] != null ? d.puan[b] + ' / 100' : d.bas[b] ? 'sürüyor' : 'başlanmadı'; }

  function sinavAna() {
    var s = '<div class="ekran"><div class="ust"><h1>Sınav</h1><small>Resmî geçmiş sınavlar</small></div>';
    if (!TP) s += '<p class="not">topik.go.kr\'deki 12 geçmiş TOPIK II sınavı: dinleme ve okuma soruları, resmî cevap anahtarıyla.</p>' + A.paketFormu('topik');
    else {
      s += TP.sinavlar.map(function (t) {
        var d = S().denemeler.filter(function (x) { return x.paket === t.no; })[0];
        return '<a class="sinav" href="#/sinav/t/' + t.no + '"><b>' + esc(t.ad) + '</b><small>' + ['d', 'o'].map(function (b) { return BOLUM[b].ad + ': ' + (d ? durum(d, b) : 'başlanmadı'); }).join(' · ') + '</small></a>';
      }).join('') + '<p class="kaynak">' + esc(TP.kaynak) + ' Dinleme kaydı resmî siteden çalınır (internet gerekir).</p>';
    }
    s += '<a class="sinav" href="#/sinav/yazma/53"><b>Yazma alıştırması · 51–54</b><small>Kareli yazma alanı, karakter sayacı, üslup kontrolü. Puanlamaz.</small></a></div>';
    A.ciz(s);
  }
  function denemeEkran(d) {
    var s = '<div class="ekran"><div class="ust"><a class="ikon sol" href="#/sinav" aria-label="Sınav">' + A.ikon('geri') + '</a><h1>' + esc(d.ad) + '</h1></div>';
    ['d', 'o'].forEach(function (b) {
      var B = BOLUM[b], bitti = d.puan[b] != null;
      s += '<div class="sinav"><b>' + B.ad + ' · 1–50</b><small>' + B.sure + ' dk · her soru 2 puan</small>';
      if (bitti) s += '<div class="sayac"><span>Puan <b>' + d.puan[b] + ' / 100</b></span><span><b>' + d.puan[b] / 2 + '</b> / 50 doğru</span></div>';
      else if (d.bas[b]) s += '<div class="sayac"><span>Kalan <b>' + saat(kalan(d, b)) + '</b></span><span><b>' + Object.keys(d.cevap[b]).length + '</b> / 50 işaretli</span></div>';
      s += '<a class="buton' + (bitti ? ' ikinci' : '') + '" href="#/sinav/t/' + d.paket + '/' + b + '" style="margin-top:.5rem">' + (bitti ? 'Cevaplarını gör' : d.bas[b] ? 'Devam et' : 'Başla (' + B.sure + ' dk)') + '</a>' +
        (bitti ? '<button class="acik" type="button" data-a="yenidenCoz" data-v="' + b + '">Baştan çöz</button>' : '') + '</div>';
    });
    A.ciz(s + '<p class="kaynak">Yanlış ve boş bıraktığın sorular Tekrar → Yanlışlarım\'a düşer.</p></div>');
  }
  E.yenidenCoz = function (el) {
    var d = den(+A.rotaP[1]), b = el.dataset.v;
    A.onay(BOLUM[b].ad + ' baştan çözülsün mü? Eski puan silinir.', 'Baştan çöz', function () { d.cevap[b] = {}; delete d.bas[b]; delete d.puan[b]; Depo.kaydet(); A.rota(); });
  };

  // ——— soru kâğıdı (süreli, 1–50) ———
  var zaman = null;
  function kagitEkran(d, b) {
    var B = BOLUM[b], bitti = d.puan[b] != null, t = topik(d.paket);
    if (!d.bas[b] && !bitti) { d.bas[b] = Date.now(); Depo.kaydet(); }
    var s = '<div class="ekran"><div class="ust"><a class="ikon sol" href="#/sinav/t/' + d.paket + '" aria-label="Sınav">' + A.ikon('geri') + '</a><h1>' + B.ad + ' · 1–50</h1><small>' + esc(d.ad) + '</small></div>' +
      '<div class="yapiskan"><div class="sayac" style="margin-top:0">' + (bitti ? '<span>Puan <b>' + d.puan[b] + ' / 100</b></span><span><b>' + d.puan[b] / 2 + '</b> / 50 doğru</span>' : '<span>Kalan <b id="kalan">' + saat(kalan(d, b)) + '</b></span><span><b id="isaretli">' + Object.keys(d.cevap[b]).length + '</b> / 50 işaretli</span>') + '</div>' +
      (b === 'd' ? sesHtml(t) : '') + '</div>';
    if (bitti) s += '<p class="not">Kenarı turuncu sorular yanlış ya da boş; kesik çizgili daire resmî cevap.</p>';
    s += t[b].ogeler.map(function (x) {
      if (x.t === 'x') return yon(x);
      var i = x.n, c = d.cevap[b][i], dg = +d.anahtar[b][i - 1];
      return '<div class="ts-soru' + (bitti && c !== dg ? ' yanlis' : '') + '">' + soruGovde(x) + secenek(x, i, c, dg, bitti, 'isaret') + '</div>';
    }).join('') + '<p class="kaynak">' + esc(TP.kaynak) + '</p>';
    A.ciz(s + (bitti ? '' : '<button class="buton" type="button" data-a="kagitBitir">Bitir ve puanla</button>') + '</div>');
    clearInterval(zaman);
    if (!bitti) zaman = setInterval(function () {
      var k = document.getElementById('kalan');
      if (!k) { clearInterval(zaman); return; }
      var ms = kalan(d, b); k.textContent = saat(ms);
      if (ms <= 0) { clearInterval(zaman); A.bildir('Süre doldu.'); bitir(d, b); }
    }, 1000);
  }
  E.isaret = function (el) {
    var p = A.rotaP, d = den(+p[1]), b = p[2], v = el.dataset.v.split(':'), i = +v[0], j = +v[1];
    if (!d || d.puan[b] != null) return;
    if (d.cevap[b][i] === j) delete d.cevap[b][i]; else d.cevap[b][i] = j;
    Depo.kaydet();
    Array.prototype.forEach.call(el.parentNode.querySelectorAll('button'), function (x, k) { x.setAttribute('aria-pressed', String(d.cevap[b][i] === k + 1)); });
    document.getElementById('isaretli').textContent = Object.keys(d.cevap[b]).length;
  };
  function bitir(d, b) {
    // hiç işaret yoksa (açılıp bırakılmış bölüm) boşlar Yanlışlarım'ı doldurmasın
    var n = 0, isaret = Object.keys(d.cevap[b]).length;
    for (var i = 1; i <= 50; i++) {
      if (d.cevap[b][i] === +d.anahtar[b][i - 1]) n++;
      else if (isaret) A.yanlisEkle({ tip: 'ts', key: 'ts:' + d.paket + ':' + b + ':' + i });
    }
    d.puan[b] = n * 2; Depo.kaydet(); A.rota();
  }
  E.kagitBitir = function () {
    var p = A.rotaP, d = den(+p[1]), b = p[2], bos = 50 - Object.keys(d.cevap[b]).length;
    A.onay((bos ? bos + ' soru boş. ' : '') + 'Bitirip puanlansın mı?', 'Bitir ve puanla', function () { clearInterval(zaman); bitir(d, b); });
  };

  // ——— yazma alanı 51–54 ———
  // Kitaptan bağlaçlar: yalnızca kitabın kelime dizininde olanlar gösterilir
  var BAGLAC = ['그리고', '그래서', '그런데', '하지만', '그러면', '그럼', '또'];
  var GOREV = { 51: ['Pratik metinde 2 boşluk', 'resmî üslup', null], 52: ['Açıklayıcı paragrafta 2 boşluk', 'yazı dili, cümle sonu -다', null], 53: ['Grafik/tablo yorumlama', 'yazı dili, cümle sonu -다', [200, 300]], 54: ['Fikir yazısı: giriş, gelişme, sonuç', 'yazı dili, cümle sonu -다', [600, 700]] };
  function cumleler(t) { return t.split(/[.?!\n]+/).map(function (x) { return x.replace(/[\s"'”’)]+$/, ''); }).filter(function (x) { return /[가-힣]/.test(x); }); }
  function denetle(t) {
    t = A.nfc(t);
    var C = cumleler(t);
    return {
      say: t.replace(/\n/g, '').length, yo: C.filter(function (c) { return /요$/.test(c); }).length, da: C.filter(function (c) { return /다$/.test(c); }).length,
      resmi: C.filter(function (c) { return /니다$|니까$/.test(c); }).length, c: C.length,
      baglac: kitapBaglac().map(function (w) { return { w: w, var_: new RegExp('(^|[\\s.,!?"\'])' + w.ko + '(?=[\\s,.!?]|$)').test(t) }; })
    };
  }
  var bgl = null;
  function kitapBaglac() {
    if (!bgl) { var gor = {}; bgl = V.P.kelimeler.filter(function (w) { if (BAGLAC.indexOf(w.ko) < 0 || gor[w.ko]) return false; gor[w.ko] = 1; return true; }); }
    return bgl;
  }
  function sayacHtml(r, no) {
    var ar = GOREV[no][2], disi = ar && r.say > 0 && (r.say < ar[0] || r.say > ar[1]);
    var s = '<div class="sayac"><span>Karakter <b' + (disi ? ' class="uyari"' : '') + '>' + r.say + '</b>' + (ar ? ' / ' + ar[0] + '–' + ar[1] : '') + '</span><span>-요 ile biten cümle: <b' + (r.yo ? ' class="uyari"' : '') + '>' + r.yo + '</b></span></div>';
    s += '<div class="sayac"><span>' + (no === 51 ? '-ㅂ니다/습니다 ile biten: <b>' + r.resmi + '</b>' : '-다 ile biten cümle: <b>' + r.da + '</b>') + ' / ' + r.c + '</span></div>';
    var u = [];
    if (r.yo) u.push(no === 51 ? '-요 ile biten cümle resmî üslup değil.' : '52–54\'te -요 yerine yazı dili (-다) beklenir.');
    if (no > 51 && r.c && r.da < r.c) u.push((r.c - r.da) + ' cümle -다 ile bitmiyor.');
    if (no === 51 && r.c && r.resmi < r.c) u.push((r.c - r.resmi) + ' cümle -ㅂ니다/습니다 ile bitmiyor.');
    if (disi) u.push('Hedef aralık ' + ar[0] + '–' + ar[1] + ' karakter (boşluk dahil).');
    if (u.length) s += '<div class="rapor" role="status"><ul>' + u.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    var kul = r.baglac.filter(function (b) { return b.var_; }).length;
    return s + '<p class="bolum" style="margin-top:1rem">Kitaptaki bağlaçlar · kullandığın ' + kul + ' / ' + r.baglac.length + '</p><ul class="baglac">' + r.baglac.map(function (b) {
      return '<li' + (b.var_ ? ' class="var"' : '') + '><span class="ko">' + esc(b.w.ko) + '</span> ' + esc(b.w.en) + ' <small class="kaynak">' + b.w.kitap + ' s. ' + b.w.sayfa.join(', ') + '</small>' + (b.var_ ? ' <b>✓ kullandın</b>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function yazmaEkran(no) {
    var t = S().yazilar[no] || '', G = GOREV[no];
    var s = '<div class="ekran"><div class="ust"><a class="ikon sol" href="#/sinav" aria-label="Sınav">' + A.ikon('geri') + '</a><h1>Yazma · ' + no + '</h1></div>' +
      '<div class="sekmeler" role="tablist">' + [51, 52, 53, 54].map(function (n) { return '<button type="button" data-a="yazNo" data-v="' + n + '"' + (n === no ? ' aria-current="page"' : '') + '>' + n + '</button>'; }).join('') + '</div>' +
      '<div class="sinav"><b>' + G[0] + '</b><small>' + G[1] + (G[2] ? ' · ' + G[2][0] + '–' + G[2][1] + ' karakter' : '') + '</small></div>' +
      '<label class="gizli" for="yazi">Yazın</label><textarea id="yazi" class="yazi ko" lang="ko" data-v="' + no + '" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Korece yaz">' + esc(t) + '</textarea>' +
      '<div id="yazi-wg">' + (t ? A.wg(t.replace(/\n/g, ' '), 'yazi-wg') : '') + '</div><div id="yazi-sayac">' + sayacHtml(denetle(t), no) + '</div>' +
      '<p class="kaynak" style="margin-top:8px">Uygulama yazıyı puanlamaz; yalnızca sayar ve üslubu kontrol eder.</p>';
    if (no <= 52) s += '<p class="bolum" style="margin-top:1rem">51–52 hazırlığı: kitabın örnekleri</p>' +
      V.Gl.filter(function (g) { return /ㅂ니다|야 하다/.test(g.yapi); }).map(function (g) { return '<div class="ayar"><span>' + A.gLink(g) + '<small style="display:block">' + g.u.k + ', s. ' + g.sayfa + '</small></span><button class="acik" type="button" data-a="uniteCalis" data-v="' + esc(g.u.k) + '">Çalış</button></div>'; }).join('');
    A.ciz(s + '</div>');
  }
  E.yazNo = function (el) { location.replace('#/sinav/yazma/' + el.dataset.v); };
  var yt = null;
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'yazi') return;
    var el = e.target, t = el.value, no = +el.dataset.v;
    S().yazilar[no] = t;
    clearTimeout(yt); yt = setTimeout(function () { yt = null; Depo.kaydet(); }, 400);
    document.getElementById('yazi-wg').innerHTML = t ? A.wg(t.replace(/\n/g, ' '), 'yazi-wg') : '';
    document.getElementById('yazi-sayac').innerHTML = sayacHtml(denetle(t), no);
  });
  A.yazmaDenetle = denetle;
  // uygulama kapanırken bekleyen yazıyı kaydet
  function bosalt() { if (yt) { clearTimeout(yt); yt = null; Depo.kaydet(); } }
  window.addEventListener('pagehide', bosalt);
  document.addEventListener('visibilitychange', function () { if (document.hidden) bosalt(); });

  A.ekranlar.sinav = function (p) {
    A.rotaP = p;
    clearInterval(zaman);
    if (p[0] === 'yazma') return yazmaEkran(GOREV[+p[1]] ? +p[1] : 51);
    var h = location.hash, git = function () {
      var d = p[0] === 't' && TP && den(+p[1]);
      if (!d) return sinavAna();
      if (p[2] === 'd' || p[2] === 'o') return kagitEkran(d, p[2]);
      denemeEkran(d);
    };
    if (TP) return git();
    A.ciz('<div class="ekran"><div class="ust"><h1>Sınav</h1></div></div>');
    A.topikYukle().then(function () { if (location.hash === h) git(); });
  };
})(App);
