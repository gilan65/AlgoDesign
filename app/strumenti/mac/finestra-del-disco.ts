// La finestra del disco del Mac (il `.dmg`): dove si apre, quanto è grande, lo sfondo coi passi del primo avvio e dove
// stanno le voci. In vista la sola app, in alto, coi passi sotto; le altre voci più in basso, fuori dalla vista (la guida
// del Mac nelle due lingue e la cartella delle guide per prime), e una riga dello sfondo che lo dice: la finestra serve mentre Gatekeeper e
// le Impostazioni di Sistema sono aperti, e deve restare tutta leggibile accanto a loro.
//
// Misurato nel Finder di macOS 27, su uno schermo di 1291 punti:
// - la posizione si conta dal BASSO dello schermo: una `y` più grande dello schermo porta la finestra sotto la barra dei
//   menu, su qualunque altezza di schermo;
// - il Finder non fa una finestra più stretta di circa 316 punti: lo sfondo è largo quanto la finestra, appena sopra quel
//   minimo, perché a destra dei passi resti meno spazio vuoto;
// - l'altezza chiesta comprende la barra del titolo (32 punti): il contenuto visibile è l'altezza meno la barra;
// - le Impostazioni di Sistema si aprono a 229 punti dal bordo sinistro: i passi stanno nei primi 210.
//
// Il disco lo fa `dmgbuild` (`archivio.ts`, clausola DISCO), che scrive la disposizione (`.DS_Store`) e lo sfondo
// (`.background.tiff`, dai due PNG) senza il Finder, quindi anche su una macchina senza schermo.
//
// La finestra è un'immagine, disegnata prima che l'app parta: non può seguire la lingua del Mac. I passi sono in italiano;
// l'ultima riga manda chi legge l'inglese alla pagina del progetto, che si apre con `README.md`: gli stessi passi, con gli
// stessi numeri. Un file solo per tutti: con uno per lingua chi scarica dovrebbe scegliere, e potrebbe sbagliare.
//
// Con `--sfondo` (da `app/`, `bun ./strumenti/mac/finestra-del-disco.ts --sfondo`) fa i due PNG dello sfondo da
// `rilascio/macos/finestra/sfondo.html` con Chromium, e scrive in `sfondo.json` le loro impronte, quella della sorgente e
// dove finisce il testo; la prova `finestra-del-disco.test.ts` pretende che corrispondano.
//
// Che cosa NON guarda: come il Finder disegna davvero la finestra (lo mostrano le fotografie nei Mac virtuali); la
// larghezza vera dei nomi sotto le icone, che si stima dalle lettere (i nomi in maiuscolo sono i più larghi).

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { elencoDelMac } from "../elenco-del-pacchetto";

/** La cartella con la sorgente dello sfondo, i due PNG e le loro misure. */
export const cartellaDellaFinestra = join(import.meta.dir, "..", "..", "..", "rilascio", "macos", "finestra");

/** I file dello sfondo: la sorgente, i due PNG (`dmgbuild` trova da sé quello a 2x) e le loro misure. */
export const fileDelloSfondo = {
  sorgente: join(cartellaDellaFinestra, "sfondo.html"),
  png: join(cartellaDellaFinestra, "sfondo.png"),
  png2x: join(cartellaDellaFinestra, "sfondo@2x.png"),
  misure: join(cartellaDellaFinestra, "sfondo.json"),
} as const;

/** La finestra: `y` grande la porta sotto la barra dei menu; larghezza e altezza comprendono la barra del titolo. */
export const finestra = { x: 0, y: 2000, larghezza: 320, altezza: 660, barraDelTitolo: 32 } as const;

/** Lo sfondo: largo quanto la finestra e un po' più alto del suo contenuto, perché su macOS 13 la barra del titolo è più
 * bassa e sotto uno sfondo alto quanto il contenuto resta una striscia bianca; i passi nei primi 210 punti. */
export const sfondo = { larghezza: 320, altezza: 640, larghezzaDeiPassi: 210, spazioDellIcona: 112 } as const;

/** Le icone e i loro nomi. Misurato su macOS 13.3 e 27: «ALGODESIGN-FOR-MAC.md» è largo 163 punti su una riga sola (7,8 per
 * lettera), e il Finder mette ogni icona 15 punti più a destra di dove la si chiede. */
