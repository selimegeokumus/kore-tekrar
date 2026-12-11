// Sınav sekmesi: topik.go.kr'deki resmî TOPIK II geçmiş sınavları (sorular ve anahtar şifreli paketten,
// dinleme kaydı resmî siteden akışla).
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
      html: (y ? yon(y) : '') + soruGovde(x),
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
    s += '</div>';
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
        (bitti ? '<button class="acik" type="button" data-a="yenidenCoz" data-v="' + b + '">Baştan çöz</button>' : '') + gecmisHtml(d, b) + '</div>';
    });
    A.ciz(s + '<p class="kaynak">Okumada yanlış ve boş bıraktığın sorular Tekrar → Yanlışlarım\'a düşer.</p></div>');
  }
  function gecmisHtml(d, b) {
    var G = (d.gecmis || {})[b] || [];
    if (!G.length) return '';
    return '<div class="sayac"><span>Geçmiş: ' + G.map(function (g, i) { return (i + 1) + '. <b>' + g.puan + '</b>'; }).join(' · ') + '</span>' +
      (G.length > 1 ? '<span>' + (G[G.length - 1].puan - G[0].puan >= 0 ? '+' : '') + (G[G.length - 1].puan - G[0].puan) + ' puan</span>' : '') + '</div>';
  }
  E.yenidenCoz = function (el) {
    var d = den(+A.rotaP[1]), b = el.dataset.v;
    A.onay(BOLUM[b].ad + ' baştan çözülsün mü? İşaretler silinir, puan geçmişte kalır.', 'Baştan çöz', function () { d.cevap[b] = {}; delete d.bas[b]; delete d.puan[b]; Depo.kaydet(); A.rota(); });
  };

  // ——— soru kâğıdı (süreli, 1–50) ———
  var zaman = null;
  function kagitEkran(d, b) {
    var B = BOLUM[b], bitti = d.puan[b] != null, t = topik(d.paket);
    if (!d.bas[b] && !bitti) { d.bas[b] = Date.now(); Depo.kaydet(); }
    var s = '<div class="ekran"><div class="ust"><a class="ikon sol" href="#/sinav/t/' + d.paket + '" aria-label="Sınav">' + A.ikon('geri') + '</a><h1>' + B.ad + ' · 1–50</h1><small>' + esc(d.ad) + '</small></div>' +
      '<div class="yapiskan"><div class="sayac" style="margin-top:0">' + (bitti ? '<span>Puan <b>' + d.puan[b] + ' / 100</b></span><span><b>' + d.puan[b] / 2 + '</b> / 50 doğru</span>' : '<span>Kalan <b id="kalan">' + saat(kalan(d, b)) + '</b></span><span><b id="isaretli">' + Object.keys(d.cevap[b]).length + '</b> / 50 işaretli</span>') + '</div>' +
      (b === 'd' ? sesHtml(t) : '') + '</div>';
    if (bitti) {
      s += '<p class="bolum">Soru türüne göre</p><table class="sonuc-tur"><tbody>' + turlar(d, b).map(function (x) {
        var a = turAd(x.x); return '<tr' + (x.dg / x.top < 0.6 ? ' class="zayif"' : '') + '><td class="sayi">' + esc(a[0]) + '</td><td class="ko">' + esc(a[1]) + '</td><td class="sayi">' + x.dg + '/' + x.top + '</td></tr>';
      }).join('') + '</tbody></table><p class="not">Kırmızı: yarısından azı doğru. Kenarı turuncu sorular yanlış ya da boş; kesik çizgili daire resmî cevap.</p>';
    }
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
    // Yalnızca okuma yanlışları Yanlışlarım'a düşer (dinlemede kayıtta soruya atlanamıyor; kullanıcı isteği).
    // Hiç işaret yoksa (açılıp bırakılmış bölüm) boşlar Yanlışlarım'ı doldurmasın.
    var n = 0, isaret = Object.keys(d.cevap[b]).length;
    for (var i = 1; i <= 50; i++) {
      if (d.cevap[b][i] === +d.anahtar[b][i - 1]) n++;
      else if (isaret && b === 'o') A.yanlisEkle({ tip: 'ts', key: 'ts:' + d.paket + ':' + b + ':' + i });
    }
    d.puan[b] = n * 2;
    // her çözüm geçmişte kalır ("Baştan çöz" silmez); soru türü dökümüyle
    d.gecmis = d.gecmis || {}; (d.gecmis[b] = d.gecmis[b] || []).push({ ts: Date.now(), puan: n * 2, tur: turlar(d, b).map(function (x) { return [x.dg, x.top]; }) });
    Depo.kaydet(); A.rota();
  }
  // Soru türleri: resmî yönerge blokları ("※ [1～3] …"); blok başına doğru / toplam
  function turlar(d, b) {
    var T = [], c = null;
    topik(d.paket)[b].ogeler.forEach(function (x) {
      if (x.t === 'x') { c = { x: x, dg: 0, top: 0 }; T.push(c); return; }
      if (!c) { c = { x: null, dg: 0, top: 0 }; T.push(c); }
      c.top++; if (d.cevap[b][x.n] === +d.anahtar[b][x.n - 1]) c.dg++;
    });
    return T.filter(function (x) { return x.top; });
  }
  function turAd(x) {
    if (!x) return '';
    var t = String(x.b).replace(/<[^>]*>/g, '').replace(/\u00a0/g, ' '), m = /\[(\d+)\s*[～~∼]\s*(\d+)\]/.exec(t);
    t = t.replace(/^\s*※\s*/, '').replace(/\[[^\]]*\]\s*/, '').replace(/\s*\([^)]*점\)\s*$/, '');
    return [m ? m[1] + '–' + m[2] : '', t];
  }
  E.kagitBitir = function () {
    var p = A.rotaP, d = den(+p[1]), b = p[2], bos = 50 - Object.keys(d.cevap[b]).length;
    A.onay((bos ? bos + ' soru boş. ' : '') + 'Bitirip puanlansın mı?', 'Bitir ve puanla', function () { clearInterval(zaman); bitir(d, b); });
  };

  A.ekranlar.sinav = function (p) {
    A.rotaP = p;
    clearInterval(zaman);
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
