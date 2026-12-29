// L'apertura della pagina nelle prove di Playwright, comune a tutti gli spec. Il guscio simulato si
// costruisce una volta per processo: è un modulo che importa `mockIPC`, e nella pagina entra come script
// già impacchettato (lo stato iniziale lo scrive uno script iniettato prima).
//
// La finestra parte con un progetto nuovo; `apri` vi apre poi il primo esempio dalla finestra «Esempi», aperta
// dal menu «Aiuto» (come farebbe l'utente), perché quasi tutte le prove lavorano sul programma di riferimento. `apriVuota`
// lascia il progetto nuovo, col guscio simulato nello stato dato.
//
// La cartella degli esempi del guscio simulato contiene, se la prova non ne dà un'altra, i quattro file del
// corpus che l'app fornisce, coi loro nomi del corpus (il riferimento per primo): così le prove trovano i
// progetti per il nome del file, come prima. Gli esempi «di prova» di una prova diventano file della stessa
// cartella, nell'ordine dato.
import { expect, type Browser, type BrowserContext, type Locator, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Funzione } from "../core/progetto/modello";
import { en } from "../i18n/en";
import { it } from "../i18n/it";
import type { Finzione } from "./finzione-tauri";

let finzione = "";

export async function costruisciFinzione(): Promise<void> {
  if (finzione !== "") return;
  const esito = await Bun.build({
    entrypoints: [fileURLToPath(new URL("./finzione-tauri.ts", import.meta.url))],
    target: "browser",
  });
  if (!esito.success || !esito.outputs[0]) throw new Error(`finzione del guscio non costruita: ${esito.logs.join("\n")}`);
  finzione = await esito.outputs[0].text();
}

export type StatoDelGuscio = Partial<Omit<Finzione, "salvate" | "scritte" | "finestre" | "modificato" | "segnato" | "chiusa" | "sceltaDellaCartella">>;

const delCorpus = (nome: string) => readFileSync(fileURLToPath(new URL(`../casi/tappa-1/${nome}.algo`, import.meta.url)), "utf8");
/** La cartella degli esempi predefinita delle prove: i quattro forniti dall'app, coi nomi del corpus. */
export const esempiDelCorpus = (): Record<string, string> =>
  Object.fromEntries(["riferimento-media-voti", "condizione-intero", "condizione-booleano", "overflow-fattoriale"].map((n, i) => [`${i + 1} ${n}.algo`, delCorpus(n)]));

/** Gli esempi di una prova come file della cartella, nell'ordine dato. */
const comeFile = (esempi: readonly { nome: string; funzione: Funzione }[]): Record<string, string> =>
  Object.fromEntries(
    esempi.map((e, i) => [
      `${String(i).padStart(3, "0")} ${e.nome}.algo`,
      JSON.stringify({ format: "algodesign", schema_version: 2, metadata: { name: e.nome }, functions: [e.funzione] }, null, 2),
    ]),
  );

/** Un CSS aggiunto alla pagina da una prova (di solito il suo controllo positivo), come foglio costruito dal CSSOM: la
 * politica di sicurezza dei contenuti dell'anteprima, quella del prodotto, ferma un `<style>` scritto nella pagina
 * (`page.addStyleTag`), non il CSSOM. */
export async function aggiungiStile(page: Page, css: string): Promise<void> {
  await page.evaluate((testo) => {
    const foglio = new CSSStyleSheet();
    foglio.replaceSync(testo);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, foglio];
  }, css);
}

