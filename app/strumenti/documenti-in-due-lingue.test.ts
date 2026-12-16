// I documenti che esistono in due lingue hanno la stessa forma: la guida per lo studente (`GUIDA-PER-LO-STUDENTE.md` e
// `STUDENT-GUIDE.md`), la guida «per cominciare», la guida per segnalare un malfunzionamento, il README (`LEGGIMI.md` e `README.md`), le guide per Linux e per il Mac e i testi brevi
// dei pacchetti dello strumento a riga di comando e del nucleo per Node (`rilascio/windows/`). Una modifica fatta in una lingua si porta
// nell'altra:
// questa prova appaia i due testi riga di forma per riga di forma, nello stesso ordine, e il primo punto dove si
// separano è rosso.
//
// La forma di un testo: i titoli col loro livello e il numero del capitolo, le voci di elenco (puntate o numerate, col
// rientro), le righe di tabella col numero delle celle. Le righe dentro un blocco di codice non contano.
//
// Che cosa NON guarda: le parole, i paragrafi senza titolo, gli elenchi e le tabelle uguali di forma ma diversi nel
// contenuto (una voce tradotta male resta verde).
//
// I collegamenti relativi di questi documenti portano a un file che c'è; quelli dei due README sono scritti qui per
// elementi. Che cosa NON guarda: gli indirizzi internet, le ancore dopo il `#` (una rotta resta verde), e i nomi di file fra apici inversi senza un collegamento.

import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const radice = join(import.meta.dir, "..", "..");

export const coppie: readonly (readonly [string, string])[] = [
  ["docs/GUIDA-PER-LO-STUDENTE.md", "docs/STUDENT-GUIDE.md"],
  ["docs/PER-COMINCIARE.md", "docs/GETTING-STARTED.md"],
  ["docs/GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md", "docs/GUIDE-TO-REPORTING-A-MALFUNCTION.md"],
  ["LEGGIMI.md", "README.md"],
  ["rilascio/windows/LEGGIMI-DI-ALGODESIGN-TOOLS.md", "rilascio/windows/README-OF-ALGODESIGN-TOOLS.md"],
  ["rilascio/windows/LEGGIMI-DI-ALGODESIGN-CORE.md", "rilascio/windows/README-OF-ALGODESIGN-CORE.md"],
  ["rilascio/linux/LEGGIMI-DI-ALGODESIGN-TOOLS.md", "rilascio/linux/README-OF-ALGODESIGN-TOOLS.md"],
  ["rilascio/linux/ALGODESIGN-PER-LINUX.md", "rilascio/linux/ALGODESIGN-FOR-LINUX.md"],
  ["rilascio/macos/ALGODESIGN-PER-MAC.md", "rilascio/macos/ALGODESIGN-FOR-MAC.md"],
  ["rilascio/macos/LEGGIMI-DI-ALGODESIGN-TOOLS.md", "rilascio/macos/README-OF-ALGODESIGN-TOOLS.md"],
];

/** Un elemento della forma: che cosa è e a che riga del file sta. */
export interface Elemento {
  readonly forma: string;
  readonly riga: number;
}

/** La forma di un testo Markdown. */
export function forma(testo: string): Elemento[] {
  const elementi: Elemento[] = [];
  let nelCodice = false;
  testo
    .replaceAll("\r\n", "\n")
    .split("\n")
    .forEach((riga, i) => {
      if (riga.startsWith("```")) nelCodice = !nelCodice;
      if (nelCodice || riga.startsWith("```")) return;
      const titolo = /^(#{1,6}) (\d+\.)?/.exec(riga);
      const voce = /^( *)(-|\d+\.) /.exec(riga);
      if (titolo) elementi.push({ forma: `titolo ${titolo[1]!.length}${titolo[2] ? ` ${titolo[2]}` : ""}`, riga: i + 1 });
      else if (voce) elementi.push({ forma: `voce ${voce[2] === "-" ? "puntata" : "numerata"} rientro ${voce[1]!.length}`, riga: i + 1 });
      else if (riga.startsWith("|")) elementi.push({ forma: `tabella di ${riga.split("|").length - 2} celle`, riga: i + 1 });
    });
  return elementi;
}

/** Il primo punto dove le due forme si separano, in parole; `null` se coincidono. */
export function primaDifferenza(a: readonly Elemento[], b: readonly Elemento[], nomi: readonly [string, string]): string | null {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i];
    const y = b[i];
    if (x?.forma !== y?.forma)
      return `elemento ${i + 1}: ${x ? `«${x.forma}» alla riga ${x.riga} di ${nomi[0]}` : `niente in ${nomi[0]}`}, ${y ? `«${y.forma}» alla riga ${y.riga} di ${nomi[1]}` : `niente in ${nomi[1]}`}`;
  }
  return null;
}

