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
// - Le linee che collegano i blocchi, le loro punte e i punti di unione: con la casella del colore dei contorni (dalle
//   prove in aula: allo stesso spessore il grigio sembrava più sottile), la punta più lunga di un quarto e
//   più larga della metà; senza, come prima.
// - «Testo nero su fondo più chiaro» nel tema scuro: ogni testo del disegno, intestazioni dei riquadri comprese, almeno
//   4,5:1 sulla forma del suo gruppo o sull'area (il fondo trovato si stampa).
// - La striscia della pausa: con la casella in grassetto e grande quanto il testo di tabella e console.
// - «Vero» e «Falso»: con la casella in grassetto e almeno 7:1 sull'area (il rapporto si stampa); senza, peso normale.
// - Il «+» «Grandi» vicino a un punto di unione (l'ingresso di un «ripeti» o di un «per»): con la casella almeno 5 pixel di
//   luce, il tratto compreso (le luci, con e senza, si stampano; senza la casella resta il disegno di sempre).
//
// CHE COSA NON GUARDA: la LIM vera (la lettura dal fondo dell'aula, la scala di Windows, la luce: le prove in aula); il
// contrasto del bordo del blocco corrente (misurato a parte, sulle fotografie); la nota del commento (`lineaNota`), che
// ha la stessa regola delle linee ma non c'è nel riferimento;
// WebKit (la CI di Linux e del Mac alla release) e la WebView2 (nessuna clausola della prova sul prodotto accende la
// casella: lì la vede l'utente).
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

/** Il colore della linea del flusso, della sua punta e del contorno del primo blocco; la lunghezza della punta, in unità
 * del disegno. */
const tratti = (page: Page) =>
  page.getByRole("region", { name: it.vistaFlowchart, exact: true }).locator("svg").first().evaluate((svg: SVGSVGElement) => {
    const linea = svg.querySelector('polyline[data-connettore="flusso"]')!;
    const marker = svg.querySelector("marker")!;
    const forma = svg.querySelector("g[data-forma][data-id] > rect, g[data-forma][data-id] > polygon")!;
    return {
      linea: getComputedStyle(linea).stroke,
      punta: getComputedStyle(marker.querySelector("path")!).fill,
      contorno: getComputedStyle(forma).stroke,
      lunghezzaDellaPunta: marker.markerWidth.baseVal.value,
      larghezzaDellaPunta: marker.markerHeight.baseVal.value,
      // I punti di unione e la nota del commento: la stessa regola delle linee.
      unione: getComputedStyle(svg.querySelector('[class*="unione"]') ?? linea).stroke,
    };
  });

test("[Impostazioni] le linee che collegano i blocchi: con la casella del colore dei contorni, come le unioni, e con la punta più grande; senza, come prima", async ({ page }) => {
  await apriIlRiferimento(page);
  const senza = await tratti(page);
  const f = await impostazioni(page);
  await f.getByRole("checkbox", { name: it.schermoProiettato, exact: true }).check();
  await f.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect(f).toBeHidden();
  const con = await tratti(page);
  console.log(`[LIM] linee: senza la casella ${JSON.stringify(senza)}; con ${JSON.stringify(con)}`);
  // Il controllo positivo della misura: senza la casella la linea è più chiara del contorno (il grigio delle linee).
  expect(senza.linea).not.toBe(senza.contorno);
  // La punta più lunga di un quarto (10 e non 12: fra due blocchi la punta deve lasciare luce al «+» «Grandi», raggio 10
  // a 14 pixel dal blocco di sopra, cioè fino a 24 su 36) e più larga della metà.
  expect({ linea: con.linea, punta: con.punta, unione: con.unione, lunghezza: con.lunghezzaDellaPunta / senza.lunghezzaDellaPunta, larghezza: con.larghezzaDellaPunta / senza.larghezzaDellaPunta }).toEqual({
    linea: con.contorno,
    punta: con.contorno,
    unione: con.contorno,
    lunghezza: 1.25,
    larghezza: 1.5,
  });
});

