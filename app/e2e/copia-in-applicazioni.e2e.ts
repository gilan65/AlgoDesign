// La copia in Applicazioni dell'app aperta dal disco del `.dmg` (solo sul Mac). Chi la apre dal disco la ritroverebbe il
// giorno dopo solo rifacendo i passi di Gatekeeper con la password; trascinata in Applicazioni col Finder, la copia porta
// il segno di quarantena e mostra «Sposta nel Cestino». Così l'app propone in un avviso in alto, che non blocca il lavoro,
// di copiarsi in Applicazioni senza il segno e di riaprirsi da lì; dice che cosa fare se c'è già una copia (la stessa
// versione, una più vecchia, aperta o no, una più nuova) e se la copia non riesce.
// Scritto prima del codice: un passo che l'app non ha ferma la prova col marcatore «SCENARIO DELLA COPIA IN APPLICAZIONI».
//
// Il guscio è quello simulato: che cosa proporre lo dice lui (`stato_della_copia`, deciso nel guscio vero da una funzione
// provata con `cargo test`); qui si guarda che cosa l'avviso mostra e che cosa chiede al guscio.
// La PREMESSA, fuori dal marcatore: il guscio simulato c'è; senza proposta, nessun avviso.
// CHE COSA NON GUARDA: la copia vera, il segno di quarantena e la riapertura (li misura la prova nei Mac virtuali); il
// WebKit del Mac; l'inglese (le chiavi sono le stesse, appaiate dalle prove dei dizionari).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { it } from "../i18n/it";
import { apriVuota, costruisciFinzione, voceDelMenu } from "./pagina";
import { apriLaMedia, quiete } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
test.describe.configure({ mode: "parallel" });
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT" });

const MARCATORE = "SCENARIO DELLA COPIA IN APPLICAZIONI";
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

const DI_TUTTI = "/Applications/AlgoDesign.app";
const DELL_UTENTE = "/Users/mario/Applications/AlgoDesign.app";
const PROPONI = "Metti AlgoDesign fra le tue app: la prossima volta si apre subito, senza la password.";
// Chi non amministra il Mac: il Finder non mostra la cartella Applicazioni dell'utente (misurato sul Mac), Spotlight sì.
const CON_SPOTLIGHT = "La prossima volta la ritrovi con Spotlight (⌘ Spazio, poi scrivi AlgoDesign).";
const FATTO = "Fatto: la prossima volta apri AlgoDesign da Applicazioni, non dal file scaricato.";

async function apriLApp(page: Page, copia?: Record<string, unknown>, altro: Record<string, unknown> = {}): Promise<void> {
  // Gli esempi incorporati nell'app (`esempi: null`), come negli stati delle prove: «Media dei voti» viene da lì.
  await apriVuota(page, { lingua: "it" }, { esempi: null, ...(copia ? { copia } : {}), ...altro });
  await expect(page.getByRole("banner")).toBeVisible();
  const guscio = await page.evaluate(() => "__TAURI_INTERNALS__" in window && typeof window.__finzione__ === "object");
  expect(guscio, "PREMESSA: il guscio simulato non c'è").toBe(true);
  await quiete(page);
}

const avviso = (page: Page) => page.getByRole("region", { name: "La copia di AlgoDesign fra le tue app", exact: true });
const pulsante = (page: Page, nome: string) => avviso(page).getByRole("button", { name: nome, exact: true });
const finzione = (page: Page) =>
  page.evaluate(() => ({ copie: window.__finzione__.copieFatte ?? 0, aperte: window.__finzione__.aperteDaApplicazioni ?? 0, chiusa: window.__finzione__.chiusa, mostrate: window.__finzione__.mostrate ?? [], progetto: window.__finzione__.progettoDaRiaprire ?? null }));
/** Copiata (o no), la riapertura chiesta al guscio e la finestra chiusa. */
const riaperta = (copie: number) => async (page: Page) => {
  const f = await finzione(page);
  return f.copie === copie && f.aperte === 1 && f.chiusa;
};
/** Il pulsante ha il suggerimento che dice che cosa succede dopo il clic. */
const conSuggerimento = async (page: Page, nome: string) => ((await pulsante(page, nome).getAttribute("title", { timeout: 1_000 })) ?? "").length > 20;

