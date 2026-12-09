// Gli spec di Playwright che il WebKit non esegue: la loro premessa è di Chromium. Uno spec che passa a Chromium i suoi
// argomenti di lancio (`launchOptions.args`) nel WebKit non parte («Cannot parse arguments: Unknown option …», rosso
// prima della prima prova, misurato nel WebKit per Linux della CI), e togliergli gli argomenti lo farebbe girare con la
// premessa falsa. Saltarsi da sé (`test.skip`) non va: per `strumenti/webkit.ts` una prova saltata su Linux è un rosso.
// Quindi `playwright.config.ts` li toglie dai progetti del WebKit (`testIgnore`), e il collaudo non li attende lì
// (`proveAttese` in `strumenti/collaudo.ts`). La prova-guardia (`solo-chromium.test.ts`) confronta l'elenco con gli spec
// che passano argomenti a Chromium, nei due versi: uno spec nuovo così non arriva al WebKit della CI senza dirlo.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Gli spec del solo Chromium, ciascuno col perché. */
export const specDelSoloChromium: Readonly<Record<string, string>> = {
  "barre-del-mac.e2e.ts": "imita le barre sovrapposte del Mac con quelle di Chromium (--enable-features=OverlayScrollbar)",
};

/** Il motore di un progetto di Playwright, dal nome (`webkit-anteprima` → `webkit`). */
export const motoreDel = (progetto: string): string => progetto.slice(0, progetto.indexOf("-"));

/** Se il progetto esegue lo spec: gli spec del solo Chromium solo nei progetti di Chromium. */
export function eseguitoDa(spec: string, progetto: string, soloChromium: Readonly<Record<string, string>> = specDelSoloChromium): boolean {
  return !Object.hasOwn(soloChromium, spec) || motoreDel(progetto) === "chromium";
}

/** Gli spec della cartella che passano argomenti di lancio al browser (`args:` dentro `launchOptions`), in ordine. */
export function specConArgomentiDiLancio(cartella: string): string[] {
  return readdirSync(cartella)
    .filter((f) => f.endsWith(".e2e.ts") && /launchOptions\s*:\s*\{[^}]*\bargs\s*:/.test(readFileSync(join(cartella, f), "utf8")))
    .sort();
}

/** Le differenze fra l'elenco dichiarato e gli spec trovati, nei due versi; vuote se coincidono. */
export function differenzeDelSoloChromium(dichiarati: readonly string[], trovati: readonly string[]): string[] {
  return [
    ...dichiarati.filter((d) => !trovati.includes(d)).map((d) => `dichiarato e senza argomenti di lancio ${d}`),
    ...trovati.filter((t) => !dichiarati.includes(t)).map((t) => `con argomenti di lancio e non dichiarato ${t}`),
  ];
}
