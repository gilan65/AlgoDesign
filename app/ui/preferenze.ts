// Preferenze dell'utente: le legge e le scrive il guscio, nel file `preferenze.json` (mai `localStorage`:
// nella modalità portabile non deve restare nulla nel profilo della WebView).
//
// Contratto con il guscio:
// - `leggi_preferenze` → l'oggetto del file, oppure `null` se non c'è ancora una preferenza salvata;
// - `scrivi_preferenze` con l'argomento `{ preferenze }`, l'oggetto intero.
// Il guscio non giudica i campi: lo fa `preferenzeDa`, qui, campo per campo e sul tipo oltre che sul valore.
// Il file si può modificare a mano, e alla lettura un campo che l'app non conosce o non sa leggere vale come assente,
// lui solo: gli altri restano. Un file scritto prima che un campo esistesse non ce l'ha, ed è lo stesso caso. Alla
// scrittura, invece, il file si riscrive intero coi soli campi che l'app conosce (`fileDa`): un campo sconosciuto
// (scritto a mano, o da una versione più nuova sulla stessa chiavetta) sparisce, e un file che non si legge affatto
// (JSON rotto) vale come assente e alla prima scelta salvata è sostituito (`shell/src/preferenze.rs`).
// Fuori dal guscio (il server di sviluppo nel browser) non c'è niente da leggere né dove scrivere: le
// scelte restano nello stato dell'interfaccia fino al ricaricamento.
import { invoke } from "@tauri-apps/api/core";
import { tetti, type Tetti } from "../core/controllo/controllo";
import type { CondizioniLunghe, FormaDellaCopia, FormaDelPer, FormaDelPerOgni, ValoreRipetuto, ValoriIniziali } from "../core/disegno/impaginazione";
import { righeLunghePredefinite, type RigheLunghe } from "../core/esecuzione/esecuzione";
import { separatoriPredefiniti, type FormaDeiVettori, type FormaDelCsv, type FormaDelleMatrici, type FormaDelleTabelle, type Separatori } from "../core/esecuzione/traccia";
import { linguaggi, type Linguaggio } from "../core/genera/linguaggi";
import { limitiDellaPila, opzioniPredefinite } from "../core/progetto/modello";
import { linguaValida, type Lingua } from "../i18n/lingue";
import { coloriDa, type ColoriDeiBlocchi } from "./colori";
import { PASSI_DELLO_ZOOM, type ZoomDellInterfaccia } from "./zoom";

/** I tre insiemi di colori del disegno, ognuno in chiaro e in scuro secondo il sistema. */
export type Colori = "tenue" | "contrasto" | "bianco-e-nero";
/** Dove si scrivono i campi di un blocco: in un riquadro attaccato al blocco, o in un pannello a destra. */
export type ModoDeiBlocchi = "riquadro" | "pannello";
/** Come si modificano i dati: nella scheda sotto la riga scelta, o in ogni cella. */
export type ModoDeiDati = "scheda" | "celle";
/** Quando si chiede conferma prima di cancellare un dato: solo se qualche regola lo usa, o sempre. */
export type ConfermaDelDato = "se-usato" | "sempre";
/** Come si presentano i pulsanti della barra: l'icona col testo accanto, la sola icona (il testo al passaggio del
 * puntatore), o il testo piccolo sotto l'icona. */
export type ComandiDellaBarra = "icone-e-testo" | "icone" | "testo-sotto";

/** I separatori del CSV della tabella di traccia: quelli della lingua dell'interfaccia (finché l'utente non ne
 * sceglie uno), o uno scelto. */
export type SeparatoreCsv = "lingua" | ";" | ",";
export type DecimaliCsv = "lingua" | "," | ".";
/** Le colonne della tabella di traccia che restano ferme scorrendo di lato (oltre all'intestazione). */
export type ColonneFerme = "numero-e-regola" | "numero";
/** Come si mostra un vettore nella tabella di traccia: le colonne dei primi dieci elementi e una per gli altri, o in
 * fila in una colonna sola (la stessa forma per tutti i vettori). */
