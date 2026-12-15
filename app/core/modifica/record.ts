// Le modifiche dei record del progetto (i tipi coi campi), come quelle dei dati: funzioni pure che passano dal lettore. Un
// record si indica per POSIZIONE fra i record, non per nome: due record possono avere lo stesso nome finché l'utente non lo
// corregge (il controllo lo dice).
//
// Il nome di un record non compare mai nel testo delle regole: rinominarlo cambia il tipo dei dati, delle costanti comuni e
// dei risultati che lo nominano. Il nome di un CAMPO sì (`a.voto`, `t[i].voto`, `promosso(a).voto`): si cambia per PAROLE
// dell'analizzatore, dove la parola è il campo dopo un punto e prima del punto (sopra gli indici di una tabella) c'è il
// nome di un dato di quel record che la funzione vede (suo, o una costante comune che nessun suo dato copre) o la chiamata
// di una funzione che lo restituisce; `voto` da solo, `voti.voto` di un altro record o `"a.voto"` restano. I valori che
// seguono l'ordine dei campi (il valore iniziale di un record o di una tabella, le voci dei casi di un parametro) seguono
// i campi spostati, aggiunti (senza valore) e tolti.
//
// Il campo rinominato cambia anche nell'output atteso dei casi di una funzione che restituisce il record: le righe del
// risultato, `→ .voto = 7` e `→ [0].voto = 7` per una tabella.
//
// Che cosa NON guarda: le righe che il programma scrive da sé e che sembrano quelle del risultato (`→ .voto = …` scritto
// con una Scrittura), che cambiano con loro; le regole di validità dei record (nome, campi doppi, lunghezze), che sono
// del controllo statico.

import type { Dato, DefinizioneDelRecord, Funzione, Progetto } from "../progetto/modello";
import { alPostoDi, nomeDelleRegole, senzaRicordo } from "./nomi";
import { nomeDellaCopia, valida, type Operazione, type Risultato } from "./operazioni";

const nessuno: Risultato = { ok: false, rifiuto: { motivo: "record_inesistente" } };

const recordDi = (p: Progetto): readonly DefinizioneDelRecord[] => p.records ?? [];
const esiste = (p: Progetto, indice: number) => Number.isInteger(indice) && indice >= 0 && indice < recordDi(p).length;

/** Il progetto coi record dati; nessuno, e il campo non c'è. */
function conRecord(p: Progetto, records: readonly DefinizioneDelRecord[]): Progetto {
  const { records: _, ...senza } = p;
  return records.length === 0 ? senza : { ...senza, records };
}

/** Il record senza le chiavi facoltative a `undefined` nei campi. */
const pulito = (r: DefinizioneDelRecord): DefinizioneDelRecord => ({
  name: r.name,
  fields: r.fields.map((c) => (c.max_length === undefined ? { name: c.name, type: c.type } : { name: c.name, type: c.type, max_length: c.max_length })),
});

/** Il nome di un record per un record nuovo: vuoto, come un dato nuovo (il controllo lo segnala solo dopo i campi aperti). */
export const recordNuovo: DefinizioneDelRecord = { name: "", fields: [{ name: "", type: "integer" }] };

/** Un record nuovo in fondo. */
export const aggiungiRecord =
  (r: DefinizioneDelRecord = recordNuovo): Operazione =>
  (p, prossimo) =>
    valida(conRecord(p, [...recordDi(p), pulito(r)]), prossimo);

/**
 * Il record in quella posizione per intero, in un passo solo (la scheda conferma nome e campi insieme). `origini[k]` è la
 * posizione che il campo `k` aveva prima (assente per un campo nuovo): un campo con un'origine e un nome diverso è
 * rinominato, e con lui le regole che lo nominano (vedi in testa), se il nome nuovo si legge come un nome solo e non è di un
 * altro campo del record. Se il nome del record cambia, cambia anche nei dati, nelle costanti comuni e nei risultati che
 * lo nominano, se nessun altro record porta il nome vecchio e nessuno il nuovo.
 */
