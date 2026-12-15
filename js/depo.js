/* Kayıt (bölüm 5A): ilerleme localStorage'da sürümlü JSON { v: 1 }; kitap paketi, MP3 ve PDF IndexedDB'de. */
var Depo = (function () {
  'use strict';
  var AD = 'koreTekrar', D = null, dbS = null;
  function bos() {
    return {
      v: 1, guncel: 0,
      ayar: { boyut: 1, tr: true, klavye: false, anaEkran: false },
      srs: {}, log: [], yanlis: {}, oturum: null, rapor: [], tur: {},
      sinav: { denemeler: [] }
    };
  }
  function tamamla(x) {
    var b = bos(), k;
    for (k in b) if (x[k] === undefined) x[k] = b[k];
    for (k in b.ayar) if (x.ayar[k] === undefined) x.ayar[k] = b.ayar[k];
    for (k in b.sinav) if (x.sinav[k] === undefined) x.sinav[k] = b.sinav[k];
    return x;
  }
  function yukle() {
    try { var s = localStorage.getItem(AD); var x = s ? JSON.parse(s) : null; D = x && x.v === 1 ? tamamla(x) : bos(); }
    catch (e) { D = bos(); }
    return D;
  }
  var uyarildi = false;
  function kaydet() {
    D.guncel = Date.now();
    try { localStorage.setItem(AD, JSON.stringify(D)); }
    catch (e) { if (!uyarildi && self.App) { uyarildi = true; App.bildir('Kayıt yapılamadı: cihaz belleği dolu olabilir. Yedek al.'); } }
  }

  // IndexedDB: 'kv' (kitap ve sınav paketi); 'mp3' eski sürümden kaldı, boş
  function db() {
    if (dbS) return dbS;
    dbS = new Promise(function (ok, red) {
      var r = indexedDB.open('kore-tekrar', 1);
      r.onupgradeneeded = function () { var d = r.result; d.createObjectStore('kv'); d.createObjectStore('mp3'); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { red(r.error); };
    });
    return dbS;
  }
  function islem(depo, kip, f) {
    return db().then(function (d) {
      return new Promise(function (ok, red) {
        var t = d.transaction(depo, kip), s = t.objectStore(depo), r = f(s);
        t.oncomplete = function () { ok(r && r.result); };
        t.onerror = t.onabort = function () { red(t.error); };
      });
    });
  }
  function al(depo, k) { return islem(depo, 'readonly', function (s) { return s.get(k); }); }
  function koy(depo, k, v) { return islem(depo, 'readwrite', function (s) { s.put(v, k); }); }
  function sil(depo, k) { return islem(depo, 'readwrite', function (s) { s.delete(k); }); }
  function anahtarlar(depo) { return islem(depo, 'readonly', function (s) { return s.getAllKeys(); }); }
  function temizle() { return Promise.all(['kv', 'mp3'].map(function (d) { return islem(d, 'readwrite', function (s) { s.clear(); }); })); }

  // Yedek al / yükle (bölüm 5A): yalnızca ilerleme, kitap metni yok
  function yedekMetni() { return JSON.stringify({ tur: 'kore-tekrar-yedek', v: 1, tarih: new Date().toISOString(), veri: D }); }
  function yedekOku(metin) {
    var y = JSON.parse(metin);
    if (!y || y.tur !== 'kore-tekrar-yedek' || y.v !== 1 || !y.veri || y.veri.v !== 1 || typeof y.veri.srs !== 'object') throw new Error('Bu metin bir Kore Tekrar yedeği değil.');
    return tamamla(y.veri);
  }
  // Yedek birleştirme: her kayıtta daha yeni olan kazanır; hiçbir şey silinmez
  function birlestir(b) {
    var a = D, k;
    for (k in b.srs) if (!a.srs[k] || (b.srs[k].s || 0) > (a.srs[k].s || 0)) a.srs[k] = b.srs[k];
    for (k in b.yanlis) if (!a.yanlis[k] || (b.yanlis[k].s || 0) > (a.yanlis[k].s || 0)) a.yanlis[k] = b.yanlis[k];
    var gor = {}; a.log.forEach(function (l) { gor[l[0] + l[1]] = 1; });
    b.log.forEach(function (l) { if (!gor[l[0] + l[1]]) a.log.push(l); });
    a.log.sort(function (x, y) { return x[0] - y[0]; });
    if (a.log.length > 6000) a.log = a.log.slice(-6000);
    var r = {}; a.rapor.forEach(function (x) { r[x.ts] = 1; }); b.rapor.forEach(function (x) { if (!r[x.ts]) a.rapor.push(x); });
    var dn = {}; a.sinav.denemeler.forEach(function (x) { dn[x.id] = x; });
    b.sinav.denemeler.forEach(function (x) {
      var y = dn[x.id]; if (!y) { a.sinav.denemeler.push(x); return; }
      ['d', 'o'].forEach(function (s2) { if (y.puan[s2] == null && x.puan[s2] != null) { y.puan[s2] = x.puan[s2]; y.cevap[s2] = x.cevap[s2]; y.bas[s2] = x.bas[s2]; } });
      ['d', 'o'].forEach(function (s2) {
        var G = ((y.gecmis = y.gecmis || {})[s2] = y.gecmis[s2] || []), ts = {};
        G.forEach(function (g) { ts[g.ts] = 1; }); ((x.gecmis || {})[s2] || []).forEach(function (g) { if (!ts[g.ts]) G.push(g); });
        G.sort(function (p, q) { return p.ts - q.ts; });
      });
    });
    // Kategori turları: daha yeni başlayan tur kazanır
    for (k in b.tur) if (!a.tur[k] || b.tur[k].b > a.tur[k].b) a.tur[k] = b.tur[k];
    if ((b.guncel || 0) > (a.guncel || 0)) a.ayar = b.ayar;
    kaydet();
  }
  return { yukle: yukle, kaydet: kaydet, get D() { return D; }, bos: bos, al: al, koy: koy, sil: sil, anahtarlar: anahtarlar, temizle: temizle, yedekMetni: yedekMetni, yedekOku: yedekOku, birlestir: birlestir };
})();
