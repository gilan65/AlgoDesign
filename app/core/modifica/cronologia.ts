// La cronologia di «Annulla» e «Ripeti»: un valore immutabile coi progetti di prima, quello di adesso e
// quelli annullati. Un passo per modifica confermata (ogni operazione applicata); un'operazione rifiutata,
// o che lascia il progetto com'è, non è un passo. Una modifica nuova dopo un «Annulla» toglie i passi da
// ripetere. «Nuovo» e «Apri» cominciano una cronologia nuova.
//
// `prossimo` è il primo numero libero per un identificatore nuovo, e non torna mai indietro: un blocco
// annullato non restituisce il suo numero (identificatori.ts).
//
// I passi da annullare sono al più `passiDaAnnullare`: ogni progetto è una copia intera (il lettore
// ricostruisce ogni oggetto), e una sessione lunga su un programma grande crescerebbe senza fine. Oltre il
// tetto si dimentica il passo più vecchio.

import type { Progetto } from "../progetto/modello";
import { primoLibero } from "./identificatori";
import type { Operazione, Rifiuto } from "./operazioni";

export const passiDaAnnullare = 200;

export interface Cronologia {
  readonly passato: readonly Progetto[];
  readonly presente: Progetto;
  readonly futuro: readonly Progetto[];
  readonly prossimo: number;
}

/** Una cronologia nuova sul progetto, senza passi. */
export function inizia(p: Progetto): Cronologia {
  return { passato: [], presente: p, futuro: [], prossimo: primoLibero(p) };
}

export type EsitoDelPasso = { readonly ok: true; readonly cronologia: Cronologia } | { readonly ok: false; readonly rifiuto: Rifiuto };

/** Applica l'operazione al progetto di adesso: se cambia qualcosa, è un passo. */
export function applica(c: Cronologia, operazione: Operazione): EsitoDelPasso {
  const r = operazione(c.presente, c.prossimo);
  if (!r.ok) return r;
  const prossimo = Math.max(c.prossimo, r.prossimo);
  if (r.progetto === c.presente) return { ok: true, cronologia: { ...c, prossimo } };
  const passato = [...c.passato, c.presente].slice(-passiDaAnnullare);
  return { ok: true, cronologia: { passato, presente: r.progetto, futuro: [], prossimo } };
}

export const siAnnulla = (c: Cronologia) => c.passato.length > 0;
export const siRipete = (c: Cronologia) => c.futuro.length > 0;

/** Il progetto del passo prima; senza passi, la cronologia com'è. */
export function annulla(c: Cronologia): Cronologia {
  if (!siAnnulla(c)) return c;
  return { ...c, passato: c.passato.slice(0, -1), presente: c.passato.at(-1)!, futuro: [c.presente, ...c.futuro] };
}

/** Il passo annullato per ultimo; senza passi da ripetere, la cronologia com'è. */
export function ripeti(c: Cronologia): Cronologia {
  if (!siRipete(c)) return c;
  return { ...c, passato: [...c.passato, c.presente], presente: c.futuro[0]!, futuro: c.futuro.slice(1) };
}