export type FormaDeiVettoriNellaTabella = Exclude<FormaDeiVettori, "per-elemento">;
/** Come la console tiene una riga più lunga dei suoi caratteri: a capo da sola, o la fine. */
export type ModoDelleRigheLunghe = RigheLunghe["modo"];
/** La velocità dell'esecuzione animata, scelta dal suo menu nella barra. */
export type VelocitaAnimata = "lenta" | "media" | "veloce";
/** Quanto dura un passo dell'esecuzione animata, in millisecondi, per ogni velocità. */
export const durataDelPasso: Readonly<Record<VelocitaAnimata, number>> = { lenta: 1000, media: 500, veloce: 200 };
/** Con lo schermo proiettato (la LIM), di quanto si ingrandisce il testo di tabella di traccia e console: ×1,25 (due
 * colonne di valori restano in vista) o ×1,5 (più leggibile dal fondo, una colonna). Scelto sulle fotografie viste dal
 * fondo dell'aula. I fattori stanno in `tema.css` (`[data-testo-proiettato]`). */
export type TestoProiettato = "125" | "150";
/** Come si vedono i «+» che aggiungono un blocco: grandi (un cerchio di 20 pixel, pensato per il tablet), piccoli (12
 * pixel), o solo col puntatore del mouse sopra il flowchart. */
export type PuntiDiInserimento = "grandi" | "piccoli" | "al-passaggio";
/** Il testo dentro i blocchi del flowchart, solo sullo schermo: normale (15 px), ×1,25 o ×1,5; linee, margini e
 * distanze del disegno restano come sono. Immagini, stampa e file non cambiano. */
export type TestoDeiBlocchi = "normale" | "125" | "150";
/** La spaziatura del testo da leggere (la guida, la tabella di traccia, la console): normale, più spaziato (lettere,
 * parole e righe un poco più distanti) o molto spaziato (le misure di WCAG 1.4.12). Solo sullo schermo. */
export type SpaziaturaDelTesto = "normale" | "piu" | "molto";
/** Le barre di scorrimento, solo sul Mac: sempre visibili (le disegna la pagina) o solo mentre si scorre, come le mostra
 * macOS di partenza. Il WebKit del Mac non legge `scrollbar-color`: senza le barre disegnate chi non scorre non vede che
 * c'è altro (misurato nel Mac virtuale 27). Su Windows e Linux le barre si vedono già e la scelta non c'è. */
export type BarreDiScorrimento = "sempre" | "scorrendo";

/** Il fattore del testo dei blocchi. */
export const fattoreDelTesto = (t: TestoDeiBlocchi): number => (t === "normale" ? 1 : Number(t) / 100);

/** Le preferenze, tutte con un valore (quelle assenti dal file prendono il predefinito). La lingua
 * no: senza preferenza la decide il sistema, all'avvio. */
