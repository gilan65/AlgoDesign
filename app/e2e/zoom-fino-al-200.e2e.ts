// Tutto raggiungibile fino al 200% nel portatile del laboratorio (1093 × 614): per ogni stato dell'app (`stati-dell-app.ts`)
// e per ogni passo della dimensione dell'interfaccia (`PASSI_DELLO_ZOOM` di `ui/zoom.ts`), nessun comando fuori dalla
// finestra che non si raggiunga scorrendo, nessun testo tagliato in più rispetto al 100%, nessuna finestra che esce, coi
// pulsanti in fondo nascosti o più stretta del suo contenuto, nessun titolo di un gruppo a capo quando su una riga ci
// sta, il percorso lungo di una cartella leggibile per intero, la barra al più su due righe, la finestra principale che non scorre, la tabella di
// traccia senza una colonna a metà sotto le colonne ferme, e nessun testo della finestra principale disegnato sopra la
// riga di stato (una parte che trabocca dal suo posto).
// Lo zoom della pagina (quello del guscio, `SetZoomFactor`) fa vedere alla pagina una finestra più piccola in pixel CSS:
// qui la finestra 1093/z × 614/z. Ogni stato si apre al 100% e poi la finestra si stringe passo per passo, come quando
// si ingrandisce con l'app aperta (aprire già ingrandito lo fanno gli scenari di `e2e/zoom-alto.e2e.ts`).
// Il controllo positivo, a parte: un testo della barra stretto a 12 pixel si conta tagliato, un pulsante spostato fuori
// dalla finestra si conta fuori, la tabella fatta scorrere a metà di una colonna si conta a metà, un testo posato sopra
// la riga di stato si conta sopra (il traboccare vero, la console al 175% e al 200%, l'ha preso rosso prima del codice).
// CHE COSA NON GUARDA: il WebKit di macOS 13 (Safari 16.4), il solo motore dove un titolo di gruppo si stringe alla sua
// parola più lunga e il piede fisso fa comparire una barra orizzontale: in Chromium e nel WebKit di oggi i due difetti non
// ci sono, quindi qui si prova che la correzione non rompe nulla, non che serva; il rapporto dei pixel (resta 1: la disposizione dipende dai soli pixel CSS); il testo dentro il
// flowchart (`e2e/disegno.e2e.ts`); i testi già tagliati al 100% (stampati, restano alle prove delle loro viste); i
// testi tenuti fuori dalla vista di proposito per gli ausili (larghi un pixel o ritagliati); gli stati che
// `stati-dell-app.ts` non visita; il tema scuro; l'inglese; la WebView2 vera (la prova sull'eseguibile).
import { expect, test, type Page } from "@playwright/test";
import { PASSI_DELLO_ZOOM, fattoreDelloZoom } from "../ui/zoom";
import { it } from "../i18n/it";
import { aggiungiStile, costruisciFinzione } from "./pagina";
import { carica, quiete, STATI_DELL_APP } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
// Le barre di scorrimento come sull'eseguibile: senza, la finestra non perde lo spazio che la barra toglie, e un testo che
// sporge di quella misura passerebbe (come in `zoom-alto.e2e.ts`).
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT", launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });
test.describe.configure({ mode: "parallel" });

const PORTATILE = { width: 1093, height: 614 };

export interface Misura {
  tagliati: string[];
  fuori: string[];
  finestra: { esce: boolean; pulsantiInFondoVisibili: boolean | null; scorreDiLato: boolean } | null;
  righeDellaBarra: number;
  paginaScorre: boolean;
  colonnaAMeta: string | null;
  sopraLaRiga: string[];
  /** Il testo della guida, aperta, più largo della sua colonna (una parola lunga, una tabella): scorre di lato. */
  guidaDiLato: boolean;
  /** I titoli dei gruppi (`legend`) visibili, e quelli a capo benché su una riga ci stiano. */
  titoli: number;
  titoliStretti: string[];
  testi: number;
}

