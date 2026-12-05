// La dimensione di tutta l'interfaccia: lo zoom della pagina, che fa il guscio (contratto in `app/shell/src/zoom.rs`).
// Sei passi, gli stessi nelle Impostazioni, nel pulsantino accanto alla lingua e coi tasti: Ctrl + sale di un passo,
// Ctrl − scende, Ctrl 0 torna al 100% (sul Mac il tasto Comando). I tasti dello zoom propri della WebView sono spenti: li
// gestisce l'app, e la scelta sta nelle preferenze. Mai cambiando la misura del carattere della radice o le variabili
// del tema: margini e larghezze in `rem` si restringerebbero, e una colonna andrebbe a capo a metà parola.
// Fuori dal guscio (il server di sviluppo nel browser) non si manda nulla: lo zoom resta quello del browser.
import { invoke } from "@tauri-apps/api/core";
import { sulMac } from "./piattaforma";

/** I passi, come stanno nelle preferenze («100» … «200»). */
export const PASSI_DELLO_ZOOM = ["100", "110", "125", "150", "175", "200"] as const;
export type ZoomDellInterfaccia = (typeof PASSI_DELLO_ZOOM)[number];

/** Il fattore di un passo (1, 1,1, 1,25 …), quello che il guscio riceve. */
export const fattoreDelloZoom = (z: ZoomDellInterfaccia): number => Number(z) / 100;

/** Il passo dopo nel verso dato, fermo ai due capi. */
export function passoVicino(z: ZoomDellInterfaccia, verso: -1 | 1): ZoomDellInterfaccia {
  const i = PASSI_DELLO_ZOOM.indexOf(z);
  return PASSI_DELLO_ZOOM[Math.min(PASSI_DELLO_ZOOM.length - 1, Math.max(0, i + verso))]!;
}

/** I tasti dello zoom: Ctrl + (il tasto «+», il «+» del tastierino, e «=» dove il «+» sta sopra di lui, come nella
 * tastiera americana), Ctrl − (anche del tastierino), Ctrl 0 (anche del tastierino); sul Mac il solo tasto Comando.
 * Maiusc è ammesso: in certe tastiere il «+» si scrive con lui. Nella tastiera italiana «=» è Maiusc+0: lì `code` è
 * «Digit0», e il tasto vale come Ctrl 0 solo senza Maiusc (con Maiusc non fa nulla). */
export function comandoDelloZoom(e: { key: string; code?: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }, mac = sulMac()): "ingrandisci" | "rimpicciolisci" | "cento" | null {
  const conIlComando = mac ? e.metaKey : e.ctrlKey || e.metaKey;
  if (!conIlComando || e.altKey) return null;
  if (e.key === "+" || e.code === "NumpadAdd" || (e.key === "=" && e.code === "Equal")) return "ingrandisci";
  if (e.key === "-" || e.key === "_" || e.code === "NumpadSubtract") return "rimpicciolisci";
  if (!e.shiftKey && (e.key === "0" || e.code === "Numpad0")) return "cento";
  return null;
}

// Come in `preferenze.ts`: la finzione di Playwright imposta `__TAURI_INTERNALS__` e non `isTauri`.
const nelGuscio = () => "__TAURI_INTERNALS__" in window;

/** Chiede al guscio la dimensione dell'interfaccia. */
export async function impostaZoom(z: ZoomDellInterfaccia): Promise<void> {
  if (nelGuscio()) await invoke("imposta_zoom", { fattore: fattoreDelloZoom(z) });
}