test("fuori dal disco del .dmg nessun avviso", async ({ page }) => {
  await apriLApp(page);
  await expect(page.getByText(PROPONI, { exact: true })).toHaveCount(0);
  await expect(avviso(page)).toHaveCount(0);
});

test("dal disco: l'avviso propone la copia; «Non ora» lo nasconde, e torna alla prossima apertura", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await passo("l'avviso in alto col testo della proposta", async () => (await avviso(page).getByText(PROPONI, { exact: true }).isVisible()));
  await passo("«Copia in Applicazioni e riapri» e «Non ora», coi suggerimenti", async () => (await conSuggerimento(page, "Copia in Applicazioni e riapri")) && (await conSuggerimento(page, "Non ora")));
  // L'avviso sta sopra la barra, in cima alla finestra, e non copre nulla: la barra comincia sotto.
  const [a, b] = [await avviso(page).boundingBox(), await page.getByRole("banner").boundingBox()];
  await passo("l'avviso in cima, sopra la barra", async () => a !== null && b !== null && a.y < 2 && a.y + a.height <= b.y + 1, async () => JSON.stringify({ a, b }));
  // I pulsanti subito dopo il testo, con un po' di luce: a destra finivano sotto le notifiche di macOS, che restano finché non si chiudono.
  const testo = await avviso(page).getByText(PROPONI, { exact: true }).evaluate((e) => {
    const r = document.createRange();
    r.selectNodeContents(e);
    return r.getBoundingClientRect().right;
  });
  const luce = ((await pulsante(page, "Copia in Applicazioni e riapri").boundingBox())?.x ?? 0) - testo;
  await passo("i pulsanti subito dopo il testo, staccati", async () => luce >= 20 && luce <= 32, async () => `luce ${luce}`);
  await pulsante(page, "Non ora").click();
  await passo("«Non ora» nasconde l'avviso", async () => (await avviso(page).count()) === 0);
  // Il pulsante premuto non c'è più: il fuoco va al primo comando della barra, non al corpo della pagina.
  await passo("il fuoco al primo comando della barra", async () => page.evaluate(() => document.activeElement === document.querySelector("header button:not([disabled])")), async () => page.evaluate(() => document.activeElement?.tagName ?? "nessuno"));
  expect(await finzione(page)).toMatchObject({ copie: 0, chiusa: false });
  // Alla prossima apertura dal disco torna.
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await passo("alla prossima apertura l'avviso torna", async () => avviso(page).getByText(PROPONI, { exact: true }).isVisible());
});

test("«Copia in Applicazioni e riapri» da tastiera, col fuoco visibile: la copia e la chiusura di questa", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("Tab");
  const copia = pulsante(page, "Copia in Applicazioni e riapri");
  await passo("il primo Tab porta al pulsante della copia", async () => copia.evaluate((e) => e === document.activeElement));
  const contorno = await copia.evaluate((e) => parseFloat(getComputedStyle(e).outlineWidth) || 0).catch(() => 0);
  await passo("il fuoco si vede (il contorno)", async () => contorno >= 2, async () => `contorno ${contorno}`);
  await page.keyboard.press("Enter");
  await passo("la copia, poi la riapertura dalla copia chiesta al guscio, e questa finestra chiusa", async () => riaperta(1)(page), async () => JSON.stringify(await finzione(page)));
});

test("il progetto aperto da un file passa alla copia riaperta", async ({ page }) => {
  const percorso = "/Users/mario/Documents/media.algo";
  const testo = readFileSync(fileURLToPath(new URL("../casi/tappa-1/riferimento-media-voti.algo", import.meta.url)), "utf8");
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null }, { argomento: percorso, file: { [percorso]: testo } });
  await passo("il pulsante della copia", async () => pulsante(page, "Copia in Applicazioni e riapri").isVisible());
  await pulsante(page, "Copia in Applicazioni e riapri").click();
  await passo("la riapertura chiesta col progetto aperto", async () => (await riaperta(1)(page)) && (await finzione(page)).progetto === percorso, async () => JSON.stringify(await finzione(page)));
});

