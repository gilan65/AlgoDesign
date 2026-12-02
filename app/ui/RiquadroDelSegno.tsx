// Il riquadro di un segno (⚠ un avviso, «!» un errore) su una riga dei dati o su un blocco: al clic o al tocco sul segno,
// sotto di lui, i testi brevi dei suoi messaggi, ognuno con «Spiegazione ▸» e «Nella guida: «<capitolo>» ›». Non è una
// finestra modale: Esc, un clic fuori o di nuovo il segno lo chiudono, e il fuoco torna al segno se era dentro. Il fuoco
// entra sul primo comando, così si legge e si usa anche dalla tastiera.
import { createContext, useEffect, useLayoutEffect, useRef, useState, type ReactElement } from "react";
import type { Dizionario } from "../i18n/it";
import { Spiegazione, type TestiDellaSegnalazione } from "./Spiegazione";
import stili from "./Spiegazione.module.css";

export interface SegnoAperto {
  readonly segnalazioni: readonly TestiDellaSegnalazione[];
  /** Il segno toccato: il riquadro sta sotto di lui, e il fuoco ci torna. */
  readonly segno: Element;
}

/** Chi apre il riquadro di un segno: l'app lo offre alla pagina (le righe dei dati lo usano senza riceverlo come
 * argomento); senza, il segno è solo da vedere. */
export const ApriIlSegno = createContext<((segnalazioni: readonly TestiDellaSegnalazione[], segno: Element) => void) | null>(null);

/** Chi apre il riquadro del segno di un blocco, dal suo `id` (i messaggi li conosce l'app): il disegno lo usa senza
 * riceverlo come argomento; senza, il bollino è solo da vedere. */
export const ApriIlSegnoDelBlocco = createContext<((id: string, segno: Element) => void) | null>(null);

/** Lo spazio fra il segno e il riquadro, e fra il riquadro e i bordi della finestra. */
const DISTANZA = 6;

export function RiquadroDelSegno({ aperto, testi, chiudi }: { aperto: SegnoAperto; testi: Dizionario; chiudi: () => void }): ReactElement {
  const riquadro = useRef<HTMLDivElement>(null);
  const [posto, setPosto] = useState<{ left: number; top: number } | null>(null);
  const chiudiOra = useRef(chiudi);
  chiudiOra.current = chiudi;
  // Il posto: sotto il segno, dentro la finestra (sopra il segno se sotto non ci sta).
  useLayoutEffect(() => {
    const r = aperto.segno.getBoundingClientRect();
    const q = riquadro.current!.getBoundingClientRect();
    const left = Math.max(DISTANZA, Math.min(r.left, window.innerWidth - q.width - DISTANZA));
    const sotto = r.bottom + DISTANZA;
    const top = sotto + q.height <= window.innerHeight - DISTANZA ? sotto : Math.max(DISTANZA, r.top - DISTANZA - q.height);
    setPosto({ left, top });
    riquadro.current!.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  }, [aperto]);
  useEffect(() => {
    const torna = () => {
      if (riquadro.current?.contains(document.activeElement)) (aperto.segno as HTMLElement | SVGElement).focus?.({ preventScroll: true });
    };
    const tasto = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      torna();
      chiudiOra.current();
    };
    const fuori = (e: PointerEvent) => {
      const dove = e.target as Node;
      if (riquadro.current?.contains(dove) || aperto.segno.contains(dove)) return;
      chiudiOra.current();
    };
    document.addEventListener("keydown", tasto, true);
    document.addEventListener("pointerdown", fuori, true);
    return () => {
      document.removeEventListener("keydown", tasto, true);
      document.removeEventListener("pointerdown", fuori, true);
    };
  }, [aperto]);
  return (
    <div
      ref={riquadro}
      role="dialog"
      aria-label={testi.riquadroDelSegno}
      className={stili.riquadro}
      data-riquadro-del-segno=""
      style={posto ?? { left: 0, top: 0, visibility: "hidden" }}
    >
      <ul className={stili.elenco}>
        {aperto.segnalazioni.map((s, i) => (
          <li key={`${s.codice ?? ""}-${i}`} data-genere={s.genere}>
            <Spiegazione s={s} testi={testi} conCapitolo />
          </li>
        ))}
      </ul>
    </div>
  );
}
