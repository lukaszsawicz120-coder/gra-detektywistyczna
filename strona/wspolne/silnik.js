// Wspólne funkcje: szyfrowanie, zapamiętywanie postępu, wyświetlanie tekstu.
(function () {
  const D = window.DANE;

  function normalizuj(t) {
    return String(t)
      .toLowerCase()
      .replace(/ł/g, "l")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]/g, "");
  }

  const zB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  async function odszyfrujKluczem(blob, klucz) {
    try {
      const wynik = await crypto.subtle.decrypt({ name: "AES-GCM", iv: zB64(blob.i) }, klucz, zB64(blob.d));
      return JSON.parse(dec.decode(wynik));
    } catch (e) {
      return null; // złe hasło
    }
  }

  async function odszyfrujHaslem(blob, haslo) {
    const baza = await crypto.subtle.importKey("raw", enc.encode(normalizuj(haslo)), "PBKDF2", false, ["deriveKey"]);
    const klucz = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: zB64(blob.s), iterations: D.iteracje, hash: "SHA-256" },
      baza,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    return odszyfrujKluczem(blob, klucz);
  }

  async function sha256hex(s) {
    const h = await crypto.subtle.digest("SHA-256", enc.encode(s));
    return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function kluczZTokenow(tokeny) {
    const h = await crypto.subtle.digest("SHA-256", enc.encode(tokeny.join("|")));
    return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["decrypt"]);
  }

  function odkodujB64Json(s) {
    return JSON.parse(dec.decode(zB64(s)));
  }

  // Pamięć przeglądarki (może być niedostępna, np. w trybie prywatnym — wtedy po prostu nie pamiętamy)
  function pamiec(rodzaj) {
    return {
      wez(k, dom) {
        try {
          const v = window[rodzaj].getItem("gra:" + k);
          return v === null ? dom : JSON.parse(v);
        } catch (e) {
          return dom;
        }
      },
      zapisz(k, v) {
        try { window[rodzaj].setItem("gra:" + k, JSON.stringify(v)); } catch (e) {}
      },
      usun(k) {
        try { window[rodzaj].removeItem("gra:" + k); } catch (e) {}
      },
    };
  }

  // Budowanie elementów DOM
  function el(tag, atr, ...dzieci) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(atr || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "class") e.className = v;
      else e.setAttribute(k, v);
    }
    for (const d of dzieci.flat()) {
      if (d === null || d === undefined || d === false) continue;
      e.append(d instanceof Node ? d : document.createTextNode(String(d)));
    }
    return e;
  }

  // Tekst z akapitami i **pogrubieniem**
  function tekst(str) {
    const f = document.createDocumentFragment();
    String(str || "")
      .split(/\n\s*\n/)
      .forEach((akapit) => {
        if (!akapit.trim()) return;
        const p = el("p");
        akapit.trim().split("\n").forEach((linia, i) => {
          if (i) p.append(el("br"));
          linia.split("**").forEach((kawalek, j) => p.append(j % 2 ? el("strong", {}, kawalek) : document.createTextNode(kawalek)));
        });
        f.append(p);
      });
    return f;
  }

  // Ścieżki do plików: w tresc.js piszemy "pliki/x.jpg", strony leżą w podfolderach
  function sciezka(p) {
    if (!p) return "";
    if (/^(https?:)?\/\//.test(p) || p.startsWith("/")) return p;
    return (window.PREFIKS || "") + p;
  }

  // Obrazek / audio / wideo / pdf dla dokumentu
  function media(d) {
    const out = [];
    if (d.obraz) out.push(el("a", { href: sciezka(d.obraz), target: "_blank", class: "media-obraz" }, el("img", { src: sciezka(d.obraz), alt: d.tytul || "" })));
    if (d.audio) out.push(el("audio", { controls: "", src: sciezka(d.audio), class: "media-audio" }));
    if (d.wideo) out.push(el("video", { controls: "", src: sciezka(d.wideo), class: "media-wideo" }));
    if (d.pdf) out.push(el("p", {}, el("a", { href: sciezka(d.pdf), target: "_blank", class: "przycisk" }, "Otwórz dokument PDF")));
    return out;
  }

  window.Silnik = { normalizuj, odszyfrujHaslem, odszyfrujKluczem, sha256hex, kluczZTokenow, odkodujB64Json, pamiec, el, tekst, media, sciezka };
})();