export const icone = { dimensione: 64, testo: 12, larghezzaDiUnaLettera: 7.8, spostamento: 15, altezzaConIlNome: 110 } as const;

/** Lo spazio che un nome occupa sotto l'icona. */
export const larghezzaDelNome = (voce: string): number => Math.max(icone.dimensione, Math.ceil(voce.length * icone.larghezzaDiUnaLettera));

/** L'app, l'unica voce in vista. */
export const app = "AlgoDesign.app";

/** Le voci fuori dalla vista che vengono per prime. */
export const vociPerPrime: readonly string[] = ["ALGODESIGN-PER-MAC.md", "ALGODESIGN-FOR-MAC.md", "guide"];

const inVista = { x: 105, y: 52 };
const colonne = [80, 240] as const;
/** Un nome più largo della sua metà della finestra sta da solo, in mezzo a una riga: accanto a un altro usciva dal bordo. */
const alCentro = finestra.larghezza / 2 - icone.spostamento;
const daSolo = (voce: string): boolean => larghezzaDelNome(voce) > 2 * (finestra.larghezza - colonne[1] - icone.spostamento);
const primaRigaFuori = 708;
const passoDiRiga = 120;

export type Posizione = { readonly x: number; readonly y: number };

/** Le voci al primo livello del disco, coi nomi che vede il Finder (senza la barra delle cartelle). */
export const vociDelDisco = (): string[] => elencoDelMac.map((v) => v.replace(/\/$/, ""));

/** Dove sta ogni voce: l'app in alto nello spazio dell'icona; le altre sotto la fine dello sfondo, in due colonne, e una voce
 * dal nome lungo su una riga sua. */
export function posizioniDelleVoci(voci: readonly string[] = vociDelDisco()): Map<string, Posizione> {
  const posizioni = new Map<string, Posizione>();
  if (voci.includes(app)) posizioni.set(app, inVista);
  const altre = [...vociPerPrime.filter((v) => voci.includes(v)), ...voci.filter((v) => v !== app && !vociPerPrime.includes(v)).sort()];
  let riga = 0;
  let colonna = 0;
  for (const v of altre) {
    if (colonna > 0 && (colonna === colonne.length || daSolo(v))) {
      riga++;
      colonna = 0;
    }
    posizioni.set(v, { x: daSolo(v) ? alCentro : colonne[colonna]!, y: primaRigaFuori + passoDiRiga * riga });
    colonna = daSolo(v) ? colonne.length : colonna + 1;
  }
  return posizioni;
}

/** I difetti di una disposizione, in parole: le voci senza posto e i posti senza voce (nei due versi), l'app fuori dallo
 * spazio della sua icona, una voce in vista che non è l'app, una voce oltre i bordi, due nomi che si sovrappongono. */
export function difettiDellePosizioni(posizioni: ReadonlyMap<string, Posizione>, voci: readonly string[] = vociDelDisco()): string[] {
  const difetti: string[] = [];
  for (const v of voci) if (!posizioni.has(v)) difetti.push(`senza posto: ${v}`);
  for (const v of posizioni.keys()) if (!voci.includes(v)) difetti.push(`posto senza voce: ${v}`);
  const meta = icone.dimensione / 2;
  const visibile = finestra.altezza - finestra.barraDelTitolo;
  if (sfondo.altezza < visibile) difetti.push(`lo sfondo (${sfondo.altezza}) è più basso del contenuto visibile (${visibile})`);
  for (const [v, p] of posizioni) {
    if (v === app) {
      const dentro = p.x - meta >= 0 && p.x + meta <= sfondo.larghezzaDeiPassi && p.y - meta >= 0 && p.y + meta + 2 * icone.testo <= sfondo.spazioDellIcona;
      if (!dentro) difetti.push(`l'app (${p.x}, ${p.y}) non sta nello spazio della sua icona`);
      continue;
    }
    if (p.y - meta < visibile) difetti.push(`in vista: ${v} (${p.x}, ${p.y}), solo l'app lo è`);
    const centro = p.x + icone.spostamento;
    if (centro - larghezzaDelNome(v) / 2 < 0 || centro + larghezzaDelNome(v) / 2 > finestra.larghezza) difetti.push(`oltre i bordi: ${v} (${p.x}, ${p.y})`);
  }
  const elenco = [...posizioni];
  for (let i = 0; i < elenco.length; i++)
    for (let j = i + 1; j < elenco.length; j++) {
      const [a, pa] = elenco[i]!;
      const [b, pb] = elenco[j]!;
      if (Math.abs(pa.x - pb.x) < (larghezzaDelNome(a) + larghezzaDelNome(b)) / 2 && Math.abs(pa.y - pb.y) < icone.altezzaConIlNome) difetti.push(`si sovrappongono: ${a} e ${b}`);
    }
  return difetti;
}

