// La prova dello strumento a riga di comando estratto dal suo pacchetto, la stessa su Windows (`pacchetto.ts`) e su Linux
// (`archivio.ts`): chi la chiama estrae il pacchetto in una cartella con uno spazio nel nome, toglie dal PATH le cartelle
// che hanno Bun e dice dove guardare le tracce; qui si avvia l'eseguibile e si confronta con Bun dal repository.
//
// - `-h` mostra il modo d'uso col nome dell'eseguibile; un'opzione sbagliata esce 2; senza un comando esce 2; un testo
//   con un errore esce 1 col messaggio e la riga, senza scrivere; `stampa` di un file che non c'è esce 1;
// - i testi in «Accademico» dei cinque esempi forniti che ci stanno (scritti a mano in `ui/genera/attesi-di-accademico.ts`),
//   letti uno dopo l'altro in una sola libreria (`-o`, poi `-l` e `-r`), danno le stesse righe e la stessa libreria, byte
//   per byte, di `bun ./strumenti/algodesign-tools.ts accademico`;
// - `stampa` su un progetto del corpus, senza e con `--linguaggi`, scrive le stesse pagine, byte per byte, della stessa
//   riga con Bun;
// - `flowgorithm` su una cartella con tre file del corpus (uno che diventa un «mentre», uno che si converte solo con `-r`,
//   uno che non si converte), con `-o` e `-r`: esce 1, le righe e i due `.algo`, byte per byte, sono quelli di Bun, e i
//   `.algo` si aprono e passano il controllo statico senza errori;
// - le tracce: i nomi nuovi al primo livello delle cartelle date intorno ai soli avvii dell'eseguibile, che ha una cartella
//   temporanea sua (`cartella-temporanea.ts`): lì ogni nome è suo. In quella dell'utente, dove scrivono tutti, un nome
//   nuovo è una traccia solo se è quello dello strumento, altrimenti si scrive nel log. Controllo positivo, l'eseguibile
//   che scrive la sua uscita nella sua cartella temporanea.
//
// Che cosa NON guarda: le scritture dentro cartelle che c'erano già nelle radici delle tracce; una scrittura nella cartella
// temporanea dell'utente con un nome che non è quello dello strumento (è fra le informazioni del log); il lettore e la
// stampa oltre a questi casi (li provano le loro prove).

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { controlla, tetti } from "../core/controllo/controllo";
import { apri } from "../core/progetto/formato";
import { delCorpus } from "../ui/genera/attesi-di-accademico";
import { conLaTemporanea, divisiPerNome } from "./cartella-temporanea";

export interface ProvaDelloStrumento {
  /** Il nome della clausola nelle righe del log. */
  clausola: string;
  /** L'eseguibile estratto dal pacchetto. */
  exe: string;
  /** La cartella di lavoro, nuova, dentro la cartella con lo spazio nel nome. */
  lavoro: string;
  /** L'ambiente dei soli avvii dell'eseguibile, col PATH senza Bun. */
  ambiente: Record<string, string | undefined>;
  /** Quante cartelle del PATH di questo processo hanno Bun (0 è un rosso: la prova «senza Bun» non toglierebbe nulla). */
  cartelleConBun: number;
  /** Le cartelle delle tracce, per nome: se ne guardano i nomi al primo livello. */
  radiciDelleTracce: Readonly<Record<string, string>>;
  /** I nomi, fra le radici, delle cartelle temporanee dell'utente: lì scrivono anche gli altri programmi. */
  temporanee: readonly string[];
  /** La cartella `app` del repository, da cui corre Bun. */
  radice: string;
  esegui: (cmd: string[]) => Promise<{ codice: number; out: string; err: string }>;
  rosso: (clausola: string, motivo: string) => never;
  log: (testo: string) => void;
}

const impronta = (percorso: string) => createHash("sha256").update(readFileSync(percorso)).digest("hex");

/** Le radici delle tracce di Linux e del Mac, per nome. La casa e la cartella temporanea sempre; le cartelle dove un
 * programma scrive di solito solo se ci sono, perché di una radice si guardano i nomi al primo livello. Una cartella che
 * nasce si vede nella radice che la contiene: per questo su Linux c'è anche `~/.local` (con `~/.local` e senza
 * `~/.local/share`, una cartella nata in `~/.local/share` non si vedrebbe altrove). */
