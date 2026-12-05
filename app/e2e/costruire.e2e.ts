// Gli scenari dei compiti «apro AlgoDesign per la prima volta e faccio il mio primo programma» e «scrivo i dati e disegno
// le regole, e correggo, annullo, elimino», scritti prima del codice, al portatile del laboratorio (1093 × 614) con le
// preferenze di partenza. Un passo che l'app non ha ferma la prova col marcatore «SCENARIO DI COSTRUIRE» (il passo e che
// cosa manca); ogni altro rosso è un errore della prova. Ogni passo che porta un difetto ha la sua prova, raggiunta per la
// via che esiste già: uno scenario si ferma al primo passo che manca.
//
// - Il nuovo progetto: Nome e Autore a vista, il resto dietro «Altre opzioni»; «Crea» in vista senza scorrere; dopo «Crea»
//   la riga di stato dice «Progetto nuovo, non ancora salvato (Ctrl+S)»; il testo di «È una libreria».
// - Il flowchart vuoto: sotto «Fine» «Parti aggiungendo il primo dato.»; «il primo dato» apre la scheda di un dato nuovo.
// - I «+»: visibili col puntatore del mouse fuori dal flowchart, tenui, col cerchio di 20 pixel.
// - Le righe dei dati: un «⋯» su ogni riga apre il menu della riga.
// - Il segno: l'avviso è un ⚠; il clic sul segno (riga o blocco) mostra il testo, «Spiegazione» e «Nella guida», che apre
//   la guida al capitolo.
// - La scheda di un dato nuovo: Forma e Natura dietro «Altre opzioni», la frase sul Ruolo; nessuna riga senza nome.
// - Eliminare: un dato che nessuna regola usa e un blocco si eliminano senza domande, col messaggio «Eliminato…» dal
//   bordo neutro; un caso d'uso senza domande.
// - La Lettura: «Dato da leggere» con l'elenco dei dati; nell'elenco dei blocchi la forma del blocco e il suo suggerimento.
// - La colonna dei dati larga uguale con un nome lungo, senza scorrere di lato.
// - La barra: «Incolla» spento senza appunti, «Rifai», le etichette più grandi di 11 pixel; il suggerimento di «Elimina».
// - Le finestre: «Stampa» e «Conferma» in vista senza scorrere; le Impostazioni della stessa altezza per ogni linguetta;
//   «Conferma» principale; la prima voce del separatore dei decimali con i due esempi.
//
// CHE COSA NON GUARDA: il tablet e il tocco (WebKit e la WebView2: la prova sul prodotto); il tema scuro; la lingua
// inglese (le prove di elenco per nome); i file prodotti con le tre voci dei «+» (`e2e/punti.e2e.ts`).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { it } from "../i18n/it";
import { apriEsempio, apriVuota, costruisciFinzione, voceDelMenu } from "./pagina";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1093, height: 614 }, locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

const MARCATORE = "SCENARIO DI COSTRUIRE";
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

const PERCORSO = "C:\\Documenti\\divisione.algo";
/** Un programma con un avviso sul blocco (la divisione fra interi) e sulla riga del dato (il ruolo «di lavoro»). */
const DIVISIONE = readFileSync(fileURLToPath(new URL("../casi/tappa-1/divisione-intera-in-reale.algo", import.meta.url)), "utf8");
const barra = (page: Page, nome: string) => page.getByRole("banner").getByRole("button", { name: nome, exact: true });
const vista = (page: Page) => page.getByRole("region", { name: it.vistaFlowchart, exact: true });
const tabellaDeiDati = (page: Page) => page.locator("table").filter({ has: page.locator("tr[data-dato]") }).first();
const rigaDi = (page: Page, nome: string) => page.locator("tr[data-dato]").filter({ has: page.getByRole("rowheader", { name: nome, exact: true }) });
const finestra = (page: Page, nome: string) => page.getByRole("dialog", { name: nome, exact: true });
/** In vista senza scorrere: dentro la finestra del browser e dentro la finestra di dialogo che lo contiene. */
const inVista = (l: Locator) =>
  l.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const d = el.closest('[role="dialog"]')?.getBoundingClientRect();
    return r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight && (d === undefined || (r.top >= d.top && r.bottom <= d.bottom));
  });

