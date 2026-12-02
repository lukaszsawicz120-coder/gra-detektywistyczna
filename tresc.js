// =====================================================================
//  TREŚĆ GRY — jedyny plik, który trzeba edytować, żeby zmienić fabułę.
// =====================================================================
//
//  Zasady:
//   - tekst wpisuj w cudzysłowach "..." albo `...` (ten drugi pozwala na wiele linii),
//   - pusta linia w tekście = nowy akapit, **pogrubienie** działa,
//   - obrazki / nagrania / filmy / PDF-y wrzucaj do folderu  strona/pliki/
//     i wpisuj ścieżkę np. "pliki/zdjecie.jpg",
//   - wielkość liter, polskie znaki, spacje i interpunkcja NIE mają znaczenia
//     przy hasłach i odpowiedziach ("Stodoła" = "stodola").
//   - [W NAWIASACH KWADRATOWYCH] = tekst roboczy do podmiany, gdy będą gotowe teksty kart.
//
//  Po zmianie tego pliku uruchom:  node zbuduj.js
//  (na Netlify / Vercel dzieje się to samo, automatycznie).
// =====================================================================

module.exports = {

  // ------------------------------------------------------------------
  //  START, ZEGAR I STRONA GŁÓWNA
  // ------------------------------------------------------------------
  gra: {
    tytul: "Sprawa Kacpra Bielskiego",
    podtytul: "Akta ponownie otwarte",
    wstep: `Sprawa śmierci Kacpra Bielskiego została umorzona 27 sierpnia 2024 roku jako samobójstwo.

Masz przed sobą wszystkie akta. Masz dostęp do serwera policji. Masz dwie godziny.

Kiedy będziesz gotowa, naciśnij **Rozpocznij**.`,
    pytaniaPoKolei: false, // false = wszystkie 6 pytań widać od startu
    komunikatBledu: "To się nie zgadza. Wróć do akt.",
    komunikatDobrze: "Zgadza się.",
  },

  zegar: {
    minuty: 120,
    karaZaBladMinuty: 5,        // ile minut zabiera każda zła odpowiedź (0 = bez kary)
    startAudio: "",             // np. "pliki/lektor-start.mp3"
    komunikatKoniec: "Czas minął. Możesz grać dalej, ale prowadzący już wie.",
  },

  // ------------------------------------------------------------------
  //  SERWER POLICJI
  // ------------------------------------------------------------------
  policja: {
    nazwaSystemu: "SEP — System Ewidencji Postępowań",
    jednostka: "Komenda Powiatowa Policji w Piasecznie",
    tekstLogowania: "Dostęp wyłącznie dla funkcjonariuszy. Wszystkie logowania są rejestrowane.",
    bladLogowania: "Odmowa dostępu. Nieprawidłowe dane funkcjonariusza.",

    konta: [
      {
        // Dane z karty „Przydział sprawy” (w kopercie). Kolejność imienia i nazwiska bez znaczenia.
        imieINazwisko: "Imię Nazwisko",   // [PODMIEŃ na imię i nazwisko Twojej dziewczyny]
        numerSluzbowy: "1701",            // [numer z karty „Przydział sprawy”]
        stopien: "kom.",
        powitanie: "Witaj, komisarzu. Przydzielono Ci do ponownej analizy sprawę RSD-2408/24.",

        // Metryczka sprawy (na górze akt)
        metryka: [
          ["Sygnatura", "RSD-2408/24"],
          ["Zdarzenie", "Zgon Kacpra Bielskiego, 23.08.2024"],
          ["Miejsce", "Piaseczno, mieszkanie pokrzywdzonego"],
          ["Prowadzący", "asp. Robert Wolski"],
          ["Status", "UMORZONA 27.08.2024 — samobójstwo"],
        ],

        dokumenty: [
          {
            tytul: "Postanowienie o umorzeniu dochodzenia",
            sygnatura: "RSD-2408/24/11",
            data: "27.08.2024",
            tresc: `[TEKST JAK NA KARCIE 6 albo jej skrót.]

Uzasadnienie: list pożegnalny w kurtce, pismo potwierdzone przez matkę, rana na ręce leczonej wcześniej na SOR, brak śladów osób trzecich.

Sporządził: asp. Robert Wolski`,
          },
        ],

        // Galeria zdjęć z oględzin (duże powiększenia)
        galeria: [
          { obraz: "pliki/przyklad-zdjecie.svg", podpis: "Fot. 1 — szkło na podłodze [zdjęcie do podmiany]" },
          { obraz: "pliki/przyklad-zdjecie.svg", podpis: "Fot. 2 — kant szafki [zdjęcie do podmiany]" },
          { obraz: "pliki/przyklad-zdjecie.svg", podpis: "Fot. 3 — suszarka z kubkiem [zdjęcie do podmiany]" },
          { obraz: "pliki/przyklad-zdjecie.svg", podpis: "Fot. 4 — biurko, puste miejsce po dysku [zdjęcie do podmiany]" },
        ],

        // Dodatkowe zakładki z dokumentami
        zakladki: [
          {
            nazwa: "Dziennik dyżurnego",
            dokumenty: [
              {
                tytul: "Wpis do dziennika — telefon na komisariat",
                sygnatura: "DD-0822/14",
                data: "22.08.2024, 18:12",
                tresc: `[WPIS ROBOCZY — fakt do zatwierdzenia.]

Dzwoni mężczyzna, przedstawia się jako Kacper Bielski. Chce rozmawiać z prowadzącym sprawę złotego zegarka. Poinformowano, że sprawę prowadzi asp. R. Wolski, nieobecny. Zgłaszający poprosi o kontakt.

Kontakt zwrotny: brak adnotacji.`,
              },
            ],
          },
        ],

        // Foldery z hasłem. Kod do tego folderu jest TYLKO w czarnej teczce.
        foldery: [
          {
            nazwa: "Dowody dołączone po umorzeniu",
            opis: "Karta SD z kamery na statywie. Odczyt: 02.09.2024. Status: nieprzejrzane.",
            podpowiedzHasla: "Folder zabezpieczony kodem dowodu.",
            haslo: "SD-2221", // [kod wydrukowany w czarnej teczce]
            dokumenty: [
              {
                tytul: "RAW_LAST.mp4",
                sygnatura: "RSD-2408/24/D-14",
                data: "23.08.2024, 22:21",
                wideo: "pliki/RAW_LAST.mp4", // [wgraj film do strona/pliki/]
                tresc: "Materiał z karty SD kamery projektu. Obraz: podłoga. Nagranie urywa się po rozładowaniu baterii.",
              },
            ],
          },
        ],
      },
    ],

    // Wyszukiwarka osób. Karty 16 (skarga Piotra) i 19 (zegarek) są tylko tutaj.
    rejestr: [
      {
        klucze: ["Kacper Bielski", "Bielski", "Kacper"],
        tytul: "Kartoteka: Kacper Bielski",
        tresc: `Lat 21, Piaseczno. Niekarany. Zmarły 23.08.2024 (RSD-2408/24, umorzone).

[dalsze dane do napisania]`,
      },
      {
        klucze: ["Hubert Kamiński", "Kamiński", "Hubert"],
        tytul: "Kartoteka: Hubert Kamiński",
        tresc: `Lat 22, zam. Warszawa. Niekarany. Świadek w sprawie RSD-2408/24, przesłuchany 25.08.2024 przez asp. R. Wolskiego.`,
      },
      {
        klucze: ["Piotr"],
        tytul: "Kartoteka: Piotr [nazwisko]",
        tresc: `Sąsiad pokrzywdzonego. Niekarany.

**Skarga z czerwca 2024** na hałas z mieszkania K. Bielskiego. Przyjął: asp. R. Wolski.

[TEKST KARTY 16]`,
      },
      {
        klucze: ["Patryk"],
        tytul: "Kartoteka: Patryk [nazwisko]",
        tresc: `Detektyw (licencja).

**Zgłoszenie odnalezienia skradzionego zegarka, lipiec 2024.** Dotyczy kradzieży z 2019 r. Przyjął: asp. R. Wolski.

[TEKST KARTY 19]`,
      },
      {
        klucze: ["Amelka", "Amelia"],
        tytul: "Kartoteka: Amelia [nazwisko]",
        tresc: `Była partnerka pokrzywdzonego. Od 20.08.2024 hospitalizowana.

[dalsze dane do napisania]`,
      },
    ],
  },

  // ------------------------------------------------------------------
  //  WSKAZÓWKI (odsłaniane po kolei; ostatnia = rozwiązanie)
  // ------------------------------------------------------------------
  wskazowki: [
    {
      temat: "Jak zalogować się do serwera policji?",
      kroki: [
        "W kopercie jest karta z przydziałem sprawy.",
        { etykieta: "Rozwiązanie", tresc: "Imię i nazwisko oraz numer służbowy z karty „Przydział sprawy”." },
      ],
    },
    {
      temat: "Pytanie 1 — o co Hubert był zazdrosny?",
      kroki: [
        "Nie wszystko, co brzmi jak zazdrość o dziewczynę, nią jest.",
        "Porównaj, kto robił zadania w harmonogramie, z tym, kto jest podpisany na okładce.",
        { etykieta: "Rozwiązanie", tresc: "O projekt i uznanie za niego." },
      ],
    },
    {
      temat: "Pytanie 2 — skąd rana na dłoni?",
      kroki: [
        "Sprawdź datę na karcie z SOR.",
        "Kto wzywał karetkę 19.08 i co powiedział?",
        { etykieta: "Rozwiązanie", tresc: "Szkło ze szklanki rzuconej przez Amelkę 19.08." },
      ],
    },
    {
      temat: "Pytanie 3 — kto słyszał, co się działo?",
      kroki: [
        "Kto mieszka najbliżej?",
        { etykieta: "Rozwiązanie", tresc: "Piotr: kłótnię ok. 21:50, trzask drzwi ok. 22:00, potem ciszę." },
      ],
    },
    {
      temat: "Pytanie 4 — kto miał powód być złym na Kacpra?",
      kroki: [
        "Poszukaj też w wyszukiwarce na serwerze policji.",
        "Są cztery takie osoby. Wystarczą trzy.",
        { etykieta: "Rozwiązanie", tresc: "Hubert, Amelka, Piotr, Patryk." },
      ],
    },
    {
      temat: "Pytanie 5 — czego Kacper chciał?",
      kroki: [
        "List w kurtce nie jest jedyną kartką, którą Kacper napisał 22.08.",
        { etykieta: "Rozwiązanie", tresc: "Pogodzić się z Hubertem i wpisać go jako współautora." },
      ],
    },
    {
      temat: "Pytanie 6 — dlaczego policja uznała samobójstwo?",
      kroki: [
        "Przeczytaj uzasadnienie postanowienia o umorzeniu.",
        { etykieta: "Rozwiązanie", tresc: "List, pismo potwierdzone przez matkę, cięcie na ręce szytej na SOR, brak śladów osób trzecich." },
      ],
    },
  ],

  // ------------------------------------------------------------------
  //  6 PYTAŃ ŚLEDZTWA
  //  typ: "wybor" (jedna odpowiedź), "kilka" (zaznacz kilka), "tekst" (wpisz)
  //  falszyweTropy: zła odpowiedź -> komentarz zamiast zwykłego „To się nie zgadza”
  // ------------------------------------------------------------------
  pytania: [
    {
      pytanie: "O co Hubert był zazdrosny?",
      typ: "wybor",
      opcje: ["O dziewczynę Kacpra", "O projekt i uznanie za niego", "O pieniądze ze sprzedaży projektu", "O złoty zegarek", "O przyjaźń Kacpra z Amelką"],
      odpowiedzi: ["O projekt i uznanie za niego"],
      falszyweTropy: {
        "O dziewczynę Kacpra": "Tak to wygląda w wiadomościach. Ale czy na pewno chodzi o dziewczynę?",
      },
    },
    {
      pytanie: "Skąd wzięła się świeża rana na dłoni Kacpra?",
      typ: "wybor",
      opcje: ["Sam się okaleczył", "Amelka go zaatakowała", "Skaleczył się szkłem ze szklanki rzuconej przez Amelkę", "Zranił się przy pracy nad projektem", "Pobił się z Piotrem"],
      odpowiedzi: ["Skaleczył się szkłem ze szklanki rzuconej przez Amelkę"],
      falszyweTropy: {
        "Sam się okaleczył": "Tak uznała policja. Sprawdź, kto wzywał karetkę i co mówił.",
        "Amelka go zaatakowała": "Ostro. Ale przeczytaj jeszcze raz wiadomości z 19.08.",
      },
    },
    {
      pytanie: "Kto słyszał, co działo się u Kacpra tego wieczoru, i co usłyszał?",
      typ: "wybor",
      opcje: [
        "Piotr: kłótnię ok. 21:50, trzask drzwi ok. 22:00, potem ciszę",
        "Piotr: krzyk i upadek ok. 22:20",
        "Patryk: kłótnię przez otwarte okno",
        "Matka Kacpra: rozmowę telefoniczną z synem",
        "Nikt niczego nie słyszał",
      ],
      odpowiedzi: ["Piotr: kłótnię ok. 21:50, trzask drzwi ok. 22:00, potem ciszę"],
    },
    {
      pytanie: "Kto miał powód, żeby być złym na Kacpra? Zaznacz wszystkie osoby.",
      typ: "kilka",
      opcje: ["Hubert", "Amelka", "Piotr", "Patryk", "Matka Kacpra", "Robert Wolski"],
      odpowiedzi: ["Hubert", "Amelka", "Piotr", "Patryk"],
      minimum: 3, // wystarczy trafić 3 z 4, bez żadnej złej osoby
    },
    {
      pytanie: "Czego Kacper chciał w ostatnich dniach życia?",
      typ: "wybor",
      opcje: ["Umrzeć", "Pogodzić się z Hubertem i wpisać go jako współautora", "Sprzedać projekt", "Wrócić do Amelki", "Wyjechać z Piaseczna"],
      odpowiedzi: ["Pogodzić się z Hubertem i wpisać go jako współautora"],
      falszyweTropy: {
        "Umrzeć": "Tak wygląda list. Ale to nie jedyna kartka, którą Kacper napisał 22.08.",
      },
    },
    {
      pytanie: "Na jakiej podstawie policja uznała śmierć za samobójstwo?",
      typ: "wybor",
      opcje: [
        "List, pismo potwierdzone przez matkę, cięcie na ręce szytej na SOR, brak śladów osób trzecich",
        "Zeznanie Piotra, który słyszał upadek",
        "Nagranie z kamery sklepu",
        "Opinia psychiatry ze szpitala",
        "Przyznanie się świadka",
      ],
      odpowiedzi: ["List, pismo potwierdzone przez matkę, cięcie na ręce szytej na SOR, brak śladów osób trzecich"],
    },
  ],

  // ------------------------------------------------------------------
  //  WSKAZANIE WINNEGO (odblokowuje się po 6 dobrych odpowiedziach)
  // ------------------------------------------------------------------
  oskarzenie: {
    pytanie: "Kto odpowiada za śmierć Kacpra?",
    opcje: ["Hubert Kamiński", "Robert Wolski", "Piotr", "Amelka", "Patryk", "Matka Kacpra", "Nikt. To było samobójstwo."],
    komunikatBledu: "Akta mówią coś innego. Szukaj dalej.",
    // Tylko Robert prowadzi do czarnej teczki. Hubert to celowy fałszywy trop: ma być oczyszczony.
    falszyweTropy: {
      "Hubert Kamiński": "[DO NAPISANIA] Akta oczyszczają Huberta. Wyszedł przed 22:00 i nic go nie łączy z tym, co stało się później. Szukaj dalej.",
    },
    reakcje: [
      {
        odpowiedzi: ["Robert Wolski"],
        tytul: "Zawołaj prowadzącego",
        tresc: "Prowadzący ma dla Ciebie jeszcze jedną teczkę.",
      },
    ],
  },

  // ------------------------------------------------------------------
  //  KOD Z CZARNEJ TECZKI + OSTATNIE PYTANIE
  //  (ten sam kod otwiera folder na serwerze policji — wpisz go w obu miejscach)
  // ------------------------------------------------------------------
  koniec: {
    kod: "SD-2221",
    opisPola: "Kod dowodu z czarnej teczki",
    pytanie: "Kto był w mieszkaniu Kacpra o 22:21?",
    typ: "wybor",
    opcje: ["Hubert Kamiński", "Robert Wolski", "Piotr", "Amelka", "Patryk", "Nikt"],
    odpowiedzi: ["Hubert Kamiński"],
  },

  // ------------------------------------------------------------------
  //  FINAŁ
  // ------------------------------------------------------------------
  final: {
    tytul: "Sprawa zamknięta",
    tresc: `[TEKST FINAŁU DO NAPISANIA]

Hubert Kamiński wrócił do mieszkania o 22:18. Kacper zginął o 22:26. Nikt nie chciał tej śmierci, a jednak ktoś za nią odpowiada.`,
    audio: "",   // np. "pliki/lektor-final.mp3"
    wideo: "",
    obraz: "",
  },
};
