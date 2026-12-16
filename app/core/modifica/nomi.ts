// Il nome che le REGOLE hanno di un dato, quando non è quello scritto nella vista dei dati. Rinominando un dato con un nome
// che le regole non possono prendere (vuoto, con uno spazio, già di un altro) il dato lo prende e mostra l'errore, e le
// regole restano com'erano: il dato porta con sé il RICORDO del nome che hanno. Appena il suo nome è buono, anche perché è
// cambiato quello di un altro, le regole lo prendono e il ricordo sparisce. Lo stesso per le costanti comuni, per i record
// (il loro nome sta nei dati di quel tipo) e per i campi di un record.
//
// Il ricordo è una proprietà col nome di un SIMBOLO sull'oggetto del dato: lo copiano `{ ...d }` e gli elenchi, e quindi
// spostare, eliminare o rendere comune un dato lo porta dietro da sé; il lettore e il file non la vedono (`valida` la
// riporta sul progetto che il lettore ricostruisce, posizione per posizione); la cronologia lo tiene nei suoi progetti, e
// Annulla lo ritrova. Vale finché il progetto è aperto: salvato e riaperto, non c'è più.
//
// Le rinomine che diventano buone insieme si applicano INSIEME (due dati che si scambiano il nome), su un progetto in cui
// ogni dato ha il nome che le regole gli danno: lì i nomi non si confondono.
//
// Che cosa NON distingue: una regola scritta mentre un dato aspetta il nome che le regole danno ancora a un altro. Le regole
// sono testi, e i due nomi lì sono uguali: quando l'altro dato viene corretto, la regola nuova segue lui con quelle vecchie
// (con `x` e `y`: il secondo diventa `2l`, il primo `y`, si scrive una regola con `y`, il secondo diventa `w`: la regola
// nuova dice `w`). Fino alla correzione il programma ha errori e non parte, e il blocco mostra il nome che ha preso. Senza
// un dato che aspetta, una regola nuova è di chi porta in vista il nome che nomina. Restano poi le voci dei casi che
// possono essere di un altro dato (`voceDellaRadice`).

import { datiLettiAltrove, datiLettiNellaRadice } from "../casi/voci";
import type { Blocco, CasoDUso, Dato, DefinizioneDelRecord, Funzione, Progetto } from "../progetto/modello";
import { conTesti, eUnaParolaSola, nomina, rinominaICampiNelTesto, rinominaNelTesto } from "./rinomina";

const ricordo = Symbol("nome delle regole");
type Nominato = { readonly name: string; readonly [ricordo]?: string };

/** Il nome con cui le regole nominano il dato (il record, il campo): quello scritto, o quello del ricordo. */
export const nomeDelleRegole = (x: { readonly name: string }): string => (x as Nominato)[ricordo] ?? x.name;

const haIlRicordo = (x: { readonly name: string }): boolean => (x as Nominato)[ricordo] !== undefined;

/** Lo stesso oggetto senza il ricordo: una copia non ha regole sue. */
export function senzaRicordo<T extends { readonly name: string }>(x: T): T {
  if (!haIlRicordo(x)) return x;
  const { [ricordo]: _, ...resto } = x as T & Nominato;
  return resto as unknown as T;
}

/** `dopo` al posto di `prima`: se il nome cambia, col ricordo del nome che le regole hanno. Passando da `valida`, le
 * regole prendono il nome nuovo se possono. */
export function alPostoDi<T extends { readonly name: string }>(prima: { readonly name: string }, dopo: T): T {
  const vero = nomeDelleRegole(prima);
  return vero === dopo.name ? senzaRicordo(dopo) : { ...dopo, [ricordo]: vero };
}

// ------------------------------------------------------------------------------------- i dati e le costanti comuni

/** Un dato del progetto: della funzione con quell'`id`, o una costante comune (`null`). */
interface Posizione {
  readonly funzione: string | null;
  readonly indice: number;
}
interface Voce extends Posizione {
  readonly dato: Dato;
}

