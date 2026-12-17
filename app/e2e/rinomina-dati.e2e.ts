// Un dato rinominato porta sempre con sé le regole, anche passando da un nome sbagliato, e il doppio clic su un'altra riga
// apre quella riga, nei motori veri.
//
// - Tre dati di un flowchart già disegnato (i lati di un triangolo) rinominati a, b, c, nella scheda e nelle celle, con un
//   nome sbagliato di mezzo (già di un altro dato, vuoto, con uno spazio, con un accento, con una cifra davanti), scritto
//   nella riga sbagliata, o scambiato con quello di un altro. I nomi si leggono dalla vista dei dati, le regole dai nomi
//   accessibili dei blocchi, e ogni regola deve dire il nome del suo dato. Controllo positivo: al nome di mezzo la stessa
//   lettura trova le regole che non sono ancora cambiate.
// - Al nome di mezzo la riga di stato dice perché il nome non va bene e quale nome hanno ancora le regole; corretto il nome, la frase non c'è più; con un
//   nome buono, o un dato che nessuna regola usa, non c'è mai.
// - Riuscita la rinomina, una frase dice che le regole sono cambiate; con un dato che nessuna regola usa, no. La frase non copre
//   nessun blocco se un angolo della vista è libero (il triangolo alla misura del portatile della scuola).
// - Il nome di un dato resta incolonnato con gli altri quando ha il segno dell'errore, e nelle celle le altre colonne non si
//   spostano. La vista dice come si modifica un dato, nei due modi, e la scheda di chi sono i campi.
// - Lo stesso coi dati aggiunti nella sessione, e salvando a metà.
// - Il doppio clic vero (due pressioni nello stesso punto) sul nome di un'altra riga con la scheda di una aperta e un testo
//   scritto: un dato, un record, un test. La scheda che si apre è quella della riga premuta, e il testo scritto resta.
//
// CHE COSA NON GUARDA: i parametri, le costanti comuni, i campi dei record e le voci dei test (le stesse operazioni, nel
// nucleo: `core/modifica/nomi.test.ts`); il doppio clic col tocco su uno schermo.

