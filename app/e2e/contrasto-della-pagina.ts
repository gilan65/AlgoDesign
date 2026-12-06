// Il contrasto dei testi fuori dal flowchart, misurato DENTRO la pagina: la funzione è autosufficiente, perché Playwright
// la passa alla pagina come testo. Il contenitore è una finestra aperta (allora si misura solo dentro) o la pagina intera.
// La usa `contrasto-dei-testi.e2e.ts`; il flowchart ha la sua prova (`disegno.e2e.ts`, coi colori di `contrasto.ts`).

export interface TestoMisurato {
  testo: string;
  rapporto: number;
  colore: string;
  fondo: string;
  minimo: number;
  dove: string;
}

/** Il contrasto di ogni testo visibile fuori dal flowchart (il flowchart ha la sua prova): il colore del testo con
 * l'opacità degli antenati, sul fondo DIPINTO sotto di lui (`elementsFromPoint`, dalla posizione dell'elemento in giù),
 * fino a un fondo opaco; i campi col loro valore o il segnaposto. I comandi spenti si contano, non si giudicano. */
export function misuraIlContrasto(radice: Element | null): {
  testi: number;
  sotto: TestoMisurato[];
  minimo: TestoMisurato | null;
  spenti: number;
  nascosti: number;
  fondiDallaPila: number;
  fondiDagliAntenati: number;
  conImmagine: number;
} {
  const r = radice ?? document.body;
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const lum = (c: number[]) => 0.2126 * lin(c[0]!) + 0.7152 * lin(c[1]!) + 0.0722 * lin(c[2]!);
  const rapporto = (a: number[], b: number[]) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
    return (x + 0.05) / (y + 0.05);
  };
  const leggi = (s: string): number[] => {
    const m = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/);
    if (!m) return [0, 0, 0, 0];
    return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  };
  const sopra = (a: number[], b: number[]) => [0, 1, 2].map((i) => a[i]! * a[3]! + b[i]! * (1 - a[3]!)).concat(1);
  const opacita = (e: Element) => {
    let o = 1;
    for (let x: Element | null = e; x; x = x.parentElement) o *= Number(getComputedStyle(x).opacity);
    return o;
  };
  const radiceFondo = leggi(getComputedStyle(document.body).backgroundColor);
  let fondiDallaPila = 0, fondiDagliAntenati = 0, conImmagine = 0, spenti = 0;
  function fondoDi(el: Element, x: number, y: number): number[] {
    const dentro = x >= 0 && y >= 0 && x < innerWidth && y < innerHeight;
    let pila: Element[] = [];
    if (dentro) {
      pila = document.elementsFromPoint(x, y);
      // Gli elementi con pointer-events: none non sono nella pila: si risale al primo antenato che c'è.
      let a: Element | null = el;
      while (a && !pila.includes(a)) a = a.parentElement;
      pila = a ? pila.slice(pila.indexOf(a)) : [];
    }
    if (pila.length === 0) {
      fondiDagliAntenati++;
      for (let a: Element | null = el; a; a = a.parentElement) pila.push(a);
    } else fondiDallaPila++;
    const strati: number[][] = [];
    for (const e of pila) {
      const st = getComputedStyle(e);
      if (st.backgroundImage !== "none" && !st.backgroundImage.startsWith("url")) conImmagine++;
      const c = leggi(st.backgroundColor);
      if (c[3]! > 0) {
        strati.push([c[0]!, c[1]!, c[2]!, c[3]! * opacita(e)]);
        if (c[3]! * opacita(e) >= 1) break;
      }
    }
    let fondo = [...radiceFondo];
    for (const s of strati.reverse()) fondo = sopra(s, fondo);
    return fondo;
  }
  const visibile = (e: Element) => (e as HTMLElement).checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
  const fuori: TestoMisurato[] = [];
  let testi = 0;
  // Un testo che non si vede (tagliato da un riquadro che scorre, coperto da una colonna ferma) non si giudica: si conta.
  // Misurato: cinque celle della tabella di traccia fuori dal riquadro, misurate sul fondo della pagina.
  let nascosti = 0;
  const inVista = (el: Element, x: number, y: number) => {
    // Solo i riquadri che tagliano davvero (il contenuto più grande di loro): il corpo della pagina, alto zero quando
    // l'app sta in un riquadro fisso, toglieva tre testi su quattro (misurato: 2708 → 629).
    for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      if (getComputedStyle(a).overflow === "visible" || getComputedStyle(a).display === "contents") continue;
      // Un riquadro senza misura (display: contents, o nascosto) non taglia nulla: toglieva 1972 testi su 2708.
      if (a.getBoundingClientRect().width < 1 || a.getBoundingClientRect().height < 1) continue;
      if (a.scrollHeight <= a.clientHeight + 1 && a.scrollWidth <= a.clientWidth + 1) continue;
      const q = a.getBoundingClientRect();
      if (x < q.left || x > q.right || y < q.top || y > q.bottom) return false;
    }
    // Chi sta SOPRA il testo non si guarda qui: il controllo con `elementFromPoint` toglieva 2024 testi su 2708 visibili
    // (misurato). Un testo coperto da un altro elemento resta misurato sul fondo dipinto sotto di lui.
    return true;
  };
  const misura = (el: Element, testo: string, rett: DOMRect, colore: string) => {
    const st = getComputedStyle(el);
    // Spento anche il testo sbiadito dell'etichetta di un'opzione spenta (WCAG esclude le parti di un comando spento); il
    // motivo accanto e le note, del colore pieno del testo, restano misurati.
    const sbiadito = el.closest("label:has(> input:disabled)") !== null && (leggi(colore)[3] ?? 1) < 1;
    if (el.closest("[disabled], [aria-disabled='true']") || sbiadito) {
      spenti++;
      return;
    }
    if (!inVista(el, rett.left + rett.width / 2, rett.top + rett.height / 2)) {
      nascosti++;
      return;
    }
    const px = parseFloat(st.fontSize);
    const grande = px >= 24 || (px >= 18.66 && Number(st.fontWeight) >= 700);
    const c = leggi(colore);
    const fondo = fondoDi(el, rett.left + rett.width / 2, rett.top + rett.height / 2);
    const pieno = sopra([c[0]!, c[1]!, c[2]!, c[3]! * opacita(el)], fondo);
    const k = rapporto(pieno, fondo);
    testi++;
    const dove = el.closest("[role='dialog'],[role='alertdialog'],[role='menu'],header,[role='banner'],nav,aside,main,section")?.getAttribute("aria-label") ?? el.tagName.toLowerCase();
    fuori.push({ testo: testo.trim().slice(0, 50), rapporto: Math.round(k * 100) / 100, colore: `rgb(${pieno.slice(0, 3).map(Math.round).join(",")})`, fondo: `rgb(${fondo.slice(0, 3).map(Math.round).join(",")})`, minimo: grande ? 3 : 4.5, dove });
  };
  const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n.parentElement;
    if (!el || !(n.textContent ?? "").trim()) continue;
    if (el.closest("svg, script, style, template, [aria-hidden='true']")) continue;
    if (!visibile(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const rett = range.getBoundingClientRect();
    if (rett.width < 1 || rett.height < 1) continue;
    misura(el, n.textContent ?? "", rett, getComputedStyle(el).color);
  }
  for (const c of r.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]), textarea")) {
    if (!visibile(c)) continue;
    const rett = c.getBoundingClientRect();
    if (rett.width < 1 || rett.height < 1) continue;
    if (c.value) misura(c, c.value, rett, getComputedStyle(c).color);
    else if (c.placeholder) misura(c, `[segnaposto] ${c.placeholder}`, rett, getComputedStyle(c, "::placeholder").color);
  }
  const sotto = fuori.filter((m) => m.rapporto < m.minimo);
  const minimo = fuori.reduce<TestoMisurato | null>((a, m) => (a === null || m.rapporto < a.rapporto ? m : a), null);
  return { testi, sotto, minimo, spenti, nascosti, fondiDallaPila, fondiDagliAntenati, conImmagine };
}
