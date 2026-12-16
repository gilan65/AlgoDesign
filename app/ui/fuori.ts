// I campi aperti (di un blocco, la scheda di un dato) si confermano quando l'utente va altrove, come lasciare
// una cella di un foglio di calcolo: un clic fuori, o il fuoco che esce con la tastiera (Tab, Maiusc+Tab).
//
// Il fuoco che entra in un elemento della pagina fuori dai campi li conferma. Uscendo dall'ultimo controllo il
// fuoco va invece al corpo della pagina, senza entrare in nulla (`relatedTarget` nullo, misurato in Chromium e
// WebKit): lì si guarda al giro dopo dove sta. Non confermano:
// - un controllo dei campi che sparisce mentre ha il fuoco (Chromium manda il `focusout` anche lì, col
//   controllo ancora nella pagina; WebKit no): al giro dopo non c'è più;
// - un clic dentro i campi su un pulsante o una casella, che in WebKit non prende il fuoco (va al corpo);
// - la finestra che perde il fuoco: il fuoco resta nel campo, e l'utente ci torna;
// - la pressione su un pulsante che conferma lui (`data-conferma-lui`, per esempio «Aggiungi un dato»): i campi
//   confermati alla pressione si restringerebbero e sposterebbero il pulsante prima del rilascio, e il clic
//   andrebbe perso. Quel pulsante non prende il fuoco e conferma i campi aperti prima di agire;
// - la pressione su una barra di scorrimento (quella del pannello, per arrivare ai campi più in basso): scorrere non è
//   andare altrove;
// - la pressione di un pulsante del mouse che non è il primo (il tasto destro), né il fuoco che sposta: apre un menu
//   dove sta il puntatore, e i campi confermati alla pressione si chiuderebbero e porterebbero sotto il puntatore
//   un'altra riga prima del menu (misurato: il menu si apriva sul caso salito sotto il puntatore).
//
// IL DOPPIO CLIC su un'altra riga (un dato, un record, un test): la prima pressione conferma, la scheda si chiude e le righe
// sotto di lei salgono; la seconda cadrebbe su un'altra riga e aprirebbe quella, o nulla (misurato: dal primo test al
// secondo si apriva il terzo, dal primo record al secondo un dato). Le righe che si aprono col doppio clic portano
// `data-si-apre`, e il doppio clic apre quella premuta la prima volta. I blocchi del flowchart no: i campi di un blocco
// gli stanno sopra, e chiudendosi non spostano nulla. Lo stesso per una pressione sola su un comando di quelle righe (il
// segno d'errore, il «⋯»): il rilascio cadrebbe su un'altra riga, e il clic è del comando premuto (`seguiLaPressione`).
import { useEffect, useRef, type RefObject } from "react";
import { sulMac } from "./piattaforma";

/** La pressione cade sulla barra di scorrimento dell'elemento che la riceve: oltre la sua area dei contenuti, dalla parte
 * in cui scorre. */
function sullaBarra(e: PointerEvent): boolean {
  const toccato = e.target;
  if (!(toccato instanceof Element)) return false;
  const r = toccato.getBoundingClientRect();
  const x = e.clientX - r.left - toccato.clientLeft;
  const y = e.clientY - r.top - toccato.clientTop;
  return (toccato.scrollHeight > toccato.clientHeight && x >= toccato.clientWidth) || (toccato.scrollWidth > toccato.clientWidth && y >= toccato.clientHeight);
}

/** La riga che si apre col doppio clic sotto la pressione, se non cade su un suo comando (il segno, il «⋯», una casella), che
 * fa il suo lavoro. */
const chiSiApre = (n: EventTarget | null): Element | null => (n instanceof Element && !n.closest("button, input, select, a") ? n.closest("[data-si-apre]") : null);

/** Il doppio clic cominciato con una pressione che ha confermato i campi aperti: la riga premuta la prima volta, e quella
 * dell'ultima pressione, finché non si sa se comincia un clic nuovo. */
let gesto: { premuta: Element | null; ultima: Element | null } | null = null;

