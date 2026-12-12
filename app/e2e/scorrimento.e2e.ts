// La barra di scorrimento del pannello coi campi aperti, nei motori veri: un clic sulla barra fa scorrere il pannello e non
// conferma i campi (di un caso d'uso e di un dato), che restano aperti; un clic sul flowchart li conferma e li chiude
// (controllo positivo). Premessa: con una finestra bassa il pannello scorre e ha una barra larga più di zero.
//
// Chromium senza finestra nasconde le barre di scorrimento (`--hide-scrollbars`, un argomento predefinito di
// Playwright): qui le si rimette, per tutto il file, perché la prova clicca la barra vera.
//
// E la pagina intera, che non scorre mai (la seconda prova): con una vista dei dati e dei test più alta della finestra, in
// quiete, in pausa e nella scheda dei test, il documento non è più alto della finestra, e nessun elemento in posizione
// assoluta ha fra sé e il suo blocco contenitore un antenato che scorre (ne scapperebbe, e allungherebbe la pagina: gli
// elementi nascosti per il lettore di schermo della vista dei dati, segnalazione del 12/12). Controllo positivo: sulla
// stessa vista, tolta la posizione agli elementi posizionati, il rilevatore trova la fuga. In pausa la vista dei dati è
// nascosta e al suo posto c'è la colonna dell'esecuzione: lì la fuga non c'era nemmeno prima della correzione.
//
// CHE COSA NON GUARDA:
// - WebKit di Playwright, dove le barre sono sovrapposte al contenuto (larghe zero): lì si controlla solo la premessa, e
//   la riga stampata lo dice;
// - nella seconda prova, gli assoluti fuori dal corpo della pagina, gli stati diversi dai tre (la stampa, le finestre),
//   e gli elementi fissi (`position: fixed`), che non allungano la pagina;
// - la barra di altri elementi che scorrono (il flowchart, la console): la regola è la stessa (`ui/fuori.ts`), qui si
//   prova sul pannello, dove l'utente l'ha trovata;
// - la rotella e la tastiera, che non premono il puntatore e non hanno mai chiuso i campi;
// - la WebView2 e WebKitGTK.

import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { apriEsempio, apriVuota, costruisciFinzione } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

async function apriICasi(page: Page, testo: string): Promise<void> {
  await apriVuota(page, { lingua: "it" }, { esempi: { "1 casi.algo": testo } });
  await apriEsempio(page, 0);
  await page.getByRole("tab", { name: /^Test \(\d+\)$/ }).click();
}

