// La tabella di traccia nella colonna dell'esecuzione: le righe le dà il nucleo (`TabellaMostrata`, coi testi
// delle celle già scritti, gli stessi del CSV): qui non si ricalcola nulla. La riga corrente è l'ultima, quella coi
// valori di adesso (in pausa su un'azione, i valori dopo quella di prima), detta agli ausili (`aria-current`) e con
// l'aspetto delle altre: il giallo del blocco corrente, «da fare», sta sulla riga «▶» della prossima azione, sotto di
// lei, che non è un'azione. Restano in vista, senza scorrimento animato; di lato la tabella scorre fino alla colonna
// del passo (il dato cambiato), che è segnata, e l'ordine delle colonne non cambia. Le celle cambiate con l'azione sono segnate, quelle
// senza valore dicono «non inizializzata». Oltre 1000 righe restano la riga 0 e le ultime 1000, e una riga sopra
// la tabella dice quante non ci sono più. Un vettore ha la forma scelta nelle Impostazioni (le colonne dei primi
// dieci e una per gli altri, o in fila in una colonna sola): le celle le scrive il nucleo, e una riga sopra la tabella,
// scritta anche lei dal nucleo, dice che cosa si vede e che cosa ha il CSV. In fila la cella si taglia (ne disegna i
// primi `CARATTERI_IN_FILA`, più di quanti ne mostra la colonna più larga) e il testo intero sta nel suo `title` (il suggerimento del sistema ne mostra l'inizio: misurato, in Chromium i primi 146
// elementi di 1000); l'elemento cambiato è segnato lui, non la cella. Scorrendo di lato restano
// ferme l'intestazione, il numero e la regola (o solo il numero: scelta delle Impostazioni), e coprono ciò che
// scorre sotto.
//
// Con procedure e funzioni l'intestazione ha una riga in più coi gruppi: il programma principale (o la funzione eseguita
// da sola), poi la condizione e lo scritto fuori dai gruppi, poi un gruppo per funzione; il clic sul nome di un gruppo lo
// chiude in una colonna sola («⋯» dove la funzione è attiva, segnata dove un suo dato cambia) e lo riapre, e la scelta
// resta per le esecuzioni dopo. Ogni riga ha lo sfondo del suo livello di chiamata (quattro tinte del tema che si
// ripetono; il livello 0 ha quello della tabella), sotto la cella cambiata e la riga corrente, che restano come sono. La
// ripresa dell'azione di chi chiama, dopo il ritorno da una funzione chiamata nella sua espressione, ripete il numero
// dell'azione: le righe si riconoscono dalla loro chiave.
//
// Le colonne le dispone l'utente (`colonne.ts`): ognuna si allarga e si stringe trascinando il bordo destro della sua
// intestazione, e tranne il numero e la regola si spostano trascinando l'intestazione (le colonne di un vettore
// insieme); dalla tastiera, il menu della colonna (Invio, il tasto Menu o Maiusc+F10 sull'intestazione col fuoco, le
// frecce per passare da una all'altra; il tasto destro col puntatore). Una larghezza scelta sta in una variabile CSS del
// contenitore, letta dalle celle della sua colonna: cambiandola le righe non si ridisegnano. Mentre si trascina, il posto
// si calcola dai bordi delle intestazioni misurati alla presa e dallo scorrimento, mai dal documento a ogni movimento.
//
// Le righe già mostrate non si ridisegnano: il nucleo dà per ognuna sempre lo stesso oggetto, e una riga cambia
// solo quando smette (o comincia) di essere la corrente. Durante «tutto insieme» la tabella resta ferma e si
// aggiorna alla fermata: ridisegnarla a ogni fetta rendeva la corsa 7-10 volte più lenta (misurato). Quante volte si è
// disegnata lo dice `data-ridisegni`, che le prove nei motori contano: un tempo dipende dalla macchina, un conto no.
// Oltre 200 righe si disegnano solo quelle in vista, più un margine sopra e sotto, e al posto delle altre una riga
// vuota alta quanto loro: mille righe disegnate in un colpo alla fine di «tutto insieme» fermavano la finestra più di un secondo
// (misurato: 1,1 s con un vettore in fila, 1,9 s con un vettore di stringhe lunghe in WebKit). Senza un motore che
// disegna (nessuna altezza) le righe si disegnano tutte.
//
// Un valore si scrive a mano sulla riga corrente, quando chi chiama passa `gesto`: col doppio clic o, dalla tastiera, con Tab, le frecce di lato e Invio. Il campo sta nella cella e
// propone il valore come lo accetta una lettura (lo dà il nucleo, `bersagli`); una cella con più valori apre prima l'elenco dei suoi elementi. Invio e il clic fuori confermano, Esc
// annulla, lo stesso testo è come annullare, un valore rifiutato lascia il campo aperto. La cella modificata ha il suo colore e, accanto al valore, quello di prima: solo sulla riga
// della modifica. Un ascoltatore solo sul corpo della tabella: le righe non ne hanno, e quelle sopra la corrente non hanno né il segno del gesto né il giro del Tab.
import {
  memo,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type SetStateAction,
} from "react";
import type { BersagliDiUnaCella, ElementoDellaCella, RigaMostrata, TabellaMostrata, TestiDellaTraccia, Traccia } from "../../core/esecuzione/traccia";
import { nomina } from "../../core/modifica/rinomina";
import type { Dizionario } from "../../i18n/it";
import { dizionari, riempi, type Lingua } from "../../i18n/lingue";
import { MenuNelPunto } from "../dati/MenuDellaRiga";
import { tastoDellEsecuzione } from "./tasti";
import { testiDelDisegno } from "../disegno/testi";
import { SegnoDiApertura } from "../Triangolo";
import type { ColonneFerme } from "../preferenze";
import {
  colonneMostrate,
  CONDIZIONE,
  conIlGruppoIn,
  conLaRegione,
  gruppiDellaRegione,
  limitata,
  PASSO_DELLA_LARGHEZZA,
  postoDelPuntatore,
  RADICE,
  REGOLA,
  SCRIVE,
  spostato,
  stessoOrdine,
  LARGHEZZA_MASSIMA,
  LARGHEZZA_MINIMA,
  type ColonnaMostrata,
  type Disposizione,
} from "./colonne";
import stili from "./TabellaDiTraccia.module.css";

/** Le parole della tabella e del suo CSV nella lingua dell'interfaccia; la regola si scrive come nel disegno. */
export function testiDellaTraccia(lingua: Lingua): TestiDellaTraccia {
  const d = dizionari[lingua];
  return {
    ...testiDelDisegno(lingua),
    numero: d.tracciaNumero,
    livello: d.tracciaLivello,
    regola: d.tracciaRegola,
    restituisce: d.tracciaRestituisce,
    ripresa: d.tracciaRipresa,
    restituito: d.tracciaRestituito,
    condizione: d.tracciaCondizione,
    scrive: d.tracciaScrive,
    nonInizializzata: d.tracciaNonInizializzata,
    letto: d.tracciaLetto,
    tipi: { integer: d.tipoIntero, real: d.tipoReale, character: d.tipoCarattere, string: d.tipoStringa, boolean: d.tipoBooleano },
    spiegazione: {
      primiEAltri: (nome, n, primi, colonna) => riempi(d.tracciaVettorePrimiEAltri, { nome, n: n.toLocaleString(lingua), primi: String(primi), colonna }),
      inFila: (nome, n) => riempi(n === 1 ? d.tracciaVettoreInFilaUno : d.tracciaVettoreInFila, { nome, n: n.toLocaleString(lingua) }),
      perRiga: (nome, righe, colonne) => riempi(d.tracciaMatricePerRiga, { nome, righe: righe.toLocaleString(lingua), colonne: colonne.toLocaleString(lingua) }),
      primeEAltre: (nome, righe, colonne, prime, colonna) =>
        riempi(d.tracciaMatricePrimeEAltre, { nome, righe: righe.toLocaleString(lingua), colonne: colonne.toLocaleString(lingua), prime: String(prime), colonna }),
      matriceInFila: (nome, righe, colonne) => riempi(d.tracciaMatriceInFila, { nome, righe: righe.toLocaleString(lingua), colonne: colonne.toLocaleString(lingua) }),
      perRecord: (nome, record) => riempi(d.tracciaTabellaPerRecord, { nome, record: record.toLocaleString(lingua) }),
      primiRecordEAltri: (nome, record, primi, colonna) => riempi(d.tracciaTabellaPrimiRecordEAltri, { nome, record: record.toLocaleString(lingua), primi: String(primi), colonna }),
      perCampo: (nome, record) => riempi(d.tracciaTabellaPerCampo, { nome, record: record.toLocaleString(lingua) }),
      tabellaPrimiEAltri: (nome, record, valori, primi, colonna) =>
        riempi(d.tracciaTabellaPrimiEAltri, { nome, record: record.toLocaleString(lingua), valori: valori.toLocaleString(lingua), primi: String(primi), colonna }),
      csvUguale: d.tracciaCsvUguale,
      csvPerElemento: d.tracciaCsvPerElemento,
    },
    valoriModificati: d.tracciaValoriModificati,
    era: d.tracciaEra,
    eraDi: d.tracciaEraDi,
  };
}

