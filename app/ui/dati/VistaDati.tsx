// La vista dei dati: la definizione dei dati, non i loro valori durante l'esecuzione. Una tabella per i
// dati di lavoro della funzione mostrata (il programma principale, o una procedura o una funzione) e, sopra, una per le
// costanti comuni, solo se il progetto ne ha, e una per i parametri di una procedura o di una funzione (sempre, anche
// senza parametri: «Nessun parametro»), nell'ordine in cui si passano, con in fondo ciò che una funzione restituisce.
// Cinque colonne: nome, tipo (con la forma), natura, valore iniziale, ruolo; i parametri ne hanno quattro: la posizione,
// nome, tipo, natura. Ogni tabella si trova per ruolo e nome dalla sua didascalia. Un attributo assente è un trattino,
// che il lettore di schermo legge «nessuno».
//
// Una riga ha per chiave la POSIZIONE DEL DATO NEL FILE (fra i dati della funzione, o fra le costanti comuni), non quella
// nella tabella: i parametri e i dati di lavoro stanno nello stesso elenco del file, in due tabelle.
//
// Con `modifica` i dati si cambiano (con `modificaComuni` le costanti comuni), in uno dei due modi: la SCHEDA sotto la riga
// (il predefinito: doppio clic o Invio sulla riga la aprono) o le CELLE, dove ogni attributo è già un campo
// e la riga si conferma lasciandola o con Invio. Nei due modi una riga si sceglie col fuoco (nelle celle,
// con un clic fuori dai campi, che li conferma, o con Esc da un campo) e Canc la cancella; il tasto destro sulla riga (o il
// tasto Menu, o Maiusc+F10) apre il suo menu (Elimina, Duplica, Sposta su e giù: lo stesso menu di un caso d'uso), tranne
// che su un campo di testo. Sotto la tabella dei dati, «Aggiungi un dato»; sotto quella dei parametri, «Aggiungi un
// parametro». Un parametro non si duplica (la sua posizione è la firma), e si sposta solo fra i parametri, se chi monta la
// vista lo permette; un dato di lavoro si sposta fra i dati di lavoro.
//
// Ogni riga si raggiunge col Tab e porta i segni del controllo statico: un errore o un avviso del dato la
// segnano (`aria-invalid` per un errore), e il testo è la sua descrizione accessibile. Le righe sono in
// ordine di posizione, la chiave è la posizione: due dati con lo stesso nome sono due righe, e il secondo
// mostra l'errore.
import { Fragment, useContext, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode } from "react";
import type { TestiDelDisegno, ValoreRipetuto } from "../../core/disegno/impaginazione";
import type { Dato, DefinizioneDelRecord, GenereDiFunzione } from "../../core/progetto/modello";
import type { Dizionario } from "../../i18n/it";
import { riempi } from "../../i18n/lingue";
import type { SegnalazioneMostrata } from "../disegno/EditorDelBlocco";
import { campoDiTesto, tastoCheElimina } from "../modifiche";
import { bozzaDi, type BozzaDelDato, type Natura } from "./bozza";
import { campiDelDato, nomiDelleNature, SchedaDelDato, Segnalazioni } from "./CampiDelDato";
import { useRigaSopraGliErrori } from "./inVista";
import { azioniDellaRiga, MenuDellaRiga } from "./MenuDellaRiga";
import { chiaveDellaRiga, rigaDelDato } from "./righe";
import { TabellaDeiRecord, type ModificaDeiRecord } from "./TabellaDeiRecord";
import stili from "./VistaDati.module.css";
import { IconaDelSegno } from "../IconaDelSegno";
import { ApriIlSegno } from "../RiquadroDelSegno";
import stiliDelSegno from "../Spiegazione.module.css";

export type ModoDeiDati = "scheda" | "celle";

export { chiaveDellaRiga };

