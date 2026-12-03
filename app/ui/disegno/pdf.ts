// Il PDF del flowchart esportato: una pagina A4 con l'immagine del disegno, scritta qui, senza librerie e senza la stampa
// del sistema, così esce uguale su Windows, sul Mac e su Linux. La pagina è verticale, o orizzontale se il disegno è più
// largo che alto; il disegno sta dentro i margini alla sua misura naturale (un pixel dello schermo è 0,75 punti, 96 per
// pollice), e più piccolo se non ci entra; è centrato di lato e parte dall'alto.
//
// L'immagine è RGB a 8 bit, compressa con deflate (zlib, il `FlateDecode` del PDF): chi la scrive le passa i byte già
// compressi. Il documento è un PDF 1.4 di sei oggetti (catalogo, pagine, pagina, immagine, contenuto, informazioni), con
// la tabella dei riferimenti ai byte giusti. Il titolo nelle informazioni è in UTF-16 (il nome del progetto può avere le
// lettere accentate).
//
// CHE COSA NON GUARDA: il disegno vettoriale (l'immagine è a punti, fitta abbastanza per la stampa: la sceglie chi la
// disegna); più pagine (un flowchart enorme esce piccolo su una pagina, come chiede l'esportazione).

/** Il foglio A4 in punti (1/72 di pollice), col lato corto prima. */
export const A4 = { corto: 595.28, lungo: 841.89 } as const;
/** Il margine intorno al disegno: 15 millimetri. */
export const MARGINE = 42.52;
/** Un pixel del disegno sulla carta, alla misura naturale: 0,75 punti (96 pixel per pollice). */
export const SCALA_NATURALE = 0.75;

/** Dove sta il disegno sulla pagina, in punti, con l'origine in basso a sinistra come nel PDF. */
export interface PaginaDelPdf {
  readonly larghezza: number;
  readonly altezza: number;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** La pagina di un disegno largo `larghezza` e alto `altezza` pixel. */
export function paginaDelDisegno(larghezza: number, altezza: number): PaginaDelPdf {
  const orizzontale = larghezza > altezza;
  const [pw, ph] = orizzontale ? [A4.lungo, A4.corto] : [A4.corto, A4.lungo];
  const scala = Math.min(SCALA_NATURALE, (pw - 2 * MARGINE) / larghezza, (ph - 2 * MARGINE) / altezza);
  const w = larghezza * scala;
  const h = altezza * scala;
  return { larghezza: pw, altezza: ph, x: (pw - w) / 2, y: ph - MARGINE - h, w, h };
}

/** Un numero come lo scrive il PDF: al centesimo, senza zeri in coda. */
const n = (x: number) => String(Math.round(x * 100) / 100);

/** Il titolo come stringa esadecimale UTF-16BE col segno d'ordine, che ogni lettore legge. */
function titoloEsadecimale(titolo: string): string {
  let esadecimale = "FEFF";
  for (let i = 0; i < titolo.length; i++) esadecimale += titolo.charCodeAt(i).toString(16).toUpperCase().padStart(4, "0");
  return `<${esadecimale}>`;
}

/** I byte del PDF di una pagina con l'immagine RGB larga `pixelLarghi` e alta `pixelAlti`, già compressa con deflate. */
export function pdfDellImmagine(immagine: { readonly pixelLarghi: number; readonly pixelAlti: number; readonly compressa: Uint8Array }, pagina: PaginaDelPdf, titolo: string): Uint8Array {
  const parti: Uint8Array[] = [];
  let lunghezza = 0;
  const aggiungi = (b: Uint8Array) => {
    parti.push(b);
    lunghezza += b.length;
  };
  // Le parti di testo sono tutte ASCII: un carattere, un byte.
  const testo = (t: string) => aggiungi(Uint8Array.from(t, (c) => c.charCodeAt(0)));
  const posizioni: number[] = [];
  const oggetto = (corpo: () => void) => {
    posizioni.push(lunghezza);
    testo(`${posizioni.length} 0 obj\n`);
    corpo();
    testo("\nendobj\n");
  };
  const contenuto = `q ${n(pagina.w)} 0 0 ${n(pagina.h)} ${n(pagina.x)} ${n(pagina.y)} cm /Im0 Do Q`;

  // L'intestazione, con la riga di byte alti che dice ai programmi che il file è binario.
  testo("%PDF-1.4\n%");
  aggiungi(Uint8Array.of(0xe2, 0xe3, 0xcf, 0xd3));
  testo("\n");
  oggetto(() => testo("<< /Type /Catalog /Pages 2 0 R >>"));
  oggetto(() => testo("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  oggetto(() =>
    testo(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pagina.larghezza.toFixed(2)} ${pagina.altezza.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`),
  );
  oggetto(() => {
    testo(`<< /Type /XObject /Subtype /Image /Width ${immagine.pixelLarghi} /Height ${immagine.pixelAlti} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${immagine.compressa.length} >>\nstream\n`);
    aggiungi(immagine.compressa);
    testo("\nendstream");
  });
  oggetto(() => testo(`<< /Length ${contenuto.length} >>\nstream\n${contenuto}\nendstream`));
  oggetto(() => testo(`<< /Title ${titoloEsadecimale(titolo)} /Producer (AlgoDesign) >>`));

  const xref = lunghezza;
  testo(`xref\n0 ${posizioni.length + 1}\n0000000000 65535 f \n`);
  for (const p of posizioni) testo(`${String(p).padStart(10, "0")} 00000 n \n`);
  testo(`trailer\n<< /Size ${posizioni.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  const tutto = new Uint8Array(lunghezza);
  let i = 0;
  for (const p of parti) {
    tutto.set(p, i);
    i += p.length;
  }
  return tutto;
}

/** I pixel RGBA di un canvas come RGB (il PDF non ha l'alfa: lo sfondo è già bianco). */
export function rgbDaRgba(rgba: Uint8ClampedArray | Uint8Array): Uint8Array<ArrayBuffer> {
  const rgb = new Uint8Array((rgba.length / 4) * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
    rgb[j] = rgba[i]!;
    rgb[j + 1] = rgba[i + 1]!;
    rgb[j + 2] = rgba[i + 2]!;
  }
  return rgb;
}

/** I byte compressi con deflate nel formato zlib (quello del `FlateDecode`). */
export async function comprimi(byte: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  const flusso = new Blob([byte]).stream().pipeThrough(new CompressionStream("deflate"));
  return new Uint8Array(await new Response(flusso).arrayBuffer());
}
