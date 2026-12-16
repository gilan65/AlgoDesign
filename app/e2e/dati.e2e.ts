// La vista dei dati nei motori veri (Chromium e WebKit, server di sviluppo e anteprima del build).
//
// La vista mostra il modello: ogni tabella, trovata per ruolo e nome, si appaia ai dati del modello PER
// ELEMENTO e nei due versi (righe senza dato, dati senza riga), attributo per attributo, col conteggio
// accanto. Sui casi della tappa 1 del corpus e su un progetto scritto qui con ogni forma di dato (il corpus
// non ha né costanti né costanti comuni), in italiano e in inglese. Nelle colonne tipo, natura e ruolo
// dell'italiano nessuna parola inglese del file. Controlli positivi: una riga tolta dalla vista, e un tipo
// riscritto con la parola del file, fanno rosso.
//
// L'a capo dei nomi (l'ultima prova del file), sullo scheduler del corpus con un nome lungo senza spazi aggiunto: il nome
// di un dato sta su una riga e cedono le altre colonne, anche fra i parametri; il nome lungo va a capo dentro la sua
// colonna e la vista non scorre di lato; dove la tabella intera ci sta su una riga, nessuna cella va a capo. Col carattere
// del sistema e con tre più larghi imposti alla pagina: Arial (largo su «SUFFICIENZA» come quello del Mac: 92,6 pixel
// contro i 92,5 letti sulla fotografia di Safari), Tahoma e Verdana (largo come il DejaVu Sans di Linux). Con quest'ultimo
// il nome resta su una riga ma la tabella, coi nomi aggiunti, è più larga del pannello e scorre: si stampa, non si giudica.
//
// Un nome lungo col trattino basso, coi dati di un triangolo: nel pannello allargato sta su una riga; in quello di partenza,
// se va a capo, si spezza dopo un trattino basso.
//
// CHE COSA NON GUARDA:
// - nell'appaiamento, i dati delle funzioni che non sono il programma principale, e i parametri (tappa 3): l'a capo
//   dei nomi li guarda, senza appaiarli;
// - l'a capo dei nomi con la scheda aperta sotto la riga;
// - la disposizione delle due viste (la guarda `finestra.e2e.ts`) né il contrasto della tabella, che usa
//   i colori del testo dell'interfaccia;
// - come un lettore di schermo vero legge la tabella: qui il nome accessibile delle celle col trattino.

