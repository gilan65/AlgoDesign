// La parte «Difetti noti» delle note di rilascio e le guide per segnalare un malfunzionamento si tengono per mano: le
// guide mandano chi segnala a guardare quella parte del file `NOTE-DI-RILASCIO.md` accanto all'applicazione, e ogni nota
// (Windows, Linux e Mac) la ha, con almeno una voce e il rimando alla guida; le voci della nota di Windows sono anche,
// alla lettera, in quelle di Linux e del Mac, che ne hanno in più solo di loro, tranne quelle il cui titolo dice che il
// difetto è di Windows («**… su Windows.**», dalla 1.1.0: Node.js all'uscita). Nei testi distribuiti non resta il nome
// di una versione di prova (beta, alpha): i numeri di versione sì, perché le note nominano la versione da cui si parte.
//
// Che cosa NON guarda: che le voci siano vere, né che siano tutte (lo decide chi scrive le note); le parole delle voci
// solo di Linux o solo del Mac; le note in inglese, che non ci sono.
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cartellaDelleGuide, contenutoDelleGuide, elencoDelMac, elencoDelPacchetto, elencoDiLinux, guidePerSegnalare } from "./elenco-del-pacchetto";

const radice = join(import.meta.dir, "..", "..");
const leggi = (f: string) => readFileSync(join(radice, f), "utf8").replaceAll("\r\n", "\n");

const note = { windows: "rilascio/windows/NOTE-DI-RILASCIO.md", linux: "rilascio/linux/NOTE-DI-RILASCIO.md", macos: "rilascio/macos/NOTE-DI-RILASCIO.md" } as const;
const titolo = "## Difetti noti";
const guidaItaliana = "GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md";

