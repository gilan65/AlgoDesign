// La geometria col testo dei blocchi più grande (`geometriaColTesto`): la dimensione del carattere e l'altezza della riga
// moltiplicate, il resto della geometria uguale; col fattore 1 la geometria di partenza stessa (immagini, stampa e file
// la usano sempre).
//
// CHE COSA NON GUARDA: il disegno sullo schermo (`e2e/dimensione.e2e.ts`); stampa e immagini uguali byte per byte
// (`e2e/dimensione-invariati.e2e.ts`).
import { expect, test } from "bun:test";
import { geometriaColTesto, geometriaPredefinita } from "./tema";

test("×1,25 e ×1,5: il carattere e la riga moltiplicati, ogni altra misura uguale; ×1 la geometria di partenza", () => {
  expect(geometriaColTesto(1)).toBe(geometriaPredefinita);
  for (const [f, carattere, riga] of [
    [1.25, 18.75, 24],
    [1.5, 22.5, 29],
  ] as const) {
    const g = geometriaColTesto(f);
    expect([g.carattere, g.altezzaRiga]).toEqual([carattere, riga]);
    // Tutte le altre misure, chiave per chiave; il controllo positivo: le chiavi diverse sono proprio due.
    const diverse = Object.keys(geometriaPredefinita).filter((k) => g[k as keyof typeof g] !== geometriaPredefinita[k as keyof typeof g]);
    expect(diverse).toEqual(["carattere", "altezzaRiga"]);
  }
});