import { expect, test, type Locator, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { apriVuota, costruisciFinzione } from "./pagina";
import { quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);

const FILE = "C:\\Utenti\\prova\\triangolo.algo";
const LATI = ["primo_lato", "secondo_lato", "terzo_lato"] as const;
const scrivi = (id: string, testo: string) => ({ id, kind: "write", values: [testo], newline: true });

/** Il flowchart già disegnato coi tre lati; senza `dati`, le regole ci sono e i dati si aggiungono nella sessione. */
const triangolo = (dati: boolean, maiUsato?: string) =>
  JSON.stringify({
    format: "algodesign",
    schema_version: 2,
    metadata: { name: "triangolo" },
    functions: [
      {
        id: "f1",
        kind: "main",
        data: dati ? [...LATI, ...(maiUsato === undefined ? [] : [maiUsato])].map((name) => ({ name, type: "integer", role: "input" })) : [],
        body: [
          ...LATI.map((target, i) => ({ id: `b${i + 1}`, kind: "read", target })),
          { id: "b4", kind: "if", condition: `${LATI[0]} == ${LATI[1]} and ${LATI[1]} == ${LATI[2]}`, then: [scrivi("b5", '"equilatero"')], else: [scrivi("b6", '"altro"')] },
        ],
        end: { id: "b7" },
      },
    ],
  });

async function comincia(page: Page, modo: "scheda" | "celle", file: string): Promise<void> {
  await apriVuota(page, { lingua: "it", modoDeiDati: modo }, { argomento: FILE, file: { [FILE]: file } });
  await expect(page.getByRole("status")).toContainText("triangolo.algo");
  await quiete(page);
}

const riga = (page: Page, i: number) => page.locator("tr[data-dato]").nth(i);
const nomeNellaCella = (page: Page, i: number) => page.getByRole("textbox", { name: riempi(it.campoDellaRiga, { campo: it.datiNome, n: String(i + 1) }), exact: true });

async function rinomina(page: Page, modo: "scheda" | "celle", i: number, nome: string): Promise<void> {
  if (modo === "celle") await nomeNellaCella(page, i).fill(nome);
  else {
    await riga(page, i).focus();
    await page.keyboard.press("Enter");
    await page.getByRole("form").getByRole("textbox", { name: it.datiNome, exact: true }).fill(nome);
  }
  await page.keyboard.press("Enter");
  if (modo === "scheda") await expect(page.getByRole("form")).toHaveCount(0);
  await quiete(page);
}

/** I nomi dei dati nella vista, e quelli che le tre Letture e la condizione nominano nel flowchart. */
async function leggi(page: Page, modo: "scheda" | "celle"): Promise<{ dati: string[]; letture: string[]; condizione: string[] }> {
  const righe = page.locator("tr[data-dato]");
  const dati = modo === "celle" ? await righe.locator("th input").evaluateAll((cs) => cs.map((c) => (c as HTMLInputElement).value)) : await righe.evaluateAll((rs) => rs.map((r) => r.querySelector("th [class*=nome]")?.textContent ?? ""));
  const parole = async (id: string, quali: RegExp) => [...(await page.locator(`[data-blocco="${id}"]`).getAttribute("aria-label"))!.matchAll(quali)].map((m) => m[1]!);
  const letture: string[] = [];
  for (const id of ["b1", "b2", "b3"]) letture.push((await parole(id, /([\p{L}\d_]+)\P{L}*$/gu)).join());
  return { dati, letture, condizione: [...new Set(await parole("b4", /\b([a-z_]+)\b(?=\s*==|\s+and\b|\W*$)/g))] };
}

/** Le sequenze di nomi (la riga, il nome scritto), e i nomi alla fine. */
const SEQUENZE: Record<string, { passi: readonly (readonly [number, string])[]; fine: readonly string[] }> = {
  "senza sviste": { passi: [[0, "a"], [1, "b"], [2, "c"]], fine: ["a", "b", "c"] },
  "il secondo e il terzo scritti «a»": { passi: [[0, "a"], [1, "a"], [2, "a"], [1, "b"], [2, "c"]], fine: ["a", "b", "c"] },
  "con uno spazio": { passi: [[0, "a"], [1, "lato b"], [1, "b"], [2, "c"]], fine: ["a", "b", "c"] },
  "con un accento": { passi: [[0, "a"], [1, "è"], [1, "b"], [2, "c"]], fine: ["a", "b", "c"] },
  "con una cifra davanti": { passi: [[0, "a"], [1, "2l"], [1, "b"], [2, "c"]], fine: ["a", "b", "c"] },
  "svuotato": { passi: [[0, "a"], [1, ""], [1, "b"], [2, "c"]], fine: ["a", "b", "c"] },
  "«b» scritto prima nella riga sbagliata": { passi: [[0, "b"], [1, "b"], [0, "a"], [2, "c"]], fine: ["a", "b", "c"] },
  "due nomi scambiati": { passi: [[0, "a"], [1, "b"], [2, "c"], [0, "b"], [1, "a"]], fine: ["b", "a", "c"] },
};

for (const modo of ["scheda", "celle"] as const)
  test(`${modo === "scheda" ? "nella scheda" : "nelle celle"}, un dato rinominato passando da un nome sbagliato porta con sé le regole`, async ({ page }, info) => {
    // 17 s al più nella corsa intera (16/12): il limite è sette volte tanto.
    test.setTimeout(120_000);
    const sbagliate: string[] = [];
    /** La frase in fondo: perché il nome non va bene, poi il nome che le regole hanno ancora. */
    const frase = (nome: string, perche = "") => page.getByText(`${perche}${riempi(it.regoleColNomeDiPrima, { nome })}`, { exact: true });
    const qualunqueFrase = page.getByText(/Le regole usano ancora «/);
    for (const [nome, { passi, fine }] of Object.entries(SEQUENZE)) {
      await comincia(page, modo, triangolo(true));
      for (const [i, n] of passi) await rinomina(page, modo, i, n);
      const l = await leggi(page, modo);
      if (JSON.stringify(l) !== JSON.stringify({ dati: fine, letture: fine, condizione: fine })) sbagliate.push(`${nome}: ${JSON.stringify(l)}`);
      if ((await qualunqueFrase.count()) > 0) sbagliate.push(`${nome}: alla fine la frase c'è ancora`);
    }
    // Controllo positivo: fermandosi al nome di mezzo, le regole del secondo dato hanno ancora il nome di prima.
    await comincia(page, modo, triangolo(true));
    await rinomina(page, modo, 0, "a");
    expect(await qualunqueFrase.count(), "la frase c'è con un nome buono").toBe(0);
    await rinomina(page, modo, 0, LATI[0]);
    await rinomina(page, modo, 1, "2l");
    await expect(frase(LATI[1], "Il nome comincia con una cifra. ")).toBeVisible();
    const aMeta = await leggi(page, modo);
    for (const [sbagliato, perche] of [["lato b", "Nel nome c'è uno spazio. "], [LATI[0], `C'è già un altro dato, o una costante comune, che si chiama «${LATI[0]}». `]] as const) {
      await rinomina(page, modo, 1, sbagliato);
      await expect(frase(LATI[1], perche), `«${sbagliato}»: la frase dice perché`).toBeVisible();
    }
    // Un dato che nessuna regola usa, con un nome sbagliato: l'errore sul dato c'è, la frase no.
    await comincia(page, modo, triangolo(true, "avanzo"));
    await rinomina(page, modo, 3, "2l");
    await expect(riga(page, 3)).toHaveAttribute("aria-invalid", "true");
    expect(await qualunqueFrase.count(), "la frase c'è per un dato che nessuna regola usa").toBe(0);
    // Un nome buono che le regole danno ancora a un altro dato: la frase manda a correggere l'altro, non questo.
    await comincia(page, modo, triangolo(true));
    await rinomina(page, modo, 1, "2l");
    await rinomina(page, modo, 0, LATI[1]);
    await expect(page.getByText(riempi(it.regoleInAttesaDiUnAltro, { nome: LATI[0], altro: LATI[1] }), { exact: true })).toBeVisible();
    expect(await frase(LATI[0]).count(), "la frase manda a correggere il dato che ha già il nome buono").toBe(0);
    await rinomina(page, modo, 1, "b");
    expect(await leggi(page, modo)).toEqual({ dati: [LATI[1], "b", LATI[2]], letture: [LATI[1], "b", LATI[2]], condizione: [LATI[1], "b", LATI[2]] });
    expect(await qualunqueFrase.count(), "corretto l'altro, la frase c'è ancora").toBe(0);
    console.log(`[${info.project.name}] rinomina, ${modo}:sequenze ${Object.keys(SEQUENZE).length}, sbagliate ${sbagliate.length}; al nome di mezzo ${JSON.stringify(aMeta)}`);
    expect(sbagliate).toEqual([]);
    expect(aMeta).toEqual({ dati: [LATI[0], "2l", LATI[2]], letture: [...LATI], condizione: [...LATI] });
  });

for (const modo of ["scheda", "celle"] as const)
  test(`${modo === "scheda" ? "nella scheda" : "nelle celle"}: la frase della rinomina riuscita, che non copre i blocchi, e i nomi incolonnati col segno`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1093, height: 614 });
    const rigaDiStato = page.getByRole("region", { name: it.rigaDiStato, exact: true });
    // Con una voce sola (coi reali il confronto dà un avviso) il pulsante della riga di stato la nomina; con più voci, l'elenco.
    await comincia(page, modo, triangolo(true).replaceAll('"integer"', '"real"'));
    await expect(rigaDiStato.getByRole("button", { name: it.statoLeggiAvviso, exact: true })).toBeVisible();
    await comincia(page, modo, triangolo(true, "avanzo"));
    await expect(page.getByText(modo === "scheda" ? it.comeSiModificaLaScheda : it.comeSiModificanoLeCelle, { exact: true })).toBeVisible();
    const fatto = (nome: string) => page.getByText(riempi(it.regoleAggiornate, { nome }), { exact: true });
    /** I blocchi che l'avviso copre, e quelli che coprirebbe al suo posto di prima (in basso, al centro della vista). */
    const coperti = () =>
      page.evaluate(() => {
        const a = document.querySelector('output[role="status"]')!.parentElement!.getBoundingClientRect();
        const blocchi = [...document.querySelectorAll("svg [data-blocco]")].map((b) => ({ id: b.getAttribute("data-blocco"), r: b.getBoundingClientRect() }));
        const sotto = (x: number, y: number) => blocchi.filter(({ r }) => x < r.right && r.left < x + a.width && y < r.bottom && r.top < y + a.height).map((b) => b.id);
        let v = document.querySelector("svg [data-blocco]")!.parentElement as Element;
        while (!["auto", "scroll"].includes(getComputedStyle(v).overflowY)) v = v.parentElement!;
        const t = v.getBoundingClientRect();
        return { ora: sotto(a.left, a.top), prima: sotto(t.left + t.width / 2 - a.width / 2, innerHeight - 44 - a.height), dentro: a.left >= t.left && a.right <= t.right && a.top >= t.top && a.bottom <= t.bottom };
      });
    const colonne = () => page.evaluate(() => [...document.querySelectorAll("tr[data-dato]")].map((r) => {
      const th = r.querySelector("th")!;
      return { nome: Math.round((th.querySelector("input") ?? th.querySelector("[class*=nome]")!).getBoundingClientRect().left), tipo: Math.round(th.nextElementSibling!.getBoundingClientRect().left) };
    }));
    await rinomina(page, modo, 0, "a");
    await expect(fatto("a")).toBeVisible();
    const prima = await colonne();
    await rinomina(page, modo, 1, "a");
    await expect(fatto("a")).toHaveCount(0);
    await expect(riga(page, 1).locator("[data-segno-della-riga]")).toBeVisible();
    await expect(rigaDiStato.getByRole("button", { name: it.statoMostra, exact: true })).toBeVisible();
    const c = await coperti();
    const dopo = await colonne();
    // La finestra più bassa: l'avviso resta dentro la vista, e fuori dai blocchi.
    await page.setViewportSize({ width: 1093, height: 560 });
    await quiete(page);
    const bassa = await coperti();
    expect([bassa.ora, bassa.dentro], "con la finestra più bassa").toEqual([[], true]);
    await page.setViewportSize({ width: 1093, height: 614 });
    await quiete(page);
    console.log(`[${info.project.name}] ${modo}: blocchi coperti ${JSON.stringify(c)}; colonne ${JSON.stringify(prima)} -> ${JSON.stringify(dopo)}`);
    expect(c.ora, "la frase copre un blocco").toEqual([]);
    expect(c.dentro, "la frase esce dalla vista del flowchart").toBe(true);
    expect(c.prima.length, "PREMESSA: al posto di prima ne copriva").toBeGreaterThan(0);
    expect(new Set(dopo.map((r) => r.nome)).size, "i nomi incolonnati").toBe(new Set(["una colonna"]).size);
    if (modo === "scheda") {
      await riga(page, 1).focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("[data-titolo-della-scheda]")).toHaveText(riempi(it.modificaDelDato, { nome: "a" }));
      await page.keyboard.press("Escape");
    }
    await rinomina(page, modo, 1, "b");
    await expect(fatto("b")).toBeVisible();
    // Un dato che nessuna regola usa: nulla da dire.
    await rinomina(page, modo, 3, "resto");
    expect(await fatto("resto").count()).toBe(0);
  });

