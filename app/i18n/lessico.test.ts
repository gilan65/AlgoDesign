// Il lessico dei testi italiani che l'utente legge, due parole:
// - dal blocco della 1.1.0 il «caso d'uso» si chiama «Test» (la scheda, i pulsanti, gli esiti, e anche i messaggi della
//   console e dei controlli);
// - dalla 1.1.1 una parte della finestra scelta col suo titolo si chiama «scheda», mai «linguetta».
// La prima prova guarda TUTTI i dizionari italiani: l'interfaccia (`it.ts`), i messaggi dei codici, quelli sul
// risultato, le cause e i motivi. La seconda guarda i dizionari e i testi italiani distribuiti: `LEGGIMI.md`, le guide
// di `docs/`, i testi dei pacchetti in `rilascio/` con la finestra del disco del Mac, le figure SVG italiane.
// CHE COSA NON GUARDA: `CHANGELOG.md` (il registro delle versioni pubblicate non si riscrive: la sua riga con
// «linguetta» è il controllo positivo); i messaggi dello strumento a riga di comando (li confrontano per intero le sue
// prove, `strumenti/stampa.test.ts`); i testi dentro le figure PNG; i commenti del codice e i nomi interni (`casi`,
// `test_case`, `linguetta`); l'inglese («test case» e «tab» sono giusti); «caso d'uso» nelle guide.
import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { testiDeiCodici, testiDelleCause, testiSulRisultato } from "./codici";
import { it } from "./it";
import { testiDelleMancanze } from "./mancanze";
import { testiDeiMotivi } from "./motivi";

const radice = join(import.meta.dir, "..", "..");

/** Ogni stringa dentro un valore (oggetti e array annidati), col suo percorso. */
function stringhe(valore: unknown, percorso: string): { percorso: string; testo: string }[] {
  if (typeof valore === "string") return [{ percorso, testo: valore }];
  if (valore !== null && typeof valore === "object") return Object.entries(valore).flatMap(([k, v]) => stringhe(v, `${percorso}.${k}`));
  return [];
}

const deiDizionari = [
  ...stringhe(it, "it"),
  ...stringhe(testiDeiCodici.it, "codici"),
  ...stringhe(testiSulRisultato.it, "sulRisultato"),
  ...stringhe(testiDelleCause.it, "cause"),
  ...stringhe(testiDeiMotivi.it, "motivi"),
  ...stringhe(testiDelleMancanze.it, "mancanze"),
];

