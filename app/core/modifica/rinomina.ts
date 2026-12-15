// I nomi dei dati nel testo delle regole, PAROLA per parola con l'analizzatore: un letterale (`"voto"`), un
// nome più lungo che contiene quello cercato (`voto2`), una parola chiave e il nome di una funzione chiamata (`voto(1)`)
// non sono il nome di un dato. Le parole si leggono anche nei testi che non si lasciano leggere (`x = 5`, `x % 2`): lì
// il controllo mostra l'errore, e il nome cambia lo stesso. Il nome dopo un punto è il campo di un record (`a.voto`,
// `t[i].voto`), non un dato: un dato `voto` rinominato lascia il campo com'è.
//
// Che cosa NON guarda: il testo di un commento, che non è una regola; dentro un apice non chiuso, il resto del testo è il
// letterale.

import { parole, paroleTolleranti, type Parola } from "../espressioni/analizzatore";
import type { Blocco } from "../progetto/modello";

/** Vero se la parola in posizione `k` è seguita da «(»: un nome così è una chiamata. */
export const seguitaDaParentesi = (ps: readonly Parola[], k: number): boolean => ps[k + 1]?.genere === "segno" && ps[k + 1]!.testo === "(";

/** Vero se la parola in posizione `k` viene dopo un punto: un nome così è il campo di un record. */
const dopoUnPunto = (ps: readonly Parola[], k: number): boolean => ps[k - 1]?.genere === "segno" && ps[k - 1]!.testo === ".";

/** Le posizioni (nelle parole) del nome `nome` come dato: non seguito da «(», che lo fa una chiamata, né dopo un punto,
 * che lo fa un campo. */
const comeDato = (ps: readonly Parola[], nome: string): number[] =>
  ps.flatMap((p, k) => (p.genere === "nome" && p.testo === nome && !seguitaDaParentesi(ps, k) && !dopoUnPunto(ps, k) ? [k] : []));

/** I nomi di un testo letto una volta: quelli chiamati (seguiti da «(») e quelli come dato (non un campo, dopo un punto).
 * `nomina(t, n)` è `nomiDelTesto(t).dati.has(n)`, e una chiamata di `n` (`chiamaNelTesto`) è `chiamati.has(n)`. */
export function nomiDelTesto(testo: string): { readonly chiamati: ReadonlySet<string>; readonly dati: ReadonlySet<string> } {
  const ps = paroleTolleranti(testo);
  const chiamati = new Set<string>();
  const dati = new Set<string>();
  ps.forEach((p, k) => {
    if (p.genere === "nome" && !dopoUnPunto(ps, k)) (seguitaDaParentesi(ps, k) ? chiamati : dati).add(p.testo);
  });
  return { chiamati, dati };
}

/** Il testo con ogni parola che è il nome `vecchio` scritta `nuovo`; il resto del testo non si tocca. */
export function rinominaNelTesto(testo: string, vecchio: string, nuovo: string): string {
  const ps = paroleTolleranti(testo);
  const c = Array.from(testo);
  let fuori = "";
  let fatto = 0;
  for (const k of comeDato(ps, vecchio)) {
    fuori += c.slice(fatto, ps[k]!.da).join("") + nuovo;
    fatto = ps[k]!.a;
  }
  return fuori + c.slice(fatto).join("");
}

const segno = (p: Parola | undefined, testo: string) => p?.genere === "segno" && p.testo === testo;

/** La posizione della parentesi che apre quella chiusa in `j` (`]` con `[`, `)` con `(`), anche con altre annidate. */
function apertaDa(ps: readonly Parola[], j: number, chiusa: string, aperta: string): number {
  let profondita = 0;
  for (; j >= 0; j--) {
    if (segno(ps[j], chiusa)) profondita++;
    else if (segno(ps[j], aperta) && --profondita === 0) return j;
  }
  return -1;
}

/** Ciò di cui la parola in posizione `k` è il campo: il nome del dato (`a` in `a.voto`, `t` in `t[i].voto`, sopra gli
 * indici fra parentesi quadre), o `f()` per il risultato della funzione `f` (`f(a).voto`, `f(x)[i].voto`); nessuno per il
 * campo di un campo. */
