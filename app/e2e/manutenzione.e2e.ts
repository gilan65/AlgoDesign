// Gli scenari dei rilievi del giro sulla consegna, il codice e i file, scritti prima del codice, al portatile del
// laboratorio (1093 × 614) con le preferenze di partenza. Un passo che l'app non ha ferma la prova col marcatore
// «SCENARIO DI MANUTENZIONE» (il passo e che cosa manca); ogni altro rosso è un errore della prova. I testi dei passi
// sono scritti alla lettera, non presi dal dizionario: un testo cambiato senza la prova la fa rossa.
//
// - Chiudere e salvare: il riscontro di «Chiudi», la riga di stato di un progetto nuovo, il nome del file che diventa
//   quello di un progetto ancora «Senza nome»; i riscontri di un file che si chiudono da soli e all'apertura di una
//   finestra.
// - La consegna: la voce «Esporta il flowchart (immagine o PDF)…», il PDF di partenza, «SVG (sempre nitido)», la nota che
//   rimanda a «Stampa…», la casella del nome e dell'autore; «Esporta la tabella…» che dice perché è spenta; nella
//   «Stampa» «Altre opzioni», la grandezza minima del testo e la barra di scorrimento sempre visibile; il messaggio del
//   PNG ridotto e il canvas liberato anche nei rami di ripiego.
// - I test: la cella vuota di un test mai eseguito, la frase dopo il riepilogo, la riga dell'a capo finale.
// - Gli esempi, la tabella dei dati («Valore iniziale» su due righe, un nome intero, il suggerimento di «Natura»), la
//   copia del codice rifiutata dagli appunti; un file aperto dal sistema con l'app già aperta (l'evento che il guscio
//   del Mac manda per il Finder: il guscio è provato da `cargo test`, il Finder vero sull'M5).
//
// CHE COSA NON GUARDA: il contenuto disegnato del PDF (la riga del nome è nell'immagine: la prova è in `ui/`); la
// barra di scorrimento disegnata (Playwright lancia Chromium senza barre: si guarda il colore che la tiene visibile);
// il tablet; il tema scuro; la lingua inglese (le prove di elenco per nome).
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Finzione } from "./finzione-tauri";
import { apriEsempio, apriVuota, costruisciFinzione, rispondiAllAutore, voceDelMenu } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

const MARCATORE = "SCENARIO DI MANUTENZIONE";
/** Un passo del copione: se nel tempo dato (5 s di partenza) non è fatto, la prova si ferma col marcatore. */
async function passo(cosa: string, fatto: () => Promise<boolean>, timeout = 5_000): Promise<void> {
  const riuscito = await expect
    .poll(() => fatto().catch(() => false), { timeout })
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
const testoDellAvviso = async (page: Page) => (await page.locator("output[role=status]").textContent()) ?? "";
const MEDIA = { "1 media.algo": corpus("tappa-1/riferimento-media-voti.algo") };

test("SCENARIO salvare e chiudere: il nome del file, la riga di stato, il riscontro di «Chiudi»", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { daSalvare: String.raw`C:\Utenti\prova\scuola\media.algo` });
  await page.keyboard.press("Control+s");
  await rispondiAllAutore(page);
  await expect(avviso(page)).toContainText("Salvato");
  await passo("il progetto «Senza nome» prende il nome del file", () => page.getByRole("table", { name: "Dati del progetto «media»", exact: true }).isVisible());
  await passo("il nome scritto anche nel file", async () => /"name":\s*"media"/.test((await finzione(page)).file[String.raw`C:\Utenti\prova\scuola\media.algo`] ?? ""));
  await (await voceDelMenu(page, "Chiudi")).click();
  await passo("il riscontro di «Chiudi» col nome del file e dove ritrovarlo", async () => (await testoDellAvviso(page)) === "Chiuso «media.algo». Lo ritrovi in Progetto › Apri recenti.");
  await passo("la riga di stato di un progetto nuovo", async () => (await page.locator("[data-riga-di-stato]").textContent())?.includes("Progetto nuovo, non ancora salvato (Ctrl+S)") === true);
  // Un progetto mai salvato si chiude senza riscontro.
  await (await voceDelMenu(page, "Chiudi")).click();
  await passo("nessun riscontro per un progetto mai salvato", async () => (await testoDellAvviso(page)) === "");
});