test("nessun testo italiano dice ancora «caso d'uso»", () => {
  // Il denominatore: i dizionari sono stati letti davvero (l'interfaccia ha centinaia di voci).
  expect(deiDizionari.length).toBeGreaterThan(500);
  expect(deiDizionari.some((s) => /\bTest\b/.test(s.testo))).toBe(true);
  expect(deiDizionari.filter((s) => /d['’]uso/i.test(s.testo)).map((s) => s.percorso)).toEqual([]);
});

/** I testi italiani distribuiti. Un file nuovo nelle cartelle guardate, o uno tolto, si dichiara qui o fra gli inglesi. */
const TESTI_ITALIANI = [
  "LEGGIMI.md",
  "docs/FORMATO-FILE-ALGO.md",
  "docs/GUIDA-AD-ACCADEMICO.md",
  "docs/GUIDA-AD-ALGODESIGN-TOOLS.md",
  "docs/GUIDA-AI-FILE-DI-FLOWGORITHM.md",
  "docs/GUIDA-PER-LO-STUDENTE.md",
  "docs/GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md",
  "docs/PER-COMINCIARE.md",
  "docs/img/it/06-flowchart.svg",
  "docs/img/it/08-pausa.svg",
  "rilascio/linux/ALGODESIGN-PER-LINUX.md",
  "rilascio/linux/LEGGIMI-DI-ALGODESIGN-TOOLS.md",
  "rilascio/linux/LICENZE-DELLE-LIBRERIE-DI-SISTEMA.md",
  "rilascio/linux/NOTE-DI-RILASCIO.md",
  "rilascio/macos/ALGODESIGN-PER-MAC.md",
  "rilascio/macos/LEGGIMI-DI-ALGODESIGN-TOOLS.md",
  "rilascio/macos/NOTE-DI-RILASCIO.md",
  "rilascio/macos/finestra/sfondo.html",
  "rilascio/windows/LEGGIMI-DI-ALGODESIGN-CORE.md",
  "rilascio/windows/LEGGIMI-DI-ALGODESIGN-TOOLS.md",
  "rilascio/windows/NOTE-DI-RILASCIO.md",
];
const TESTI_INGLESI = [
  "docs/GETTING-STARTED.md",
  "docs/GUIDE-TO-REPORTING-A-MALFUNCTION.md",
  "docs/STUDENT-GUIDE.md",
  "rilascio/linux/ALGODESIGN-FOR-LINUX.md",
  "rilascio/linux/README-OF-ALGODESIGN-TOOLS.md",
  "rilascio/macos/ALGODESIGN-FOR-MAC.md",
  "rilascio/macos/README-OF-ALGODESIGN-TOOLS.md",
  "rilascio/windows/README-OF-ALGODESIGN-CORE.md",
  "rilascio/windows/README-OF-ALGODESIGN-TOOLS.md",
];

/** I file di una cartella (senza le sottocartelle) con una di queste estensioni, col percorso dalla radice. */
const inCartella = (cartella: string, estensioni: RegExp): string[] =>
  readdirSync(join(radice, cartella), { withFileTypes: true })
    .filter((f) => f.isFile() && estensioni.test(f.name))
    .map((f) => `${cartella}/${f.name}`);
const sulDisco = (): string[] => [
  "LEGGIMI.md",
  ...inCartella("docs", /\.md$/),
  ...inCartella("docs/img/it", /\.svg$/),
  ...readdirSync(join(radice, "rilascio"), { withFileTypes: true })
    .filter((f) => f.isDirectory())
    .flatMap((f) => inCartella(`rilascio/${f.name}`, /\.(md|html)$/)),
  ...inCartella("rilascio/macos/finestra", /\.(md|html)$/),
];

/** Le righe di un testo che dicono «linguetta» (o «linguette»), col loro numero. */
const conLinguetta = (testo: string): { riga: number; testo: string }[] =>
  testo.split(/\r?\n/).flatMap((r, i) => (/linguett/i.test(r) ? [{ riga: i + 1, testo: r }] : []));
const leggi = (f: string) => readFileSync(join(radice, f), "utf8");

test("nessun testo italiano dice «linguetta»: si chiama «scheda»", () => {
  // Il denominatore, per elementi: i file delle cartelle guardate sono quelli dichiarati, e ognuno ha un testo.
  expect(sulDisco().sort()).toEqual([...TESTI_ITALIANI, ...TESTI_INGLESI].sort());
  expect(TESTI_ITALIANI.filter((f) => leggi(f).trim() === "")).toEqual([]);
  // Il controllo positivo: il rilevatore si accende sulla riga del registro delle versioni, che resta com'è.
  const delRegistro = conLinguetta(leggi("CHANGELOG.md")).map((r) => r.testo);
  console.log(`«linguetta»: guardati ${TESTI_ITALIANI.length} file e ${deiDizionari.length} testi dei dizionari; controllo positivo, CHANGELOG.md: ${JSON.stringify(delRegistro)}`);
  expect(delRegistro.some((r) => r.includes("quali hanno una linguetta"))).toBe(true);

  const trovate = [
    ...deiDizionari.filter((s) => conLinguetta(s.testo).length > 0).map((s) => s.percorso),
    ...TESTI_ITALIANI.flatMap((f) => conLinguetta(leggi(f)).map((r) => `${f}:${r.riga}`)),
  ];
  expect(trovate).toEqual([]);
});
