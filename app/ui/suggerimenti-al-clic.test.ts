// Il ritiro dei suggerimenti (`suggerimenti-al-clic.ts`): premuto un pulsante o una voce di menu, il suo `title` è vuoto
// finché il puntatore del mouse non si muove fuori, poi torna; se intanto cambia torna il testo nuovo, se sparisce non torna.
// Un pulsante spento, una cella e un'etichetta tengono il loro. Controllo positivo: senza l'ascoltatore resta com'era.
//
// CHE COSA NON GUARDA: il suggerimento disegnato, che è una finestra del motore fuori dalla pagina (si guarda in
// fotografia nella finestra vera); i pulsanti veri dell'app (`e2e/barra.e2e.ts`, `e2e/stampa.e2e.ts`).
import { afterEach, expect, test } from "bun:test";
import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import { ritiraNelMotore, suggerimentiAlClic } from "./suggerimenti-al-clic";

let togli: (() => void) | null = null;
afterEach(() => {
  togli?.();
  togli = null;
  document.body.innerHTML = "";
});

const el = (id: string) => document.getElementById(id)!;
const titolo = (id: string) => el(id).getAttribute("title");
const manda = (tipo: string, su: Element, x: number) => su.dispatchEvent(new PointerEvent(tipo, { bubbles: true, clientX: x, clientY: 10 }));
/** Una pressione a 5 pixel dal bordo sinistro: i pulsanti della pagina di prova vanno da 0 a 100 (happy-dom non impagina). */
const premi = (id: string) => manda("pointerdown", el(id), 5);
const DENTRO = 60;
const FUORI = 200;
const unGiro = () => new Promise((r) => setTimeout(r, 0));

function pagina(): void {
  document.body.innerHTML = `
    <button id="apre" type="button" title="Apre il menu"><span id="icona">x</span><span id="testo">apre</span></button>
    <div id="voce" role="menuitem" title="Fa una cosa">voce</div>
    <button id="spento" type="button" aria-disabled="true" title="Perché è spento">no</button>
    <table><tbody><tr><td id="cella" title="Il testo intero">Il te…</td></tr></tbody></table>
    <div id="riga" title="La riga"><button id="senza" type="button">senza</button></div>
    <p id="altrove">altrove</p>`;
  for (const e of document.querySelectorAll("button, [role=menuitem]")) e.getBoundingClientRect = () => new DOMRect(0, 0, 100, 20);
}

test("senza l'ascoltatore il suggerimento resta com'era (il controllo positivo)", () => {
  pagina();
  premi("apre");
  expect(titolo("apre")).toBe("Apre il menu");
});

test("premuto, anche dalla sua icona, il pulsante non ha più il suggerimento; muovendosi sul pulsante resta ritirato, fuori torna", () => {
  pagina();
  togli = suggerimentiAlClic();
  premi("icona");
  expect(titolo("apre")).toBe("");
  manda("pointermove", el("testo"), DENTRO);
  expect(titolo("apre")).toBe("");
  premi("testo");
  expect(titolo("apre")).toBe("");
  manda("pointermove", el("altrove"), FUORI);
  expect(titolo("apre")).toBe("Apre il menu");
});

test("a puntatore del mouse fermo non torna, qualunque cosa la pagina gli metta sotto: un menu che copre il pulsante, il pulsante che si sposta", () => {
  pagina();
  togli = suggerimentiAlClic();
  premi("apre");
  for (const tipo of ["pointerout", "pointerover", "pointermove"]) manda(tipo, el("altrove"), 5);
  expect(titolo("apre")).toBe("");
  el("apre").getBoundingClientRect = () => new DOMRect(0, 300, 100, 20);
  manda("pointermove", el("altrove"), 5);
  expect(titolo("apre")).toBe("");
  // Il controllo positivo: mosso di un pixel, ora che il pulsante non è più lì sotto, torna.
  manda("pointermove", el("altrove"), 6);
  expect(titolo("apre")).toBe("Apre il menu");
});

test("la voce di un menu come un pulsante; premuto un altro, il primo riprende il suo", () => {
  pagina();
  togli = suggerimentiAlClic();
  premi("voce");
  expect([titolo("voce"), titolo("apre")]).toEqual(["", "Apre il menu"]);
  premi("apre");
  expect([titolo("voce"), titolo("apre")]).toEqual(["Fa una cosa", ""]);
});

test("un pulsante spento, una cella e l'elemento che contiene il pulsante tengono il loro", () => {
  pagina();
  togli = suggerimentiAlClic();
  for (const id of ["spento", "cella", "senza"]) premi(id);
  expect([titolo("spento"), titolo("cella"), titolo("riga"), titolo("senza")]).toEqual(["Perché è spento", "Il testo intero", "La riga", null]);
});

test("cambiato mentre è ritirato resta ritirato e torna il testo nuovo; tolto, non torna", async () => {
  pagina();
  togli = suggerimentiAlClic();
  premi("apre");
  el("apre").setAttribute("title", "Chiude il menu");
  await unGiro();
  expect(titolo("apre")).toBe("");
  manda("pointermove", el("altrove"), FUORI);
  expect(titolo("apre")).toBe("Chiude il menu");

  // Nello stesso giro, prima che l'osservatore lo riceva.
  premi("apre");
  el("apre").setAttribute("title", "Apre di nuovo");
  manda("pointermove", el("altrove"), FUORI);
  expect(titolo("apre")).toBe("Apre di nuovo");

  premi("apre");
  el("apre").removeAttribute("title");
  await unGiro();
  manda("pointermove", el("altrove"), FUORI);
  expect(titolo("apre")).toBeNull();
});

test("il motore toglie il suggerimento a ogni ritiro, e solo allora; nel guscio lo si chiede sul solo Mac", async () => {
  pagina();
  let tolti = 0;
  togli = suggerimentiAlClic(document, () => tolti++);
  for (const id of ["spento", "cella", "senza"]) premi(id);
  expect(tolti).toBe(0);
  premi("apre");
  premi("icona");
  expect(tolti).toBe(1);
  premi("voce");
  expect(tolti).toBe(2);

  const chiesti: string[] = [];
  mockIPC((comando) => void chiesti.push(comando));
  try {
    await ritiraNelMotore(false);
    expect(chiesti).toEqual([]);
    await ritiraNelMotore(true);
    expect(chiesti).toEqual(["ritira_il_suggerimento"]);
  } finally {
    clearMocks();
  }
});

test("un pulsante sparito non trattiene il prossimo", () => {
  pagina();
  togli = suggerimentiAlClic();
  premi("apre");
  el("apre").remove();
  premi("voce");
  expect(titolo("voce")).toBe("");
  manda("pointermove", el("altrove"), FUORI);
  expect(titolo("voce")).toBe("Fa una cosa");
});

test("tolto l'ascoltatore, il suggerimento ritirato torna e una pressione non ritira più nulla", () => {
  pagina();
  suggerimentiAlClic()();
  premi("apre");
  expect(titolo("apre")).toBe("Apre il menu");
  const via = suggerimentiAlClic();
  premi("apre");
  via();
  expect(titolo("apre")).toBe("Apre il menu");
});