test("SCENARIO l'autore al primo salvataggio: obbligatorio, ricordato, una conferma con Invio la volta dopo; un file salvato non lo chiede", async ({ page }) => {
  const file = String.raw`C:\Utenti\prova\scuola\media.algo`;
  await apriVuota(page, { lingua: "it" }, { daSalvare: file });
  await page.keyboard.press("Control+s");
  const domanda = page.getByRole("dialog", { name: "Chi è l'autore?", exact: true });
  await passo("la domanda «Chi è l'autore?» prima della finestra del sistema", () => domanda.isVisible());
  const campo = domanda.getByRole("textbox", { name: "Autore", exact: true });
  const salva = domanda.getByRole("button", { name: "Salva", exact: true });
  await passo("il campo vuoto la prima volta, col fuoco", async () => (await campo.inputValue()) === "" && (await campo.evaluate((c) => c === document.activeElement)));
  await passo("«Salva» spento col campo vuoto, e la frase che dice che cosa manca", async () => (await salva.getAttribute("aria-disabled")) === "true" && (await domanda.textContent())?.includes("Scrivi il nome dell'autore per salvare.") === true);
  await passo("i suggerimenti dei due pulsanti", async () =>
    (await salva.getAttribute("title")) === "Mette l'autore nel progetto, poi apre la finestra per scegliere dove salvarlo" &&
    (await domanda.getByRole("button", { name: "Annulla (Esc)", exact: true }).getAttribute("title")) === "Torna al progetto senza salvare");
  await campo.press("Enter");
  await passo("Invio col campo vuoto non salva", async () => (await domanda.isVisible()) && (await finzione(page)).file[file] === undefined);
  await campo.fill("Anna Bianchi");
  await campo.press("Enter");
  await expect(avviso(page)).toContainText("Salvato");
  await passo("l'autore scritto nel file", async () => /"author":\s*"Anna Bianchi"/.test((await finzione(page)).file[file] ?? ""));
  await passo("l'autore ricordato nelle preferenze", async () => JSON.stringify((await finzione(page)).scritte.at(-1)).includes('"autore":"Anna Bianchi"'));
  await passo("nessuna modifica da salvare dopo il salvataggio", async () => (await finzione(page)).segnato === false);
  // Salvato una volta, il file non chiede più l'autore.
  await page.keyboard.press("Control+s");
  await expect(avviso(page)).toContainText("Salvato");
  await passo("un file già salvato non chiede l'autore", async () => !(await domanda.isVisible()));
  // Un progetto nuovo: il nome ricordato è proposto, e Invio conferma.
  await (await voceDelMenu(page, "Chiudi")).click();
  // Il menu tolto dal documento prima di Ctrl+S: finché un menu c'è, anche mentre si chiude, i tasti globali tacciono per
  // scelta (`conUnaFinestra` in `ui/Applicazione.tsx`), e un Ctrl+S premuto nello stesso istante si perdeva (misurato
  // sulla build di produzione: 1 volta su 5; aspettare la riga di stato non bastava, 9 su 20).
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.keyboard.press("Control+s");
  await passo("il nome ricordato proposto nel campo", async () => (await domanda.isVisible()) && (await campo.inputValue()) === "Anna Bianchi");
  await campo.press("Enter");
  await passo("Invio conferma il nome ricordato", async () => !(await domanda.isVisible()));
});

test("SCENARIO i riscontri di un file: si chiudono da soli dopo 10 secondi, e all'apertura di una finestra", async ({ page }) => {
  test.slow();
  await apriVuota(page, { lingua: "it" }, { daSalvare: String.raw`C:\Utenti\prova\scuola\media.algo` });
  await page.mouse.move(5, 5);
  await page.keyboard.press("Control+s");
  await rispondiAllAutore(page);
  await expect(avviso(page)).toContainText("Salvato");
  await page.waitForTimeout(7_000);
  await passo("il riscontro ancora lì dopo 7 secondi", async () => (await testoDellAvviso(page)).startsWith("Salvato"), 1_000);
  await passo("il riscontro chiuso da solo dopo 10 secondi", async () => (await testoDellAvviso(page)) === "", 6_000);
  await page.keyboard.press("Control+s");
  await expect(avviso(page)).toContainText("Salvato");
  await (await voceDelMenu(page, "Stampa…")).click();
  await expect(page.getByRole("dialog", { name: "Stampa", exact: true })).toBeVisible();
  await passo("il riscontro chiuso all'apertura di una finestra", async () => (await testoDellAvviso(page)) === "");
});

