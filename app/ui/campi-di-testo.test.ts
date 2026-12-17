// Ogni campo di testo dell'interfaccia spegne la correzione automatica del sistema (`spellCheck={false}`), salvo quelli
// dove si scrive in italiano o in inglese. Sul Mac, negli «Esempi», la ricerca «media» diventava «Media» da sé, e il primo
// clic su «Apri» accettava la correzione invece di aprire l'esempio; nel nome di una funzione sarebbe un nome diverso da
// quello scritto, perché maiuscole e minuscole contano.
// CHE COSA NON GUARDA: che il sistema la spenga davvero (solo un Mac lo dice: provato a mano su macOS 13 e 27); i campi
// fatti senza `<input>` o `<textarea>` scritti nel sorgente.
import { expect, test } from "bun:test";
import { Glob } from "bun";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** I campi dove si scrive una frase: lì la correzione del sistema aiuta. */
const DI_PROSA = ["finestre/FinestraProgetto.tsx: textarea", "finestre/FinestraProgetto.tsx: input"];
const SENZA_TASTI = new Set(["checkbox", "radio", "range", "color", "number"]);

/** I tag `<input>` e `<textarea>` di un sorgente, interi: la fine è il primo «>» fuori dalle graffe. */
function campi(testo: string): { nome: string; tag: string }[] {
  return [...testo.matchAll(/<(input|textarea)\b/g)].map((m) => {
    let i = m.index + m[0].length;
    for (let graffe = 0; i < testo.length; i++) {
      if (testo[i] === "{") graffe++;
      else if (testo[i] === "}") graffe--;
      else if (testo[i] === ">" && graffe === 0) break;
    }
    return { nome: m[1]!, tag: testo.slice(m.index, i + 1) };
  });
}

const diTesto = ({ tag }: { tag: string }) => !SENZA_TASTI.has(/\btype="(\w+)"/.exec(tag)?.[1] ?? "text");
const scoperti = (file: string, testo: string) =>
  campi(testo)
    .filter((c) => diTesto(c) && !c.tag.includes("spellCheck={false}"))
    .map((c) => `${file}: ${c.nome}`);

test("la correzione automatica del sistema è spenta in ogni campo di testo, salvo quelli di prosa", () => {
  const trovati: string[] = [];
  let guardati = 0;
  for (const file of [...new Glob("**/*.tsx").scanSync(import.meta.dir)].map((f) => f.replaceAll("\\", "/")).sort()) {
    if (file.includes(".test.")) continue;
    const testo = readFileSync(join(import.meta.dir, file), "utf8");
    guardati += campi(testo).filter(diTesto).length;
    trovati.push(...scoperti(file, testo));
  }
  console.log(`campi di testo guardati: ${guardati}, di prosa ${DI_PROSA.length}`);
  expect(guardati).toBeGreaterThan(DI_PROSA.length);
  expect(trovati).toEqual(DI_PROSA);
});

test("il rilevatore si accende su un campo senza lo spegnimento, e solo su quello", () => {
  const sonda = `<input type="search" value={v} onChange={(e) => scrivi(e.target.value)} /><input type="checkbox" /><input spellCheck={false} value={v} />`;
  expect(campi(sonda)).toHaveLength([..."abc"].length);
  expect(scoperti("sonda.tsx", sonda)).toEqual(["sonda.tsx: input"]);
});