export interface Scelte {
  readonly colori: Colori;
  /** I generi di blocco con un colore scelto, sopra l'insieme (`ui/colori.ts`); gli altri hanno quello dell'insieme. */
  readonly coloriDeiBlocchi: ColoriDeiBlocchi;
  readonly condizioni: CondizioniLunghe;
  readonly barra: ComandiDellaBarra;
  /** I comandi dell'esecuzione in una barretta sopra il flowchart, mentre c'è un'esecuzione. */
  readonly esecuzioneFlottante: boolean;
  readonly modoDeiBlocchi: ModoDeiBlocchi;
  readonly modoDeiDati: ModoDeiDati;
  readonly conferma: ConfermaDelDato;
  readonly limiti: Tetti;
  /** Il tetto delle chiamate (la pila delle chiamate, `call_stack_limit`) con cui nasce un progetto nuovo: all'avvio e con
   * «Nuovo». Ogni progetto ha il suo, nelle Proprietà del progetto. */
  readonly pilaDeiProgettiNuovi: number;
  /** La cartella degli esempi scelta; `null`, la predefinita. */
  readonly cartellaEsempi: string | null;
  /** La cartella delle librerie scelta; `null`, la predefinita. */
  readonly cartellaLibrerie: string | null;
  readonly separatoreCsv: SeparatoreCsv;
  /** Il separatore dei decimali dei reali che il programma mostra: console, tabella di traccia, il suo CSV, i valori sul
   * flowchart durante l'esecuzione. Il nome nel file è quello di quando valeva solo per il CSV: un file di prima si legge
   * uguale. */
  readonly decimaliCsv: DecimaliCsv;
  readonly colonneFerme: ColonneFerme;
  readonly velocitaAnimata: VelocitaAnimata;
  readonly formaDeiVettori: FormaDeiVettoriNellaTabella;
  /** Come si mostra una matrice nella tabella di traccia: una colonna per riga coi valori in fila, una colonna per
   * elemento come un vettore, o tutta in una colonna sola. */
  readonly formaDelleMatrici: FormaDelleMatrici;
  /** Come si mostra una tabella (un vettore di record) nella tabella di traccia: una colonna per record coi campi in
   * fila, una colonna per campo di ogni record come un vettore, o una colonna per campo coi record in fila. */
  readonly formaDelleTabelle: FormaDelleTabelle;
  readonly formaDelCsv: FormaDelCsv;
  readonly righeLunghe: ModoDelleRigheLunghe;
  readonly caratteriPerRiga: number;
  /** I linguaggi del codice generato che hanno una linguetta, nel loro ordine: solo quelli accesi, almeno uno. Gli altri
   * linguaggi del registro sono spenti (anche quelli che una versione dopo aggiunge). */
  readonly linguaggiDelCodice: readonly Linguaggio[];
  /** I valori iniziali dei dati nel flowchart, sotto «Inizio», o nascosti. */
  readonly valoriIniziali: ValoriIniziali;
  /** Il valore iniziale di un vettore: come nasce nella vista dei dati (un elenco, o un valore per tutti gli elementi) e
   * come si mostra il valore ripetuto. */
  readonly valoreRipetuto: ValoreRipetuto;
  /** I cicli `per` e `per ogni` nel flowchart: aperti (il `mentre` che fa lo stesso, nel riquadro) o chiusi; il `per
   * ogni` aperto con la posizione dell'elemento o a parole. */
  readonly cicliPer: FormaDelPer;
  readonly cicliPerOgni: FormaDelPerOgni;
  /** La copia di un vettore col suo nome nel flowchart, nel riquadro «copia elemento per elemento»: compatta
   * (l'assegnazione) o espansa (il `mentre` che fa la copia). */
  readonly copiaDeiVettori: FormaDellaCopia;
  /** Il riquadro dei cicli col fondo colorato (la linea resta tratteggiata). */
  readonly fondoDeiCicli: boolean;
  /** I blocchi scelti insieme con un riquadro tratteggiato intorno (il bordo su ogni blocco resta). */
  readonly riquadroDellaScelta: boolean;
  /** Nei campi di un'espressione, una parentesi o un apice aperti si chiudono da sé (`ui/chiusura.ts`). */
  readonly chiusuraAutomatica: boolean;
  /** Una Scrittura subito prima di una Lettura si mostra come la domanda della Lettura, se la console resta identica. Il
   * file non cambia. */
  readonly domandaNellaLettura: boolean;
  /** A esecuzione finita, il comando che la salva come caso d'uso: nella console e nella scheda dei casi. */
  readonly offriCasoDallEsecuzione: boolean;
  /** Dopo un errore che ha fermato il programma, col programma cambiato, «Riesegui» con le stesse letture. */
  readonly rieseguiDopoUnErrore: boolean;
  /** «Aggiungi un record» nella vista dei dati anche senza record (altrimenti il primo nasce dal menu «Progetto»). */
  readonly pulsanteDeiRecord: boolean;
  /** Lo schermo proiettato (la LIM): sullo schermo linee del flowchart più spesse, «Adatta» anche oltre il 100%, il
   * testo di tabella di traccia e console più grande. Immagini, stampa e file non cambiano. */
  readonly schermoProiettato: boolean;
  /** Con lo schermo proiettato, l'ingrandimento del testo di tabella di traccia e console. */
  readonly testoProiettato: TestoProiettato;
  /** Con lo schermo proiettato, nel flowchart il testo nero e il fondo delle forme schiarito. */
  readonly testoNeroProiettato: boolean;
  readonly puntiDiInserimento: PuntiDiInserimento;
  /** La dimensione di tutta l'interfaccia (lo zoom della pagina, `ui/zoom.ts`), anche coi tasti e dal pulsantino. */
  readonly zoomDellInterfaccia: ZoomDellInterfaccia;
  /** Il testo dei blocchi del flowchart sullo schermo. */
  readonly testoDeiBlocchi: TestoDeiBlocchi;
  /** La spaziatura del testo da leggere, anche dal pulsantino della dimensione. */
  readonly spaziatura: SpaziaturaDelTesto;
  /** Le barre di scorrimento sul Mac (altrove non conta). */
  readonly barreDiScorrimento: BarreDiScorrimento;
  /** Nel passo passo, il riquadro «Ultimo passo» accanto alla regola appena eseguita (anche dal pulsante tondo sul
   * flowchart). */
  readonly riquadroUltimoPasso: boolean;
  /** «Apri recenti»: i percorsi degli ultimi progetti aperti o salvati, il più recente per primo, al più
   * `MASSIMO_DEI_RECENTI`. */
  readonly recenti: readonly string[];
  /** L'autore scritto l'ultima volta nella domanda del primo salvataggio, proposto la volta dopo; `null`, nessuno. */
  readonly autore: string | null;
}