/** Oltre queste righe la tabella disegna solo quelle in vista. */
const RIGHE_TUTTE = 200;
/** Le righe disegnate oltre quelle in vista, sopra e sotto. */
const MARGINE = 20;
/** L'altezza di una riga prima della prima misura, in px. */
const ALTEZZA_STIMATA = 20;
/** I caratteri di un vettore in fila che la cella disegna: più di quanti ne mostra la colonna più larga
 * (`LARGHEZZA_MASSIMA`, 640 px, circa 130 caratteri), quindi la cella appare uguale a ogni larghezza; il resto lo taglia
 * comunque il CSS, e il testo intero sta nel `title`. Disegnati tutti (8534 caratteri per un vettore di 1000 interi, in
 * ogni riga in vista) fermavano la finestra di WebKitGTK per 1161 ms alla fine della corsa (misurato sulla macchina
 * Linux della CI, senza scheda grafica). */
const CARATTERI_IN_FILA = 200;

/** I pezzi di una cella in fila fino a `CARATTERI_IN_FILA` caratteri, l'ultimo tagliato se serve; un elemento cambiato
 * oltre quel punto non si disegna (la cella non lo mostrerebbe). Si contano i punti di codice: il taglio non spezza un
 * carattere. */
export function pezziDisegnati<P extends { readonly testo: string }>(pezzi: readonly P[]): P[] {
  const disegnati: P[] = [];
  let resto = CARATTERI_IN_FILA;
  for (const p of pezzi) {
    if (resto <= 0) break;
    const caratteri = [...p.testo];
    disegnati.push(caratteri.length <= resto ? p : { ...p, testo: caratteri.slice(0, resto).join("") });
    resto -= caratteri.length;
  }
  return disegnati;
}
/** I caratteri del valore di un elemento nell'elenco di una cella. */
const CARATTERI_NELL_ELENCO = 24;
/** Di quanto si muove il puntatore prima che la pressione su un'intestazione diventi un trascinamento, in px. */
const SOGLIA_DEL_TRASCINAMENTO = 5;
/** Vicino al bordo dello scorrimento, durante un trascinamento la tabella scorre di tanto a ogni movimento, in px. */
const BORDO_CHE_SCORRE = 24;
const PASSO_DELLO_SCORRIMENTO = 16;

/** La variabile CSS della larghezza di una colonna: la regola, o la cella `n` della riga del nucleo. */
const variabile = (cella: number | "regola") => `--larghezza-${cella}`;

/** La larghezza di una colonna: quella scelta, se c'è, altrimenti quella del contenuto (la regola, al più 13rem). Una
 * cella in fila ha il suo tetto (`--fila`), che la larghezza scelta sostituisce. */
const stileDella = (cella: number | "regola"): CSSProperties => {
  const v = variabile(cella);
  return {
    width: `var(${v}, auto)`,
    minWidth: `var(${v}, 0px)`,
    // Il tetto della regola cresce col testo dello schermo proiettato (`tema.css`), o la regola si taglierebbe prima.
    maxWidth: `var(${v}, ${cella === "regola" ? "calc(13rem * var(--testo-proiettato, 1))" : "none"})`,
    ...(cella === "regola" ? {} : ({ "--fila": `var(${v}, 26ch)` } as CSSProperties)),
  };
};
const stileDellaRegola = stileDella("regola");

/** Una colonna dopo la regola come la disegnano le righe: la cella della riga del nucleo e lo stile della larghezza; o un
 * gruppo chiuso, in una colonna sola: le sue celle e, se la sua funzione è fra quelle che si possono chiamare, il suo posto
 * fra le attive della riga (la radice è sempre attiva). */
type CellaMostrata =
  | { readonly cella: number; readonly stile: CSSProperties }
  | { readonly chiuso: string; readonly celle: readonly number[]; readonly attiva?: number };

/** Gli sfondi dei livelli di chiamata, che si ripetono: il livello 0 ha lo sfondo della tabella. */
export const SFONDI_DEI_LIVELLI = 4;
export const sfondoDelLivello = (livello: number): number | undefined => (livello === 0 ? undefined : ((livello - 1) % SFONDI_DEI_LIVELLI) + 1);

/** Il gesto sulla riga corrente: che cosa offre una cella, come si scrive un valore (`false` se è rifiutato, e chi lo fa lo dice), che cosa dire quando una cella non si modifica, e
 * dove va il fuoco a campo chiuso, se non alla cella (una lettura aperta lo vuole nella sua riga). */
export interface GestoDellaCella {
  readonly bersagli: (cella: number) => BersagliDiUnaCella;
  readonly scrivi: (e: ElementoDellaCella, testo: string) => boolean;
  readonly noCostante: (nome: string) => void;
  readonly noPosizione: (nome: string) => void;
  /** Nell'esecuzione di un caso d'uso i valori non si modificano: il doppio clic lo dice, e basta. */
  readonly noNelCaso?: () => void;
  readonly alCampoAperto: () => void;
  readonly riprendi?: () => void;
  /** Un valore rifiutato resta nel campo: chi prosegue chiama prima `trattiene`, che riporta il fuoco nel campo, ripete il rifiuto e dice `true` se il valore non va ancora
   * (`null` quando il campo rifiutato non c'è più). «Ferma» non lo chiama. */
  readonly trattieni: (trattiene: (() => boolean) | null) => void;
}

/** Il campo aperto in una cella: chi dice il valore e se è stato rifiutato. */
interface CampoAperto {
  readonly cella: number;
  readonly elemento: ElementoDellaCella;
  readonly rifiutato: boolean;
  /** Una cella con più valori: il nome dell'elemento davanti al campo. */
  readonly conUnNome: boolean;
}

/** Il campo nella cella: nasce col testo selezionato. Invio e il clic fuori confermano, Esc annulla; un tasto dell'esecuzione conferma prima, e un rifiuto lo ferma, tranne «Ferma». */
function CampoDellaCella({
  campo,
  testi,
  conferma,
  annulla,
  trattieni,
  tenuto,
  disegnato,
}: {
  campo: CampoAperto;
  testi: Dizionario;
  conferma: (testo: string, torna: boolean) => boolean;
  annulla: () => void;
  trattieni: GestoDellaCella["trattieni"];
  /** Il campo è nella pagina (`true`) o non più (`false`): in una tabella lunga la sua riga esce dalla parte disegnata. */
  disegnato: (si: boolean) => void;
  /** Il testo scritto nel campo, tenuto dalla tabella: in una tabella lunga la riga corrente che esce dalla parte disegnata smonta il campo, e quando ci torna il testo è
   * ancora quello (`null` finché non si scrive). */
  tenuto: { current: string | null };
}): ReactElement {
  const input = useRef<HTMLInputElement>(null);
  // Chiuso da Invio, Esc o un tasto: il clic fuori non conferma di nuovo.
  const chiuso = useRef(false);
  // Ciò che il campo ha davvero alla nascita: un campo di testo toglie gli a capo, e il valore senza a capo non è un valore scritto da chi guarda.
  const allaNascita = useRef<string | null>(null);
  useLayoutEffect(() => {
    disegnato(true);
    return () => disegnato(false);
  }, []);
  useLayoutEffect(() => {
    const i = input.current;
    // Una volta sola: al secondo giro dell'effetto (React in sviluppo) il campo può avere già il testo ripreso.
    allaNascita.current ??= i?.value ?? null;
    if (i && tenuto.current !== null) {
      // Di ritorno nella parte disegnata: il testo scritto, col cursore in fondo; il fuoco solo se nessun altro l'ha preso intanto.
      i.value = tenuto.current;
      if (document.activeElement === document.body || document.activeElement === null) i.focus();
      return;
    }
    i?.focus();
    i?.select();
  }, []);
  const { elemento } = campo;
  const scritto = (valore: string) => (valore === allaNascita.current ? elemento.testo : valore);
  // Col valore rifiutato un comando che prosegue non va avanti da nessun canale (il clic fuori lascia il campo senza fuoco): torna qui e lo ripete. Nel layout, perché il clic
  // su un pulsante arriva subito dopo il blur che ha rifiutato.
  const ultimaConferma = useRef(conferma);
  ultimaConferma.current = conferma;
  useLayoutEffect(() => {
    if (!campo.rifiutato) return;
    trattieni(() => {
      const i = input.current;
      if (!i) return false;
      i.focus();
      chiuso.current = ultimaConferma.current(scritto(i.value), false);
      return !chiuso.current;
    });
    return () => trattieni(null);
  }, [campo.rifiutato]);
  return (
    <>
      {campo.conUnNome && <span className={stili.nomeNelCampo}>{elemento.nome}</span>}
      <input
        ref={input}
        className={stili.campo}
        defaultValue={elemento.testo}
        size={Math.max(6, Math.min(elemento.testo.length + 1, 40))}
        spellCheck={false}
        autoComplete="off"
        aria-label={riempi(testi.modificaCampo, { dato: elemento.nome })}
        aria-invalid={campo.rifiutato ? "true" : undefined}
        onChange={(e) => {
          tenuto.current = e.currentTarget.value;
        }}
        // Il doppio clic dentro il campo seleziona una parola, e non riapre nulla.
        onDoubleClick={(e) => e.stopPropagation()}
        onBlur={(e) => {
          if (!chiuso.current) conferma(scritto(e.currentTarget.value), false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            chiuso.current = conferma(scritto(e.currentTarget.value), true);
          } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            chiuso.current = true;
            annulla();
          } else if (tastoDellEsecuzione(e) !== null) {
            // Il valore prima; se è andato bene il tasto prosegue fino a chi ascolta la finestra. «Ferma» passa anche col valore rifiutato, come il clic sul suo pulsante:
            // il campo vive solo in pausa e in attesa di una riga, dove Maiusc+F5 ferma sempre.
            chiuso.current = conferma(scritto(e.currentTarget.value), false);
            if (!chiuso.current && tastoDellEsecuzione(e) !== "Maiusc+F5") {
              e.preventDefault();
              e.stopPropagation();
            }
          }
        }}
      />
    </>
  );
}

