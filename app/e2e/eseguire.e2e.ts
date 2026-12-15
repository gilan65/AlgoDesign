// Gli scenari del compito «lo eseguo passo passo e guardo i valori», scritti prima del codice, al portatile del
// laboratorio (1093 × 614), sull'esempio «Media dei voti» coi voti 7, 8 e 6: fermi prima di «somma ← somma + voto» (il
// secondo voto), un «Passo», e si legge. Un passo che l'app non ha ferma la prova col marcatore «SCENARIO DI ESEGUIRE»
// (il passo e che cosa manca); ogni altro rosso è un errore della prova. Ogni passo che porta un difetto ha la sua prova,
// raggiunta per la via che esiste già: uno scenario si ferma al primo passo che manca, e i passi dopo non si misurano.
//
// - Il valore cambiato: la colonna del dato cambiato in vista fra «Regola» e il bordo, e segnata; l'ordine delle colonne
//   non cambia (zero gesti dopo «Passo»).
// - Il blocco da fare: la pausa detta da una striscia in cima al flowchart, sopra il disegno, che non copre il blocco
//   corrente; il blocco nella fascia centrale della vista; in fondo alla tabella la riga «▶» della prossima regola, che
//   non è un'azione, e l'ultima riga fatta dell'aspetto delle altre.
// - La Lettura che aspetta un valore: è il blocco corrente, e nessun blocco resta segnato come scelto.
// - Fermarsi prima di un blocco lontano: «Esegui fino a qui» dal menu del blocco (due gesti, più i valori scritti).
// - Il riquadro «Ultimo passo»: con la casella accesa, il prima e il dopo del dato cambiato accanto alla regola eseguita;
//   l'interruttore nella striscia della pausa e il pulsante tondo lo spengono e lo riaccendono, e la preferenza li segue.
// - La vista dei dati chiusa prima di «Esegui» resta chiusa alla fine.
//
// CHE COSA NON GUARDA: i colori (solo che i due segni siano diversi); la LIM; un lettore di schermo vero; il tema scuro.
import { expect, test, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { apriVuota, costruisciFinzione, voceDellAiuto } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

const MARCATORE = "SCENARIO DI ESEGUIRE";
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

const barra = (page: Page, nome: string) => page.getByRole("banner").getByRole("button", { name: nome, exact: true });
const valoreDi = (page: Page, dato: string) => page.getByRole("textbox", { name: riempi(it.consoleValore, { dato }), exact: true });
const corrente = (page: Page) => page.locator('g[aria-current="step"]').first();

/** «Media dei voti» dalla finestra «Esempi», col gruppo «Primi passi» aperto. */
async function apriLaMedia(page: Page, salvate: Record<string, unknown> = {}): Promise<void> {
  // Gli esempi incorporati nell'app, non quelli del corpus delle prove.
  await apriVuota(page, { lingua: "it", ...salvate }, { esempi: null });
  await (await voceDellAiuto(page, it.esempi)).click();
  const f = page.getByRole("dialog", { name: it.esempiTitolo, exact: true });
  await expect(f).toBeVisible();
  const sezione = f.locator(`section[data-gruppo="${it.esempiGruppoPrimiPassi}"]`);
  const intestazione = sezione.locator("button[aria-expanded]");
  if ((await intestazione.getAttribute("aria-expanded")) !== "true") await intestazione.click();
  await sezione.getByRole("listitem").filter({ has: page.getByText(it.esempioMediaVoti, { exact: true }) }).getByRole("button", { name: it.esempioApri, exact: true }).click();
  await expect(f).toBeHidden();
  await expect(page.getByRole("group", { name: `${it.flowchart}: ${it.esempioMediaVoti}`, exact: true })).toBeVisible();
}

/** Scrive il valore chiesto, se la console ne chiede uno: n vale 3, i voti 7, 8 e 6. */
async function rispondi(page: Page, valori: Record<string, string[]>): Promise<boolean> {
  for (const d of Object.keys(valori))
    if (await valoreDi(page, d).isVisible()) {
      await valoreDi(page, d).fill(valori[d]!.shift()!);
      await valoreDi(page, d).press("Enter");
      return true;
    }
  return false;
}

/** Avanti un passo alla volta (F10), scrivendo i valori chiesti, fino alla `volta`-esima pausa prima del blocco col testo dato. */
async function finoA(page: Page, testo: string, volta: number, valori = { n: ["3"], voto: ["7", "8", "6"] }): Promise<void> {
  let viste = 0;
  for (let passi = 0; passi < 200; passi++) {
    if (await rispondi(page, valori)) continue;
    const etichetta = await corrente(page).getAttribute("aria-label", { timeout: 2_000 }).catch(() => null);
    if (etichetta?.endsWith(testo) && ++viste === volta) return;
    await page.keyboard.press("F10");
    await expect.poll(async () => (await barra(page, it.unPasso).getAttribute("aria-disabled")) !== "true" || (await page.getByRole("textbox", { name: /^Valore di/ }).count()) > 0).toBe(true);
  }
  throw new Error("200 passi senza arrivare");
}

/** Ferma prima di «somma ← somma + voto» (il secondo voto), poi un «Passo»: la somma passa da 7 a 15. Ritorna l'ordine
 * delle colonne dei dati alla pausa, prima del «Passo». */
async function dopoLaSomma(page: Page, salvate: Record<string, unknown> = {}): Promise<string[]> {
  await apriLaMedia(page, salvate);
  await finoA(page, "somma ← somma + voto", 2);
  const ordine = (await colonnaDi(page, "somma")).ordine;
  await barra(page, it.unPasso).click();
  await expect(corrente(page)).toHaveAttribute("aria-label", /contati ← contati \+ 1$/);
  return ordine;
}

const tabella = (page: Page) => page.locator("table[data-traccia]");

/** La colonna del dato nella tabella: se si vede intera fra le colonne ferme e il bordo destro, e se è segnata. */
const colonnaDi = (page: Page, nome: string) =>
  tabella(page).evaluate((t, nome) => {
    const scorre = t.parentElement!;
    const ths = [...t.querySelectorAll<HTMLElement>("thead tr:last-child th")];
    const th = ths.find((h) => h.querySelector("[data-nome]")?.textContent === nome);
    if (!th) return { c: false, inVista: false, segnata: false, ordine: [] as string[] };
    const q = scorre.getBoundingClientRect();
    const ferme = ths.filter((h) => getComputedStyle(h).position === "sticky" && getComputedStyle(h).left !== "auto").reduce((x, h) => Math.max(x, h.getBoundingClientRect().right), q.left);
    const r = th.getBoundingClientRect();
    return {
      c: true,
      inVista: r.left >= ferme - 1 && r.right <= q.left + scorre.clientWidth + 1,
      segnata: th.hasAttribute("data-segnata"),
      ordine: ths.map((h) => h.querySelector("[data-nome]")?.textContent ?? "").filter((x) => x !== ""),
    };
  }, nome);

test.describe("gli scenari del compito Eseguire, alla misura del portatile del laboratorio", () => {
  test("il valore cambiato: dopo «Passo» la colonna di «somma» è in vista senza gesti, e l'ordine delle colonne non cambia", async ({ page }) => {
    const prima = await dopoLaSomma(page);
    expect(prima).toContain("somma");
    await passo("la colonna del dato cambiato («somma») in vista fra le colonne ferme e il bordo", async () => (await colonnaDi(page, "somma")).inVista);
    expect((await colonnaDi(page, "somma")).ordine).toEqual(prima);
    // A colonne intere: nessuna colonna a metà sotto «#» e «Regola» (i valori senza il nome).
    const aMeta = await tabella(page).evaluate((t) => {
      const ths = [...t.querySelectorAll<HTMLElement>("thead tr:last-child th")];
      const ferma = (h: HTMLElement) => getComputedStyle(h).position === "sticky" && getComputedStyle(h).left !== "auto";
      const bordo = ths.filter(ferma).reduce((x, h) => Math.max(x, h.getBoundingClientRect().right), 0);
      return ths.filter((h) => !ferma(h) && h.getBoundingClientRect().left < bordo - 1 && h.getBoundingClientRect().right > bordo + 1).map((h) => h.textContent);
    });
    expect(aMeta).toEqual([]);
  });

  test("il valore cambiato: la colonna di «somma» è segnata, e solo lei", async ({ page }) => {
    await dopoLaSomma(page);
    await passo("la colonna del dato cambiato segnata", async () => (await colonnaDi(page, "somma")).segnata);
    expect(await tabella(page).locator("thead th[data-segnata]").count()).toBe(1);
  });

  test("il blocco da fare: la pausa è una striscia in cima al flowchart, sopra il disegno, e non copre il blocco corrente", async ({ page }) => {
    await dopoLaSomma(page);
    const striscia = page.locator("[data-striscia-della-pausa]");
    await passo("la striscia della pausa in cima al flowchart, col nome della prossima regola", async () => (await striscia.isVisible()) && /contati ← contati \+ 1/.test((await striscia.textContent()) ?? ""));
    // La misura a pagina ferma: aspetta che diventi vera, come la prova della fascia centrale qui sotto. Misurata una volta
    // sola subito dopo il passo è stata rossa due volte in una corsa intera («scoperto» falso), mai da sola: col processore
    // rallentato 6 volte la vista non scorre e il blocco è al centro, verde 5 su 5. Se resta falsa, il messaggio dice
    // quale elemento sta sopra il centro del blocco.
    const misura = () =>
      page.evaluate(() => {
        const s = document.querySelector("[data-striscia-della-pausa]")!.getBoundingClientRect();
        const g = document.querySelector('g[aria-current="step"]')!;
        const tela = g.closest("svg")!.parentElement!.getBoundingClientRect();
        const r = g.getBoundingClientRect();
        const sopra = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const chi = sopra ? `${sopra.tagName.toLowerCase()}.${String(sopra.getAttribute("class") ?? "")} «${(sopra.textContent ?? "").trim().slice(0, 40)}»` : "nessuno";
        return { sopraIlDisegno: s.bottom <= tela.top + 1, largaQuanto: Math.abs(s.width - tela.width) <= 2, scoperto: g.contains(sopra), sopraIlBlocco: g.contains(sopra) ? "il blocco" : chi };
      });
    await expect.poll(misura, { timeout: 5_000 }).toEqual({ sopraIlDisegno: true, largaQuanto: true, scoperto: true, sopraIlBlocco: "il blocco" });
  });

  test("il blocco da fare: il blocco corrente sta nella fascia centrale della vista", async ({ page }) => {
    await dopoLaSomma(page);
    await passo("il blocco corrente nel terzo di mezzo della vista (o la vista al limite dello scorrimento)", () =>
      page.evaluate(() => {
        const g = document.querySelector('g[aria-current="step"]')!;
        const tela = g.closest("svg")!.parentElement!;
        const q = tela.getBoundingClientRect();
        const r = g.getBoundingClientRect();
        const y = r.top + r.height / 2 - q.top;
        const x = r.left + r.width / 2 - q.left;
        const alLimiteY = tela.scrollTop <= 0 || tela.scrollTop + tela.clientHeight >= tela.scrollHeight - 1;
        const alLimiteX = tela.scrollLeft <= 0 || tela.scrollLeft + tela.clientWidth >= tela.scrollWidth - 1;
        const centraleY = y >= tela.clientHeight / 3 && y <= (2 * tela.clientHeight) / 3;
        const centraleX = x >= tela.clientWidth / 3 && x <= (2 * tela.clientWidth) / 3;
        return (centraleY || alLimiteY) && (centraleX || alLimiteX) && (centraleY || tela.scrollHeight > tela.clientHeight);
      }),
    );
  });

  test("il blocco da fare: in fondo alla tabella la riga «▶» della prossima regola, gialla come il blocco, e l'ultima riga fatta come le altre", async ({ page }) => {
    await dopoLaSomma(page);
    const ultima = tabella(page).locator("tbody tr").last();
    await passo("la riga «▶ contati ← contati + 1» in fondo alla tabella", async () => (await ultima.getAttribute("data-prossima")) !== null && /▶/.test((await ultima.textContent()) ?? "") && /contati ← contati \+ 1/.test((await ultima.textContent()) ?? ""));
    const sfondi = await tabella(page).evaluate((t) => {
      const righe = [...t.querySelectorAll<HTMLTableRowElement>("tbody tr[data-riga]")];
      const sfondo = (tr: Element) => getComputedStyle(tr.children[1]!).backgroundColor;
      return { prossima: sfondo(t.querySelector("tbody tr[data-prossima]")!), fatta: sfondo(righe.at(-1)!), prima: sfondo(righe.at(-2)!) };
    });
    expect(sfondi.fatta).toBe(sfondi.prima);
    expect(sfondi.prossima).not.toBe(sfondi.fatta);
  });

  test("la Lettura che aspetta un valore è il blocco corrente, e nessun blocco resta segnato come scelto", async ({ page }) => {
    await apriLaMedia(page);
    // Un blocco scelto prima di eseguire: la Lettura di n.
    await page.locator('g[role="button"][aria-label$=": n"]').first().click();
    await page.keyboard.press("F10");
    for (let i = 0; i < 20 && !(await valoreDi(page, "n").isVisible()); i++) await page.keyboard.press("F10");
    await expect(valoreDi(page, "n")).toBeVisible();
    await passo("la Lettura di «n» come blocco corrente mentre la console aspetta", async () => /: n$/.test((await corrente(page).getAttribute("aria-label", { timeout: 500 })) ?? ""));
    expect(await page.locator('g[role="button"][aria-pressed="true"]').count()).toBe(0);
  });

  test("fermarsi prima di un blocco lontano: «Esegui fino a qui» dal menu del blocco, in due gesti", async ({ page }) => {
    await apriLaMedia(page);
    const blocco = page.locator('g[role="button"][aria-label$=": media ← converti_a_reale somma / converti_a_reale contati"]').first();
    await expect(blocco).toHaveCount(1);
    let gesti = 0;
    gesti++;
    await blocco.click({ button: "right" });
    const voce = page.getByRole("menu").getByRole("menuitem", { name: it.eseguiFinoAQui, exact: true });
    await passo("«Esegui fino a qui» nel menu del blocco", async () => (await voce.count()) === 1);
    expect(await voce.getAttribute("title")).toBeTruthy();
    gesti++;
    await voce.click();
    const valori = { n: ["3"], voto: ["7", "8", "6"] };
    for (let i = 0; i < 10; i++) {
      await expect.poll(async () => (await page.getByRole("textbox", { name: /^Valore di/ }).count()) > 0 || (await corrente(page).count()) > 0).toBe(true);
      if (!(await rispondi(page, valori))) break;
    }
    await passo("la pausa prima del blocco scelto", async () => /media ← converti_a_reale/.test((await corrente(page).getAttribute("aria-label", { timeout: 500 })) ?? ""));
    expect(gesti).toBeLessThanOrEqual(2);
  });

  test("il riquadro «Ultimo passo»: con la casella accesa il prima e il dopo accanto alla regola; l'interruttore nella striscia e il pulsante tondo lo spengono e lo riaccendono", async ({ page }) => {
    await dopoLaSomma(page, { riquadroUltimoPasso: true });
    const riquadro = page.locator("[data-ultimo-passo]");
    await passo("il riquadro «Ultimo passo» con «somma 7 → 15»", async () => (await riquadro.isVisible()) && /somma\s*7\s*→\s*15/.test((await riquadro.textContent()) ?? ""));
    // Due comandi col nome «Ultimo passo»: l'interruttore con la scritta nella striscia della pausa e il pulsante tondo
    // nell'angolo del flowchart, sempre d'accordo.
    const comandi = page.getByRole("button", { name: it.ultimoPasso, exact: true });
    await expect(comandi).toHaveCount(2);
    const nellaStriscia = page.locator("[data-striscia-della-pausa] [data-interruttore-ultimo-passo]");
    const tondo = page.locator("[data-tondo-ultimo-passo]");
    await expect(nellaStriscia).toHaveText(it.ultimoPasso);
    for (const c of [nellaStriscia, tondo]) expect(await c.getAttribute("title")).toBeTruthy();
    for (const c of [nellaStriscia, tondo]) await expect(c).toHaveAttribute("aria-pressed", "true");
    await nellaStriscia.click();
    await expect(riquadro).toHaveCount(0);
    for (const c of [nellaStriscia, tondo]) await expect(c).toHaveAttribute("aria-pressed", "false");
    await expect.poll(async () => JSON.stringify(await page.evaluate(() => window.__finzione__.scritte.at(-1)))).toContain('"riquadroUltimoPasso":false');
    await tondo.click();
    await expect(riquadro).toBeVisible();
    for (const c of [nellaStriscia, tondo]) await expect(c).toHaveAttribute("aria-pressed", "true");
  });

  test("«Ultimo passo»: acceso, l'interruttore della striscia si legge nel tema scuro; col contrasto elevato di Windows i due comandi accesi e spenti si distinguono; un valore lunghissimo non esce dal riquadro", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await dopoLaSomma(page, { riquadroUltimoPasso: true });
    const nellaStriscia = page.locator("[data-striscia-della-pausa] [data-interruttore-ultimo-passo]");
    const tondo = page.locator("[data-tondo-ultimo-passo]");
    await expect(nellaStriscia).toHaveAttribute("aria-pressed", "true");
    const aspetto = (c: typeof tondo) => c.evaluate((b) => ({ colore: getComputedStyle(b).color, fondo: getComputedStyle(b).backgroundColor, bordo: getComputedStyle(b).borderTopColor }));
    // Il contrasto WCAG fra due colori «rgb(…)».
    const rapporto = (a: string, b: string) => {
      const l = (c: string) => {
        const [r, g, v] = c.match(/[\d.]+/g)!.slice(0, 3).map((x) => Number(x) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)) as [number, number, number];
        return 0.2126 * r + 0.7152 * g + 0.0722 * v;
      };
      const [x, y] = [l(a), l(b)].sort((p, q) => q - p) as [number, number];
      return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
    };
    const acceso = await aspetto(nellaStriscia);
    console.log(`[Ultimo passo] scuro, acceso: ${JSON.stringify(acceso)} = ${rapporto(acceso.colore, acceso.fondo)}:1`);
    expect(rapporto(acceso.colore, acceso.fondo)).toBeGreaterThanOrEqual(4.5);
    // Un valore lunghissimo (un vettore «in fila», una stringa lunga) resta dentro il riquadro, tagliato.
    const riquadro = page.locator("[data-ultimo-passo]");
    // La riga che non ci sta è tagliata coi puntini (il bordo della riga è quello del riquadro anche quando il testo
    // esce: si guarda il testo, `scrollWidth`, e il taglio). Il riquadro è nascosto mentre il blocco accanto è fuori dalla
    // vista, e dopo il passo il disegno scorre fino a lui con un'animazione: sotto carico la misura cadeva lì (riquadro
    // 0 × 0, `display: none`; 18 rossi su 40 con otto processi, 0 su 12 da sola). Si aspetta il riquadro visibile; il
    // testo si aggiunge e si misura nella stessa chiamata.
    await expect(riquadro).toBeVisible();
    const righe = await riquadro.evaluate((r) => {
      r.querySelector<HTMLElement>("[data-voce]")!.append("x".repeat(3000));
      return [...r.querySelectorAll<HTMLElement>("[data-voce]")].map((v) => ({
        trabocca: v.scrollWidth > v.clientWidth,
        tagliata: getComputedStyle(v).overflowX === "hidden" && getComputedStyle(v).textOverflow === "ellipsis",
        misura: `voce ${v.scrollWidth}/${v.clientWidth}, riquadro ${getComputedStyle(r).display} ${Math.round(r.getBoundingClientRect().width)} pixel`,
      }));
    });
    expect(righe.some((x) => x.trabocca), JSON.stringify(righe.map((x) => x.misura))).toBe(true);
    expect(righe.filter((x) => x.trabocca && !x.tagliata)).toEqual([]);
    // Col contrasto elevato i colori li sceglie il sistema: acceso e spento devono restare diversi.
    await page.emulateMedia({ colorScheme: "dark", forcedColors: "active" });
    const accesi = [await aspetto(nellaStriscia), await aspetto(tondo)];
    await nellaStriscia.click();
    await expect(nellaStriscia).toHaveAttribute("aria-pressed", "false");
    const spenti = [await aspetto(nellaStriscia), await aspetto(tondo)];
    console.log(`[Ultimo passo] contrasto elevato: accesi ${JSON.stringify(accesi)}; spenti ${JSON.stringify(spenti)}`);
    expect(accesi.map((a, i) => JSON.stringify(a) !== JSON.stringify(spenti[i]))).toEqual([true, true]);
  });

  test("la barra non si sposta quando compaiono «Entra» ed «Esci»; la velocità di mezzo si dice «Normale»; «Pausa qui» ha il suo suggerimento", async ({ page }) => {
    const posti = () =>
      page.evaluate(() => [...document.querySelectorAll<HTMLElement>("header [data-gruppo] [data-comando]")].filter((b) => !["entra", "esci"].includes(b.dataset.comando!)).map((b) => `${b.dataset.comando} ${Math.round(b.getBoundingClientRect().left)},${Math.round(b.getBoundingClientRect().top)}`));
    await apriLaMedia(page);
    const senza = await posti();
    await expect(page.getByRole("banner").locator('[data-comando="velocita"]')).toContainText(it.velocitaMedia);
    expect(it.velocitaMedia).toBe("Normale");
    await expect(barra(page, it.puntoDiInterruzione)).toHaveAttribute("title", /F9/);
    // Lo stesso progetto con le funzioni: «Entra» ed «Esci» compaiono al posto riservato.
    await (await voceDellAiuto(page, it.esempi)).click();
    const f = page.getByRole("dialog", { name: it.esempiTitolo, exact: true });
    const n = await f.locator("section[data-gruppo]").count();
    for (let i = 0; i < n; i++) {
      const b = f.locator("section[data-gruppo]").nth(i).locator("button[aria-expanded]").first();
      if ((await b.getAttribute("aria-expanded")) === "false") await b.click();
    }
    await f.getByRole("listitem").filter({ has: page.getByText(it.esempioMediaVotiFunzioni, { exact: true }) }).first().getByRole("button", { name: it.esempioApri, exact: true }).click();
    await expect(barra(page, it.entra)).toBeVisible();
    expect(await posti()).toEqual(senza);
  });

  test("la vista dei dati chiusa prima di «Esegui» resta chiusa alla fine", async ({ page }) => {
    await apriLaMedia(page);
    const dati = barra(page, it.pannelloDati);
    await dati.click();
    await expect(dati).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("F5");
    // Ogni valore nel suo campo, quando il campo è vuoto: subito dopo Invio quello di prima può essere ancora lì col suo testo.
    for (const [dato, valore] of [["n", "3"], ["voto", "7"], ["voto", "8"], ["voto", "6"]] as const) {
      await expect(valoreDi(page, dato)).toHaveValue("");
      await valoreDi(page, dato).fill(valore);
      await valoreDi(page, dato).press("Enter");
    }
    await expect(page.locator("[data-stato-esecuzione]")).toHaveText(it.statoFinita);
    await passo("la vista dei dati ancora chiusa a esecuzione finita", async () => (await dati.getAttribute("aria-expanded")) === "false");
  });
});
