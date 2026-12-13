// La copia in Applicazioni dell'app aperta dal disco del `.dmg` (solo sul Mac). Chi la apre dal disco la ritroverebbe il
// giorno dopo solo rifacendo i passi di Gatekeeper con la password; trascinata in Applicazioni col Finder, la copia porta
// il segno di quarantena e mostra «Sposta nel Cestino». Così l'app propone in un avviso in alto, che non blocca il lavoro,
// di copiarsi in Applicazioni senza il segno e di riaprirsi da lì; dice che cosa fare se c'è già una copia (la stessa
// versione, una più vecchia, aperta o no, una più nuova) e se la copia non riesce.
// Scritto prima del codice: un passo che l'app non ha ferma la prova col marcatore «SCENARIO DELLA COPIA IN APPLICAZIONI».
//
// Il guscio è quello simulato: che cosa proporre lo dice lui (`stato_della_copia`, deciso nel guscio vero da una funzione
// provata con `cargo test`); qui si guarda che cosa l'avviso mostra e che cosa chiede al guscio.
// La PREMESSA, fuori dal marcatore: il guscio simulato c'è; senza proposta, nessun avviso.
// CHE COSA NON GUARDA: la copia vera, il segno di quarantena e la riapertura (li misura la prova nei Mac virtuali); il
// WebKit del Mac; l'inglese (le chiavi sono le stesse, appaiate dalle prove dei dizionari).
import { expect, test, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { apriVuota, costruisciFinzione, voceDelMenu } from "./pagina";
import { apriLaMedia, quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
test.describe.configure({ mode: "parallel" });
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT" });

const MARCATORE = "SCENARIO DELLA COPIA IN APPLICAZIONI";
async function passo(cosa: string, fatto: () => Promise<boolean>, dettaglio?: () => Promise<string>): Promise<void> {
  const riuscito = await expect
    .poll(() => fatto().catch(() => false), { timeout: 5_000 })
    .toBe(true)
    .then(
      () => true,
      () => false,
    );
  if (!riuscito) throw new Error(`${MARCATORE}: assente: ${cosa}${dettaglio ? ` (${await dettaglio().catch((e) => String(e))})` : ""}`);
}

const DI_TUTTI = "/Applications/AlgoDesign.app";
const DELL_UTENTE = "/Users/mario/Applications/AlgoDesign.app";
const PROPONI = "Per ritrovare AlgoDesign domani senza rifare questi passi, mettila fra le tue app.";
const FATTO = "Fatto: domani apri AlgoDesign da Applicazioni.";

async function apriLApp(page: Page, copia?: Record<string, unknown>, altro: Record<string, unknown> = {}): Promise<void> {
  // Gli esempi incorporati nell'app (`esempi: null`), come negli stati delle prove: «Media dei voti» viene da lì.
  await apriVuota(page, { lingua: "it" }, { esempi: null, ...(copia ? { copia } : {}), ...altro });
  await expect(page.getByRole("banner")).toBeVisible();
  const guscio = await page.evaluate(() => "__TAURI_INTERNALS__" in window && typeof window.__finzione__ === "object");
  expect(guscio, "PREMESSA: il guscio simulato non c'è").toBe(true);
  await quiete(page);
}

const avviso = (page: Page) => page.getByRole("region", { name: "La copia di AlgoDesign fra le tue app", exact: true });
const pulsante = (page: Page, nome: string) => avviso(page).getByRole("button", { name: nome, exact: true });
const finzione = (page: Page) => page.evaluate(() => ({ copie: window.__finzione__.copieFatte ?? 0, aperte: window.__finzione__.aperteDaApplicazioni ?? 0, chiusa: window.__finzione__.chiusa, mostrate: window.__finzione__.mostrate ?? [] }));
/** Il pulsante ha il suggerimento che dice che cosa succede dopo il clic. */
const conSuggerimento = async (page: Page, nome: string) => ((await pulsante(page, nome).getAttribute("title", { timeout: 1_000 })) ?? "").length > 20;

test("fuori dal disco del .dmg nessun avviso", async ({ page }) => {
  await apriLApp(page);
  await expect(page.getByText(PROPONI, { exact: true })).toHaveCount(0);
  await expect(avviso(page)).toHaveCount(0);
});

test("dal disco: l'avviso propone la copia; «Non ora» lo nasconde, e torna alla prossima apertura", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await passo("l'avviso in alto col testo della proposta", async () => (await avviso(page).getByText(PROPONI, { exact: true }).isVisible()));
  await passo("«Copia in Applicazioni e riapri» e «Non ora», coi suggerimenti", async () => (await conSuggerimento(page, "Copia in Applicazioni e riapri")) && (await conSuggerimento(page, "Non ora")));
  // L'avviso sta sopra la barra, in cima alla finestra, e non copre nulla: la barra comincia sotto.
  const [a, b] = [await avviso(page).boundingBox(), await page.getByRole("banner").boundingBox()];
  await passo("l'avviso in cima, sopra la barra", async () => a !== null && b !== null && a.y < 2 && a.y + a.height <= b.y + 1, async () => JSON.stringify({ a, b }));
  await pulsante(page, "Non ora").click();
  await passo("«Non ora» nasconde l'avviso", async () => (await avviso(page).count()) === 0);
  expect(await finzione(page)).toMatchObject({ copie: 0, chiusa: false });
  // Alla prossima apertura dal disco torna.
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await passo("alla prossima apertura l'avviso torna", async () => avviso(page).getByText(PROPONI, { exact: true }).isVisible());
});

test("«Copia in Applicazioni e riapri» da tastiera, col fuoco visibile: la copia e la chiusura di questa", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("Tab");
  const copia = pulsante(page, "Copia in Applicazioni e riapri");
  await passo("il primo Tab porta al pulsante della copia", async () => copia.evaluate((e) => e === document.activeElement));
  const contorno = await copia.evaluate((e) => parseFloat(getComputedStyle(e).outlineWidth) || 0).catch(() => 0);
  await passo("il fuoco si vede (il contorno)", async () => contorno >= 2, async () => `contorno ${contorno}`);
  await page.keyboard.press("Enter");
  await passo("la copia chiesta al guscio, e questa finestra chiusa", async () => JSON.stringify(await finzione(page)).includes('"copie":1,"aperte":0,"chiusa":true'), async () => JSON.stringify(await finzione(page)));
});

