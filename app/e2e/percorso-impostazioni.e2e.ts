// Gli scenari del compito «cambio come si vede e come si comporta» (le Impostazioni), scritti prima del codice, al
// portatile del laboratorio (1093 × 614), coi pezzi della Lettura di un reale e del docente alla LIM. Un passo che l'app
// non ha ferma la prova col marcatore «SCENARIO DELLE IMPOSTAZIONI» (il passo e che cosa manca); ogni altro rosso è un
// errore della prova. Ogni passo che porta un difetto ha la sua prova, raggiunta per la via che esiste già: uno
// scenario si ferma al primo passo che manca. I nomi sono quelli scelti per le Impostazioni.
//
// - La lingua: aperte le Impostazioni, la prima linguetta «Generale» è scelta e il suo primo gruppo, «Lingua», è in
//   vista senza scorrere; le sei linguette stanno su una riga; «Percorsi» non c'è più.
// - I decimali: in «Generale» sotto la Lingua il «Separatore dei decimali» a tre voci; in italiano «come la lingua» la
//   console e la colonna «Scrive» della tabella dicono «Media: 7,00»; con «Sempre il punto» «Media: 7.00».
// - La Lettura di un reale accetta «2,5» (e «2.5»); in una Lettura di un intero «7,5» resta un errore.
// - «Aspetto»: due titoli, «Colori» e «Il disegno delle regole», e nessuna voce di comportamento.
// - I «+»: in «Generale» la scelta a tre voci, «Grandi» predefinita.
// - La LIM: con la casella accesa il testo dentro le forme in grassetto, contenuto nella sua forma; la seconda casella
//   «Testo nero su fondo più chiaro» compare sotto.
//
// CHE COSA NON GUARDA: la LIM vera; il tema scuro; la lingua inglese (la prova di elenco per nome la copre); il disegno
// dei «+» (la scelta c'è, il disegno no).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Funzione } from "../core/progetto/modello";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { apri, apriVuota, costruisciFinzione, voceDellAiuto } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

const MARCATORE = "SCENARIO DELLE IMPOSTAZIONI";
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

const LINGUETTE = ["Generale", "Aspetto", "Modifica", "Limiti", "Tabella di traccia", "Console"];
const barra = (page: Page, nome: string) => page.getByRole("banner").getByRole("button", { name: nome, exact: true });
const valoreDi = (page: Page, dato: string) => page.getByRole("textbox", { name: riempi(it.consoleValore, { dato }), exact: true });
const consoleDi = (page: Page) => page.getByRole("log", { name: it.console, exact: true });

async function apriLeImpostazioni(page: Page): Promise<Locator> {
  await barra(page, it.impostazioni).click();
  const f = page.getByRole("dialog", { name: it.impostazioniTitolo, exact: true });
  await expect(f).toBeVisible();
  return f;
}

/** I gruppi (le domande) del pannello visibile, nell'ordine. */
const gruppiDel = (pannello: Locator) => pannello.evaluate((p) => [...p.querySelectorAll(":scope fieldset")].filter((f) => !f.parentElement?.closest("fieldset")).map((f) => f.querySelector(":scope > legend")?.textContent?.trim() ?? ""));

/** «Media dei voti» dalla finestra «Esempi», eseguita fino alla fine coi voti 7, 8 e 6 (la media è 7). */
async function mediaEseguita(page: Page, salvate: Record<string, unknown>): Promise<void> {
  await apriVuota(page, { lingua: "it", ...salvate }, { esempi: null });
  await (await voceDellAiuto(page, it.esempi)).click();
  const f = page.getByRole("dialog", { name: it.esempiTitolo, exact: true });
  const sezione = f.locator(`section[data-gruppo="${it.esempiGruppoPrimiPassi}"]`);
  const intestazione = sezione.locator("button[aria-expanded]");
  if ((await intestazione.getAttribute("aria-expanded")) !== "true") await intestazione.click();
  await sezione.getByRole("listitem").filter({ has: page.getByText(it.esempioMediaVoti, { exact: true }) }).getByRole("button", { name: it.esempioApri, exact: true }).click();
  await expect(f).toBeHidden();
  await barra(page, it.esegui).click();
  const valori: Record<string, string[]> = { n: ["3"], voto: ["7", "8", "6"] };
  for (let k = 0; k < 4; k++) {
    const d = k === 0 ? "n" : "voto";
    await expect(valoreDi(page, d)).toBeVisible();
    await valoreDi(page, d).fill(valori[d]!.shift()!);
    await valoreDi(page, d).press("Enter");
  }
  await expect(consoleDi(page)).toContainText("Media");
}

