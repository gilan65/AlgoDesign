// La stampa sul Mac e su Linux, col guscio: un gruppo di fogli alla volta su un file, poi le righe in alto e in basso, poi
// il pannello di stampa del sistema sul PDF composto. Il motore lì dà a ogni stampa un verso solo e non legge le regole
// `@page`: i margini li dà il guscio, il verso il gruppo, le righe una seconda stampa a margini zero.
//
// Il contratto col guscio (`shell/src/stampa.rs`), due comandi:
// - `stampa_gruppo`: stampa su un file ciò che la pagina mostra adesso, col verso e i margini dati (in millimetri), senza
//   finestre, e risponde quanti fogli sono usciti, solo quando il motore ha finito (`afterprint` compreso). `parte` è
//   `contenuto` o `righe`, `indice` il posto del gruppo nella sua parte, da 0; il primo del contenuto comincia una stampa
//   nuova, e ciò che resta di quella di prima si butta;
// - `apri_stampa`: compone i gruppi già stampati (quanti del contenuto, quanti delle righe), apre il pannello col nome dato
//   per il file e risponde quando il pannello si è chiuso, dopo la stampa o con «Annulla».
// Un errore di uno dei due ferma tutto e torna a chi ha chiesto la stampa.
//
// CHE COSA NON FA: decidere i gruppi (`gruppi.ts`), disegnarli (`mostra`, di chi chiama).
import { invoke } from "@tauri-apps/api/core";
import { sistemaDelMotore } from "../piattaforma";
import { fogliDelleSezioni, gruppiDellaStampa, gruppiDiRighe, type RigheDelFoglio } from "./gruppi";
import { MARGINI, type Sezione } from "./parti";
import { marginiInMillimetri, type Margini } from "./stampa-del-mac";

/** Che cosa mostra la pagina stampata: tutto (la stampa del motore), le sezioni di un gruppo, o le sole righe. */
export type VistaDellaStampa =
  | { readonly genere: "intera" }
  | { readonly genere: "gruppo"; readonly sezioni: readonly number[] }
  | { readonly genere: "righe"; readonly fogli: readonly RigheDelFoglio[] };

// Come in `file.ts`: la finzione di Playwright imposta `__TAURI_INTERNALS__` e non `isTauri`.
const nelGuscio = () => "__TAURI_INTERNALS__" in window;

/** Il motore dà un verso solo a ogni stampa: ovunque tranne Windows. */
export const unVersoPerStampa = () => sistemaDelMotore() !== "windows";

/** La stampa passa dai gruppi: nel guscio, sul Mac e su Linux. */
export const siStampaAGruppi = () => nelGuscio() && unVersoPerStampa();

/** I margini del contenuto: quelli della pagina, con un millimetro in meno sotto. Il flowchart è alto quanto l'area, e coi 18
 * millimetri l'arrotondamento di questi motori lo fa uscire su un foglio in più (misurato). */
export const marginiDelContenuto: Margini = { ...marginiInMillimetri(MARGINI), sotto: 17 };
const nessunMargine: Margini = { sopra: 0, destra: 0, sotto: 0, sinistra: 0 };

const stampaIlGruppo = (parte: "contenuto" | "righe", indice: number, orizzontale: boolean, m: Margini) =>
  invoke<number>("stampa_gruppo", { parte, indice, orizzontale, sopra: m.sopra, destra: m.destra, sotto: m.sotto, sinistra: m.sinistra });

const apriLaStampa = (contenuto: number, righe: number, nome: string) => invoke<void>("apri_stampa", { contenuto, righe, nome });

/** Stampa le sezioni a gruppi. `mostra` disegna una vista e risponde quando il motore può impaginarla; `righe` dà le righe di
 * ogni foglio dai fogli usciti per sezione; `pronta` si chiama subito prima del pannello. Finisce quando il pannello si
 * chiude. */
export async function stampaAGruppi(d: {
  readonly sezioni: readonly Sezione[];
  readonly nome: string;
  readonly mostra: (vista: VistaDellaStampa) => Promise<void>;
  readonly righe: (fogli: readonly number[]) => readonly RigheDelFoglio[];
  readonly pronta: () => void;
}): Promise<void> {
  const gruppi = gruppiDellaStampa(d.sezioni);
  const contati: number[] = [];
  for (const [i, g] of gruppi.entries()) {
    await d.mostra({ genere: "gruppo", sezioni: g.sezioni });
    contati.push(await stampaIlGruppo("contenuto", i, g.orizzontale, marginiDelContenuto));
  }
  const righe = gruppiDiRighe(d.righe(fogliDelleSezioni(gruppi, contati)));
  for (const [i, fogli] of righe.entries()) {
    await d.mostra({ genere: "righe", fogli });
    const usciti = await stampaIlGruppo("righe", i, fogli[0]!.orizzontale, nessunMargine);
    if (usciti !== fogli.length) throw new Error(`righe ${i + 1}: ${usciti} fogli invece di ${fogli.length}`);
  }
  d.pronta();
  await apriLaStampa(gruppi.length, righe.length, d.nome);
}
