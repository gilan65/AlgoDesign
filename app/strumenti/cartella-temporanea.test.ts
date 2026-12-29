// La cartella temporanea data a un programma provato: due processi veri scrivono nello stesso momento, uno con l'ambiente del
// programma provato e uno con quello dell'utente. Il primo lascia una traccia, il secondo è un altro programma.
import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { conLaTemporanea, divisiPerNome } from "./cartella-temporanea";
import { fotografiaDelleRadici, nomiNuoviNelleRadici } from "./prova-dello-strumento";

const create: string[] = [];
afterEach(() => {
  for (const c of create.splice(0)) rmSync(c, { recursive: true, force: true });
});

/** Un processo a sé che scrive `nome` nella cartella temporanea che trova da solo. */
async function scrive(nome: string, ambiente: Record<string, string | undefined>): Promise<void> {
  const codice = "require('node:fs').writeFileSync(require('node:path').join(require('node:os').tmpdir(), process.argv.at(-1)), 'x')";
  const q = Bun.spawn({ cmd: [process.execPath, "-e", codice, nome], env: ambiente, stdout: "ignore", stderr: "pipe" });
  const [errore, uscita] = await Promise.all([new Response(q.stderr).text(), q.exited]);
  if (uscita !== 0) throw new Error(errore);
}

test("un file del programma provato nasce nella sua cartella temporanea, quello di un altro programma in quella dell'utente", async () => {
  const base = mkdtempSync(join(tmpdir(), "algodesign-temporanea-"));
  create.push(base);
  const [sua, dellUtente] = [join(base, "sua"), join(base, "dell'utente")];
  for (const c of [sua, dellUtente]) mkdirSync(c);
  // La cartella temporanea «dell'utente» è una cartella della prova: quella vera non si tocca.
  const utente = conLaTemporanea(process.env, dellUtente);
  const provato = conLaTemporanea(utente, sua);
  const radici = { sua, utente: dellUtente };
  const prima = fotografiaDelleRadici(radici);
  await Promise.all([scrive("traccia.txt", provato), scrive("dd_BackgroundDownload_1.log", utente)]);
  expect(nomiNuoviNelleRadici(radici, prima)).toEqual(["sua/traccia.txt", "utente/dd_BackgroundDownload_1.log"]);
  expect(readdirSync(sua)).toEqual(["traccia.txt"]);
});

test("ogni avvio del programma provato ha l'ambiente con la cartella temporanea sua", () => {
  // Le sonde delle due prove scrivono con un processo a parte o con un percorso dato: non vedrebbero un avvio con
  // l'ambiente dell'utente, che lascerebbe le tracce fuori dalla cartella guardata.
  const avvii = (file: string, chi: RegExp) => [...readFileSync(join(import.meta.dir, file), "utf8").matchAll(chi)].map((m) => m[0].replace(/\s+/g, " "));
  const dellApp = avvii("prova-portabile.ts", /Bun\.spawn(?:Sync)?\(\[eseguibile\b[^;]*;/g);
  const delloStrumento = avvii("prova-dello-strumento.ts", /Bun\.spawn(?:Sync)?\([^;]*cwd: lavoro[^;]*;/g);
  expect([dellApp.length, delloStrumento.length]).toEqual([2, 1]);
  expect(dellApp.filter((a) => !/env: (?:ambienteDellApp\b|\{ \.\.\.ambienteDellApp\b)/.test(a))).toEqual([]);
  expect(delloStrumento.filter((a) => !/env: ambiente\b[^D]/.test(a))).toEqual([]);
});

test("le variabili della cartella temporanea di prima si tolgono comunque siano scritte; le altre restano", () => {
  expect(conLaTemporanea({ Temp: "a", tmp: "b", TMPDIR: "c", Path: "p", TEMPO: "t" }, "nuova")).toEqual({ Path: "p", TEMPO: "t", TMPDIR: "nuova", TMP: "nuova", TEMP: "nuova" });
});

test("nella cartella temporanea dell'utente è una traccia solo il nome del programma provato", () => {
  const nati = ["tmp/com.apple.remotemanagement.SecuritySubscriber", "tmp/AlgoDesign-Tools-1.txt"];
  expect(divisiPerNome(nati, "algodesign-tools")).toEqual({ suoi: ["tmp/AlgoDesign-Tools-1.txt"], altrui: ["tmp/com.apple.remotemanagement.SecuritySubscriber"] });
});