test("SCENARIO la consegna: la voce del menu, il PDF di partenza, la nota, il nome e l'autore, la tabella spenta col perché", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: MEDIA, daEsportareLImmagine: String.raw`C:\Utenti\prova\media.pdf` });
  await apriEsempio(page, 0);
  await passo("«Esporta la tabella… (dopo un'esecuzione)» spenta col perché", async () => {
    const voce = await voceDelMenu(page, "Esporta la tabella… (dopo un'esecuzione)");
    return (await voce.count()) === 1 && (await voce.getAttribute("aria-disabled")) === "true";
  });
  await page.keyboard.press("Escape");
  await passo("la voce «Esporta il flowchart (immagine o PDF)…»", async () => (await (await voceDelMenu(page, "Esporta il flowchart (immagine o PDF)…")).count()) === 1);
  await (await voceDelMenu(page, "Esporta il flowchart (immagine o PDF)…")).click();
  const finestra = page.getByRole("dialog", { name: "Esporta il flowchart", exact: true });
  await expect(finestra).toBeVisible();
  await passo("il PDF di partenza", () => finestra.getByRole("radio", { name: "PDF (documento)", exact: true }).isChecked());
  await passo("«SVG (sempre nitido)»", () => finestra.getByRole("radio", { name: "SVG (sempre nitido)", exact: true }).isVisible());
  await passo("la nota del PDF che rimanda a «Stampa…»", () =>
    finestra.getByText("Il flowchart intero su un foglio A4, verticale o orizzontale secondo la sua forma. Per un PDF con anche i dati, i test o il codice usa «Stampa…».", { exact: true }).isVisible(),
  );
  const nome = finestra.getByRole("checkbox", { name: "Con il nome del progetto e l'autore", exact: true });
  await passo("la casella del nome e dell'autore, spuntata", () => nome.isChecked());
  await finestra.getByRole("radio", { name: "PNG (immagine)", exact: true }).check();
  await passo("la casella del nome solo col PDF", async () => (await nome.count()) === 0);
});

test("SCENARIO la stampa: «Altre opzioni», la grandezza minima del testo, la barra di scorrimento sempre visibile", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: MEDIA });
  await apriEsempio(page, 0);
  await (await voceDelMenu(page, "Stampa…")).click();
  const stampa = page.getByRole("dialog", { name: "Stampa", exact: true });
  await expect(stampa).toBeVisible();
  const altre = stampa.getByRole("button", { name: /^Altre opzioni/ });
  await passo("«Adatta al foglio» chiusa dietro «Altre opzioni»", async () => (await altre.isVisible()) && !(await stampa.getByText("Adatta al foglio", { exact: true }).isVisible()));
  await passo("ogni parte che scorre nella finestra ha la barra sempre visibile", () =>
    stampa.evaluate((f) => {
      const scorrono = [f, ...f.querySelectorAll("*")].filter((e) => ["auto", "scroll"].includes(getComputedStyle(e).overflowY));
      return scorrono.length > 0 && scorrono.every((e) => getComputedStyle(e).scrollbarColor !== "auto");
    }),
  );
  await altre.click();
  await passo("la grandezza minima del testo, senza «punti»", () => stampa.getByText("Grandezza minima del testo del flowchart", { exact: true }).isVisible());
  await passo("la nota della grandezza minima", () => stampa.getByText("È la grandezza dei caratteri, come in Word: da 6 a 12 pt. Per non scendere sotto quella scelta il flowchart va su più fogli. Solo se è troppo largo per il foglio il testo diventa più piccolo.", { exact: true }).isVisible());
});