/** Le parole accanto a un valore scritto a mano. */
const Era = ({ c }: { c: { readonly era?: string } }) => (c.era === undefined ? null : <small className={stili.era} data-era="">{` (${c.era})`}</small>);

const Riga = memo(function Riga({
  riga,
  corrente,
  indice,
  celle,
  gesto,
  cellaNelGiro,
  campo,
  testi,
  conferma,
  annulla,
  trattieni,
  tenuto,
  disegnato,
}: {
  riga: RigaMostrata;
  corrente: boolean;
  /** La posizione della riga per gli ausili, quando non si disegnano tutte. */
  indice?: number;
  /** Le colonne dopo la regola, nell'ordine mostrato. */
  celle: readonly CellaMostrata[];
  /** Sulla riga corrente, se i valori si possono scrivere: il suggerimento sulle celle. */
  gesto?: { readonly suggerimento: string | undefined } | undefined;
  /** La cella che il Tab raggiunge. */
  cellaNelGiro?: number | undefined;
  campo?: CampoAperto | null | undefined;
  testi?: Dizionario;
  conferma?: (testo: string, torna: boolean) => boolean;
  annulla?: () => void;
  trattieni?: GestoDellaCella["trattieni"] | undefined;
  tenuto?: { current: string | null };
  disegnato?: (si: boolean) => void;
}): ReactElement {
  const n = riga.valori.length;
  /** Ciò che la cella `i` ha per il gesto. */
  const delGesto = (i: number) => (gesto === undefined ? {} : { "data-cella": i, tabIndex: i === cellaNelGiro ? 0 : -1 });
  const conCampo = (i: number) => campo?.cella === i;
  const ilCampo = (i: number) => <CampoDellaCella key={`#campo ${i} ${campo!.elemento.elemento}`} campo={campo!} testi={testi!} conferma={conferma!} annulla={annulla!} trattieni={trattieni!} tenuto={tenuto!} disegnato={disegnato!} />;
  return (
    <tr
      data-riga={riga.numero}
      data-livello={riga.livello}
      data-sfondo={sfondoDelLivello(riga.livello)}
      data-ripresa={riga.ripresa ? "" : undefined}
      aria-current={corrente ? "true" : undefined}
      aria-rowindex={indice}
      className={corrente ? stili.corrente : undefined}
    >
      <td className={stili.numero}>{riga.numero}</td>
      <td className={stili.regola} style={stileDellaRegola} title={riga.regola}>
        {riga.regola}
      </td>
      {celle.map((m) => {
        if ("chiuso" in m) {
          // Un gruppo chiuso: «⋯» se la sua funzione è attiva, segnato se un suo valore è cambiato con l'azione.
          const attiva = m.attiva === undefined || riga.attive[m.attiva] === true;
          return (
            <td key={`#chiuso ${m.chiuso}`} className={stili.chiuso} data-chiuso={m.chiuso} data-cambiata={m.celle.some((i) => riga.valori[i]!.cambiata) ? "" : undefined} data-modificata={m.celle.some((i) => riga.valori[i]!.modificata) ? "" : undefined}>
              {attiva ? "⋯" : ""}
            </td>
          );
        }
        const { cella: i, stile } = m;
        if (i === n)
          return (
            <td key={i} className={stili.condizione} style={stile}>
              {riga.condizione}
            </td>
          );
        if (i === n + 1)
          return (
            <td key={i} className={stili.scrive} style={stile}>
              {riga.scrive}
            </td>
          );
        const c = riga.valori[i]!;
        return c.pezzi ? (
          <td
            key={i}
            className={c.nonInizializzata ? `${stili.inFila} ${stili.vuota}` : stili.inFila}
            style={stile}
            title={gesto?.suggerimento === undefined ? c.testo : `${c.testo}\n${gesto.suggerimento}`}
            data-cambiata={c.cambiata ? "" : undefined}
            data-modificata={c.modificata ? "" : undefined}
            data-non-inizializzata={c.nonInizializzata ? "" : undefined}
            {...delGesto(i)}
          >
            {conCampo(i) ? (
              ilCampo(i)
            ) : (
              <>
                <div className={stili.fila}>
                  {pezziDisegnati(c.pezzi).map((p, k) =>
                    p.modificato ? (
                      <mark key={k} className={stili.modificato} data-modificato="">
                        {p.testo}
                      </mark>
                    ) : p.cambiato ? (
                      <mark key={k} className={stili.cambiato} data-cambiato="">
                        {p.testo}
                      </mark>
                    ) : (
                      p.testo
                    ),
                  )}
                </div>
                <Era c={c} />
              </>
            )}
          </td>
        ) : (
          <td
            key={i}
            className={c.nonInizializzata ? `${stili.valore} ${stili.vuota}` : stili.valore}
            style={stile}
            title={gesto?.suggerimento}
            data-cambiata={c.cambiata ? "" : undefined}
            data-modificata={c.modificata ? "" : undefined}
            data-non-inizializzata={c.nonInizializzata ? "" : undefined}
            {...delGesto(i)}
          >
            {conCampo(i) ? (
              ilCampo(i)
            ) : (
              <>
                {c.testo}
                <Era c={c} />
              </>
            )}
          </td>
        );
      })}
    </tr>
  );
});

/** Al posto delle righe non disegnate: una riga vuota alta quanto loro, che tiene la barra di scorrimento giusta. */
function RigaVuota({ altezza, colonne }: { altezza: number; colonne: number }): ReactElement {
  return (
    <tr aria-hidden="true" className={stili.saltate} style={{ height: altezza }}>
      <td colSpan={colonne} />
    </tr>
  );
}

/** Il trascinamento di un'intestazione, dalla presa: il gruppo, dove è cominciato, e i bordi degli ALTRI gruppi nel
 * sistema della tabella (dal suo bordo sinistro), misurati alla presa col loro scorrimento. */
interface Presa {
  readonly gruppo: string;
  /** I gruppi della sua regione alla presa, e quelli che si vedono (in una regione con un gruppo chiuso, non tutti). */
  readonly regione: readonly string[];
  readonly visibili: readonly string[];
  readonly x: number;
  readonly sinistraDellaTabella: number;
  readonly scorrimento: number;
  /** Dove finiscono le colonne ferme, sullo schermo: lì comincia il bordo che scorre a sinistra. */
  readonly fineDelleFerme: number;
  readonly altri: readonly { readonly gruppo: string; readonly sinistra: number; readonly destra: number }[];
  mosso: boolean;
  /** L'ordine della regione col gruppo nel posto dell'ultimo movimento: il rilascio lo legge qui, perché può arrivare
   * prima che la tabella si ridisegni col segno del posto. */
  ordine: readonly string[] | null;
}

/** L'ordine di una regione coi gruppi visibili nel nuovo ordine: quelli nascosti in un gruppo chiuso restano al loro posto. */
const conIVisibili = (regione: readonly string[], visibili: readonly string[], nuovo: readonly string[]): string[] => {
  let k = 0;
  return regione.map((g) => (visibili.includes(g) ? nuovo[k++]! : g));
};

/** Il gruppo che si chiude di una colonna: la radice, una funzione (il suo nome), o nessuno (la condizione e lo scritto, e
 * ogni colonna di una tabella senza procedure né funzioni). */
const bloccoDi = (m: ColonnaMostrata, conGruppi: boolean): string | undefined =>
  !conGruppi ? undefined : (m.funzione ?? (m.gruppo === CONDIZIONE || m.gruppo === SCRIVE ? undefined : RADICE));

/** Ciò che si mostra dopo la regola: una colonna, o un gruppo chiuso in una colonna sola. */
type Voce = { readonly genere: "colonna"; readonly m: ColonnaMostrata } | { readonly genere: "chiuso"; readonly blocco: string; readonly celle: number[] };

