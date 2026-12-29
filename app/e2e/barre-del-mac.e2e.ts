// Le barre di scorrimento sul Mac (dai quindici minuti dell'utente sul Mac): macOS di partenza le nasconde finché non si
// scorre, e chi non vede la barra non sa che c'è altro da vedere. Sul Mac AlgoDesign le disegna sempre, di partenza; in
// Impostazioni › «Generale», solo sul Mac, la scelta «Barre di scorrimento»: «Sempre visibili» o «Solo mentre scorri».
// Scritto prima del codice: un passo che l'app non ha ferma la prova col marcatore «SCENARIO BARRE DEL MAC».
// Con «Solo mentre scorri» la barra, quando compare, passa sopra ciò che c'è: in fondo alla tabella di traccia resta una
// striscia vuota, e la riga «▶» non si copre, come l'ultimo blocco del flowchart, che ha già il suo margine; con «Sempre
// visibili» la barra ha il suo posto e la striscia non c'è.
//
// Il Mac qui è imitato: il nome con cui si presenta il browser del Mac (l'app lo legge da `navigator.userAgent`) e le barre sovrapposte di
// Chromium, che come quelle di macOS non prendono spazio e compaiono solo mentre si scorre. Il WebKit vero del Mac le
// mostra sempre se le disegna la pagina (misurato in Safari nel Mac virtuale 27, lo stesso WebKit dell'app).
// Una barra che compare stringe la vista dei dati, i testi vanno a capo e la vista si allunga: chiusa la scheda di un dato, la
// barra se ne va se senza di lei tutto ci sta (restava, perché la vista allungata da lei non ci stava più).
// La barra dell'app anche dove il foglio di stile dà un colore alle barre di Windows (finestre, menu, codice).
// La PREMESSA, fuori dal marcatore: con «Solo mentre scorri» una zona che scorre non dà spazio alla barra (l'imitazione
// è accesa); il guscio simulato c'è.
// CHE COSA NON GUARDA: il WebKit vero del Mac (lo guarda la prova sull'app nel Mac virtuale); l'inglese.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { apriVuota, costruisciFinzione } from "./pagina";
import { carica, quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
test.use({
  viewport: { width: 1093, height: 614 },
  locale: "it-IT",
  userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15",
  launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"], args: ["--enable-features=OverlayScrollbar"] },
});

const MARCATORE = "SCENARIO BARRE DEL MAC";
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

/** Una zona che scorre aggiunta alla pagina: quanto spazio prende la sua barra verticale (0 con le barre sovrapposte), e
 * se scorre davvero. Gli stili dal codice, una proprietà per volta: la politica di sicurezza del build (quella di Tauri,
 * servita anche dall'anteprima) scarta gli stili scritti nell'HTML, e la zona restava vuota, senza niente da scorrere. */
const spazioDellaBarra = (page: Page) =>
  page.evaluate(() => {
    const zona = document.createElement("div");
    const dentro = document.createElement("div");
    Object.assign(zona.style, { position: "fixed", left: "0px", top: "0px", width: "200px", height: "100px", overflow: "auto", zIndex: "-1" });
    Object.assign(dentro.style, { width: "400px", height: "400px" });
    zona.append(dentro);
    document.body.append(zona);
    const misura = { spazio: zona.offsetWidth - zona.clientWidth, scorre: zona.scrollHeight > zona.clientHeight && zona.scrollWidth > zona.clientWidth };
    zona.remove();
    return misura;
  });

test("le barre di scorrimento sul Mac: sempre visibili di partenza, «Solo mentre scorri» nelle Impostazioni", async ({ page }) => {
  await apriLApp(page, { barreDiScorrimento: "scorrendo" });
  expect(await spazioDellaBarra(page), "PREMESSA: una zona che scorre, con le barre sovrapposte come sul Mac, con «Solo mentre scorri»").toEqual({ spazio: 0, scorre: true });
  await apriLApp(page);
  await passo("di partenza le barre sempre visibili (prendono il loro spazio)", async () => (await spazioDellaBarra(page)).spazio >= 10, async () => JSON.stringify(await spazioDellaBarra(page)));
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
  await passo("con «Solo mentre scorri» le barre sovrapposte", async () => JSON.stringify(await spazioDellaBarra(page)) === JSON.stringify({ spazio: 0, scorre: true }), async () => JSON.stringify(await spazioDellaBarra(page)));
});

/** Lo spazio, in pixel, che una barra sovrapposta può occupare in fondo a una zona: quella di Chromium ne prende 14 col
 * puntatore del mouse sopra, quella di macOS al più 16. */
const SPAZIO_DELLA_BARRA = 15;

test("con «Solo mentre scorri» la barra non copre la riga «▶» né l'ultimo blocco del flowchart; con «Sempre visibili» nessuna striscia", async ({ page }) => {
  /** In pausa: la luce fra la riga «▶», dove l'ha portata l'app, e il fondo di ciò che si vede della tabella; scorsa la vista del
   * flowchart fino in fondo, quella fra «Fine» e il fondo della vista. */
  const luci = async (barre: "scorrendo" | "sempre") => {
    await carica(page, "pausa", { barreDiScorrimento: barre });
    await quiete(page, 400);
    return page.evaluate(() => {
      const riga = document.querySelector("tr[data-prossima]")!;
      const zona = riga.closest("table")!.parentElement!;
      const fine = [...document.querySelectorAll("svg text")].find((t) => t.textContent === "Fine")!.parentElement!;
      let vista: HTMLElement = fine.closest("svg")!.parentElement!;
      while (getComputedStyle(vista).overflowY !== "auto") vista = vista.parentElement!;
      vista.style.scrollBehavior = "auto";
      vista.scrollTop = vista.scrollHeight;
      const fondo = (z: HTMLElement) => z.getBoundingClientRect().top + z.clientTop + z.clientHeight;
      return {
        scorronoDiLato: zona.scrollWidth > zona.clientWidth && vista.scrollWidth > vista.clientWidth,
        riga: Math.round(fondo(zona) - riga.getBoundingClientRect().bottom),
        fine: Math.round(fondo(vista) - fine.getBoundingClientRect().bottom),
      };
    });
  };
  const sempre = await luci("sempre");
  const scorrendo = await luci("scorrendo");
  console.log(`[barre del Mac] luce sotto la riga «▶» e sotto «Fine»: sempre visibili ${JSON.stringify(sempre)}, solo mentre scorri ${JSON.stringify(scorrendo)}`);
  expect([sempre.scorronoDiLato, scorrendo.scorronoDiLato], "PREMESSA: tabella e flowchart scorrono di lato, la barra orizzontale c'è").toEqual([true, true]);
  expect(Math.abs(sempre.riga), "con «Sempre visibili» la riga «▶» sta in fondo, senza striscia").toBeLessThanOrEqual(1);
  expect(scorrendo.fine, "sotto «Fine» lo spazio della barra").toBeGreaterThanOrEqual(SPAZIO_DELLA_BARRA);
  await passo("sotto la riga «▶» lo spazio della barra", async () => scorrendo.riga >= SPAZIO_DELLA_BARRA, async () => JSON.stringify(scorrendo));
});

test("con «Solo mentre scorri» la barra non copre l'ultima riga del codice generato; con «Sempre visibili» nessuna striscia", async ({ page }) => {
  /** Il codice scorso fino in fondo: la luce fra l'ultima riga e il fondo di ciò che si vede. */
  const luce = async (barre: "scorrendo" | "sempre") => {
    await carica(page, "esempio", { barreDiScorrimento: barre });
    await page.getByRole("button", { name: it.pannelloCodice, exact: true }).click();
    const codice = page.locator("pre").first();
    await expect(codice).toBeVisible();
    await quiete(page, 400);
    return codice.evaluate((c) => {
      c.scrollTop = c.scrollHeight;
      const testi = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
      let fondo = 0;
      for (let n = testi.nextNode(); n; n = testi.nextNode()) {
        if (!(n.textContent ?? "").trim()) continue;
        const r = document.createRange();
        r.selectNodeContents(n);
        fondo = Math.max(fondo, r.getBoundingClientRect().bottom);
      }
      return { scorreInGiu: c.scrollHeight > c.clientHeight, scorreDiLato: c.scrollWidth > c.clientWidth, luce: Math.round(c.getBoundingClientRect().top + c.clientTop + c.clientHeight - fondo) };
    });
  };
  const sempre = await luce("sempre");
  const scorrendo = await luce("scorrendo");
  console.log(`[barre del Mac] luce sotto l'ultima riga del codice: sempre visibili ${JSON.stringify(sempre)}, solo mentre scorri ${JSON.stringify(scorrendo)}`);
  expect([scorrendo.scorreInGiu, sempre.scorreInGiu], "PREMESSA: il codice scorre in giù").toEqual([true, true]);
  expect(sempre.luce, "con «Sempre visibili» il solo margine di sempre").toBeLessThan(SPAZIO_DELLA_BARRA);
  await passo("sotto l'ultima riga del codice lo spazio della barra", async () => scorrendo.luce >= SPAZIO_DELLA_BARRA, async () => JSON.stringify(scorrendo));
});

test("sul Mac con «Sempre visibili» la barra dell'app c'è anche nella finestra «Stampa», in un menu e nel codice", async ({ page }) => {
  // Un motore che legge `scrollbar-color` ignora le regole `::-webkit-scrollbar` dove la trova: la barra di macOS compare solo
  // mentre si scorre. Chromium fa lo stesso, e qui la barra dell'app si riconosce dai suoi 12 pixel.
  await page.setViewportSize({ width: 1093, height: 500 });
  await carica(page, "esempio");
  const barra = (dove: Locator) =>
    dove.evaluate((primo) => {
      let z = primo as HTMLElement;
      while (!["auto", "scroll"].includes(getComputedStyle(z).overflowY)) z = z.parentElement!;
      const s = getComputedStyle(z);
      return { scorre: z.scrollHeight > z.clientHeight, barra: Math.round(z.offsetWidth - z.clientWidth - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth)) };
    });
  const viste: Record<string, unknown> = {};
  await page.getByRole("button", { name: it.pannelloCodice, exact: true }).click();
  await expect(page.locator("pre").first()).toBeVisible();
  await quiete(page, 400);
  viste.codice = await barra(page.locator("pre").first());
  await page.setViewportSize({ width: 1093, height: 260 });
  await page.getByRole("banner").getByRole("button", { name: it.menuProgetto, exact: true }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await quiete(page);
  viste.menu = await barra(page.getByRole("menu"));
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1093, height: 500 });
  await page.keyboard.press("Meta+p");
  const finestra = page.getByRole("dialog");
  await expect(finestra).toBeVisible();
  await quiete(page);
  viste.finestra = await barra(finestra);
  expect(viste).toEqual({ codice: { scorre: true, barra: 12 }, menu: { scorre: true, barra: 12 }, finestra: { scorre: true, barra: 12 } });
});