/** Le voci della parte «Difetti noti» di una nota, o `null` se la parte non c'è; la parte va fino al titolo dopo. */
export function vociDeiDifettiNoti(testo: string): string[] | null {
  const righe = testo.split("\n");
  const inizio = righe.indexOf(titolo);
  if (inizio < 0) return null;
  const dopo = righe.slice(inizio + 1);
  const fine = dopo.findIndex((r) => /^#{1,2} /.test(r));
  return (fine < 0 ? dopo : dopo.slice(0, fine)).filter((r) => r.startsWith("- "));
}

/** Il testo della parte «Difetti noti» di una nota, senza le voci (l'introduzione). */
function introduzione(testo: string): string {
  const parte = testo.slice(testo.indexOf(titolo) + titolo.length);
  return parte.slice(0, parte.indexOf("\n- "));
}

/** I nomi di una versione di prova rimasti in un testo, tolti i numeri di versione (`0.7.0-beta.3`). */
export function versioniDiProva(testo: string): string[] {
  const senzaNumeri = testo.replace(/\b\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?/g, "");
  return [...senzaNumeri.matchAll(/\b(beta|alpha|versione di prova|copia di prova)\b/gi)].map((m) => m[0]);
}

for (const [sistema, nota] of Object.entries(note)) {
  test(`la nota di rilascio di ${sistema} ha la parte «Difetti noti», con le voci e il rimando alla guida per segnalare`, () => {
    const testo = leggi(nota);
    expect(testo.split("\n").filter((r) => r === titolo).length).toBe(1);
    const voci = vociDeiDifettiNoti(testo)!;
    console.log(`${nota}: ${voci.length} voci nei «Difetti noti»`);
    expect(voci.length).toBeGreaterThan(0);
    // Col percorso nel pacchetto: dalla 1.1.0 le guide stanno nella cartella `guide/`.
    expect(introduzione(testo)).toContain(`\`${cartellaDelleGuide}/${guidaItaliana}\``);
  });
}

/** Una voce il cui titolo in grassetto dice che il difetto è di Windows: «- **Node.js all'uscita, su Windows.** …». */
export const soloDiWindows = (voce: string): boolean => /^- \*\*[^*]*\bsu Windows\.\*\*/.test(voce);

/** Le voci della nota di Windows, non solo di Windows, che mancano alla lettera nell'altra nota. */
export const mancantiNellAltra = (windows: readonly string[], altra: readonly string[]): string[] => windows.filter((v) => !soloDiWindows(v) && !altra.includes(v));

for (const sistema of ["linux", "macos"] as const) {
  test(`le voci della nota di Windows sono anche, alla lettera, in quella di ${sistema}, tranne quelle solo di Windows`, () => {
    const windows = vociDeiDifettiNoti(leggi(note.windows))!;
    const altra = vociDeiDifettiNoti(leggi(note[sistema])) ?? [];
    console.log(`voci: Windows ${windows.length} (${windows.filter(soloDiWindows).length} solo di Windows), ${sistema} ${altra.length} (${altra.filter((v) => !windows.includes(v)).length} solo di ${sistema})`);
    expect(mancantiNellAltra(windows, altra)).toEqual([]);
    // Una voce solo di Windows non sta nelle altre note.
    expect(altra.filter(soloDiWindows)).toEqual([]);
  });
}

// Le guide in inglese per il Mac e per Linux dicono quanti sono i difetti noti e quali, perché le note sono in italiano: il
// numero è quello delle voci della nota dello stesso sistema.
const NUMERI = ["zero", "one", "two", "three", "four", "five", "six"];
for (const [sistema, guida] of [["linux", "rilascio/linux/ALGODESIGN-FOR-LINUX.md"], ["macos", "rilascio/macos/ALGODESIGN-FOR-MAC.md"]] as const)
  test(`la guida in inglese per ${sistema} dice tanti difetti noti quante sono le voci della sua nota`, () => {
    const voci = vociDeiDifettiNoti(leggi(note[sistema]))!;
    // «there is one known defect» e «there are two known defects»: il verbo e il nome vanno col numero.
    const detti = /\bthere (is|are) (\w+) known (defects?)\b/.exec(leggi(guida));
    expect(detti?.slice(1)).toEqual(voci.length === 1 ? ["is", "one", "defect"] : ["are", NUMERI[voci.length]!, "defects"]);
  });

test("il rilevatore delle voci solo di Windows riconosce il titolo e non le altre voci", () => {
  const windows = vociDeiDifettiNoti(leggi(note.windows))!;
  // Controllo positivo sulla nota vera: almeno una voce comune e, dalla 1.1.0, una solo di Windows.
  expect(windows.filter(soloDiWindows).length).toBeGreaterThan(0);
  expect(windows.filter((v) => !soloDiWindows(v)).length).toBeGreaterThan(0);
  // Una voce comune tolta dalla nota di Linux si vede; una solo di Windows tolta no.
  const comune = windows.find((v) => !soloDiWindows(v))!;
  const linux = vociDeiDifettiNoti(leggi(note.linux))!;
  expect(mancantiNellAltra(windows, linux.filter((v) => v !== comune))).toEqual([comune]);
  expect(soloDiWindows("- **Node.js all'uscita, su Windows.** Raramente…")).toBe(true);
  expect(soloDiWindows("- **La stampa su Linux.** I fogli…")).toBe(false);
  expect(soloDiWindows("- **La virgola nei reali, nel codice generato.** Su Windows…")).toBe(false);
});

test("le due guide per segnalare mandano alla parte «Difetti noti» del file delle note, che è nei tre pacchetti con loro", () => {
  for (const g of guidePerSegnalare) {
    const testo = leggi(join("docs", g));
    expect([g, testo.includes("`NOTE-DI-RILASCIO.md`"), testo.includes("Difetti noti")]).toEqual([g, true, true]);
  }
  // Le note nella radice di ogni pacchetto dell'app, le guide nella sua cartella `guide/`.
  for (const elenco of [elencoDelPacchetto, elencoDiLinux, elencoDelMac]) {
    expect(elenco).toContain("NOTE-DI-RILASCIO.md");
    expect(elenco).toContain(`${cartellaDelleGuide}/`);
  }
  for (const g of guidePerSegnalare) expect(contenutoDelleGuide).toContain(g);
  expect(guidePerSegnalare).toContain(guidaItaliana);
});

test("nei testi distribuiti non resta il nome di una versione di prova", () => {
  const testi = [
    ...Object.values(note),
    "rilascio/linux/ALGODESIGN-PER-LINUX.md",
    "rilascio/linux/ALGODESIGN-FOR-LINUX.md",
    "rilascio/linux/LEGGIMI-DI-ALGODESIGN-TOOLS.md",
    "rilascio/linux/README-OF-ALGODESIGN-TOOLS.md",
    "rilascio/macos/ALGODESIGN-PER-MAC.md",
    "rilascio/macos/ALGODESIGN-FOR-MAC.md",
    "rilascio/macos/LEGGIMI-DI-ALGODESIGN-TOOLS.md",
    "rilascio/macos/README-OF-ALGODESIGN-TOOLS.md",
    "README.md",
    "LEGGIMI.md",
  ];
  const trovati = testi.map((t): [string, string[]] => [t, versioniDiProva(leggi(t))]).filter(([, v]) => v.length > 0);
  expect(trovati).toEqual([]);
});

test("il rilevatore vede una parte tolta, una voce persa per Linux e il nome di una versione di prova", () => {
  const windows = leggi(note.windows);
  expect(vociDeiDifettiNoti(windows.replace(titolo, "## Altro"))).toBeNull();
  // La parte finisce al titolo dopo: le voci di un'altra parte non si contano.
  expect(vociDeiDifettiNoti(`${titolo}\n\nIntro.\n\n- a\n- b\n\n## Dopo\n\n- c\n`)).toEqual(["- a", "- b"]);
  const prima = vociDeiDifettiNoti(windows)![0]!;
  const linuxSenza = leggi(note.linux).replace(`${prima}\n`, "");
  expect(vociDeiDifettiNoti(linuxSenza)).not.toContain(prima);
  // Le forme vere delle versioni passate, e il numero di versione che resta lecito.
  expect(versioniDiProva("È la **terza versione beta** di AlgoDesign")).toEqual(["beta"]);
  expect(versioniDiProva("È la **quarta versione di prova** (ALPHA 4)")).toEqual(["versione di prova", "ALPHA"]);
  expect(versioniDiProva("Rispetto alla versione 0.7.0-beta.3:")).toEqual([]);
});