export const TabellaDiTraccia = memo(function TabellaDiTraccia({
  tabella,
  traccia,
  versione,
  visibile,
  spiegazione,
  valoriDiPrima,
  testi,
  lingua,
  ferme,
  disposizione,
  disponi,
  gesto,
  prossima,
}: {
  tabella: TabellaMostrata;
  traccia: Traccia;
  /** Cambia quando cambia la tabella (l'oggetto della traccia resta lo stesso): le azioni cominciate più le righe
   * chiuse, perché alla prima azione compare la riga 0 e alla fine si chiude l'ultima. Durante «tutto insieme» chi
   * chiama passa il valore dell'ultima fermata: la tabella non si ridisegna a ogni fetta. */
  versione: number;
  /** Se la tabella si vede (l'interruttore «Tabella»): nascosta non ha misure, e riaperta si rimisura. */
  visibile: boolean;
  /** La riga che dice che cosa si vede dei vettori e che cosa ha il CSV (del nucleo); nessuna se ogni elemento ha la
   * sua colonna. */
  spiegazione: string | undefined;
  /** La tabella è del programma di prima di una modifica: la riga che lo dice. */
  valoriDiPrima?: string | undefined;
  testi: Dizionario;
  lingua: Lingua;
  /** Le colonne che restano ferme scorrendo di lato (scelta delle Impostazioni). */
  ferme: ColonneFerme;
  /** Come l'utente ha disposto le colonne, e come cambiarlo. */
  disposizione: Disposizione;
  disponi: Dispatch<SetStateAction<Disposizione>>;
  /** Scrivere un valore sulla riga corrente; nessuno quando non si può (in corso, a esecuzione finita, col programma cambiato). */
  gesto?: GestoDellaCella | undefined;
  /** La regola della prossima azione (in pausa, o mentre la console aspetta un valore): la riga «▶» in fondo, gialla come
   * il blocco corrente, che non è un'azione; nessuna a esecuzione finita. */
  prossima?: string | undefined;
}): ReactElement {
  const ridisegni = useRef(0);
  ridisegni.current += 1;
  const righe = tabella.righe(traccia);
  // La riga corrente è l'ultima: per la chiave, unica (una ripresa ripete il numero dell'azione).
  const ultima = righe.at(-1)?.chiave;
  const contenitore = useRef<HTMLDivElement>(null);
  // Le misure per disegnare solo le righe in vista: l'altezza di una riga e dell'intestazione, dove si è scorsi e
  // quanto si vede, e se si segue il fondo (`null` prima della prima misura: si segue il fondo).
  const altezzaDellaRiga = useRef(ALTEZZA_STIMATA);
  const altezzaDellIntestazione = useRef(0);
  const [vista, setVista] = useState<{ sopra: number; altezza: number; inFondo: boolean } | null>(null);
  const [senzaDisegno, setSenzaDisegno] = useState(false);
  const inParte = righe.length > RIGHE_TUTTE && !senzaDisegno;
  const prossimoGiro = useRef(0);
  const misuraLaVista = () => {
    const c = contenitore.current;
    if (!c) return;
    const inFondo = c.scrollTop + c.clientHeight >= c.scrollHeight - 2;
    setVista((v) => (v?.sopra === c.scrollTop && v.altezza === c.clientHeight && v.inFondo === inFondo ? v : { sopra: c.scrollTop, altezza: c.clientHeight, inFondo }));
  };
  // La larghezza della colonna dei numeri, dove comincia la regola quando resta ferma anche lei: cresce con le cifre
  // delle righe disegnate, quindi si rimisura dopo ogni disegno (anche scorrendo, quando se ne disegnano solo alcune).
  // Con i gruppi, anche l'altezza della loro riga: la riga dei nomi delle colonne resta ferma sotto di lei.
  useLayoutEffect(() => {
    const c = contenitore.current;
    if (!c || !visibile) return;
    const numero = c.querySelector("th")?.getBoundingClientRect().width;
    const scritto = `${numero}px`;
    if (numero !== undefined && c.style.getPropertyValue("--larghezza-del-numero") !== scritto) c.style.setProperty("--larghezza-del-numero", scritto);
    // Quella della regola, la seconda colonna: «da eseguire» nella riga «▶» resta accanto a lei quando è ferma.
    const dellaRegola = `${c.querySelectorAll("th")[1]?.getBoundingClientRect().width ?? 0}px`;
    if (c.style.getPropertyValue("--larghezza-della-regola") !== dellaRegola) c.style.setProperty("--larghezza-della-regola", dellaRegola);
    const gruppi = c.querySelector<HTMLElement>("thead tr[data-gruppi]")?.getBoundingClientRect().height;
    const alta = `${gruppi ?? 0}px`;
    if (c.style.getPropertyValue("--altezza-dei-gruppi") !== alta) c.style.setProperty("--altezza-dei-gruppi", alta);
  });
  // La riga corrente in vista, senza animazione. Da nascosta nulla si misura (tutto varrebbe zero): quando si
  // riapre, la misura si rifà. La corrente è l'ultima: con le righe in parte, a ogni azione si torna a seguire il fondo.
  useLayoutEffect(() => {
    const c = contenitore.current;
    if (!c || !visibile) return;
    if (!inParte) {
      // In vista anche la riga «▶», sotto la corrente; lo scorrimento di lato lo decide la colonna del passo (qui sotto).
      const x = c.scrollLeft;
      (c.querySelector("tr[data-prossima]") ?? c.querySelector('tr[aria-current="true"]'))?.scrollIntoView({ block: "nearest", inline: "nearest" });
      c.scrollLeft = x;
      return;
    }
    if (c.clientHeight === 0) {
      setSenzaDisegno(true);
      return;
    }
    const riga = c.querySelector<HTMLTableRowElement>("tbody tr[data-riga]:not([aria-current])");
    if (riga && riga.offsetHeight > 0) altezzaDellaRiga.current = riga.offsetHeight;
    altezzaDellIntestazione.current = c.querySelector("thead")?.offsetHeight ?? 0;
    c.scrollTop = c.scrollHeight;
    setVista({ sopra: c.scrollTop, altezza: c.clientHeight, inFondo: true });
  }, [ultima, versione, visibile, inParte, prossima]);
  // Seguendo il fondo, dopo ogni disegno si resta in fondo: l'altezza stimata delle righe non disegnate non conta i
  // bordi della tabella, e il fondo vero è un po' più giù (misurato: 14 px).
  const seguiIlFondo = inParte && visibile && (vista === null || vista.inFondo);
  useLayoutEffect(() => {
    const c = contenitore.current;
    if (seguiIlFondo && c && c.scrollTop + c.clientHeight < c.scrollHeight - 1) c.scrollTop = c.scrollHeight;
  });
  // Le righe da disegnare, `da` compresa e `a` esclusa: seguendo il fondo le ultime, altrimenti quelle in vista.
  const h = altezzaDellaRiga.current;
  const quante = Math.ceil((vista?.altezza ?? 0) / h) + 2 * MARGINE;
  const [da, a] =
    vista === null || vista.inFondo
      ? [Math.max(0, righe.length - quante), righe.length]
      : [
          Math.max(0, Math.floor((vista.sopra - altezzaDellIntestazione.current) / h) - MARGINE),
          Math.min(righe.length, Math.ceil((vista.sopra + vista.altezza - altezzaDellIntestazione.current) / h) + MARGINE),
        ];

  // ------------------------------------------------------------------ le colonne come le dispone l'utente

  const mostrate = useMemo(() => colonneMostrate(tabella.colonne, disposizione.ordine), [tabella, disposizione.ordine]);
  // Con procedure e funzioni le colonne stanno nei gruppi della radice e delle funzioni, che si chiudono: un gruppo chiuso
  // è una colonna sola. La condizione e lo scritto non sono in un gruppo.
  const conGruppi = tabella.conChiamate;
  const voci = useMemo((): Voce[] => {
    const chiusi = new Set(conGruppi ? disposizione.chiusi : []);
    const v: Voce[] = [];
    for (const m of mostrate) {
      const b = bloccoDi(m, conGruppi);
      const prima = v.at(-1);
      if (b === undefined || !chiusi.has(b)) v.push({ genere: "colonna", m });
      else if (prima?.genere === "chiuso" && prima.blocco === b) prima.celle.push(m.cella);
      else v.push({ genere: "chiuso", blocco: b, celle: [m.cella] });
    }
    return v;
  }, [mostrate, conGruppi, disposizione.chiusi]);
  const celle = useMemo(
    (): CellaMostrata[] =>
      voci.map((v) => {
        if (v.genere === "colonna") return { cella: v.m.cella, stile: stileDella(v.m.cella) };
        const k = tabella.gruppi.findIndex((g, i) => i > 0 && g.nome === v.blocco);
        return { chiuso: v.blocco, celle: v.celle, ...(k > 0 ? { attiva: k - 1 } : {}) };
      }),
    [voci, tabella],
  );
  // La colonna del passo: quella del primo dato cambiato dall'ultima azione, nell'ordine mostrato, o il gruppo chiuso che lo
  // contiene; senza un dato cambiato, la condizione o lo scritto, se l'azione li ha. Dopo ogni passo la tabella scorre di lato fino a lei (se non si vede già
  // intera) e la segna: l'ordine delle colonne non cambia.
  const ultimaRiga = righe.at(-1);
  const colonnaCambiata = useMemo((): string | null => {
    if (ultimaRiga === undefined) return null;
    const cambia = (cella: number) => cella < tabella.colonne.length && ultimaRiga.valori[cella]!.cambiata;
    const aperta = voci.find((v) => v.genere === "colonna" && cambia(v.m.cella));
    const v = aperta ?? voci.find((x) => x.genere === "chiuso" && x.celle.some(cambia));
    return v === undefined ? null : v.genere === "colonna" ? v.m.chiave : chiaveDelChiuso(v.blocco);
  }, [ultimaRiga, voci, tabella]);
  const colonnaDelPasso = useMemo((): string | null => {
    if (ultimaRiga === undefined) return null;
    if (colonnaCambiata !== null) return colonnaCambiata;
    const n = tabella.colonne.length;
    const colonne = voci.flatMap((v) => (v.genere === "colonna" ? [v.m] : []));
    if (ultimaRiga.condizione !== "") return colonne.find((m) => m.cella === n)?.chiave ?? null;
    if (ultimaRiga.scrive !== "") return colonne.find((m) => m.cella === n + 1)?.chiave ?? null;
    return null;
  }, [ultimaRiga, colonnaCambiata, voci, tabella]);
  // Le colonne da portare in vista dopo il passo: quella del passo; ma se il passo non ha cambiato nessun dato (una
  // scelta, una scrittura) e c'è una prossima regola, le colonne dei dati che lei nomina, nell'ordine mostrato: in pausa
  // ci si chiede «che cosa farà?», e «Condizione» e «Scrive» stanno in fondo, dopo tutti i dati (misurato: a 1093 nessun
  // dato della regola in vista). La colonna del passo resta segnata.
  const colonneInVista = useMemo((): readonly string[] => {
    if (colonnaDelPasso === null) return [];
    const n = tabella.colonne.length;
    const colonne = voci.flatMap((v) => (v.genere === "colonna" ? [v.m] : []));
    if (colonnaCambiata !== null || prossima === undefined) return [colonnaDelPasso];
    // Il nome del dato della colonna: il gruppo, senza «funzione › » per i dati di una funzione (il testo della regola
    // nomina «n», non «fattoriale › n»).
    const dato = (cella: number) => {
      const c = tabella.colonne[cella]!;
      return c.funzione === undefined ? c.gruppo : c.gruppo.slice(c.gruppo.indexOf(" › ") + 3);
    };
    const usate = colonne.filter((m) => m.cella < n && nomina(prossima, dato(m.cella)));
    if (usate.length === 0) return [colonnaDelPasso];
    // Prima il dato che la regola cambierà (quello prima di «←»): se le colonne della regola non stanno tutte, resta
    // in vista lui (al bordo destro, coi dati prima a sinistra), e al passo dopo la tabella non si muove.
    const destinazione = prossima.includes("←") ? prossima.slice(0, prossima.indexOf("←")) : "";
    const cambiera = usate.find((m) => nomina(destinazione, dato(m.cella)));
    return cambiera === undefined ? usate.map((m) => m.chiave) : [...usate.filter((m) => m !== cambiera).map((m) => m.chiave), cambiera.chiave];
  }, [colonnaDelPasso, colonnaCambiata, voci, tabella, prossima]);
  const segnoDellaColonna = useRef<HTMLDivElement>(null);
  // Il segno: un riquadro solo, sopra la colonna e alto quanto la tabella (le righe non si ridisegnano); misurato a ogni
  // disegno, perché la colonna si allarga e si sposta.
  useLayoutEffect(() => {
    const c = contenitore.current;
    const s = segnoDellaColonna.current;
    if (!c || !s) return;
    const th = colonnaDelPasso === null ? null : intestazioneDelPasso(c, colonnaDelPasso);
    const t = c.querySelector("table");
    if (!th || !t || !visibile) {
      s.hidden = true;
      return;
    }
    const q = c.getBoundingClientRect();
    const r = th.getBoundingClientRect();
    s.hidden = false;
    s.style.left = `${r.left - q.left + c.scrollLeft}px`;
    s.style.width = `${r.width}px`;
    s.style.height = `${t.offsetHeight}px`;
  });
  // Dopo un passo, la colonna del passo in vista, se non si vede già intera: al bordo destro, così a sinistra restano in
  // vista più colonne possibile (i dati che la regola ha letto stanno di solito prima); se è più larga del posto, accanto
  // alle colonne ferme. Poi a colonne intere: una colonna a metà sotto le ferme (i valori senza il nome) esce di vista.
  // A colonne intere anche quando la tabella è già in fondo e non può scorrere oltre: uno spazio vuoto in coda (`coda`, un
  // segno posato dopo la tabella, che allunga lo scorrimento) lascia nascondere la colonna a metà; si toglie al passo dopo.
  // Lo stesso quando cambia la misura della tabella (la finestra, lo zoom dell'interfaccia).
  const coda = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const c = contenitore.current;
    const k = coda.current;
    if (!c || !k || !visibile) return;
    const x = c.scrollLeft;
    k.style.left = "0px";
    c.scrollLeft = x;
    const ths = colonneInVista.flatMap((chiave) => intestazioneDelPasso(c, chiave) ?? []);
    if (ths.length > 0) {
      // Le colonne da mostrare come un riquadro solo, dalla sinistra della prima alla destra dell'ultima; se non ci sta,
      // l'ultima dell'elenco, la più importante (il dato che la regola cambierà).
      const ferme = bordoDelleFerme(c, ths[0]!);
      const destra = c.getBoundingClientRect().left + c.clientWidth;
      const tutte = ths.map((t) => t.getBoundingClientRect());
      const sinistra = Math.min(...tutte.map((r) => r.left));
      const fine = Math.max(...tutte.map((r) => r.right));
      const [da, a] = fine - sinistra <= destra - ferme ? [sinistra, fine] : [tutte.at(-1)!.left, tutte.at(-1)!.right];
      if (da < ferme - 1 || a > destra + 1) c.scrollLeft += Math.min(a - destra, da - ferme);
    }
    aColonneIntere(c, k);
  }, [ultima, versione, visibile, JSON.stringify(colonneInVista)]);
  // Il nome di un gruppo nella parte del gruppo che si vede: a ogni disegno (le colonne cambiano larghezza), dopo che la
  // tabella è scorsa fino alla colonna del passo, e a ogni scorrimento.
  useLayoutEffect(() => {
    if (conGruppi && visibile && contenitore.current) nomiDeiGruppiInVista(contenitore.current);
  });
  useLayoutEffect(() => {
    const c = contenitore.current;
    const k = coda.current;
    if (!c || !k || !visibile) return;
    const osservatore = new ResizeObserver(() => {
      aColonneIntere(c, k);
      nomiDeiGruppiInVista(c);
    });
    osservatore.observe(c);
    return () => osservatore.disconnect();
  }, [visibile]);
  /** I gruppi della regione di `gruppo` e quelli che si vedono (non in un gruppo chiuso). */
  const regioneDi = (gruppo: string) => {
    const regione = gruppiDellaRegione(mostrate, gruppo);
    const visti = new Set(voci.flatMap((v) => (v.genere === "colonna" ? [v.m.gruppo] : [])));
    return { regione, visibili: regione.filter((g) => visti.has(g)) };
  };
  const apriOChiudi = (blocco: string) => disponi((d) => ({ ...d, chiusi: d.chiusi.includes(blocco) ? d.chiusi.filter((b) => b !== blocco) : [...d.chiusi, blocco] }));
  const nomeDelGruppo = (blocco: string) => (blocco === RADICE ? (tabella.gruppi[0]?.nome ?? testi.schedaPrincipale) : blocco);
  // Le larghezze scelte, come variabili del contenitore.
  const larghezze = useMemo(() => {
    const v: Record<string, string> = {};
    const scelta = (chiave: string) => disposizione.larghezze[chiave];
    if (scelta(REGOLA) !== undefined) v[variabile("regola")] = `${scelta(REGOLA)}px`;
    for (const m of mostrate) if (scelta(m.chiave) !== undefined) v[variabile(m.cella)] = `${scelta(m.chiave)}px`;
    return v as CSSProperties;
  }, [mostrate, disposizione.larghezze]);
  const nomeDella = (chiave: string): string => {
    if (chiave === REGOLA) return testi.tracciaRegola;
    const m = mostrate.find((x) => x.chiave === chiave)!;
    return m.cella < tabella.colonne.length ? tabella.colonne[m.cella]!.nome : m.cella === tabella.colonne.length ? testi.tracciaCondizione : testi.tracciaScrive;
  };
  const intestazione = (chiave: string) => contenitore.current?.querySelector<HTMLElement>(`th[data-colonna="${CSS.escape(chiave)}"]`) ?? null;
  // L'intestazione che il Tab raggiunge (una sola: le frecce passano alle altre), e quella che riprende il fuoco dopo
  // un'azione del menu, quando la colonna si è spostata.
  const [colConIlFuoco, setColConIlFuoco] = useState(REGOLA);
  const riprendi = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (riprendi.current === null) return;
    intestazione(riprendi.current)?.focus();
    riprendi.current = null;
  });
  const conIlFuoco = colConIlFuoco === REGOLA || mostrate.some((m) => m.chiave === colConIlFuoco) ? colConIlFuoco : REGOLA;

  // ------------------------------------------------------------------ scrivere un valore sulla riga corrente

  const [campo, setCampo] = useState<CampoAperto | null>(null);
  // Il testo scritto nel campo aperto, che resta se la riga corrente esce dalla parte disegnata: si azzera a ogni campo nuovo.
  const testoNelCampo = useRef<string | null>(null);
  // Col valore rifiutato la tabella trattiene i comandi che proseguono: lo chiede al campo, che riprende il fuoco e ripete il rifiuto; se il campo non è disegnato (la riga
  // corrente fuori dalla parte disegnata) ripete il rifiuto da sé.
  const delCampo = useRef<(() => boolean) | null>(null);
  const registraIlCampo = useRef((t: (() => boolean) | null) => {
    delCampo.current = t;
  }).current;
  const rifiutato = campo?.rifiutato === true;
  // Il campo aperto c'è nella pagina, o la sua riga è fuori dalla parte disegnata: lo dice il campo, nascendo e sparendo.
  const [campoNonDisegnato, setCampoNonDisegnato] = useState(false);
  const disegnato = useRef((si: boolean) => setCampoNonDisegnato(!si)).current;
  useLayoutEffect(() => {
    if (!gesto || campo === null) return;
    const { elemento } = campo;
    if (rifiutato) {
      gesto.trattieni(() => (delCampo.current ? delCampo.current() : !gesto.scrivi(elemento, testoNelCampo.current ?? elemento.testo)));
      return () => gesto.trattieni(null);
    }
    // Un testo valido nel campo che non è disegnato (la riga corrente fuori dalla parte disegnata, in una tabella lunga): nessun
    // tasto e nessun clic fuori lo conferma, e il comando che prosegue lo scriverebbe via. Lo scrive prima; rifiutato, trattiene come
    // sopra. Col campo disegnato nessun trattenimento: lo confermano già il suo tasto e il clic fuori, e chi prosegue con un
    // trattenimento registrato mostra prima la tabella e chiude il codice.
    if (!campoNonDisegnato) return;
    gesto.trattieni(() => {
      const testo = testoNelCampo.current;
      if (testo === null || testo === elemento.testo) return false;
      if (gesto.scrivi(elemento, testo)) {
        testoNelCampo.current = null;
        setCampo(null);
        return false;
      }
      setCampo({ ...campo, rifiutato: true });
      return true;
    });
    return () => gesto.trattieni(null);
  }, [gesto, rifiutato, campo, campoNonDisegnato]);
  const [elencoDi, setElencoDi] = useState<{ cella: number; colonna: string; elementi: readonly ElementoDellaCella[]; x: number; y: number } | null>(null);
  // Un campo vale per la riga in cui è nato, e per un gesto che c'è ancora.
  const campoDellaRiga = useRef(ultima);
  if (campo !== null && (campoDellaRiga.current !== ultima || gesto === undefined)) setCampo(null);
  if (elencoDi !== null && gesto === undefined) setElencoDi(null);
  // La cella che il Tab raggiunge: la prima con dei valori, finché le frecce non ne scelgono un'altra.
  const celleConIlGesto = useMemo(() => celle.flatMap((m) => ("cella" in m && m.cella < tabella.colonne.length ? [m.cella] : [])), [celle, tabella]);
  const [cellaScelta, setCellaScelta] = useState<number | null>(null);
  const cellaNelGiro = gesto === undefined || gesto.noNelCaso ? undefined : cellaScelta !== null && celleConIlGesto.includes(cellaScelta) ? cellaScelta : celleConIlGesto[0];
  const senzaSuggerimento = gesto?.noNelCaso !== undefined;
  const delGesto = useMemo(() => (gesto === undefined ? undefined : { suggerimento: senzaSuggerimento ? undefined : testi.modificaSuggerimento }), [gesto === undefined, senzaSuggerimento, testi]);
  const laCella = (i: number) => contenitore.current?.querySelector<HTMLElement>(`tr[aria-current="true"] td[data-cella="${i}"]`) ?? null;
  /** A campo chiuso il fuoco torna alla cella, o dove chi chiama vuole. */
  const riprendiIlFuoco = (i: number) => {
    if (gesto?.riprendi) gesto.riprendi();
    else requestAnimationFrame(() => laCella(i)?.focus());
  };
  function apriLaCella(i: number): void {
    if (!gesto) return;
    if (gesto.noNelCaso) {
      gesto.noNelCaso();
      return;
    }
    const b = gesto.bersagli(i);
    if (b.genere === "nessuno") return;
    if (b.genere === "posizione") {
      gesto.noPosizione(b.nome);
      return;
    }
    const primo = b.elementi[0]!;
    if (primo.costante) {
      gesto.noCostante(primo.nome);
      return;
    }
    gesto.alCampoAperto();
    setCellaScelta(i);
    if (b.elementi.length === 1) {
      campoDellaRiga.current = ultima;
      testoNelCampo.current = null;
      setCampo({ cella: i, elemento: primo, rifiutato: false, conUnNome: false });
    } else {
      const r = laCella(i)?.getBoundingClientRect();
      setElencoDi({ cella: i, colonna: tabella.colonne[i]!.nome, elementi: b.elementi, x: r?.left ?? 0, y: r?.bottom ?? 0 });
    }
  }
  /** Il valore scritto nel campo: lo stesso testo è come annullare. `torna`: il fuoco torna alla cella. */
  function confermaIlCampo(testo: string, torna: boolean): boolean {
    if (campo === null || !gesto) return true;
    const { cella: i, elemento } = campo;
    if (testo !== elemento.testo && !gesto.scrivi(elemento, testo)) {
      setCampo({ ...campo, rifiutato: true });
      return false;
    }
    setCampo(null);
    if (torna) riprendiIlFuoco(i);
    return true;
  }
  function annullaIlCampo(): void {
    if (campo === null) return;
    const i = campo.cella;
    setCampo(null);
    riprendiIlFuoco(i);
  }
  /** I tasti su una cella della riga corrente: le frecce di lato alla vicina, Invio apre il campo. */
  function tastoSullaCella(e: KeyboardEvent<HTMLElement>): void {
    const td = (e.target as HTMLElement).closest<HTMLElement>("td[data-cella]");
    if (!td || (e.target as HTMLElement).tagName === "INPUT" || !gesto) return;
    const i = Number(td.dataset.cella);
    if (e.key === "Enter") apriLaCella(i);
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const k = celleConIlGesto.indexOf(i) + (e.key === "ArrowLeft" ? -1 : 1);
      const vicina = celleConIlGesto[k];
      if (vicina !== undefined) {
        setCellaScelta(vicina);
        laCella(vicina)?.focus();
      }
    } else return;
    e.preventDefault();
    e.stopPropagation();
  }

  const larghezzaDi = (chiave: string) => disposizione.larghezze[chiave] ?? intestazione(chiave)?.getBoundingClientRect().width ?? LARGHEZZA_MINIMA;
  const cambiaLarghezza = (chiave: string, w: number) => disponi((d) => (d.larghezze[chiave] === limitata(w) ? d : { ...d, larghezze: { ...d.larghezze, [chiave]: limitata(w) } }));
  /** Il gruppo nel posto che ha in `ordine`, l'ordine dei gruppi visibili della sua regione. */
  const spostaIl = (gruppo: string, ordine: readonly string[]) => {
    const { regione, visibili } = regioneDi(gruppo);
    const tutti = conLaRegione(mostrate, gruppo, conIVisibili(regione, visibili, ordine));
    disponi((d) => (stessoOrdine(d.ordine, tutti) ? d : { ...d, ordine: tutti }));
  };

  // Il menu della colonna: dove si apre e di quale colonna.
  const [menu, setMenu] = useState<{ chiave: string; gruppo: string; x: number; y: number } | null>(null);
  const apriIlMenu = (chiave: string, gruppo: string, x: number, y: number) => setMenu({ chiave, gruppo, x, y });
  const vociDelMenu = () => {
    if (!menu) return [];
    const { chiave, gruppo } = menu;
    // Solo fra i gruppi visibili della sua regione.
    const visibili: readonly string[] = chiave === REGOLA ? [] : regioneDi(gruppo).visibili;
    const i = visibili.indexOf(gruppo);
    const poi = (azione: () => void) => () => {
      setMenu(null);
      riprendi.current = chiave;
      azione();
    };
    const w = larghezzaDi(chiave);
    return [
      { chiave: "sinistra", testo: testi.colonnaSinistra, azione: i > 0 ? poi(() => spostaIl(gruppo, spostato(visibili, gruppo, -1))) : undefined },
      { chiave: "destra", testo: testi.colonnaDestra, azione: i >= 0 && i < visibili.length - 1 ? poi(() => spostaIl(gruppo, spostato(visibili, gruppo, 1))) : undefined },
      { chiave: "allarga", testo: testi.colonnaAllarga, azione: w < LARGHEZZA_MASSIMA ? poi(() => cambiaLarghezza(chiave, w + PASSO_DELLA_LARGHEZZA)) : undefined },
      { chiave: "stringi", testo: testi.colonnaStringi, azione: w > LARGHEZZA_MINIMA ? poi(() => cambiaLarghezza(chiave, w - PASSO_DELLA_LARGHEZZA)) : undefined },
    ];
  };

  // Il trascinamento di un'intestazione: il posto dove andrebbe il gruppo, segnato sull'intestazione che lo seguirebbe
  // (o, in fondo, sull'ultima).
  const presa = useRef<Presa | null>(null);
  const [mira, setMira] = useState<{ trascinato: string; ordine: readonly string[]; visibili: readonly string[] } | null>(null);
  function prendi(e: PointerEvent<HTMLElement>, gruppo: string): void {
    const c = contenitore.current;
    const t = c?.querySelector("table");
    if (e.button !== 0 || !c || !t) return;
    const sinistra = t.getBoundingClientRect().left;
    const bordi = new Map<string, { sinistra: number; destra: number }>();
    for (const th of c.querySelectorAll<HTMLElement>("th[data-gruppo]")) {
      const r = th.getBoundingClientRect();
      const g = th.dataset.gruppo!;
      const b = bordi.get(g);
      bordi.set(g, { sinistra: Math.min(b?.sinistra ?? Infinity, r.left - sinistra), destra: Math.max(b?.destra ?? -Infinity, r.right - sinistra) });
    }
    const fineDelleFerme = c.querySelector(ferme === "numero" ? "th" : `th[data-colonna="${REGOLA}"]`)?.getBoundingClientRect().right ?? c.getBoundingClientRect().left;
    // Solo fra i gruppi visibili della sua regione.
    const { regione, visibili } = regioneDi(gruppo);
    presa.current = {
      gruppo,
      regione,
      visibili,
      x: e.clientX,
      sinistraDellaTabella: sinistra,
      scorrimento: c.scrollLeft,
      fineDelleFerme,
      altri: visibili.filter((g) => g !== gruppo).map((g) => ({ gruppo: g, ...bordi.get(g)! })),
      mosso: false,
      ordine: null,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function trascina(e: PointerEvent<HTMLElement>): void {
    const p = presa.current;
    const c = contenitore.current;
    if (!p || !c) return;
    if (!p.mosso && Math.abs(e.clientX - p.x) < SOGLIA_DEL_TRASCINAMENTO) return;
    p.mosso = true;
    const r = c.getBoundingClientRect();
    if (e.clientX > r.right - BORDO_CHE_SCORRE) c.scrollLeft += PASSO_DELLO_SCORRIMENTO;
    else if (e.clientX < p.fineDelleFerme + BORDO_CHE_SCORRE) c.scrollLeft -= PASSO_DELLO_SCORRIMENTO;
    const x = e.clientX - (p.sinistraDellaTabella - (c.scrollLeft - p.scorrimento));
    const posto = postoDelPuntatore(
      p.altri.map((g) => (g.sinistra + g.destra) / 2),
      x,
    );
    const ordine = conIlGruppoIn(p.visibili, p.gruppo, posto);
    p.ordine = ordine;
    setMira((m) => (m?.trascinato === p.gruppo && stessoOrdine(m.ordine, ordine) ? m : { trascinato: p.gruppo, ordine, visibili: p.visibili }));
  }
  function lascia(annulla: boolean): void {
    const p = presa.current;
    presa.current = null;
    if (p?.mosso && p.ordine && !annulla) spostaIl(p.gruppo, p.ordine);
    setMira(null);
  }
  // Dove si segna il posto: sull'intestazione del gruppo che seguirebbe quello trascinato, o in fondo sull'ultima.
  const segno = (() => {
    if (!mira || stessoOrdine(mira.ordine, mira.visibili)) return null;
    const i = mira.ordine.indexOf(mira.trascinato);
    const dopo = mira.ordine[i + 1];
    return dopo !== undefined ? { gruppo: dopo, lato: "prima" as const } : { gruppo: mira.ordine[i - 1]!, lato: "dopo" as const };
  })();

  /** I tasti su un'intestazione: le frecce alla vicina, Invio, il tasto Menu o Maiusc+F10 aprono il menu, Esc lascia
   * un trascinamento. */
  function tasto(e: KeyboardEvent<HTMLElement>, chiave: string, gruppo: string): void {
    const tutte = [...(contenitore.current?.querySelectorAll<HTMLElement>("th[data-colonna]") ?? [])];
    const i = tutte.indexOf(e.currentTarget);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") tutte[i + (e.key === "ArrowLeft" ? -1 : 1)]?.focus();
    else if (e.key === "Enter" || e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
      const r = e.currentTarget.getBoundingClientRect();
      apriIlMenu(chiave, gruppo, r.left, r.bottom);
    } else if (e.key === "Escape" && presa.current) lascia(true);
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  /** La maniglia sul bordo destro di un'intestazione: trascinata, cambia la larghezza della colonna. */
  function maniglia(chiave: string): ReactElement {
    return (
      <span
        aria-hidden="true"
        className={stili.maniglia}
        data-maniglia={chiave}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          e.preventDefault();
          const da = e.clientX;
          const w = larghezzaDi(chiave);
          const m = e.currentTarget;
          m.setPointerCapture(e.pointerId);
          const muovi = (ev: globalThis.PointerEvent) => cambiaLarghezza(chiave, w + ev.clientX - da);
          const fine = () => {
            m.removeEventListener("pointermove", muovi);
            m.removeEventListener("pointerup", fine);
            m.removeEventListener("pointercancel", fine);
          };
          m.addEventListener("pointermove", muovi);
          m.addEventListener("pointerup", fine);
          m.addEventListener("pointercancel", fine);
        }}
      />
    );
  }

  /** Ciò che un'intestazione col menu ha in comune: il fuoco, i tasti, il tasto destro. */
  const comandi = (chiave: string, gruppo: string) => ({
    "data-colonna": chiave,
    tabIndex: chiave === conIlFuoco ? 0 : -1,
    "aria-haspopup": "menu" as const,
    onFocus: () => setColConIlFuoco(chiave),
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => tasto(e, chiave, gruppo),
    onContextMenu: (e: MouseEvent<HTMLElement>) => {
      e.preventDefault();
      apriIlMenu(chiave, gruppo, e.clientX, e.clientY);
    },
  });

  // Il numero, la regola e le colonne dopo.
  const colonne = celle.length + 2;
  const intestazioneDellaRegola = (righe?: number) => (
    <th scope="col" rowSpan={righe} className={stili.regola} style={stileDellaRegola} {...comandi(REGOLA, REGOLA)}>
      {testi.tracciaRegola}
      {maniglia(REGOLA)}
    </th>
  );
  /** L'intestazione di una colonna: il nome e il tipo, o la condizione e lo scritto; si trascina, ha il menu e la maniglia. */
  const intestazioneDi = (m: ColonnaMostrata, righe?: number) => {
    const valore = m.cella < n ? tabella.colonne[m.cella]! : undefined;
    return (
      <th
        scope="col"
        key={m.chiave}
        rowSpan={righe}
        className={classeDell(m.cella, n)}
        style={stileDella(m.cella)}
        data-gruppo={m.gruppo}
        data-segnata={m.chiave === colonnaDelPasso ? "" : undefined}
        data-trascinata={mira?.trascinato === m.gruppo && segno !== null ? "" : undefined}
        data-mira={segno?.gruppo === m.gruppo && (segno.lato === "prima" ? mostrate.find((x) => x.gruppo === m.gruppo) === m : mostrate.findLast((x) => x.gruppo === m.gruppo) === m) ? segno.lato : undefined}
        {...comandi(m.chiave, m.gruppo)}
        onPointerDown={(e) => prendi(e, m.gruppo)}
        onPointerMove={trascina}
        onPointerUp={() => lascia(false)}
        onPointerCancel={() => lascia(true)}
      >
        {valore ? (
          <>
            <span data-nome>{valore.nome}</span>
            <span data-tipo className={stili.tipo}>
              {valore.tipo}
            </span>
          </>
        ) : m.cella === n ? (
          testi.tracciaCondizione
        ) : (
          // Nella colonna ci sono anche i valori letti, col «←»: il suggerimento lo dice.
          <span title={testi.tracciaScriveSuggerimento}>{testi.tracciaScrive}</span>
        )}
        {maniglia(m.chiave)}
      </th>
    );
  };
  const tolte = traccia.tolte;
  const n = tabella.colonne.length;
  return (
    <div className={stili.tabella} data-ridisegni={ridisegni.current}>
      <h2 className={stili.titolo}>{testi.tabellaDiTraccia}</h2>
      {valoriDiPrima !== undefined && (
        <p className={stili.valoriDiPrima} data-valori-di-prima="">
          {valoriDiPrima}
        </p>
      )}
      {spiegazione !== undefined && (
        <p className={stili.tolte} data-spiega>
          {spiegazione}
        </p>
      )}
      {tolte > 0 && (
        <p className={stili.tolte} data-tolte>
          {tolte === 1 ? testi.tracciaTolta : riempi(testi.tracciaTolte, { n: tolte.toLocaleString(lingua) })}
        </p>
      )}
      <div
        ref={contenitore}
        className={stili.scorre}
        data-ferme={ferme}
        style={larghezze}
        onScroll={(e) => {
          if (conGruppi) nomiDeiGruppiInVista(e.currentTarget);
          if (!inParte) return;
          cancelAnimationFrame(prossimoGiro.current);
          prossimoGiro.current = requestAnimationFrame(misuraLaVista);
        }}
      >
        <div ref={segnoDellaColonna} className={stili.segnoDellaColonna} data-segno-della-colonna="" aria-hidden="true" hidden />
        <div ref={coda} className={stili.coda} aria-hidden="true" />
        <table aria-label={testi.tabellaDiTraccia} aria-rowcount={inParte ? righe.length + 1 : undefined} data-traccia>
          <thead>
            {conGruppi && (
              // I gruppi: il nome della radice e di ogni funzione sopra le sue colonne, che col clic si chiudono e si
              // riaprono; la condizione e lo scritto, fuori dai gruppi, occupano le due righe.
              <tr data-gruppi="">
                <th scope="col" rowSpan={2} className={stili.numero}>
                  {testi.tracciaNumero}
                </th>
                {intestazioneDellaRegola(2)}
                {gruppiInFila(voci).map((g) =>
                  g.blocco === undefined ? (
                    g.voci.map((v) => (v.genere === "colonna" ? intestazioneDi(v.m, 2) : null))
                  ) : (
                    <th
                      scope="colgroup"
                      key={`#gruppo ${g.blocco} ${g.voci[0]!.genere === "colonna" ? g.voci[0]!.m.chiave : ""}`}
                      colSpan={g.voci.length}
                      rowSpan={g.voci[0]!.genere === "chiuso" ? 2 : undefined}
                      className={stili.gruppo}
                      data-chiusa={g.voci[0]!.genere === "chiuso" ? chiaveDelChiuso(g.blocco) : undefined}
                      data-segnata={g.voci[0]!.genere === "chiuso" && chiaveDelChiuso(g.blocco) === colonnaDelPasso ? "" : undefined}
                    >
                      <button type="button" className={stili.nomeDelGruppo} aria-expanded={g.voci[0]!.genere !== "chiuso"} data-gruppo-di={g.blocco} title={riempi(g.voci[0]!.genere === "chiuso" ? testi.tracciaRiapriIlGruppo : testi.tracciaStringiIlGruppo, { nome: nomeDelGruppo(g.blocco) })} onClick={() => apriOChiudi(g.blocco!)}>
                        {/* Le colonne si aprono di lato, non lì sotto. */}
                        <span className={stili.testoDelGruppo} data-nome-del-gruppo="">
                          <SegnoDiApertura aperto={g.voci[0]!.genere !== "chiuso"} diLato prima />
                          {nomeDelGruppo(g.blocco)}
                        </span>
                      </button>
                    </th>
                  ),
                )}
              </tr>
            )}
            <tr>
              {!conGruppi && (
                <>
                  <th scope="col" className={stili.numero}>
                    {testi.tracciaNumero}
                  </th>
                  {intestazioneDellaRegola()}
                </>
              )}
              {voci.map((v) => (v.genere === "colonna" && (!conGruppi || bloccoDi(v.m, conGruppi) !== undefined) ? intestazioneDi(v.m) : null))}
            </tr>
          </thead>
          <tbody
            onDoubleClick={(e) => {
              const td = (e.target as HTMLElement).closest<HTMLElement>('tr[aria-current="true"] > td[data-cella]');
              if (!td) return;
              // Il doppio clic ha selezionato una parola della cella: il segno blu non resta sotto il campo o sull'elenco.
              window.getSelection()?.removeAllRanges();
              apriLaCella(Number(td.dataset.cella));
            }}
            onKeyDown={tastoSullaCella}
          >
            {inParte && da > 0 && <RigaVuota altezza={da * altezzaDellaRiga.current} colonne={colonne} />}
            {(inParte ? righe.slice(da, a) : righe).map((r, k) =>
              r.chiave === ultima ? (
                <Riga
                  key={r.chiave}
                  riga={r}
                  corrente
                  indice={inParte ? da + k + 2 : undefined}
                  celle={celle}
                  gesto={delGesto}
                  cellaNelGiro={cellaNelGiro}
                  campo={campo}
                  testi={testi}
                  conferma={confermaIlCampo}
                  trattieni={registraIlCampo}
                  tenuto={testoNelCampo}
                  disegnato={disegnato}
                  annulla={annullaIlCampo}
                />
              ) : (
                <Riga key={r.chiave} riga={r} corrente={false} indice={inParte ? da + k + 2 : undefined} celle={celle} />
              ),
            )}
            {inParte && a < righe.length && <RigaVuota altezza={(righe.length - a) * altezzaDellaRiga.current} colonne={colonne} />}
            {prossima !== undefined && (!inParte || a === righe.length) && (
              // La prossima azione, da fare: gialla come il blocco corrente, senza valori; al loro posto «da eseguire», perché
              // il vuoto non sembri un valore perso. Non è un'azione (CSV, stampa e numerazione non la hanno), e agli ausili la
              // pausa la dice la striscia sul flowchart.
              <tr data-prossima="" aria-hidden="true" className={stili.prossima}>
                <td className={stili.numero}>▶</td>
                <td className={stili.regola} style={stileDellaRegola} title={prossima}>
                  {prossima}
                </td>
                <td colSpan={colonne - 2} className={stili.senzaValori}>
                  <span className={stili.daEseguire}>{testi.tracciaDaEseguire}</span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <MenuNelPunto
        dove={menu}
        nome={menu ? riempi(testi.colonnaMenu, { nome: nomeDella(menu.chiave) }) : ""}
        voci={vociDelMenu()}
        chiudi={(torna) => {
          if (torna && menu) riprendi.current = menu.chiave;
          setMenu(null);
        }}
      />
      <MenuNelPunto
        dove={elencoDi}
        nome={elencoDi ? riempi(testi.modificaElenco, { colonna: elencoDi.colonna }) : ""}
        voci={
          elencoDi?.elementi.map((e) => ({
            chiave: String(e.elemento),
            testo: e.nome,
            nota: e.testo === "" ? "–" : e.testo.length > CARATTERI_NELL_ELENCO ? `${e.testo.slice(0, CARATTERI_NELL_ELENCO)}…` : e.testo,
            azione: () => {
              const i = elencoDi.cella;
              setElencoDi(null);
              campoDellaRiga.current = ultima;
              testoNelCampo.current = null;
              setCampo({ cella: i, elemento: e, rifiutato: false, conUnNome: true });
            },
          })) ?? []
        }
        chiudi={(torna) => {
          const i = elencoDi?.cella;
          setElencoDi(null);
          if (torna && i !== undefined) riprendiIlFuoco(i);
        }}
      />
    </div>
  );
});

/** Le voci in fila per gruppo: le vicine dello stesso gruppo insieme (la condizione e lo scritto fuori da ogni gruppo). */
function gruppiInFila(voci: readonly Voce[]): { blocco: string | undefined; voci: Voce[] }[] {
  const fila: { blocco: string | undefined; voci: Voce[] }[] = [];
  for (const v of voci) {
    const blocco = v.genere === "chiuso" ? v.blocco : bloccoDi(v.m, true);
    const prima = fila.at(-1);
    // Un gruppo chiuso è sempre un gruppo a sé.
    if (prima !== undefined && blocco !== undefined && prima.blocco === blocco && v.genere === "colonna" && prima.voci[0]!.genere === "colonna") prima.voci.push(v);
    else fila.push({ blocco, voci: [v] });
  }
  return fila;
}

/** La classe dell'intestazione di una colonna dopo la regola: un valore, la condizione, lo scritto. */
const classeDell = (cella: number, n: number) => (cella < n ? stili.valore : cella === n ? stili.condizione : stili.scrive);

/** Un'intestazione delle colonne ferme a sinistra («#», «Regola» e quelle scelte). */
const ferma = (h: HTMLElement) => getComputedStyle(h).position === "sticky" && getComputedStyle(h).left !== "auto";
/** Le intestazioni delle colonne: l'ultima riga e, coi gruppi delle funzioni, quelle che occupano le due righe («#», «Regola»,
 * la condizione, lo scritto, un gruppo chiuso), che stanno nella prima. */
const intestazioni = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('thead tr:last-child th, thead th[rowspan="2"]')];
/** La chiave della colonna sola di un gruppo chiuso, e l'intestazione di una colonna o di un gruppo chiuso dalla sua chiave. */
const chiaveDelChiuso = (blocco: string) => `#chiuso ${blocco}`;
const intestazioneDelPasso = (c: HTMLElement, chiave: string) => c.querySelector<HTMLElement>(`thead th[data-colonna="${CSS.escape(chiave)}"], thead th[data-chiusa="${CSS.escape(chiave)}"]`);

