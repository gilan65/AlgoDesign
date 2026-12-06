// Gli scenari del compito «lavoro con le scelte del sistema e coi tasti» (chi vede poco o legge con fatica, chi usa il
// contrasto elevato di Windows, chi usa solo la tastiera), nel portatile del laboratorio a 1093 × 614, scritti prima del
// codice. Un passo che l'app non ha ferma la prova col marcatore «SCENARIO PER TUTTI» (il passo e che cosa manca); ogni
// altro rosso è un errore della prova.
//
// - Col contrasto elevato di Windows eseguo passo passo e vedo dove sono: il pulsante «Tabella» aperto si distingue da
//   quelli chiusi, la riga «▶» della tabella di traccia si distingue dalle altre righe, la cella cambiata dalle altre celle
//   della sua riga, la striscia «In pausa prima di…» dal flowchart, e il contorno del fuoco si vede.
// - Leggo la guida col testo più spaziato e so in che capitolo sono: «Spaziatura del testo: Più spaziato» delle Impostazioni
//   allarga lettere, parole e righe della guida e le righe della tabella di traccia (29 pixel); scorrendo il testo, l'indice
//   segna il capitolo che sto leggendo, ed è in vista nell'indice.
// - Con la guida aperta passo coi tasti fra i blocchi del flowchart: il blocco col fuoco non finisce sotto la guida.
// - In «Proprietà» ogni campo sta dentro il suo riquadro (col contrasto elevato i bordi lo mostrano).
// - Leggo la guida col testo molto spaziato e la allargo: il suo bordo sinistro si trascina col mouse, e col fuoco sopra le
//   frecce lo spostano; chiusa e riaperta, la guida resta larga come l'ho lasciata.
// - Col Tab sul flowchart vedo su quale blocco sono: il blocco col fuoco ha il riquadro pieno di 3 pixel staccato dalla
//   forma, come ogni altro elemento dell'app (nel build il foglio del disegno lo spegneva: rosso sul solo bersaglio
//   «anteprima»); dopo un clic col mouse il riquadro non c'è.
//
// La PREMESSA di ogni scenario, fuori dal marcatore: il guscio simulato c'è. Il controllo positivo (una copia di questo
// file che apre la pagina senza il guscio simulato) è rosso lì, senza marcatore.
// «Si distingue» vuol dire: col contrasto elevato i colori li sceglie Windows, e i due elementi hanno un fondo, un bordo o
// un contorno DIVERSI fra loro (il grassetto da solo non conta: c'era già, e non basta a trovare la riga a colpo d'occhio).
// CHE COSA NON GUARDA: la WebView2 vera col contrasto elevato di Windows (lo fotografa la prova sull'eseguibile); i temi
// del contrasto elevato diversi da quello che Chromium emula; WebKit; l'inglese.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { apriVuota, costruisciFinzione, suLinuxAl200SiScorre } from "./pagina";
import { apriLaMedia, finoA, quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
// Le barre di scorrimento come le mostra la WebView2 (Playwright senza finestra le nasconde: senza di loro i campi di
// «Proprietà» avevano la larghezza che sull'eseguibile la barra della finestra toglie).
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT", launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });
test.describe.configure({ mode: "parallel" });

const MARCATORE = "SCENARIO PER TUTTI";
/** Un passo del copione: se in 5 s non è fatto, la prova si ferma col marcatore, il passo e che cosa manca. */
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

/** L'app aperta, e la premessa: il guscio simulato c'è. */
async function apriLApp(page: Page, salvate: Record<string, unknown> = {}): Promise<void> {
  await apriVuota(page, { lingua: "it", ...salvate }, { esempi: null });
  await expect(page.getByRole("banner")).toBeVisible();
  const guscio = await page.evaluate(() => "__TAURI_INTERNALS__" in window && typeof window.__finzione__ === "object");
  expect(guscio, "PREMESSA: il guscio simulato non c'è").toBe(true);
  await quiete(page);
}

const barra = (page: Page, nome: string) => page.getByRole("banner").getByRole("button", { name: nome, exact: true });

/** Ciò che fa vedere un elemento oltre al testo: il fondo che si vede (il primo opaco risalendo: un fondo trasparente su
 * bianco è bianco), i bordi, il contorno (proprietà calcolate, coi colori che ha scelto il sistema). */
const aspetto = (l: Locator) =>
  l.evaluate((e) => {
    const s = getComputedStyle(e);
    let fondo = s.backgroundColor;
    for (let a = e.parentElement; a && /rgba\(.*, 0\)|transparent/.test(fondo); a = a.parentElement) fondo = getComputedStyle(a).backgroundColor;
    return [fondo, s.borderTopWidth, s.borderTopStyle, s.borderTopColor, s.borderBottomWidth, s.borderBottomColor, s.borderLeftWidth, s.borderLeftColor, s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow].join(" | ");
  });

test("SCENARIO col contrasto elevato eseguo passo passo e vedo dove sono", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", colorScheme: "light" });
  await apriLApp(page);
  expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches), "PREMESSA: la pagina non vede il contrasto elevato").toBe(true);
  await apriLaMedia(page);
  await finoA(page, "somma ← somma + voto", 2);
  await page.mouse.move(2, 600);
  await quiete(page);
  const tabella = barra(page, it.pannelloTabella);
  const codice = barra(page, it.pannelloCodice);
  await expect(tabella).toHaveAttribute("aria-expanded", "true");
  await expect(codice).toHaveAttribute("aria-expanded", "false");
  await passo(
    "il pulsante «Tabella» aperto si distingue da «Codice» chiuso",
    async () => (await aspetto(tabella)) !== (await aspetto(codice)),
    async () => `«Tabella» ${await aspetto(tabella)}; «Codice» ${await aspetto(codice)}`,
  );
  const traccia = page.locator("table[data-traccia]");
  const prossima = traccia.locator("tr[data-prossima] > td").nth(1);
  const altra = traccia.locator("tbody tr[data-riga]:not([aria-current])").last().locator("td").nth(1);
  await expect(prossima).toBeVisible();
  await passo(
    "la riga «▶» si distingue dalle altre righe per il fondo",
    async () => (await prossima.evaluate((e) => getComputedStyle(e).backgroundColor)) !== (await altra.evaluate((e) => getComputedStyle(e).backgroundColor)),
    async () => `«▶» ${await aspetto(prossima)}; un'altra riga ${await aspetto(altra)}`,
  );
  // L'ultima cella cambiata della tabella (la riga corrente, in questo punto, è una condizione senza celle cambiate) e
  // una cella non cambiata di un'altra riga fatta.
  const cambiata = traccia.locator("tbody td[data-cambiata]").last();
  const ferma = traccia.locator("tbody tr[data-riga]:not([aria-current]) td:not([data-cambiata])").last();
  await expect(cambiata).toHaveCount(1);
  await passo(
    "la cella cambiata si distingue dalle celle non cambiate per il fondo",
    async () => (await cambiata.evaluate((e) => getComputedStyle(e).backgroundColor)) !== (await ferma.evaluate((e) => getComputedStyle(e).backgroundColor)),
    async () => `cambiata ${await aspetto(cambiata)}; ferma ${await aspetto(ferma)}`,
  );
  const striscia = page.locator("[data-striscia-della-pausa]");
  await passo("la striscia «In pausa prima di…» c'è", async () => striscia.isVisible());
  await passo(
    "la striscia «In pausa prima di…» si distingue dal flowchart: un fondo suo o un bordo tutto intorno",
    () =>
      striscia.evaluate((e) => {
        const s = getComputedStyle(e);
        let sotto: Element | null = e.parentElement;
        let fondo = "rgba(0, 0, 0, 0)";
        while (sotto && /rgba\(0, 0, 0, 0\)|transparent/.test(fondo)) {
          fondo = getComputedStyle(sotto).backgroundColor;
          sotto = sotto.parentElement;
        }
        const intorno = ["Top", "Right", "Bottom", "Left"].every((l) => parseFloat(s.getPropertyValue(`border-${l.toLowerCase()}-width`)) >= 1 && s.getPropertyValue(`border-${l.toLowerCase()}-style`) !== "none");
        return s.backgroundColor !== fondo || intorno;
      }),
    async () => aspetto(striscia),
  );
  // Il fuoco: il contorno del tema si vede col contrasto elevato (un contorno, non solo un fondo).
  await page.keyboard.press("Tab");
  await passo("il contorno del fuoco si vede", () =>
    page.evaluate(() => {
      const a = document.activeElement as HTMLElement | null;
      if (!a || a === document.body) return false;
      const s = getComputedStyle(a);
      return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2;
    }),
  );
});

