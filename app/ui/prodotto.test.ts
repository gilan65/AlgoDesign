// La versione del prodotto ha una fonte sola, `package.json`, e ogni copia deve dire lo stesso numero:
// - la configurazione di Tauri, che la legge da `package.json` (e la scrive nelle proprietà dell'eseguibile), o che
//   porterebbe un numero suo;
// - `shell/Cargo.toml`, che non sa leggerla da altrove e ne tiene una copia, e `shell/Cargo.lock`, che Cargo riscrive
//   da `Cargo.toml` al primo comando (un lock vecchio nel commit della release fa cambiare l'albero durante il build);
// - la finestra «Informazioni su AlgoDesign», nelle due lingue, col numero di build e la data della versione;
// - i nomi del pacchetto della release (la cartella in `dist/`, lo zip e la cartella dentro lo zip), che lo strumento
//   del pacchetto ricava da `package.json` con `nomiDelPacchetto`.
// Controllo positivo: una versione alterata in ognuna delle copie, una alla volta, esce rossa col nome del file; per i
// nomi del pacchetto, un nome con una versione sua esce rosso.
//
// Le altre prove: il nome dell'app, uguale nei punti dove è scritto; i nomi dei file delle licenze nella finestra,
// appaiati con l'elenco del pacchetto; il copyright, uguale nel LICENSE, nella configurazione di Tauri (le proprietà
// dell'eseguibile) e nella finestra; il testo della politica di sicurezza dei contenuti, direttiva per direttiva.
//
// CHE COSA NON GUARDA:
// - le proprietà dell'eseguibile costruito: le confronta con `package.json` e `tauri.conf.json` lo strumento del
//   pacchetto, quando lo compone (rosso se diverse), non qui;
// - che la data della versione sia quella vera del rilascio: si cambia a mano, insieme alla versione.
import { expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { act, render } from "@testing-library/react";
import { en } from "../i18n/en";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { nomeApplicazione } from "../core/applicazione";
import { FinestraInformazioni } from "./finestre/FinestraInformazioni";
import {
  cartellaDelleGuide,
  contenutoDelleGuide,
  contenutoDelleGuideDelloStrumento,
  elencoDelloStrumento,
  elencoDelloStrumentoDiLinux,
  elencoDelNucleo,
  elencoDelPacchetto,
  elencoDiLinux,
  guideDelloStrumento,
  nomiDelloStrumento,
  nomiDelloStrumentoDiLinux,
  nomiDelloStrumentoDelMac,
  nomiDelMac,
  nomiDelNucleo,
  nomiDelPacchetto,
  nomiDiLinux,
  testiDelloStrumento,
  testiDelNucleo,
} from "../strumenti/elenco-del-pacchetto";
import { politicaDelProdotto } from "../strumenti/politica";
import { dataConPreposizione, dataDellaVersione, dataMostrata, versione, versioneDiProva } from "./prodotto";

const app = join(import.meta.dir, "..");
const leggi = (percorso: string) => readFileSync(join(app, percorso), "utf8");

/** I file della versione, come stanno sul disco. */
const file = (): Record<string, string> => ({
  "package.json": leggi("package.json"),
  "shell/tauri.conf.json": leggi("shell/tauri.conf.json"),
  "shell/Cargo.toml": leggi("shell/Cargo.toml"),
  "shell/Cargo.lock": leggi("shell/Cargo.lock"),
});

/** La versione di ogni copia, letta dai testi dati (la configurazione di Tauri che rimanda a un `package.json` si
 * risolve sui testi dati, non sul disco); `null` se il file non la dice. I nomi del pacchetto vengono da `nomi`
 * applicata al `package.json` dato. */
function copie(testi: Record<string, string>, nomi = nomiDelPacchetto): Record<string, string | null> {
  const pacchetto = JSON.parse(testi["package.json"]!).version ?? null;
  const tauri: unknown = JSON.parse(testi["shell/tauri.conf.json"]!).version;
  const rimandoDiTauri = typeof tauri === "string" && tauri.endsWith("package.json") ? join(dirname("shell/tauri.conf.json"), tauri).replaceAll("\\", "/") : null;
  const n = nomi(testi["package.json"]!);
  return {
    "package.json": pacchetto,
    "shell/tauri.conf.json": rimandoDiTauri !== null ? (JSON.parse(testi[rimandoDiTauri] ?? "{}").version ?? null) : typeof tauri === "string" ? tauri : null,
    "shell/Cargo.toml": /^version = "([^"]+)"$/m.exec(testi["shell/Cargo.toml"]!)?.[1] ?? null,
    "shell/Cargo.lock": /^name = "algodesign"\r?\nversion = "([^"]+)"$/m.exec(testi["shell/Cargo.lock"]!)?.[1] ?? null,
    "cartella del pacchetto": n.cartella,
    "zip del pacchetto": /^AlgoDesign-(.+)-windows-x64\.zip$/.exec(n.zip)?.[1] ?? null,
    "cartella nello zip": /^AlgoDesign-(.+)$/.exec(n.cartellaNelloZip)?.[1] ?? null,
  };
}

