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
 * fino a un fondo opaco; i campi col loro valore o il segnaposto. I comandi spenti si contano, non si giudicano.
 * Con `{ radice, aaa: true }` le soglie sono quelle di AAA (WCAG 1.4.6: 7:1, 4,5:1 il testo grande): il modo «più
 * contrasto» del sistema (`prefers-contrast: more`). */
export function misuraIlContrasto(argomento: Element | null | { radice: Element | null; aaa: boolean }): {
  testi: number;
  sotto: TestoMisurato[];
  minimo: TestoMisurato | null;
  spenti: number;
  nascosti: number;
  fondiDallaPila: number;
  fondiDagliAntenati: number;
  conImmagine: number;
} {
  const conSoglie = argomento !== null && !(argomento instanceof Element);
  const radice = conSoglie ? argomento.radice : argomento;
  const [sogliaNormale, sogliaGrande] = conSoglie && argomento.aaa ? [7, 4.5] : [4.5, 3];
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
    fuori.push({ testo: testo.trim().slice(0, 50), rapporto: Math.round(k * 100) / 100, colore: `rgb(${pieno.slice(0, 3).map(Math.round).join(",")})`, fondo: `rgb(${fondo.slice(0, 3).map(Math.round).join(",")})`, minimo: grande ? sogliaGrande : sogliaNormale, dove });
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

/** WCAG 1.4.11 sui CAMPI (testo, numeri, ricerca, tendine, testi lunghi) in vista e non spenti: il confine almeno 3:1 sul
 * fondo intorno (il primo antenato con un fondo opaco), dal bordo o dal riempimento, il migliore dei due. Fuori: i
 * pulsanti col testo (si riconoscono dal testo) e i riquadri dei gruppi, che non sono controlli («Understanding 1.4.11»);
 * caselle, scelte e cursori, nativi (`accent-color`). Il controllo positivo è dentro: un campo col bordo #d0d0d0 su
 * bianco (1,5:1) messo nella pagina e tolto, che deve risultare sotto soglia (`sonda`). Autosufficiente come l'altra. */
export function misuraIBordiDeiCampi(): { campi: number; sotto: string[]; sonda: boolean } {
  const rgba = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
  const lin = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const lum = (c: number[]) => 0.2126 * lin(c[0]!) + 0.7152 * lin(c[1]!) + 0.0722 * lin(c[2]!);
  const k = (a: number[], b: number[]) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m) as [number, number];
    return (x + 0.05) / (y + 0.05);
  };
  const fondoIntorno = (e: Element): number[] => {
    for (let p = e.parentElement; p; p = p.parentElement) {
      const c = rgba(getComputedStyle(p).backgroundColor);
      if (c.length >= 3 && (c[3] ?? 1) >= 0.99) return c;
    }
    return [255, 255, 255];
  };
  const contenitore = document.createElement("div");
  contenitore.style.background = "#ffffff";
  const sonda = document.createElement("input");
  Object.assign(sonda.style, { border: "1px solid #d0d0d0", background: "transparent", position: "fixed", left: "10px", top: "10px" });
  sonda.setAttribute("data-sonda-bordo", "");
  contenitore.append(sonda);
  document.body.append(contenitore);
  const scelta =
    "input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]), select, textarea";
  const sotto: string[] = [];
  let campi = 0;
  let sondaSotto = false;
  for (const e of document.querySelectorAll<HTMLElement>(scelta)) {
    if (e.closest("svg") || (e as HTMLInputElement).disabled || e.getAttribute("aria-disabled") === "true") continue;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) continue;
    const st = getComputedStyle(e);
    const lati = ["top", "right", "bottom", "left"].filter(
      (l) => parseFloat(st.getPropertyValue(`border-${l}-width`)) > 0 && st.getPropertyValue(`border-${l}-style`) !== "none",
    );
    const intorno = fondoIntorno(e);
    const pieno = rgba(st.backgroundColor);
    const kPieno = pieno.length >= 3 && (pieno[3] ?? 1) >= 0.99 ? k(pieno, intorno) : 0;
    const kBordo = lati.length > 0 ? Math.min(...lati.map((l) => k(rgba(st.getPropertyValue(`border-${l}-color`)), intorno))) : 0;
    const migliore = Math.max(kPieno, kBordo);
    if (e.hasAttribute("data-sonda-bordo")) {
      sondaSotto = migliore < 3;
      continue;
    }
    campi++;
    if (migliore < 3)
      sotto.push(
        `${e.tagName.toLowerCase()}[${e.getAttribute("type") ?? ""}] «${((e as HTMLInputElement).value || e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 30)}» ${migliore.toFixed(2)}:1 (bordo ${kBordo.toFixed(2)}, pieno ${kPieno.toFixed(2)})`,
      );
  }
  contenitore.remove();
  return { campi, sotto, sonda: sondaSotto };
}
