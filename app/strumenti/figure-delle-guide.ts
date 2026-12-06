// Le figure delle guide (`docs/img/`) nel pacchetto di Windows e nell'archivio di Linux: si copiano accanto alle guide,
// in `guide/img/`, le sole figure che i testi Markdown del pacchetto citano, così i collegamenti `img/…` delle guide
// valgono uguali nel repository e nel pacchetto, e le figure copiate si confrontano con quelle citate, per elementi e nei
// due versi: una figura citata e non copiata è un'immagine che manca, una copiata e non citata è un file in più. Le figure
// si riconoscono in Markdown e in HTML (`<img src="…">`): i due README, copiati con `guide/` al posto di `docs/`
// (`readmeNelPacchetto`), portano con sé la
// finestra in pausa e il primo avvio su Windows e sul Mac. Si copiano le sole citate, non la cartella intera. Che
// `docs/img/` abbia solo figure citate (dai documenti di `docs/` o dai due README) lo dice `figure-delle-guide.test.ts`.
//
// Che cosa NON guarda: il contenuto delle figure (un'immagine vecchia resta verde) e i testi fuori dalla radice del
// pacchetto e da `guide/`.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { cartellaDelleFigure, cartellaDelleGuide, figureCitate } from "./elenco-del-pacchetto";

/** I file di una cartella e delle sue sottocartelle, coi percorsi relativi a lei e le barre in avanti, in ordine. */
export function fileDi(cartella: string): string[] {
  return readdirSync(cartella, { recursive: true, withFileTypes: true })
    .filter((v) => v.isFile())
    .map((v) => join(v.parentPath, v.name).slice(cartella.length + 1).replaceAll("\\", "/"))
    .sort();
}

/** Le differenze fra le figure citate e quelle che ci sono, in parole; vuote se coincidono. */
export function differenzeDelleFigure(citate: readonly string[], presenti: readonly string[]): string[] {
  return [
    ...citate.filter((c) => !presenti.includes(c)).map((c) => `citata e assente ${c}`),
    ...presenti.filter((p) => !citate.includes(p)).map((p) => `presente e non citata ${p}`),
  ];
}

/** Le figure citate dai testi Markdown al primo livello di una cartella, senza ripetizioni, in ordine. */
export function citateNellaCartella(cartella: string): string[] {
  const testi = readdirSync(cartella).filter((f) => f.endsWith(".md"));
  return [...new Set(testi.flatMap((f) => figureCitate(readFileSync(join(cartella, f), "utf8"))))].sort();
}

/** Copia dal `docs/` del repository le figure citate dai testi del pacchetto e confronta le copiate con le citate. I
 * testi sono quelli della radice (i README, che citano `guide/img/…`) e quelli di `guide/` (le guide, che citano
 * `img/…` accanto a loro): i percorsi si contano dalla radice del pacchetto, e le figure vanno in `guide/img/`. */
export function copiaLeFigure(repository: string, cartella: string): { copiate: number; citate: number; differenze: string[] } {
  const guide = join(cartella, cartellaDelleGuide);
  const destinazione = join(guide, cartellaDelleFigure);
  const citate = [
    ...new Set([...citateNellaCartella(cartella), ...(existsSync(guide) ? citateNellaCartella(guide).map((c) => `${cartellaDelleGuide}/${c}`) : [])]),
  ].sort();
  for (const c of citate) {
    // Solo le figure dentro `guide/` vengono da `docs/`: una citata altrove resta senza copia e la dice il confronto.
    if (!c.startsWith(`${cartellaDelleGuide}/`)) continue;
    const sorgente = join(repository, "docs", c.slice(cartellaDelleGuide.length + 1));
    if (!existsSync(sorgente)) continue;
    mkdirSync(dirname(join(cartella, c)), { recursive: true });
    cpSync(sorgente, join(cartella, c));
  }
  const copiate = existsSync(destinazione) ? fileDi(destinazione).map((f) => `${cartellaDelleGuide}/${cartellaDelleFigure}/${f}`) : [];
  return { copiate: copiate.length, citate: citate.length, differenze: differenzeDelleFigure(citate, copiate) };
}
