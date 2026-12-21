// La stampa per gruppi di fogli, dove il motore dà a ogni stampa un verso solo e non conosce le regole `@page` (il WebKit
// del Mac e il WebKitGTK di Linux): come si dividono le sezioni della pagina in gruppi da stampare uno alla volta, quanti
// fogli ha dato ogni sezione, e le righe in alto e in basso di ogni foglio, che lì si stampano a parte.
//
// Il conto dei fogli non è mai ambiguo: una sezione che può dare più fogli (il progetto, i dati, i casi d'uso, l'elenco al
// posto del codice) è un gruppo da sola; quelle già divise in fogli (il flowchart, il codice, gli affiancati) stanno insieme
// finché il verso è lo stesso, e il gruppo deve dare un foglio per sezione. Il raggruppamento sta tutto in
// `gruppiDellaStampa`.
//
// CHE COSA NON FA: chiedere le stampe al guscio (`a-gruppi.ts`), disegnare i fogli (`PaginaStampata.tsx`).
import type { Dizionario } from "../../i18n/it";
import { riempi } from "../../i18n/lingue";
import type { ScelteDiStampa, Sezione } from "./parti";

/** Un gruppo di sezioni consecutive dello stesso verso, con le loro posizioni nella pagina. `unFoglioPerSezione`: il
 * numero dei fogli si sa prima di stampare. */
export interface GruppoDiSezioni {
  readonly orizzontale: boolean;
  readonly unFoglioPerSezione: boolean;
  readonly sezioni: readonly number[];
}

/** Una sezione già divisa in fogli: ha il suo foglio del flowchart, o le sue righe del codice. */
const diUnFoglio = (s: Sezione) => s.foglio !== undefined || s.codice !== undefined;

export function gruppiDellaStampa(sezioni: readonly Sezione[]): GruppoDiSezioni[] {
  const gruppi: { orizzontale: boolean; unFoglioPerSezione: boolean; sezioni: number[] }[] = [];
  sezioni.forEach((s, i) => {
    const ultimo = gruppi.at(-1);
    if (diUnFoglio(s) && ultimo?.unFoglioPerSezione && ultimo.orizzontale === s.orizzontale) ultimo.sezioni.push(i);
    else gruppi.push({ orizzontale: s.orizzontale, unFoglioPerSezione: diUnFoglio(s), sezioni: [i] });
  });
  return gruppi;
}

/** Quanti fogli ha dato ogni sezione, dai fogli contati per gruppo. Un conto che non torna (un gruppo vuoto, o fogli
 * diversi dalle sezioni dove ognuna ne dà uno) è un errore: le righe finirebbero sui fogli sbagliati. */
export function fogliDelleSezioni(gruppi: readonly GruppoDiSezioni[], contati: readonly number[]): number[] {
  return gruppi.flatMap((g, i) => {
    const n = contati[i] ?? 0;
    if (g.unFoglioPerSezione ? n !== g.sezioni.length : n < 1) throw new Error(`gruppo ${i + 1}: ${n} fogli per ${g.sezioni.length} sezioni`);
    return g.unFoglioPerSezione ? g.sezioni.map(() => 1) : [n];
  });
}

/** Le quattro scritte intorno a un foglio, vuote dove non c'è nulla, e il verso. */
export interface RigheDelFoglio {
  readonly orizzontale: boolean;
  readonly sopraSinistra: string;
  readonly sopraDestra: string;
  readonly sottoSinistra: string;
  readonly sottoDestra: string;
}

/** Le righe di ogni foglio della stampa, nell'ordine: le stesse parole che `regoleDeiFogli` scrive nelle regole `@page`,
 * col numero di pagina e il totale contati sui fogli usciti. */
export function righeDeiFogli(sezioni: readonly Sezione[], fogli: readonly number[], testi: Dizionario, scelte: Pick<ScelteDiStampa, "numeri" | "data">, data: string): RigheDelFoglio[] {
  const m = fogli.reduce((somma, n) => somma + n, 0);
  return sezioni
    .flatMap((s, i) => Array.from({ length: fogli[i]! }, () => s))
    .map((s, k) => ({
      orizzontale: s.orizzontale,
      sopraSinistra: s.testa,
      sopraDestra: s.destra,
      sottoSinistra: scelte.data ? data : "",
      sottoDestra: scelte.numeri ? riempi(testi.stampaPagina, { n: String(k + 1), m: String(m) }) : "",
    }));
}

/** Le righe divise in gruppi consecutivi dello stesso verso (ogni foglio di righe è un foglio solo). */
export function gruppiDiRighe(righe: readonly RigheDelFoglio[]): RigheDelFoglio[][] {
  const gruppi: RigheDelFoglio[][] = [];
  for (const r of righe) {
    const ultimo = gruppi.at(-1);
    if (ultimo?.[0]!.orizzontale === r.orizzontale) ultimo.push(r);
    else gruppi.push([r]);
  }
  return gruppi;
}
