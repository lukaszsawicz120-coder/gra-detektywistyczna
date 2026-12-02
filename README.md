# Gra detektywistyczna — strony WWW

Strony internetowe do fizycznej gry kryminalnej:

- **`strona/index.html`** — strona startowa gry,
- **`strona/policja/`** — fikcyjny serwer policyjny: logowanie (imię i nazwisko + numer służbowy), akta sprawy, foldery chronione hasłem, wyszukiwarka w rejestrze,
- **`strona/sledztwo/`** — stopniowane wskazówki, 6 pytań (lista wyboru / kilka odpowiedzi), wskazanie winnego, kod z czarnej teczki, ostatnie pytanie i finał,
- zegar gry (np. 2 h) startowany przyciskiem „Rozpocznij”, z karą minutową za złe odpowiedzi.

## Jak zmienić treść gry

Cała fabuła (nazwiska, hasła, dokumenty, pytania, odpowiedzi, wskazówki, finał) jest w **jednym pliku: `tresc.js`**.
Obrazki, nagrania i PDF-y wrzuca się do `strona/pliki/`.

Po zmianie `tresc.js` trzeba uruchomić `node zbuduj.js` — skrypt szyfruje hasła i odpowiedzi do pliku `strona/dane.js`.
Na Netlify i Vercel dzieje się to automatycznie przy każdej publikacji (ustawienia są w `netlify.toml` i `vercel.json`).

## Zabezpieczenia

Hasła i odpowiedzi nie są zapisane jawnym tekstem na stronie. Treści za logowaniem, w folderach i finał są zaszyfrowane (AES-GCM, klucz z hasła przez PBKDF2), a odblokowuje je dopiero poprawne hasło lub komplet poprawnych odpowiedzi. Wielkość liter, polskie znaki, spacje i interpunkcja nie mają znaczenia przy wpisywaniu.

## Podgląd na komputerze

```
node zbuduj.js
cd strona && python3 -m http.server 8000
```
i otwórz http://localhost:8000

## Publikacja za darmo

- **Netlify**: „Add new site” → „Import from GitHub” → wybierz to repozytorium (ustawienia wczytają się same).
- **Vercel**: „Add New Project” → wybierz to repozytorium (ustawienia wczytają się same).
