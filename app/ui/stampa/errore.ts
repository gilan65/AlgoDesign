// Perché una stampa non è riuscita, con le parole dell'interfaccia. Il guscio (`Errore` in `shell/src/stampa.rs`) dà il genere:
// - `interno`: un guasto dell'app, coi dettagli scritti nel codice, in italiano: si annotano (chi li prende) e non si mostrano;
// - `sistema`: i fogli non si sono preparati, con le parole del motore o del sistema, com'arrivano;
// - `intervallo` (Linux): fra le pagine scelte nella finestra di stampa non c'è nessun foglio; il dettaglio è quanti sono;
// - `consegna` (Linux): i fogli pronti non sono arrivati al file o alla stampante, con le parole del sistema.
// Tutto il resto (un errore della pagina, un comando che manca) è `interno`.
import type { Dizionario } from "../../i18n/it";
import { riempi } from "../../i18n/lingue";

export function testoDellErroreDiStampa(e: unknown, testi: Dizionario): string {
  const { genere, dettaglio } = (e ?? {}) as { genere?: unknown; dettaglio?: unknown };
  const colSistema = (testo: string) => `${testo} ${riempi(testi.erroreDelSistema, { dettaglio: String(dettaglio) })}`;
  switch (genere) {
    case "intervallo":
      return dettaglio === "1" ? testi.stampaErroreIntervalloUno : riempi(testi.stampaErroreIntervallo, { n: String(dettaglio) });
    case "consegna":
      return colSistema(testi.stampaErroreConsegna);
    case "sistema":
      return colSistema(testi.stampaErrore);
    default:
      return testi.stampaErrore;
  }
}
