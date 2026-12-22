// Gli scenari dei compiti «controllo che dia i risultati giusti», «divido il programma in funzioni e ne riuso una da un
// altro progetto» e «segnalo un malfunzionamento», scritti prima del codice, al portatile del laboratorio (1093 × 614)
// con le preferenze di partenza. Un passo che l'app non ha ferma la prova col marcatore «SCENARIO DI CASI, FUNZIONI E
// SEGNALARE» (il passo e che cosa manca); ogni altro rosso è un errore della prova. I testi dei passi sono scritti alla
// lettera, non presi dal dizionario: un testo cambiato senza la prova la fa rossa.
//
// - Che cos'è un caso d'uso: la frase sotto «Casi d'uso»; l'esito «Come atteso» / «Diverso dall'atteso»; il conteggio
//   «… casi su … danno il risultato atteso»; la prima riga dei casi in vista senza scorrere.
// - I comandi di un caso dal «⋯» in fondo alla riga; l'a capo finale dell'output atteso detto sotto il campo; un programma
//   che legge («Pari o dispari») e la frase giusta quando un caso non ha valori.
// - Le funzioni: il nome già usato dice da che cosa e propone un nome; «Nuova funzione» con Nome e tipo a vista, il resto
//   dietro «Altre opzioni»; il «Restituisce» vuoto di una funzione appena nata è «da completare», senza il segno rosso;
//   importare senza librerie, con «Scegli il file…» principale.
// - Segnalare: il contatore della registrazione con l'esecuzione di prima; la finestra che dice a chi serve il file, senza
//   GitHub, e il contenuto dietro «Mostra il contenuto».
//
// CHE COSA NON GUARDA: il tablet e il tocco (WebKit e la WebView2: la prova sul prodotto); il tema scuro; la lingua
// inglese (le prove di elenco per nome).
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { apriEsempio, apriVuota, costruisciFinzione, voceDelMenu, voceDellAiuto } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

const MARCATORE = "SCENARIO DI CASI, FUNZIONI E SEGNALARE";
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

/** Un esempio del corpus aperto, con la scheda «Casi d'uso» scelta. */
async function apriICasi(page: Page, testo: string): Promise<void> {
  await apriVuota(page, { lingua: "it" }, { esempi: { "1 casi.algo": testo } });
  await apriEsempio(page, 0);
  await page.getByRole("tab", { name: /^Test \(\d+\)$/ }).click();
}

test("SCENARIO che cos'è un caso d'uso: la frase sotto il titolo, «Come atteso» e il conteggio a parole", async ({ page }) => {
  await apriICasi(page, corpus("tappa-1/lettura-intero.algo"));
  await passo("la frase che dice che cos'è un caso d'uso", () =>
    page
      .getByText("Un test riesegue il programma con valori già scritti e controlla che dia l'output atteso. Si può scrivere anche prima delle regole, appena ci sono i dati di input e di output.", {
        exact: true,
      })
      .isVisible(),
  );
  await page.getByRole("button", { name: "Esegui tutti", exact: true }).click();
  await expect(page.locator("[data-riassunto]")).toBeVisible({ timeout: 15_000 });
  await passo("l'esito di un caso «Come atteso», mai «Raggiunto»", async () => (await page.locator('td[data-esito="raggiunto"]').first().getAttribute("title")) === "Come atteso");
  await passo("il conteggio «… test su 2 danno l'output atteso»", async () => /^\d test su 2 d(anno|à) l'output atteso\. Un clic su un test mostra l'output ottenuto\.$/.test((await page.locator("[data-riassunto]").textContent()) ?? ""));
  // Il cancello: la frase in più non spinge fuori dalla vista la tabella dei casi.
  await passo("la prima riga dei casi in vista senza scorrere", async () => {
    const r = (await page.locator("tr[data-caso]").first().boundingBox())!;
    return r.y + r.height <= 614;
  });
  // Il caso nuovo: il modulo intero in vista, «Conferma» compreso, sopra la riga di stato.
  await page.getByRole("button", { name: "Aggiungi un test", exact: true }).click();
  await passo("il modulo del caso nuovo in vista fino a «Conferma»", async () => {
    const conferma = (await page.locator("form").getByRole("button", { name: /^Conferma/ }).boundingBox())!;
    const riga = (await page.locator("[data-riga-di-stato]").boundingBox())!;
    return conferma.y >= 0 && conferma.y + conferma.height <= riga.y;
  });
});

