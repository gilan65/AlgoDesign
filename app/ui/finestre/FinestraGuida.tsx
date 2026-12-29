// La finestra «Guida», dal menu «Aiuto» (anche F1): la guida per lo studente nella lingua dell'interfaccia, convertita
// in HTML durante la build (`ui/guida/guide.ts`): il prodotto porta l'HTML, non il Markdown né un convertitore.
//
// Non è modale: sta ferma a destra, fra la barra e la riga di stato, e resta aperta mentre si lavora; l'app accanto si
// usa ancora, coi suoi tasti (F5, F10…), e le altre finestre si aprono sopra di lei. Per questo non usa la base delle
// finestre (`Finestra.tsx`, che trattiene il fuoco) né un `Dialog` di Ark non modale, che chiuderebbe la guida con Esc
// premuto in qualunque punto della pagina: Esc la chiude solo col fuoco dentro, e lì si ferma, tranne con un menu aperto
// sopra di lei, che è suo.
//
// A sinistra l'indice dei capitoli (un clic, o Invio, porta al capitolo e gli dà il fuoco), a destra il testo, che
// prende il fuoco all'apertura, così le frecce e Pag giù lo fanno scorrere subito; sopra il testo la ricerca. Se la
// lingua cambia con la guida aperta, la guida cambia lingua e resta sullo stesso capitolo. Chiusa e riaperta, finché
// AlgoDesign è aperto, torna al punto del testo dove era (`MemoriaDellaGuida`).
//
// Il capitolo da fuori: chi apre la guida può dare un'àncora (`vaiA`, il nome scritto nel Markdown come
// `<!-- #nome -->`: la voce «Per cominciare»): la guida si apre, o resta aperta, con quel titolo in cima al testo e il
// fuoco su di lui. Ogni richiesta ha il suo numero, così la stessa àncora chiesta di nuovo ci riporta.
//
// L'HTML viene dal Markdown di `docs/` e la conversione lascia passare solo le etichette che la guida usa, senza
// attributi (`ui/guida/guida.ts`): per questo si può mettere nella pagina così com'è.
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type RefObject } from "react";
import { createPortal } from "react-dom";
import type { Dizionario } from "../../i18n/it";
import { riempi, type Lingua } from "../../i18n/lingue";
import { coiTasti } from "../comandi";
import { Divisore } from "../Divisore";
import { idDellAncora } from "../guida/guida";
import { guide } from "../guida/guide" with { type: "macro" };
import stiliDellaFinestra from "./Finestra.module.css";
import stili from "./FinestraGuida.module.css";

/** Le due guide, già in HTML: le ha scritte la build. Sotto `bun test` l'import della macro diventa un import normale
 * (`strumenti/preload.ts`, il perché è lì). */
export const GUIDE = guide();

/** Ciò che la guida ricorda fra una chiusura e la riapertura, finché AlgoDesign è aperto. */
export interface MemoriaDellaGuida {
  /** Il punto del testo, nella lingua in cui lo si leggeva. */
  scorrimento: { lingua: Lingua; alto: number } | null;
  /** Il capitolo in cima al testo, contato da 0 (-1 prima del primo): dopo un cambio di lingua si torna lì. */
  capitolo: number;
  /** La larghezza scelta trascinando il bordo sinistro: vale fino alla chiusura dell'app, come gli altri divisori. */
  larghezza?: number;
}

export const memoriaNuova = (): MemoriaDellaGuida => ({ scorrimento: null, capitolo: -1 });

/** Una richiesta di aprire la guida a un'àncora: il numero distingue due richieste della stessa àncora. */
export interface VaiA {
  readonly ancora: string;
  readonly numero: number;
}

/** Il posto della guida: a destra, fra la barra e la riga di stato (lette dal documento). */
interface Posto {
  readonly alto: number;
  readonly basso: number;
}

function postoDellaGuida(): Posto {
  const barra = document.querySelector("header")?.getBoundingClientRect();
  const riga = document.querySelector("[data-riga-di-stato]")?.getBoundingClientRect();
  return { alto: Math.round((barra?.bottom ?? 0) + 6), basso: Math.round(riga ? Math.max(0, window.innerHeight - riga.top) + 4 : 8) };
}

/** La larghezza della guida: il 46% della finestra, almeno 34 em, così il testo accanto all'indice ha righe da leggere
 * anche sul portatile del laboratorio (1093 pixel: col solo 46% le righe erano di circa 30 caratteri), al più 44 em, e
 * mai oltre la finestra. */
