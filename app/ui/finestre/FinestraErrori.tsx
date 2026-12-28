// La finestra che dice perché un file non si apre o non si salva: una voce per errore. Per un file che il lettore
// rifiuta, in testa una frase per lo studente (il file non è un progetto, o è stato modificato e non si legge più) e le
// voci, col percorso del campo com'è nel file e il testo del motivo, in «Dettagli», chiuso di partenza: servono a chi
// corregge il file a mano. Una voce sola è una frase, senza il pallino di un elenco. Finestra di allerta, con «Chiudi» ed
// Esc e, per un errore che lo dà, il pulsante per riprovare, che prende il fuoco.
import { useRef, type ReactElement } from "react";
import type { Dizionario } from "../../i18n/it";
import { riempi } from "../../i18n/lingue";
import { Dettagli } from "../Triangolo";
import { Finestra, Rinuncia, stili } from "./Finestra";

export interface VoceDiErrore {
  /** Il percorso del campo nel file; assente per un errore che non è di un campo. */
  readonly percorso?: string;
  readonly testo: string;
}

/** Il pulsante per riprovare: il nome, il suggerimento che dice che cosa succede, e che cosa fa dopo aver chiuso la finestra. */
export interface Riprova {
  readonly nome: string;
  readonly suggerimento: string;
  readonly fai: () => void;
}

export function FinestraErrori({
  errori,
  testi,
  chiudi,
}: {
  /** Titolo e voci, e la cartella del file che non si apre; `null`, la finestra è chiusa. */
  errori: { readonly titolo: string; readonly voci: readonly VoceDiErrore[]; readonly cartella?: string; readonly riprova?: Riprova } | null;
  testi: Dizionario;
  chiudi: () => void;
}): ReactElement {
  const chiudere = useRef<HTMLButtonElement>(null);
  const riprovare = useRef<HTMLButtonElement>(null);
  const riprova = errori?.riprova;
  const voce = (v: VoceDiErrore) => (
    <>
      {/* Un errore di tutto il file (percorso vuoto) è la voce sola: il motivo dice già che è del file. */}
      {v.percorso !== undefined && v.percorso !== "" && (
        <>
          <span className={stili.percorso}>{v.percorso}</span>:{" "}
        </>
      )}
      {v.testo}
    </>
  );
  const voci = errori?.voci.length === 1 ? (
    <p className={stili.spiegazione} data-voce-di-errore="">
      {voce(errori.voci[0]!)}
    </p>
  ) : (
    <ul className={stili.errori}>
      {errori?.voci.map((v, i) => (
        <li key={i} data-voce-di-errore="">
          {voce(v)}
        </li>
      ))}
    </ul>
  );
  const delLettore = errori?.voci.some((v) => v.percorso !== undefined) ?? false;
  return (
    <Finestra aperta={errori !== null} allerta larga titolo={errori?.titolo ?? ""} rinuncia={chiudi} iniziale={() => riprovare.current ?? chiudere.current}>
      {delLettore ? (
        <>
          <p className={stili.spiegazione}>{testi.apriNonEUnProgetto}</p>
          <p className={stili.spiegazione}>{testi.fileNonSiApreCheFare}</p>
          <Dettagli className={stili.dettagli} nome={testi.dettagli}>
            {/* La cartella: chi ha più copie con lo stesso nome (il Desktop, la chiavetta) capisce quale non si apre. */}
            {errori?.cartella !== undefined && <p className={stili.spiegazione}>{riempi(testi.fileNonSiApreCartella, { cartella: errori.cartella })}</p>}
            {voci}
          </Dettagli>
        </>
      ) : (
        voci
      )}
      <div className={stili.comandi}>
        {riprova && (
          <button
            type="button"
            ref={riprovare}
            className={`${stili.comando} ${stili.principale}`}
            title={riprova.suggerimento}
            onClick={() => {
              chiudi();
              riprova.fai();
            }}
          >
            {riprova.nome}
          </button>
        )}
        <Rinuncia type="button" ref={chiudere} className={stili.comando}>
          {testi.chiudiEsc}
        </Rinuncia>
      </div>
    </Finestra>
  );
}