test("SCENARIO un nome già usato: il messaggio dice da che cosa e propone un nome", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await page.getByRole("button", { name: "Aggiungi un dato", exact: true }).click();
  const nomeDelDato = page.getByRole("textbox", { name: "Nome", exact: true });
  await nomeDelDato.fill("media");
  await nomeDelDato.press("Enter");
  await expect(page.locator("tr[data-dato]")).toHaveCount(1);
  await page.locator('[data-comando="funzione"]').click();
  const f = page.getByRole("dialog", { name: "Nuova funzione", exact: true });
  await expect(f).toBeVisible();
  await f.getByRole("textbox", { name: "Nome", exact: true }).fill("media");
  await f.getByRole("button", { name: "Crea", exact: true }).click();
  await passo("«Il nome «media» è già il nome di un dato del programma principale: …»", () =>
    f.getByText("Il nome «media» è già il nome di un dato del programma principale: scegline un altro, per esempio «calcola_media».", { exact: true }).isVisible(),
  );
});

test("SCENARIO una funzione nuova: Nome e «Che cosa restituisce» a vista, il resto dietro «Altre opzioni»", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await page.locator('[data-comando="funzione"]').click();
  const f = page.getByRole("dialog", { name: "Nuova funzione", exact: true });
  await expect(f).toBeVisible();
  await passo("Nome e «Che cosa restituisce» a vista", async () => (await f.getByRole("textbox", { name: "Nome", exact: true }).isVisible()) && (await f.getByRole("combobox", { name: "Che cosa restituisce", exact: true }).isVisible()));
  await passo("la Forma e il Valore predefinito nascosti dietro «Altre opzioni»", async () =>
    (await f.getByRole("button", { name: /^Altre opzioni/ }).isVisible()) &&
    (await f.getByRole("combobox", { name: "Forma", exact: true }).count()) === 0 &&
    (await f.getByRole("textbox", { name: "Valore predefinito", exact: true }).count()) === 0,
  );
  await f.getByRole("button", { name: /^Altre opzioni/ }).click();
  await passo("con «Altre opzioni» la Forma e il Valore predefinito", async () =>
    (await f.getByRole("combobox", { name: "Forma", exact: true }).isVisible()) && (await f.getByRole("textbox", { name: "Valore predefinito", exact: true }).isVisible()),
  );
});

test("SCENARIO una funzione appena nata: «Restituisce» da completare, senza il segno rosso dell'errore", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await page.locator('[data-comando="funzione"]').click();
  const f = page.getByRole("dialog", { name: "Nuova funzione", exact: true });
  await f.getByRole("textbox", { name: "Nome", exact: true }).fill("doppio");
  await f.getByRole("button", { name: "Crea", exact: true }).click();
  await expect(f).toBeHidden();
  const restituisce = page.locator("[data-restituisce]");
  await passo("su «Restituisce» il segno grigio con la matita disegnata, senza testo e senza il contorno dell'errore", async () =>
    (await restituisce.locator('[data-segno="da_completare"] [data-matita]').count()) === 1 &&
    (await restituisce.locator('[data-segno="da_completare"]').textContent()) === "" &&
    (await restituisce.getAttribute("aria-invalid")) === null,
  );
  const riga = page.locator("[data-riga-di-stato]");
  await passo("nella riga di stato «1 da completare», non «1 errore»", async () => {
    const t = (await riga.textContent()) ?? "";
    return t.includes("1 da completare") && !t.includes("1 errore");
  });
  await riga.getByRole("button", { name: "Mostra l'elenco", exact: true }).click();
  await passo("la voce «Da completare in «doppio › Restituisce»: scrivi che cosa restituisce la funzione.»", async () =>
    /Da completare in «doppio › Restituisce»: scrivi che cosa restituisce la funzione\./.test((await riga.textContent()) ?? ""),
  );
});

test("SCENARIO segnalare: la registrazione dice l'esecuzione di prima, la finestra a chi serve il file, il contenuto a richiesta", async ({ page }) => {
  await apriICasi(page, corpus("tappa-1/condizione-intero.algo"));
  await page.keyboard.press("F5");
  await expect(page.locator("[data-stato-esecuzione]")).toHaveText("Finita");
  await (await voceDellAiuto(page, "Attiva la registrazione delle esecuzioni")).click();
  await passo("il contatore «In registrazione: 1 esecuzione (quella appena fatta)»", async () => (await page.locator("[data-in-registrazione]").textContent())?.trim() === "In registrazione: 1 esecuzione (quella appena fatta)");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await (await voceDellAiuto(page, "Salva per segnalare un problema…")).click();
  const f = page.getByRole("dialog", { name: "Salva per segnalare un problema", exact: true });
  await expect(f).toBeVisible();
  await passo("la frase «Salva un file da dare a chi ti aiuta…», senza GitHub", async () =>
    (await f.getByText("Salva un file da dare a chi ti aiuta (l'insegnante) o da allegare a una segnalazione. Nulla viene inviato.", { exact: true }).isVisible()) && !((await f.textContent()) ?? "").includes("github"),
  );
  await passo("la nota a elenco «Il file contiene: …», con l'esecuzione fatta prima", async () =>
    (await f.getByText("Il file contiene:", { exact: true }).isVisible()) &&
    (await f.getByText("il tuo programma com'era a ogni esecuzione (1, compresa l'ultima fatta prima di attivare la registrazione);", { exact: true }).isVisible()),
  );
  const testo = f.locator("[data-testo-della-segnalazione]");
  const mostra = f.getByRole("button", { name: "Mostra il contenuto", exact: true });
  await passo("il contenuto nascosto dietro «Mostra il contenuto»", async () => (await mostra.isVisible()) && (await mostra.locator('[data-triangolo="giu"]').isVisible()) && !(await testo.isVisible()));
  await mostra.click();
  await passo("con «Mostra il contenuto» il testo del file, e «Nascondi il contenuto»", async () =>
    (await testo.isVisible()) && (await f.getByRole("button", { name: "Nascondi il contenuto", exact: true }).locator('[data-triangolo="su"]').isVisible()),
  );
});

