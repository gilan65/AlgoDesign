// Il catalogo dei comandi: per ogni comando il testo (una chiave del dizionario), l'icona, il tasto, il gruppo e
// i posti dove si trova. Barra, menu «Progetto» e «Aiuto» (il menu di un comando è quello del suo gruppo), riga di stato, barretta dell'esecuzione e suggerimenti al
// passaggio del puntatore si ricavano da qui, e una prova (`comandi.test.tsx`) appaia il catalogo coi comandi
// resi, nei due versi. Un comando nuovo si aggiunge qui per primo: il posto dove va lo dice il suo gruppo.
//
// - La disponibilità non è scritta qui: la dà la finestra in ogni momento (un comando senza azione è
//   raggiungibile col fuoco ma non fa nulla, `aria-disabled`).
// - Il tasto si scrive coi nomi standard (quelli di `aria-keyshortcuts`), con Ctrl: sul Mac diventa Cmd, e F9, F10 e F11
//   diventano F8, F6 e F7 (`tastoDelComando`) e si mostra coi simboli del Mac (`tastoMostrato`); lo riconoscono `modifiche.ts` e la
//   tabella per situazione di `esecuzione/tasti.ts`, che restano dove sono perché hanno regole che il catalogo
//   non porta (Cmd al posto di Ctrl, Ctrl+Maiusc+Z, che cosa fa F5 in ogni situazione): la prova controlla che
//   dicano la stessa cosa. I tasti che valgono sul blocco col fuoco (Canc, Ctrl+C, Ctrl+X) non si scrivono:
//   dalla barra non valgono.
import type { Dizionario } from "../i18n/it";
import type { icone } from "./icone";
import { sulMac, TASTI_DEL_MAC } from "./piattaforma";

/** I gruppi della barra, in ordine di lavoro; lo zoom sta nella riga di stato. */
export const GRUPPI = ["progetto", "modifica", "esecuzione", "viste", "applicazione"] as const;
export type Gruppo = (typeof GRUPPI)[number] | "zoom";
export type Posto = "barra" | "menu" | "riga di stato";

type ChiaveDelTesto = { [K in keyof Dizionario]: Dizionario[K] extends string ? K : never }[keyof Dizionario];

export interface Comando {
  readonly testo: ChiaveDelTesto;
  readonly icona: keyof typeof icone;
  /** Il tasto che fa lo stesso, coi nomi standard («Control+Shift+S»). */
  readonly tasto?: string;
  /** Il suggerimento al passaggio del puntatore del mouse, che dice che cosa succede dopo il clic, quando il nome non
   * basta: per una voce di un menu e per un pulsante della barra. */
  readonly suggerimento?: ChiaveDelTesto;
  /** Il testo di una voce di un menu quando è spenta, che dice perché (se il nome non basta). */
  readonly testoSpento?: ChiaveDelTesto;
  readonly gruppo: Gruppo;
  readonly posti: readonly Posto[];
}