/** La finestra col progetto nuovo dell'avvio: preferenza salvata e guscio simulato nello stato dato. */
export async function apriVuota(
  page: Page,
  salvate: unknown,
  guscio: StatoDelGuscio = {},
  disegni?: readonly { nome: string; funzione: Funzione }[],
  esempi?: readonly { nome: string; titolo: string; funzione: Funzione }[],
): Promise<void> {
  if (finzione === "") throw new Error("finzione del guscio non costruita: manca costruisciFinzione() in beforeAll");
  const iniziale: Finzione = {
    salvate,
    scritte: [],
    file: {},
    daAprire: null,
    daSalvare: null,
    finestre: { apri: 0, salva: 0, proposto: null, cartella: null },
    argomento: null,
    esempi: esempi ? comeFile(esempi) : esempiDelCorpus(),
    cartellaEsempi: "C:\\Utenti\\prova\\AlgoDesign\\esempi",
    cartelle: {},
    daScegliere: null,
    sceltaDellaCartella: { volte: 0, partenza: null },
    modificato: [],
    segnato: false,
    chiusa: false,
    chiusuraRifiutata: false,
    preferenzeRifiutate: null,
    ...guscio,
  };
  await page.addInitScript((s) => {
    window.__finzione__ = s;
  }, iniziale);
  if (disegni)
    await page.addInitScript((d) => {
      Object.assign(window, { __disegniDiProva__: d });
    }, disegni);
  await page.addInitScript(finzione);
  await page.goto("/");
  // L'app montata, coi suoi gestori: si monta dopo le preferenze e i caratteri, e nel WebKit un tasto o un evento mandato subito
  // dopo il caricamento della pagina non arrivava a nessuno.
  await page.locator("#radice > *").first().waitFor({ state: "attached" });
  await page.evaluate(() => new Promise<void>((si) => requestAnimationFrame(() => setTimeout(si))));
}

/** Apre la finestra con la preferenza salvata data; con `disegni`, la pagina di prova dei disegni; con
 * `esempi`, la finestra vera con questi esempi al posto di quelli incorporati. Nella finestra vera apre il
 * primo esempio. */
export async function apri(
  page: Page,
  salvate: unknown,
  disegni?: readonly { nome: string; funzione: Funzione }[],
  esempi?: readonly { nome: string; titolo: string; funzione: Funzione }[],
): Promise<void> {
  await apriVuota(page, salvate, {}, disegni, esempi);
  if (!disegni) await apriEsempio(page, 0);
}

/** La lingua scelta nelle Impostazioni e confermata, come fa l'utente (la finestra nella lingua di prima). */
export async function scegliLingua(page: Page, lingua: "it" | "en"): Promise<void> {
  const prima = (await page.evaluate(() => document.documentElement.lang)) as "it" | "en";
  const testi = prima === "en" ? (await import("../i18n/en")).en : it;
  await page.getByRole("banner").getByRole("button", { name: testi.impostazioni, exact: true }).click();
  const finestra = page.getByRole("dialog", { name: testi.impostazioniTitolo, exact: true });
  await finestra.getByRole("radio", { name: lingua === "en" ? "English" : "Italiano", exact: true }).check();
  await finestra.getByRole("button", { name: testi.progettoConferma, exact: true }).click();
  await expect(finestra).toBeHidden();
  await expect(page.locator("html")).toHaveAttribute("lang", lingua);
}

/** Una voce del menu «Progetto» (Nuovo, Apri, Salva, Salva con nome, Proprietà): il menu si apre dal suo pulsante
 * nella barra, se non è già aperto, e si aspetta il fuoco dentro (Ark ce lo mette un fotogramma dopo: un tasto
 * premuto prima andrebbe al pulsante). */
export function voceDelMenu(page: Page, nome: string, testi: { menuProgetto: string } = it): Promise<Locator> {
  return voceDi(page, testi.menuProgetto, nome);
}

/** Una voce del menu «Aiuto» (Esempi…, Informazioni su AlgoDesign), allo stesso modo. */
export function voceDellAiuto(page: Page, nome: string, testi: { menuAiuto: string } = it): Promise<Locator> {
  return voceDi(page, testi.menuAiuto, nome);
}

