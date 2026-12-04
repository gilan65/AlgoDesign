// Il PDF del flowchart esportato: una pagina A4 con l'immagine del disegno, scritta qui, senza librerie e senza la stampa
// del sistema, così esce uguale su Windows, sul Mac e su Linux. La pagina è verticale, o orizzontale se il disegno è più
// largo che alto; il disegno sta dentro i margini alla sua misura naturale (un pixel dello schermo è 0,75 punti, 96 per
// pollice), e più piccolo se non ci entra; è centrato di lato e parte dall'alto.
//
// L'immagine è RGB a 8 bit, compressa con deflate (zlib, il `FlateDecode` del PDF): chi la scrive le passa i byte già
// compressi. Il documento è un PDF 1.4 di sei oggetti (catalogo, pagine, pagina, immagine, contenuto, informazioni), più
// il carattere quando c'è la riga del nome e dell'autore in cima al foglio (testo vero, in Helvetica con la codifica
// WinAnsi: le lettere accentate ci sono, un carattere fuori diventa «?»), con la tabella dei riferimenti ai byte giusti.
// Il titolo nelle informazioni è in UTF-16 (il nome del progetto può avere le lettere accentate).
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

/** Lo spazio della riga col nome del progetto e l'autore, in cima al foglio sopra il disegno; il suo testo è a 11 punti. */
export const RIGA_DEL_NOME = 24;
const CORPO_DEL_NOME = 11;

/** La pagina di un disegno largo `larghezza` e alto `altezza` pixel; con `riga`, sotto la riga del nome. */
export function paginaDelDisegno(larghezza: number, altezza: number, riga = false): PaginaDelPdf {
  const orizzontale = larghezza > altezza;
  const [pw, ph] = orizzontale ? [A4.lungo, A4.corto] : [A4.corto, A4.lungo];
  const sopra = riga ? RIGA_DEL_NOME : 0;
  const scala = Math.min(SCALA_NATURALE, (pw - 2 * MARGINE) / larghezza, (ph - 2 * MARGINE - sopra) / altezza);
  const w = larghezza * scala;
  const h = altezza * scala;
  return { larghezza: pw, altezza: ph, x: (pw - w) / 2, y: ph - MARGINE - sopra - h, w, h };
}

/** Le lettere di WinAnsi (la codifica di Helvetica nel PDF) fuori da Latin-1; un carattere che non c'è diventa «?». */
const WIN_ANSI: Readonly<Record<string, number>> = { "€": 0x80, "‚": 0x82, "„": 0x84, "…": 0x85, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "–": 0x96, "—": 0x97 };

/** Il testo in WinAnsi, tagliato coi puntini se è più lungo di `massimo` caratteri: per ogni carattere il suo byte e la
 * lettera che quel byte disegna (un carattere che WinAnsi non ha diventa «?»). */
function inWinAnsi(testo: string, massimo: number): { readonly byte: number; readonly lettera: string }[] {
  const lettere = Array.from(testo);
  const tagliato = lettere.length > massimo ? [...lettere.slice(0, massimo - 1), "…"] : lettere;
  return tagliato.map((c) => {
    const codice = c.codePointAt(0)!;
    const b = WIN_ANSI[c] ?? ((codice >= 0x20 && codice < 0x7f) || (codice >= 0xa0 && codice <= 0xff) ? codice : 0x3f);
    return { byte: b, lettera: b === 0x3f ? "?" : c };
  });
}

const esa = (n: number, cifre: number) => n.toString(16).toUpperCase().padStart(cifre, "0");

/** La mappa `ToUnicode` dei byte usati: il testo si legge, si cerca e si copia dal PDF (senza, un lettore vede solo i
 * codici). Le lettere fuori dal piano di base non ci sono: WinAnsi non le ha. */