test("SCENARIO leggo la guida col testo più spaziato e so in che capitolo sono", async ({ page }) => {
  await apriLApp(page);
  await apriLaMedia(page);
  // Le righe della tabella di traccia di oggi, per confronto.
  await barra(page, it.impostazioni).click();
  const imp = page.getByRole("dialog", { name: it.impostazioniTitolo, exact: true });
  await expect(imp).toBeVisible();
  await imp.getByRole("tab", { name: it.impostazioniGenerale, exact: true }).click();
  const voce = imp.getByRole("group", { name: it.spaziaturaLegenda, exact: true }).getByRole("radio", { name: it.spaziaturaPiu, exact: true });
  await passo("«Spaziatura del testo: Più spaziato» in Impostazioni › Generale", async () => (await voce.count()) === 1);
  await voce.check();
  await imp.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect(imp).toBeHidden();
  await page.keyboard.press("F1");
  const guida = page.locator('[aria-labelledby="titolo-della-guida"]');
  await expect(guida).toBeVisible();
  const testo = guida.locator("article");
  const paragrafo = testo.locator("p").first();
  await passo(
    "il testo della guida con più spazio fra lettere, parole e righe",
    () =>
      paragrafo.evaluate((p) => {
        const s = getComputedStyle(p);
        return parseFloat(s.letterSpacing) > 0 && parseFloat(s.wordSpacing) > 0 && parseFloat(s.lineHeight) / parseFloat(s.fontSize) >= 1.6;
      }),
    () => paragrafo.evaluate((p) => `lettere ${getComputedStyle(p).letterSpacing}, parole ${getComputedStyle(p).wordSpacing}, righe ${getComputedStyle(p).lineHeight} su ${getComputedStyle(p).fontSize}`),
  );
  // Scorro il testo fino al quinto capitolo, come con la rotella del mouse.
  const titolo = await testo.locator("h2").nth(4).evaluate((h) => {
    const t = h.closest("article")!;
    t.scrollTop += h.getBoundingClientRect().top - t.getBoundingClientRect().top + 40;
    return (h.textContent ?? "").trim();
  });
  const indice = guida.getByRole("navigation", { name: it.guidaIndice, exact: true });
  const segnato = indice.locator('[aria-current="location"]');
  await passo(
    `l'indice segna il capitolo che sto leggendo («${titolo}»)`,
    async () => (await segnato.count()) === 1 && (await segnato.innerText()).trim() === titolo,
    async () => `segnati ${await segnato.count()}`,
  );
  await passo("il capitolo segnato è in vista nell'indice", () =>
    segnato.evaluate((e) => {
      const n = e.closest("nav")!;
      let scorre: HTMLElement | null = n;
      while (scorre && scorre.scrollHeight <= scorre.clientHeight + 1) scorre = scorre.parentElement;
      const q = e.getBoundingClientRect();
      const c = (scorre ?? n).getBoundingClientRect();
      return q.top >= c.top - 1 && q.bottom <= c.bottom + 1;
    }),
  );
  // Il segno si vede: il capitolo segnato si distingue dagli altri dell'indice (non col solo colore).
  const altraVoce = indice.locator("button:not([aria-current])").first();
  await passo("il capitolo segnato si distingue dagli altri dell'indice", async () => {
    const [a, b] = await Promise.all([segnato, altraVoce].map((l) => l.evaluate((e) => `${getComputedStyle(e).fontWeight} ${getComputedStyle(e).borderLeftWidth} ${getComputedStyle(e).textDecorationLine}`)));
    return a !== b;
  });
  await page.keyboard.press("Escape");
  await expect(guida).toBeHidden();
  await finoA(page, "somma ← somma + voto", 2);
  const riga = page.locator("table[data-traccia] tbody tr[data-riga]").first();
  await passo(
    "le righe della tabella di traccia a 29 pixel",
    async () => Math.round((await riga.boundingBox())?.height ?? 0) >= 29,
    async () => `${(await riga.boundingBox())?.height} px`,
  );
});

