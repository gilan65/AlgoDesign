// La stampa del Mac e di Linux col guscio simulato: la pagina stampata un gruppo di fogli alla volta, poi le sole righe in alto
// e in basso, poi il pannello del sistema (`ui/stampa/a-gruppi.ts`). Il sistema è quello che il motore dichiara; il guscio
// simulato conta i fogli, tiene ciò che la pagina mostrava a ogni chiamata e manda `beforeprint` e `afterprint` a ogni gruppo:
// - i gruppi nell'ordine, coi versi, le larghezze e i margini; una sezione su più fogli; le righe coi numeri giusti; la pagina
//   montata fino alla risposta del pannello, e poi fuori dal documento; una seconda stampa da capo;
// - mentre i gruppi si preparano: il messaggio (su Linux e con tante funzioni da subito), l'esecuzione animata ferma, la guida fuori dai fogli, Ctrl+P che non fa nulla, gli altri tasti sì;
// - il gruppo dopo si chiede solo quando il motore ha finito quello di prima, anche se `afterprint` arriva dopo la risposta o mai;
// - un errore del guscio: la finestra degli errori con la causa e che cosa fare, le parole del sistema se ci sono, mai quelle
//   scritte nel codice; e nessuna stampa, nemmeno quella del motore;
// - il bordo della tabella dei dati dentro l'area; i fogli delle righe nel PDF di Chromium;
// - su Windows `window.print()` e nessun comando; il codice stampato col carattere dell'app, anche con ↵ in fondo alla riga.
//
// CHE COSA NON GUARDA: i fogli che escono dai motori veri e il pannello (si misurano sull'app vera).
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { leggiPdf } from "../strumenti/lettore-pdf";
import { coiTasti } from "../ui/comandi";
import type { ChiamataDiStampa, StampaSimulata } from "./finzione-tauri";
import { apriVuota, costruisciFinzione, voceDelMenu, voceDellAiuto } from "./pagina";
import { righeNelLato } from "./stampa-pagina";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1600, height: 1000 }, reducedMotion: "reduce" });

const PERCORSO = "/Users/prova/media voti.algo";
const TESTO = readFileSync(fileURLToPath(new URL("../casi/tappa-3/riferimento-media-voti-funzioni.algo", import.meta.url)), "utf8");
const N = (JSON.parse(TESTO) as { metadata: { name: string } }).metadata.name;

/** Un programma senza letture, con passi per tutta la prova dell'animata. */
const LUNGO = JSON.stringify({
  format: "algodesign",
  schema_version: 2,
  metadata: { name: "molti passi" },
  functions: [{ id: "f1", kind: "main", data: [], body: Array.from({ length: 200 }, (_, i) => ({ id: `b${i + 1}`, kind: "write", values: [`"${i}"`], newline: true })), end: { id: "b201" } }],
});

/** Un «per» coi suoi campi: il passo si scrive a parole, e non si conferma. */
const CON_UN_PER = JSON.stringify({
  format: "algodesign",
  schema_version: 2,
  metadata: { name: "un ciclo" },
  functions: [{ id: "f1", kind: "main", data: [{ name: "i", type: "integer" }], body: [{ id: "b1", kind: "for", counter: "i", from: "1", to: "3", body: [{ id: "b2", kind: "write", values: ["i"], newline: true }] }], end: { id: "b3" } }],
});

const finestra = (page: Page) => page.getByRole("dialog", { name: it.stampaTitolo, exact: true });
const casella = (page: Page, nome: string) => finestra(page).locator("label", { has: page.locator(`xpath=./span/span[1][normalize-space(.)="${nome}"]`) }).getByRole("checkbox");
const chiamate = (page: Page) => page.evaluate(() => window.__finzione__.stampa?.chiamate ?? []);
/** Le stampe del motore (`window.print`). */
const stampe = (page: Page) => page.evaluate(() => (window as unknown as { __stampe__: number }).__stampe__);
const messaggio = (page: Page) => page.getByRole("status").filter({ hasText: it.stampaPreparazione });

