// L'elenco degli spec del solo Chromium (`solo-chromium.ts`) coincide con gli spec che passano argomenti di lancio al
// browser, e il confronto vede i due versi. `ignoreDefaultArgs` da solo non conta: il WebKit lo accetta (misurato nella
// CI di Linux, `giro-finale.e2e.ts` 12 prove su 13 attese con `ignoreDefaultArgs: ["--hide-scrollbars"]`).
//
// CHE COSA NON GUARDA: argomenti di Chromium passati in altro modo (una variabile, `browserType.launch` nello spec): oggi
// nessuno spec lo fa; uno nuovo così lo dice il WebKit della CI, con «Cannot parse arguments».
import { expect, test } from "bun:test";
import { join } from "node:path";
import { differenzeDelSoloChromium, eseguitoDa, specConArgomentiDiLancio, specDelSoloChromium } from "./solo-chromium";

const e2e = join(import.meta.dir, "..", "e2e");
const dichiarati = Object.keys(specDelSoloChromium);

test("gli spec del solo Chromium dichiarati sono tutti e soli quelli con argomenti di lancio", () => {
  const trovati = specConArgomentiDiLancio(e2e);
  console.log(`spec del solo Chromium: ${trovati.length} con argomenti di lancio (${trovati.join(", ")}), ${dichiarati.length} dichiarati`);
  expect(trovati.length).toBeGreaterThan(0);
  expect(differenzeDelSoloChromium(dichiarati, trovati)).toEqual([]);
});

test("il confronto vede i due versi, e uno spec con il solo ignoreDefaultArgs non è del solo Chromium", () => {
  expect(differenzeDelSoloChromium(["a.e2e.ts", "b.e2e.ts"], ["a.e2e.ts", "c.e2e.ts"])).toEqual([
    "dichiarato e senza argomenti di lancio b.e2e.ts",
    "con argomenti di lancio e non dichiarato c.e2e.ts",
  ]);
  // Sul disco vero: togliere uno spec dall'elenco lo fa comparire.
  expect(differenzeDelSoloChromium(dichiarati.slice(1), specConArgomentiDiLancio(e2e))).toEqual([`con argomenti di lancio e non dichiarato ${dichiarati[0]}`]);
  expect(specConArgomentiDiLancio(e2e)).not.toContain("giro-finale.e2e.ts");
});

test("uno spec del solo Chromium lo eseguono i soli progetti di Chromium", () => {
  const spec = dichiarati[0]!;
  expect([eseguitoDa(spec, "chromium-sviluppo"), eseguitoDa(spec, "chromium-anteprima"), eseguitoDa(spec, "webkit-sviluppo"), eseguitoDa(spec, "webkit-anteprima")]).toEqual([true, true, false, false]);
  expect(eseguitoDa("barra.e2e.ts", "webkit-anteprima")).toBe(true);
  // Senza la dichiarazione il WebKit lo esegue.
  expect(eseguitoDa(spec, "webkit-anteprima", {})).toBe(true);
});