export const larghezzaDellaGuida = (finestra: number): number => Math.min(44 * 16, Math.max(34 * 16, Math.round(finestra * 0.46)), finestra - 16);
/** I limiti del bordo che la allarga: da 34 em fino a quasi tutta la finestra (mai oltre). */
const LIMITI_DELLA_GUIDA = { minima: 34 * 16, massima: () => window.innerWidth - 16 };

export function FinestraGuida({
  aperta,
  testi,
  lingua,
  memoria,
  vaiA,
  chiudi,
}: {
  aperta: boolean;
  testi: Dizionario;
  lingua: Lingua;
  memoria: MemoriaDellaGuida;
  /** L'àncora a cui aprire la guida, o null per riaprirla dove era. */
  vaiA: VaiA | null;
  chiudi: () => void;
}): ReactElement {
  if (!aperta) return <></>;
  return createPortal(<Guida testi={testi} lingua={lingua} memoria={memoria} vaiA={vaiA} chiudi={chiudi} />, document.body);
}

function Guida({ testi, lingua, memoria, vaiA, chiudi }: { testi: Dizionario; lingua: Lingua; memoria: MemoriaDellaGuida; vaiA: VaiA | null; chiudi: () => void }): ReactElement {
  const finestra = useRef<HTMLElement>(null);
  const testo = useRef<HTMLElement>(null);
  const linguaPrima = useRef(lingua);
  const primaDiAprire = useRef<HTMLElement | null>(null);
  const richiestaFatta = useRef<number | null>(null);
  const [posto, setPosto] = useState<Posto>(postoDellaGuida);
  const [larga, setLarga] = useState(() => larghezzaDellaGuida(window.innerWidth));
  const [scelta, setScelta] = useState<number | null>(memoria.larghezza ?? null);
  const scegli = (w: number) => {
    memoria.larghezza = w;
    setScelta(w);
  };
  const larghezza = scelta === null ? larga : Math.min(Math.max(scelta, LIMITI_DELLA_GUIDA.minima), LIMITI_DELLA_GUIDA.massima());
  // Il capitolo che si sta leggendo, segnato nell'indice (-1 prima del primo): si aggiorna mentre il testo scorre.
  const [corrente, setCorrente] = useState(memoria.capitolo);
  const indice = useRef<HTMLElement>(null);
  const guida = GUIDE[lingua];

  const capitoloInCima = (): number => {
    const t = testo.current;
    if (!t) return -1;
    // Un capitolo raggiunto dall'indice si ferma poco sotto la cima (il margine del titolo): conta già come in cima.
    const cima = t.getBoundingClientRect().top + 24;
    return [...t.querySelectorAll("h2")].filter((h) => h.getBoundingClientRect().top <= cima).length - 1;
  };
  const vaiAl = (indice: number, fuoco: boolean) => {
    const h = testo.current?.querySelectorAll<HTMLElement>("h2")[indice];
    if (!h) return;
    h.scrollIntoView({ block: "start" });
    memoria.capitolo = indice;
    if (fuoco) h.focus({ preventScroll: true });
  };
  /** Il titolo con l'àncora in cima al testo, col fuoco; il capitolo che lo contiene diventa quello della memoria. Un'àncora
   * che la guida non ha (un errore di chi la chiede) lascia il testo dov'è. */
  const vaiAllAncora = (ancora: string): boolean => {
    const t = testo.current;
    const h = t?.querySelector<HTMLElement>(`#${idDellAncora(ancora)}`);
    if (!t || !h) return false;
    h.scrollIntoView({ block: "start" });
    const capitoli = [...t.querySelectorAll("h2")];
    memoria.capitolo = capitoli.filter((c) => c === h || (c.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0).length - 1;
    h.focus({ preventScroll: true });
    return true;
  };

  // All'apertura: il testo all'àncora chiesta, o dove lo si era lasciato, e il fuoco nel testo (o sul titolo
  // dell'àncora). Chiusa col fuoco dentro, il fuoco torna dov'era prima di aprirla (il menu «Aiuto»).
  useLayoutEffect(() => {
    const dovEra = document.activeElement;
    primaDiAprire.current = dovEra instanceof HTMLElement ? dovEra : null;
    const t = testo.current;
    richiestaFatta.current = vaiA?.numero ?? null;
    if (!(vaiA !== null && vaiAllAncora(vaiA.ancora))) {
      if (t && memoria.scorrimento?.lingua === lingua) t.scrollTop = memoria.scorrimento.alto;
      else if (memoria.capitolo >= 0) vaiAl(memoria.capitolo, false);
      t?.focus({ preventScroll: true });
    }
    const lei = finestra.current;
    return () => {
      const attivo = document.activeElement;
      if (attivo === null || attivo === document.body || lei?.contains(attivo)) primaDiAprire.current?.focus({ preventScroll: true });
    };
  }, []);
  // Un'àncora chiesta con la guida già aperta.
  useLayoutEffect(() => {
    if (vaiA === null || richiestaFatta.current === vaiA.numero) return;
    richiestaFatta.current = vaiA.numero;
    vaiAllAncora(vaiA.ancora);
  }, [vaiA]);
  // La lingua cambiata con la guida aperta: lo stesso capitolo nell'altra lingua.
  useLayoutEffect(() => {
    if (linguaPrima.current === lingua) return;
    linguaPrima.current = lingua;
    if (memoria.capitolo >= 0) vaiAl(memoria.capitolo, false);
    else testo.current?.scrollTo({ top: 0 });
  }, [lingua]);
  // Il capitolo segnato resta in vista nell'indice, che scorre fino a lui (solo l'indice: il testo resta dov'è).
  useEffect(() => {
    const n = indice.current;
    const voce = n?.querySelectorAll<HTMLElement>("button")[corrente];
    if (!n || !voce) return;
    const q = voce.getBoundingClientRect(), c = n.getBoundingClientRect();
    if (q.top < c.top) n.scrollTop -= c.top - q.top + 4;
    else if (q.bottom > c.bottom) n.scrollTop += q.bottom - c.bottom + 4;
  }, [corrente, lingua]);
  // La guida segue la barra e la riga di stato (la finestra ridimensionata, la barra con un'altra presentazione).
  useEffect(() => {
    const aggiorna = () => {
      setPosto(postoDellaGuida());
      setLarga(larghezzaDellaGuida(window.innerWidth));
    };
    const osserva = new ResizeObserver(aggiorna);
    for (const e of [document.querySelector("header"), document.querySelector("[data-riga-di-stato]")]) if (e) osserva.observe(e);
    window.addEventListener("resize", aggiorna);
    return () => {
      osserva.disconnect();
      window.removeEventListener("resize", aggiorna);
    };
  }, []);

  return (
    <section
      ref={finestra}
      role="dialog"
      data-finestra-guida={lingua}
      aria-labelledby="titolo-della-guida"
      aria-modal="false"
      className={stili.guida}
      id="finestra-della-guida"
      style={{ right: 8, top: posto.alto, bottom: posto.basso, width: larghezza }}
      onKeyDown={(tasto) => {
        if (tasto.key !== "Escape" || tasto.nativeEvent.isComposing) return;
        // Un menu aperto sopra la guida (il menu «Aiuto») è lo strato più in alto: Esc è suo, anche se il fuoco non ci è
        // ancora arrivato (il menu lo prende un istante dopo essersi aperto: misurato nei motori, `e2e/guida.e2e.ts`).
        if (document.querySelector('[role="menu"]') !== null) return;
        tasto.preventDefault();
        tasto.stopPropagation();
        chiudi();
      }}
    >
      {/* Il bordo sinistro si trascina (e col fuoco le frecce lo spostano): la guida si allarga verso sinistra. */}
      <Divisore pannello={finestra} larghezza={scelta} cambia={scegli} nome={testi.larghezzaDellaGuida} controlla="finestra-della-guida" aDestra limiti={LIMITI_DELLA_GUIDA} classe={stili.bordo} />
      {/* «Chiudi» nella riga del titolo: una riga in più per il testo. */}
      <div className={stili.testata}>
        <h2 id="titolo-della-guida" className={stili.titolo}>
          {testi.guidaTitolo}
        </h2>
        <button type="button" className={stiliDellaFinestra.comando} title={coiTasti(testi.guidaChiudiSuggerimento, testi)} onClick={chiudi}>
          {testi.chiudiEsc}
        </button>
      </div>
      <div className={stili.corpo}>
        <nav ref={indice} aria-label={testi.guidaIndice} className={stili.indice}>
          <ul>
            {guida.capitoli.map((c, i) => (
              <li key={c.id}>
                <button type="button" className={stili.voce} aria-current={i === corrente ? "location" : undefined} onClick={() => vaiAl(i, true)}>
                  {c.titolo}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className={stili.colonna}>
          <Ricerca testo={testo} html={guida.html} testi={testi} />
          <article
            ref={testo}
            className={stili.testo}
            lang={lingua}
            aria-label={guida.titolo}
            tabIndex={0}
            // Preso col mouse, il testo non accende la cornice del fuoco (il foglio); la cornice torna quando il fuoco esce.
            onPointerDown={(e) => e.currentTarget.setAttribute("data-col-mouse", "")}
            onBlur={(e) => e.currentTarget.removeAttribute("data-col-mouse")}
            onScroll={(e) => {
              memoria.scorrimento = { lingua, alto: e.currentTarget.scrollTop };
              memoria.capitolo = capitoloInCima();
              setCorrente(memoria.capitolo);
            }}
            dangerouslySetInnerHTML={{ __html: guida.html }}
          />
        </div>
      </div>
    </section>
  );
}

/** La ricerca sopra il testo: le parole trovate (da due caratteri) segnate, Invio porta alla successiva e Maiusc+Invio
 * alla precedente. I segni si rifanno quando cambia la parola o la guida (l'altra lingua). */
function Ricerca({ testo, html, testi }: { testo: RefObject<HTMLElement | null>; html: string; testi: Dizionario }): ReactElement {
  const [parola, setParola] = useState("");
  const [corrente, setCorrente] = useState(0);
  const [trovate, setTrovate] = useState(0);
  const segni = useRef<HTMLElement[]>([]);
  const cercataPrima = useRef("");
  const cercata = parola.trim().toLocaleLowerCase();

  const segna = (i: number, scorri: boolean) => {
    segni.current.forEach((m, k) => (k === i ? m.setAttribute("data-corrente", "") : m.removeAttribute("data-corrente")));
    if (scorri) segni.current[i]?.scrollIntoView({ block: "center" });
  };
  useEffect(() => {
    const t = testo.current;
    if (!t) return;
    // Il testo com'è uscito dalla build, poi i segni sulla parola cercata. Senza una parola il testo non si tocca: è
    // già quello della build, e riscriverlo toglierebbe il fuoco al titolo dell'àncora appena raggiunta.
    if (cercata.length < 2 && segni.current.length === 0 && cercataPrima.current.length < 2) {
      setTrovate(0);
      cercataPrima.current = cercata;
      return;
    }
    t.innerHTML = html;
    segni.current = cercata.length < 2 ? [] : segnaLaParola(t, cercata);
    setTrovate(segni.current.length);
    setCorrente(0);
    // La guida va alla prima trovata solo quando cambia la parola: con l'altra lingua resta sul capitolo.
    segna(0, cercataPrima.current !== cercata);
    cercataPrima.current = cercata;
  }, [cercata, html]);
  const vai = (passo: number) => {
    if (trovate === 0) return;
    const i = (corrente + passo + trovate) % trovate;
    setCorrente(i);
    segna(i, true);
  };

  return (
    <div className={stili.ricerca}>
      <input
        type="search"
        className={stiliDellaFinestra.campo}
        aria-label={testi.guidaCerca}
        placeholder={testi.guidaCerca}
        spellCheck={false}
        value={parola}
        onChange={(e) => setParola(e.target.value)}
        onKeyDown={(tasto) => {
          if (tasto.key !== "Enter") return;
          tasto.preventDefault();
          vai(tasto.shiftKey ? -1 : 1);
        }}
      />
      <span className={stili.trovate} data-trovate={trovate}>
        {trovate > 0 ? riempi(testi.guidaTrovate, { n: String(corrente + 1), totale: String(trovate) }) : cercata.length >= 2 ? testi.guidaNessuna : ""}
      </span>
    </div>
  );
}

/** Avvolge in un `<mark>` ogni punto in cui il testo contiene la parola (senza badare a maiuscole e minuscole), dentro
 * un nodo di testo; restituisce i segni in ordine. */
function segnaLaParola(radice: HTMLElement, parola: string): HTMLElement[] {
  const segni: HTMLElement[] = [];
  const giro = document.createTreeWalker(radice, NodeFilter.SHOW_TEXT);
  const nodi: Text[] = [];
  while (giro.nextNode()) nodi.push(giro.currentNode as Text);
  for (const nodo of nodi) {
    const s = nodo.data;
    const minuscolo = s.toLocaleLowerCase();
    let i = minuscolo.indexOf(parola);
    if (i < 0) continue;
    const pezzi = document.createDocumentFragment();
    let da = 0;
    while (i >= 0) {
      pezzi.append(s.slice(da, i));
      const m = document.createElement("mark");
      m.textContent = s.slice(i, i + parola.length);
      pezzi.append(m);
      segni.push(m);
      da = i + parola.length;
      i = minuscolo.indexOf(parola, da);
    }
    pezzi.append(s.slice(da));
    nodo.replaceWith(pezzi);
  }
  return segni;
}
