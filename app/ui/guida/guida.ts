// La guida per lo studente nella finestra «Guida»: il Markdown di `docs/` convertito in HTML durante la build (la
// macro di `guide.ts`), così il prodotto non porta né il Markdown né un convertitore. La conversione la fa il
// convertitore di Bun (`Bun.markdown.html`), che gira solo nella build; qui si controlla ciò che ne esce.
//
// La guida usa un insieme piccolo di costrutti: titoli di tre livelli, elenchi puntati e numerati, tabelle, grassetto,
// corsivo e codice in linea. Ogni costrutto fuori dall'insieme (un collegamento, un'immagine, un blocco di codice, una
// citazione, una linea, il barrato, un a capo forzato, l'HTML scritto a mano, una tabella allineata) esce con
// un'etichetta o un attributo che l'insieme non ha, e la conversione si ferma con un errore che lo nomina: la build è
// rossa finché la guida non torna nell'insieme, o la finestra non impara a mostrarlo.
//
// Il titolo del documento (`# …`) non entra nel testo: lo dice già il titolo della finestra. I capitoli (`## …`)
// ricevono un `id` per l'indice.
//
// Le àncore: un capitolo o una sezione (`### …`) che si apre da fuori (una voce del menu, il collegamento da un avviso)
// finisce con un commento, `<!-- #nome -->`, lettere minuscole, cifre e trattini, lo stesso nome nelle due lingue. Un
// commento e non `{#nome}` perché la guida si legge anche su GitHub, che il commento lo nasconde e `{#nome}` lo lascia
// nel titolo (misurato col convertitore di GitHub). Il convertitore di Bun lascia il commento nel titolo
// (Bun 1.4.2, misurato): qui si toglie e diventa l'`id` del titolo, `guida-<nome>`. Un'àncora ripetuta, scritta male o
// fuori dalla fine di un titolo, e ogni altro commento, fermano la conversione. I capitoli senza àncora hanno l'`id`
// dell'indice, `guida-capitolo-<n>`, che nessuno da fuori deve usare: cambia se un capitolo si aggiunge prima.

/** Le etichette che la finestra sa mostrare, senza attributi. */
export const ETICHETTE_AMMESSE: readonly string[] = ["h1", "h2", "h3", "p", "ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td", "strong", "em", "code"];

export interface Capitolo {
  readonly id: string;
  readonly titolo: string;
}

export interface GuidaInHtml {
  /** Il titolo del documento, che nella finestra non si ripete. */
  readonly titolo: string;
  readonly html: string;
  readonly capitoli: readonly Capitolo[];
  /** Le àncore, nell'ordine del testo: il nome scritto nel Markdown (senza `#` e senza `guida-`). */
  readonly ancore: readonly string[];
  /** Il titolo di ogni àncora, senza il numero del capitolo («Record, matrici e tabelle»): «Nella guida: «…»». */
  readonly titoli: Readonly<Record<string, string>>;
}

/** Le àncore che l'app apre da fuori, per nome: ognuna c'è nelle due guide (`guida.test.ts`). */
export const ANCORE_DELL_APP = {
  /** La voce «Per cominciare» del menu Aiuto: il primo progetto passo per passo. */
  perCominciare: "per-cominciare",
  /** Il riquadro di un errore o di un avviso («Nella guida»): il capitolo del suo genere (`capitoloDelMessaggio`). */
  dati: "dati",
  regole: "regole",
  espressioni: "espressioni",
  cicliPer: "cicli-per",
  record: "record-matrici-tabelle",
  funzioni: "procedure-e-funzioni",
} as const;

/** I codici dei messaggi per capitolo della guida; ogni altro codice va a «Le regole». */
export const codiciPerCapitolo: Readonly<Record<string, readonly string[]>> = {
  [ANCORE_DELL_APP.espressioni]: [
    "integer_division_to_real",
    "real_equality",
    "useless_conversion",
    "implicit_conversion",
    "type_mismatch",
    "condition_not_boolean",
    "chained_comparison",
    "chained_power",
    "division_by_literal_zero",
    "literal_out_of_range",
    "literal_leading_zero",
    "string_literal_too_long",
    "multi_code_character",
    "syntax_error",
  ],
  [ANCORE_DELL_APP.dati]: [
    "input_never_read",
    "output_never_written",
    "missing_role",
    "maybe_uninitialized",
    "unused_data",
    "unused_value",
    "uninitialized",
    "unknown_name",
    "invalid_name",
    "invalid_data_item",
    "assign_to_constant",
    "assign_to_read_only",
    "array_assignment",
    "limit_exceeded",
  ],
  [ANCORE_DELL_APP.record]: ["unknown_record", "unknown_record_field", "record_name_in_use", "invalid_record"],
  [ANCORE_DELL_APP.funzioni]: [
    "same_reference",
    "unknown_callee",
    "argument_mismatch",
    "reference_not_assignable",
    "function_as_statement",
    "procedure_in_expression",
    "function_with_effect",
    "invalid_default_value",
    "function_name_in_use",
    "reference_without_value",
    "recursion_too_deep",
    "recursion_data_too_large",
  ],
  [ANCORE_DELL_APP.cicliPer]: ["invalid_step"],
};

