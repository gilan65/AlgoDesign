// Le prove dell'interfaccia aprono contesti propri del browser solo con `conContesti` di `e2e/pagina.ts`, che li chiude
// alla fine anche quando la prova fallisce. Un contesto lasciato aperto restava vivo nel browser del processo per tutte
// le prove dopo: nel WebKit del Mac della CI le rallentava da 5 a 7 volte, fino al primo fallimento che riavviava il
// processo (una prova del corpus oltre i suoi 600 s, due corse su due).
//
// Che cosa NON guarda: le pagine aperte con `browser.newPage()`, che creano un contesto loro e si chiudono con la pagina
// (misurate a mano quando la regola è nata: 22 su 22 chiuse nella loro prova); una chiamata scritta in un commento o in una stringa
// conta come chiamata (oggi nessuna: un colpo falso si vede nel nome del file).
import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const cartella = fileURLToPath(new URL("../e2e/", import.meta.url));
const apertura = /\.newContext\(/g;

test("ogni contesto proprio di una prova si apre da `conContesti`, l'unico `newContext` delle prove", () => {
  const file = (readdirSync(cartella, { recursive: true }) as string[]).filter((f) => f.endsWith(".ts")).sort();
  const trovati = file.map((f) => ({ f: f.replaceAll("\\", "/"), n: (readFileSync(join(cartella, f), "utf8").match(apertura) ?? []).length })).filter((x) => x.n > 0);
  // Il denominatore: i file delle prove letti, con la casa dell'aiuto fra loro.
  expect(file.length).toBeGreaterThan(50);
  expect(file).toContain("pagina.ts");
  // Controllo positivo sull'occorrenza vera: l'aiuto stesso chiama `newContext` una volta.
  expect(trovati).toEqual([{ f: "pagina.ts", n: 1 }]);
});