export const catalogo = {
  nuovo: { testo: "nuovo", icona: "nuovo", tasto: "Control+N", gruppo: "progetto", posti: ["menu"] },
  apri: { testo: "apri", icona: "apri", tasto: "Control+O", gruppo: "progetto", posti: ["menu"] },
  // Il pulsante «Funzione», a sinistra di «Salva»: crea solo funzioni (le procedure nascono dal menu e dal flowchart).
  funzione: { testo: "comandoFunzione", icona: "funzione", gruppo: "progetto", posti: ["barra"] },
  salva: { testo: "salva", icona: "salva", tasto: "Control+S", gruppo: "progetto", posti: ["menu", "barra"] },
  salvaConNome: { testo: "salvaConNome", icona: "salvaConNome", tasto: "Control+Shift+S", gruppo: "progetto", posti: ["menu"] },
  // Segna il progetto come libreria e lo salva con nome, partendo dalla cartella delle librerie.
  salvaComeLibreria: { testo: "salvaComeLibreria", icona: "libreria", gruppo: "progetto", posti: ["menu"] },
  proprieta: { testo: "progetto", icona: "progetto", gruppo: "progetto", posti: ["menu"] },
  // Il primo record nasce da qui: il pulsante nella vista dei dati senza record c'è solo se le Impostazioni lo chiedono.
  aggiungiRecord: { testo: "aggiungiRecord", icona: "dati", gruppo: "progetto", posti: ["menu"] },
  nuovaFunzione: { testo: "nuovaProceduraOFunzione", icona: "funzione", gruppo: "progetto", posti: ["menu"] },
  funzioni: { testo: "gestisciFunzioni", icona: "funzioni", gruppo: "progetto", posti: ["menu"] },
  importa: { testo: "importaFunzioni", icona: "importa", gruppo: "progetto", posti: ["menu"] },
  esportaFlowchart: { testo: "esportaFlowchart", icona: "esporta", gruppo: "progetto", posti: ["menu"] },
  esportaTabella: { testo: "esportaTabella", testoSpento: "esportaTabellaSpenta", icona: "esporta", gruppo: "progetto", posti: ["menu"] },
  stampa: { testo: "stampa", icona: "stampa", tasto: "Control+P", gruppo: "progetto", posti: ["menu"] },
  // Chiude il progetto, non l'app: torna il progetto senza nome dell'avvio.
  chiudiProgetto: { testo: "chiudiProgetto", icona: "chiudiProgetto", gruppo: "progetto", posti: ["menu"] },
  // Chiude l'app, come la X della finestra. Non è `esci`, che esce da una chiamata durante l'esecuzione.
  esciDallApp: { testo: "esciDallApp", icona: "esciDallApp", gruppo: "progetto", posti: ["menu"] },
  annulla: { testo: "annulla", icona: "annulla", tasto: "Control+Z", gruppo: "modifica", posti: ["barra"] },
  ripeti: { testo: "ripeti", icona: "ripeti", tasto: "Control+Y", gruppo: "modifica", posti: ["barra"] },
  taglia: { testo: "taglia", icona: "taglia", gruppo: "modifica", posti: ["barra"] },
  copia: { testo: "copia", icona: "copia", gruppo: "modifica", posti: ["barra"] },
  // Incolla i blocchi tagliati o copiati dopo il blocco scelto, o nel «+» col fuoco; spento finché gli appunti sono vuoti.
  incolla: { testo: "incolla", icona: "incolla", gruppo: "modifica", posti: ["barra"] },
  elimina: { testo: "elimina", icona: "elimina", gruppo: "modifica", posti: ["barra"] },
  esegui: { testo: "esegui", icona: "esegui", tasto: "F5", gruppo: "esecuzione", posti: ["barra"] },
  passo: { testo: "unPasso", icona: "passo", tasto: "F10", gruppo: "esecuzione", posti: ["barra"] },
  animata: { testo: "animata", icona: "animata", gruppo: "esecuzione", posti: ["barra"] },
  velocita: { testo: "velocita", icona: "velocitaMedia", gruppo: "esecuzione", posti: ["barra"] },
  ferma: { testo: "ferma", icona: "ferma", tasto: "Shift+F5", gruppo: "esecuzione", posti: ["barra"] },
  punto: { testo: "puntoDiInterruzione", icona: "punto", tasto: "F9", gruppo: "esecuzione", posti: ["barra"] },
  togliPunti: { testo: "togliPunti", icona: "togliPunti", gruppo: "esecuzione", posti: ["barra"] },
  // Entra ed Esci: il passo dentro una chiamata e fuori da quella in corso; nella barra solo se il progetto ha procedure o
  // funzioni (`conChiamate` della barra), in fondo al gruppo: comparendo non spostano gli altri comandi.
  entra: { testo: "entra", icona: "entra", tasto: "F11", gruppo: "esecuzione", posti: ["barra"] },
  esci: { testo: "esci", icona: "esci", tasto: "Shift+F11", gruppo: "esecuzione", posti: ["barra"] },
  dati: { testo: "pannelloDati", icona: "dati", gruppo: "viste", posti: ["barra"] },
  tabella: { testo: "pannelloTabella", icona: "tabella", gruppo: "viste", posti: ["barra"] },
  genera: { testo: "pannelloCodice", icona: "codice", suggerimento: "pannelloCodiceSuggerimento", gruppo: "viste", posti: ["barra"] },
  impostazioni: { testo: "impostazioni", icona: "impostazioni", gruppo: "applicazione", posti: ["barra"] },
  // La guida per lo studente, anche con F1; «Per cominciare» la apre sul primo progetto passo per passo.
  guida: { testo: "guida", icona: "guida", tasto: "F1", suggerimento: "guidaSuggerimento", gruppo: "applicazione", posti: ["menu"] },
  perCominciare: { testo: "perCominciare", icona: "guida", suggerimento: "perCominciareSuggerimento", gruppo: "applicazione", posti: ["menu"] },
  // Nel menu «Aiuto» e, sotto «Apri recenti», nel menu «Progetto» (`VOCI_DEL_MENU`): due voci per lo stesso comando.
  esempi: { testo: "esempi", icona: "esempio", suggerimento: "esempiSuggerimento", gruppo: "applicazione", posti: ["menu"] },
  // Attiva e disattiva la registrazione delle esecuzioni: c'è sempre, e il testo dice che cosa farà (lo dà lo stato).
  registra: { testo: "registraAttiva", icona: "registra", gruppo: "applicazione", posti: ["menu"] },
  // Salva il file per una segnalazione, dopo averne mostrato il testo: c'è finché c'è un'esecuzione ferma, o una registrata.
  segnala: { testo: "segnalaComando", testoSpento: "segnalaComandoSpento", icona: "segnala", gruppo: "applicazione", posti: ["menu"] },
  informazioni: { testo: "informazioni", icona: "informazioni", gruppo: "applicazione", posti: ["menu"] },
  riduci: { testo: "zoomRiduci", icona: "riduci", suggerimento: "zoomRiduciSuggerimento", gruppo: "zoom", posti: ["riga di stato"] },
  cento: { testo: "zoomCento", icona: "cento", suggerimento: "zoomCentoSuggerimento", gruppo: "zoom", posti: ["riga di stato"] },
  ingrandisci: { testo: "zoomIngrandisci", icona: "ingrandisci", suggerimento: "zoomIngrandisciSuggerimento", gruppo: "zoom", posti: ["riga di stato"] },
  adatta: { testo: "zoomAdatta", icona: "adatta", gruppo: "zoom", posti: ["riga di stato"] },
} as const satisfies Record<string, Comando>;

