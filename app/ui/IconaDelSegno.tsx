// Il segno del controllo da vedere, in una riga di testo (la vista dei dati): l'avviso un triangolo col punto esclamativo
// (⚠), l'errore un tondo col punto esclamativo, dei colori del tema; diversi dal «?» dell'aiuto. Disegnato e non scritto:
// il carattere ⚠ in certi sistemi esce come un'emoji colorata. Il nome lo dà chi lo contiene (il pulsante della riga).
import type { ReactElement } from "react";
import stili from "./Spiegazione.module.css";

export function IconaDelSegno({ genere }: { genere: "errore" | "avviso" }): ReactElement {
  return (
    <svg className={stili.icona} viewBox="0 0 16 16" aria-hidden="true" data-forma-del-segno={genere === "avviso" ? "triangolo" : "tondo"}>
      {genere === "avviso" ? <polygon className={stili.fondoAvviso} points="8,1 15.5,14.5 0.5,14.5" /> : <circle className={stili.fondoErrore} cx="8" cy="8" r="7.5" />}
      <rect className={stili.punto} x="7" y={genere === "avviso" ? 5.2 : 3.5} width="2" height={genere === "avviso" ? 5 : 6} rx="1" />
      <circle className={stili.punto} cx="8" cy={genere === "avviso" ? 12.3 : 12} r="1.15" />
    </svg>
  );
}
