// L'avviso della copia in Applicazioni, sul Mac, con AlgoDesign aperta dal disco del `.dmg`: in cima alla finestra, mai una
// finestra che blocca. Che cosa proporre lo dice il guscio (`ui/copia.ts`, deciso in `app/shell/src/copia.rs`): copiarsi
// fra le app senza il segno di quarantena e riaprirsi da lì; portare alla copia che c'è già (la stessa versione, o una più
// nuova, che non si sostituisce mai); copiarsi al posto di una trascinata col Finder, che da lì macOS bloccherebbe;
// sostituire una più vecchia, detta col numero, dopo averla fatta chiudere se è aperta. La riapertura passa dalla domanda
// delle modifiche non salvate, come l'uscita, e porta il progetto aperto; dopo la copia, la copia riaperta dice dove
// ritrovarla la prossima volta, non dal file scaricato. «Non ora» lo nasconde fino alla prossima apertura.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Dizionario } from "../i18n/it";
import { riempi } from "../i18n/lingue";
import { apriDaApplicazioni, copiaInApplicazioni, erroreDellaCopia, statoDellaCopia, type ErroreDellaCopia, type StatoDellaCopia } from "./copia";
import { erroreDelFile, mostraNellaCartella } from "./file";
import stili from "./CopiaInApplicazioni.module.css";

interface Props {
  testi: Dizionario;
  /** Il file del progetto aperto, se è salvato: la copia lo riapre. */
  percorso: string | null;
  /** L'uscita per riaprire dalla copia: dopo la domanda delle modifiche non salvate, `prima` arma la riapertura nel guscio
   * e, se ci riesce (vero), la finestra si chiude. Annullata la domanda, nulla. */
  esci: (prima: () => Promise<boolean>) => void;
}

/** Un errore mostrato: il testo, il dettaglio del sistema (nel suggerimento) e che cosa rifà «Riprova» (`null`: niente
 * «Riprova», perché la causa non cambia da sola). */
interface Mostrato {
  testo: string;
  dettaglio: string;
  riprova: (() => void) | null;
}

