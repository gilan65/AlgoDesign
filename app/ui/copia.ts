// La copia in Applicazioni dell'app aperta dal disco del `.dmg`, solo sul Mac (contratto in `app/shell/src/copia.rs`).
// Che cosa proporre lo decide il guscio; qui le chiamate. Fuori dal guscio (il server di sviluppo nel browser), nulla.
import { invoke } from "@tauri-apps/api/core";

/** Che cosa proporre. `destinazione` è l'app in una cartella delle app; `inizio` il nome della cartella Inizio quando è la
 * cartella delle app dell'utente (`~/Applications`), `null` per quella di tutti. */
export type StatoDellaCopia =
  | { caso: "nessuna" }
  | { caso: "proponi"; destinazione: string; inizio: string | null }
  | { caso: "sostituisci"; destinazione: string; inizio: string | null; versione: string | null; amministratore: boolean }
  | { caso: "chiudiPrima"; destinazione: string; inizio: string | null; versione: string | null }
  | { caso: "giaPresente"; destinazione: string; inizio: string | null }
  | { caso: "conSegno"; destinazione: string; inizio: string | null; amministratore: boolean }
  | { caso: "piuNuova"; destinazione: string; inizio: string | null; versione: string; propria: string }
  | { caso: "fatta"; destinazione: string; inizio: string | null };

const nelGuscio = () => "__TAURI_INTERNALS__" in window;

/** Che cosa proporre, chiesto all'apertura e a «Riprova». */
export const statoDellaCopia = async (): Promise<StatoDellaCopia> => (nelGuscio() ? invoke<StatoDellaCopia>("stato_della_copia") : { caso: "nessuna" });

/** Un errore della copia: il genere che l'avviso dice con parole sue, e il dettaglio del sistema. `annullata`: la
 * finestra della password di chi amministra il Mac chiusa con «Annulla», che non è un errore da dire. */
export interface ErroreDellaCopia {
  genere: "permesso" | "spazio" | "segno" | "annullata" | "altro";
  dettaglio: string;
}

const generi: readonly unknown[] = ["permesso", "spazio", "segno", "annullata", "altro"];

/** L'errore rifiutato dal guscio, riconosciuto per forma; un'altra cosa vale come «altro». */
export function erroreDellaCopia(e: unknown): ErroreDellaCopia {
  if (typeof e === "object" && e !== null && "genere" in e && "dettaglio" in e) {
    const { genere, dettaglio } = e as { genere: unknown; dettaglio: unknown };
    if (generi.includes(genere) && typeof dettaglio === "string") return { genere: genere as ErroreDellaCopia["genere"], dettaglio };
  }
  return { genere: "altro", dettaglio: String(e) };
}

/** La copia senza il segno di quarantena, e basta: la riapertura la arma poi `apriDaApplicazioni`. */
export const copiaInApplicazioni = () => invoke<void>("copia_in_applicazioni");

/** Arma l'apertura della copia fra le app, col progetto aperto (`percorso`), per quando questa sarà uscita. */
export const apriDaApplicazioni = (percorso: string | null) => invoke<void>("apri_da_applicazioni", { percorso });
