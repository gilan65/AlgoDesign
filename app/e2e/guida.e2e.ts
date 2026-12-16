// La finestra «Guida» e la lingua nella riga di stato nei motori, col guscio simulato e il riferimento della media dei
// voti aperto: la guida sul progetto «anteprima» viene dal `dist/` della build (la macro che converte il Markdown ha
// girato lì), sul progetto di sviluppo dal server di sviluppo.
//
// - Gli scenari del compito, scritti prima del codice: F1 apre la guida con
//   la ricerca anche con le preferenze di prima, senza coprire la barretta dell'esecuzione, ed Esc la chiude; «Per
//   cominciare» dal menu «Aiuto» apre il primo progetto passo per passo, ed Esc torna al menu. Un passo che l'app non ha
//   ferma lo scenario col marcatore «SCENARIO DELLA GUIDA»; ogni altro rosso è un errore della prova.
// - La guida dal menu «Aiuto»: a destra, fra la barra e la riga di stato senza coprirle; i capitoli dell'indice sono
//   quelli del Markdown di `docs/` letto qui dal disco, e un clic porta il capitolo in cima al testo; il menu «Aiuto»
//   aperto con la guida aperta sta sopra di lei (un clic sulla voce arriva alla voce); Esc premuto subito col menu
//   aperto sopra la guida chiude il menu, non la guida; F10 fa un passo; Esc la chiude.
// - La lingua cambiata dalla riga di stato con la guida aperta: la guida in inglese, sullo stesso capitolo.
// - La ricerca: le parole trovate come nel Markdown, Invio porta la successiva dentro il testo visibile; le parole
//   trovate si leggono (almeno 4,5:1) nel tema chiaro e in quello scuro, col controllo positivo.
// - Alla misura del portatile del laboratorio (1093 × 614): la guida lascia al testo lo spazio, con «Chiudi» nella riga
//   del titolo.
//
// CHE COSA NON GUARDA: ogni parola del testo contro il Markdown (la prova di unità `ui/guida/guida.test.ts`, sull'HTML
// della stessa conversione); la WebView2 vera e F1 sul motore (la prova sul prodotto).
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { en } from "../i18n/en";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { contrasto } from "./contrasto";
import { apri, costruisciFinzione, voceDellAiuto } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ locale: "it-IT" });