export interface ModificaDeiDati {
  readonly modo: ModoDeiDati;
  /** Il dato di cui si scrivono i campi (la sua posizione nel file), con la loro bozza. */
  readonly inModifica: { readonly indice: number; readonly bozza: BozzaDelDato; readonly campo?: "iniziale" } | null;
  /** Apre i campi del dato (la scheda), o comincia a scriverli (le celle). */
  readonly apri: (indice: number) => void;
  readonly cambia: (indice: number, bozza: BozzaDelDato) => void;
  /** `torna` dice se il fuoco torna sulla riga (nella scheda, dopo Invio). */
  readonly conferma: (torna: boolean) => void;
  readonly rinuncia: () => void;
  readonly aggiungi: () => void;
  /** «Aggiungi un parametro»; senza, il pulsante non c'è. */
  readonly aggiungiParametro?: (() => void) | undefined;
  readonly elimina: (indice: number) => void;
  /** Dal menu della riga: la copia sotto il dato, lo scambio col vicino sopra (`-1`) o sotto (`1`) nella sua tabella. */
  readonly duplica: (indice: number) => void;
  readonly sposta: (indice: number, verso: -1 | 1) => void;
  /** Lo scambio di un parametro col vicino nella firma; senza, un parametro non si sposta. */
  readonly spostaParametro?: ((indice: number, verso: -1 | 1) => void) | undefined;
  /** Le scelte della natura nei campi di un parametro e di un dato di lavoro. */
  readonly nature: { readonly parametri: readonly Natura[]; readonly dati: readonly Natura[] };
  /** Errori e avvisi del dato in modifica, nel progetto candidato. */
  readonly candidato: readonly SegnalazioneMostrata[];
  /** Nelle celle, il fuoco ha lasciato la riga. */
  readonly lasciata?: ((indice: number) => void) | undefined;
}

/** I segni del controllo sulle righe: per tabella, la posizione del dato e le sue segnalazioni. */
export interface Segni {
  readonly dati: ReadonlyMap<number, readonly SegnalazioneMostrata[]>;
  readonly comuni: ReadonlyMap<number, readonly SegnalazioneMostrata[]>;
}

function Attributo({ valore, testi, codice = false }: { valore: string | undefined; testi: Dizionario; codice?: boolean }): ReactElement {
  if (valore === undefined)
    return (
      <td data-nessuno="">
        <span aria-hidden="true">—</span>
        <span className={stili.nascosto}>{testi.datiNessuno}</span>
      </td>
    );
  return <td className={codice ? stili.codice : undefined}>{valore}</td>;
}

/** Come si mostrano i valori iniziali: le parole del disegno nella lingua e il modo del valore ripetuto delle
 * Impostazioni (lo stesso testo del blocco sotto «Inizio»); il modo dice anche come nasce un vettore nuovo. */
export interface ValoriMostrati {
  readonly testi: TestiDelDisegno;
  readonly ripetuto: ValoreRipetuto;
}

/** Quante lettere ha al più un nome che resta sempre su una riga («insufficienti»); uno più lungo ci resta se c'è posto. */
const NOME_CORTO = 13;

/** Il nome di un dato: dove non ci sta va a capo dopo un trattino basso («misura_secondo_» e «lato»), prima che a metà parola. */
function NomeDelDato({ nome }: { nome: string }): ReactElement {
  return (
    <span className={stili.nome} data-lungo={[...nome].length > NOME_CORTO ? "" : undefined}>
      {nome.split("_").map((parte, k) => (
        <Fragment key={k}>
          {k > 0 && (
            <>
              _<wbr />
            </>
          )}
          {parte}
        </Fragment>
      ))}
    </span>
  );
}

/** Il tasto Menu, o Maiusc con F10: aprono il menu della riga. */
const apreIlMenu = (e: KeyboardEvent) => (e.shiftKey ? e.key === "F10" : e.key === "ContextMenu");

const testoDelSegno = (s: SegnalazioneMostrata, testi: Dizionario) =>
  riempi(s.genere === "errore" ? testi.segnalazioneErrore : testi.segnalazioneAvviso, { breve: s.breve });

/** Una riga di una tabella: il dato e la sua posizione nel file. */
interface Riga {
  readonly indice: number;
  readonly dato: Dato;
}