test.describe("al 200%", () => {
  test.use({ viewport: { width: 547, height: 307 }, deviceScaleFactor: 2 });

  test("SCENARIO al 200% nel progetto nuovo aggiungo un dato e apro le Impostazioni", async ({ page }) => {
    await apriLApp(page);
    const aggiungi = page.getByRole("button", { name: it.aggiungiDato, exact: true });
    const scorrendo = await suLinuxAl200SiScorre(page, aggiungi, "«Aggiungi un dato»");
    await passo(
      scorrendo ? "«Aggiungi un dato» intero, raggiunto scorrendo (il limite di Linux al 200%)" : "«Aggiungi un dato» intero, senza scorrere",
      () =>
        aggiungi.evaluate((b) => {
          const q = b.getBoundingClientRect();
          for (let a = b.parentElement; a && a !== document.body; a = a.parentElement) {
            const s = getComputedStyle(a);
            if (s.overflowX === "visible" && s.overflowY === "visible") continue;
            const r = a.getBoundingClientRect();
            if (q.top < r.top - 1 || q.bottom > r.bottom + 1) return false;
          }
          return q.bottom <= innerHeight;
        }),
      () => aggiungi.evaluate((b) => `il pulsante ${Math.round(b.getBoundingClientRect().top)}–${Math.round(b.getBoundingClientRect().bottom)}`),
    );
    await barra(page, it.impostazioni).click();
    const imp = page.getByRole("dialog", { name: it.impostazioniTitolo, exact: true });
    await expect(imp).toBeVisible();
    await passo(
      "le Impostazioni scorrono una volta sola (la finestra), senza una seconda barra dentro la linguetta",
      () => imp.evaluate((f) => [...f.querySelectorAll<HTMLElement>("*")].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1).length === 0),
      () => imp.evaluate((f) => `parti che scorrono dentro la finestra: ${[...f.querySelectorAll<HTMLElement>("*")].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1).length}`),
    );
  });
});

