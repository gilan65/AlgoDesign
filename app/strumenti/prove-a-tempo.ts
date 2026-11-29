// Gli spec di Playwright che misurano TEMPI (la finestra che risponde, i fotogrammi, «Ferma»): importano la soglia da
// `e2e/risposta.ts`. Nella corsa intera del collaudo girano in una seconda corsa, con un processo solo, dopo quella in
// parallelo: lì le altre pagine non li rallentano. Misurato: «la finestra fluida con
// molte chiamate» in parallelo durava 61 s col fotogramma più lungo a 1317 ms (soglia 1000), da sola 10,5 s e 317–433 ms;
// era la seconda volta (23/10: 1083 ms, verde da sola). La configurazione di Playwright li esclude o li sceglie con
// `COLLAUDO_TEMPI` («fuori» o «solo»); senza, li esegue tutti (l'elenco, le prove a mano).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const specATempo: readonly string[] = ["casi.e2e.ts", "esecuzione.e2e.ts", "fluida.e2e.ts", "pila-lunga.e2e.ts", "programmi-pesanti.e2e.ts"];

/** Gli spec della cartella che importano qualcosa da `./risposta` (la soglia dei tempi), in ordine. */
export function specCheImportanoLaSoglia(cartella: string): string[] {
  return readdirSync(cartella)
    .filter((f) => f.endsWith(".e2e.ts") && /from\s+"\.\/risposta"/.test(readFileSync(join(cartella, f), "utf8")))
    .sort();
}

/** Le differenze fra l'elenco dichiarato e gli spec che importano la soglia, nei due versi; vuote se coincidono. */
export function differenzeDegliSpecATempo(dichiarati: readonly string[], trovati: readonly string[]): string[] {
  return [
    ...dichiarati.filter((d) => !trovati.includes(d)).map((d) => `dichiarato e senza la soglia ${d}`),
    ...trovati.filter((t) => !dichiarati.includes(t)).map((t) => `con la soglia e non dichiarato ${t}`),
  ];
}
