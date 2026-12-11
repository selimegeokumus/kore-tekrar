// Çevrimdışı çalışma: uygulama kabuğu önbellekte. Kitap paketi ve MP3'ler zaten IndexedDB'de (ağa hiç gidilmez).
var SURUM = 'kore-tekrar-__SURUM__';
var DOSYALAR = ['./', 'index.html', 'css/app.css', 'js/motor.js', 'js/depo.js', 'js/veri.js', 'js/app.js', 'js/kitap.js', 'js/oturum.js', 'js/sinav.js',
  'fonts/PretendardVariable.subset.woff2', 'fonts/Hahmlet.subset.woff2', 'manifest.webmanifest', 'ikon/ikon-180.png', 'ikon/ikon-192.png', 'ikon/ikon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SURUM).then(function (c) { return c.addAll(DOSYALAR); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x.indexOf('kore-tekrar-') === 0 && x !== SURUM; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  var u = new URL(r.url);
  // şifreli paketler bir kez indirilip IndexedDB'ye yazılır; önbelleğe alınmaz
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/paket/') >= 0) return;
  if (r.mode === 'navigate') {
    e.respondWith(caches.match('index.html').then(function (c) { return c || fetch(r); }));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(function (c) {
    return c || fetch(r).then(function (y) {
      if (y.ok) { var k = y.clone(); caches.open(SURUM).then(function (o) { o.put(r, k); }); }
      return y;
    });
  }));
});
