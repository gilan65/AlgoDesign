// Un trascinamento che parte da ciò che non si seleziona non comincia una selezione altrove
// (`niente-selezione-dal-trascinamento.ts`): la decisione, sotto happy-dom.
//
// CHE COSA NON GUARDA: la selezione vera, che fa il motore (Chromium da lì non la comincia; il WebKit sì, e si guarda
// nell'app vera), e il foglio di stile che dice che cosa non si seleziona (`ripieghi-del-css.test.ts`).
import { afterEach, expect, test } from "bun:test";
import { nienteSelezioneDalTrascinamento } from "./niente-selezione-dal-trascinamento";

let togli: (() => void) | undefined;
afterEach(() => {
  togli?.();
  document.body.replaceChildren();
});

/** Premuto il mouse su `da`, una selezione che comincia su `testo`: fermata? */
function fermata(da: Element, testo: Element): boolean {
  da.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  return !testo.dispatchEvent(new Event("selectstart", { bubbles: true, cancelable: true }));
}

test("partendo da un punto che non si seleziona la selezione altrove non comincia; da un testo sì, e dopo il rilascio anche", () => {
  const [maniglia, testo] = [document.createElement("span"), document.createElement("p")];
  maniglia.style.setProperty("user-select", "none");
  maniglia.style.setProperty("-webkit-user-select", "none");
  document.body.append(maniglia, testo);
  // Il controllo: senza la regola nessuno la ferma.
  expect(fermata(maniglia, testo)).toBe(false);
  togli = nienteSelezioneDalTrascinamento();
  expect(fermata(maniglia, testo)).toBe(true);
  expect(fermata(testo, testo)).toBe(false);
  // Lasciato il mouse, una selezione coi tasti (Ctrl+A) comincia.
  fermata(maniglia, testo);
  maniglia.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
  expect(testo.dispatchEvent(new Event("selectstart", { bubbles: true, cancelable: true }))).toBe(true);
});