export function CopiaInApplicazioni({ testi, percorso, esci }: Props) {
  const [stato, setStato] = useState<StatoDellaCopia>({ caso: "nessuna" });
  const [nascosto, setNascosto] = useState(false);
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<Mostrato | null>(null);
  // Dopo «Controlla di nuovo», la versione vecchia ancora aperta: lo si dice.
  const [ancoraAperta, setAncoraAperta] = useState(false);
  const percorsoAttuale = useRef(percorso);
  percorsoAttuale.current = percorso;

  const chiedi = useCallback((controllo = false) => {
    statoDellaCopia()
      .then((s) => {
        setStato(s);
        setAncoraAperta(controllo && s.caso === "chiudiPrima");
      })
      .catch(() => setStato({ caso: "nessuna" }));
  }, []);
  useEffect(() => chiedi(), [chiedi]);
  // Con la versione vecchia aperta, chi la chiude torna qui: tornando alla finestra si ricontrolla da sé.
  useEffect(() => {
    if (stato.caso !== "chiudiPrima") return;
    const ricontrolla = () => chiedi();
    window.addEventListener("focus", ricontrolla);
    return () => window.removeEventListener("focus", ricontrolla);
  }, [stato.caso, chiedi]);

  const mostraLErrore = (e: ErroreDellaCopia, riprova: () => void) => {
    // La password di chi amministra il Mac non data: si torna alla proposta, senza un errore.
    if (e.genere === "annullata") {
      setErrore(null);
      return;
    }
    const testo = { permesso: testi.copiaInApplicazioniErrorePermesso, spazio: testi.copiaInApplicazioniErroreSpazio, segno: testi.copiaInApplicazioniErroreSegno, altro: testi.copiaInApplicazioniErrore }[e.genere];
    setErrore({ testo, dettaglio: e.dettaglio, riprova: e.genere === "spazio" || e.genere === "altro" ? riprova : null });
  };
  // La riapertura dalla copia fra le app, col progetto aperto: armata nel guscio solo dopo la domanda delle modifiche.
  const riapri = () =>
    esci(() =>
      apriDaApplicazioni(percorsoAttuale.current).then(
        () => true,
        (e: unknown) => {
          mostraLErrore(erroreDellaCopia(e), riapri);
          return false;
        },
      ),
    );
  const copia = () => {
    setErrore(null);
    setInCorso(true);
    copiaInApplicazioni()
      .then(() => {
        setInCorso(false);
        // La copia ora c'è: se la domanda delle modifiche si annulla, l'avviso dice di aprirla da lì.
        chiedi();
        riapri();
      })
      .catch((e: unknown) => {
        setInCorso(false);
        mostraLErrore(erroreDellaCopia(e), copia);
      });
  };

  // La cartella delle app dell'utente (chi non amministra il Mac): il Finder non la mostra in «Applicazioni» (misurato), Spotlight
  // sì; fra le app recenti del Dock non entra (misurato su macOS 27). I testi mandano a Spotlight, mai a quella cartella.
  const dellUtente = stato.caso !== "nessuna" && stato.inizio !== null;
  const quale = (versione: string | null) => (versione === null ? testi.copiaInApplicazioniQualeSconosciuta : riempi(testi.copiaInApplicazioniQuale, { versione }));
  const pulsante = (nome: string, suggerimento: string, azione: () => void, principale = false) => (
    <button key={nome} type="button" className={`${stili.pulsanteDellaCopia} ${principale ? stili.principale : ""}`} title={suggerimento} disabled={inCorso} onClick={azione}>
      {nome}
    </button>
  );
  // L'avviso sparisce col pulsante premuto: il fuoco passa al primo comando della barra, subito sotto, invece di cadere sul
  // corpo della pagina (chi usa la tastiera ricomincerebbe da capo).
  const nascondi = () => {
    setNascosto(true);
    document.querySelector<HTMLElement>("header button:not([disabled])")?.focus();
  };
  const nonOra = pulsante(testi.copiaInApplicazioniNonOra, testi.copiaInApplicazioniNonOraSuggerimento, nascondi);
  // «Chiudi» dopo la copia (l'app resta fra le app) e dopo un errore (la proposta torna alla prossima apertura dal file).
  const chiudi = pulsante(testi.copiaInApplicazioniChiudi, errore === null ? testi.copiaInApplicazioniChiudiSuggerimento : testi.copiaInApplicazioniNonOraSuggerimento, nascondi);
  const apri = pulsante(dellUtente ? testi.copiaInApplicazioniApriUtente : testi.copiaInApplicazioniApri, testi.copiaInApplicazioniApriSuggerimento, riapri, true);
  const copiaQui = pulsante(testi.copiaInApplicazioniCopia, testi.copiaInApplicazioniCopiaSuggerimento, copia, true);

  let testo: string | null = null;
  let dettaglio: string | undefined;
  let pulsanti: ReactNode[] = [];
  if (errore !== null) {
    testo = errore.testo;
    dettaglio = errore.dettaglio;
    pulsanti = errore.riprova === null ? [chiudi] : [pulsante(testi.copiaInApplicazioniRiprova, testi.copiaInApplicazioniRiprovaLaCopiaSuggerimento, errore.riprova, true), chiudi];
  } else if (inCorso) {
    testo = testi.copiaInApplicazioniInCorso;
  } else
    switch (stato.caso) {
      case "proponi":
        testo = testi.copiaInApplicazioniProponi;
        pulsanti = [copiaQui, nonOra];
        break;
      case "conSegno":
        testo = testi.copiaInApplicazioniConSegno;
        if (stato.amministratore) testo += ` ${testi.copiaInApplicazioniServeAmministratore}`;
        pulsanti = [copiaQui, nonOra];
        break;
      case "sostituisci":
        testo = riempi(testi.copiaInApplicazioniSostituisciTesto, { quale: quale(stato.versione) });
        if (stato.amministratore) testo += ` ${testi.copiaInApplicazioniServeAmministratore}`;
        pulsanti = [
          pulsante(stato.versione === null ? testi.copiaInApplicazioniSostituisciSconosciuta : riempi(testi.copiaInApplicazioniSostituisci, { versione: stato.versione }), testi.copiaInApplicazioniSostituisciSuggerimento, copia, true),
          nonOra,
        ];
        break;
      case "chiudiPrima":
        testo = stato.versione === null ? testi.copiaInApplicazioniChiudiPrimaSconosciuta : riempi(testi.copiaInApplicazioniChiudiPrima, { quale: quale(stato.versione) });
        if (ancoraAperta) testo += ` ${stato.versione === null ? testi.copiaInApplicazioniAncoraApertaSconosciuta : riempi(testi.copiaInApplicazioniAncoraAperta, { quale: quale(stato.versione) })}`;
        pulsanti = [pulsante(testi.copiaInApplicazioniControlla, testi.copiaInApplicazioniControllaSuggerimento, () => chiedi(true), true), nonOra];
        break;
      case "giaPresente":
        testo = dellUtente ? testi.copiaInApplicazioniGiaPresenteUtente : testi.copiaInApplicazioniGiaPresente;
        pulsanti = [apri, nonOra];
        break;
      case "piuNuova":
        testo = riempi(dellUtente ? testi.copiaInApplicazioniPiuNuovaUtente : testi.copiaInApplicazioniPiuNuova, { versione: stato.versione, propria: stato.propria });
        pulsanti = [apri, nonOra];
        break;
      case "fatta": {
        const destinazione = stato.destinazione;
        testo = dellUtente ? testi.copiaInApplicazioniFattaUtente : testi.copiaInApplicazioniFatta;
        pulsanti = [
          pulsante(dellUtente ? testi.copiaInApplicazioniMostraUtente : testi.copiaInApplicazioniMostra, testi.copiaInApplicazioniMostraSuggerimento, () => {
            mostraNellaCartella(destinazione).catch((e: unknown) => setErrore({ testo: riempi(testi.mostraNellaCartellaErrore, { dettaglio: erroreDelFile(e).dettaglio }), dettaglio: "", riprova: null }));
          }),
          chiudi,
        ];
        break;
      }
      // «nessuna», o un caso che questa interfaccia non conosce: niente avviso.
    }
  const visibile = !nascosto && testo !== null;

  return (
    <>
      {/* Montato da subito e riempito dopo, così chi usa gli ausili sente l'avviso e ogni suo cambio (in corso, l'errore). */}
      <span className={stili.soloAusili} aria-live="polite">
        {visibile ? testo : ""}
      </span>
      {visibile && (
        <div role="region" aria-label={testi.copiaInApplicazioniAvviso} className={stili.copiaInApplicazioni} data-copia-in-applicazioni="">
          <span className={stili.testoDellaCopia} title={dettaglio}>
            {testo}
          </span>
          {pulsanti.length > 0 && <span className={stili.pulsantiDellaCopia}>{pulsanti}</span>}
        </div>
      )}
    </>
  );
}
