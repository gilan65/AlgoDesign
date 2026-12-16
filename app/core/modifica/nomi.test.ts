// Un dato rinominato in più tempi porta sempre con sé le regole: passando per un nome che le regole non possono prendere
// (vuoto, con uno spazio, già di un altro) e poi per uno buono, le regole arrivano al nome buono. Le stesse vie per i
// parametri, le costanti comuni, i record, i loro campi e le voci dei casi d'uso.
//
// L'ORACOLO della prova casuale: ogni regola del progetto di partenza nomina un dato solo, e la prova ricorda quale. Dopo
// una sequenza di nomi buoni e cattivi, spostamenti, eliminazioni e aggiunte, ogni dato riceve un nome libero: ogni regola
// di un dato rimasto deve nominare il SUO dato (quelle di un dato eliminato non sono di nessuno: un dato che ne prende il
// nome le prende). Il controllo positivo è la stessa sequenza col progetto salvato e riaperto a ogni passo: lì il ricordo
// non c'è, e la stessa lettura trova le regole rimaste.

import { describe, expect, test } from "bun:test";
import { controlla } from "../controllo/controllo";
import { apri, leggi, salva } from "../progetto/formato";
import type { Blocco, Dato, DefinizioneDelRecord, Progetto } from "../progetto/modello";
import { annulla, applica, inizia, ripeti, type Cronologia } from "./cronologia";
import { eliminaParametro, rinominaFunzione, spostaParametro } from "./funzioni";
import { nomeDelleRegole } from "./nomi";
import {
  aggiungiDato,
  cambiaComune,
  campi,
  inserisci,
  cambiaDato,
  duplicaDato,
  eliminaDato,
  funzioniCheUsano,
  poi,
  regoleCheUsanoLaComune,
  rendiComune,
  rendiDellaFunzione,
  rinominaDato,
  spostaDato,
  vociCheRestano,
  type Operazione,
} from "./operazioni";
import { cambiaRecord, eliminaRecord } from "./record";
import { testiPropri } from "./rinomina";

const intero = (name: string, altro: Partial<Dato> = {}): Dato => ({ name, type: "integer", ...altro });
const scrivi = (id: string, ...values: string[]): Blocco => ({ id, kind: "write", values, newline: true });
const legge = (id: string, target: string): Blocco => ({ id, kind: "read", target });

function progetto(data: readonly Dato[], body: readonly Blocco[], altro: Partial<Progetto> = {}): Progetto {
  const { functions = [], ...resto } = altro;
  const r = leggi({ format: "algodesign", schema_version: 2, metadata: { name: "p" }, ...resto, functions: [{ id: "f1", kind: "main", data, body, end: { id: "e1" } }, ...functions] });
  if (!r.ok) throw new Error(JSON.stringify(r.errori));
  return r.progetto;
}

function passi(p: Progetto | Cronologia, ...operazioni: readonly Operazione[]): Cronologia {
  return operazioni.reduce((c, op) => {
    const e = applica(c, op);
    if (!e.ok) throw new Error(JSON.stringify(e.rifiuto));
    return e.cronologia;
  }, "presente" in p ? p : inizia(p));
}

const regole = (p: Progetto, funzione = "f1"): string[] => {
  const f = p.functions.find((x) => x.id === funzione)!;
  return [...f.body.flatMap(testiPropri), ...(f.end.return_value === undefined ? [] : [f.end.return_value])];
};
const nomi = (p: Progetto, funzione = "f1") => p.functions.find((x) => x.id === funzione)!.data.map((d) => d.name);
const senzaErrori = (p: Progetto) => {
  const c = controlla(p, { passi: 1000 } as never);
  return !c.fuoriTappa && c.errori.length === 0 && c.dati.every((d) => d.genere !== "errore");
};

const tre = progetto([intero("x", { initial: "1" }), intero("y", { initial: "2" }), intero("z", { initial: "3" })], [scrivi("b1", "x + 1"), scrivi("b2", "y"), scrivi("b3", "z", '"y"')]);

