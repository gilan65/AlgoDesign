// Dove mostrare l'avviso perché non copra una forma del flowchart: un blocco, «Inizio», «Fine», una parte di un ciclo, un
// valore iniziale, né finisca sotto la guida aperta. Il suo posto è in basso, al centro della vista; se lì sta sopra una forma si prova in un angolo della
// vista, dal più vicino, con una larghezza più stretta. Nessun angolo libero: resta il suo posto.
//
// Si misura sull'elemento vero: la larghezza provata si scrive nel suo stile, si legge il riquadro e si rimette com'era,
// prima che il motore disegni.
//
// I «+» (dove si inseriscono i blocchi) si lasciano liberi se si può; se no bastano le forme; se nemmeno così c'è un posto,
// bastano i blocchi, che si scelgono e si modificano.
//
// CHE COSA NON GUARDA: le frecce; ciò che compare scorrendo dopo.

/** Le larghezze dell'avviso in un angolo, nell'ordine in cui si provano: nella prima le frasi più lunghe stanno in cinque o
 * sei righe, la seconda entra accanto a un flowchart largo. */
const LARGHEZZE = [280, 200] as const;
/** Ciò che la misura scrive nello stile dell'avviso, e poi rimette com'era. */
const PROPRIETA = ["left", "top", "bottom", "translate", "maxWidth"] as const;
/** Lo spazio dal bordo della vista. */
const MARGINE = 12;

interface Riquadro {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** Lo spazio fra l'avviso e un blocco: senza, un bordo sta sull'altro. */
const ARIA = 6;

const siToccano = (a: Riquadro, b: Riquadro) => a.left - ARIA < b.right && b.left - ARIA < a.right && a.top - ARIA < b.bottom && b.top - ARIA < a.bottom;

export function angoloLibero(avviso: HTMLElement, tela: HTMLElement, area: { readonly centro: number; readonly larghezza: number }): { left: number; top: number; larghezza: number } | null {
  const t = tela.getBoundingClientRect();
  const riquadri = (quali: string) => [...tela.querySelectorAll(quali)].map((b) => b.getBoundingClientRect());
  // Ogni forma disegnata ha `data-forma`; `data-blocco` sta solo sui blocchi che si scelgono.
  const forme = riquadri("[data-forma]");
  const blocchi = riquadri("[data-blocco]");
  // La guida aperta sta sopra l'avviso: sotto di lei non si vedrebbe.
  const guida = [...document.querySelectorAll("[data-finestra-guida]")].map((g) => g.getBoundingClientRect());
  const libero = (r: Riquadro, da: readonly Riquadro[]) => ![...guida, ...da].some((b) => siToccano(r, b));
  const tutto = [...forme, ...riquadri("[data-punto]")];
  // Una proprietà alla volta: l'attributo `style` intero la pagina costruita non lo lascia scrivere (la sua politica di
  // sicurezza, `style-src 'self'`), e l'avviso resterebbe nell'angolo in alto, sopra i comandi.
  const prima = PROPRIETA.map((p) => avviso.style[p]);
  const misura = (stile: Partial<CSSStyleDeclaration>): DOMRect => {
    Object.assign(avviso.style, stile);
    return avviso.getBoundingClientRect();
  };
  try {
    const alSuoPosto = misura({ left: `${area.centro}px`, top: "auto", bottom: "", translate: "", maxWidth: `min(40rem, ${Math.max(0, area.larghezza - 24)}px)` });
    if (libero(alSuoPosto, tutto)) return null;
    const posti = LARGHEZZE.flatMap((l) => {
      const larghezza = Math.min(l, t.width - 2 * MARGINE);
      const { width, height } = misura({ left: "0px", top: "0px", bottom: "auto", translate: "none", maxWidth: `${larghezza}px` });
      // Dentro la parte che si vede: le barre di scorrimento della vista restano libere.
      const [sinistra, destra] = [t.left + MARGINE, t.left + tela.clientWidth - MARGINE - width];
      const [sopra, sotto] = [t.top + MARGINE, t.top + tela.clientHeight - MARGINE - height];
      if (destra < sinistra || sotto < sopra) return [];
      return [sotto, sopra].flatMap((top) => [sinistra, destra].map((left) => ({ left, top, right: left + width, bottom: top + height, larghezza })));
    });
    for (const da of [tutto, forme, blocchi]) {
      if (libero(alSuoPosto, da)) return null;
      const posto = posti.find((p) => libero(p, da));
      if (posto) return { left: Math.round(posto.left), top: Math.round(posto.top), larghezza: posto.larghezza };
    }
    return null;
  } finally {
    PROPRIETA.forEach((p, i) => (avviso.style[p] = prima[i]!));
  }
}