/** Il capitolo della guida (la sua àncora) che spiega il genere del messaggio dal codice dato. */
export function capitoloDelMessaggio(codice: string): string {
  for (const [ancora, codici] of Object.entries(codiciPerCapitolo)) if (codici.includes(codice)) return ancora;
  return ANCORE_DELL_APP.regole;
}

/** L'`id` nella pagina del titolo con l'àncora data. */
export const idDellAncora = (ancora: string): string => `guida-${ancora}`;

/** L'àncora in fondo a un titolo, come la scrive il convertitore: ` <!-- #nome -->`. */
const ANCORA_IN_FONDO = /\s*<!--\s*#(.*?)\s*-->\s*$/;
const NOME_DELL_ANCORA = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Il testo di un frammento HTML del convertitore: senza etichette, con le sue entità sciolte. */
export function testoDi(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&(lt|gt|quot|#39|amp);/g, (_, e: string) => ({ lt: "<", gt: ">", quot: '"', "#39": "'", amp: "&" })[e]!);
}

/** Il Markdown senza le àncore dei titoli: il testo da leggere (la copia nel pacchetto, le prove che lo confrontano con
 * la finestra). */
export const senzaAncore = (markdown: string): string => markdown.replace(/^(#{2,3} .*?)[ \t]*<!--[ \t]*#[^\n]*?-->[ \t]*(\r?)$/gm, "$1$2");

/** La guida da copiare nel pacchetto: senza le àncore dei titoli, e il primo commento che resta (un'àncora fuori dalla
 * fine di un titolo), o null. */
export function guidaPerIlPacchetto(markdown: string): { testo: string; rimasto: string | null } {
  const testo = senzaAncore(markdown);
  return { testo, rimasto: /<!--[^\r\n]*/.exec(testo)?.[0] ?? null };
}

/** Converte la guida col convertitore dato (`Bun.markdown.html` nella build) e controlla che ne escano solo le
 * etichette ammesse, senza attributi; altrimenti si ferma col nome del costrutto e il testo intorno. */
export function convertiLaGuida(nome: string, markdown: string, inHtml: (markdown: string) => string): GuidaInHtml {
  const html = inHtml(markdown);
  for (const m of html.matchAll(/<\/?([a-z][a-z\d]*)([^>]*)>/gi)) {
    const [etichetta, nomeDellEtichetta, attributi] = [m[0], m[1]!.toLowerCase(), m[2]!.trim()];
    if (ETICHETTE_AMMESSE.includes(nomeDellEtichetta) && attributi === "") continue;
    const intorno = testoDi(html.slice(Math.max(0, m.index - 60), m.index + etichetta.length + 60)).replace(/\s+/g, " ").trim();
    throw new Error(`${nome}: la finestra «Guida» non sa mostrare ${etichetta} (vicino a «${intorno}»): la guida usa solo titoli, elenchi, tabelle, grassetto, corsivo e codice in linea`);
  }
  const titolo = html.match(/^<h1>(.*?)<\/h1>\n?/);
  if (!titolo) throw new Error(`${nome}: la guida non comincia col suo titolo («# …»)`);
  const capitoli: Capitolo[] = [];
  const ancore: string[] = [];
  const titoli: Record<string, string> = {};
  const conAncora = (dentro: string): { id: string | null; dentro: string } => {
    const a = ANCORA_IN_FONDO.exec(dentro);
    if (!a) return { id: null, dentro };
    const ancora = a[1]!;
    if (!NOME_DELL_ANCORA.test(ancora)) throw new Error(`${nome}: l'àncora «<!-- #${ancora} -->» del titolo «${testoDi(dentro)}» non è un nome di lettere minuscole, cifre e trattini`);
    if (ancore.includes(ancora)) throw new Error(`${nome}: l'àncora «<!-- #${ancora} -->» compare due volte`);
    ancore.push(ancora);
    titoli[ancora] = testoDi(dentro.slice(0, a.index)).replace(/^\d+\.\s+/, "").trim();
    return { id: idDellAncora(ancora), dentro: dentro.slice(0, a.index) };
  };
  const corpo = html.slice(titolo[0].length).replace(/<h([23])>(.*?)<\/h\1>/g, (_, livello: string, prima: string) => {
    const { id, dentro } = conAncora(prima);
    if (livello === "3") return id === null ? `<h3>${dentro}</h3>` : `<h3 id="${id}" tabindex="-1">${dentro}</h3>`;
    const idDelCapitolo = id ?? `guida-capitolo-${capitoli.length + 1}`;
    capitoli.push({ id: idDelCapitolo, titolo: testoDi(dentro) });
    return `<h2 id="${idDelCapitolo}" tabindex="-1">${dentro}</h2>`;
  });
  // Un commento rimasto (un'àncora nel titolo del documento, in un paragrafo, a metà di un titolo, o un commento che non
  // è un'àncora) entrerebbe nella pagina: non si vede, ma nessuno lo saprebbe usare.
  const rimasto = /<!--[\s\S]*?(-->|$)/.exec(`${titolo[1]!}\n${corpo}`);
  if (rimasto) throw new Error(`${nome}: «${rimasto[0]}» fuori dalla fine di un titolo di capitolo («## …») o di sezione («### …»): nella guida i commenti sono solo le àncore, in fondo a quei titoli`);
  return { titolo: testoDi(titolo[1]!), html: corpo, capitoli, ancore, titoli };
}