export type IdComando = keyof typeof catalogo;

/** I comandi di un gruppo che stanno in quel posto, nell'ordine del catalogo. */
export const delGruppo = (g: Gruppo, posto: Posto): IdComando[] =>
  (Object.keys(catalogo) as IdComando[]).filter((id) => catalogo[id].gruppo === g && (catalogo[id].posti as readonly Posto[]).includes(posto));

/** La voce del menu «Progetto» che apre l'elenco dei progetti recenti (non è un comando: un sottomenu). */
export const RECENTI = "recenti";
/** Le voci del menu «Progetto»: i comandi del gruppo che stanno nel menu, con le linee che li separano; dopo «Apri» i
 * progetti recenti e gli esempi (che stanno anche nel menu «Aiuto»). Esportare e stampare subito dopo il salvataggio,
 * come nel menu «File» delle applicazioni d'ufficio: con l'interfaccia ingrandita «Stampa…» resta in vista fino al 150%
 * a 1093 × 614 (in fondo al menu andava fatta scorrere dal 125%). */
export const VOCI_DEL_MENU: readonly (IdComando | "—" | typeof RECENTI)[] = ["nuovo", "apri", RECENTI, "esempi", "—", "salva", "salvaConNome", "salvaComeLibreria", "—", "esportaFlowchart", "esportaTabella", "—", "stampa", "—", "proprieta", "—", "aggiungiRecord", "nuovaFunzione", "funzioni", "importa", "—", "chiudiProgetto", "esciDallApp"];
/** Le voci del menu «Aiuto», alla destra di «Impostazioni»: i comandi del gruppo dell'applicazione che stanno nel menu. */
export const VOCI_DELL_AIUTO: readonly (IdComando | "—")[] = ["guida", "perCominciare", "esempi", "—", "registra", "segnala", "—", "informazioni"];