test("SCENARIO il PNG troppo grande: il messaggio che dice che cosa fare, il canvas liberato anche nei rami di ripiego", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: MEDIA, daEsportareLImmagine: String.raw`C:\Utenti\prova\media.png` });
  await apriEsempio(page, 0);
  // Al doppio il motore non dà il contesto: un ramo di ripiego. Ogni canvas creato dall'esportazione si ricorda, e alla
  // fine ognuno deve essere azzerato. Al secondo tentativo, a misura piena, il contesto c'è.
  await page.evaluate(() => {
    const creati: HTMLCanvasElement[] = [];
    Object.assign(window, { __canvas__: creati });
    const crea = document.createElement.bind(document);
    // Solo i canvas dell'esportazione: si raccolgono da quando la prova preme «Esporta…».
    document.createElement = ((nome: string, o?: ElementCreationOptions) => {
      const e = crea(nome, o);
      if (nome === "canvas" && (window as unknown as { __raccogli__?: boolean }).__raccogli__ === true) creati.push(e as HTMLCanvasElement);
      return e;
    }) as typeof document.createElement;
    const vero = HTMLCanvasElement.prototype.getContext;
    // Il primo canvas dell'esportazione più grande di quello di partenza (300 × 150: lì l'app misura i testi) non dà il
    // contesto.
    let negato = false;
    // I canvas dell'immagine (non quelli di partenza dove l'app misura i testi): sono loro che vanno azzerati.
    const grandi: HTMLCanvasElement[] = [];
    Object.assign(window, { __grandi__: grandi });
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: Parameters<typeof vero>) {
      if (creati.includes(this) && this.width * this.height > 300 * 150 && !grandi.includes(this)) grandi.push(this);
      if (!negato && creati.includes(this) && this.width * this.height > 300 * 150) {
        negato = true;
        return null;
      }
      return vero.apply(this, a);
    } as typeof vero;
  });
  await passo("la voce «Esporta il flowchart (immagine o PDF)…»", async () => (await (await voceDelMenu(page, "Esporta il flowchart (immagine o PDF)…")).count()) === 1);
  await (await voceDelMenu(page, "Esporta il flowchart (immagine o PDF)…")).click();
  const finestra = page.getByRole("dialog", { name: "Esporta il flowchart", exact: true });
  await finestra.getByRole("radio", { name: "PNG (immagine)", exact: true }).check();
  await page.evaluate(() => Object.assign(window, { __raccogli__: true }));
  await finestra.getByRole("button", { name: "Esporta…", exact: true }).click();
  await passo("il messaggio del PNG ridotto che dice di scegliere SVG", async () =>
    /^Flowchart esportato in «media\.png», nella cartella «C:\\Utenti\\prova», a \d+ × \d+ pixel, meno nitido del solito perché il flowchart è molto grande: per un disegno nitido scegli il formato SVG\.$/.test(await testoDellAvviso(page)),
  );
  await passo("ogni canvas azzerato, anche quello del ramo di ripiego", () =>
    page.evaluate(() => {
      // Due canvas dell'immagine: quello negato al doppio e quello a misura piena.
      const c = (window as unknown as { __grandi__: HTMLCanvasElement[] }).__grandi__;
      return c.length === 2 && c.every((x) => x.width === 0 && x.height === 0);
    }),
  );
});

test("SCENARIO i test: la cella vuota di un test mai eseguito, la frase dopo il riepilogo, l'a capo finale", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: { "1 Pari o dispari.algo": corpus("tappa-1/pari-o-dispari.algo") } });
  await apriEsempio(page, 0);
  await page.getByRole("tab", { name: /^Test \(\d+\)$/ }).click();
  const stato = page.locator("tr[data-caso]").first().locator("td[data-esito]");
  await passo("nessun cerchio accanto a un test mai eseguito, il suggerimento resta", async () =>
    (await stato.getAttribute("title")) === "Non ancora eseguito" &&
    (await stato.evaluate((td) => [...td.querySelectorAll("[aria-hidden]")].every((s) => {
      const c = getComputedStyle(s);
      return c.borderTopStyle === "none" || c.borderTopWidth === "0px" || c.display === "none";
    }))),
  );
  await page.getByRole("button", { name: "Esegui tutti", exact: true }).click();
  await passo("dopo il riepilogo, il clic che mostra l'output ottenuto", async () =>
    (await page.locator("[data-riassunto]").textContent())?.replace(/\s+/g, " ").trim() === "2 test su 2 danno l'output atteso. Un clic su un test mostra l'output ottenuto.",
  );
  await page.locator("tr[data-caso]").first().getByText("pari", { exact: true }).dblclick();
  await passo("l'a capo finale detto per chi va a capo e perché conta", () => page.getByText("Dopo l'ultima riga il programma va a capo ↵: il test lo controlla.", { exact: true }).isVisible());
});

