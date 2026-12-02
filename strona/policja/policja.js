(function () {
  const { el, tekst, media, odszyfrujHaslem, sha256hex, normalizuj, pamiec } = window.Silnik;
  const P = window.DANE.policja;
  const sesja = pamiec("sessionStorage");
  const app = document.getElementById("aplikacja");

  document.getElementById("nazwa-systemu").textContent = P.nazwaSystemu;
  document.getElementById("jednostka").textContent = P.jednostka;
  document.title = P.nazwaSystemu || "Serwer policyjny";

  let konto = null; // odszyfrowana zawartość konta
  const otwarteFoldery = {}; // indeks -> dokumenty

  // ---------------- logowanie
  async function sprobujZalogowac(imie, numer) {
    for (const blob of P.konta) {
      const wynik = await odszyfrujHaslem(blob, imie + "|" + numer);
      if (wynik) return wynik;
    }
    return null;
  }

  function ekranLogowania(komunikat) {
    document.getElementById("uzytkownik").replaceChildren();
    const imie = el("input", { id: "imie", autocomplete: "off", required: "", placeholder: "np. Jan Kowalski" });
    const numer = el("input", { id: "numer", autocomplete: "off", required: "", placeholder: "np. 1234" });
    const info = el("div", { class: "komunikat blad", role: "alert" }, komunikat || "");
    const przycisk = el("button", { type: "submit", class: "przycisk" }, "Zaloguj");
    const form = el(
      "form",
      { class: "logowanie panel", onsubmit: async (e) => {
          e.preventDefault();
          przycisk.disabled = true;
          info.className = "komunikat";
          info.textContent = "Weryfikacja danych…";
          const wynik = await sprobujZalogowac(imie.value, numer.value);
          przycisk.disabled = false;
          if (!wynik) {
            info.className = "komunikat blad";
            info.textContent = P.bladLogowania;
            form.classList.remove("trzes");
            void form.offsetWidth;
            form.classList.add("trzes");
            return;
          }
          sesja.zapisz("login", [imie.value, numer.value]);
          konto = wynik;
          panelGlowny("akta");
        } },
      el("h1", {}, "Logowanie funkcjonariusza"),
      el("p", { class: "maly" }, P.tekstLogowania),
      el("label", { for: "imie" }, "Imię i nazwisko"),
      imie,
      el("label", { for: "numer" }, "Numer służbowy"),
      numer,
      przycisk,
      info
    );
    app.replaceChildren(form);
    imie.focus();
  }

  function wyloguj() {
    sesja.usun("login");
    sesja.usun("foldery");
    konto = null;
    for (const k in otwarteFoldery) delete otwarteFoldery[k];
    ekranLogowania();
  }

  // ---------------- panel po zalogowaniu
  function panelGlowny(zakladka, argument) {
    document.getElementById("uzytkownik").replaceChildren(
      el("span", {}, [konto.stopien, konto.imieINazwisko].filter(Boolean).join(" ")),
      el("button", { class: "przycisk maly", onclick: wyloguj }, "Wyloguj")
    );
    const zakladki = [
      ["akta", "Akta sprawy"],
      konto.galeria.length ? ["galeria", "Galeria z oględzin"] : null,
      ...konto.zakladki.map((z, i) => ["zakladka-" + i, z.nazwa]),
      P.maRejestr ? ["rejestr", "Wyszukiwarka osób"] : null,
      konto.foldery.length ? ["foldery", "Zabezpieczone foldery"] : null,
    ].filter(Boolean);

    const nav = el("nav", { class: "menu" },
      zakladki.map(([id, nazwa]) =>
        el("button", { class: "zakladka" + (id === zakladka ? " aktywna" : ""), onclick: () => panelGlowny(id) }, nazwa)
      )
    );

    let tresc;
    if (zakladka === "akta") {
      tresc = widokListy("Akta sprawy", konto.dokumenty, konto.powitanie);
      tresc.splice(3, 0, widokMetryki());
    }
    else if (zakladka === "galeria") tresc = widokGalerii();
    else if (zakladka.startsWith("zakladka-")) {
      const z = konto.zakladki[Number(zakladka.slice(9))];
      tresc = widokListy(z.nazwa, z.dokumenty, null, { powrot: () => panelGlowny(zakladka) });
    }
    else if (zakladka === "foldery") tresc = widokFolderow();
    else if (zakladka === "folder") tresc = widokFolderu(argument);
    else if (zakladka === "rejestr") tresc = widokRejestru();
    else if (zakladka === "dokument") tresc = widokDokumentu(argument.dok, argument.wroc);

    app.replaceChildren(el("div", { class: "uklad" }, nav, el("section", { class: "tresc" }, tresc)));
    window.scrollTo(0, 0);
  }

  function widokMetryki() {
    if (!konto.metryka.length) return null;
    return el("dl", { class: "metryka" },
      konto.metryka.flatMap(([k, v]) => [el("dt", {}, k), el("dd", { class: /status/i.test(k) ? "status" : null }, v)])
    );
  }

  function widokGalerii() {
    const powieksz = (g) => {
      const lupa = el("div", { class: "lupa", onclick: () => lupa.remove() },
        el("img", { src: window.Silnik.sciezka(g.obraz), alt: g.podpis || "" }),
        el("p", {}, g.podpis || "")
      );
      document.body.append(lupa);
    };
    return [
      el("h1", {}, "Galeria z oględzin"),
      el("p", { class: "maly" }, "Kliknij zdjęcie, aby je powiększyć."),
      el("div", { class: "galeria" },
        konto.galeria.map((g) =>
          el("figure", {},
            el("img", { src: window.Silnik.sciezka(g.obraz), alt: g.podpis || "", tabindex: "0", onclick: () => powieksz(g), onkeydown: (e) => e.key === "Enter" && powieksz(g) }),
            el("figcaption", {}, g.podpis || "")
          )
        )
      ),
    ];
  }

  function widokListy(naglowek, dokumenty, wstep, opcje) {
    const { wstecz, powrot } = opcje || {};
    return [
      wstecz ? el("button", { class: "wstecz", onclick: wstecz }, "← Wróć") : null,
      el("h1", {}, naglowek),
      wstep ? el("div", { class: "powitanie" }, tekst(wstep)) : null,
      dokumenty.length
        ? el("table", { class: "lista" },
            el("thead", {}, el("tr", {}, el("th", {}, "Sygnatura"), el("th", {}, "Dokument"), el("th", {}, "Data"))),
            el("tbody", {},
              dokumenty.map((d) =>
                el("tr", { tabindex: "0", onclick: () => panelGlowny("dokument", { dok: d, wroc: () => (powrot ? powrot() : panelGlowny("akta")) }),
                    onkeydown: (e) => e.key === "Enter" && e.currentTarget.click() },
                  el("td", { class: "mono" }, d.sygnatura || "—"),
                  el("td", {}, d.tytul),
                  el("td", { class: "mono" }, d.data || "")
                )
              )
            )
          )
        : el("p", { class: "maly" }, "Brak dokumentów."),
    ];
  }

  function widokDokumentu(d, wroc) {
    return [
      el("button", { class: "wstecz", onclick: wroc }, "← Wróć do listy"),
      el("article", { class: "dokument" },
        el("div", { class: "dok-naglowek" },
          el("span", { class: "mono" }, d.sygnatura || ""),
          el("span", { class: "mono" }, d.data || "")
        ),
        el("h2", {}, d.tytul),
        media(d),
        el("div", { class: "dok-tresc" }, tekst(d.tresc))
      ),
    ];
  }

  function widokFolderow() {
    if (!konto.foldery.length) return [el("h1", {}, "Zabezpieczone foldery"), el("p", { class: "maly" }, "Brak folderów.")];
    return [
      el("h1", {}, "Zabezpieczone foldery"),
      el("div", { class: "foldery" },
        konto.foldery.map((f, i) =>
          el("button", { class: "folder" + (otwarteFoldery[i] ? " otwarty" : ""), onclick: () => panelGlowny("folder", i) },
            el("span", { class: "ikona", "aria-hidden": "true" }, otwarteFoldery[i] ? "📂" : "🔒"),
            el("strong", {}, f.nazwa),
            el("span", { class: "maly" }, f.opis)
          )
        )
      ),
    ];
  }

  function widokFolderu(i) {
    const f = konto.foldery[i];
    const wroc = () => panelGlowny("folder", i);
    if (otwarteFoldery[i]) return widokListy(f.nazwa, otwarteFoldery[i], f.opis, { wstecz: () => panelGlowny("foldery"), powrot: wroc });

    const haslo = el("input", { id: "haslo", type: "password", autocomplete: "off", required: "" });
    const info = el("div", { class: "komunikat", role: "alert" });
    const przycisk = el("button", { type: "submit", class: "przycisk" }, "Odblokuj");
    const form = el("form", { class: "panel waski", onsubmit: async (e) => {
        e.preventDefault();
        przycisk.disabled = true;
        info.className = "komunikat";
        info.textContent = "Sprawdzanie…";
        const wynik = await odszyfrujHaslem(f.zamek, haslo.value);
        przycisk.disabled = false;
        if (!wynik) {
          info.className = "komunikat blad";
          info.textContent = "Nieprawidłowe hasło.";
          form.classList.remove("trzes"); void form.offsetWidth; form.classList.add("trzes");
          return;
        }
        otwarteFoldery[i] = wynik.dokumenty;
        const zapamietane = sesja.wez("foldery", {});
        zapamietane[i] = haslo.value;
        sesja.zapisz("foldery", zapamietane);
        wroc();
      } },
      el("h2", {}, "🔒 " + f.nazwa),
      el("p", { class: "maly" }, "Folder zabezpieczony. Podaj hasło dostępu."),
      f.podpowiedzHasla ? el("p", { class: "podpowiedz" }, f.podpowiedzHasla) : null,
      el("label", { for: "haslo" }, "Hasło"),
      haslo,
      przycisk,
      info
    );
    setTimeout(() => haslo.focus(), 0);
    return [el("button", { class: "wstecz", onclick: () => panelGlowny("foldery") }, "← Wróć"), form];
  }

  function widokRejestru() {
    const pole = el("input", { id: "szukaj", autocomplete: "off", required: "", placeholder: "nazwisko, PESEL, nr rejestracyjny…" });
    const wyniki = el("div", { class: "wyniki" });
    const przycisk = el("button", { type: "submit", class: "przycisk" }, "Szukaj");
    const form = el("form", { class: "szukajka", onsubmit: async (e) => {
        e.preventDefault();
        przycisk.disabled = true;
        wyniki.replaceChildren(el("p", { class: "maly" }, "Przeszukiwanie bazy…"));
        const h = await sha256hex(P.sol + "|" + normalizuj(pole.value));
        const blob = P.rejestr[h];
        const wpis = blob ? await odszyfrujHaslem(blob, pole.value) : null;
        przycisk.disabled = false;
        if (!wpis) {
          wyniki.replaceChildren(el("p", { class: "komunikat blad" }, "Brak wyników dla: „" + pole.value + "”."));
          return;
        }
        wyniki.replaceChildren(
          el("article", { class: "dokument" }, el("h2", {}, wpis.tytul), media(wpis), el("div", { class: "dok-tresc" }, tekst(wpis.tresc)))
        );
      } },
      el("label", { for: "szukaj" }, "Wyszukaj w rejestrze"),
      el("div", { class: "wiersz" }, pole, przycisk)
    );
    setTimeout(() => pole.focus(), 0);
    return [el("h1", {}, "Rejestr / wyszukiwarka"), form, wyniki];
  }

  // ---------------- start: przywróć sesję po odświeżeniu strony
  (async function start() {
    const zapis = sesja.wez("login", null);
    if (zapis) {
      app.replaceChildren(el("p", { class: "komunikat" }, "Przywracanie sesji…"));
      konto = await sprobujZalogowac(zapis[0], zapis[1]);
      if (konto) {
        const f = sesja.wez("foldery", {});
        for (const [i, haslo] of Object.entries(f)) {
          const w = konto.foldery[i] && (await odszyfrujHaslem(konto.foldery[i].zamek, haslo));
          if (w) otwarteFoldery[i] = w.dokumenty;
        }
        return panelGlowny("akta");
      }
    }
    ekranLogowania();
  })();
})();
