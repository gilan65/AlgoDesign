// Lo schermo proiettato (la LIM, un monitor grande o un proiettore): la casella delle Impostazioni («Generale»), nel motore
// col guscio simulato, su una finestra Full HD (1920 × 1080).
// - La casella si scrive nelle preferenze; la voce del testo di tabella e console compare solo con la casella accesa, e
//   parte da ×1,25.
// - Senza la casella «Adatta alla finestra» non va oltre il 100%; con la casella il flowchart riempie la vista, oltre il
//   100%, e le linee del disegno hanno il doppio dello spessore (i livelli e gli spessori si stampano).
// - Il testo di tabella di traccia e console: ×1 senza la casella, ×1,25 di partenza, ×1,5 scelto (il corpo in pixel si
//   stampa); la regola più larga che il suo tetto di prima, perché non si tagli prima.
// - Con la casella accesa e spenta, e con la seconda («Testo nero su fondo più chiaro») accesa, sono uguali, byte per
//   byte: il PNG e l'SVG esportati, la pagina preparata per la stampa (i fogli del flowchart) e il file salvato; il
//   controllo positivo: la vista sullo schermo è diversa (le linee, il testo in grassetto e il disegno più largo, il
//   testo nero e il fondo schiarito).
//
// CHE COSA NON GUARDA: la LIM vera (la lettura dal fondo dell'aula, la scala di Windows, la luce: le prove in aula di
// `PROVE-LIM.md`, prima della release); il contrasto del bordo del blocco corrente (`ui/tema.test.ts`, se c'è, e la misura
// del giro d'usabilità); WebKit e la WebView2 (la prova sul prodotto ne fa la parte del pacchetto).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { fileDa, scelteIniziali } from "../ui/preferenze";
import { apriVuota, costruisciFinzione, voceDelMenu } from "./pagina";

test.beforeAll(costruisciFinzione);
test.describe.configure({ mode: "parallel" });
test.use({ locale: "it-IT", viewport: { width: 1920, height: 1080 } });

const PERCORSO = "C:\\Documenti\\riferimento.algo";
const delCorpus = (nome: string) => readFileSync(fileURLToPath(new URL(`../casi/tappa-1/${nome}.algo`, import.meta.url)), "utf8");
const RIFERIMENTO = delCorpus("riferimento-media-voti");
/** Un programma corto (una Scrittura): a 1920 × 1080 «Adatta» lo porterebbe oltre il 100%; il riferimento, alto, no. */
const CORTO = delCorpus("scrittura-intero");
const INPUT = [
  ["n", "0"],
  ["n", "4"],
  ["voto", "7"],
  ["voto", "11"],
  ["voto", "5"],
  ["voto", "8"],
] as const;

const scritte = (page: Page) => page.evaluate(() => window.__finzione__.scritte as { preferenze: unknown }[]);
const zoom = (page: Page) => page.getByRole("region", { name: it.rigaDiStato, exact: true }).getByRole("group", { name: it.zoom, exact: true });
const tabella = (page: Page) => page.getByRole("table", { name: it.tabellaDiTraccia, exact: true });
const consoleDi = (page: Page) => page.getByRole("log", { name: it.console, exact: true });

/** Il riferimento (o il testo dato) aperto, con le preferenze date. */
async function apriIlRiferimento(page: Page, salvate: Record<string, unknown> = { lingua: "it" }, testo = RIFERIMENTO): Promise<void> {
  await apriVuota(page, salvate, { argomento: PERCORSO, file: { [PERCORSO]: testo } });
  await expect(page.getByRole("status")).toHaveText(riempi(it.apertoIl, { file: "riferimento.algo" }));
}

/** Il livello dello zoom e lo spessore di una linea del flusso, in pixel dello schermo. */
const misure = (page: Page) =>
  page.getByRole("region", { name: it.vistaFlowchart, exact: true }).locator("svg").first().evaluate((svg: SVGSVGElement) => {
    const scala = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    const linea = svg.querySelector('polyline[data-connettore="flusso"]')!;
    return { livello: Math.round(scala * 100), linea: Math.round(parseFloat(getComputedStyle(linea).strokeWidth) * scala * 100) / 100, unita: parseFloat(getComputedStyle(linea).strokeWidth) };
  });