async function apriLaDivisione(page: Page): Promise<void> {
  await apriVuota(page, { lingua: "it" }, { argomento: PERCORSO, file: { [PERCORSO]: DIVISIONE } });
  await expect(vista(page).locator("[data-segno]").first()).toBeAttached();
}

/** Il primo dato aggiunto dalla vista dei dati, col nome dato e confermato. */
async function aggiungiIlDato(page: Page, nome: string): Promise<void> {
  await page.getByRole("button", { name: it.aggiungiDato, exact: true }).click();
  const campo = page.getByRole("textbox", { name: it.datiNome, exact: true });
  await campo.fill(nome);
  await campo.press("Enter");
  await expect(rigaDi(page, nome)).toBeVisible();
}

test("SCENARIO il nuovo progetto: Nome e Autore a vista, il resto dietro «Altre opzioni», «Crea» in vista", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await (await voceDelMenu(page, it.nuovo)).click();
  const f = finestra(page, it.progettoNuovoTitolo);
  await expect(f).toBeVisible();
  await passo("«Altre opzioni» nella finestra «Nuovo progetto», con la Descrizione nascosta", async () => (await f.getByRole("button", { name: /^Altre opzioni/ }).isVisible()) && !(await f.getByRole("textbox", { name: it.progettoDescrizione, exact: true }).isVisible()));
  await passo("«Crea» in vista senza scorrere", () => inVista(f.getByRole("button", { name: it.progettoCrea, exact: true })));
  // Con «Altre opzioni» la finestra scorre: il piede arriva al bordo, e nulla di ciò che scorre si vede sotto.
  await f.getByRole("button", { name: /^Altre opzioni/ }).click();
  await passo("il piede fisso al bordo della finestra, con «Altre opzioni» aperte", () =>
    f.evaluate((d) => {
      const piede = [...d.querySelectorAll("button")].find((b) => b.textContent === "Crea")!.parentElement!.getBoundingClientRect();
      const bordo = d.getBoundingClientRect().bottom - parseFloat(getComputedStyle(d).borderBottomWidth);
      return d.scrollHeight > d.clientHeight && Math.abs(piede.bottom - bordo) <= 1;
    }),
  );
  // Il testo di «È una libreria» parte da a che cosa serve, con un esempio, e dice come la si mette fra le librerie.
  await passo("il testo di «È una libreria» che dice a che cosa serve, con un esempio", () =>
    f
      .getByText(
        "Spunta se il progetto raccoglie procedure e funzioni da riusare in altri programmi (per esempio una «media» o un «massimo»). Poi, in «Importa procedure e funzioni…», «Aggiungi il progetto aperto» lo mette fra le librerie. Anche senza il segno se ne può importare una con «Da un altro file…».",
        { exact: true },
      )
      .isVisible(),
  );
  // Dopo «Crea» il progetto non è in un file: la riga di stato lo dice, col tasto che lo salva.
  await f.getByRole("textbox", { name: it.progettoNome, exact: true }).fill("Media dei voti");
  await f.getByRole("button", { name: it.progettoCrea, exact: true }).click();
  await expect(f).toBeHidden();
  await passo("dopo «Crea» la riga di stato che dice «Progetto nuovo, non ancora salvato (Ctrl+S)»", async () =>
    ((await page.getByRole("region", { name: it.rigaDiStato, exact: true }).locator("[data-file]").textContent()) ?? "").startsWith("Progetto nuovo, non ancora salvato (Ctrl+S)"),
  );
});