/** Quanti progetti ricorda «Apri recenti». */
export const MASSIMO_DEI_RECENTI = 5;

/** L'elenco dei recenti col progetto in quel percorso in cima (tolto da dove era), al più `MASSIMO_DEI_RECENTI`. */
export const conIlRecente = (recenti: readonly string[], percorso: string): readonly string[] => [percorso, ...recenti.filter((p) => p !== percorso)].slice(0, MASSIMO_DEI_RECENTI);

/** I recenti letti dal file: le stringhe non vuote, senza doppioni, al più `MASSIMO_DEI_RECENTI`; il resto non vale. */
function recentiDa(v: unknown): readonly string[] {
  if (!Array.isArray(v)) return [];
  const fuori: string[] = [];
  for (const p of v) if (typeof p === "string" && p !== "" && !fuori.includes(p)) fuori.push(p);
  return fuori.slice(0, MASSIMO_DEI_RECENTI);
}

export const scelteIniziali: Scelte = {
  colori: "tenue",
  coloriDeiBlocchi: {},
  condizioni: "su-due-righe",
  barra: "testo-sotto",
  esecuzioneFlottante: false,
  modoDeiBlocchi: "riquadro",
  modoDeiDati: "scheda",
  conferma: "se-usato",
  limiti: tetti,
  pilaDeiProgettiNuovi: opzioniPredefinite.call_stack_limit,
  cartellaEsempi: null,
  cartellaLibrerie: null,
  separatoreCsv: "lingua",
  decimaliCsv: "lingua",
  colonneFerme: "numero-e-regola",
  velocitaAnimata: "media",
  formaDeiVettori: "primi-e-altri",
  formaDelleMatrici: "per-riga",
  formaDelleTabelle: "per-record",
  formaDelCsv: "uguale",
  righeLunghe: righeLunghePredefinite.modo,
  caratteriPerRiga: righeLunghePredefinite.caratteri,
  linguaggiDelCodice: accesiDiPartenza(linguaggi),
  valoriIniziali: "mostrati",
  valoreRipetuto: "elenco",
  cicliPer: "aperto",
  cicliPerOgni: "posizione",
  copiaDeiVettori: "compatta",
  fondoDeiCicli: false,
  riquadroDellaScelta: false,
  chiusuraAutomatica: true,
  domandaNellaLettura: false,
  offriCasoDallEsecuzione: true,
  rieseguiDopoUnErrore: false,
  pulsanteDeiRecord: false,
  schermoProiettato: false,
  testoProiettato: "125",
  testoNeroProiettato: false,
  puntiDiInserimento: "grandi",
  zoomDellInterfaccia: "100",
  testoDeiBlocchi: "normale",
  spaziatura: "normale",
  barreDiScorrimento: "sempre",
  riquadroUltimoPasso: false,
  recenti: [],
  autore: null,
};

