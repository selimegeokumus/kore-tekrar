/* Çekim motoru (bilgi paketi bölüm 2, 0.3). Kitabın kurallarıyla sınırlı.
   Yalnızca kitabın tablolarındaki düzensizlikler ve istisnalar var; tabloda olmayan istisna eklenmez.
   Motorun ürettiği bir biçim kitapla doğrulanmadıkça alıştırmada kullanılmaz. ES2019. */
(function (kok) {
  'use strict';
  var B = 0xAC00;
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  var JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  var JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  function hece(c) { var n = c.charCodeAt(0) - B; return n >= 0 && n < 11172; }
  function ayir(c) { var n = c.charCodeAt(0) - B; return [Math.floor(n / 588), Math.floor(n % 588 / 28), n % 28]; }
  function birles(a, b, c) { return String.fromCharCode(B + a * 588 + b * 28 + (c || 0)); }
  function harfler(c) { var j = ayir(c); return [CHO[j[0]], JUNG[j[1]]].concat(j[2] ? [JONG[j[2]]] : []); }
  var V = function (h) { return JUNG.indexOf(h); }, T = function (h) { return JONG.indexOf(h); };
  function sonHece(s) { return s[s.length - 1]; }
  function ustune(s, j) { var x = ayir(sonHece(s)); return s.slice(0, -1) + birles(x[0], x[1], j); }

  // Kitabın gösterdiği düzenli istisnalar (bölüm 2 tablosu)
  var DUZENLI = { 'ㅂ': ['입다', '씹다', '잡다', '접다', '집다', '좁다'], 'ㄷ': ['받다', '믿다', '얻다', '닫다'], 'ㅎ': ['좋다'], 'ㅅ': ['웃다', '씻다'] };

  // Son kelimenin kökü ve türü
  function cozumle(f) {
    var i = f.lastIndexOf(' '), on = f.slice(0, i + 1), sozluk = f.slice(i + 1);
    var kokS = sozluk.slice(0, -1), son = sonHece(kokS), j = ayir(son), tur = 'duz';
    var jong = JONG[j[2]];
    if (kokS === '하' || /하$/.test(kokS)) tur = 'ha';
    else if (son === '르') tur = '르';
    else if (j[2] === 0 && JUNG[j[1]] === 'ㅡ') tur = 'ㅡ';
    else if (jong === 'ㄹ') tur = 'ㄹ';
    else if (DUZENLI[jong] && DUZENLI[jong].indexOf(sozluk) < 0) tur = jong;
    return { on: on, kok: kokS, tur: tur, sozluk: sozluk };
  }
  var PARLAK = 'ㅏㅑㅗ';
  function parlak(c) { return PARLAK.indexOf(JUNG[ayir(c)[1]]) >= 0; }

  // 아/어 ile başlayan ek: ek her zaman 어-biçimiyle yazılır ('어요', '었어요', '어 보다')
  function aEki(k, ek) {
    var bas = ek[0], kalan = ek.slice(1), j0 = ayir(bas)[2]; // 어 → 0, 었 → ㅆ
    var s = k.kok, tur = k.tur, x;
    function ekle(gov, harmoniHece) {
      var a = parlak(harmoniHece) ? (j0 ? '았' : '아') : bas;
      return gov + a + kalan;
    }
    if (tur === 'ha') return s.slice(0, -1) + birles(18, 1, j0) + kalan; // 하 → 해
    if (tur === 'ㅎ') { // 빨갛 → 빨개, 하얗 → 하얘
      x = ayir(sonHece(s)); var yeni = JUNG[x[1]] === 'ㅑ' ? V('ㅒ') : V('ㅐ');
      return s.slice(0, -1) + birles(x[0], yeni, j0) + kalan;
    }
    if (tur === '르') { // 빠르 → 빨라, 부르 → 불러
      var on = s.slice(0, -1), o = on ? sonHece(on) : '';
      return ustune(on, T('ㄹ')) + birles(5, parlak(o) ? 0 : 4, j0) + kalan;
    }
    if (tur === 'ㅡ') { // 아프 → 아파, 크 → 커
      var on2 = s.slice(0, -1); x = ayir(sonHece(s));
      var p = on2 && parlak(sonHece(on2));
      return on2 + birles(x[0], p ? 0 : 4, j0) + kalan;
    }
    if (tur === 'ㅂ') { // ㅂ düşer, 우 (돕다/곱다: 오) eklenir
      x = ayir(sonHece(s)); var tek = s.length === 1 && JUNG[x[1]] === 'ㅗ';
      s = ustune(s, 0) + (tek ? '오' : '우');
    } else if (tur === 'ㄷ') s = ustune(s, T('ㄹ'));
    else if (tur === 'ㅅ') return ekle(ustune(s, 0), sonHece(s)); // 낫 → 나아 (kaynaşma yok)
    x = ayir(sonHece(s));
    if (x[2]) return ekle(s, sonHece(s));
    var v = JUNG[x[1]], b = s.slice(0, -1), sonuc = null, alt = null;
    var es = { 'ㅏ': 'ㅏ', 'ㅓ': 'ㅓ', 'ㅐ': 'ㅐ', 'ㅔ': 'ㅔ', 'ㅕ': 'ㅕ', 'ㅗ': 'ㅘ', 'ㅜ': 'ㅝ', 'ㅣ': 'ㅕ', 'ㅚ': 'ㅙ' }[v];
    if (es) sonuc = b + birles(x[0], V(es), j0) + kalan;
    if (v === 'ㅚ') alt = ekle(s, sonHece(s)); // 되어 / 돼: ikisi de yazılır (kitap: 되었어요, 돼요)
    if (!sonuc) return ekle(s, sonHece(s));
    return alt ? [sonuc, alt] : sonuc;
  }

  // (으) ile başlayan ek: '으' olmadan yazılır ('면', 'ㄴ', 'ㄹ 거예요', 'ㅂ시다', '세요')
  var JAMO_BAS = { 'ㄴ': 4, 'ㄹ': 8, 'ㅂ': 17 };
  function eEki(k, ek) {
    var s = k.kok, tur = k.tur, bas = ek[0], x;
    if (tur === 'ㅂ') { s = ustune(s, 0) + '우'; tur = 'unlu'; }
    else if (tur === 'ㅎ') { s = ustune(s, 0); tur = 'unlu'; }
    else if (tur === 'ㄷ') { s = ustune(s, T('ㄹ')); tur = 'unsuz'; }
    else if (tur === 'ㅅ') { s = ustune(s, 0); tur = 'unsuz'; }
    x = ayir(sonHece(s));
    if (tur === 'ㄹ') {
      var bj = hece(bas) ? CHO[ayir(bas)[0]] : bas;
      if (bas === 'ㄹ') return s + ek.slice(1);
      if (bj === 'ㄴ' || bj === 'ㅅ' || bj === 'ㅂ') { s = ustune(s, 0); x = ayir(sonHece(s)); tur = 'unlu'; }
      else return s + ek;
    }
    var unlu = tur === 'unlu' || (tur !== 'unsuz' && !x[2]);
    if (JAMO_BAS[bas] !== undefined) return unlu ? ustune(s, JAMO_BAS[bas]) + ek.slice(1) : s + birles(11, 18, JAMO_BAS[bas]) + ek.slice(1);
    return unlu ? s + ek : s + '으' + ek;
  }
  function sEki(k, ek) { // ㅂ니다/습니다
    var s = k.kok, x = ayir(sonHece(s));
    if (k.tur === 'ㄹ') return ustune(s, T('ㅂ')) + ek.slice(1);
    if (!x[2]) return ustune(s, T('ㅂ')) + ek.slice(1);
    return s + '습' + ek.slice(1);
  }
  function nEki(k, ek) { return (k.tur === 'ㄹ' ? ustune(k.kok, 0) : k.kok) + ek; }

  // İsim ekleri: [ünsüzden sonra, ünlüden sonra]
  var ISIM = { '이/가': ['이', '가'], '은/는': ['은', '는'], '을/를': ['을', '를'], '와/과': ['과', '와'], '이에요/예요': ['이에요', '예요'], '(으)로': ['으로', '로'], '(이)세요': ['이세요', '세요'] };
  function isimEki(isim, ek) {
    var m = /^(이\/가|은\/는|을\/를|와\/과|이에요\/예요|\(으\)로|\(이\)세요)(.*)$/.exec(ek);
    if (!m) return isim + ek;
    var son = sonHece(isim), j = hece(son) ? ayir(son)[2] : 0, c = ISIM[m[1]];
    var e = j && !(m[1] === '(으)로' && j === 8) ? c[0] : c[1];
    return isim + e + m[2];
  }

  // Tek adım: f (sözlük biçimi '...다' veya isim) + ek {t, e}
  function cek(f, ek) {
    var t = ek.t, e = ek.e;
    if (t === 'P') return isimEki(f, e);
    if (t === 'ON') { // 안/못 + fiil: 공부하다 → 공부 안 하다
      var i = f.lastIndexOf(' ');
      if (i >= 0) return f.slice(0, i + 1) + e + ' ' + f.slice(i + 1);
      var m = /^(.+[^아어])하다$/.exec(f);
      if (m && m[1].length > 0 && /[^\s]/.test(m[1]) && !/[아어여]$/.test(m[1])) return m[1] + ' ' + e + ' 하다';
      return e + ' ' + f;
    }
    if (!/다$/.test(f)) return null;
    var k = cozumle(f), r;
    if (t === 'A') r = aEki(k, e);
    else if (t === 'E') r = eEki(k, e);
    else if (t === 'S') r = sEki(k, e);
    else if (t === 'N') r = nEki(k, e);
    else r = k.kok + e; // C: ünsüzle başlayan ek, kök değişmez
    return Array.isArray(r) ? r.map(function (x) { return k.on + x; }) : k.on + r;
  }

  // Kitabın gramerlerinden çıkan ek envanteri (arama için)
  var A = 'A', E = 'E', C = 'C', N = 'N', S = 'S';
  function L(t, l) { return l.map(function (e) { return { t: t, e: e }; }); }
  var ENV = [].concat(
    L(A, ['어요', '었어요', '어서', '어야', '어야 하다', '어 주세요', '어 주다', '어 보다', '어도 되다', '어지다', '었다', '었으면 좋겠다', '어 드릴까요?', '어 드리다']),
    L(E, ['ㄴ', 'ㄹ', '면', '니까', '세요', '려고 하다', '려고 해요', '려면', '러', '러 가요', '러 가다', '러 오다', '면서', 'ㄴ 후에', 'ㄹ 거예요', 'ㄹ까요?', 'ㄹ래요?', 'ㄹ게요', 'ㄹ 수 있다', 'ㄹ 수 없다', 'ㄹ 때', 'ㄴ 적이 있다', 'ㄴ 적이 없다', 'ㄴ 지', 'ㅂ시다', 'ㄴ데', 'ㄴ데요', 'ㄴ 것 같다', 'ㄹ 것 같다', '면 안 되다']),
    L(S, ['ㅂ니다', 'ㅂ니까?']),
    L(N, ['는', '는 동안', '는데', '는 것 같다']),
    L(C, ['고', '지만', '지 않다', '기 전에', '기 때문에', '고 싶다', '고 있다', '고 나서', '게', '겠다', '겠어요', '거나', '지 마세요', '네요'])
  );
  var ONLER = [{ t: 'ON', e: '안' }, { t: 'ON', e: '못' }];
  function norm(s) { return String(s).normalize('NFC').replace(/[\s.?!,]/g, ''); }
  function liste(r) { return r == null ? [] : Array.isArray(r) ? r : [r]; }

  // sözlük biçiminden kitabın hedefine giden ek zincirini arar (en çok 3 ek).
  // Döner: { yol: [ek...], cikti: '...' } ya da null (motor kitabın biçimini üretemiyor).
  function bul(sozluk, hedef) {
    var h = norm(hedef), kuyruk = [{ f: sozluk, yol: [] }];
    while (kuyruk.length) {
      var d = kuyruk.shift(), adaylar = d.yol.length === 0 ? ONLER.concat(ENV) : ENV;
      for (var i = 0; i < adaylar.length; i++) {
        if (d.yol.length && adaylar[i].t === 'ON') continue;
        var rs = liste(cek(d.f, adaylar[i]));
        for (var j = 0; j < rs.length; j++) {
          var r = rs[j], yol = d.yol.concat([adaylar[i]]);
          if (norm(r) === h) return { yol: yol, cikti: r };
          if (yol.length < 3 && /다$/.test(r)) {
            var n = norm(r), pre = n.slice(0, -2);
            if (h.indexOf(pre) === 0) kuyruk.push({ f: r, yol: yol });
          }
        }
      }
    }
    return null;
  }

  // Kitap tablosundaki eki (ör. '으세요', '었어요', '해요', 'ㄴ 후에') motorun genel ekine çevirir.
  // Motor alomorfu (으/아/어/ㅂ/습) kendisi seçer; böylece seçim de test edilir.
  function genel(ek, fiil) {
    ek = ek.replace(/^-/, '');
    if (!fiil) {
      var cift = { '이': '이/가', '가': '이/가', '은': '은/는', '는': '은/는', '을': '을/를', '를': '을/를', '와': '와/과', '과': '와/과', '이에요': '이에요/예요', '예요': '이에요/예요', '로': '(으)로', '으로': '(으)로', '세요': '(이)세요', '이세요': '(이)세요' };
      var m = /^(이|가)( .*)$/.exec(ek);
      if (m) return { t: 'P', e: '이/가' + m[2] };
      return { t: 'P', e: cift[ek] || ek };
    }
    var ilk = ek[0], x = hece(ilk) ? ayir(ilk) : null;
    if (/^ㅂ니/.test(ek)) return { t: S, e: ek };
    if (/^습니/.test(ek)) return { t: S, e: 'ㅂ' + ek.slice(1) };
    if (/^해|^했/.test(ek)) return { t: A, e: (ek[0] === '해' ? '어' : '었') + ek.slice(1) };
    if (/^[아어았었]/.test(ek)) return { t: A, e: (/^[아어]/.test(ek) ? '어' : '었') + ek.slice(1) };
    if (/^[은을읍]/.test(ek)) return { t: E, e: { '은': 'ㄴ', '을': 'ㄹ', '읍': 'ㅂ' }[ilk] + ek.slice(1) };
    if (/^으/.test(ek)) return { t: E, e: ek.slice(1) };
    if (/^[ㄴㄹㅂ]/.test(ek)) return { t: E, e: ek };
    if (/^(면|니까|세요|려|러)/.test(ek)) return { t: E, e: ek };
    if (/^는/.test(ek)) return { t: N, e: ek };
    return { t: C, e: ek };
  }

  // Son ekin (cümle sonu) seçilebileceği küçük envanter (yardımcı fiilli tablo satırları için)
  var SONLAR = L(A, ['어요', '었어요']).concat(L(E, ['세요']), L(S, ['ㅂ니다']));

  // Hece ayrışma animasyonu için iz: yalnızca düzensizlerde (bölüm 6)
  function iz(sozluk, ek) {
    var k = cozumle(sozluk), son = sonHece(k.kok), h = harfler(son), tur = k.tur;
    var once = h.slice(), sonra = null, aciklama = null;
    if (tur === 'ㄷ' && (ek.t === 'A' || ek.t === 'E')) { sonra = h.slice(0, 2).concat(['ㄹ']); aciklama = 'ㄷ'; }
    else if (tur === 'ㅂ' && (ek.t === 'A' || ek.t === 'E')) { sonra = h.slice(0, 2).concat(['우']); aciklama = 'ㅂ'; }
    else if (tur === 'ㅅ' && (ek.t === 'A' || ek.t === 'E')) { sonra = h.slice(0, 2).concat(['∅']); aciklama = 'ㅅ'; }
    else if (tur === 'ㅎ' && (ek.t === 'A' || ek.t === 'E')) { sonra = h.slice(0, 2).concat(['∅']); aciklama = 'ㅎ'; }
    else if (tur === 'ㅡ' && ek.t === 'A') { sonra = [h[0], '∅']; aciklama = 'ㅡ'; }
    else if (tur === '르' && ek.t === 'A') { sonra = ['ㄹ', '∅']; aciklama = '르'; }
    else if (tur === 'ㄹ' && ek.t !== 'A' && ek.t !== 'C') {
      var r = liste(cek(sozluk, ek))[0];
      if (r && r.indexOf(k.kok) !== 0) { sonra = h.slice(0, 2).concat(['∅']); aciklama = 'ㄹ'; }
    }
    if (!sonra) return null;
    return { kok: k.kok, hece: son, once: once, sonra: sonra, tur: aciklama, cikti: liste(cek(sozluk, ek))[0] };
  }

  // Kitabın çekim tablosu satırı: sol + ek → aday sonuçlar (bölüm 0.3a)
  var SAAT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두']; // VK1 3-1 saat okunuşu (s. 113)
  function saat(x) { var m = /^(\d+)시$/.exec(x); return m && SAAT[+m[1]] ? SAAT[+m[1]] + ' 시' : x; }
  function tablo(sol, ek, gramer) {
    var m = /^(.+?) ~(.+)$/.exec(ek);
    if (sol.indexOf('/') > 0 && m) { var p = sol.split('/'); return [saat(p[0]) + m[1] + ' ' + saat(p[1]) + m[2]]; }
    if (sol === gramer && !/다$/.test(ek)) return [sol + ' ' + ek];           // 어느/무슨 + isim
    if (sol === '안' || sol === '못') return sonla(liste(cek(ek, { t: 'ON', e: sol })));
    var fiil = /다$/.test(sol), r = liste(cek(sol, genel(ek, fiil)));
    return sonla(r);
  }
  function sonla(rs) {
    var out = [];
    rs.forEach(function (r) {
      out.push(r);
      if (/다$/.test(r)) SONLAR.forEach(function (s) { out = out.concat(liste(cek(r, s))); });
    });
    return out;
  }
  // Tablo satırı motorla doğrulanıyor mu? (kitap bazen sıfat-fiilin yanına örnek isim yazar: 간 사람)
  function tabloDogru(r) {
    var ad = tablo(r.sol, r.ek, r.gramer), s = norm(r.sonuc);
    for (var i = 0; i < ad.length; i++) {
      if (norm(ad[i]) === s) return ad[i];
      if (/^(ㄴ|ㄹ|은|을|는)$/.test(r.ek) && r.sonuc.indexOf(ad[i] + ' ') === 0) return ad[i];
    }
    return null;
  }

  var Motor = { tablo: tablo, tabloDogru: tabloDogru, cek: cek, bul: bul, genel: genel, norm: norm, liste: liste, SONLAR: SONLAR, ENV: ENV, iz: iz, hece: hece, harfler: harfler, cozumle: cozumle, ayir: ayir };
  if (typeof module !== 'undefined' && module.exports) module.exports = Motor; else kok.Motor = Motor;
})(typeof self !== 'undefined' ? self : this);