/** Le misure nella pagina (radice: la finestra o il menu dello stato, o la pagina intera). */
export function misura(radice: Element | null): Misura {
  const r = radice ?? document.body;
  const visibile = (e: Element) =>
    (e as HTMLElement).checkVisibility({
      opacityProperty: true,
      visibilityProperty: true,
    });
  // Fuori dalla vista di proposito, per gli ausili: largo un pixel, o ritagliato a nulla.
  const perGliAusili = (e: HTMLElement) => {
    for (let a: HTMLElement | null = e; a && a !== r; a = a.parentElement) {
      const q = a.getBoundingClientRect();
      if ((q.width <= 1 && q.height <= 1) || getComputedStyle(a).clipPath === "inset(50%)") return true;
    }
    return false;
  };
  const banner = document.querySelector("header");
  const pulsanti = banner ? [...banner.querySelectorAll("button")].filter(visibile) : [];
  const righeDellaBarra = new Set(pulsanti.map((b) => Math.round(b.getBoundingClientRect().top / 8))).size;
  const tagliati: string[] = [];
  let testi = 0;
  for (const e of r.querySelectorAll<HTMLElement>("*")) {
    if (e.closest("svg")) continue;
    const proprio = [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim());
    if (!proprio || !visibile(e) || perGliAusili(e)) continue;
    testi++;
    const st = getComputedStyle(e);
    const chiusoX = /hidden|clip/.test(st.overflowX) || st.textOverflow === "ellipsis";
    const chiusoY = /hidden|clip/.test(st.overflowY);
    if ((chiusoX && e.scrollWidth > e.clientWidth + 1) || (chiusoY && e.scrollHeight > e.clientHeight + 1)) tagliati.push((e.textContent ?? "").trim().slice(0, 40));
  }
  // Raggiungibile scorrendo: un antenato che scorre davvero.
  const scorre = (e: Element) => {
    for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const st = getComputedStyle(a);
      if ((/auto|scroll/.test(st.overflowY) && a.scrollHeight > a.clientHeight + 1) || (/auto|scroll/.test(st.overflowX) && a.scrollWidth > a.clientWidth + 1)) return true;
    }
    return false;
  };
  const fuori: string[] = [];
  for (const e of r.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea, [role=tab], [role=menuitem], [role=menuitemradio], [tabindex]:not([tabindex='-1'])")) {
    if (!visibile(e) || e.closest("svg")) continue;
    const q = e.getBoundingClientRect();
    if (q.width < 1) continue;
    if ((q.right > innerWidth + 1 || q.bottom > innerHeight + 1 || q.left < -1 || q.top < -1) && !scorre(e))
      fuori.push((e.getAttribute("aria-label") ?? e.textContent ?? e.tagName).trim().slice(0, 40));
  }
  let finestra = null;
  if (radice && radice.matches("[role=dialog],[role=alertdialog]")) {
    const q = radice.getBoundingClientRect();
    const fondo = [...radice.querySelectorAll("button")].filter(visibile).at(-1);
    const qf = fondo?.getBoundingClientRect();
    finestra = {
      esce: q.right > innerWidth + 1 || q.bottom > innerHeight + 1 || q.left < -1 || q.top < -1,
      pulsantiInFondoVisibili: qf ? qf.bottom <= innerHeight + 1 && qf.top >= -1 : null,
      // Un contenuto più largo della finestra, che di lato non scorre: ciò che esce a destra resta tagliato.
      scorreDiLato: radice.scrollWidth > radice.clientWidth + 1,
    };
  }
  // La tabella di traccia: nessuna colonna che comincia sotto le colonne ferme e finisce dopo di loro.
  let colonnaAMeta: string | null = null;
  const tabella = document.querySelector<HTMLElement>("table[data-traccia]");
  const contenitore = tabella?.parentElement;
  if (tabella && contenitore && visibile(tabella)) {
    const intestazioni = [...tabella.querySelectorAll<HTMLElement>("thead tr:last-child th")];
    const ferma = (h: HTMLElement) => getComputedStyle(h).position === "sticky" && getComputedStyle(h).left !== "auto";
    const bordo = intestazioni.filter(ferma).reduce((x, h) => Math.max(x, h.getBoundingClientRect().right), contenitore.getBoundingClientRect().left);
    const aMeta = intestazioni.find((h) => !ferma(h) && h.getBoundingClientRect().left < bordo - 1 && h.getBoundingClientRect().right > bordo + 1);
    if (aMeta) colonnaAMeta = `«${aMeta.textContent?.trim() ?? ""}» da ${Math.round(aMeta.getBoundingClientRect().left - bordo)} px`;
  }
  // Un testo della finestra principale disegnato sopra la riga di stato (una parte più alta del suo posto che trabocca):
  // si guarda solo sulla pagina, senza finestre, menu o guida sopra (che coprono di proposito).
  const sopraLaRiga: string[] = [];
  const riga = document.querySelector<HTMLElement>("[data-riga-di-stato]");
  const coperta = document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"], [aria-labelledby="titolo-della-guida"]');
  if (!radice && riga && !(coperta && visibile(coperta))) {
    const q = riga.getBoundingClientRect();
    for (const e of document.querySelectorAll<HTMLElement>("body *")) {
      if (riga.contains(e) || e.closest("svg, header, [role=tooltip]")) continue;
      const proprio = [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim());
      if (!proprio || !visibile(e) || perGliAusili(e)) continue;
      // La parte che si vede: il rettangolo ritagliato da ogni antenato che non lascia uscire il contenuto (una parte che
      // scorre nasconde ciò che sta oltre il suo bordo).
      const r = e.getBoundingClientRect();
      let { top, bottom, left, right } = r;
      for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
        const st = getComputedStyle(a);
        if (st.overflowX === "visible" && st.overflowY === "visible") continue;
        const c = a.getBoundingClientRect();
        top = Math.max(top, c.top);
        bottom = Math.min(bottom, c.bottom);
        left = Math.max(left, c.left);
        right = Math.min(right, c.right);
      }
      if (bottom > q.top + 1 && top < q.bottom - 1 && right > q.left && left < q.right && bottom > top && right > left) sopraLaRiga.push((e.textContent ?? "").trim().slice(0, 40));
    }
  }
  // I titoli dei gruppi: le righe si contano prima di toccare lo stile (il ricalcolo rimetterebbe a posto un titolo
  // stretto), poi la larghezza del testo tutto su una riga contro quella del gruppo.
  const titoli = [...r.querySelectorAll<HTMLElement>("legend")].filter(visibile);
  const righeDi = titoli.map((l) => {
    const testo = document.createRange();
    testo.selectNodeContents(l);
    return new Set([...testo.getClientRects()].map((q) => Math.round(q.top))).size;
  });
  const titoliStretti = titoli
    .filter((l, i) => {
      if (righeDi[i]! <= 1) return false;
      const gruppo = getComputedStyle(l.parentElement!);
      const posto = l.parentElement!.clientWidth - parseFloat(gruppo.paddingLeft) - parseFloat(gruppo.paddingRight);
      const prima = l.style.cssText;
      l.style.setProperty("white-space", "nowrap", "important");
      l.style.setProperty("width", "max-content", "important");
      l.style.setProperty("max-width", "none", "important");
      const intero = l.getBoundingClientRect().width;
      l.style.cssText = prima;
      return intero <= posto;
    })
    .map((l) => (l.textContent ?? "").trim().slice(0, 40));
  const d = document.documentElement;
  return {
    titoli: titoli.length,
    titoliStretti,
    tagliati,
    fuori,
    finestra,
    righeDellaBarra,
    // La pagina che scorre davvero: la si porta al fondo e la si rimette dov'era. Le sole misure (`scrollHeight`) non
    // bastano: il WebKit vi conta il margine interno in fondo a un menu che scorre da sé, e la pagina non si muove
    // (misurato nel WebKit per Linux: 495 su 491, `scrollTo` lascia 0).
    paginaScorre: ((s) => {
      const [x, y] = [s.scrollLeft, s.scrollTop];
      if (d.scrollHeight <= innerHeight + 1 && d.scrollWidth <= innerWidth + 1 && x === 0 && y === 0) return false;
      s.scrollTo({ left: 1e6, top: 1e6, behavior: "instant" });
      const scorre = s.scrollLeft !== x || s.scrollTop !== y || x > 0 || y > 0;
      s.scrollTo({ left: x, top: y, behavior: "instant" });
      return scorre;
    })(document.scrollingElement ?? d),
    colonnaAMeta,
    sopraLaRiga,
    // Fuori dalle tabelle (una tabella larga fa scorrere il testo di proposito, con la barra in vista): un elemento o un
    // testo (una parola lunga) che esce dal bordo destro della colonna.
    guidaDiLato: ((t) => {
      if (t === null) return false;
      const destra = t.getBoundingClientRect().left + t.clientWidth + 1;
      if ([...t.querySelectorAll("*")].some((e) => !e.closest("table") && e.getBoundingClientRect().right > destra)) return true;
      const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (n.parentElement?.closest("table")) continue;
        const r = document.createRange();
        r.selectNodeContents(n);
        if (r.getBoundingClientRect().right > destra) return true;
      }
      return false;
    })(document.querySelector<HTMLElement>("[data-finestra-guida] article")),
    testi,
  };
}