export function radiciDelleTracceDi(sistema: "linux" | "macos", casa: string, temporanea: string, esiste: (percorso: string) => boolean = existsSync): Record<string, string> {
  const candidate: Record<string, string> =
    sistema === "macos"
      ? { casa, "~/Library": join(casa, "Library"), "~/Library/Application Support": join(casa, "Library", "Application Support"), "~/Library/Caches": join(casa, "Library", "Caches"), tmp: temporanea }
      : { casa, "~/.config": join(casa, ".config"), "~/.local": join(casa, ".local"), "~/.local/share": join(casa, ".local", "share"), "~/.cache": join(casa, ".cache"), tmp: temporanea };
  return Object.fromEntries(Object.entries(candidate).filter(([n, c]) => n === "casa" || n === "tmp" || esiste(c)));
}

/** I nomi al primo livello di ogni radice. */
export const fotografiaDelleRadici = (radici: Readonly<Record<string, string>>): Record<string, Set<string>> =>
  Object.fromEntries(Object.entries(radici).map(([n, c]) => [n, new Set(readdirSync(c))]));

/** I nomi nati dopo la fotografia, come `<radice>/<nome>`. */
export const nomiNuoviNelleRadici = (radici: Readonly<Record<string, string>>, prima: Record<string, Set<string>>): string[] =>
  Object.entries(radici).flatMap(([n, c]) => readdirSync(c).filter((x) => !prima[n]!.has(x)).map((x) => `${n}/${x}`));

/** Il nome della cartella temporanea dello strumento fra le radici delle tracce. */
const temporaneaSua = "temporanea dello strumento";

