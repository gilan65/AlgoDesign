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
  // Fuori dalla vista, per prime la guida del Mac nelle due lingue (una riga ciascuna) e la cartella delle guide.
  const altre = [...posizioni].filter(([v]) => v !== app).sort(([, a], [, b]) => a.y - b.y || a.x - b.x).map(([v]) => v);
  expect(altre.slice(0, vociPerPrime.length)).toEqual([...vociPerPrime]);
});

test("il rilevatore dei difetti si accende: una voce in vista, due nomi sovrapposti, un nome lungo oltre il bordo, una voce senza posto, un posto senza voce", () => {
  const giuste = posizioniDelleVoci();
  const [prima, seconda] = vociPerPrime as [string, string];
  const inVista = new Map(giuste).set(prima, { x: 255, y: 52 });
  expect(difettiDellePosizioni(inVista).filter((d) => d.startsWith("in vista:"))).toEqual([`in vista: ${prima} (255, 52), solo l'app lo è`]);
  const sovrapposte = new Map(giuste).set(seconda, { ...giuste.get(prima)! });
  expect(difettiDellePosizioni(sovrapposte).filter((d) => d.startsWith("si sovrappongono:"))).toEqual([`si sovrappongono: ${prima} e ${seconda}`]);
  // La disposizione di prima: le due guide accanto, e la seconda tagliata dal bordo della finestra.
  const y = giuste.get(prima)!.y;
  const accanto = new Map(giuste).set(prima, { x: 80, y }).set(seconda, { x: 240, y });
  expect(difettiDellePosizioni(accanto).filter((d) => d.startsWith("oltre i bordi:"))).toEqual([`oltre i bordi: ${seconda} (240, ${y})`]);
  const senza = new Map(giuste);
  senza.delete(seconda);
  senza.set("estranea.txt", { x: 85, y: 2000 });
  expect(difettiDellePosizioni(senza).filter((d) => d.startsWith("senza posto:") || d.startsWith("posto senza voce:"))).toEqual([`senza posto: ${seconda}`, "posto senza voce: estranea.txt"]);
});

test("le impostazioni di dmgbuild: la finestra misurata, lo sfondo della cartella, ogni voce col suo posto e il percorso nella cartella del disco", () => {
  const cartella = join("dist", "1.2.3-macos");
  const i = impostazioniDiDmgbuild(cartella) as { window: unknown; background: string; contents: { x: number; y: number; type: string; path: string }[] };
  expect(i.window).toEqual({ position: { x: finestra.x, y: finestra.y }, size: { width: finestra.larghezza, height: finestra.altezza } });
  expect(i.background).toBe(fileDelloSfondo.png);
  const posizioni = posizioniDelleVoci();
  expect(i.contents).toEqual([...posizioni].map(([v, p]) => ({ x: p.x, y: p.y, type: "file", path: join(cartella, v) })));
  expect(i.contents.length).toBe(vociDelDisco().length);
});

test("lo sfondo: i due PNG fatti dalla sorgente di oggi, alle misure della finestra, col testo nello spazio dei passi", () => {
  const file = fileDelloSfondo;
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
  expect(sorgente).toContain("Le guide sono più in basso: scorri la finestra");
  // L'ultima riga manda chi legge l'inglese alla pagina che si apre col README in inglese.
  expect(sorgente).toMatch(/lang="en">English: the same steps are at [^\n]*github\.com\/gilan65\/AlgoDesign</);
  // Controlli positivi: una sorgente cambiata ha un'altra impronta (anche coi soli fine riga di Windows no); un file che
  // non è un PNG non ha dimensioni.
  expect(improntaDelTesto(`${sorgente} `)).not.toBe(misure.sorgente);
  expect(improntaDelTesto(sorgente.replaceAll("\r\n", "\n").replaceAll("\n", "\r\n"))).toBe(improntaDelTesto(sorgente));
  expect(dimensioniDelPng(Buffer.from(sorgente))).toBeUndefined();
});

test("i passi della finestra sono quelli dei due README: lo stesso numero, e i pulsanti uno per uno allo stesso passo", () => {
  const pulsanti = {
    it: [[], ["Fine", "OK"], ["Apri comunque"], ["Apri comunque"], ["Apri"], ["Copia in Applicazioni e riapri"]],
    en: [[], ["Done", "OK"], ["Open Anyway"], ["Open Anyway"], ["Open"], ["Copy to Applications and reopen"]],
  };
  const dellaFinestra = [...readFileSync(fileDelloSfondo.sorgente, "utf8").matchAll(/<li>(.*?)<\/li>/g)].map((m) => [...m[1]!.matchAll(/<b>(.*?)<\/b>/g)].map((b) => b[1]!));
  expect(dellaFinestra).toEqual(pulsanti.it);
  // L'ultimo pulsante è quello dell'avviso dell'app, con le sue parole.
  expect([pulsanti.it.at(-1), pulsanti.en.at(-1)]).toEqual([[it.copiaInApplicazioniCopia], [en.copiaInApplicazioniCopia]]);
  // I passi numerati dei due README fra il titolo del file `.dmg` e quello dello zip: chi legge l'inglese ha solo quelli.
  const radice = join(import.meta.dir, "..", "..", "..");
  const delReadme = (testo: string, da: string, a: string) => {
    const [inizio, fine] = [testo.indexOf(da), testo.indexOf(a)];
    expect([inizio > 0, fine > inizio]).toEqual([true, true]);
    return testo.slice(inizio, fine).split(/\r?\n/).filter((r) => /^\d+\. /.test(r));
  };
  const senzaPulsante = (passi: readonly string[], attesi: readonly (readonly string[])[], [apre, chiude]: readonly [string, string]) =>
    attesi.flatMap((p, i) => p.filter((b) => !(passi[i] ?? "").includes(`${apre}${b}${chiude}`)).map((b) => `passo ${i + 1}: ${b}`));
  const inItaliano = delReadme(readFileSync(join(radice, "LEGGIMI.md"), "utf8"), "**Col file `.dmg`**", "**Con lo zip**");
  const inInglese = delReadme(readFileSync(join(radice, "README.md"), "utf8"), "**With the `.dmg` file**", "**With the zip**");
  expect([inItaliano.length, inInglese.length]).toEqual([dellaFinestra.length, dellaFinestra.length]);
  expect(senzaPulsante(inItaliano, pulsanti.it, ["«", "»"])).toEqual([]);
  expect(senzaPulsante(inInglese, pulsanti.en, ["“", "”"])).toEqual([]);
  // Controllo positivo: tolto il primo passo, ogni pulsante si cerca un passo più in là, e il confronto lo dice.
  expect(senzaPulsante(inInglese.slice(1), pulsanti.en, ["“", "”"])).toContain("passo 2: Done");
});
