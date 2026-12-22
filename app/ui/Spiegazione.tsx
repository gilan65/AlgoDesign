// Un errore o un avviso dentro i campi di un blocco o di un dato: il testo breve, subito, e accanto «Spiegazione», che apre
// e richiude il resto (ciò che è successo, quando dice più del breve, e il suggerimento). Chiusa all'inizio: chi corregge
// ha davanti la sola frase breve, e la spiegazione la chiede lui. Accanto, col codice del messaggio, «Nella guida ›», che
// apre la guida al capitolo del suo genere (`capitoloDelMessaggio`); nel riquadro del segno col nome del capitolo.
import { useContext, useState, type ReactElement } from "react";
import type { Dizionario } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { DallaGuida } from "./guida/DallaGuida";
import { capitoloDelMessaggio } from "./guida/guida";
import { SegnoDiApertura } from "./Triangolo";
import stili from "./Spiegazione.module.css";

export interface TestiDellaSegnalazione {
  readonly genere: "errore" | "avviso";
  readonly breve: string;
  readonly accaduto: string;
  readonly suggerimento: string;
  /** Il codice del messaggio: con lui, il collegamento al capitolo della guida. */
  readonly codice?: string;
  /** Il «Restituisce» ancora vuoto: «Da completare: …» invece di «Errore: …». */
  readonly daCompletare?: true;
}

/** «Nella guida ›» sotto i messaggi dei campi di un blocco o di un dato: il capitolo del primo messaggio (gli altri, di
 * solito, sono dello stesso genere), col suo nome nel suggerimento. Nulla senza messaggi o senza la guida. */
export function NellaGuida({ segnalazioni, testi }: { segnalazioni: readonly TestiDellaSegnalazione[]; testi: Dizionario }): ReactElement | null {
  const guida = useContext(DallaGuida);
  const codice = segnalazioni.find((s) => s.codice !== undefined)?.codice;
  if (!guida || codice === undefined) return null;
  const ancora = capitoloDelMessaggio(codice);
  const capitolo = guida.titolo(ancora);
  return (
    <p className={stili.nellaGuida}>
      <button type="button" className={stili.apri} title={riempi(testi.nellaGuidaSuggerimento, { capitolo })} data-nella-guida={ancora} onClick={() => guida.apri(ancora)}>
        {testi.nellaGuida}
        <span aria-hidden="true"> ›</span>
      </button>
    </p>
  );
}

/** Il resto del messaggio: l'`accaduto` se dice più del breve, poi il suggerimento. */
export const testoDellaSpiegazione = (s: TestiDellaSegnalazione): string => (s.accaduto === s.breve ? s.suggerimento : `${s.accaduto} ${s.suggerimento}`);

export function Spiegazione({ s, testi, conCapitolo = false }: { s: TestiDellaSegnalazione; testi: Dizionario; conCapitolo?: boolean }): ReactElement {
  const [aperta, setAperta] = useState(false);
  const guida = useContext(DallaGuida);
  const ancora = s.codice === undefined ? null : capitoloDelMessaggio(s.codice);
  const capitolo = guida && ancora ? guida.titolo(ancora) : "";
  return (
    <>
      <span data-breve>{riempi(s.daCompletare ? testi.segnalazioneDaCompletare : s.genere === "errore" ? testi.segnalazioneErrore : testi.segnalazioneAvviso, { breve: s.breve })}</span>{" "}
      <button type="button" className={stili.apri} aria-expanded={aperta} onClick={() => setAperta((a) => !a)}>
        {testi.spiegazione}
        <SegnoDiApertura aperto={aperta} />
      </button>
      {conCapitolo && guida && ancora && (
        <>
          {" "}
          <button type="button" className={stili.apri} title={riempi(testi.nellaGuidaSuggerimento, { capitolo })} data-nella-guida={ancora} onClick={() => guida.apri(ancora)}>
            {riempi(testi.nellaGuidaCapitolo, { capitolo })}
            <span aria-hidden="true"> ›</span>
          </button>
        </>
      )}
      {/* Il resto c'è solo aperto: chiuso, il testo della riga è il solo breve, anche per chi lo legge come testo. */}
      {aperta && (
        <span className={stili.testo} data-spiegazione>
          {testoDellaSpiegazione(s)}
        </span>
      )}
    </>
  );
}