const finestraAl = (z: number) => ({
  width: Math.round(PORTATILE.width / z),
  height: Math.round(PORTATILE.height / z),
});

for (const stato of STATI_DELL_APP)
  test(`fino al 200% a 1093 × 614: ${stato.nome}`, async ({ page }) => {
    await carica(page, stato.base, stato.salvate);
    const radice = await stato.apri(page);
    const elemento = async () => (radice ? await radice.elementHandle() : null);
    const misuraQui = async () => page.evaluate(misura, await elemento());
    await quiete(page);
    const base = await misuraQui();
    const rotture: string[] = [];
    for (const passo of PASSI_DELLO_ZOOM) {
      const z = fattoreDelloZoom(passo);
      await page.setViewportSize(finestraAl(z));
      await quiete(page);
      const m = await misuraQui();
      const nuovi = m.tagliati.filter((t) => !base.tagliati.includes(t));
      const qui = `${passo}%`;
      if (nuovi.length) rotture.push(`${qui} testi tagliati: «${nuovi.join("», «")}»`);
      if (m.fuori.length) rotture.push(`${qui} comandi fuori: «${m.fuori.join("», «")}»`);
      if (m.finestra?.esce) rotture.push(`${qui} la finestra esce`);
      if (m.finestra?.pulsantiInFondoVisibili === false) rotture.push(`${qui} i pulsanti in fondo nascosti`);
      if (m.finestra?.scorreDiLato) rotture.push(`${qui} la finestra è più stretta del suo contenuto`);
      if (m.titoliStretti.length) rotture.push(`${qui} titoli a capo senza motivo: «${m.titoliStretti.join("», «")}»`);
      if (m.righeDellaBarra > 2) rotture.push(`${qui} la barra su ${m.righeDellaBarra} righe`);
      if (m.paginaScorre) rotture.push(`${qui} la finestra principale scorre`);
      if (m.colonnaAMeta) rotture.push(`${qui} una colonna a metà sotto le ferme: ${m.colonnaAMeta}`);
      if (m.guidaDiLato) rotture.push(`${qui} il testo della guida scorre di lato`);
      if (m.sopraLaRiga.length) rotture.push(`${qui} testi sopra la riga di stato: «${m.sopraLaRiga.join("», «")}»`);
      console.log(
        `[zoom ${qui}] ${stato.nome}: ${m.testi} testi, tagliati in più ${nuovi.length}, fuori ${m.fuori.length}, barra ${m.righeDellaBarra} righe${m.paginaScorre ? ", la pagina scorre" : ""}${m.colonnaAMeta ? `, colonna a metà ${m.colonnaAMeta}` : ""}`,
      );
    }
    if (base.tagliati.length) console.log(`[zoom] ${stato.nome}: già tagliati al 100% (non giudicati) «${base.tagliati.join("», «")}»`);
    expect(rotture, `a 1093 × 614, ${stato.nome}`).toEqual([]);
  });

