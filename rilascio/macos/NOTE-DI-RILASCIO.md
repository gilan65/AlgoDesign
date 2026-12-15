# AlgoDesign {{versione}}: note di rilascio

Versione {{delData}}, per i Mac con chip Apple e per quelli con processore Intel, da macOS 13.3 in poi: si apre il file `.dmg` e si avvia l'app `AlgoDesign`, che al primo avvio si copia da sé nella cartella Applicazioni, se glielo chiedi (non c'è un programma d'installazione). Dalla stessa pagina si scaricano anche le versioni per Windows e per Linux. Come si avvia l'applicazione sul Mac, i suoi requisiti e ciò che sul Mac è diverso da Windows sono nel file `ALGODESIGN-PER-MAC.md`; la scrittura del primo algoritmo, passo per passo, è nella guida «per cominciare», `guide/PER-COMINCIARE.md` (in inglese `guide/GETTING-STARTED.md`); come si usa l'applicazione è nella guida per lo studente, `guide/GUIDA-PER-LO-STUDENTE.md` (in inglese `guide/STUDENT-GUIDE.md`), che vale anche qui, coi tasti del Mac del capitolo «Sul Mac».

## Che cosa c'è di nuovo

Rispetto alla versione 1.0.1:

- **Più semplice da usare.** Ogni compito, dal primo progetto alla consegna, è stato rivisto perché si faccia con meno passi e meno dubbi: il flowchart vuoto dice da dove partire, «Nuovo progetto» chiede il nome e l'autore (il resto è in «Altre opzioni»), ogni riga dei dati e dei test ha il suo menu «⋯», un avviso o un errore sul blocco si apre con un clic e porta al punto giusto della guida, «Incolla» e «Rifai» sono nella barra; dove «Annulla» rimedia a un'eliminazione AlgoDesign non chiede più conferma. Al primo salvataggio chiede il nome dell'autore.
- **L'esecuzione passo passo più chiara.** La tabella di traccia scorre fino al dato appena cambiato e lo segna, la riga «▶» in fondo dice la prossima azione e, a scelta, il riquadro «Ultimo passo» dice il prima e il dopo dell'azione eseguita, anche dentro le procedure e le funzioni. Le pause si mettono con «Pausa qui» e si tolgono tutte insieme con «Togli le pause».
- **I test.** I «casi d'uso» ora si chiamano «test» e il risultato che ci si aspetta «output atteso».
- **Un aspetto nuovo**, più riposante e più leggibile, con poche dimensioni del testo, sempre le stesse, chiaro o scuro come il sistema.
- **Le opzioni per l'inclusione, pensate per chi vede poco o legge con fatica**, nelle Impostazioni, scheda «Generale»: tutta l'interfaccia ingrandita fino al 200% (anche con Ctrl + e Ctrl − o dal pulsante «Aa» nella riga di stato), il testo dei blocchi del flowchart più grande, il testo più spaziato nella guida, nella tabella di traccia e nella console. Fino al 200% ogni comando resta raggiungibile, anche in una finestra piccola. Ogni testo ha almeno il contrasto 4,5:1 chiesto dalle regole di accessibilità (WCAG 2.2, livello AA) e AlgoDesign segue il contrasto elevato di Windows, di macOS e di Linux.
- **Lo schermo proiettato (LIM).** Una casella nelle Impostazioni rende più spesse le linee del flowchart, scrive in grassetto il testo delle forme, ingrandisce il testo della tabella di traccia, della console e della striscia della pausa; con lei «Adatta alla finestra» ingrandisce il flowchart anche oltre il 100%. È stata provata in aula.
- **Le Impostazioni in sei schede**, con «Generale» per prima. **Il separatore dei decimali**: i reali che il programma mostra si scrivono con la virgola in italiano e col punto in inglese, oppure sempre allo stesso modo. In una Lettura un reale si scrive col punto o con la virgola.
- **La guida** si apre al capitolo giusto da ogni «Nella guida» e con F1; «Per cominciare» la apre sul primo progetto. L'indice segna il capitolo che stai leggendo e la guida si allarga trascinandone il bordo.
- **Il PDF del flowchart**: «Esporta il flowchart» lo salva anche in un PDF su un foglio A4; «Stampa» parte col solo flowchart.
- **Sul Mac** un file `.algo` si apre col doppio clic nel Finder o con «Apri con» e le barre di scorrimento sono sempre visibili (o solo mentre si scorre, a scelta).
- **I pacchetti**: le guide stanno nella cartella `guide`. Ogni file della pagina delle release ha un'attestazione di provenienza, che dice che è stato costruito su GitHub dal codice di questa versione; come controllarla è nel README.

Le correzioni:

- In pausa, un dato letto e poi rinominato: «Riesegui» lo riconosce: non riscrive le sue letture nella console e riapplica un valore scritto a mano.
- Una Lettura tolta in pausa e rimessa con «Annulla»: «Riesegui» ritrova il valore che aveva letto.
- Mentre una finestra è aperta, per esempio «Stampa», l'esecuzione animata aspetta.
- Rinominando il campo di un record che una funzione restituisce, il nome cambia anche nell'output atteso dei test.
- Il valore iniziale di una tabella scritto senza graffe resta giusto passando a «elenco per record».
- Nella pagina di prova dello strumento a riga di comando, la selezione col mouse prende solo il codice.
- Nella tabella di traccia, un valore scritto a mano in una cella fuori vista non si perde più quando si prosegue.
- Un a capo nel nome del progetto non rompe più l'intestazione dei fogli stampati.
- Nella scheda del dato, il campo del valore iniziale è alto come gli altri.
- Lo strumento a riga di comando: se il disco si riempie mentre `stampa` scrive, i file di prima restano com'erano; `accademico`, con la forma `procedure`, tiene i valori iniziali.

## Che cosa c'è

- **Il progetto**: un solo file `.algo` con i dati, le regole (il flowchart del programma principale e di ogni procedura o funzione), i test, il nome, l'autore, la descrizione e le note. Si crea, si apre (anche dagli ultimi cinque, con «Apri recenti»), si salva, e il messaggio dice in quale cartella, con «Mostra nella cartella» accanto; prima di perdere modifiche non salvate AlgoDesign chiede, anche uscendo con ⌘Q.
- **La vista dei dati**, a sinistra: costanti e variabili con nome, tipo (intero, reale, carattere, stringa, booleano o un record), forma (semplice, vettore o matrice), valore iniziale e ruolo (input, output, tutti e due o di lavoro); per una procedura o una funzione, sopra, i suoi parametri.
- **Il flowchart**, a destra: i blocchi assegnazione, lettura, scrittura, «se», «mentre», «ripeti», «per», «per ogni», procedura e commento, che si inseriscono dai «+», si scrivono nei loro campi, si spostano trascinandoli, si copiano e si cancellano; Annulla e Ripeti; tutto anche da tastiera. Gli errori e gli avvisi si vedono sul blocco e nella riga di stato in basso, ognuno con una spiegazione e un suggerimento.
- **Procedure e funzioni**, con i parametri per valore, per riferimento e di uscita, un risultato anche stringa o vettore, la ricorsione e le librerie da cui importarle.
- **L'esecuzione**: tutto insieme, un'azione alla volta, dentro e fuori dalle chiamate o animata a tre velocità, con i punti di interruzione («Pausa qui») o fino al blocco scelto («Esegui fino a qui», dal suo menu). Il blocco corrente è evidenziato e resta al centro della vista, una striscia in cima al flowchart dice la pausa, i valori si scrivono nella console, e la tabella di traccia mostra a ogni azione il valore di ogni dato, scorre fino alla colonna del dato appena cambiato e la segna, e in fondo, gialla come il blocco, ha la riga «▶» della prossima azione; a scelta, il riquadro «Ultimo passo» accanto alla regola eseguita dice il prima e il dopo; la tabella si esporta in un file CSV per un foglio di calcolo. Col puntatore del mouse sul nome di un dato se ne vedono tipo e valore.
- **I test**: i valori che il programma legge (input) e l'output atteso di una prova, scritti in una scheda accanto ai dati anche prima delle regole, o salvati da un'esecuzione, per il programma e per ogni procedura o funzione; si eseguono uno alla volta o tutti insieme, e l'esito dice «come atteso» o «diverso dall'atteso», con le differenze.
- **Il codice generato**: con «Codice», accanto al flowchart, lo stesso algoritmo in pseudocodice (in italiano o in inglese, come l'interfaccia), in Python e in C, e, se attivati, in TypeScript e in «Accademico», con la riga corrente evidenziata durante l'esecuzione; «Copia il codice» e «Salva il codice…», e una riga lunga scorre di lato. Sui test con cui AlgoDesign stesso è stato provato, il Python, il C, il TypeScript e il JavaScript generati danno lo stesso risultato dell'esecuzione in AlgoDesign, tranne quelli che provano i calcoli che il codice generato non controlla e il limite delle azioni (si veda «Da sapere»).
- **La stampa e le immagini**: il progetto su carta o in un PDF (di partenza il solo flowchart; le altre parti si scelgono), e il flowchart come immagine PNG o SVG o in un PDF su un foglio A4, col nome del progetto e l'autore in cima.
- **Il menu «Aiuto»**: la guida per lo studente (anche con fn+F1, con la ricerca sempre sopra il testo), «Per cominciare», che la apre sul primo progetto passo per passo, i dodici esempi forniti, in gruppi (si aprono, se ne aggiungono, se ne eliminano), i comandi per segnalare un problema e le informazioni su AlgoDesign, con la versione e le licenze.
- **Le Impostazioni**, in sei schede, con «Generale» per prima: lingua (italiano o inglese, anche dalla riga di stato), dimensione dell'interfaccia e del testo (tutta l'interfaccia fino al 200%, il testo dei blocchi, la spaziatura), separatore dei decimali dei valori che il programma mostra (come la lingua, sempre il punto o sempre la virgola; in una Lettura un reale si scrive col punto o con la virgola), schermo proiettato per la LIM (linee più spesse, testo delle forme in grassetto, tabella di traccia e console più grandi), colori del flowchart e colori dei blocchi, disegno dei cicli, modo di scrivere blocchi e dati, test dalle esecuzioni, limiti e pila delle chiamate dei progetti nuovi, cartelle delle librerie e degli esempi, aspetto della barra, tabella di traccia, console e linguaggi del codice generato. Le scelte restano dopo il riavvio, nella Libreria dell'utente.

