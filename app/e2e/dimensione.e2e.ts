// Gli scenari del compito «porto l'interfaccia o il testo del flowchart a una dimensione che leggo» (chi vede poco o legge
// con fatica, in laboratorio e a casa; il docente alla LIM), scritti prima del codice, al portatile del laboratorio
// (1093 × 614). Un passo che l'app non ha ferma la prova col marcatore «SCENARIO DELLA DIMENSIONE» (il passo e che cosa
// manca); ogni altro rosso è un errore della prova. I nomi sono quelli scelti per il riquadro «Dimensione dell'interfaccia
// e del testo» e per il pulsantino accanto alla lingua.
//
// - Coi tasti, 2 gesti: Ctrl + due volte porta tutto al 125% (110, poi 125): lo zoom chiesto al guscio, il pulsantino
//   «Aa 125%», la scelta nelle preferenze; Ctrl − torna di un passo, Ctrl 0 al 100%; anche col «+» del tastierino.
// - Dalle Impostazioni, 3 gesti (il budget è 4): «Impostazioni», «125%» in «Tutta l'interfaccia», «Conferma».
// - Dal pulsantino, 2 gesti: «Aa 100%» apre il menu dei sei passi, «125%».
// - Riapro AlgoDesign e la dimensione c'è ancora: con «125» nelle preferenze lo zoom si chiede all'avvio.
// - Il testo dei blocchi «Più grande (×1,25)»: dalle Impostazioni, il testo del flowchart a 15 × 1,25 = 18,75 px.
//
// La PREMESSA di ogni scenario, fuori dal marcatore: il guscio simulato c'è. Il controllo positivo (una copia di questo
// file che apre la pagina senza il guscio simulato) è rosso lì, senza marcatore.
// CHE COSA NON GUARDA: lo zoom vero della pagina (lo fa il guscio: la prova sull'eseguibile); stampa, immagini e file
// (`e2e/dimensione-invariati.e2e.ts`); il tema scuro; l'inglese; i passi alti a 1093 × 614 (reggere fino al 200% è il
// lavoro dopo).
import { expect, test, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { apriVuota, costruisciFinzione } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

const MARCATORE = "SCENARIO DELLA DIMENSIONE";
/** Un passo del copione: se in 5 s non è fatto, la prova si ferma col marcatore, il passo e che cosa manca. */
async function passo(cosa: string, fatto: () => Promise<boolean>): Promise<void> {
  const riuscito = await expect
    .poll(() => fatto().catch(() => false), { timeout: 5_000 })
    .toBe(true)
    .then(
      () => true,
      () => false,
    );
  if (!riuscito) throw new Error(`${MARCATORE}: assente: ${cosa}`);
}

/** La pagina con le preferenze date, e la premessa: il guscio simulato c'è (fuori dal marcatore). */
async function apriCon(page: Page, salvate: Record<string, unknown>): Promise<void> {
  await apriVuota(page, { lingua: "it", ...salvate });
  await expect(page.getByRole("banner").getByRole("button", { name: it.impostazioni, exact: true })).toBeVisible();
  const guscio = await page.evaluate(() => "__TAURI_INTERNALS__" in window && typeof window.__finzione__ === "object");
  expect(guscio, "PREMESSA: il guscio simulato non c'è").toBe(true);
}

/** Gli zoom chiesti al guscio, in ordine (`imposta_zoom`). */
const zoomChiesti = (page: Page) => page.evaluate(() => (window.__finzione__ as unknown as { zoom?: number[] }).zoom ?? []);
const ultimoZoom = async (page: Page) => (await zoomChiesti(page)).at(-1);
/** L'ultima scrittura delle preferenze. */
const preferenze = (page: Page) => page.evaluate(() => (window.__finzione__.scritte.at(-1) as { preferenze?: Record<string, unknown> } | undefined)?.preferenze ?? {});
/** Il pulsantino della dimensione nella riga di stato, col suo testo. */
const pulsantino = (page: Page) => page.getByRole("region", { name: it.rigaDiStato, exact: true }).getByRole("button", { name: /^Dimensione dell'interfaccia: \d+%$/ });
const testoDelPulsantino = async (page: Page) => (await pulsantino(page).textContent())?.trim();
/** Un tasto col Ctrl premuto, come lo manda la tastiera (il «+» e il «−» col loro carattere). */
async function conCtrl(page: Page, tasto: string): Promise<void> {
  await page.keyboard.down("Control");
  await page.keyboard.press(tasto);
  await page.keyboard.up("Control");
}

test("SCENARIO coi tasti: Ctrl + due volte porta tutto al 125%, Ctrl − torna di un passo, Ctrl 0 al 100%", async ({ page }) => {
  await apriCon(page, {});
  await page.locator("body").click({ position: { x: 600, y: 5 } });
  await conCtrl(page, "+");
  await passo("Ctrl + porta l'interfaccia al 110% (lo zoom 1,1 chiesto al guscio)", async () => (await ultimoZoom(page)) === 1.1);
  await conCtrl(page, "+");
  await passo("il secondo Ctrl + porta al 125%", async () => (await ultimoZoom(page)) === 1.25);
  await passo("il pulsantino «Aa 125%» nella riga di stato", async () => (await testoDelPulsantino(page)) === "Aa 125%");
  await passo("la scelta scritta nelle preferenze («125»)", async () => (await preferenze(page)).zoomDellInterfaccia === "125");
  await conCtrl(page, "NumpadAdd");
  await passo("il «+» del tastierino porta al 150%", async () => (await ultimoZoom(page)) === 1.5);
  await conCtrl(page, "-");
  await passo("Ctrl − torna al 125%", async () => (await ultimoZoom(page)) === 1.25);
  await conCtrl(page, "0");
  await passo("Ctrl 0 torna al 100%", async () => (await ultimoZoom(page)) === 1);
  await passo("il pulsantino «Aa 100%»", async () => (await testoDelPulsantino(page)) === "Aa 100%");
});

test("SCENARIO dalle Impostazioni: «Impostazioni», «125%», «Conferma»", async ({ page }) => {
  await apriCon(page, {});
  await page.getByRole("banner").getByRole("button", { name: it.impostazioni, exact: true }).click();
  const f = page.getByRole("dialog", { name: it.impostazioniTitolo, exact: true });
  await expect(f).toBeVisible();
  const riquadro = f.getByRole("group", { name: "Dimensione dell'interfaccia e del testo", exact: true });
  await passo("in «Generale» il riquadro «Dimensione dell'interfaccia e del testo», subito sotto «Lingua»", async () => {
    if (!(await riquadro.isVisible())) return false;
    return riquadro.evaluate((r) => r.previousElementSibling?.querySelector(":scope > legend")?.textContent?.trim() === "Lingua");
  });
  const tutta = riquadro.getByRole("group", { name: "Tutta l'interfaccia", exact: true });
  await passo("«Tutta l'interfaccia» coi sei passi, 100% scelto", async () => {
    const nomi = await tutta.getByRole("radio").evaluateAll((r) => r.map((x) => (x as HTMLInputElement).labels?.[0]?.textContent?.trim()));
    return JSON.stringify(nomi) === JSON.stringify(["100%", "110%", "125%", "150%", "175%", "200%"]) && (await tutta.getByRole("radio", { name: "100%", exact: true }).isChecked());
  });
  await passo("la frase dei tasti sotto i passi", async () => (await riquadro.textContent())?.includes("Anche coi tasti: Ctrl + ingrandisce, Ctrl − rimpicciolisce, Ctrl 0 torna al 100%.") === true);
  await tutta.getByRole("radio", { name: "125%", exact: true }).check();
  await f.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await passo("dopo «Conferma» l'interfaccia al 125%", async () => (await ultimoZoom(page)) === 1.25);
  await passo("il pulsantino «Aa 125%»", async () => (await testoDelPulsantino(page)) === "Aa 125%");
  await passo("la scelta nelle preferenze", async () => (await preferenze(page)).zoomDellInterfaccia === "125");
});

test("SCENARIO dal pulsantino: «Aa 100%», poi «125%»", async ({ page }) => {
  await apriCon(page, {});
  await passo("il pulsantino «Aa 100%» a sinistra della lingua", async () => {
    if ((await testoDelPulsantino(page)) !== "Aa 100%") return false;
    return pulsantino(page).evaluate((b) => b.nextElementSibling?.hasAttribute("data-lingua") === true);
  });
  await pulsantino(page).click();
  const voce = page.getByRole("menuitemradio", { name: "125%", exact: true });
  // I sei passi nel loro gruppo (sotto, nello stesso menu, i tre livelli della spaziatura del testo).
  const passi = page.getByRole("group", { name: it.dimensioneMenuTitolo, exact: true }).getByRole("menuitemradio");
  await passo("il menu coi sei passi", async () => (await passi.count()) === 6 && (await voce.isVisible()));
  await voce.click();
  await passo("l'interfaccia al 125%", async () => (await ultimoZoom(page)) === 1.25);
  await passo("il pulsantino «Aa 125%»", async () => (await testoDelPulsantino(page)) === "Aa 125%");
});

test("SCENARIO riapro AlgoDesign e la dimensione c'è ancora", async ({ page }) => {
  await apriCon(page, { zoomDellInterfaccia: "125" });
  await passo("all'avvio lo zoom 1,25 chiesto al guscio", async () => (await ultimoZoom(page)) === 1.25);
  await passo("il pulsantino «Aa 125%»", async () => (await testoDelPulsantino(page)) === "Aa 125%");
});

test("SCENARIO il testo dei blocchi «Più grande (×1,25)» dalle Impostazioni", async ({ page }) => {
  await apriCon(page, {});
  const corpo = () => page.locator('svg[role="group"] g[data-forma] text').first().evaluate((t) => getComputedStyle(t).fontSize);
  expect(await corpo(), "PREMESSA: il testo dei blocchi a 15 px").toBe("15px");
  await page.getByRole("banner").getByRole("button", { name: it.impostazioni, exact: true }).click();
  const f = page.getByRole("dialog", { name: it.impostazioniTitolo, exact: true });
  const testo = f.getByRole("group", { name: "Testo dei blocchi del flowchart", exact: true });
  await passo("«Testo dei blocchi del flowchart» con Normale, Più grande (×1,25), Molto più grande (×1,5)", async () => {
    const nomi = await testo.getByRole("radio").evaluateAll((r) => r.map((x) => (x as HTMLInputElement).labels?.[0]?.textContent?.trim()));
    return JSON.stringify(nomi) === JSON.stringify(["Normale", "Più grande (×1,25)", "Molto più grande (×1,5)"]);
  });
  await testo.getByRole("radio", { name: "Più grande (×1,25)", exact: true }).check();
  await f.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await passo("il testo dei blocchi a 18,75 px", async () => (await corpo()) === "18.75px");
  await passo("la scelta nelle preferenze («125»)", async () => (await preferenze(page)).testoDeiBlocchi === "125");
});
