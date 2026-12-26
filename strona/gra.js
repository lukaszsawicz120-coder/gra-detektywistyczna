/* SEP · KPP Piaseczno — strona do gry „Sprawa RSD-412/24”.
   Wszystko działa w przeglądarce telefonu graczki; stan gry jest zapisany w jej przeglądarce (localStorage).
   Czas gry liczy się od pierwszego logowania Zosi (albo od „Start” w panelu prowadzącego). */
(function () {
  'use strict';

  // ===== USTAWIENIA GRY =====
  var CZAS_GRY_MIN = 120;      // „Do archiwum”
  var MINUTA_PIOTR = 45;       // akta uzupełniono (1)
  var MINUTA_TECZKA = 75;      // akta uzupełniono (2) + działa hasło Sadowskiego
  var LIMIT_PROB = 3;          // złe hasła przed blokadą
  var BLOKADA_S = 60;          // blokada w sekundach
  var SOL = 'sep-412|';
  // skróty SHA-256 (hasła nie są zapisane jawnie): numer służbowy Zosi i posortowane cyfry hasła Sadowskiego
  var SKROT_NUMER = '2b2fc2fbd4fc7b504fc41e287c27857284234e127f00c5811d08e84170b93f5e';
  var SKROT_HASLO = '4f7c9591655c634e7d2ee61b6d9bd466a05605d4ffc925473e4a6b8741c59eb7';

  var KLUCZ = 'sep-rsd-412';
  var app = document.getElementById('app');

  // ===== STAN =====
  function nowyStan() {
    return { start: null, pauza: null, zalogowana: false, sadowski: false, zgloszenia: [], proby: 0, blokadaDo: 0, widziane: 0 };
  }
  var S = wczytaj();
  function wczytaj() {
    try { var s = JSON.parse(localStorage.getItem(KLUCZ)); if (s && typeof s === 'object') return Object.assign(nowyStan(), s); } catch (e) {}
    return nowyStan();
  }
  function zapisz() { try { localStorage.setItem(KLUCZ, JSON.stringify(S)); } catch (e) {} }

  function teraz() { return Date.now(); }
  function minutyGry() {
    if (!S.start) return 0;
    var koniec = S.pauza || teraz();
    return Math.max(0, (koniec - S.start) / 60000);
  }
  function pozostaloS() { return Math.max(0, Math.round(CZAS_GRY_MIN * 60 - minutyGry() * 60)); }
  function ileDokumentow() { var m = minutyGry(); return m >= MINUTA_TECZKA ? 2 : m >= MINUTA_PIOTR ? 1 : 0; }
  function uruchomZegar() { if (!S.start) { S.start = teraz(); zapisz(); } }

  // ===== POMOCNICZE =====
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]/g, ''); }
  function hhmmss(s) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function mss(s) { var m = Math.floor(s / 60), x = s % 60; return m + ':' + (x < 10 ? '0' : '') + x; }
  function skrot(t) {
    var dane = new TextEncoder().encode(SOL + t);
    // bez https (np. strona otwarta z komputera przez wi-fi) przeglądarka nie udostępnia crypto.subtle
    if (!window.crypto || !crypto.subtle) return Promise.resolve(sha256(dane));
    return crypto.subtle.digest('SHA-256', dane).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function sha256(dane) {
    var K = [], H = [], w = [], n, i, j, x = 2;
    function ulamek(v) { return ((v - Math.floor(v)) * 4294967296) | 0; }
    function obrot(v, b) { return (v >>> b) | (v << (32 - b)); }
    for (; K.length < 64; x++) {
      for (i = 2; i * i <= x && x % i; i++);
      if (i * i > x) { if (H.length < 8) H.push(ulamek(Math.sqrt(x))); K.push(ulamek(Math.cbrt(x))); }
    }
    var b = Array.prototype.slice.call(dane), bity = b.length * 8;
    b.push(128); while (b.length % 64 !== 56) b.push(0);
    b.push(0, 0, 0, 0, bity >>> 24, bity >>> 16 & 255, bity >>> 8 & 255, bity & 255);
    for (n = 0; n < b.length; n += 64) {
      for (j = 0; j < 64; j++) {
        if (j < 16) { i = n + j * 4; w[j] = b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]; }
        else w[j] = (w[j - 16] + (obrot(w[j - 15], 7) ^ obrot(w[j - 15], 18) ^ (w[j - 15] >>> 3)) + w[j - 7] + (obrot(w[j - 2], 17) ^ obrot(w[j - 2], 19) ^ (w[j - 2] >>> 10))) | 0;
      }
      var a = H.slice();
      for (j = 0; j < 64; j++) {
        var t1 = (a[7] + (obrot(a[4], 6) ^ obrot(a[4], 11) ^ obrot(a[4], 25)) + ((a[4] & a[5]) ^ (~a[4] & a[6])) + K[j] + w[j]) | 0;
        var t2 = ((obrot(a[0], 2) ^ obrot(a[0], 13) ^ obrot(a[0], 22)) + ((a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]))) | 0;
        a = [(t1 + t2) | 0, a[0], a[1], a[2], (a[3] + t1) | 0, a[4], a[5], a[6]];
      }
      H = H.map(function (v, k) { return (v + a[k]) | 0; });
    }
    return H.map(function (v) { return ('0000000' + (v >>> 0).toString(16)).slice(-8); }).join('');
  }
  function idz(trasa) { location.hash = '#/' + trasa; }

  var TARCZA = '<svg width="26" height="30" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 L37 8 V22 C37 33 30 40 20 44 C10 40 3 33 3 22 V8 Z" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M20 12 l2.8 6.4 6.9.5-5.3 4.4 1.7 6.8-6.1-3.7-6.1 3.7 1.7-6.8-5.3-4.4 6.9-.5z" fill="#fff"/></svg>';
  var TECZKA = '<svg width="12" height="10" viewBox="0 0 12 10" aria-hidden="true"><path d="M0 1.5h4l1 1h7v7.5H0z" fill="#fff"/></svg>';
  var KLODKA = '<svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><rect x="2" y="8" width="12" height="9" rx="1.5" fill="none" stroke="#55534e" stroke-width="1.6"/><path d="M5 8V5.5a3 3 0 0 1 6 0V8" fill="none" stroke="#55534e" stroke-width="1.6"/></svg>';

  function naglowek(kto, zZegarem) {
    var z = zZegarem ? '<div class="zegar" id="zegar"><div class="opis">Do archiwum</div><div class="czas" id="czas">' + hhmmss(pozostaloS()) + '</div></div>' : '';
    return '<header class="top"><button class="tarcza" id="tarcza" aria-label="SEP">' + TARCZA + '</button>' +
      '<div><div class="nazwa">SEP</div><div class="pod">System Ewidencji Postępowań · KPP Piaseczno</div></div>' + z + '</header>' +
      '<div class="pasek"></div>' + (kto ? '<div class="kto">' + kto + '</div>' : '');
  }
  var ZOSIA = 'st. post. Zofia Krajewska · magazyn dowodów';
  var STOPKA = '<div class="stopka">Połączenie szyfrowane · sesja monitorowana</div>';
  function wiersz(k, v, czerwony) { return '<div class="wiersz"><div class="k">' + k + '</div><div class="v' + (czerwony ? ' czerwony' : '') + '">' + v + '</div></div>'; }
  function znaczek(l) { return '<span class="znaczek" aria-label="znaczek teczki ' + l + '">' + TECZKA + l + '</span>'; }
  var WSTECZ = '<a class="wstecz" href="#/pulpit">← Pulpit</a>';

  // ===== DOKUMENTY DOŁĄCZANE W TRAKCIE GRY =====
  var DOK_PIOTR =
    '<div class="karta dok"><div class="glowa"><span>RSD-412/24 · tel., przyjął R.W.</span><span>26.08.2024 09:30</span></div>' +
    '<h2>Zeznanie uzupełniające: Piotr Zając</h2><div class="tresc">' +
    '<p>Dzwonię, bo w sobotę byłem zdenerwowany i coś pominąłem. Córka, Karolina, od 7 lat mieszka w Dublinie. W każdy piątek dzwonimy na wideo, ona chce widzieć, że jem.</p>' +
    '<p class="pyt">Skąd pan rozmawiał?</p><p>Z kuchni. Kuchnia jest od ulicy, stamtąd sąsiada nie słychać. Dlatego mówiłem: cisza.</p>' +
    '<p class="pyt">O której zaczęła się rozmowa?</p><p>Nie patrzyłem na zegarek. Po tym, jak trzasnęły drzwi. Córka ma to w telefonie.</p>' +
    '<p class="pyt">Ktoś jeszcze może to potwierdzić?</p><p>Nikt. Mieszkam sam.</p></div>' +
    znaczek('P') + '<div class="pieczec">DOŁĄCZONO DO AKT</div></div>';
  var DOK_TELEFON =
    '<div class="karta"><div class="sygn" style="font-size:11px;margin-bottom:6px">ZESTAWIENIE OPERATORA · POZ. ²</div><h2 style="margin-bottom:6px">Połączenie na komisariat</h2>' +
    wiersz('Data', '22.08.2024, 18:12') + wiersz('Numer', '47 724 15 00') + wiersz('Czas', '2 min') + wiersz('Odebrał', 'dyżurny') +
    '<div style="margin-top:10px">' + znaczek('K') + '</div></div>' +
    '<div class="magazyn"><div class="g">MAGAZYN DOWODÓW · KPP Piaseczno</div><div>' +
    ['Sprawa: RSD-412/24', 'Opis: czarna teczka, zamknięta', 'Zabezpieczył: asp. M. Sadowski', 'Status: nie dołączono do akt', 'Wydanie: osobiście, u kierownika magazynu']
      .map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div></div>';

  // ===== EKRANY =====
  var ekrany = {};

  ekrany.logowanie = function () {
    return naglowek(null, false) + '<main>' +
      '<h1>Logowanie funkcjonariusza</h1>' +
      '<p class="wstep">Dostęp tylko dla funkcjonariuszy KPP Piaseczno. Każde logowanie jest rejestrowane.</p>' +
      '<form id="f" novalidate style="display:flex;flex-direction:column;gap:18px">' +
      '<div><label for="imie">Imię i nazwisko</label><input type="text" id="imie" autocomplete="off" autocapitalize="words"></div>' +
      '<div><label for="numer">Numer służbowy</label><input type="text" id="numer" inputmode="numeric" autocomplete="off"><div class="podpole">Numer służbowy znajdziesz na identyfikatorze.</div></div>' +
      '<div id="msg" role="alert"></div>' +
      '<button class="przycisk" type="submit">Zaloguj</button></form>' +
      '<div class="karta" style="padding:14px"><div class="naglowek-sekcji">Ostatnio zalogowani</div>' +
      '<div class="lista-mono">asp. M. Sadowski · magazyn dowodów · dziś 07:58<br>asp. R. Wolski · wydział kryminalny · 27.08.2024</div></div>' +
      '</main>' + STOPKA;
  };
  ekrany.logowanie.po = function () {
    document.getElementById('f').addEventListener('submit', function (e) {
      e.preventDefault();
      var imie = norm(document.getElementById('imie').value);
      var numer = document.getElementById('numer').value.replace(/\D/g, '');
      skrot(numer).then(function (h) {
        if (imie.indexOf('krajewska') !== -1 && h === SKROT_NUMER) {
          S.zalogowana = true; uruchomZegar(); zapisz(); idz('pulpit');
        } else {
          document.getElementById('msg').innerHTML = '<div class="blad"><div class="g">Nieprawidłowe dane logowania.</div><div class="d">Sprawdź imię, nazwisko i numer służbowy.</div></div>';
        }
      });
    });
  };

  ekrany.pulpit = function () {
    var n = ileDokumentow(), nowe = n - S.widziane;
    var plakietka = nowe > 0 ? '<span class="nowy">' + nowe + (nowe === 1 ? ' nowy' : ' nowe') + '</span>' : '';
    var koniec = pozostaloS() === 0 ? '<div class="baner">Czas minął. Akta przekazano do archiwum.</div>' : '';
    return naglowek(ZOSIA, true) + '<main>' + koniec +
      '<div class="karta"><div class="sygn">SPRAWA</div><div class="duza-sygn">RSD-412/24</div>' +
      wiersz('Zdarzenie', 'Zgon Kacpra Bielskiego, 23.08.2024') + wiersz('Prowadzący', 'asp. Robert Wolski') +
      wiersz('Status', 'UMORZONA 27.08.2024', true) + wiersz('Archiwum', 'dziś, po upływie czasu') + '</div>' +
      '<nav class="menu">' +
      '<a href="#/akta"><div style="flex:1"><div class="t">Akta uzupełniające</div><div class="s">Dokumenty dołączone później</div></div>' + plakietka + '<span class="strz" aria-hidden="true">›</span></a>' +
      '<a href="#/zgloszenie"><div style="flex:1"><div class="t">Zgłoś osobę odpowiedzialną</div><div class="s">Imię i nazwisko sprawcy</div></div><span class="strz" aria-hidden="true">›</span></a>' +
      '<a href="#/konto"><div style="flex:1"><div class="t">Zaloguj na inne konto</div><div class="s">Dla funkcjonariuszy z uprawnieniami</div></div><span class="strz" aria-hidden="true">›</span></a>' +
      '</nav>' +
      '<p class="mala">Papierowe akta sprawy masz przed sobą. Tutaj trafia tylko to, co dołączono później.</p>' +
      '</main>' + STOPKA;
  };

  ekrany.akta = function () {
    var n = ileDokumentow();
    S.widziane = n; zapisz();
    var tresc = n === 0 ? '<p class="pusto">Brak dokumentów dołączonych później.</p>' :
      (n >= 2 ? '<div class="baner">Akta uzupełniono (2)</div>' + DOK_TELEFON : '') +
      '<div class="baner">Akta uzupełniono (1)</div>' + DOK_PIOTR;
    return naglowek(ZOSIA, true) + '<main>' + WSTECZ + '<h1>Akta uzupełniające</h1>' + tresc + '</main>' + STOPKA;
  };

  ekrany.zgloszenie = function () {
    var lista = S.zgloszenia.length ? S.zgloszenia.slice().reverse().map(function (z) { return wiersz(z.czas, esc(z.kto)); }).join('') : '<p class="pusto" style="margin:0">Brak zgłoszeń.</p>';
    return naglowek(ZOSIA, true) + '<main>' + WSTECZ + '<h1>Zgłoś osobę odpowiedzialną</h1>' +
      '<form id="f" novalidate style="display:flex;flex-direction:column;gap:18px">' +
      '<div><label for="kto">Imię i nazwisko</label><input type="text" id="kto" autocomplete="off" autocapitalize="words"></div>' +
      '<button class="przycisk" type="submit">Wyślij zgłoszenie</button></form>' +
      '<div id="msg" role="status"></div>' +
      '<div class="karta" style="padding:14px"><div class="naglowek-sekcji">Twoje zgłoszenia</div>' + lista + '</div>' +
      '</main>' + STOPKA;
  };
  ekrany.zgloszenie.po = function () {
    document.getElementById('f').addEventListener('submit', function (e) {
      e.preventDefault();
      var pole = document.getElementById('kto'), kto = pole.value.trim();
      if (!kto) { pole.focus(); return; }
      var s = Math.floor(minutyGry() * 60);
      S.zgloszenia.push({ kto: kto.slice(0, 80), czas: mss(s) }); zapisz();
      rysuj();
      document.getElementById('msg').innerHTML = '<div class="komunikat"><div class="g">Zgłoszenie przyjęte.</div><div class="d">Przedstaw uzasadnienie asp. Sadowskiemu.</div></div>';
    });
  };

  ekrany.konto = function () {
    if (S.sadowski) return ekrany.sadowski();
    return naglowek(ZOSIA, true) + '<main>' + WSTECZ + '<h1>Zaloguj na inne konto</h1>' +
      '<form id="f" novalidate style="display:flex;flex-direction:column;gap:18px">' +
      '<div><label for="imie">Imię i nazwisko</label><input type="text" id="imie" autocomplete="off" autocapitalize="words"></div>' +
      '<div><label for="haslo">Hasło · 6 cyfr</label><input type="password" id="haslo" inputmode="numeric" maxlength="40" autocomplete="off"></div>' +
      '<button class="przycisk" type="submit" id="zaloguj">Zaloguj</button></form>' +
      '<div id="msg" role="alert"></div><div id="blok"></div>' +
      '</main>' + STOPKA;
  };
  ekrany.konto.po = function () {
    if (S.sadowski) return;
    odswiezBlokade();
    document.getElementById('f').addEventListener('submit', function (e) {
      e.preventDefault();
      if (teraz() < S.blokadaDo) return;
      var imie = norm(document.getElementById('imie').value);
      var cyfry = document.getElementById('haslo').value.replace(/\D/g, '');
      var posortowane = cyfry.split('').sort().join('');
      skrot(posortowane).then(function (h) {
        var msg = document.getElementById('msg');
        var dobre = imie.indexOf('sadowski') !== -1 && h === SKROT_HASLO;
        if (dobre && minutyGry() < MINUTA_TECZKA) {
          msg.innerHTML = '<div class="blad"><div class="g">Konto chwilowo niedostępne.</div><div class="d">Spróbuj ponownie później.</div></div>';
          return;
        }
        if (dobre) { S.sadowski = true; S.proby = 0; zapisz(); rysuj(); return; }
        S.proby++;
        if (S.proby >= LIMIT_PROB) { S.proby = 0; S.blokadaDo = teraz() + BLOKADA_S * 1000; }
        zapisz();
        document.getElementById('haslo').value = '';
        msg.innerHTML = '<div class="blad"><div class="g">Nieprawidłowe hasło.</div><div class="d">Hasło: 6 cyfr. Każda leży tam, gdzie czegoś brakuje w aktach. Każda należy do innej osoby. Kolejność dowolna.</div></div>';
        odswiezBlokade();
      });
    });
  };
  function odswiezBlokade() {
    var blok = document.getElementById('blok'), btn = document.getElementById('zaloguj');
    if (!blok) return;
    var zostalo = Math.ceil((S.blokadaDo - teraz()) / 1000);
    if (zostalo > 0) {
      blok.innerHTML = '<div class="blokada">' + KLODKA + '<div>Za dużo prób. Spróbuj ponownie za <b>' + mss(zostalo) + '</b></div></div>';
      btn.disabled = true;
    } else if (btn.disabled) { blok.innerHTML = ''; btn.disabled = false; }
  }

  ekrany.sadowski = function () {
    return naglowek('asp. Marek Sadowski · kierownik magazynu dowodów', true) + '<main>' +
      '<h1>Wiadomość w skrzynce</h1>' +
      '<div class="karta dok"><div class="glowa"><span>od: M.S. · do: M.S.</span><span>26.08.2024</span></div><h2>Notatka dla siebie</h2><div class="tresc">' +
      '<p>Nie wszystko trafiło do akt. Prowadzący uznał sprawę za zamkniętą, więc część materiałów zabezpieczyłem osobno.</p>' +
      '<p>Leżą w czarnej teczce, w magazynie.</p>' +
      '<p>Jeśli ktoś to czyta: po teczkę przyjdź do mnie osobiście. M.S.</p></div></div>' +
      '<div class="karta" style="padding:14px">' + wiersz('Pozycje', '5, nie dołączono do akt') + wiersz('Miejsce', 'magazyn, półka zamknięta') + '</div>' +
      '<a class="wstecz" href="#/pulpit">← Wróć do konta st. post. Krajewskiej</a>' +
      '</main>' + STOPKA;
  };

  // ===== PANEL PROWADZĄCEGO (5 szybkich stuknięć w tarczę albo adres #/prowadzacy) =====
  var potwierdzReset = false;
  ekrany.prowadzacy = function () {
    var m = minutyGry(), st = !S.start ? 'nie wystartował' : S.pauza ? 'PAUZA' : 'trwa';
    var lista = S.zgloszenia.length ? S.zgloszenia.map(function (z) { return wiersz(z.czas, esc(z.kto)); }).join('') : '<p class="mala">Brak.</p>';
    return '<main>' +
      '<h1>Panel prowadzącego</h1><p class="mala">Zmiany działają tylko na tym telefonie.</p>' +
      '<div class="karta">' + wiersz('Zegar', st) + wiersz('Minuta gry', '<b id="pm">' + Math.floor(m) + '</b> z ' + CZAS_GRY_MIN) +
      wiersz('Do archiwum', '<span id="pz">' + hhmmss(pozostaloS()) + '</span>') +
      wiersz('Akta', ileDokumentow() + ' z 2 (45. i 75. min)') + wiersz('Konto M.S.', S.sadowski ? 'zalogowana' : (m >= MINUTA_TECZKA ? 'hasło działa' : 'hasło działa od 75. min')) + '</div>' +
      '<div class="rzad">' +
      '<button class="przycisk" data-a="start">' + (S.start ? 'Zegar od zera' : 'Start zegara') + '</button>' +
      '<button class="przycisk" data-a="pauza">' + (S.pauza ? 'Wznów' : 'Pauza') + '</button>' +
      '<button class="przycisk jasny" data-a="minus">−5 min</button>' +
      '<button class="przycisk jasny" data-a="plus">+5 min</button>' +
      '<button class="przycisk jasny" data-a="m45">Skocz do 45.</button>' +
      '<button class="przycisk jasny" data-a="m75">Skocz do 75.</button>' +
      '<button class="przycisk jasny" data-a="odblokuj">Zdejmij blokadę</button>' +
      '<button class="przycisk jasny" data-a="reset">' + (potwierdzReset ? 'Na pewno? Stuknij' : 'Nowa gra') + '</button>' +
      '</div>' +
      '<div class="karta"><div class="naglowek-sekcji" style="color:#aaa">Zgłoszenia graczki</div>' + lista + '</div>' +
      '<button class="przycisk" data-a="wyjdz">Wróć do gry</button>' +
      '</main>';
  };
  ekrany.prowadzacy.po = function () {
    document.body.className = 'panel';
    app.querySelectorAll('[data-a]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-a'), t = teraz();
        if (a !== 'reset') potwierdzReset = false;
        if (a === 'start') { S.start = t; S.pauza = null; }
        if (a === 'pauza' && S.start) { if (S.pauza) { S.start += t - S.pauza; S.pauza = null; } else S.pauza = t; }
        function przesun(min) { if (!S.start) S.start = t; S.start -= min * 60000; if (S.start > (S.pauza || t)) S.start = S.pauza || t; }
        if (a === 'plus') przesun(5);
        if (a === 'minus') przesun(-5);
        if (a === 'm45') przesun(MINUTA_PIOTR - minutyGry());
        if (a === 'm75') przesun(MINUTA_TECZKA - minutyGry());
        if (a === 'odblokuj') { S.blokadaDo = 0; S.proby = 0; }
        if (a === 'reset') { if (potwierdzReset) { S = nowyStan(); potwierdzReset = false; } else potwierdzReset = true; }
        zapisz();
        if (a === 'wyjdz') { idz(S.zalogowana ? 'pulpit' : ''); return; }
        rysuj();
      });
    });
  };

  // ===== ROUTER I ZEGAR =====
  var obecny = '', ostatnioDok = ileDokumentow();
  function trasa() { return (location.hash.replace(/^#\/?/, '') || '').split('?')[0]; }
  function rysuj() {
    var t = trasa();
    if (t !== 'prowadzacy') {
      if (!S.zalogowana) t = 'logowanie';
      else if (!Object.prototype.hasOwnProperty.call(ekrany, t) || t === 'logowanie' || t === 'sadowski') t = 'pulpit';
    }
    obecny = t;
    document.body.className = '';
    app.innerHTML = ekrany[t]();
    if (ekrany[t].po) ekrany[t].po();
    podepnijTarcze();
    if (t !== 'prowadzacy') window.scrollTo(0, 0);
  }
  var stuk = [];
  function podepnijTarcze() {
    var el = document.getElementById('tarcza');
    if (!el) return;
    el.addEventListener('click', function () {
      var t = teraz(); stuk = stuk.filter(function (x) { return t - x < 3000; }); stuk.push(t);
      if (stuk.length >= 5) { stuk = []; idz('prowadzacy'); }
    });
  }
  function tik() {
    var c = document.getElementById('czas');
    if (c) { c.textContent = hhmmss(pozostaloS()); document.getElementById('zegar').classList.toggle('koniec', pozostaloS() === 0); }
    if (obecny === 'prowadzacy') {
      var pm = document.getElementById('pm'), pz = document.getElementById('pz');
      if (pm) pm.textContent = Math.floor(minutyGry()); if (pz) pz.textContent = hhmmss(pozostaloS());
    }
    if (obecny === 'konto') odswiezBlokade();
    var n = ileDokumentow();
    if (n !== ostatnioDok) {
      ostatnioDok = n;
      if (obecny === 'pulpit' || obecny === 'akta') rysuj();
      if (obecny !== 'akta' && obecny !== 'prowadzacy' && S.zalogowana && n > S.widziane) pokazDymek(n);
    }
  }
  function pokazDymek(n) {
    var stary = document.getElementById('dymek'); if (stary) stary.remove();
    var d = document.createElement('a');
    d.id = 'dymek'; d.className = 'dymek'; d.href = '#/akta'; d.setAttribute('role', 'status');
    d.innerHTML = 'Akta uzupełniono (' + n + ')<span aria-hidden="true">›</span>';
    document.body.appendChild(d);
  }
  window.addEventListener('hashchange', function () { var d = document.getElementById('dymek'); if (d && trasa() === 'akta') d.remove(); rysuj(); });
  window.addEventListener('storage', function () { S = wczytaj(); rysuj(); });
  rysuj();
  setInterval(tik, 1000);
})();
