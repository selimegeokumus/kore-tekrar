// Sınav sekmesi (bölüm 1, 2C, 5, 5C): resmî geçmiş sınav için süre + cevap kâğıdı + puanlayıcı,
// 원고지 yazma alanı (puanlamaz, yalnızca sayar ve üslubu denetler), kitabın MP3'leri.
(function (A) {
  'use strict';
  var esc = A.esc, E = A.eylem, V = Veri;
  function D() { return Depo.D; }
  function S() { return D().sinav; }
  var YER = 'Kaydedilemedi: cihazda yer kalmamış olabilir.';
  var BOLUM = { d: { ad: 'Dinleme', sure: 60, pdf: 1 }, o: { ad: 'Okuma', sure: 70, pdf: 2 }, y: { ad: 'Yazma', sure: 50, pdf: 1 } };

  // ——— IndexedDB'deki dosyaları (PDF, MP3) ekrana bağla ———
  var urller = [];
  function bagla() {
    var el = document.querySelectorAll('[data-blob]:not([data-bagli])');
    if (!el.length) return;
    Array.prototype.forEach.call(el, function (x) {
      x.setAttribute('data-bagli', '1');
      var p = x.getAttribute('data-blob').split('>');
      Depo.al(p[0], p[1]).then(function (b) {
        if (!b) return;
        var u = URL.createObjectURL(new Blob([b.veri], { type: b.tur })); urller.push(u);
        if (x.tagName === 'A') x.href = u; else x.src = u;
        x.hidden = false;
      });
    });
  }
  new MutationObserver(function () {
    // ekran değişince eski adresleri bırak (bellek)
    if (!document.querySelector('[data-bagli]') && urller.length) { urller.forEach(URL.revokeObjectURL); urller = []; }
    bagla();
  }).observe(document.getElementById('ekran'), { childList: true, subtree: true });

  // ——— kitabın MP3'leri: ünite + bölüm yuvaları ———
  function yuvalar() {
    var gor = {}, out = [];
    V.P.cumleler.forEach(function (c) {
      var k = c.kitap + ' ' + c.unite + '|' + c.bolum;
      if (gor[k] || !(c.tur === 'diyalog' || /^듣기/.test(c.bolum))) return;
      gor[k] = 1; out.push({ k: k, u: c.kitap + ' ' + c.unite, b: c.bolum, d: c.tur === 'diyalog' ? 0 : 1 });
    });
    return out.sort(function (x, y) { return V.U[x.u].i - V.U[y.u].i || x.d - y.d || (x.b < y.b ? -1 : 1); });
  }
  var dbol = null;
  function diyalogBolum() {
    if (dbol == null) { var d = V.P.cumleler.filter(function (c) { return c.tur === 'diyalog'; })[0]; dbol = d ? d.bolum : ''; }
    return dbol;
  }
  function yuvaAd(y) { return y.u + ' · ' + A.bolumAd(y.b); }
  // Tek kesin dosya adı biçimi: VK1-2-1-diyalog.mp3, VK1-2-1-dinleme-1.mp3, VK2-3-ozet-dinleme-yazma-2.mp3
  function dosyaAdi(y) {
    var U = V.U[y.u], n = (y.b.match(/\d+(-\d+)?/) || [''])[0];
    var tur = y.b === diyalogBolum() ? 'diyalog' : (y.b.indexOf('/') > 0 ? 'dinleme-yazma-' : 'dinleme-') + n;
    return (U.kitap + '-' + U.k.split(' ')[1].split('-')[0] + '-' + (U.ozet ? 'ozet' : U.k.split('-')[1]) + '-' + tur + '.mp3').toLowerCase();
  }
  A.mp3Oynatici = function (u, b) {
    var k = u.k + '|' + b;
    if (!D().mp3[k]) return '';
    return '<audio controls preload="none" data-blob="mp3>' + esc(k) + '" aria-label="Kitabın kaydı: ' + esc(u.k + ' ' + A.bolumAd(b)) + '"></audio><p class="kaynak" style="margin-top:0">Kitabın kaydı · ' + esc(D().mp3[k]) + '</p>';
  };
  // Oturumda "Dinle ve oku" (bölüm 2C): parça çalınır, metin önce gizli
  A.mp3Ogeleri = function () {
    return Object.keys(D().mp3).filter(function (k) { return V.U[k.split('|')[0]]; }).map(function (k) {
      var p = k.split('|'), ids = (V.CU[p[0]] || []).filter(function (c) { return c.bolum === p[1] && !c.soruda_kullanma; }).map(function (c) { return 'c:' + c.id; });
      return { key: 'm:' + k, t: 'm', u: p[0], r: ids, m: k };
    }).filter(function (o) { return o.r.length; });
  };
  A.dinleSoru = function (x) {
    var p = x.m.split('|'), u = V.U[p[0]], C = (V.CU[p[0]] || []).filter(function (c) { return c.bolum === p[1]; });
    return '<p class="soru">' + A.bayrak(x.key) + 'Dinle, sonra metni aç</p>' + A.mp3Oynatici(u, p[1]) +
      '<button class="acik" type="button" data-a="goster" data-v="dn-metin" aria-expanded="false">Metni göster</button><div id="dn-metin" hidden><div class="diyalog' + (u.kitap === 'VK2' ? ' vk2' : '') + ' ko">' +
      C.map(function (c) { return '<p data-a="vurgu" role="button" tabindex="0"><span class="kim">' + esc(c.konusan) + '</span><span>' + esc(c.ko) + '</span></p>'; }).join('') + '</div></div>' +
      '<p class="kaynak">' + A.etiket(u.kitap, u.k) + '&nbsp; ' + esc(A.bolumAd(p[1])) + ', s. ' + C[0].sayfa + '</p>' +
      '<div class="ikili" id="dn-oz"><button class="buton" type="button" data-a="dnSonuc" data-v="1">Anladım</button><button class="buton ikinci" type="button" data-a="dnSonuc" data-v="0">Anlamadım</button></div>';
  };
  E.dnSonuc = function (el) {
    var z = document.getElementById('dn-oz'); if (z) z.remove();
    var m = document.getElementById('dn-metin'); if (m) m.hidden = false;
    A.oturumSonuc(el.dataset.v === '1', '<div class="geri"><p>Metin açıldı; satıra dokununca vurgulanır.</p></div>');
  };

  // ——— MP3 yükleme ekranı (#/sinav/mp3) ———
  var bekleyen = [];
  function mp3Ekran() {
    var Y = yuvalar(), M = D().mp3, s = '<div class="ekran"><div class="ust"><a class="ikon sol" href="#/sinav" aria-label="Sınav">' + A.ikon('geri') + '</a><h1>MP3\'ler</h1></div>' +
      '<p class="not">Kitabın MP3\'lerini Darakwon\'un sitesinden ücretsiz indir (darakwon.co.kr), sonra buradan seç. Dosya adı tam olarak <b>' + esc(dosyaAdi(Y[0])) + '</b> biçimindeyse kendiliğinden eşlenir; değilse hangi üniteye ait olduğunu sen seçersin, uygulama tahmin etmez.</p>' +
      '<label class="buton dosya-sec" style="display:grid;place-items:center">MP3 seç<input type="file" accept="audio/mpeg,audio/mp4,.mp3,.m4a" multiple data-d="mp3"></label><p class="not" id="mp3-durum" role="status"></p>';
    if (bekleyen.length) {
      s += '<p class="bolum">Eşlenmeyen dosyalar</p>' + bekleyen.map(function (f, i) {
        return '<label class="ayar" style="display:block"><span style="display:block">' + esc(f.name) + '</span><select data-d="mp3yuva" data-v="' + i + '" style="width:100%;min-height:44px;margin-top:.25rem"><option value="">Ünite ve bölüm seç…</option>' +
          Y.map(function (y) { return '<option value="' + esc(y.k) + '"' + (M[y.k] ? ' disabled' : '') + '>' + esc(yuvaAd(y)) + (M[y.k] ? ' (dolu)' : '') + '</option>'; }).join('') + '</select></label>';
      }).join('');
    }
    var dolu = Y.filter(function (y) { return M[y.k]; });
    s += '<p class="bolum">Eşlenmiş (' + dolu.length + ' / ' + Y.length + ')</p>' + (dolu.length ? dolu.map(function (y) {
      return '<div class="ayar"><span>' + esc(yuvaAd(y)) + '<small style="display:block">' + esc(M[y.k]) + '</small></span><button class="acik" type="button" data-a="mp3Sil" data-v="' + esc(y.k) + '">Kaldır</button></div>';
    }).join('') : '<p class="bos">Henüz MP3 yok. Dinleme metinleri MP3 olmadan da okunur.</p>');
    s += '<details style="margin-top:1rem"><summary class="acik">Kendiliğinden eşlenen dosya adları</summary><ul class="not">' + Y.map(function (y) { return '<li>' + esc(dosyaAdi(y)) + ' → ' + esc(yuvaAd(y)) + '</li>'; }).join('') + '</ul></details></div>';
    A.ciz(s);
  }
  // Dosya, Blob yerine ArrayBuffer olarak saklanır (her WebKit sürümünde IndexedDB'ye yazılabilir)
  function dosyaKoy(depo, k, f) {
    return new Promise(function (ok, red) {
      var r = new FileReader();
      r.onload = function () { ok(Depo.koy(depo, k, { ad: f.name, tur: f.type || 'application/octet-stream', veri: r.result })); };
      r.onerror = function () { red(r.error); };
      r.readAsArrayBuffer(f);
    });
  }
  function mp3Kaydet(k, f) {
    return dosyaKoy('mp3', k, f).then(function () { D().mp3[k] = f.name; Depo.kaydet(); });
  }
  function mp3Sec(files) {
    var Y = yuvalar(), ad = {}, n = 0, is = [];
    Y.forEach(function (y) { ad[dosyaAdi(y)] = y.k; });
    Array.prototype.forEach.call(files, function (f) {
      var k = ad[f.name.toLowerCase()];
      if (k) { n++; is.push(mp3Kaydet(k, f)); } else bekleyen.push(f);
    });
    Promise.all(is).then(function () { mp3Ekran(); var d = document.getElementById('mp3-durum'); if (d) d.textContent = n + ' dosya kendiliğinden eşlendi' + (bekleyen.length ? ', ' + bekleyen.length + ' dosya için ünite seç.' : '.'); })
      .catch(function () { A.bildir(YER); });
  }
  E.mp3Sil = function (el) { var k = el.dataset.v; Depo.sil('mp3', k).then(function () { delete D().mp3[k]; Depo.kaydet(); mp3Ekran(); }); };

  // ——— deneme sınavları ———
  function den(id) { return S().denemeler.filter(function (x) { return x.id === id; })[0]; }
  function kalan(d, b) { return d.bas[b] ? d.bas[b] + BOLUM[b].sure * 6e4 - Date.now() : BOLUM[b].sure * 6e4; }
  function saat(ms) { ms = Math.max(0, ms); var s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function anahtarOku(t) { var x = (t || '').replace(/[^0-9]/g, ''); return /^[1-4]{50}$/.test(x) ? x : null; }
  function puanla(d, b) { var a = d.anahtar[b], c = d.cevap[b], n = 0; for (var i = 0; i < 50; i++) if (+a[i] === c[i + 1]) n++; return n; }
  // ——— resmî sınav paketi: topik.go.kr geçmiş sınavları (topik_paketi.json, cihaza bir kez) ———
  var TP = null;
  function topikYukle() { return TP ? Promise.resolve(TP) : Depo.al('kv', 'topik').then(function (x) { TP = x || null; return TP; }); }
  // Paket dosyadan geldiği için HTML yeniden süzülür: yalnızca br, u, div kalır
  function guvenli(h) {
    return String(h || '').split(/(<\/?[a-zA-Z][^>]*>)/).map(function (p) {
      if (/^<br>$|^<u>$|^<\/u>$|^<div>$|^<\/div>$|^<div class="cerceve">$/.test(p)) return p;
      return p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/&amp;(lt|gt|amp);/g, '&$1;');
    }).join('');
  }
  function resim(r) { return /^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(r.r) ? '<img src="' + r.r + '" alt="' + esc(r.a || 'Resim') + '" loading="lazy">' : ''; }
  function ic(x) { return typeof x === 'string' ? guvenli(x) : resim(x); }
  function topikDeneme(no) {
    var t = TP.sinavlar.filter(function (x) { return x.no === no; })[0], d = S().denemeler.filter(function (x) { return x.paket === no; })[0];
    if (!d) { d = { id: 't' + no, paket: no, ad: t.ad, anahtar: { d: t.d.anahtar, o: t.o.anahtar }, cevap: { d: {}, o: {} }, bas: {}, puan: {}, dosya: {} }; S().denemeler.push(d); Depo.kaydet(); }
    return d;
  }
  function soruHtml(x, d, b, bitti) {
    if (x.t === 'x') return '<div class="ts-yon"><p><b>' + guvenli(x.b) + '</b></p>' + (x.o ? '<div class="ts-metin">' + guvenli(x.o) + '</div>' : '') +
      (x.s ? '<ol class="ts-ornek">' + x.s.map(function (o, k) { return '<li' + (k + 1 === x.d ? ' class="secili"' : '') + '>' + guvenli(o) + '</li>'; }).join('') + '</ol>' : '') + '</div>';
    var i = x.n, c = d.cevap[b][i], dg = +d.anahtar[b][i - 1], rs = x.s.some(function (o) { return typeof o !== 'string'; });
    return '<div class="ts-soru' + (bitti && c !== dg ? ' yanlis' : '') + '"><div class="ts-q"><b>' + i + '.</b> ' + ic(x.q) + '</div>' + (x.e ? '<div class="ts-metin">' + guvenli(x.e) + '</div>' : '') +
      '<div class="ts-sec' + (rs ? ' resim' : '') + '" role="group" aria-label="Soru ' + i + '">' + x.s.map(function (o, k) {
        var j = k + 1;
        return '<button type="button" data-a="isaret" data-v="' + i + ':' + j + '" aria-pressed="' + (c === j) + '"' + (bitti ? ' disabled' + (j === dg ? ' class="anah"' : '') : '') + '><i>' + j + '</i><span>' + ic(o) + '</span></button>';
      }).join('') + '</div></div>';
  }
  function topikOku(f) {
    var r = new FileReader(), dur = document.getElementById('topik-durum');
    dur.textContent = 'Okunuyor…';
    r.onload = function () {
      var P; try { P = JSON.parse(r.result); } catch (e) { P = null; }
      if (!P || P.tur !== 'kore-tekrar-topik-paketi' || !P.sinavlar || !P.sinavlar.every(function (t) { return anahtarOku(t.d.anahtar) && anahtarOku(t.o.anahtar); })) { dur.textContent = 'Bu dosya resmî sınav paketi değil (topik_paketi.json bekleniyor).'; return; }
      Depo.koy('kv', 'topik', P).then(function () { TP = P; A.bildir(P.sinavlar.length + ' resmî sınav yüklendi'); A.rota(); })
        .catch(function () { dur.textContent = YER; });
    };
    r.readAsText(f);
  }
  function topikMp3(files) {
    var n = 0, is = [];
    Array.prototype.forEach.call(files, function (f) {
      var m = /^topik-(\d+)-dinleme\.mp3$/i.exec(f.name), t = m && TP && TP.sinavlar.filter(function (x) { return x.no === +m[1]; })[0];
      if (!t) return;
      var d = topikDeneme(t.no); n++;
      is.push(dosyaKoy('mp3', d.id + ':m', f).then(function () { d.dosya.m = f.name; }));
    });
    Promise.all(is).then(function () { Depo.kaydet(); A.bildir(n ? n + ' sınavın MP3\'ü eklendi' : 'Dosya adı topik-102-dinleme.mp3 biçiminde olmalı'); A.rota(); })
      .catch(function () { A.bildir(YER); });
  }
  function sinavAna() {
    var L = S().denemeler, s = '<div class="ekran"><div class="ust"><h1>Sınav</h1><small>Resmî geçmiş sınavlar</small></div>' +
      '<p class="not">Uygulama TOPIK sorusu uydurmaz. topik.go.kr\'den resmî bir geçmiş TOPIK II sınavının PDF\'ini ve MP3\'ünü indir; burada süre tut, cevap kâğıdını doldur, resmî cevap anahtarıyla puanla.</p>';
    if (TP) {
      s += '<p class="bolum">Resmî geçmiş sınavlar (topik.go.kr)</p>' + TP.sinavlar.map(function (t) {
        var d = S().denemeler.filter(function (x) { return x.paket === t.no; })[0];
        return '<a class="sinav" href="#/sinav/t/' + t.no + '"><b>' + esc(t.ad) + '</b><small>' + ['d', 'o'].map(function (b) { return BOLUM[b].ad + ': ' + (d && d.puan[b] != null ? d.puan[b] + ' / 100' : d && d.bas[b] ? 'sürüyor' : 'başlanmadı'); }).join(' · ') + (d && d.dosya.m ? '' : ' · MP3 yok') + '</small></a>';
      }).join('') + '<label class="buton ikinci dosya-sec" style="display:grid;place-items:center;margin-top:.5rem">Sınav MP3\'lerini ekle<input type="file" accept="audio/mpeg,.mp3" multiple data-d="topikMp3"></label>' +
        '<p class="kaynak">' + esc(TP.kaynak) + ' Dosya adı topik-102-dinleme.mp3 gibi olmalı.</p><p class="bolum">Kendi eklediğin denemeler</p>';
    } else s += '<label class="buton dosya-sec" style="display:grid;place-items:center">Resmî sınav paketini yükle<input type="file" accept=".json,application/json" data-d="topikPaket"></label><p class="not" id="topik-durum" role="status">topik_paketi.json: topik.go.kr\'deki 12 geçmiş TOPIK II sınavının dinleme ve okuma soruları, resmî cevap anahtarıyla.</p>';
    s += L.filter(function (d) { return !d.paket; }).map(function (d) {
      return '<a class="sinav" href="#/sinav/d/' + d.id + '"><b>' + esc(d.ad) + '</b><small>' +
        ['d', 'o'].map(function (b) { return BOLUM[b].ad + ': ' + (d.puan[b] != null ? d.puan[b] + ' / 100' : d.bas[b] ? 'sürüyor' : 'başlanmadı'); }).join(' · ') + '</small></a>';
    }).join('');
    s += '<button class="buton ikinci" type="button" data-a="denemeEkle" style="margin-top:.5rem">Yeni deneme ekle</button>';
    s += '<a class="sinav" href="#/sinav/yazma/53"><b>Yazma alıştırması · 51–54</b><small>Kareli yazma alanı, karakter sayacı, üslup kontrolü. Puanlamaz.</small></a>';
    s += '<a class="sinav" href="#/sinav/mp3"><b>Kitabın MP3\'leri</b><small>' + Object.keys(D().mp3).length + ' dosya eşlendi</small></a>';
    var biten = []; L.forEach(function (d) { ['d', 'o'].forEach(function (b) { if (d.puan[b] != null) biten.push([BOLUM[b].ad + ' (' + d.ad + ')', d.puan[b]]); }); });
    s += '<p class="bolum" style="margin-top:18px">Sonuçlar</p>' + (biten.length ? '<div class="hakim" style="margin-top:6px;grid-template-columns:1fr auto">' + biten.map(function (x) { return '<span>' + esc(x[0]) + '</span><b>' + x[1] + ' / 100</b>'; }).join('') + '</div>' : '<p class="bos">Henüz puanlanmış deneme yok.</p>') +
      '<p class="kaynak">Gerçek puanlar: resmî anahtarla, her soru 2 puan. Yazma puanlanmadığı için toplam puan ve seviye hesaplanmaz.</p></div>';
    A.ciz(s);
  }
  E.denemeEkle = function () {
    A.pencere('<h2>Yeni deneme</h2><label for="den-ad" class="not">Sınavın adı (PDF\'teki gibi)</label><input id="den-ad" class="giris" style="text-align:left;font-size:1rem" placeholder="ör. 83. TOPIK II" autocomplete="off"><button class="buton" type="button" data-a="denemeKaydet" style="margin-top:.75rem">Ekle</button><button class="buton ikinci" type="button" data-a="kapat">Vazgeç</button>', 'Yeni deneme');
  };
  E.denemeKaydet = function () {
    var ad = document.getElementById('den-ad').value.trim();
    if (!ad) { document.getElementById('den-ad').focus(); return; }
    var d = { id: 'd' + Date.now().toString(36), ad: ad, anahtar: {}, cevap: { d: {}, o: {} }, bas: {}, puan: {}, dosya: {} };
    S().denemeler.push(d); Depo.kaydet(); A.kapatPencere(); location.hash = '#/sinav/d/' + d.id;
  };
  function dosyaSatir(d, k, ad, tur) {
    var var_ = d.dosya[k];
    return '<label class="ayar dosya-sec"><span>' + ad + '<small style="display:block">' + (var_ ? esc(var_) : 'Eklenmedi') + '</small></span><span class="bag">' + (var_ ? 'Değiştir' : 'Ekle') + '</span><input type="file" accept="' + tur + '" data-d="denDosya" data-v="' + k + '"></label>' +
      (var_ && tur.indexOf('pdf') >= 0 ? '<a class="acik" data-blob="kv>' + d.id + ':' + k + '" target="_blank" rel="noopener" hidden style="display:inline-flex;min-height:44px;align-items:center">' + ad + ' aç</a>' : '');
  }
  function denemeEkran(d) {
    var s = '<div class="ekran"><div class="ust"><a class="ikon sol" href="#/sinav" aria-label="Sınav">' + A.ikon('geri') + '</a><h1>' + esc(d.ad) + '</h1></div>' +
      '<p class="bolum">Dosyalar (topik.go.kr)</p>' + (d.paket ? '<p class="not">Sorular ve resmî cevap anahtarı paketten geliyor.</p>' : dosyaSatir(d, 'p1', '1. oturum PDF', 'application/pdf,.pdf') + dosyaSatir(d, 'p2', '2. oturum PDF', 'application/pdf,.pdf')) + dosyaSatir(d, 'm', 'Dinleme MP3', 'audio/mpeg,.mp3') +
      '<p class="bolum">Bölümler</p>';
    ['d', 'o'].forEach(function (b) {
      var B = BOLUM[b], a = d.anahtar[b];
      s += '<div class="sinav"><b>' + B.ad + ' · 1–50</b><small>' + B.sure + ' dk · her soru 2 puan</small>';
      if (d.puan[b] != null) s += '<div class="sayac"><span>Puan <b>' + d.puan[b] + ' / 100</b></span><span><b>' + d.puan[b] / 2 + '</b> / 50 doğru</span></div>';
      else if (d.bas[b]) s += '<div class="sayac"><span>Kalan <b>' + saat(kalan(d, b)) + '</b></span><span><b>' + Object.keys(d.cevap[b]).length + '</b> / 50 işaretli</span></div>';
      s += '<a class="buton' + (d.puan[b] != null ? ' ikinci' : '') + '" href="#/sinav/d/' + d.id + '/' + b + '" style="margin-top:.5rem">' + (d.puan[b] != null ? 'Cevap kâğıdını gör' : d.bas[b] ? 'Devam et' : 'Başla (' + B.sure + ' dk)') + '</a>';
      if (!d.paket) s += '<label class="not" for="an-' + b + '" style="display:block;margin-top:.75rem">Resmî cevap anahtarı (PDF\'ten, 1–50 sırayla, 50 rakam 1–4)</label><textarea id="an-' + b + '" class="alan sayi" data-d="anahtar" data-v="' + b + '" inputmode="numeric" placeholder="ör. 3 1 4 2 …">' + (a ? esc(a.replace(/(\d{5})/g, '$1 ').trim()) : '') + '</textarea><small id="an-' + b + '-d" role="status">' + (a ? '50 cevap girildi' : '') + '</small>';
      s += '</div>';
    });
    s += '<div class="sinav"><b>Yazma · 51–54</b><small>50 dk · uygulama puanlamaz</small><a class="buton ikinci" href="#/sinav/yazma/51/' + d.id + '" style="margin-top:.5rem">' + (d.bas.y ? 'Yazma alanını aç' : 'Başla (50 dk)') + '</a></div>' +
      '<button class="acik" type="button" data-a="denemeSil" style="margin-top:1rem">Bu denemeyi sil</button></div>';
    A.ciz(s);
  }
  E.denemeSil = function () {
    var d = den(A.rotaP[1]);
    A.onay('"' + d.ad + '" ve işaretlerin silinsin mi?', 'Sil', function () {
      S().denemeler = S().denemeler.filter(function (x) { return x !== d; });
      Object.keys(S().yazilar).forEach(function (k) { if (k.indexOf(d.id + ':') === 0) delete S().yazilar[k]; });
      ['p1', 'p2'].forEach(function (k) { Depo.sil('kv', d.id + ':' + k); }); Depo.sil('mp3', d.id + ':m');
      Depo.kaydet(); location.hash = '#/sinav';
    });
  };

  // ——— cevap kâğıdı (bölüm 2C: süreli, 1–50) ———
  var zaman = null;
  function kagitEkran(d, b) {
    var B = BOLUM[b], bitti = d.puan[b] != null, a = d.anahtar[b];
    if (!d.bas[b] && !bitti) { d.bas[b] = Date.now(); Depo.kaydet(); }
    var s = '<div class="ekran"><div class="ust"><a class="ikon sol" href="#/sinav/d/' + d.id + '" aria-label="Deneme">' + A.ikon('geri') + '</a><h1>' + B.ad + ' · 1–50</h1><small>' + esc(d.ad) + '</small></div>' +
      '<div class="yapiskan"><div class="sayac" style="margin-top:0">' + (bitti ? '<span>Puan <b>' + d.puan[b] + ' / 100</b></span><span><b>' + d.puan[b] / 2 + '</b> / 50 doğru</span>' : '<span>Kalan <b id="kalan">' + saat(kalan(d, b)) + '</b></span><span><b id="isaretli">' + Object.keys(d.cevap[b]).length + '</b> / 50 işaretli</span>') + '</div>' +
      (d.paket ? '' : d.dosya['p' + B.pdf] ? '<a class="acik" data-blob="kv>' + d.id + ':p' + B.pdf + '" target="_blank" rel="noopener" hidden style="display:inline-flex;min-height:44px;align-items:center">Soru kitapçığını aç (PDF)</a>' : '<p class="kaynak" style="margin:.25rem 0 0">PDF eklenmedi; kâğıt ya da başka ekrandan çöz.</p>') +
      (b === 'd' && d.dosya.m ? '<audio controls preload="none" data-blob="mp3>' + d.id + ':m" aria-label="Dinleme MP3" style="width:100%;margin-top:.25rem"></audio>' : '') + '</div>';
    if (bitti) s += '<p class="not">Kenarı turuncu ' + (d.paket ? 'sorular' : 'satırlar') + ' yanlış; kesik çizgili daire resmî anahtarın cevabı.</p>';
    var t = d.paket && TP && TP.sinavlar.filter(function (x) { return x.no === d.paket; })[0];
    if (t) {
      s += t[b].ogeler.map(function (x) { return soruHtml(x, d, b, bitti); }).join('') + '<p class="kaynak">' + esc(TP.kaynak) + '</p>';
    } else {
    s += '<div class="kagit" role="group" aria-label="Cevap kâğıdı">';
    for (var i = 1; i <= 50; i++) {
      var c = d.cevap[b][i], dogru = a ? +a[i - 1] : 0;
      s += '<div' + (bitti && c !== dogru ? ' class="yanlis"' : '') + '><span>' + i + '</span>';
      for (var j = 1; j <= 4; j++) s += '<button type="button" data-a="isaret" data-v="' + i + ':' + j + '" aria-pressed="' + (c === j) + '" aria-label="Soru ' + i + ', ' + j + '. seçenek"' + (bitti ? ' disabled' + (j === dogru ? ' class="anah"' : '') : '') + '><i>' + j + '</i></button>';
      s += '</div>';
    }
    s += '</div>';
    }
    s += (bitti ? '' : '<button class="buton" type="button" data-a="kagitBitir">Bitir ve puanla</button>') + '</div>';
    A.ciz(s);
    clearInterval(zaman);
    if (!bitti) zaman = setInterval(function () {
      var k = document.getElementById('kalan');
      if (!k) { clearInterval(zaman); return; }
      var ms = kalan(d, b); k.textContent = saat(ms);
      if (ms <= 0) { clearInterval(zaman); A.bildir('Süre doldu.'); bitir(d, b); }
    }, 1000);
  }
  E.isaret = function (el) {
    var p = A.rotaP, d = den(p[1]), b = p[2], v = el.dataset.v.split(':'), i = +v[0], j = +v[1];
    if (!d || d.puan[b] != null) return;
    if (d.cevap[b][i] === j) delete d.cevap[b][i]; else d.cevap[b][i] = j;
    Depo.kaydet();
    Array.prototype.forEach.call(el.parentNode.querySelectorAll('button'), function (x, k) { x.setAttribute('aria-pressed', String(d.cevap[b][i] === k + 1)); });
    document.getElementById('isaretli').textContent = Object.keys(d.cevap[b]).length;
  };
  function bitir(d, b) {
    if (!d.anahtar[b]) { A.bildir('Önce resmî cevap anahtarını gir; işaretlerin kayıtlı.'); location.hash = '#/sinav/d/' + d.id; return; }
    d.puan[b] = puanla(d, b) * 2; Depo.kaydet(); A.rota();
  }
  E.kagitBitir = function () {
    var p = A.rotaP, d = den(p[1]), b = p[2], bos = 50 - Object.keys(d.cevap[b]).length;
    A.onay((bos ? bos + ' soru boş. ' : '') + 'Bitirip puanlansın mı?', 'Bitir ve puanla', function () { clearInterval(zaman); bitir(d, b); });
  };

  // ——— yazma alanı (bölüm 5C) ———
  // Kitaptan bağlaçlar: yalnızca kitabın kelime dizininde olanlar gösterilir
  var BAGLAC = ['그리고', '그래서', '그런데', '하지만', '그러면', '그럼', '또'];
  var GOREV = { 51: ['Pratik metinde 2 boşluk', 'resmî üslup', null], 52: ['Açıklayıcı paragrafta 2 boşluk', 'yazı dili, cümle sonu -다', null], 53: ['Grafik/tablo yorumlama', 'yazı dili, cümle sonu -다', [200, 300]], 54: ['Fikir yazısı: giriş, gelişme, sonuç', 'yazı dili, cümle sonu -다', [600, 700]] };
  function cumleler(t) { return t.split(/[.?!\n]+/).map(function (x) { return x.replace(/[\s"'”’)]+$/, ''); }).filter(function (x) { return /[가-힣]/.test(x); }); }
  function denetle(t, no) {
    t = A.nfc(t);
    var C = cumleler(t), say = t.replace(/\n/g, '').length;
    return {
      say: say, yo: C.filter(function (c) { return /요$/.test(c); }).length, da: C.filter(function (c) { return /다$/.test(c); }).length,
      resmi: C.filter(function (c) { return /니다$|니까$/.test(c); }).length, c: C.length,
      baglac: kitapBaglac().map(function (w) { return { w: w, var_: new RegExp('(^|[\\s.,!?"\'])' + w.ko + '(?=[\\s,.!?]|$)').test(t) }; })
    };
  }
  var bgl = null;
  function kitapBaglac() {
    if (!bgl) { var gor = {}; bgl = V.P.kelimeler.filter(function (w) { if (BAGLAC.indexOf(w.ko) < 0 || gor[w.ko]) return false; gor[w.ko] = 1; return true; }); }
    return bgl;
  }
  function yazmaGramer() {
    return V.Gl.filter(function (g) { return /ㅂ니다|야 하다/.test(g.yapi); });
  }
  function sayacHtml(r, no) {
    var ar = GOREV[no][2], disi = ar && r.say > 0 && (r.say < ar[0] || r.say > ar[1]);
    var s = '<div class="sayac"><span>Karakter <b' + (disi ? ' class="uyari"' : '') + '>' + r.say + '</b>' + (ar ? ' / ' + ar[0] + '–' + ar[1] : '') + '</span><span>-요 ile biten cümle: <b' + (r.yo ? ' class="uyari"' : '') + '>' + r.yo + '</b></span></div>';
    s += '<div class="sayac"><span>' + (no === 51 ? '-ㅂ니다/습니다 ile biten: <b>' + r.resmi + '</b>' : '-다 ile biten cümle: <b>' + r.da + '</b>') + ' / ' + r.c + '</span></div>';
    var u = [];
    if (r.yo) u.push(no === 51 ? '-요 ile biten cümle resmî üslup değil.' : '52–54\'te -요 yerine yazı dili (-다) beklenir.');
    if (no > 51 && r.c && r.da < r.c) u.push((r.c - r.da) + ' cümle -다 ile bitmiyor.');
    if (no === 51 && r.c && r.resmi < r.c) u.push((r.c - r.resmi) + ' cümle -ㅂ니다/습니다 ile bitmiyor.');
    if (ar && r.say && disi) u.push('Hedef aralık ' + ar[0] + '–' + ar[1] + ' karakter (boşluk dahil).');
    if (u.length) s += '<div class="rapor" role="status"><ul>' + u.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    var kul = r.baglac.filter(function (b) { return b.var_; }).length;
    s += '<p class="bolum" style="margin-top:1rem">Kitaptaki bağlaçlar · kullandığın ' + kul + ' / ' + r.baglac.length + '</p><ul class="baglac">' + r.baglac.map(function (b) {
      return '<li' + (b.var_ ? ' class="var"' : '') + '><span class="ko">' + esc(b.w.ko) + '</span> ' + esc(b.w.en) + ' <small class="kaynak">' + b.w.kitap + ' s. ' + b.w.sayfa.join(', ') + '</small>' + (b.var_ ? ' <b>✓ kullandın</b>' : '') + '</li>';
    }).join('') + '</ul>';
    return s;
  }
  function yazmaEkran(no, did) {
    var d = did ? den(did) : null; if (did && !d) { location.hash = '#/sinav'; return; }
    if (d && !d.bas.y) { d.bas.y = Date.now(); Depo.kaydet(); }
    var k = (d ? d.id + ':' : '') + no, t = S().yazilar[k] || '', G = GOREV[no];
    var s = '<div class="ekran"><div class="ust"><a class="ikon sol" href="' + (d ? '#/sinav/d/' + d.id : '#/sinav') + '" aria-label="Geri">' + A.ikon('geri') + '</a><h1>Yazma · ' + no + '</h1>' + (d ? '<small>' + esc(d.ad) + '</small>' : '') + '</div>' +
      '<div class="sekmeler" role="tablist">' + [51, 52, 53, 54].map(function (n) { return '<button type="button" data-a="yazNo" data-v="' + n + '"' + (n === no ? ' aria-current="page"' : '') + '>' + n + '</button>'; }).join('') + '</div>';
    if (d) s += '<div class="sayac" style="margin-top:0"><span>Kalan <b id="kalan">' + saat(kalan(d, 'y')) + '</b></span>' + (d.dosya.p1 ? '<a class="acik" data-blob="kv>' + d.id + ':p1" target="_blank" rel="noopener" hidden>Soru kitapçığı (PDF)</a>' : '') + '</div>';
    s += '<div class="sinav"><b>' + G[0] + '</b><small>' + G[1] + (G[2] ? ' · ' + G[2][0] + '–' + G[2][1] + ' karakter' : '') + '</small></div>' +
      '<label class="gizli" for="yazi">Yazın</label><textarea id="yazi" class="yazi ko" lang="ko" data-v="' + esc(k) + '" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Korece yaz">' + esc(t) + '</textarea>' +
      '<div id="yazi-wg">' + (t ? A.wg(t.replace(/\n/g, ' '), 'yazi-wg') : '') + '</div><div id="yazi-sayac">' + sayacHtml(denetle(t, no), no) + '</div>' +
      '<p class="kaynak" style="margin-top:8px">Uygulama yazıyı puanlamaz; yalnızca sayar ve üslubu kontrol eder. Gerçek değerlendirme için resmî sınavların örnek cevaplarını (topik.go.kr) yan yana aç.</p>';
    if (no <= 52) {
      var YG = yazmaGramer();
      s += '<p class="bolum" style="margin-top:1rem">51–52 hazırlığı: kitabın örnekleri</p><p class="not">Kitap resmî üsluba çevirme çiftleri vermiyor; bunun yerine kitabın bu gramerlerinin örneklerini tekrar et.</p>' +
        YG.map(function (g) { return '<div class="ayar"><span>' + A.gLink(g) + '<small style="display:block">' + g.u.k + ', s. ' + g.sayfa + '</small></span><button class="acik" type="button" data-a="uniteCalis" data-v="' + esc(g.u.k) + '">Çalış</button></div>'; }).join('');
    }
    A.ciz(s + '</div>');
    clearInterval(zaman);
    if (d) zaman = setInterval(function () { var e = document.getElementById('kalan'); if (!e) { clearInterval(zaman); return; } e.textContent = saat(kalan(d, 'y')); if (kalan(d, 'y') <= 0) { clearInterval(zaman); A.bildir('Yazma süresi doldu; metnin kayıtlı.'); } }, 1000);
  }
  E.yazNo = function (el) { var p = A.rotaP; location.replace('#/sinav/yazma/' + el.dataset.v + (p[2] ? '/' + p[2] : '')); };
  var yt = null;
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'yazi') return;
    var el = e.target, t = el.value, no = +A.rotaP[1];
    S().yazilar[el.dataset.v] = t;
    clearTimeout(yt); yt = setTimeout(function () { yt = null; Depo.kaydet(); }, 400);
    document.getElementById('yazi-wg').innerHTML = t ? A.wg(t.replace(/\n/g, ' '), 'yazi-wg') : '';
    document.getElementById('yazi-sayac').innerHTML = sayacHtml(denetle(t, no), no);
  });
  A.yazmaDenetle = denetle;
  // uygulama kapanırken bekleyen yazıyı kaydet
  function bosalt() { if (yt) { clearTimeout(yt); yt = null; Depo.kaydet(); } }
  window.addEventListener('pagehide', bosalt);
  document.addEventListener('visibilitychange', function () { if (document.hidden) bosalt(); });

  // ——— değişiklik olayları ———
  var eskiDegisim = A.degisim;
  A.degisim = function (el, e) {
    var d = el.dataset.d;
    if (d === 'mp3' && el.files && el.files.length) return mp3Sec(el.files);
    if (d === 'topikPaket' && el.files && el.files[0]) return topikOku(el.files[0]);
    if (d === 'topikMp3' && el.files && el.files.length) return topikMp3(el.files);
    if (d === 'mp3yuva' && el.value) {
      var f = bekleyen[+el.dataset.v];
      return mp3Kaydet(el.value, f).then(function () { bekleyen.splice(bekleyen.indexOf(f), 1); mp3Ekran(); A.bildir('Eşlendi'); });
    }
    if (d === 'anahtar') {
      var dn = den(A.rotaP[1]), b = el.dataset.v, a = anahtarOku(el.value), dur = document.getElementById('an-' + b + '-d'), n = el.value.replace(/[^0-9]/g, '').length;
      if (a) { dn.anahtar[b] = a; Depo.kaydet(); dur.textContent = '50 cevap girildi, kaydedildi'; }
      else dur.textContent = n + ' rakam; tam 50 tane ve yalnızca 1–4 olmalı. Kaydedilmedi.';
      return;
    }
    if (d === 'denDosya' && el.files && el.files[0]) {
      var dd = den(A.rotaP[1]), k = el.dataset.v, file = el.files[0];
      return dosyaKoy(k === 'm' ? 'mp3' : 'kv', dd.id + ':' + k, file).then(function () { dd.dosya[k] = file.name; Depo.kaydet(); A.rota(); A.bildir('Dosya cihaza kaydedildi'); })
        .catch(function () { A.bildir(YER); });
    }
    if (eskiDegisim) eskiDegisim(el, e);
  };

  A.ekranlar.sinav = function (p) {
    A.rotaP = p;
    clearInterval(zaman);
    var h = location.hash;
    if (TP || p[0] === 'mp3' || p[0] === 'yazma') return sinavCiz(p);
    A.ciz('<div class="ekran"><div class="ust"><h1>Sınav</h1></div></div>');
    topikYukle().then(function () { if (location.hash === h) sinavCiz(p); });
  };
  function sinavCiz(p) {
    if (p[0] === 't' && TP) { var td = topikDeneme(+p[1]); location.replace('#/sinav/d/' + td.id); return; }
    if (p[0] === 'mp3') return mp3Ekran();
    if (p[0] === 'yazma') return yazmaEkran(GOREV[+p[1]] ? +p[1] : 51, p[2]);
    if (p[0] === 'd') {
      var d = den(p[1]);
      if (!d) return sinavAna();
      if (p[2] === 'd' || p[2] === 'o') return kagitEkran(d, p[2]);
      return denemeEkran(d);
    }
    sinavAna();
  }
})(App);
