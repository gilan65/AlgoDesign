// La copia in Applicazioni dell'app aperta dal disco del `.dmg`, solo sul Mac (contratto in `app/shell/src/copia.rs`).
// Che cosa proporre lo decide il guscio; qui le chiamate. Fuori dal guscio (il server di sviluppo nel browser), nulla.
import { invoke } from "@tauri-apps/api/core";

/** Che cosa proporre. `destinazione` è l'app in una cartella delle app; `inizio` il nome della cartella Inizio quando è la
 * cartella delle app dell'utente (`~/Applications`), `null` per quella di tutti. */
export type StatoDellaCopia =
  | { caso: "nessuna" }
  | { caso: "proponi"; destinazione: string; inizio: string | null }
  | { caso: "sostituisci"; destinazione: string; inizio: string | null; versione: string | null }
  | { caso: "chiudiPrima"; destinazione: string; inizio: string | null; versione: string | null }
  | { caso: "giaPresente"; destinazione: string; inizio: string | null }
  | { caso: "piuNuova"; destinazione: string; inizio: string | null; versione: string; propria: string }
  | { caso: "fatta"; destinazione: string; inizio: string | null };

const nelGuscio = () => "__TAURI_INTERNALS__" in window;

/** Che cosa proporre, chiesto all'apertura e a «Riprova». */
export const statoDellaCopia = async (): Promise<StatoDellaCopia> => (nelGuscio() ? invoke<StatoDellaCopia>("stato_della_copia") : { caso: "nessuna" });

/** La copia senza il segno di quarantena, poi la chiusura di questa come con la X e la riapertura dalla copia. */
export const copiaInApplicazioni = () => invoke<void>("copia_in_applicazioni");

/** La chiusura di questa come con la X e l'apertura di quella già fra le app. */
export const apriDaApplicazioni = () => invoke<void>("apri_da_applicazioni");