test("SCENARIO il flowchart vuoto: la frase sotto «Fine» e «il primo dato» che apre la scheda", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await passo("la frase «Parti aggiungendo il primo dato.» nella vista del flowchart", () => vista(page).getByText("Parti aggiungendo il primo dato.", { exact: true }).isVisible());
  await passo("la frase in piccolo sul «+»", () => vista(page).getByText("Il «+» fra Inizio e Fine aggiunge il primo blocco.", { exact: true }).isVisible());
  await vista(page).getByRole("button", { name: "il primo dato", exact: true }).click();
  await passo("la scheda di un dato nuovo, col fuoco sul Nome", async () => (await page.getByRole("textbox", { name: it.datiNome, exact: true }).evaluate((e) => e === document.activeElement)));
  // Scritto il primo dato, «il primo dato» non è più vero: resta la frase sul «+».
  await page.getByRole("textbox", { name: it.datiNome, exact: true }).fill("voto");
  await page.getByRole("textbox", { name: it.datiNome, exact: true }).press("Enter");
  await expect(rigaDi(page, "voto")).toBeVisible();
  await passo("col primo dato scritto, solo la frase sul «+»", async () => !(await vista(page).getByText("Parti aggiungendo il primo dato.", { exact: true }).isVisible()) && (await vista(page).getByText("Il «+» fra Inizio e Fine aggiunge il primo blocco.", { exact: true }).isVisible()));
});

test("SCENARIO i «+»: visibili a riposo, tenui, col cerchio di 20 pixel", async ({ page }) => {
  await apriLaDivisione(page);
  await page.mouse.move(2, 600);
  const punto = vista(page).locator("g[data-punto]").first();
  await passo("un «+» visibile e tenue col puntatore del mouse fuori dal flowchart", async () => {
    const opacita = Number(await punto.evaluate((g) => getComputedStyle(g).opacity));
    return opacita > 0.2 && opacita < 1;
  });
  await passo("il cerchio del «+» di 20 pixel", async () => Math.round((await punto.locator("circle").boundingBox())!.width) >= 20);
});

test("SCENARIO le righe dei dati: il «⋯» apre il menu della riga", async ({ page }) => {
  await apriLaDivisione(page);
  const riga = rigaDi(page, "m");
  await expect(riga).toBeVisible();
  const puntini = riga.getByRole("button", { name: "Comandi del dato «m»", exact: true });
  await passo("il «⋯» in fondo alla riga del dato", () => puntini.isVisible());
  await puntini.click();
  await passo("il menu della riga con «Elimina»", () => page.getByRole("menu").getByRole("menuitem", { name: it.menuElimina, exact: true }).isVisible());
  // «Elimina» in fondo, staccata: il fuoco all'apertura va sulla prima voce, e un Invio di troppo non elimina.
  await passo("«Elimina» ultima voce del menu della riga, staccata, e il fuoco non su di lei", async () => {
    const voci = page.getByRole("menu").getByRole("menuitem");
    const ultima = voci.last();
    return (
      (await ultima.textContent()) === it.menuElimina &&
      (await ultima.evaluate((v) => getComputedStyle(v).borderTopStyle)) === "solid" &&
      !(await ultima.evaluate((v) => v === document.activeElement))
    );
  });
});

test("SCENARIO il segno sulla riga: ⚠, il riquadro col testo, «Spiegazione» e «Nella guida»", async ({ page }) => {
  // Un dato che nessuna regola usa: l'avviso «Il dato non è mai usato.» sulla sua riga.
  await apriVuota(page, { lingua: "it" });
  await aggiungiIlDato(page, "x");
  const riga = rigaDi(page, "x");
  await expect(riga).toHaveAttribute("data-segno", "avviso");
  const segno = riga.getByRole("button", { name: /^Avviso:/ });
  // Il ⚠ è disegnato (un triangolo col punto esclamativo), non scritto: il carattere in certi sistemi è un'emoji.
  await passo("il segno ⚠ dell'avviso sulla riga, che si tocca", async () => (await segno.isVisible()) && (await segno.locator('[data-forma-del-segno="triangolo"]').count()) === 1);
  await passo("nessun altro segno disegnato nella cella del nome (il bollino «?» di prima)", () =>
    riga.locator("th").first().evaluate((th) => ["none", "normal"].includes(getComputedStyle(th, "::before").content)),
  );
  await passo("il bersaglio del segno di almeno 24 pixel", async () => {
    const r = (await segno.boundingBox())!;
    return r.width >= 24 && r.height >= 24;
  });
  await segno.click();
  await passo("il riquadro col testo, «Spiegazione» e «Nella guida»", async () => (await page.getByRole("button", { name: /^Spiegazione/ }).first().isVisible()) && (await page.getByRole("button", { name: /^Nella guida: «I dati»/ }).isVisible()));
});