/** La prova: rossa con `rosso`, verde con la descrizione di ciò che ha visto. */
export async function provaDelloStrumento(p: ProvaDelloStrumento): Promise<string> {
  const { clausola: C, exe, lavoro, radice, esegui, rosso, log } = p;
  const mancanti = Object.entries(p.radiciDelleTracce).filter(([, c]) => c === "" || !existsSync(c));
  if (mancanti.length > 0) rosso(C, `manca una delle cartelle delle tracce: ${JSON.stringify(p.radiciDelleTracce)}`);
  const dellUtente = Object.fromEntries(Object.entries(p.radiciDelleTracce).filter(([n]) => p.temporanee.includes(n)));
  if (Object.keys(dellUtente).length === 0) rosso(C, `la cartella temporanea (${p.temporanee.join(", ")}) non è fra le radici delle tracce`);
  // Lo strumento ha una cartella temporanea sua, che prende il posto di quella dell'utente fra le radici.
  const cartellaSua = join(lavoro, "temporanea");
  mkdirSync(cartellaSua);
  const ambiente = conLaTemporanea(p.ambiente, cartellaSua);
  const radiciDelleTracce = { ...Object.fromEntries(Object.entries(p.radiciDelleTracce).filter(([n]) => !(n in dellUtente))), [temporaneaSua]: cartellaSua };
  const fotografia = () => fotografiaDelleRadici(radiciDelleTracce);
  const nomiNuovi = (prima: Record<string, Set<string>>) => nomiNuoviNelleRadici(radiciDelleTracce, prima);
  const lancia = async (cmd: string[]) => {
    log(`$ ${cmd.join(" ")} (cwd ${lavoro})`);
    const q = Bun.spawn({ cmd, cwd: lavoro, env: ambiente, stdout: "pipe", stderr: "pipe" });
    const [out, err, codice] = await Promise.all([new Response(q.stdout).text(), new Response(q.stderr).text(), q.exited]);
    const uscita = `${out}${err}`.replace(/\r/g, "").trim();
    log(`${uscita}\n(exit ${codice})`);
    return { codice, uscita };
  };
  // I testi dei cinque esempi forniti che ci stanno, coi nomi dei file dati, e il testo con un errore alla riga 4.
  const esempi = ["tappa-1/overflow-fattoriale", "tappa-1/condizione-intero", "tappa-1/condizione-booleano", "tappa-3/tre-livelli", "tappa-4/ricorsione-senza-uscita"];
  const testi = esempi.map((e) => {
    const atteso = delCorpus[e];
    if (atteso === undefined) return rosso(C, `manca il testo atteso di ${e} in ui/genera/attesi-di-accademico.ts`);
    const file = join(lavoro, `${e.split("/")[1]!.replaceAll("-", "_")}.txt`);
    writeFileSync(file, atteso.it);
    return file;
  });
  const rotto = join(lavoro, "testo con un errore.txt");
  writeFileSync(rotto, "variable x: integer\nx ← 1\nwhile x < 3 do\n    x = x + 1\nend while\n");

  // Le stesse letture con Bun dal repository: le righe e la libreria di confronto, fuori dalla finestra delle tracce. Le
  // due librerie hanno lo stesso nome in due cartelle: il nome del file d'uscita è il nome della libreria.
  const righeDiBun: string[] = [];
  mkdirSync(join(lavoro, "con bun"));
  mkdirSync(join(lavoro, "con lo strumento"));
  const libreriaDiBun = join(lavoro, "con bun", "esercizi.algo");
  for (const [i, t] of testi.entries()) {
    const r = await esegui([process.execPath, "./strumenti/algodesign-tools.ts", "accademico", t, ...(i === 0 ? ["-o", libreriaDiBun] : ["-l", libreriaDiBun]), "-r"]);
    if (r.codice !== 0) rosso(C, `bun ./strumenti/algodesign-tools.ts accademico su ${t} esce ${r.codice} (dettaglio nel log)`);
    righeDiBun.push(`${r.out}${r.err}`.replace(/\r/g, "").trim().replaceAll(libreriaDiBun, "<libreria>"));
  }

  // `flowgorithm`: tre file del corpus in una cartella con uno spazio nel nome; Bun prima, fuori dalla finestra delle tracce.
  const fileDiFlowgorithm = ["t-per-contatore-assegnato.fprg", "d-nome-riservato.fprg", "n-sin.fprg"];
  const cartellaFprg = join(lavoro, "file di flowgorithm");
  mkdirSync(cartellaFprg);
  for (const f of fileDiFlowgorithm) cpSync(join(radice, "casi-flowgorithm", f), join(cartellaFprg, f));
  const algoDiBun = join(lavoro, "flowgorithm con bun");
  const algoDelloStrumento = join(lavoro, "flowgorithm con lo strumento");
  mkdirSync(algoDiBun);
  mkdirSync(algoDelloStrumento);
  const fgDiBun = await esegui([process.execPath, "./strumenti/algodesign-tools.ts", "flowgorithm", cartellaFprg, "-o", algoDiBun, "-r"]);
  if (fgDiBun.codice !== 1) rosso(C, `bun ./strumenti/algodesign-tools.ts flowgorithm esce ${fgDiBun.codice} invece di 1 (dettaglio nel log)`);
  const righeFgDiBun = `${fgDiBun.out}${fgDiBun.err}`.replace(/\r/g, "").trim().replaceAll(algoDiBun, "<uscita>");

  const prima = fotografia();
  const primaDellUtente = fotografiaDelleRadici(dellUtente);
  const fg = await lancia([exe, "flowgorithm", cartellaFprg, "-o", algoDelloStrumento, "-r"]);
  const aiuto = await lancia([exe, "accademico", "-h"]);
  const sbagliata = await lancia([exe, "accademico", "-x"]);
  const errore = await lancia([exe, "accademico", rotto]);
  const senzaComando = await lancia([exe]);
  const stampaSbagliata = await lancia([exe, "stampa", join(lavoro, "non c'e.algo")]);
  const libreria = join(lavoro, "con lo strumento", "esercizi.algo");
  const righe: string[] = [];
  for (const [i, t] of testi.entries()) {
    const r = await lancia([exe, "accademico", t, ...(i === 0 ? ["-o", libreria] : ["-l", libreria]), "-r"]);
    if (r.codice !== 0) rosso(C, `lo strumento su ${t} esce ${r.codice}: ${r.uscita}`);
    righe.push(r.uscita.replaceAll(libreria, "<libreria>"));
  }
  // `stampa`: le stesse pagine di Bun, byte per byte, senza `--linguaggi` (le colonne e la pagina di prova) e con, con un
  // progetto che ha uno spazio nel nome.
  const progetto = join(lavoro, "il progetto.algo");
  cpSync(join(radice, "casi", "tappa-3", "tre-livelli.algo"), progetto);
  const paginaDiBun = join(lavoro, "con bun");
  const pagineDelloStrumento = join(lavoro, "con lo strumento");
  const scelte: readonly (readonly string[])[] = [[], ["--linguaggi", "pseudocodice", "c"]];
  for (const scelta of scelte) {
    const r = await lancia([exe, "stampa", progetto, ...scelta, "-o", pagineDelloStrumento]);
    const attese = scelta.length === 0 ? 2 : 1;
    const scritte = r.uscita.split("\n").filter((x) => x.startsWith("SCRITTO "));
    if (r.codice !== 0 || scritte.length !== attese) rosso(C, `stampa ${scelta.join(" ")} esce ${r.codice}, con ${scritte.length} pagine scritte invece di ${attese}: «${r.uscita}»`);
  }
  const { suoi, altrui } = divisiPerNome(nomiNuoviNelleRadici(dellUtente, primaDellUtente), "algodesign-tools");
  const tracce = [...nomiNuovi(prima), ...suoi];
  if (altrui.length > 0) log(`nati intanto nella cartella temporanea dell'utente, di altri programmi (informazione): ${altrui.join(", ")}`);
  for (const scelta of scelte) {
    const r = await esegui([process.execPath, "./strumenti/algodesign-tools.ts", "stampa", progetto, ...scelta, "-o", paginaDiBun]);
    if (r.codice !== 0) rosso(C, `bun ./strumenti/algodesign-tools.ts stampa ${scelta.join(" ")} esce ${r.codice} (dettaglio nel log)`);
  }
  const pagine = readdirSync(pagineDelloStrumento).filter((f) => f.endsWith(".html")).sort();
  const pagineDiBun = readdirSync(paginaDiBun).filter((f) => f.endsWith(".html")).sort();
  if (!pagine.includes("il progetto (prova).html") || pagine.length !== scelte.length + 1 || pagine.join() !== pagineDiBun.join()) rosso(C, `le pagine sono ${pagine.join(", ")} invece di ${pagineDiBun.join(", ")}, con la pagina di prova`);
  for (const f of pagine) if (impronta(join(pagineDelloStrumento, f)) !== impronta(join(paginaDiBun, f))) rosso(C, `la pagina «${f}» dello strumento non è quella di bun, byte per byte`);
  // Controllo positivo, nella stessa finestra: l'uscita scritta nella sua cartella temporanea si deve vedere.
  const marcatore = `algodesign-tools-prova-${process.pid}.algo`;
  const nellaTemporanea = join(cartellaSua, marcatore);
  await lancia([exe, "accademico", testi[0]!, "-o", nellaTemporanea]);
  const acceso = nomiNuovi(prima).includes(`${temporaneaSua}/${marcatore}`);
  rmSync(nellaTemporanea, { force: true });

  if (p.cartelleConBun === 0) rosso(C, "nel PATH di questo processo nessuna cartella ha Bun: la prova «senza Bun» non toglierebbe nulla");
  if (aiuto.codice !== 0 || !aiuto.uscita.includes("algodesign-tools accademico <testo.txt> [-l libreria.algo]")) rosso(C, `-h esce ${aiuto.codice} senza il modo d'uso col nome dell'eseguibile: «${aiuto.uscita.slice(0, 200)}»`);
  if (sbagliata.codice !== 2 || !sbagliata.uscita.includes("algodesign-tools accademico <testo.txt>")) rosso(C, `un'opzione sbagliata esce ${sbagliata.codice} senza il modo d'uso`);
  if (errore.codice !== 1 || !errore.uscita.includes("riga 4") || existsSync(join(lavoro, "testo con un errore.algo"))) rosso(C, `il testo con un errore esce ${errore.codice}: «${errore.uscita}»`);
  if (senzaComando.codice !== 2) rosso(C, `senza un comando esce ${senzaComando.codice}: «${senzaComando.uscita.slice(0, 200)}»`);
  if (stampaSbagliata.codice !== 1 || !stampaSbagliata.uscita.startsWith("ERRORE")) rosso(C, `stampa di un file che non c'è esce ${stampaSbagliata.codice}: «${stampaSbagliata.uscita.slice(0, 200)}»`);
  const diverse = righe.map((r, i) => (r === righeDiBun[i] ? null : `${testi[i]}: «${r}» invece di «${righeDiBun[i]}»`)).filter((d) => d !== null);
  if (diverse.length > 0) rosso(C, `righe diverse da quelle di bun: ${diverse.join("; ")}`);
  if (!existsSync(libreria) || impronta(libreria) !== impronta(libreriaDiBun)) {
    const a = existsSync(libreria) ? readFileSync(libreria, "utf8").split("\n") : [];
    const b = readFileSync(libreriaDiBun, "utf8").split("\n");
    const i = a.findIndex((r, k) => r !== b[k]);
    rosso(C, `la libreria dello strumento non è quella di bun, byte per byte: prima differenza alla riga ${i + 1}, «${a[i]}» invece di «${b[i]}»`);
  }
  // `flowgorithm`: esito 1 (un file non si converte), le righe di Bun, gli stessi `.algo` byte per byte, che passano il controllo.
  if (fg.codice !== 1) rosso(C, `flowgorithm esce ${fg.codice} invece di 1: «${fg.uscita}»`);
  if (fg.uscita.replaceAll(algoDelloStrumento, "<uscita>") !== righeFgDiBun) rosso(C, `flowgorithm: righe «${fg.uscita}» invece di quelle di bun «${righeFgDiBun}»`);
  const algo = readdirSync(algoDelloStrumento).sort();
  const algoAttesi = readdirSync(algoDiBun).sort();
  if (algo.length !== fileDiFlowgorithm.length - 1 || algo.join() !== algoAttesi.join()) rosso(C, `flowgorithm: scritti ${algo.join(", ")} invece di ${algoAttesi.join(", ")} (${fileDiFlowgorithm.length - 1} attesi)`);
  const controllati: string[] = [];
  for (const f of algo) {
    if (impronta(join(algoDelloStrumento, f)) !== impronta(join(algoDiBun, f))) rosso(C, `flowgorithm: ${f} dello strumento non è quello di bun, byte per byte`);
    const a = apri(readFileSync(join(algoDelloStrumento, f), "utf8"));
    if (!a.ok) rosso(C, `flowgorithm: ${f} non si apre`);
    const c = controlla((a as { progetto: Parameters<typeof controlla>[0] }).progetto, tetti);
    const quanti = c.fuoriTappa ? -1 : c.errori.length;
    if (quanti !== 0) rosso(C, `flowgorithm: ${f} ha ${quanti < 0 ? "costrutti fuori tappa" : `${quanti} errori statici`}`);
    controllati.push(`${f} ${statSync(join(algoDelloStrumento, f)).size} byte`);
  }
  if (!acceso) rosso(C, `controllo positivo delle tracce SPENTO: l'uscita scritta nella ${temporaneaSua} non si vede`);
  if (tracce.length > 0) rosso(C, `lo strumento lascia tracce: ${tracce.join(", ")}`);
  return `PATH senza le ${p.cartelleConBun} cartelle con Bun | -h esce 0 col modo d'uso; -x esce 2; il testo con un errore esce 1 («${errore.uscita}») | ${testi.length} testi in una libreria: righe e libreria (${statSync(libreria).size} byte, sha256 ${impronta(libreria)}) uguali a quelle di bun | stampa: ${pagine.length} pagine uguali a quelle di bun (${pagine.join(", ")}) | flowgorithm su ${fileDiFlowgorithm.length} file esce 1: righe uguali a quelle di bun, ${controllati.length} .algo uguali e senza errori statici (${controllati.join(", ")}) | tracce fuori dalla cartella 0 in ${Object.keys(radiciDelleTracce).join(", ")} (nella cartella temporanea dell'utente, di altri programmi: ${altrui.length}), controllo positivo acceso`;
}