test("SCENARIO in «Proprietà» ogni campo sta dentro il suo riquadro", async ({ page }) => {
  await apriLApp(page);
  await apriLaMedia(page);
  await page.getByRole("banner").getByRole("button", { name: it.menuProgetto, exact: true }).click();
  await page.getByRole("menuitem", { name: new RegExp(`^${it.progetto}`) }).first().click();
  const f = page.getByRole("dialog").last();
  await expect(f).toBeVisible();
  const fuori = () =>
    f.evaluate((d) => [...d.querySelectorAll<HTMLElement>("fieldset input, fieldset select, fieldset textarea")].filter((c) => { const q = c.getBoundingClientRect(), r = c.closest("fieldset")!.getBoundingClientRect(); return q.width > 0 && (q.right > r.right + 0.5 || q.left < r.left - 0.5); }).map((c) => `${c.getAttribute("aria-label") ?? c.id} ${Math.round(c.getBoundingClientRect().right)} > ${Math.round(c.closest("fieldset")!.getBoundingClientRect().right)}`));
  await passo("nessun campo esce a destra o a sinistra dal riquadro che lo contiene", async () => (await fuori()).length === 0, async () => (await fuori()).join("; "));
});

test("SCENARIO leggo la guida col testo molto spaziato e la allargo, col mouse o coi tasti, e resta larga", async ({ page }) => {
  await apriLApp(page, { spaziatura: "molto" });
  await apriLaMedia(page);
  await page.keyboard.press("F1");
  const guida = page.locator('[aria-labelledby="titolo-della-guida"]');
  await expect(guida).toBeVisible();
  const larga = () => guida.evaluate((g) => Math.round(g.getBoundingClientRect().width));
  const prima = await larga();
  const bordo = guida.getByRole("separator", { name: it.larghezzaDellaGuida, exact: true });
  await passo("il bordo sinistro della guida è un divisore che si trascina", async () => (await bordo.count()) === 1);
  const b = (await bordo.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 - 280, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
  await passo("trascinato a sinistra di 280 pixel, la guida è più larga di almeno 250", async () => (await larga()) >= prima + 250, async () => `prima ${prima}, dopo ${await larga()}`);
  const dopoIlMouse = await larga();
  await bordo.focus();
  await page.keyboard.press("ArrowLeft");
  await passo("col fuoco sul bordo, la freccia a sinistra la allarga ancora", async () => (await larga()) > dopoIlMouse, async () => `${dopoIlMouse} → ${await larga()}`);
  const scelta = await larga();
  await page.keyboard.press("Escape");
  await expect(guida).toBeHidden();
  await page.keyboard.press("F1");
  await expect(guida).toBeVisible();
  await passo("chiusa e riaperta, la guida ha la larghezza scelta", async () => Math.abs((await larga()) - scelta) <= 1, async () => `scelta ${scelta}, riaperta ${await larga()}`);
});

test("SCENARIO col Tab sul flowchart vedo su quale blocco sono, col mouse no", async ({ page }) => {
  await apriLApp(page);
  await apriLaMedia(page);
  const id = await page.locator('g[data-blocco][role="button"]:not([aria-label*="inserisci"])').nth(2).getAttribute("data-blocco");
  const blocco = page.locator(`g[data-blocco="${id}"]`);
  const contorno = () => blocco.evaluate((g) => { const s = getComputedStyle(g); return { stile: s.outlineStyle, spessore: parseFloat(s.outlineWidth), staccato: parseFloat(s.outlineOffset), visibile: g.matches(":focus-visible") }; });
  await blocco.click();
  await quiete(page);
  const colMouse = await contorno();
  expect(colMouse.visibile, "PREMESSA: dopo il clic il segno della tastiera è acceso").toBe(false);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await quiete(page);
  expect((await contorno()).visibile, "PREMESSA: dopo Tab e Maiusc+Tab il blocco non ha il segno della tastiera").toBe(true);
  await passo(
    "il blocco col fuoco dalla tastiera ha il riquadro pieno di 3 pixel staccato dalla forma",
    async () => { const c = await contorno(); return c.stile === "solid" && c.spessore >= 3 && c.staccato >= 1; },
    async () => JSON.stringify(await contorno()),
  );
  // Un clic su un ALTRO blocco (sul blocco che ha già il fuoco il motore non rivaluta il segno della tastiera).
  const altro = page.locator('g[data-blocco][role="button"]:not([aria-label*="inserisci"])').nth(3);
  await altro.click();
  await quiete(page);
  await passo(
    "dopo un clic col mouse su un altro blocco il riquadro non c'è",
    () => altro.evaluate((g) => document.activeElement === g && !g.matches(":focus-visible") && getComputedStyle(g).outlineStyle === "none"),
    () => altro.evaluate((g) => `fuoco ${document.activeElement === g}, segno ${g.matches(":focus-visible")}, contorno ${getComputedStyle(g).outlineStyle}`),
  );
});

test("SCENARIO con la guida aperta passo coi tasti fra i blocchi e il fuoco non finisce sotto la guida", async ({ page }) => {
  await apriLApp(page);
  await apriLaMedia(page);
  await page.keyboard.press("F1");
  const guida = page.locator('[aria-labelledby="titolo-della-guida"]');
  await expect(guida).toBeVisible();
  // Dal primo blocco del flowchart, col Tab, fino a ripassare da un elemento già visto.
  await page.locator("g[data-blocco]").first().focus();
  const visti = new Set<string>();
  const coperti: string[] = [];
  for (let i = 0; i < 40; i++) {
    const d = await page.evaluate(() => {
      const a = document.activeElement as HTMLElement | null;
      const g = document.querySelector('[aria-labelledby="titolo-della-guida"]')!;
      if (!a || a === document.body || g.contains(a)) return null;
      const q = a.getBoundingClientRect();
      const r = g.getBoundingClientRect();
      // Coperto: nessun punto dell'elemento fuori dalla guida, nella finestra (WCAG 2.4.11, il minimo).
      const sinistra = Math.max(0, q.left), destra = Math.min(innerWidth, q.right), alto = Math.max(0, q.top), basso = Math.min(innerHeight, q.bottom);
      const fuoriDallaGuida = destra > sinistra && basso > alto && (sinistra < r.left || destra > r.right || alto < r.top || basso > r.bottom);
      return { chiave: a.getAttribute("data-blocco") ?? a.outerHTML.slice(0, 80), nome: a.getAttribute("aria-label") ?? (a.textContent ?? "").slice(0, 30), coperto: !fuoriDallaGuida };
    });
    if (d) {
      if (visti.has(d.chiave)) break;
      visti.add(d.chiave);
      if (d.coperto) coperti.push(d.nome);
    }
    await page.keyboard.press("Tab");
    await quiete(page, 60);
  }
  console.log(`[per tutti] col Tab e la guida aperta: ${visti.size} elementi fuori dalla guida, coperti ${coperti.length}`);
  expect(visti.size, "PREMESSA: il Tab non ha visitato elementi fuori dalla guida").toBeGreaterThan(3);
  await passo(
    "ogni elemento col fuoco fuori dalla guida resta visibile accanto a lei",
    async () => coperti.length === 0,
    async () => `coperti: «${coperti.join("», «")}»`,
  );
});