const vociDi = (p: Progetto): Voce[] => [
  ...(p.shared_constants ?? []).map((dato, indice) => ({ funzione: null, indice, dato })),
  ...p.functions.flatMap((f) => f.data.map((dato, indice) => ({ funzione: f.id, indice, dato }))),
];

const stessa = (a: Posizione, b: Posizione) => a.funzione === b.funzione && a.indice === b.indice;

/** Gli altri dati che si incontrano con questo nelle regole: quelli della sua funzione e le costanti comuni; per una
 * costante comune, i dati di ogni funzione. */
const vicini = (tutte: readonly Voce[], v: Posizione): Voce[] => tutte.filter((x) => !stessa(x, v) && (v.funzione === null || x.funzione === null || x.funzione === v.funzione));

/** Il progetto con ogni dato e ogni costante comune passati da `cambia`. */
function conIDati(p: Progetto, cambia: (d: Dato, dove: Posizione) => Dato): Progetto {
  return {
    ...p,
    ...(p.shared_constants ? { shared_constants: p.shared_constants.map((d, indice) => cambia(d, { funzione: null, indice })) } : {}),
    functions: p.functions.map((f) => ({ ...f, data: f.data.map((d, indice) => cambia(d, { funzione: f.id, indice })) })),
  };
}

/** Il progetto in cui ogni dato porta il nome che le regole gli danno. */
export const coiNomiDelleRegole = (p: Progetto): Progetto => (vociDi(p).some((v) => haIlRicordo(v.dato)) ? conIDati(p, (d) => senzaRicordo({ ...d, name: nomeDelleRegole(d) })) : p);

/** La funzione con le sue regole, anche ciò che restituisce, passate da `cambia`. */
const conLeSueRegole = (f: Funzione, cambia: (t: string) => string): Funzione => ({
  ...f,
  body: f.body.map((b: Blocco) => conTesti(b, cambia)),
  end: f.end.return_value === undefined ? f.end : { ...f.end, return_value: cambia(f.end.return_value) },
});

/** I dati, per `id` della funzione, a cui le voci `nome` dei casi della radice `r` possono andare: quelli con quel nome che
 * una lettura riceve, nella radice stessa e nelle procedure che chiama. */
export const destinatari = (p: Progetto, r: Funzione, nome: string): string[] => [
  ...(datiLettiNellaRadice(p, r.id).includes(nome) ? [r.id] : []),
  ...datiLettiAltrove(p, r.id).flatMap((g) => (g.dati.includes(nome) ? [g.funzione] : [])),
];

/** Che cosa fanno le voci dei casi della radice `r` rinominando il dato in posizione `indice` di `f`: seguono, se possono
 * essere solo di quel dato (anche nessuno, per i casi di `f` stessa); restano, se un altro dato con quel nome riceve una
 * lettura dalla stessa radice (la voce potrebbe essere sua: il nome da solo non lo dice); non lo riguardano, se la
 * radice non arriva al dato. */
export function voceDellaRadice(p: Progetto, f: Funzione, indice: number, r: Funzione): "segue" | "resta" | "fuori" {
  const d = f.data[indice]!;
  const letto = (d.parameter === undefined || d.parameter === "value") && f.kind === "procedure";
  if (r.id !== f.id && !letto) return "fuori";
  const a = destinatari(p, r, d.name);
  if (r.id !== f.id && !a.includes(f.id)) return "fuori";
  return a.every((x) => x === f.id) ? "segue" : "resta";
}

/** Il dato col nome `nuovo`, e con lui le sue regole e le voci dei casi destinate a lui, in un progetto coi nomi delle
 * regole. Una costante comune è di ogni funzione che non ha un dato suo con lo stesso nome. */
