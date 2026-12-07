// La piattaforma, per ciò che l'interfaccia fa diverso sul Mac: i tasti scritti coi simboli del Mac e col Cmd (⌘)
// al posto di Ctrl, ⌫ che elimina (la tastiera del Mac non ha Canc), il menu in cima allo schermo. Una sola fonte: il
// motore. Quello del Mac (il WebKit di macOS) si presenta come «Macintosh»; WebView2 dice «Windows», WebKitGTK
// «Linux». Le prove la cambiano col motore (`userAgent` di Playwright) o, sotto happy-dom, con `navigator.userAgent`.
import type { Sistema } from "../core/registrazione/formato";

export const sulMac = (): boolean => navigator.userAgent.includes("Macintosh");

/** Le barre di scorrimento sul Mac (la scelta delle Impostazioni, `BarreDiScorrimento`): il segno sulla radice della
 * pagina, che `tema.css` legge per disegnarle sempre («sempre») e i fogli delle finestre per non disegnarle
 * («scorrendo»). Fuori dal Mac nessun segno: le barre si vedono già. */
export function segnaLeBarre(radice: HTMLElement, barre: "sempre" | "scorrendo", mac = sulMac()): void {
  if (mac) radice.dataset.barre = barre;
  else delete radice.dataset.barre;
}

/** Il sistema per il file di una segnalazione: un valore di un elenco chiuso, mai il testo che il motore dice di sé. */
export const sistemaDelMotore = (): Sistema => (sulMac() ? "macos" : navigator.userAgent.includes("Windows") ? "windows" : "linux");