async function conIlGuscio(page: Page, stampa: Omit<StampaSimulata, "chiamate"> | null, scelte: Record<string, unknown> = {}, testo = TESTO): Promise<void> {
  await page.addInitScript(() => {
    (window as unknown as { __stampe__: number }).__stampe__ = 0;
    window.print = () => {
      (window as unknown as { __stampe__: number }).__stampe__++;
    };
  });
  await apriVuota(page, { lingua: "it", ...scelte }, { argomento: PERCORSO, file: { [PERCORSO]: testo }, ...(stampa === null ? {} : { stampa: { ...stampa, chiamate: [] } }) });
  await expect(page.getByRole("status")).toHaveText(riempi(it.apertoIl, { file: "media voti.algo" }));
}

/** «Stampa…» con le parti date, e il clic che comincia. */
async function stampa(page: Page, parti: readonly string[]): Promise<void> {
  await (await voceDelMenu(page, it.stampa)).click();
  for (const p of parti) await casella(page, p).check();
  await finestra(page).getByRole("button", { name: it.stampa, exact: true }).click();
  await expect(finestra(page)).toHaveCount(0);
}

const NON_PREPARATA = "Nessun foglio è stato stampato. Riprova; se succede di nuovo, salva il progetto, poi chiudi l'applicazione e riaprila.";
const SISTEMI = [
  { nome: "Mac", userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15" },
  { nome: "Linux", userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15" },
];
for (const s of SISTEMI)
  test.describe(`su ${s.nome}`, () => {
    test.use({ userAgent: s.userAgent });

    test(`[Stampa a gruppi] su ${s.nome}: i gruppi coi versi, le larghezze e i margini, i dati su tre fogli, le righe coi numeri giusti, il pannello alla fine; poi la pagina esce, e la seconda stampa comincia da capo`, async ({ page }) => {
      test.setTimeout(90_000);
      await conIlGuscio(page, { fogliInPiu: { "contenuto:0": 2 }, trattieni: ["pannello"] });
      const parti = [it.stampaDati, it.stampaCodice, it.stampaAffiancati, it.stampaCasi];
      await stampa(page, parti);
      await expect.poll(async () => (await chiamate(page)).at(-1)?.comando).toBe("pannello");
      const c = await chiamate(page);
      const gruppi = c.filter((x): x is Extract<ChiamataDiStampa, { comando: "gruppo" }> => x.comando === "gruppo");
      // I dati da soli, gli affiancati insieme (tutti orizzontali), i test da soli; poi le righe per verso. I dati su tre fogli.
      const accanto = gruppi[1]!.sezioni.length;
      expect(accanto).toBeGreaterThan(4);
      const totale = 3 + accanto + 1;
      expect(gruppi.map((g) => [g.parte, g.indice, g.orizzontale ? "o" : "v", g.margini, g.sezioni.length, [...new Set(g.sezioni.map((x) => x.larga))]])).toEqual([
        ["contenuto", 0, "v", [22, 12, 17, 12], 1, ["186mm"]],
        ["contenuto", 1, "o", [22, 12, 17, 12], accanto, ["273mm"]],
        ["contenuto", 2, "v", [22, 12, 17, 12], 1, ["186mm"]],
        ["righe", 0, "v", [0, 0, 0, 0], 3, ["210mm"]],
        ["righe", 1, "o", [0, 0, 0, 0], accanto, ["297mm"]],
        ["righe", 2, "v", [0, 0, 0, 0], 1, ["210mm"]],
      ]);
      expect(gruppi.slice(0, 3).map((g) => [...new Set(g.sezioni.map((x) => x.testi[0]))])).toEqual([["dati"], ["affiancati"], ["casi"]]);
      // Le righe: la testa della sezione di ogni foglio, la data, il numero di pagina sul totale dei fogli usciti.
      const teste = [...Array<string>(3).fill(`${N} · ${it.stampaDati}`), ...gruppi[1]!.sezioni.map((x) => x.testi[1]!), `${N} · ${it.stampaCasi}`];
      const righe = gruppi.slice(3).flatMap((g) => g.sezioni.map((x) => x.testi));
      expect(righe.map((r) => [r[0], r[3]])).toEqual(teste.map((t, i) => [t, riempi(it.stampaPagina, { n: String(i + 1), m: String(totale) })]));
      for (const r of righe) expect(r[2]).toMatch(/^\d\d\/\d\d\/\d{4}, \d\d:\d\d$/);
      // A destra il foglio del flowchart e del codice, dove una funzione ne ha più d'uno.
      const aDestra = righe.map((r) => r[1]!).filter((x) => x !== "");
      expect(aDestra.length).toBeGreaterThan(1);
      for (const x of aDestra) expect(x).toMatch(/^foglio \d+ di \d+$/);
      expect(c.at(-1)).toMatchObject({ comando: "pannello", contenuto: 3, righe: 3, nome: N });

      // Col pannello aperto la pagina resta; chiuso (anche con «Annulla», senza `afterprint`) esce. Mai la stampa del motore.
      await expect(page.locator("[data-stampa]")).toHaveCount(1);
      await page.evaluate(() => window.__libera__!());
      await expect(page.locator("[data-stampa]")).toHaveCount(0);
      expect(await stampe(page)).toBe(0);

      await stampa(page, parti);
      await expect.poll(async () => (await chiamate(page)).length).toBe(2 * c.length);
      const senzaOra = (cc: ChiamataDiStampa[]) => cc.map((x) => (x.comando === "gruppo" ? [x.parte, x.indice, x.sezioni.length] : [x.contenuto, x.righe]));
      expect(senzaOra((await chiamate(page)).slice(c.length))).toEqual(senzaOra(c));
      await page.evaluate(() => window.__libera__!());
      await expect(page.locator("[data-stampa]")).toHaveCount(0);
    });

    test(`[Stampa a gruppi] su ${s.nome}: il nome proposto non ha i caratteri che un nome di file non ammette`, async ({ page }) => {
      const altro = JSON.parse(TESTO) as { metadata: { name: string } };
      altro.metadata.name = "Media: prova 1/2";
      await conIlGuscio(page, {}, {}, JSON.stringify(altro));
      await stampa(page, []);
      await expect.poll(async () => (await chiamate(page)).at(-1)).toMatchObject({ comando: "pannello", nome: "Media prova 12" });
    });

    test(`[Stampa a gruppi] su ${s.nome}: mentre i gruppi si preparano il messaggio si vede, l'esecuzione animata è ferma, la guida non è nei fogli e la stampa non ricomincia, il resto dell'app si usa; aperto il pannello il messaggio non c'è più`, async ({ page }) => {
      test.setTimeout(90_000);
      await conIlGuscio(page, { trattieni: ["contenuto:0", "righe:0", "pannello"] }, { velocitaAnimata: "veloce" }, LUNGO);
      await (await voceDellAiuto(page, it.guida, it)).click();
      const guida = page.locator("[data-finestra-guida]");
      await expect(guida).toBeVisible();
      // A che punto è l'esecuzione: il blocco corrente e i valori delle tabelle; la riga in basso intanto dice della stampa.
      const corrente = () =>
        page.evaluate(() => [...document.querySelectorAll('svg [aria-current="step"]')].map((e) => e.getAttribute("data-blocco") ?? e.getAttribute("data-fine") ?? e.getAttribute("data-iniziale-di")).join() + [...document.querySelectorAll("main table")].map((t) => t.textContent).join());
      await page.getByRole("banner").getByRole("button", { name: it.animata, exact: true }).click();
      const partenza = await corrente();
      await expect.poll(corrente).not.toBe(partenza);
      // Dai tasti: la voce del menu si ridisegna a ogni passo, e un clic può cadere fra due.
      const ctrl = s.nome === "Mac" ? "Meta" : "Control";
      await expect(async () => {
        await page.locator("body").press(`${ctrl}+p`);
        await expect(finestra(page)).toBeVisible({ timeout: 1000 });
      }).toPass();
      await finestra(page).getByRole("button", { name: it.stampa, exact: true }).click();
      await expect.poll(async () => (await chiamate(page)).length).toBe(1);
      const fermo = await corrente();
      await expect(messaggio(page)).toBeVisible();
      // Due secondi, più passi dell'animata veloce: non ne fa nessuno.
      await page.waitForTimeout(2000);
      expect(await corrente()).toBe(fermo);
      const nelFoglio = async () => {
        await page.emulateMedia({ media: "print" });
        const x = { guida: await guida.evaluate((g) => getComputedStyle(g).display), app: await page.locator("#radice").evaluate((r) => getComputedStyle(r).display), fogli: await page.locator("[data-stampa] section").first().isVisible() };
        await page.emulateMedia({ media: null });
        return x;
      };
      const soliFogli = { guida: "none", app: "none", fogli: true };
      expect(await nelFoglio()).toEqual(soliFogli);
      await page.locator("body").press(`${ctrl}+p`);
      await expect(finestra(page)).toHaveCount(0);
      // L'avviso non si chiude (sembrerebbe annullare la stampa), e gli altri tasti dell'app valgono.
      await expect(page.getByRole("button", { name: it.chiudiAvviso, exact: true })).toHaveCount(0);
      await page.locator("body").press(`${ctrl}+=`);
      await expect.poll(() => page.evaluate(() => window.__finzione__.zoom?.length ?? 0)).toBe(1);

      await page.evaluate(() => window.__libera__!());
      await expect.poll(async () => { const u = (await chiamate(page)).at(-1); return u?.comando === "gruppo" && u.parte; }).toBe("righe");
      expect(await nelFoglio()).toEqual(soliFogli);
      await page.evaluate(() => window.__libera__!());
      await expect.poll(async () => (await chiamate(page)).at(-1)?.comando).toBe("pannello");
      await expect(messaggio(page)).toHaveCount(0);
      // Chiuso il pannello l'animata riprende (il rilevatore dei passi si muove).
      await page.evaluate(() => window.__libera__!());
      await expect.poll(corrente).not.toBe(fermo);
    });

    test(`[Stampa a gruppi] su ${s.nome}: con tante procedure e funzioni il messaggio c'è già quando comincia il primo gruppo, senza aspettare il mezzo secondo; con poche ${s.nome === "Linux" ? "anche: lì un gruppo dura sempre di più" : "no"}`, async ({ page }) => {
      // Il mezzo secondo non passa mai: qui il messaggio può venire solo dal conto delle funzioni.
      await page.addInitScript(() => {
        const vero = window.setTimeout.bind(window);
        window.setTimeout = ((f: () => void, ms?: number, ...a: unknown[]) => (ms === 500 ? 0 : vero(f, ms, ...a))) as typeof window.setTimeout;
      });
      const dodici = JSON.parse(TESTO) as { functions: { id: string; name?: string; kind: string }[] };
      const modello = dodici.functions.find((f) => f.kind !== "main")!;
      for (let i = 0; dodici.functions.length < 12; i++) dodici.functions.push({ ...(JSON.parse(JSON.stringify(modello).replaceAll('"id":"', `"id":"x${i}_`)) as typeof modello), name: `altra${i}` });
      for (const [testo, atteso] of [[TESTO, s.nome === "Linux" ? 1 : 0], [JSON.stringify(dodici), 1]] as const) {
        await conIlGuscio(page, { trattieni: ["contenuto:0"] }, {}, testo);
        await stampa(page, []);
        await expect.poll(async () => (await chiamate(page)).length).toBe(1);
        await expect(messaggio(page)).toHaveCount(atteso);
        // La riga in basso dice la stessa cosa, mai «Pronto» accanto a una stampa che si prepara.
        await expect(page.locator("[data-stato-esecuzione]")).toHaveText(atteso === 1 ? it.stampaPreparazione : coiTasti(it.statoPronto, it, s.nome === "Mac"));
      }
    });

    for (const [quando, dati, atteso] of [
      ["non la sa fare", null, NON_PREPARATA],
      ["si ferma a metà", { rifiuta: "righe:0", errore: { genere: "sistema", dettaglio: "disco pieno" } }, "Nessun foglio è stato stampato. Il sistema risponde: «disco pieno». Riprova; se succede di nuovo, salva il progetto, poi chiudi l'applicazione e riaprila."],
      ["conta un foglio di troppo", { fogliInPiu: { "contenuto:0": 1 } }, NON_PREPARATA],
      ["non apre il pannello", { rifiuta: "pannello" }, NON_PREPARATA],
      ["non trova fogli fra le pagine scelte", { rifiuta: "pannello", errore: { genere: "intervallo", dettaglio: "3" } }, "Le pagine che hai scelto non ci sono: la stampa ha 3 pagine. Riprova e nella finestra del sistema scegli tutte le pagine, oppure pagine da 1 a 3."],
      ["non scrive il file scelto", { rifiuta: "pannello", errore: { genere: "consegna", dettaglio: "Permesso negato" } }, "Il PDF non è stato salvato o la stampante non ha ricevuto i fogli. Il sistema risponde: «Permesso negato». Per un PDF, riprova con un altro nome o un'altra cartella; per una stampante, controlla che sia accesa e collegata."],
    ] as const)
      test(`[Stampa a gruppi] su ${s.nome}: se il guscio ${quando} lo dice la finestra degli errori, senza stampare altro`, async ({ page }) => {
        const errori: string[] = [];
        page.on("console", (m) => m.type() === "error" && errori.push(m.text()));
        await conIlGuscio(page, dati);
        // Una scelta che non è di partenza e non cambia i fogli del flowchart: dopo «Riprova…» deve esserci ancora.
        await stampa(page, [it.stampaFoglioNuovo]);
        const detto = page.getByRole("alertdialog", { name: it.stampaErroreTitolo, exact: true }).or(page.getByRole("dialog", { name: it.stampaErroreTitolo, exact: true }));
        await expect(detto.locator("[data-voce-di-errore]")).toHaveText([atteso]);
        // Una voce sola non è un elenco.
        await expect(detto.getByRole("listitem")).toHaveCount(0);
        expect(await stampe(page)).toBe(0);
        expect(errori.filter((e) => e.startsWith("stampa non riuscita"))).toHaveLength(1);
        await expect(messaggio(page)).toHaveCount(0);
        await expect(page.locator("[data-stampa]")).toHaveCount(0);
        // «Riprova…» riapre la finestra «Stampa» con le scelte di prima; chiusa, si può ancora stampare dal menu.
        const riprova = detto.getByRole("button", { name: "Riprova…", exact: true });
        await expect(riprova).toHaveAttribute("title", "Riapre la finestra «Stampa» con le scelte di prima");
        await riprova.click();
        await expect(detto).toHaveCount(0);
        await expect(casella(page, it.stampaFoglioNuovo)).toBeChecked();
        await page.keyboard.press("Escape");
        await expect(finestra(page)).toHaveCount(0);
        await expect(await voceDelMenu(page, it.stampa)).toBeEnabled();
      });

    test(`[Stampa a gruppi] su ${s.nome}: «Riprova…» non chiude i campi aperti mentre i fogli si preparavano, col testo che non si può confermare`, async ({ page }) => {
      await conIlGuscio(page, { trattieni: ["contenuto:0"], rifiuta: "contenuto:0" }, {}, CON_UN_PER);
      await stampa(page, []);
      await expect.poll(async () => (await chiamate(page)).length).toBe(1);
      await page.locator('svg [data-blocco="b1"]').first().dblclick();
      const passo = page.getByRole("textbox", { name: it.campoPasso, exact: true });
      await passo.fill("due");
      await page.evaluate(() => window.__libera__!());
      const detto = page.getByRole("alertdialog", { name: it.stampaErroreTitolo, exact: true });
      await detto.getByRole("button", { name: it.stampaRiprova, exact: true }).click();
      await expect(detto).toHaveCount(0);
      // Come «Stampa…» dal menu: la conferma dei campi non riesce, l'avviso lo dice e il testo resta.
      await expect(page.getByRole("status")).toHaveText(it.modificaRifiutata);
      await expect(passo).toHaveValue("due");
      await expect(finestra(page)).toHaveCount(0);
    });

    test(`[Stampa a gruppi] su ${s.nome}: il PDF salvato durante l'esecuzione animata resta detto mentre l'animata riprende`, async ({ page }) => {
      await conIlGuscio(page, { trattieni: ["pannello"] }, { velocitaAnimata: "veloce" }, LUNGO);
      await page.getByRole("banner").getByRole("button", { name: it.animata, exact: true }).click();
      const passi = async () => Number(/\d+/.exec((await page.locator("[data-stato-esecuzione]").textContent()) ?? "")?.[0] ?? 0);
      await expect.poll(passi).toBeGreaterThan(1);
      await expect(async () => {
        await page.locator("body").press(`${s.nome === "Mac" ? "Meta" : "Control"}+p`);
        await expect(finestra(page)).toBeVisible({ timeout: 1000 });
      }).toPass();
      await finestra(page).getByRole("button", { name: it.stampa, exact: true }).click();
      await expect.poll(async () => (await chiamate(page)).at(-1)?.comando).toBe("pannello");
      // Come il guscio: prima il PDF salvato, poi la risposta del pannello.
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent("algodesign-pdf-salvato", { detail: "/Users/prova/media.pdf" }));
        window.__libera__!();
      });
      const salvato = riempi(it.stampaPdfSalvatoIn, { file: "media.pdf", cartella: "/Users/prova" });
      await expect(page.getByRole("status")).toHaveText(salvato);
      await expect.poll(passi).toBeGreaterThan(0);
      const prima = await passi();
      await expect.poll(passi).toBeGreaterThan(prima + 2);
      await expect(page.getByRole("status")).toHaveText(salvato);
      await expect(page.getByRole("button", { name: it.mostraNellaCartella, exact: true })).toBeVisible();
      if (s.nome !== "Linux") return;
      // Un errore della stampante arrivato a comando già finito ha la stessa finestra, con «Riprova…».
      await page.evaluate(() => window.dispatchEvent(new CustomEvent("algodesign-stampa-non-riuscita", { detail: { genere: "consegna", dettaglio: "la coda non risponde" } })));
      const detto = page.getByRole("alertdialog", { name: it.stampaErroreTitolo, exact: true });
      await expect(detto.locator("[data-voce-di-errore]")).toContainText("Il sistema risponde: «la coda non risponde».");
      await expect(detto.getByRole("button", { name: it.stampaRiprova, exact: true })).toBeVisible();
    });

    test(`[Stampa a gruppi] su ${s.nome}: il codice a 8 punti e 13,87 pixel da una riga all'altra partendo da misure intere, i numeri di riga scuri, i testi del flowchart alla spaziatura misurata`, async ({ page }) => {
      await conIlGuscio(page, { trattieni: ["contenuto:0"] });
      await stampa(page, [it.stampaCodice, it.stampaAffiancati]);
      await expect.poll(async () => (await chiamate(page)).length).toBe(1);
      await page.emulateMedia({ media: "print" });
      const misure = await page.locator("[data-stampa] pre").evaluateAll((pp) =>
        pp.map((p) => {
          const righe = [...p.children] as HTMLElement[];
          const r = righe.map((x) => x.getBoundingClientRect());
          const testo = righe[0]!.lastElementChild!;
          const prima = testo.innerHTML;
          testo.textContent = "0".repeat(50);
          const passo = testo.getBoundingClientRect().width / 50;
          testo.innerHTML = prima;
          const stile = getComputedStyle(p);
          const lato = p.parentElement!;
          const interno = lato.getBoundingClientRect().right - Number.parseFloat(getComputedStyle(lato).paddingLeft) - Number.parseFloat(getComputedStyle(lato).borderLeftWidth) - lato.getBoundingClientRect().left;
          return {
            corpo: stile.fontSize,
            interlinea: stile.lineHeight,
            riga: righe.length > 1 ? (r.at(-1)!.top - r[0]!.top) / (righe.length - 1) : 0,
            passo,
            lato: p.getBoundingClientRect().width / interno,
            // Ciò che segue comincia sotto l'ultima riga: l'ingrandimento da solo non sposta nulla.
            sotto: p.getBoundingClientRect().top + (p as HTMLElement).offsetHeight + Number.parseFloat(stile.marginBottom) - r.at(-1)!.bottom,
            numero: getComputedStyle(righe[0]!.firstElementChild!).color,
          };
        }),
      );
      expect(misure.length).toBeGreaterThan(1);
      for (const m of misure) {
        expect({ corpo: m.corpo, interlinea: m.interlinea, numero: m.numero }).toEqual({ corpo: "10px", interlinea: "13px", numero: "rgb(34, 34, 34)" });
        if (m.riga > 0) expect(m.riga).toBeCloseTo((8 * 1.3 * 96) / 72, 1);
        // Il passo di Cascadia Mono a 8 punti, in pixel.
        expect(m.passo).toBeCloseTo((1.6536 * 96) / 25.4, 1);
        expect(m.lato).toBeCloseTo(1, 2);
        expect(Math.abs(m.sotto)).toBeLessThan(0.5);
      }
      const testi = await page.locator("[data-stampa] section svg text").evaluateAll((tt) => tt.map((t) => getComputedStyle(t).textRendering));
      expect(testi.length).toBeGreaterThan(5);
      expect(new Set(testi)).toEqual(new Set(["geometricprecision"]));
    });

    test(`[Stampa a gruppi] su ${s.nome}: l'avviso che compare mentre il motore stampa non prende la misura dell'app nascosta, e poi va dove va ogni avviso`, async ({ page }) => {
      await conIlGuscio(page, { trattieni: ["contenuto:0"] });
      // Per attributo e non per ruolo: l'app nascosta non è fra gli elementi che si cercano per ruolo.
      const avviso = page.locator('[role="status"]', { hasText: it.stampaPreparazione });
      const stileDelPosto = () =>
        avviso.evaluate((a) => {
          const stili: string[] = [];
          for (let e: HTMLElement | null = a as HTMLElement; e; e = e.parentElement) stili.push(e.style.left, e.style.top, e.style.maxWidth);
          return stili.filter((x) => x !== "");
        });
      // Il confronto: lo stesso avviso comparso con l'app sullo schermo.
      await stampa(page, []);
      await expect(avviso).toBeVisible();
      // Su Linux l'avviso c'è prima che il gruppo cominci.
      const gruppoInCorso = () => expect.poll(async () => (await chiamate(page)).at(-1)?.comando).toBe("gruppo");
      await gruppoInCorso();
      const atteso = await avviso.boundingBox();
      await page.evaluate(() => window.__libera__!());
      await expect(page.locator("[data-stampa]")).toHaveCount(0);
      // Il motore che stampa mostra alla pagina i fogli: l'app non ha più una misura.
      await stampa(page, []);
      await gruppoInCorso();
      await page.emulateMedia({ media: "print" });
      await expect(avviso).toHaveCount(1);
      await page.waitForTimeout(300);
      expect((await stileDelPosto()).filter((x) => /(^|[ ,(])0px/.test(x))).toEqual([]);
      await page.emulateMedia({ media: null });
      await expect.poll(() => avviso.boundingBox()).toEqual(atteso);
    });

    test(`[Stampa a gruppi] su ${s.nome}: le righe della tabella dei dati e le intestazioni alte come su Windows, col bordo di un pixel, qualunque carattere abbia il sistema`, async ({ page }) => {
      await conIlGuscio(page, { trattieni: ["contenuto:0", "righe:0"] });
      await stampa(page, [it.stampaDati]);
      await expect.poll(async () => (await chiamate(page)).length).toBe(1);
      await page.emulateMedia({ media: "print" });
      const alte = await page.locator("[data-stampa] section table td").evaluateAll((tt) => tt.map((t) => [getComputedStyle(t).lineHeight, getComputedStyle(t).borderTopWidth].join(" ")));
      expect(alte.length).toBeGreaterThan(5);
      // 17 più il bordo di 1: con mezzo punto di bordo macOS 27 lo disegnava a mezzo pixel (misurato nel PDF).
      expect(new Set(alte)).toEqual(new Set(["17px 1px"]));
      await page.emulateMedia({ media: null });
      await page.evaluate(() => window.__libera__!());
      await expect.poll(async () => { const u = (await chiamate(page)).at(-1); return u?.comando === "gruppo" && u.parte; }).toBe("righe");
      expect(await page.locator("[data-stampa] section").first().locator(":scope > div").evaluateAll((d) => d.map((x) => getComputedStyle(x).lineHeight))).toEqual(["15px", "15px"]);
    });

    for (const fine of ["tardi", "mai"] as const)
      test(`[Stampa a gruppi] su ${s.nome}: se \`afterprint\` arriva ${fine === "tardi" ? "dopo la risposta del guscio, il gruppo dopo lo aspetta" : "mai, la stampa arriva lo stesso al pannello"}`, async ({ page }) => {
        await conIlGuscio(page, { fine });
        await stampa(page, []);
        await expect.poll(async () => (await chiamate(page)).at(-1)?.comando, { timeout: 15_000 }).toBe("pannello");
        await expect(page.locator("[data-stampa]")).toHaveCount(0);
        expect(await stampe(page)).toBe(0);
      });

    test(`[Stampa a gruppi] su ${s.nome}: il bordo della tabella dei dati sta tutto dentro l'area, contata in punti interi; i fogli delle righe, uno per foglio nel PDF`, async ({ page }) => {
      test.setTimeout(90_000);
      await conIlGuscio(page, { trattieni: ["contenuto:0", "righe:0"] });
      await stampa(page, [it.stampaDati]);
      await expect.poll(async () => (await chiamate(page)).length).toBe(1);
      await page.emulateMedia({ media: "print" });
      // Coi bordi uniti metà del bordo esterno sta fuori dal riquadro della tabella. L'area finisce al punto intero: il motore
      // del Mac ritaglia lì (526 punti e non 526,97, misurato nel PDF), e un bordo oltre non si vede.
      const PUNTO = 96 / 72;
      const sporge = await page.locator("[data-stampa] section table").evaluateAll((tt, punto) =>
        tt.map((t) => {
          const area = t.closest("section")!.getBoundingClientRect();
          const r = t.getBoundingClientRect();
          const mezzo = Number.parseFloat(getComputedStyle(t.querySelector("th")!).borderRightWidth) / 2;
          return { mezzo: mezzo > 0, destra: r.right + mezzo > area.left + Math.floor(area.width / punto) * punto + 0.01, sinistra: r.left - mezzo < area.left - 0.01 };
        }), PUNTO,
      );
      expect(sporge.length).toBeGreaterThan(3);
      expect(sporge.filter((x) => !x.mezzo || x.destra || x.sinistra)).toEqual([]);
      await page.emulateMedia({ media: null });
      await page.evaluate(() => window.__libera__!());
      await expect.poll(async () => { const u = (await chiamate(page)).at(-1); return u?.comando === "gruppo" && u.parte; }).toBe("righe");
      if (page.context().browser()?.browserType().name() !== "chromium") return; // `page.pdf` c'è solo in Chromium
      const fogli = await page.locator("[data-stampa] section").count();
      const pdf = leggiPdf(await page.pdf({ format: "A4", margin: { top: "0", right: "0", bottom: "0", left: "0" } }));
      expect(pdf.pagine.map((p) => p.righe.filter((r) => r.includes("pagina ")).length)).toEqual(Array(fogli).fill(1));
    });
  });

