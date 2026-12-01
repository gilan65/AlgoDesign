// La misura del testo per l'impaginazione: `measureText` di un canvas con lo STESSO carattere del testo
// disegnato. Il carattere ha una fonte sola: la famiglia è la variabile `--carattere` del tema (che usa
// anche l'SVG), la dimensione è quella della geometria del tema (che l'SVG scrive sul testo), il peso è
// quello normale in tutti e due; il grassetto e il corsivo (l'intestazione di una procedura o di una funzione, il
// blocco della chiamata) sono quelli che l'SVG dà ai loro pezzi. Va creata dopo `document.fonts.ready` (lo attende
// l'avvio).
import type { MisuraDelTesto, StileDelTesto } from "../../core/disegno/impaginazione";
import { geometriaPredefinita } from "../../core/disegno/tema";

/** Come il canvas scrive lo stile davanti alla dimensione: lo stesso peso e la stessa pendenza del foglio di stile. */
const davanti: Readonly<Record<StileDelTesto | "normale", string>> = { normale: "", grassetto: "bold ", corsivo: "italic " };

/** Il testo con cui si controlla che uno stile cambi davvero la misura. */
const CAMPIONE = "AlgoDesign 0123456789 ← somma";

/** Con `tuttoGrassetto` (lo schermo proiettato, la LIM: `Flowchart.module.css`, `[data-spesse]`) il testo normale si
 * misura in grassetto e il corsivo in corsivo grassetto: è il testo che lo schermo disegna, e le forme si allargano per
 * contenerlo. Stampa e immagini usano sempre la misura senza. */
export function misuraDelCanvas(dimensione: number = geometriaPredefinita.carattere, tuttoGrassetto = false): MisuraDelTesto {
  const famiglia = getComputedStyle(document.documentElement).getPropertyValue("--carattere").trim();
  const contesti = new Map<StileDelTesto | "normale", CanvasRenderingContext2D>();
  const peso: Readonly<Record<StileDelTesto | "normale", string>> = tuttoGrassetto ? { normale: davanti.grassetto, grassetto: davanti.grassetto, corsivo: "italic bold " } : davanti;
  for (const stile of ["normale", "grassetto", "corsivo"] as const) {
    const contesto = document.createElement("canvas").getContext("2d");
    if (!contesto) throw new Error("il canvas non dà un contesto 2d: il testo del disegno non si può misurare");
    const carattere = `${peso[stile]}${dimensione}px ${famiglia}`;
    contesto.font = carattere;
    // Un carattere che il canvas non sa leggere viene ignorato in silenzio (resta «10px sans-serif»), e la
    // misura sarebbe di un altro carattere: la dimensione riletta lo dice.
    const letto = contesto.font;
    const conLoStile = peso[stile] === davanti.grassetto ? [davanti.grassetto, "700 "] : peso[stile] === "italic bold " ? ["italic bold ", "italic 700 "] : [peso[stile]];
    const nominato = conLoStile.some((s) => letto.startsWith(`${s}${dimensione}px`));
    if (famiglia === "" || !(nominato || letto.startsWith(`${dimensione}px`)))
      throw new Error(`il canvas non accetta il carattere del tema «${carattere}» (ha «${letto}»)`);
    // Uno stile ignorato misurerebbe il grassetto come il normale. Di solito lo dice il carattere riletto; il WebKit di
    // Safari 16 (macOS 13) applica il grassetto ma lo toglie quando lo rilegge, e lì lo dice la misura. Uno stile uguale
    // al normale (il grassetto, quando tutto è in grassetto) non ha una misura diversa da confrontare: per lui, e per il
    // normale stesso, basta la dimensione riletta.
    const normale = contesti.get("normale");
    const confrontabile = stile !== "normale" && peso[stile] !== peso.normale;
    if (!nominato && confrontabile && (normale === undefined || contesto.measureText(CAMPIONE).width === normale.measureText(CAMPIONE).width))
      throw new Error(`il canvas non accetta il carattere del tema «${carattere}» (ha «${letto}», e lo stile non cambia la misura)`);
    contesti.set(stile, contesto);
  }
  const misurati = new Map<string, number>();
  return (testo, stile) => {
    const chiave = `${stile ?? ""}|${testo}`;
    let w = misurati.get(chiave);
    if (w === undefined) {
      w = contesti.get(stile ?? "normale")!.measureText(testo).width;
      misurati.set(chiave, w);
    }
    return w;
  };
}
