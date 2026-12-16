// I campi di un dato, gli stessi nei due modi della vista dei dati: nella SCHEDA sotto la riga, ognuno con
// la sua etichetta; nelle CELLE della riga, col nome della colonna e il numero della riga come nome
// accessibile. Sono controlli nativi (testo, scelte, numeri): il Tab li raggiunge nei due motori, WebKit
// compreso (misurato).
//
// Qui solo funzioni che restituiscono elementi, e un componente a livello di modulo: il testo dei campi
// sta in chi li monta. Un componente definito dentro un altro sarebbe ricreato a ogni tasto, e il campo
// perderebbe il fuoco.
//
// La natura offre le scelte che chi monta i campi dà (un parametro solo in una procedura o in una funzione), più quella
// del dato se non c'è fra loro (un file scritto a mano: la si vede, e il controllo dice l'errore). Una costante ha accanto
// la casella «globale»; un parametro non ha i campi del valore iniziale né del ruolo.
import { useEffect, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from "react";
import { ruoli, tipi, type Ruolo, type Tipo, type TipoDelDato } from "../../core/progetto/modello";
import type { Dizionario } from "../../i18n/it";
import { riempi } from "../../i18n/lingue";
import type { SegnalazioneMostrata } from "../disegno/EditorDelBlocco";
import stiliDeiCampi from "../disegno/EditorDelBlocco.module.css";
import { segnoDellElenco, segnoDellEspressione } from "../chiusura";
import { useConfermaFuori } from "../fuori";
import { useSchedaInVista } from "./inVista";
import { NellaGuida, Spiegazione } from "../Spiegazione";
import { AltreOpzioni } from "../finestre/AltreOpzioni";
import { conNatura, conRipetuto, naturaDi, type BozzaDelDato, type Natura } from "./bozza";
import stili from "./VistaDati.module.css";

const nomiDeiTipi: Record<Tipo, keyof Dizionario> = {
  integer: "tipoIntero",
  real: "tipoReale",
  character: "tipoCarattere",
  string: "tipoStringa",
  boolean: "tipoBooleano",
};
const nomiDeiRuoli: Record<Ruolo, keyof Dizionario> = { input: "ruoloInput", output: "ruoloOutput", input_output: "ruoloInputOutput" };
export const nomiDelleNature: Record<Natura, keyof Dizionario> = {
  variabile: "naturaVariabile",
  costante: "naturaCostante",
  value: "naturaParametroValore",
  reference: "naturaParametroRiferimento",
  out: "naturaParametroUscita",
};

/** I campi di una bozza, uno per attributo; quelli che la forma o il tipo non hanno valgono `null`. */
export interface Campi {
  nome: ReactElement;
  tipo: ReactElement;
  forma: ReactElement;
  /** Gli elementi di un vettore, le righe di una matrice. */
  elementi: ReactElement | null;
  /** Le colonne di una matrice. */
  colonne: ReactElement | null;
  natura: ReactElement;
  /** La casella «globale», solo per una costante. */
  globale: ReactElement | null;
  /** Il valore iniziale e il ruolo: per un parametro valgono `null`. */
  iniziale: ReactElement | null;
  inizialeVettore: ReactElement | null;
  ruolo: ReactElement | null;
  lunghezza: ReactElement | null;
}

/** La scelta del tipo: uno dei cinque col suo nome, o un record col prefisso (un record può chiamarsi come nessun tipo). */
const sceltaDelTipo = (b: Pick<BozzaDelDato, "tipo" | "record">) => (b.tipo === "record" ? `record:${b.record}` : b.tipo);
const daScelta = (v: string): { tipo: TipoDelDato; record: string } => (v.startsWith("record:") ? { tipo: "record", record: v.slice("record:".length) } : { tipo: v as Tipo, record: "" });
/** La forma della bozza: una matrice è anche un vettore (di righe). */
const formaDi = (b: Pick<BozzaDelDato, "vettore" | "matrice">) => (b.vettore && b.matrice ? "matrice" : b.vettore ? "vettore" : "semplice");

/**
 * I campi della bozza. `nome(campo)` dà il nome accessibile di un campo: nella scheda è l'etichetta
 * stessa, nelle celle porta anche la riga. `nature` sono le scelte della natura; `records` i nomi dei record del progetto,
 * che il tipo offre dopo i cinque (più quello del dato, se il progetto non lo ha: lo si vede, e il controllo dice l'errore).
 */
export function campiDelDato(b: BozzaDelDato, cambia: (b: BozzaDelDato) => void, testi: Dizionario, nome: (campo: string) => string, nature: readonly Natura[], records: readonly string[] = []): Campi {
  const testo = (campo: string, valore: string, scrivi: (v: string) => void, codice = false, numero = false, segno?: string, espressione?: "espressione" | "elenco") => (
    <input
      data-campo={segno}
      {...(espressione === "elenco" ? segnoDellElenco : espressione ? segnoDellEspressione : {})}
      aria-label={nome(campo)}
      className={codice ? `${stili.campo} ${stili.codice}` : stili.campo}
      type={numero ? "number" : "text"}
      {...(numero ? { min: 1, step: 1 } : {})}
      spellCheck={false}
      autoComplete="off"
      value={valore}
      onChange={(e) => scrivi(e.currentTarget.value)}
    />
  );
  const scelta = <T extends string>(campo: string, valore: T, voci: readonly (readonly [T, string])[], scegli: (v: T) => void) => (
    <select aria-label={nome(campo)} className={stili.campo} value={valore} onChange={(e) => scegli(e.currentTarget.value as T)}>
      {voci.map(([v, t]) => (
        <option key={v} value={v}>
          {t}
        </option>
      ))}
    </select>
  );
  const parametro = b.parametro !== "";
  const nomiDeiRecord = b.tipo === "record" && !records.includes(b.record) ? [...records, b.record] : records;
  return {
    nome: testo(testi.datiNome, b.nome, (v) => cambia({ ...b, nome: v }), true),
    tipo: (
      <select aria-label={nome(testi.datiTipo)} className={stili.campo} value={sceltaDelTipo(b)} onChange={(e) => cambia({ ...b, ...daScelta(e.currentTarget.value) })}>
        {tipi.map((t) => (
          <option key={t} value={t}>
            {testi[nomiDeiTipi[t]]}
          </option>
        ))}
        {nomiDeiRecord.length > 0 && <option disabled>──────</option>}
        {nomiDeiRecord.map((r) => (
          <option key={`record:${r}`} value={`record:${r}`}>
            {r}
          </option>
        ))}
      </select>
    ),
    // Da vettore a matrice gli elementi diventano le righe: la dimensione resta.
    forma: scelta(
      testi.campoForma,
      formaDi(b),
      [
        ["semplice", testi.formaSemplice],
        ["vettore", testi.formaVettore],
        ["matrice", testi.formaMatrice],
      ],
      (v) => cambia({ ...b, vettore: v !== "semplice", matrice: v === "matrice" }),
    ),
    elementi: b.vettore ? testo(b.matrice ? testi.campoRighe : testi.campoElementi, b.dimensione, (v) => cambia({ ...b, dimensione: v }), false, true) : null,
    colonne: b.vettore && b.matrice ? testo(testi.campoColonne, b.colonne, (v) => cambia({ ...b, colonne: v }), false, true) : null,
    natura: scelta(
      testi.datiNatura,
      naturaDi(b),
      (nature.includes(naturaDi(b)) ? nature : [...nature, naturaDi(b)]).map((n) => [n, testi[nomiDelleNature[n]]] as const),
      (v) => cambia(conNatura(b, v)),
    ),
    globale: b.costante && !parametro ? (
      <label className={stili.casella} title={testi.aiutoGlobale}>
        <input type="checkbox" data-campo="globale" aria-label={nome(testi.campoGlobale)} checked={b.globale} onChange={(e) => cambia({ ...b, globale: e.currentTarget.checked })} />
        <span aria-hidden="true">{testi.campoGlobale}</span>
      </label>
    ) : null,
    // Il segno lo cerca il comando che apre il valore iniziale di un dato dall'avviso della riga di stato.
    iniziale: parametro ? null : testo(testi.datiIniziale, b.iniziale, (v) => cambia({ ...b, iniziale: v }), true, false, "iniziale", (b.vettore && !b.ripetuto) || b.tipo === "record" ? "elenco" : "espressione"),
    inizialeVettore: b.vettore && !parametro
      ? scelta(
          b.matrice ? testi.campoInizialeMatrice : testi.campoInizialeVettore,
          b.ripetuto ? "ripetuto" : "elenco",
          [
            ["elenco", b.matrice ? testi.inizialeElencoPerRighe : b.tipo === "record" ? testi.inizialeElencoPerRecord : testi.inizialeElenco],
            ["ripetuto", testi.inizialeRipetuto],
          ],
          (v) => cambia(conRipetuto(b, v === "ripetuto")),
        )
      : null,
    // Una costante non ha un ruolo, come un parametro: l'unica scelta valida sarebbe «di lavoro». La scelta resta solo se
    // la costante un ruolo ce l'ha (l'errore del dato), per poterlo togliere.
    ruolo: parametro || (b.costante && b.ruolo === "")
      ? null
      : scelta<Ruolo | "">(
          testi.datiRuolo,
          b.ruolo,
          [["", testi.ruoloDiLavoro], ...ruoli.map((r) => [r, testi[nomiDeiRuoli[r]]] as const)],
          (v) => cambia({ ...b, ruolo: v }),
        ),
    lunghezza: b.tipo === "string" ? testo(testi.campoLunghezza, b.lunghezza, (v) => cambia({ ...b, lunghezza: v }), false, true) : null,
  };
}

/** Gli errori e gli avvisi di un dato, sotto i suoi campi. */
export function Segnalazioni({ segnalazioni, testi }: { segnalazioni: readonly SegnalazioneMostrata[]; testi: Dizionario }): ReactElement {
  return (
    <>
      <ul className={stili.segnalazioni} aria-label={testi.segnalazioniDelDato} aria-live="polite">
        {segnalazioni.map((s, i) => (
          <li key={`${s.codice}-${i}`} className={s.genere === "errore" ? stili.errore : stili.avviso}>
            <Spiegazione s={s} testi={testi} />
          </li>
        ))}
      </ul>
      <NellaGuida segnalazioni={segnalazioni} testi={testi} />
    </>
  );
}

const etichettato = (etichetta: string, campo: ReactNode) => (
  <label className={stili.voce}>
    <span className={stili.etichetta}>{etichetta}</span>
    {campo}
  </label>
);

/**
 * La scheda sotto la riga: i campi con le etichette, le opzioni avanzate chiuse, gli errori del dato nel
 * progetto candidato, i comandi. Invio conferma, Esc annulla; un clic fuori dalla scheda, o il fuoco che ne
 * esce con la tastiera, la conferma, come i campi di un blocco. Il fuoco va nel primo campo all'apertura, o in
 * quello di `primo`. Il «?» mostra, a richiesta, che cosa scrivere nei campi.
 */
/** In cima a una scheda, di chi sono i campi: col nome sbagliato uguale a quello di un'altra riga, e l'elenco scorso, la
 * riga da sola non lo dice. È già il nome del modulo per gli ausili. Senza nome (un dato nuovo) non c'è. */
export function TitoloDellaScheda({ testo }: { testo: string | null }): ReactElement | null {
  return testo === null ? null : (
    <p className={stili.titoloDellaScheda} aria-hidden="true" data-titolo-della-scheda="">
      {testo}
    </p>
  );
}

export function SchedaDelDato({
  nome,
  bozza,
  cambia,
  conferma,
  rinuncia,
  elimina,
  segnalazioni,
  testi,
  primo,
  nature,
  records = [],
}: {
  /** Il nome del dato com'è prima della modifica. */
  nome: string;
  nature: readonly Natura[];
  /** I nomi dei record del progetto, per la scelta del tipo. */
  records?: readonly string[];
  bozza: BozzaDelDato;
  /** Il campo che riceve il fuoco all'apertura, se non è il primo (il comando che apre il valore iniziale). */
  primo?: "iniziale";
  cambia: (b: BozzaDelDato) => void;
  /** `torna` dice se il fuoco torna sulla riga (no dopo un clic altrove). */
  conferma: (torna: boolean) => void;
  rinuncia: () => void;
  /** Senza, nessun «Elimina il dato»: un dato nuovo non esiste ancora, e «Annulla» lo scarta. */
  elimina?: () => void;
  segnalazioni: readonly SegnalazioneMostrata[];
  testi: Dizionario;
}): ReactElement {
  const modulo = useRef<HTMLFormElement>(null);
  useConfermaFuori(modulo, conferma);
  useSchedaInVista(modulo);
  const [conGuida, setConGuida] = useState(false);
  // «Altre opzioni»: la Forma, la Natura (dove si sceglie solo fra variabile e costante; dove c'è anche come si passa un
  // parametro, resta in vista) e la lunghezza di una stringa. Si aprono da sé se il dato ne usa una, poi le apre e le
  // chiude solo l'utente: svuotare un campo mentre si scrive non le richiude.
  const naturaInVista = nature.some((n) => n !== "variabile" && n !== "costante");
  const [altre, setAltre] = useState(bozza.lunghezza !== "" || bozza.vettore || (!naturaInVista && naturaDi(bozza) !== "variabile"));
  useEffect(() => {
    modulo.current?.querySelector<HTMLElement>(primo ? `[data-campo="${primo}"]` : "input")?.focus();
  }, []);

  function tasto(e: KeyboardEvent): void {
    if (e.key === "Escape") rinuncia();
    // Invio su un comando o sul titolo delle opzioni avanzate fa il suo lavoro, non conferma.
    else if (e.key === "Enter" && !["BUTTON", "SUMMARY"].includes((e.target as Element).tagName)) conferma(true);
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  const c = campiDelDato(bozza, cambia, testi, (campo) => campo, nature, records);
  return (
    <form
      ref={modulo}
      aria-label={riempi(testi.modificaDelDato, { nome: nome || testi.datoSenzaNome })}
      className={stili.scheda}
      onKeyDown={tasto}
      onSubmit={(e) => {
        e.preventDefault();
        conferma(true);
      }}
    >
      <TitoloDellaScheda testo={nome === "" ? null : riempi(testi.modificaDelDato, { nome })} />
      <div className={stili.campi}>
        {etichettato(testi.datiNome, c.nome)}
        {etichettato(testi.datiTipo, c.tipo)}
        {naturaInVista && etichettato(testi.datiNatura, c.natura)}
        {naturaInVista && c.globale}
        {c.iniziale && etichettato(testi.datiIniziale, c.iniziale)}
        {c.ruolo && (
          <div className={stili.voce}>
            <label className={stili.voce}>
              <span className={stili.etichetta}>{testi.datiRuolo}</span>
              {c.ruolo}
            </label>
            <span className={stili.fraseDelRuolo}>{testi.ruoloSpiegato}</span>
          </div>
        )}
      </div>
      <div className={stili.altre}>
        <AltreOpzioni aperte={altre} cambia={setAltre} testi={testi} />
      </div>
      {altre && (
        <div className={stili.campi} data-altre-opzioni-aperte="">
          {etichettato(testi.campoForma, c.forma)}
          {c.elementi && etichettato(bozza.matrice ? testi.campoRighe : testi.campoElementi, c.elementi)}
          {c.colonne && etichettato(testi.campoColonne, c.colonne)}
          {!naturaInVista && etichettato(testi.datiNatura, c.natura)}
          {!naturaInVista && c.globale}
          {c.inizialeVettore && etichettato(bozza.matrice ? testi.campoInizialeMatrice : testi.campoInizialeVettore, c.inizialeVettore)}
          {c.lunghezza && etichettato(testi.campoLunghezza, c.lunghezza)}
        </div>
      )}
      {conGuida && (
        <p className={stiliDeiCampi.guida} data-guida>
          {testi.guidaDato}
        </p>
      )}
      <div className={stili.piedeDellaScheda} data-piede-della-scheda="">
        <Segnalazioni segnalazioni={segnalazioni} testi={testi} />
        <div className={stili.comandi}>
          <button
            type="button"
            className={stiliDeiCampi.aiuto}
            aria-label={testi.suggerimenti}
            title={testi.suggerimenti}
            aria-expanded={conGuida}
            onClick={() => setConGuida((g) => !g)}
          >
            ?
          </button>
          <button type="submit" className={stili.comando}>
            {testi.conferma}
          </button>
          <button type="button" className={stili.comando} onClick={rinuncia}>
            {testi.rinuncia}
          </button>
          {/* «Elimina il dato» staccato, in fondo a destra e in rosso (solo per un dato già scritto). */}
          {elimina && (
            <button type="button" className={`${stili.comando} ${stili.eliminaStaccato}`} onClick={elimina}>
              {testi.eliminaDato}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