/** Il bordo destro delle colonne ferme, nella finestra (senza contare `tranne`). */
function bordoDelleFerme(c: HTMLElement, tranne: HTMLElement | null): number {
  return intestazioni(c)
    .filter((h) => h !== tranne && ferma(h))
    .reduce((x, h) => Math.max(x, h.getBoundingClientRect().right), c.getBoundingClientRect().left);
}

/** Il riempimento ai lati del nome di un gruppo (`.nomeDelGruppo`). */
const LATO_DEL_NOME = 6;

/** Il nome di ogni gruppo comincia dove il gruppo si vede (dopo le colonne ferme) e, se non ci sta, finisce coi puntini
 * prima del bordo della tabella: quando la tabella scorre di lato restava sotto le colonne ferme, e se ne leggeva la fine. Lo
 * spazio che il nome tagliato lascia resta come margine: la larghezza delle colonne non dipende da quanto se ne vede. */
function nomiDeiGruppiInVista(c: HTMLElement): void {
  const nomi = [...c.querySelectorAll<HTMLElement>("[data-nome-del-gruppo]")];
  if (nomi.length === 0) return;
  const ferme = bordoDelleFerme(c, null);
  const fine = c.getBoundingClientRect().left + c.clientWidth;
  // Prima tutte le misure, poi tutte le scritture: una lettura dopo una scrittura rifarebbe il conto della pagina.
  const misure = nomi.map((n) => {
    const r = n.parentElement!.getBoundingClientRect();
    const testo = document.createRange();
    testo.selectNodeContents(n);
    const inizio = Math.max(0, ferme - r.left);
    return { n, r, inizio, posto: Math.min(r.right, fine) - r.left - inizio - 2 * LATO_DEL_NOME, intero: testo.getBoundingClientRect().width };
  });
  for (const { n, inizio, posto, intero } of misure) {
    // Fuori vista, o con lo spazio che basta: il nome intero al suo posto.
    const taglia = posto > 0 && posto < intero;
    const scrivi = { left: posto > 0 && inizio > 0 ? `${inizio}px` : "", maxWidth: taglia ? `${posto}px` : "", marginRight: taglia ? `${intero - posto}px` : "" };
    for (const p of ["left", "maxWidth", "marginRight"] as const) if (n.style[p] !== scrivi[p]) n.style[p] = scrivi[p];
  }
}

/** Se una colonna comincia sotto le colonne ferme e finisce dopo di loro (i valori senza il nome), la tabella scorre fino
 * a nasconderla; se è già in fondo, lo spazio in coda (`coda`) si allunga quanto serve. */
function aColonneIntere(c: HTMLElement, coda: HTMLElement): void {
  const ferme = bordoDelleFerme(c, null);
  const aMeta = intestazioni(c).find((h) => !ferma(h) && h.getBoundingClientRect().left < ferme - 1 && h.getBoundingClientRect().right > ferme + 1);
  if (!aMeta) return;
  const avanti = aMeta.getBoundingClientRect().right - ferme;
  const resta = c.scrollWidth - c.clientWidth - c.scrollLeft;
  const t = c.querySelector("table");
  if (t && avanti > resta + 0.5) coda.style.left = `${t.offsetLeft + t.offsetWidth + Math.ceil(avanti - resta)}px`;
  c.scrollLeft += avanti;
}