test("SCENARIO il segno sul blocco: il riquadro e la guida aperta al capitolo", async ({ page }) => {
  await apriLaDivisione(page);
  const segno = vista(page).locator('[data-segno="avviso"]').first();
  await expect(segno).toBeVisible();
  await passo("il segno ⚠ sul blocco", async () => (await segno.getAttribute("data-forma-del-segno")) === "triangolo");
  await segno.click();
  const guida = page.getByRole("button", { name: /^Nella guida: «Come si scrivono le espressioni»/ });
  await passo("«Nella guida: «Come si scrivono le espressioni»» nel riquadro del blocco", () => guida.isVisible());
  await guida.click();
  await passo("la guida aperta al capitolo, col titolo in vista", async () => {
    const titolo = page.getByRole("dialog", { name: it.guidaTitolo, exact: true }).getByRole("heading", { name: "Come si scrivono le espressioni", exact: true });
    return (await titolo.isVisible()) && (await titolo.evaluate((h) => h.getBoundingClientRect().top >= 0));
  });
});

test("SCENARIO la scheda di un dato nuovo: Forma e Natura dietro «Altre opzioni», la frase sul Ruolo, nessuna riga senza nome", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await page.getByRole("button", { name: it.aggiungiDato, exact: true }).click();
  await expect(page.getByRole("textbox", { name: it.datiNome, exact: true })).toBeVisible();
  await passo("nessuna riga senza nome nella tabella mentre si scrive il dato", async () => (await page.locator("tr[data-dato]").count()) === 0);
  await passo("la Forma nascosta dietro «Altre opzioni»", async () => (await page.getByRole("button", { name: /^Altre opzioni/ }).isVisible()) && !(await page.getByRole("combobox", { name: it.campoForma, exact: true }).isVisible()));
  await passo("la frase sul Ruolo", () => page.getByText("Input: il programma lo legge. Output: lo scrive. Di lavoro: serve ai calcoli.", { exact: true }).isVisible());
  // Un dato che non esiste ancora non si elimina: «Annulla» lo scarta.
  await passo("nessun «Elimina il dato» sulla scheda di un dato nuovo", async () => (await page.getByRole("button", { name: it.eliminaDato, exact: true }).count()) === 0);
  // La frase allunga la voce del Ruolo: il Valore iniziale accanto resta alto come il Nome e attaccato alla sua
  // etichetta (stirato all'altezza della riga, il riquadro si allungava e scivolava in basso).
  await passo("il Valore iniziale alto come il Nome e attaccato alla sua etichetta", async () => {
    const nome = (await page.getByRole("textbox", { name: it.datiNome, exact: true }).boundingBox())!;
    const campo = page.getByRole("textbox", { name: it.datiIniziale, exact: true });
    const r = (await campo.boundingBox())!;
    const etichetta = (await campo.locator("xpath=..").getByText(it.datiIniziale, { exact: true }).boundingBox())!;
    return Math.abs(r.height - nome.height) <= 1 && r.y - (etichetta.y + etichetta.height) <= 8;
  });
  // La colonna dei dati ha una larghezza di partenza fissa: un nome lungo va a capo, il flowchart non salta.
  const colonna = page.getByRole("region", { name: it.vistaDati, exact: true }).first();
  const prima = (await colonna.boundingBox())!.width;
  const campo = page.getByRole("textbox", { name: it.datiNome, exact: true });
  await campo.fill("risultato_della_media_finale");
  await campo.press("Enter");
  await expect(rigaDi(page, "risultato_della_media_finale")).toBeVisible();
  await passo("la colonna dei dati larga uguale dopo un dato dal nome lungo, senza scorrere di lato", async () =>
    Math.abs((await colonna.boundingBox())!.width - prima) <= 1 && (await colonna.evaluate((e) => e.scrollWidth <= e.clientWidth)),
  );
});