function Tabella({
  titolo,
  righe,
  comune,
  parametri = false,
  piede,
  segni,
  testi,
  valori,
  modifica,
  records,
}: {
  titolo: string;
  righe: readonly Riga[];
  comune: boolean;
  /** La tabella dei parametri: la posizione al posto del valore iniziale e del ruolo. */
  parametri?: boolean;
  /** L'ultima riga dei parametri di una funzione: ciò che restituisce. */
  piede?: string | undefined;
  segni: ReadonlyMap<number, readonly SegnalazioneMostrata[]>;
  testi: Dizionario;
  valori: ValoriMostrati;
  modifica?: ModificaDeiDati | undefined;
  /** I nomi dei record del progetto, per la scelta del tipo. */
  records: readonly string[];
}): ReactElement {
  const prefisso = useId();
  const celle = modifica?.modo === "celle";
  // L'ultima colonna, coi comandi della riga («⋯», e nelle celle «×»), c'è dove la tabella si modifica.
  const colonne = (parametri ? 4 : 5) + (modifica ? 1 : 0);
  const apriIlSegno = useContext(ApriIlSegno);
  /** Il segno della riga (⚠ un avviso, «!» un errore): un pulsante che apre il riquadro dei suoi messaggi. Il doppio clic
   * e il tasto destro sul segno non arrivano alla riga. */
  const segnoDi = (suoi: readonly SegnalazioneMostrata[]) => {
    if (suoi.length === 0 || !apriIlSegno) return null;
    const genere = suoi.some((s) => s.genere === "errore") ? "errore" : "avviso";
    const testo = suoi.map((s) => testoDelSegno(s, testi)).join(" ");
    return (
      <button
        type="button"
        className={stiliDelSegno.segno}
        aria-label={testo}
        title={riempi(testi.segnoSuggerimento, { testo })}
        aria-haspopup="dialog"
        data-segno-della-riga={genere}
        onClick={(e) => {
          e.stopPropagation();
          apriIlSegno(suoi, e.currentTarget);
        }}
        onDoubleClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <IconaDelSegno genere={genere} />
      </button>
    );
  };
  /** Il segno e il nome sulla stessa riga: il nome lungo va a capo accanto al segno, mai sotto di lui. */
  const conIlSegno = (suoi: readonly SegnalazioneMostrata[], nome: ReactNode) => {
    const segno = segnoDi(suoi);
    return segno === null ? (
      nome
    ) : (
      <span className={stili.segnoENome}>
        {segno}
        <span>{nome}</span>
      </span>
    );
  };
  /** Col pulsante del segno nella cella del nome, il nome della cella resta quello del dato (i messaggi li dice la
   * descrizione della riga). */
  const nomeDellaCella = (suoi: readonly SegnalazioneMostrata[], nome: string) => (suoi.length > 0 && apriIlSegno ? nome || testi.datoSenzaNome : undefined);
  /** Il «⋯» in fondo alla riga: lo stesso menu del tasto destro, sotto il pulsante. */
  const puntiniDi = (indice: number, nome: string) =>
    modifica && (
      <button
        type="button"
        className={stili.puntini}
        aria-label={riempi(testi.menuDelDato, { nome: nome || testi.datoSenzaNome })}
        title={riempi(testi.menuDelDato, { nome: nome || testi.datoSenzaNome })}
        aria-haspopup="menu"
        aria-expanded={menu?.indice === indice}
        data-comandi-della-riga={indice}
        onClick={(e) => {
          e.stopPropagation();
          const r = e.currentTarget.getBoundingClientRect();
          setMenu({ indice, x: r.left, y: r.bottom });
        }}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        ⋯
      </button>
    );
  const nature = parametri ? modifica?.nature.parametri : modifica?.nature.dati;
  // Nelle celle il campo del nome è largo quanto il nome più lungo della tabella, anche mentre lo si scrive: si legge intero.
  const lettere = celle ? Math.max(0, ...righe.map(({ indice, dato }) => [...(modifica?.inModifica?.indice === indice ? modifica.inModifica.bozza.nome : dato.name)].length)) : 0;
  const descrizioni: ReactElement[] = [];
  const [menu, setMenu] = useState<{ indice: number; x: number; y: number } | null>(null);
  const riga = (indice: number) => document.querySelector<HTMLElement>(`[data-dato="${chiaveDellaRiga(comune, indice)}"]`);
  const posto = menu ? righe.findIndex((r) => r.indice === menu.indice) : -1;

  /** I tasti sulla riga stessa (non sui suoi campi): Invio apre la scheda, Canc (sul Mac anche ⌫) cancella, il tasto Menu o
   * Maiusc+F10 aprono il menu sotto la riga. Sul segno e sul «⋯», che stanno nel giro del Tab subito prima della scheda
   * (Maiusc+Tab dai campi ci arriva), valgono Canc e il menu come sulla riga; Invio resta il loro clic. */
  function tasto(e: KeyboardEvent<HTMLTableRowElement>, indice: number): boolean {
    const suUnComando = e.target !== e.currentTarget && e.target instanceof Element && e.target.matches("[data-comandi-della-riga], [data-segno-della-riga]");
    if (!modifica || (e.target !== e.currentTarget && !suUnComando)) return false;
    if (e.key === "Enter" && !celle && !suUnComando) modifica.apri(indice);
    else if (tastoCheElimina(e)) modifica.elimina(indice);
    else if (apreIlMenu(e)) {
      const r = e.currentTarget.getBoundingClientRect();
      setMenu({ indice, x: r.left, y: r.bottom });
    } else return false;
    e.preventDefault();
    return true;
  }
  // Su un campo di testo (nelle celle) resta il menu del sistema, con Taglia, Copia e Incolla.
  const menuSu = (indice: number) => (e: MouseEvent<HTMLTableRowElement>) => {
    if (campoDiTesto(e.target)) return;
    e.preventDefault();
    const { clientX: x, clientY: y } = e;
    setMenu({ indice, x, y });
  };

  return (
    <>
      <table className={`${stili.tabella} ${stili.tabellaDeiDati}`}>
        <caption className={stili.didascalia}>{titolo}</caption>
        <thead>
          <tr>
            {parametri && <th scope="col">{testi.datiPosizione}</th>}
            {/* La colonna del nome senza una larghezza sua: lo spazio le viene da «Valore iniziale» su due righe e dalle altre
                colonne, che vanno a capo fra le parole. */}
            <th scope="col">{testi.datiNome}</th>
            <th scope="col">{testi.datiTipo}</th>
            <th scope="col" title={testi.datiNaturaSuggerimento}>
              {testi.datiNatura}
            </th>
            {/* «Valore iniziale» va su due righe: i valori sono corti, e lo spazio passa al nome, che resta intero. */}
            {!parametri && (
              <th scope="col" className={stili.aDueRighe}>
                {testi.datiIniziale}
              </th>
            )}
            {!parametri && <th scope="col">{testi.datiRuolo}</th>}
            {modifica && (
              <th scope="col" className={stili.comandiDellaRiga}>
                <span className={stili.nascosto}>{testi.comandiDellaRiga}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {parametri && righe.length === 0 && (
            <tr className={stili.vuota}>
              <td colSpan={colonne}>{testi.nessunParametro}</td>
            </tr>
          )}
          {righe.map(({ indice, dato }, posizione) => {
            const chiave = chiaveDellaRiga(comune, indice);
            const suoi = segni.get(indice) ?? [];
            const errore = suoi.some((s) => s.genere === "errore");
            const idDescrizione = `${prefisso}-${indice}`;
            if (suoi.length > 0)
              descrizioni.push(
                <span key={indice} id={idDescrizione}>
                  {suoi.map((s) => testoDelSegno(s, testi)).join(" ")}
                </span>,
              );
            const segno = {
              "data-dato": chiave,
              "data-segno": suoi.length === 0 ? undefined : errore ? "errore" : "avviso",
              "aria-invalid": errore || undefined,
              "aria-describedby": suoi.length > 0 ? idDescrizione : undefined,
              title: suoi.length > 0 ? suoi.map((s) => testoDelSegno(s, testi)).join("\n") : undefined,
              // Col pulsante del segno, il bollino disegnato dal foglio di stile non c'è.
              "data-segno-cliccabile": suoi.length > 0 && apriIlSegno ? "" : undefined,
            };
            const inScrittura = modifica?.inModifica?.indice === indice ? modifica.inModifica : null;

            // Le celle: la riga è fatta di campi; lasciarla (il fuoco esce dalla riga) la conferma.
            if (celle && modifica && nature) {
              const bozza = inScrittura?.bozza ?? bozzaDi(dato, valori.ripetuto, comune);
              const c = campiDelDato(bozza, (b) => modifica.cambia(indice, b), testi, (campo) => riempi(testi.campoDellaRiga, { campo, n: String(posizione + 1) }), nature, records);
              return (
                <tr
                  key={indice}
                  {...segno}
                  tabIndex={-1}
                  className={`${stili.riga} ${stili.rigaACelle}`}
                  onContextMenu={menuSu(indice)}
                  onKeyDown={(e) => {
                    if (tasto(e, indice)) return;
                    if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) modifica.conferma(true);
                    else if (e.key === "Escape" && inScrittura) modifica.rinuncia();
                    // Esc da un campo senza nulla da annullare sceglie la riga: lì Canc la cancella.
                    else if (e.key === "Escape") e.currentTarget.focus();
                    else return;
                    e.preventDefault();
                  }}
                  onBlur={(e) => {
                    // Anche il fuoco che va alla riga stessa (un clic fuori dai campi) la conferma: la riga ha i
                    // suoi tasti (Canc la cancella), e `contains` è vero anche per lei.
                    const fuoriDaiCampi = e.relatedTarget === e.currentTarget || !e.currentTarget.contains(e.relatedTarget as Node | null);
                    if (inScrittura && fuoriDaiCampi) modifica.conferma(false);
                    else if (fuoriDaiCampi) modifica.lasciata?.(indice);
                  }}
                >
                  {parametri && <td>{posizione + 1}</td>}
                  <th scope="row" aria-label={nomeDellaCella(suoi, dato.name)} style={{ "--lettere": lettere } as CSSProperties}>
                    {conIlSegno(suoi, c.nome)}
                  </th>
                  <td>
                    <span className={stili.insieme}>
                      {c.tipo}
                      {c.forma}
                      {c.elementi}
                      {c.colonne}
                      {c.lunghezza}
                    </span>
                  </td>
                  <td>
                    <span className={stili.insieme}>
                      {c.natura}
                      {c.globale}
                    </span>
                  </td>
                  {!parametri && (
                    <td>
                      <span className={stili.insieme}>
                        {c.iniziale}
                        {c.inizialeVettore}
                      </span>
                    </td>
                  )}
                  {!parametri && <td>{c.ruolo}</td>}
                  <td>
                    <button
                      type="button"
                      className={stili.togli}
                      aria-label={riempi(testi.eliminaIlDato, { nome: dato.name || testi.datoSenzaNome })}
                      title={riempi(testi.eliminaIlDato, { nome: dato.name || testi.datoSenzaNome })}
                      // Il clic non sposta il fuoco: in WebKit andrebbe alla riga, che conferma il testo scritto e
                      // può spostare il pulsante (il segno d'errore del nome sparisce) prima che il clic finisca.
                      // Il testo lo conferma l'eliminazione stessa.
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => modifica.elimina(indice)}
                    >
                      ×
                    </button>
                    {puntiniDi(indice, dato.name)}
                  </td>
                </tr>
              );
            }

            const riga = rigaDelDato(dato, testi, valori.ripetuto, valori.testi);
            // Un dato nuovo, ancora senza nome, ha solo la sua scheda: nessuna riga vuota sopra (il nome lo dà la conferma).
            const nuovoInScrittura = inScrittura !== null && dato.name === "";
            return [
              !nuovoInScrittura && <tr
                key={indice}
                {...segno}
                tabIndex={0}
                className={stili.riga}
                data-si-apre={modifica ? "" : undefined}
                onDoubleClick={modifica ? () => modifica.apri(indice) : undefined}
                onKeyDown={modifica ? (e) => tasto(e, indice) : undefined}
                onContextMenu={modifica ? menuSu(indice) : undefined}
              >
                {parametri && <td>{posizione + 1}</td>}
                <th scope="row" aria-label={nomeDellaCella(suoi, dato.name)}>
                  {conIlSegno(suoi, <NomeDelDato nome={riga.nome} />)}
                </th>
                <td>{riga.tipo}</td>
                <td>{dato.parameter === undefined ? riga.natura : testi[nomiDelleNature[dato.parameter]]}</td>
                {!parametri && <Attributo valore={riga.iniziale} testi={testi} codice />}
                {!parametri && <Attributo valore={riga.ruolo} testi={testi} />}
                {modifica && (
                  <td className={stili.comandiDellaRiga} data-comandi="">
                    {puntiniDi(indice, dato.name)}
                  </td>
                )}
              </tr>,
              inScrittura && modifica && nature && (
                <tr key={`${indice}-scheda`} className={stili.rigaDellaScheda}>
                  <td colSpan={colonne}>
                    <SchedaDelDato
                      nome={dato.name}
                      nature={nature}
                      records={records}
                      bozza={inScrittura.bozza}
                      {...(inScrittura.campo ? { primo: inScrittura.campo } : {})}
                      cambia={(b) => modifica.cambia(indice, b)}
                      conferma={modifica.conferma}
                      rinuncia={modifica.rinuncia}
                      {...(nuovoInScrittura ? {} : { elimina: () => modifica.elimina(indice) })}
                      segnalazioni={modifica.candidato}
                      testi={testi}
                    />
                  </td>
                </tr>
              ),
            ];
          })}
        </tbody>
        {piede !== undefined && (
          <tfoot>
            <tr className={stili.piede}>
              <td colSpan={colonne}>{piede}</td>
            </tr>
          </tfoot>
        )}
      </table>
      {descrizioni.length > 0 && <div className={stili.nascosto}>{descrizioni}</div>}
      {modifica && (
        <MenuDellaRiga
          dove={menu}
          nome={riempi(testi.menuDelDato, { nome: righe[posto]?.dato.name || testi.datoSenzaNome })}
          testi={testi}
          azioni={azioniDellaRiga(
            posto,
            righe.length,
            {
              elimina: (k) => modifica.elimina(righe[k]!.indice),
              duplica: (k) => modifica.duplica(righe[k]!.indice),
              sposta: (k, verso) => (parametri ? modifica.spostaParametro : modifica.sposta)?.(righe[k]!.indice, verso),
            },
            () => setMenu(null),
            { duplica: !parametri, sposta: !parametri || modifica.spostaParametro !== undefined },
          )}
          chiudi={(torna) => {
            if (torna && menu) riga(menu.indice)?.focus();
            setMenu(null);
          }}
        />
      )}
    </>
  );
}

