// La guida aperta da un errore o da un avviso: «Nella guida ›» sotto i campi e «Nella guida: «<capitolo>» ›» nel riquadro
// del segno. L'app la offre a tutta la pagina (un contesto di React): chi mostra una spiegazione non deve ricevere come
// argomento la finestra della guida né la lingua. Senza il contesto (le prove di un componente da solo) il collegamento
// non c'è.
import { createContext } from "react";

export interface GuidaDaFuori {
  /** Apre la guida all'àncora data. */
  readonly apri: (ancora: string) => void;
  /** Il titolo dell'àncora nella lingua dell'interfaccia. */
  readonly titolo: (ancora: string) => string;
}

export const DallaGuida = createContext<GuidaDaFuori | null>(null);