test("SCENARIO eliminare un dato che nessuna regola usa: nessuna domanda, il messaggio dal bordo neutro, Annulla lo riporta", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await aggiungiIlDato(page, "x");
  await rigaDi(page, "x").click({ button: "right" });
  await page.getByRole("menu").getByRole("menuitem", { name: it.menuElimina, exact: true }).click();
  await expect(rigaDi(page, "x")).toHaveCount(0);
  const messaggio = page.getByRole("status").filter({ hasText: "Eliminato «x»" });
  await passo("il messaggio «Eliminato «x». Annulla nella barra (Ctrl+Z) lo riporta indietro.»", () => messaggio.isVisible());
  await passo("il bordo del messaggio non rosso", async () => {
    const [bordo, rosso] = await messaggio.evaluate((o) => {
      const prova = document.createElement("i");
      prova.style.color = "var(--disegno-falso)";
      document.body.append(prova);
      const r = getComputedStyle(prova).color;
      prova.remove();
      return [getComputedStyle(o.parentElement!).borderTopColor, r];
    });
    return bordo !== rosso;
  });
});

test("SCENARIO eliminare un blocco: nessuna domanda e il messaggio «Eliminato il blocco.»", async ({ page }) => {
  await apriLaDivisione(page);
  const blocco = vista(page).getByRole("button", { name: /7 \/ 2/ }).first();
  await blocco.click();
  await barra(page, it.elimina).click();
  await passo("il messaggio «Eliminato il blocco.»", () => page.getByRole("status").filter({ hasText: "Eliminato il blocco." }).isVisible());
});

test("SCENARIO la Lettura: «Dato da leggere» con l'elenco dei dati", async ({ page }) => {
  await apriLaDivisione(page);
  await vista(page).locator("g[data-punto]").first().click();
  const lettura = page.getByRole("menu", { name: it.elencoDeiBlocchi, exact: true }).getByRole("menuitem", { name: it.bloccoLettura, exact: true });
  // Nell'elenco la forma piccola accanto al nome e, al passaggio del mouse, che cosa fa il blocco.
  await passo("nell'elenco dei blocchi la forma della Lettura accanto al nome, e il suggerimento che dice che cosa fa", async () =>
    (await lettura.locator('svg[data-forma-del-genere="read"] polygon').count()) === 1 && (await lettura.getAttribute("title")) === it.bloccoLetturaSuggerimento,
  );
  await lettura.click();
  const campo = page.getByRole("combobox", { name: "Dato da leggere", exact: true });
  await passo("il campo «Dato da leggere»", () => campo.isVisible());
  await passo("l'elenco dei dati del campo, con «m»", () => campo.evaluate((c) => [...((c as HTMLInputElement).list?.options ?? [])].some((o) => o.value === "m")));
});

test("SCENARIO la barra: «Incolla» spento senza appunti, «Rifai», le etichette più grandi di 11 pixel", async ({ page }) => {
  await apriLaDivisione(page);
  await passo("«Incolla» nella barra, spento", async () => (await barra(page, it.incolla).getAttribute("aria-disabled")) === "true");
  await passo("«Rifai» nella barra", () => barra(page, "Rifai").isVisible());
  // «Elimina» della barra lavora sul flowchart: il suggerimento, anche col pulsante spento, dice dove si elimina un dato.
  await passo("il suggerimento di «Elimina» nella barra che dice dove si elimina un dato", async () => (await barra(page, it.elimina).getAttribute("title"))?.includes("un dato o un test si elimina dal suo «⋯»") === true);
  await passo("le etichette sotto le icone più grandi di 11 pixel", () => barra(page, it.salva).evaluate((b) => parseFloat(getComputedStyle(b.querySelector("span:last-child")!).fontSize) > 11));
});

test("SCENARIO le finestre: «Stampa» in vista senza scorrere", async ({ page }) => {
  await apriLaDivisione(page);
  await (await voceDelMenu(page, it.stampa)).click();
  const f = finestra(page, it.stampaTitolo);
  await expect(f).toBeVisible();
  await passo("«Stampa» in vista senza scorrere", () => inVista(f.getByRole("button", { name: it.stampa, exact: true })));
});

