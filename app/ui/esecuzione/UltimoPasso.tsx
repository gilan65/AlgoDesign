// Il riquadro «Ultimo passo»: nel passo passo, accanto alla regola appena eseguita, i dati che la regola nomina coi loro
// valori, e per quello cambiato il prima e il dopo («somma 7 → 15»); per un rombo la condizione. Ha la forma del riquadro
// del watch, ma è automatico: lo accende e lo spegne una casella delle Impostazioni (scheda «Tabella di traccia»), anche
// dal pulsante tondo in basso a sinistra del flowchart, che c'è nel passo passo. Il clic su un nome nel disegno resta il
// watch. I valori sono quelli della tabella di traccia (le celle del nucleo): qui non si ricalcola nulla.
import { useLayoutEffect, useRef, type ReactElement, type RefObject } from "react";
import type { ColonnaDiUnValore, GruppoDiColonne, RigaMostrata } from "../../core/esecuzione/traccia";
import { nomiDelTesto } from "../../core/modifica/rinomina";
import type { Dizionario } from "../../i18n/it";
import { riempi } from "../../i18n/lingue";
import stili from "./UltimoPasso.module.css";

/** Una riga del riquadro: il nome del dato, il valore di prima se è cambiato, quello di adesso. */
export interface VoceDellUltimoPasso {
  readonly nome: string;
  readonly prima?: string;
  readonly ora: string;
}

/** Le voci del riquadro per l'ultima riga della tabella: i dati nominati dalla regola, nell'ordine in cui la regola li
 * nomina (di un vettore o di un record, solo le colonne cambiate), poi gli altri cambiati; la condizione, se c'è. Un
 * nome si cerca fra le colonne del gruppo dell'azione (la radice nel programma principale, le funzioni attive dentro una
 * chiamata), poi fra le altre (le costanti, che stanno nella radice): un dato della funzione con lo stesso nome di uno
 * del principale è quello della funzione. I nomi sono quelli che l'analizzatore legge come dati: non dentro una
 * stringa, non un campo dopo un punto. */
export function vociDellUltimoPasso(colonne: readonly ColonnaDiUnValore[], gruppi: readonly GruppoDiColonne[], ultima: RigaMostrata, prima: RigaMostrata | undefined): { voci: VoceDellUltimoPasso[]; condizione: string | undefined } {
  const parole = [...nomiDelTesto(ultima.regola).dati];
  const gruppoDi = (k: number) => gruppi.findIndex((g) => k >= g.da && k < g.da + g.colonne);
  const nellAzione = (k: number) => {
    const g = gruppoDi(k);
    return ultima.livello === 0 ? g <= 0 : g > 0 && ultima.attive[g - 1] === true;
  };
  // Le colonne dell'azione prima, le altre dopo: il primo nome trovato è quello giusto.
  const ordine = [...colonne.keys()].sort((a, b) => Number(nellAzione(b)) - Number(nellAzione(a)) || a - b);
  const scelte: number[] = [];
  const prendi = (i: number) => {
    if (!scelte.includes(i)) scelte.push(i);
  };
  for (const p of parole) {
    const i = ordine.find((k) => colonne[k]!.nome === p);
    if (i !== undefined) prendi(i);
    else ordine.forEach((k) => (colonne[k]!.nome.startsWith(`${p}[`) || colonne[k]!.nome.startsWith(`${p}.`)) && ultima.valori[k]!.cambiata && prendi(k));
  }
  colonne.forEach((_, k) => ultima.valori[k]!.cambiata && prendi(k));
  const voci = scelte.map((i): VoceDellUltimoPasso => {
    const ora = ultima.valori[i]!.testo;
    const era = prima?.valori[i]?.testo;
    return ultima.valori[i]!.cambiata && era !== undefined && era !== ora ? { nome: colonne[i]!.nome, prima: era, ora } : { nome: colonne[i]!.nome, ora };
  });
  return { voci, condizione: ultima.condizione === "" ? undefined : ultima.condizione };
}

/** Il riquadro, accanto all'elemento del disegno dato (a destra, o a sinistra se a destra non sta nella vista), e segue
 * lo scorrimento della vista del flowchart. */
export function UltimoPasso({
  accanto,
  tela,
  voci,
  condizione,
  testi,
}: {
  accanto: () => Element | null;
  tela: RefObject<HTMLElement | null>;
  voci: readonly VoceDellUltimoPasso[];
  condizione: string | undefined;
  testi: Dizionario;
}): ReactElement {
  const riquadro = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const r = riquadro.current;
    const v = tela.current;
    if (!r || !v) return;
    const metti = () => {
      const e = accanto();
      if (!e) {
        r.hidden = true;
        return;
      }
      const b = e.getBoundingClientRect();
      const q = v.getBoundingClientRect();
      // Fuori dalla vista (scorsa via), il riquadro non resta a galleggiare sul resto.
      const fuori = b.bottom < q.top || b.top > q.bottom || b.right < q.left || b.left > q.right;
      r.hidden = fuori;
      if (fuori) return;
      const w = r.offsetWidth;
      const h = r.offsetHeight;
      const aDestra = b.right + 12 + w <= q.right - 8;
      r.style.left = `${Math.max(q.left + 4, aDestra ? b.right + 12 : b.left - 12 - w)}px`;
      r.style.top = `${Math.min(Math.max(q.top + 4, b.top + b.height / 2 - h / 2), q.bottom - h - 4)}px`;
    };
    metti();
    // Lo scorrimento morbido verso il blocco dura qualche fotogramma: il riquadro lo segue.
    v.addEventListener("scroll", metti, { passive: true });
    window.addEventListener("resize", metti);
    return () => {
      v.removeEventListener("scroll", metti);
      window.removeEventListener("resize", metti);
    };
  });
  return (
    <div ref={riquadro} className={stili.riquadro} role="group" aria-label={testi.ultimoPasso} data-ultimo-passo="">
      <div className={stili.titolo}>{testi.ultimoPasso}</div>
      {voci.map((x, i) => (
        <div key={`${i}-${x.nome}`} className={stili.voce} data-voce={x.nome}>
          <b className={stili.nome}>{x.nome}</b>
          {" "}
          {x.prima === undefined ? (
            x.ora
          ) : (
            <>
              {x.prima} → <b>{x.ora}</b>
            </>
          )}
        </div>
      ))}
      {condizione !== undefined && (
        <div data-condizione="">
          {riempi(testi.ultimoPassoCondizione, { valore: "" })}
          <b>{condizione}</b>
        </div>
      )}
    </div>
  );
}
