// =====================================================================
//  TREŚĆ GRY — jedyny plik, który trzeba edytować, żeby wstawić fabułę.
// =====================================================================
//
//  Wszystko poniżej to PRZYKŁADOWE dane zastępcze ("Sprawa przykładowa").
//  Podmień je na własną fabułę. Zasady:
//   - tekst wpisuj w cudzysłowach "..." albo `...` (ten drugi pozwala na wiele linii),
//   - pusta linia w tekście = nowy akapit, **pogrubienie** działa,
//   - obrazki / nagrania / PDF-y wrzucaj do folderu  strona/pliki/
//     i wpisuj ścieżkę np. "pliki/zdjecie.jpg",
//   - wielkość liter, polskie znaki, spacje i interpunkcja NIE mają znaczenia
//     przy hasłach i odpowiedziach ("Stodoła" = "stodola" = "STO-DO-ŁA").
//
//  Po zmianie tego pliku uruchom:  node zbuduj.js
//  (na Netlify / Vercel dzieje się to samo, automatycznie).
//  Skrypt zamienia hasła i odpowiedzi na zaszyfrowane dane w strona/dane.js,
//  więc gracz nie podejrzy ich w kodzie strony.
// =====================================================================

module.exports = {

  // ------------------------------------------------------------------
  //  STRONA STARTOWA I STRONA GRY
  // ------------------------------------------------------------------
  gra: {
    tytul: "Sprawa przykładowa",
    podtytul: "Gra kryminalna — strona śledztwa",
    wstep: `Witaj, detektywie. Wszystko, czego potrzebujesz, jest w kopercie.

Tutaj znajdziesz **wskazówki**, jeśli utkniesz, oraz formularz, w którym sprawdzisz swoje ustalenia. Gdy odpowiesz poprawnie na wszystkie pytania, poznasz finał sprawy.`,
    // true = kolejne pytanie pokazuje się dopiero po rozwiązaniu poprzedniego
    pytaniaPoKolei: true,
    komunikatBledu: "To się nie zgadza. Wróć do dokumentów.",
    komunikatDobrze: "Zgadza się!",
  },

  // ------------------------------------------------------------------
  //  FIKCYJNY SERWER POLICYJNY
  // ------------------------------------------------------------------
  policja: {
    nazwaSystemu: "SEP — System Ewidencji Postępowań",
    jednostka: "Komenda Powiatowa Policji w Brzozowie Wielkim",
    tekstLogowania: "Dostęp wyłącznie dla funkcjonariuszy. Wszystkie logowania są rejestrowane.",
    bladLogowania: "Odmowa dostępu. Nieprawidłowe dane funkcjonariusza.",

    // Konta, na które da się zalogować. Gracz wpisuje imię i nazwisko + numer służbowy.
    // Kolejność imienia i nazwiska nie ma znaczenia. Można dodać więcej kont,
    // każde z innymi aktami.
    konta: [
      {
        imieINazwisko: "Anna Nowak",
        numerSluzbowy: "4471-BW",
        stopien: "st. asp.",
        powitanie: "Witaj w systemie. Masz dostęp do akt sprawy RSD-118/24.",

        // Dokumenty widoczne od razu po zalogowaniu.
        // Pola (wszystkie opcjonalne poza tytulem): sygnatura, data, tresc,
        // obraz, audio, wideo, pdf
        dokumenty: [
          {
            tytul: "Notatka służbowa — zgłoszenie zaginięcia",
            sygnatura: "RSD-118/24/01",
            data: "12.03.2024",
            tresc: `W dniu 12.03.2024 o godz. 8:15 zgłosiła się Pani **Ewa Lis**, zgłaszając zaginięcie brata, Tomasza Lisa (lat 41).

Zaginiony był ostatnio widziany poprzedniego wieczoru w okolicy starej stodoły przy ul. Polnej.

To jest PRZYKŁADOWY tekst. Podmień go na własną fabułę w pliku tresc.js.`,
          },
          {
            tytul: "Dokumentacja fotograficzna miejsca zdarzenia",
            sygnatura: "RSD-118/24/02",
            data: "12.03.2024",
            obraz: "pliki/przyklad-zdjecie.svg",
            tresc: "Fot. 1 — teren przy ul. Polnej. Widoczne ślady opon.",
          },
        ],

        // Foldery zabezpieczone dodatkowym hasłem (hasło gracz znajdzie w dokumentach).
        foldery: [
          {
            nazwa: "Monitoring miejski",
            opis: "Nagrania z kamer — dostęp ograniczony.",
            podpowiedzHasla: "Hasło: nazwa obiektu, przy którym stoi kamera nr 3.",
            haslo: "latarnia",
            dokumenty: [
              {
                tytul: "Raport z przeglądu nagrań",
                sygnatura: "RSD-118/24/07",
                data: "14.03.2024",
                tresc: `Kamera nr 3 (latarnia przy rynku) zarejestrowała ciemne kombi o godz. **21:40**.

Numer rejestracyjny częściowo nieczytelny: BW 7…`,
              },
            ],
          },
        ],
      },
    ],

    // Rejestr osób / pojazdów: gracz wpisuje nazwisko, PESEL, numer rejestracyjny itp.
    // i dostaje kartotekę. Każdy wpis może mieć kilka "kluczy" do wyszukania.
    // Zostaw pustą listę [], jeśli nie chcesz wyszukiwarki.
    rejestr: [
      {
        klucze: ["Marek Wiśniewski", "Wiśniewski", "BW 7312K"],
        tytul: "Kartoteka: Marek Wiśniewski",
        tresc: `Ur. 03.05.1979. Właściciel pojazdu: ciemnozielone kombi, nr rej. BW 7312K.

Wcześniej notowany za wykroczenia drogowe.`,
      },
      {
        klucze: ["Ewa Lis", "Lis"],
        tytul: "Kartoteka: Ewa Lis",
        tresc: "Ur. 21.11.1985. Niekarana. Siostra zaginionego.",
      },
    ],
  },

  // ------------------------------------------------------------------
  //  WSKAZÓWKI (stopniowane — gracz odsłania je po kolei)
  // ------------------------------------------------------------------
  wskazowki: [
    {
      temat: "Jak zalogować się do serwera policji?",
      kroki: [
        "Poszukaj w dokumentach podpisu funkcjonariuszki prowadzącej sprawę.",
        "Numer służbowy stoi zwykle obok podpisu na notatkach służbowych.",
        { etykieta: "Rozwiązanie", tresc: "Anna Nowak, numer 4471-BW." },
      ],
    },
    {
      temat: "Hasło do folderu z monitoringiem",
      kroki: [
        "Na mapie z kamerami każda ma numer.",
        { etykieta: "Rozwiązanie", tresc: "Kamera nr 3 stoi przy latarni. Hasło: latarnia." },
      ],
    },
    {
      temat: "Kto jest sprawcą?",
      kroki: [
        "Monitoring pokazuje samochód. Do kogo należy?",
        "Sprawdź numer rejestracyjny w rejestrze na serwerze policji.",
        { etykieta: "Rozwiązanie", tresc: "Marek Wiśniewski." },
      ],
    },
  ],

  // ------------------------------------------------------------------
  //  PYTANIA ŚLEDZTWA
  //  typ: "tekst" (gracz wpisuje) albo "wybor" (gracz wybiera z listy)
  //  odpowiedzi: lista poprawnych wariantów (wystarczy jeden pasujący)
  //  falszyweTropy (opcjonalnie): zła odpowiedź -> komentarz, który gracz zobaczy,
  //    gdy da się złapać na fałszywy trop (zamiast zwykłego "To się nie zgadza")
  // ------------------------------------------------------------------
  pytania: [
    {
      pytanie: "Kto jest sprawcą?",
      typ: "wybor",
      opcje: ["Ewa Lis", "Marek Wiśniewski", "Jan Kowal", "Zofia Dąb"],
      odpowiedzi: ["Marek Wiśniewski"],
      falszyweTropy: {
        "Ewa Lis": "Siostra zgłosiła zaginięcie, ale sprawdź jej alibi w aktach. To nie ona.",
      },
    },
    {
      pytanie: "O której godzinie samochód sprawcy zarejestrowała kamera?",
      typ: "tekst",
      podpowiedzFormatu: "np. 18:05",
      odpowiedzi: ["21:40"],
    },
    {
      pytanie: "Gdzie ostatnio widziano zaginionego?",
      typ: "tekst",
      odpowiedzi: ["stodoła", "stara stodoła", "przy starej stodole", "ulica Polna", "Polna"],
    },
  ],

  // ------------------------------------------------------------------
  //  FINAŁ — odsłania się po poprawnych odpowiedziach na wszystkie pytania
  // ------------------------------------------------------------------
  final: {
    tytul: "Sprawa zamknięta",
    tresc: `Gratulacje, detektywie!

Marek Wiśniewski został zatrzymany w swoim domu. Tomasz Lis odnalazł się cały i zdrowy.

To jest PRZYKŁADOWY finał. Tu wstawisz zakończenie swojej historii.`,
    audio: "",   // np. "pliki/final.mp3"
    wideo: "",   // np. "pliki/final.mp4"
    obraz: "",   // np. "pliki/final.jpg"
  },
};