test("SCENARIO la lingua: «Generale» per prima, la Lingua in cima senza scorrere, sei linguette su una riga", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  const f = await apriLeImpostazioni(page);
  const linguette = f.getByRole("tab");
  await passo(`le linguette ${LINGUETTE.join(" · ")}`, async () => JSON.stringify(await linguette.allInnerTexts()) === JSON.stringify(LINGUETTE));
  await passo("la linguetta «Generale» scelta all'apertura", async () => (await f.getByRole("tab", { name: "Generale", exact: true }).getAttribute("aria-selected")) === "true");
  const pannello = f.getByRole("tabpanel", { name: "Generale", exact: true });
  await passo("«Lingua» primo gruppo di «Generale»", async () => (await gruppiDel(pannello))[0] === it.etichettaLingua);
  await passo("la Lingua in vista senza scorrere", async () =>
    pannello.evaluate((p) => {
      const l = [...p.querySelectorAll("legend")].find((x) => x.textContent?.trim() === "Lingua")!.closest("fieldset")!.getBoundingClientRect();
      const r = p.getBoundingClientRect();
      return p.scrollTop === 0 && l.bottom <= r.bottom && l.top >= r.top;
    }),
  );
  await passo("le sei linguette su una riga", async () => new Set((await linguette.evaluateAll((ls) => ls.map((l) => Math.round(l.getBoundingClientRect().top))))).size === 1);
});

test("SCENARIO i decimali: il separatore in «Generale» sotto la Lingua e i linguaggi; la console come la tabella", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  const f = await apriLeImpostazioni(page);
  await passo("la linguetta «Generale»", async () => (await f.getByRole("tab", { name: "Generale", exact: true }).count()) === 1);
  const pannello = f.getByRole("tabpanel", { name: "Generale", exact: true });
  // Fra la Lingua e i linguaggi, la dimensione dell'interfaccia e del testo.
  await passo("«Separatore dei decimali» subito sotto la Lingua, la dimensione e i linguaggi", async () =>
    JSON.stringify((await gruppiDel(pannello)).slice(0, 4)) === JSON.stringify(["Lingua", "Dimensione dell'interfaccia e del testo", "Linguaggi del codice generato", "Separatore dei decimali"]));
  const voci = pannello.getByRole("group", { name: "Separatore dei decimali", exact: true }).getByRole("radio");
  await passo("le tre voci con l'esempio", async () =>
    JSON.stringify(await voci.evaluateAll((v) => v.map((x) => x.closest("label")?.textContent?.trim()))) ===
    JSON.stringify(["Come la lingua dell'interfaccia (in italiano 7,50, in inglese 7.50)", "Sempre il punto (7.50)", "Sempre la virgola (7,50)"]),
  );
});

test("SCENARIO i decimali nella console: «come la lingua» in italiano scrive 7,00, come la tabella e la sua colonna «Scrive»", async ({ page }) => {
  await mediaEseguita(page, {});
  await passo("«Media: 7,00» nella console", async () => /Media: 7,00/.test(await consoleDi(page).innerText()));
  await passo("«Media: 7,00» nella colonna «Scrive» della tabella", async () => (await page.locator("table[data-traccia] td").filter({ hasText: /Media: 7,00/ }).count()) > 0);
});

test("SCENARIO i decimali nella console: con «Sempre il punto» scrive 7.00, e così la tabella", async ({ page }) => {
  await mediaEseguita(page, { decimaliCsv: "." });
  await passo("«Media: 7.00» nella console", async () => /Media: 7\.00/.test(await consoleDi(page).innerText()));
  await passo("«7.00» in una cella dei valori della tabella", async () => (await page.locator("table[data-traccia] td").filter({ hasText: /^7\.00$/ }).count()) > 0);
});

test("SCENARIO la Lettura di un reale accetta la virgola", async ({ page }) => {
  const file = JSON.parse(readFileSync(fileURLToPath(new URL("../casi/tappa-1/lettura-reale.algo", import.meta.url)), "utf8")) as { functions: Funzione[] };
  await apri(page, { lingua: "it" }, undefined, [{ nome: "lettura-reale", titolo: "Lettura di un reale", funzione: file.functions[0]! }]);
  await barra(page, it.esegui).click();
  await expect(valoreDi(page, "x")).toBeVisible();
  await valoreDi(page, "x").fill("2,5");
  await valoreDi(page, "x").press("Enter");
  await passo("«2,5» accettato: la console scrive il doppio, 5,00", async () => /5,00/.test(await consoleDi(page).innerText()));
});