## Che cosa manca

- Compilare ed eseguire il codice generato dentro AlgoDesign: il codice si copia o si salva e si prova a parte, con un compilatore C, con Python o con Node.js.

## Cose da fare

Ciò che è previsto per le prossime versioni e che oggi non c'è. Non sono difetti.

- **In «Accademico» e nello strumento a riga di comando**: le matrici, i tipi `float` e `char`, `SQRT` e `-Infinity`.
- **Il limite di un milione di azioni e quello dei 1000 elementi di un vettore**: la guida ad «Accademico» spiega come rispondere lo stesso a un esercizio che li supera.

## Da sapere

- **I progetti delle versioni precedenti**, anche quelli fatti su Windows e su Linux, si aprono con questa senza cambiamenti. **Non vale il contrario**: un progetto salvato con questa versione non si apre con le versioni precedenti alla 0.7.0-beta.3.
- **Il codice generato è semplice, da leggere**: non controlla i calcoli che il C lascia senza una regola (un intero che esce dal suo intervallo, una divisione intera per zero, un indice fuori dal vettore, un reale fuori dall'intervallo degli interi convertito in intero, un dato letto prima di avere un valore), né un reale che diventa infinito o non è un numero. Un commento in testa al programma Python, C e TypeScript lo dice; AlgoDesign, invece, ferma l'esecuzione su ognuno di questi errori e indica il blocco. Su questi calcoli il Python, il C e il TypeScript generati possono dare risultati diversi fra loro.
- **Un ciclo che non finisce**: AlgoDesign ferma l'esecuzione dopo un milione di azioni; il Python, il C e il TypeScript generati non hanno questo limite e il programma va fermato a mano.
- **Il Python generato** vuole Python 3.11 o successivo; il C generato si compila con un compilatore C11; il TypeScript generato si esegue con Node.js 24.
- **La pagina di prova** è provata in Chrome, in Edge e in Firefox. In Safari non è provata: per la riga dell'errore la pagina potrebbe mostrare «?», col motivo giusto.
- **Lo strumento a riga di comando** scrive solo i file che il comando produce e i suoi messaggi sono in italiano.
- **Al primo avvio macOS blocca AlgoDesign e lo strumento a riga di comando**, che non sono firmati da Apple: come aprirli è nel `ALGODESIGN-PER-MAC.md` e nel `LEGGIMI.md` dello strumento. ⚠️ Se una finestra di macOS propone «Sposta nel Cestino», non sceglierlo mai: butta via l'app. Le volte dopo AlgoDesign si apre dalla cartella Applicazioni, dal Dock o con Spotlight, non dal file scaricato.
- **Il file CSV della tabella di traccia**: una cella che comincia come una formula (`=`, `+`, `-`, `@`) si scrive preceduta da un apostrofo, che LibreOffice Calc ed Excel mostrano.
- **Le preferenze, gli esempi e i dati della finestra** stanno nella Libreria dell'utente, in quattro posti col nome `io.github.gilan65.algodesign`; i file che salvi stanno dove li metti tu. Il `ALGODESIGN-PER-MAC.md` li elenca e dice come toglierli.
- **Da dove vengono i file**: ognuno ha un'attestazione di provenienza, che dice che è stato costruito su GitHub dal codice di questa versione e si controlla con `gh attestation verify <nome del file> -R gilan65/AlgoDesign` (il `LEGGIMI.md` lo spiega).

## Difetti noti

I difetti già conosciuti e non ancora corretti in questa versione. Se ne trovi un altro, la guida per segnalare un malfunzionamento, `guide/GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md`, dice come farlo sapere.

- **La stampa sul Mac.** I fogli si stampano tutti in verticale, anche il flowchart e il codice affiancati, che su Windows vanno su fogli orizzontali, e senza l'intestazione e senza il piè di pagina. Per avere un PDF, in quella finestra si fa clic su «PDF»: il nome proposto è «AlgoDesign», non quello del progetto. L'avviso nella finestra «Stampa» di AlgoDesign lo ricorda.
- **La virgola nei reali, nel codice generato.** AlgoDesign accetta un reale letto scritto con la virgola, `7,5`, come col punto; il codice generato lo legge solo col punto: lo stesso input `7,5` nel Python o nel C generati è un valore non valido. Negli input dei test che vuoi provare anche col codice generato, scrivi i reali col punto.
- **La finestra «Stampa» su macOS 13.** I titoli dei gruppi vanno a capo in una colonna stretta («Di quali / procedure / e funzioni»); le scelte funzionano.
