import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { dizionari, linguaDelSistema } from "../i18n/lingue";
import { Applicazione } from "./Applicazione";
import { annotaErrore, ascoltaGliErrori } from "./errori-dell-app";
import { ErroreInatteso, opzioniDellaRadice } from "./ErroreInatteso";
import { fuocoAlClic } from "./fuoco-al-clic";
import { nienteSelezioneDalTrascinamento } from "./niente-selezione-dal-trascinamento";
import { segnaLeBarre } from "./piattaforma";
import { leggiPreferenze, preferenzeDa } from "./preferenze";
import { suggerimentiAlClic } from "./suggerimenti-al-clic";
import "./tema.css";

// Prima di tutto il resto: un errore dell'avvio non deve sfuggire.
ascoltaGliErrori();
// Il clic dà il fuoco a caselle e pulsanti anche nel WebKit del Mac, come negli altri motori (`fuoco-al-clic.ts`).
fuocoAlClic();
// Il suggerimento di un pulsante premuto non resta sopra ciò che il pulsante ha aperto (`suggerimenti-al-clic.ts`).
suggerimentiAlClic();
// Trascinare una maniglia o l'intestazione di una colonna non seleziona il testo vicino (`niente-selezione-dal-trascinamento.ts`).
nienteSelezioneDalTrascinamento();

const radice = document.getElementById("radice");
if (!radice) throw new Error("manca l'elemento #radice in index.html");

// La preferenza salvata vince; senza, decide la lingua del sistema. Il file si può modificare a mano,
// quindi un campo che l'app non sa leggere vale come assente, lui solo (`preferenzeDa`). Se il guscio non
// risponde, vale come nessuna preferenza: l'app parte lo stesso (la pagina resterebbe bianca), e l'errore va
// nella console.
const lette = await leggiPreferenze().catch((e: unknown) => {
  annotaErrore("preferenze non lette", e);
  return null;
});
const salvate = preferenzeDa(lette);
const linguaIniziale = salvate.lingua ?? linguaDelSistema(navigator.language);

// La lingua del documento PRIMA del primo render: un lettore di schermo sceglie la voce da qui, e
// `index.html` dice `it` a chiunque. I colori del disegno, perché il primo disegno nasca coi suoi.
document.documentElement.lang = linguaIniziale;
document.documentElement.dataset.colori = salvate.scelte.colori;
segnaLeBarre(document.documentElement, salvate.scelte.barreDiScorrimento);

// La misura del testo del disegno si fa col carattere vero: prima che sia pronto il canvas userebbe un altro.
await document.fonts.ready;

// Se cade anche il riparo, la radice lascia la sua frase e libera la X (`opzioniDellaRadice`).
createRoot(radice, opzioniDellaRadice(radice, dizionari[linguaIniziale])).render(
  <StrictMode>
    <ErroreInatteso testi={dizionari[linguaIniziale]}>
      <Applicazione linguaIniziale={linguaIniziale} scelteIniziali={salvate.scelte} />
    </ErroreInatteso>
  </StrictMode>,
);
