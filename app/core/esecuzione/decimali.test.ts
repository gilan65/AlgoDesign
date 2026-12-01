// Il separatore dei decimali dei reali scritti dal programma: l'interprete scrive col punto, come il C, e dice
// dove sta il reale; l'esecuzione lo mostra col separatore scelto nella console e nella colonna di ciò che scrive della
// tabella; l'output di un caso d'uso resta col punto e il confronto accetta l'atteso col punto o con la virgola; una
// Lettura di un reale accetta «2,5» e «2.5», di un intero no.
// Una registrazione con la virgola nella console porta il separatore, e la riproduzione la riscrive uguale.
// CHE COSA NON GUARDA: le Impostazioni e la finestra (`e2e/percorso-impostazioni.e2e.ts`).
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { tetti } from "../controllo/controllo";
import { eseguiCaso } from "../casi/esecutore";
import type { CasoDiUnaFunzione, Progetto } from "../progetto/modello";
import { componi, fotografa } from "../registrazione/composizione";
import { riproduci } from "../registrazione/riproduzione";
import { contestoDiProva } from "../../strumenti/registrazioni-del-corpus";
import { conIlSeparatore, Esecuzione } from "./esecuzione";

const progetto = JSON.parse(readFileSync(new URL("../../casi/tappa-1/lettura-reale.algo", import.meta.url), "utf8")) as Progetto;
const caso = (input: string, output: string): CasoDiUnaFunzione => ({ name: "x", inputs: [{ data: "x", text: input }], expected: { output } });

/** La console alla fine, con la riga data alla lettura, e la colonna di ciò che scrive della tabella. */
function eseguito(riga: string, decimali?: string): { console: string; scrive: string; stato: string } {
  const es = new Esecuzione(progetto, tetti, decimali !== undefined ? { decimali } : {});
  // Lo stato riletto a ogni giro (cambia dentro `fetta`).
  const genere = (): string => es.stato.genere;
  es.comanda("continua");
  while (genere() === "in corso") es.fetta(() => 0, Infinity);
  if (genere() === "chiede") {
    es.inserisci(riga);
    while (genere() === "in corso") es.fetta(() => 0, Infinity);
  }
  return {
    console: es.console.filter((v) => v.genere === "scrive").map((v) => v.testo).join("|"),
    scrive: es.traccia.righe.map((r) => r.scrive).join(""),
    stato: es.stato.genere,
  };
}

test("la console e la tabella col separatore scelto; di partenza il punto", () => {
  expect([eseguito("2.5"), eseguito("2.5", ","), eseguito("2.5", ".")]).toEqual([
    { console: "5.00", scrive: "5.00\n", stato: "finita" },
    { console: "5,00", scrive: "5,00\n", stato: "finita" },
    { console: "5.00", scrive: "5.00\n", stato: "finita" },
  ]);
});

test("la Lettura di un reale accetta la virgola e il punto, con qualunque separatore", () => {
  expect([eseguito("2,5", ".").console, eseguito("2,5", ",").console, eseguito(" -2,5 ", ",").console]).toEqual(["5.00", "5,00", "-5,00"]);
});

test("il caso d'uso: l'input con la virgola; l'atteso col punto o con la virgola è raggiunto, un altro no", () => {
  const esito = (input: string, output: string) => {
    const e = eseguiCaso(progetto, caso(input, output), tetti);
    return e.fuoriTappa ? "fuori tappa" : e.raggiunto ? "raggiunto" : `diverso: ${JSON.stringify(e.differenze.map((d) => d.ottenuto))}`;
  };
  expect([esito("2,5", "5.00\n"), esito("2.5", "5,00\n"), esito("2.5", "5.0\n")]).toEqual(["raggiunto", "raggiunto", 'diverso: ["5.00\\n"]']);
});

test("una registrazione con la virgola nella console la porta, e la riproduzione la riscrive uguale; col punto il campo non c'è", () => {
  const registrata = (decimali: string) => {
    const es = new Esecuzione(progetto, tetti, { decimali });
    es.comanda("continua");
    while (es.stato.genere === "in corso" || es.stato.genere === "chiede") {
      if (es.stato.genere === "chiede") es.inserisci("2,5");
      es.fetta(() => 0, Infinity);
    }
    return componi(contestoDiProva, [fotografa(es)]);
  };
  const virgola = registrata(",");
  const punto = registrata(".");
  expect([virgola.executions[0]!.decimal_separator, "decimal_separator" in punto.executions[0]!]).toEqual([",", false]);
  expect([riproduci(virgola).uguale, riproduci(punto).uguale]).toEqual([true, true]);
  // Il controllo positivo: tolto il campo, la console di prima (con la virgola) non è più quella riscritta.
  const { decimal_separator: _tolto, ...senza } = virgola.executions[0]!;
  expect(riproduci({ ...virgola, executions: [senza as typeof senza & { reads: [] }] }).uguale).toBe(false);
});

test("il reale si cambia solo al suo posto: un punto nel resto del testo resta", () => {
  expect(conIlSeparatore("v1.2 = 3.50\n", [7, 11], ",")).toBe("v1.2 = 3,50\n");
  expect(conIlSeparatore("v1.2 = 3.50\n", undefined, ",")).toBe("v1.2 = 3.50\n");
  expect(conIlSeparatore("3.50", [0, 4], ".")).toBe("3.50");
});