test("SCENARIO importare senza librerie: una riga di spiegazione e «Scegli il file…» principale", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await (await voceDelMenu(page, "Importa procedure e funzioni…")).click();
  const f = page.getByRole("dialog", { name: "Importa procedure e funzioni", exact: true });
  await expect(f).toBeVisible();
  // Dal 03/12 una frase sola, che dice anche che la copia è di questo progetto; il resto dietro «Altre opzioni».
  await passo("la spiegazione in una riga", () => f.getByText("Scegli il progetto da cui copiare procedure e funzioni: la copia è di questo progetto, se l'altro cambia questo no.", { exact: true }).isVisible());
  await passo("nessuna ricerca in una cartella senza librerie", async () => (await f.getByRole("searchbox").count()) === 0);
  await passo("«Scegli il file…» principale", () => f.getByRole("button", { name: "Scegli il file…", exact: true }).evaluate((b) => /principale/.test(b.className)));
});

test("SCENARIO i comandi di un caso: il «⋯» in fondo alla riga apre il menu della riga", async ({ page }) => {
  await apriICasi(page, corpus("tappa-1/lettura-intero.algo"));
  const puntini = page.locator('tr[data-caso="1"]').getByRole("button", { name: "Comandi del test «negativo»", exact: true });
  await passo("il «⋯» sulla riga del caso, visibile col puntatore del mouse fuori dalla riga", async () => (await puntini.isVisible()) && (await puntini.textContent()) === "⋯");
  await puntini.click();
  const menu = page.getByRole("menu", { name: "Comandi del test «negativo»", exact: true });
  await passo("il menu della riga aperto dal «⋯», con «Duplica» ed «Elimina»", async () =>
    (await menu.getByRole("menuitem", { name: "Duplica", exact: true }).isVisible()) && (await menu.getByRole("menuitem", { name: "Elimina", exact: true }).isVisible()),
  );
});

test("SCENARIO l'output atteso: l'a capo finale si vede sotto il campo", async ({ page }) => {
  await apriICasi(page, corpus("tappa-1/lettura-intero.algo"));
  await page.locator("tr[data-caso]").first().locator("[data-nome-caso]").dblclick();
  const campo = page.getByRole("textbox", { name: /^Output atteso/ });
  await expect(campo).toBeVisible();
  const fine = page.locator("[data-fine-output]");
  await passo("sotto l'output atteso la riga dell'a capo finale", async () =>
    (await campo.inputValue()).endsWith("\n") && (await fine.textContent()) === "Dopo l'ultima riga il programma va a capo ↵: il test lo controlla.",
  );
  await campo.fill("42");
  await passo("tolto l'a capo, la riga lo dice", async () => (await fine.textContent()) === "Dopo l'ultima riga il programma non va a capo: il test lo controlla.");
});

test("SCENARIO un programma che legge: «Pari o dispari» legge n, e «non legge nessun valore» solo quando è vero", async ({ page }) => {
  // Il file dell'esempio fornito (`ui/esempi.ts`; la copia nella cartella degli esempi la prova `progetto-file.e2e.ts`).
  await apriICasi(page, corpus("tappa-1/pari-o-dispari.algo"));
  await passo("«Pari o dispari» con la Lettura di n", () => page.getByRole("region", { name: "Vista del flowchart", exact: true }).getByText("leggi n", { exact: true }).isVisible());
  await page.getByRole("button", { name: "Aggiungi un test", exact: true }).click();
  await passo("in un caso senza valori di un programma che legge, «Nessun valore viene letto…»", () =>
    page.getByText("Nessun valore viene letto: aggiungine uno per ogni dato che il programma legge, con «Aggiungi un valore».", { exact: true }).isVisible(),
  );
  // Un programma senza Lettura: la frase che lo dice, e come aggiungerne una.
  await apriICasi(page, corpus("tappa-1/condizione-intero.algo"));
  await page.getByRole("button", { name: "Aggiungi un test", exact: true }).click();
  await passo("in un programma senza Lettura, «Il programma non legge nessun valore…»", () =>
    page.getByText("Il programma non legge nessun valore: per provarlo con dei valori, aggiungi almeno una Lettura dal «+» del flowchart.", { exact: true }).isVisible(),
  );
});
