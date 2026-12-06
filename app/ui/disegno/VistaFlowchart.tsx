// La vista del flowchart nella finestra: l'area che resta accanto alla vista dei dati, dove il disegno si
// scorre quando è più grande. I comandi dello zoom stanno nella barra; qui la scala si applica, e si misura
// l'area per «Adatta alla finestra». Durante l'esecuzione lo scorrimento verso il blocco corrente è morbido, tranne
// con «riduci il movimento» del sistema (lo dice il CSS).
import type { FocusEvent, KeyboardEvent, ReactElement, ReactNode, Ref } from "react";
import type { Disegno } from "../../core/disegno/impaginazione";
import { geometriaPredefinita, type GeometriaDelTema } from "../../core/disegno/tema";
import type { PuntiDiInserimento } from "../preferenze";
import { Flowchart, type Interazione } from "./Flowchart";
import stili from "./VistaFlowchart.module.css";

export const PASSO = 1.25;
/** La scala più piccola: quella a cui il carattere del disegno arriva a 5 px (sotto, le etichette toccavano
 * le forme). Oltre, il disegno si scorre. */
export const MINIMA = 5 / geometriaPredefinita.carattere;
export const MASSIMA = 4;

/** La scala dentro i limiti: «Riduci», «Ingrandisci» e «Adatta» si fermano agli stessi. */
export const limitaLaScala = (s: number): number => Math.min(Math.max(s, MINIMA), MASSIMA);

/** La scala che mostra tutto il disegno nell'area data, senza ingrandirlo oltre `massima` (il 100%; con lo schermo
 * proiettato fino alla scala più grande, così il disegno riempie la vista) né rimpicciolirlo sotto la minima. */
export function scalaAdatta(disegno: Disegno, larghezza: number, altezza: number, massima = 1): number {
  return limitaLaScala(Math.min(larghezza / disegno.larghezza, altezza / disegno.altezza, massima));
}

/** L'area dove sta il disegno: l'ingombro dell'elemento senza bordi e margini interni. Le barre di
 * scorrimento NON si tolgono: si vedono solo finché il disegno è più grande, e dopo «Adatta» spariscono
 * (con `clientWidth` la scala sarebbe calcolata su un'area più piccola di quella che resta). */
export function areaDelDisegno(tela: HTMLElement): { larghezza: number; altezza: number } {
  const s = getComputedStyle(tela);
  const n = (v: string) => parseFloat(v) || 0;
  return {
    larghezza: tela.offsetWidth - n(s.borderLeftWidth) - n(s.borderRightWidth) - n(s.paddingLeft) - n(s.paddingRight),
    altezza: tela.offsetHeight - n(s.borderTopWidth) - n(s.borderBottomWidth) - n(s.paddingTop) - n(s.paddingBottom),
  };
}

/** Il fuoco che arriva su un elemento del disegno coperto dalla guida (che sta ferma a destra e non è modale): l'area
 * scorre di lato finché l'elemento sta a sinistra della guida (WCAG 2.4.11, il fuoco non coperto). Se l'area non ha
 * abbastanza spazio per scorrere, si dà a destra uno spazio largo quanto la parte coperta, finché la guida resta aperta
 * (al primo fuoco con la guida chiusa lo spazio si toglie). Il controllo si rifà al fotogramma dopo: il WebKit porta in
 * vista l'elemento col fuoco DOPO l'evento (Chromium prima), e il suo scorrimento cancellava la correzione (misurato nel
 * WebKit per Linux: l'area tornava a 0 e il punto d'inserimento restava sotto la guida). */
function scansaLaGuida(e: FocusEvent<HTMLElement>): void {
  const area = e.currentTarget;
  const t = e.target as Element;
  const correggi = () => {
    const guida = document.querySelector("[data-finestra-guida]");
    if (guida === null) {
      if (area.style.paddingInlineEnd !== "") area.style.paddingInlineEnd = "";
      return;
    }
    if (document.activeElement !== t) return;
    const [q, g, a] = [t.getBoundingClientRect(), guida.getBoundingClientRect(), area.getBoundingClientRect()];
    const STACCO = 16;
    if (q.width === 0 || q.right <= g.left - STACCO || q.left >= g.right || q.bottom <= g.top || q.top >= g.bottom) return;
    const coperta = Math.ceil(a.right - g.left + STACCO);
    if (coperta > 0 && area.scrollWidth - area.clientWidth - area.scrollLeft < q.right - g.left + STACCO) area.style.paddingInlineEnd = `${coperta}px`;
    area.scrollLeft += Math.ceil(q.right - g.left + STACCO);
  };
  correggi();
  requestAnimationFrame(correggi);
}

export function VistaFlowchart({
  disegno,
  nome,
  etichetta,
  scala,
  tela,
  interazione,
  tasto,
  morbida = false,
  fondoDeiCicli = false,
  spesse = false,
  testoNero = false,
  sotto,
  punti = "grandi",
  tema = geometriaPredefinita,
}: {
  disegno: Disegno;
  /** Il nome accessibile del disegno. */
  nome: string;
  /** Il nome accessibile della vista. */
  etichetta: string;
  scala: number;
  tela: Ref<HTMLElement>;
  interazione?: Interazione;
  /** I tasti premuti col fuoco dentro la vista. */
  tasto?: (e: KeyboardEvent) => void;
  /** Durante l'esecuzione: lo scorrimento verso il blocco corrente è morbido (tranne con «riduci il movimento»). */
  morbida?: boolean;
  /** Il riquadro dei cicli col fondo colorato (un'opzione dell'app). */
  fondoDeiCicli?: boolean;
  /** Lo schermo proiettato (la LIM): le linee del disegno più spesse e il testo delle forme in grassetto. */
  spesse?: boolean;
  /** Con lo schermo proiettato: il testo nero e il fondo delle forme schiarito. */
  testoNero?: boolean;
  /** I «+» (la scelta delle Impostazioni). */
  punti?: PuntiDiInserimento;
  /** Sotto il disegno, nella stessa vista: le frasi del flowchart vuoto. */
  sotto?: ReactNode;
  /** La geometria con cui il disegno è impaginato: col testo dei blocchi più grande, la dimensione del carattere e
   * l'altezza della riga (`geometriaColTesto`). */
  tema?: GeometriaDelTema;
}): ReactElement {
  return (
    <section ref={tela} aria-label={etichetta} className={morbida ? `${stili.tela} ${stili.morbida}` : stili.tela} onKeyDown={tasto} onFocus={scansaLaGuida}>
      <Flowchart disegno={disegno} nome={nome} scala={scala} fondoDeiCicli={fondoDeiCicli} spesse={spesse} testoNero={testoNero} punti={punti} tema={tema} {...(interazione ? { interazione } : {})} />
      {sotto}
    </section>
  );
}