export const voci = {
  colori: ["tenue", "contrasto", "bianco-e-nero"],
  condizioni: ["su-due-righe", "su-una-riga"],
  barra: ["icone-e-testo", "icone", "testo-sotto"],
  modoDeiBlocchi: ["riquadro", "pannello"],
  modoDeiDati: ["scheda", "celle"],
  conferma: ["se-usato", "sempre"],
  separatoreCsv: ["lingua", ";", ","],
  decimaliCsv: ["lingua", ",", "."],
  colonneFerme: ["numero-e-regola", "numero"],
  velocitaAnimata: ["lenta", "media", "veloce"],
  formaDeiVettori: ["primi-e-altri", "in-fila"],
  formaDelleMatrici: ["per-riga", "per-elemento", "in-fila"],
  formaDelleTabelle: ["per-record", "per-elemento", "per-campo"],
  formaDelCsv: ["uguale", "per-elemento"],
  righeLunghe: ["a-capo", "la-fine"],
  valoriIniziali: ["mostrati", "nascosti"],
  valoreRipetuto: ["elenco", "un-valore"],
  cicliPer: ["aperto", "chiuso"],
  cicliPerOgni: ["posizione", "parole", "chiuso"],
  copiaDeiVettori: ["compatta", "espansa"],
  testoProiettato: ["125", "150"],
  puntiDiInserimento: ["grandi", "piccoli", "al-passaggio"],
  zoomDellInterfaccia: PASSI_DELLO_ZOOM,
  testoDeiBlocchi: ["normale", "125", "150"],
  spaziatura: ["normale", "piu", "molto"],
  barreDiScorrimento: ["sempre", "scorrendo"],
} as const satisfies {
  [K in
    | "colori"
    | "condizioni"
    | "barra"
    | "modoDeiBlocchi"
    | "modoDeiDati"
    | "conferma"
    | "separatoreCsv"
    | "decimaliCsv"
    | "colonneFerme"
    | "velocitaAnimata"
    | "formaDeiVettori"
    | "formaDelleMatrici"
    | "formaDelleTabelle"
    | "formaDelCsv"
    | "righeLunghe"
    | "valoriIniziali"
    | "valoreRipetuto"
    | "cicliPer"
    | "cicliPerOgni"
    | "copiaDeiVettori"
    | "testoProiettato"
    | "puntiDiInserimento"
    | "zoomDellInterfaccia"
    | "testoDeiBlocchi"
    | "spaziatura"
    | "barreDiScorrimento"]: readonly Scelte[K][];
};

/** I separatori del CSV in uso: quelli scelti, o quelli della lingua. */
export function separatoriDelCsv(s: Scelte, lingua: Lingua): Separatori {
  const dellaLingua = separatoriPredefiniti[lingua];
  return { campo: s.separatoreCsv === "lingua" ? dellaLingua.campo : s.separatoreCsv, decimali: s.decimaliCsv === "lingua" ? dellaLingua.decimali : s.decimaliCsv };
}

/** I limiti accettati per ciascun tetto: un intero da 1 al massimo, che è anche il predefinito (i limiti si possono
 * solo abbassare). Un vettore o una stringa più lunghi, cambiati in un ciclo, costano secondi e centinaia di MB alla
 * tabella di traccia, che tiene i valori di ogni riga: 1000 elementi, 1000 caratteri, 10 000 caratteri in tutto per
 * un vettore di stringhe (1000 stringhe da 1000 bloccavano la finestra 30 s, misurato). I caratteri di un vettore di
 * stringhe non scendono sotto gli elementi di un vettore (`minimoDeiCaratteri`): il vettore più lungo permesso entra
 * sempre, con stringhe di un carattere. */
export const intervalli = {
  elementiDiUnVettore: { minimo: 1, massimo: 1000 },
  lunghezzaDiUnaStringa: { minimo: 1, massimo: 1000 },
  caratteriDiUnVettoreDiStringhe: { minimo: 1, massimo: 10_000 },
} as const satisfies Record<keyof Tetti, { minimo: number; massimo: number }>;

/** Il minimo di un limite con gli elementi di un vettore scelti: per i caratteri di un vettore di stringhe sono gli
 * elementi, per gli altri quello di `intervalli`. */
export const minimoDel = (chiave: keyof Tetti, elementi: number): number => (chiave === "caratteriDiUnVettoreDiStringhe" ? elementi : intervalli[chiave].minimo);

/** I caratteri di una riga della console: oltre, la riga va a capo da sola o se ne tiene la fine. */
export const caratteriPerRiga = { minimo: 50, massimo: 1000 } as const;

export function caratteriValidi(valore: unknown): valore is number {
  return typeof valore === "number" && Number.isInteger(valore) && valore >= caratteriPerRiga.minimo && valore <= caratteriPerRiga.massimo;
}

/** Un tetto delle chiamate valido per i progetti nuovi: un intero dei valori che il file del progetto ammette. */
export function pilaValida(valore: unknown): valore is number {
  return typeof valore === "number" && Number.isInteger(valore) && valore >= limitiDellaPila.minimo && valore <= limitiDellaPila.massimo;
}

/** I linguaggi accesi letti dal file: gli identificatori del registro, nell'ordine scritto e senza ripetizioni (uno che
 * l'app non conosce si ignora); senza almeno uno, `undefined`. */
