// Gli scenari dei compiti «lo guardo in Python o in C e lo copio», «salvo, chiudo, riapro; apro un esempio» e «consegno
// il flowchart al docente», con i rilievi del giro sui test, scritti prima del codice, al portatile del laboratorio
// (1093 × 614) con le preferenze di partenza. Un passo che l'app non ha ferma la prova col marcatore «SCENARIO DI
// CONSEGNA, CODICE E FILE» (il passo e che cosa manca); ogni altro rosso è un errore della prova. I testi dei passi sono
// scritti alla lettera, non presi dal dizionario: un testo cambiato senza la prova la fa rossa. In `String.raw` solo
// ASCII: sotto `bun --bun playwright` le lettere come «» diventano il testo del loro escape.
//
// - Il codice: «Codice» nella barra, «Copia il codice» e «Salva il codice…» coi loro suggerimenti, una riga lunga che
//   scorre di lato senza andare a capo, con la barra orizzontale in vista.
// - I file: il riscontro del salvataggio con la cartella e «Mostra nella cartella»; «Apri recenti» nel menu «Progetto»,
//   che riapre il progetto chiuso in tre gesti; «Esempi…» sotto di lui; nella finestra «Esempi» il «⋯» di una riga al
//   posto di «Elimina», e un solo elemento che scorre, l'elenco.
// - La consegna: «PDF (documento)» in «Esporta il flowchart», un file PDF di una pagina A4; «Stampa» col solo flowchart.
// - I test: il nome, la frase, il riepilogo, l'output atteso nella riga, l'etichetta dei valori, «Elimina il test»
//   staccato, Ctrl+Invio dall'output atteso, «Esegui i selezionati (0)» spento a vista.
// - Gli altri rilievi del giro: «Salva per segnalare un problema…», la frase sui dati di una funzione, «Importa» senza
//   librerie, il segno di un dato sulla riga del suo nome.
//
// CHE COSA NON GUARDA: il tablet e il tocco (WebKit e la WebView2: la prova sul prodotto); la cartella vera aperta dal
// sistema (la finzione registra la richiesta); il PDF disegnato (la prova del suo contenuto è in `ui/`); il tema scuro;
// la lingua inglese (le prove di elenco per nome).
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Finzione } from "./finzione-tauri";
import { apriEsempio, apriVuota, costruisciFinzione, rispondiAllAutore, voceDelMenu, voceDellAiuto } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

const MARCATORE = "SCENARIO DI CONSEGNA, CODICE E FILE";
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

const corpus = (nome: string) => readFileSync(fileURLToPath(new URL(`../casi/${nome}`, import.meta.url)), "utf8");
const finzione = (page: Page) => page.evaluate(() => window.__finzione__) as Promise<Finzione>;
const barra = (page: Page) => page.getByRole("banner");
const avviso = (page: Page) => page.locator("output[role=status]").filter({ hasText: /./ });

