// Gli stati dell'app che la prova dello zoom visita: la finestra principale in tre momenti (il progetto nuovo, «Media dei
// voti» aperto, la sua esecuzione in pausa prima di «somma ← somma + voto» col secondo voto), la guida, il menu «Progetto»,
// le finestre che si aprono dai menu e le sei linguette delle Impostazioni. Ognuno si apre da una pagina caricata da capo.
// CHE COSA NON VISITA: le finestre che nascono dal lavoro (le conferme del dato, del valore iniziale, del file da
// sostituire, l'eliminazione di una funzione), il riquadro del segno, il menu della riga, la barretta dell'esecuzione
// staccata, la finestra «Segnala»; la conferma delle modifiche e quella prima di togliere un esempio.
import { expect, type Locator, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { apriVuota, voceDelMenu, voceDellAiuto } from "./pagina";

export interface StatoDellApp {
  nome: string;
  /** Da che cosa parte: il progetto nuovo, l'esempio aperto, l'esecuzione in pausa. */
  base: "vuota" | "esempio" | "pausa";
  /** Le preferenze salvate con cui parte (lo schermo proiettato): di partenza nessuna. */
  salvate?: Record<string, unknown>;
  /** Apre lo stato sulla pagina già caricata; dà il contenitore da misurare (una finestra o un menu) o null (la pagina). */
  apri: (page: Page) => Promise<Locator | null>;
}

/** Un fotogramma disegnato e un attimo fermo: le misure dopo un cambio della finestra. */
export async function quiete(page: Page, ms = 150): Promise<void> {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(undefined)))));
  await page.waitForTimeout(ms);
}

const barra = (page: Page, nome: string) => page.getByRole("banner").getByRole("button", { name: nome, exact: true });
const finestra = (page: Page, nome: string) => page.getByRole("dialog", { name: nome, exact: true });
const valoreDi = (page: Page, dato: string) =>
  page.getByRole("textbox", {
    name: riempi(it.consoleValore, { dato }),
    exact: true,
  });

/** «Media dei voti» dalla finestra «Esempi» (gli esempi incorporati nell'app), col gruppo «Primi passi» aperto. */
export async function apriLaMedia(page: Page): Promise<void> {
  await (await voceDellAiuto(page, it.esempi)).click();
  const f = finestra(page, it.esempiTitolo);
  await expect(f).toBeVisible();
  const sezione = f.locator(`section[data-gruppo="${it.esempiGruppoPrimiPassi}"]`);
  const intestazione = sezione.locator("button[aria-expanded]");
  if ((await intestazione.getAttribute("aria-expanded")) !== "true") await intestazione.click();
  await sezione
    .getByRole("listitem")
    .filter({ has: page.getByText(it.esempioMediaVoti, { exact: true }) })
    .getByRole("button", { name: it.esempioApri, exact: true })
    .click();
  await expect(f).toBeHidden();
  await expect(
    page.getByRole("group", {
      name: `${it.flowchart}: ${it.esempioMediaVoti}`,
      exact: true,
    }),
  ).toBeVisible();
}

/** Avanti un passo alla volta (F10), coi valori n = 3 e i voti 7, 8, 6, fino alla `volta`-esima pausa prima del blocco col
 * testo dato. */
export async function finoA(page: Page, testo: string, volta: number): Promise<void> {
  const valori: Record<string, string[]> = { n: ["3"], voto: ["7", "8", "6"] };
  let viste = 0;
  for (let passi = 0; passi < 200; passi++) {
    let scritto = false;
    for (const d of Object.keys(valori))
      if (await valoreDi(page, d).isVisible()) {
        await valoreDi(page, d).fill(valori[d]!.shift()!);
        await valoreDi(page, d).press("Enter");
        scritto = true;
        break;
      }
    if (scritto) continue;
    const etichetta = await page
      .locator('g[aria-current="step"]')
      .first()
      .getAttribute("aria-label", { timeout: 2_000 })
      .catch(() => null);
    if (etichetta?.endsWith(testo) && ++viste === volta) return;
    await page.keyboard.press("F10");
    await expect.poll(async () => (await barra(page, it.unPasso).getAttribute("aria-disabled")) !== "true" || (await page.getByRole("textbox", { name: /^Valore di/ }).count()) > 0).toBe(true);
  }
  throw new Error("200 passi senza arrivare");
}

/** La pagina dello stato: le preferenze date, un file rotto da aprire per la finestra degli errori. */
export async function carica(page: Page, base: StatoDellApp["base"], salvate: Record<string, unknown> = {}): Promise<void> {
  await apriVuota(page, { lingua: "it", ...salvate }, { esempi: null, file: { "C:\\rotto.algo": "{" } });
  if (base !== "vuota") await apriLaMedia(page);
  if (base === "pausa") await finoA(page, "somma ← somma + voto", 2);
  await page.mouse.move(2, 2);
  await quiete(page);
}

