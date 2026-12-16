// La riga di stato in fondo alla finestra: a sinistra il nome del file del progetto (o «Progetto nuovo, non ancora salvato» col tasto che salva) e,
// se il progetto ha modifiche non salvate, «modificato»; poi quanti errori e avvisi ha, secondo il controllo
// statico del nucleo (`controlla`), e su richiesta l'elenco, dove ogni voce porta al suo blocco. È una
// regione col suo nome, diversa dall'avviso della finestra (un `<output>` col ruolo di stato, che dice
// l'esito di un gesto): qui c'è lo stato del progetto, che resta finché il progetto non cambia.
//
// Le ricorsioni del progetto (un'informazione, non un errore): la frase della prima, tagliata coi puntini se non ci sta, e
// quante altre; «Mostra le ricorsioni» apre l'elenco con una frase per ricorsione, sopra la riga come quello del
// controllo. La riga resta su una riga: è la frase a stringersi.
//
// Una voce di un dato porta alla sua riga nella vista dei dati (che si apre, se è chiusa). Una voce di una procedura o di
// una funzione (il suo nome, il suo valore predefinito, ciò che restituisce) porta alla sua scheda.
//
// Sotto una voce, i suoi comandi: «Dai un valore iniziale a …» per un dato letto prima di avere un valore; per un dato
// senza valore passato per riferimento, la correzione che fa passare il parametro per uscita (solo se la procedura non lo
// legge prima di dargli un valore). Si premono col clic o con Invio, e sono spenti mentre il progetto non si modifica.
//
// A destra, ciò che sta succedendo: lo stato dell'esecuzione e lo zoom (meno, la percentuale, più, «Adatta alla
// finestra»), coi comandi del catalogo. La percentuale è la sola della finestra, e un clic torna al 100%. Lo stato
// dell'esecuzione non è una regione che parla da sé: lo stesso evento lo annuncia l'avviso (la pausa, la fine,
// l'errore), o la console (il valore da scrivere); detto due volte, a ogni passo dell'animata lo si sentirebbe doppio.
//
// Accanto allo stato dell'esecuzione, il segno della registrazione: finché è attiva si vede, per intero. Non è un pulsante, perché un clic per
// sbaglio perderebbe le esecuzioni: si disattiva dal menu «Aiuto».
//
// All'estrema destra la lingua dell'interfaccia, come quella della tastiera nella barra di Windows: «ITA» o «ENG», e col
// clic un menu con le due lingue, ognuna scritta nella sua. È una scorciatoia della lingua delle Impostazioni: la stessa
// preferenza, scritta subito. Alla sua sinistra, allo stesso modo, la dimensione di tutta l'interfaccia: «Aa 100%» e il
// menu dei sei passi.
import { Menu } from "@ark-ui/react/menu";
import { Portal } from "@ark-ui/react/portal";
import { useId, useRef, useState, type ReactElement } from "react";
import type { Dizionario } from "../i18n/it";
import { nomiLingue, riempi, sigleLingue, type Lingua } from "../i18n/lingue";
import { attributi, fuocoAChiLAveva, PulsanteDelComando, type Azioni, type Stati } from "./Barra";
import { tastoDelComando, tastoMostrato } from "./comandi";
import stiliDellaBarra from "./Barra.module.css";
import stili from "./RigaDiStato.module.css";
import { useFormaCompatta } from "./compatta";
import type { VoceDelControllo } from "./segnalazioni";
import { sulMac } from "./piattaforma";
import { PASSI_DELLO_ZOOM, type ZoomDellInterfaccia } from "./zoom";
import { voci, type SpaziaturaDelTesto } from "./preferenze";
import { testoDellaSpaziatura } from "./spaziatura";

/** Una voce dell'elenco: la compone `segnalazioni.ts`, la stessa del punto d'ingresso del nucleo. */
export type { VoceDelControllo };