test("con un progetto modificato la copia chiede prima di chiudere, come la X; annullata, nessuna riapertura resta in attesa", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await apriLaMedia(page);
  // L'autore cambiato nelle proprietà del progetto lo rende modificato, e il guscio lo sa.
  await (await voceDelMenu(page, it.progetto)).click();
  const proprieta = page.getByRole("dialog", { name: it.progettoTitolo, exact: true });
  await proprieta.getByLabel(it.progettoAutore, { exact: true }).fill("Prova");
  await proprieta.getByRole("button", { name: it.progettoConferma, exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__finzione__.segnato)).toBe(true);
  await passo("il pulsante della copia", async () => pulsante(page, "Copia in Applicazioni e riapri").isVisible());
  await pulsante(page, "Copia in Applicazioni e riapri").click();
  await passo("la domanda delle modifiche, e la finestra ancora aperta", async () => (await page.getByRole("alertdialog").isVisible()) && !(await finzione(page)).chiusa);
  // Annullata la domanda: la copia c'è, ma nessuna riapertura resta in attesa (chiudendo più tardi, l'app non si riapre).
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toBeHidden();
  await passo("annullata: la copia fatta, nessuna riapertura chiesta, la finestra aperta", async () => {
    const f = await finzione(page);
    return f.copie === 1 && f.aperte === 0 && !f.chiusa;
  }, async () => JSON.stringify(await finzione(page)));
  // La copia ora c'è: l'avviso non la propone di nuovo, e porta a quella.
  await passo("l'avviso dice che AlgoDesign è già fra le app, senza «Copia in Applicazioni e riapri»", async () => ((await avviso(page).textContent()) ?? "").startsWith("AlgoDesign è già fra le tue app") && (await pulsante(page, "Copia in Applicazioni e riapri").count()) === 0, async () => (await avviso(page).textContent()) ?? "");
  // Da lì, con «Non salvare»: la riapertura e la chiusura, senza un'altra copia.
  await pulsante(page, "Apri da Applicazioni").click();
  await page.getByRole("alertdialog").getByRole("button", { name: it.modificheNonSalvare, exact: true }).click();
  await passo("con «Non salvare», la riapertura e la chiusura", async () => riaperta(1)(page), async () => JSON.stringify(await finzione(page)));
});

test("la copia riaperta dice «Fatto», con «Mostra in Applicazioni» e «Chiudi»", async ({ page }) => {
  await apriLApp(page, { caso: "fatta", destinazione: DI_TUTTI, inizio: null });
  await passo("«Fatto: la prossima volta apri AlgoDesign da Applicazioni, non dal file scaricato.»", async () => avviso(page).getByText(FATTO, { exact: true }).isVisible());
  await passo("«Mostra in Applicazioni» e «Chiudi», coi suggerimenti", async () => (await conSuggerimento(page, "Mostra in Applicazioni")) && (await conSuggerimento(page, "Chiudi")));
  await pulsante(page, "Mostra in Applicazioni").click();
  await passo("«Mostra in Applicazioni» mostra la copia nella sua cartella", async () => JSON.stringify((await finzione(page)).mostrate) === JSON.stringify([DI_TUTTI]));
  await pulsante(page, "Chiudi").click();
  await passo("«Chiudi» nasconde l'avviso", async () => (await avviso(page).count()) === 0);
});

test("chi non può scrivere in Applicazioni: la copia nella cartella Applicazioni dell'utente, col posto vero detto", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DELL_UTENTE, inizio: "mario" });
  await passo("la stessa proposta", async () => avviso(page).getByText(PROPONI, { exact: true }).isVisible());
  await apriLApp(page, { caso: "fatta", destinazione: DELL_UTENTE, inizio: "mario" });
  // Il Finder non mostra la cartella Applicazioni dell'utente (misurato sul Mac): «Fatto» dice come ritrovarla.
  await passo("«Fatto» dice come ritrovarla la prossima volta", async () => avviso(page).getByText("Fatto: la prossima volta apri AlgoDesign con Spotlight (⌘ Spazio, poi scrivi AlgoDesign), non dal file scaricato.", { exact: true }).isVisible());
  await passo("«Mostra nel Finder» col suggerimento, nessun «Mostra in Applicazioni»", async () => (await conSuggerimento(page, "Mostra nel Finder")) && (await pulsante(page, "Mostra in Applicazioni").count()) === 0);
  await pulsante(page, "Mostra nel Finder").click();
  await passo("«Mostra nel Finder» mostra quella copia", async () => JSON.stringify((await finzione(page)).mostrate) === JSON.stringify([DELL_UTENTE]));
});

