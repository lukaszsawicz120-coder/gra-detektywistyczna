// Zamienia tresc.js na zaszyfrowany plik strona/dane.js.
// Uruchom:  node zbuduj.js
// Nie wymaga instalowania niczego poza Node.js.

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const ITERACJE = 60000;
const plikTresci = path.join(__dirname, "tresc.js");
delete require.cache[plikTresci];
const T = require(plikTresci);

// --- musi działać identycznie jak Silnik.normalizuj w strona/wspolne/silnik.js
function normalizuj(t) {
  return String(t)
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

const b64 = (buf) => Buffer.from(buf).toString("base64");

function szyfrujKluczem(obiekt, klucz) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", klucz, iv);
  const dane = Buffer.concat([c.update(JSON.stringify(obiekt), "utf8"), c.final(), c.getAuthTag()]);
  return { i: b64(iv), d: b64(dane) };
}

function szyfrujHaslem(obiekt, haslo) {
  const sol = crypto.randomBytes(16);
  const klucz = crypto.pbkdf2Sync(normalizuj(haslo), sol, ITERACJE, 32, "sha256");
  return { s: b64(sol), ...szyfrujKluczem(obiekt, klucz) };
}

const sha256 = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");

function blad(msg) {
  console.error("\n BŁĄD w tresc.js: " + msg + "\n");
  process.exit(1);
}

// ---------------- policja
const P = T.policja || {};
const konta = [];
(P.konta || []).forEach((k, n) => {
  if (!k.imieINazwisko || !k.numerSluzbowy) blad(`konto nr ${n + 1} nie ma imienia i nazwiska albo numeru służbowego`);
  const zawartosc = {
    imieINazwisko: k.imieINazwisko,
    stopien: k.stopien || "",
    powitanie: k.powitanie || "",
    metryka: k.metryka || [],
    dokumenty: k.dokumenty || [],
    galeria: k.galeria || [],
    zakladki: k.zakladki || [],
    foldery: (k.foldery || []).map((f, m) => {
      if (!f.haslo) blad(`folder "${f.nazwa}" nie ma hasła`);
      return {
        nazwa: f.nazwa || `Folder ${m + 1}`,
        opis: f.opis || "",
        podpowiedzHasla: f.podpowiedzHasla || "",
        zamek: szyfrujHaslem({ dokumenty: f.dokumenty || [] }, f.haslo),
      };
    }),
  };
  // akceptujemy "Imię Nazwisko" i "Nazwisko Imię"
  const slowa = String(k.imieINazwisko).trim().split(/\s+/);
  const warianty = new Set([slowa.join(" "), slowa.slice().reverse().join(" ")]);
  for (const w of warianty) konta.push(szyfrujHaslem(zawartosc, w + "|" + k.numerSluzbowy));
});
// tasujemy, żeby kolejność nic nie zdradzała
konta.sort(() => Math.random() - 0.5);

const solRejestru = b64(crypto.randomBytes(16));
const rejestr = {};
(P.rejestr || []).forEach((wpis) => {
  for (const klucz of wpis.klucze || []) {
    const h = sha256(solRejestru + "|" + normalizuj(klucz));
    rejestr[h] = szyfrujHaslem({ tytul: wpis.tytul, tresc: wpis.tresc, obraz: wpis.obraz || "" }, klucz);
  }
});

// ---------------- pytania i finał
function podzbiory(lista, minimum) {
  const wynik = [];
  const n = lista.length;
  for (let maska = 1; maska < 1 << n; maska++) {
    const wybrane = lista.filter((_, i) => maska & (1 << i));
    if (wybrane.length >= minimum) wybrane.length && wynik.push(wybrane);
  }
  return wynik;
}
// wielokrotny wybór: odpowiedź = posortowane, znormalizowane opcje sklejone razem
const kluczKilku = (opcje) => opcje.map(normalizuj).sort().join("");