describe("un dato rinominato in due tempi porta con sé le regole", () => {
  for (const [come, diMezzo] of [["già di un altro dato", "x"], ["vuoto", ""], ["con uno spazio", "lato b"], ["con un accento", "è"], ["con una cifra davanti", "2l"]] as const)
    test(`il nome di mezzo è ${come}`, () => {
      const c = passi(tre, rinominaDato(1, diMezzo));
      // Al nome di mezzo le regole restano com'erano, e ognuna è ancora del suo dato.
      expect({ nomi: nomi(c.presente), regole: regole(c.presente) }).toEqual({ nomi: ["x", diMezzo, "z"], regole: ["x + 1", "y", "z", '"y"'] });
      const d = passi(c, rinominaDato(1, "b"));
      expect({ nomi: nomi(d.presente), regole: regole(d.presente), buono: senzaErrori(d.presente) }).toEqual({ nomi: ["x", "b", "z"], regole: ["x + 1", "b", "z", '"y"'], buono: true });
    });

  test("tre dati: il secondo e il terzo scritti col nome del primo, poi corretti", () => {
    const c = passi(tre, rinominaDato(0, "a"), rinominaDato(1, "a"), rinominaDato(2, "a"), rinominaDato(1, "b"), rinominaDato(2, "c"));
    expect({ nomi: nomi(c.presente), regole: regole(c.presente) }).toEqual({ nomi: ["a", "b", "c"], regole: ["a + 1", "b", "c", '"y"'] });
  });

  test("più nomi di mezzo di seguito, e il ritorno al nome di prima", () => {
    expect(regole(passi(tre, rinominaDato(1, ""), rinominaDato(1, "x"), rinominaDato(1, "2"), rinominaDato(1, "b")).presente)).toEqual(["x + 1", "b", "z", '"y"']);
    const tornato = passi(tre, rinominaDato(1, "x"), rinominaDato(1, "y")).presente;
    expect(tornato).toEqual(tre);
    expect(regole(passi(tornato, rinominaDato(0, "a")).presente)).toEqual(["a + 1", "y", "z", '"y"']);
  });

  test("due dati si scambiano il nome, e le regole con loro", () => {
    const c = passi(tre, rinominaDato(0, "y"), rinominaDato(1, "x"));
    expect({ nomi: nomi(c.presente), regole: regole(c.presente), buono: senzaErrori(c.presente) }).toEqual({ nomi: ["y", "x", "z"], regole: ["y + 1", "x", "z", '"y"'], buono: true });
    // Anche passando da un nome che non si legge: il secondo prende il nome del primo, che le regole del primo hanno ancora.
    const d = passi(tre, rinominaDato(0, "2l"), rinominaDato(1, "x"));
    expect(regole(d.presente)).toEqual(["x + 1", "y", "z", '"y"']);
    expect(regole(passi(d, rinominaDato(0, "a")).presente)).toEqual(["a + 1", "x", "z", '"y"']);
  });

  test("il nome buono scritto prima nella riga sbagliata: le regole dei due dati non si mescolano", () => {
    const c = passi(tre, rinominaDato(0, "b"), rinominaDato(1, "b"), rinominaDato(0, "a"));
    expect({ nomi: nomi(c.presente), regole: regole(c.presente) }).toEqual({ nomi: ["a", "b", "z"], regole: ["a + 1", "b", "z", '"y"'] });
  });

  test("corretto l'altro dato dei due, o eliminato, il nome rimasto diventa buono e le regole lo prendono", () => {
    expect(regole(passi(tre, rinominaDato(1, "x"), rinominaDato(0, "a")).presente)).toEqual(["a + 1", "x", "z", '"y"']);
    expect(regole(passi(tre, rinominaDato(2, "x"), eliminaDato(0)).presente)).toEqual(["x + 1", "y", "x", '"y"']);
  });

  test("con i dati spostati, duplicati e tolti fra un nome e l'altro", () => {
    const c = passi(tre, rinominaDato(1, "x"), spostaDato(1, 1), duplicaDato(0), aggiungiDato(intero("w")), rinominaDato(3, "b"));
    expect({ nomi: nomi(c.presente), regole: regole(c.presente) }).toEqual({ nomi: ["x", "x_2", "z", "b", "w"], regole: ["x + 1", "b", "z", '"y"'] });
    // La copia di un dato col nome ancora cattivo non ha regole sue: rinominarla non le porta via.
    const copia = passi(tre, rinominaDato(1, "x"), duplicaDato(1), rinominaDato(2, "copia"), rinominaDato(1, "b"));
    expect({ nomi: nomi(copia.presente), regole: regole(copia.presente) }).toEqual({ nomi: ["x", "b", "copia", "z"], regole: ["x + 1", "b", "z", '"y"'] });
  });

  test("un dato nuovo che prende il nome che le regole hanno ancora: le regole sono sue, e la correzione dell'altro non le tocca", () => {
    const c = passi(tre, rinominaDato(1, "2l"), aggiungiDato(intero("")), rinominaDato(3, "y"), rinominaDato(1, "b"));
    expect({ nomi: nomi(c.presente), regole: regole(c.presente) }).toEqual({ nomi: ["x", "b", "z", "y"], regole: ["x + 1", "y", "z", '"y"'] });
  });

  test("una regola scritta mentre un nome è cattivo: è di chi ha in vista quel nome, salvo mentre un dato aspetta il nome di un altro (limite dichiarato)", () => {
    const conUnaRegolaNuova = (c: Cronologia, nome: string) => {
      const d = passi(c, inserisci({ contenitore: "f1", ramo: "body", indice: 3 }, "write"));
      return passi(d, campi(d.presente.functions[0]!.body[3]!.id, { values: [nome], newline: true }));
    };
    // Il nome in vista è di un dato solo, che non aspetta nessuno: la regola nuova resta sua.
    const sua = passi(conUnaRegolaNuova(passi(tre, rinominaDato(1, "2l")), "x"), rinominaDato(1, "w"));
    expect(regole(sua.presente)).toEqual(["x + 1", "w", "z", '"y"', "x"]);
    // Il primo dato si chiama «y» in vista e aspetta: la regola nuova con «y» segue il secondo, di cui sono le altre.
    const aspetta = passi(conUnaRegolaNuova(passi(tre, rinominaDato(1, "2l"), rinominaDato(0, "y")), "y"), rinominaDato(1, "w"));
    expect({ nomi: nomi(aspetta.presente), regole: regole(aspetta.presente) }).toEqual({ nomi: ["y", "w", "z"], regole: ["y + 1", "w", "z", '"y"', "w"] });
  });

  test("un dato aggiunto nella sessione, col primo nome già di un altro: rinominare l'altro porta le sue regole", () => {
    const c = passi(tre, aggiungiDato(intero("")), rinominaDato(3, "x"), rinominaDato(0, "a"));
    expect({ nomi: nomi(c.presente), regole: regole(c.presente) }).toEqual({ nomi: ["a", "y", "z", "x"], regole: ["a + 1", "y", "z", '"y"'] });
  });

  test("cambiando insieme un altro attributo, e con la casella «globale»", () => {
    const c = passi(tre, cambiaDato(1, intero("x", { initial: "5" })), cambiaDato(1, { name: "b", type: "real", initial: "5.0" }));
    expect({ dato: c.presente.functions[0]!.data[1], regole: regole(c.presente) }).toEqual({ dato: { name: "b", type: "real", initial: "5.0" }, regole: ["x + 1", "b", "z", '"y"'] });
    const costante = intero("y", { constant: true, initial: "2" });
    const base = passi(tre, cambiaDato(1, costante), rinominaDato(1, "x"));
    const comune = passi(base, rendiComune(1), cambiaComune(0, { ...costante, name: "B" }));
    expect(regole(comune.presente)).toEqual(["x + 1", "B", "z", '"y"']);
    const insieme = passi(base, poi(cambiaDato(1, { ...costante, name: "B" }), rendiComune(1)));
    expect(regole(insieme.presente)).toEqual(["x + 1", "B", "z", '"y"']);
    const tornata = passi(base, rendiComune(1), rendiDellaFunzione(0), rinominaDato(2, "b"));
    expect({ nomi: nomi(tornata.presente), regole: regole(tornata.presente) }).toEqual({ nomi: ["x", "z", "b"], regole: ["x + 1", "b", "z", '"y"'] });
  });

  test("Annulla e Ripeti ripassano per gli stessi progetti, e dopo un Annulla la correzione arriva alle regole", () => {
    const c = passi(tre, rinominaDato(1, "x"), rinominaDato(1, "b"));
    const aMeta = annulla(c);
    expect([regole(aMeta.presente), regole(annulla(aMeta).presente), regole(ripeti(aMeta).presente)]).toEqual([regole(tre), regole(tre), ["x + 1", "b", "z", '"y"']]);
    expect(regole(passi(aMeta, rinominaDato(1, "c")).presente)).toEqual(["x + 1", "c", "z", '"y"']);
  });

  test("il ricordo non entra nel file: salvato e riaperto a metà, il testo è quello di un progetto senza ricordo", () => {
    const aMeta = passi(tre, rinominaDato(1, "2l")).presente;
    expect(nomeDelleRegole(aMeta.functions[0]!.data[1]!)).toBe("y");
    const riaperto = apri(salva(aMeta));
    if (!riaperto.ok) throw new Error("riaperto");
    expect(nomeDelleRegole(riaperto.progetto.functions[0]!.data[1]!)).toBe("2l");
    // La via d'uscita: il dato riprende il nome che le regole hanno, e poi quello nuovo.
    expect(regole(passi(riaperto.progetto, rinominaDato(1, "b")).presente)).toEqual(regole(tre));
    expect(regole(passi(riaperto.progetto, rinominaDato(1, "b"), rinominaDato(1, "y"), rinominaDato(1, "b")).presente)).toEqual(["x + 1", "b", "z", '"y"']);
  });
});