test("la stessa versione già fra le app: nessuna copia, «Apri da Applicazioni»", async ({ page }) => {
  await apriLApp(page, { caso: "giaPresente", destinazione: DI_TUTTI, inizio: null });
  await passo("«AlgoDesign è già fra le tue app»", async () => (await avviso(page).textContent())?.startsWith("AlgoDesign è già fra le tue app") ?? false);
  await passo("nessun pulsante di copia; «Apri da Applicazioni» col suggerimento", async () => (await pulsante(page, "Copia in Applicazioni e riapri").count()) === 0 && (await conSuggerimento(page, "Apri da Applicazioni")));
  await pulsante(page, "Apri da Applicazioni").click();
  await passo("aperta quella fra le app, e questa chiusa, senza copiare", async () => riaperta(0)(page), async () => JSON.stringify(await finzione(page)));
});

for (const { nome, copia, testo } of [
  { nome: "la stessa versione", copia: { caso: "giaPresente", destinazione: DELL_UTENTE, inizio: "mario" }, testo: `AlgoDesign è già fra le tue app: apri quella. ${CON_SPOTLIGHT}` },
  { nome: "una versione più nuova", copia: { caso: "piuNuova", destinazione: DELL_UTENTE, inizio: "mario", versione: "1.2.0", propria: "1.1.1" }, testo: `Fra le tue app c'è già AlgoDesign 1.2.0, più nuova di questa (1.1.1): apri quella. ${CON_SPOTLIGHT}` },
])
  test(`chi non può scrivere in Applicazioni, con ${nome} già fra le sue app: l'avviso manda a Spotlight, mai a una cartella che il Finder non mostra`, async ({ page }) => {
    await apriLApp(page, copia);
    await passo("l'avviso dice di aprire quella, e Spotlight per la prossima volta", async () => avviso(page).getByText(testo, { exact: true }).isVisible(), async () => (await avviso(page).textContent()) ?? "");
    await passo("«Apri quella fra le tue app» col suggerimento, nessun «Apri da Applicazioni»", async () => (await conSuggerimento(page, "Apri quella fra le tue app")) && (await pulsante(page, "Apri da Applicazioni").count()) === 0);
    await pulsante(page, "Apri quella fra le tue app").click();
    await passo("aperta quella fra le app, e questa chiusa, senza copiare", async () => riaperta(0)(page), async () => JSON.stringify(await finzione(page)));
  });

test("la stessa versione fra le app ma trascinata col Finder (col segno): si propone di copiarla al suo posto", async ({ page }) => {
  await apriLApp(page, { caso: "conSegno", destinazione: DI_TUTTI, inizio: null });
  await passo("l'avviso dice che da lì macOS la bloccherebbe", async () => ((await avviso(page).textContent()) ?? "").includes("macOS la bloccherebbe"));
  await passo("«Copia in Applicazioni e riapri», nessun «Apri da Applicazioni»", async () => (await pulsante(page, "Copia in Applicazioni e riapri").count()) === 1 && (await pulsante(page, "Apri da Applicazioni").count()) === 0);
  await pulsante(page, "Copia in Applicazioni e riapri").click();
  await passo("la copia al suo posto, la riapertura e la chiusura", async () => riaperta(1)(page), async () => JSON.stringify(await finzione(page)));
});

