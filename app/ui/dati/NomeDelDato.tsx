// Il nome di un dato, o di un record, nella sua riga: su una riga se c'è posto; dove non ci sta va a capo dopo un trattino
// basso («misura_secondo_» e «lato»), prima che a metà parola.
import { Fragment, type ReactElement } from "react";
import stili from "./VistaDati.module.css";

/** Quante lettere ha al più un nome che resta sempre su una riga («insufficienti»); uno più lungo ci resta se c'è posto. */
const NOME_CORTO = 13;

export function NomeDelDato({ nome }: { nome: string }): ReactElement {
  return (
    <span className={stili.nome} data-lungo={[...nome].length > NOME_CORTO ? "" : undefined}>
      {nome.split("_").map((parte, k) => (
        <Fragment key={k}>
          {k > 0 && (
            <>
              _<wbr />
            </>
          )}
          {parte}
        </Fragment>
      ))}
    </span>
  );
}