describe("le stesse vie per ciò che non è un dato del programma", () => {
  const voci = (p: Progetto, funzione: string) => p.functions.find((f) => f.id === funzione)!.test_cases![0]!.inputs.map((x) => x.data);
  const conProcedura = progetto([intero("n", { initial: "1" })], [{ id: "b1", kind: "call", callee: "stampa", arguments: ["n", "2"] }], {
    functions: [
      {
        id: "f2",
        kind: "procedure",
        name: "stampa",
        data: [intero("p", { parameter: "value" }), intero("q", { parameter: "value" })],
        body: [scrivi("b9", "p", "q")],
        end: { id: "e2" },
        test_cases: [{ name: "t", inputs: [{ data: "p", text: "1" }, { data: "q", text: "2" }], expected: { output: "12\n" } }],
      },
    ],
  });

  test("una costante comune è delle funzioni le cui REGOLE non danno il suo nome a un dato loro, qualunque nome si veda", () => {
    const K = intero("K", { constant: true, initial: "2" });
    const p = progetto([intero("x", { initial: "1" }), intero("y", { initial: "2" })], [scrivi("b1", "x"), scrivi("b2", "K"), scrivi("b3", "y")], { shared_constants: [K] });
    // Un dato che in vista si chiama come la costante, con le regole che lo chiamano ancora «x»: «K» nelle regole è la costante.
    const coperta = passi(p, rinominaDato(0, "K")).presente;
    expect({ regole: regoleCheUsanoLaComune(coperta, "K"), funzioni: funzioniCheUsano(coperta, "K") }).toEqual({ regole: 1, funzioni: ["f1"] });
    // Un dato che copre la costante la copre finché ha quel nome; con un altro nome, «K» nelle regole torna della costante.
    const suo = progetto([intero("K", { initial: "1" })], [scrivi("b1", "K")], { shared_constants: [K] });
    expect([regoleCheUsanoLaComune(suo, "K"), regoleCheUsanoLaComune(passi(suo, rinominaDato(0, "2l")).presente, "K")]).toEqual([0, 1]);
  });

  test("i parametri, con le voci dei loro casi, anche spostati o tolti a metà", () => {
    const c = passi(conProcedura, rinominaDato(1, "p", "f2"), rinominaDato(1, "b", "f2")).presente;
    expect({ regole: regole(c, "f2"), voci: voci(c, "f2") }).toEqual({ regole: ["p", "b"], voci: ["p", "b"] });
    const spostato = passi(conProcedura, rinominaDato(1, "2q", "f2"), spostaParametro(1, -1, "f2"), rinominaDato(0, "b", "f2")).presente;
    expect({ regole: regole(spostato, "f2"), voci: voci(spostato, "f2"), chiamata: regole(spostato) }).toEqual({ regole: ["p", "b"], voci: ["b", "p"], chiamata: ["2", "n"] });
    const tolto = passi(conProcedura, rinominaDato(1, "2q", "f2"), eliminaParametro(0, "f2", true), rinominaDato(0, "b", "f2")).presente;
    expect({ regole: regole(tolto, "f2"), voci: voci(tolto, "f2"), chiamata: regole(tolto) }).toEqual({ regole: ["p", "b"], voci: ["b"], chiamata: ["2"] });
  });

  test("il nome di una procedura come nome di mezzo, e la procedura rinominata", () => {
    const c = passi(conProcedura, rinominaDato(0, "stampa"));
    expect(regole(c.presente)).toEqual(["n", "2"]);
    expect(regole(passi(c, rinominaDato(0, "m")).presente)).toEqual(["m", "2"]);
    expect(regole(passi(c, rinominaFunzione("f2", "mostra")).presente)).toEqual(["stampa", "2"]);
  });

  test("le costanti comuni, in ogni funzione che le usa", () => {
    const max = (name: string): Dato => intero(name, { constant: true, initial: "3" });
    const p = progetto([intero("n", { initial: "1" })], [scrivi("b1", "MAX", "n")], {
      shared_constants: [max("MAX"), max("MIN")],
      functions: [{ id: "f2", kind: "procedure", name: "usa", data: [], body: [scrivi("b2", "MAX - MIN")], end: { id: "e2" } }],
    });
    for (const diMezzo of ["2M", "MIN", "n"]) {
      const c = passi(p, cambiaComune(0, max(diMezzo)), cambiaComune(0, max("TETTO"))).presente;
      expect({ diMezzo, f1: regole(c), f2: regole(c, "f2") }).toEqual({ diMezzo, f1: ["TETTO", "n"], f2: ["TETTO - MIN"] });
    }
    const scambio = passi(p, cambiaComune(0, max("MIN")), cambiaComune(1, max("MAX"))).presente;
    expect(regole(scambio, "f2")).toEqual(["MIN - MAX"]);
  });

  const tipo = (name: string, ...campi: string[]): DefinizioneDelRecord => ({ name, fields: campi.map((c) => ({ name: c, type: "integer" })) });
  const conRecord = progetto([{ name: "a", type: "record", record: "punto", initial: ["1", "2"] }], [scrivi("b1", "a.lato", "a.voto")], { records: [tipo("punto", "lato", "voto"), tipo("altro", "n")] });

  test("i campi di un record, anche col nome dell'altro campo, scambiati o riordinati", () => {
    for (const diMezzo of ["2l", "voto", "", "lato b"]) {
      const c = passi(conRecord, cambiaRecord(0, tipo("punto", diMezzo, "voto"), [0, 1]), cambiaRecord(0, tipo("punto", "b", "voto"), [0, 1])).presente;
      expect({ diMezzo, regole: regole(c) }).toEqual({ diMezzo, regole: ["a.b", "a.voto"] });
    }
    const scambio = passi(conRecord, cambiaRecord(0, tipo("punto", "voto", "voto"), [0, 1]), cambiaRecord(0, tipo("punto", "voto", "lato"), [0, 1])).presente;
    expect(regole(scambio)).toEqual(["a.voto", "a.lato"]);
    const riordinati = passi(conRecord, cambiaRecord(0, tipo("punto", "2l", "voto"), [0, 1]), cambiaRecord(0, tipo("punto", "voto", "b"), [1, 0])).presente;
    expect({ regole: regole(riordinati), iniziale: riordinati.functions[0]!.data[0]!.initial }).toEqual({ regole: ["a.b", "a.voto"], iniziale: ["2", "1"] });
  });

  test("il campo rinominato mentre il suo dato ha ancora un nome cattivo", () => {
    const c = passi(conRecord, rinominaDato(0, "2a"), cambiaRecord(0, tipo("punto", "b", "voto"), [0, 1]), rinominaDato(0, "r")).presente;
    expect(regole(c)).toEqual(["r.b", "r.voto"]);
  });

  test("il nome di un record già di un altro, poi corretto (o tolto l'altro): i dati del suo tipo lo seguono", () => {
    const aMeta = passi(conRecord, cambiaRecord(0, tipo("altro", "lato", "voto"), [0, 1]));
    expect(passi(aMeta, cambiaRecord(0, tipo("p", "lato", "voto"), [0, 1])).presente.functions[0]!.data[0]!.record).toBe("p");
    expect(passi(aMeta, eliminaRecord(1)).presente.functions[0]!.data[0]!.record).toBe("altro");
    expect(passi(aMeta, cambiaRecord(1, tipo("terzo", "n"), [0])).presente.functions[0]!.data[0]!.record).toBe("altro");
  });

  test("le voci dei casi d'uso del programma, e l'avviso di quelle che restano dice il nome che hanno", () => {
    const p = progetto([intero("x", { role: "input" }), intero("y", { role: "input" })], [legge("b1", "x"), legge("b2", "y")], {
      test_cases: [{ name: "t", inputs: [{ data: "x", text: "1" }, { data: "y", text: "2" }], expected: { output: "" } }],
    });
    const aMeta = passi(p, rinominaDato(1, "x"));
    expect(vociCheRestano(aMeta.presente, 1)).toEqual([]);
    const c = passi(aMeta, rinominaDato(1, "b")).presente;
    expect(c.test_cases![0]!.inputs.map((v) => v.data)).toEqual(["x", "b"]);
  });
});