export function linguaggiDa(valore: unknown): readonly Linguaggio[] | undefined {
  if (!Array.isArray(valore)) return undefined;
  const noti: readonly string[] = linguaggi.map((v) => v.id);
  const letti = [...new Set(valore.filter((x): x is Linguaggio => typeof x === "string" && noti.includes(x)))];
  return letti.length > 0 ? letti : undefined;
}

/** I linguaggi accesi per chi non ha ancora scelto: quelli di partenza del registro, nel suo ordine. Uno aggiunto da una
 * versione dopo non è di partenza: nasce spento, in fondo al menu. */
export function accesiDiPartenza<T extends string>(registro: readonly { readonly id: T; readonly diPartenza: boolean }[]): readonly T[] {
  return registro.filter((v) => v.diPartenza).map((v) => v.id);
}

/** Le righe del menu dei linguaggi nelle Impostazioni: gli accesi nel loro ordine, poi gli spenti in quello del registro. */
export const righeDelMenu = (accesi: readonly Linguaggio[]): readonly Linguaggio[] => [...accesi, ...linguaggi.map((v) => v.id).filter((id) => !accesi.includes(id))];

/** Come la console tiene le righe lunghe, per l'esecuzione. */
export const righeLungheDi = (s: Scelte): RigheLunghe => ({ caratteri: s.caratteriPerRiga, modo: s.righeLunghe });

/** Un limite valido: un intero fra il minimo (con gli elementi di un vettore scelti, se li si dà) e il massimo. */
export function limiteValido(chiave: keyof Tetti, valore: unknown, elementi: number = intervalli.elementiDiUnVettore.minimo): valore is number {
  return typeof valore === "number" && Number.isInteger(valore) && valore >= minimoDel(chiave, elementi) && valore <= intervalli[chiave].massimo;
}

const uno = <V extends string>(ammessi: readonly V[], valore: unknown): V | undefined =>
  typeof valore === "string" && (ammessi as readonly string[]).includes(valore) ? (valore as V) : undefined;

const oggetto = (v: unknown): Record<string, unknown> | undefined => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : undefined);

/** Le preferenze lette dal file: ogni campo per sé, e quello che non si legge prende il predefinito (la
 * lingua resta assente: la decide il sistema). I caratteri di un vettore di stringhe sotto gli elementi letti non
 * valgono; lo spazio in KiB scritto da una versione di prima non si legge più, né le due caselle della guida (la
 * ricerca e la finestra da spostare), tolte: la ricerca c'è sempre e la guida sta ferma a destra. */