async function impostazioni(page: Page): Promise<Locator> {
  await page.getByRole("banner").getByRole("button", { name: it.impostazioni, exact: true }).click();
  const f = page.getByRole("dialog", { name: it.impostazioniTitolo, exact: true });
  await expect(f).toBeVisible();
  return f;
}

/** Il riferimento eseguito tutto con F5, coi valori scritti nella console. */
async function eseguiIlRiferimento(page: Page): Promise<void> {
  await page.getByRole("region", { name: it.vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("F5");
  for (const [dato, valore] of INPUT) {
    const campo = page.getByRole("textbox", { name: riempi(it.consoleValore, { dato }), exact: true });
    await expect(campo).toBeFocused();
    await campo.fill(valore);
    await campo.press("Enter");
  }
  await expect(page.getByRole("region", { name: it.rigaDiStato, exact: true }).locator("[data-stato-esecuzione]")).toHaveText(it.statoFinita);
}

/** Il corpo del testo di una cella della tabella, della console e il tetto della colonna della regola, in pixel. */
const testi = (page: Page) =>
  page.evaluate(() => {
    const px = (e: Element | null) => (e ? parseFloat(getComputedStyle(e).fontSize) : NaN);
    const regola = document.querySelector("table[data-traccia] tbody tr td:nth-child(2)");
    return {
      // La colonna dell'esecuzione, in frazione della finestra.
    colonna: Math.round((document.querySelector('[data-traccia]')!.closest("section[id]")!.getBoundingClientRect().width / window.innerWidth) * 1000) / 1000,
    cella: px(document.querySelector("table[data-traccia] tbody td")),
      console: px(document.querySelector('[role="log"]')),
      tettoDellaRegola: regola ? parseFloat(getComputedStyle(regola).maxWidth) : NaN,
    };
  });

test("[Impostazioni] [Adatta alla finestra] lo schermo proiettato: scritto nelle preferenze, «Adatta» oltre il 100%, le linee al doppio; la voce del testo solo con la casella accesa", async ({ page }) => {
  await apriIlRiferimento(page, { lingua: "it" }, CORTO);
  await zoom(page).getByRole("button", { name: it.zoomAdatta, exact: true }).click();
  const senza = await misure(page);
  const f = await impostazioni(page);
  const casella = f.getByRole("checkbox", { name: it.schermoProiettato, exact: true });
  const voce = (nome: string) => f.getByRole("radio", { name: nome, exact: true });
  // Spenta: la voce del testo non c'è.
  expect([await casella.isChecked(), await voce(it.testoProiettato125).count(), await voce(it.testoProiettato150).count()]).toEqual([false, 0, 0]);
  await casella.check();
  expect([await voce(it.testoProiettato125).isChecked(), await voce(it.testoProiettato150).isChecked()]).toEqual([true, false]);
  await f.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect(f).toBeHidden();
  expect((await scritte(page)).at(-1)).toEqual({ preferenze: fileDa("it", { ...scelteIniziali, recenti: [PERCORSO], schermoProiettato: true }) });
  // Adattata, la vista si riadatta alla scala nuova.
  await expect.poll(async () => (await misure(page)).livello).toBeGreaterThan(senza.livello);
  const con = await misure(page);
  console.log(`[LIM] 1920×1080: senza la casella ${JSON.stringify(senza)}; con ${JSON.stringify(con)}`);
  expect({ senzaOltre: senza.livello > 100, conOltre: con.livello > 100, unitaSenza: senza.unita, unitaCon: con.unita }).toEqual({
    senzaOltre: false,
    conOltre: true,
    unitaSenza: 1.5,
    unitaCon: 3,
  });
  // Spenta di nuovo: «Adatta» torna entro il 100% e le linee come prima.
  const g = await impostazioni(page);
  await g.getByRole("checkbox", { name: it.schermoProiettato, exact: true }).uncheck();
  await g.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect.poll(async () => (await misure(page)).livello).toBe(senza.livello);
  expect((await misure(page)).unita).toBe(1.5);
});

test("[Esegui] il testo di tabella di traccia e console: ×1 senza la casella, ×1,25 di partenza con la casella, ×1,5 scelto", async ({ page }) => {
  await apriIlRiferimento(page);
  await eseguiIlRiferimento(page);
  await expect(tabella(page)).toBeVisible();
  await expect(consoleDi(page)).toBeVisible();
  const base = await testi(page);
  const misurati: Record<string, Awaited<ReturnType<typeof testi>>> = { "×1": base };
  for (const [nome, scelta] of [
    ["×1,25", it.testoProiettato125],
    ["×1,5", it.testoProiettato150],
  ] as const) {
    const f = await impostazioni(page);
    await f.getByRole("checkbox", { name: it.schermoProiettato, exact: true }).check();
    await f.getByRole("radio", { name: scelta, exact: true }).check();
    await f.getByRole("button", { name: it.progettoConferma, exact: true }).click();
    await expect(f).toBeHidden();
    misurati[nome] = await testi(page);
  }
  console.log(`[LIM] testo in px: ${JSON.stringify(misurati)}`);
  const per = (k: string, f: number) => ({
    cella: Math.round((misurati[k]!.cella / base.cella) * 100) / 100,
    console: Math.round((misurati[k]!.console / base.console) * 100) / 100,
    regola: Math.round((misurati[k]!.tettoDellaRegola / base.tettoDellaRegola) * 100) / 100,
    atteso: f,
  });
  expect([per("×1,25", 1.25), per("×1,5", 1.5)]).toEqual([
    { cella: 1.25, console: 1.25, regola: 1.25, atteso: 1.25 },
    { cella: 1.5, console: 1.5, regola: 1.5, atteso: 1.5 },
  ]);
  // Il controllo positivo della misura: senza la casella il corpo è quello del foglio di stile, il testo della scala del
  // tema (`--testo` di `tema.css`, 14 px) nelle due.
  expect([base.cella, base.console]).toEqual([14, 14]);
  // La colonna dell'esecuzione: un terzo della finestra (34vw), con la casella più larga dello stesso fattore, fino a
  // metà finestra: le colonne dei valori restano in vista.
  expect([base.colonna, misurati["×1,25"]!.colonna, misurati["×1,5"]!.colonna]).toEqual([0.34, 0.425, 0.5]);
});

test("[Esporta il flowchart] [Stampa] [Salva] con la casella accesa e spenta il PNG, l'SVG, i fogli della stampa e il file sono uguali byte per byte; la vista no", async ({ browser }) => {
  test.setTimeout(120_000);
  /** Le uscite di una pagina aperta con la casella data. */
  const uscite = async (accesa: boolean, testoNero = false) => {
    const page = await browser.newPage({ locale: "it-IT", viewport: { width: 1920, height: 1080 } });
    await page.addInitScript(() => {
      window.print = () => undefined;
    });
    await apriIlRiferimento(page, { lingua: "it", schermoProiettato: accesa, testoNeroProiettato: testoNero });
    // La vista: gli spessori delle linee, il peso e il colore del testo, la larghezza del disegno (il grassetto la
    // allarga) e il riempimento della prima forma.
    const vista = await page
      .getByRole("region", { name: it.vistaFlowchart, exact: true })
      .locator("svg")
      .first()
      .evaluate((s) => {
        const testo = s.querySelector('text[class*="testo"]')!;
        const forma = s.querySelector("g > rect[class]")!;
        return [
          [...s.querySelectorAll('polyline[data-connettore="flusso"]')].map((l) => getComputedStyle(l).strokeWidth).join(),
          getComputedStyle(testo).fontWeight,
          getComputedStyle(testo).fill,
          (s as SVGSVGElement).viewBox.baseVal.width,
          getComputedStyle(forma).fill,
        ].join(" | ");
      });
    const fuori: Record<string, string> = {};
    for (const [formato, nome] of [
      [it.esportaFormatoPng, "png"],
      [it.esportaFormatoSvg, "svg"],
    ] as const) {
      await page.evaluate((n) => Object.assign(window.__finzione__, { daEsportareLImmagine: `C:\\Documenti\\uscita ${n}` }), nome);
      await (await voceDelMenu(page, it.esportaFlowchart)).click();
      const f = page.getByRole("dialog", { name: it.esportaFlowchartTitolo, exact: true });
      await f.getByRole("radio", { name: formato, exact: true }).check();
      await f.getByRole("button", { name: it.esportaConferma, exact: true }).click();
      await expect(f).toBeHidden();
      await expect
        .poll(() => page.evaluate((n) => (window.__finzione__.byte?.[`C:\\Documenti\\uscita ${n}.png`] ?? window.__finzione__.file[`C:\\Documenti\\uscita ${n}.svg`]) !== undefined, nome))
        .toBe(true);
      fuori[nome] = await page.evaluate((n) => (n === "png" ? window.__finzione__.byte![`C:\\Documenti\\uscita ${n}.png`]! : window.__finzione__.file[`C:\\Documenti\\uscita ${n}.svg`]!), nome);
    }
    // La stampa con le predefinite: i disegni della pagina preparata, letti prima che esca.
    await (await voceDelMenu(page, it.stampa)).click();
    const s = page.getByRole("dialog", { name: it.stampaTitolo, exact: true });
    await expect(s).toBeVisible();
    await s.getByRole("button", { name: it.stampa, exact: true }).click();
    await expect(page.locator("[data-stampa]")).toHaveCount(1);
    fuori.stampa = await page.locator("[data-stampa] svg").evaluateAll((ss) => ss.map((x) => x.outerHTML).join("\n"));
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    // Il file: «Salva con nome» su un percorso nuovo, il testo che il guscio riceve.
    await expect(page.locator("[data-stampa]")).toHaveCount(0);
    await page.evaluate((p) => Object.assign(window.__finzione__, { daSalvare: p }), "C:\\Documenti\\copia.algo");
    await (await voceDelMenu(page, it.salvaConNome)).click();
    await expect.poll(() => page.evaluate(() => window.__finzione__.file["C:\\Documenti\\copia.algo"] !== undefined)).toBe(true);
    fuori.file = await page.evaluate(() => window.__finzione__.file["C:\\Documenti\\copia.algo"]!);
    await page.close();
    return { vista, fuori };
  };
  const spenta = await uscite(false);
  const accesa = await uscite(true);
  // Anche con la seconda casella, il testo nero su fondo più chiaro.
  const nero = await uscite(true, true);
  const lunghezze = Object.fromEntries(Object.entries(spenta.fuori).map(([k, v]) => [k, v.length]));
  const coda = (v: string) => v.split(" | ").slice(1).join(" | ");
  console.log(`[LIM] uscite (caratteri): ${JSON.stringify(lunghezze)}; vista spenta …${coda(spenta.vista)}, accesa …${coda(accesa.vista)}, col testo nero …${coda(nero.vista)}`);
  const uguali = (x: typeof spenta) => ({
    png: x.fuori.png === spenta.fuori.png,
    svg: x.fuori.svg === spenta.fuori.svg,
    stampa: x.fuori.stampa === spenta.fuori.stampa,
    file: x.fuori.file === spenta.fuori.file,
    vista: x.vista === spenta.vista,
  });
  const attese = { png: true, svg: true, stampa: true, file: true, vista: false };
  expect({ accesa: uguali(accesa), nero: uguali(nero), piene: Object.values(spenta.fuori).every((v) => v.length > 500), neroDiversaDaAccesa: nero.vista !== accesa.vista }).toEqual({
    accesa: attese,
    nero: attese,
    piene: true,
    neroDiversaDaAccesa: true,
  });
  // Il controllo positivo del grassetto sullo schermo: il peso del testo e il disegno più largo.
  const [, pesoSpenta, , larghezzaSpenta] = spenta.vista.split(" | ");
  const [, pesoAccesa, , larghezzaAccesa] = accesa.vista.split(" | ");
  expect([pesoSpenta, pesoAccesa, Number(larghezzaAccesa) > Number(larghezzaSpenta)]).toEqual(["400", "700", true]);
});