test("nelle celle il primo segno di un errore non sposta le altre colonne", async ({ page }, info) => {
  await page.setViewportSize({ width: 1093, height: 614 });
  await comincia(page, "celle", triangolo(true));
  const segni = page.locator("tr[data-dato] [data-segno-della-riga]");
  await expect(segni, "PREMESSA: nessun segno, che terrebbe larga la colonna da solo").toHaveCount(0);
  const colonne = () => page.evaluate(() => [...document.querySelectorAll("tr[data-dato] > td:nth-child(2)")].map((c) => Math.round(c.getBoundingClientRect().left * 10) / 10));
  const senza = await colonne();
  // L'ultimo prende il nome più lungo, quello del secondo: i campi sono larghi quanto il nome più lungo, che resta lo stesso.
  await rinomina(page, "celle", 2, LATI[1]);
  await expect(segni).not.toHaveCount(0);
  const col = await colonne();
  console.log(`[${info.project.name}] celle, la colonna del tipo senza segni ${JSON.stringify(senza)} e col segno ${JSON.stringify(col)}`);
  expect(senza).toHaveLength(LATI.length);
  expect(col).toEqual(senza);
});

test("lo stesso coi dati aggiunti nella sessione, e salvando mentre un nome è sbagliato", async ({ page }) => {
  await comincia(page, "scheda", triangolo(false));
  for (const n of LATI) {
    await page.getByRole("button", { name: it.aggiungiDato, exact: true }).click();
    await page.getByRole("form").getByRole("textbox", { name: it.datiNome, exact: true }).fill(n);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("form")).toHaveCount(0);
  }
  await rinomina(page, "scheda", 0, "a");
  await rinomina(page, "scheda", 1, "a");
  await rinomina(page, "scheda", 2, "a");
  await page.keyboard.press("Control+s");
  await quiete(page);
  await rinomina(page, "scheda", 1, "b");
  await rinomina(page, "scheda", 2, "c");
  expect(await leggi(page, "scheda")).toEqual({ dati: ["a", "b", "c"], letture: ["a", "b", "c"], condizione: ["a", "b", "c"] });
});

