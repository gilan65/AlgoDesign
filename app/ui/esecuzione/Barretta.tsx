// La barretta dell'esecuzione: con l'opzione delle Impostazioni accesa, i comandi del gruppo dell'esecuzione e il
// suo stato in una barretta sopra il flowchart, finché c'è un'esecuzione (anche finita: la colonna con la
// console resta aperta, e «Ferma» la chiude). Nasce in alto al centro del flowchart; si sposta trascinando la
// maniglia, e la posizione vale per quell'esecuzione. Resta tutta dentro la finestra: trascinata oltre un bordo si
// ferma lì, e quando la finestra si stringe rientra. Più larga del flowchart (i pulsanti con icona e testo, una finestra
// stretta) va a capo su più righe invece di uscire dallo schermo.
//
// La guida per lo studente aperta sta a destra, uno strato sopra la barretta: la barretta che le finisce sotto scivola
// a sinistra quanto basta per uscirne, alla sua altezza, e se a sinistra della guida non c'è posto per una riga sola
// (a 1093 pixel la barretta col testo sotto le icone è larga 583 pixel, e accanto alla guida ne restano 517: misurato in
// `e2e/guida.e2e.ts`) va a capo: lo stato scende sotto i pulsanti. Quando la guida si
// apre, e a ogni cambio di misura della finestra con la guida aperta.
//
// Il fuoco: quando la barretta compare non si muove, tranne se stava su un comando del gruppo della barra (che si
// nasconde): passa allo stesso comando qui. Quando la barretta sparisce col fuoco dentro, torna a «Esegui» nella
// barra. Nel documento la barretta sta subito dopo la barra, quindi il Tab la raggiunge dopo i suoi comandi.
import { useLayoutEffect, useReducer, useRef, useState, type ReactElement, type RefObject } from "react";
import type { Dizionario } from "../../i18n/it";
import { comandiDellEsecuzione, PulsanteDelComando, type Azioni, type Stati } from "../Barra";
import type { ComandiDellaBarra } from "../preferenze";
import { useSpostabile } from "../spostabile";
import stili from "./Barretta.module.css";

/** Lo stacco della barretta dai bordi (del flowchart, della finestra, della guida). */
const STACCO = 8;

export function Barretta({
  testi,
  presentazione,
  azioni,
  stati,
  stato,
  sopra,
  conChiamate = false,
  guidaAperta = false,
}: {
  testi: Dizionario;
  presentazione: ComandiDellaBarra;
  azioni: Azioni;
  stati: Stati;
  /** Lo stato dell'esecuzione, in parole. */
  stato: string;
  /** Il flowchart, sopra il quale la barretta nasce. */
  sopra: RefObject<HTMLElement | null>;
  /** Il progetto ha procedure o funzioni: Entra ed Esci ci sono. */
  conChiamate?: boolean;
  /** La guida per lo studente aperta: la barretta non le resta sotto. */
  guidaAperta?: boolean;
}): ReactElement {
  const barretta = useRef<HTMLDivElement>(null);
  // Lo spostamento con la maniglia (`ui/spostabile.ts`): la barretta mai spostata si ricentra sul flowchart.
  const { posizione, trascina, metti } = useSpostabile(barretta);
  // La larghezza che la guida lascia, quando la barretta deve andare a capo per uscirne.
  const [accantoAllaGuida, setAccantoAllaGuida] = useState<number | null>(null);

  const scansaLaGuida = () => {
    const [b, g] = [barretta.current, document.querySelector("[data-finestra-guida]")];
    if (b === null || g === null) return;
    const [rb, rg] = [b.getBoundingClientRect(), g.getBoundingClientRect()];
    if (rb.width === 0 || rb.right <= rg.left - STACCO || rb.left >= rg.right || rb.bottom <= rg.top || rb.top >= rg.bottom) return;
    const sinistra = (sopra.current?.getBoundingClientRect().left ?? 0) + STACCO;
    const posto = Math.floor(rg.left - STACCO - sinistra);
    if (rb.width > posto) setAccantoAllaGuida(posto);
    metti({ x: Math.max(sinistra, rg.left - STACCO - Math.min(rb.width, posto)), y: rb.top });
  };
  useLayoutEffect(() => {
    if (!guidaAperta) {
      setAccantoAllaGuida(null);
      return;
    }
    // Due fotogrammi: la guida prende il suo posto (la barra e la riga di stato misurate) dopo il primo disegno.
    let f = requestAnimationFrame(() => (f = requestAnimationFrame(scansaLaGuida)));
    const ridimensiona = () => {
      cancelAnimationFrame(f);
      f = requestAnimationFrame(() => (f = requestAnimationFrame(scansaLaGuida)));
    };
    window.addEventListener("resize", ridimensiona);
    return () => {
      cancelAnimationFrame(f);
      window.removeEventListener("resize", ridimensiona);
    };
  }, [guidaAperta]);

  useLayoutEffect(() => {
    const qui = barretta.current;
    const prima = document.activeElement;
    if (qui && prima instanceof HTMLElement && prima.closest('header [data-gruppo="esecuzione"]'))
      qui.querySelector<HTMLElement>(`[data-comando="${prima.dataset.comando}"]`)?.focus();
    return () => {
      if (!qui?.contains(document.activeElement)) return;
      // Al giro dopo: il gruppo della barra torna visibile.
      requestAnimationFrame(() => document.querySelector<HTMLElement>('header [data-comando="esegui"]')?.focus());
    };
  }, []);

  // In alto al centro del flowchart, finché non la si sposta; mai più larga del flowchart (o della finestra, spostata, o
  // del posto accanto alla guida): oltre, va a capo.
  const area = sopra.current?.getBoundingClientRect();
  // L'area si legge durante il disegno, prima che la pagina cambi: la striscia della pausa, che compare insieme, sposta in
  // giù il flowchart, e la barretta resterebbe sopra di lei fino al disegno dopo. Dopo ogni disegno si rimisura; se la cima
  // è cambiata si ridisegna (una volta: al giro dopo la misura coincide).
  const cimaUsata = useRef<number | undefined>(undefined);
  cimaUsata.current = area?.top;
  const [, ridisegnaLaBarretta] = useReducer((n: number) => n + 1, 0);
  useLayoutEffect(() => {
    const cima = sopra.current?.getBoundingClientRect().top;
    if (posizione === null && cima !== undefined && cima !== cimaUsata.current) ridisegnaLaBarretta();
  });
  const stile =
    posizione !== null
      ? { left: posizione.x, top: posizione.y, maxWidth: accantoAllaGuida ?? window.innerWidth - 2 * STACCO }
      : area
        ? { left: area.left + area.width / 2, top: area.top + 8, transform: "translateX(-50%)", maxWidth: Math.max(0, area.width - 2 * STACCO) }
        : undefined;
  return (
    <div ref={barretta} role="toolbar" aria-label={testi.barrettaEsecuzione} className={stili.barretta} data-presentazione={presentazione} style={stile}>
      <span className={stili.maniglia} title={testi.barrettaManiglia} aria-hidden="true" onPointerDown={trascina}>
        ⋮⋮
      </span>
      {comandiDellEsecuzione(conChiamate).map((id) => (
        <PulsanteDelComando key={id} id={id} testi={testi} azione={azioni[id]} stato={stati[id]} conTasto />
      ))}
      <span className={stili.stato}>{stato}</span>
    </div>
  );
}
