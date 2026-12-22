// «Altre opzioni»: il collegamento che mostra lì sotto le voci che di solito non servono e le richiude. Lo stesso gesto nella
// finestra «Nuovo progetto» e nella scheda di un dato nuovo; le voci restano dov'erano, nello stesso ordine. È un
// pulsante con l'aspetto di un collegamento, col suo stato (`aria-expanded`) e il suggerimento che dice che cosa fa.
import type { ReactElement } from "react";
import type { Dizionario } from "../../i18n/it";
import { SegnoDiApertura } from "../Triangolo";
import stili from "./Finestra.module.css";

export function AltreOpzioni({ aperte, cambia, testi }: { aperte: boolean; cambia: (aperte: boolean) => void; testi: Dizionario }): ReactElement {
  return (
    <button
      type="button"
      className={stili.altreOpzioni}
      aria-expanded={aperte}
      title={aperte ? testi.altreOpzioniNascondi : testi.altreOpzioniMostra}
      data-altre-opzioni=""
      onClick={() => cambia(!aperte)}
    >
      {testi.altreOpzioni}
      <SegnoDiApertura aperto={aperte} />
    </button>
  );
}
