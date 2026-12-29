// Perché una stampa non è riuscita, con le parole dell'interfaccia. Il guscio (`Errore` in `shell/src/stampa.rs`) dà il genere:
// - `interno`: un guasto dell'app, coi dettagli scritti nel codice, in italiano: si annotano (chi li prende) e non si mostrano;
// - `sistema`: i fogli non si sono preparati, con le parole del motore o del sistema, com'arrivano;
// - `intervallo` (Linux): fra le pagine scelte nella finestra di stampa non c'è nessun foglio; il dettaglio è quanti sono;
// - `consegna` (Linux): i fogli pronti non sono arrivati al file o alla stampante, con le parole del sistema.
// Tutto il resto (un errore della pagina, un comando che manca) è `interno`.
import type { Dizionario } from "../../i18n/it";
import { riempi } from "../../i18n/lingue";

/** L'evento con cui il guscio di Linux dà alla pagina un errore della stampante arrivato dopo la risposta di `apri_stampa`
 * (`EVENTO_DELL_ERRORE` in `shell/src/stampa.rs`): il `detail` è l'errore. */
export const eventoDellaStampaNonRiuscita = "algodesign-stampa-non-riuscita";

export function testoDellErroreDiStampa(e: unknown, testi: Dizionario): string {
  const { genere, dettaglio } = (e ?? {}) as { genere?: unknown; dettaglio?: unknown };
  // Che cosa è successo, le parole del sistema fra virgolette (possono essere in un'altra lingua), che cosa fare.
  const colSistema = (successo: string, cheFare: string) => `${successo} ${riempi(testi.erroreDelSistema, { dettaglio: String(dettaglio) })} ${cheFare}`;
  switch (genere) {
    case "intervallo":
      return dettaglio === "1" ? testi.stampaErroreIntervalloUno : riempi(testi.stampaErroreIntervallo, { n: String(dettaglio) });
    case "consegna":
      return colSistema(testi.stampaErroreConsegna, testi.stampaErroreConsegnaCheFare);
    case "sistema":
      return colSistema(testi.stampaErrore, testi.stampaErroreCheFare);
    default:
      return `${testi.stampaErrore} ${testi.stampaErroreCheFare}`;
  }
}
