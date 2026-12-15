/* Kitap paketinden dizinler. Ekranda görünen bütün Korece buradan (data/ → kitap_paketi.json) gelir. */
var Veri = (function () {
  'use strict';
  var V = { P: null };
  var BEK = { uniteler: 30, gramer: 81, cumleler: 1150, ornekler: 682, cekim: 203, ipuclari: 6, kelimeler: 1126, hangulKelime: 113, hangulOkunus: 50 };

  function dogrula(P) {
    if (!P || P.tur !== 'kore-tekrar-kitap-paketi' || P.v !== 1) throw new Error('Bu dosya kitap_paketi.json değil.');
    ['uniteler', 'cumleler', 'ornekler', 'cekim', 'ipuclari', 'kelimeler'].forEach(function (k) { if (!Array.isArray(P[k])) throw new Error('Paket eksik: ' + k); });
    if (!P.hangul || !Array.isArray(P.hangul.kelimeler)) throw new Error('Paket eksik: hangul');
    var s = P.sayilar || {};
    for (var k in BEK) if (s[k] !== BEK[k]) throw new Error('Paket sayıları tutmuyor (' + k + '). Paketi yeniden üret.');
  }
  function bolumNo(u) { return +u.split('-')[0]; }
  function siraNo(u) { var p = u.split('-'); return +p[0] * 10 + (p[1] === '정리' ? 9 : +p[1]); }

  function hazirla(P) {
    dogrula(P);
    V.P = P;
    var U = {}, sira = { VK1: [], VK2: [] };
    P.uniteler.forEach(function (u) {
      var k = u.kitap + ' ' + u.unite;
      U[k] = { k: k, kitap: u.kitap, unite: u.unite, ham: u, hangul: u.kitap === 'VK1' && bolumNo(u.unite) === 1, ozet: false, g: [] };
    });
    // 정리 üniteleri: cümle veya kelimesi olan bölüm sonu sayfaları
    function ozetEkle(kitap, unite) {
      var k = kitap + ' ' + unite;
      if (!U[k] && /정리$/.test(unite)) U[k] = { k: k, kitap: kitap, unite: unite, ham: null, hangul: false, ozet: true, g: [] };
    }
    P.cumleler.forEach(function (c) { ozetEkle(c.kitap, c.unite); });
    P.kelimeler.forEach(function (w) { w.unite.forEach(function (u) { ozetEkle(w.kitap, u); }); });
    Object.keys(U).forEach(function (k) { sira[U[k].kitap].push(U[k]); });
    ['VK1', 'VK2'].forEach(function (b) { sira[b].sort(function (x, y) { return siraNo(x.unite) - siraNo(y.unite); }); });
    V.U = U; V.sira = sira; V.hepsi = sira.VK1.concat(sira.VK2);
    V.hepsi.forEach(function (u, i) { u.i = i; });

    // Gramerler
    var G = {}, Gl = [];
    P.uniteler.forEach(function (u) {
      u.gramer.forEach(function (g, i) {
        var o = { id: u.kitap + ' ' + u.unite + ' ' + i, kitap: u.kitap, unite: u.unite, i: i, yapi: g.yapi, tr: g.anlam_tr, sayfa: g.kaynak_sayfa, u: U[u.kitap + ' ' + u.unite], L: [], T: [], I: [], O: [] };
        G[o.id] = o; Gl.push(o); o.u.g.push(o);
        G[u.kitap + '|' + u.unite + '|' + g.yapi] = o;
      });
    });
    V.G = G; V.Gl = Gl;
    function gBul(x) { return G[x.kitap + '|' + x.unite + '|' + x.gramer]; }

    // Cümleler
    var C = {}, CU = {};
    P.cumleler.forEach(function (c, i) {
      c.i = i; C[c.id] = c;
      var k = c.kitap + ' ' + c.unite; (CU[k] = CU[k] || []).push(c);
      if (c.tur === 'ornek' && c.gramer) gBul(c).O.push(c);
    });
    V.C = C; V.CU = CU;

    // Etiketler (gramer_ornekleri): motorla doğrulama (bölüm 0.3b)
    V.motorHata = [];
    P.ornekler.forEach(function (l, i) {
      l.i = i; l.g = gBul(l); l.g.L.push(l); l.c = C[l.cumle_id];
      if (l.sozluk_bicimi) { l.yol = Motor.bul(l.sozluk_bicimi, l.hedef); if (!l.yol) V.motorHata.push('örnek ' + l.sozluk_bicimi + ' → ' + l.hedef); }
    });
    // Kitap tabloları (bölüm 0.3a)
    P.cekim.forEach(function (t, i) {
      t.i = i; t.g = gBul(t); t.g.T.push(t);
      if (!t.hatali) { t.ok = !!Motor.tabloDogru(t); if (!t.ok) V.motorHata.push('tablo ' + t.sol + ' + ' + t.ek); }
    });
    V.motorTamam = V.motorHata.length === 0; // hepsi geçmeden çekim alıştırması açılmaz
    P.ipuclari.forEach(function (t, i) { t.i = i; t.g = gBul(t); t.g.I.push(t); });

    // Kelimeler
    var W = {}, WU = {};
    P.kelimeler.forEach(function (w, i) {
      w.i = i; w.key = 'w:' + w.kitap + ':' + w.ko + ':' + w.en; W[w.key] = w;
      w.unite.forEach(function (u) { var k = w.kitap + ' ' + u; (WU[k] = WU[k] || []).push(w); });
    });
    // Zor kelimeler (TOPIK II kelime listesi, yalnız listenin İngilizcesi): kelime sorularıyla aynı biçim; anahtar 'z:' (ayrı kategori). Eski pakette yok.
    (P.zor || []).forEach(function (z) {
      var w = { kitap: 'TOPIK', ko: z.ko, en: z.en, tr: '', ck: false, zor: true, no: z.no, ilk: '', unite: [], sayfa: [] };
      w.i = P.kelimeler.length; w.key = 'z:' + z.ko + ':' + z.en; W[w.key] = w; P.kelimeler.push(w);
    });
    V.W = W; V.WU = WU;

    // Hangul
    var H = P.hangul;
    H.kelimeler.forEach(function (h, i) { h.i = i; h.key = 'h:' + i; });
    H.okunus.forEach(function (o, i) { o.i = i; o.key = 'o:' + i; });

    // Diyalog grupları (sıralama sorusu): aynı ünite + aynı bölümdeki ardışık konuşma satırları
    V.D = {}; V.DU = {};
    Object.keys(CU).forEach(function (k) {
      var satir = CU[k].filter(function (c) { return c.tur === 'diyalog'; });
      for (var s = 0; s + 4 <= satir.length; s += 4) ekleGrup(k, satir.slice(s, s + 4));
      var art = satir.length % 4;
      if (art && satir.length > 4) ekleGrup(k, satir.slice(-4));
    });
    function ekleGrup(k, sat) {
      if (sat.some(function (c) { return c.soruda_kullanma; })) return;
      var key = 'd:' + sat[0].id;
      if (V.D[key]) return;
      V.D[key] = { key: key, u: k, ids: sat.map(function (c) { return c.id; }) };
      (V.DU[k] = V.DU[k] || []).push(V.D[key]);
    }
    return V;
  }
  V.hazirla = hazirla;
  V.dogrula = dogrula;
  V.siraNo = siraNo;
  V.bolumNo = bolumNo;
  return V;
})();
