// Un trascinamento che parte da ciò che non si seleziona (la maniglia di un avviso, l'intestazione di una colonna, il
// flowchart) non seleziona nemmeno il testo vicino. `user-select: none` toglie dalla selezione l'elemento da cui si parte,
// ma il WebKit ne comincia lo stesso una sul testo accanto (visto nell'app su Ubuntu: la riga di stato, le altre
// intestazioni, le righe della tabella). Un meccanismo solo per tutta la pagina, e nessuna eccezione nei componenti: ciò che
// non si seleziona lo dice già il foglio di stile.
//
// CHE COSA NON GUARDA: una selezione coi tasti, e quella che comincia da un testo e passa sopra ciò che non si seleziona.

/** Il punto premuto non si seleziona, per il foglio di stile. Il WebKit conosce solo la proprietà col prefisso. */
function nonSiSeleziona(bersaglio: EventTarget | null): boolean {
  if (!(bersaglio instanceof Element)) return false;
  const s = getComputedStyle(bersaglio);
  return [s.getPropertyValue("-webkit-user-select"), s.getPropertyValue("user-select")].includes("none");
}

/** Installa la regola sul documento; restituisce la funzione che la toglie. */
export function nienteSelezioneDalTrascinamento(documento: Document = document): () => void {
  let daUnPuntoNonSelezionabile = false;
  const premuto = (e: MouseEvent) => {
    daUnPuntoNonSelezionabile = nonSiSeleziona(e.target);
  };
  const lasciato = () => {
    daUnPuntoNonSelezionabile = false;
  };
  const comincia = (e: Event) => {
    if (daUnPuntoNonSelezionabile) e.preventDefault();
  };
  documento.addEventListener("mousedown", premuto, true);
  documento.addEventListener("mouseup", lasciato, true);
  documento.addEventListener("selectstart", comincia, true);
  return () => {
    documento.removeEventListener("mousedown", premuto, true);
    documento.removeEventListener("mouseup", lasciato, true);
    documento.removeEventListener("selectstart", comincia, true);
  };
}