test("SCENARIO il codice: «Codice» nella barra, «Copia il codice» e «Salva il codice…», la riga lunga che scorre di lato", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: { "1 media.algo": corpus("tappa-1/riferimento-media-voti.algo") } });
  await apriEsempio(page, 0);
  await passo("il pulsante «Codice» nella barra, col suggerimento", async () =>
    (await barra(page).getByRole("button", { name: "Codice", exact: true }).getAttribute("title")) === "Mostra o nasconde il codice del programma nel linguaggio scelto",
  );
  await barra(page).getByRole("button", { name: "Codice", exact: true }).click();
  const riquadro = page.getByRole("region", { name: "Codice generato", exact: true });
  await passo("«Copia il codice» col suggerimento", async () =>
    (await riquadro.getByRole("button", { name: "Copia il codice", exact: true }).getAttribute("title")) ===
    "Copia negli appunti il codice nel linguaggio scelto, da incollare in un'altra applicazione",
  );
  await passo("«Salva il codice…» col suggerimento", async () =>
    (await riquadro.getByRole("button", { name: "Salva il codice…", exact: true }).getAttribute("title")) ===
    "Salva il codice in un file con l'estensione del linguaggio (.py, .c…), nella cartella che scegli",
  );
  await riquadro.getByRole("tab", { name: "C", exact: true }).click();
  // La riga lunga: più larga della colonna, alta una riga sola, e il riquadro dentro la finestra con la barra sempre
  // visibile. Playwright lancia Chromium senza barre (`--hide-scrollbars`), quindi lo spazio della barra non si misura:
  // si guarda il colore della barra, che in Chromium e nella WebView2 toglie le barre sottili che compaiono solo al
  // passaggio del mouse (quelle di Windows 11: la riga sembrava tagliata).
  await passo("una riga lunga che scorre di lato, senza andare a capo, con la barra orizzontale sempre visibile", () =>
    riquadro.locator("pre").evaluate((pre) => {
      const righe = [...pre.querySelectorAll<HTMLElement>("[data-riga]")];
      const alte = new Set(righe.map((r) => Math.round(r.getBoundingClientRect().height)));
      const sempreVisibile = getComputedStyle(pre).scrollbarColor !== "auto";
      return pre.scrollWidth > pre.clientWidth && alte.size === 1 && sempreVisibile && pre.getBoundingClientRect().bottom <= window.innerHeight;
    }),
  );
});

test("SCENARIO i file: il riscontro con la cartella, «Mostra nella cartella», «Apri recenti» in tre gesti", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { daSalvare: String.raw`C:\Utenti\prova\scuola\media.algo` });
  await page.keyboard.press("Control+s");
  await rispondiAllAutore(page);
  await passo("il riscontro col nome e la cartella", async () => (await avviso(page).textContent()) === "Salvato «media.algo» nella cartella «C:\\Utenti\\prova\\scuola».");
  const mostra = page.getByRole("button", { name: "Mostra nella cartella", exact: true });
  // Il suggerimento nomina il gestore dei file del sistema, che l'app riconosce dal `userAgent` (`ui/piattaforma.ts`): il
  // progetto WebKit si presenta come un WebKit per Linux anche sul PC e sul Mac (`playwright.config.ts`).
  const ua = await page.evaluate(() => navigator.userAgent);
  const suggerimento = ua.includes("Macintosh")
    ? "Apre la cartella nel Finder, col file già selezionato"
    : ua.includes("Windows")
      ? "Apre la cartella in Esplora file, col file già selezionato"
      : "Apre la cartella nel gestore dei file";
  await passo("«Mostra nella cartella» accanto al riscontro, col suggerimento", async () => (await mostra.getAttribute("title")) === suggerimento);
  await mostra.click();
  await passo("la cartella chiesta al sistema col file", async () => (await finzione(page)).mostrate?.at(-1) === String.raw`C:\Utenti\prova\scuola\media.algo`);
  await (await voceDelMenu(page, "Chiudi")).click();
  await expect(page.locator("[data-riga-di-stato]")).toContainText("Progetto nuovo, non ancora salvato");
  // I tre gesti: il menu, «Apri recenti», la voce.
  await barra(page).getByRole("button", { name: "Progetto", exact: true }).click();
  const recenti = page.getByRole("menuitem", { name: "Apri recenti", exact: true });
  await passo("«Apri recenti» nel menu «Progetto», col suggerimento", async () => (await recenti.getAttribute("title")) === "Gli ultimi cinque progetti aperti o salvati");
  await recenti.click();
  const voce = page.getByRole("menuitem", { name: /^media\.algo/ });
  await passo("la voce col nome e la cartella", async () => (await voce.textContent())?.replace(/\s+/g, " ").trim() === String.raw`media.algo C:\Utenti\prova\scuola`);
  await voce.click();
  await passo("il progetto riaperto", async () => (await page.locator("[data-riga-di-stato]").textContent())?.includes("media.algo") === true);
});

