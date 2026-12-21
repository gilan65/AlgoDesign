// I fogli con le sole righe in alto e in basso (il nome del progetto e della parte, il foglio del flowchart, la data, il numero di
// pagina, col filetto sotto la riga in alto), per i motori che non hanno le caselle nei margini del foglio: si stampano a
// margini zero, un foglio per foglio del contenuto, e il guscio li mette sotto. La disposizione è quella delle caselle di
// Chromium: a 12 millimetri dai lati, la riga in alto alta 16 col testo in basso, quella in basso da 12 millimetri dal fondo.
//
// CHE COSA NON FA: decidere le parole e i numeri (`righeDeiFogli` in `gruppi.ts`).
import type { ReactElement } from "react";
import type { RigheDelFoglio } from "./gruppi";
import stili from "./Stampa.module.css";

/** Uno spazio che non si vede, perché il filetto resti continuo fra le due scritte. */
const SPAZIO = String.fromCharCode(0xa0);

export function RigheStampate({ fogli }: { fogli: readonly RigheDelFoglio[] }): ReactElement {
  return (
    <>
      {fogli.map((f, i) => {
        // Il foglio A4 nel suo verso; un millimetro in meno in altezza, o l'arrotondamento ne fa uscire uno vuoto.
        const [larghezza, altezza] = f.orizzontale ? ([297, 210] as const) : ([210, 297] as const);
        return (
          <section key={i} className={stili.foglioDelleRighe} data-righe="" style={{ width: `${larghezza}mm`, height: `${altezza - 1}mm` }}>
            <div className={stili.righeSopra}>
              <div>{f.sopraSinistra}</div>
              <div>{SPAZIO}</div>
              <div>{f.sopraDestra}</div>
            </div>
            <div className={stili.righeSotto} style={{ top: `${altezza - 12}mm` }}>
              <div>{f.sottoSinistra}</div>
              <div>{SPAZIO}</div>
              <div>{f.sottoDestra}</div>
            </div>
          </section>
        );
      })}
    </>
  );
}
