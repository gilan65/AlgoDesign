// La piattaforma, per ciò che l'interfaccia fa diverso sul Mac: i tasti scritti coi simboli del Mac e col Cmd (⌘)
// al posto di Ctrl, ⌫ che elimina (la tastiera del Mac non ha Canc), il menu in cima allo schermo. Una sola fonte: il
// motore. Quello del Mac (il WebKit di macOS) si presenta come «Macintosh»; WebView2 dice «Windows», WebKitGTK
// «Linux». Le prove la cambiano col motore (`userAgent` di Playwright) o, sotto happy-dom, con `navigator.userAgent`.
import type { Sistema } from "../core/registrazione/formato";

export const sulMac = (): boolean => navigator.userAgent.includes("Macintosh");

/** I tasti funzione che macOS tiene per sé anche con `fn` (F9 Mission Control, F10 le finestre dell'app, F11 la scrivania: provato
 * sulla tastiera di un MacBook) e quelli che sul Mac ne fanno le veci. */
export const TASTI_DEL_MAC: Readonly<Record<string, string>> = { F9: "F8", F10: "F6", F11: "F7" };

/** Il tasto funzione col nome che ha fuori dal Mac: lì F6 vale F10, F7 F11, F8 F9. Chi ha liberato gli altri li usa ancora. */
export const tastoFunzione = (key: string, mac = sulMac()): string => (mac ? (Object.keys(TASTI_DEL_MAC).find((t) => TASTI_DEL_MAC[t] === key) ?? key) : key);

/** Le barre di scorrimento sul Mac (la scelta delle Impostazioni, `BarreDiScorrimento`): il segno sulla radice della
 * pagina, che `tema.css` legge per disegnarle sempre («sempre») e i fogli delle finestre per non disegnarle
 * («scorrendo»). Fuori dal Mac nessun segno: le barre si vedono già. */
export function segnaLeBarre(radice: HTMLElement, barre: "sempre" | "scorrendo", mac = sulMac()): void {
  if (mac) radice.dataset.barre = barre;
  else delete radice.dataset.barre;
}

/** Il sistema per il file di una segnalazione: un valore di un elenco chiuso, mai il testo che il motore dice di sé. */
export const sistemaDelMotore = (): Sistema => (sulMac() ? "macos" : navigator.userAgent.includes("Windows") ? "windows" : "linux");
