// I «+» d'inserimento e i file prodotti: la scelta delle Impostazioni («Generale»: grandi, piccoli, solo col puntatore del
// mouse sopra) cambia solo la vista sullo schermo. Con le tre voci sono uguali, byte per byte, il PNG e l'SVG esportati,
// la pagina preparata per la stampa (i fogli del flowchart, che sono anche il PDF) e il file salvato; il controllo
// positivo: la vista sullo schermo è diversa (il cerchio e la sua opacità a riposo), e nei disegni prodotti non c'è
// nessun «+».
//
// CHE COSA NON GUARDA: il PDF del motore di stampa (è la pagina preparata, stampata dal sistema); WebKit e la WebView2.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import type { PuntiDiInserimento } from "../ui/preferenze";
import { apriVuota, costruisciFinzione, voceDelMenu } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ locale: "it-IT", viewport: { width: 1280, height: 800 } });

const PERCORSO = "C:\\Documenti\\riferimento.algo";
const RIFERIMENTO = readFileSync(fileURLToPath(new URL("../casi/tappa-1/riferimento-media-voti.algo", import.meta.url)), "utf8");

test("[Esporta il flowchart] [Stampa] [Salva] con le tre voci dei «+» il PNG, l'SVG, i fogli della stampa e il file sono uguali byte per byte; la vista no", async ({ browser }) => {
  test.setTimeout(120_000);
  const uscite = async (punti: PuntiDiInserimento) => {
    const page = await browser.newPage({ locale: "it-IT", viewport: { width: 1280, height: 800 } });
    await page.addInitScript(() => {
      window.print = () => undefined;
    });
    await apriVuota(page, { lingua: "it", puntiDiInserimento: punti }, { argomento: PERCORSO, file: { [PERCORSO]: RIFERIMENTO } });
    await expect(page.getByRole("status")).toHaveText(riempi(it.apertoIl, { file: "riferimento.algo" }));
    // La vista a riposo, col puntatore del mouse fuori dal flowchart: il raggio del cerchio e l'opacità del primo «+».
    await page.mouse.move(2, 790);
    const vista = await page
      .getByRole("region", { name: it.vistaFlowchart, exact: true })
      .locator("g[data-punto]")
      .first()
      .evaluate((g) => `${g.querySelector("circle")!.getAttribute("r")} | ${getComputedStyle(g).opacity}`);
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
    await (await voceDelMenu(page, it.stampa)).click();
    const s = page.getByRole("dialog", { name: it.stampaTitolo, exact: true });
    await expect(s).toBeVisible();
    await s.getByRole("button", { name: it.stampa, exact: true }).click();
    await expect(page.locator("[data-stampa]")).toHaveCount(1);
    fuori.stampa = await page.locator("[data-stampa] svg").evaluateAll((ss) => ss.map((x) => x.outerHTML).join("\n"));
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await expect(page.locator("[data-stampa]")).toHaveCount(0);
    await page.evaluate((p) => Object.assign(window.__finzione__, { daSalvare: p }), "C:\\Documenti\\copia.algo");
    await (await voceDelMenu(page, it.salvaConNome)).click();
    await expect.poll(() => page.evaluate(() => window.__finzione__.file["C:\\Documenti\\copia.algo"] !== undefined)).toBe(true);
    fuori.file = await page.evaluate(() => window.__finzione__.file["C:\\Documenti\\copia.algo"]!);
    await page.close();
    return { vista, fuori };
  };
  const grandi = await uscite("grandi");
  const piccoli = await uscite("piccoli");
  const alPassaggio = await uscite("al-passaggio");
  console.log(`[PUNTI] uscite (caratteri): ${JSON.stringify(Object.fromEntries(Object.entries(grandi.fuori).map(([k, v]) => [k, v.length])))}; vista grandi ${grandi.vista}, piccoli ${piccoli.vista}, al passaggio ${alPassaggio.vista}`);
  const uguali = (x: typeof grandi) => ({
    png: x.fuori.png === grandi.fuori.png,
    svg: x.fuori.svg === grandi.fuori.svg,
    stampa: x.fuori.stampa === grandi.fuori.stampa,
    file: x.fuori.file === grandi.fuori.file,
    vista: x.vista === grandi.vista,
  });
  const attese = { png: true, svg: true, stampa: true, file: true, vista: false };
  // Nessun «+» nei disegni prodotti (l'SVG e i fogli della stampa): né l'attributo né il cerchio dei punti.
  const senzaPunti = [grandi.fuori.svg!, grandi.fuori.stampa!].every((t) => !t.includes("data-punto"));
  expect({ piccoli: uguali(piccoli), alPassaggio: uguali(alPassaggio), piene: Object.values(grandi.fuori).every((v) => v.length > 500), senzaPunti, vistePerVoce: new Set([grandi.vista, piccoli.vista, alPassaggio.vista]).size }).toEqual({
    piccoli: attese,
    alPassaggio: attese,
    piene: true,
    senzaPunti: true,
    vistePerVoce: 3,
  });
});