/** Le copie che non dicono la versione della fonte. */
const discordi = (c: Record<string, string | null>) => Object.entries(c).filter(([, v]) => v !== c["package.json"] || v === null).map(([f, v]) => `${f}: ${v}`);

test("la versione è la stessa in package.json, nella configurazione di Tauri, in Cargo.toml e nei nomi del pacchetto; alterata in una copia, la prova lo dice", () => {
  const c = copie(file());
  console.log(`versione: ${JSON.stringify(c)}`);
  expect(discordi(c)).toEqual([]);
  expect(c["package.json"]).toBe(versione);
  // La configurazione di Tauri non ha un numero suo: lo legge dalla fonte.
  expect(JSON.parse(file()["shell/tauri.conf.json"]!).version).toBe("../package.json");

  // Controlli positivi: una versione alterata in ogni copia, una alla volta.
  const altrove = "9.9.9-prova";
  const alterati: Record<string, (t: string) => string> = {
    "package.json": (t) => t.replace(/"version": "[^"]+"/, `"version": "${altrove}"`),
    "shell/tauri.conf.json": (t) => t.replace(/"version": "[^"]+"/, `"version": "${altrove}"`),
    "shell/Cargo.toml": (t) => t.replace(/^version = "[^"]+"$/m, `version = "${altrove}"`),
    "shell/Cargo.lock": (t) => t.replace(/^(name = "algodesign"\r?\nversion = )"[^"]+"$/m, `$1"${altrove}"`),
  };
  const colti = Object.entries(alterati).map(([f, altera]) => {
    const testi = file();
    testi[f] = altera(testi[f]!);
    return discordi(copie(testi));
  });
  // Alterata la fonte, la configurazione di Tauri e i nomi del pacchetto la seguono: discordano Cargo.toml e il lock.
  expect(colti).toEqual([
    [`shell/Cargo.toml: ${versione}`, `shell/Cargo.lock: ${versione}`],
    [`shell/tauri.conf.json: ${altrove}`],
    [`shell/Cargo.toml: ${altrove}`],
    [`shell/Cargo.lock: ${altrove}`],
  ]);
  // Nomi del pacchetto con una versione loro, non quella della fonte: discordano tutti e tre.
  const nomiAltrove = (t: string) => ({ ...nomiDelPacchetto(t), cartella: altrove, zip: `AlgoDesign-${altrove}-windows-x64.zip`, cartellaNelloZip: `AlgoDesign-${altrove}` });
  expect(discordi(copie(file(), nomiAltrove))).toEqual([`cartella del pacchetto: ${altrove}`, `zip del pacchetto: ${altrove}`, `cartella nello zip: ${altrove}`]);
});

test("i nomi del pacchetto dello strumento seguono la versione; l'eseguibile ha i tre numeri e uno zero", () => {
  const s = nomiDelloStrumento(file()["package.json"]!);
  expect(s).toEqual({
    versione,
    versioneDellEseguibile: `${/^\d+\.\d+\.\d+/.exec(versione)![0]}.0`,
    cartella: `${versione}-tools`,
    zip: `AlgoDesign-Tools-${versione}-windows.zip`,
    cartellaNelloZip: `AlgoDesign-Tools-${versione}`,
  });
  // Controllo positivo: un'altra versione cambia tutti i nomi; una definitiva ha la stessa versione dell'eseguibile.
  const conVersione = (v: string) => nomiDelloStrumento(JSON.stringify({ version: v }));
  expect(conVersione("9.9.9-prova")).toEqual({ versione: "9.9.9-prova", versioneDellEseguibile: "9.9.9.0", cartella: "9.9.9-prova-tools", zip: "AlgoDesign-Tools-9.9.9-prova-windows.zip", cartellaNelloZip: "AlgoDesign-Tools-9.9.9-prova" });
  expect(conVersione("1.0.0").versioneDellEseguibile).toBe("1.0.0.0");
  // Le tre guide dello strumento stanno in ogni pacchetto, e quello dello strumento ha le licenze come quello dell'app.
  // (dalla 1.1.0 nella cartella `guide/` di ciascuno, coi loro elenchi)
  for (const g of guideDelloStrumento) for (const elenco of [contenutoDelleGuide, contenutoDelleGuideDelloStrumento]) expect(elenco).toContain(g);
  for (const elenco of [elencoDelPacchetto, elencoDelloStrumento, elencoDiLinux]) expect(elenco).toContain(`${cartellaDelleGuide}/`);
  expect(elencoDelloStrumento.filter((v) => v.startsWith("LICEN")).sort()).toEqual(elencoDelPacchetto.filter((v) => v.startsWith("LICEN")).sort());
});

