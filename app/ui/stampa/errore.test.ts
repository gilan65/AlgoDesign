// Ogni genere d'errore della stampa col suo testo, nelle due lingue: le parole del sistema si vedono, quelle scritte nel codice no.
import { expect, test } from "bun:test";
import { dizionari, riempi } from "../../i18n/lingue";
import { testoDellErroreDiStampa } from "./errore";

for (const testi of Object.values(dizionari))
  test(`gli errori della stampa: ${testi.stampaErroreTitolo}`, () => {
    const testo = (genere: string, dettaglio: string) => testoDellErroreDiStampa({ genere, dettaglio }, testi);
    const sistema = (dettaglio: string) => riempi(testi.erroreDelSistema, { dettaglio });
    expect(testo("intervallo", "3")).toBe(riempi(testi.stampaErroreIntervallo, { n: "3" }));
    expect(testo("intervallo", "1")).toBe(testi.stampaErroreIntervalloUno);
    expect(testo("consegna", "Permesso negato")).toBe(`${testi.stampaErroreConsegna} ${sistema("Permesso negato")} ${testi.stampaErroreConsegnaCheFare}`);
    expect(testo("sistema", "disco pieno")).toBe(`${testi.stampaErrore} ${sistema("disco pieno")} ${testi.stampaErroreCheFare}`);
    // Un guasto nostro, un errore della pagina, un comando che manca: il testo senza le parole del codice.
    for (const e of [{ genere: "interno", dettaglio: "manca la finestra" }, new Error("righe 1: 2 fogli invece di 1"), "comando sconosciuto", null, undefined]) expect(testoDellErroreDiStampa(e, testi)).toBe(`${testi.stampaErrore} ${testi.stampaErroreCheFare}`);
  });
