// Il guscio simulato, iniettato nella pagina PRIMA dell'interfaccia (`page.addInitScript`). Usa
// `mockIPC` della libreria di Tauri, così la finzione segue le parti interne che `invoke` si aspetta.
// Lo stato iniziale (`window.__finzione__`) lo scrive la prova; qui si risponde ai comandi e si
// registrano le scritture.
//
// I file del progetto stanno in `file` (percorso → testo). La finestra del file nativa è finta: restituisce
// il percorso che la prova ha scritto in `daAprire` o `daSalvare` (`null` = l'utente rinuncia) e conta le
// volte che si è aperta; per il salvataggio, il percorso passa dalla decisione del guscio vero (il nome che
// finisce in `.algo`, e se chiedere di sostituire), coi nomi confrontati esatti come su Linux. La scrittura
// cattura il testo. Un guasto si chiede con lo stato: la scrittura dei file e quella delle preferenze rifiutano come
// il guscio vero (un errore del sistema col dettaglio, un testo), la lettura delle preferenze rifiuta. I comandi e
// gli argomenti che legge li appaia coi comandi del guscio una prova di `cargo test` (`main.rs`). I nomi degli esempi e
// dei gruppi seguono le regole del guscio (`ui/nomi.ts`, provate sulla tabella comune col guscio): l'elenco mostra solo
// quelli validi, e le scritture rifiutano gli altri col genere `nome_non_valido`.
import { mockIPC } from "@tauri-apps/api/mocks";
import { estensioniDellImmagine, eventoDiChiusura, type EstensioneDellImmagine } from "../ui/file";
import { esempioValido, gruppoValido } from "../ui/nomi";
import type { EstensioneDelCodice } from "../core/genera/linguaggi";
import { daSalvare } from "./salva-con-nome";

export interface Finzione {
  salvate: unknown;
  scritte: unknown[];
  file: Record<string, string>;
  daAprire: string | null;
  /** Il nome scelto nella finestra di salvataggio, prima della decisione del guscio. */
  daSalvare: string | null;
  /** Il nome scelto nella finestra per esportare la tabella; assente o `null`, l'utente rinuncia. */
  daEsportare?: string | null;
  /** Il nome scelto nella finestra per salvare il codice generato; assente o `null`, l'utente rinuncia. */
  daSalvareIlCodice?: string | null;
  /** Il nome scelto nella finestra per esportare il flowchart; assente o `null`, l'utente rinuncia. */
  daEsportareLImmagine?: string | null;
  /** Quante volte si sono aperte le finestre del file, e il nome proposto nell'ultima di salvataggio o di
   * esportazione (con l'estensione chiesta, per l'immagine). */
  finestre: { apri: number; salva: number; esporta?: number; codice?: number; immagine?: number; estensione?: string; proposto: string | null; cartella: string | null };
  /** I file scritti coi byte (il PNG): percorso → i byte in base64, come li manda l'interfaccia. */
  byte?: Record<string, string>;
  /** Il file dato come argomento all'avvio. */
  argomento: string | null;
  /** La cartella predefinita degli esempi (nome del file → testo; «gruppo/nome» per un file di un gruppo, e «gruppo/»
   * il gruppo stesso, che resta anche vuoto), `null` se non c'è ancora; e dove sta. */
  esempi: Record<string, string> | null;
  cartellaEsempi: string;
  /** La cartella predefinita delle librerie, come quella degli esempi (assente o `null`: non c'è ancora), e dove sta. */
  librerie?: Record<string, string> | null;
  cartellaLibrerie?: string;
  /** Le altre cartelle che esistono sul disco finto (percorso → file), fra cui l'utente può sceglierne una. */
  cartelle: Record<string, Record<string, string>>;
  /** Che cosa restituisce la finestra di scelta di una cartella (`null` = l'utente rinuncia), e da dove parte. */
  daScegliere: string | null;
  sceltaDellaCartella: { volte: number; partenza: string | null };
  /** Ogni valore passato a `segna_modificato`, in ordine. */
  modificato: boolean[];
  /** «modificato» come lo tiene il guscio: l'ultimo valore ricevuto, azzerato da `chiudi_finestra`. */
  segnato: boolean;
  chiusa: boolean;
  /** La finestra non si chiude: `chiudi_finestra` rifiuta (un guasto del guscio). */
  chiusuraRifiutata: boolean;
  /** Le preferenze non si scrivono: `scrivi_preferenze` rifiuta con questo testo, come il guscio vero (`null`: si
   * scrivono). */
  preferenzeRifiutate: string | null;
  /** Le preferenze non si leggono: `leggi_preferenze` rifiuta (un guasto del guscio). */
  preferenzeIlleggibili?: boolean;
  /** I file non si scrivono: `scrivi_progetto` rifiuta con un errore del sistema con questo dettaglio, come il guscio
   * vero (assente o `null`: si scrivono). */
  scritturaRifiutata?: string | null;
  /** Le voci di ogni menu del Mac mandato al guscio (`imposta_menu`), in ordine. */
  menu?: Record<string, string>[];
  /** La stampa per gruppi del Mac e di Linux (`stampa_gruppo`, `apri_stampa`). Assente, il guscio rifiuta, come quello che
   * non la sa fare. */
  stampa?: StampaSimulata;
  /** I file mostrati nella loro cartella (`mostra_nella_cartella`), in ordine. */
  mostrate?: string[];
  /** Le dimensioni dell'interfaccia chieste al guscio (`imposta_zoom`), in ordine: il fattore, 1 … 2. */
  zoom?: number[];
  /** Quante volte è stato chiesto al guscio di togliere il suggerimento di un pulsante premuto (`ritira_il_suggerimento`, sul solo Mac). */
  suggerimentiRitirati?: number;
  /** La copia in Applicazioni, solo sul Mac: lo stato che dice il guscio (`stato_della_copia`; assente, nessuna proposta,
   * come fuori dal Mac), letto a ogni richiesta, così una prova lo cambia fra due richieste. */
  copia?: Record<string, unknown>;
  /** La copia non riesce: `copia_in_applicazioni` rifiuta con questo errore, come il guscio vero (assente o `null`: riesce). */
  copiaRifiutata?: { genere: string; dettaglio: string } | null;
  /** Quante copie e quante riaperture da Applicazioni sono state chieste al guscio, e il progetto da riaprire nell'ultima. */
  copieFatte?: number;
  aperteDaApplicazioni?: number;
  progettoDaRiaprire?: string | null;
}

