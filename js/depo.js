/* Kayıt (bölüm 5A): ilerleme localStorage'da sürümlü JSON { v: 1 }; kitap paketi, MP3 ve PDF IndexedDB'de. */
var Depo = (function () {
  'use strict';
  var AD = 'koreTekrar', D = null, dbS = null;
  function bos() {
    return {
      v: 1, guncel: 0,
      ayar: { sinavTarihi: '', gunluk: 15, boyut: 1, tr: true, hangulAtla: false, klavye: false, anaEkran: false },
      srs: {}, bas: {}, log: [], gunler: {}, oturum: null, rapor: [], acik: [],
      sinav: { denemeler: [], yazilar: {} }, mp3: {}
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

  // IndexedDB: 'kv' (paket, pdf) ve 'mp3'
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
  function birlestir(b) {
    var a = D, k;
    for (k in b.srs) if (!a.srs[k] || (b.srs[k].s || 0) > (a.srs[k].s || 0)) { a.srs[k] = b.srs[k]; if (b.bas[k.slice(2)]) a.bas[k.slice(2)] = b.bas[k.slice(2)]; }
    for (k in b.bas) if (!a.bas[k]) a.bas[k] = b.bas[k];
    var gor = {}; a.log.forEach(function (l) { gor[l[0] + l[1]] = 1; });
    b.log.forEach(function (l) { if (!gor[l[0] + l[1]]) a.log.push(l); });
    a.log.sort(function (x, y) { return x[0] - y[0]; });
    if (a.log.length > 6000) a.log = a.log.slice(-6000);
    for (k in b.gunler) a.gunler[k] = Math.max(a.gunler[k] || 0, b.gunler[k]);
    var r = {}; a.rapor.forEach(function (x) { r[x.ts] = 1; }); b.rapor.forEach(function (x) { if (!r[x.ts]) a.rapor.push(x); });
    b.acik.forEach(function (x) { if (a.acik.indexOf(x) < 0) a.acik.push(x); });
    var dn = {}; a.sinav.denemeler.forEach(function (x) { dn[x.id] = x; });
    b.sinav.denemeler.forEach(function (x) {
      var y = dn[x.id]; if (!y) { a.sinav.denemeler.push(x); return; }
      var ts = {}; y.sonuclar.forEach(function (s) { ts[s.ts] = 1; });
      x.sonuclar.forEach(function (s) { if (!ts[s.ts]) y.sonuclar.push(s); });
      ['d', 'o'].forEach(function (b2) { if (!y.anahtar[b2].some(Boolean)) y.anahtar[b2] = x.anahtar[b2]; });
    });
    for (k in b.sinav.yazilar) if (!a.sinav.yazilar[k]) a.sinav.yazilar[k] = b.sinav.yazilar[k];
    if ((b.guncel || 0) > (a.guncel || 0)) a.ayar = b.ayar;
    kaydet();
  }
  return { yukle: yukle, kaydet: kaydet, get D() { return D; }, bos: bos, al: al, koy: koy, sil: sil, anahtarlar: anahtarlar, temizle: temizle, yedekMetni: yedekMetni, yedekOku: yedekOku, birlestir: birlestir };
})();
