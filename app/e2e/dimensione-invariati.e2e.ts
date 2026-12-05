// La dimensione dell'interfaccia e del testo cambia solo lo schermo: col testo dei blocchi ×1,5 e tutta l'interfaccia al
// 200% (lo zoom della pagina simulato come lo fa la WebView: la finestra 1920/2 × 1080/2 in pixel CSS e il rapporto dei
// pixel a 2), e col testo ×1,25 sommato allo schermo proiettato (la LIM), sono uguali byte per byte alla forma di partenza:
// il PNG e l'SVG esportati, la pagina preparata per la stampa (i fogli del flowchart, la stessa del PDF) e il file
// salvato. Il controllo positivo: la vista sullo schermo è diversa (il corpo del testo dei blocchi e la larghezza del
// disegno).
//
// CHE COSA NON GUARDA: lo zoom vero della WebView2 (la prova sull'eseguibile); il PDF scritto dal motore (lo legge la
// prova sul prodotto: qui la pagina da cui nasce); WebKit.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test, type Browser } from "@playwright/test";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { apriVuota, costruisciFinzione, voceDelMenu } from "./pagina";

test.beforeAll(costruisciFinzione);

const PERCORSO = "C:\\Documenti\\riferimento.algo";
const RIFERIMENTO = readFileSync(fileURLToPath(new URL("../casi/tappa-1/riferimento-media-voti.algo", import.meta.url)), "utf8");

/** Le uscite di una pagina aperta con le preferenze date, nella finestra Full HD vista allo zoom dato. */
async function uscite(browser: Browser, salvate: Record<string, unknown>, zoom: number) {
  const page = await browser.newPage({ locale: "it-IT", viewport: { width: Math.round(1920 / zoom), height: Math.round(1080 / zoom) }, deviceScaleFactor: zoom });
  await page.addInitScript(() => {
    window.print = () => undefined;
  });
  await apriVuota(page, { lingua: "it", ...salvate }, { argomento: PERCORSO, file: { [PERCORSO]: RIFERIMENTO } });
  await expect(page.getByRole("status")).toHaveText(riempi(it.apertoIl, { file: "riferimento.algo" }));
  // La vista: il corpo del testo dei blocchi e la larghezza del disegno; e il rapporto dei pixel della pagina.
  const vista = await page
    .getByRole("region", { name: it.vistaFlowchart, exact: true })
    .locator("svg")
    .first()
    .evaluate((s) => [getComputedStyle(s.querySelector("g[data-forma] text")!).fontSize, (s as SVGSVGElement).viewBox.baseVal.width, window.devicePixelRatio].join(" | "));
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
  await expect(page.locator("[data-stampa]")).toHaveCount(0);
  // Il file: «Salva con nome» su un percorso nuovo, il testo che il guscio riceve.
  await page.evaluate((p) => Object.assign(window.__finzione__, { daSalvare: p }), "C:\\Documenti\\copia.algo");
  await (await voceDelMenu(page, it.salvaConNome)).click();
  await expect.poll(() => page.evaluate(() => window.__finzione__.file["C:\\Documenti\\copia.algo"] !== undefined)).toBe(true);
  fuori.file = await page.evaluate(() => window.__finzione__.file["C:\\Documenti\\copia.algo"]!);
  await page.close();
  return { vista, fuori };
}

test("[Esporta il flowchart] [Stampa] [Salva] col testo dei blocchi ×1,5 e l'interfaccia al 200%, e col testo ×1,25 e la LIM, il PNG, l'SVG, i fogli della stampa e il file sono uguali byte per byte; la vista no", async ({ browser }) => {
  test.setTimeout(120_000);
  const base = await uscite(browser, {}, 1);
  const grande = await uscite(browser, { testoDeiBlocchi: "150", zoomDellInterfaccia: "200" }, 2);
  const conLaLim = await uscite(browser, { testoDeiBlocchi: "125", schermoProiettato: true }, 1);
  const lunghezze = Object.fromEntries(Object.entries(base.fuori).map(([k, v]) => [k, v.length]));
  console.log(`[dimensione] uscite (caratteri): ${JSON.stringify(lunghezze)}; vista (corpo | larghezza | pixel) di partenza ${base.vista}, ×1,5 al 200% ${grande.vista}, ×1,25 con la LIM ${conLaLim.vista}`);
  const uguali = (x: typeof base) => ({ png: x.fuori.png === base.fuori.png, svg: x.fuori.svg === base.fuori.svg, stampa: x.fuori.stampa === base.fuori.stampa, file: x.fuori.file === base.fuori.file });
  const attese = { png: true, svg: true, stampa: true, file: true };
  expect({ grande: uguali(grande), conLaLim: uguali(conLaLim), piene: Object.values(base.fuori).every((v) => v.length > 500) }).toEqual({ grande: attese, conLaLim: attese, piene: true });
  // Il controllo positivo: sullo schermo il testo dei blocchi è più grande e il disegno più largo, e la pagina al 200%.
  const [corpoBase, larghezzaBase] = base.vista.split(" | ");
  const [corpoGrande, larghezzaGrande, pixelGrande] = grande.vista.split(" | ");
  const [corpoLim, larghezzaLim] = conLaLim.vista.split(" | ");
  expect([corpoBase, corpoGrande, corpoLim, pixelGrande]).toEqual(["15px", "22.5px", "18.75px", "2"]);
  expect([Number(larghezzaGrande) > Number(larghezzaBase), Number(larghezzaLim) > Number(larghezzaBase)]).toEqual([true, true]);
});