export function preferenzeDa(file: unknown): { lingua: Lingua | undefined; scelte: Scelte } {
  const f = oggetto(file) ?? {};
  const limiti = oggetto(f.limiti) ?? {};
  const elementi = limiteValido("elementiDiUnVettore", limiti.elementiDiUnVettore) ? limiti.elementiDiUnVettore : tetti.elementiDiUnVettore;
  const limite = (k: keyof Tetti) => (limiteValido(k, limiti[k], elementi) ? (limiti[k] as number) : tetti[k]);
  const cartella = (v: unknown) => (typeof v === "string" && v !== "" ? v : null);
  return {
    lingua: linguaValida(f.lingua) ? f.lingua : undefined,
    scelte: {
      colori: uno(voci.colori, f.colori) ?? scelteIniziali.colori,
      coloriDeiBlocchi: coloriDa(f.coloriDeiBlocchi),
      condizioni: uno(voci.condizioni, f.condizioni) ?? scelteIniziali.condizioni,
      barra: uno(voci.barra, f.barra) ?? scelteIniziali.barra,
      esecuzioneFlottante: typeof f.esecuzioneFlottante === "boolean" ? f.esecuzioneFlottante : scelteIniziali.esecuzioneFlottante,
      modoDeiBlocchi: uno(voci.modoDeiBlocchi, f.modoDeiBlocchi) ?? scelteIniziali.modoDeiBlocchi,
      modoDeiDati: uno(voci.modoDeiDati, f.modoDeiDati) ?? scelteIniziali.modoDeiDati,
      conferma: uno(voci.conferma, f.conferma) ?? scelteIniziali.conferma,
      limiti: { elementiDiUnVettore: limite("elementiDiUnVettore"), lunghezzaDiUnaStringa: limite("lunghezzaDiUnaStringa"), caratteriDiUnVettoreDiStringhe: limite("caratteriDiUnVettoreDiStringhe") },
      pilaDeiProgettiNuovi: pilaValida(f.pilaDeiProgettiNuovi) ? f.pilaDeiProgettiNuovi : scelteIniziali.pilaDeiProgettiNuovi,
      cartellaEsempi: cartella(f.cartellaEsempi),
      cartellaLibrerie: cartella(f.cartellaLibrerie),
      separatoreCsv: uno(voci.separatoreCsv, f.separatoreCsv) ?? scelteIniziali.separatoreCsv,
      decimaliCsv: uno(voci.decimaliCsv, f.decimaliCsv) ?? scelteIniziali.decimaliCsv,
      colonneFerme: uno(voci.colonneFerme, f.colonneFerme) ?? scelteIniziali.colonneFerme,
      velocitaAnimata: uno(voci.velocitaAnimata, f.velocitaAnimata) ?? scelteIniziali.velocitaAnimata,
      formaDeiVettori: uno(voci.formaDeiVettori, f.formaDeiVettori) ?? scelteIniziali.formaDeiVettori,
      formaDelleMatrici: uno(voci.formaDelleMatrici, f.formaDelleMatrici) ?? scelteIniziali.formaDelleMatrici,
      formaDelleTabelle: uno(voci.formaDelleTabelle, f.formaDelleTabelle) ?? scelteIniziali.formaDelleTabelle,
      formaDelCsv: uno(voci.formaDelCsv, f.formaDelCsv) ?? scelteIniziali.formaDelCsv,
      righeLunghe: uno(voci.righeLunghe, f.righeLunghe) ?? scelteIniziali.righeLunghe,
      caratteriPerRiga: caratteriValidi(f.caratteriPerRiga) ? f.caratteriPerRiga : scelteIniziali.caratteriPerRiga,
      linguaggiDelCodice: linguaggiDa(f.linguaggiDelCodice) ?? scelteIniziali.linguaggiDelCodice,
      valoriIniziali: uno(voci.valoriIniziali, f.valoriIniziali) ?? scelteIniziali.valoriIniziali,
      valoreRipetuto: uno(voci.valoreRipetuto, f.valoreRipetuto) ?? scelteIniziali.valoreRipetuto,
      cicliPer: uno(voci.cicliPer, f.cicliPer) ?? scelteIniziali.cicliPer,
      cicliPerOgni: uno(voci.cicliPerOgni, f.cicliPerOgni) ?? scelteIniziali.cicliPerOgni,
      copiaDeiVettori: uno(voci.copiaDeiVettori, f.copiaDeiVettori) ?? scelteIniziali.copiaDeiVettori,
      fondoDeiCicli: typeof f.fondoDeiCicli === "boolean" ? f.fondoDeiCicli : scelteIniziali.fondoDeiCicli,
      riquadroDellaScelta: typeof f.riquadroDellaScelta === "boolean" ? f.riquadroDellaScelta : scelteIniziali.riquadroDellaScelta,
      chiusuraAutomatica: typeof f.chiusuraAutomatica === "boolean" ? f.chiusuraAutomatica : scelteIniziali.chiusuraAutomatica,
      domandaNellaLettura: typeof f.domandaNellaLettura === "boolean" ? f.domandaNellaLettura : scelteIniziali.domandaNellaLettura,
      offriCasoDallEsecuzione: typeof f.offriCasoDallEsecuzione === "boolean" ? f.offriCasoDallEsecuzione : scelteIniziali.offriCasoDallEsecuzione,
      rieseguiDopoUnErrore: typeof f.rieseguiDopoUnErrore === "boolean" ? f.rieseguiDopoUnErrore : scelteIniziali.rieseguiDopoUnErrore,
      pulsanteDeiRecord: typeof f.pulsanteDeiRecord === "boolean" ? f.pulsanteDeiRecord : scelteIniziali.pulsanteDeiRecord,
      schermoProiettato: typeof f.schermoProiettato === "boolean" ? f.schermoProiettato : scelteIniziali.schermoProiettato,
      testoProiettato: uno(voci.testoProiettato, f.testoProiettato) ?? scelteIniziali.testoProiettato,
      testoNeroProiettato: typeof f.testoNeroProiettato === "boolean" ? f.testoNeroProiettato : scelteIniziali.testoNeroProiettato,
      puntiDiInserimento: uno(voci.puntiDiInserimento, f.puntiDiInserimento) ?? scelteIniziali.puntiDiInserimento,
      zoomDellInterfaccia: uno(voci.zoomDellInterfaccia, f.zoomDellInterfaccia) ?? scelteIniziali.zoomDellInterfaccia,
      testoDeiBlocchi: uno(voci.testoDeiBlocchi, f.testoDeiBlocchi) ?? scelteIniziali.testoDeiBlocchi,
      spaziatura: uno(voci.spaziatura, f.spaziatura) ?? scelteIniziali.spaziatura,
      barreDiScorrimento: uno(voci.barreDiScorrimento, f.barreDiScorrimento) ?? scelteIniziali.barreDiScorrimento,
      riquadroUltimoPasso: typeof f.riquadroUltimoPasso === "boolean" ? f.riquadroUltimoPasso : scelteIniziali.riquadroUltimoPasso,
      recenti: recentiDa(f.recenti),
      autore: typeof f.autore === "string" && f.autore.trim() !== "" ? f.autore : null,
    },
  };
}