function conLaRinomina(p: Progetto, v: Posizione, nuovo: string): Progetto {
  const d = v.funzione === null ? p.shared_constants![v.indice]! : p.functions.find((f) => f.id === v.funzione)!.data[v.indice]!;
  const vecchio = d.name;
  const nelTesto = (t: string) => rinominaNelTesto(t, vecchio, nuovo);
  const rinominato = conIDati(p, (x, dove) => (stessa(dove, v) ? { ...x, name: nuovo } : x));
  if (v.funzione === null) return { ...rinominato, functions: rinominato.functions.map((f) => (f.data.some((x) => x.name === vecchio) ? f : conLeSueRegole(f, nelTesto))) };
  const f = p.functions.find((x) => x.id === v.funzione)!;
  const voci = <V extends { readonly data: string }>(c: CasoDUso<V>): CasoDUso<V> => ({ ...c, inputs: c.inputs.map((x) => (x.data === vecchio ? { ...x, data: nuovo } : x)) });
  const haCasi = (r: Funzione) => ((r.kind === "main" ? p.test_cases : r.test_cases) ?? []).length > 0;
  const segue = new Set(p.functions.filter((r) => haCasi(r) && voceDellaRadice(p, f, v.indice, r) === "segue").map((r) => r.id));
  return {
    ...rinominato,
    ...(p.test_cases && p.functions.some((r) => r.kind === "main" && segue.has(r.id)) ? { test_cases: p.test_cases.map(voci) } : {}),
    functions: rinominato.functions.map((x) => {
      const conRegole = x.id === f.id ? conLeSueRegole(x, nelTesto) : x;
      return x.kind !== "main" && x.test_cases && segue.has(x.id) ? { ...conRegole, test_cases: x.test_cases.map(voci) } : conRegole;
    }),
  };
}

/** Vero se una regola, o la voce di un caso, può nominare il dato col nome che le regole gli danno. */
function eInUso(p: Progetto, v: Voce): boolean {
  const nome = nomeDelleRegole(v.dato);
  let usato = false;
  const guarda = (t: string) => {
    usato ||= nomina(t, nome);
    return t;
  };
  for (const f of p.functions) if (v.funzione === null || v.funzione === f.id) conLeSueRegole(f, guarda);
  const nelleVoci = (casi: readonly CasoDUso<{ readonly data: string }>[] | undefined) => (casi ?? []).some((c) => c.inputs.some((x) => x.data === nome));
  return usato || nelleVoci(p.test_cases) || p.functions.some((f) => nelleVoci(f.test_cases));
}

/** Fra le voci col nome buono, quelle che le regole possono prendere adesso. Un nome che le regole danno ancora a un altro
 * aspetta che l'altro lasci il suo (o lo lasci nello stesso passo): le regole dei due si fonderebbero. Chi non aveva un
 * nome, un dato appena aggiunto, non aspetta: le regole con quel nome sono sue. */
function siPossono<V>(buone: readonly V[], conUnRicordo: readonly V[], nome: (v: V) => string, vero: (v: V) => string, siIncontrano: (a: V, b: V) => boolean, inUso: (v: V) => boolean): V[] {
  let scelte = [...buone];
  for (;;) {
    const restano = scelte.filter((v) => vero(v) === "" || !conUnRicordo.some((w) => w !== v && !scelte.includes(w) && siIncontrano(v, w) && vero(w) === nome(v) && inUso(w)));
    if (restano.length === scelte.length) return scelte;
    scelte = restano;
  }
}

/** Un nome che nel progetto non c'è, per far passare da lì due dati che si scambiano il nome. */
function nomeProvvisorio(p: Progetto): (k: number) => string {
  const testo = JSON.stringify(p);
  let radice = "provvisorio";
  while (testo.includes(radice)) radice += "_";
  return (k) => `${radice}${k}`;
}

