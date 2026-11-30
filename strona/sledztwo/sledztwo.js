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
  const odpowiedzi = mem.wez("odpowiedzi", {}); // co gracz wpisał poprawnie (do wyświetlenia)

  async function sprawdz(i, wartosc) {
    for (const zamek of D.pytania[i].zamki) {
      const w = await odszyfrujHaslem(zamek, wartosc);
      if (w) return w.token;
    }
    return null;
  }

  function rysujPytania() {
    const lista = document.getElementById("lista-pytan");
    const ileDobrze = D.pytania.filter((_, i) => tokeny[i]).length;
    document.getElementById("postep").style.width = (D.pytania.length ? (100 * ileDobrze) / D.pytania.length : 0) + "%";

    const elementy = [];
    for (let i = 0; i < D.pytania.length; i++) {
      const p = D.pytania[i];
      const rozwiazane = !!tokeny[i];
      if (G.pytaniaPoKolei && i > 0 && !tokeny[i - 1]) break;

      const naglowek = el("h3", {}, el("span", { class: "nr" }, i + 1 + "."), " ", p.pytanie);
      if (rozwiazane) {
        elementy.push(el("div", { class: "pytanie dobrze" }, naglowek, el("p", { class: "odp" }, "✔ " + (G.komunikatDobrze ? G.komunikatDobrze + " " : ""), el("strong", {}, odpowiedzi[i] || ""))));
        continue;
      }
      const pole = p.typ === "wybor"
        ? el("select", { required: "" }, el("option", { value: "" }, "— wybierz —"), p.opcje.map((o) => el("option", { value: o }, o)))
        : el("input", { required: "", autocomplete: "off", placeholder: p.podpowiedzFormatu || "Twoja odpowiedź" });
      const info = el("div", { class: "komunikat", role: "alert" });
      const przycisk = el("button", { type: "submit", class: "przycisk" }, "Sprawdź");
      const form = el("form", { class: "pytanie", onsubmit: async (e) => {
          e.preventDefault();
          przycisk.disabled = true;
          info.className = "komunikat";
          info.textContent = "Sprawdzam…";
          const token = await sprawdz(i, pole.value);
          przycisk.disabled = false;
          if (!token) {
            let komentarz = null;
            for (const pul of p.pulapki || []) {
              const w = await odszyfrujHaslem(pul, pole.value);
              if (w) { komentarz = w.komentarz; break; }
            }
            info.className = "komunikat blad";
            info.textContent = komentarz || G.komunikatBledu || "Niepoprawna odpowiedź.";
            form.classList.remove("trzes"); void form.offsetWidth; form.classList.add("trzes");
            return;
          }
          tokeny[i] = token;
          odpowiedzi[i] = pole.value;
          mem.zapisz("tokeny", tokeny);
          mem.zapisz("odpowiedzi", odpowiedzi);
          rysujPytania();
        } },
        naglowek,
        el("div", { class: "wiersz" }, pole, przycisk),
        info
      );
      elementy.push(form);
    }
    lista.replaceChildren(...elementy);
    rysujFinal(ileDobrze === D.pytania.length && D.pytania.length > 0);
  }

  // ---------------- finał
  async function rysujFinal(wszystko) {
    const box = document.getElementById("final");
    if (!wszystko) return box.replaceChildren();
    const klucz = await kluczZTokenow(D.pytania.map((_, i) => tokeny[i]));
    const f = await odszyfrujKluczem(D.final, klucz);
    if (!f) return box.replaceChildren(el("p", { class: "komunikat blad" }, "Nie udało się otworzyć finału. Wyczyść postęp i spróbuj ponownie."));
    const zawartosc = el("div", { class: "final-tresc ukryty" }, el("h2", {}, f.tytul || "Finał"), media(f), tekst(f.tresc));
    box.replaceChildren(
      el("div", { class: "final" },
        el("p", { class: "brawo" }, "Wszystkie odpowiedzi są poprawne. Sprawa rozwiązana!"),
        el("button", { class: "przycisk duzy", onclick: (e) => {
            e.currentTarget.remove();
            zawartosc.classList.remove("ukryty");
            const odtwarzacz = zawartosc.querySelector("audio, video");
            if (odtwarzacz) odtwarzacz.play().catch(() => {});
            zawartosc.scrollIntoView({ behavior: "smooth" });
          } }, "Odsłoń finał"),
        zawartosc
      )
    );
  }

  rysujPytania();

  document.getElementById("reset").addEventListener("click", () => {
    if (!confirm("Na pewno wyczyścić cały postęp (wskazówki i odpowiedzi)?")) return;
    ["wskazowki", "tokeny", "odpowiedzi"].forEach((k) => mem.usun(k));
    location.reload();
  });
})();