/** L'oggetto da scrivere: la lingua e ogni scelta (le cartelle e l'autore solo se ci sono). */
export function fileDa(lingua: Lingua, s: Scelte): Record<string, unknown> {
  return {
    lingua,
    colori: s.colori,
    coloriDeiBlocchi: { ...s.coloriDeiBlocchi },
    condizioni: s.condizioni,
    barra: s.barra,
    esecuzioneFlottante: s.esecuzioneFlottante,
    modoDeiBlocchi: s.modoDeiBlocchi,
    modoDeiDati: s.modoDeiDati,
    conferma: s.conferma,
    limiti: { ...s.limiti },
    pilaDeiProgettiNuovi: s.pilaDeiProgettiNuovi,
    ...(s.cartellaEsempi !== null ? { cartellaEsempi: s.cartellaEsempi } : {}),
    ...(s.cartellaLibrerie !== null ? { cartellaLibrerie: s.cartellaLibrerie } : {}),
    separatoreCsv: s.separatoreCsv,
    decimaliCsv: s.decimaliCsv,
    colonneFerme: s.colonneFerme,
    velocitaAnimata: s.velocitaAnimata,
    formaDeiVettori: s.formaDeiVettori,
    formaDelleMatrici: s.formaDelleMatrici,
    formaDelleTabelle: s.formaDelleTabelle,
    formaDelCsv: s.formaDelCsv,
    righeLunghe: s.righeLunghe,
    caratteriPerRiga: s.caratteriPerRiga,
    linguaggiDelCodice: [...s.linguaggiDelCodice],
    valoriIniziali: s.valoriIniziali,
    valoreRipetuto: s.valoreRipetuto,
    cicliPer: s.cicliPer,
    cicliPerOgni: s.cicliPerOgni,
    copiaDeiVettori: s.copiaDeiVettori,
    fondoDeiCicli: s.fondoDeiCicli,
    riquadroDellaScelta: s.riquadroDellaScelta,
    chiusuraAutomatica: s.chiusuraAutomatica,
    domandaNellaLettura: s.domandaNellaLettura,
    offriCasoDallEsecuzione: s.offriCasoDallEsecuzione,
    rieseguiDopoUnErrore: s.rieseguiDopoUnErrore,
    pulsanteDeiRecord: s.pulsanteDeiRecord,
    schermoProiettato: s.schermoProiettato,
    testoProiettato: s.testoProiettato,
    testoNeroProiettato: s.testoNeroProiettato,
    puntiDiInserimento: s.puntiDiInserimento,
    zoomDellInterfaccia: s.zoomDellInterfaccia,
    testoDeiBlocchi: s.testoDeiBlocchi,
    spaziatura: s.spaziatura,
    barreDiScorrimento: s.barreDiScorrimento,
    riquadroUltimoPasso: s.riquadroUltimoPasso,
    recenti: [...s.recenti],
    ...(s.autore !== null ? { autore: s.autore } : {}),
  };
}

// `isTauri()` non basta: la finzione di Playwright (`mockIPC`) imposta `__TAURI_INTERNALS__` ma non
// `isTauri`, e sotto la finzione i comandi devono partire come nel guscio vero.
function nelGuscio(): boolean {
  return "__TAURI_INTERNALS__" in window;
}

export async function leggiPreferenze(): Promise<unknown> {
  return nelGuscio() ? invoke<unknown>("leggi_preferenze") : null;
}

export async function scriviPreferenze(lingua: Lingua, scelte: Scelte): Promise<void> {
  if (nelGuscio()) await invoke("scrivi_preferenze", { preferenze: fileDa(lingua, scelte) });
}
