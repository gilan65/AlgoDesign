// Le barre di scorrimento sul Mac (dai quindici minuti dell'utente sul Mac): macOS di partenza le nasconde finché non si
// scorre, e chi non vede la barra non sa che c'è altro da vedere. Sul Mac AlgoDesign le disegna sempre, di partenza; in
// Impostazioni › «Generale», solo sul Mac, la scelta «Barre di scorrimento»: «Sempre visibili» o «Solo mentre scorri».
// Scritto prima del codice: un passo che l'app non ha ferma la prova col marcatore «SCENARIO GIRO FINALE».
//
// Il Mac qui è imitato: il nome con cui si presenta il browser del Mac (l'app lo legge da `navigator.userAgent`) e le barre sovrapposte di
// Chromium, che come quelle di macOS non prendono spazio e compaiono solo mentre si scorre. Il WebKit vero del Mac le
// mostra sempre se le disegna la pagina (misurato in Safari nel Mac virtuale 27, lo stesso WebKit dell'app).
// La PREMESSA, fuori dal marcatore: con «Solo mentre scorri» una zona che scorre non dà spazio alla barra (l'imitazione
// è accesa); il guscio simulato c'è.
// CHE COSA NON GUARDA: il WebKit vero del Mac (lo guarda la prova sull'app nel Mac virtuale); l'inglese.
import { expect, test, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { apriVuota, costruisciFinzione } from "./pagina";
import { quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
test.use({
  viewport: { width: 1093, height: 614 },
  locale: "it-IT",
  userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15",
  launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"], args: ["--enable-features=OverlayScrollbar"] },
});

const MARCATORE = "SCENARIO GIRO FINALE";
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

async function apriLApp(page: Page, salvate: Record<string, unknown> = {}): Promise<void> {
  await apriVuota(page, { lingua: "it", ...salvate });
  await expect(page.getByRole("banner")).toBeVisible();
  const guscio = await page.evaluate(() => "__TAURI_INTERNALS__" in window && typeof window.__finzione__ === "object");
  expect(guscio, "PREMESSA: il guscio simulato non c'è").toBe(true);
  await quiete(page);
}

/** Una zona che scorre aggiunta alla pagina: quanto spazio prende la sua barra verticale (0 con le barre sovrapposte). */
const spazioDellaBarra = (page: Page) =>
  page.evaluate(() => {
    const zona = document.createElement("div");
    zona.style.cssText = "position:fixed;left:0;top:0;width:200px;height:100px;overflow:auto;z-index:-1";
    zona.innerHTML = '<div style="width:400px;height:400px"></div>';
    document.body.append(zona);
    const spazio = zona.offsetWidth - zona.clientWidth;
    zona.remove();
    return spazio;
  });

test("le barre di scorrimento sul Mac: sempre visibili di partenza, «Solo mentre scorri» nelle Impostazioni", async ({ page }) => {
  await apriLApp(page, { barreDiScorrimento: "scorrendo" });
  expect(await spazioDellaBarra(page), "PREMESSA: le barre sovrapposte, come sul Mac, con «Solo mentre scorri»").toBe(0);
  await apriLApp(page);
  await passo("di partenza le barre sempre visibili (prendono il loro spazio)", async () => (await spazioDellaBarra(page)) >= 10, async () => `${await spazioDellaBarra(page)} pixel`);
  await page.getByRole("banner").getByRole("button", { name: it.impostazioni, exact: true }).click();
  const f = page.getByRole("dialog", { name: it.impostazioniTitolo, exact: true });
  await expect(f).toBeVisible();
  const gruppo = f.getByRole("group", { name: "Barre di scorrimento", exact: true });
  await passo(
    "in «Generale» la scelta «Barre di scorrimento», di partenza «Sempre visibili»",
    async () => (await gruppo.getByRole("radio", { name: "Sempre visibili", exact: true }).isChecked()) && (await gruppo.getByRole("radio", { name: "Solo mentre scorri", exact: true }).count()) === 1,
  );
  // Scelta «Solo mentre scorri» e confermata, le barre tornano sovrapposte.
  await gruppo.getByRole("radio", { name: "Solo mentre scorri", exact: true }).check();
  await f.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect(f).toBeHidden();
  await passo("con «Solo mentre scorri» le barre sovrapposte", async () => (await spazioDellaBarra(page)) === 0, async () => `${await spazioDellaBarra(page)} pixel`);
});