test("fino al 200% a 1093 × 614: i titoli dei gruppi nel modulo di un test", async ({ page }) => {
  await carica(page, "esempio");
  await page.getByRole("tab", { name: /^Test \(\d+\)$/ }).click();
  await page.getByRole("button", { name: it.aggiungiCaso, exact: true }).first().click();
  const modulo = page.locator("[data-campi-caso]");
  await expect(modulo).toBeVisible();
  for (const passo of PASSI_DELLO_ZOOM) {
    await page.setViewportSize(finestraAl(fattoreDelloZoom(passo)));
    await quiete(page);
    const m = await page.evaluate(misura, await modulo.elementHandle());
    expect(m.titoli, "nel modulo non c'è un titolo di gruppo: la prova non guarda nulla").toBeGreaterThan(0);
    expect(m.titoliStretti, `titoli a capo senza motivo al ${passo}%`).toEqual([]);
  }
});

// Una finestra non scorre di lato, quindi ciò che esce a destra non si legge più: il percorso di una cartella, una parola
// sola lunga più della riga, va a capo dentro la finestra.
const CARTELLA_LUNGA = `C:\\Utenti\\prova\\${"Esercizi_di_informatica_consegna_definitiva_della_classe_".repeat(2)}\\esempi`;
for (const stato of STATI_DELL_APP.filter((s) => ["Esempi", "Impostazioni › Generale"].includes(s.nome)))
  test(`il percorso lungo di una cartella si legge tutto: ${stato.nome}`, async ({ page }) => {
    await carica(page, stato.base, { ...stato.salvate, cartellaEsempi: CARTELLA_LUNGA, cartellaLibrerie: CARTELLA_LUNGA });
    await page.evaluate((c) => Object.assign(window.__finzione__, { cartellaEsempi: c }), CARTELLA_LUNGA);
    const radice = (await stato.apri(page))!;
    for (const passo of [PASSI_DELLO_ZOOM[0]!, PASSI_DELLO_ZOOM.at(-1)!]) {
      await page.setViewportSize(finestraAl(fattoreDelloZoom(passo)));
      await quiete(page);
      const esito = await radice.evaluate((f) => {
        const destra = f.getBoundingClientRect().left + f.clientLeft + f.clientWidth + 1;
        const escono: string[] = [];
        let percorsi = 0;
        const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const r = document.createRange();
          r.selectNodeContents(n);
          const q = r.getBoundingClientRect();
          if (q.width === 0) continue;
          if ((n.textContent ?? "").includes("consegna_definitiva")) percorsi++;
          if (q.right > destra) escono.push((n.textContent ?? "").trim().slice(0, 40));
        }
        return { percorsi, escono };
      });
      expect(esito.percorsi, "il percorso lungo non si vede nella finestra: la prova non guarda nulla").toBeGreaterThan(0);
      expect(esito.escono, `testi che escono dalla finestra al ${passo}%`).toEqual([]);
    }
  });

