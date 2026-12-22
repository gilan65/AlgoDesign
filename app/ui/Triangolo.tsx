// I triangoli dell'app, disegnati e non scritti: 8 × 5 pixel, pieni del colore del testo (il carattere era di 5 × 3, troppo
// piccolo per accorgersene). Dicono dove va il contenuto col clic, in un significato solo:
// - `SegnoDiApertura`: ciò che si apre lì sotto ha ▼ da chiuso e ▲ da aperto; ciò che si apre di lato (i gruppi della tabella di
//   traccia) ▶ e ◀, perché nell'intestazione di una colonna ▼ sembra «ordina»;
// - `Triangolo` da solo: «apre un menu» nella barra, girato a destra nella voce che apre un altro menu.
// Per spostare una riga ci sono ↑ e ↓, mai i triangoli. Gli ausili lo stato lo leggono da `aria-expanded`: il segno non è nel nome.
import { useState, type ReactElement, type ReactNode } from "react";
import stili from "./Triangolo.module.css";

const forme = {
  giu: { larga: 8, alta: 5, d: "M0 0H8L4 5Z" },
  su: { larga: 8, alta: 5, d: "M0 5H8L4 0Z" },
  destra: { larga: 5, alta: 8, d: "M0 0V8L5 4Z" },
  sinistra: { larga: 5, alta: 8, d: "M5 0V8L0 4Z" },
} as const;

export function Triangolo({ verso, className = "" }: { verso: keyof typeof forme; className?: string | undefined }): ReactElement {
  const { larga, alta, d } = forme[verso];
  return (
    <span className={`${stili.triangolo} ${className}`} data-triangolo={verso} aria-hidden="true">
      <svg viewBox={`0 0 ${larga} ${alta}`} width={larga} height={alta} focusable="false">
        <path d={d} />
      </svg>
    </span>
  );
}

/** Il segno di ciò che si apre e si chiude: dopo il testo, o `prima` del nome nelle righe di un elenco. */
export function SegnoDiApertura({ aperto, diLato = false, prima = false }: { aperto: boolean; diLato?: boolean; prima?: boolean }): ReactElement {
  const verso = diLato ? (aperto ? "sinistra" : "destra") : aperto ? "su" : "giu";
  return <Triangolo verso={verso} className={prima ? stili.prima : stili.dopo} />;
}

/** Un `details` col segno dell'app al posto del triangolo del motore, che da aperto punta in basso. Lo stato è suo, o di chi lo
 * monta se dà `aperto` e `cambia`. */
export function Dettagli({ nome, className, aperto, cambia, children }: { nome: string; className?: string | undefined; aperto?: boolean; cambia?: (aperto: boolean) => void; children: ReactNode }): ReactElement {
  const [suo, setSuo] = useState(false);
  const ora = aperto ?? suo;
  return (
    <details className={className} open={ora} onToggle={(e) => (cambia ?? setSuo)(e.currentTarget.open)}>
      <summary className={stili.sommario}>
        {nome}
        <SegnoDiApertura aperto={ora} />
      </summary>
      {children}
    </details>
  );
}