function mappaToUnicode(codici: readonly { readonly byte: number; readonly lettera: string }[]): string {
  const voci = [...new Map(codici.map((c) => [c.byte, c.lettera])).entries()].sort((a, b) => a[0] - b[0]);
  return [
    "/CIDInit /ProcSet findresource begin",
    "12 dict begin",
    "begincmap",
    "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def",
    "/CMapName /Adobe-Identity-UCS def",
    "/CMapType 2 def",
    "1 begincodespacerange",
    "<00> <FF>",
    "endcodespacerange",
    `${voci.length} beginbfchar`,
    ...voci.map(([b, l]) => `<${esa(b, 2)}> <${esa(l.charCodeAt(0), 4)}>`),
    "endbfchar",
    "endcmap",
    "CMapName currentdict /CMap defineresource pop",
    "end",
    "end",
  ].join("\n");
}

/** Un numero come lo scrive il PDF: al centesimo, senza zeri in coda. */
const n = (x: number) => String(Math.round(x * 100) / 100);

/** Il titolo come stringa esadecimale UTF-16BE col segno d'ordine, che ogni lettore legge. */
function titoloEsadecimale(titolo: string): string {
  let esadecimale = "FEFF";
  for (let i = 0; i < titolo.length; i++) esadecimale += titolo.charCodeAt(i).toString(16).toUpperCase().padStart(4, "0");
  return `<${esadecimale}>`;
}

/** I byte del PDF di una pagina con l'immagine RGB larga `pixelLarghi` e alta `pixelAlti`, già compressa con deflate; con
 * `riga`, il suo testo in Helvetica in cima al foglio, dal margine sinistro (la pagina va fatta con la riga). */
export function pdfDellImmagine(immagine: { readonly pixelLarghi: number; readonly pixelAlti: number; readonly compressa: Uint8Array }, pagina: PaginaDelPdf, titolo: string, riga: string | null = null): Uint8Array {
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
  // La riga: al più tanti caratteri quanti ne stanno fra i margini, a mezzo corpo l'uno (una stima larga per Helvetica).
  const massimo = Math.floor((pagina.larghezza - 2 * MARGINE) / (CORPO_DEL_NOME * 0.5));
  const codici = riga === null ? [] : inWinAnsi(riga, massimo);
  const delNome =
    riga === null ? "" : ` BT /F1 ${CORPO_DEL_NOME} Tf ${n(MARGINE)} ${n(pagina.altezza - MARGINE - CORPO_DEL_NOME)} Td <${codici.map((c) => esa(c.byte, 2)).join("")}> Tj ET`;
  const contenuto = `q ${n(pagina.w)} 0 0 ${n(pagina.h)} ${n(pagina.x)} ${n(pagina.y)} cm /Im0 Do Q${delNome}`;

  // L'intestazione, con la riga di byte alti che dice ai programmi che il file è binario.
  testo("%PDF-1.4\n%");
  aggiungi(Uint8Array.of(0xe2, 0xe3, 0xcf, 0xd3));
  testo("\n");
  oggetto(() => testo("<< /Type /Catalog /Pages 2 0 R >>"));
  oggetto(() => testo("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  oggetto(() =>
    testo(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pagina.larghezza.toFixed(2)} ${pagina.altezza.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >>${riga === null ? "" : " /Font << /F1 7 0 R >>"} >> /Contents 5 0 R >>`,
    ),
  );
  oggetto(() => {
    testo(`<< /Type /XObject /Subtype /Image /Width ${immagine.pixelLarghi} /Height ${immagine.pixelAlti} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${immagine.compressa.length} >>\nstream\n`);
    aggiungi(immagine.compressa);
    testo("\nendstream");
  });
  oggetto(() => testo(`<< /Length ${contenuto.length} >>\nstream\n${contenuto}\nendstream`));
  oggetto(() => testo(`<< /Title ${titoloEsadecimale(titolo)} /Producer (AlgoDesign) >>`));
  if (riga !== null) {
    oggetto(() => testo("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding /ToUnicode 8 0 R >>"));
    const mappa = mappaToUnicode(codici);
    oggetto(() => testo(`<< /Length ${mappa.length} >>\nstream\n${mappa}\nendstream`));
  }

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