describe("una sequenza qualunque di nomi buoni e cattivi", () => {
  /** Generatore a seme fisso (un LCG): la stessa sequenza a ogni corsa. */
  function casuale(seme: number) {
    let s = seme >>> 0;
    return (n: number) => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return Math.floor((s / 4294967296) * n);
    };
  }
  const iniziali = ["p", "q", "r", "s"];
  // Ogni dato ha un valore iniziale che lo riconosce: la prova sa chi è chi senza guardare i nomi.
  const base = progetto(
    iniziali.map((n, i) => intero(n, { initial: String(i) })),
    iniziali.map((n, i) => scrivi(`b${i + 1}`, n)),
  );
  const chi = (d: Dato) => Number(d.initial);
  // I nomi di mezzo: cattivi, e buoni ma contesi (gli iniziali e due in più).
  const proposti = ["", "2l", "lato b", "è", "a", "b", ...iniziali];

  function corsa(seme: number, riapri: boolean): { sbagliate: string[]; diMezzo: boolean } {
    const r = casuale(seme);
    let p = base;
    const fa = (op: Operazione) => {
      const e = op(p, 1000);
      if (!e.ok) throw new Error(JSON.stringify(e.rifiuto));
      p = e.progetto;
      if (riapri) {
        const letto = leggi(JSON.parse(salva(p)));
        if (!letto.ok) throw new Error("riaperto");
        p = letto.progetto;
      }
    };
    let diMezzo = false;
    for (let k = 0; k < 12; k++) {
      const dati = p.functions[0]!.data;
      const i = r(dati.length);
      const che = r(10);
      if (che < 8) fa(rinominaDato(i, proposti[r(proposti.length)]!));
      else if (che < 9) {
        if (i > 0) fa(spostaDato(i, -1));
      } else if (dati.length > 2) fa(eliminaDato(i));
      diMezzo ||= p.functions[0]!.data.some((d) => nomeDelleRegole(d) !== d.name);
    }
    // Alla fine ogni dato riceve un nome libero, dall'ultimo al primo.
    for (let i = p.functions[0]!.data.length - 1; i >= 0; i--) fa(rinominaDato(i, `fine_${chi(p.functions[0]!.data[i]!)}`));
    const restati = new Set(p.functions[0]!.data.map(chi));
    const sbagliate = regole(p).flatMap((testo, i) => {
      const suo = `fine_${i}`;
      return restati.has(i) && testo !== suo ? [`seme ${seme}: la regola di ${iniziali[i]} dice ${testo}`] : [];
    });
    return { sbagliate, diMezzo };
  }

  test("data un nome libero a ogni dato, ogni regola nomina il suo", () => {
    const semi = Array.from({ length: 400 }, (_, s) => s + 1);
    const esiti = semi.map((s) => corsa(s, false));
    expect(esiti.flatMap((e) => e.sbagliate)).toEqual([]);
    // Le premesse: quasi ogni sequenza è passata da un nome cattivo. Il controllo positivo: senza il ricordo (il progetto
    // salvato e riaperto a ogni passo) la stessa lettura trova regole rimaste.
    expect(esiti.filter((e) => e.diMezzo).length).toBeGreaterThan(semi.length / 2);
    expect(semi.flatMap((s) => corsa(s, true).sbagliate).length).toBeGreaterThan(semi.length / 2);
  });
});