import { expect, test, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { apri as apriProgetto } from "../core/progetto/formato";
import type { Dato, Funzione } from "../core/progetto/modello";
import { tipi } from "../core/progetto/modello";
import { en } from "../i18n/en";
import { it, type Dizionario } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { misuraIlCorpus } from "../strumenti/corpus";
import { rigaDelDato, type RigaDelDato } from "../ui/dati/righe";
import { testiDelDisegno } from "../ui/disegno/testi";
import { aggiungiStile, apri, apriEsempio, apriVuota, costruisciFinzione, scegliLingua } from "./pagina";

test.beforeAll(costruisciFinzione);

// ------------------------------------------------------------------------------------- gli ingressi

interface ProgettoDiProva {
  nome: string;
  funzione: Funzione;
  costantiComuni: readonly Dato[];
}

/** Apre un file come lo apre l'app: un progetto che il lettore rifiuta non è una prova. */
function daFile(nome: string, testo: string): ProgettoDiProva {
  const esito = apriProgetto(testo);
  if (!esito.ok) throw new Error(`${nome} non si apre`);
  return { nome, funzione: esito.progetto.functions[0]!, costantiComuni: esito.progetto.shared_constants ?? [] };
}

const cartellaCasi = fileURLToPath(new URL("../casi/tappa-1", import.meta.url));
const corpus = readdirSync(cartellaCasi)
  .filter((f) => f.endsWith(".algo"))
  .map((f) => daFile(f.slice(0, -".algo".length), readFileSync(join(cartellaCasi, f), "utf8")));

const ogniForma = daFile(
  "dati-di-ogni-forma",
  JSON.stringify({
    format: "algodesign",
    schema_version: 2,
    metadata: { name: "dati-di-ogni-forma" },
    shared_constants: [
      { name: "MASSIMO", type: "integer", constant: true, initial: "30" },
      { name: "SALUTO", type: "string", constant: true, initial: '"Buongiorno"' },
    ],
    functions: [
      {
        id: "f1",
        kind: "main",
        data: [
          { name: "voti", type: "integer", size: 5, initial: { each: "0" }, role: "input" },
          { name: "pesi", type: "real", size: 3, constant: true, initial: ["1.0", "2.0", "0.5"] },
          { name: "iniziale", type: "character", role: "input_output" },
          { name: "nome", type: "string", max_length: 20, role: "input" },
          { name: "trovato", type: "boolean", initial: "false", role: "output" },
          { name: "minimo", type: "integer", constant: true, initial: "-5" },
        ],
        body: [],
        end: { id: "b1" },
      },
    ],
  }),
);

const progetti = [...corpus, ogniForma];

// ------------------------------------------------------------------------- che cosa si legge dal motore

interface TabellaLetta {
  nome: string;
  righe: { celle: string[]; nessuno: boolean[] }[];
}

/** Ogni tabella della pagina, per ruolo: il nome accessibile e il testo di ogni cella. Una cella col
 * trattino è segnata, e il suo testo è quello che si vede. */
async function leggi(page: Page): Promise<TabellaLetta[]> {
  const tabelle = page.getByRole("table");
  const nomi = await tabelle.evaluateAll((ts) => ts.length);
  const lette: TabellaLetta[] = [];
  for (let i = 0; i < nomi; i++) {
    const t = tabelle.nth(i);
    const nome = (await t.getAttribute("aria-label")) ?? (await t.locator("caption").innerText());
    const righe = await t.locator("tbody tr").evaluateAll((rs) =>
      rs.map((r) => {
        const celle = [...r.children] as HTMLElement[];
        return {
          celle: celle.map((c) => (c.hasAttribute("data-nessuno") ? "" : (c.textContent ?? ""))),
          nessuno: celle.map((c) => c.hasAttribute("data-nessuno")),
        };
      }),
    );
    lette.push({ nome, righe });
  }
  return lette;
}

// --------------------------------------------------------------------------------- l'appaiamento

/** I testi attesi di una riga, nell'ordine delle colonne; un attributo assente è la stringa vuota. */
const attese = (r: RigaDelDato) => [r.nome, r.tipo, r.natura, r.iniziale ?? "", r.ruolo ?? ""];

function appaia(lette: TabellaLetta[], testi: Dizionario) {
  const difetti: string[] = [];
  let [tabelle, dati, righe, appaiati, assenti] = [0, 0, 0, 0, 0];
  const attesi = progetti.flatMap((p) => [
    ...(p.costantiComuni.length > 0 ? [{ nome: `${testi.costantiComuni}: ${p.nome}`, dati: p.costantiComuni }] : []),
    { nome: riempi(testi.datiDelProgetto, { nome: p.nome }), dati: p.funzione.data },
  ]);
  // Tabelle nei due versi.
  for (const t of lette) if (!attesi.some((a) => a.nome === t.nome)) difetti.push(`tabella senza dati nel modello: ${t.nome}`);
  for (const a of attesi) {
    tabelle++;
    const t = lette.find((l) => l.nome === a.nome);
    if (!t) {
      difetti.push(`dati senza tabella: ${a.nome}`);
      continue;
    }
    righe += t.righe.length;
    // Righe nei due versi, per nome; poi attributo per attributo.
    for (const r of t.righe)
      if (!a.dati.some((d) => d.name === r.celle[0])) difetti.push(`${a.nome}: riga senza dato «${r.celle[0]}»`);
    for (const d of a.dati) {
      dati++;
      const trovate = t.righe.filter((r) => r.celle[0] === d.name);
      if (trovate.length !== 1) {
        difetti.push(`${a.nome}: dato «${d.name}» con ${trovate.length} righe`);
        continue;
      }
      appaiati++;
      // Il valore iniziale come lo scrive il nucleo, col modo predefinito del valore ripetuto (l'elenco).
      const voluta = attese(rigaDelDato(d, testi, "elenco", testiDelDisegno(testi === en ? "en" : "it")));
      const vista = trovate[0]!;
      assenti += voluta.filter((v) => v === "").length;
      if (JSON.stringify(vista.celle) !== JSON.stringify(voluta)) difetti.push(`${a.nome}: «${d.name}» mostra ${JSON.stringify(vista.celle)}, il modello ${JSON.stringify(voluta)}`);
      if (JSON.stringify(vista.nessuno) !== JSON.stringify(voluta.map((v) => v === ""))) difetti.push(`${a.nome}: «${d.name}» trattini fuori posto`);
    }
  }
  return { difetti, premesse: { tabelle, lette: lette.length, dati, righe, appaiati, assenti } };
}

/** Nelle colonne tipo, natura e ruolo dell'italiano, le parole inglesi del file. */
const paroleDelFile = new RegExp(`\\b(${[...tipi, "input_output", "constant", "variable", "array"].join("|")})\\b`);
const inglesi = (lette: TabellaLetta[]) =>
  lette.flatMap((t) => t.righe.flatMap((r) => [r.celle[1], r.celle[2], r.celle[4]].filter((c) => c !== undefined && paroleDelFile.test(c)).map((c) => `${t.nome}, ${r.celle[0]}: «${c}»`)));

// ------------------------------------------------------------------------------------- le prove

test("ogni dato del modello ha la sua riga e ogni riga il suo dato, in italiano e in inglese", async ({ page }, info) => {
  // Limite dichiarato: 12 s da sola in WebKit, circa 30 nel collaudo coi quattro progetti in parallelo.
  test.setTimeout(90_000);
  await apri(
    page,
    { lingua: "it" },
    progetti.map((p) => ({ nome: p.nome, funzione: p.funzione, costantiComuni: p.costantiComuni })),
  );
  await expect(page.getByRole("table", { name: riempi(it.datiDelProgetto, { nome: "dati-di-ogni-forma" }), exact: true })).toBeVisible();

  for (const [lingua, testi] of [["it", it], ["en", en]] as const) {
    if (lingua === "en") {
      await scegliLingua(page, "en");
      await expect(page.getByRole("table", { name: riempi(en.datiDelProgetto, { nome: "dati-di-ogni-forma" }), exact: true })).toBeVisible();
    }
    const lette = await leggi(page);
    const { difetti, premesse } = appaia(lette, testi);
    const parole = lingua === "it" ? inglesi(lette) : [];
    console.log(
      `[${info.project.name}] dati ${lingua}: progetti ${progetti.length} (corpus ${corpus.length}), tabelle ${premesse.tabelle} attese e ${premesse.lette} lette, ` +
        `dati ${premesse.dati}, righe ${premesse.righe}, appaiati ${premesse.appaiati}, attributi assenti ${premesse.assenti}; difetti ${difetti.length}` +
        (lingua === "it" ? `; parole del file in italiano ${parole.length}` : ""),
    );
    expect(difetti.slice(0, 10)).toEqual([]);
    expect(parole).toEqual([]);
    // Le premesse: tutte le tabelle, tutti i dati appaiati, le costanti e la tabella delle costanti comuni.
    // I file della tappa 1, misurati dal disco da `strumenti/corpus.ts` (i conteggi confermati del corpus).
    expect(corpus.length).toBe(misuraIlCorpus().file["tappa-1"]!);
    expect(corpus.length).toBeGreaterThan(0);
    expect(premesse.lette).toBe(premesse.tabelle);
    expect(premesse.tabelle).toBe(progetti.length + 1);
    expect(premesse.appaiati).toBe(premesse.dati);
    expect(premesse.righe).toBe(premesse.dati);
    expect(premesse.dati).toBeGreaterThan(progetti.length);
    // Il trattino si legge «nessuno»: tante celle con quel nome quanti gli attributi assenti.
    await expect(page.getByRole("cell", { name: testi.datiNessuno, exact: true })).toHaveCount(premesse.assenti);
  }

  // Controllo positivo 1: una riga tolta dalla vista.
  await page.getByRole("table", { name: riempi(en.datiDelProgetto, { nome: "riferimento-media-voti" }), exact: true }).locator("tbody tr").first().evaluate((r) => r.remove());
  const senzaRiga = appaia(await leggi(page), en);
  console.log(`[${info.project.name}] dati, controllo positivo (una riga tolta): difetti ${senzaRiga.difetti.length}`);
  expect(senzaRiga.difetti.some((d) => d.includes("riferimento-media-voti") && d.includes("«n» con 0 righe"))).toBe(true);

  // Controllo positivo 2: in italiano, un tipo riscritto con la parola del file. La pagina si ricarica
  // (torna in italiano), perché React non ridisegni un albero che la prova ha alterato.
  await page.reload();
  await expect(page.getByRole("table", { name: riempi(it.datiDelProgetto, { nome: "dati-di-ogni-forma" }), exact: true })).toBeVisible();
  const tipo = page.getByRole("table", { name: riempi(it.datiDelProgetto, { nome: "dati-di-ogni-forma" }), exact: true }).locator("tbody tr").first().locator("td").first();
  await tipo.evaluate((c) => (c.textContent = "integer"));
  const riscritti = inglesi(await leggi(page));
  console.log(`[${info.project.name}] dati, controllo positivo (tipo con la parola del file): ${riscritti.length}`);
  expect(riscritti).toEqual([`${riempi(it.datiDelProgetto, { nome: "dati-di-ogni-forma" })}, voti: «integer»`]);
});

test("nella finestra i dati del riferimento si trovano per ruolo e nome accanto al flowchart", async ({ page }) => {
  await apri(page, { lingua: "it" });
  const tabella = page.getByRole("table", { name: riempi(it.datiDelProgetto, { nome: "riferimento-media-voti" }), exact: true });
  await expect(tabella).toBeVisible();
  await expect(tabella.locator("tbody tr")).toHaveCount(8);
  await expect(page.getByRole("group", { name: `${it.flowchart}: riferimento-media-voti`, exact: true })).toBeVisible();
  // Affiancati: la tabella a sinistra della vista del flowchart.
  const [t, f] = [await tabella.boundingBox(), await page.getByRole("region", { name: it.vistaFlowchart, exact: true }).boundingBox()];
  expect(t!.x + t!.width).toBeLessThanOrEqual(f!.x);
  await scegliLingua(page, "en");
  await expect(page.getByRole("table", { name: riempi(en.datiDelProgetto, { nome: "riferimento-media-voti" }), exact: true })).toBeVisible();
});

// ------------------------------------------------------------------------------------- l'a capo dei nomi

/** Lo scheduler del corpus (un record, un vettore di record, cinque procedure coi parametri) con tre dati in più nel
 * programma: «SUFFICIENZA» (il nome della segnalazione), un valore iniziale lungo e un nome lungo senza spazi. */
const NOME_LUNGO = "tempo_medio_di_completamento_dei_processi";
function schedulerConINomi(): string {
  const p = JSON.parse(readFileSync(fileURLToPath(new URL("../casi/tipi/scheduler-dei-processi.algo", import.meta.url)), "utf8"));
  p.functions[0].data.unshift(
    { name: "SUFFICIENZA", type: "integer", constant: true, initial: "6" },
    { name: "insufficienti", type: "integer" },
    { name: "messaggio", type: "string", initial: '"il tempo medio di attesa dei processi"' },
    { name: NOME_LUNGO, type: "integer" },
  );
  return JSON.stringify(p);
}

/** Che cosa va a capo nelle tabelle della vista visibile, e se la tabella intera ci starebbe su una riga. */
async function aCapo(page: Page) {
  return page.evaluate((lungo) => {
    // Le righe di una cella: le cime distinte dei suoi nodi di testo (il segno accanto al nome non conta).
    const righe = (e: Element) => {
      const cime = new Set<number>();
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (!(n.textContent ?? "").trim()) continue;
        const r = document.createRange();
        r.selectNodeContents(n);
        for (const x of r.getClientRects()) cime.add(Math.round(x.top));
      }
      return cime.size;
    };
    const vista = document.querySelector('[class*="vista_"]') as HTMLElement;
    const tabelle = [...vista.querySelectorAll("table")];
    const testo = (e: Element) => (e.textContent ?? "").trim();
    const nomi = tabelle.flatMap((t) => [...t.querySelectorAll('tbody tr[data-dato] th[scope="row"]')]);
    const celle = tabelle.flatMap((t) => [...t.querySelectorAll("tbody tr[data-dato] > *")]);
    // La tabella più larga, con ogni cella su una riga: se ci sta nella vista, nessuna cella deve andare a capo. Per
    // CSSOM sugli elementi, poi rimessi com'erano: un elemento `<style>` aggiunto lo rifiuta la politica dei contenuti
    // dell'anteprima, e la misura sarebbe la larghezza vera.
    const prima = (e: HTMLElement, p: string) => [e, p, e.style.getPropertyValue(p), e.style.getPropertyPriority(p)] as const;
    const toccati = [
      ...tabelle.map((t) => prima(t, "width")),
      ...tabelle.flatMap((t) => [t, ...t.querySelectorAll<HTMLElement>("*")]).map((e) => prima(e, "white-space")),
    ];
    for (const [e, p] of toccati) e.style.setProperty(p, p === "width" ? "max-content" : "nowrap", "important");
    const naturale = Math.max(...tabelle.map((t) => t.getBoundingClientRect().width));
    for (const [e, p, valore, priorita] of toccati) (valore === "" ? e.style.removeProperty(p) : e.style.setProperty(p, valore, priorita));
    // Quanto è largo «SUFFICIENZA» col carattere della pagina, senza tetto.
    const suff = nomi.map((th) => [...th.querySelectorAll<HTMLElement>("span")].findLast((x) => testo(x) === "SUFFICIENZA")).find((x) => x !== undefined);
    let larghezza: number | null = null;
    if (suff) {
      suff.style.setProperty("max-inline-size", "none", "important");
      suff.style.setProperty("white-space", "nowrap", "important");
      larghezza = Math.round(suff.getBoundingClientRect().width * 10) / 10;
      suff.style.removeProperty("max-inline-size");
      suff.style.removeProperty("white-space");
    }
    return {
      larghezza,
      visibile: vista.clientWidth,
      contenuto: vista.scrollWidth,
      naturale: Math.round(naturale),
      nomi: nomi.length,
      nomiACapo: nomi.filter((th) => testo(th) !== lungo && righe(th) > 1).map((th) => `${testo(th)} (${righe(th)} righe)`),
      lungo: nomi.filter((th) => testo(th) === lungo).map(righe),
      celleACapo: celle.filter((c) => righe(c) > 1).map((c) => `${testo(c).slice(0, 24)} (${righe(c)} righe)`),
    };
  }, NOME_LUNGO);
}