/** Le destinazioni relative dei collegamenti Markdown di un testo, fuori dai blocchi di codice. */
export function collegamenti(testo: string): string[] {
  const fuoriDalCodice = testo.replaceAll("\r\n", "\n").replace(/^```[^\n]*\n[\s\S]*?^```$/gm, "");
  return [...fuoriDalCodice.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]!).filter((d) => !/^[a-z]+:/.test(d));
}

/** I collegamenti di un documento che non portano a un file; la destinazione vale dalla cartella del documento. */
export function collegamentiRotti(documento: string, testo: string): string[] {
  return collegamenti(testo).filter((d) => !existsSync(join(radice, dirname(documento), d.split("#")[0]!)));
}

const leggi = (f: string) => readFileSync(join(radice, f), "utf8");

for (const coppia of coppie) {
  test(`${coppia[0]} e ${coppia[1]} hanno la stessa forma`, () => {
    const a = forma(leggi(coppia[0]));
    const b = forma(leggi(coppia[1]));
    const conta = (x: readonly Elemento[], s: string) => x.filter((e) => e.forma.startsWith(s)).length;
    console.log(`${coppia[0]}: ${conta(a, "titolo")} titoli, ${conta(a, "voce")} voci, ${conta(a, "tabella")} righe di tabella; ${coppia[1]}: ${conta(b, "titolo")}, ${conta(b, "voce")}, ${conta(b, "tabella")}`);
    expect(conta(a, "titolo")).toBeGreaterThan(2);
    expect(primaDifferenza(a, b, coppia)).toBeNull();
  });
}

test("il confronto vede un titolo in meno, una voce in più e una tabella con una cella in meno", () => {
  const testo = leggi(coppie[0]![0]);
  const conTitoloInMeno = testo.replace(/\n## 5\. [^\n]*\n/, "\n");
  const conVoceInPiu = testo.replace("\n- ", "\n- una voce in più\n- ");
  const conCellaInMeno = testo.replace(/\n\| intero \|[^\n]*\|\n/, "\n| intero | due celle |\n");
  for (const alterato of [conTitoloInMeno, conVoceInPiu, conCellaInMeno]) {
    expect(alterato).not.toBe(testo);
    expect(primaDifferenza(forma(testo), forma(alterato), ["prima", "dopo"])).not.toBeNull();
  }
});

test("i collegamenti relativi dei documenti portano a un file che c'è, e quelli dei due README sono questi", () => {
  const documenti = coppie.flat();
  const rotti = documenti.flatMap((d) => collegamentiRotti(d, leggi(d)).map((c) => `${d}: ${c}`));
  console.log(`collegamenti relativi: ${documenti.map((d) => `${d} ${collegamenti(leggi(d)).length}`).join(", ")}`);
  expect(rotti).toEqual([]);
  const attesi = ["LICENSE", "LICENSE-DOCS", "docs/PER-COMINCIARE.md", "docs/GETTING-STARTED.md", "docs/GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md", "docs/GUIDE-TO-REPORTING-A-MALFUNCTION.md"];
  // Dopo la 1.0.1 i due README hanno anche il rimando alla loro sezione per scaricare e a quella del Mac, un secondo rimando alla guida per
  // cominciare e la figura della finestra in pausa, ciascuno nella sua lingua.
  expect(collegamenti(leggi("LEGGIMI.md")).sort()).toEqual(["README.md", ...attesi, "#scaricare-e-avviare", "#sul-mac", "docs/PER-COMINCIARE.md", "docs/img/it/finestra-in-pausa.png"].sort());
  expect(collegamenti(leggi("README.md")).sort()).toEqual(["LEGGIMI.md", ...attesi, "#download-and-start", "#on-the-mac", "docs/GETTING-STARTED.md", "docs/img/en/finestra-in-pausa.png"].sort());
});

test("il rilevatore vede un collegamento rotto vero, e non un indirizzo internet né un blocco di codice", () => {
  const testo = leggi("LEGGIMI.md");
  const conRotto = testo.replace("(LICENSE)", "(LICENSE-CHE-NON-C-E)");
  expect(conRotto).not.toBe(testo);
  expect(collegamentiRotti("LEGGIMI.md", conRotto)).toEqual(["LICENSE-CHE-NON-C-E"]);
  // Il documento conta: lo stesso collegamento vale dalla radice e non da `docs/`.
  expect(collegamentiRotti("docs/GUIDA-PER-LO-STUDENTE.md", "[licenza](LICENSE)")).toEqual(["LICENSE"]);
  expect(collegamenti("[sito](https://esempio.it)\n```text\n[finto](finto.md)\n```\n[vero](vero.md)\n")).toEqual(["vero.md"]);
});