/** La lingua dell'interfaccia: la sigla, e col clic (o con Invio) il menu delle lingue, segnata quella scelta. */
function LinguaDellInterfaccia({ lingua, scegli, testi }: { lingua: Lingua; scegli: (l: Lingua) => void; testi: Dizionario }): ReactElement {
  const nome = `${testi.linguaDellInterfaccia}: ${nomiLingue[lingua]}`;
  return (
    <Menu.Root lazyMount unmountOnExit positioning={{ placement: "top-end" }}>
      <Menu.Trigger className={`${stiliDellaBarra.pulsante} ${stili.lingua}`} data-lingua={lingua} title={nome} aria-label={nome}>
        {sigleLingue[lingua]}
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner className={stiliDellaBarra.posizione}>
          <Menu.Content className={`${stiliDellaBarra.tendina} ${stili.tendinaDelleLingue}`} onFocus={fuocoAChiLAveva}>
            <Menu.RadioItemGroup value={lingua} onValueChange={(d) => scegli(d.value as Lingua)}>
              {(Object.keys(nomiLingue) as Lingua[]).map((l) => (
                <Menu.RadioItem key={l} value={l} className={stiliDellaBarra.voce} data-valore={l} lang={l}>
                  <span className={stiliDellaBarra.spunta} aria-hidden="true">
                    {l === lingua ? "✓" : ""}
                  </span>
                  <Menu.ItemText className={stiliDellaBarra.testoDellaVoce}>{nomiLingue[l]}</Menu.ItemText>
                  <span className={stili.sigla} aria-hidden="true">
                    {sigleLingue[l]}
                  </span>
                </Menu.RadioItem>
              ))}
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

/** La dimensione di tutta l'interfaccia: «Aa» e il passo, e col clic (o con Invio) il menu dei sei passi, segnato quello
 * scelto. È una scorciatoia della voce delle Impostazioni, come la lingua: la stessa preferenza, scritta subito. Si vede
 * sempre, anche al 100%: chi ne ha bisogno lo scopre da qui, e chi trova l'interfaccia ingrandita da un altro sa
 * perché e torna indietro con un clic. */
function DimensioneDellInterfaccia({
  attuale,
  scegli,
  spaziatura,
  scegliLaSpaziatura,
  testi,
}: {
  attuale: ZoomDellInterfaccia;
  scegli: (z: ZoomDellInterfaccia) => void;
  spaziatura: SpaziaturaDelTesto;
  scegliLaSpaziatura: (s: SpaziaturaDelTesto) => void;
  testi: Dizionario;
}): ReactElement {
  const percento = `${attuale}%`;
  const tasto = sulMac() ? "⌘" : "Ctrl";
  const spaziato = spaziatura !== "normale";
  // Il livello dentro una frase, in minuscolo («100%, più spaziato»).
  const nomeDellaSpaziatura = testoDellaSpaziatura(spaziatura, testi).toLocaleLowerCase();
  return (
    <Menu.Root lazyMount unmountOnExit positioning={{ placement: "top-end" }}>
      <Menu.Trigger
        className={`${stiliDellaBarra.pulsante} ${stili.lingua} ${stili.dimensione}`}
        data-dimensione={attuale}
        data-spaziatura={spaziatura}
        title={riempi(testi.dimensioneSuggerimento, { percento, tasto, spaziatura: nomeDellaSpaziatura })}
        aria-label={spaziato ? riempi(testi.dimensioneESpaziatura, { percento, spaziatura: nomeDellaSpaziatura }) : riempi(testi.dimensioneDellInterfaccia, { percento })}
      >
        {`${testi.dimensioneSigla} ${percento}`}
        {/* Il testo spaziato: due frecce piene, disegnate (il carattere «↔» a 12-14 pixel esce come un segno confuso). */}
        {spaziato && (
          <svg className={stili.segnoDellaSpaziatura} viewBox="0 0 18 18" aria-hidden="true" focusable="false" data-segno-spaziatura="">
            <path d="M5 9h8" />
            <path d="M1 9l5-4.2v8.4z M17 9l-5-4.2v8.4z" fill="currentColor" stroke="none" />
          </svg>
        )}
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner className={stiliDellaBarra.posizione}>
          <Menu.Content className={`${stiliDellaBarra.tendina} ${stili.tendinaDelleLingue}`} onFocus={fuocoAChiLAveva}>
            <Menu.RadioItemGroup value={attuale} onValueChange={(d) => scegli(d.value as ZoomDellInterfaccia)}>
              <Menu.ItemGroupLabel className={stili.titoloDelMenu}>{testi.dimensioneMenuTitolo}</Menu.ItemGroupLabel>
              {PASSI_DELLO_ZOOM.map((z) => (
                <Menu.RadioItem key={z} value={z} className={stiliDellaBarra.voce} data-valore={z}>
                  <span className={stiliDellaBarra.spunta} aria-hidden="true">
                    {z === attuale ? "✓" : ""}
                  </span>
                  <Menu.ItemText className={stiliDellaBarra.testoDellaVoce}>{`${z}%`}</Menu.ItemText>
                </Menu.RadioItem>
              ))}
            </Menu.RadioItemGroup>
            <Menu.Separator className={stili.separatoreDelMenu} />
            <Menu.RadioItemGroup value={spaziatura} onValueChange={(d) => scegliLaSpaziatura(d.value as SpaziaturaDelTesto)}>
              <Menu.ItemGroupLabel className={stili.titoloDelMenu}>{testi.spaziaturaTitolo}</Menu.ItemGroupLabel>
              {voci.spaziatura.map((v) => (
                <Menu.RadioItem key={v} value={v} className={stiliDellaBarra.voce} data-valore={v}>
                  <span className={stiliDellaBarra.spunta} aria-hidden="true">
                    {v === spaziatura ? "✓" : ""}
                  </span>
                  <Menu.ItemText className={stiliDellaBarra.testoDellaVoce}>{testoDellaSpaziatura(v, testi)}</Menu.ItemText>
                </Menu.RadioItem>
              ))}
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

export function RigaDiStato({
  file,
  esempio = null,
  modificato,
  voci,
  fuoriTappa,
  ricorsioni,
  testi,
  vai,
  daiUnValore,
  sostituisciConOut,
  esecuzione,
  inRegistrazione,
  zoom,
  lingua,
  dimensione,
}: {
  /** Il nome del file, senza la cartella; `null` se il progetto non è legato a un file. */
  file: string | null;
  /** Il nome dell'esempio da cui è nato il progetto senza file, se c'è: la riga lo dice al posto di «Progetto nuovo». */
  esempio?: string | null;
  modificato: boolean;
  voci: readonly VoceDelControllo[];
  fuoriTappa: boolean;
  /** I giri della ricorsione in parole, una frase per giro, dopo la sintesi: un'informazione, non un errore. */
  ricorsioni?: readonly string[];
  testi: Dizionario;
  /** Porta al blocco della voce (lo seleziona e gli dà il fuoco), o alla riga del dato. */
  vai: (voce: VoceDelControllo) => void;
  /** Apre il valore iniziale del dato della riga; assente (i comandi spenti) mentre il progetto non si modifica. */
  daiUnValore?: ((chiave: string, funzione: string) => void) | undefined;
  /** Fa passare per uscita il parametro della procedura, e il fuoco va al blocco della voce (il pulsante sparisce con
   * l'errore); assente (i comandi spenti) mentre il progetto non si modifica. */
  sostituisciConOut?: ((funzione: string, indice: number, blocco: string | null) => void) | undefined;
  /** Lo stato dell'esecuzione, in parole. */
  esecuzione: string;
  /** Il segno della registrazione delle esecuzioni, in parole; assente se è spenta. */
  inRegistrazione?: string | undefined;
  /** La scala del flowchart e i comandi dello zoom, con ciò che mostrano (dopo «Adatta», un altro nome). */
  zoom: { readonly scala: number; readonly azioni: Azioni; readonly stati?: Stati };
  /** La lingua dell'interfaccia e la scelta di un'altra (la preferenza delle Impostazioni). */
  lingua: { readonly attuale: Lingua; readonly scegli: (l: Lingua) => void };
  /** La dimensione di tutta l'interfaccia e la scelta di un'altra (la preferenza delle Impostazioni). */
  dimensione: {
    readonly attuale: ZoomDellInterfaccia;
    readonly scegli: (z: ZoomDellInterfaccia) => void;
    /** La spaziatura del testo, nello stesso menu (la preferenza delle Impostazioni). */
    readonly spaziatura: SpaziaturaDelTesto;
    readonly scegliLaSpaziatura: (s: SpaziaturaDelTesto) => void;
  };
}): ReactElement {
  const [aperto, setAperto] = useState(false);
  const [ricorsioniAperte, setRicorsioniAperte] = useState(false);
  // La forma compatta: lo stato dell'esecuzione e i comandi a destra non stanno nemmeno da soli su una riga.
  const riga = useRef<HTMLElement>(null);
  const compatta = useFormaCompatta(
    riga,
    { "data-compatta": null },
    (e) => (e.querySelector<HTMLElement>("[data-destra]")?.getBoundingClientRect().width ?? 0) > e.clientWidth + 1,
    [testi, esecuzione, inRegistrazione, dimensione.attuale, dimensione.spaziatura, lingua.attuale, zoom.stati?.adatta?.testo],
  );
  const idElenco = useId();
  const idDelleRicorsioni = useId();
  const altre = (ricorsioni?.length ?? 0) - 1;
  // Rimasta una ricorsione sola (o nessuna), l'elenco aperto si chiude: tornate più ricorsioni, non si riapre da sé.
  if (altre <= 0 && ricorsioniAperte) setRicorsioniAperte(false);
  const ricorsioniMostrate = ricorsioniAperte && altre > 0;
  // Il «Restituisce» vuoto si conta a parte, «da completare»: è un errore, ma non si mostra rosso.
  const daCompletare = voci.filter((v) => v.daCompletare).length;
  const errori = voci.filter((v) => v.genere === "errore").length - daCompletare;
  const avvisi = voci.length - errori - daCompletare;
  const conteggio = (n: number, uno: string, molti: string) => (n === 1 ? uno : riempi(molti, { n: String(n) }));
  const sintesi = fuoriTappa
    ? testi.statoFuoriTappa
    : voci.length === 0
      ? testi.statoNessuno
      : [errori > 0 && conteggio(errori, testi.statoErrore, testi.statoErrori), avvisi > 0 && conteggio(avvisi, testi.statoAvviso, testi.statoAvvisi), daCompletare > 0 && riempi(testi.statoDaCompletare, { n: String(daCompletare) })].filter(Boolean).join(" · ");
  const mostrato = aperto && voci.length > 0;
  // Con una voce sola il pulsante la nomina: chi vede «1 avviso» sa dove leggere che cosa vuol dire.
  const mostra = voci.length !== 1 || daCompletare > 0 ? testi.statoMostra : errori > 0 ? testi.statoLeggiErrore : testi.statoLeggiAvviso;

  return (
    <section ref={riga} aria-label={testi.rigaDiStato} className={stili.riga} data-riga-di-stato="" data-compatta={compatta ? "" : undefined}>
      <span className={stili.file} data-file>
        {file ?? `${esempio === null ? testi.statoNessunFile : riempi(testi.esempioNonSalvato, { nome: esempio })} (${tastoMostrato(tastoDelComando("salva") ?? "Control+S", testi)})`}
        {modificato && <span className={stili.modificato}> · {testi.statoModificato}</span>}
      </span>
      <span className={errori > 0 ? `${stili.sintesi} ${stili.conErrori}` : avvisi > 0 ? `${stili.sintesi} ${stili.conAvvisi}` : daCompletare > 0 ? `${stili.sintesi} ${stili.conDaCompletare}` : stili.sintesi}>{sintesi}</span>
      {ricorsioni !== undefined && ricorsioni.length > 0 && (
        <span className={`${stili.sintesi} ${stili.ricorsioni}`} data-ricorsione="" title={ricorsioni[0]}>
          <span className={stili.frase}>{ricorsioni[0]}</span>
          {altre > 0 && <span className={stili.altre}>{altre === 1 ? testi.ricorsioneUnAltra : riempi(testi.ricorsioniAltre, { n: String(altre) })}</span>}
        </span>
      )}
      {altre > 0 && (
        <button
          type="button"
          className={stili.comando}
          aria-expanded={ricorsioniMostrate}
          aria-controls={idDelleRicorsioni}
          // Un elenco alla volta: si aprono nello stesso posto, sopra la riga.
          onClick={() => {
            setAperto(false);
            setRicorsioniAperte((a) => !a);
          }}
        >
          {ricorsioniMostrate ? testi.ricorsioniNascondi : testi.ricorsioniMostra}
        </button>
      )}
      <ul id={idDelleRicorsioni} aria-label={testi.elencoDelleRicorsioni} className={stili.elenco} hidden={!ricorsioniMostrate} data-ricorsioni="">
        {ricorsioni?.map((r, i) => (
          <li key={i} className={stili.voce}>
            {r}
          </li>
        ))}
      </ul>
      {voci.length > 0 && (
        <button
          type="button"
          className={stili.comando}
          aria-expanded={mostrato}
          aria-controls={idElenco}
          onClick={() => {
            setRicorsioniAperte(false);
            setAperto((a) => !a);
          }}
        >
          {mostrato ? testi.statoNascondi : mostra}
        </button>
      )}
      <ul id={idElenco} aria-label={testi.elencoDelControllo} className={stili.elenco} hidden={!mostrato}>
        {voci.map((v, i) => {
          const testo = riempi(v.daCompletare ? testi.voceDaCompletare : v.genere === "errore" ? testi.voceErrore : testi.voceAvviso, { dove: v.dove, breve: v.breve });
          const classe = v.daCompletare ? stili.daCompletare : v.genere === "errore" ? stili.errore : stili.avviso;
          return (
            <li key={`${v.codice}-${v.blocco ?? v.dato}-${i}`} className={classe}>
              {v.blocco === null && v.dato === null && v.funzione === undefined ? (
                <span className={stili.voce}>{testo}</span>
              ) : (
                <button type="button" className={stili.voce} onClick={() => vai(v)}>
                  {testo}
                </button>
              )}
              {v.senzaValore?.map((d) => (
                <button key={d.chiave} type="button" className={stili.daiUnValore} data-dai-un-valore={d.chiave} disabled={!daiUnValore} onClick={() => daiUnValore?.(d.chiave, d.funzione)}>
                  {riempi(testi.daiUnValore, { nome: d.nome })}
                </button>
              ))}
              {v.versoOut?.map((d) => (
                <button
                  key={`${d.funzione}-${d.indice}`}
                  type="button"
                  className={stili.daiUnValore}
                  data-verso-out={`${d.funzione}-${d.indice}`}
                  disabled={!sostituisciConOut}
                  onClick={() => sostituisciConOut?.(d.funzione, d.indice, v.blocco)}
                >
                  {riempi(testi.sostituisciConOut, { nome: d.nome })}
                </button>
              ))}
            </li>
          );
        })}
      </ul>
      <span className={stili.destra} data-destra="">
        {inRegistrazione !== undefined && (
          <span className={stili.inRegistrazione} data-in-registrazione="">
            <span className={stili.pallino} aria-hidden="true" />
            {inRegistrazione}
          </span>
        )}
        <span className={stili.stato} data-stato-esecuzione="">
          {esecuzione}
        </span>
        <span role="group" aria-label={testi.zoom} className={stili.zoom}>
          <PulsanteDelComando id="riduci" testi={testi} azione={zoom.azioni.riduci} soloIcona />
          <button type="button" className={`${stiliDellaBarra.pulsante} ${stili.livello}`} {...attributi("cento", testi.zoomCento, testi, zoom.azioni.cento)}>
            {`${Math.round(zoom.scala * 100)}%`}
          </button>
          <PulsanteDelComando id="ingrandisci" testi={testi} azione={zoom.azioni.ingrandisci} soloIcona />
          <PulsanteDelComando id="adatta" testi={testi} azione={zoom.azioni.adatta} stato={zoom.stati?.adatta} />
        </span>
        <DimensioneDellInterfaccia attuale={dimensione.attuale} scegli={dimensione.scegli} spaziatura={dimensione.spaziatura} scegliLaSpaziatura={dimensione.scegliLaSpaziatura} testi={testi} />
        <LinguaDellInterfaccia lingua={lingua.attuale} scegli={lingua.scegli} testi={testi} />
      </span>
    </section>
  );
}