/** Il tasto di un comando sulla piattaforma: sul Mac Cmd (`Meta`) al posto di Ctrl, e Ripeti è Cmd+Maiusc+Z, come
 * nel menu Modifica del Mac (Cmd+Y vale lo stesso). */
export function tastoDelComando(id: IdComando, mac = sulMac()): string | undefined {
  const t = (catalogo[id] as Comando).tasto;
  if (!mac || t === undefined) return t;
  return id === "ripeti" ? "Meta+Shift+Z" : tastoSullaPiattaforma(t, mac);
}

/** Un tasto scritto con Ctrl («Control+X») o un tasto funzione, sulla piattaforma: sul Mac col Cmd («Meta+X»), e al posto dei
 * tasti funzione che macOS tiene per sé quelli che ne fanno le veci. */
export const tastoSullaPiattaforma = (tasto: string, mac = sulMac()): string => (mac ? tasto.replace("Control", "Meta").replace(/F\d+$/, (f) => TASTI_DEL_MAC[f] ?? f) : tasto);

/** Una frase dell'interfaccia coi tasti funzione scritti com'è fuori dal Mac: sul Mac quelli del Mac («fn+F6», «fn+⇧F8»). */
export const coiTasti = (frase: string, testi: Dizionario, mac = sulMac()): string =>
  mac ? frase.replace(/(Maiusc\+|Shift\+)?\b(F\d+)\b/g, (_, maiusc: string | undefined, f: string) => tastoMostrato(tastoSullaPiattaforma(maiusc ? `Shift+${f}` : f, mac), testi, mac)) : frase;

/** I simboli del Mac per i modificatori, nell'ordine in cui macOS li scrive (⌃⌥⇧⌘), e per i tasti di cancellazione. */
const SIMBOLI_DEL_MAC: Readonly<Record<string, string>> = { Control: "⌃", Alt: "⌥", Shift: "⇧", Meta: "⌘", Backspace: "⌫", Delete: "⌦", Enter: "↩" };

/** Il tasto come si legge nella lingua dell'interfaccia: «Ctrl+Maiusc+S», «Canc», «Ctrl+Invio»; sul Mac coi simboli,
 * «⇧⌘S», «⌫», «⌘↩», e coi tasti funzione `fn`, che sulle tastiere del Mac serve: «fn+F5», «fn+⇧F5». */
export function tastoMostrato(tasto: string, testi: Dizionario, mac = sulMac()): string {
  const parti = tasto.split("+");
  if (mac) {
    const ordine = ["Control", "Alt", "Shift", "Meta"];
    const modificatori = ordine.filter((m) => parti.includes(m)).map((m) => SIMBOLI_DEL_MAC[m]);
    const tasti = parti.filter((p) => !ordine.includes(p)).map((p) => SIMBOLI_DEL_MAC[p] ?? p);
    return (tasti.some((t) => /^F\d+$/.test(t)) ? "fn+" : "") + [...modificatori, ...tasti].join("");
  }
  return parti.map((p) => (p === "Control" ? "Ctrl" : p === "Shift" ? testi.tastoMaiusc : p === "Delete" ? testi.tastoCanc : p === "Enter" ? testi.tastoInvio : p)).join("+");
}

/** Il suggerimento al passaggio del puntatore: il suggerimento del comando se ne ha uno, se no il nome; e, se c'è, il
 * tasto. */
export function suggerimento(id: IdComando, testo: string, testi: Dizionario, mac = sulMac()): string {
  const c: Comando = catalogo[id];
  const detto = c.suggerimento === undefined ? testo : testi[c.suggerimento];
  const t = tastoDelComando(id, mac);
  return t === undefined ? detto : `${detto} (${tastoMostrato(t, testi, mac)})`;
}

/** Il tasto che elimina ciò che ha il fuoco, sulla piattaforma (`tastoCheElimina` in `modifiche.ts`). */
export const tastoDiEliminazione = (mac = sulMac()): string => (mac ? "Backspace" : "Delete");