/** Una chiamata della stampa per gruppi, con ciò che la pagina mostrava in quel momento. */
export type ChiamataDiStampa =
  | {
      comando: "gruppo";
      parte: string;
      indice: number;
      orizzontale: boolean;
      margini: number[];
      /** Le sezioni montate: la parte e l'intestazione, o per le righe le quattro scritte; e la larghezza. */
      sezioni: { testi: string[]; larga: string }[];
    }
  | { comando: "pannello"; contenuto: number; righe: number; nome: string; montate: number };

export interface StampaSimulata {
  /** I fogli in più di un gruppo (una sezione lunga), per «parte:indice». */
  fogliInPiu?: Record<string, number>;
  /** Il comando che rifiuta: «parte:indice» o «pannello»; e con quale errore, come quelli del guscio (assente, uno interno). */
  rifiuta?: string;
  errore?: { genere: string; dettaglio: string };
  /** I comandi che aspettano `__libera__` prima di rispondere, come un motore lento o un pannello aperto. */
  trattieni?: string[];
  /** Quando arriva l'`afterprint` di un gruppo: di solito prima della risposta; «tardi», dopo (nei motori veri l'ordine non è
   * fisso), e un gruppo chiesto prima che arrivi è rifiutato; «mai», non arriva. */
  fine?: "tardi" | "mai";
  /** Il motore sta ancora stampando un gruppo (fra `beforeprint` e `afterprint`). */
  inCorso?: boolean;
  chiamate: ChiamataDiStampa[];
}

declare global {
  interface Window {
    __finzione__: Finzione;
    /** La X della finestra, come la tratta il guscio vero (`alla_chiusura`). */
    __laX__: () => void;
    /** Fa rispondere il comando di stampa trattenuto. */
    __libera__?: () => void;
  }
}

// Con «modificato» la chiusura si ferma e l'interfaccia riceve l'evento, per chiedere; senza, la finestra si chiude.
window.__laX__ = () => {
  if (window.__finzione__.segnato) window.dispatchEvent(new Event(eventoDiChiusura));
  else window.__finzione__.chiusa = true;
};