test("con un progetto modificato la copia chiede prima di chiudere, come la X", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await apriLaMedia(page);
  // L'autore cambiato nelle proprietà del progetto lo rende modificato, e il guscio lo sa.
  await (await voceDelMenu(page, it.progetto)).click();
  const proprieta = page.getByRole("dialog", { name: it.progettoTitolo, exact: true });
  await proprieta.getByLabel(it.progettoAutore, { exact: true }).fill("Prova");
  await proprieta.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__finzione__.segnato)).toBe(true);
  await passo("il pulsante della copia", async () => pulsante(page, "Copia in Applicazioni e riapri").isVisible());
  await pulsante(page, "Copia in Applicazioni e riapri").click();
  await passo("la domanda delle modifiche, e la finestra ancora aperta", async () => (await page.getByRole("alertdialog").isVisible()) && !(await finzione(page)).chiusa);
});

test("la copia riaperta dice «Fatto», con «Mostra in Applicazioni» e «Chiudi»", async ({ page }) => {
  await apriLApp(page, { caso: "fatta", destinazione: DI_TUTTI, inizio: null });
  await passo("«Fatto: domani apri AlgoDesign da Applicazioni.»", async () => avviso(page).getByText(FATTO, { exact: true }).isVisible());
  await passo("«Mostra in Applicazioni» e «Chiudi», coi suggerimenti", async () => (await conSuggerimento(page, "Mostra in Applicazioni")) && (await conSuggerimento(page, "Chiudi")));
  await pulsante(page, "Mostra in Applicazioni").click();
  await passo("«Mostra in Applicazioni» mostra la copia nella sua cartella", async () => JSON.stringify((await finzione(page)).mostrate) === JSON.stringify([DI_TUTTI]));
  await pulsante(page, "Chiudi").click();
  await passo("«Chiudi» nasconde l'avviso", async () => (await avviso(page).count()) === 0);
});

test("chi non può scrivere in Applicazioni: la copia nella cartella Applicazioni dell'utente, col posto vero detto", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DELL_UTENTE, inizio: "mario" });
  await passo("la stessa proposta", async () => avviso(page).getByText(PROPONI, { exact: true }).isVisible());
  await apriLApp(page, { caso: "fatta", destinazione: DELL_UTENTE, inizio: "mario" });
  await passo("«Fatto» dice il posto vero", async () => avviso(page).getByText("Fatto: domani apri AlgoDesign dalla cartella Applicazioni dentro «mario».", { exact: true }).isVisible());
  await pulsante(page, "Mostra in Applicazioni").click();
  await passo("«Mostra in Applicazioni» mostra quella copia", async () => JSON.stringify((await finzione(page)).mostrate) === JSON.stringify([DELL_UTENTE]));
});

