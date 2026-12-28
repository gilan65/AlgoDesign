// «Altre opzioni»: il collegamento che mostra lì sotto le voci meno usate e le richiude. Lo stesso gesto nella
// finestra «Nuovo progetto» e nella scheda di un dato nuovo; le voci restano dov'erano, nello stesso ordine. È un
// pulsante con l'aspetto di un collegamento, col suo stato (`aria-expanded`) e il suggerimento che dice che cosa fa.
import type { ReactElement } from "react";
import type { Dizionario } from "../../i18n/it";
import { SegnoDiApertura } from "../Triangolo";
import stili from "./Finestra.module.css";

/** `mostra`: il suggerimento di quando sono chiuse, se la finestra sa dire quali voci sono. */
export function AltreOpzioni({ aperte, cambia, testi, mostra = testi.altreOpzioniMostra }: { aperte: boolean; cambia: (aperte: boolean) => void; testi: Dizionario; mostra?: string }): ReactElement {
  return (
    <button
      type="button"
      className={stili.altreOpzioni}
      aria-expanded={aperte}
      title={aperte ? testi.altreOpzioniNascondi : mostra}
      data-altre-opzioni=""
      onClick={() => cambia(!aperte)}
    >
      {testi.altreOpzioni}
      <SegnoDiApertura aperto={aperte} />
    </button>
  );
}
