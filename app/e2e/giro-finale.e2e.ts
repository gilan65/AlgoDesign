// Gli scenari del giro finale: i rilievi rimasti dai giri a contesto pulito, nel portatile del laboratorio a 1093 × 614,
// scritti prima del codice. Un passo che l'app non ha ferma la prova col marcatore «SCENARIO GIRO FINALE» (il passo e che
// cosa manca); ogni altro rosso è un errore della prova.
//
// - Nei menu della dimensione, della lingua e della velocità la voce scelta si riconosce anche dal testo: seminegretto.
// - Le linguette delle Impostazioni stanno ferme quando se ne sceglie un'altra (il grassetto non le sposta).
// - «Procedure e funzioni» senza procedure né funzioni è larga come le altre finestre della famiglia, non tutta la finestra.
// - La «Stampa» di un progetto senza procedure né funzioni non chiede «Di quali procedure e funzioni».
// - Il clic col mouse nel testo della guida non accende la cornice del fuoco (col Tab sì).
// - La testata della tabella dei dati del progetto nuovo è larga quanto il pannello.
// - Col fuoco sul rombo, «Vero» e «Falso» restano leggibili sopra la cornice: hanno un alone del colore del fondo.
// - Al 100% la tabella dei blocchi della guida sta nella colonna: il testo non scorre di lato.
// - I testi nuovi: la riga di stato dice quale esempio è aperto; il file che non si apre dice che cosa fare; «Dati del
//   progetto «…»»; la copia negli «Esempi» in una frase; lo zoom del flowchart dice che è del flowchart; l'intestazione
//   «Scrive» dice che «←» è un valore letto.
// - In pausa dopo un rombo, prima di «somma ← somma + voto», si vedono intere le colonne dei dati che la regola usa; se
//   non stanno insieme (a 1093 fra «voto» e «somma» ci sono tre colonne), quella del dato che la regola cambierà («somma»).
// - Le icone: «Pausa qui» è la pausa nel cerchio, «Togli le pause» la stessa barrata, «Tabella» diversa da «Dati».
// - Al 150% nessuna riga della tabella di traccia si vede sopra l'intestazione (la fessura di un pixel).
// - Dai quindici minuti su Windows: il triangolino dei menu «Progetto», della velocità e «Aiuto» disegnato, pieno del
//   colore del testo, alto almeno quanto la punta «▶» dell'icona della «Tabella», nell'angolo in alto a destra e
//   staccato dall'icona; al 200% (le sole icone) dopo l'icona. Nei «Dettagli» di un file che non si apre, la voce di
//   tutto il file senza il prefisso «il file intero:».
// - Dai quindici minuti sul Mac: le barre di scorrimento sempre visibili di partenza (macOS le nasconde finché non si
//   scorre), con la scelta «Barre di scorrimento» in «Generale» solo sul Mac («Sempre visibili», «Solo mentre scorri»);
//   la scelta dei «+» che dice «sul flowchart».
// - Dai difetti noti della 1.1.0: la freccia del sottomenu «Apri recenti» grande e piena come il triangolino dei menu;
//   nella riga «▶» della tabella di traccia le parole «da eseguire» al posto del vuoto.
//
// La PREMESSA di ogni scenario, fuori dal marcatore: il guscio simulato c'è.
// CHE COSA NON GUARDA: WebKit; l'inglese (le chiavi dei testi sono le stesse); la WebView2 vera.
import { expect, test, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { apriVuota, costruisciFinzione, voceDelMenu, voceDellAiuto } from "./pagina";
import { apriLaMedia, finoA, quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT", launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });
test.describe.configure({ mode: "parallel" });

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
  await apriVuota(page, { lingua: "it", ...salvate }, { esempi: null, file: { "C:\\rotto.algo": "{" } });
  await expect(page.getByRole("banner")).toBeVisible();
  const guscio = await page.evaluate(() => "__TAURI_INTERNALS__" in window && typeof window.__finzione__ === "object");
  expect(guscio, "PREMESSA: il guscio simulato non c'è").toBe(true);
  await quiete(page);
}

const barra = (page: Page, nome: string) => page.getByRole("banner").getByRole("button", { name: nome, exact: true });
const finestra = (page: Page, nome: string) => page.getByRole("dialog", { name: nome, exact: true });

test("i menu della riga di stato e della barra: la voce scelta in seminegretto", async ({ page }) => {
  await apriLApp(page);
  await page.locator("[data-riga-di-stato]").getByRole("button", { name: riempi(it.dimensioneDellInterfaccia, { percento: "100%" }), exact: true }).click();
  const scelta = page.getByRole("menuitemradio", { name: /100%/ }).first();
  await expect(scelta).toBeVisible();
  await passo("la voce scelta del menu della dimensione in seminegretto", async () => Number(await scelta.evaluate((v) => getComputedStyle(v.querySelector("[data-part='item-text']") ?? v).fontWeight)) >= 600);
});

test("le linguette delle Impostazioni stanno ferme", async ({ page }) => {
  await apriLApp(page);
  await barra(page, it.impostazioni).click();
  const f = finestra(page, it.impostazioniTitolo);
  await expect(f).toBeVisible();
  const console = f.getByRole("tab", { name: it.impostazioniConsole, exact: true });
  const prima = (await console.boundingBox())!.x;
  await f.getByRole("tab", { name: it.impostazioniModifica, exact: true }).click();
  await quiete(page);
  const dopo = (await console.boundingBox())!.x;
  await passo("«Console» ferma quando si sceglie «Modifica»", async () => Math.abs(dopo - prima) < 0.25, async () => `${prima} → ${dopo}`);
});

test("le finestre di un progetto senza procedure né funzioni", async ({ page }) => {
  await apriLApp(page);
  await apriLaMedia(page);
  await (await voceDelMenu(page, it.gestisciFunzioni)).click();
  const f = finestra(page, it.funzioniTitolo);
  await expect(f).toBeVisible();
  const larga = (await f.boundingBox())!.width;
  await passo("«Procedure e funzioni» vuota larga come le altre (al più 640 pixel)", async () => larga <= 640, async () => `${larga}`);
  await page.keyboard.press("Escape");
  await expect(f).toBeHidden();
  await (await voceDelMenu(page, it.stampa)).click();
  const s = finestra(page, it.stampaTitolo);
  await expect(s).toBeVisible();
  await passo("la «Stampa» senza «Di quali procedure e funzioni»", async () => (await s.getByText(it.stampaQualiFunzioni, { exact: true }).count()) === 0);
});

test("la guida: niente cornice col mouse, la tabella nella colonna", async ({ page }) => {
  await apriLApp(page);
  await apriLaMedia(page);
  await page.keyboard.press("F1");
  const g = page.locator("[data-finestra-guida]");
  await expect(g).toBeVisible();
  const testo = g.locator("article");
  await quiete(page, 300);
  // Col carattere più largo di Linux (DejaVu Sans) la tabella dei blocchi non entra nella colonna (349 pixel in 341) e il
  // testo scorre di lato con la sua barra: è la forma prevista quando la tabella non entra (spezzare le parole nelle celle
  // era stato scartato). Lì basta che il riquadro scorra lui (la barra è la sua, in fondo) e che il suo fondo sia dentro
  // la finestra. Lo spazio della barra non si misura: nel WebKit di Playwright per Linux, come in GNOME, le barre sono
  // sovrapposte e non ne prendono (misurato: 0 pixel). L'eccesso ha un tetto, tre volte quello misurato (8 pixel): una
  // parola o una figura che esce di molto è un difetto anche lì.
  const linux = await page.evaluate(() => navigator.platform.startsWith("Linux"));
  const scorreConLaBarraInVista = (a: Element, suLinux: boolean) =>
    a.scrollWidth <= a.clientWidth || (suLinux && a.scrollWidth - a.clientWidth <= 24 && ["auto", "scroll"].includes(getComputedStyle(a).overflowX) && a.getBoundingClientRect().bottom <= window.innerHeight);
  await passo(
    linux ? "il testo della guida al 100% non scorre di lato, o scorre lui con la sua barra in vista (Linux)" : "il testo della guida non scorre di lato al 100%",
    async () => testo.evaluate(scorreConLaBarraInVista, linux),
    async () => testo.evaluate((a) => `${a.scrollWidth} su ${a.clientWidth}, overflow-x ${getComputedStyle(a).overflowX}, fondo a ${Math.round(a.getBoundingClientRect().bottom)} su ${window.innerHeight}`),
  );
  const r = (await testo.boundingBox())!;
  await page.mouse.click(r.x + 40, r.y + 120);
  await quiete(page);
  await passo("nessuna cornice del fuoco dopo il clic del mouse nel testo", async () => testo.evaluate((a) => getComputedStyle(a).outlineStyle === "none" || getComputedStyle(a).outlineWidth === "0px"));
});

test("la testata dei dati, «Vero» e «Falso» col fuoco", async ({ page }) => {
  await apriLApp(page);
  const tabella = page.locator("table").first();
  const misure = await tabella.evaluate((t) => ({ t: t.getBoundingClientRect().width, p: t.parentElement!.getBoundingClientRect().width }));
  await passo("la testata dei dati del progetto nuovo larga quanto il pannello", async () => misure.t >= misure.p - 1, async () => `${misure.t} su ${misure.p}`);
  await apriLaMedia(page);
  const rombo = page.locator('g[data-blocco][role="button"][aria-label$="voto >= 1 and voto <= 10"]').first();
  await rombo.evaluate((g) => g.scrollIntoView({ block: "center", inline: "center" }));
  await rombo.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await passo("«Vero» e «Falso» con l'alone sopra la cornice del fuoco", async () =>
    page.locator("text[data-etichetta]").first().evaluate((t) => { const cs = getComputedStyle(t); return cs.paintOrder.startsWith("stroke") && cs.stroke !== "none" && parseFloat(cs.strokeWidth) >= 2; }),
  );
});

test("i testi nuovi", async ({ page }) => {
  await apriLApp(page);
  await passo("«Dati del progetto «Senza nome»»", async () => (await page.getByText(riempi(it.datiDelProgetto, { nome: it.progettoSenzaNome }), { exact: true }).count()) === 1);
  await passo("i suggerimenti dello zoom del flowchart", async () => (await page.locator("[data-riga-di-stato]").getByRole("button", { name: it.zoomIngrandisci, exact: true }).getAttribute("title"))?.startsWith(it.zoomIngrandisciSuggerimento) === true);
  await apriLaMedia(page);
  await passo("la riga di stato dice quale esempio è aperto", async () => (await page.locator("[data-riga-di-stato]").innerText()).includes(riempi(it.esempioNonSalvato, { nome: it.esempioMediaVoti })));
  await (await voceDellAiuto(page, it.esempi)).click();
  const e = finestra(page, it.esempiTitolo);
  await expect(e).toBeVisible();
  await passo("la copia negli «Esempi» in una frase con «Copia»", async () => (await e.getByText(it.esempiCopiaNelGruppo, { exact: true }).count()) === 1 && (await e.getByRole("button", { name: it.esempiAggiungi, exact: true }).innerText()).trim() === it.esempiCopia);
  await page.keyboard.press("Escape");
  await page.evaluate(() => Object.assign(window.__finzione__, { daAprire: "C:\\rotto.algo" }));
  await (await voceDelMenu(page, it.apri)).click();
  const errore = page.getByRole("alertdialog");
  await expect(errore).toBeVisible();
  await passo("il file che non si apre dice che cosa fare", async () => (await errore.innerText()).includes(it.fileNonSiApreCheFare));
  // Nei «Dettagli» la cartella del file: chi ha più copie con lo stesso nome capisce quale non si apre.
  await errore.getByText(it.dettagli, { exact: true }).click();
  await passo("nei «Dettagli» la cartella del file", async () => (await errore.innerText()).includes(riempi(it.fileNonSiApreCartella, { cartella: "C:" })), async () => errore.innerText());
  // «Annulla (Esc)» col suo suggerimento, come «Conferma», nelle Impostazioni.
  await page.keyboard.press("Escape");
  await page.getByRole("banner").getByRole("button", { name: it.impostazioni, exact: true }).click();
  const impostazioni = finestra(page, it.impostazioniTitolo);
  await passo("«Annulla (Esc)» delle Impostazioni col suggerimento", async () => (await impostazioni.getByRole("button", { name: it.annullaEsc, exact: true }).getAttribute("title")) === it.annullaSuggerimento);
});

test("in pausa dopo un rombo, le colonne dei dati della regola dopo in vista", async ({ page }) => {
  await apriLApp(page);
  await apriLaMedia(page);
  await finoA(page, "somma ← somma + voto", 2);
  await quiete(page, 400);
  const tabella = page.locator("table").filter({ has: page.locator("th", { hasText: it.tracciaRegola }) }).first();
  const viste = async () =>
    tabella.evaluate((tab) => {
      let s: HTMLElement | null = tab.parentElement;
      while (s && !/auto|scroll/.test(getComputedStyle(s).overflowX)) s = s.parentElement;
      const sr = s!.getBoundingClientRect();
      return [...tab.querySelectorAll("thead th[data-colonna]")].filter((th) => { const r = th.getBoundingClientRect(); return r.left >= sr.left - 1 && r.right <= sr.left + s!.clientWidth + 1; }).map((th) => (th.textContent ?? "").trim());
    });
  // A 1093 «voto» e «somma» non stanno insieme (tre colonne fra loro): resta in vista il dato che la regola cambierà.
  await passo("«somma», il dato che la regola cambierà, intera in vista", async () => (await viste()).some((t) => t.startsWith("somma")), async () => (await viste()).join(", "));
  // La premessa del ramo provato: le due colonne non stanno insieme (se stessero, «somma» in vista non direbbe nulla).
  await passo("«voto» e «somma» non sono in vista insieme a 1093", async () => !((await viste()).some((t) => t.startsWith("voto")) && (await viste()).some((t) => t.startsWith("somma"))), async () => (await viste()).join(", "));
  const scrive = tabella.locator("th", { hasText: it.tracciaScrive });
  await passo("l'intestazione «Scrive» col suggerimento", async () => (await scrive.evaluate((th) => th.getAttribute("title") ?? th.querySelector("[title]")?.getAttribute("title") ?? "")) === it.tracciaScriveSuggerimento);
});

test("le icone della pausa e della tabella", async ({ page }) => {
  await apriLApp(page);
  const icona = (nome: string) => barra(page, nome).locator("svg").innerHTML();
  await passo("«Pausa qui» con le due barre della pausa", async () => (await icona(it.puntoDiInterruzione)).includes("M7 6v6M11 6v6"));
  await passo("«Togli le pause» con le due barre della pausa", async () => (await icona(it.togliPunti)).includes("M7 6v6M11 6v6"));
  await passo("«Tabella» con la riga in pausa piena", async () => (await icona(it.pannelloTabella)).includes('opacity="0.45"'));
});

test("«Apri recenti»: la freccia del sottomenu ha il peso del triangolino dei menu", async ({ page }) => {
  await apriLApp(page);
  const { menu } = await triangolini(page);
  await barra(page, it.menuProgetto).click();
  const voce = page.getByRole("menuitem", { name: it.apriRecenti, exact: true });
  await expect(voce).toBeVisible();
  await quiete(page, 300);
  const freccia = await voce.evaluate((v) => {
    const segno = v.querySelector('[aria-hidden="true"]:last-child')!;
    const disegno = segno.querySelector("svg path");
    const r = (disegno ?? segno).getBoundingClientRect();
    const colore = (c: string) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    const luce = (c: number[]) => {
      const [x, y, z] = c.map((n) => (n / 255 <= 0.04045 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * x! + 0.7152 * y! + 0.0722 * z!;
    };
    // Il colore che si vede: il riempimento, schiarito dalle opacità dei suoi contenitori sul fondo del menu.
    let opacita = 1;
    for (let e: Element | null = disegno ?? segno; e && e !== v; e = e.parentElement) opacita *= Number(getComputedStyle(e).opacity);
    const fondo = colore(getComputedStyle(v.closest('[role="menu"]')!).backgroundColor);
    const pieno = colore(disegno ? getComputedStyle(disegno).fill : getComputedStyle(segno).color).map((n, i) => n * opacita + fondo[i]! * (1 - opacita));
    const [chiaro, scuro] = [luce(pieno), luce(fondo)].sort((a, b) => b - a);
    return { disegnato: disegno !== null, w: r.width, h: r.height, opacita, contrasto: (chiaro! + 0.05) / (scuro! + 0.05) };
  });
  await passo(
    "disegnata, girata verso destra, della stessa misura del triangolino e senza sbiadire",
    async () => freccia.disegnato && Math.abs(freccia.w - menu[0]!.h) <= 0.5 && Math.abs(freccia.h - menu[0]!.w) <= 0.5 && freccia.opacita === 1,
    async () => JSON.stringify({ freccia, triangolino: menu[0] }),
  );
  await passo("con un contrasto di almeno 3:1 sul fondo del menu", async () => freccia.contrasto >= 3, async () => freccia.contrasto.toFixed(1));
});

test("in pausa la riga «▶» dice «da eseguire» accanto alla regola, in vista anche scorrendo di lato", async ({ page }) => {
  await apriLApp(page);
  await apriLaMedia(page);
  await finoA(page, "somma ← somma + voto", 2);
  await quiete(page, 400);
  const riga = page.locator("tr[data-prossima]");
  await expect(riga, "PREMESSA: la riga «▶» c'è").toHaveCount(1);
  /** La scritta nella riga a uno scorrimento di lato: il suo testo, se sta tutta nella parte che si vede, subito dopo la regola. */
  const scritta = (verso: "inizio" | "fine" | "com'è") =>
    riga.evaluate((tr, verso) => {
      const zona = tr.closest("table")!.parentElement!;
      const prima = zona.scrollLeft;
      if (verso !== "com'è") zona.scrollLeft = verso === "inizio" ? 0 : zona.scrollWidth;
      const s = tr.lastElementChild!.querySelector("span");
      const z = zona.getBoundingClientRect();
      const r = s?.getBoundingClientRect();
      const regola = tr.children[1]!.getBoundingClientRect();
      const esito = {
        testo: tr.lastElementChild!.textContent,
        inVista: r !== undefined && r.left >= regola.right - 1 && r.right <= z.left + zona.clientWidth && r.bottom <= z.top + zona.clientHeight + 1,
        dallaRegola: r === undefined ? null : Math.round(r.left - regola.right),
      };
      zona.scrollLeft = prima;
      return esito;
    }, verso);
  for (const verso of ["com'è", "inizio", "fine"] as const)
    await passo(`«da eseguire» accanto alla regola (scorrimento: ${verso})`, async () => {
      const s = await scritta(verso);
      return s.testo === "da eseguire" && s.inVista && s.dallaRegola! <= 12;
    }, async () => JSON.stringify(await scritta(verso)));
});

/** Il segno «apre un menu» dei pulsanti «Progetto», della velocità e «Aiuto», e la punta «▶» dell'icona della «Tabella»:
 * i riquadri sulla pagina, il colore del riempimento e quello del testo del pulsante. */
async function triangolini(page: Page) {
  return page.evaluate(() => {
    const barra = document.querySelector("header")!;
    const r = (e: Element) => e.getBoundingClientRect();
    const tabella = [...barra.querySelectorAll("button")].find((b) => b.getAttribute("title")?.startsWith("Tabella"))!;
    const punta = r([...tabella.querySelectorAll("svg path")].at(-1)!);
    return {
      punta: { w: punta.width, h: punta.height },
      menu: [...barra.querySelectorAll("button[data-menu], button[data-comando][aria-haspopup]")].map((b) => {
        const segno = [...b.children].reverse().find((c) => c.getAttribute("aria-hidden") === "true")!;
        const disegno = segno.querySelector("svg path");
        const icona = b.querySelector("svg");
        const s = r(disegno ?? segno);
        return {
          disegnato: disegno !== null,
          w: s.width,
          h: s.height,
          pieno: disegno !== null && getComputedStyle(disegno).fill === getComputedStyle(b).color,
          dallAngolo: { destra: r(b).right - s.right, alto: s.top - r(b).top },
          dallIcona: s.left - r(icona!).right,
        };
      }),
    };
  });
}

test("il triangolino dei menu: disegnato, pieno, alto quanto la punta della «Tabella», nell'angolo", async ({ page }) => {
  await apriLApp(page);
  const m = await triangolini(page);
  expect(m.menu.length, "PREMESSA: i tre pulsanti che aprono un menu").toBe(3);
  await passo(
    "i tre triangolini disegnati, pieni del colore del testo, alti almeno quanto la «▶» della «Tabella»",
    async () => m.menu.every((t) => t.disegnato && t.pieno && t.h >= m.punta.h - 0.5 && t.w >= 7.5),
    async () => JSON.stringify(m),
  );
  await passo("nell'angolo in alto a destra, staccati dall'icona", async () => m.menu.every((t) => t.dallAngolo.destra <= 6 && t.dallAngolo.alto <= 6 && t.dallIcona >= 3), async () => JSON.stringify(m.menu));
});

test.describe("al 200%", () => {
  test.use({ viewport: { width: 547, height: 307 }, deviceScaleFactor: 2 });
  test("il triangolino dei menu con le sole icone: disegnato, dopo l'icona", async ({ page }) => {
    await apriLApp(page, { zoomDellInterfaccia: "200" });
    await expect(page.locator("header")).toHaveAttribute("data-presentazione", "icone");
    const m = await triangolini(page);
    expect(m.menu.length, "PREMESSA: i tre pulsanti che aprono un menu").toBe(3);
    await passo(
      "i tre triangolini disegnati, pieni, alti almeno quanto la «▶», staccati dall'icona",
      async () => m.menu.every((t) => t.disegnato && t.pieno && t.h >= m.punta.h - 0.5 && t.w >= 7.5 && t.dallIcona >= 3),
      async () => JSON.stringify(m),
    );
  });
});

test("il file che non si apre: la voce di tutto il file senza «il file intero:»", async ({ page }) => {
  await apriLApp(page);
  await page.evaluate(() => Object.assign(window.__finzione__, { daAprire: "C:\\rotto.algo" }));
  await (await voceDelMenu(page, it.apri)).click();
  const errore = page.getByRole("alertdialog");
  await expect(errore).toBeVisible();
  await errore.getByText(it.dettagli, { exact: true }).click();
  const voci = await errore.locator("[data-voce-di-errore]").allInnerTexts();
  expect(voci.length, "PREMESSA: il file rotto ha almeno una voce").toBeGreaterThan(0);
  await passo("nessuna voce comincia con «il file intero:»", async () => voci.every((v) => !v.startsWith("il file intero")), async () => JSON.stringify(voci));
});

test("su Windows nessuna scelta delle barre di scorrimento; il nome della scelta dei «+»", async ({ page }) => {
  await apriLApp(page);
  await barra(page, it.impostazioni).click();
  const f = finestra(page, it.impostazioniTitolo);
  await expect(f).toBeVisible();
  await expect(f.getByRole("radio", { name: it.puntiGrandi, exact: true })).toBeVisible();
  // Il controllo positivo del selettore: il riquadro accanto, quello dei «+», si trova con lo stesso ruolo.
  expect(await f.getByRole("group", { name: it.puntiDiInserimento, exact: true }).count(), "il riquadro dei «+» col ruolo «group»").toBe(1);
  expect(await f.getByRole("group", { name: "Barre di scorrimento", exact: true }).count(), "su Windows la scelta delle barre non c'è").toBe(0);
  await passo("la scelta dei «+» dice «al passaggio … sul flowchart»", async () => (await f.getByRole("radio", { name: "Solo al passaggio del puntatore del mouse sul flowchart", exact: true }).count()) === 1);
});

test.describe("al 150%", () => {
  test.use({ viewport: { width: 729, height: 409 }, deviceScaleFactor: 1.5 });
  test("nessuna riga sopra l'intestazione della tabella di traccia", async ({ page }) => {
    await apriLApp(page, { zoomDellInterfaccia: "150" });
    await apriLaMedia(page);
    await finoA(page, "somma ← somma + voto", 2);
    await quiete(page, 400);
    const th = page.locator("table").filter({ has: page.locator("th", { hasText: it.tracciaRegola }) }).first().locator("thead th").first();
    await passo("l'intestazione ferma copre il bordo di chi scorre", async () => th.evaluate((t) => parseFloat(getComputedStyle(t).top) < 0));
  });
});