function conLeRegoleDeiDati(da: Progetto): Progetto {
  let p = da;
  for (;;) {
    const prima = vociDi(p);
    if (!prima.some((v) => haIlRicordo(v.dato))) return p;
    // Il nome che le regole hanno è, in vista, di un altro dato: le regole sono le sue, e non c'è più nulla da ricordare.
    const diUnAltro = (d: Dato, dove: Posizione) => vicini(prima, dove).some((x) => (dove.funzione !== null || x.funzione === null) && !haIlRicordo(x.dato) && x.dato.name === nomeDelleRegole(d));
    const questo = conIDati(p, (d, dove) => (haIlRicordo(d) && diUnAltro(d, dove) ? senzaRicordo(d) : d));
    const tutte = vociDi(questo);
    const conUnRicordo = tutte.filter((v) => haIlRicordo(v.dato));
    const buone = conUnRicordo.filter(
      ({ dato, ...dove }) => eUnaParolaSola(dato.name) && !vicini(tutte, dove).some((x) => x.dato.name === dato.name) && !questo.functions.some((f) => f.name === dato.name),
    );
    const scelte = siPossono(
      buone,
      conUnRicordo,
      (v) => v.dato.name,
      (v) => nomeDelleRegole(v.dato),
      (a, b) => a.funzione === null || b.funzione === null || a.funzione === b.funzione,
      (v) => eInUso(questo, v),
    );
    if (scelte.length === 0) return questo;
    const coerente = coiNomiDelleRegole(questo);
    const provvisorio = nomeProvvisorio(questo);
    const partenza = scelte.length === 1 ? coerente : scelte.reduce((q, v, k) => conLaRinomina(q, v, provvisorio(k)), coerente);
    const rinominati = scelte.reduce((q, v) => conLaRinomina(q, v, v.dato.name), partenza);
    // Chi aspetta ancora riprende il suo nome in vista, col ricordo.
    p = conIDati(rinominati, (d, dove) => {
      const aspetta = conUnRicordo.find((v) => stessa(v, dove) && !scelte.includes(v));
      return aspetta ? alPostoDi(d, { ...d, name: aspetta.dato.name }) : d;
    });
  }
}

// --------------------------------------------------------------------------------------------- i record e i campi

/** I nomi dei dati del record `nome` che le regole della funzione vedono, come li scrivono le regole: i suoi e le costanti
 * comuni che nessun suo dato copre. */
function datiDelRecordIn(f: Funzione, comuni: readonly Dato[], nome: string): ReadonlySet<string> {
  const suoi = new Set(f.data.map(nomeDelleRegole));
  const delRecord = (d: Dato) => d.type === "record" && d.record === nome;
  return new Set([...f.data.filter(delRecord), ...comuni.filter((d) => !suoi.has(nomeDelleRegole(d)) && delRecord(d))].map(nomeDelleRegole));
}

/** Le funzioni coi campi del record `nome` rinominati nelle regole e nell'output atteso dei casi di una funzione che lo
 * restituisce (o una sua tabella): le righe del risultato, `→ .voto = 7` e `→ [0].voto = 7`; il resto dell'output resta. */
function coiCampiRinominati(p: Progetto, nome: string, nomi: ReadonlyMap<string, string>): readonly Funzione[] {
  const restituiscono = p.functions.filter((f) => f.return_type === "record" && f.return_record === nome && f.name !== undefined).map((f) => `${f.name}()`);
  const riga = (o: string) => o.replace(/^(→ (?:\[\d+\])*\.)([^ =\n]+)( = )/gm, (tutto, prima: string, campo: string, dopo: string) => (nomi.has(campo) ? `${prima}${nomi.get(campo)}${dopo}` : tutto));
  return p.functions.map((f) => {
    const g: Funzione =
      f.return_type !== "record" || f.return_record !== nome || f.test_cases === undefined
        ? f
        : { ...f, test_cases: f.test_cases.map((c) => (c.expected.output === undefined ? c : { ...c, expected: { ...c.expected, output: riga(c.expected.output) } })) };
    const basi = new Set([...datiDelRecordIn(g, p.shared_constants ?? [], nome), ...restituiscono]);
    return basi.size === 0 ? g : conLeSueRegole(g, (t) => rinominaICampiNelTesto(t, basi, nomi));
  });
}

/** Gli oggetti di un elenco (i record, i campi di un record) senza i ricordi che non valgono più né quelli che adesso si
 * possono applicare, e i nomi da applicare: da quello che le regole hanno a quello nuovo. */