test("SCENARIO «Aspetto»: i colori e il disegno, in due titoli, senza voci di comportamento", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  const f = await apriLeImpostazioni(page);
  await f.getByRole("tab", { name: "Aspetto", exact: true }).click();
  const pannello = f.getByRole("tabpanel", { name: "Aspetto", exact: true });
  await passo("i titoli «Colori» e «Il disegno delle regole»", async () => JSON.stringify(await pannello.getByRole("heading").allInnerTexts()) === JSON.stringify(["Colori", "Il disegno delle regole"]));
  await passo("nessuna Lingua, LIM, barra o separatore in «Aspetto»", async () => {
    const g = await gruppiDel(pannello);
    return ![it.etichettaLingua, it.limTitolo, it.comandiDellaBarra, "Separatore dei decimali"].some((x) => g.includes(x));
  });
});

test("SCENARIO i «+»: la scelta a tre voci in «Generale», «Grandi» predefinita", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  const f = await apriLeImpostazioni(page);
  const pannello = f.getByRole("tabpanel", { name: "Generale", exact: true });
  const gruppo = pannello.getByRole("group", { name: "I «+» per aggiungere i blocchi", exact: true });
  await passo("il gruppo dei «+» in «Generale»", async () => (await gruppo.count()) === 1);
  await passo("le tre voci, «Grandi» scelta", async () =>
    JSON.stringify(await gruppo.getByRole("radio").evaluateAll((v) => v.map((x) => `${x.closest("label")?.textContent?.trim()}${(x as HTMLInputElement).checked ? " ✓" : ""}`))) ===
    JSON.stringify(["Grandi ✓", "Piccoli", "Solo al passaggio del puntatore del mouse sul flowchart"]),
  );
});

test("SCENARIO la LIM: il testo dentro le forme in grassetto, contenuto nella forma, anche col testo dei blocchi ×1,5; la seconda casella", async ({ page }) => {
  // Ogni testo dentro la sua forma vera (il rombo, non il suo rettangolo): i quattro angoli del testo, un poco rientrati,
  // nel riempimento della forma; e quanti confronti, perché un disegno senza forme non passi per vuoto.
  const fuoriDalleForme = (fc: Locator) =>
    fc.evaluate((s) => {
      let confronti = 0;
      const fuori: string[] = [];
      for (const g of s.querySelectorAll<SVGGElement>("g")) {
        const forma = g.querySelector<SVGGeometryElement>(":scope > rect, :scope > polygon");
        const testo = g.querySelector<SVGGraphicsElement>(':scope > text[class*="testo"]');
        if (!forma || !testo) continue;
        confronti++;
        const b = testo.getBBox();
        const angoli = [[b.x + 0.5, b.y + 0.5], [b.x + b.width - 0.5, b.y + 0.5], [b.x + 0.5, b.y + b.height - 0.5], [b.x + b.width - 0.5, b.y + b.height - 0.5]];
        if (!angoli.every(([x, y]) => forma.isPointInFill(new DOMPoint(x, y)))) fuori.push(testo.textContent ?? "");
      }
      return { confronti, fuori };
    });
  for (const salvate of [{ schermoProiettato: true }, { schermoProiettato: true, testoDeiBlocchi: "150" }]) {
    await mediaEseguita(page, salvate);
    const fc = page.getByRole("group", { name: `${it.flowchart}: ${it.esempioMediaVoti}`, exact: true });
    await passo("il testo dentro le forme in grassetto", async () => fc.locator('text[class*="testo"]').first().evaluate((t) => Number(getComputedStyle(t).fontWeight) >= 700));
    const esito = await fuoriDalleForme(fc);
    console.log(`[LIM] ${JSON.stringify(salvate)}: ${esito.confronti} testi nelle forme, fuori ${JSON.stringify(esito.fuori)}`);
    await passo(`ogni testo dentro la sua forma (${JSON.stringify(salvate)})`, async () => esito.confronti > 0 && esito.fuori.length === 0);
  }
  const f = await apriLeImpostazioni(page);
  await passo("la casella «Testo nero su fondo più chiaro» sotto la LIM", async () => (await f.getByRole("checkbox", { name: "Testo nero su fondo più chiaro", exact: true }).count()) === 1);
});
