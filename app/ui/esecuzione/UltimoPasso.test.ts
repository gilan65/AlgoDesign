// Le voci del riquadro «Ultimo passo» (`vociDellUltimoPasso`): i dati che la regola nomina, del gruppo dell'azione. Un
// dato della funzione chiamata con lo stesso nome di uno del programma principale (il caso normale di `n` in un
// fattoriale) è quello della funzione, una voce sola; nelle stringhe e dopo un punto un nome non è un dato.
import { expect, test } from "bun:test";
import type { CellaDiUnValore, ColonnaDiUnValore, GruppoDiColonne, RigaMostrata } from "../../core/esecuzione/traccia";
import { vociDellUltimoPasso } from "./UltimoPasso";

const colonne: ColonnaDiUnValore[] = [
  { nome: "n", tipo: "intero", gruppo: "n" },
  { nome: "nome", tipo: "stringa", gruppo: "nome" },
  { nome: "n", tipo: "intero", gruppo: "fattoriale › n", funzione: "fattoriale" },
  { nome: "risultato", tipo: "intero", gruppo: "fattoriale › risultato", funzione: "fattoriale" },
];
const gruppi: GruppoDiColonne[] = [
  { da: 0, colonne: 2 },
  { funzione: "f1", nome: "fattoriale", da: 2, colonne: 2 },
];
const cella = (testo: string, cambiata = false): CellaDiUnValore => ({ testo, nonInizializzata: false, cambiata });
const riga = (regola: string, livello: number, valori: CellaDiUnValore[]): RigaMostrata => ({
  numero: 1,
  chiave: 1,
  ripresa: false,
  livello,
  regola,
  valori,
  attive: [livello > 0],
  condizione: "",
  scrive: "",
  modificati: "",
});

test("dentro la funzione, «n ← n - 1» dà il solo n della funzione, col prima e il dopo", () => {
  const prima = riga("n ← 3", 1, [cella("5"), cella("Ada"), cella("3", true), cella("–")]);
  const ultima = riga("n ← n - 1", 1, [cella("5"), cella("Ada"), cella("2", true), cella("–")]);
  expect(vociDellUltimoPasso(colonne, gruppi, ultima, prima).voci).toEqual([{ nome: "n", prima: "3", ora: "2" }]);
});

test("nel programma principale, «n ← n + 1» dà il solo n del principale", () => {
  const prima = riga("n ← 5", 0, [cella("5", true), cella("Ada"), cella("–"), cella("–")]);
  const ultima = riga("n ← n + 1", 0, [cella("6", true), cella("Ada"), cella("–"), cella("–")]);
  expect(vociDellUltimoPasso(colonne, gruppi, ultima, prima).voci).toEqual([{ nome: "n", prima: "5", ora: "6" }]);
});

test("un nome dentro una stringa o dopo un punto non è un dato nominato", () => {
  const ultima = riga('scrivi "nome", p.nome', 0, [cella("5"), cella("Ada"), cella("–"), cella("–")]);
  expect(vociDellUltimoPasso(colonne, gruppi, ultima, undefined).voci).toEqual([]);
});
