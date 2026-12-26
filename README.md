# SEP · KPP Piaseczno — strona do gry „Sprawa RSD-412/24”

Zwykła strona bez budowania: wszystko leży w folderze `strona/`.

- `strona/index.html`, `gra.js`, `styl.css` — 7 ekranów: logowanie Zosi, pulpit sprawy, akta uzupełniające (45. i 75. minuta), zgłoszenie sprawcy, logowanie na konto asp. Sadowskiego, notatka Sadowskiego, panel prowadzącego.
- `strona/sd-d86b0d5169/` — nagranie RAW, otwierane tylko kodem QR z karty E. Plik wideo wrzuć tam jako `nagranie.mp4`.

## Jak działa w grze
- Zegar „Do archiwum” (2 h) rusza przy pierwszym logowaniu Zosi. Stan gry zapisuje się w jej przeglądarce.
- 45. minuta: zeznanie uzupełniające Piotra. 75. minuta: telefon na komisariat i wpis o czarnej teczce; od tej chwili działa hasło Sadowskiego (6 cyfr w dowolnej kolejności). 3 złe hasła = blokada na 1 minutę.
- Panel prowadzącego: 5 szybkich stuknięć w tarczę w lewym górnym rogu (albo adres `#/prowadzacy`). Pauza, ±5 min, skok do 45./75. minuty, zdjęcie blokady, nowa gra, lista zgłoszeń.

Ustawienia (minuty, czas gry) są na górze pliku `strona/gra.js`. Hasła są zapisane tylko jako skróty SHA-256.
