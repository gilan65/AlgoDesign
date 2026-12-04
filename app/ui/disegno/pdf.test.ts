// Il PDF del flowchart esportato fuori dal motore: la pagina A4 secondo la forma del disegno, e il documento che un lettore
// apre (l'intestazione, una pagina sola, la tabella dei riferimenti che punta all'inizio di ogni oggetto, `startxref` che
// punta alla tabella, la lunghezza dell'immagine). Gli attesi sono scritti a mano, prima del codice.
//
// CHE COSA NON GUARDA:
// - la compressione vera (`CompressionStream`) e il canvas: li prova `e2e/consegna-codice-file.e2e.ts`, che legge il PDF
//   scritto dall'app;
// - un lettore di PDF vero: il file si apre a mano su Windows, sul Mac e su Linux alla consegna.
import { expect, test } from "bun:test";
import { deflateSync } from "node:zlib";
import { leggiPdf } from "../../strumenti/lettore-pdf";
import { A4, MARGINE, paginaDelDisegno, pdfDellImmagine, RIGA_DEL_NOME, rgbDaRgba } from "./pdf";

/** Un testo ASCII come i byte esadecimali di una stringa del PDF. */
const esadecimale = (s: string) => Array.from(s, (c) => c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")).join("");

test("con la riga del nome e dell'autore il disegno scende sotto di lei, e si rimpicciolisce se serve", () => {
  const con = paginaDelDisegno(400, 600, true);
  expect([con.w, con.h]).toEqual([300, 450]);
  expect(con.y + con.h).toBeCloseTo(A4.lungo - MARGINE - RIGA_DEL_NOME, 6);
  const alto = paginaDelDisegno(100, 10000, true);
  expect(alto.h).toBeCloseTo(A4.lungo - 2 * MARGINE - RIGA_DEL_NOME, 6);
  expect(alto.y).toBeCloseTo(MARGINE, 6);
});

test("la riga del nome è testo vero in cima al foglio, con le lettere accentate e il trattino lungo di WinAnsi", () => {
  const compressa = Uint8Array.of(0x78, 0x9c, 0x0a);
  const byte = pdfDellImmagine({ pixelLarghi: 3, pixelAlti: 2, compressa }, paginaDelDisegno(30, 20, true), "media", "media — Niccolò Rossi");
  const t = Array.from(byte, (b) => String.fromCharCode(b)).join("");
  expect(t).toContain("/BaseFont /Helvetica /Encoding /WinAnsiEncoding");
  expect(t).toContain("/Font << /F1 7 0 R >>");
  // «—» è 97 e «ò» F2 in WinAnsi.
  expect(t).toContain(`<${esadecimale("media ")}97${esadecimale(" Niccol")}F2${esadecimale(" Rossi")}> Tj`);
  // La riga parte dal margine sinistro, sopra il disegno.
  expect(t).toContain(`BT /F1 11 Tf ${MARGINE} ${Math.round((A4.corto - MARGINE - 11) * 100) / 100} Td`);
  const startxref = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(t)![1]);
  const righe = t.slice(startxref).split("\n");
  expect(righe[1]).toBe("0 9");
  const posizioni = righe.slice(3, 11).map((r) => Number(r.slice(0, 10)));
  expect(posizioni).toHaveLength(8);
  posizioni.forEach((p, i) => expect(t.slice(p, p + `${i + 1} 0 obj`.length)).toBe(`${i + 1} 0 obj`));
});

test("la riga del nome si legge come testo: la mappa ToUnicode del carattere, letta dal lettore di PDF del collaudo", () => {
  const compressa = new Uint8Array(deflateSync(Buffer.from([255, 255, 255])));
  const byte = pdfDellImmagine({ pixelLarghi: 1, pixelAlti: 1, compressa }, paginaDelDisegno(30, 20, true), "media", "media — Niccolò Rossi");
  const letto = leggiPdf(Buffer.from(byte));
  expect(letto.errori).toEqual([]);
  expect(letto.pagine.flatMap((p) => p.righe)).toEqual(["media — Niccolò Rossi"]);
});

test("un disegno alto sta su un foglio verticale, alla misura naturale se ci entra, in alto e al centro", () => {
  const p = paginaDelDisegno(400, 600);
  expect([p.larghezza, p.altezza]).toEqual([A4.corto, A4.lungo]);
  expect([p.w, p.h]).toEqual([300, 450]);
  expect(p.x).toBeCloseTo((A4.corto - 300) / 2, 6);
  expect(p.y).toBeCloseTo(A4.lungo - MARGINE - 450, 6);
});

test("un disegno largo sta su un foglio orizzontale, rimpicciolito dentro i margini", () => {
  const p = paginaDelDisegno(3000, 1000);
  expect([p.larghezza, p.altezza]).toEqual([A4.lungo, A4.corto]);
  expect(p.w).toBeCloseTo(A4.lungo - 2 * MARGINE, 6);
  expect(p.h).toBeCloseTo((A4.lungo - 2 * MARGINE) / 3, 6);
  // Un disegno lunghissimo e stretto: rimpicciolito sull'altezza.
  const q = paginaDelDisegno(100, 10000);
  expect(q.h).toBeCloseTo(A4.lungo - 2 * MARGINE, 6);
  expect(q.y).toBeCloseTo(MARGINE, 6);
});

test("i pixel RGBA diventano RGB senza l'alfa", () => {
  expect([...rgbDaRgba(Uint8Array.of(1, 2, 3, 255, 4, 5, 6, 0))]).toEqual([1, 2, 3, 4, 5, 6]);
});

test("il documento ha una pagina, la tabella dei riferimenti giusta e il titolo con le lettere accentate", () => {
  const compressa = Uint8Array.of(0x78, 0x9c, 0x0a, 0x0d, 0x25, 0x25, 0x45, 0x4f, 0x46);
  const byte = pdfDellImmagine({ pixelLarghi: 3, pixelAlti: 2, compressa }, paginaDelDisegno(30, 20), "perché");
  // Una lettura byte per byte (latin1): un carattere, un byte, anche nell'immagine.
  const t = Array.from(byte, (b) => String.fromCharCode(b)).join("");
  expect(t.startsWith("%PDF-1.4\n%")).toBe(true);
  expect(t.endsWith("%%EOF\n")).toBe(true);
  expect(t.match(/\/Type \/Page\b/g)).toHaveLength(1);
  expect(t).toContain("/MediaBox [0 0 841.89 595.28]");
  expect(t).toContain(`/Length ${compressa.length} >>`);
  // L'immagine c'è intera, coi suoi byte (anche quelli che sembrano la fine del file).
  expect(t).toContain(`stream\n${String.fromCharCode(...compressa)}\nendstream`);
  // «perché» in UTF-16BE: la «é» è 00E9.
  expect(t).toContain("/Title <FEFF0070006500720063006800E9>");
  // `startxref` punta a «xref», e ogni riferimento all'inizio del suo oggetto.
  const startxref = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(t)![1]);
  expect(t.slice(startxref, startxref + 5)).toBe("xref\n");
  const righe = t.slice(startxref).split("\n");
  expect(righe[1]).toBe("0 7");
  const posizioni = righe.slice(3, 9).map((r) => Number(r.slice(0, 10)));
  expect(posizioni).toHaveLength(6);
  posizioni.forEach((p, i) => expect(t.slice(p, p + `${i + 1} 0 obj`.length)).toBe(`${i + 1} 0 obj`));
});