test("con la scheda di una riga aperta, la pressione sul segno d'errore o sul «⋯» di un'altra riga fa il suo lavoro, e il testo scritto resta", async ({ page }, info) => {
  // Quattro dati, il terzo e il primo con uno spazio nel nome: il segno d'errore sopra e sotto la scheda aperta.
  const progetto = JSON.stringify({
    format: "algodesign",
    schema_version: 2,
    metadata: { name: "triangolo" },
    functions: [{ id: "f1", kind: "main", data: ["lato a", "b", "lato c", "d"].map((name) => ({ name, type: "integer", role: "input" })), body: [], end: { id: "b1" } }],
  });
  /** Una pressione vera al centro del comando, con un tempo fra giù e su: le righe si spostano in mezzo. */
  async function premi(comando: Locator): Promise<boolean> {
    await comando.scrollIntoViewIfNeeded();
    const q = (await comando.boundingBox())!;
    await page.mouse.move(q.x + q.width / 2, q.y + q.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(80);
    const spostato = Math.abs(((await comando.boundingBox())?.y ?? 0) - q.y) > q.height / 2;
    await page.mouse.up();
    await quiete(page);
    return spostato;
  }
  const sbagliate: string[] = [];
  let spostati = 0;
  for (const [aperta, premuta] of [[1, 2], [3, 0], [1, 0]] as const)
    for (const che of ["segno", "puntini"] as const) {
      await comincia(page, "scheda", progetto);
      await riga(page, aperta).focus();
      await page.keyboard.press("Enter");
      await page.getByRole("form").getByRole("textbox", { name: it.datiNome, exact: true }).fill("scritto");
      if (await premi(riga(page, premuta).locator(che === "segno" ? "[data-segno-della-riga]" : "[data-comandi-della-riga]"))) spostati++;
      const segno = await page.locator("[data-riquadro-del-segno]").count();
      const menu = await page.getByRole("menu").evaluateAll((ms) => ms.filter((m) => (m as HTMLElement).checkVisibility()).map((m) => m.getAttribute("aria-label")));
      const nome = await riga(page, aperta).locator("th [class*=nome]").first().textContent();
      const giusto = che === "segno" ? segno === 1 && menu.length === 0 : segno === 0 && menu.length === 1;
      if (!giusto || nome !== "scritto" || (await page.getByRole("form").count()) !== 0) sbagliate.push(`${che} della riga ${premuta}, aperta la ${aperta}: riquadri ${segno}, menu [${menu.join()}], nome «${nome}»`);
    }
  // Lasciata fuori dal comando, la pressione è annullata, come ogni clic.
  await comincia(page, "scheda", progetto);
  await riga(page, 1).focus();
  await page.keyboard.press("Enter");
  const q = (await riga(page, 0).locator("[data-segno-della-riga]").boundingBox())!;
  await page.mouse.move(q.x + q.width / 2, q.y + q.height / 2);
  await page.mouse.down();
  await page.mouse.move(q.x + 300, q.y + 200);
  await page.mouse.up();
  await quiete(page);
  console.log(`[${info.project.name}] pressione su un comando di un'altra riga: spostati ${spostati} su 6, sbagliate ${sbagliate.length}`);
  expect(sbagliate).toEqual([]);
  expect(await page.locator("[data-riquadro-del-segno]").count(), "una pressione lasciata altrove ha aperto il riquadro").toBe(0);
  expect(spostati, "nessun comando si è spostato sotto la pressione: la prova non guarda nulla").toBeGreaterThan(0);
});

test("il doppio clic su un'altra riga, con la scheda di una aperta, apre quella riga: un dato, un record, un test", async ({ page }, info) => {
  // 14 s al più nella corsa intera (16/12).
  test.setTimeout(120_000);
  const progetto = JSON.stringify({
    format: "algodesign",
    schema_version: 2,
    metadata: { name: "triangolo" },
    records: ["uno", "due", "tre"].map((name) => ({ name, fields: [{ name: "n", type: "integer" }] })),
    functions: [{ id: "f1", kind: "main", data: ["x", "y", "z"].map((name) => ({ name, type: "integer", initial: "1" })), body: [scrivi("b1", "x"), scrivi("b2", "y"), scrivi("b3", "z")], end: { id: "b4" } }],
    test_cases: ["t1", "t2", "t3"].map((name) => ({ name, inputs: [], expected: { output: "1\n1\n1\n" } })),
  });
  /** Due pressioni nello stesso punto, quello in cui il testo si vede adesso: `dblclick` di un elemento lo cercherebbe di nuovo. */
  async function doppioClic(testo: Locator): Promise<void> {
    await testo.scrollIntoViewIfNeeded();
    const q = (await testo.boundingBox())!;
    await page.mouse.dblclick(q.x + q.width / 2, q.y + q.height / 2);
    await quiete(page);
  }
  const tabelle = [
    { genere: "dato", righe: "tr[data-dato] th [class*=nome]", nomi: ["x", "y", "z"], titolo: it.modificaDelDato, campo: it.datiNome },
    { genere: "record", righe: "tr[data-record] th", nomi: ["uno", "due", "tre"], titolo: it.modificaDelRecord, campo: it.recordNome },
    { genere: "test", righe: "tr[data-caso] th", nomi: ["t1", "t2", "t3"], titolo: it.modificaDelCaso, campo: it.casoNome },
  ];
  const sbagliate: string[] = [];
  let provate = 0;
  for (const { genere, righe, nomi, titolo, campo } of tabelle)
    for (const [da, a] of [[0, 1], [0, 2], [1, 2], [2, 0]] as const) {
      await comincia(page, "scheda", progetto);
      if (genere === "test") await page.getByRole("tab", { name: /^Test \(\d+\)$/ }).click();
      await doppioClic(page.locator(righe).nth(da));
      await page.getByRole("form").getByRole("textbox", { name: campo, exact: true }).fill("scritto");
      await doppioClic(page.locator(righe).nth(a));
      const aperte = await page.getByRole("form").evaluateAll((fs) => fs.map((f) => f.getAttribute("aria-label")));
      const testi = await page.locator(righe).allTextContents();
      if (aperte.join() !== riempi(titolo, { nome: nomi[a]! }) || !testi[da]!.includes("scritto") || testi.length !== nomi.length) sbagliate.push(`${genere} ${da} → ${a}: aperte [${aperte.join()}], righe [${testi.join()}]`);
      provate++;
    }
  console.log(`[${info.project.name}] doppio clic su un'altra riga: ${provate} provate, sbagliate ${sbagliate.length}`);
  expect(sbagliate).toEqual([]);
});
