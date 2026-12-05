// I tasti e i passi della dimensione di tutta l'interfaccia (`ui/zoom.ts`): Ctrl + col «+» della tastiera italiana, del
// tastierino e col «=» della tastiera americana; Ctrl − e Ctrl 0 anche del tastierino; sul Mac il solo tasto Comando;
// nella tastiera italiana Ctrl+Maiusc+0 («=») non fa nulla. I passi si fermano ai due capi.
//
// CHE COSA NON GUARDA: lo zoom vero della pagina (il guscio: la prova sull'eseguibile); i tasti con una finestra aperta
// (`e2e/dimensione.e2e.ts`).
import { expect, test } from "bun:test";
import { comandoDelloZoom, fattoreDelloZoom, PASSI_DELLO_ZOOM, passoVicino } from "./zoom";

const tasto = (key: string, code: string, altro: Partial<{ ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }> = {}) => ({ key, code, ctrlKey: true, metaKey: false, shiftKey: false, altKey: false, ...altro });

test("Ctrl +, Ctrl −, Ctrl 0 nelle tastiere italiana e americana e col tastierino", () => {
  // Italiana: il «+» ha il suo tasto (a destra della «è»), il «-» pure.
  expect(comandoDelloZoom(tasto("+", "BracketRight"), false)).toBe("ingrandisci");
  expect(comandoDelloZoom(tasto("-", "Slash"), false)).toBe("rimpicciolisci");
  expect(comandoDelloZoom(tasto("0", "Digit0"), false)).toBe("cento");
  // Americana: «=» senza Maiusc, «+» con Maiusc sullo stesso tasto; «_» è il «-» con Maiusc.
  expect(comandoDelloZoom(tasto("=", "Equal"), false)).toBe("ingrandisci");
  expect(comandoDelloZoom(tasto("+", "Equal", { shiftKey: true }), false)).toBe("ingrandisci");
  expect(comandoDelloZoom(tasto("-", "Minus"), false)).toBe("rimpicciolisci");
  expect(comandoDelloZoom(tasto("_", "Minus", { shiftKey: true }), false)).toBe("rimpicciolisci");
  // Il tastierino.
  expect(comandoDelloZoom(tasto("+", "NumpadAdd"), false)).toBe("ingrandisci");
  expect(comandoDelloZoom(tasto("-", "NumpadSubtract"), false)).toBe("rimpicciolisci");
  expect(comandoDelloZoom(tasto("0", "Numpad0"), false)).toBe("cento");
  // Italiana, Ctrl+Maiusc+0 scrive «=»: non è Ctrl +, e con Maiusc non è Ctrl 0.
  expect(comandoDelloZoom(tasto("=", "Digit0", { shiftKey: true }), false)).toBeNull();
});

test("senza Ctrl, con Alt, o sul Mac col solo Ctrl: nessun comando; sul Mac il tasto Comando", () => {
  expect(comandoDelloZoom(tasto("+", "BracketRight", { ctrlKey: false }), false)).toBeNull();
  expect(comandoDelloZoom(tasto("+", "BracketRight", { altKey: true }), false)).toBeNull();
  // Ctrl+Alt è AltGr nelle tastiere europee: scrive caratteri, non fa zoom.
  expect(comandoDelloZoom(tasto("0", "Digit0", { altKey: true }), false)).toBeNull();
  expect(comandoDelloZoom(tasto("+", "BracketRight"), true)).toBeNull();
  expect(comandoDelloZoom(tasto("+", "BracketRight", { ctrlKey: false, metaKey: true }), true)).toBe("ingrandisci");
  expect(comandoDelloZoom(tasto("0", "Digit0", { ctrlKey: false, metaKey: true }), true)).toBe("cento");
  // Altri tasti col Ctrl: nessun comando dello zoom.
  for (const [k, c] of [["s", "KeyS"], ["9", "Digit9"], ["1", "Digit1"]] as const) expect(comandoDelloZoom(tasto(k, c), false)).toBeNull();
});

test("i sei passi, i loro fattori e il passo vicino fermo ai due capi", () => {
  expect([...PASSI_DELLO_ZOOM].map(fattoreDelloZoom)).toEqual([1, 1.1, 1.25, 1.5, 1.75, 2]);
  expect(passoVicino("100", 1)).toBe("110");
  expect(passoVicino("110", 1)).toBe("125");
  expect(passoVicino("175", 1)).toBe("200");
  expect(passoVicino("200", 1)).toBe("200");
  expect(passoVicino("125", -1)).toBe("110");
  expect(passoVicino("100", -1)).toBe("100");
});
