// Ciò che un nome lungo o un avviso può nascondere, nei motori veri.
//
// - L'AVVISO sopra il flowchart non copre nessuna forma disegnata se un angolo della vista è libero: né i blocchi, né
//   «Inizio» e «Fine», né le parti di un ciclo (la sua condizione, il suo passo), né i valori iniziali. Controllo positivo:
//   al suo posto di partenza, in basso al centro, una forma la coprirebbe. Con la guida aperta non finisce sotto la guida.
// - IL NOME DI UN GRUPPO nella tabella di traccia, con la tabella spostata di lato: comincia dopo le colonne ferme e finisce
//   dentro la tabella, coi puntini se non ci sta. Controllo positivo: a ogni misura almeno un gruppo è coperto in parte.
// - I NOMI DI QUARANTA LETTERE: nella vista dei dati ogni colonna resta nel pannello, anche col tipo che è un record dal nome
//   lungo; in «Procedure e funzioni» il «⋯» di ogni riga è in vista, con la tabella più larga della finestra.
// - I GESTI: il doppio clic su «Inizio» o su «Fine» non seleziona il loro testo, e la scheda di una funzione non si seleziona.
// - I NOMI DEI FILE nella finestra «Informazioni» non si spezzano a fine riga.
// - IL FUOCO sulla scheda di una funzione non la sposta.
//
// CHE COSA NON GUARDA: i caratteri del Mac e di Linux; l'avviso mentre si scorre; il tasto destro del WebKit, che seleziona
// una parola (qui si guarda che la scheda non sia selezionabile).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { apriVuota, costruisciFinzione, voceDellAiuto, voceDelMenu } from "./pagina";
import { quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
test.describe.configure({ mode: "parallel" });
test.use({ locale: "it-IT" });

const FILE = "C:\\Utenti\\prova\\prova.algo";
const progetto = (functions: unknown[], records?: unknown[]) => JSON.stringify({ format: "algodesign", schema_version: 2, metadata: { name: "prova" }, ...(records ? { records } : {}), functions });
const leggi = (id: string, target: string) => ({ id, kind: "read", target });
const scrivi = (id: string, testo: string) => ({ id, kind: "write", values: [testo], newline: true });

async function apri(page: Page, testo: string, misura: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(misura);
  await apriVuota(page, { lingua: "it" }, { argomento: FILE, file: { [FILE]: testo } });
  await expect(page.getByRole("status")).toContainText("prova.algo");
  await quiete(page);
}

const LATI = ["primo_lato", "secondo_lato", "terzo_lato"];
const TRIANGOLO = progetto([
  {
    id: "f1",
    kind: "main",
    data: LATI.map((name) => ({ name, type: "integer", role: "input" })),
    body: [...LATI.map((l, i) => leggi("b" + (i + 1), l)), { id: "b4", kind: "if", condition: "primo_lato == secondo_lato", then: [scrivi("b5", '"uguali"')], else: [scrivi("b6", '"diversi"')] }],
    end: { id: "b7" },
  },
]);
const CICLO = readFileSync(fileURLToPath(new URL("../casi/tappa-2/parola-al-contrario.algo", import.meta.url)), "utf8");

test("l'avviso non copre «Inizio», «Fine» né le parti di un ciclo, se un angolo è libero", async ({ page }) => {
  const coperte = () =>
    page.evaluate(() => {
      const a = document.querySelector('output[role="status"]')!.parentElement!.getBoundingClientRect();
      const forme = [...document.querySelectorAll("svg [data-forma]")].map((f) => ({ nome: [f.getAttribute("data-forma"), f.getAttribute("data-fase")].filter(Boolean).join(" "), r: f.getBoundingClientRect() }));
      const sotto = (x: number, y: number) => forme.filter(({ r }) => x < r.right && r.left < x + a.width && y < r.bottom && r.top < y + a.height).map((f) => f.nome);
      let v = document.querySelector("svg [data-forma]") as Element;
      while (!["auto", "scroll"].includes(getComputedStyle(v).overflowY)) v = v.parentElement!;
      const t = v.getBoundingClientRect();
      // Un angolo della vista libero dalle forme, per l'avviso della misura che ha adesso.
      const [sinistra, sopra, destra, fondo] = [t.left + 12, t.top + 12, t.left + v.clientWidth - 12 - a.width, t.top + v.clientHeight - 12 - a.height];
      const liberi = [[sinistra, sopra], [destra, sopra], [sinistra, fondo], [destra, fondo]].filter(([x, y]) => sotto(x!, y!).length === 0).length;
      return { ora: sotto(a.left, a.top), alSuoPosto: sotto(t.left + t.width / 2 - a.width / 2, t.bottom - 8 - a.height), liberi };
    });
  test.setTimeout(120_000);
  const viste: string[] = [];
  let premesse = 0;
  let senzaPosto = 0;
  const misure = [900, 1000, 1100, 1200, 1300].flatMap((width) => [520, 560, 600, 640, 720, 800].map((height) => [width, height] as const));
  for (const [nome, testo] of [["triangolo", TRIANGOLO], ["ciclo", CICLO]] as const) {
    await apri(page, testo, { width: 1093, height: 614 });
    // Un avviso che resta: «Pausa qui» senza un blocco scelto.
    await page.keyboard.press("F9");
    await expect(page.getByRole("status")).not.toContainText("prova.algo");
    for (const [width, height] of misure) {
      await page.setViewportSize({ width, height });
      await quiete(page, 60);
      const c = await coperte();
      if (c.alSuoPosto.length > 0) premesse++;
      if (c.ora.length > 0 && c.liberi === 0) senzaPosto++;
      else if (c.ora.length > 0) viste.push(nome + " a " + width + " × " + height + ": " + c.ora.join(", "));
    }
  }
  console.log("[avviso] misure in cui al suo posto coprirebbe una forma: " + premesse + "; copre una forma e nessun angolo è libero: " + senzaPosto);
  expect(premesse, "PREMESSA: al suo posto coprirebbe una forma").toBeGreaterThan(10);
  expect(viste).toEqual([]);
});

test("con la guida aperta l'avviso non le finisce sotto, se un angolo è libero", async ({ page }) => {
  test.setTimeout(60_000);
  await apri(page, TRIANGOLO, { width: 1300, height: 800 });
  // Un avviso che resta: «Pausa qui» senza un blocco scelto.
  await page.keyboard.press("F9");
  await expect(page.getByRole("status")).not.toContainText("prova.algo");
  await page.keyboard.press("F1");
  await expect(page.locator("[data-finestra-guida]")).toBeVisible();
  const sotto: string[] = [];
  let premesse = 0;
  for (const width of [1100, 1300, 1500, 1700])
    for (const height of [560, 640, 800]) {
      await page.setViewportSize({ width, height });
      await quiete(page, 60);
      const c = await page.evaluate(() => {
        const a = document.querySelector('output[role="status"]')!.parentElement!.getBoundingClientRect();
        const g = document.querySelector("[data-finestra-guida]")!.getBoundingClientRect();
        const ostacoli = [g, ...[...document.querySelectorAll("svg [data-forma]")].map((f) => f.getBoundingClientRect())];
        const libero = (x: number, y: number, da: DOMRect[]) => !da.some((r) => x < r.right && r.left < x + a.width && y < r.bottom && r.top < y + a.height);
        let v = document.querySelector("svg [data-forma]") as Element;
        while (!["auto", "scroll"].includes(getComputedStyle(v).overflowY)) v = v.parentElement!;
        const t = v.getBoundingClientRect();
        const angoli = [t.top + 12, t.top + v.clientHeight - 12 - a.height].flatMap((y) => [t.left + 12, t.left + v.clientWidth - 12 - a.width].map((x) => libero(x, y, ostacoli)));
        // Un angolo libero dalle forme che sta sotto la guida: lì finiva l'avviso.
        const tranello = [t.top + 12, t.top + v.clientHeight - 12 - a.height].some((y) => libero(t.left + v.clientWidth - 12 - a.width, y, ostacoli.slice(1)) && !libero(t.left + v.clientWidth - 12 - a.width, y, [g]));
        return { coperto: !libero(a.left, a.top, [g]), unPosto: angoli.includes(true), tranello };
      });
      if (c.tranello && c.unPosto) premesse++;
      if (c.coperto && c.unPosto) sotto.push(width + " × " + height);
    }
  expect(premesse, "PREMESSA: un angolo sotto la guida è libero dalle forme").toBeGreaterThan(0);
  expect(sotto).toEqual([]);
});

const QUADRATI = progetto([
  { id: "f1", kind: "main", data: [{ name: "n", type: "integer", initial: "3" }, { name: "q", type: "integer" }], body: [{ id: "b1", kind: "assignment", target: "q", value: "quadrato(n)" }, { id: "b2", kind: "assignment", target: "q", value: "raddoppio(q)" }], end: { id: "b3" } },
  { id: "f2", kind: "function", name: "quadrato", return_type: "integer", data: [{ name: "k", type: "integer", parameter: "value" }, { name: "r", type: "integer" }], body: [{ id: "b4", kind: "assignment", target: "r", value: "k * k" }], end: { id: "b5", return_value: "r" } },
  { id: "f3", kind: "function", name: "raddoppio", return_type: "integer", data: [{ name: "x", type: "integer", parameter: "value" }], body: [], end: { id: "b6", return_value: "x * 2" } },
]);

test("il nome di un gruppo della tabella di traccia sta nella parte del gruppo che si vede", async ({ page }) => {
  test.setTimeout(120_000);
  for (const misura of [{ width: 1920, height: 1000 }, { width: 1366, height: 768 }, { width: 1093, height: 614 }]) {
    await apri(page, QUADRATI, misura);
    const tagliati = new Set<string>();
    let coperti = 0;
    const larghezze = new Set<string>();
    for (let i = 0; i < 11; i++) {
      await page.keyboard.press("F11");
      await quiete(page, 60);
      const gruppi = await page.evaluate(() => {
        const t = document.querySelector("table[data-traccia]");
        if (!t) return [];
        const c = t.parentElement!;
        const ferme = Math.max(...[...t.querySelectorAll("thead th")].filter((x) => getComputedStyle(x).position === "sticky" && getComputedStyle(x).left !== "auto").map((x) => x.getBoundingClientRect().right));
        const fine = c.getBoundingClientRect().left + c.clientWidth;
        return [...t.querySelectorAll("button[data-gruppo-di]")].map((b) => {
          const r = b.getBoundingClientRect();
          // Il testo disegnato: l'elemento che lo taglia coi puntini, o il testo intero se nessuno lo taglia.
          const n = b.querySelector("[data-nome-del-gruppo]");
          const intero = document.createRange();
          intero.selectNodeContents(b);
          const d = n ? n.getBoundingClientRect() : intero.getBoundingClientRect();
          return { nome: b.textContent!, vista: Math.min(r.right, fine) - Math.max(r.left, ferme), coperto: r.left < ferme - 1 || r.right > fine + 1, dentro: d.left >= ferme - 1 && d.right <= fine + 1, colonna: Math.round(r.width) };
        });
      });
      // Una fetta più stretta del segno non può dire niente.
      const inVista = gruppi.filter((g) => g.vista > 24);
      coperti += inVista.filter((g) => g.coperto).length;
      for (const g of inVista) if (!g.dentro) tagliati.add(g.nome);
      for (const g of gruppi) larghezze.add(g.nome + " " + g.colonna);
    }
    console.log("[gruppi] a " + misura.width + ": in parte coperti " + coperti + ", larghezze " + JSON.stringify([...larghezze]));
    expect(coperti, "PREMESSA: a " + misura.width + " nessun gruppo è coperto in parte").toBeGreaterThan(0);
    expect([...tagliati], "a " + misura.width).toEqual([]);
  }
});

const LUNGHI = progetto(
  [
    {
      id: "f1",
      kind: "main",
      data: [
        { name: "mediaponderatadellevalutazionitrimestral", type: "real", role: "output" },
        { name: "numero_di_alunni_con_la_media_sufficient", type: "integer", role: "input" },
        { name: "alunno", type: "record", record: "schedadellostudentedellaclasseterzaconvo" },
      ],
      body: [scrivi("b1", "supera(numero_di_alunni_con_la_media_sufficient, 6, 10)")],
      end: { id: "b2" },
    },
    {
      id: "f2",
      kind: "function",
      name: "supera",
      return_type: "boolean",
      data: ["valutazionedellaprovascrittadimatematica", "soglia_minima_per_essere_promossi_a_fine", "punteggiomassimodellaprovascrittadimatem"].map((name) => ({ name, type: "integer", parameter: "value" })),
      body: [],
      end: { id: "b3", return_value: "true" },
    },
  ],
  [{ name: "schedadellostudentedellaclasseterzaconvo", fields: [{ name: "cognomeenomedellostudentedellaclasseterz", type: "integer" }] }],
);

test("coi nomi di quaranta lettere le colonne dei dati restano nel pannello e il «⋯» di una funzione è in vista", async ({ page }) => {
  for (const misura of [{ width: 1093, height: 614 }, { width: 1366, height: 768 }]) {
    await apri(page, LUNGHI, misura);
    const dati = await page.evaluate(() => {
      const t = document.querySelector("tr[data-dato]")!.closest("table")!;
      let p: HTMLElement = t.parentElement!;
      while (!["auto", "scroll"].includes(getComputedStyle(p).overflowY)) p = p.parentElement!;
      // Le parole corte restano intere, su una riga sola.
      const righeDi = (c: HTMLElement) => {
        const r = document.createRange();
        r.selectNodeContents(c);
        return r.getClientRects().length;
      };
      const spezzate = [...t.querySelectorAll<HTMLElement>("tr[data-dato] > td")].filter((c) => /^(intero|reale|variabile)$/.test(c.textContent!) && righeDi(c) > 1).map((c) => c.textContent!);
      // Accanto a un nome su più righe, il tipo sta all'altezza della prima: la prima riga di testo delle due celle (il testo
      // vero: il riquadro del nome, nel WebKit di Linux, comincia 5 pixel più in alto delle sue lettere).
      const prima = (c: Element) => {
        const testo = document.createTreeWalker(c, NodeFilter.SHOW_TEXT).nextNode()!;
        const r = document.createRange();
        r.selectNodeContents(testo);
        return r.getClientRects()[0]!.top;
      };
      const sfalsate = [...t.querySelectorAll("tr[data-dato]")].map((x) => Math.round(prima(x.children[1]!) - prima(x.children[0]!))).filter((d) => Math.abs(d) > 3);
      return { sfalsate, largo: p.scrollWidth, pannello: p.clientWidth, nomi: t.querySelectorAll("tr[data-dato]").length, spezzate };
    });
    expect(dati.nomi, "PREMESSA: i tre dati").toBe(LUNGHI.split('"role"').length);
    expect.soft(dati.largo, "a " + misura.width + " le colonne escono dal pannello dei dati").toBeLessThanOrEqual(dati.pannello);
    expect.soft(dati.sfalsate, "a " + misura.width + " il tipo non è all'altezza della prima riga del nome").toEqual([]);
    expect.soft(dati.spezzate, "a " + misura.width + " una parola corta spezzata").toEqual([]);
    await (await voceDelMenu(page, it.gestisciFunzioni)).click();
    const puntini = page.getByRole("dialog").locator("[data-comandi-della-riga]");
    await expect(puntini).toBeVisible();
    const f = await puntini.evaluate((b) => {
      const zona = b.closest("table")!.parentElement!;
      const [r, z] = [b.getBoundingClientRect(), zona.getBoundingClientRect()];
      const sotto = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { scorre: zona.scrollWidth - zona.clientWidth, inVista: r.left >= z.left && r.right <= z.left + zona.clientWidth + 1 && (sotto === b || b.contains(sotto)) };
    });
    expect(f.scorre, "PREMESSA: a " + misura.width + " la tabella è più larga della finestra").toBeGreaterThan(20);
    expect.soft(f.inVista, "a " + misura.width + " il «⋯» esce a destra").toBe(true);
    await page.keyboard.press("Escape");
  }
});

test("in «Informazioni» il nome di un file sta su una riga sola", async ({ page }) => {
  await apri(page, TRIANGOLO, { width: 1093, height: 614 });
  await (await voceDellAiuto(page, it.informazioni)).click();
  const finestra = page.getByRole("dialog", { name: it.informazioniTitolo, exact: true });
  await expect(finestra).toBeVisible();
  // Le righe che il nome occupa, dal testo disegnato.
  const righe = (nome: string) =>
    finestra.evaluate((f, cercato) => {
      const testi = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
      for (let n = testi.nextNode(); n; n = testi.nextNode()) {
        const i = n.textContent!.indexOf(cercato);
        if (i < 0) continue;
        const r = document.createRange();
        r.setStart(n, i);
        r.setEnd(n, i + cercato.length);
        return new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size;
      }
      return 0;
    }, nome);
  expect(await righe("LICENZE-DI-TERZE-PARTI.txt")).toBe(1);
  expect(await righe("LICENSE-DOCS")).toBe(1);
});

test("il doppio clic su «Inizio», su «Fine» e sui titoli della tabella di traccia non seleziona il testo; la scheda di una funzione non si seleziona, e col fuoco non si sposta", async ({ page }) => {
  await apri(page, LUNGHI, { width: 1366, height: 768 });
  const selezione = () => page.evaluate(() => getSelection()!.toString());
  const doppio = async (quale: string) => {
    const r = (await page.locator(quale).first().boundingBox())!;
    await page.mouse.dblclick(r.x + r.width / 2, r.y + r.height / 2);
    return selezione();
  };
  // Controllo positivo: la frase sopra i dati si seleziona, e la stessa lettura lo vede. Il clic sta sulla prima parola: a metà
  // del paragrafo, coi caratteri di Linux, la seconda riga è già finita e non c'è testo.
  const parola = await page.locator('[role="tabpanel"] p').first().evaluate((p) => {
    const r = document.createRange();
    r.selectNodeContents(p);
    const q = r.getClientRects()[0]!;
    return { x: q.left + 12, y: q.top + q.height / 2 };
  });
  await page.mouse.dblclick(parola.x, parola.y);
  expect(await selezione(), "PREMESSA: un testo qualunque si seleziona").not.toBe("");
  await page.evaluate(() => getSelection()!.removeAllRanges());
  expect.soft(await doppio('svg [data-forma="inizio"]')).toBe("");
  expect.soft(await doppio('svg [data-forma="fine"]')).toBe("");
  // I titoli della tabella di traccia: «Regola», e il nome del gruppo di colonne.
  await page.keyboard.press("F10");
  const titoli = page.locator("table:has(tr[data-prossima]) thead th");
  await expect(titoli.first()).toBeVisible();
  expect.soft(await titoli.evaluateAll((t) => t.filter((e) => getComputedStyle(e).userSelect !== "none").map((e) => e.textContent)), "titoli che si selezionano").toEqual([]);
  expect(await titoli.count(), "PREMESSA: i titoli ci sono").toBeGreaterThan(3);
  await page.keyboard.press("Shift+F5");
  await page.locator("[data-elenco-funzioni]").click();
  await page.locator('[data-voce-funzione="f2"]').click();
  const scheda = page.locator('[data-scheda="f2"]');
  await expect(scheda).toHaveAttribute("aria-selected", "true");
  expect.soft(await scheda.evaluate((e) => getComputedStyle(e).userSelect || getComputedStyle(e).webkitUserSelect), "la scheda si seleziona").toBe("none");
  const chiudi = page.locator('[data-chiudi-scheda="f2"]');
  await page.locator('[data-scheda="f1"]').click();
  await scheda.click();
  const senza = (await chiudi.boundingBox())!.x;
  await page.locator('[data-scheda="f1"]').click();
  await page.keyboard.press("ArrowRight");
  expect(await scheda.evaluate((e) => e === document.activeElement && e.matches(":focus-visible")), "PREMESSA: il fuoco da tastiera è sulla scheda").toBe(true);
  expect.soft((await chiudi.boundingBox())!.x - senza, "col fuoco la × si sposta").toBe(0);
});