test("una versione vecchia fra le app: «Sostituisci la versione 1.1.0»; aperta, si fa chiudere prima", async ({ page }) => {
  await apriLApp(page, { caso: "chiudiPrima", destinazione: DI_TUTTI, inizio: null, versione: "1.1.0" });
  await passo("la versione vecchia aperta: chiuderla prima, con «Controlla di nuovo»", async () => ((await avviso(page).textContent()) ?? "").includes("1.1.0") && ((await avviso(page).textContent()) ?? "").includes("è aperta") && (await conSuggerimento(page, "Controlla di nuovo")));
  await passo("nessuna sostituzione finché è aperta", async () => (await pulsante(page, "Sostituisci la versione 1.1.0").count()) === 0);
  // Ancora aperta: «Controlla di nuovo» lo dice.
  await pulsante(page, "Controlla di nuovo").click();
  await passo("ancora aperta: l'avviso lo dice", async () => ((await avviso(page).textContent()) ?? "").includes("è ancora aperta"));
  // Chiusa la vecchia, tornando alla finestra l'app ricontrolla da sola.
  await page.evaluate(() => {
    window.__finzione__.copia = { caso: "sostituisci", destinazione: "/Applications/AlgoDesign.app", inizio: null, versione: "1.1.0" };
    window.dispatchEvent(new Event("focus"));
  });
  await passo("tornando alla finestra, «Sostituisci la versione 1.1.0» col suggerimento", async () => conSuggerimento(page, "Sostituisci la versione 1.1.0"));
  await passo("la sostituzione dice che i programmi restano", async () => ((await avviso(page).textContent()) ?? "").includes("i tuoi programmi restano dove sono"));
  await pulsante(page, "Sostituisci la versione 1.1.0").click();
  await passo("la copia, la riapertura e la chiusura", async () => riaperta(1)(page), async () => JSON.stringify(await finzione(page)));
});

test("una versione che non si legge, aperta: le frasi cominciano con la maiuscola e dicono di chiuderla", async ({ page }) => {
  await apriLApp(page, { caso: "chiudiPrima", destinazione: DI_TUTTI, inizio: null, versione: null });
  await passo("chiudere quella fra le app", async () => ((await avviso(page).textContent()) ?? "").startsWith("La versione di AlgoDesign fra le tue app è aperta: chiudila"), async () => (await avviso(page).textContent()) ?? "");
  await pulsante(page, "Controlla di nuovo").click();
  await passo("ancora aperta", async () => ((await avviso(page).textContent()) ?? "").includes("«Sostituisci». È ancora aperta."), async () => (await avviso(page).textContent()) ?? "");
});

test("una versione vecchia che l'utente non può sostituire: serve chi amministra il Mac; annullata la password, torna la proposta", async ({ page }) => {
  await apriLApp(page, { caso: "sostituisci", destinazione: DI_TUTTI, inizio: null, versione: "1.1.0", amministratore: true }, { copiaRifiutata: { genere: "annullata", dettaglio: "User canceled. (-128)" } });
  await passo("l'avviso dice che serve chi amministra il Mac", async () => ((await avviso(page).textContent()) ?? "").includes("il nome e la password di chi amministra il Mac"));
  await pulsante(page, "Sostituisci la versione 1.1.0").click();
  await passo("annullata la password: nessun errore, di nuovo la proposta", async () => {
    const t = (await avviso(page).textContent()) ?? "";
    return t.includes("il nome e la password di chi amministra il Mac") && !t.includes("non è riuscita") && (await pulsante(page, "Sostituisci la versione 1.1.0").count()) === 1;
  });
  // Con la password data, la sostituzione, la riapertura e la chiusura.
  await page.evaluate(() => (window.__finzione__.copiaRifiutata = null));
  await pulsante(page, "Sostituisci la versione 1.1.0").click();
  await passo("con la password, la copia, la riapertura e la chiusura", async () => riaperta(1)(page), async () => JSON.stringify(await finzione(page)));
});

test("una versione più nuova fra le app non si sostituisce: «Apri da Applicazioni»", async ({ page }) => {
  await apriLApp(page, { caso: "piuNuova", destinazione: DI_TUTTI, inizio: null, versione: "1.2.0", propria: "1.1.1" });
  await passo("l'avviso dice le due versioni", async () => {
    const t = (await avviso(page).textContent()) ?? "";
    return t.includes("1.2.0") && t.includes("1.1.1");
  });
  await passo("nessuna copia né sostituzione; «Apri da Applicazioni»", async () => (await avviso(page).getByRole("button", { name: /Copia|Sostituisci/ }).count()) === 0 && (await pulsante(page, "Apri da Applicazioni").count()) === 1);
});