test("SCENARIO le Impostazioni: la stessa altezza per ogni linguetta e «Conferma» principale", async ({ page }) => {
  await apriVuota(page, { lingua: "it" });
  await barra(page, it.impostazioni).click();
  const f = finestra(page, it.impostazioniTitolo);
  await expect(f).toBeVisible();
  const conferma = f.getByRole("button", { name: it.progettoConferma, exact: true });
  await passo("«Conferma» in vista senza scorrere", () => inVista(conferma));
  const altezze = new Set<number>();
  for (const nome of ["Generale", "Aspetto", "Modifica", "Limiti", "Tabella di traccia", "Console"]) {
    await f.getByRole("tab", { name: nome, exact: true }).click();
    // Nel cambio la scheda di prima resta visibile un istante accanto alla nuova (misurato: la finestra più alta di una
    // scheda intera, a caso, nei due motori): si misura quando ne resta una.
    await expect(f.locator('[role="tabpanel"]:not([hidden])')).toHaveCount(1);
    await expect.poll(() => f.evaluate((d) => [...d.querySelectorAll('[role="tabpanel"]')].filter((p) => getComputedStyle(p).display !== "none").length)).toBe(1);
    altezze.add(Math.round((await f.boundingBox())!.height));
  }
  await passo(`la finestra della stessa altezza per ogni linguetta (altezze: ${[...altezze].join(", ")})`, async () => altezze.size === 1);
  await passo("«Conferma» col fondo diverso da «Annulla»", async () => {
    const fondo = (l: Locator) => l.evaluate((b) => getComputedStyle(b).backgroundColor);
    return (await fondo(conferma)) !== (await fondo(f.getByRole("button", { name: it.annullaEsc, exact: true })));
  });
  await f.getByRole("tab", { name: "Generale", exact: true }).click();
  await passo("la prima voce del separatore dei decimali con i due esempi", () => f.getByRole("radio", { name: "Come la lingua dell'interfaccia (in italiano 7,50, in inglese 7.50)", exact: true }).isVisible());
  // I linguaggi del codice generato sotto la lingua e la dimensione dell'interfaccia e del testo (il riquadro della
  // dimensione sta subito sotto la lingua): aperta «Generale», il loro titolo in vista senza scorrere la scheda.
  const linguaggi = f.getByRole("group", { name: it.linguaggiDelCodice, exact: true });
  await passo("il titolo dei «Linguaggi del codice generato» in vista senza scorrere, aperta «Generale»", () =>
    linguaggi.evaluate((g) => {
      const scheda = g.closest('[role="tabpanel"]')!;
      const r = g.querySelector(":scope > legend")!.getBoundingClientRect();
      const s = scheda.getBoundingClientRect();
      return scheda.scrollTop === 0 && r.top >= s.top && r.bottom <= s.bottom;
    }),
  );
  await passo("i linguaggi subito dopo la dimensione, e lei subito dopo la lingua", () =>
    linguaggi.evaluate(
      (g) =>
        g.previousElementSibling?.querySelector(":scope > legend")?.textContent === "Dimensione dell'interfaccia e del testo" &&
        g.previousElementSibling.previousElementSibling?.querySelector(":scope > legend")?.textContent === "Lingua",
    ),
  );
});

test("SCENARIO eliminare un caso d'uso: nessuna domanda", async ({ page }) => {
  await apriVuota(page, { lingua: "it" }, { esempi: { "1 casi.algo": DIVISIONE } });
  await apriEsempio(page, 0);
  await page.getByRole("tab", { name: /^Test \(\d+\)$/ }).click();
  const righe = page.locator("tr[data-caso]");
  await expect(righe).toHaveCount(1);
  await righe.first().click({ button: "right" });
  await page.getByRole("menu").getByRole("menuitem", { name: it.menuElimina, exact: true }).click();
  await passo("il caso eliminato senza la finestra della domanda", async () => (await page.getByRole("alertdialog").count()) === 0 && (await righe.count()) === 0);
});
