// I gruppi della stampa del Mac e di Linux senza il motore: i gruppi per verso con le sezioni lunghe da sole, il conto dei
// fogli (rosso quando non torna), le righe in alto e in basso uguali a quelle che `regoleDeiFogli` scrive per Windows.
//
// CHE COSA NON GUARDA: come escono i fogli (la prova nei motori e l'app vera); i comandi (`e2e/stampa-a-gruppi.e2e.ts`).
import { expect, test } from "bun:test";
import { en } from "../../i18n/en";
import { it } from "../../i18n/it";
import { marginiDelContenuto, marginiInMillimetri } from "./a-gruppi";
import { fogliDelleSezioni, gruppiDellaStampa, gruppiDiRighe, righeDeiFogli } from "./gruppi";
import { MARGINI, regoleDeiFogli, type Sezione } from "./parti";

const sezione = (parte: Sezione["parte"], orizzontale: boolean, altro: Partial<Sezione> = {}): Omit<Sezione, "nome"> => ({ parte, orizzontale, testa: `Prova «a» "b" · ${parte}`, destra: "", funzioni: [], ...altro });
const codice = { righe: [], primo: 0, cifre: 2 };
const SEZIONI: Sezione[] = [
  sezione("progetto", false),
  sezione("dati", false),
  sezione("flowchart", false, { foglio: 0 }),
  sezione("flowchart", true, { foglio: 0, destra: "foglio 1 di 2 del flowchart" }),
  sezione("flowchart", true, { foglio: 1, destra: "foglio 2 di 2 del flowchart" }),
  sezione("affiancati", true, { codice }),
  sezione("codice", false, { codice }),
  sezione("codice", false, { senzaCodice: true }),
  sezione("casi", false),
].map((s, i) => ({ ...s, nome: `stampa-${i}` }));

test("i gruppi: le sezioni già divise in fogli insieme finché il verso è lo stesso, quelle che possono dare più fogli da sole", () => {
  expect(gruppiDellaStampa(SEZIONI).map((g) => [g.orizzontale ? "o" : "v", g.unFoglioPerSezione, g.sezioni])).toEqual([
    ["v", false, [0]],
    ["v", false, [1]],
    ["v", true, [2]],
    ["o", true, [3, 4, 5]],
    ["v", true, [6]],
    ["v", false, [7]],
    ["v", false, [8]],
  ]);
  expect(gruppiDellaStampa([])).toEqual([]);
});

test("i fogli per sezione dal conto dei gruppi; un conto che non torna è un errore", () => {
  const g = gruppiDellaStampa(SEZIONI);
  expect(fogliDelleSezioni(g, [1, 3, 1, 3, 1, 1, 2])).toEqual([1, 3, 1, 1, 1, 1, 1, 1, 2]);
  // Un foglio in più o in meno dove ogni sezione ne dà uno, un gruppo vuoto, un gruppo senza risposta.
  for (const storto of [[1, 3, 1, 4, 1, 1, 2], [1, 3, 1, 2, 1, 1, 2], [1, 0, 1, 3, 1, 1, 2], [1, 3, 1, 3, 1, 1]]) expect(() => fogliDelleSezioni(g, storto)).toThrow("fogli per");
});

/** Il testo di una casella di una regola `@page`, coi contatori al posto loro. */
function casella(regola: string, quale: string, pagina: number, pagine: number): string {
  const contenuto = new RegExp(`@${quale} \\{ content: ((?:"(?:[^"\\\\]|\\\\.)*"|counter\\(pages?\\)| )+);`).exec(regola)![1]!;
  return [...contenuto.matchAll(/"((?:[^"\\]|\\.)*)"|counter\((pages?)\)/g)]
    .map((m) => (m[2] === undefined ? m[1]!.replace(/\\(.)/g, "$1") : String(m[2] === "page" ? pagina : pagine)))
    .join("")
    .replaceAll(String.fromCharCode(0xa0), "");
}

test("le righe di ogni foglio dicono le stesse parole delle regole dei fogli, nelle due lingue e con ogni scelta del piè di pagina", () => {
  const fogli = [1, 3, 1, 1, 1, 1, 1, 1, 2];
  const pagine = fogli.reduce((x, n) => x + n, 0);
  for (const testi of [it, en])
    for (const scelte of [{ numeri: true, data: true }, { numeri: false, data: true }, { numeri: true, data: false }, { numeri: false, data: false }]) {
      const regole = regoleDeiFogli(SEZIONI, testi, scelte, "oggi, 10:30").split("\n");
      const righe = righeDeiFogli(SEZIONI, fogli, testi, scelte, "oggi, 10:30");
      const attese = fogli
        .flatMap((n, i) => Array.from({ length: n }, () => i))
        .map((i, k) => {
          const di = (quale: string) => casella(regole[i]!, quale, k + 1, pagine);
          return { orizzontale: SEZIONI[i]!.orizzontale, sopraSinistra: di("top-left"), sopraDestra: di("top-right"), sottoSinistra: di("bottom-left"), sottoDestra: di("bottom-right") };
        });
      expect(righe).toEqual(attese);
    }
  // Il rilevatore legge davvero: la seconda pagina dei dati, scritta a mano.
  expect(righeDeiFogli(SEZIONI, fogli, it, { numeri: true, data: true }, "oggi")[2]).toEqual({ orizzontale: false, sopraSinistra: 'Prova «a» "b" · dati', sopraDestra: "", sottoSinistra: "oggi", sottoDestra: "pagina 3 di 12" });
});

test("i gruppi delle righe: fogli consecutivi dello stesso verso", () => {
  const righe = righeDeiFogli(SEZIONI, [1, 3, 1, 1, 1, 1, 1, 1, 2], it, { numeri: true, data: true }, "oggi");
  expect(gruppiDiRighe(righe).map((g) => [g[0]!.orizzontale ? "o" : "v", g.length])).toEqual([["v", 5], ["o", 3], ["v", 4]]);
});

test("i margini della pagina in millimetri, nell'ordine di una regola `margin`; quelli del contenuto, uno in meno sotto", () => {
  expect(MARGINI).toBe("22mm 12mm 18mm");
  expect(marginiInMillimetri(MARGINI)).toEqual({ sopra: 22, destra: 12, sotto: 18, sinistra: 12 });
  expect(marginiDelContenuto).toEqual({ sopra: 22, destra: 12, sotto: 17, sinistra: 12 });
  expect(marginiInMillimetri("10mm")).toEqual({ sopra: 10, destra: 10, sotto: 10, sinistra: 10 });
  expect(marginiInMillimetri("10mm 5mm")).toEqual({ sopra: 10, destra: 5, sotto: 10, sinistra: 5 });
  expect(marginiInMillimetri("1mm 2mm 3mm 4.5mm")).toEqual({ sopra: 1, destra: 2, sotto: 3, sinistra: 4.5 });
  // Un'altra unità, o troppi valori: il guscio riceverebbe un numero sbagliato.
  expect(() => marginiInMillimetri("2cm 12mm")).toThrow();
  expect(() => marginiInMillimetri("1mm 2mm 3mm 4mm 5mm")).toThrow();
});