test("l'archivio dello strumento per Linux ha i nomi della versione e le voci di Windows con l'eseguibile senza estensione", () => {
  expect(nomiDelloStrumentoDiLinux(file()["package.json"]!)).toEqual({ versione, cartella: `${versione}-tools-linux`, archivio: `AlgoDesign-Tools-${versione}-linux-x64.tar.gz`, cartellaNellArchivio: `AlgoDesign-Tools-${versione}` });
  // Controllo positivo: un'altra versione cambia tutti i nomi.
  expect(nomiDelloStrumentoDiLinux(JSON.stringify({ version: "9.9.9-prova" }))).toEqual({ versione: "9.9.9-prova", cartella: "9.9.9-prova-tools-linux", archivio: "AlgoDesign-Tools-9.9.9-prova-linux-x64.tar.gz", cartellaNellArchivio: "AlgoDesign-Tools-9.9.9-prova" });
  // Le stesse voci, per elementi: una sola cambia, l'eseguibile.
  expect(elencoDelloStrumentoDiLinux.filter((v) => !elencoDelloStrumento.includes(v))).toEqual(["algodesign-tools"]);
  expect(elencoDelloStrumento.filter((v) => !elencoDelloStrumentoDiLinux.includes(v))).toEqual(["algodesign-tools.exe"]);
  // I testi brevi dello strumento ci sono nelle due cartelle dei testi, e la cartella dell'archivio dell'app non è presa
  // dal nome dello strumento (la raccolta li chiede per nome, uno per uno).
  for (const sistema of ["windows", "linux", "macos"]) expect(Object.keys(testiDelloStrumento).filter((t) => !existsSync(join(app, "..", "rilascio", sistema, t)))).toEqual([]);
  expect(nomiDelloStrumentoDiLinux(file()["package.json"]!).archivio.startsWith(`AlgoDesign-${versione}-`)).toBe(false);
});

test("i nomi del pacchetto del nucleo seguono la versione, e i suoi testi brevi diventano quelli dell'elenco", () => {
  const n = nomiDelNucleo(file()["package.json"]!);
  expect(n).toEqual({ versione, cartella: `${versione}-core`, zip: `AlgoDesign-Core-${versione}.zip`, cartellaNelloZip: `AlgoDesign-Core-${versione}` });
  // Controllo positivo: un'altra versione cambia tutti i nomi.
  expect(nomiDelNucleo(JSON.stringify({ version: "9.9.9-prova" }))).toEqual({ versione: "9.9.9-prova", cartella: "9.9.9-prova-core", zip: "AlgoDesign-Core-9.9.9-prova.zip", cartellaNelloZip: "AlgoDesign-Core-9.9.9-prova" });
  // Le destinazioni dei testi brevi stanno nell'elenco, e ogni testo è nella cartella dei testi di Windows.
  expect(Object.values(testiDelNucleo).filter((d) => !elencoDelNucleo.includes(d))).toEqual([]);
  expect(Object.keys(testiDelNucleo).filter((t) => !existsSync(join(app, "..", "rilascio", "windows", t)))).toEqual([]);
  // Il nome dello zip non deve entrare nella raccolta della release, che ne vuole uno solo: `AlgoDesign-*-windows-x64.zip`.
  expect(n.zip.endsWith("-windows-x64.zip")).toBe(false);
});

/** Il nome dell'app in ogni punto dove è scritto, letto dai testi dati; `null` se il punto non lo dice. */
function nomi(testi: Record<string, string>): Record<string, string | null> {
  const conf = JSON.parse(testi["shell/tauri.conf.json"]!) as { productName?: string; bundle?: { publisher?: string } };
  return {
    "core/applicazione.ts": /^export const nomeApplicazione = "([^"]+)";$/m.exec(testi["core/applicazione.ts"]!)?.[1] ?? null,
    "index.html": /<title>([^<]+)<\/title>/.exec(testi["index.html"]!)?.[1] ?? null,
    "shell/src/main.rs": /\.title\("([^"]+)"\)/.exec(testi["shell/src/main.rs"]!)?.[1] ?? null,
    "shell/tauri.conf.json productName": conf.productName ?? null,
    "shell/tauri.conf.json publisher": conf.bundle?.publisher ?? null,
  };
}