function zbudujPytanie(p, opis) {
  if (!p.odpowiedzi || !p.odpowiedzi.length) blad(`${opis} nie ma odpowiedzi`);
  const typ = ["wybor", "kilka"].includes(p.typ) ? p.typ : "tekst";
  if (typ !== "tekst") for (const o of p.odpowiedzi) if (!(p.opcje || []).includes(o)) blad(`${opis}: odpowiedzi "${o}" nie ma na liście opcji`);
  const token = b64(crypto.randomBytes(32));
  const warianty = typ === "kilka"
    ? podzbiory(p.odpowiedzi, p.minimum || p.odpowiedzi.length).map(kluczKilku)
    : [...new Set(p.odpowiedzi.map(normalizuj))];
  return {
    token,
    pub: {
      pytanie: p.pytanie,
      typ,
      opcje: p.opcje || [],
      podpowiedzFormatu: p.podpowiedzFormatu || "",
      zamki: warianty.map((o) => szyfrujHaslem({ token }, o)).sort(() => Math.random() - 0.5),
      // fałszywe tropy: konkretna zła odpowiedź -> własny komentarz (też zaszyfrowany)
      pulapki: Object.entries(p.falszyweTropy || {}).map(([odp, komentarz]) => szyfrujHaslem({ komentarz }, odp)),
    },
  };
}

const tokeny = [];
const pytania = (T.pytania || []).map((p, n) => {
  const z = zbudujPytanie(p, `pytanie nr ${n + 1}`);
  tokeny.push(z.token);
  return z.pub;
});

const O = T.oskarzenie;
const oskarzenie = O && {
  pytanie: O.pytanie,
  opcje: O.opcje || [],
  komunikatBledu: O.komunikatBledu || "",
  reakcje: (O.reakcje || []).flatMap((r) => r.odpowiedzi.map((o) => szyfrujHaslem({ tytul: r.tytul, tresc: r.tresc }, o))),
  pulapki: Object.entries(O.falszyweTropy || {}).map(([odp, komentarz]) => szyfrujHaslem({ komentarz }, odp)),
};

const K = T.koniec;
let koniec = null;
if (K) {
  if (!K.kod) blad("koniec: brak kodu z czarnej teczki");
  const z = zbudujPytanie(K, "ostatnie pytanie");
  tokeny.push(z.token);
  koniec = { opisPola: K.opisPola || "Kod", zamek: szyfrujHaslem({ pytanie: z.pub }, K.kod) };
}

const kluczFinalu = crypto.createHash("sha256").update(tokeny.join("|"), "utf8").digest();
const final = szyfrujKluczem(T.final || {}, kluczFinalu);

// wskazówki — tylko zakodowane (żeby nie dało się ich przeczytać "przez przypadek")
const wskazowki = b64(Buffer.from(JSON.stringify(T.wskazowki || []), "utf8"));

const dane = {
  iteracje: ITERACJE,
  gra: T.gra || {},
  zegar: T.zegar || null,
  policja: {
    nazwaSystemu: P.nazwaSystemu || "",
    jednostka: P.jednostka || "",
    tekstLogowania: P.tekstLogowania || "",
    bladLogowania: P.bladLogowania || "Odmowa dostępu.",
    konta,
    sol: solRejestru,
    rejestr,
    maRejestr: Object.keys(rejestr).length > 0,
  },
  wskazowki,
  pytania,
  oskarzenie,
  koniec,
  final,
};

const wyjscie = path.join(__dirname, "strona", "dane.js");
fs.writeFileSync(
  wyjscie,
  "// PLIK GENEROWANY AUTOMATYCZNIE przez zbuduj.js — nie edytuj ręcznie, zmieniaj tresc.js\n" +
    "window.DANE = " + JSON.stringify(dane) + ";\n"
);
console.log(`Gotowe: ${path.relative(__dirname, wyjscie)}  (konta: ${(P.konta || []).length}, pytania: ${pytania.length}, wpisy rejestru: ${(P.rejestr || []).length})`);
