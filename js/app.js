/* Kore Tekrar: kabuk, yönlendirme, ortak bileşenler, ilk açılış, Ayarlar, hata bildir. ES2019, çerçevesiz. */
var App = (function () {
  'use strict';
  var A = {}, D, $e, ekranlar = {}, eylem = {};
  var IK = {
    ayar: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    bayrak: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    kapat: '<path d="M18 6 6 18M6 6l12 12"/>',
    ses: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    geri: '<path d="m15 18-6-6 6-6"/>'
  };
  function ikon(ad, b) { b = b || 22; return '<svg width="' + b + '" height="' + b + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IK[ad] + '</svg>'; }
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function gunNo(t) { var d = t ? new Date(t) : new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }
  function gunStr(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function karistir(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nfc(s) { return String(s).normalize('NFC'); }
  function esit(a, b) { return nfc(a).replace(/[\s.?!,·]/g, '') === nfc(b).replace(/[\s.?!,·]/g, ''); }

  // ——— ortak bileşenler ———
  function etiket(kitap, metin) { return '<span class="etiket ' + kitap.toLowerCase() + '">' + esc(metin) + '</span>'; }
  var BOLUM = { '문법': 'gramer sayfası', '대화': 'diyalog', 'Tip': 'Tip kutusu', 'ünite başlığı': 'ünite başlığı' };
  function bolumAd(b) {
    if (BOLUM[b]) return BOLUM[b];
    if (/^듣기\/쓰기/.test(b)) return 'dinleme metni (' + b + ')';
    if (/^듣기/.test(b)) return 'dinleme metni (' + b + ')';
    if (/^쓰기 정답/.test(b)) return 'yazma cevabı (' + b + ')';
    if (/보기$/.test(b)) return 'alıştırma örneği (' + b + ')';
    return b;
  }
  function kaynak(c, ek) {
    return '<p class="kaynak">' + etiket(c.kitap, c.kitap + ' ' + c.unite) + '&nbsp; ' + esc(bolumAd(c.bolum)) + ', s. ' + c.sayfa +
      (c.konusan && c.bolum !== '대화' ? ' · ' + esc(c.konusan) : '') + (ek ? ' · ' + ek : '') + '</p>' +
      (c.not ? '<p class="hata-not">Not: ' + esc(c.not) + '</p>' : '');
  }
  // Cümle: hedef(ler) kalın + alt çizgi (renk değil biçim, bölüm 8)
  function cumle(metin, hedefler, bosluk) {
    var s = esc(metin);
    (hedefler || []).forEach(function (h) {
      if (!h) return;
      var e = esc(h);
      s = s.split(e).join(bosluk ? '<span class="bosluk" aria-label="boşluk">&nbsp;</span>' : '<span class="hedef">' + e + '</span>');
    });
    return s;
  }
  function wg(metin, ek) {
    var s = '';
    for (var i = 0; i < metin.length; i++) {
      var c = metin[i], h = /[가-힣ㄱ-ㆎ]/.test(c);
      s += '<span' + (h ? '' : ' class="n"') + '>' + (c === ' ' ? '&nbsp;' : esc(c)) + '</span>';
    }
    return '<div class="wg' + (ek ? ' ' + ek : '') + '" aria-label="' + esc(metin) + '">' + s + '</div>';
  }
  function cevirmeBtn(hedefId, metin) { return '<button class="acik" type="button" data-a="goster" data-v="' + hedefId + '" aria-expanded="false">' + (metin || 'İngilizcesini göster') + '</button>'; }
  // Kelime anlamı: kitabın İngilizcesi asıl kaynak; Türkçe "çeviri" işaretli (bölüm 0.4)
  function anlam(w) {
    var tr = D.ayar.tr && w.tr ? '<p class="ceviri">' + esc(w.tr) + (w.ck ? '<span class="ck" title="Kitapta yok; kitabın İngilizcesinden çevrildi">çeviri</span>' : '') + '</p>' : '';
    return '<p class="ceviri"><span class="gizli">Kitabın İngilizcesi: </span>' + esc(w.en) + '</p>' + tr;
  }
  function bayrak(anahtar) { return '<button class="ikon bayrak" type="button" data-a="hata" data-v="' + esc(anahtar) + '" aria-label="Hata bildir">' + ikon('bayrak', 20) + '</button>'; }

  // ——— bildirim, pencere, onay ———
  var bt;
  function bildir(m) {
    var b = document.querySelector('.bildirim'); if (b) b.remove();
    b = document.createElement('div'); b.className = 'bildirim'; b.setAttribute('role', 'status'); b.textContent = m;
    document.body.appendChild(b); clearTimeout(bt); bt = setTimeout(function () { b.remove(); }, 2600);
  }
  var oncekiOdak = null;
  function pencere(html, baslik) {
    kapatPencere();
    oncekiOdak = document.activeElement;
    var p = document.createElement('div'); p.className = 'perde';
    p.innerHTML = '<div class="pencere" role="dialog" aria-modal="true" aria-label="' + esc(baslik) + '" tabindex="-1">' + html + '</div>';
    p.addEventListener('click', function (e) { if (e.target === p) kapatPencere(); });
    document.getElementById('katman').appendChild(p);
    p.firstChild.focus();
    return p.firstChild;
  }
  function kapatPencere() {
    var k = document.getElementById('katman'); if (!k.firstChild) return;
    k.innerHTML = ''; if (oncekiOdak && oncekiOdak.focus) oncekiOdak.focus();
  }
  function onay(soru, evet, f) {
    var p = pencere('<h2>' + esc(soru) + '</h2><button class="buton" type="button" data-a="onayEvet">' + esc(evet) + '</button><button class="buton ikinci" type="button" data-a="kapat">Vazgeç</button>', soru);
    eylem.onayEvet = function () { kapatPencere(); f(); };
    return p;
  }
  eylem.kapat = kapatPencere;
  eylem.goster = function (el) {
    var h = document.getElementById(el.dataset.v), acik = el.getAttribute('aria-expanded') === 'true';
    if (!h) return;
    h.hidden = acik; el.setAttribute('aria-expanded', acik ? 'false' : 'true');
    el.textContent = acik ? el.textContent.replace('Gizle', 'göster').replace(/^göster/, 'Göster') : el.textContent.replace(/göster$/i, 'gizle');
  };

  // ——— hata bildir (bölüm 5B) ———
  var TURLER = ['Korece yanlış', 'Çeviri yanlış', 'Soru hatalı', 'Diğer'];
  function raporlu(anahtar) { return D.rapor.some(function (r) { return !r.onay && r.anahtar === anahtar; }); }
  A.raporlu = function (anahtarlar) { return anahtarlar.some(raporlu); };
  eylem.hata = function (el) {
    var k = el.dataset.v;
    pencere('<h2>Hata bildir</h2><p class="not" style="margin-top:0">Bu öğe sen onaylayana kadar sorulardan çıkarılır.</p>' +
      TURLER.map(function (t, i) { return '<label class="radyo"><input type="radio" name="tur" value="' + i + '"' + (i === 0 ? ' checked' : '') + '>' + t + '</label>'; }).join('') +
      '<label class="gizli" for="hnot">Not</label><textarea id="hnot" class="alan" placeholder="İstersen not yaz"></textarea>' +
      '<button class="buton" type="button" data-a="hataKaydet" data-v="' + esc(k) + '">Bildir</button><button class="buton ikinci" type="button" data-a="kapat">Vazgeç</button>', 'Hata bildir');
  };
  eylem.hataKaydet = function (el) {
    var p = el.closest('.pencere'), t = p.querySelector('input[name=tur]:checked');
    D.rapor.push({ ts: Date.now(), anahtar: el.dataset.v, tur: TURLER[t ? +t.value : 3], not: p.querySelector('textarea').value.trim(), onay: false });
    Depo.kaydet(); kapatPencere(); bildir('Bildirildi. Bu öğe sorulardan çıkarıldı.');
    if (A.raporSonrasi) A.raporSonrasi(el.dataset.v);
  };
  function raporMetni() {
    return D.rapor.filter(function (r) { return !r.onay; }).map(function (r) {
      return new Date(r.ts).toISOString().slice(0, 16) + ' | ' + r.anahtar + ' | ' + r.tur + (r.not ? ' | ' + r.not : '');
    }).join('\n');
  }

  // ——— metin boyutu (bölüm 8): iOS yazı boyutu × A−/A/A+ ———
  var tabanPx = 0;
  function boyutUygula() {
    var h = document.documentElement;
    if (!tabanPx) { h.style.fontSize = ''; tabanPx = parseFloat(getComputedStyle(h).fontSize) || 16; }
    h.style.fontSize = (tabanPx * [0.9, 1, 1.15][D.ayar.boyut]) + 'px';
  }

  // ——— yönlendirme ———
  function rota() {
    var p = (location.hash || '#/bugun').slice(2).split('/').map(decodeURIComponent), ad = p[0] || 'bugun';
    var sekme = document.getElementById('sekme');
    kapatPencere();
    if (!Veri.P && ad !== 'ayarlar') ad = 'ilk';
    var tam = ad === 'oturum' || ad === 'ilk';
    sekme.hidden = tam;
    var s = { bugun: 'bugun', yanlislar: 'bugun', kitap: 'kitap', u: 'kitap', hangul: 'kitap', sinav: 'sinav' }[ad];
    Array.prototype.forEach.call(sekme.querySelectorAll('a'), function (a) { if (a.dataset.s === s) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $e.className = '';
    var f = ekranlar[ad] || ekranlar.bugun;
    var onceki = $e.dataset.r, yeni = ad + '/' + p.slice(1, 3).join('/');
    f(p.slice(1));
    if (onceki !== yeni) { $e.scrollTop = 0; $e.classList.add('solma'); }
    $e.dataset.r = yeni;
    if (onceki !== yeni && !tam) { var h1 = $e.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); } }
  }
  function ciz(html) { $e.innerHTML = html; }

  // ——— ilk açılış: kitap paketi (bölüm 9) ———
  function standalone() { return navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches); }
  ekranlar.ilk = function () {
    ciz('<div class="ekran">' +
      '<div class="wg" aria-hidden="true" style="margin:1.25rem 0 1.125rem"><span>&nbsp;</span><span>&nbsp;</span><span>&nbsp;</span></div>' +
      '<h1>Kitap paketi gerekli</h1>' +
      '<p style="margin:10px 0 0">Bu uygulama Vitamin Korean 1–2\'nin cümleleriyle çalışır. Kitap metinleri sitede şifreli durur; şifreyi bir kez gir.</p>' +
      '<ol class="adimlar">' +
      '<li' + (standalone() ? ' class="tamam"' : '') + '><span>Uygulamayı ana ekrana ekle<small>Safari\'de Paylaş → Ana Ekrana Ekle. Uygulamayı hep o simgeden aç: ilerlemen böyle silinmez.</small></span></li>' +
      '<li><span>Paket şifresini gir<small>Kitap ve resmî sınav paketleri şifreli olarak indirilir, cihazda kalır.</small></span></li>' +
      '<li><span>Korece klavyeyi ekle<small>Ayarlar → Genel → Klavye → Klavyeler → Korece</small></span></li>' +
      '</ol>' +
      paketFormu('kitap') +
      '<label class="acik dosya-sec" style="display:inline-flex;align-items:center;min-height:44px">ya da kitap_paketi.json dosyasından yükle<input type="file" accept=".json,application/json" data-d="paket"></label>' +
      '<p class="not"><a class="bag" href="#/ayarlar">Ayarlar</a> · yedeğin varsa paketten sonra Ayarlar\'dan yükleyebilirsin.</p>' +
      '</div>');
  };
  function paketMetin(metin, durum, son) {
    var P;
    try { P = JSON.parse(metin); Veri.dogrula(P); } catch (e) { durum('Paket okunamadı: ' + e.message); return Promise.resolve(); }
    return Depo.koy('kv', 'paket', P).then(function () {
      Veri.hazirla(P);
      durum('Paket yüklendi.');
      bildir('Kitap paketi yüklendi: ' + P.sayilar.cumleler + ' cümle, ' + P.sayilar.kelimeler + ' kelime.');
      if (son !== false) { if (location.hash === '#/bugun' || !location.hash) rota(); else location.hash = '#/bugun'; }
    }).catch(function (e) { durum('Paket kaydedilemedi: ' + (e && e.message || e)); });
  }
  function paketYukle(dosya, durum) {
    durum = durum || function () {};
    durum('Paket okunuyor…');
    var r = new FileReader();
    r.onload = function () { paketMetin(r.result, durum); };
    r.onerror = function () { durum('Dosya okunamadı.'); };
    r.readAsText(dosya);
  }
  // Şifreli paketler (paket/*.bin): "KT1" + tuz(16) + iv(12) + AES-GCM; anahtar PBKDF2-SHA256 200 000 tur
  function sifreCoz(buf, parola) {
    var u = new Uint8Array(buf), cs = crypto.subtle;
    if (u[0] !== 75 || u[1] !== 84 || u[2] !== 49) return Promise.reject(new Error('Paket bozuk'));
    return cs.importKey('raw', new TextEncoder().encode(parola), 'PBKDF2', false, ['deriveKey'])
      .then(function (k) { return cs.deriveKey({ name: 'PBKDF2', salt: u.subarray(3, 19), iterations: 200000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
      .then(function (k) { return cs.decrypt({ name: 'AES-GCM', iv: u.subarray(19, 31) }, k, u.subarray(31)); })
      .then(function (b) { return new TextDecoder().decode(b); }, function (e) { throw e && e.message === 'Paket bozuk' ? e : new Error('Şifre yanlış'); });
  }
  function indir(ad, parola) {
    return fetch('paket/' + ad + '.bin', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('İndirilemedi (' + r.status + ')'); return r.arrayBuffer(); })
      .then(function (b) { return sifreCoz(b, parola); });
  }
  function paketFormu(tur) {
    return '<label class="not" for="parola" style="display:block;margin-top:1rem">Paket şifresi</label><input id="parola" class="giris" type="password" autocomplete="current-password" autocapitalize="characters" autocorrect="off" spellcheck="false" style="text-align:left;font-size:1rem;letter-spacing:.05em">' +
      '<button class="buton" type="button" data-a="paketIndir" data-v="' + tur + '" style="margin-top:.5rem">İndir ve yükle</button><p class="not" id="paket-durum" role="status"></p>';
  }
  A.paketFormu = paketFormu;
  eylem.paketIndir = function (el) {
    var g = document.getElementById('parola'), p = g.value.trim().toUpperCase(), tur = el.dataset.v, dur = document.getElementById('paket-durum');
    var durum = function (m) { dur.textContent = m; };
    if (!p) { g.focus(); return; }
    el.disabled = true;
    var is = Promise.resolve();
    if (tur !== 'topik') is = is.then(function () { durum('Kitap paketi indiriliyor…'); return indir('kitap', p); }).then(function (m) { return paketMetin(m, durum, false); });
    is.then(function () { durum('Resmî sınav paketi indiriliyor (23 MB)…'); return indir('topik', p); })
      .then(function (m) { return A.topikKoy(JSON.parse(m)); })
      .then(function () { durum('Yüklendi.'); bildir('Paketler yüklendi'); kapatPencere(); if (tur === 'kitap') location.hash = '#/bugun'; else rota(); })
      .catch(function (e) { el.disabled = false; durum((e && e.message) || 'Yüklenemedi'); });
  };

  // ——— Ayarlar (bölüm 5) ———
  function sesVarMi() { return 'speechSynthesis' in window && speechSynthesis.getVoices().some(function (v) { return /^ko/i.test(v.lang); }); }
  A.sesVarMi = sesVarMi;
  ekranlar.ayarlar = function () {
    var P = Veri.P, ay = D.ayar, acikR = D.rapor.filter(function (r) { return !r.onay; });
    ciz('<div class="ekran">' +
      '<div class="ust"><a href="#/bugun" class="acik sade">← Tekrar</a></div><h1>Ayarlar</h1>' +
      '<div style="margin-top:12px">' +
      '<label class="ayar"><span>Sınav tarihi</span><input type="date" data-d="sinavTarihi" value="' + esc(ay.sinavTarihi) + '"></label>' +
      '<div class="ayar"><span id="boy-e">Metin boyutu</span><span class="boyut" role="group" aria-labelledby="boy-e">' + ['A−', 'A', 'A+'].map(function (t, i) { return '<button type="button" data-a="boyut" data-v="' + i + '" aria-pressed="' + (ay.boyut === i) + '">' + t + '</button>'; }).join('') + '</span></div>' +
      '<div class="ayar"><span id="tr-e">Türkçe kelime anlamı</span><button class="anahtar" type="button" role="switch" data-a="trAc" aria-checked="' + ay.tr + '" aria-labelledby="tr-e"></button></div>' +
      '<div class="ayar"><span>Kitap paketi</span><small>' + (P ? 'Yüklü · ' + P.sayilar.cumleler.toLocaleString('tr-TR') + ' cümle' : 'Yüklü değil') + '</small></div>' +
      '<button class="ayar acik sade" type="button" data-a="paketPencere" style="width:100%;color:inherit;font:inherit"><span>Paketleri yeniden indir</span><small>Şifreyle, güncel sürüm</small></button>' +
      (P ? '<div class="ayar"><span>Çekim motoru</span><small>' + (Veri.motorTamam ? 'Kitap testleri geçti · çekim alıştırması açık' : 'Kitap testleri geçmedi · çekim alıştırması kapalı') + '</small></div>' : '') +
      '<div class="ayar"><span>Korece ses (dikte)</span><small id="ses-durum">' + (sesVarMi() ? 'Var · bilgisayar sesi' : 'Bu cihazda Korece ses yok') + '</small></div>' +
      (sesVarMi() ? '' : '<p class="not" id="ses-yonerge">Bu cihazda Korece ses yok: Ayarlar → Erişilebilirlik → Seslendirilen İçerik → Sesler → Korece. Ses yokken dikte soruları sorulmaz.</p>') +
      '<button class="ayar acik sade" type="button" data-a="yedekAl" style="width:100%;color:inherit;font:inherit"><span>Yedek al</span><small>Panoya kopyalar</small></button>' +
      '<button class="ayar acik sade" type="button" data-a="yedekYukleAc" style="width:100%;color:inherit;font:inherit"><span>Yedek yükle</span><small>Yapıştır, doğrula, birleştir</small></button>' +
      '</div>' +
      '<div class="rapor"><b>Hata bildirimleri: ' + acikR.length + '</b><br>' + (acikR.length ? 'Bu öğeler sorulardan çıkarıldı. <button class="acik" type="button" data-a="raporAktar" style="padding:0;min-height:0">Dışa aktar</button>' +
        '<ul>' + acikR.map(function (r) { return '<li>' + esc(r.anahtar) + ' · ' + esc(r.tur) + (r.not ? ' · ' + esc(r.not) : '') + ' <button class="acik" type="button" data-a="raporOnay" data-v="' + r.ts + '" style="padding:0;min-height:44px">Düzeldi, geri al</button></li>'; }).join('') + '</ul>' : 'Bildirilen hata yok.') + '</div>' +
      '<p class="not">Türkçe kelime anlamları kitapta yok; kitabın İngilizcesinden çevrildi ("çeviri" işareti). Kitabın İngilizcesi her zaman görünür.</p>' +
      '<button class="buton ikinci" type="button" data-a="sifirla" style="margin-top:1.5rem">Verileri sıfırla</button>' +
      '<p class="not">Uygulamayı hep ana ekrandaki simgeden aç; Safari sekmesindeki veriler ayrı tutulur.</p>' +
      '</div>');
  };
  eylem.paketPencere = function () { pencere('<h2>Paketleri yeniden indir</h2><p class="not">İlerlemen silinmez.</p>' + paketFormu('hepsi') + '<button class="buton ikinci" type="button" data-a="kapat">Kapat</button>', 'Paketleri yeniden indir'); };
  eylem.boyut = function (el) { D.ayar.boyut = +el.dataset.v; Depo.kaydet(); boyutUygula(); rota(); };
  eylem.trAc = function () { D.ayar.tr = !D.ayar.tr; Depo.kaydet(); rota(); };
  eylem.raporOnay = function (el) { D.rapor.forEach(function (r) { if (String(r.ts) === el.dataset.v) r.onay = true; }); Depo.kaydet(); rota(); };
  eylem.raporAktar = function () { kopyala(raporMetni(), 'Hata bildirimleri kopyalandı'); };
  eylem.sifirla = function () {
    onay('Bütün ilerleme ve kitap paketi silinsin mi? Bu geri alınamaz.', 'Evet, sıfırla', function () {
      localStorage.removeItem('koreTekrar');
      Depo.temizle().then(function () { location.hash = ''; location.reload(); });
    });
  };
  function kopyala(metin, tamam) {
    function eski() {
      var t = document.createElement('textarea'); t.value = metin; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, metin.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      t.remove(); bildir(ok ? tamam : 'Kopyalanamadı. Metni elle seç.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(function () { bildir(tamam); }, eski);
    else eski();
  }
  A.kopyala = kopyala;
  eylem.yedekAl = function () {
    var m = Depo.yedekMetni();
    kopyala(m, 'Yedek kopyalandı');
    if (navigator.share) navigator.share({ title: 'Kore Tekrar yedeği', text: m }).catch(function () {});
  };
  eylem.yedekYukleAc = function () {
    pencere('<h2>Yedek yükle</h2><p class="not" style="margin-top:0">Yedek metnini yapıştır. Bu cihazdaki ilerlemeyle birleştirilir; hiçbir şey silinmez.</p>' +
      '<label class="gizli" for="yedek-metin">Yedek metni</label><textarea id="yedek-metin" class="alan" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>' +
      '<p class="not" id="yedek-durum" role="status"></p>' +
      '<button class="buton" type="button" data-a="yedekYukle">Birleştir</button><button class="buton ikinci" type="button" data-a="kapat">Vazgeç</button>', 'Yedek yükle');
  };
  eylem.yedekYukle = function () {
    var t = document.getElementById('yedek-metin').value, d = document.getElementById('yedek-durum');
    try { Depo.birlestir(Depo.yedekOku(t)); D = Depo.D; boyutUygula(); kapatPencere(); bildir('Yedek birleştirildi'); rota(); }
    catch (e) { d.textContent = 'Yüklenemedi: ' + (e instanceof SyntaxError ? 'metin JSON değil.' : e.message); }
  };

  // ——— olaylar ———
  function olaylar() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-a]');
      if (!el || el.disabled) return;
      var f = eylem[el.dataset.a];
      if (f) { e.preventDefault(); f(el, e); }
    });
    document.addEventListener('change', function (e) {
      var el = e.target, d = el.dataset.d;
      if (!d) return;
      if (d === 'paket' && el.files && el.files[0]) {
        var dur = document.getElementById('paket-durum');
        paketYukle(el.files[0], function (m) { if (dur) dur.textContent = m; });
      } else if (d === 'sinavTarihi') { D.ayar.sinavTarihi = el.value; Depo.kaydet(); bildir('Sınav tarihi kaydedildi'); }
      else if (A.degisim) A.degisim(el, e);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapatPencere(); });
    window.addEventListener('hashchange', rota);
  }

  A.basla = function () {
    D = Depo.yukle();
    $e = document.getElementById('ekran');
    boyutUygula();
    olaylar();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
    if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = function () { var s = document.getElementById('ses-durum'); if (s) rota(); };
    var not = document.getElementById('ust-not');
    if (!standalone() && !D.ayar.anaEkran) {
      not.hidden = false; not.className = 'not-satir';
      not.innerHTML = '<span>Ana ekrana ekle ve hep oradan aç: Paylaş → Ana Ekrana Ekle. İlerlemen böyle silinmez.</span><button class="ikon" type="button" data-a="notKapat" aria-label="Notu kapat">' + ikon('kapat', 18) + '</button>';
    }
    Depo.al('kv', 'paket').then(function (P) {
      if (P) try { Veri.hazirla(P); } catch (e) { bildir('Kayıtlı paket okunamadı: ' + e.message); }
    }).catch(function () { bildir('Cihaz deposu açılamadı. Özel tarama kapalı olmalı.'); }).then(rota);
  };
  eylem.notKapat = function () { D.ayar.anaEkran = true; Depo.kaydet(); document.getElementById('ust-not').hidden = true; };

  A.ekranlar = ekranlar; A.eylem = eylem; A.esc = esc; A.ikon = ikon; A.etiket = etiket; A.kaynak = kaynak; A.cumle = cumle; A.wg = wg;
  A.cevirmeBtn = cevirmeBtn; A.anlam = anlam; A.bayrak = bayrak; A.bildir = bildir; A.pencere = pencere; A.kapatPencere = kapatPencere; A.onay = onay;
  A.rota = rota; A.ciz = ciz; A.gunNo = gunNo; A.gunStr = gunStr; A.karistir = karistir; A.nfc = nfc; A.esit = esit; A.bolumAd = bolumAd;
  A.standalone = standalone; A.D = function () { return D; };
  return A;
})();
