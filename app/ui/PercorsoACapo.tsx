// Un testo che può nominare un file con la sua cartella: un percorso non ha spazi, e senza un posto per andare a capo esce dal
// suo riquadro. Qui può andare a capo dopo ogni separatore; il testo letto e copiato resta lo stesso.
import { Fragment, type ReactElement } from "react";

export function PercorsoACapo({ testo }: { testo: string }): ReactElement {
  return (
    <>
      {testo.split(/(?<=[\\/])/).map((pezzo, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {pezzo}
        </Fragment>
      ))}
    </>
  );
}