test("SCENARIO gli esempi: «Esempi…» nel menu «Progetto», il «⋯» di una riga, un solo elemento che scorre", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: null });
  await barra(page).getByRole("button", { name: "Progetto", exact: true }).click();
  const voci = page.getByRole("menu", { name: "Progetto", exact: true }).getByRole("menuitem");
  await passo("«Esempi…» nel menu «Progetto», sotto «Apri recenti»", async () => {
    const nomi = (await voci.allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
    const r = nomi.findIndex((n) => n.startsWith("Apri recenti"));
    return r > 0 && nomi[r - 1]!.startsWith("Apri") && nomi[r + 1] === "Esempi…";
  });
  await page.getByRole("menuitem", { name: "Esempi…", exact: true }).click();
  const finestra = page.getByRole("dialog", { name: "Esempi", exact: true });
  await expect(finestra).toBeVisible();
  // Il nome di un gruppo chiuso (nella testa del gruppo, non il «⋯» di una riga, che dice anche lui se è aperto).
  const chiuso = finestra.locator('section[data-gruppo] > div > button[aria-expanded="false"]');
  while ((await chiuso.count()) > 0) await chiuso.first().click();
  const riga = finestra.getByRole("listitem").first();
  await passo("nessun «Elimina» accanto ad «Apri»", async () => (await riga.getByRole("button", { name: "Elimina", exact: true }).count()) === 0);
  const puntini = riga.getByRole("button", { name: /^Comandi dell'esempio «/ });
  await passo("il «⋯» in fondo alla riga", async () => (await puntini.isVisible()) && (await puntini.textContent()) === "⋯");
  await passo("un solo elemento che scorre, l'elenco; i comandi in fondo in vista, uno sopra l'altro senza coprirsi", () =>
    finestra.evaluate((f) => {
      const scorre = (e: Element) => e.scrollHeight > e.clientHeight + 1 && ["auto", "scroll"].includes(getComputedStyle(e).overflowY);
      const chi = [f, ...f.querySelectorAll("*")].filter(scorre);
      const file = [...f.querySelectorAll(":scope > div")].filter((d) => d.querySelector("button")).slice(-2).map((d) => d.getBoundingClientRect());
      const separate = file.length === 2 && file[0]!.bottom <= file[1]!.top + 1;
      return chi.length === 1 && chi[0] !== f && separate && file.every((r) => r.bottom <= window.innerHeight);
    }),
  );
  await puntini.click();
  const menu = page.getByRole("menu", { name: /^Comandi dell'esempio «/ });
  await passo("nel menu «Mostra nella cartella» ed «Elimina»", async () =>
    (await menu.getByRole("menuitem", { name: "Mostra nella cartella", exact: true }).isVisible()) &&
    (await menu.getByRole("menuitem", { name: "Elimina", exact: true }).isVisible()),
  );
});

test("SCENARIO la consegna: il PDF del flowchart su un foglio A4, la stampa col solo flowchart", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: { "1 media.algo": corpus("tappa-1/riferimento-media-voti.algo") }, daEsportareLImmagine: String.raw`C:\Utenti\prova\media.pdf` });
  await apriEsempio(page, 0);
  await (await voceDelMenu(page, "Esporta il flowchart (immagine o PDF)…")).click();
  const finestra = page.getByRole("dialog", { name: "Esporta il flowchart", exact: true });
  const pdf = finestra.getByRole("radio", { name: "PDF (documento)", exact: true });
  await passo("«PDF (documento)» fra i formati", () => pdf.isVisible());
  await pdf.check();
  await passo("la nota del foglio A4", () =>
    finestra.getByText("Il flowchart intero su un foglio A4, verticale o orizzontale secondo la sua forma. Per un PDF con anche i dati, i test o il codice usa «Stampa…».", { exact: true }).isVisible(),
  );
  await passo("«Sfondo trasparente» spento", () => finestra.getByRole("checkbox", { name: "Sfondo trasparente", exact: true }).isDisabled());
  await finestra.getByRole("button", { name: "Esporta…", exact: true }).click();
  await passo("il file PDF di una pagina A4", async () => {
    const b64 = (await finzione(page)).byte?.[String.raw`C:\Utenti\prova\media.pdf`];
    if (b64 === undefined) return false;
    const testo = Buffer.from(b64, "base64").toString("latin1");
    const pagine = testo.match(/\/Type\s*\/Page\b/g)?.length ?? 0;
    const a4 = /\/MediaBox\s*\[\s*0\s+0\s+(595\.\d+|841\.\d+)\s+(841\.\d+|595\.\d+)\s*\]/.test(testo);
    return testo.startsWith("%PDF-") && pagine === 1 && a4;
  });
  await passo("il riscontro del PDF con la cartella", async () => (await avviso(page).textContent()) === "Flowchart esportato in «media.pdf», nella cartella «C:\\Utenti\\prova».");
  await (await voceDelMenu(page, "Stampa…")).click();
  const stampa = page.getByRole("dialog", { name: "Stampa", exact: true });
  await expect(stampa).toBeVisible();
  // Le parti della stampa (non le caselle del piè di pagina, che restano spuntate): solo «Flowchart».
  await passo("di partenza il solo «Flowchart»", async () => {
    // Ogni casella dal titolo della sua etichetta, alla lettera (la spiegazione sotto il titolo fa parte del nome).
    const parti = ["Progetto", "Dati", "Flowchart", "Codice in", "Flowchart e codice affiancati", "Test"];
    const spuntate: boolean[] = [];
    for (const p of parti) spuntate.push(await stampa.locator("label", { has: page.locator(`xpath=./span/span[1][normalize-space(.)="${p}"]`) }).getByRole("checkbox").isChecked());
    return spuntate.join() === [false, false, true, false, false, false].join();
  });
});

