// Il contrasto dei testi fuori dal flowchart, in ogni stato dell'app di `stati-dell-app.ts`, nel tema chiaro e nello
// scuro: ogni testo in vista almeno 4,5:1 sul fondo dipinto sotto di lui (3:1 per il testo grande, WCAG 1.4.3). Il
// colore del testo porta l'opacità degli antenati; il fondo si compone dagli strati sotto il testo fino a uno opaco.
// La finestra è alta (1536 × 2000), così le finestre che scorrono mostrano quasi tutto senza scorrere.
// Il controllo positivo, in ogni stato: un testo grigio chiaro su bianco (1,67:1) messo accanto al primo testo in vista
// si deve contare in più e cadere sotto la soglia; se no, lo stato non dice nulla e la prova è rossa.
// Poi, nella stessa pagina, col «più contrasto» del sistema (`prefers-contrast: more`): ogni testo almeno 7:1 (AAA).
// CHE COSA NON GUARDA: il testo dentro il flowchart (`disegno.e2e.ts`); i testi fuori dalla vista di una parte che scorre
// (si contano, stampati, non si giudicano); i comandi spenti (WCAG li esclude: si contano); gli stati che
// `stati-dell-app.ts` non visita; le altre misure della finestra; il contrasto elevato di Windows (`per-tutti.e2e.ts`);
// WebKit; l'inglese.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { misuraIlContrasto } from "./contrasto-della-pagina";
import { costruisciFinzione } from "./pagina";
import { carica, quiete, STATI_DELL_APP, type StatoDellApp } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1536, height: 2000 }, locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

const SONDA = "SONDA DEL CONTRASTO";

async function aperto(page: Page, s: StatoDellApp): Promise<Locator | null> {
  await carica(page, s.base, s.salvate);
  const c = await s.apri(page);
  // Il puntatore del mouse lontano da ogni comando: un fondo «sotto il puntatore» non è quello di tutti i giorni.
  await page.mouse.move(2, (page.viewportSize()?.height ?? 600) - 2);
  await quiete(page);
  return c;
}

for (const schema of ["light", "dark"] as const)
  for (const stato of STATI_DELL_APP)
    test(`contrasto dei testi, ${schema === "light" ? "tema chiaro" : "tema scuro"}: ${stato.nome}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: schema });
      const radice = await aperto(page, stato);
      // L'elemento si prende UNA volta: la sonda messa nel titolo di una finestra ne cambia il nome, e il localizzatore
      // per nome non la ritroverebbe più.
      const h = radice ? await radice.elementHandle() : null;
      const elemento = async () => h;
      const m = await page.evaluate(misuraIlContrasto, await elemento());
      // Il controllo positivo: la sonda sopra il primo testo in vista del contenitore (una sonda «fixed» dentro una
      // finestra centrata con una trasformazione finiva fuori vista), in posizione assoluta: messa nel flusso spingeva a
      // capo il testo e un'altra riga usciva di vista, e il conteggio restava fermo (misurato nella guida col tema scuro
      // nel WebKit per Linux, 2 volte su 3: 155 → 155).
      await page.evaluate(
        ({ r, sonda }) => {
          const x = document.createElement("span");
          x.textContent = sonda;
          x.setAttribute("data-sonda", "");
          Object.assign(x.style, { color: "#c8c8c8", background: "#ffffff" });
          const conTesto = [...(r ?? document.body).querySelectorAll<HTMLElement>("*")].find(
            (e) =>
              !e.closest("svg, [disabled], [aria-disabled='true']") &&
              [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim()) &&
              e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
              e.getBoundingClientRect().top >= 0 &&
              e.getBoundingClientRect().bottom <= innerHeight,
          );
          if (conTesto) {
            if (getComputedStyle(conTesto).position === "static") conTesto.style.position = "relative";
            Object.assign(x.style, { position: "absolute", left: "0px", top: "0px", whiteSpace: "nowrap" });
            conTesto.prepend(x);
          } else (r ?? document.body).append(x);
        },
        { r: await elemento(), sonda: SONDA },
      );
      const conSonda = await page.evaluate(misuraIlContrasto, await elemento());
      const acceso = conSonda.testi === m.testi + 1 && conSonda.sotto.some((t) => t.testo === SONDA);
      console.log(
        `[contrasto ${schema}] ${stato.nome}: ${m.testi} testi, ${m.sotto.length} sotto soglia, il più basso ${m.minimo?.rapporto ?? "-"} («${m.minimo?.testo ?? ""}»), spenti ${m.spenti}, fuori vista ${m.nascosti}; controllo positivo ${acceso ? "acceso" : "SPENTO"} (${m.testi} → ${conSonda.testi})`,
      );
      expect(acceso, "il controllo positivo non si accende: la sonda sotto soglia non è stata contata").toBe(true);
      expect(m.testi, "nessun testo misurato: lo stato non dice nulla").toBeGreaterThan(0);
      expect(
        m.sotto.map((t) => `«${t.testo}» ${t.rapporto}:1 (${t.colore} su ${t.fondo}, soglia ${t.minimo}, in ${t.dove})`),
        `testi sotto soglia, ${stato.nome}`,
      ).toEqual([]);
      // Col «più contrasto» del sistema (Mac «Aumenta contrasto», GNOME «Contrasto elevato»: `prefers-contrast: more`)
      // le soglie di AAA, 7:1 e 4,5:1 il testo grande (`tema.css`). La sonda resta nella pagina: è il controllo positivo
      // anche qui, e dev'essere il solo testo sotto soglia.
      await page.emulateMedia({ colorScheme: schema, contrast: "more" });
      await quiete(page);
      const piu = await page.evaluate(misuraIlContrasto, { radice: await elemento(), aaa: true });
      const piuAttivo = await page.evaluate(() => matchMedia("(prefers-contrast: more)").matches);
      console.log(
        `[contrasto ${schema}, più contrasto] ${stato.nome}: ${piu.testi} testi, ${piu.sotto.length - 1} sotto 7:1 oltre la sonda, il più basso ${piu.minimo?.testo === SONDA ? "(la sonda)" : (piu.minimo?.rapporto ?? "-")}`,
      );
      expect(piuAttivo, "il motore non dice «più contrasto»: l'emulazione non è arrivata alla pagina").toBe(true);
      expect(piu.sotto.some((t) => t.testo === SONDA), "il controllo positivo non si accende col più contrasto").toBe(true);
      expect(
        piu.sotto.filter((t) => t.testo !== SONDA).map((t) => `«${t.testo}» ${t.rapporto}:1 (${t.colore} su ${t.fondo}, soglia ${t.minimo}, in ${t.dove})`),
        `testi sotto le soglie AAA col più contrasto, ${stato.nome}`,
      ).toEqual([]);
    });