// Lo stesso per il nome di un gruppo di esempi, che è il nome di una cartella: una parola sola lunga non porta fuori dalla
// finestra il suo «Elimina gruppo» né l'elenco dei gruppi in fondo.
const GRUPPO_LUNGO = "Esercizi_di_informatica_classe_3B_2026_2027_verifiche_di_recupero_aprile";
test("il nome lungo di un gruppo di esempi lascia nella finestra i suoi comandi", async ({ page }) => {
  await carica(page, "esempio");
  await page.evaluate((g) => Object.assign(window.__finzione__, { esempi: { [`${g}/`]: "" } }), GRUPPO_LUNGO);
  const radice = (await STATI_DELL_APP.find((s) => s.nome === "Esempi")!.apri(page))!;
  const elimina = radice.getByRole("button", { name: it.esempiEliminaGruppo, exact: true });
  await expect(elimina).toHaveCount(1);
  const rotture: string[] = [];
  for (const passo of PASSI_DELLO_ZOOM) {
    await page.setViewportSize(finestraAl(fattoreDelloZoom(passo)));
    await quiete(page);
    const esito = await radice.evaluate((f) => {
      const destra = f.getBoundingClientRect().left + f.clientLeft + f.clientWidth + 1;
      const pezzi = [...f.querySelectorAll("button, select, input, [data-gruppo]")].filter((e) => (e as HTMLElement).checkVisibility());
      return { guardati: pezzi.length, escono: pezzi.filter((e) => e.getBoundingClientRect().right > destra).map((e) => `${e.tagName} «${(e.textContent ?? "").slice(0, 24)}»`) };
    });
    expect(esito.guardati).toBeGreaterThan(3);
    if (esito.escono.length > 0) rotture.push(`al ${passo}%: ${esito.escono.join(", ")}`);
  }
  expect(rotture).toEqual([]);
});

