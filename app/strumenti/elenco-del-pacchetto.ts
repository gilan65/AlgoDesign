// Che cosa contiene il pacchetto della release e come si chiamano le sue parti. L'elenco è scritto qui, prima dello
// strumento che lo compone (`pacchetto.ts`), che lo confronta coi file davvero composti nei due versi; i nomi
// vengono dalla versione di `package.json`, la fonte sola, e `ui/prodotto.test.ts` li appaia con le altre copie.
//
// I nomi dei tre file delle licenze sono quelli che dice la finestra «Informazioni su AlgoDesign» nei due dizionari
// (`informazioniFile`, `informazioniDocumenti`): `ui/prodotto.test.ts` li appaia nei due versi, e un nome diverso qui
// la fa rossa finché non cambiano anche loro.

/** La cartella delle guide nel pacchetto (dalla `1.1.0`: le guide sono molte, e nella radice del pacchetto si perdevano
 * fra i testi da leggere per primi): le guide e la cartella delle loro figure stanno lì, una accanto all'altra come in `docs/`, così i collegamenti fra le guide e verso `img/` valgono uguali nel
 * repository e nel pacchetto. Nella radice restano il programma, i testi da leggere prima (README, LEGGIMI, note, come
 * si avvia sul sistema), il registro delle modifiche e le licenze. */
export const cartellaDelleGuide = "guide";

/** Le voci al primo livello della cartella del pacchetto; `data/` è una cartella (vuota: l'avvio portabile), `guide/`
 * quella delle guide (`contenutoDelleGuide`). */
export const elencoDelPacchetto: readonly string[] = [
  "AlgoDesign.exe",
  "data/",
  "README.md",
  "LEGGIMI.md",
  "NOTE-DI-RILASCIO.md",
  `${cartellaDelleGuide}/`,
  "CHANGELOG.md",
  "LICENSE",
  "LICENSE-DOCS",
  "LICENZE-DI-TERZE-PARTI.txt",
];

/** Le voci al primo livello della cartella `guide/` del pacchetto dell'app (Windows, Linux e il Mac): le nove guide e la
 * cartella delle figure. */
export const contenutoDelleGuide: readonly string[] = [
  "GUIDA-PER-LO-STUDENTE.md",
  "STUDENT-GUIDE.md",
  "PER-COMINCIARE.md",
  "GETTING-STARTED.md",
  "img/",
  "GUIDA-AD-ACCADEMICO.md",
  "GUIDA-AD-ALGODESIGN-TOOLS.md",
  "GUIDA-AI-FILE-DI-FLOWGORITHM.md",
  "GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md",
  "GUIDE-TO-REPORTING-A-MALFUNCTION.md",
];

/** La guida «per cominciare», nelle due lingue, da `docs/` così com'è, con le sue figure: nel pacchetto dell'app e
 * nell'archivio di Linux, non in quello dello strumento. Fuori da `documentiDelPacchetto`, che sono le guide della
 * finestra «Guida». */
export const guidePerCominciare: readonly string[] = ["PER-COMINCIARE.md", "GETTING-STARTED.md"];

/** La cartella delle figure delle guide, `docs/img/`, copiata intera accanto alle guide: i collegamenti delle guide
 * valgono uguali nel repository e nel pacchetto. */
export const cartellaDelleFigure = "img";

/** Le figure che un testo Markdown cita, in Markdown (`![…](img/…)`) o in HTML (`<img src="img/…">`, dove serve la
 * larghezza), coi percorsi relativi alla cartella del testo, nell'ordine in cui compaiono. */
export function figureCitate(testo: string): string[] {
  return [...testo.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)|<img\s[^>]*?src="([^"]+)"/g)].map((m) => (m[1] ?? m[2])!);
}

/** Un README della radice come va nel pacchetto: lì le guide e la cartella delle figure stanno in `guide/`, non in
 * `docs/`. Si riscrivono i soli collegamenti (`](docs/…)`) e le figure (`src="docs/…"`); il testo resta quello di GitHub. */
export function readmeNelPacchetto(testo: string): string {
  return testo.replaceAll("](docs/", `](${cartellaDelleGuide}/`).replaceAll('src="docs/', `src="${cartellaDelleGuide}/`);
}

/** Il file delle licenze di terze parti: con l'estensione, perché Windows lo apra con un doppio clic. */
export const fileDelleLicenze = "LICENZE-DI-TERZE-PARTI.txt";

/** I testi per l'utente, letti da una cartella data allo strumento: `{{versione}}`, `{{delData}}` e `{{date}}` diventano quelle della release. */
export const testiDelPacchetto: readonly string[] = ["NOTE-DI-RILASCIO.md"];