const baseDelCampo = (ps: readonly Parola[], k: number): string | undefined => {
  if (!segno(ps[k - 1], ".")) return undefined;
  let j = k - 2;
  while (j >= 0 && segno(ps[j], "]")) j = apertaDa(ps, j, "]", "[") - 1;
  const chiamata = j >= 0 && segno(ps[j], ")");
  if (chiamata) j = apertaDa(ps, j, ")", "(") - 1;
  return j >= 0 && ps[j]!.genere === "nome" && !segno(ps[j - 1], ".") ? (chiamata ? `${ps[j]!.testo}()` : ps[j]!.testo) : undefined;
};

/** Il testo con ogni campo di un dato di `basi` rinominato secondo `nomi` (vecchio → nuovo), in un passo solo: due campi
 * scambiati di nome si scambiano davvero. */
export function rinominaICampiNelTesto(testo: string, basi: ReadonlySet<string>, nomi: ReadonlyMap<string, string>): string {
  const ps = paroleTolleranti(testo);
  const c = Array.from(testo);
  let fuori = "";
  let fatto = 0;
  ps.forEach((x, k) => {
    const nuovo = x.genere === "nome" ? nomi.get(x.testo) : undefined;
    const base = baseDelCampo(ps, k);
    if (nuovo === undefined || base === undefined || !basi.has(base)) return;
    fuori += c.slice(fatto, x.da).join("") + nuovo;
    fatto = x.a;
  });
  return fuori + c.slice(fatto).join("");
}

/** Vero se il testo nomina il dato `nome` (come parola). */
export const nomina = (testo: string, nome: string): boolean => comeDato(paroleTolleranti(testo), nome).length > 0;

/** Vero se `nome` si legge come una parola sola di genere nome: solo allora entra nelle regole al posto di un altro. */
export const eUnaParolaSola = (nome: string): boolean => {
  const ps = parole(nome);
  return ps !== undefined && ps.length === 1 && ps[0]!.genere === "nome" && ps[0]!.testo === nome;
};

/** I testi di un blocco che sono regole, senza quelli dei blocchi che contiene. */
export function testiPropri(b: Blocco): readonly string[] {
  switch (b.kind) {
    case "assignment":
      return [b.target, b.value];
    case "read":
      return [b.target];
    case "write":
      return b.values;
    case "if":
    case "while":
    case "repeat":
      return [b.condition];
    case "for":
      return [b.counter, b.from, b.to];
    case "for_each":
      return [b.item, b.source];
    case "call":
      return b.arguments;
    case "comment":
      return [];
  }
}

/** Il blocco col suo sottoalbero, con `cambia` applicato a ogni testo che è una regola. */
export function conTesti(b: Blocco, cambia: (testo: string) => string): Blocco {
  const dentro = (s: readonly Blocco[]) => s.map((x) => conTesti(x, cambia));
  const c = conTestiPropri(b, cambia);
  switch (c.kind) {
    case "if":
      return { ...c, then: dentro(c.then), else: dentro(c.else) };
    case "while":
    case "repeat":
    case "for":
    case "for_each":
      return { ...c, body: dentro(c.body) };
    default:
      return c;
  }
}

/** Il blocco con `cambia` applicato ai soli testi suoi che sono regole: i blocchi che contiene restano com'erano. */
export function conTestiPropri(b: Blocco, cambia: (testo: string) => string): Blocco {
  switch (b.kind) {
    case "assignment":
      return { ...b, target: cambia(b.target), value: cambia(b.value) };
    case "read":
      return { ...b, target: cambia(b.target) };
    case "write":
      return { ...b, values: b.values.map(cambia) };
    case "if":
    case "while":
    case "repeat":
      return { ...b, condition: cambia(b.condition) };
    case "for":
      return { ...b, counter: cambia(b.counter), from: cambia(b.from), to: cambia(b.to) };
    case "for_each":
      return { ...b, item: cambia(b.item), source: cambia(b.source) };
    case "call":
      return { ...b, arguments: b.arguments.map(cambia) };
    case "comment":
      return b;
  }
}
