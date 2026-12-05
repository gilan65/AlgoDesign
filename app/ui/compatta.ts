// La forma compatta di una parte della finestra (la barra, la riga di stato): si usa solo quando la forma piena non ci sta,
// e si rimisura a ogni cambio di misura della parte (lo zoom dell'interfaccia, la finestra stretta, la lingua). La misura
// si fa sulla forma piena, messa per un istante sugli attributi dell'elemento e tolta prima che la pagina si disegni: la
// decisione non dipende dalla forma che si vede, e non oscilla fra le due.
import { useLayoutEffect, useState, type DependencyList, type RefObject } from "react";

/**
 * Dice se serve la forma compatta. `piena` sono gli attributi della forma piena (un valore `null` toglie l'attributo);
 * `nonCiSta` misura l'elemento con quegli attributi.
 */
export function useFormaCompatta(elemento: RefObject<HTMLElement | null>, piena: Readonly<Record<string, string | null>>, nonCiSta: (e: HTMLElement) => boolean, dipendenze: DependencyList): boolean {
  const [compatta, setCompatta] = useState(false);
  useLayoutEffect(() => {
    const e = elemento.current;
    if (!e) return;
    const decidi = () => {
      const prima = Object.keys(piena).map((a) => [a, e.getAttribute(a)] as const);
      for (const [a, v] of Object.entries(piena)) {
        if (v === null) e.removeAttribute(a);
        else e.setAttribute(a, v);
      }
      const troppo = nonCiSta(e);
      for (const [a, v] of prima) {
        if (v === null) e.removeAttribute(a);
        else e.setAttribute(a, v);
      }
      setCompatta(troppo);
    };
    decidi();
    const osservatore = new ResizeObserver(decidi);
    osservatore.observe(e);
    return () => osservatore.disconnect();
  }, dipendenze);
  return compatta;
}

/** Le righe occupate dai pulsanti visibili dell'elemento (quelli col contenuto nascosto contano: occupano il posto). */
export function righeDeiPulsanti(e: HTMLElement): number {
  const pulsanti = [...e.querySelectorAll("button")].filter((b) => b.getClientRects().length > 0);
  return new Set(pulsanti.map((b) => Math.round(b.getBoundingClientRect().top / 8))).size;
}