test("la stessa versione già fra le app: nessuna copia, «Apri da Applicazioni»", async ({ page }) => {
  await apriLApp(page, { caso: "giaPresente", destinazione: DI_TUTTI, inizio: null });
  await passo("«AlgoDesign è già fra le tue app»", async () => (await avviso(page).textContent())?.startsWith("AlgoDesign è già fra le tue app") ?? false);
  await passo("nessun pulsante di copia; «Apri da Applicazioni» col suggerimento", async () => (await pulsante(page, "Copia in Applicazioni e riapri").count()) === 0 && (await conSuggerimento(page, "Apri da Applicazioni")));
  await pulsante(page, "Apri da Applicazioni").click();
  await passo("aperta quella fra le app, e questa chiusa, senza copiare", async () => JSON.stringify(await finzione(page)).includes('"copie":0,"aperte":1,"chiusa":true'), async () => JSON.stringify(await finzione(page)));
});

test("una versione vecchia fra le app: «Sostituisci la versione 1.1.0»; aperta, si fa chiudere prima", async ({ page }) => {
  await apriLApp(page, { caso: "chiudiPrima", destinazione: DI_TUTTI, inizio: null, versione: "1.1.0" });
  await passo("la versione vecchia aperta: chiuderla prima, con «Riprova»", async () => ((await avviso(page).textContent()) ?? "").includes("1.1.0") && ((await avviso(page).textContent()) ?? "").includes("è aperta") && (await conSuggerimento(page, "Riprova")));
  await passo("nessuna sostituzione finché è aperta", async () => (await pulsante(page, "Sostituisci la versione 1.1.0").count()) === 0);
  // Chiusa la vecchia, «Riprova» chiede di nuovo al guscio.
  await page.evaluate(() => (window.__finzione__.copia = { caso: "sostituisci", destinazione: "/Applications/AlgoDesign.app", inizio: null, versione: "1.1.0" }));
  await pulsante(page, "Riprova").click();
  await passo("dopo «Riprova», «Sostituisci la versione 1.1.0» col suggerimento", async () => conSuggerimento(page, "Sostituisci la versione 1.1.0"));
  await pulsante(page, "Sostituisci la versione 1.1.0").click();
  await passo("la copia chiesta al guscio, e questa chiusa", async () => JSON.stringify(await finzione(page)).includes('"copie":1,"aperte":0,"chiusa":true'), async () => JSON.stringify(await finzione(page)));
});

test("una versione più nuova fra le app non si sostituisce: «Apri da Applicazioni»", async ({ page }) => {
  await apriLApp(page, { caso: "piuNuova", destinazione: DI_TUTTI, inizio: null, versione: "1.2.0", propria: "1.1.1" });
  await passo("l'avviso dice le due versioni", async () => {
    const t = (await avviso(page).textContent()) ?? "";
    return t.includes("1.2.0") && t.includes("1.1.1");
  });
  await passo("nessuna copia né sostituzione; «Apri da Applicazioni»", async () => (await avviso(page).getByRole("button", { name: /Copia|Sostituisci/ }).count()) === 0 && (await pulsante(page, "Apri da Applicazioni").count()) === 1);
});

test("la copia che non riesce dice che cosa fare, e «Riprova» ci riprova", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null }, { copiaRifiutata: "spazio esaurito sul disco" });
  await passo("il pulsante della copia", async () => pulsante(page, "Copia in Applicazioni e riapri").isVisible());
  await pulsante(page, "Copia in Applicazioni e riapri").click();
  await passo("l'errore col dettaglio e che cosa fare", async () => {
    const t = (await avviso(page).textContent()) ?? "";
    return t.includes("spazio esaurito sul disco") && t.includes("chi amministra il Mac") && t.includes("da qui");
  });
  await passo("la finestra resta aperta, e «Riprova» col suggerimento", async () => !(await finzione(page)).chiusa && (await conSuggerimento(page, "Riprova")));
  await page.evaluate(() => (window.__finzione__.copiaRifiutata = null));
  await pulsante(page, "Riprova").click();
  await passo("«Riprova» rifà la copia", async () => JSON.stringify(await finzione(page)).includes('"copie":1,"aperte":0,"chiusa":true'), async () => JSON.stringify(await finzione(page)));
});

test("insieme alla striscia della pausa: tutte e due visibili, una sopra l'altra senza coprirsi", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await apriLaMedia(page);
  await page.getByRole("region", { name: "Vista del flowchart", exact: true }).click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("F10");
  await expect(page.locator("[data-striscia-della-pausa]")).toBeVisible();
  await passo("l'avviso della copia ancora visibile, durante la pausa", async () => avviso(page).getByText(PROPONI, { exact: true }).isVisible());
  const [a, p] = [await avviso(page).boundingBox(), await page.locator("[data-striscia-della-pausa]").boundingBox()];
  await passo("l'avviso sopra la striscia della pausa, senza coprirla", async () => a !== null && p !== null && a.y + a.height <= p.y, async () => JSON.stringify({ a, p }));
});