/** Gli errori del dato che si scrive nelle celle: sotto la vista, che scorre di lato, e fermi in fondo al pannello. */
function ErroriDelleCelle({ segnalazioni, testi }: { segnalazioni: readonly SegnalazioneMostrata[]; testi: Dizionario }): ReactElement {
  const errori = useRef<HTMLDivElement>(null);
  useRigaSopraGliErrori(errori);
  return (
    <div ref={errori} className={stili.erroriDelleCelle}>
      <Segnalazioni segnalazioni={segnalazioni} testi={testi} />
    </div>
  );
}

export function VistaDati({
  nome,
  progetto = nome,
  genere = "main",
  restituisce,
  dati,
  costantiComuni = [],
  testi,
  valori,
  segni,
  modifica,
  modificaComuni,
  records = [],
  segniDeiRecord,
  modificaRecord,
  aggiungiRecord,
}: {
  /** Il nome della funzione mostrata (il nome del progetto, per il programma principale), nelle didascalie. */
  nome: string;
  /** Il nome del progetto, nella didascalia delle costanti comuni. */
  progetto?: string;
  genere?: GenereDiFunzione;
  /** Per una funzione, ciò che restituisce, come lo dice la riga sotto i parametri. */
  restituisce?: string | undefined;
  /** I dati della funzione mostrata, parametri compresi, nell'ordine del file. */
  dati: readonly Dato[];
  costantiComuni?: readonly Dato[] | undefined;
  testi: Dizionario;
  valori: ValoriMostrati;
  segni?: Segni | undefined;
  /** Senza, la vista è in sola lettura (la pagina di prova del disegno). */
  modifica?: ModificaDeiDati | undefined;
  /** Senza, le costanti comuni sono in sola lettura. */
  modificaComuni?: ModificaDeiDati | undefined;
  /** I record del progetto: con almeno uno, la loro tabella in cima. */
  records?: readonly DefinizioneDelRecord[] | undefined;
  segniDeiRecord?: ReadonlyMap<number, readonly SegnalazioneMostrata[]> | undefined;
  /** Senza, i record sono in sola lettura. */
  modificaRecord?: ModificaDeiRecord | undefined;
  /** «Aggiungi un record» sotto la loro tabella o, senza record, in cima (se chi monta la vista lo dà). */
  aggiungiRecord?: (() => void) | undefined;
}): ReactElement {
  const nomiDeiRecord = records.map((r) => r.name);
  const nessuno = new Map<number, readonly SegnalazioneMostrata[]>();
  const righe = dati.map((dato, indice) => ({ indice, dato }));
  const pulsante = (testo: string, aggiungi: () => void, segno: string) => (
    <button
      type="button"
      className={stili.comando}
      {...{ [segno]: "" }}
      // Come il «×»: il clic non sposta il fuoco e non conferma i campi aperti alla pressione (la scheda o l'elenco
      // degli errori si restringerebbero e il pulsante salirebbe prima del rilascio); li conferma l'aggiunta.
      data-conferma-lui=""
      onMouseDown={(e) => e.preventDefault()}
      onClick={aggiungi}
    >
      {testo}
    </button>
  );
  // Le celle in cui si sta scrivendo: del dato della funzione o di una costante comune.
  const scritte = [modifica, modificaComuni].find((m) => m?.modo === "celle" && m.inModifica && m.candidato.length > 0);
  return (
    <>
      <div className={stili.vista} data-celle={modifica?.modo === "celle" ? "" : undefined}>
        {records.length > 0 && <TabellaDeiRecord records={records} segni={segniDeiRecord ?? nessuno} testi={testi} modifica={modificaRecord} />}
        {aggiungiRecord && pulsante(testi.aggiungiRecord, aggiungiRecord, "data-aggiungi-record")}
        {costantiComuni.length > 0 && (
          <Tabella
            titolo={`${testi.costantiComuni}: ${progetto}`}
            righe={costantiComuni.map((dato, indice) => ({ indice, dato }))}
            comune
            segni={segni?.comuni ?? nessuno}
            testi={testi}
            valori={valori}
            modifica={modificaComuni}
            records={nomiDeiRecord}
          />
        )}
        {genere !== "main" && (
          <Tabella
            titolo={`${testi.parametri}: ${nome}`}
            righe={righe.filter((r) => r.dato.parameter !== undefined)}
            comune={false}
            parametri
            piede={restituisce}
            segni={segni?.dati ?? nessuno}
            testi={testi}
            valori={valori}
            modifica={modifica}
            records={nomiDeiRecord}
          />
        )}
        {modifica?.aggiungiParametro && genere !== "main" && pulsante(testi.aggiungiParametro, modifica.aggiungiParametro, "data-aggiungi-parametro")}
        <Tabella
          titolo={genere === "main" ? riempi(testi.datiDelProgetto, { nome }) : `${testi.dati}: ${nome}`}
          righe={righe.filter((r) => r.dato.parameter === undefined)}
          comune={false}
          segni={segni?.dati ?? nessuno}
          testi={testi}
          valori={valori}
          modifica={modifica}
          records={nomiDeiRecord}
        />
        {modifica && pulsante(testi.aggiungiDato, modifica.aggiungi, "data-aggiungi")}
      </div>
      {scritte && <ErroriDelleCelle segnalazioni={scritte.candidato} testi={testi} />}
    </>
  );
}