test("[Impostazioni] «Testo nero su fondo più chiaro» nel tema scuro: ogni testo del flowchart, anche l'intestazione dei riquadri dei cicli, si legge sul suo fondo", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const conIlPer = readFileSync(fileURLToPath(new URL("../casi/tappa-2/riferimento-media-voti-per.algo", import.meta.url)), "utf8");
  await apriIlRiferimento(page, { lingua: "it", schermoProiettato: true, testoNeroProiettato: true }, conIlPer);
  // Per ogni testo del disegno il fondo che gli sta dietro (la forma piena del suo gruppo, o l'area) e il contrasto.
  const misure = await page.getByRole("region", { name: it.vistaFlowchart, exact: true }).locator("svg").first().evaluate((svg: SVGSVGElement) => {
    const rgb = (c: string): number[] | null => {
      const m = /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/.exec(c) ?? /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/.exec(c);
      // Un riempimento non opaco (il velo del riquadro dei cicli, al 5%) non è il fondo del testo: si guarda sotto.
      if (!m || (m[4] !== undefined && Number(m[4]) < 1)) return null;
      const v = [m[1], m[2], m[3]].map(Number);
      return c.startsWith("color(") ? v.map((x) => x * 255) : v;
    };
    const lum = (c: number[]) => {
      const [r, g, b] = c.map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)) as [number, number, number];
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const area = rgb(getComputedStyle(svg.parentElement!).backgroundColor) ?? rgb(getComputedStyle(svg.closest("section")!).backgroundColor)!;
    return [...svg.querySelectorAll<SVGTextElement>('text[class*="testo"]')]
      .filter((t) => (t.textContent ?? "").trim() !== "")
      .map((t) => {
        // La forma del suo gruppo (il blocco, l'intestazione del riquadro): il disegno non prende il puntatore, e
        // `elementsFromPoint` non la vedrebbe (misurato: tutti i testi «sull'area»).
        const dietro = [...t.parentElement!.children].find((e) => e !== t && ["rect", "polygon", "path", "ellipse"].includes(e.tagName) && rgb(getComputedStyle(e).fill) !== null);
        const fondo = dietro ? rgb(getComputedStyle(dietro).fill)! : area;
        const [x, y] = [lum(rgb(getComputedStyle(t).fill)!), lum(fondo)].sort((p, q) => q - p) as [number, number];
        // Il fondo trovato si stampa: un rosso dice su che cosa sta il testo.
        const su = dietro ? `${dietro.tagName}.${dietro.getAttribute("class") ?? ""} ${getComputedStyle(dietro).fill}` : `area ${String(area)}`;
        return { testo: t.textContent!.trim(), rapporto: Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100, su, colore: getComputedStyle(t).fill };
      });
  });
  const peggiore = [...misure].sort((a, b) => a.rapporto - b.rapporto)[0]!;
  console.log(`[LIM] testo nero nel tema scuro: ${misure.length} testi, il peggiore ${JSON.stringify(peggiore)}`);
  // Il denominatore: il disegno ha testi, e fra loro l'intestazione del «per».
  expect(misure.length).toBeGreaterThan(0);
  expect(misure.some((m) => m.testo.startsWith("per "))).toBe(true);
  expect(misure.filter((m) => m.rapporto < 4.5)).toEqual([]);
});