test("SCENARIO i test: il nome, la frase, il riepilogo, l'output nella riga, i comandi del modulo", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: { "1 Pari o dispari.algo": corpus("tappa-1/pari-o-dispari.algo") } });
  await apriEsempio(page, 0);
  const scheda = page.getByRole("tab", { name: /^Test \(\d+\)$/ });
  await passo("la scheda «Test (2)»", () => scheda.isVisible());
  await scheda.click();
  await passo("la frase che dice che cos'è un test", () =>
    page
      .getByText("Un test riesegue il programma con valori già scritti e controlla che dia l'output atteso. Si può scrivere anche prima delle regole, appena ci sono i dati di input e di output.", { exact: true })
      .isVisible(),
  );
  await passo("l'output atteso nella riga del test", async () => (await page.locator("tr[data-caso]").first().textContent())?.includes("n: 4 → pari") === true);
  const selezionati = page.getByRole("button", { name: "Esegui i selezionati (0)", exact: true });
  const tutti = page.getByRole("button", { name: "Esegui tutti", exact: true });
  await passo("«Esegui i selezionati (0)» spento a vista, col suggerimento", async () => {
    const colore = (l: typeof tutti) => l.evaluate((b) => `${getComputedStyle(b).color} ${getComputedStyle(b).opacity}`);
    return (await selezionati.getAttribute("title")) === "Seleziona almeno un test con la casella della sua riga" && (await colore(selezionati)) !== (await colore(tutti));
  });
  await tutti.click();
  await passo("il riepilogo «2 test su 2 danno l'output atteso»", async () => (await page.locator("[data-riassunto]").textContent())?.includes("2 test su 2 danno l'output atteso") === true);
  // Il test già scritto si apre col doppio clic sulla riga (sul nome).
  await page.locator("tr[data-caso]").first().getByText("pari", { exact: true }).dblclick();
  await passo("l'etichetta dei valori che il programma legge", () => page.getByText("Valori che il programma legge (input), in ordine", { exact: true }).isVisible());
  const conferma = page.getByRole("button", { name: "Conferma (Ctrl+Invio)", exact: true });
  await passo("«Conferma (Ctrl+Invio)»", () => conferma.isVisible());
  // Staccato: sulla stessa fila con almeno 16 pixel di distacco, o (nella colonna stretta) sulla fila sotto; sempre più a
  // destra di «Annulla».
  await passo("«Elimina il test» staccato, a destra di «Annulla»", async () => {
    const elimina = await page.getByRole("button", { name: "Elimina il test", exact: true }).boundingBox();
    const annulla = await page.getByRole("button", { name: "Annulla (Esc)", exact: true }).boundingBox();
    if (elimina === null || annulla === null) return false;
    const sotto = elimina.y >= annulla.y + annulla.height;
    return (sotto || elimina.x >= annulla.x + annulla.width + 16) && elimina.x + elimina.width > annulla.x + annulla.width;
  });
  const output = page.getByRole("textbox", { name: /^Output atteso/ });
  await output.focus();
  await page.keyboard.press("Control+Enter");
  await passo("Ctrl+Invio dall'output atteso conferma e chiude il modulo", async () => (await output.count()) === 0);
});