mockIPC((comando, argomenti) => {
  const f = window.__finzione__;
  const a = (argomenti ?? {}) as Record<string, unknown>;
  // La cartella degli esempi (o delle librerie) in uso, come nel guscio: la scelta se c'è, altrimenti la predefinita.
  const delleLibrerie = comando === "elenca_librerie" || comando === "scrivi_libreria";
  const scelta = typeof a.scelta === "string" && a.scelta !== "" ? a.scelta : null;
  const sceltaPresente = scelta !== null && scelta in f.cartelle;
  const inUso = () => (sceltaPresente ? f.cartelle[scelta!]! : delleLibrerie ? (f.librerie ?? null) : f.esempi);
  const metti = (cartella: Record<string, string>) => {
    if (sceltaPresente) f.cartelle[scelta!] = cartella;
    else if (delleLibrerie) f.librerie = cartella;
    else f.esempi = cartella;
  };
  // Un file in un gruppo è la chiave «gruppo/nome»; il gruppo esiste anche vuoto, con la chiave «gruppo/».
  const gruppo = typeof a.gruppo === "string" ? a.gruppo : null;
  const chiave = (nome: string) => (gruppo === null ? nome : `${gruppo}/${nome}`);
  // Come `percorso_di` e `togli_gruppo_da` del guscio: un nome d'esempio o di gruppo non valido è rifiutato col suo genere.
  const nonValido = (): { genere: "nome_non_valido"; dettaglio: string } | null => {
    const nome = typeof a.nome === "string" ? a.nome : null;
    if (nome !== null && !esempioValido(nome)) return { genere: "nome_non_valido", dettaglio: nome };
    if (gruppo !== null && !gruppoValido(gruppo)) return { genere: "nome_non_valido", dettaglio: gruppo };
    return null;
  };
  switch (comando) {
    case "leggi_preferenze":
      if (f.preferenzeIlleggibili) return Promise.reject("le preferenze non si leggono");
      return f.salvate;
    case "scrivi_preferenze":
      if (f.preferenzeRifiutate !== null) return Promise.reject(f.preferenzeRifiutate);
      f.scritte.push(argomenti);
      return null;
    case "file_dato_all_avvio":
      return f.argomento;
    case "scegli_file_da_aprire":
      f.finestre.apri++;
      f.finestre.cartella = a.cartella as string | null;
      return f.daAprire;
    case "scegli_file_da_salvare":
      f.finestre.salva++;
      f.finestre.proposto = a.proposto as string;
      f.finestre.cartella = a.cartella as string | null;
      // Il percorso che la finestra del sistema restituisce, deciso come nel guscio vero.
      return f.daSalvare === null ? null : daSalvare(f.daSalvare, (p) => p in f.file, ".algo");
    case "scegli_file_da_esportare":
      // La tabella di traccia: lo stesso, con «.csv»; senza un nome scritto dalla prova, l'utente rinuncia.
      f.finestre.esporta = (f.finestre.esporta ?? 0) + 1;
      f.finestre.proposto = a.proposto as string;
      f.finestre.cartella = a.cartella as string | null;
      return f.daEsportare == null ? null : daSalvare(f.daEsportare, (p) => p in f.file, ".csv");
    case "scegli_file_del_codice":
      // Il codice generato: lo stesso, con l'estensione del linguaggio; senza un nome scritto dalla prova, l'utente
      // rinuncia.
      f.finestre.codice = (f.finestre.codice ?? 0) + 1;
      f.finestre.proposto = a.proposto as string;
      f.finestre.cartella = a.cartella as string | null;
      return f.daSalvareIlCodice == null ? null : daSalvare(f.daSalvareIlCodice, (p) => p in f.file, a.estensione as EstensioneDelCodice);
    case "scegli_file_dell_immagine":
      // Il flowchart esportato: lo stesso, con «.png» o «.svg» (un'altra estensione, come il guscio, non apre nulla).
      if (!(estensioniDellImmagine as readonly unknown[]).includes(a.estensione)) return null;
      f.finestre.immagine = (f.finestre.immagine ?? 0) + 1;
      f.finestre.estensione = a.estensione as string;
      f.finestre.proposto = a.proposto as string;
      f.finestre.cartella = a.cartella as string | null;
      return f.daEsportareLImmagine == null ? null : daSalvare(f.daEsportareLImmagine, (p) => p in f.file || p in (f.byte ?? {}), a.estensione as EstensioneDellImmagine);
    case "mostra_nella_cartella":
      (f.mostrate ??= []).push(a.percorso as string);
      return null;
    case "scrivi_byte":
      if (f.scritturaRifiutata != null) return Promise.reject({ genere: "sistema", dettaglio: f.scritturaRifiutata });
      (f.byte ??= {})[a.percorso as string] = a.byte as string;
      return null;
    case "leggi_progetto": {
      const testo = f.file[a.percorso as string];
      // Come il guscio vero: il file che non c'è è un errore col suo genere.
      if (testo === undefined) return Promise.reject({ genere: "non_trovato", dettaglio: `file non trovato: ${String(a.percorso)}` });
      return testo;
    }
    case "scrivi_progetto":
      if (f.scritturaRifiutata != null) return Promise.reject({ genere: "sistema", dettaglio: f.scritturaRifiutata });
      f.file[a.percorso as string] = a.testo as string;
      return null;
    case "elenca_esempi":
    case "elenca_librerie": {
      const cartella = inUso();
      const predefinita = delleLibrerie ? (f.cartellaLibrerie ?? "") : f.cartellaEsempi;
      const chiavi = Object.keys(cartella ?? {});
      const fileDi = (g: string) =>
        chiavi
          .filter((k) => k.startsWith(g) && k.length > g.length && !k.slice(g.length).includes("/") && esempioValido(k.slice(g.length)))
          .sort()
          .map((k) => ({ nome: k.slice(g.length), testo: cartella![k] }));
      const gruppi = [...new Set(chiavi.filter((k) => k.includes("/")).map((k) => k.slice(0, k.indexOf("/"))))].filter(gruppoValido).sort();
      return {
        cartella: sceltaPresente ? scelta : predefinita,
        predefinita,
        mancante: scelta !== null && !sceltaPresente,
        esiste: cartella !== null,
        file: fileDi(""),
        gruppi: gruppi.map((nome) => ({ nome, file: fileDi(`${nome}/`) })),
      };
    }
    case "scrivi_esempio":
    case "scrivi_libreria":
      if (nonValido()) return Promise.reject(nonValido());
      metti({ ...(inUso() ?? {}), ...(gruppo === null ? {} : { [`${gruppo}/`]: "" }), [chiave(a.nome as string)]: a.testo as string });
      return null;
    case "togli_esempio": {
      if (nonValido()) return Promise.reject(nonValido());
      const cartella = inUso();
      const k = chiave(a.nome as string);
      if (cartella === null || !(k in cartella)) throw new Error(`file non trovato: ${k}`);
      const { [k]: _, ...resto } = cartella;
      metti(resto);
      return null;
    }
    case "togli_gruppo": {
      // Come il guscio: tutti i file del gruppo (qui sono solo esempi) e il gruppo stesso.
      if (nonValido()) return Promise.reject(nonValido());
      const cartella = inUso();
      const dentro = `${String(a.gruppo)}/`;
      if (cartella === null || !Object.keys(cartella).some((k) => k.startsWith(dentro))) throw new Error(`gruppo non trovato: ${String(a.gruppo)}`);
      metti(Object.fromEntries(Object.entries(cartella).filter(([k]) => !k.startsWith(dentro))));
      return null;
    }
    case "scegli_cartella":
      f.sceltaDellaCartella.volte++;
      f.sceltaDellaCartella.partenza = a.cartella as string | null;
      return f.daScegliere;
    case "segna_modificato":
      f.modificato.push(a.modificato as boolean);
      f.segnato = a.modificato as boolean;
      return null;
    case "chiudi_finestra":
      // Come il guscio vero: «modificato» si azzera solo se la finestra si chiude.
      if (f.chiusuraRifiutata) throw new Error("la finestra non si chiude");
      f.segnato = false;
      f.chiusa = true;
      return null;
    case "imposta_menu":
      (f.menu ??= []).push(a.voci as Record<string, string>);
      return null;
    case "imposta_zoom":
      // Il guscio vero porta la pagina al fattore (uno dei sei passi, o rifiuta); qui si registra.
      if (![1, 1.1, 1.25, 1.5, 1.75, 2].includes(a.fattore as number)) return Promise.reject(`dimensione dell'interfaccia non ammessa: ${String(a.fattore)}`);
      (f.zoom ??= []).push(a.fattore as number);
      return null;
    case "ritira_il_suggerimento":
      f.suggerimentiRitirati = (f.suggerimentiRitirati ?? 0) + 1;
      return null;
    case "stampa_gruppo":
      return (async () => {
        const s = f.stampa;
        if (s === undefined) throw "la stampa per gruppi non c'è";
        const quale = `${String(a.parte)}:${String(a.indice)}`;
        if (s.inCorso) throw `${quale}: il motore sta ancora stampando il gruppo di prima`;
        const montate = [...document.querySelectorAll<HTMLElement>("[data-stampa] section")];
        s.chiamate.push({
          comando: "gruppo",
          parte: a.parte as string,
          indice: a.indice as number,
          orizzontale: a.orizzontale as boolean,
          margini: [a.sopra as number, a.destra as number, a.sotto as number, a.sinistra as number],
          sezioni: montate.map((x) => ({
            testi: x.hasAttribute("data-righe") ? [0, 2, 3, 5].map((i) => x.querySelectorAll(":scope > div > div")[i]!.textContent!) : [x.dataset.parte!, x.dataset.testa!],
            larga: x.style.width,
          })),
        });
        // Come i motori veri: `beforeprint` e `afterprint` a ogni gruppo, senza finestre.
        window.dispatchEvent(new Event("beforeprint"));
        if (s.trattieni?.includes(quale)) await new Promise<void>((si) => (window.__libera__ = si));
        if (s.fine === "tardi") {
          s.inCorso = true;
          setTimeout(() => {
            s.inCorso = false;
            window.dispatchEvent(new Event("afterprint"));
          }, 300);
        } else if (s.fine !== "mai") window.dispatchEvent(new Event("afterprint"));
        if (s.rifiuta === quale) throw s.errore ?? { genere: "interno", dettaglio: "il motore non stampa" };
        return montate.length + (s.fogliInPiu?.[quale] ?? 0);
      })();
    case "apri_stampa":
      return (async () => {
        const s = f.stampa;
        if (s === undefined) throw "la stampa per gruppi non c'è";
        s.chiamate.push({ comando: "pannello", contenuto: a.contenuto as number, righe: a.righe as number, nome: a.nome as string, montate: document.querySelectorAll("[data-stampa] section").length });
        if (s.rifiuta === "pannello") throw s.errore ?? { genere: "interno", dettaglio: "il pannello non si apre" };
        // Il pannello che si chiude, con la stampa o con «Annulla», risponde allo stesso modo e senza `afterprint`.
        if (s.trattieni?.includes("pannello")) await new Promise<void>((si) => (window.__libera__ = si));
        return null;
      })();
    case "stato_della_copia":
      return f.copia ?? { caso: "nessuna" };
    case "copia_in_applicazioni":
      // Il guscio vero copia e basta: la riapertura e la chiusura le chiede poi l'interfaccia. Come lui (`copia.rs`,
      // `che_cosa_fare`): copia solo dove c'è da copiare, e dopo la copia la stessa versione è fra le app.
      if (f.copiaRifiutata != null) return Promise.reject(f.copiaRifiutata);
      if (!["proponi", "sostituisci", "conSegno"].includes(f.copia?.caso as string)) return Promise.reject({ genere: "altro", dettaglio: `niente da copiare (${String(f.copia?.caso)})` });
      f.copieFatte = (f.copieFatte ?? 0) + 1;
      f.copia = { caso: "giaPresente", destinazione: f.copia!.destinazione, inizio: f.copia!.inizio };
      return null;
    case "apri_da_applicazioni":
      // Il guscio vero apre quella fra le app (col progetto, se c'è) quando questa è uscita: l'interfaccia poi la chiude. Se
      // fra le app non c'è, rifiuta.
      if (!["giaPresente", "piuNuova"].includes(f.copia?.caso as string)) return Promise.reject({ genere: "altro", dettaglio: `niente da aprire (${String(f.copia?.caso)})` });
      f.aperteDaApplicazioni = (f.aperteDaApplicazioni ?? 0) + 1;
      f.progettoDaRiaprire = (a.percorso as string | null | undefined) ?? null;
      return null;
  }
  throw new Error(`comando non simulato: ${comando}`);
});