test("il controllo positivo del rilevatore dei titoli a capo senza motivo: i titoli larghi quanto la parola più lunga", async ({ page }) => {
  const stato = STATI_DELL_APP.find((s) => s.nome === "stampa")!;
  await carica(page, stato.base);
  const radice = (await stato.apri(page))!;
  await quiete(page);
  const prima = await page.evaluate(misura, await radice.elementHandle());
  // Come li disegna il WebKit di macOS 13 senza la regola del foglio di stile.
  await aggiungiStile(page, '[role="dialog"] legend { width: min-content !important; }');
  await quiete(page);
  const dopo = await page.evaluate(misura, await radice.elementHandle());
  console.log(`[zoom] controllo positivo dei titoli: ${prima.titoliStretti.length} → ${dopo.titoliStretti.length} su ${dopo.titoli}`);
  expect(prima.titoliStretti, "i titoli di «Stampa» sono già a capo: il controllo non dice nulla").toEqual([]);
  expect(dopo.titoliStretti, "il rilevatore dei titoli a capo senza motivo non si accende").toContain(it.stampaSpiegazione.slice(0, 40));
});

test("il controllo positivo del rilevatore della finestra più stretta del suo contenuto: un blocco largo dentro «Proprietà»", async ({ page }) => {
  const stato = STATI_DELL_APP.find((s) => s.nome === "Proprietà")!;
  await carica(page, stato.base);
  const radice = (await stato.apri(page))!;
  await quiete(page);
  const prima = await page.evaluate(misura, await radice.elementHandle());
  await radice.evaluate((f) => {
    const largo = document.createElement("div");
    largo.textContent = "SONDA LARGA";
    largo.style.inlineSize = "3000px";
    f.append(largo);
  });
  await quiete(page);
  const dopo = await page.evaluate(misura, await radice.elementHandle());
  console.log(`[zoom] controllo positivo della finestra che scorre di lato: ${prima.finestra?.scorreDiLato} → ${dopo.finestra?.scorreDiLato}`);
  expect(prima.finestra?.scorreDiLato, "«Proprietà» scorre già di lato al 100%: il controllo non dice nulla").toBe(false);
  expect(dopo.finestra?.scorreDiLato, "il rilevatore della finestra che scorre di lato non si accende").toBe(true);
});