test("SCENARIO gli altri rilievi del giro: segnalare un problema, i dati di una funzione, Importa, il segno del dato", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await passo("«Salva per segnalare un problema…» nel menu «Aiuto», spenta col suo perché", async () => (await (await voceDellAiuto(page, "Salva per segnalare un problema… (dopo un'esecuzione)")).count()) === 1);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Aggiungi un dato", exact: true }).click();
  const nome = page.getByRole("textbox", { name: "Nome", exact: true });
  await nome.fill("media");
  await nome.press("Enter");
  await expect(page.locator("tr[data-dato]")).toHaveCount(1);
  // Il segno e la prima riga del nome alla stessa altezza, il segno a destra del nome (i nomi restano incolonnati).
  await passo("il segno del dato sulla riga del suo nome", () =>
    page.locator("tr[data-dato] th").first().evaluate((th) => {
      const segno = th.querySelector("[data-segno-della-riga]")?.getBoundingClientRect();
      const giro = document.createTreeWalker(th, NodeFilter.SHOW_TEXT, { acceptNode: (n) => ((n.textContent ?? "").trim() === "" ? NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT) });
      const testo = giro.nextNode();
      if (!segno || !testo) return false;
      const intervallo = document.createRange();
      intervallo.selectNodeContents(testo);
      const nome = intervallo.getClientRects()[0];
      if (!nome) return false;
      const centro = (r: DOMRect) => r.top + r.height / 2;
      return Math.abs(centro(segno) - centro(nome)) < nome.height / 2 && segno.left >= nome.right - 1;
    }),
  );
  await page.locator('[data-comando="funzione"]').click();
  const f = page.getByRole("dialog", { name: "Nuova funzione", exact: true });
  await f.getByRole("textbox", { name: "Nome", exact: true }).fill("calcola_media");
  await f.getByRole("button", { name: "Crea", exact: true }).click();
  await expect(f).toBeHidden();
  await passo("la frase che dice di chi sono i dati mostrati", () =>
    page
      .getByText("Stai guardando i dati della funzione «calcola_media». Quelli del programma principale sono nella scheda «Programma principale», sopra il flowchart.", { exact: true })
      .isVisible(),
  );
  await (await voceDelMenu(page, "Importa procedure e funzioni…")).click();
  const importa = page.getByRole("dialog", { name: "Importa procedure e funzioni", exact: true });
  await passo("una frase sola senza librerie", () =>
    importa.getByText("Scegli il progetto da cui copiare procedure e funzioni: la copia è di questo progetto, se l'altro cambia questo no.", { exact: true }).isVisible(),
  );
  await passo("le librerie dietro «Altre opzioni»", async () =>
    (await importa.getByRole("button", { name: /^Altre opzioni/ }).isVisible()) && !(await importa.getByText("Gruppo", { exact: true }).isVisible()),
  );
});