test.describe("su Windows", () => {
  test.use({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36" });
  test("[Stampa a gruppi] su Windows stampa il motore, con la pagina intera e nessun comando; il codice col carattere dell'app, e una riga piena con ↵ in fondo resta nel suo lato", async ({ page }) => {
    await conIlGuscio(page, {});
    await stampa(page, [it.stampaCodice]);
    await expect.poll(() => stampe(page)).toBe(1);
    expect({ comandi: await chiamate(page), larghezze: await page.locator("[data-stampa] section[style*=width]").count(), unVerso: await page.locator("[data-un-verso]").count() }).toEqual({ comandi: [], larghezze: 0, unVerso: 0 });
    // Il passo del codice stampato: 8 punti di Cascadia Mono, 0,5859 em. Il carattere è quello dell'app, già caricato.
    // Il WebKit, che su Windows non c'è, rifà i caratteri della pagina quando arriva lo stile dei fogli: lì si ricarica.
    const rifatto = page.context().browser()?.browserType().name() === "webkit";
    const passo = await page.locator("[data-stampa] pre").first().evaluate(async (p, rifatto) => {
      const c = document.createElement("canvas").getContext("2d")!;
      const famiglia = getComputedStyle(document.documentElement).getPropertyValue("--carattere-codice-stampato");
      c.font = `8pt ${famiglia}`;
      const nostro = [...document.fonts].find((f) => f.family.replaceAll('"', "") === famiglia.split(",")[0]!.trim().replaceAll('"', ""));
      if (rifatto) await nostro?.load();
      return { stato: nostro?.status, mm: (c.measureText("0".repeat(100)).width / 100) * 25.4 / 96, usato: (p as HTMLElement).isConnected };
    }, rifatto);
    expect(passo.stato).toBe("loaded");
    expect(passo.mm).toBeCloseTo(1.6536, 2);
    // La riga più lunga che l'a capo lascia sul foglio verticale (107 colonne), con ↵ in fondo.
    await page.emulateMedia({ media: "print" });
    await page.locator("[data-stampa] pre").first().evaluate((p) => {
      p.firstElementChild!.lastElementChild!.textContent = "0".repeat(106) + "↵";
    });
    const lato = await righeNelLato(page);
    expect({ fuori: lato.fuori, storti: lato.latiStorti }).toEqual({ fuori: 0, storti: 0 });
    if (page.context().browser()?.browserType().name() !== "chromium") return; // `page.pdf` c'è solo in Chromium
    expect((await page.pdf({ preferCSSPageSize: true })).toString("latin1")).toMatch(/\/BaseFont\s*\/[A-Z]{6}\+CascadiaMono-Regular/);
  });
});