test("il nome di un dato sta su una riga e cedono le altre colonne, anche fra i parametri; un nome lungo senza spazi va a capo dentro il pannello", async ({ page }, info) => {
  // 10 s al più nella corsa intera (16/12) col solo carattere del sistema: coi quattro caratteri le viste sono quattro
  // volte tante, e il limite è quattro volte quei 40 s.
  test.setTimeout(180_000);
  const visti: string[] = [];
  const rossi: string[] = [];
  let conPosto = 0;
  const finestre = [[1093, 614], [1280, 800]] as const;
  const pannelli = ["di partenza", "al massimo"] as const;
  const funzioni = JSON.parse(schedulerConINomi()).functions.length;
  const caratteri = ["del sistema", "Arial", "Tahoma", "Verdana"] as const;
  /** Oltre, il carattere è uno di quelli con cui la tabella non può stare nel pannello. */
  const LARGHISSIMO = 100;
  for (const carattere of caratteri)
  for (const [larga, alta] of finestre) {
    await page.setViewportSize({ width: larga, height: alta });
    await apriVuota(page, { lingua: "it" }, { esempi: { "1 scheduler.algo": schedulerConINomi() } });
    await apriEsempio(page, 0);
    await expect(page.getByRole("table", { name: riempi(it.datiDelProgetto, { nome: "Lo scheduler - versione completata" }), exact: true })).toBeVisible();
    if (carattere !== "del sistema") await aggiungiStile(page, `:root { --carattere: "${carattere}", sans-serif !important; }`);
    let larghissimo = false;
    for (const pannello of pannelli) {
      if (pannello === "al massimo") {
        await page.getByRole("separator", { name: it.larghezzaPannello, exact: true }).focus();
        await page.keyboard.press("End");
      }
      // Il programma, poi le procedure dall'elenco delle funzioni.
      await page.locator("[data-elenco-funzioni]").click();
      const procedure = await page.locator("[data-elenco] section button").count();
      await page.keyboard.press("Escape");
      for (let k = 0; k <= procedure; k++) {
        // Il programma dalla sua scheda (la prima della fila), una procedura dall'elenco.
        if (k === 0) await page.locator('[data-scheda="f1"]').click();
        else {
          await page.locator("[data-elenco-funzioni]").click();
          await page.locator("[data-elenco] section button").nth(k - 1).click();
        }
        await page.waitForTimeout(150);
        const m = await aCapo(page);
        if (m.larghezza !== null) larghissimo = m.larghezza > LARGHISSIMO;
        const dove = `carattere ${carattere}${m.larghezza === null ? "" : ` («SUFFICIENZA» ${m.larghezza})`}, ${larga}×${alta}, pannello ${pannello}, ${k === 0 ? "programma" : `procedura ${k}`}`;
        visti.push(`${dove}: vista ${m.visibile}/${m.contenuto}, tabella su una riga ${m.naturale}, nomi ${m.nomi}`);
        if (m.contenuto > m.visibile + 1 && !larghissimo) rossi.push(`${dove}: la vista scorre di lato (${m.contenuto} su ${m.visibile})`);
        if (m.nomiACapo.length > 0) rossi.push(`${dove}: nomi a capo ${m.nomiACapo.join(", ")}`);
        if (m.naturale <= m.visibile) {
          conPosto++;
          if (m.celleACapo.length > 0) rossi.push(`${dove}: c'è posto (${m.naturale} su ${m.visibile}) e vanno a capo ${m.celleACapo.join(", ")}`);
        }
        // Il nome lungo, nel programma alla larghezza di partenza: va a capo (dentro la colonna, la vista non scorre).
        if (k === 0 && pannello === "di partenza" && !(m.lungo.length === 1 && m.lungo[0]! > 1)) rossi.push(`${dove}: il nome lungo non va a capo (${m.lungo.join(", ")})`);
        if (k === 0 && m.lungo.length !== 1) rossi.push(`${dove}: il nome lungo nella vista ${m.lungo.length} volte`);
      }
    }
  }
  console.log(`[${info.project.name}] a capo dei nomi: viste ${visti.length}, con la tabella intera che ci sta ${conPosto}\n  ${visti.join("\n  ")}`);
  console.log(`[${info.project.name}] a capo dei nomi, rossi ${rossi.length}:\n  ${rossi.join("\n  ")}`);
  // Le premesse: il programma e ogni procedura del file, in ogni finestra e a ogni larghezza del pannello; almeno una
  // vista in cui la tabella intera ci sta, perché il ramo «c'è posto» sia provato.
  expect(visti).toHaveLength(caratteri.length * finestre.length * pannelli.length * funzioni);
  expect(funzioni).toBeGreaterThan(1);
  expect(conPosto).toBeGreaterThan(0);
  expect(rossi).toEqual([]);
});

