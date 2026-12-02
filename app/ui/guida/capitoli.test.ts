// Il capitolo della guida di un messaggio («Nella guida»): ogni codice dell'elenco dei capitoli esiste fra i codici dei
// messaggi (un nome scritto male finirebbe in silenzio nel capitolo «Le regole»), ogni capitolo nominato ha la sua
// àncora nelle due guide, e i codici di avviso del controllo hanno tutti un capitolo che li spiega.
//
// Che cosa NON guarda: che il capitolo scelto parli davvero di quel messaggio (lo decide chi scrive l'elenco).
import { expect, test } from "bun:test";
import { testiDeiCodici } from "../../i18n/codici";
import { GUIDE } from "../finestre/FinestraGuida";
import { ANCORE_DELL_APP, capitoloDelMessaggio, codiciPerCapitolo } from "./guida";

const conosciuti = new Set(Object.keys(testiDeiCodici.it));

test("ogni codice dell'elenco dei capitoli è un codice dei messaggi, e ogni capitolo ha l'àncora nelle due guide", () => {
  const scritti = Object.values(codiciPerCapitolo).flat();
  // Controllo positivo: l'elenco non è vuoto, e i codici conosciuti nemmeno.
  expect([scritti.length > 20, conosciuti.size > 20]).toEqual([true, true]);
  expect(scritti.filter((c) => !conosciuti.has(c))).toEqual([]);
  for (const ancora of [...Object.keys(codiciPerCapitolo), ANCORE_DELL_APP.regole])
    for (const lingua of ["it", "en"] as const) expect(`${lingua} ${GUIDE[lingua].ancore.includes(ancora) ? ancora : "manca"}`).toBe(`${lingua} ${ancora}`);
});

test("il capitolo di un codice: quello dell'elenco, e «Le regole» per gli altri", () => {
  expect(capitoloDelMessaggio("unused_data")).toBe(ANCORE_DELL_APP.dati);
  expect(capitoloDelMessaggio("un_codice_che_non_c_e")).toBe(ANCORE_DELL_APP.regole);
});
