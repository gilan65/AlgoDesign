// L'avviso della copia in Applicazioni, sul Mac, con AlgoDesign aperta dal disco del `.dmg`: in cima alla finestra, mai una
// finestra che blocca. Che cosa proporre lo dice il guscio (`ui/copia.ts`, deciso in `app/shell/src/copia.rs`): copiarsi
// fra le app senza il segno di quarantena e riaprirsi da lì; portare alla copia che c'è già (la stessa versione, o una più
// nuova, che non si sostituisce mai); sostituire una più vecchia, detta col numero, dopo averla fatta chiudere se è
// aperta. Dopo la copia, la copia riaperta dice dove ritrovarla domani. «Non ora» lo nasconde fino alla prossima apertura.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { Dizionario } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { apriDaApplicazioni, copiaInApplicazioni, statoDellaCopia, type StatoDellaCopia } from "./copia";
import { mostraNellaCartella } from "./file";
import stili from "./CopiaInApplicazioni.module.css";

export function CopiaInApplicazioni({ testi }: { testi: Dizionario }) {
  const [stato, setStato] = useState<StatoDellaCopia>({ caso: "nessuna" });
  const [nascosto, setNascosto] = useState(false);
  const [inCorso, setInCorso] = useState(false);
  // L'errore dell'ultima azione, e l'azione da rifare con «Riprova».
  const [errore, setErrore] = useState<{ dettaglio: string; rifai: () => void } | null>(null);

  const chiedi = useCallback(() => {
    statoDellaCopia()
      .then(setStato)
      .catch(() => setStato({ caso: "nessuna" }));
  }, []);
  useEffect(chiedi, [chiedi]);

  if (nascosto || stato.caso === "nessuna") return null;

  // Copia o apertura: il guscio chiude questa finestra come la X. Se resta aperta (le modifiche non salvate, e l'utente
  // ha annullato), si chiede di nuovo che cosa proporre: la copia ora c'è.
  const esegui = (azione: () => Promise<void>) => {
    const rifai = () => {
      setErrore(null);
      setInCorso(true);
      azione()
        .then(chiedi)
        .catch((e: unknown) => setErrore({ dettaglio: String(e), rifai }))
        .finally(() => setInCorso(false));
    };
    rifai();
  };

  const da = stato.inizio === null ? testi.copiaInApplicazioniDaApplicazioni : riempi(testi.copiaInApplicazioniDallaCartellaDellUtente, { inizio: stato.inizio });
  const quale = (versione: string | null) => (versione === null ? testi.copiaInApplicazioniQualeSconosciuta : riempi(testi.copiaInApplicazioniQuale, { versione }));
  const pulsante = (nome: string, suggerimento: string, azione: () => void) => (
    <button key={nome} type="button" className={stili.pulsanteDellaCopia} title={suggerimento} disabled={inCorso} onClick={azione}>
      {nome}
    </button>
  );
  const nonOra = pulsante(testi.copiaInApplicazioniNonOra, testi.copiaInApplicazioniNonOraSuggerimento, () => setNascosto(true));
  // «Chiudi» dopo la copia (l'app resta fra le app) e dopo un errore (la proposta torna alla prossima apertura da qui).
  const chiudi = pulsante(testi.copiaInApplicazioniChiudi, errore === null ? testi.copiaInApplicazioniChiudiSuggerimento : testi.copiaInApplicazioniNonOraSuggerimento, () => setNascosto(true));
  const copia = (nome: string, suggerimento: string) => pulsante(nome, suggerimento, () => esegui(copiaInApplicazioni));
  const apri = pulsante(testi.copiaInApplicazioniApri, testi.copiaInApplicazioniApriSuggerimento, () => esegui(apriDaApplicazioni));

  let testo: string;
  let pulsanti: ReactNode[];
  if (errore !== null) {
    testo = riempi(testi.copiaInApplicazioniErrore, { dettaglio: errore.dettaglio });
    pulsanti = [pulsante(testi.copiaInApplicazioniRiprova, testi.copiaInApplicazioniRiprovaLaCopiaSuggerimento, errore.rifai), chiudi];
  } else if (inCorso) {
    testo = testi.copiaInApplicazioniInCorso;
    pulsanti = [];
  } else
    switch (stato.caso) {
      case "proponi":
        testo = testi.copiaInApplicazioniProponi;
        pulsanti = [copia(testi.copiaInApplicazioniCopia, testi.copiaInApplicazioniCopiaSuggerimento), nonOra];
        break;
      case "sostituisci":
        testo = riempi(testi.copiaInApplicazioniSostituisciTesto, { quale: quale(stato.versione) });
        pulsanti = [
          copia(stato.versione === null ? testi.copiaInApplicazioniSostituisciSconosciuta : riempi(testi.copiaInApplicazioniSostituisci, { versione: stato.versione }), testi.copiaInApplicazioniSostituisciSuggerimento),
          nonOra,
        ];
        break;
      case "chiudiPrima":
        testo = riempi(testi.copiaInApplicazioniChiudiPrima, { quale: quale(stato.versione) });
        pulsanti = [pulsante(testi.copiaInApplicazioniRiprova, testi.copiaInApplicazioniRiprovaSuggerimento, chiedi), nonOra];
        break;
      case "giaPresente":
        testo = riempi(testi.copiaInApplicazioniGiaPresente, { da });
        pulsanti = [apri, nonOra];
        break;
      case "piuNuova":
        testo = riempi(testi.copiaInApplicazioniPiuNuova, { versione: stato.versione, propria: stato.propria, da });
        pulsanti = [apri, nonOra];
        break;
      case "fatta": {
        const destinazione = stato.destinazione;
        testo = riempi(testi.copiaInApplicazioniFatta, { da });
        pulsanti = [
          pulsante(testi.copiaInApplicazioniMostra, testi.copiaInApplicazioniMostraSuggerimento, () => {
            mostraNellaCartella(destinazione).catch((e: unknown) => setErrore({ dettaglio: String(e), rifai: () => setErrore(null) }));
          }),
          chiudi,
        ];
        break;
      }
    }

  return (
    <div role="region" aria-label={testi.copiaInApplicazioniAvviso} className={stili.copiaInApplicazioni} data-copia-in-applicazioni="">
      {/* Il testo cambia dopo un gesto (in corso, l'errore): chi usa gli ausili lo sente. */}
      <span className={stili.testoDellaCopia} aria-live="polite">
        {testo}
      </span>
      {pulsanti.length > 0 && <span className={stili.pulsantiDellaCopia}>{pulsanti}</span>}
    </div>
  );
}