test("un nome lungo usa lo spazio che c'è; dove manca si spezza dopo un trattino basso, mai a metà parola", async ({ page }) => {
  const nomi = ["misura_primo_lato", "misura_secondo_lato", "misura_terzo_lato"];
  const triangolo = JSON.stringify({
    format: "algodesign",
    schema_version: 2,
    metadata: { name: "triangolo" },
    functions: [{ id: "f1", kind: "main", data: nomi.map((name) => ({ name, type: "integer", role: "input" })), body: [], end: { id: "e" } }],
  });
  await page.setViewportSize({ width: 1093, height: 614 });
  const P = "C:/triangolo.algo";
  await apriVuota(page, { lingua: "it" }, { argomento: P, file: { [P]: triangolo } });
  await expect(page.getByRole("status")).toContainText("triangolo.algo");
  /** Le righe in cui ogni nome si legge: i caratteri raggruppati per altezza. */
  const righe = () =>
    page.locator("tr[data-dato] th [class*=nome]").evaluateAll((es) =>
      es.map((e) => {
        const viste: string[] = [];
        let cima = Number.NaN;
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode())
          for (let i = 0; i < n.textContent!.length; i++) {
            const r = document.createRange();
            r.setStart(n, i);
            r.setEnd(n, i + 1);
            const t = Math.round(r.getBoundingClientRect().top);
            if (t !== cima) viste.push("");
            cima = t;
            viste[viste.length - 1] += n.textContent![i]!;
          }
        return viste;
      }),
    );
  const partenza = await righe();
  await page.getByRole("separator", { name: it.larghezzaPannello, exact: true }).focus();
  await page.keyboard.press("End");
  await page.waitForTimeout(150);
  const allargato = await righe();
  console.log(`[nomi lunghi] di partenza ${JSON.stringify(partenza)}; allargato ${JSON.stringify(allargato)}`);
  expect(partenza.map((r) => r.join(""))).toEqual(nomi);
  expect(partenza.flatMap((r) => r.slice(0, -1)).filter((r) => !r.endsWith("_"))).toEqual([]);
  expect(allargato).toEqual(nomi.map((n) => [n]));
});