const daMenu = (voce: string, titolo: string) => async (page: Page) => {
  await (await voceDelMenu(page, voce)).click();
  const f = finestra(page, titolo);
  await expect(f).toBeVisible();
  return f;
};
const daAiuto = (voce: string, titolo: string) => async (page: Page) => {
  await (await voceDellAiuto(page, voce)).click();
  const f = finestra(page, titolo);
  await expect(f).toBeVisible();
  return f;
};
const linguetta = (nome: string) => async (page: Page) => {
  await barra(page, it.impostazioni).click();
  const f = finestra(page, it.impostazioniTitolo);
  await expect(f).toBeVisible();
  await f.getByRole("tab", { name: nome, exact: true }).click();
  // Un solo pannello visibile: quello che si chiude resta un istante.
  await expect
    .poll(() =>
      f.evaluate(
        (el) =>
          [...el.querySelectorAll('[role="tabpanel"]')].filter((p) =>
            (p as HTMLElement).checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            }),
          ).length,
      ),
    )
    .toBe(1);
  return f;
};

export const STATI_DELL_APP: readonly StatoDellApp[] = [
  { nome: "principale, progetto nuovo", base: "vuota", apri: async () => null },
  {
    nome: "principale, esempio aperto",
    base: "esempio",
    apri: async () => null,
  },
  {
    nome: "principale, esecuzione in pausa",
    base: "pausa",
    apri: async () => null,
  },
  // Lo schermo proiettato (la LIM): la striscia della pausa, la tabella e la console col testo ×1,5, la colonna più larga.
  {
    nome: "principale, esecuzione in pausa, schermo proiettato ×1,5",
    base: "pausa",
    salvate: { schermoProiettato: true, testoProiettato: "150" },
    apri: async () => null,
  },
  {
    nome: "guida",
    base: "esempio",
    apri: async (page) => {
      await page.keyboard.press("F1");
      await expect(page.locator('[aria-labelledby="titolo-della-guida"]')).toBeVisible();
      return null;
    },
  },
  {
    nome: "menu Progetto",
    base: "esempio",
    apri: async (page) => {
      await voceDelMenu(page, it.progetto);
      return page.getByRole("menu", { name: it.menuProgetto, exact: true });
    },
  },
  {
    nome: "Proprietà",
    base: "esempio",
    apri: daMenu(it.progetto, it.progettoTitolo),
  },
  {
    nome: "Impostazioni › Generale",
    base: "esempio",
    apri: linguetta(it.impostazioniGenerale),
  },
  // Con lo schermo proiettato acceso la linguetta ha in più le voci del testo e la seconda casella.
  {
    nome: "Impostazioni › Generale, schermo proiettato",
    base: "esempio",
    salvate: { schermoProiettato: true },
    apri: linguetta(it.impostazioniGenerale),
  },
  {
    nome: "Impostazioni › Aspetto",
    base: "esempio",
    apri: linguetta(it.impostazioniDisegno),
  },
  {
    nome: "Impostazioni › Modifica",
    base: "esempio",
    apri: linguetta(it.impostazioniModifica),
  },
  {
    nome: "Impostazioni › Limiti",
    base: "esempio",
    apri: linguetta(it.impostazioniLimiti),
  },
  {
    nome: "Impostazioni › Tabella di traccia",
    base: "esempio",
    apri: linguetta(it.impostazioniTabella),
  },
  {
    nome: "Impostazioni › Console",
    base: "esempio",
    apri: linguetta(it.impostazioniConsole),
  },
  {
    nome: "Esempi",
    base: "esempio",
    apri: daAiuto(it.esempi, it.esempiTitolo),
  },
  {
    nome: "errori",
    base: "vuota",
    apri: async (page) => {
      await page.evaluate(() => Object.assign(window.__finzione__, { daAprire: "C:\\rotto.algo" }));
      await (await voceDelMenu(page, it.apri)).click();
      const f = page.getByRole("alertdialog");
      await expect(f).toBeVisible();
      return f;
    },
  },
  {
    nome: "Nuovo progetto",
    base: "esempio",
    apri: daMenu(it.nuovo, it.progettoNuovoTitolo),
  },
  { nome: "autore", base: "vuota", apri: daMenu(it.salva, it.autoreTitolo) },
  {
    nome: "funzione nuova",
    base: "esempio",
    apri: daMenu(it.nuovaProceduraOFunzione, it.funzioneNuovaTitolo),
  },
  {
    nome: "procedure e funzioni",
    base: "esempio",
    apri: daMenu(it.gestisciFunzioni, it.funzioniTitolo),
  },
  {
    nome: "importa",
    base: "esempio",
    apri: daMenu(it.importaFunzioni, it.importaTitolo),
  },
  {
    nome: "esporta",
    base: "esempio",
    apri: daMenu(it.esportaFlowchart, it.esportaFlowchartTitolo),
  },
  { nome: "stampa", base: "esempio", apri: daMenu(it.stampa, it.stampaTitolo) },
  {
    nome: "Informazioni",
    base: "esempio",
    apri: daAiuto(it.informazioni, it.informazioniTitolo),
  },
];
