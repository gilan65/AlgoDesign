// La finestra «Informazioni su AlgoDesign», dal menu «Aiuto»: il nome e che cosa fa il programma, la versione col
// numero di build e la sua data (da `ui/prodotto.ts`, mai scritti nei testi), la frase della versione beta solo se la versione ha un
// suffisso (`-alpha…`, `-beta…`), la licenza e i file che accompagnano l'applicazione. Si chiude
// con «Chiudi» o con Esc; il fuoco parte da «Chiudi», l'unico comando.
import { useRef, type ReactElement, type ReactNode } from "react";
import type { Dizionario } from "../../i18n/it";
import { riempi, type Lingua } from "../../i18n/lingue";
import { dataConPreposizione, dataDellaVersione, numeroDiBuild, versione, versioneDiProva } from "../prodotto";
import { Descrizione, Finestra, Rinuncia, stili } from "./Finestra";

/** Il testo coi nomi dei file delle licenze su una riga sola: spezzati a fine riga sembravano due nomi. */
const coiNomiInteri = (testo: string): ReactNode[] =>
  testo.split(/(LICEN[A-Z-]*(?:\.txt)?)/).map((parte, i) =>
    i % 2 === 1 ? (
      <span key={i} className={stili.nomeIntero}>
        {parte}
      </span>
    ) : (
      parte
    ),
  );

export function FinestraInformazioni({ aperta, testi, lingua, chiudi }: { aperta: boolean; testi: Dizionario; lingua: Lingua; chiudi: () => void }): ReactElement {
  const chiudiLa = useRef<HTMLButtonElement>(null);
  return (
    <Finestra aperta={aperta} titolo={testi.informazioniTitolo} rinuncia={chiudi} iniziale={() => chiudiLa.current}>
      <p className={stili.prodotto}>AlgoDesign</p>
      <Descrizione className={stili.spiegazione}>{testi.informazioniMotto}</Descrizione>
      <p className={`${stili.spiegazione} ${stili.informazioni}`}>
        <span className={stili.versione} data-versione={versione}>
          {riempi(testi.informazioniVersione, { versione, build: String(numeroDiBuild), data: dataConPreposizione(dataDellaVersione, lingua) })}
        </span>
        {versioneDiProva(versione) && <span>{testi.informazioniProva}</span>}
      </p>
      <p className={`${stili.spiegazione} ${stili.informazioni}`}>
        <span>{testi.informazioniLicenza}</span>
        <span className={stili.nota}>{coiNomiInteri(testi.informazioniFile)}</span>
        <span className={stili.nota}>{coiNomiInteri(testi.informazioniDocumenti)}</span>      </p>
      <div className={stili.comandi}>
        <Rinuncia type="button" className={stili.comando} ref={chiudiLa}>
          {testi.chiudiEsc}
        </Rinuncia>
      </div>
    </Finestra>
  );
}