test("il nome di un record sta su una riga anche con molti campi", async ({ page }) => {
  const campi = Array.from({ length: 5 }, (_, i) => ({ name: `campo_${i + 1}`, type: "integer" }));
  const file = JSON.stringify({
    format: "algodesign",
    schema_version: 2,
    metadata: { name: "misure" },
    records: ["Punto", "Movimento"].map((name) => ({ name, fields: campi })),
    functions: [{ id: "f1", kind: "main", data: [], body: [], end: { id: "e" } }],
  });
  await page.setViewportSize({ width: 1093, height: 614 });
  await apriVuota(page, { lingua: "it" }, { argomento: "C:/misure.algo", file: { "C:/misure.algo": file } });
  await expect(page.locator("tr[data-record]")).toHaveCount(["Punto", "Movimento"].length);
  const righe = () => page.locator("tr[data-record] > th").evaluateAll((ts) => ts.map((t) => {
    // Lettera per lettera: le altezze diverse a cui cominciano.
    const testo = document.createTreeWalker(t, NodeFilter.SHOW_TEXT).nextNode()!;
    const cime = [...testo.textContent!].map((_, i) => {
      const r = document.createRange();
      r.setStart(testo, i);
      r.setEnd(testo, i + 1);
      return Math.round(r.getBoundingClientRect().top);
    });
    return new Set(cime).size;
  }));
  expect((await righe()).filter((n) => n !== 1), "un nome su più righe").toEqual([]);
  // Il controllo positivo: senza il suo posto il nome si spezza, come prima.
  await aggiungiStile(page, "tr[data-record] > th > span { inline-size: auto !important; display: inline !important; }");
  expect(Math.max(...(await righe())), "il rilevatore non si accende").toBeGreaterThan(1);
});

