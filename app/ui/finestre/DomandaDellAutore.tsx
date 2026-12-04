// La domanda prima della finestra del sistema, al primo salvataggio di un progetto senza autore (un progetto che non ha
// ancora un file): «Chi è l'autore?», col campo che propone il nome scritto l'ultima volta (ricordato nelle preferenze).
// L'autore è obbligatorio: col campo vuoto «Salva» è spento e la frase sotto il campo dice che cosa manca. «Salva» (o
// Invio nel campo) mette l'autore nel progetto e apre la finestra del sistema; «Annulla» ed Esc non salvano.
import { useId, useState, type FormEvent, type ReactElement } from "react";
import type { Dizionario } from "../../i18n/it";
import { Descrizione, Finestra, Rinuncia, stili } from "./Finestra";

export function DomandaDellAutore({ proposto, testi, rispondi }: { proposto: string | null; testi: Dizionario; rispondi: (autore: string | null) => void }): ReactElement {
  return (
    <Finestra aperta={proposto !== null} titolo={testi.autoreTitolo} rinuncia={() => rispondi(null)}>
      {proposto !== null && <Campi proposto={proposto} testi={testi} rispondi={rispondi} />}
    </Finestra>
  );
}

function Campi({ proposto, testi, rispondi }: { proposto: string; testi: Dizionario; rispondi: (autore: string) => void }): ReactElement {
  const id = useId();
  const [autore, setAutore] = useState(proposto);
  const buono = autore.trim() !== "";
  const conferma = (e: FormEvent) => {
    e.preventDefault();
    if (buono) rispondi(autore.trim());
  };
  return (
    <form className={stili.campi} onSubmit={conferma}>
      <Descrizione className={stili.spiegazione}>{testi.autoreSpiegazione}</Descrizione>
      <div className={stili.voce}>
        <label htmlFor={`${id}-autore`}>{testi.autoreCampo}</label>
        <input
          id={`${id}-autore`}
          className={stili.campo}
          value={autore}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={buono ? undefined : `${id}-vuoto`}
          onChange={(e) => setAutore(e.currentTarget.value)}
        />
        {!buono && (
          <p id={`${id}-vuoto`} className={stili.aiuto}>
            {testi.autoreVuoto}
          </p>
        )}
      </div>
      <div className={stili.comandi}>
        <button type="submit" className={stili.comando} aria-disabled={buono ? undefined : true} title={testi.autoreSuggerimentoSalva}>
          {testi.autoreSalva}
        </button>
        <Rinuncia type="button" className={stili.comando} title={testi.autoreSuggerimentoAnnulla}>
          {testi.annullaEsc}
        </Rinuncia>
      </div>
    </form>
  );
}