/** Le impostazioni di `dmgbuild` (in JSON) per il disco della cartella data: la finestra, lo sfondo, le voci al loro posto. */
export function impostazioniDiDmgbuild(cartellaDelDisco: string, voci: readonly string[] = vociDelDisco()): Record<string, unknown> {
  const posizioni = posizioniDelleVoci(voci);
  return {
    title: "AlgoDesign",
    format: "UDZO",
    background: fileDelloSfondo.png,
    "show-status-bar": false,
    "show-tab-view": false,
    "show-toolbar": false,
    "show-pathbar": false,
    "show-sidebar": false,
    "sidebar-width": 0,
    "default-view": "icon-view",
    "show-icon-preview": false,
    "include-icon-view-settings": true,
    "include-list-view-settings": false,
    "label-pos": "bottom",
    "text-size": icone.testo,
    "icon-size": icone.dimensione,
    window: { position: { x: finestra.x, y: finestra.y }, size: { width: finestra.larghezza, height: finestra.altezza } },
    contents: [...posizioni].map(([v, p]) => ({ x: p.x, y: p.y, type: "file", path: join(cartellaDelDisco, v) })),
  };
}

/** L'impronta di un file binario, e quella di un testo coi fine riga resi uguali (la sorgente è testo, LF nel repository). */
export const impronta = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");
export const improntaDelTesto = (t: string): string => impronta(Buffer.from(t.replaceAll("\r\n", "\n"), "utf8"));

/** Larghezza e altezza di un PNG, dalla sua intestazione; `undefined` se non è un PNG. */
export function dimensioniDelPng(b: Uint8Array): { larghezza: number; altezza: number } | undefined {
  const firma = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || firma.some((x, i) => b[i] !== x)) return undefined;
  const d = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return { larghezza: d.getUint32(16), altezza: d.getUint32(20) };
}

/** Le misure scritte da `--sfondo` in `sfondo.json`. */
export type MisureDelloSfondo = { sorgente: string; png: string; png2x: string; fineDelTesto: number; destraDelTesto: number };

/** Fa i due PNG dalla sorgente con Chromium e ne scrive impronte e misure. */
async function faiLoSfondo(): Promise<void> {
  const { chromium } = await import("@playwright/test");
  const { sorgente, png, png2x, misure: fileDelleMisure } = fileDelloSfondo;
  const browser = await chromium.launch();
  const misure: Partial<MisureDelloSfondo> = { sorgente: improntaDelTesto(readFileSync(sorgente, "utf8")) };
  try {
    for (const scala of [1, 2]) {
      const page = await browser.newPage({ viewport: { width: sfondo.larghezza, height: sfondo.altezza }, deviceScaleFactor: scala });
      await page.goto(pathToFileURL(sorgente).href);
      const m = await page.evaluate(() => {
        const passi = document.querySelector(".passi")!;
        const r = document.createRange();
        r.selectNodeContents(passi);
        const destra = Math.max(...[...r.getClientRects()].map((x) => x.right));
        return { fine: Math.ceil(passi.getBoundingClientRect().bottom), destra: Math.ceil(destra) };
      });
      const file = scala === 1 ? png : png2x;
      await page.screenshot({ path: file });
      const b = readFileSync(file);
      if (scala === 1) Object.assign(misure, { png: impronta(b), fineDelTesto: m.fine, destraDelTesto: m.destra });
      else misure.png2x = impronta(b);
      console.log(`${file}: ${JSON.stringify(dimensioniDelPng(b))}, il testo finisce a ${m.fine} e arriva a destra a ${m.destra}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  writeFileSync(fileDelleMisure, `${JSON.stringify(misure, null, 2)}\n`);
}

if (import.meta.main) {
  if (process.argv.slice(2).join(" ") !== "--sfondo") {
    console.error("uso: bun ./strumenti/mac/finestra-del-disco.ts --sfondo");
    process.exit(2);
  }
  await faiLoSfondo();
}