function seguiIlDoppioClic(premuta: Element | null): void {
  if (gesto) {
    gesto.ultima = premuta;
    return;
  }
  if (!premuta) return;
  const g = (gesto = { premuta: null as Element | null, ultima: premuta as Element | null });
  const finisci = () => {
    gesto = null;
    document.removeEventListener("mousedown", secondo, true);
    document.removeEventListener("click", secondo, true);
    document.removeEventListener("dblclick", secondo, true);
  };
  // `detail` conta i clic nello stesso punto: 1 un clic nuovo, 2 il secondo di un doppio clic. Il secondo non arriva a ciò
  // che è salito sotto il puntatore del mouse (un'altra riga, «Aggiungi un dato»).
  const secondo = (e: MouseEvent) => {
    if (e.type === "mousedown" && e.detail < 2) {
      g.premuta = g.ultima;
      g.ultima = null;
      if (!g.premuta) finisci();
      return;
    }
    if (e.detail < 2) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.type !== "dblclick") return;
    finisci();
    if (g.premuta?.isConnected) g.premuta.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true, detail: 2 }));
  };
  document.addEventListener("mousedown", secondo, true);
  document.addEventListener("click", secondo, true);
  document.addEventListener("dblclick", secondo, true);
}

/** Il comando di una riga che si apre (il segno d'errore, il «⋯», la casella di un test) premuto con una scheda aperta: la
 * conferma la chiude e sposta le righe, e il rilascio cade su un'altra. Se il puntatore del mouse si alza dove il comando
 * era, il clic è suo. */
function seguiLaPressione(premuto: EventTarget | null): void {
  const comando = premuto instanceof Element && premuto.closest("[data-si-apre]") ? premuto.closest<HTMLElement>("button, input") : null;
  if (!comando) return;
  const r = comando.getBoundingClientRect();
  const alRilascio = (e: PointerEvent) => {
    document.removeEventListener("pointerup", alRilascio, true);
    document.removeEventListener("pointercancel", alRilascio, true);
    const li = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (e.type !== "pointerup" || !li || comando.contains(e.target as Node)) return;
    // Il clic che il motore manda a ciò che è salito lì non arriva a nessuno (in alcuni casi non lo manda affatto).
    const altrui = (c: MouseEvent) => {
      c.preventDefault();
      c.stopPropagation();
    };
    document.addEventListener("click", altrui, { capture: true, once: true });
    setTimeout(() => {
      document.removeEventListener("click", altrui, true);
      if (comando.isConnected) comando.click();
    }, 0);
  };
  document.addEventListener("pointerup", alRilascio, true);
  document.addEventListener("pointercancel", alRilascio, true);
}

export function useConfermaFuori(modulo: RefObject<HTMLElement | null>, conferma: (torna: boolean) => void): void {
  // La conferma più recente, letta dagli ascoltatori senza registrarli di nuovo a ogni tasto.
  const confermaOra = useRef(conferma);
  confermaOra.current = conferma;
  useEffect(() => {
    const campi = modulo.current;
    if (!campi) return;
    let montati = true;
    const mac = sulMac();
    // Il fuoco che lascia i campi viene da un clic dentro di loro (fino al tasto seguente); la pressione è di un pulsante
    // che non è il primo, o sul Mac del primo con Ctrl, che lì apre i menu come il tasto destro (fino al tasto o alla
    // pressione seguente).
    let clicDentro = false;
    let secondario = false;
    const dentro = (n: EventTarget | null) => n instanceof Node && campi.contains(n);
    const conferma = (n: EventTarget | null) => n instanceof Element && n.closest("[data-conferma-lui]") !== null;
    const clic = (e: PointerEvent) => {
      secondario = e.button !== 0 || (e.ctrlKey && mac);
      if (secondario) return;
      // Sulla barra di scorrimento come dentro: nemmeno il fuoco che eventualmente esce conferma.
      clicDentro = dentro(e.target) || sullaBarra(e);
      if (clicDentro || conferma(e.target)) return;
      seguiIlDoppioClic(chiSiApre(e.target));
      seguiLaPressione(e.target);
      confermaOra.current(false);
    };
    const tasto = () => {
      clicDentro = false;
      secondario = false;
    };
    const entra = (e: FocusEvent) => {
      if (!secondario && !dentro(e.target)) confermaOra.current(false);
    };
    const esce = (e: FocusEvent) => {
      if (e.relatedTarget !== null || clicDentro || secondario) return;
      const lasciato = e.target as Node;
      setTimeout(() => {
        if (montati && campi.isConnected && lasciato.isConnected && !dentro(document.activeElement)) confermaOra.current(false);
      }, 0);
    };
    document.addEventListener("pointerdown", clic, true);
    document.addEventListener("keydown", tasto, true);
    document.addEventListener("focusin", entra, true);
    campi.addEventListener("focusout", esce);
    return () => {
      montati = false;
      document.removeEventListener("pointerdown", clic, true);
      document.removeEventListener("keydown", tasto, true);
      document.removeEventListener("focusin", entra, true);
      campi.removeEventListener("focusout", esce);
    };
  }, [modulo]);
}