export const cambiaRecord =
  (indice: number, r: DefinizioneDelRecord, origini: readonly (number | undefined)[]): Operazione =>
  (p, prossimo) => {
    if (!esiste(p, indice)) return nessuno;
    const records = recordDi(p);
    const prima = records[indice]!;
    // I nomi cambiati, del record e dei campi, arrivano ai dati e alle regole passando da `valida` (nomi.ts).
    const nuovo = pulito(r);
    const dopo = alPostoDi(prima, {
      ...nuovo,
      fields: nuovo.fields.map((c, k) => {
        const origine = origini[k] === undefined ? undefined : prima.fields[origini[k]!];
        return origine === undefined ? c : alPostoDi(origine, c);
      }),
    });
    const suoNome = nomeDelleRegole(prima);

    // I valori nell'ordine dei campi: il campo `k` prende il valore del campo da cui viene; uno nuovo nessuno. Un elenco
    // che non ha un valore per campo di prima resta com'è (il controllo dice già la lunghezza).
    const stessoOrdine = r.fields.length === prima.fields.length && origini.every((j, k) => j === k);
    const riordina = <T>(xs: readonly T[], vuoto: T): readonly T[] => (xs.length === prima.fields.length ? r.fields.map((_, k) => (origini[k] === undefined ? vuoto : xs[origini[k]!]!)) : xs);
    const conIValori = <D extends Dato>(d: D): D => {
      if (stessoOrdine || d.type !== "record" || d.record !== suoNome || d.initial === undefined) return d;
      const v = d.initial;
      const elenco = (x: unknown): x is readonly string[] => Array.isArray(x) && x.every((y) => typeof y === "string");
      if (d.size === undefined) return elenco(v) ? { ...d, initial: riordina(v, "") } : d;
      if (Array.isArray(v)) return v.every(elenco) ? { ...d, initial: v.map((x) => riordina(x, "")) } : d;
      const each = (v as { each: unknown }).each;
      return elenco(each) ? { ...d, initial: { each: riordina(each, "") } } : d;
    };
    /** Le voci dei casi della funzione: quelle di un parametro del record (un gruppo di voci per campo, record dopo record)
     * riordinate al loro posto; un gruppo che non ha una voce per campo, o con le voci non una dopo l'altra (un caso
     * scritto apposta col dato sbagliato), resta com'è. */
    const conLeVoci = (f: Funzione): Funzione => {
      const parametri = f.data.filter((d) => d.type === "record" && d.record === suoNome && d.parameter !== undefined && d.parameter !== "out");
      if (stessoOrdine || parametri.length === 0 || f.test_cases === undefined) return f;
      const test_cases = f.test_cases.map((c) => {
        const gruppi = new Map(
          parametri.flatMap((d) => {
            const posti = c.inputs.flatMap((v, i) => (v.data === nomeDelleRegole(d) ? [i] : []));
            const n = d.size ?? 1;
            const contigue = posti.length > 0 && posti.at(-1)! - posti[0]! + 1 === posti.length;
            if (posti.length !== n * prima.fields.length || !contigue) return [];
            const suoi = posti.map((i) => c.inputs[i]!);
            const nuove = Array.from({ length: n }, (_, i) => riordina(suoi.slice(i * prima.fields.length, (i + 1) * prima.fields.length), { data: nomeDelleRegole(d) })).flat();
            return [[nomeDelleRegole(d), nuove] as const];
          }),
        );
        const scritti = new Set<string>();
        const inputs = c.inputs.flatMap((v) => {
          const g = gruppi.get(v.data);
          if (g === undefined) return [v];
          if (scritti.has(v.data)) return [];
          scritti.add(v.data);
          return g;
        });
        return { ...c, inputs };
      });
      return { ...f, test_cases };
    };

    const comuni = (p.shared_constants ?? []).map(conIValori);
    const functions = p.functions.map((f) => conLeVoci({ ...f, data: f.data.map(conIValori) }));
    const { shared_constants: _, ...senza } = p;
    const conLeComuni = comuni.length === 0 ? senza : { ...senza, shared_constants: comuni };
    return valida(
      conRecord({ ...conLeComuni, functions }, records.map((x, i) => (i === indice ? dopo : x))),
      prossimo,
    );
  };

/** Toglie il record; i dati che lo nominano restano, e mostrano l'errore del record che non c'è. */
export const eliminaRecord =
  (indice: number): Operazione =>
  (p, prossimo) =>
    esiste(p, indice) ? valida(conRecord(p, recordDi(p).filter((_, i) => i !== indice)), prossimo) : nessuno;

/** La copia sotto l'originale, col primo nome libero fra i record, i dati e le procedure e funzioni. */
export const duplicaRecord =
  (indice: number): Operazione =>
  (p, prossimo) => {
    if (!esiste(p, indice)) return nessuno;
    const records = recordDi(p);
    const usati = new Set([
      ...records.map((x) => x.name),
      ...(p.shared_constants ?? []).map((d) => d.name),
      ...p.functions.flatMap((f) => [...f.data.map((d) => d.name), ...(f.name === undefined ? [] : [f.name])]),
    ]);
    const r = records[indice]!;
    const copia = { ...senzaRicordo(r), name: nomeDellaCopia(usati, r.name), fields: r.fields.map(senzaRicordo) };
    return valida(conRecord(p, [...records.slice(0, indice + 1), copia, ...records.slice(indice + 1)]), prossimo);
  };

/** Scambia il record col vicino sopra (`-1`) o sotto (`1`). */
export const spostaRecord =
  (indice: number, verso: -1 | 1): Operazione =>
  (p, prossimo) => {
    if (!esiste(p, indice)) return nessuno;
    const records = recordDi(p);
    const altro = indice + verso;
    if (altro < 0 || altro >= records.length) return { ok: false, rifiuto: { motivo: "al_bordo" } };
    return valida(conRecord(p, records.map((x, i) => (i === indice ? records[altro]! : i === altro ? records[indice]! : x))), prossimo);
  };

/** Quanti dati (costanti comuni e parametri compresi) e risultati di funzione hanno il tipo del record `nome`: la conferma
 * prima di eliminarlo li conta. */
export function usiDelRecord(p: Progetto, nome: string): number {
  const delRecord = (d: Dato) => d.type === "record" && d.record === nome;
  return (p.shared_constants ?? []).filter(delRecord).length + p.functions.reduce((n, f) => n + f.data.filter(delRecord).length + (f.return_type === "record" && f.return_record === nome ? 1 : 0), 0);
}
