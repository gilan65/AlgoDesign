// Ciò che si legge prima di salvare il file per una segnalazione: la frase (a chi serve il file), che cosa contiene e, a richiesta, il testo
// esatto. Lo usano la finestra e la pagina dopo un errore nel disegno: per questo nessun componente di Ark UI.
//
// Il testo è la stringa che si scriverà, in un `<pre>` (a differenza di un campo non tocca i fine riga, e si disegna nella metà del tempo:
// misurato). Resta nel documento anche nascosto: «Mostra il contenuto» lo mostra, e allora prende il fuoco col Tab, così scorre con
// la tastiera.
//
// La nota dice a elenco che cosa contiene il file; con la registrazione attiva le esecuzioni (compresa l'ultima fatta prima
// dell'attivazione, se il file l'ha ancora) e, se il
// file non le ha tutte, quante mancano.
import { useState, type ReactElement } from "react";
import { tettoDelleEsecuzioni } from "../../core/registrazione/in-registrazione";
import type { Dizionario } from "../../i18n/it";
import { riempi } from "../../i18n/lingue";
import type { PerSegnalare } from "../segnalazione";
import { SegnoDiApertura } from "../Triangolo";
import stili from "./Finestra.module.css";

export function CorpoDellaSegnalazione({ segnalazione: { testo, registrate }, testi, consiglio }: { segnalazione: PerSegnalare; testi: Dizionario; consiglio?: string | undefined }): ReactElement {
  const [mostrato, setMostrato] = useState(false);
  const programma =
    registrate === null ? testi.segnalaContiene : riempi(registrate.daPrima ? testi.segnalaContieneRegistrateDiPrima : testi.segnalaContieneRegistrate, { n: String(registrate.numero) });
  return (
    <>
      <p className={stili.spiegazione}>{testi.segnalaFrase}</p>
      <div className={`${stili.spiegazione} ${stili.nota}`} data-contiene="">
        <span>{testi.segnalaIlFileContiene}</span>
        <ul className={stili.elencoDellaNota}>
          <li>{programma}</li>
          <li>{registrate === null ? testi.segnalaValoriDellEsecuzione : testi.segnalaValoriDelleEsecuzioni}</li>
          <li>{testi.segnalaVersioneEErrori}</li>
        </ul>
      </div>
      {registrate !== null && registrate.perse > 0 && <p className={`${stili.spiegazione} ${stili.nota}`}>{riempi(testi.segnalaEsecuzioniPerse, { tetto: String(tettoDelleEsecuzioni), n: String(registrate.perse) })}</p>}
      {consiglio !== undefined && <p className={`${stili.spiegazione} ${stili.nota}`}>{consiglio}</p>}
      <p>
        <button
          type="button"
          className={stili.altreOpzioni}
          aria-expanded={mostrato}
          title={mostrato ? testi.segnalaNascondiContenutoSuggerimento : testi.segnalaMostraContenutoSuggerimento}
          data-mostra-il-contenuto=""
          onClick={() => setMostrato(!mostrato)}
        >
          {mostrato ? testi.segnalaNascondiContenuto : testi.segnalaMostraContenuto}
          <SegnoDiApertura aperto={mostrato} />
        </button>
      </p>
      <pre className={stili.testoEsatto} tabIndex={mostrato ? 0 : -1} hidden={!mostrato} aria-label={testi.segnalaTitolo} data-testo-della-segnalazione="">
        {testo}
      </pre>
    </>
  );
}
