// Sul portatile della scuola (1093 × 614) chi scrive un nome che non va bene legge l'errore intero e raggiunge i comandi
// senza scorrere, nei due modi della vista dei dati.
//
// - NELLA SCHEDA: all'apertura e con un errore, il campo in cui si scrive, gli errori e i comandi stanno dentro il pannello;
//   su poche righe, su molte (una in mezzo e l'ultima), e con la scheda più alta del pannello (un vettore di stringhe con le
//   altre opzioni aperte), dove il piede resta fermo in fondo. La scheda che ci sta si vede tutta, coi suoi campi. Scrivendo e cancellando la riga non salta. Lo stesso per la
//   scheda di un record con molti campi.
// - LA SCHEDA DI UN TEST con un output atteso lungo: i comandi e un errore in vista, all'apertura e con una voce in più.
// - COL TAB, campo per campo, quello col fuoco non resta mai sotto il piede.
// - NELLE CELLE: l'errore va a capo dentro il pannello e si vede con tre righe e con dodici, anche scorsa la vista di lato; la
//   riga in cui si scrive non gli resta sotto.
// - Il contorno della riga scelta non copre la prima lettera del nome (dati e record).
// - Al 200% dell'interfaccia il piede non è fermo, e la scheda scorre fino ai comandi.
// Il controllo positivo: la stessa lettura, col pannello riportato in cima e il piede sciolto, trova i comandi fuori.
//
// CHE COSA NON GUARDA: altre misure della finestra; il carattere del Mac (`dati.e2e.ts` prova i nomi con caratteri più larghi).

