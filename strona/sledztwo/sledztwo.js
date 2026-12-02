(function () {
  const { el, tekst, media, odszyfrujHaslem, odszyfrujKluczem, kluczZTokenow, odkodujB64Json, pamiec } = window.Silnik;
  const D = window.DANE;
  const G = D.gra;
  const mem = pamiec("localStorage");

  document.getElementById("tytul").textContent = G.tytul;
  document.getElementById("podtytul").textContent = G.podtytul || "";
  document.title = G.tytul + " — śledztwo";

  // ---------------- wskazówki
  const wskazowki = odkodujB64Json(D.wskazowki);
  const odsloniete = mem.wez("wskazowki", {}); // indeks tematu -> ile kroków odsłonięto

  function rysujWskazowki() {
    const lista = document.getElementById("lista-wskazowek");
    lista.replaceChildren(
      ...wskazowki.map((w, i) => {
        const ile = odsloniete[i] || 0;
        const kroki = w.kroki.map((k) => (typeof k === "string" ? { tresc: k } : k));
        const nastepny = kroki[ile];
        return el("details", { class: "temat", open: ile > 0 ? "" : null },
          el("summary", {}, w.temat),
          kroki.slice(0, ile).map((k, n) =>
            el("div", { class: "wskazowka" + (k.etykieta ? " rozwiazanie" : "") },
              el("span", { class: "etykieta" }, k.etykieta || "Wskazówka " + (n + 1)),
              tekst(k.tresc)
            )
          ),
          nastepny
            ? el("button", { class: "przycisk drugi", onclick: () => {
                odsloniete[i] = ile + 1;
                mem.zapisz("wskazowki", odsloniete);
                rysujWskazowki();
              } }, "Pokaż: " + (nastepny.etykieta || "Wskazówka " + (ile + 1)))
            : null
        );
      })
    );
  }
  rysujWskazowki();

  // ---------------- pytania
  const tokeny = mem.wez("tokeny", {}); // indeks pytania -> token (tylko po poprawnej odpowiedzi)
  const odpowiedzi = mem.wez("odpowiedzi", {}); // co gracz wybrał poprawnie (do wyświetlenia)
  const Z = window.Silnik.zegar;
  const { normalizuj } = window.Silnik;

  const trzes = (f) => { f.classList.remove("trzes"); void f.offsetWidth; f.classList.add("trzes"); };

  function dopiszKare(tekstBledu) {
    const min = Z.kara();
    return min ? tekstBledu + ` (−${min} min)` : tekstBledu;
  }

  // Formularz jednego pytania: wybor / kilka / tekst. naDobrze(token, wyswietlana)
  function formularzPytania(p, naglowek, naDobrze) {
    let pole, wartosc, wyswietl;
    if (p.typ === "kilka") {
      const pola = p.opcje.map((o) => el("input", { type: "checkbox", value: o }));
      pole = el("div", { class: "opcje-kilka" }, pola.map((c, n) => el("label", {}, c, p.opcje[n])));
      const zaznaczone = () => pola.filter((c) => c.checked).map((c) => c.value);
      wartosc = () => zaznaczone().map(normalizuj).sort().join("");
      wyswietl = () => zaznaczone().join(", ");
    } else if (p.typ === "wybor") {
      pole = el("select", { required: "" }, el("option", { value: "" }, "— wybierz —"), p.opcje.map((o) => el("option", { value: o }, o)));
      wartosc = wyswietl = () => pole.value;
    } else {
      pole = el("input", { required: "", autocomplete: "off", placeholder: p.podpowiedzFormatu || "Twoja odpowiedź" });
      wartosc = wyswietl = () => pole.value;
    }
    const info = el("div", { class: "komunikat", role: "alert" });
    const przycisk = el("button", { type: "submit", class: "przycisk" }, "Sprawdź");
    const form = el("form", { class: "pytanie", onsubmit: async (e) => {
        e.preventDefault();
        const v = wartosc();
        if (!v) { info.className = "komunikat blad"; info.textContent = "Najpierw coś zaznacz."; return; }
        przycisk.disabled = true;
        info.className = "komunikat";
        info.textContent = "Sprawdzam…";
        let token = null;
        for (const zamek of p.zamki) {
          const w = await odszyfrujHaslem(zamek, v);
          if (w) { token = w.token; break; }
        }
        przycisk.disabled = false;
        if (!token) {
          let komentarz = null;
          for (const pul of p.pulapki || []) {
            const w = await odszyfrujHaslem(pul, v);
            if (w) { komentarz = w.komentarz; break; }
          }
          info.className = "komunikat blad";
          info.textContent = dopiszKare(komentarz || G.komunikatBledu || "Niepoprawna odpowiedź.");
          trzes(form);
          return;
        }
        naDobrze(token, wyswietl());
      } },
      naglowek,
      p.typ === "kilka" ? [pole, przycisk] : el("div", { class: "wiersz" }, pole, przycisk),
      info
    );
    return form;
  }

  function rozwiazane(naglowek, odp) {
    return el("div", { class: "pytanie dobrze" }, naglowek,
      el("p", { class: "odp" }, "✔ " + (G.komunikatDobrze ? G.komunikatDobrze + " " : ""), el("strong", {}, odp || "")));
  }

  function rysujPytania() {
    const lista = document.getElementById("lista-pytan");
    const ileDobrze = D.pytania.filter((_, i) => tokeny[i]).length;
    document.getElementById("postep").style.width = (D.pytania.length ? (100 * ileDobrze) / D.pytania.length : 0) + "%";

    const elementy = [];
    for (let i = 0; i < D.pytania.length; i++) {
      const p = D.pytania[i];
      if (G.pytaniaPoKolei && i > 0 && !tokeny[i - 1]) break;
      const naglowek = el("h3", {}, el("span", { class: "nr" }, i + 1 + "."), " ", p.pytanie);
      if (tokeny[i]) { elementy.push(rozwiazane(naglowek, odpowiedzi[i])); continue; }
      elementy.push(formularzPytania(p, naglowek, (token, odp) => {
        tokeny[i] = token;
        odpowiedzi[i] = odp;
        mem.zapisz("tokeny", tokeny);
        mem.zapisz("odpowiedzi", odpowiedzi);
        rysujPytania();
      }));
    }
    lista.replaceChildren(...elementy);
    rysujDalej(ileDobrze === D.pytania.length && D.pytania.length > 0);
  }

  // ---------------- wskazanie winnego -> kod z teczki -> ostatnie pytanie -> finał
  async function rysujDalej(wszystkie) {
    const box = document.getElementById("final");
    if (!wszystkie) {
      if (D.oskarzenie) return box.replaceChildren(el("div", { class: "oskarzenie" },
        el("h3", {}, D.oskarzenie.pytanie),
        el("p", { class: "zablokowane" }, "Odblokuje się, gdy odpowiesz poprawnie na wszystkie pytania.")));
      return box.replaceChildren();
    }
    const czesci = [];

    // 1. wskazanie winnego
    if (D.oskarzenie) {
      const reakcja = mem.wez("reakcja", null);
      if (!reakcja) {
        const O = D.oskarzenie;
        const pole = el("select", { required: "" }, el("option", { value: "" }, "— wskaż —"), O.opcje.map((o) => el("option", { value: o }, o)));
        const info = el("div", { class: "komunikat", role: "alert" });
        const przycisk = el("button", { type: "submit", class: "przycisk" }, "Wskaż");
        const form = el("form", { class: "oskarzenie", onsubmit: async (e) => {
            e.preventDefault();
            przycisk.disabled = true;
            info.className = "komunikat"; info.textContent = "Sprawdzam…";
            let r = null;
            for (const blob of O.reakcje) { r = await odszyfrujHaslem(blob, pole.value); if (r) break; }
            przycisk.disabled = false;
            if (!r) {
              let komentarz = null;
              for (const pul of O.pulapki || []) {
                const w = await odszyfrujHaslem(pul, pole.value);
                if (w) { komentarz = w.komentarz; break; }
              }
              info.className = "komunikat blad";
              info.textContent = dopiszKare(komentarz || O.komunikatBledu || G.komunikatBledu);
              trzes(form);
              return;
            }
            mem.zapisz("reakcja", { ...r, wybor: pole.value });
            rysujDalej(true);
          } },
          el("h3", {}, O.pytanie),
          el("div", { class: "wiersz" }, pole, przycisk),
          info
        );
        return box.replaceChildren(form);
      }
      czesci.push(el("div", { class: "wezwanie" }, el("strong", {}, reakcja.tytul), tekst(reakcja.tresc)));
    }

    // 2. kod z czarnej teczki i ostatnie pytanie
    let tokenKonca = null;
    if (D.koniec) {
      const kod = mem.wez("kod", null);
      const odsl = kod ? await odszyfrujHaslem(D.koniec.zamek, kod) : null;
      if (!odsl) {
        const pole = el("input", { required: "", autocomplete: "off", placeholder: "kod" });
        const info = el("div", { class: "komunikat", role: "alert" });
        const przycisk = el("button", { type: "submit", class: "przycisk" }, "Otwórz");
        const form = el("form", { class: "pytanie", onsubmit: async (e) => {
            e.preventDefault();
            przycisk.disabled = true;
            info.className = "komunikat"; info.textContent = "Sprawdzam…";
            const w = await odszyfrujHaslem(D.koniec.zamek, pole.value);
            przycisk.disabled = false;
            if (!w) { info.className = "komunikat blad"; info.textContent = "Nieprawidłowy kod."; trzes(form); return; }
            mem.zapisz("kod", pole.value);
            rysujDalej(true);
          } },
          el("h3", {}, D.koniec.opisPola),
          el("div", { class: "wiersz" }, pole, przycisk),
          info
        );
        czesci.push(form);
        return box.replaceChildren(...czesci);
      }
      tokenKonca = mem.wez("tokenKonca", null);
      const naglowek = el("h3", {}, el("span", { class: "nr" }, "★"), " ", odsl.pytanie.pytanie);
      if (!tokenKonca) {
        czesci.push(formularzPytania(odsl.pytanie, naglowek, (token, odp) => {
          mem.zapisz("tokenKonca", token);
          mem.zapisz("odpKonca", odp);
          Z.stop();
          rysujDalej(true);
        }));
        return box.replaceChildren(...czesci);
      }
      czesci.push(rozwiazane(naglowek, mem.wez("odpKonca", "")));
    }

    // 3. finał
    const lista = D.pytania.map((_, i) => tokeny[i]);
    if (D.koniec) lista.push(tokenKonca);
    const f = await odszyfrujKluczem(D.final, await kluczZTokenow(lista));
    if (!f) {
      czesci.push(el("p", { class: "komunikat blad" }, "Nie udało się otworzyć finału. Wyczyść postęp i spróbuj ponownie."));
      return box.replaceChildren(...czesci);
    }
    Z.stop();
    const zawartosc = el("div", { class: "final-tresc ukryty" }, el("h2", {}, f.tytul || "Finał"), media(f), tekst(f.tresc));
    czesci.push(el("div", { class: "final" },
      el("p", { class: "brawo" }, "Sprawa rozwiązana."),
      el("button", { class: "przycisk duzy", onclick: (e) => {
          e.currentTarget.remove();
          zawartosc.classList.remove("ukryty");
          const odtwarzacz = zawartosc.querySelector("audio, video");
          if (odtwarzacz) odtwarzacz.play().catch(() => {});
          zawartosc.scrollIntoView({ behavior: "smooth" });
        } }, "Odsłoń finał"),
      zawartosc
    ));
    box.replaceChildren(...czesci);
  }

  if (D.zegar && !Z.wystartowal()) {
    document.getElementById("pytania").prepend(
      el("p", { class: "podpowiedz-start" }, "Zegar jeszcze nie ruszył. ", el("a", { href: "../" }, "Wróć na stronę startową i naciśnij „Rozpocznij”."))
    );
  }

  rysujPytania();

  document.getElementById("reset").addEventListener("click", () => {
    if (!confirm("Na pewno wyczyścić cały postęp (wskazówki, odpowiedzi i zegar)?")) return;
    ["wskazowki", "tokeny", "odpowiedzi", "reakcja", "kod", "tokenKonca", "odpKonca"].forEach((k) => mem.usun(k));
    Z.reset();
    location.reload();
  });
})();
