// «Esporta il flowchart…»: la tavolozza della carta, il PNG e il PDF dall'SVG del nucleo e il nome del file.
//
// La tavolozza è quella del tema CHIARO anche col sistema scuro (un'immagine finisce su una pagina bianca): le variabili
// del tema chiaro stanno in `tema.css` nelle regole di primo livello, fuori da `@media (prefers-color-scheme: dark)`, e si
// leggono da lì, mai da `getComputedStyle` (che col sistema scuro darebbe i colori scuri). Sulla radice valgono, nell'ordine
// del foglio, le regole di `:root`, di `[data-colori]` e dell'insieme scelto (`[data-colori="<insieme>"]`), e sopra di
// loro i colori dei generi scelti nelle Impostazioni, scritti in linea (`ui/colori.ts`); le `var()` si risolvono qui. Lo
// sfondo è bianco, non quello della finestra: l'immagine finisce su una pagina bianca e non deve vedersi come un riquadro.
//
// Il PNG: l'SVG del nucleo in un'immagine `blob:` (la politica di sicurezza dei contenuti ammette `img-src blob:`),
// disegnata su un canvas al doppio della misura del disegno (`fattore`), arrotondata in su al pixel; se il motore non dà il
// PNG a quella misura (un flowchart enorme, oltre l'area del canvas), alla misura piena, a metà, a un quarto
// (`FATTORI_DEL_PNG`), e chi esporta dice la misura uscita.
//
// CHE COSA NON GUARDA:
// - le regole dentro altri `@media` o `@supports` (il tema non ne ha per queste variabili);
// - la specificità: le regole lette hanno tutte un attributo o una pseudo-classe sola, e vince l'ultima;
// - i fogli che non si leggono (di un'altra origine): l'app ha solo i suoi.
import type { Tavolozza, ModoDiColore } from "../../core/disegno/tavolozza";
import type { EstensioneDellImmagine } from "../file";
import { comprimi, paginaDelDisegno, pdfDellImmagine, rgbDaRgba } from "./pdf";

export type FormatoDellImmagine = "png" | "svg" | "pdf";
export const formatiDellImmagine: readonly FormatoDellImmagine[] = ["png", "svg", "pdf"];
export const modiDiColore: readonly ModoDiColore[] = ["colori", "grigi", "bianco-e-nero"];
export const estensioneDel = (f: FormatoDellImmagine): EstensioneDellImmagine => `.${f}`;

/** Le scelte della finestra, ricordate per la sessione. */
export interface ScelteDellEsportazione {
  readonly formato: FormatoDellImmagine;
  readonly colori: ModoDiColore;
  readonly trasparente: boolean;
  /** Solo col PDF: in cima al foglio il nome del progetto e l'autore. */
  readonly conIlNome: boolean;
}
// Di partenza il PDF, la consegna al docente, col nome e l'autore in cima al foglio.
export const sceltePredefinite: ScelteDellEsportazione = { formato: "pdf", colori: "colori", trasparente: false, conIlNome: true };

/** Il PNG è il disegno al doppio della sua misura. */
export const FATTORE_DEL_PNG = 2;

/** Lo sfondo dell'immagine esportata: bianco come la pagina che la ospita, non il grigio chiarissimo della finestra. */
export const SFONDO_DELLA_CARTA = "#ffffff";

/** Una regola di primo livello di un foglio di stile: i selettori e le variabili (`--…`) che dichiara. */
export interface RegolaDelTema {
  readonly selettori: readonly string[];
  readonly variabili: Readonly<Record<string, string>>;
}

/** Le regole di primo livello dei fogli (non quelle dentro un `@media`), nell'ordine dei fogli, con le loro variabili. */
export function regoleDelTema(fogli: Iterable<CSSStyleSheet>): RegolaDelTema[] {
  const fuori: RegolaDelTema[] = [];
  for (const foglio of fogli) {
    let regole: CSSRuleList;
    try {
      regole = foglio.cssRules;
    } catch {
      continue;
    }
    for (const r of regole) {
      // Solo le regole di stile (tipo 1): un `@media` è un'altra regola, e le sue non si guardano.
      if (r.type !== 1) continue;
      const s = (r as CSSStyleRule).style;
      const variabili: Record<string, string> = {};
      for (let i = 0; i < s.length; i++) {
        const nome = s.item(i);
        if (nome.startsWith("--")) variabili[nome] = s.getPropertyValue(nome).trim();
      }
      fuori.push({ selettori: (r as CSSStyleRule).selectorText.split(",").map((x) => x.trim()), variabili });
    }
  }
  return fuori;
}

/** Le variabili della radice col tema chiaro: le regole che la riguardano nell'ordine, poi quelle scritte in linea. */
function variabiliDellaRadice(regole: readonly RegolaDelTema[], insieme: string, inLinea: Readonly<Record<string, string>>): Map<string, string> {
  const dellaRadice = new Set([":root", "[data-colori]", `[data-colori="${insieme}"]`]);
  const v = new Map<string, string>();
  for (const r of regole) if (r.selettori.some((s) => dellaRadice.has(s))) for (const [k, x] of Object.entries(r.variabili)) v.set(k, x);
  for (const [k, x] of Object.entries(inLinea)) if (x.trim() !== "") v.set(k, x.trim());
  return v;
}