/** I due README della radice del repository (inglese e italiano), che il pacchetto copia così come sono: dicono la
 * versione del prodotto. */
export const documentiDellaRadice: readonly string[] = ["README.md", "LEGGIMI.md"];

/** I documenti del repository che il pacchetto copia così come sono, dalla cartella `docs/`: le due guide per lo
 * studente, le stesse che la finestra «Guida» mostra (`ui/guida/guide.ts`, appaiate da `ui/guida/guida.test.ts`). */
export const documentiDelPacchetto: readonly string[] = ["GUIDA-PER-LO-STUDENTE.md", "STUDENT-GUIDE.md"];

/** La guida ad «Accademico», da `docs/` così com'è: nel pacchetto dell'app (la guida per lo studente la nomina) e in
 * quello dello strumento. Fuori da `documentiDelPacchetto`, che sono le guide della finestra «Guida». */
export const guidaAdAccademico = "GUIDA-AD-ACCADEMICO.md";

/** La guida dello strumento a riga di comando, da `docs/` così com'è: nel pacchetto dell'app (la guida per lo studente la
 * nomina) e in quello dello strumento. Fuori da `documentiDelPacchetto`, che sono le guide della finestra «Guida». */
export const guidaDelloStrumento = "GUIDA-AD-ALGODESIGN-TOOLS.md";

/** La guida ai file di Flowgorithm, da `docs/` così com'è: nel pacchetto dell'app (la guida per lo studente la nomina) e
 * in quello dello strumento, come quella ad «Accademico». Fuori da `documentiDelPacchetto`, che sono le guide della
 * finestra «Guida». */
export const guidaAiFileDiFlowgorithm = "GUIDA-AI-FILE-DI-FLOWGORITHM.md";

/** Le guide dello strumento che stanno anche nel pacchetto dell'app, nell'ordine dell'elenco: ognuna nomina il pacchetto
 * dello strumento per ciascun sistema. */
export const guideDelloStrumento: readonly string[] = [guidaAdAccademico, guidaDelloStrumento, guidaAiFileDiFlowgorithm];

/** La guida per segnalare un malfunzionamento, nelle due lingue, da `docs/` così com'è: nel pacchetto dell'app, non in
 * quello dello strumento. Fuori da `documentiDelPacchetto`, che sono le guide della finestra «Guida». */
export const guidePerSegnalare: readonly string[] = ["GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md", "GUIDE-TO-REPORTING-A-MALFUNCTION.md"];

export type NomiDelPacchetto = {
  versione: string;
  /** La cartella in `dist/` coi file del pacchetto. */
  cartella: string;
  /** Lo zip in `dist/`, accanto alla cartella. */
  zip: string;
  /** La cartella che nasce estraendo lo zip. */
  cartellaNelloZip: string;
};

/** I nomi del pacchetto, dal testo di `package.json`. */
export function nomiDelPacchetto(testoDelPackageJson: string): NomiDelPacchetto {
  const versione: unknown = JSON.parse(testoDelPackageJson).version;
  if (typeof versione !== "string" || !/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(versione)) throw new Error(`versione non valida in package.json: ${JSON.stringify(versione)}`);
  return { versione, cartella: versione, zip: `AlgoDesign-${versione}-windows-x64.zip`, cartellaNelloZip: `AlgoDesign-${versione}` };
}

/** La cartella dell'archivio di Linux che porta le librerie di Ubuntu dentro l'AppImage: l'elenco dei file col loro
 * pacchetto, le versioni, i file di copyright, i testi delle licenze comuni e `CONTENUTO-DELLA-CARTELLA.md`, che la spiega. */
export const cartellaDelleLibrerieDiSistema = "LICENZE-DELLE-LIBRERIE-DI-SISTEMA";

/** Le voci al primo livello dell'archivio di Linux (`archivio.ts`): le stesse di Windows con l'AppImage al posto
 * dell'eseguibile, più il testo di Linux e la cartella delle librerie di sistema. */
export const elencoDiLinux: readonly string[] = [
  "AlgoDesign.AppImage",
  "data/",
  "README.md",
  "LEGGIMI.md",
  "ALGODESIGN-PER-LINUX.md",
  "ALGODESIGN-FOR-LINUX.md",
  "NOTE-DI-RILASCIO.md",
  `${cartellaDelleGuide}/`,
  "CHANGELOG.md",
  "LICENSE",
  "LICENSE-DOCS",
  fileDelleLicenze,
  `${cartellaDelleLibrerieDiSistema}/`,
];

