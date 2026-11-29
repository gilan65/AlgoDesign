// L'elenco degli spec a tempo (`prove-a-tempo.ts`) coincide con gli spec che importano la soglia da `e2e/risposta.ts`, e
// il confronto vede i due versi: uno dichiarato e senza la soglia, uno con la soglia e non dichiarato.
//
// CHE COSA NON GUARDA: una soglia scritta a mano in uno spec senza importarla (la si importa: la regola dei tempi è una).
import { expect, test } from "bun:test";
import { join } from "node:path";
import { differenzeDegliSpecATempo, specATempo, specCheImportanoLaSoglia } from "./prove-a-tempo";

const e2e = join(import.meta.dir, "..", "e2e");

test("gli spec a tempo dichiarati sono tutti e soli quelli che importano la soglia", () => {
  const trovati = specCheImportanoLaSoglia(e2e);
  console.log(`spec a tempo: ${trovati.length} con la soglia, ${specATempo.length} dichiarati`);
  expect(trovati.length).toBeGreaterThan(0);
  expect(differenzeDegliSpecATempo(specATempo, trovati)).toEqual([]);
});

test("il confronto vede uno spec dichiarato senza la soglia e uno con la soglia non dichiarato", () => {
  expect(differenzeDegliSpecATempo(["a.e2e.ts", "b.e2e.ts"], ["a.e2e.ts", "c.e2e.ts"])).toEqual(["dichiarato e senza la soglia b.e2e.ts", "con la soglia e non dichiarato c.e2e.ts"]);
  // Sul disco vero: togliere uno spec dall'elenco lo fa comparire.
  expect(differenzeDegliSpecATempo(specATempo.slice(1), specCheImportanoLaSoglia(e2e))).toEqual([`con la soglia e non dichiarato ${specATempo[0]}`]);
});