const markdown = (nome: string) => readFileSync(fileURLToPath(new URL(`../../docs/${nome}`, import.meta.url)), "utf8").replaceAll("\r\n", "\n");
/** I titoli dei capitoli del Markdown, come li mostra l'indice: senza i segni e senza l'àncora. */
const capitoliDi = (md: string) => [...md.matchAll(/^## (.*)$/gm)].map((m) => m[1]!.replace(/\s*<!--.*?-->\s*$/, "").replace(/[*`]/g, ""));
const capitoliIt = capitoliDi(markdown("GUIDA-PER-LO-STUDENTE.md"));
const capitoliEn = capitoliDi(markdown("STUDENT-GUIDE.md"));
/** Il capitolo con l'àncora di «Per cominciare», contato da 0. */
const capitoloPerCominciare = [...markdown("GUIDA-PER-LO-STUDENTE.md").matchAll(/^## (.*)$/gm)].findIndex((m) => /<!--\s*#per-cominciare\s*-->\s*$/.test(m[1]!));

const guida = (page: Page) => page.locator("[data-finestra-guida]");
const pulsanteDellAiuto = (page: Page) => page.getByRole("banner").getByRole("button", { name: it.menuAiuto, exact: true });

async function apriLaGuida(page: Page, testi = it): Promise<void> {
  await (await voceDellAiuto(page, testi.guida, testi)).click();
  await expect(guida(page)).toBeVisible();
}

/** Il capitolo (contato da 0) col titolo in cima al testo della guida, entro mezza riga. */
const capitoloInCima = (page: Page) =>
  guida(page).evaluate((g) => {
    const t = g.querySelector("article")!;
    const cima = t.getBoundingClientRect().top;
    return [...t.querySelectorAll("h2")].findIndex((h) => Math.abs(h.getBoundingClientRect().top - cima) < 24);
  });

// ------------------------------------------------------------------------------------------- gli scenari del compito

const MARCATORE = "SCENARIO DELLA GUIDA";
/** Un passo del copione: se in 5 s non è fatto, lo scenario si ferma col marcatore, il passo e che cosa manca. */
async function passo(n: number, di: number, cosa: string, fatto: () => Promise<boolean>): Promise<void> {
  const riuscito = await expect
    .poll(() => fatto().catch(() => false), { timeout: 5_000 })
    .toBe(true)
    .then(
      () => true,
      () => false,
    );
  if (!riuscito) throw new Error(`${MARCATORE}: passo ${n} di ${di} assente: ${cosa}`);
}

/** La barretta dell'esecuzione e la guida: se si sovrappongono, e se al centro di ogni sua parte (la maniglia, i
 * pulsanti, lo stato) c'è la barretta. */
const barrettaFuoriDallaGuida = (page: Page) =>
  page.evaluate((nome) => {
    const barretta = document.querySelector(`[role="toolbar"][aria-label="${nome}"]`);
    const g = document.querySelector("[data-finestra-guida]");
    if (barretta === null || g === null) return { sovrapposte: true, inCima: false };
    const [b, r] = [barretta.getBoundingClientRect(), g.getBoundingClientRect()];
    const inCima = [...barretta.children].every((p) => {
      const q = p.getBoundingClientRect();
      return barretta.contains(document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2));
    });
    return { sovrapposte: b.right > r.left && b.left < r.right && b.bottom > r.top && b.top < r.bottom, inCima };
  }, it.barrettaEsecuzione);

test.describe("gli scenari del compito, alla misura del portatile del laboratorio", () => {
  test.use({ viewport: { width: 1093, height: 614 } });

  test("cercare nella guida: con le preferenze di prima e la barretta dell'esecuzione, F1 apre la guida con la ricerca, che non copre la barretta; Esc la chiude (due gesti)", async ({ page }) => {
    // Le preferenze di prima: la ricerca spenta nelle Impostazioni della 1.0.1, la barretta dell'esecuzione accesa.
    await apri(page, { lingua: "it", ricercaNellaGuida: false, guidaSpostabile: false, esecuzioneFlottante: true });
    // La premessa (non un passo del compito): un'esecuzione in pausa, con la barretta sopra il flowchart.
    await page.keyboard.press("F10");
    const barretta = page.getByRole("toolbar", { name: it.barrettaEsecuzione, exact: true });
    await expect(barretta).toBeVisible();
    // Al primo passo la striscia della pausa compare sopra il flowchart un fotogramma dopo la barretta, e la sposta in basso:
    // il suo posto si misura con la striscia già lì.
    await expect(page.locator("[data-striscia-della-pausa]")).toBeVisible();
    const prima = (await barretta.boundingBox())!;
    let gesti = 0;
    gesti++;
    await page.keyboard.press("F1");
    await passo(1, 4, "F1 apre la guida", async () => (await guida(page).count()) === 1);
    await passo(2, 4, "la ricerca sopra il testo, senza passare dalle Impostazioni", async () => (await guida(page).getByRole("searchbox", { name: it.guidaCerca, exact: true }).count()) === 1);
    await passo(3, 4, "la guida non copre la barretta dell'esecuzione", async () => JSON.stringify(await barrettaFuoriDallaGuida(page)) === JSON.stringify({ sovrapposte: false, inCima: true }));
    // La barretta, se si è scansata, è rimasta alla sua altezza.
    expect(Math.round((await barretta.boundingBox())!.y)).toBe(Math.round(prima.y));
    gesti++;
    await page.keyboard.press("Escape");
    await passo(4, 4, "Esc chiude la guida", async () => (await guida(page).count()) === 0);
    expect(gesti).toBeLessThanOrEqual(2);
  });

  test("il primo progetto: «Per cominciare» dal menu «Aiuto» apre il primo progetto passo per passo, col fuoco sul titolo; Esc torna al menu (due gesti, uno per tornare)", async ({ page }) => {
    expect(capitoloPerCominciare).toBeGreaterThan(0);
    await apri(page, { lingua: "it" });
    let gesti = 0;
    gesti++;
    await pulsanteDellAiuto(page).click();
    const voce = page.getByRole("menu", { name: it.menuAiuto, exact: true }).getByRole("menuitem", { name: it.perCominciare, exact: true });
    await passo(1, 3, "«Per cominciare» nel menu «Aiuto»", async () => (await voce.count()) === 1);
    gesti++;
    await voce.click();
    await passo(2, 3, "la guida aperta col primo progetto passo per passo in cima, e il fuoco sul suo titolo", async () => (await guida(page).count()) === 1 && (await capitoloInCima(page)) === capitoloPerCominciare && (await guida(page).locator("#guida-per-cominciare").evaluate((h) => h === document.activeElement)));
    await expect(guida(page).locator("#guida-per-cominciare")).toHaveText(capitoliIt[capitoloPerCominciare]!);
    await page.keyboard.press("Escape");
    await passo(3, 3, "Esc chiude la guida e torna al menu «Aiuto»", async () => (await guida(page).count()) === 0 && (await pulsanteDellAiuto(page).evaluate((p) => p === document.activeElement)));
    expect(gesti).toBeLessThanOrEqual(2);
  });
});

// ------------------------------------------------------------------------------------------------------ la finestra

test("la guida dal menu «Aiuto»: a destra fra la barra e la riga di stato, i capitoli del Markdown, il menu sopra di lei, F10 con la guida aperta, Esc la chiude", async ({ page }) => {
  await apri(page, { lingua: "it" });
  await apriLaGuida(page);
  // Il posto: a destra, sotto la barra e sopra la riga di stato.
  const posto = await page.evaluate(() => {
    const g = document.querySelector("[data-finestra-guida]")!.getBoundingClientRect();
    const barra = document.querySelector("header")!.getBoundingClientRect();
    const riga = document.querySelector("[data-riga-di-stato]")!.getBoundingClientRect();
    return { sottoLaBarra: g.top >= barra.bottom, sopraLaRiga: g.bottom <= riga.top, aDestra: Math.round(innerWidth - g.right) };
  });
  expect(posto).toEqual({ sottoLaBarra: true, sopraLaRiga: true, aDestra: 8 });
  await expect(guida(page).getByRole("heading", { name: it.guidaTitolo, exact: true })).toBeVisible();
  // L'indice: i capitoli del Markdown di docs/, nell'ordine.
  const indice = guida(page).getByRole("navigation", { name: it.guidaIndice, exact: true });
  await expect(indice.getByRole("button")).toHaveText(capitoliIt);
  // L'elenco dei capitoli viene dal Markdown: il conto no, serve solo che ci siano quelli usati più sotto.
  expect(capitoliIt.length).toBeGreaterThan(7);
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("ARTICLE");
  await indice.getByRole("button", { name: capitoliIt[4]!, exact: true }).click();
  await expect.poll(() => capitoloInCima(page)).toBe(4);
  await expect(guida(page).locator("article h2").nth(4)).toBeFocused();
  // Il menu «Aiuto» aperto con la guida aperta sta sopra di lei: al centro della voce c'è la voce.
  const esempi = await voceDellAiuto(page, it.esempi);
  const sopra = await esempi.evaluate((v) => {
    const r = v.getBoundingClientRect();
    return v.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
  });
  const sullaGuida = await esempi.evaluate((v) => {
    const r = v.getBoundingClientRect();
    const g = document.querySelector("[data-finestra-guida]")!.getBoundingClientRect();
    return r.right > g.left && r.left < g.right && r.bottom > g.top && r.top < g.bottom;
  });
  expect({ sopra, sullaGuida }).toEqual({ sopra: true, sullaGuida: true });
  await page.keyboard.press("Escape");
  // Finché il menu che si chiude è nel documento i tasti dell'app tacciono (come con ogni menu aperto): si aspetta che
  // sia sparito (nella corsa intera, sotto carico, F10 premuto subito arrivava prima).
  await expect(page.getByRole("menu")).toHaveCount(0);
  // La guida non è modale: F10 col fuoco nel testo fa il primo passo.
  await guida(page).locator("article").focus();
  const prima = await page.locator("[data-stato-esecuzione]").textContent();
  await page.keyboard.press("F10");
  await expect(page.locator("[data-stato-esecuzione]")).not.toHaveText(prima ?? "");
  await expect(guida(page)).toBeVisible();
  // Esc col fuoco nella guida la chiude.
  await guida(page).locator("article").focus();
  await page.keyboard.press("Escape");
  await expect(guida(page)).toHaveCount(0);
});

test("Esc premuto subito col menu «Aiuto» aperto sopra la guida chiude il menu, non la guida", async ({ page }) => {
  await apri(page, { lingua: "it" });
  await apriLaGuida(page);
  await guida(page).getByRole("navigation", { name: it.guidaIndice, exact: true }).getByRole("button", { name: capitoliIt[4]!, exact: true }).click();
  await expect(guida(page).locator("article h2").nth(4)).toBeFocused();
  // Il caso del difetto, senza dipendere dai tempi: Esc arriva alla guida nell'istante in cui il menu compare, prima che il
  // menu prenda il fuoco. La guida lo lascia passare e resta aperta (sulla 1.0.1 la guida si chiudeva). Lo manda la pagina:
  // da fuori arriverebbe qualche volta dopo, quando il menu ha già il fuoco ed Esc lo chiude.
  await page.evaluate(() => {
    const osserva = new MutationObserver(() => {
      if (!document.querySelector('[role="menu"]')) return;
      osserva.disconnect();
      const testo = document.querySelector("[data-finestra-guida] article")!;
      document.documentElement.dataset.escPrimaDelFuoco = String(document.activeElement?.closest("[data-finestra-guida]") != null);
      testo.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    });
    osserva.observe(document.body, { childList: true, subtree: true, attributes: true });
  });
  await pulsanteDellAiuto(page).click();
  const menu = page.getByRole("menu", { name: it.menuAiuto, exact: true });
  await expect(menu).toBeVisible();
  // La premessa: l'Esc è partito, col fuoco ancora nella guida.
  await expect(page.locator("html")).toHaveAttribute("data-esc-prima-del-fuoco", "true");
  await expect(guida(page)).toBeVisible();
  // Poi Esc vero, col fuoco nel menu, chiude il menu, e la guida resta.
  await expect.poll(() => menu.evaluate((m) => m.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(guida(page)).toBeVisible();
});

test("la lingua cambiata dalla riga di stato con la guida aperta: la guida in inglese, sullo stesso capitolo", async ({ page }) => {
  await apri(page, { lingua: "it" });
  await apriLaGuida(page);
  await guida(page).getByRole("navigation", { name: it.guidaIndice, exact: true }).getByRole("button", { name: capitoliIt[7]!, exact: true }).click();
  await expect.poll(() => capitoloInCima(page)).toBe(7);
  const lingua = page.locator("[data-riga-di-stato]").getByRole("button", { name: `${it.linguaDellInterfaccia}: Italiano`, exact: true });
  await expect(lingua).toHaveText("ITA");
  await lingua.click();
  await page.getByRole("menuitemradio", { name: "English", exact: true }).click();
  await expect(guida(page)).toHaveAttribute("data-finestra-guida", "en");
  await expect(guida(page).getByRole("heading", { name: en.guidaTitolo, exact: true })).toBeVisible();
  await expect(guida(page).getByRole("navigation", { name: en.guidaIndice, exact: true }).getByRole("button")).toHaveText(capitoliEn);
  await expect.poll(() => capitoloInCima(page)).toBe(7);
  await expect(page.locator("[data-riga-di-stato]").getByRole("button", { name: `${en.linguaDellInterfaccia}: English`, exact: true })).toHaveText("ENG");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("la ricerca: le parole trovate come nel Markdown, Invio porta la successiva dentro il testo visibile", async ({ page }) => {
  await apri(page, { lingua: "it" });
  await apriLaGuida(page);
  const parola = "Maiusc+F9";
  const attese = markdown("GUIDA-PER-LO-STUDENTE.md").toLocaleLowerCase().split(parola.toLocaleLowerCase()).length - 1;
  expect(attese).toBeGreaterThan(1);
  const campo = guida(page).getByRole("searchbox", { name: it.guidaCerca, exact: true });
  await campo.fill(parola);
  await expect(guida(page).locator("article mark")).toHaveCount(attese);
  await expect(guida(page).locator("[data-trovate]")).toHaveText(riempi(it.guidaTrovate, { n: "1", totale: String(attese) }));
  await campo.press("Enter");
  await expect(guida(page).locator("[data-trovate]")).toHaveText(riempi(it.guidaTrovate, { n: "2", totale: String(attese) }));
  const inVista = () =>
    guida(page).evaluate((g) => {
      const m = g.querySelector("article mark[data-corrente]")!.getBoundingClientRect();
      const t = g.querySelector("article")!.getBoundingClientRect();
      return m.top >= t.top && m.bottom <= t.bottom;
    });
  await expect.poll(inVista).toBe(true);
});

for (const schema of ["light", "dark"] as const) {
  test(`le parole trovate dalla ricerca si leggono nel tema ${schema === "light" ? "chiaro" : "scuro"}: almeno 4,5:1, col controllo positivo`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: schema });
    await apri(page, { lingua: "it" });
    await apriLaGuida(page);
    await guida(page).getByRole("searchbox", { name: it.guidaCerca, exact: true }).fill("tabella di traccia");
    await expect(guida(page).locator("article mark[data-corrente]")).toBeVisible();
    // Il colore del testo e il fondo sotto di lui, composto con la trasparenza dei fondi fino al primo pieno. La sonda: una
    // parola grigio chiaro su bianco (1,67:1), che il rilevatore deve dire sotto soglia.
    const misure = await guida(page).evaluate((g) => {
      const sonda = document.createElement("mark");
      sonda.textContent = "sonda";
      // Coi colori dati per CSSOM: nel prodotto la politica di sicurezza dei contenuti blocca l'attributo `style`
      // scritto a mano (sul progetto che serve `dist/` la sonda restava gialla e il controllo positivo spento: misurato).
      sonda.style.color = "rgb(200, 200, 200)";
      sonda.style.background = "rgb(255, 255, 255)";
      sonda.dataset.sonda = "";
      g.querySelector("article p")!.append(sonda);
      const numeri = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
      const fondo = (e: Element | null): string => {
        const strati: number[][] = [];
        for (let x = e; x !== null; x = x.parentElement) {
          const [r = 0, v = 0, b = 0, a = 1] = numeri(getComputedStyle(x).backgroundColor);
          if (a > 0) strati.push([r, v, b, a]);
          if (a >= 1) break;
        }
        let base = [255, 255, 255];
        for (const [r, v, b, a] of strati.reverse()) base = [r! * a! + base[0]! * (1 - a!), v! * a! + base[1]! * (1 - a!), b! * a! + base[2]! * (1 - a!)];
        return `rgb(${base.map((n) => Math.round(n)).join(", ")})`;
      };
      const coppie = [...g.querySelectorAll("article mark")].map((m) => ({ sonda: m.hasAttribute("data-sonda"), corrente: m.hasAttribute("data-corrente"), testo: getComputedStyle(m).color, fondo: fondo(m) }));
      sonda.remove();
      return coppie;
    });
    const rapporti = misure.map((m) => ({ ...m, rapporto: contrasto(m.testo, m.fondo) }));
    const vere = rapporti.filter((r) => !r.sonda);
    const sotto = vere.filter((r) => r.rapporto < 4.5).map((r) => `${r.rapporto.toFixed(2)}:1 (${r.testo} su ${r.fondo}${r.corrente ? ", la corrente" : ""})`);
    const sonda = rapporti.find((r) => r.sonda)!;
    console.log(`parole trovate nel tema ${schema}: ${vere.length}, minimo ${Math.min(...vere.map((r) => r.rapporto)).toFixed(2)}:1, sotto soglia ${sotto.length} | controllo positivo: la sonda a ${sonda.rapporto.toFixed(2)}:1`);
    // Il denominatore: più di una parola trovata, e la corrente fra loro; il rilevatore si accende sulla sonda.
    expect({ piuDiUna: vere.length > 1, conLaCorrente: vere.some((r) => r.corrente), sondaSotto: sonda.rapporto < 4.5 }).toEqual({ piuDiUna: true, conLaCorrente: true, sondaSotto: true });
    expect(sotto).toEqual([]);
  });
}

test.describe("alla misura del portatile del laboratorio", () => {
  test.use({ viewport: { width: 1093, height: 614 } });

  test("con la guida aperta dal menu la barretta dell'esecuzione non le sta sotto: scivola a sinistra alla sua altezza", async ({ page }) => {
    await apri(page, { lingua: "it", esecuzioneFlottante: true });
    await page.keyboard.press("F10");
    const barretta = page.getByRole("toolbar", { name: it.barrettaEsecuzione, exact: true });
    await expect(barretta).toBeVisible();
    // Al primo passo la striscia della pausa compare sopra il flowchart un fotogramma dopo la barretta, e la sposta in basso:
    // il suo posto si misura con la striscia già lì.
    await expect(page.locator("[data-striscia-della-pausa]")).toBeVisible();
    const prima = (await barretta.boundingBox())!;
    await apriLaGuida(page);
    // Premessa: dove nasce, la barretta sta (almeno in parte) dove si apre la guida.
    const sinistraDellaGuida = await guida(page).evaluate((g) => Math.round(g.getBoundingClientRect().left));
    const sottoPrima = prima.x + prima.width > sinistraDellaGuida;
    console.log(`la barretta a 1093 × 614: x ${Math.round(prima.x)}–${Math.round(prima.x + prima.width)}, la guida da x ${sinistraDellaGuida}; subito dopo l'apertura: ${JSON.stringify(await barrettaFuoriDallaGuida(page))}`);
    expect(sottoPrima).toBe(true);
    await expect.poll(() => barrettaFuoriDallaGuida(page)).toEqual({ sovrapposte: false, inCima: true });
    expect(Math.round((await barretta.boundingBox())!.y)).toBe(Math.round(prima.y));
    const dopo = await barretta.evaluate((b) => {
      const r = b.getBoundingClientRect();
      return { x: `${Math.round(r.left)}–${Math.round(r.right)}`, alta: Math.round(r.height), righe: new Set([...b.children].map((c) => Math.round(c.getBoundingClientRect().top))).size };
    });
    console.log(`la barretta dopo l'apertura della guida: ${JSON.stringify(dopo)}`);
  });

  test("la guida lascia al testo lo spazio: larga almeno 34 em, il testo più largo dell'indice di metà almeno, «Chiudi» nella riga del titolo", async ({ page }) => {
    await apri(page, { lingua: "it" });
    await apriLaGuida(page);
    const misure = await guida(page).evaluate((g, chiudi) => {
      const testo = g.querySelector("article")!.getBoundingClientRect();
      const indice = g.querySelector("nav")!.getBoundingClientRect();
      const titolo = g.querySelector("h2")!.getBoundingClientRect();
      const pulsante = [...g.querySelectorAll("button")].find((b) => b.textContent === chiudi)!.getBoundingClientRect();
      return {
        larga: Math.round(g.getBoundingClientRect().width) >= 34 * 16,
        testoLargo: testo.width >= indice.width * 1.5,
        chiudiNelTitolo: pulsante.top < titolo.bottom && pulsante.bottom > titolo.top,
      };
    }, it.chiudiEsc);
    expect(misure).toEqual({ larga: true, testoLargo: true, chiudiNelTitolo: true });
  });
});