test("il nome dell'app è lo stesso nel nucleo, nella pagina, nella finestra del guscio e nella configurazione di Tauri; cambiato in un punto, la prova lo dice", () => {
  const testi = () => ({
    "core/applicazione.ts": leggi("core/applicazione.ts"),
    "index.html": leggi("index.html"),
    "shell/src/main.rs": leggi("shell/src/main.rs"),
    "shell/tauri.conf.json": leggi("shell/tauri.conf.json"),
  });
  const discordanti = (n: Record<string, string | null>) => Object.entries(n).filter(([, v]) => v !== nomeApplicazione || v === null).map(([p, v]) => `${p}: ${v}`);
  const n = nomi(testi());
  console.log(`nome dell'app: ${JSON.stringify(n)}`);
  expect(discordanti(n)).toEqual([]);
  // Controllo positivo: il nome cambiato in ogni punto, uno alla volta, esce col nome del punto.
  const altrove = "AltroNome";
  const alterati: [string, string, (t: string) => string][] = [
    ["core/applicazione.ts", "core/applicazione.ts", (t) => t.replace(/nomeApplicazione = "[^"]+"/, `nomeApplicazione = "${altrove}"`)],
    ["index.html", "index.html", (t) => t.replace(/<title>[^<]+<\/title>/, `<title>${altrove}</title>`)],
    ["shell/src/main.rs", "shell/src/main.rs", (t) => t.replace(/\.title\("[^"]+"\)/, `.title("${altrove}")`)],
    ["shell/tauri.conf.json", "shell/tauri.conf.json productName", (t) => t.replace(/"productName": "[^"]+"/, `"productName": "${altrove}"`)],
    ["shell/tauri.conf.json", "shell/tauri.conf.json publisher", (t) => t.replace(/"publisher": "[^"]+"/, `"publisher": "${altrove}"`)],
  ];
  for (const [file, punto, altera] of alterati) {
    const t: Record<string, string> = testi();
    t[file] = altera(t[file]!);
    expect(discordanti(nomi(t))).toEqual([`${punto}: ${altrove}`]);
  }
});

test("i file delle licenze che la finestra nomina sono quelli del pacchetto, e il copyright è uno in quattro posti", () => {
  // I nomi in maiuscolo col trattino, con l'estensione se c'è (LICENSE, LICENSE-DOCS, LICENZE-DI-TERZE-PARTI.txt), nei
  // due testi della finestra, appaiati nei due versi con le voci del pacchetto che sono licenze.
  const nomina = (t: string) => [...new Set(t.match(/\bLICEN[A-Z-]*(\.txt)?\b/g) ?? [])].sort();
  const licenze = elencoDelPacchetto.filter((v) => v.startsWith("LICEN")).sort();
  for (const testi of [it, en]) expect(nomina(`${testi.informazioniFile} ${testi.informazioniDocumenti}`)).toEqual(licenze);
  expect(licenze.length).toBe(3);
  // Dove sono non si dice: sul Mac, copiata l'app in Applicazioni, accanto a lei non ci sono.
  for (const testi of [it, en]) expect(`${testi.informazioniFile} ${testi.informazioniDocumenti}`).not.toMatch(/accanto|next to/);
  // Controllo positivo: un nome cambiato in un testo solo esce dall'appaiamento.
  const alterato = nomina(`${it.informazioniFile.replace("LICENZE-DI-TERZE-PARTI.txt", "LICENZE-DI-TERZE-PARTI")} ${it.informazioniDocumenti}`);
  expect(alterato).toEqual(["LICENSE", "LICENSE-DOCS", "LICENZE-DI-TERZE-PARTI"]);
  expect(alterato).not.toEqual(licenze);

  // Il copyright: nel LICENSE, nelle proprietà dell'eseguibile (tauri.conf.json) e nella finestra, nelle due lingue.
  const nelLicense = /^Copyright \(c\) (\d{4}) (.+)$/m.exec(readFileSync(join(app, "..", "LICENSE"), "utf8"));
  const conf = JSON.parse(file()["shell/tauri.conf.json"]!) as { bundle: { publisher: string; copyright: string } };
  expect(nelLicense).not.toBeNull();
  const copyright = `© ${nelLicense![1]} ${nelLicense![2]}`;
  expect(conf.bundle.copyright).toBe(copyright);
  for (const testi of [it, en]) expect(testi.informazioniLicenza.endsWith(` · ${copyright}`)).toBe(true);
  // La società nelle proprietà è il nome del prodotto: non c'è una società.
  expect(conf.bundle.publisher).toBe("AlgoDesign");
});

test("la politica di sicurezza dei contenuti è quella scritta qui, direttiva per direttiva", () => {
  // Scritta a mano: una direttiva allargata (`'unsafe-inline'`, `'unsafe-eval'`, un indirizzo in più) cambia il testo, e
  // nessuna prova nei motori o sul prodotto la vedrebbe (provano lo stile in linea, non le altre direttive).
  // Le direttive per sorgente, nell'ordine della politica: prima quelle della pagina stessa, poi i comandi del guscio,
  // poi quelle chiuse. Le immagini anche da `blob:`: il PNG del flowchart esportato è l'SVG del nucleo in un'immagine
  // fatta nella pagina (`ui/disegno/esporta.ts`); le immagini `data:` e da fuori restano fermate (le sonde).
  const dallaPagina = ["default-src", "script-src", "style-src", "img-src", "font-src"];
  const chiuse = ["object-src", "base-uri", "form-action"];
  const attese = [...dallaPagina.map((d) => (d === "img-src" ? `${d} 'self' blob:` : `${d} 'self'`)), "connect-src ipc: http://ipc.localhost", ...chiuse.map((d) => `${d} 'none'`)];
  expect(politicaDelProdotto().split("; ")).toEqual(attese);
});

test("il registro delle modifiche comincia dalla versione dei file e dalla sua data; i due README dicono la stessa versione e la stessa data", () => {
  // Il pacchetto controlla solo che la voce della versione ci sia, con una data qualsiasi: una data cambiata in
  // `package.json` e non nel registro o in un README (la release che slitta) uscirebbe con due date diverse.
  const radice = dirname(app);
  const registro = readFileSync(join(radice, "CHANGELOG.md"), "utf8");
  const prima = registro.split("\n").find((r) => r.startsWith("## "));
  expect(prima).toBe(`## ${versione}, ${dataMostrata(dataDellaVersione, "it")}`);
  const readme = [
    { nome: "README.md", riga: `Version ${versione} of ${dataMostrata(dataDellaVersione, "en")},` },
    { nome: "LEGGIMI.md", riga: `Versione ${versione} ${dataConPreposizione(dataDellaVersione, "it")},` },
  ];
  expect(readme.map((r) => [r.nome, readFileSync(join(radice, r.nome), "utf8").includes(r.riga)])).toEqual(readme.map((r) => [r.nome, true]));
  // Il nome dello zip dello strumento nei due README è quello della versione (un nome dimenticato alla
  // release dopo rimanderebbe a uno zip che non c'è): ogni nome scritto, e almeno uno.
  const zipDelloStrumento = (t: string) => [...t.matchAll(/AlgoDesign-Tools-[^\s`]*-windows\.zip/g)].map((m) => m[0]);
  const zip = nomiDelloStrumento(file()["package.json"]!).zip;
  expect(readme.map((r) => [r.nome, zipDelloStrumento(readFileSync(join(radice, r.nome), "utf8"))])).toEqual(readme.map((r) => [r.nome, [zip]]));
  // Lo stesso per lo zip del nucleo per Node.
  const zipDelNucleo = (t: string) => [...t.matchAll(/AlgoDesign-Core-[^\s`]*\.zip/g)].map((m) => m[0]);
  const delNucleo = nomiDelNucleo(file()["package.json"]!).zip;
  expect(readme.map((r) => [r.nome, zipDelNucleo(readFileSync(join(radice, r.nome), "utf8"))])).toEqual(readme.map((r) => [r.nome, [delNucleo]]));
  expect(zipDelNucleo("vedi `AlgoDesign-Core-0.5.0-beta.1.zip`.")).toEqual(["AlgoDesign-Core-0.5.0-beta.1.zip"]);
  // Lo stesso nelle tre guide che lo nominano: il pacchetto le pretende, e qui si vede senza comporlo.
  const guide = guideDelloStrumento.map((g) => join("docs", g));
  expect(guide.map((g) => [g, zipDelloStrumento(readFileSync(join(radice, g), "utf8"))])).toEqual(guide.map((g) => [g, [zip]]));
  // Controllo positivo del rilevatore: un nome con un'altra versione si vede.
  expect(zipDelloStrumento("vedi `AlgoDesign-Tools-0.5.0-beta.1-windows.zip`.")).toEqual(["AlgoDesign-Tools-0.5.0-beta.1-windows.zip"]);
  // E l'archivio dello strumento per Linux, che `archivio.ts` pretende nelle tre guide.
  const archivioDiLinux = (t: string) => [...t.matchAll(/AlgoDesign-Tools-[^\s`]*-linux-x64\.tar\.gz/g)].map((m) => m[0]);
  const diLinux = nomiDelloStrumentoDiLinux(file()["package.json"]!).archivio;
  expect(guide.map((g) => [g, archivioDiLinux(readFileSync(join(radice, g), "utf8"))])).toEqual(guide.map((g) => [g, [diLinux]]));
  expect(archivioDiLinux("vedi `AlgoDesign-Tools-0.5.0-beta.1-linux-x64.tar.gz`.")).toEqual(["AlgoDesign-Tools-0.5.0-beta.1-linux-x64.tar.gz"]);
  // E lo zip dello strumento per il Mac, che `archivio.ts` pretende nelle tre guide solo dopo la costruzione sul Mac.
  const zipDelMac = (t: string) => [...t.matchAll(/AlgoDesign-Tools-[^\s`]*-macos-universal\.zip/g)].map((m) => m[0]);
  const delMac = nomiDelloStrumentoDelMac(file()["package.json"]!).archivio;
  expect(guide.map((g) => [g, zipDelMac(readFileSync(join(radice, g), "utf8"))])).toEqual(guide.map((g) => [g, [delMac]]));
  expect(zipDelMac("vedi `AlgoDesign-Tools-0.5.0-beta.1-macos-universal.zip`.")).toEqual(["AlgoDesign-Tools-0.5.0-beta.1-macos-universal.zip"]);
  // Nei due README anche i nomi da scaricare dalla pagina delle release (lo zip dell'app per Windows, l'archivio dell'app e
  // quello dello strumento per Linux, il disco e lo zip dell'app e lo zip dello strumento per il Mac) e la cartella che
  // nasce estraendo: ogni nome scritto è quello della versione, e almeno uno.
  const delReadme = (t: string) => ({
    zip: [...t.matchAll(/AlgoDesign-[0-9][^\s`]*-windows-x64\.zip/g)].map((m) => m[0]),
    archivio: [...t.matchAll(/AlgoDesign-[0-9][^\s`]*-linux-x64\.tar\.gz/g)].map((m) => m[0]),
    strumento: [...t.matchAll(/AlgoDesign-Tools-[^\s`]*-linux-x64\.tar\.gz/g)].map((m) => m[0]),
    disco: [...t.matchAll(/AlgoDesign-[0-9][^\s`]*-macos-universal\.dmg/g)].map((m) => m[0]),
    mac: [...t.matchAll(/AlgoDesign-[0-9][^\s`]*-macos-universal\.zip/g)].map((m) => m[0]),
    strumentoDelMac: [...t.matchAll(/AlgoDesign-Tools-[^\s`]*-macos-universal\.zip/g)].map((m) => m[0]),
    // Fra apici inversi e senza il sistema nel nome: lo zip e l'archivio hanno il loro rilevatore.
    cartella: [...t.matchAll(/`(AlgoDesign-[0-9][^\s`]*)`/g)].map((m) => m[1]!).filter((n) => !/-(windows|linux|macos)-/.test(n)),
  });
  const pacchetto = nomiDelPacchetto(file()["package.json"]!);
  const attesi = {
    zip: [pacchetto.zip],
    archivio: [nomiDiLinux(file()["package.json"]!).archivio],
    strumento: [diLinux],
    disco: [nomiDelMac(file()["package.json"]!).disco],
    mac: [nomiDelMac(file()["package.json"]!).archivio],
    strumentoDelMac: [nomiDelloStrumentoDelMac(file()["package.json"]!).archivio],
    cartella: [pacchetto.cartellaNelloZip],
  };
  for (const r of readme) {
    const trovati = delReadme(readFileSync(join(radice, r.nome), "utf8"));
    expect([r.nome, Object.fromEntries(Object.entries(trovati).map(([k, v]) => [k, [...new Set(v)]]))]).toEqual([r.nome, attesi]);
    for (const v of Object.values(trovati)) expect(v.length).toBeGreaterThan(0);
  }
  // Controllo positivo: i nomi di un'altra versione si vedono, e non si confondono fra loro.
  expect(
    delReadme(
      "`AlgoDesign-0.5.0-beta.1-windows-x64.zip`, `AlgoDesign-0.5.0-beta.1-linux-x64.tar.gz`, `AlgoDesign-Tools-0.5.0-beta.1-linux-x64.tar.gz`, `AlgoDesign-0.5.0-beta.1-macos-universal.dmg`, `AlgoDesign-0.5.0-beta.1-macos-universal.zip`, `AlgoDesign-Tools-0.5.0-beta.1-macos-universal.zip`, `AlgoDesign-0.5.0-beta.1`",
    ),
  ).toEqual({
    zip: ["AlgoDesign-0.5.0-beta.1-windows-x64.zip"],
    archivio: ["AlgoDesign-0.5.0-beta.1-linux-x64.tar.gz"],
    strumento: ["AlgoDesign-Tools-0.5.0-beta.1-linux-x64.tar.gz"],
    disco: ["AlgoDesign-0.5.0-beta.1-macos-universal.dmg"],
    mac: ["AlgoDesign-0.5.0-beta.1-macos-universal.zip"],
    strumentoDelMac: ["AlgoDesign-Tools-0.5.0-beta.1-macos-universal.zip"],
    cartella: ["AlgoDesign-0.5.0-beta.1"],
  });
});

test("la data della versione è una data vera, e si legge nelle due lingue", () => {
  expect(dataDellaVersione.split("-").map((parte) => parte.length)).toEqual([4, 2, 2]);
  expect(new Date(`${dataDellaVersione}T00:00:00Z`).toISOString().slice(0, 10)).toBe(dataDellaVersione);
  // Il primo e l'ultimo giorno dell'anno: nessuno spostamento di fuso. `bun test` gira col fuso UTC, dove una data letta
  // nel fuso dell'orologio non si sposta: la prova si rifà col fuso di Roma, dove la mezzanotte è il giorno prima in UTC.
  const fuso = process.env.TZ;
  try {
    for (const tz of ["Etc/UTC", "Europe/Rome"]) {
      process.env.TZ = tz;
      // Controllo della premessa: il fuso è davvero cambiato.
      expect(new Date("2026-10-20T00:00:00").getTimezoneOffset()).toBe(tz === "Europe/Rome" ? -120 : 0);
      expect([dataMostrata("2026-10-20", "it"), dataMostrata("2026-10-20", "en"), dataMostrata("2027-01-01", "it"), dataMostrata("2026-12-31", "en")]).toEqual([
        "20 ottobre 2026",
        "20 October 2026",
        "1 gennaio 2027",
        "31 December 2026",
      ]);
    }
  } finally {
    if (fuso === undefined) delete process.env.TZ;
    else process.env.TZ = fuso;
  }
});

test("in italiano la data dopo «Versione» vuole «dell'» davanti a 1, 8 e 11 e «del» davanti agli altri giorni; in inglese è la data sola", () => {
  const giorni = Array.from({ length: 31 }, (_, i) => i + 1);
  const conLElisione = giorni.filter((g) => dataConPreposizione(`2026-10-${String(g).padStart(2, "0")}`, "it").startsWith("dell'"));
  expect(conLElisione).toEqual([1, 8, 11]);
  expect(giorni.filter((g) => dataConPreposizione(`2026-10-${String(g).padStart(2, "0")}`, "it").startsWith("del "))).toHaveLength(28);
  expect(dataConPreposizione("2026-11-01", "it")).toBe("dell'1 novembre 2026");
  expect(dataConPreposizione("2026-10-20", "it")).toBe("del 20 ottobre 2026");
  expect(dataConPreposizione("2026-11-01", "en")).toBe("1 November 2026");
  expect(riempi(it.informazioniVersione, { versione: "0.7.0-beta.3", build: "99", data: dataConPreposizione("2026-11-01", "it") })).toBe("Versione 0.7.0-beta.3 (b99) dell'1 novembre 2026");
  expect(riempi(en.informazioniVersione, { versione: "0.7.0-beta.3", build: "99", data: dataConPreposizione("2026-11-01", "en") })).toBe("Version 0.7.0-beta.3 (b99), 1 November 2026");
});

test("nei testi del pacchetto la data è scritta solo con i segnaposto che la dicono giusta: {{delData}} in italiano, {{date}} in inglese", () => {
  const cartella = join(dirname(app), "rilascio");
  const testi = readdirSync(cartella, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".md"));
  const nomi = (t: string) => [...t.matchAll(/\{\{([^{}]*)\}\}/g)].map((m) => m[1]!);
  const usati = new Set(testi.flatMap((f) => nomi(readFileSync(join(cartella, f), "utf8"))));
  expect([...usati].sort()).toEqual(["date", "delData", "versione"]);
  // I testi inglesi che dicono la data hanno {{date}}, gli italiani {{delData}}: i testi di ciascuno, con la cardinalità nel confronto.
  const conLaData = (n: string) => testi.filter((f) => nomi(readFileSync(join(cartella, f), "utf8")).includes(n)).map((f) => f.replaceAll("\\", "/")).sort();
  expect(conLaData("date")).toEqual(["linux/ALGODESIGN-FOR-LINUX.md", "linux/README-OF-ALGODESIGN-TOOLS.md", "macos/ALGODESIGN-FOR-MAC.md", "macos/README-OF-ALGODESIGN-TOOLS.md", "windows/README-OF-ALGODESIGN-TOOLS.md"]);
  expect(conLaData("delData")).toEqual(["linux/ALGODESIGN-PER-LINUX.md", "linux/LEGGIMI-DI-ALGODESIGN-TOOLS.md", "linux/NOTE-DI-RILASCIO.md", "macos/ALGODESIGN-PER-MAC.md", "macos/LEGGIMI-DI-ALGODESIGN-TOOLS.md", "macos/NOTE-DI-RILASCIO.md", "windows/LEGGIMI-DI-ALGODESIGN-TOOLS.md", "windows/NOTE-DI-RILASCIO.md"]);
  // Controllo positivo del rilevatore: un segnaposto vecchio si vede.
  expect(nomi("Versione del {{data}}.")).toEqual(["data"]);
});

test("la finestra delle informazioni mostra la versione dei file col numero di build e la sua data, nelle due lingue", async () => {
  const fonte = JSON.parse(file()["package.json"]!) as { version: string; numeroDiBuild: number; dataDiRilascio: string };
  expect(Number.isInteger(fonte.numeroDiBuild) && fonte.numeroDiBuild > 0).toBe(true);
  for (const [lingua, testi] of [
    ["it", it],
    ["en", en],
  ] as const) {
    const r = await act(async () => render(createElement(FinestraInformazioni, { aperta: true, testi, lingua, chiudi: () => undefined })));
    const finestra = document.querySelector('[role="dialog"]');
    expect(finestra?.querySelector("[data-versione]")?.textContent).toBe(riempi(testi.informazioniVersione, { versione: fonte.version, build: String(fonte.numeroDiBuild), data: dataConPreposizione(fonte.dataDiRilascio, lingua) }));
    expect(finestra?.querySelector("[data-versione]")?.textContent).toContain(`${fonte.version} (b${fonte.numeroDiBuild})`);
    for (const t of [testi.informazioniTitolo, testi.informazioniLicenza, testi.informazioniFile, testi.informazioniDocumenti]) expect(finestra?.textContent).toContain(t);
    // La frase della versione beta c'è se e solo se la versione dei file ha un suffisso.
    expect(finestra?.textContent?.includes(testi.informazioniProva)).toBe(versioneDiProva(fonte.version));
    r.unmount();
  }
});

// Fino alla 1.0.1 i due README si aprivano col motto della finestra «Informazioni»; dopo (`a2e82d8`, «la presentazione
// in testa al README e al LEGGIMI») si aprono con la presentazione, e il motto resta solo nei
// dizionari: il confronto coi README è tolto, e la prova lo dice (il motto non c'è più nei README, così un ritorno si vede).
test("il motto della finestra «Informazioni» è nei dizionari e non più in testa ai due README; la frase della versione la dice beta", () => {
  expect(it.informazioniMotto.length * en.informazioniMotto.length).toBeGreaterThan(0);
  expect(readFileSync(join(dirname(app), "LEGGIMI.md"), "utf8")).not.toContain(`**${it.informazioniMotto}**`);
  expect(readFileSync(join(dirname(app), "README.md"), "utf8")).not.toContain(`**${en.informazioniMotto}**`);
  expect(it.informazioniProva).toContain("versione beta");
  expect(en.informazioniProva).toContain("beta version");
});

test("una versione è di prova se e solo se ha un suffisso dopo i tre numeri", () => {
  expect(["0.4.0-alpha.4", "0.5.0-beta.1", "1.0.0-rc.1"].map(versioneDiProva)).toEqual([true, true, true]);
  // Controllo positivo: le versioni definitive non lo sono.
  expect(["1.0.0", "1.2.10"].map(versioneDiProva)).toEqual([false, false]);
});