test("nelle celle un nome lungo si legge intero nel suo campo, anche mentre lo si scrive", async ({ page }) => {
  const nomi = ["misura_primo_lato", "misura_secondo_lato", "x"];
  const file = JSON.stringify({
    format: "algodesign",
    schema_version: 2,
    metadata: { name: "triangolo" },
    functions: [{ id: "f1", kind: "main", data: nomi.map((name) => ({ name, type: "integer", role: "input" })), body: [], end: { id: "e" } }],
  });
  await page.setViewportSize({ width: 1093, height: 614 });
  await apriVuota(page, { lingua: "it", modoDeiDati: "celle" }, { argomento: "C:/triangolo.algo", file: { "C:/triangolo.algo": file } });
  await expect(page.getByRole("status")).toContainText("triangolo.algo");
  const tagliati = () => page.locator("tr[data-dato] th input").evaluateAll((cs) => cs.filter((c) => c.scrollWidth > c.clientWidth).map((c) => (c as HTMLInputElement).value));
  expect(await tagliati()).toEqual([]);
  await page.locator("tr[data-dato] th input").last().fill("somma_dei_tre_lati_misurati");
  expect(await tagliati()).toEqual([]);
  // Il controllo positivo: nel campo stretto di prima la stessa misura li trova tagliati.
  await aggiungiStile(page, "tr[data-dato] th input { width: 7.5rem !important; }");
  expect((await tagliati()).length).toBe(nomi.length);
});
