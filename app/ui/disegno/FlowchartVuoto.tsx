// Il flowchart vuoto del programma, sotto «Fine»: da dove si comincia. Una frase col collegamento che apre la scheda di
// un dato nuovo, e in piccolo che cosa fa il «+» fra Inizio e Fine. Sta nella vista del flowchart, dopo il disegno (scorre
// con lui), e sparisce col primo blocco. Il collegamento è un pulsante: si raggiunge col Tab e si tocca.
import type { ReactElement } from "react";
import type { Dizionario } from "../../i18n/it";
import stili from "./VistaFlowchart.module.css";

export function FlowchartVuoto({ testi, primoDato, conDati }: { testi: Dizionario; primoDato: () => void; conDati: boolean }): ReactElement {
  const [prima, dopo] = testi.vuotoFrase.split("{dato}");
  // Con un dato già scritto «il primo dato» non è più vero: resta la frase sul «+».
  return (
    <div className={stili.vuoto} data-flowchart-vuoto="">
      <p className={stili.fraseDelVuoto} hidden={conDati}>
        {prima}
        <button type="button" className={stili.collegamento} title={testi.vuotoPrimoDatoSuggerimento} onClick={primoDato}>
          {testi.vuotoPrimoDato}
        </button>
        {dopo}
      </p>
      <p className={stili.notaDelVuoto}>{testi.vuotoPiu}</p>
    </div>
  );
}
