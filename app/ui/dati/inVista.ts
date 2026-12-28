// Gli errori di un dato e i comandi della sua scheda, in vista senza che l'utente scorra: sul portatile della scuola
// (1093 × 614) la scheda si apriva coi pulsanti sotto il bordo del pannello, e l'errore di un nome si leggeva a metà.
//
// - LA SCHEDA (`useSchedaInVista`): quando si apre e quando cresce (compare un errore, si aprono le altre opzioni) il
//   pannello scorre quanto basta perché se ne veda il fondo, e mai tanto da portare via il campo in cui si scrive. Se la
//   scheda è più alta del pannello, gli errori e i comandi (il suo piede, `data-piede-della-scheda`) restano fermi in fondo
//   al pannello (`VistaDati.module.css`), e il campo che riceve il fuoco da tastiera ci si porta sopra. Quando la scheda si
//   accorcia il pannello non si muove: chi scrive non vede la riga saltare a ogni lettera.
// - LE CELLE (`useRigaSopraGliErrori`): gli errori stanno fermi in fondo al pannello, e la riga in cui si scrive ci si
//   porta sopra.
// - LA BARRA DEL PANNELLO (`useBarraSoloSeServe`): quando compare stringe il pannello, i testi vanno a capo e la vista si
//   allunga; chiusa la scheda, la vista allungata dalla barra non ci stava più, e la barra restava per sé stessa. Se senza
//   di lei tutto ci sta, se ne va.
//
// CHE COSA NON GUARDA: uno schermo più basso di 450 pixel (l'interfaccia ingrandita su quel portatile), dove il piede non è
// fermo perché coprirebbe i campi: lì la scheda scorre soltanto.
import { useEffect, type RefObject } from "react";

/** Lo spazio che resta fra ciò che si porta in vista e il bordo del pannello. */
const MARGINE = 6;

/** L'antenato che scorre in verticale: il pannello della vista dei dati. */
function cheScorre(da: Element): HTMLElement | null {
  for (let e = da.parentElement; e; e = e.parentElement) if (["auto", "scroll"].includes(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight) return e;
  return null;
}

/** Scorre il pannello in giù quanto basta perché il fondo di `cosa` stia sopra `limite`, senza portare la cima di `resta`
 * oltre quella del pannello. */
function scorri(pannello: HTMLElement, cosa: Element, limite: number, resta: Element): void {
  const manca = cosa.getBoundingClientRect().bottom + MARGINE - limite;
  const posto = resta.getBoundingClientRect().top - MARGINE - pannello.getBoundingClientRect().top;
  if (manca > 0 && posto > 0) pannello.scrollTop += Math.min(manca, posto);
}

/** Il campo col fuoco dentro `scheda`, con la sua etichetta. */
function campoColFuoco(scheda: HTMLElement): Element | null {
  const a = document.activeElement;
  return a && scheda.contains(a) ? (a.closest("label") ?? a) : null;
}

export function useSchedaInVista(scheda: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const s = scheda.current;
    if (!s) return;
    const piede = s.querySelector("[data-piede-della-scheda]");
    const sopraIlPiede = (pannello: HTMLElement, campo: Element) => {
      if (piede && !piede.contains(campo)) scorri(pannello, campo, piede.getBoundingClientRect().top, campo);
    };
    let alta = 0;
    const osservatore = new ResizeObserver(() => {
      const prima = alta;
      alta = s.getBoundingClientRect().height;
      const pannello = alta > prima ? cheScorre(s) : null;
      if (!pannello) return;
      const campo = campoColFuoco(s);
      // Più alta del pannello, coi comandi fermi in fondo: resta in vista la sua cima, che dice di chi sono i campi.
      const resta = campo && alta + 2 * MARGINE <= pannello.clientHeight ? campo : s;
      scorri(pannello, s, pannello.getBoundingClientRect().top + pannello.clientHeight, resta);
      if (campo) sopraIlPiede(pannello, campo);
    });
    osservatore.observe(s);
    // Col mouse il campo premuto si vede già, e spostarlo sotto la pressione farebbe perdere il clic.
    const fuoco = (e: FocusEvent) => {
      const pannello = e.target instanceof Element && e.target.matches(":focus-visible") ? cheScorre(s) : null;
      const campo = pannello && campoColFuoco(s);
      if (pannello && campo) sopraIlPiede(pannello, campo);
    };
    s.addEventListener("focusin", fuoco);
    return () => {
      osservatore.disconnect();
      s.removeEventListener("focusin", fuoco);
    };
  }, [scheda]);
}

export function useBarraSoloSeServe(pannello: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const p = pannello.current;
    const dentro = p?.firstElementChild;
    if (!p || !dentro) return;
    let giro = 0;
    // Nel fotogramma dopo: togliere la barra cambia la misura di ciò che si osserva.
    const osservatore = new ResizeObserver(() => {
      cancelAnimationFrame(giro);
      giro = requestAnimationFrame(() => {
        if (p.offsetWidth === p.clientWidth || p.scrollHeight <= p.clientHeight) return;
        const { scrollTop } = p;
        p.style.overflowY = "hidden";
        // La lettura fa rifare il conto senza la barra: se tutto ci sta, tolto lo stile non torna.
        const serve = p.scrollHeight > p.clientHeight;
        p.style.overflowY = "";
        if (serve) p.scrollTop = scrollTop;
      });
    });
    osservatore.observe(p);
    osservatore.observe(dentro);
    return () => {
      cancelAnimationFrame(giro);
      osservatore.disconnect();
    };
  }, [pannello]);
}

/** `errori` è il contenitore degli errori delle celle, montato solo quando ce ne sono. */
export function useRigaSopraGliErrori(errori: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const e = errori.current;
    if (!e) return;
    const osservatore = new ResizeObserver(() => {
      const riga = document.activeElement?.closest("tr[data-dato]");
      const pannello = riga && cheScorre(e);
      if (riga && pannello) scorri(pannello, riga, e.getBoundingClientRect().top, riga);
    });
    osservatore.observe(e);
    return () => osservatore.disconnect();
  }, [errori]);
}