import { expect, test, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { aggiungiStile, apriVuota, costruisciFinzione } from "./pagina";
import { quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
// Con le barre di scorrimento, che tolgono spazio al pannello come nell'eseguibile.
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT", launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

const FILE = "C:/triangolo.algo";
const reale = (name: string) => ({ name, type: "real", role: "input" });
const progetto = (data: unknown[], records?: unknown[]) =>
  JSON.stringify({
    format: "algodesign",
    schema_version: 2,
    metadata: { name: "triangolo" },
    ...(records ? { records } : {}),
    functions: [{ id: "f1", kind: "main", data, body: [], end: { id: "e" } }],
  });
const TRE = progetto(["misura_a", "misura_b", "misura_c"].map(reale));
const DODICI = progetto(Array.from({ length: 12 }, (_, i) => reale(`misura_${i + 1}`)));
const VETTORE = progetto([reale("misura_a"), { name: "voti", type: "string", max_length: 20, size: 5 }, reale("misura_c")]);
const RECORD = progetto([reale("x")], ["uno", "due"].map((name) => ({ name, fields: Array.from({ length: 10 }, (_, i) => ({ name: `campo_${i + 1}`, type: "integer" })) })));

async function comincia(page: Page, modo: "scheda" | "celle", file: string): Promise<void> {
  await apriVuota(page, { lingua: "it", modoDeiDati: modo }, { argomento: FILE, file: { [FILE]: file } });
  await expect(page.getByRole("status")).toContainText("triangolo.algo");
  await quiete(page);
}

/** Che cosa, fra il campo col fuoco, gli errori e i comandi della scheda, esce dal pannello o sta sotto un'altra parte. */
const fuori = (page: Page) =>
  page.evaluate(() => {
    const pannello = document.querySelector('section[class*="pannello"]') as HTMLElement;
    const q = pannello.getBoundingClientRect();
    const [sopra, sotto, sinistra, destra] = [q.top, q.top + pannello.clientHeight, q.left, q.left + pannello.clientWidth];
    const scheda = pannello.querySelector("form");
    const pezzi: [string, Element][] = [
      ["il campo", document.activeElement!],
      ...[...pannello.querySelectorAll('ul[class*="segnalazioni"] li')].map((e): [string, Element] => ["un errore", e]),
      ...[...(scheda?.querySelectorAll("[data-piede-della-scheda] > div button") ?? [])].map((e): [string, Element] => [`«${e.textContent}»`, e]),
    ];
    const difetti: string[] = [];
    for (const [nome, e] of pezzi) {
      const r = e.getBoundingClientRect();
      if (r.top < sopra - 1 || r.bottom > sotto + 1) difetti.push(`${nome} fuori in verticale (${Math.round(r.top - sopra)}, ${Math.round(sotto - r.bottom)})`);
      else if (r.left < sinistra - 1 || r.right > destra + 1) difetti.push(`${nome} fuori di lato (${Math.round(destra - r.right)})`);
      else {
        const li = document.elementFromPoint(r.left + Math.min(10, r.width / 2), r.top + r.height / 2);
        if (!li || !(e.contains(li) || li.contains(e))) difetti.push(`${nome} coperto da ${li?.tagName ?? "nulla"}`);
      }
    }
    if (pannello.scrollWidth > pannello.clientWidth + 1) difetti.push(`il pannello scorre di lato (${pannello.scrollWidth} su ${pannello.clientWidth})`);
    // La scheda che sta nel pannello si vede tutta: nessun campo sotto il piede.
    const s = scheda?.getBoundingClientRect();
    if (s && s.height + 12 < pannello.clientHeight && s.bottom > sotto + 1) difetti.push(`la scheda ci sta e non si vede tutta (${Math.round(sotto - s.bottom)})`);
    return { difetti, errori: pezzi.filter(([n]) => n === "un errore").length, comandi: pezzi.filter(([n]) => n.startsWith("«")).length, scorso: Math.round(pannello.scrollTop), campo: Math.round(document.activeElement!.getBoundingClientRect().top) };
  });

const apriLaScheda = async (page: Page, quale: string, i: number) => {
  await page.locator(quale).nth(i).locator("th").dblclick();
  await expect(page.getByRole("form")).toHaveCount(1);
  await quiete(page);
};

test("nella scheda, il campo, gli errori e i comandi si vedono senza scorrere, all'apertura e con un nome sbagliato", async ({ page }, info) => {
  const rotture: string[] = [];
  let misure = 0;
  for (const [nome, file, righe, i, sbagliato] of [
    ["tre dati, il secondo", TRE, "tr[data-dato]", 1, "misura_a"],
    ["dodici dati, il terzo", DODICI, "tr[data-dato]", 2, "misura_1"],
    ["dodici dati, l'ultimo", DODICI, "tr[data-dato]", 11, "misura_1"],
    ["un vettore di stringhe, la scheda più alta del pannello", VETTORE, "tr[data-dato]", 1, "misura_a"],
    ["un record con dieci campi", RECORD, "tr[data-record]", 1, "uno"],
  ] as const) {
    await comincia(page, "scheda", file);
    await apriLaScheda(page, righe, i);
    const aperta = await fuori(page);
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type(sbagliato);
    await quiete(page);
    const conErrore = await fuori(page);
    if (aperta.difetti.length > 0) rotture.push(`${nome}, aperta: ${aperta.difetti.join("; ")}`);
    if (conErrore.difetti.length > 0) rotture.push(`${nome}, con l'errore: ${conErrore.difetti.join("; ")}`);
    if (conErrore.errori === 0 || conErrore.comandi < 4) rotture.push(`${nome}: PREMESSA, errori ${conErrore.errori}, comandi ${conErrore.comandi}`);
    // Corretto il nome l'errore sparisce, e la riga in cui si scrive resta dov'era.
    await page.keyboard.type("x");
    await quiete(page);
    const corretto = await fuori(page);
    if (Math.abs(corretto.campo - conErrore.campo) > 1) rotture.push(`${nome}: il campo salta di ${corretto.campo - conErrore.campo} pixel quando l'errore sparisce`);
    misure += 3;
    console.log(`[${info.project.name}] ${nome}: aperta ${JSON.stringify(aperta)}, con l'errore ${JSON.stringify(conErrore)}`);
  }
  expect(misure).toBe(15);
  expect(rotture).toEqual([]);
  // Il controllo positivo: senza il piede fermo e col pannello in cima, com'era, la stessa lettura trova i comandi fuori.
  await comincia(page, "scheda", VETTORE);
  await apriLaScheda(page, "tr[data-dato]", 1);
  await aggiungiStile(page, "[data-piede-della-scheda] { position: static !important; }");
  await page.evaluate(() => (document.querySelector<HTMLElement>('section[class*="pannello"]')!.scrollTop = 0));
  expect((await fuori(page)).difetti.join(), "il rilevatore non si accende").toContain(it.conferma);
});

test("nella scheda di un test con un output atteso lungo i comandi si vedono senza scorrere, all'apertura e con un errore", async ({ page }, info) => {
  const file = JSON.parse(TRE);
  file.test_cases = [{ name: "uno", inputs: [], expected: { output: "a\n" } }, { name: "lungo", inputs: ["misura_a", "misura_b", "misura_c"].map((data) => ({ data, text: "1" })), expected: { output: Array.from({ length: 14 }, (_, i) => `riga ${i + 1}\n`).join("") } }];
  await comincia(page, "scheda", JSON.stringify(file));
  await page.getByRole("tab", { name: /^Test/ }).click();
  await page.locator("tr[data-caso]").nth(1).locator("[data-nome-caso]").dblclick();
  await expect(page.getByRole("form")).toHaveCount(1);
  await quiete(page);
  const aperta = await fuori(page);
  expect(aperta.comandi, "PREMESSA: i comandi della scheda").toBe(["conferma", "annulla", "elimina"].length);
  expect(aperta.difetti).toEqual([]);
  const cima = await page.locator("[data-titolo-della-scheda]").evaluate((t) => t.getBoundingClientRect().top - document.querySelector('section[class*="pannello"]')!.getBoundingClientRect().top);
  expect(cima, "il titolo della scheda, in cima, resta in vista").toBeGreaterThanOrEqual(0);
  // Un nome già di un altro test: l'errore compare sopra i comandi.
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("uno");
  await quiete(page);
  const conErrore = await fuori(page);
  console.log(`[${info.project.name}] test: aperta ${JSON.stringify(aperta)}, con l'errore ${JSON.stringify(conErrore)}`);
  expect(conErrore.errori, "PREMESSA: un errore").toBeGreaterThan(0);
  expect(conErrore.difetti).toEqual([]);
  // Il controllo positivo: col piede sciolto e il pannello in cima, com'era, i comandi sono fuori.
  await aggiungiStile(page, "[data-piede-della-scheda] { position: static !important; }");
  await page.evaluate(() => (document.querySelector<HTMLElement>('section[class*="pannello"]')!.scrollTop = 0));
  expect((await fuori(page)).comandi && (await fuori(page)).difetti.length, "il rilevatore non si accende").toBeGreaterThan(0);
});

test("col Tab, nella scheda più alta del pannello, il campo col fuoco non resta sotto il piede", async ({ page }) => {
  await comincia(page, "scheda", VETTORE);
  await apriLaScheda(page, "tr[data-dato]", 1);
  const visti: string[] = [];
  const rotture: string[] = [];
  for (let k = 0; k < 12; k++) {
    const qui = await page.evaluate(() => {
      const a = document.activeElement!;
      const piede = document.querySelector("[data-piede-della-scheda]");
      return { dentro: a.closest("form") !== null, nelPiede: piede?.contains(a) ?? false, nome: a.getAttribute("aria-label") ?? a.textContent ?? "", sotto: a.getBoundingClientRect().bottom - (piede?.getBoundingClientRect().top ?? 0) };
    });
    if (!qui.dentro || qui.nelPiede) break;
    visti.push(qui.nome);
    if (qui.sotto > 1) rotture.push(`${qui.nome}: ${Math.round(qui.sotto)} pixel sotto il piede`);
    await page.keyboard.press("Tab");
    await quiete(page);
  }
  expect(visti.length, `campi visitati: ${visti.join(", ")}`).toBeGreaterThanOrEqual(8);
  expect(rotture).toEqual([]);
});

test("nelle celle l'errore si legge intero dentro il pannello, anche con dodici righe e con la vista scorsa di lato, e non copre la riga", async ({ page }, info) => {
  const rotture: string[] = [];
  for (const [nome, file, i, sbagliato] of [
    ["tre dati, il secondo", TRE, 1, "misura_a"],
    ["dodici dati, il terzo", DODICI, 2, "misura_1"],
    ["dodici dati, l'ultimo", DODICI, 11, "misura_1"],
  ] as const) {
    await comincia(page, "celle", file);
    const riga = page.locator("tr[data-dato]").nth(i);
    await riga.locator("th input").click();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type(sbagliato);
    await quiete(page);
    const a = await fuori(page);
    console.log(`[${info.project.name}] celle, ${nome}: ${JSON.stringify(a)}`);
    if (a.errori === 0) rotture.push(`${nome}: PREMESSA, nessun errore`);
    if (a.difetti.length > 0) rotture.push(`${nome}: ${a.difetti.join("; ")}`);
    // La vista scorsa di lato fino in fondo (il valore iniziale, il ruolo): l'errore resta dov'è.
    const scorsa = await riga.evaluate((r) => {
      let v = r.parentElement!;
      while (v.scrollWidth <= v.clientWidth || getComputedStyle(v).overflowX === "visible") v = v.parentElement!;
      v.scrollLeft = v.scrollWidth;
      return v.scrollLeft;
    });
    expect(scorsa, "PREMESSA: la vista scorre di lato").toBeGreaterThan(0);
    await quiete(page);
    const b = (await fuori(page)).difetti.filter((d) => d.startsWith("un errore"));
    if (b.length > 0) rotture.push(`${nome}, scorsa di lato: ${b.join("; ")}`);
  }
  expect(rotture).toEqual([]);
});

test("il contorno della riga scelta non copre la prima lettera del nome, né di un dato né di un record", async ({ page }) => {
  await comincia(page, "scheda", RECORD);
  for (const righe of ["tr[data-dato]", "tr[data-record]"]) {
    const riga = page.locator(righe).first();
    await riga.focus();
    const m = await riga.evaluate((r) => {
      const testi = document.createTreeWalker(r.querySelector("th")!, NodeFilter.SHOW_TEXT);
      const t = document.createRange();
      t.selectNodeContents(testi.nextNode()!);
      const s = getComputedStyle(r);
      return { testo: t.getBoundingClientRect().left - r.getBoundingClientRect().left, contorno: s.outlineStyle === "none" ? 0 : parseFloat(s.outlineWidth) };
    });
    expect(m.contorno, `PREMESSA: ${righe} col contorno`).toBeGreaterThan(0);
    expect(m.testo, `${righe}: il nome comincia sotto il contorno`).toBeGreaterThanOrEqual(m.contorno);
  }
});

test("al 200% dell'interfaccia il piede non è fermo e non copre i campi; i comandi si raggiungono scorrendo", async ({ page }) => {
  await page.setViewportSize({ width: Math.floor(1093 / 2), height: Math.floor(614 / 2) });
  await comincia(page, "scheda", TRE);
  await apriLaScheda(page, "tr[data-dato]", 1);
  // Di lato no: a quella misura la tabella dei dati è più larga del pannello, e la scheda con lei.
  expect((await fuori(page)).difetti.filter((d) => d.startsWith("il campo") && !d.includes("di lato"))).toEqual([]);
  expect(await page.locator("[data-piede-della-scheda]").evaluate((p) => getComputedStyle(p).position)).toBe("static");
  await page.getByRole("form").getByRole("button", { name: it.conferma, exact: true }).click();
  await expect(page.getByRole("form")).toHaveCount(0);
});