test("il controllo positivo dei quattro rilevatori: un testo stretto, un pulsante fuori, una colonna a metà, un testo sopra la riga di stato", async ({ page }) => {
  await carica(page, "pausa");
  // La tabella all'inizio, dove la prima colonna dopo le ferme è intera: il controllo non dipende da come scorre da sola.
  await page.evaluate(() => {
    document.querySelector<HTMLElement>("table[data-traccia]")!.parentElement!.scrollLeft = 0;
  });
  await quiete(page);
  const prima = await page.evaluate(misura, null);
  // Il primo testo visibile della barra, stretto a 12 pixel con lo scorrimento chiuso.
  await page.evaluate(() => {
    const conTesto = (e: Element) => [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim());
    const e = [...document.querySelectorAll<HTMLElement>("header *")].find((x) => conTesto(x) && x.checkVisibility() && x.getBoundingClientRect().width > 12);
    if (e)
      Object.assign(e.style, {
        display: "block",
        width: "12px",
        overflow: "hidden",
        whiteSpace: "nowrap",
      });
  });
  // Il pulsante «Impostazioni» spostato oltre il bordo destro.
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Impostazioni", exact: true })
    .evaluate((b) =>
      Object.assign((b as HTMLElement).style, {
        position: "fixed",
        left: "3000px",
      }),
    );
  // La tabella fatta scorrere fino a metà della prima colonna che non è ferma.
  const spostata = await page.evaluate(() => {
    const t = document.querySelector<HTMLElement>("table[data-traccia]")!;
    const c = t.parentElement!;
    const ferma = (h: HTMLElement) => getComputedStyle(h).position === "sticky" && getComputedStyle(h).left !== "auto";
    const hs = [...t.querySelectorAll<HTMLElement>("thead tr:last-child th")];
    const bordo = hs.filter(ferma).reduce((x, h) => Math.max(x, h.getBoundingClientRect().right), c.getBoundingClientRect().left);
    const prima = hs.find((h) => !ferma(h) && h.getBoundingClientRect().right > bordo + 4);
    if (!prima) return false;
    const q = prima.getBoundingClientRect();
    c.scrollLeft += q.left - bordo + q.width / 2;
    return true;
  });
  // Un testo della pagina, fuori da ogni parte che taglia, posato sopra la riga di stato (come una parte che trabocca).
  await page.evaluate(() => {
    const r = document.querySelector<HTMLElement>("[data-riga-di-stato]")!.getBoundingClientRect();
    const t = document.createElement("div");
    t.textContent = "SONDA SOPRA LA RIGA";
    Object.assign(t.style, { position: "fixed", left: `${r.left + 20}px`, top: `${r.top + 2}px` });
    document.body.append(t);
  });
  // Un blocco alto nel flusso della pagina: la finestra principale scorre davvero.
  await page.evaluate(() => {
    const alto = document.createElement("div");
    Object.assign(alto.style, { height: "2000px" });
    document.body.append(alto);
  });
  await quiete(page);
  const dopo = await page.evaluate(misura, null);
  console.log(
    `[zoom] controllo positivo: tagliati ${prima.tagliati.length} → ${dopo.tagliati.length}, fuori ${prima.fuori.length} → ${dopo.fuori.length}, colonna a metà ${prima.colonnaAMeta ?? "nessuna"} → ${dopo.colonnaAMeta ?? "nessuna"} (tabella spostata: ${spostata}), sopra la riga di stato ${prima.sopraLaRiga.length} → ${dopo.sopraLaRiga.length}, la pagina scorre ${prima.paginaScorre} → ${dopo.paginaScorre}`,
  );
  expect(prima.sopraLaRiga, "in pausa al 100% un testo sta già sopra la riga di stato: il controllo non dice nulla").toEqual([]);
  expect(dopo.sopraLaRiga.length, "il rilevatore dei testi sopra la riga di stato non si accende").toBe(1);
  expect(dopo.tagliati.length, "il rilevatore dei testi tagliati non si accende").toBe(prima.tagliati.length + 1);
  expect(dopo.fuori.length, "il rilevatore dei comandi fuori non si accende").toBe(prima.fuori.length + 1);
  expect(prima.colonnaAMeta, "la tabella in pausa ha già una colonna a metà: il controllo non dice nulla").toBeNull();
  expect(dopo.colonnaAMeta, "il rilevatore della colonna a metà non si accende").not.toBeNull();
  expect(prima.paginaScorre, "in pausa al 100% la finestra principale scorre già: il controllo non dice nulla").toBe(false);
  expect(dopo.paginaScorre, "il rilevatore della finestra principale che scorre non si accende").toBe(true);
});
