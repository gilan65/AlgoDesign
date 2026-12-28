// La cartella temporanea di un programma provato: una cartella sua, nuova, data all'avvio con le variabili dell'ambiente
// che dicono dov'è (`TMPDIR` su Linux e sul Mac, `TMP` e `TEMP` su Windows). Così un nome che nasce lì è per forza suo, o
// di un programma che ha avviato lui; nella cartella temporanea dell'utente, dove scrivono tutti, un nome nuovo è di altri
// (un servizio del sistema, un aggiornamento in corso), e resta una traccia solo se porta il nome del programma provato.
//
// Che cosa NON guarda: un programma che trova la cartella temporanea dell'utente senza leggere l'ambiente, e ci scrive con
// un nome che non dice di chi è (si legge fra le informazioni nel log, non è un rosso).

const nomiDellaTemporanea = new Set(["TMPDIR", "TMP", "TEMP"]);

/** L'ambiente con la cartella temporanea `cartella`. Su Windows i nomi delle variabili non badano alle maiuscole: quelli
 * di prima si tolgono tutti, o ne resterebbero due. */
export function conLaTemporanea(ambiente: Readonly<Record<string, string | undefined>>, cartella: string): Record<string, string | undefined> {
  const altre = Object.entries(ambiente).filter(([nome]) => !nomiDellaTemporanea.has(nome.toUpperCase()));
  return { ...Object.fromEntries(altre), TMPDIR: cartella, TMP: cartella, TEMP: cartella };
}

/** I nomi nati nella cartella temporanea dell'utente, divisi: quelli che portano il nome del programma provato (tracce) e
 * quelli di altri programmi (informazione). */
export function divisiPerNome(nati: readonly string[], delProgramma: string): { suoi: string[]; altrui: string[] } {
  const suo = (percorso: string) => percorso.toLowerCase().includes(delProgramma.toLowerCase());
  return { suoi: nati.filter(suo), altrui: nati.filter((n) => !suo(n)) };
}