/** Il valore di una variabile con le `var()` risolte (anche col ripiego); un riferimento che non si chiude è un errore. */
function risolvi(v: Map<string, string>, nome: string, profondita = 0): string {
  if (profondita > 10) throw new Error(`la variabile ${nome} rimanda a sé stessa`);
  const valore = v.get(nome);
  if (valore === undefined) throw new Error(`la variabile ${nome} non c'è nel tema chiaro`);
  return valore.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]*))?\)/g, (_, altra: string, ripiego: string | undefined) =>
    v.has(altra) ? risolvi(v, altra, profondita + 1) : ripiego !== undefined ? ripiego.trim() : risolvi(v, altra, profondita + 1),
  );
}

/** La tavolozza della carta: il tema chiaro dell'insieme scelto, coi colori dei generi scritti in linea; lo sfondo bianco.
 * `normalizza` scrive un colore CSS come `#rrggbb` (nell'app lo fa il canvas: il foglio può averlo scritto corto o col
 * nome). */
export function tavolozzaDellaCarta(regole: readonly RegolaDelTema[], insieme: string, inLinea: Readonly<Record<string, string>>, normalizza: (colore: string) => string = (c) => c): Tavolozza {
  const v = variabiliDellaRadice(regole, insieme, inLinea);
  const c = (nome: string) => normalizza(risolvi(v, nome));
  return {
    sfondo: SFONDO_DELLA_CARTA,
    // Il testo, l'errore e l'avviso della carta: i colori suoi, non quelli dello schermo (che segue il tema).
    testo: c("--carta-testo"),
    bordo: c("--disegno-bordo"),
    linea: c("--disegno-linea"),
    riquadro: c("--blocco-riquadro"),
    vero: c("--disegno-vero"),
    falso: c("--disegno-falso"),
    forme: {
      inizioEFine: c("--blocco-inizio-e-fine"),
      assegnazione: c("--blocco-assegnazione"),
      procedura: c("--blocco-procedura"),
      lettura: c("--blocco-lettura"),
      scrittura: c("--blocco-scrittura"),
      se: c("--blocco-se"),
      cicli: c("--blocco-cicli"),
      commento: c("--blocco-commento"),
    },
    corrente: c("--esecuzione-corrente"),
    bordoCorrente: c("--esecuzione-bordo"),
    testoCorrente: c("--esecuzione-testo"),
    punto: c("--esecuzione-punto"),
    errore: c("--carta-errore"),
    avviso: c("--carta-avviso"),
  };
}

/** La tavolozza della carta per la pagina di adesso: i fogli del documento, l'insieme e i colori in linea della radice. */
export function tavolozzaDellaPagina(documento: Document = document): Tavolozza {
  const radice = documento.documentElement;
  const inLinea: Record<string, string> = {};
  for (let i = 0; i < radice.style.length; i++) {
    const nome = radice.style.item(i);
    if (nome.startsWith("--")) inLinea[nome] = radice.style.getPropertyValue(nome);
  }
  const contesto = documento.createElement("canvas").getContext("2d");
  const normalizza = (colore: string) => {
    if (!contesto) return colore;
    contesto.fillStyle = "#000000";
    contesto.fillStyle = colore;
    return String(contesto.fillStyle);
  };
  return tavolozzaDellaCarta(regoleDelTema(documento.styleSheets), radice.dataset.colori ?? "tenue", inLinea, normalizza);
}

/** Il nome del file (senza l'estensione): quello del progetto e, per una procedura o una funzione, il suo nome fra
 * parentesi («media (leggi_numero)»); il programma principale col solo nome del progetto. */
export const nomeDellImmagine = (base: string, funzione: string | null) => (funzione === null ? base : `${base} (${funzione})`);

/** La misura in pixel del PNG di un disegno largo `larghezza` e alto `altezza`. */
export const misuraDelPng = (larghezza: number, altezza: number, fattore = FATTORE_DEL_PNG) => ({ larghezza: Math.ceil(larghezza * fattore), altezza: Math.ceil(altezza * fattore) });

/** I fattori del ripiego, nell'ordine: il doppio, poi la misura piena, la metà, un quarto. Il canvas del motore non dà il
 * PNG oltre un'area (misurata: 16384 × 16384 pixel in Chromium, nella WebView2 e nel WebKitGTK; il lato fino a 65535 in
 * Chromium e nella WebView2): un flowchart che al doppio non ci entra esce più piccolo, invece dell'errore. Non dipende
 * dai limiti misurati, che sul Mac non lo sono: si prova, e si scende. */
export const FATTORI_DEL_PNG: readonly number[] = [FATTORE_DEL_PNG, 1, 0.5, 0.25];

/** Il primo fattore per cui `prova` dà un risultato, col risultato; `null` se nessuno lo dà. */
export async function primoFattore<T>(fattori: readonly number[], prova: (fattore: number) => Promise<T | null>): Promise<{ fattore: number; risultato: T } | null> {
  for (const fattore of fattori) {
    const risultato = await prova(fattore);
    if (risultato !== null) return { fattore, risultato };
  }
  return null;
}