/** I testi per l'utente di Linux, letti dalla cartella data allo strumento coi segnaposto sostituiti: quello che dice come
 * si avvia AlgoDesign su Linux e i suoi limiti, nelle due lingue, e le note di rilascio al primo livello, e quello della cartella delle
 * librerie di sistema, che dentro l'archivio si chiama `CONTENUTO-DELLA-CARTELLA.md`. */
export const testiDiLinux: Readonly<Record<string, string>> = {
  "ALGODESIGN-PER-LINUX.md": "ALGODESIGN-PER-LINUX.md",
  "ALGODESIGN-FOR-LINUX.md": "ALGODESIGN-FOR-LINUX.md",
  "NOTE-DI-RILASCIO.md": "NOTE-DI-RILASCIO.md",
  "LICENZE-DELLE-LIBRERIE-DI-SISTEMA.md": `${cartellaDelleLibrerieDiSistema}/CONTENUTO-DELLA-CARTELLA.md`,
};

/** I nomi dell'archivio di Linux, dal testo di `package.json`, con la stessa regola della versione di Windows. */
export function nomiDiLinux(testoDelPackageJson: string): { versione: string; cartella: string; archivio: string; cartellaNellArchivio: string } {
  const { versione, cartellaNelloZip } = nomiDelPacchetto(testoDelPackageJson);
  return { versione, cartella: `${versione}-linux`, archivio: `AlgoDesign-${versione}-linux-x64.tar.gz`, cartellaNellArchivio: cartellaNelloZip };
}

/** Le voci al primo livello del pacchetto aggiuntivo dello strumento a riga di comando (`pacchetto.ts`): l'eseguibile a
 * sé, i due testi brevi, le tre guide e le licenze; niente `data/`, perché lo strumento scrive solo dove gli si dice. */
export const elencoDelloStrumento: readonly string[] = [
  "algodesign-tools.exe",
  "LEGGIMI.md",
  "README.md",
  `${cartellaDelleGuide}/`,
  "LICENSE",
  "LICENSE-DOCS",
  fileDelleLicenze,
];

/** Le voci della cartella `guide/` del pacchetto dello strumento: le sue tre guide (niente figure). */
export const contenutoDelleGuideDelloStrumento: readonly string[] = [guidaDelloStrumento, guidaAdAccademico, guidaAiFileDiFlowgorithm];

/** I testi brevi del pacchetto dello strumento, letti dalla cartella di `--testi` coi segnaposto sostituiti: il nome
 * nella cartella e quello dentro il pacchetto. */
export const testiDelloStrumento: Readonly<Record<string, string>> = {
  "LEGGIMI-DI-ALGODESIGN-TOOLS.md": "LEGGIMI.md",
  "README-OF-ALGODESIGN-TOOLS.md": "README.md",
};

/** I nomi del pacchetto dello strumento, dal testo di `package.json`, con la stessa regola della versione dell'app; la
 * versione delle proprietà dell'eseguibile ha i soli tre numeri e uno zero, perché Bun non ne accetta altre. */
export function nomiDelloStrumento(testoDelPackageJson: string): { versione: string; versioneDellEseguibile: string; cartella: string; zip: string; cartellaNelloZip: string } {
  const { versione } = nomiDelPacchetto(testoDelPackageJson);
  return {
    versione,
    versioneDellEseguibile: `${/^\d+\.\d+\.\d+/.exec(versione)![0]}.0`,
    cartella: `${versione}-tools`,
    zip: `AlgoDesign-Tools-${versione}-windows.zip`,
    cartellaNelloZip: `AlgoDesign-Tools-${versione}`,
  };
}

/** Le voci al primo livello dell'archivio dello strumento per Linux (`archivio.ts`): le stesse di Windows, con
 * l'eseguibile senza estensione. */
export const elencoDelloStrumentoDiLinux: readonly string[] = elencoDelloStrumento.map((v) => (v === "algodesign-tools.exe" ? "algodesign-tools" : v));

/** I nomi dell'archivio dello strumento per Linux, dal testo di `package.json`: la cartella dentro l'archivio è la stessa
 * di Windows, perché il contenuto per l'utente è lo stesso. */
export function nomiDelloStrumentoDiLinux(testoDelPackageJson: string): { versione: string; cartella: string; archivio: string; cartellaNellArchivio: string } {
  const { versione, cartellaNelloZip } = nomiDelloStrumento(testoDelPackageJson);
  return { versione, cartella: `${versione}-tools-linux`, archivio: `AlgoDesign-Tools-${versione}-linux-x64.tar.gz`, cartellaNellArchivio: cartellaNelloZip };
}

