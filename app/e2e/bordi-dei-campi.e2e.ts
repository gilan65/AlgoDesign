// Il confine dei campi (WCAG 1.4.11, contrasto non testuale): in ogni stato dell'app di `stati-dell-app.ts`, nei due
// temi, senza e con il «più contrasto» del sistema (`prefers-contrast: more`), ogni campo in vista almeno 3:1 sul fondo
// intorno, dal bordo o dal riempimento (`misuraIBordiDeiCampi`, col controllo positivo dentro). La finestra è alta come
// quella della prova del contrasto dei testi.
// CHE COSA NON GUARDA: i pulsanti col testo e i riquadri dei gruppi (non lo chiede il criterio); caselle, scelte e cursori
// (nativi); i campi fuori dalla vista di una parte che scorre; gli stati che `stati-dell-app.ts` non visita; lo stato
// del campo col fuoco (il riquadro del fuoco ha la sua misura); il contrasto elevato di Windows, dove i colori li sceglie il
// sistema.
import { expect, test } from "@playwright/test";
import { misuraIBordiDeiCampi } from "./contrasto-della-pagina";
import { costruisciFinzione } from "./pagina";
import { carica, quiete, STATI_DELL_APP } from "./stati-dell-app";

test.beforeAll(costruisciFinzione);
test.use({ viewport: { width: 1536, height: 2000 }, locale: "it-IT" });
test.describe.configure({ mode: "parallel" });

for (const schema of ["light", "dark"] as const)
  for (const stato of STATI_DELL_APP)
    test(`bordi dei campi, ${schema === "light" ? "tema chiaro" : "tema scuro"}: ${stato.nome}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: schema, contrast: "no-preference" });
      await carica(page, stato.base, stato.salvate);
      await stato.apri(page);
      await page.mouse.move(2, (page.viewportSize()?.height ?? 600) - 2);
      await quiete(page);
      const normale = await page.evaluate(misuraIBordiDeiCampi);
      await page.emulateMedia({ colorScheme: schema, contrast: "more" });
      await quiete(page);
      const piu = await page.evaluate(misuraIBordiDeiCampi);
      console.log(`[bordi ${schema}] ${stato.nome}: ${normale.campi} campi, sotto 3:1 ${normale.sotto.length}, col più contrasto ${piu.sotto.length}; controllo positivo ${normale.sonda && piu.sonda ? "acceso" : "SPENTO"}`);
      expect(normale.sonda && piu.sonda, "il controllo positivo non si accende: il campo sonda a 1,5:1 non risulta sotto soglia").toBe(true);
      expect(normale.sotto, `campi sotto 3:1, ${stato.nome}`).toEqual([]);
      expect(piu.sotto, `campi sotto 3:1 col più contrasto, ${stato.nome}`).toEqual([]);
    });
