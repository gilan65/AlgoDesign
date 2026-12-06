// La spaziatura del testo da leggere (Impostazioni › Generale e il menu del pulsantino «Aa» della riga di stato): normale,
// più spaziato, molto spaziato. Vale per la guida (lettere, parole, righe e paragrafi), per le righe della tabella di
// traccia e per quelle della console; solo sullo schermo, come la dimensione. La scelta sta sulla radice del documento
// (`data-spaziatura`), perché la guida e i menu sono fuori dal contenitore dell'app; le misure sono nei fogli
// (`ui/tema.css` e quelli della guida, della tabella e della console).
import type { Dizionario } from "../i18n/it";
import type { SpaziaturaDelTesto } from "./preferenze";

/** Il nome di un livello, come lo dicono le Impostazioni e il menu. */
export const testoDellaSpaziatura = (s: SpaziaturaDelTesto, testi: Dizionario): string =>
  ({ normale: testi.spaziaturaNormale, piu: testi.spaziaturaPiu, molto: testi.spaziaturaMolto })[s];

/** Scrive il livello sulla radice del documento («normale» toglie l'attributo: il documento com'era). */
export function applicaLaSpaziatura(s: SpaziaturaDelTesto, radice: HTMLElement = document.documentElement): void {
  if (s === "normale") radice.removeAttribute("data-spaziatura");
  else radice.setAttribute("data-spaziatura", s);
}