/** Un canvas della misura data col suo contesto, per `usa`; `null` se il motore non tiene la misura o non dà il contesto
 * (oltre il suo limite). Il canvas si azzera sempre alla fine, anche in quei rami: la sua memoria si libera subito. */
async function conUnCanvas<T>(misura: { readonly larghezza: number; readonly altezza: number }, usa: (canvas: HTMLCanvasElement, contesto: CanvasRenderingContext2D) => Promise<T | null>): Promise<T | null> {
  const canvas = document.createElement("canvas");
  try {
    canvas.width = misura.larghezza;
    canvas.height = misura.altezza;
    if (canvas.width !== misura.larghezza || canvas.height !== misura.altezza) return null;
    const contesto = canvas.getContext("2d");
    if (!contesto) return null;
    return await usa(canvas, contesto);
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/** Il PNG dell'SVG e la misura in pixel con cui è uscito. */
export interface PngDellSvg {
  byte: Uint8Array;
  fattore: number;
  larghezza: number;
  altezza: number;
}

/** I byte del PNG dell'SVG: l'immagine `blob:` disegnata sul canvas `fattore` volte più grande (il primo dei `fattori` per
 * cui il motore dà il PNG); `sfondo` riempie prima il canvas (il pixel in più dell'arrotondamento), `null` lo lascia
 * trasparente. Nessun fattore: l'errore. */
export async function pngDallSvg(svg: string, larghezza: number, altezza: number, sfondo: string | null, fattori: readonly number[] = FATTORI_DEL_PNG): Promise<PngDellSvg> {
  const indirizzo = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const immagine = new Image();
    immagine.src = indirizzo;
    await immagine.decode();
    const trovato = await primoFattore(fattori, async (fattore) => {
      const misura = misuraDelPng(larghezza, altezza, fattore);
      const png = await conUnCanvas(misura, async (canvas, contesto) => {
        if (sfondo !== null) {
          contesto.fillStyle = sfondo;
          contesto.fillRect(0, 0, misura.larghezza, misura.altezza);
        }
        contesto.drawImage(immagine, 0, 0, larghezza * fattore, altezza * fattore);
        return new Promise<Blob | null>((fatto) => canvas.toBlob(fatto, "image/png"));
      });
      return png && png.size > 0 ? { byte: new Uint8Array(await png.arrayBuffer()), ...misura } : null;
    });
    if (!trovato) throw new Error(`il canvas non dà il PNG nemmeno a ${fattori.at(-1)} volte la misura del disegno`);
    return { fattore: trovato.fattore, ...trovato.risultato };
  } finally {
    URL.revokeObjectURL(indirizzo);
  }
}

/** I pixel per punto dell'immagine nel PDF: 300 per pollice, fitta abbastanza per la stampa. */
export const PIXEL_PER_PUNTO_DEL_PDF = 300 / 72;

/** I byte del PDF dell'SVG: una pagina A4 (`paginaDelDisegno`) con l'immagine del disegno a 300 pixel per pollice della
 * sua misura sulla carta, su fondo bianco; se il canvas del motore non la dà, a metà, a un quarto, a un ottavo. */
export async function pdfDallSvg(svg: string, larghezza: number, altezza: number, titolo: string, riga: string | null = null): Promise<Uint8Array> {
  const pagina = paginaDelDisegno(larghezza, altezza, riga !== null);
  const fattore = (pagina.w / larghezza) * PIXEL_PER_PUNTO_DEL_PDF;
  const indirizzo = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const immagine = new Image();
    immagine.src = indirizzo;
    await immagine.decode();
    const trovato = await primoFattore([fattore, fattore / 2, fattore / 4, fattore / 8], async (f) => {
      const misura = misuraDelPng(larghezza, altezza, f);
      const pixel = await conUnCanvas(misura, async (_canvas, contesto) => {
        contesto.fillStyle = SFONDO_DELLA_CARTA;
        contesto.fillRect(0, 0, misura.larghezza, misura.altezza);
        contesto.drawImage(immagine, 0, 0, larghezza * f, altezza * f);
        try {
          return contesto.getImageData(0, 0, misura.larghezza, misura.altezza);
        } catch {
          return null;
        }
      });
      if (pixel === null) return null;
      return { pixelLarghi: misura.larghezza, pixelAlti: misura.altezza, compressa: await comprimi(rgbDaRgba(pixel.data)) };
    });
    if (!trovato) throw new Error(`il canvas non dà i pixel del PDF nemmeno a ${fattore / 8} volte la misura del disegno`);
    return pdfDellImmagine(trovato.risultato, pagina, titolo, riga);
  } finally {
    URL.revokeObjectURL(indirizzo);
  }
}

/** I byte in base64, come li vuole il comando del guscio. */
export function inBase64(byte: Uint8Array): string {
  let binario = "";
  for (let i = 0; i < byte.length; i += 0x8000) binario += String.fromCharCode(...byte.subarray(i, i + 0x8000));
  return btoa(binario);
}