test("la copia che non riesce per lo spazio dice che cosa fare con parole sue, e «Riprova» ci riprova", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null }, { copiaRifiutata: { genere: "spazio", dettaglio: "No space left on device" } });
  await passo("il pulsante della copia", async () => pulsante(page, "Copia in Applicazioni e riapri").isVisible());
  await pulsante(page, "Copia in Applicazioni e riapri").click();
  await passo("la causa con parole sue e che cosa fare, senza il testo del sistema", async () => {
    const t = (await avviso(page).textContent()) ?? "";
    return t.includes("Il disco del Mac è pieno") && t.includes("da qui") && !t.includes("No space left");
  });
  await passo("la finestra resta aperta, e «Riprova» col suggerimento", async () => !(await finzione(page)).chiusa && (await conSuggerimento(page, "Riprova")));
  await page.evaluate(() => (window.__finzione__.copiaRifiutata = null));
  await pulsante(page, "Riprova").click();
  await passo("«Riprova» rifà la copia, poi la riapertura", async () => riaperta(1)(page), async () => JSON.stringify(await finzione(page)));
});

test("la copia senza il permesso di scrivere dice a chi chiedere, senza un «Riprova» che non può riuscire", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null }, { copiaRifiutata: { genere: "permesso", dettaglio: "Permission denied (os error 13)" } });
  await passo("il pulsante della copia", async () => pulsante(page, "Copia in Applicazioni e riapri").isVisible());
  await pulsante(page, "Copia in Applicazioni e riapri").click();
  await passo("il permesso detto con parole sue, e chi amministra il Mac", async () => {
    const t = (await avviso(page).textContent()) ?? "";
    return t.includes("Non hai il permesso di scrivere") && t.includes("chi amministra il Mac") && !t.includes("os error");
  });
  await passo("nessun «Riprova», e «Chiudi»", async () => (await pulsante(page, "Riprova").count()) === 0 && (await pulsante(page, "Chiudi").count()) === 1);
});

test("con l'interfaccia al 200% l'avviso più lungo lascia posto al flowchart, e i suoi comandi si raggiungono", async ({ page }) => {
  await page.setViewportSize({ width: Math.floor(1093 / 2), height: Math.floor(614 / 2) });
  await apriLApp(page, { caso: "sostituisci", destinazione: DI_TUTTI, inizio: null, versione: "1.1.0", amministratore: true });
  await passo("l'avviso visibile", async () => avviso(page).isVisible());
  const alta = (await avviso(page).boundingBox())!.height;
  // L'avviso compare solo sul Mac: col carattere di Linux, più largo, prende una riga in più che nessuno vedrà mai.
  const suLinux = (await page.evaluate(() => navigator.platform)).startsWith("Linux");
  await passo("l'avviso al più un terzo della finestra", async () => suLinux || alta <= 307 / 3 + 1, async () => `${alta} pixel su 307`);
  for (const nome of ["Sostituisci la versione 1.1.0", "Non ora"]) {
    await pulsante(page, nome).focus();
    await passo(`«${nome}» col fuoco si vede intero`, async () => {
      const [p, a] = [(await pulsante(page, nome).boundingBox())!, (await avviso(page).boundingBox())!];
      return p.y >= a.y - 1 && p.y + p.height <= a.y + a.height + 1;
    });
  }
});

test("insieme alla striscia della pausa: tutte e due visibili, una sopra l'altra senza coprirsi", async ({ page }) => {
  await apriLApp(page, { caso: "proponi", destinazione: DI_TUTTI, inizio: null });
  await apriLaMedia(page);
  await page.getByRole("region", { name: "Vista del flowchart", exact: true }).click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("F10");
  await expect(page.locator("[data-striscia-della-pausa]")).toBeVisible();
  await passo("l'avviso della copia ancora visibile, durante la pausa", async () => avviso(page).getByText(PROPONI, { exact: true }).isVisible());
  const [a, p] = [await avviso(page).boundingBox(), await page.locator("[data-striscia-della-pausa]").boundingBox()];
  await passo("l'avviso sopra la striscia della pausa, senza coprirla", async () => a !== null && p !== null && a.y + a.height <= p.y, async () => JSON.stringify({ a, p }));
});