async function voceDi(page: Page, nomeDelMenu: string, nome: string): Promise<Locator> {
  const menu = page.getByRole("menu", { name: nomeDelMenu, exact: true });
  const pulsante = page.getByRole("banner").getByRole("button", { name: nomeDelMenu, exact: true });
  // Aperto vuol dire il pulsante aperto: il menu di un giro prima, che si sta chiudendo, è ancora nel documento.
  if ((await pulsante.getAttribute("data-state")) !== "open") {
    await expect(menu).toHaveCount(0);
    await pulsante.click();
  }
  // Il limite d'azione: il menu si posiziona ai fotogrammi, e sotto carico WebKit li dà tardi. Se non compare, il
  // rosso dice com'è il menu nel documento.
  await menu.waitFor({ timeout: 30_000 }).catch(async () => {
    const com = await pulsante.evaluate((p) => ({
      menu: document.querySelectorAll('[role="menu"]').length,
      stato: p.getAttribute("data-state"),
      espanso: p.getAttribute("aria-expanded"),
    }));
    throw new Error(`il menu «${nomeDelMenu}» non compare in 30 s: ${JSON.stringify(com)}`);
  });
  await page.waitForFunction(() => document.activeElement?.closest('[role="menu"]') != null, undefined, { polling: "raf" });
  return menu.getByRole("menuitem", { name: nome, exact: true });
}

/** L'esempio in quella posizione, dalla finestra «Esempi» aperta dal menu «Aiuto» (nella lingua della finestra). */
export async function apriEsempio(page: Page, posizione: number): Promise<void> {
  const lingua = (await page.evaluate(() => document.documentElement.lang)) as "it" | "en";
  const testi = lingua === "en" ? (await import("../i18n/en")).en : it;
  await (await voceDellAiuto(page, testi.esempi, testi)).click();
  const finestra = page.getByRole("dialog", { name: testi.esempiTitolo, exact: true });
  await expect(finestra).toBeVisible();
  await finestra.getByRole("listitem").nth(posizione).getByRole("button", { name: testi.esempioApri, exact: true }).click();
  await expect(finestra).toBeHidden();
}