test("un clic sulla barra di scorrimento del pannello non chiude i campi aperti (di un caso e di un dato); un clic altrove sì", async ({ page, browserName }) => {
  // Una finestra bassa: i campi aperti fanno scorrere il pannello.
  await page.setViewportSize({ width: 1280, height: 420 });
  const testo = readFileSync(fileURLToPath(new URL("../casi/tappa-1/riferimento-media-voti.algo", import.meta.url)), "utf8");
  await apriICasi(page, testo);
  const pannello = page.getByRole("region", { name: it.vistaDati, exact: true });
  const campi = [
    { nome: "i campi di un caso", apri: () => page.locator("tr[data-caso]").first().dblclick(), modulo: page.locator("form[data-campi-caso]") },
    {
      nome: "la scheda di un dato",
      apri: async () => {
        await page.getByRole("tab", { name: /^Dati \(\d+\)$/ }).click();
        await page.locator('tr[data-dato="dati-0"]').dblclick();
      },
      modulo: page.getByRole("form", { name: riempi(it.modificaDelDato, { nome: "n" }), exact: true }),
    },
  ];
  const visti: string[] = [];
  for (const c of campi) {
    await c.apri();
    await expect(c.modulo, `${c.nome}: aperti`).toBeVisible();
    // La barra di scorrimento verticale del pannello: la sua larghezza e il punto, a metà della barra, sotto la cima.
    const barra = await pannello.evaluate((p: HTMLElement) => {
      const r = p.getBoundingClientRect();
      const s = getComputedStyle(p);
      const larga = p.offsetWidth - p.clientWidth - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth);
      return { larga, scorre: p.scrollHeight > p.clientHeight, x: r.right - parseFloat(s.borderRightWidth) - larga / 2, y: r.bottom - 30, prima: p.scrollTop };
    });
    // Premessa: il pannello scorre e ha una barra da prendere. Il WebKit di Playwright ha barre sovrapposte al contenuto,
    // larghe zero: lì la barra non si clicca come una striscia a parte, e la prova lo dice invece di cliccare.
    const sovrapposta = browserName === "webkit" && barra.larga === 0;
    expect({ cosa: c.nome, scorre: barra.scorre, barra: barra.larga > 0 || sovrapposta }).toEqual({ cosa: c.nome, scorre: true, barra: true });
    if (sovrapposta) {
      visti.push(`${c.nome}: barra sovrapposta (larga 0 px), nessun clic sulla barra`);
      await page.getByRole("region", { name: it.vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
      await expect(c.modulo).toHaveCount(0);
      continue;
    }
    await page.mouse.click(barra.x, barra.y);
    await page.waitForTimeout(300);
    const dopo = await pannello.evaluate((p: HTMLElement) => p.scrollTop);
    visti.push(`${c.nome}: barra ${barra.larga} px, scorrimento da ${barra.prima} a ${dopo}`);
    await expect(c.modulo, `${c.nome}: un clic sulla barra di scorrimento li ha chiusi`).toBeVisible();
    expect(dopo, `${c.nome}: il clic sulla barra ha fatto scorrere il pannello`).toBeGreaterThan(barra.prima);
    // Controllo positivo: un clic sul flowchart li conferma e li chiude.
    await page.getByRole("region", { name: it.vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
    await expect(c.modulo, `${c.nome}: un clic altrove non li ha chiusi`).toHaveCount(0);
  }
  console.log(`barra di scorrimento del pannello: ${visti.join("; ")}`);
});

/** Lo scheduler del corpus col suo caso d'uso ripetuto, perché anche la scheda dei test sia più alta della finestra. */
function schedulerAlto(): string {
  const p = JSON.parse(readFileSync(fileURLToPath(new URL("../casi/tipi/scheduler-dei-processi.algo", import.meta.url)), "utf8"));
  const caso = p.test_cases[0];
  p.test_cases = Array.from({ length: 15 }, (_, i) => ({ ...caso, name: `${caso.name} ${i + 1}` }));
  return JSON.stringify(p);
}

/** La pagina contro la finestra, e gli elementi assoluti disegnati che scappano da un contenitore che scorre. Col
 * controllo positivo, gli elementi posizionati in relativo o fissati allo scorrimento (`sticky`) perdono la posizione per
 * la durata della misura: ogni assoluto dentro un contenitore che scorre ne scappa, e il rilevatore lo deve vedere. */
function fuga(page: Page, positivo = false) {
  return page.evaluate((positivo) => {
    const tolti: [HTMLElement, string][] = [];
    if (positivo)
      for (const e of Array.from(document.querySelectorAll<HTMLElement>("body *")))
        if (/relative|sticky/.test(getComputedStyle(e).position)) {
          tolti.push([e, e.style.position]);
          e.style.setProperty("position", "static", "important");
        }
    const fuggiti: string[] = [];
    let assoluti = 0;
    let nonDisegnati = 0;
    for (const el of Array.from(document.querySelectorAll("body *"))) {
      if (getComputedStyle(el).position !== "absolute") continue;
      // Dentro una vista nascosta l'elemento non è disegnato e non allunga nulla.
      if (el.getClientRects().length === 0) {
        nonDisegnati++;
        continue;
      }
      assoluti++;
      // Si sale fino al blocco contenitore (il primo antenato posizionato, o con una trasformazione o un contenimento);
      // un antenato che scorre trovato prima di lui, strettamente in mezzo, è quello da cui l'elemento scappa.
      let scorre: Element | null = null;
      for (let p = el.parentElement; p; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (s.position !== "static" || s.transform !== "none" || /layout|paint|strict|content/.test(s.contain)) break;
        if (!scorre && /(auto|scroll|hidden)/.test(s.overflowX + s.overflowY)) scorre = p;
      }
      if (scorre) fuggiti.push(`${el.tagName.toLowerCase()}.${String(el.className).split("_")[0]} da ${String(scorre.className).split("_")[0]}`);
    }
    // I contenitori che scorrono davvero (il contenuto più grande di ciò che mostrano), visibili.
    const scorrono = Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .filter((e) => e.offsetParent !== null && /(auto|scroll)/.test(getComputedStyle(e).overflowX + getComputedStyle(e).overflowY))
      .filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)
      .map((e) => String(e.className).split("_")[0] || e.tagName.toLowerCase());
    const pagina = document.documentElement.scrollHeight;
    for (const [e, prima] of tolti) e.style.position = prima;
    return { pagina, finestra: innerHeight, scorrono, assoluti, nonDisegnati, fuggiti };
  }, positivo);
}

test("la pagina intera non scorre: con una vista dei dati alta, in quiete, in pausa e nella scheda dei test, nessun elemento assoluto scappa da un contenitore che scorre", async ({ page }, info) => {
  await page.setViewportSize({ width: 1093, height: 614 });
  await apriVuota(page, { lingua: "it" }, { esempi: { "1 scheduler.algo": schedulerAlto() } });
  await apriEsempio(page, 0);
  await expect(page.getByRole("table", { name: riempi(it.datiDelProgetto, { nome: "Lo scheduler - versione completata" }), exact: true })).toBeVisible();
  const stati: [string, () => Promise<void>][] = [
    ["in quiete", async () => {}],
    ["nella scheda dei test", () => page.getByRole("tab", { name: /^Test \(\d+\)$/ }).click()],
    // In pausa la vista dei dati lascia il posto alla colonna dell'esecuzione (la scheda dei test non c'è).
    [
      "in pausa",
      async () => {
        await page.getByRole("tab", { name: /^Dati \(\d+\)$/ }).click();
        await page.keyboard.press("F10");
        await expect(page.locator('g[aria-current="step"]').first()).toBeVisible();
      },
    ],
  ];
  const righe: string[] = [];
  const rossi: string[] = [];
  for (const [stato, vai] of stati) {
    await vai();
    await page.waitForTimeout(200);
    const m = await fuga(page);
    // Controllo positivo, sulla stessa vista: senza gli elementi posizionati.
    const positivo = await fuga(page, true);
    righe.push(
      `${stato}: pagina ${m.pagina} su ${m.finestra}, scorrono ${m.scorrono.join(", ") || "nessuno"}, assoluti disegnati guardati ${m.assoluti} ` +
        `(non disegnati ${m.nonDisegnati}), in fuga ${m.fuggiti.length} (controllo positivo senza gli elementi posizionati: ${positivo.fuggiti.length})`,
    );
    if (m.pagina > m.finestra) rossi.push(`${stato}: la pagina è alta ${m.pagina} su ${m.finestra}`);
    if (m.fuggiti.length > 0) rossi.push(`${stato}: in fuga ${[...new Set(m.fuggiti)].join(", ")} (${m.fuggiti.length})`);
    // Le premesse: un contenitore della vista che scorre davvero (in quiete e nei test il pannello, in pausa la colonna
    // dell'esecuzione), e il rilevatore che si accende sulla stessa vista.
    expect({ stato, scorre: m.scorrono.length > 0, positivo: positivo.fuggiti.length > 0 }).toEqual({ stato, scorre: true, positivo: true });
  }
  console.log(`[${info.project.name}] la pagina che non scorre:\n  ${righe.join("\n  ")}`);
  console.log(`[${info.project.name}] la pagina che non scorre, rossi ${rossi.length}:\n  ${rossi.join("\n  ")}`);
  expect(rossi).toEqual([]);
});