test("[Esegui] la striscia della pausa: con la casella in grassetto e grande quanto il testo della tabella; senza, normale", async ({ page }) => {
  const striscia = () =>
    page.locator("[data-striscia-della-pausa]").evaluate((s) => {
      const t = s.firstElementChild!;
      return { corpo: parseFloat(getComputedStyle(t).fontSize), peso: getComputedStyle(t).fontWeight, alta: s.getBoundingClientRect().height >= t.getBoundingClientRect().height };
    });
  const misura = async (salvate: Record<string, unknown>) => {
    await apriIlRiferimento(page, { lingua: "it", ...salvate });
    await page.getByRole("region", { name: it.vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("F10");
    await expect(page.locator("[data-striscia-della-pausa]")).toBeVisible();
    return striscia();
  };
  const senza = await misura({});
  const con125 = await misura({ schermoProiettato: true });
  const con150 = await misura({ schermoProiettato: true, testoProiettato: "150" });
  console.log(`[LIM] striscia: senza ${JSON.stringify(senza)}; ×1,25 ${JSON.stringify(con125)}; ×1,5 ${JSON.stringify(con150)}`);
  expect([senza, con125, con150]).toEqual([
    { corpo: 14, peso: "400", alta: true },
    { corpo: 17.5, peso: "700", alta: true },
    { corpo: 21, peso: "700", alta: true },
  ]);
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

/** Le etichette «Vero» e «Falso» del primo rombo: il peso, il colore e il contrasto sull'area del disegno. */
const etichette = (page: Page) =>
  page.getByRole("region", { name: it.vistaFlowchart, exact: true }).locator("svg").first().evaluate((svg: SVGSVGElement) => {
    const rgb = (c: string) => /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(c)!.slice(1, 4).map(Number);
    const lum = (c: number[]) => {
      const [r, g, b] = c.map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)) as [number, number, number];
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const area = lum(rgb(getComputedStyle(svg.parentElement!).backgroundColor));
    return ["vero", "falso"].map((valore) => {
      const t = svg.querySelector(`text[data-etichetta="${valore}"]`)!;
      const [x, y] = [lum(rgb(getComputedStyle(t).fill)), area].sort((p, q) => q - p) as [number, number];
      return { valore, peso: getComputedStyle(t).fontWeight, colore: getComputedStyle(t).fill, rapporto: Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100 };
    });
  });

test("[Impostazioni] «Vero» e «Falso»: con la casella in grassetto e almeno 7:1 sull'area, come il testo delle forme; senza, come prima", async ({ page }) => {
  await apriIlRiferimento(page);
  const senza = await etichette(page);
  const f = await impostazioni(page);
  await f.getByRole("checkbox", { name: it.schermoProiettato, exact: true }).check();
  await f.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect(f).toBeHidden();
  const con = await etichette(page);
  console.log(`[LIM] Vero e Falso: senza la casella ${JSON.stringify(senza)}; con ${JSON.stringify(con)}`);
  // Il denominatore: le due etichette del rombo, misurate.
  expect(con.map((e) => e.valore)).toEqual(["vero", "falso"]);
  expect(senza.map((e) => e.peso)).toEqual(["400", "400"]);
  expect(con.map((e) => ({ valore: e.valore, peso: e.peso, almeno7: e.rapporto >= 7 }))).toEqual([
    { valore: "vero", peso: "700", almeno7: true },
    { valore: "falso", peso: "700", almeno7: true },
  ]);
});

/** Per ogni «+» la luce verticale, in unità del disegno, fra il suo cerchio e il bordo del punto di unione che gli sta
 * sopra o sotto sulla stessa linea (il tratto compreso), e quanti «+» e unioni ci sono. */
const luciDelleUnioni = (page: Page) =>
  page.getByRole("region", { name: it.vistaFlowchart, exact: true }).locator("svg").first().evaluate((svg: SVGSVGElement) => {
    const k = svg.getScreenCTM()!.a;
    const centro = (c: Element) => {
      const b = c.getBoundingClientRect();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2 };
    };
    const piu = [...svg.querySelectorAll('circle[class*="cerchioDelPunto"]')].map(centro);
    const unioni = [...svg.querySelectorAll("circle[data-unione]")].map((u) => {
      const c = centro(u);
      return { ...c, r: c.r + (parseFloat(getComputedStyle(u).strokeWidth) * k) / 2 };
    });
    const luci = piu.flatMap((p) => unioni.filter((u) => Math.abs(u.x - p.x) < 1 && Math.abs(u.y - p.y) < 80).map((u) => Math.round(((Math.abs(u.y - p.y) - p.r - u.r) / k) * 10) / 10));
    return { piu: piu.length, unioni: unioni.length, luci: luci.sort((a, b) => a - b) };
  });

test("[Impostazioni] con la casella ogni «+» «Grandi» lascia almeno 5 pixel di luce al punto di unione vicino (l'ingresso di un «ripeti» e di un «per»); senza, il disegno di sempre", async ({ page }) => {
  const conIlPer = readFileSync(fileURLToPath(new URL("../casi/tappa-2/riferimento-media-voti-per.algo", import.meta.url)), "utf8");
  await apriIlRiferimento(page, { lingua: "it" }, conIlPer);
  const senza = await luciDelleUnioni(page);
  const f = await impostazioni(page);
  await f.getByRole("checkbox", { name: it.schermoProiettato, exact: true }).check();
  await f.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect(f).toBeHidden();
  const con = await luciDelleUnioni(page);
  console.log(`[LIM] luce fra i «+» e le unioni: senza la casella ${JSON.stringify(senza)}; con ${JSON.stringify(con)}`);
  // Il denominatore: «+» e unioni ci sono, e almeno un «+» sta sulla linea di un'unione.
  expect({ piu: con.piu > 0, unioni: con.unioni > 0, coppie: con.luci.length > 0 }).toEqual({ piu: true, unioni: true, coppie: true });
  // Il controllo positivo: senza la casella la stessa misura trova il «+» attaccato all'unione (1,2 pixel, il disegno di sempre).
  expect(senza.luci.filter((l) => l < 5).length, "il rilevatore non trova la luce stretta del disegno di sempre").toBeGreaterThan(0);
  expect(con.luci.filter((l) => l < 5)).toEqual([]);
});
