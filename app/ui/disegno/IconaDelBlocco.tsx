// La forma piccola di un genere di blocco, accanto al suo nome nell'elenco che si apre dal «+»: la stessa del
// flowchart, perché chi impara associ il nome alla forma. Rettangolo per l'assegnazione, parallelogramma per lettura e
// scrittura, rombo per «se», rombo con la freccia che gira per i cicli, rettangolo coi lati doppi per la chiamata
// di una procedura, rettangolo tratteggiato per il commento. Solo da vedere: il nome della voce dice già il genere.
import type { ReactElement } from "react";
import type { GenereDellaTappa } from "../../core/modifica/operazioni";
import stili from "./ElencoDeiBlocchi.module.css";

const ROMBO = "13,1 25,8 13,15 1,8";
const CICLO = "8,2 15,8 8,14 1,8";

function contenuto(genere: GenereDellaTappa): ReactElement {
  switch (genere) {
    case "assignment":
      return <rect x="1" y="3" width="24" height="10" />;
    case "read":
    case "write":
      return <polygon points="5,3 25,3 21,13 1,13" />;
    case "if":
      return <polygon points={ROMBO} />;
    case "while":
    case "repeat":
    case "for":
    case "for_each":
      return (
        <>
          <polygon points={CICLO} />
          {/* Tre quarti di cerchio in senso orario, dal basso a destra, e la punta piena che scende. */}
          <path d="M19.8 11.8 A3.8 3.8 0 1 1 23.6 8" />
          <polygon points="21.4,7 25.8,7 23.6,10.2" fill="currentColor" stroke="none" />
        </>
      );
    case "call":
      return (
        <>
          <rect x="1" y="3" width="24" height="10" />
          <line x1="4" y1="3" x2="4" y2="13" />
          <line x1="22" y1="3" x2="22" y2="13" />
        </>
      );
    case "comment":
      return <rect x="1" y="3" width="24" height="10" strokeDasharray="3 2" />;
  }
}

/** L'icona del genere; `undefined` (la voce «Incolla») lascia lo stesso spazio vuoto, e i nomi restano in colonna. */
export function IconaDelBlocco({ genere }: { genere: GenereDellaTappa | undefined }): ReactElement {
  return (
    <svg className={stili.icona} viewBox="0 0 26 16" aria-hidden="true" data-forma-del-genere={genere ?? ""} fill="none" stroke="currentColor" strokeWidth="1.3">
      {genere === undefined ? null : contenuto(genere)}
    </svg>
  );
}
