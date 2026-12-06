const podleId = id => document.getElementById(id);
const formular = podleId("pripad");
const vypoved = podleId("vypoved"), dukaz = podleId("dukaz");
const tlacitko = formular.querySelector("button");
const popisek = tlacitko.querySelector("span");
const vysledek = podleId("vysledek"), vyber = podleId("priklad");
const puvodni = { vypoved: vypoved.defaultValue, dukaz: dukaz.defaultValue };
const priklady = {
  odchod: puvodni,
  osoba: { ...puvodni, dukaz: puvodni.dukaz.replace("tohoto svědka", "neznámou osobu") },
  cas: { ...puvodni, vypoved: "Odešel jsem z knihovny v 18:20." }
};
let aktualni = null;

function zobraz(stav, nadpis, vysvetleni = "", otazka = "") {
  vysledek.dataset.stav = stav;
  podleId("verdikt").textContent = nadpis;
  podleId("vysvetleni").textContent = vysvetleni;
  podleId("vysvetleni").hidden = !vysvetleni;
  podleId("otazka").textContent = otazka;
  podleId("dotaz").hidden = !otazka;
  podleId("citace").replaceChildren();
}

function zvyrazni(nazev, text, citace) {
  if (typeof citace !== "string" || !citace.trim()) return;
  const zacatek = text.indexOf(citace);
  if (zacatek < 0) return;
  const blok = document.createElement("figure");
  const popis = document.createElement("figcaption");
  const veta = document.createElement("blockquote");
  const znacka = document.createElement("mark");
  popis.textContent = nazev;
  znacka.textContent = citace;
  veta.append(text.slice(0, zacatek), znacka, text.slice(zacatek + citace.length));
  blok.append(popis, veta);
  podleId("citace").append(blok);
}

function pracuje(ano) {
  tlacitko.disabled = ano;
  popisek.textContent = ano ? "Prověřuji výpověď…" : "Prověřit výpověď";
}

function zmena() {
  aktualni?.abort();
  aktualni = null;
  pracuje(false);
  for (const pole of [vypoved, dukaz]) pole.removeAttribute("aria-invalid");
  zobraz("pripraveno", "Čeká na prověření");
}

for (const pole of [vypoved, dukaz]) {
  pole.addEventListener("input", () => { vyber.value = ""; zmena(); });
}
vyber.addEventListener("change", () => {
  const priklad = priklady[vyber.value];
  if (priklad) {
    vypoved.value = priklad.vypoved;
    dukaz.value = priklad.dukaz;
  }
  zmena();
});
tlacitko.addEventListener("click", event => { if (event.detail > 1) event.preventDefault(); });

formular.addEventListener("submit", async event => {
  event.preventDefault();
  if (aktualni) return;
  const prazdne = [vypoved, dukaz].filter(pole => !pole.value.trim());
  if (prazdne.length) {
    prazdne.forEach(pole => pole.setAttribute("aria-invalid", "true"));
    zobraz("chyba", "Chybí podklady", "Vyplňte výpověď svědka i důkaz.");
    prazdne[0].focus();
    return;
  }

  const vstup = { vypoved: vypoved.value, dukaz: dukaz.value };
  const pozadavek = new AbortController();
  aktualni = pozadavek;
  pracuje(true);
  zobraz("ceka", "Probíhá porovnání podkladů");
  try {
    const odpoved = await fetch("/api/proverit", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vstup), signal: pozadavek.signal
    });
    const data = await odpoved.json();
    if (aktualni !== pozadavek) return;
    if (odpoved.ok) {
      zobraz("hotovo", data.verdikt, data.vysvetleni, data.otazka);
      zvyrazni("Výpověď svědka", vstup.vypoved, data.citaceVypoved);
      zvyrazni("Důkaz", vstup.dukaz, data.citaceDukaz);
    } else {
      zobraz("chyba", "Prověření se nezdařilo", data.chyba);
    }
    vysledek.scrollIntoView({ block: "nearest" });
  } catch {
    if (aktualni === pozadavek) zobraz("chyba", "Server neodpověděl", "Zkontrolujte, zda aplikace běží, a zkuste to znovu.");
  } finally {
    if (aktualni === pozadavek) { aktualni = null; pracuje(false); }
  }
});
