// Il suggerimento di un pulsante premuto si ritira, finché il puntatore del mouse non lo lascia. I suggerimenti sono quelli
// del motore (l'attributo `title`): il motore li disegna sopra la pagina, non sa che il clic ha aperto qualcosa, e il
// suggerimento restava sopra il menu appena aperto, sopra la prima voce di «Altre opzioni» o in mezzo alla finestra
// quando il pulsante non c'era più. Un meccanismo solo per tutti i pulsanti, qui, e nessuna eccezione nei componenti.
//
// Alla PRESSIONE, non al clic: il motore ha il tempo di toglierlo prima che un'azione lunga (la preparazione della
// stampa) lo fermi sullo schermo. Il testo diventa vuoto invece di sparire: un `title` vuoto non mostra nulla e non
// lascia passare quello di un elemento più in alto, e se intanto il componente lo cambia («Altre opzioni» aperta) o lo
// toglie, l'osservatore se ne accorge, e al ritorno c'è il testo nuovo. Chi usa la tastiera non perde nulla: senza
// pressione non si ritira niente.
//
// Torna quando il puntatore del mouse si è MOSSO e sta fuori dal rettangolo del pulsante, mai per un `pointerover` o un
// `pointerout`: il motore li manda anche a mano ferma, se è la pagina a muoversi sotto. Un menu che si apre nasce per un
// istante nell'angolo della finestra, copre il pulsante e poi va al suo posto (misurato in Chromium), e una finestra che
// cresce sposta i suoi pulsanti: il suggerimento tornava subito.
//
// CHE COSA NON GUARDA: ciò che non è un pulsante o una voce di menu (le celle col testo intero nel `title`, le etichette);
// un pulsante spento, il cui suggerimento dice perché lo è; una finestra aperta coi tasti col puntatore del mouse fermo su
// un pulsante.

const PULSANTI = 'button, summary, [role="button"], [role^="menuitem"]';

/** L'elemento col suggerimento da ritirare per una pressione su `bersaglio`, o `null`: il pulsante, o la sua parte che
 * porta il `title`. */
export function elementoColSuggerimento(bersaglio: EventTarget | null): Element | null {
  if (!(bersaglio instanceof Element)) return null;
  const pulsante = bersaglio.closest(PULSANTI);
  if (!pulsante || pulsante.matches(':disabled, [aria-disabled="true"]')) return null;
  const conTitolo = bersaglio.closest("[title]");
  return conTitolo !== null && pulsante.contains(conTitolo) ? conTitolo : null;
}

/** Ritira il suggerimento di `elemento`; restituisce la funzione che glielo ridà, col testo che nel frattempo è cambiato. */
function ritira(elemento: Element): () => void {
  let testo = elemento.getAttribute("title");
  const leggi = () => {
    const ora = elemento.getAttribute("title");
    if (ora === "") return;
    testo = ora;
    if (ora !== null) elemento.setAttribute("title", "");
  };
  elemento.setAttribute("title", "");
  const osservatore = new MutationObserver(leggi);
  osservatore.observe(elemento, { attributes: true, attributeFilter: ["title"] });
  return () => {
    // Un cambio di questo stesso giro, che l'osservatore non ha ancora ricevuto.
    leggi();
    osservatore.disconnect();
    if (testo !== null) elemento.setAttribute("title", testo);
  };
}

/** Installa il ritiro dei suggerimenti sul documento; restituisce la funzione che lo toglie. */
export function suggerimentiAlClic(documento: Document = document): () => void {
  let ritirato: { elemento: Element; x: number; y: number; ridai: () => void } | null = null;
  const ridai = () => {
    ritirato?.ridai();
    ritirato = null;
  };
  const premuto = (e: PointerEvent) => {
    const elemento = elementoColSuggerimento(e.target);
    if (elemento !== null && ritirato?.elemento === elemento) return;
    ridai();
    if (elemento !== null) ritirato = { elemento, x: e.clientX, y: e.clientY, ridai: ritira(elemento) };
  };
  const mosso = (e: PointerEvent) => {
    if (ritirato === null || (e.clientX === ritirato.x && e.clientY === ritirato.y)) return;
    const r = ritirato.elemento.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) ridai();
  };
  documento.addEventListener("pointerdown", premuto, true);
  documento.addEventListener("pointermove", mosso, true);
  return () => {
    ridai();
    documento.removeEventListener("pointerdown", premuto, true);
    documento.removeEventListener("pointermove", mosso, true);
  };
}