/** Le voci al primo livello dell'archivio del Mac (`archivio.ts`): le stesse di Windows con l'app al posto dell'eseguibile,
 * più il testo del Mac nelle due lingue. Niente `data/`: sul Mac i dati stanno nella Libreria dell'utente, l'app non è portabile. */
export const elencoDelMac: readonly string[] = elencoDelPacchetto.flatMap((v) => (v === "AlgoDesign.exe" ? ["AlgoDesign.app/", "ALGODESIGN-PER-MAC.md", "ALGODESIGN-FOR-MAC.md"] : v === "data/" ? [] : [v]));

/** I testi per l'utente del Mac, letti dalla cartella data allo strumento coi segnaposto sostituiti. */
export const testiDelMac: Readonly<Record<string, string>> = {
  "ALGODESIGN-PER-MAC.md": "ALGODESIGN-PER-MAC.md",
  "ALGODESIGN-FOR-MAC.md": "ALGODESIGN-FOR-MAC.md",
  "NOTE-DI-RILASCIO.md": "NOTE-DI-RILASCIO.md",
};

/** I nomi dell'archivio del Mac, dal testo di `package.json`, con la stessa regola della versione di Windows: una sola app
 * per i Mac con chip Apple e con processore Intel. Il disco (`.dmg`) ha il nome dello zip: è il file indicato a chi scarica
 * per il Mac, lo zip resta fra gli altri. */
export function nomiDelMac(testoDelPackageJson: string): { versione: string; cartella: string; archivio: string; disco: string; cartellaNellArchivio: string } {
  const { versione, cartellaNelloZip } = nomiDelPacchetto(testoDelPackageJson);
  return { versione, cartella: `${versione}-macos`, archivio: `AlgoDesign-${versione}-macos-universal.zip`, disco: `AlgoDesign-${versione}-macos-universal.dmg`, cartellaNellArchivio: cartellaNelloZip };
}

/** Le voci al primo livello dell'archivio dello strumento per il Mac: quelle di Linux. */
export const elencoDelloStrumentoDelMac: readonly string[] = elencoDelloStrumentoDiLinux;

/** I nomi dell'archivio dello strumento per il Mac, dal testo di `package.json`. */
export function nomiDelloStrumentoDelMac(testoDelPackageJson: string): { versione: string; cartella: string; archivio: string; cartellaNellArchivio: string } {
  const { versione, cartellaNelloZip } = nomiDelloStrumento(testoDelPackageJson);
  return { versione, cartella: `${versione}-tools-macos`, archivio: `AlgoDesign-Tools-${versione}-macos-universal.zip`, cartellaNellArchivio: cartellaNelloZip };
}

/** Le voci al primo livello del pacchetto del nucleo per Node (`pacchetto.ts`): il file da caricare, i due testi brevi e le due
 * licenze. Nessun file delle licenze di terze parti: il pacchetto non contiene moduli di altri, e il metafile del build lo prova
 * (`conformita-del-nucleo.ts`). */
export const elencoDelNucleo: readonly string[] = ["algodesign-core.cjs", "LEGGIMI.md", "README.md", "LICENSE", "LICENSE-DOCS"];

/** I testi brevi del pacchetto del nucleo, letti dalla cartella di `--testi` coi segnaposto sostituiti: il nome nella cartella e
 * quello dentro il pacchetto. */
export const testiDelNucleo: Readonly<Record<string, string>> = {
  "LEGGIMI-DI-ALGODESIGN-CORE.md": "LEGGIMI.md",
  "README-OF-ALGODESIGN-CORE.md": "README.md",
};

/** I nomi del pacchetto del nucleo, dal testo di `package.json`, con la stessa regola della versione dell'app. Il nome dello zip
 * non dice il sistema: lo stesso file gira dovunque ci sia Node. */
export function nomiDelNucleo(testoDelPackageJson: string): { versione: string; cartella: string; zip: string; cartellaNelloZip: string } {
  const { versione } = nomiDelPacchetto(testoDelPackageJson);
  return { versione, cartella: `${versione}-core`, zip: `AlgoDesign-Core-${versione}.zip`, cartellaNelloZip: `AlgoDesign-Core-${versione}` };
}

/** Le differenze fra le voci trovate e l'elenco, nei due versi: «manca X», «in più X». Vuoto se coincidono. */
export function differenzeDallElenco(trovate: readonly string[], elenco: readonly string[] = elencoDelPacchetto): string[] {
  return [...elenco.filter((v) => !trovate.includes(v)).map((v) => `manca ${v}`), ...trovate.filter((v) => !elenco.includes(v)).map((v) => `in più ${v}`)];
}