test("SCENARIO gli esempi: il testo in alto, «Copia fra gli esempi il progetto aperto» col suggerimento", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: MEDIA });
  await (await voceDelMenu(page, "Esempi…")).click();
  const finestra = page.getByRole("dialog", { name: "Esempi", exact: true });
  await expect(finestra).toBeVisible();
  await passo("il testo in alto con le parole di chi impara", () =>
    finestra.getByText("Apri un esempio per studiarlo: si apre come progetto nuovo e il file dell'esempio resta com'è. Per tenere le tue modifiche in un file tuo usa «Salva con nome».", { exact: true }).isVisible(),
  );
  await passo("«Copia fra gli esempi il progetto aperto» col suggerimento", async () =>
    (await finestra.getByRole("button", { name: "Copia fra gli esempi il progetto aperto", exact: true }).getAttribute("title")) ===
    "Mette una copia del progetto aperto in questo gruppo degli esempi; il tuo file resta dov'è.",
  );
});

test("SCENARIO la tabella dei dati: «Valore iniziale» su due righe, i nomi interi, il suggerimento di «Natura»", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: MEDIA });
  await apriEsempio(page, 0);
  const tabella = page.getByRole("table", { name: /^Dati del progetto «/ });
  await expect(tabella).toBeVisible();
  // Un nome intero sta su una riga: l'altezza del suo testo è quella di una riga sola. Su Linux, col carattere DejaVu Sans
  // della CI, «insufficienti» è largo 92,7 pixel contro 78 su Windows, e la tabella occupa già tutti i 384 pixel della
  // colonna (misurato nel WebKit per Linux): lì un nome di tredici lettere va a capo dentro la sua colonna, come prima.
  const suLinux = (await page.evaluate(() => navigator.platform)).startsWith("Linux");
  const nomi = suLinux ? ["contati", "somma"] : ["contati", "insufficienti", "somma"];
  await passo(`${nomi.map((n) => `«${n}»`).join(", ")} su una riga sola`, () =>
    tabella.evaluate((t, nomi) =>
      nomi.every((n) => {
        const th = [...t.querySelectorAll("tr[data-dato] th")].find((x) => x.textContent?.trim().startsWith(n));
        if (!th) return false;
        const giro = document.createTreeWalker(th, NodeFilter.SHOW_TEXT);
        let nodo: Node | null;
        while ((nodo = giro.nextNode())) {
          if ((nodo.textContent ?? "").includes(n)) {
            const r = document.createRange();
            r.selectNodeContents(nodo);
            return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size === 1;
          }
        }
        return false;
      }),
    nomi),
  );
  await passo("la tabella resta nella colonna, col «⋯» visibile", () =>
    tabella.evaluate((t) => {
      const colonna = t.parentElement!.getBoundingClientRect();
      return t.getBoundingClientRect().right <= colonna.right + 1;
    }),
  );
  await passo("il suggerimento sull'intestazione «Natura»", async () =>
    (await tabella.getByRole("columnheader", { name: "Natura", exact: true }).getAttribute("title")) === "Variabile o costante: il valore di una costante non cambia durante l'esecuzione",
  );
});

test("SCENARIO la copia del codice rifiutata dagli appunti: il messaggio che dice che cosa fare", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: MEDIA });
  await apriEsempio(page, 0);
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException("Failed to execute 'writeText' on 'Clipboard': Write permission denied.", "NotAllowedError"));
  });
  await barra(page).getByRole("button", { name: "Codice", exact: true }).click();
  await page.getByRole("region", { name: "Codice generato", exact: true }).getByRole("button", { name: "Copia il codice", exact: true }).click();
  await passo("il messaggio senza il dettaglio tecnico, con «Salva il codice…»", async () =>
    (await testoDellAvviso(page)) === "Il codice non è stato copiato negli appunti. Per consegnarlo usa «Salva il codice…»: crea un file da allegare.",
  );
});

test("SCENARIO un file aperto dal sistema con l'app già aperta (sul Mac dal Finder): si apre come con «Apri»", async ({ page }) => {
  const percorso = String.raw`C:\Utenti\prova\scuola\media.algo`;
  await apriVuota(page, { lingua: "it" }, { file: { [percorso]: corpus("tappa-1/riferimento-media-voti.algo") } });
  await page.evaluate((p) => window.dispatchEvent(new CustomEvent("algodesign-apri", { detail: p })), percorso);
  await passo("il progetto aperto dall'evento del sistema", async () => (await testoDellAvviso(page)) === "Aperto «media.algo».");
});