test("chiusa la scheda di un dato, la barra della vista dei dati resta solo se serve", async ({ page }) => {
  const FILE = "/Users/prova/prova.algo";
  // Nomi che senza la barra ci stanno e con la barra portano «di lavoro» su due righe.
  const testo = JSON.stringify({ format: "algodesign", schema_version: 2, metadata: { name: "prova" }, functions: [{ id: "f1", kind: "main", data: Array.from({ length: 8 }, (_, i) => ({ name: "dato_" + i + "_abcdefghilmnop", type: "integer" })), body: [], end: { id: "b1" } }] });
  const vista = () =>
    page.evaluate(() => {
      let p = document.querySelector("tr[data-dato]") as HTMLElement;
      while (!["auto", "scroll"].includes(getComputedStyle(p).overflowY)) p = p.parentElement!;
      return { barra: p.offsetWidth - p.clientWidth, alta: document.querySelector<HTMLElement>("tr[data-dato]")!.offsetHeight };
    });
  const restate: number[] = [];
  let aperte = 0;
  let provate = 0;
  for (let height = 780; height <= 1000; height += 20) {
    await page.setViewportSize({ width: 1291, height });
    await apriVuota(page, { lingua: "it" }, { argomento: FILE, file: { [FILE]: testo } });
    await expect(page.getByRole("status")).toContainText("prova.algo");
    await quiete(page);
    const prima = await vista();
    if (prima.barra > 0) continue;
    provate++;
    await page.locator("tr[data-dato]").nth(1).dblclick();
    await expect(page.getByRole("form")).toBeVisible();
    await quiete(page);
    if ((await vista()).barra > 0) aperte++;
    await page.keyboard.press("Escape");
    await expect(page.getByRole("form")).toHaveCount(0);
    await quiete(page);
    if (JSON.stringify(await vista()) !== JSON.stringify(prima)) restate.push(height);
  }
  console.log("[barre del Mac] altezze senza barra " + provate + ", con la barra a scheda aperta " + aperte + ", con la barra rimasta " + JSON.stringify(restate));
  expect(aperte, "PREMESSA: a scheda aperta la barra compare").toBeGreaterThan(2);
  expect(restate).toEqual([]);
});