function scegli<T extends { readonly name: string }>(elenco: readonly T[], buono: (nome: string) => boolean, inUso: (nome: string) => boolean): { readonly elenco: readonly T[]; readonly nomi: ReadonlyMap<string, string> } {
  const puliti = elenco.map((x) => (haIlRicordo(x) && elenco.some((y) => y !== x && !haIlRicordo(y) && y.name === nomeDelleRegole(x)) ? senzaRicordo(x) : x));
  const conUnRicordo = puliti.filter(haIlRicordo);
  const buone = conUnRicordo.filter((x) => buono(x.name) && !puliti.some((y) => y !== x && y.name === x.name));
  const scelte = siPossono(buone, conUnRicordo, (x) => x.name, nomeDelleRegole, () => true, (x) => inUso(nomeDelleRegole(x)));
  return { elenco: puliti.map((x) => (scelte.includes(x) ? senzaRicordo(x) : x)), nomi: new Map(scelte.map((x) => [nomeDelleRegole(x), x.name])) };
}

const haRicordiNeiRecord = (p: Progetto) => (p.records ?? []).some((r) => haIlRicordo(r) || r.fields.some(haIlRicordo));

function conLeRegoleDeiRecord(p: Progetto): Progetto {
  if (!haRicordiNeiRecord(p)) return p;
  let functions = p.functions;
  // I campi, record per record.
  const records = p.records!.map((r): DefinizioneDelRecord => {
    if (!r.fields.some(haIlRicordo)) return r;
    const cambiate = (nomi: ReadonlyMap<string, string>) => coiCampiRinominati({ ...p, functions }, nomeDelleRegole(r), nomi);
    const { elenco, nomi } = scegli(r.fields, eUnaParolaSola, (campo) => JSON.stringify(cambiate(new Map([[campo, `${campo}_`]]))) !== JSON.stringify(functions));
    if (nomi.size > 0) functions = cambiate(nomi);
    return { ...r, fields: elenco };
  });
  // Il nome di un record sta solo nei dati, nelle costanti comuni e nei risultati del suo tipo: qualunque testo va bene,
  // se non è di un altro record.
  const { elenco, nomi } = scegli(
    records,
    () => true,
    (nome) => vociDi(p).some((v) => v.dato.record === nome) || functions.some((f) => f.return_record === nome),
  );
  const q = { ...p, functions, records: elenco };
  if (nomi.size === 0) return q;
  const conITipi = conIDati(q, (d) => (d.record !== undefined && nomi.has(d.record) ? { ...d, record: nomi.get(d.record)! } : d));
  return { ...conITipi, functions: conITipi.functions.map((f) => (f.return_record !== undefined && nomi.has(f.return_record) ? { ...f, return_record: nomi.get(f.return_record)! } : f)) };
}

// ------------------------------------------------------------------------------------------------- per `valida`

/** Il progetto in cui ogni nome diventato buono è arrivato alle regole; gli altri col loro ricordo. */
export const coiNomiBuoniNelleRegole = (p: Progetto): Progetto => conLeRegoleDeiDati(conLeRegoleDeiRecord(p));

/** Il progetto `a`, che il lettore ha ricostruito da `da`, coi ricordi di `da`: gli stessi dati e record, nelle stesse
 * posizioni. */
export function coiRicordiDi(da: Progetto, a: Progetto): Progetto {
  const riporta = <T extends { readonly name: string }>(x: T, y: { readonly name: string } | undefined): T => (y !== undefined && haIlRicordo(y) ? alPostoDi({ name: nomeDelleRegole(y) }, x) : x);
  const conIDatiDi = vociDi(da).some((v) => haIlRicordo(v.dato))
    ? conIDati(a, (d, dove) => riporta(d, dove.funzione === null ? da.shared_constants?.[dove.indice] : da.functions.find((f) => f.id === dove.funzione)?.data[dove.indice]))
    : a;
  if (!haRicordiNeiRecord(da)) return conIDatiDi;
  return {
    ...conIDatiDi,
    records: (a.records ?? []).map((r, i) => riporta({ ...r, fields: r.fields.map((c, k) => riporta(c, da.records![i]?.fields[k])) }, da.records![i])),
  };
}
