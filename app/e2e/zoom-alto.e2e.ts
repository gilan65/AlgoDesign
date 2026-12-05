// Gli scenari del compito «lavoro con tutta l'interfaccia ingrandita» (chi vede poco o legge con fatica, nel portatile del
// laboratorio a 1093 × 614), scritti prima del codice. L'app si apre già alla dimensione scelta nelle preferenze; lo zoom
// della pagina, che fa il guscio, si fa qui con la finestra 1093/z × 614/z e il rapporto dei pixel z. Un passo che l'app
// non ha ferma la prova col marcatore «SCENARIO DELLO ZOOM» (il passo e che cosa manca); ogni altro rosso è un errore della
// prova.
//
// - Al 200% apro il menu «Progetto» e salvo con nome: «Salva con nome…» si raggiunge nel menu (che scorre, se serve) e si
//   sceglie; «Salva» e «Progetto» sono dentro la finestra; «Stampa…», in fondo al menu, si raggiunge anche lei.
// - Al 200% eseguo passo passo e leggo la riga di stato: «Esegui» e «Passo» dentro la finestra; in pausa, la riga di stato
//   dice per intero il nome del progetto e lo stato dell'esecuzione; «Aa 200%» e la lingua dentro la finestra.
// - Al 175% e al 200% apro un esempio: «Aiuto», «Esempi…», «Apri» di «Media dei voti» si raggiungono, e i pulsanti in
//   fondo alla finestra «Esempi» sono in vista (al 175% reggeva già prima: si rompeva al 200%).
//
// La PREMESSA di ogni scenario, fuori dal marcatore: il guscio simulato c'è e ha ricevuto lo zoom delle preferenze. Il
// controllo positivo (una copia di questo file che apre la pagina senza il guscio simulato) è rosso lì, senza marcatore.
// CHE COSA NON GUARDA: la WebView2 vera (la prova sull'eseguibile); il tema scuro; l'inglese; gli altri stati (la prova
// `e2e/zoom-fino-al-200.e2e.ts` li guarda tutti).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { apriVuota, costruisciFinzione } from "./pagina";
import { apriLaMedia, finoA, quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
test.use({ locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

const MARCATORE = "SCENARIO DELLO ZOOM";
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

/** L'app aperta al passo dato, e la premessa: il guscio simulato c'è e ha ricevuto lo zoom delle preferenze. */
async function apriAl(page: Page, passoDelloZoom: "175" | "200"): Promise<void> {
  await apriVuota(page, { lingua: "it", zoomDellInterfaccia: passoDelloZoom }, { esempi: null });
  await expect(page.getByRole("banner")).toBeVisible();
  const guscio = await page.evaluate(() => "__TAURI_INTERNALS__" in window && typeof window.__finzione__ === "object");
  expect(guscio, "PREMESSA: il guscio simulato non c'è").toBe(true);
  await expect
    .poll(() => page.evaluate(() => (window.__finzione__ as unknown as { zoom?: number[] }).zoom?.at(-1)), {
      message: "PREMESSA: lo zoom delle preferenze non è arrivato al guscio",
    })
    .toBe(Number(passoDelloZoom) / 100);
  await quiete(page);
}

/** Intero dentro la finestra, e la finestra principale ferma: un comando che si vede solo facendo scorrere tutta la pagina
 * (la barra che esce in alto) non conta come raggiunto. */
const dentro = async (l: Locator) => {
  const q = await l.boundingBox();
  const v = l.page().viewportSize()!;
  const ferma = await l.page().evaluate(() => scrollX === 0 && scrollY === 0);
  return ferma && q !== null && q.width > 0 && q.x >= -1 && q.y >= -1 && q.x + q.width <= v.width + 1 && q.y + q.height <= v.height + 1;
};
/** Il testo per intero, non tagliato coi puntini o dallo scorrimento chiuso. */
const intero = (l: Locator) => l.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1);
const barra = (page: Page, nome: string) => page.getByRole("banner").getByRole("button", { name: nome, exact: true });
const rigaDiStato = (page: Page) => page.getByRole("region", { name: it.rigaDiStato, exact: true });

test.describe("al 200%", () => {
  test.use({ viewport: { width: 547, height: 307 }, deviceScaleFactor: 2 });

  test("SCENARIO al 200% apro il menu «Progetto» e salvo con nome; «Stampa…» si raggiunge", async ({ page }) => {
    await apriAl(page, "200");
    await passo("«Progetto» e «Salva» della barra dentro la finestra", async () => (await dentro(barra(page, it.menuProgetto))) && (await dentro(barra(page, it.salva))));
    await barra(page, it.menuProgetto).click();
    const menu = page.getByRole("menu", { name: it.menuProgetto, exact: true });
    await expect(menu).toBeVisible();
    const salvaConNome = menu.getByRole("menuitem", {
      name: new RegExp(`^${it.salvaConNome}`),
    });
    const stampa = menu.getByRole("menuitem", {
      name: new RegExp(`^${it.stampa}`),
    });
    // Raggiungere vuol dire che, portata in vista (come fanno le frecce o la rotella), la voce sta dentro la finestra.
    await passo("«Stampa…» in fondo al menu, raggiunta, dentro la finestra", async () => {
      await stampa.scrollIntoViewIfNeeded();
      return dentro(stampa);
    });
    await passo("«Salva con nome…» raggiunta, dentro la finestra", async () => {
      await salvaConNome.scrollIntoViewIfNeeded();
      return dentro(salvaConNome);
    });
    await salvaConNome.click();
    await passo(
      "la domanda dell'autore o la finestra del salvataggio, dopo «Salva con nome…»",
      async () => (await page.getByRole("dialog").count()) > 0 || (await page.evaluate(() => window.__finzione__.finestre.salva)) > 0,
    );
  });

  test("SCENARIO al 200% eseguo passo passo e leggo la riga di stato", async ({ page }) => {
    await apriAl(page, "200");
    // «Media dei voti» dagli esempi incorporati, poi fino alla pausa prima del secondo «somma ← somma + voto».
    await apriLaMedia(page);
    await passo("«Esegui» e «Passo» della barra dentro la finestra", async () => (await dentro(barra(page, it.esegui))) && (await dentro(barra(page, it.unPasso))));
    // Il primo «Passo» chiede n: la casella del valore si vede intera, non tagliata dalla console (il centro e il bordo
    // in basso della casella colpiscono la casella).
    const casella = page.getByRole("textbox", { name: /^Valore di/ });
    for (let i = 0; i < 10 && (await casella.count()) === 0; i++) {
      await page.keyboard.press("F10");
      await quiete(page);
    }
    await expect(casella).toHaveCount(1);
    await passo("la casella del valore chiesto si vede intera (non tagliata dalla console)", async () => {
      const q = await casella.boundingBox();
      if (!q || !(await dentro(casella))) return false;
      // E il contorno del fuoco sotto di lei (3 px staccati di 2, disegnato fuori dalla casella) dentro la console, che
      // taglia ciò che esce: l'utente l'ha visto tagliato ai cinque minuti, e il punto colpito non lo vede.
      return casella.evaluate((e, q) => {
        const colpita = [q.y + q.height / 2, q.y + q.height - 0.5].every((y) => { const t = document.elementFromPoint(q.x + q.width / 2, y); return t === e || e.contains(t); });
        const console_ = e.closest('[role="log"]')?.parentElement ?? e.parentElement!.parentElement!.parentElement!;
        // E di lato: il contorno a destra dentro ciò che la console non taglia e dentro la finestra.
        const c = console_.getBoundingClientRect();
        const destra = getComputedStyle(console_).overflowX === "visible" ? innerWidth : Math.min(c.right, innerWidth);
        return colpita && c.bottom >= q.y + q.height + 5 - 0.5 && destra >= q.x + q.width + 5 - 0.5;
      }, q);
    });
    await finoA(page, "somma ← somma + voto", 2);
    await quiete(page);
    const riga = rigaDiStato(page);
    const stato = riga.locator("[data-stato-esecuzione]");
    const nome = riga.locator("[data-file]");
    await passo(
      "lo stato dell'esecuzione («In pausa, azione …») intero e dentro la finestra",
      async () => /^In pausa/.test((await stato.textContent()) ?? "") && (await dentro(stato)) && (await intero(stato)),
    );
    await passo("il nome del progetto per intero nella riga di stato", async () => (await dentro(nome)) && (await intero(nome)));
    await passo("«Aa 200%» e la lingua dentro la finestra", async () => (await dentro(riga.locator("[data-dimensione]"))) && (await dentro(riga.locator("[data-lingua]"))));
    await passo("«Passo» ancora dentro la finestra in pausa (la barra non esce in alto)", async () => dentro(barra(page, it.unPasso)));
  });
});

for (const [passoDelloZoom, z] of [
  ["175", 1.75],
  ["200", 2],
] as const)
  test.describe(`al ${passoDelloZoom}%, un esempio`, () => {
    test.use({
      viewport: { width: Math.round(1093 / z), height: Math.round(614 / z) },
      deviceScaleFactor: z,
    });

    test(`SCENARIO al ${passoDelloZoom}% apro un esempio`, async ({ page }) => {
      await apriAl(page, passoDelloZoom);
      const aiuto = barra(page, it.menuAiuto);
      await passo("«Aiuto» della barra dentro la finestra", async () => dentro(aiuto));
      await aiuto.click();
      const esempi = page.getByRole("menu", { name: it.menuAiuto, exact: true }).getByRole("menuitem", { name: new RegExp(`^${it.esempi}`) });
      await passo("«Esempi…» nel menu «Aiuto», dentro la finestra", async () => {
        await esempi.scrollIntoViewIfNeeded();
        return dentro(esempi);
      });
      await esempi.click();
      const f = page.getByRole("dialog", {
        name: it.esempiTitolo,
        exact: true,
      });
      await expect(f).toBeVisible();
      await passo("i pulsanti in fondo alla finestra «Esempi» in vista", async () => dentro(f.getByRole("button").last()));
      const sezione = f.locator(`section[data-gruppo="${it.esempiGruppoPrimiPassi}"]`);
      const intestazione = sezione.locator("button[aria-expanded]");
      if ((await intestazione.getAttribute("aria-expanded")) !== "true") await intestazione.click();
      const apri = sezione
        .getByRole("listitem")
        .filter({ has: page.getByText(it.esempioMediaVoti, { exact: true }) })
        .getByRole("button", { name: it.esempioApri, exact: true });
      await passo("«Apri» di «Media dei voti» raggiunto, dentro la finestra", async () => {
        await apri.scrollIntoViewIfNeeded();
        return dentro(apri);
      });
      await apri.click();
      await passo("«Media dei voti» aperto", async () =>
        page
          .getByRole("group", {
            name: `${it.flowchart}: ${it.esempioMediaVoti}`,
            exact: true,
          })
          .isVisible(),
      );
    });
  });