/** «Elimina» di un esempio nella finestra «Esempi»: dal menu «⋯» in fondo alla sua riga (la conferma resta da dare). */
export async function eliminaLEsempio(riga: Locator): Promise<void> {
  await riga.getByRole("button", { name: /^Comandi dell'esempio «/ }).click();
  await riga.page().getByRole("menu", { name: /^Comandi dell'esempio «/ }).getByRole("menuitem", { name: it.esempioTogli, exact: true }).click();
}

/** Le prove corrono su un Mac (il WebKit di Playwright per macOS, nel job del Mac): alcune non vi si eseguono, ognuna col
 * suo perché, e `strumenti/webkit.ts` le confronta con l'elenco dichiarato. Fuori dal Mac non si salta nulla. */
export const sulMacOspite = process.platform === "darwin";
/** Il WebKit di Playwright fuori da Linux (per Windows e per macOS): lì ⌫ fuori dai campi torna indietro nella cronologia
 * (misurato sui due; il WebKit per Linux no). */
export const webkitFuoriDaLinux = (motore: string) => motore === "webkit" && process.platform !== "linux";
/** Le pagine di una prova in contesti suoi (i due modi della stessa pagina, un caso per giro), a 1920 × 1080, chiusi alla
 * fine anche quando la prova fallisce. Un contesto lasciato aperto resta vivo nel browser del processo per tutte le prove
 * che seguono: nel WebKit del Mac della CI le rallentava da 5 a 7 volte, fino al primo fallimento, che riavvia il processo
 * e il browser. Riuscita la prova, il browser ha di nuovo i contesti che aveva prima: la regola si controlla da sé. Ogni
 * `newContext` delle prove passa da qui (`strumenti/contesti.test.ts`). */
export async function conContesti<T>(browser: Browser, corpo: (pagina: () => Promise<Page>) => Promise<T>): Promise<T> {
  const prima = browser.contexts().length;
  const aperti: BrowserContext[] = [];
  let esito: T;
  try {
    esito = await corpo(async () => {
      const contesto = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
      aperti.push(contesto);
      return contesto.newPage();
    });
  } finally {
    for (const contesto of aperti) await contesto.close();
  }
  expect(browser.contexts().length, "contesti della prova rimasti aperti nel browser").toBe(prima);
  return esito;
}
/** Lo scorrimento morbido del disegno verso il blocco corrente finito. Sotto carico l'animazione si ferma per qualche
 * fotogramma, e il clic cadeva dove il nome era prima (misurato nel WebKit per Linux col carattere DejaVu Sans: 20 px più a
 * sinistra, e il clic prendeva il disegno). La condizione è l'evento `scrollend` del disegno, che Chromium e il WebKit di
 * Playwright danno alla fine dello scorrimento morbido (misurato): se il disegno ha cominciato a scorrere, si aspetta
 * lui. Se per cinque fotogrammi di fila non scorre, lo scorrimento non c'è stato (il blocco era già in vista). */
export const scorrimentoFinito = (page: Page): Promise<void> =>
  page.getByRole("region", { name: it.vistaFlowchart, exact: true }).evaluate(
    (tela) =>
      new Promise<void>((fatto) => {
        let scorre = false;
        let finito = false;
        const fine = () => {
          finito = true;
          tela.removeEventListener("scroll", inizio);
          tela.removeEventListener("scrollend", fine);
          fatto();
        };
        const inizio = () => {
          scorre = true;
        };
        tela.addEventListener("scroll", inizio);
        tela.addEventListener("scrollend", fine);
        let fermi = 0;
        const giro = () => {
          if (finito) return;
          fermi = scorre ? 0 : fermi + 1;
          if (fermi >= 5) fine();
          else requestAnimationFrame(giro);
        };
        requestAnimationFrame(giro);
      }),
  );
/** Il doppio clic su un blocco del disegno, a scorrimento finito: un passo dell'esecuzione fa scorrere il disegno verso
 * il blocco corrente, e il secondo clic cadeva altrove (misurato nel WebKit per Linux: 7 cadute su 210 prove di
 * «Riesegui» e dei valori modificati, i campi del blocco mai aperti). */
export async function doppioClicSulBlocco(page: Page, blocco: Locator): Promise<void> {
  await scorrimentoFinito(page);
  await blocco.dblclick();
}
/** Il limite dichiarato al 200% sul portatile del laboratorio (1093 × 614) su Linux col carattere DejaVu Sans della CI
 * (più largo di quello di Windows): la riga di stato prende tre righe invece di due, e «Aggiungi un dato», l'invito del
 * progetto nuovo e la casella del valore chiesto si raggiungono scorrendo. Gli scenari, lì, li portano in vista prima di
 * guardarli e lo stampano con la misura. */
export async function suLinuxAl200SiScorre(page: Page, l: Locator, cosa: string): Promise<boolean> {
  // Anche nel WebKit per macOS, col carattere di sistema del Mac, più largo di quello di Windows («Aggiungi un dato» da
  // 216 a 245 col piede della colonna dei dati a 208, misurato nella CI).
  const piattaforma = await page.evaluate(() => navigator.platform);
  if (!piattaforma.startsWith("Linux") && !piattaforma.startsWith("Mac")) return false;
  const prima = await l.boundingBox();
  await l.scrollIntoViewIfNeeded();
  const dopo = await l.boundingBox();
  const altezza = await page.evaluate(() => document.querySelector("[data-riga-di-stato]")?.getBoundingClientRect().height ?? 0);
  console.log(`[limite di Linux e del Mac al 200%] ${cosa}: da y ${Math.round(prima?.y ?? -1)} a y ${Math.round(dopo?.y ?? -1)} scorrendo, riga di stato alta ${Math.round(altezza)} px`);
  return true;
}
/** Il perché: la prova usa i tasti di Windows e di Linux (Ctrl per Annulla, Ripeti e Seleziona tutto, Fine, AltGr, ⌫ fuori
 * dai campi), che sul Mac fanno altro (⌘, ⌘→, Opzione; ⌫ torna indietro nella cronologia del motore di prova). I tasti
 * del Mac li provano `mac.e2e.ts` «sul Mac» e la prova dell'uscita sull'app vera. */
export const TASTI_DI_WINDOWS_E_LINUX = "tasti di Windows e di Linux, che sul Mac fanno altro";

/** L'autore che le prove scrivono nella domanda del primo salvataggio. */
export const AUTORE_DELLE_PROVE = "Autore delle prove";
/** La domanda «Chi è l'autore?» (nelle due lingue). */
export const domandaDellAutore = (page: Page): Locator => page.getByRole("dialog", { name: new RegExp(`^(${[it.autoreTitolo, en.autoreTitolo].map((t) => t.replace(/[?]/g, "\\?")).join("|")})$`) });

/** Il primo salvataggio di un progetto senza file e senza autore chiede l'autore prima della finestra del sistema: dopo il
 * gesto che salva, la prova risponde se la domanda arriva, e aspetta `fatto` (il file scritto, il riscontro). Se `fatto`
 * arriva prima, la domanda non c'era. */
export async function rispondiAllAutoreSeChiede(page: Page, fatto: () => Promise<unknown>, autore = AUTORE_DELLE_PROVE): Promise<void> {
  const domanda = domandaDellAutore(page);
  const primo = await Promise.race([
    domanda.waitFor({ state: "visible" }).then(
      () => "domanda" as const,
      () => "nessuno" as const,
    ),
    fatto().then(
      () => "fatto" as const,
      () => "nessuno" as const,
    ),
  ]);
  if (primo === "fatto") return;
  if (primo === "domanda") {
    await domanda.getByRole("textbox").fill(autore);
    await domanda.getByRole("textbox").press("Enter");
    await expect(domanda).toHaveCount(0);
  }
  await fatto();
}

/** Dà l'autore al progetto aperto da Progetto › Proprietà, come lo studente: il primo salvataggio non chiede più nulla (per
 * le prove che vogliono un «Salva» che va diritto alla finestra del sistema). In italiano. */
export async function daiLAutore(page: Page, autore = AUTORE_DELLE_PROVE): Promise<void> {
  await (await voceDelMenu(page, it.progetto)).click();
  const proprieta = page.getByRole("dialog", { name: it.progettoTitolo, exact: true });
  await proprieta.getByRole("textbox", { name: it.progettoAutore, exact: true }).fill(autore);
  await proprieta.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect(proprieta).toHaveCount(0);
}

/** Risponde alla domanda dell'autore, che deve arrivare. */
export async function rispondiAllAutore(page: Page, autore = AUTORE_DELLE_PROVE): Promise<void> {
  const domanda = domandaDellAutore(page);
  await expect(domanda).toBeVisible();
  await domanda.getByRole("textbox").fill(autore);
  await domanda.getByRole("textbox").press("Enter");
  await expect(domanda).toHaveCount(0);
}

/** Il pulsante della riga di stato che apre l'elenco degli errori e degli avvisi: con una voce sola la nomina. */
export const apreLElenco = (riga: Locator): Locator =>
  riga
    .getByRole("button", { name: it.statoMostra, exact: true })
    .or(riga.getByRole("button", { name: it.statoLeggiAvviso, exact: true }))
    .or(riga.getByRole("button", { name: it.statoLeggiErrore, exact: true }));

/** Prima di «Stampa…»: dove la stampa passa dal guscio (il motore che si dice Linux o Mac) quello simulato trattiene il primo
 * gruppo di fogli, e la pagina stampata resta nel documento finché `finisciLaStampa` non lo libera. */
export const preparaLaStampa = (page: Page): Promise<unknown> => page.evaluate(() => void (window.__finzione__.stampa = { trattieni: ["contenuto:0"], chiamate: [] }));

/** La stampa finisce e la pagina stampata esce dal documento: con `afterprint` dove stampa il motore (Windows), con la
 * risposta del guscio altrove. */
export async function finisciLaStampa(page: Page): Promise<void> {
  if (await page.evaluate(() => navigator.userAgent.includes("Windows"))) await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  else {
    await expect.poll(() => page.evaluate(() => window.__libera__ !== undefined)).toBe(true);
    await page.evaluate(() => window.__libera__!());
  }
  await expect(page.locator("[data-stampa]")).toHaveCount(0);
}
