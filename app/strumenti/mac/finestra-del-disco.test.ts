// La finestra del disco del Mac, nella parte che non ha bisogno del Mac: la disposizione delle voci, le impostazioni di
// `dmgbuild` e lo sfondo (i due PNG fatti dalla sorgente di oggi, il testo dentro lo spazio dei passi). Che il Finder la
// disegni così lo dicono la clausola DISCO di `archivio.ts` (la disposizione riletta dal disco) e i Mac virtuali.
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { en } from "../../i18n/en";
import { it } from "../../i18n/it";
import {
  app,
  difettiDellePosizioni,
  dimensioniDelPng,
  fileDelloSfondo,
  finestra,
  impostazioniDiDmgbuild,
  impronta,
  improntaDelTesto,
  lingueDellaFinestra,
  type MisureDelloSfondo,
  posizioniDelleVoci,
  sfondo,
  vociDelDisco,
  vociPerPrime,
} from "./finestra-del-disco";

test("ogni voce del disco ha un posto e ogni posto una voce: in vista la sola app, le altre sotto lo sfondo, nessun nome sovrapposto", () => {
  const voci = vociDelDisco();
  const posizioni = posizioniDelleVoci();
  // Le premesse: le voci del pacchetto del Mac, l'app compresa, ognuna con un posto, nei due versi.
  expect(voci).toContain(app);
  expect([...posizioni.keys()].sort()).toEqual([...voci].sort());
  expect(difettiDellePosizioni(posizioni)).toEqual([]);
  // Fuori dalla vista, per prime la guida del Mac e la cartella delle guide (la prima riga, da sinistra).
  const altre = [...posizioni].filter(([v]) => v !== app).sort(([, a], [, b]) => a.y - b.y || a.x - b.x).map(([v]) => v);
  expect(altre.slice(0, vociPerPrime.length)).toEqual([...vociPerPrime]);
});

test("il rilevatore dei difetti si accende: una voce in vista, due nomi sovrapposti, una voce senza posto, un posto senza voce", () => {
  const giuste = posizioniDelleVoci();
  const [prima, seconda] = vociPerPrime as [string, string];
  const inVista = new Map(giuste).set(prima, { x: 255, y: 52 });
  expect(difettiDellePosizioni(inVista).filter((d) => d.startsWith("in vista:"))).toEqual([`in vista: ${prima} (255, 52), solo l'app lo è`]);
  const sovrapposte = new Map(giuste).set(seconda, { ...giuste.get(prima)! });
  expect(difettiDellePosizioni(sovrapposte).filter((d) => d.startsWith("si sovrappongono:"))).toEqual([`si sovrappongono: ${prima} e ${seconda}`]);
  const senza = new Map(giuste);
  senza.delete(seconda);
  senza.set("estranea.txt", { x: 85, y: 2000 });
  expect(difettiDellePosizioni(senza).filter((d) => d.startsWith("senza posto:") || d.startsWith("posto senza voce:"))).toEqual([`senza posto: ${seconda}`, "posto senza voce: estranea.txt"]);
});

test("le impostazioni di dmgbuild: la finestra misurata, lo sfondo della cartella, ogni voce col suo posto e il percorso nella cartella del disco", () => {
  const cartella = join("dist", "1.2.3-macos");
  const i = impostazioniDiDmgbuild(cartella) as { window: unknown; background: string; contents: { x: number; y: number; type: string; path: string }[] };
  expect(i.window).toEqual({ position: { x: finestra.x, y: finestra.y }, size: { width: finestra.larghezza, height: finestra.altezza } });
  expect(i.background).toBe(fileDelloSfondo("it").png);
  // In inglese cambia il solo sfondo.
  expect(impostazioniDiDmgbuild(cartella, vociDelDisco(), "en")).toEqual({ ...i, background: fileDelloSfondo("en").png });
  expect(fileDelloSfondo("en").png).not.toBe(i.background);
  const posizioni = posizioniDelleVoci();
  expect(i.contents).toEqual([...posizioni].map(([v, p]) => ({ x: p.x, y: p.y, type: "file", path: join(cartella, v) })));
  expect(i.contents.length).toBe(vociDelDisco().length);
});

test.each([...lingueDellaFinestra])("lo sfondo (%s): i due PNG fatti dalla sorgente di oggi, alle misure della finestra, col testo nello spazio dei passi", (lingua) => {
  const file = fileDelloSfondo(lingua);
  const misure = JSON.parse(readFileSync(file.misure, "utf8")) as MisureDelloSfondo;
  const sorgente = readFileSync(file.sorgente, "utf8");
  const png = readFileSync(file.png);
  const png2x = readFileSync(file.png2x);
  // Le impronte: cambiata la sorgente senza rifare i PNG (`--sfondo`), questa prova è rossa.
  expect({ sorgente: improntaDelTesto(sorgente), png: impronta(png), png2x: impronta(png2x) }).toEqual({ sorgente: misure.sorgente, png: misure.png, png2x: misure.png2x });
  expect([dimensioniDelPng(png), dimensioniDelPng(png2x)]).toEqual([
    { larghezza: sfondo.larghezza, altezza: sfondo.altezza },
    { larghezza: 2 * sfondo.larghezza, altezza: 2 * sfondo.altezza },
  ]);
  // Il testo dentro lo sfondo e nei primi 210 punti, dove le Impostazioni di Sistema non arrivano.
  expect(misure.fineDelTesto).toBeLessThanOrEqual(sfondo.altezza);
  expect(misure.destraDelTesto).toBeLessThanOrEqual(sfondo.larghezzaDeiPassi);
  // La riga che dice dove sono le altre voci, fuori dalla vista.
  expect(sorgente).toContain({ it: "Le guide e gli altri file sono più in basso: scorri la finestra.", en: "The guides and the other files are further down: scroll the window." }[lingua]);
  // L'ultima riga manda chi legge l'altra lingua al suo file.
  expect(sorgente).toContain({ it: "-en.dmg", en: "-it.dmg" }[lingua]);
  // Controlli positivi: una sorgente cambiata ha un'altra impronta (anche coi soli fine riga di Windows no); un file che
  // non è un PNG non ha dimensioni.
  expect(improntaDelTesto(`${sorgente} `)).not.toBe(misure.sorgente);
  expect(improntaDelTesto(sorgente.replaceAll("\r\n", "\n").replaceAll("\n", "\r\n"))).toBe(improntaDelTesto(sorgente));
  expect(dimensioniDelPng(Buffer.from(sorgente))).toBeUndefined();
});

test("i passi sono gli stessi nelle due lingue: lo stesso numero, e i pulsanti in grassetto uno per uno allo stesso passo", () => {
  const passi = (lingua: (typeof lingueDellaFinestra)[number]) =>
    [...readFileSync(fileDelloSfondo(lingua).sorgente, "utf8").matchAll(/<li>(.*?)<\/li>/g)].map((m) => [...m[1]!.matchAll(/<b>(.*?)<\/b>/g)].map((b) => b[1]!));
  expect(passi("it")).toEqual([[], ["Fine", "OK"], ["Apri comunque"], ["Apri comunque"], ["Apri"], ["Copia in Applicazioni e riapri"]]);
  expect(passi("en")).toEqual([[], ["Done", "OK"], ["Open Anyway"], ["Open Anyway"], ["Open"], ["Copy to Applications and reopen"]]);
  // L'ultimo pulsante è quello dell'avviso dell'app, con le sue parole.
  expect([passi("it").at(-1), passi("en").at(-1)]).toEqual([[it.copiaInApplicazioniCopia], [en.copiaInApplicazioniCopia]]);
});
