# AlgoDesign {{versione}}: note di rilascio

Versione {{delData}}, per i Mac con chip Apple e per quelli con processore Intel, da macOS 13.3 in poi: si apre il file `.dmg` e si avvia l'app `AlgoDesign`, che al primo avvio propone di copiarsi nella cartella Applicazioni (non c'è un programma d'installazione). Dalla stessa pagina si scaricano anche le versioni per Windows e per Linux. Come si avvia l'applicazione sul Mac, i suoi requisiti e ciò che sul Mac è diverso da Windows sono nel file `ALGODESIGN-PER-MAC.md` (in inglese `ALGODESIGN-FOR-MAC.md`); la scrittura del primo algoritmo, passo per passo, è nella guida «per cominciare», `guide/PER-COMINCIARE.md` (in inglese `guide/GETTING-STARTED.md`); come si usa l'applicazione è nella guida per lo studente, `guide/GUIDA-PER-LO-STUDENTE.md` (in inglese `guide/STUDENT-GUIDE.md`), che vale anche qui, coi tasti del Mac del capitolo «Sul Mac».

## Che cosa c'è di nuovo

Con questa versione la stampa è la stessa su Windows, su Linux e sul Mac. Sono cambiati i tasti per eseguire il programma passo per passo. Ci sono anche alcune novità più piccole e molte correzioni. Questa versione ha anche le novità delle precedenti: sono elencate nel registro delle modifiche, `CHANGELOG.md`.

### Novità

- **La stampa è la stessa su Windows, su Linux e sul Mac.** Su Linux e sul Mac ogni foglio è verticale o orizzontale come su Windows, anche dentro la stessa stampa. In alto c'è il nome del progetto e della parte; in basso, se li lasci scelti, il numero di pagina e la data con l'ora. Prima i fogli avevano tutti lo stesso verso e quelle righe mancavano. Nella finestra di stampa del sistema il verso non si sceglie più.
- **I tasti dell'esecuzione sono cambiati.** Ora «Passo» è fn+F6, «Entra» è fn+F7, «Esci» è fn+⇧F7 e «Pausa qui» è fn+F8 (⇧ è il tasto Maiusc). Il riquadro coi dati di un blocco si apre con fn+⇧F8. Prima servivano fn+F9, fn+F10 e fn+F11, che macOS usa per spostare le finestre e mostrare la scrivania. Se nelle Impostazioni di Sistema li hai tolti a macOS, funzionano ancora.
- **Quando salvi un PDF dalla stampa**, AlgoDesign dice il nome del file e la cartella, con «Mostra nella cartella» accanto. Il nome proposto è quello del progetto, non più «AlgoDesign».
- **«Flowchart e codice affiancati»**, nella finestra «Stampa», si sceglie con un clic solo: «Flowchart» e «Codice in» vengono spuntati insieme. Sotto «Progetto», «Dati» e «Test» la finestra dice che cosa stampano, o perché non si possono scegliere.
- **Se i fogli non si possono preparare**, AlgoDesign lo dice e «Riprova…» riapre la finestra «Stampa» con le scelte di prima.
- **Mentre i fogli si preparano**, la riga di stato dice «Preparazione della stampa…».
- **Un vettore riempito in un ciclo e letto dopo il ciclo** non dà più l'avviso che «potrebbe non avere ancora un valore». Vale anche per le matrici, per le tabelle e per i vettori riempiti da una procedura. Se il ciclo ne riempie solo una parte, l'esecuzione si ferma sulla lettura dell'elemento senza valore e indica il blocco.
- **«Informazioni su AlgoDesign»** dice, accanto alla versione, anche un numero che indica la copia esatta, per esempio «(b320)»: scrivilo quando segnali un problema.

### Correzioni

- **Su macOS 27** la barra di scorrimento c'è di nuovo nelle finestre, nei menu lunghi e nel codice generato. Nelle stampe i bordi delle tabelle sono spessi come su Windows.
- **La tabella dei dati stampata** è chiusa anche a destra.
- **La striscia che propone di copiare AlgoDesign in Applicazioni** ha i pulsanti accanto al testo, dove le notifiche di macOS non li coprono.
- **Le tabelle stampate** dei dati, dei record e dei test restano dentro il foglio anche con una parola molto lunga, che va a capo.
- **La tabella di traccia**, quando una funzione ritorna, mostra la colonna del dato che riceve il valore: prima poteva restare nascosta sotto la colonna «Regola», che resta ferma. Se hai stretto in una sola le colonne di una procedura o di una funzione, quando cambia un suo dato viene evidenziata quella colonna. Il nome sopra le colonne di una funzione resta leggibile mentre la tabella scorre.
- **I messaggi sul flowchart**, quando c'è un angolo libero, non coprono più «Inizio», «Fine» e le parti di un ciclo e non finiscono sotto la guida aperta. Il percorso lungo di una cartella va a capo dentro il messaggio. La conferma di un file salvato non sparisce più al primo passo dell'esecuzione animata.
- **I nomi lunghi** nella scheda «Dati» vanno a capo e non spingono più fuori le altre colonne. In «Procedure e funzioni», coi nomi lunghi, il menu «⋯» resta sempre in vista mentre la tabella scorre di lato.
- **Nella scheda «Dati»** la barra di scorrimento sparisce quando non serve più, dopo che hai chiuso i campi di un dato.
- **La scritta che compare col puntatore del mouse su un pulsante** sparisce quando lo premi e non copre più ciò che si è aperto.
- **Nelle finestre che chiedono una scelta**, un contorno mostra quale pulsante risponde a Invio.
- **I segni ▼ e ▲** mostrano dove si apre e si chiude una parte, come «Altre opzioni ▼». Nelle Impostazioni i pulsanti ↑ e ↓ spostano un linguaggio del codice generato nell'elenco.
- **Copiando il codice generato** con ⌘C, i numeri di riga restano fuori. Trascinando un messaggio o il titolo di una colonna non viene più selezionato il testo vicino.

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
- **La stampa di un flowchart molto grande**: se si restringe per stare nel foglio, il suo testo può essere appena più piccolo che su Windows e il flowchart può dividersi fra i fogli in un altro punto, perché il carattere del sistema è diverso.
- **La pagina di prova** è provata in Chrome, in Edge e in Firefox. In Safari non è provata: per la riga dell'errore la pagina potrebbe mostrare «?», col motivo giusto.
- **Lo strumento a riga di comando** scrive solo i file che il comando produce e i suoi messaggi sono in italiano.
- **Al primo avvio macOS blocca AlgoDesign e lo strumento a riga di comando**, che non sono firmati da Apple: come aprirli è nel `ALGODESIGN-PER-MAC.md` e nel `LEGGIMI.md` dello strumento. ⚠️ Se una finestra di macOS propone «Sposta nel Cestino», non sceglierlo mai: l'app finirebbe nel Cestino. Le volte dopo AlgoDesign si apre dalla cartella Applicazioni, dal Dock o con Spotlight, non dal file scaricato.
- **Il file CSV della tabella di traccia**: una cella che comincia come una formula (`=`, `+`, `-`, `@`) si scrive preceduta da un apostrofo, che LibreOffice Calc ed Excel mostrano.
- **Le preferenze, gli esempi e i dati della finestra** stanno nella Libreria dell'utente, in quattro posti col nome `io.github.gilan65.algodesign`; i file che salvi stanno dove li metti tu. Il `ALGODESIGN-PER-MAC.md` li elenca e dice come toglierli.
- **Da dove vengono i file**: ogni archivio della pagina delle release (lo zip, il `.tar.gz`, il `.dmg`) ha un'attestazione di provenienza, che dice che è stato costruito su GitHub dal codice di questa versione e si controlla con `gh attestation verify <nome del file> -R gilan65/AlgoDesign` (il `LEGGIMI.md` lo spiega).

## Difetti noti

I difetti già conosciuti e non ancora corretti in questa versione. Se ne trovi un altro, la guida per segnalare un malfunzionamento, `guide/GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md`, dice come farlo sapere.

- **La virgola nei reali, nel codice generato.** AlgoDesign accetta un reale letto scritto con la virgola, `7,5`, come col punto; il codice generato lo legge solo col punto: lo stesso input `7,5` nel Python o nel C generati è un valore non valido. Negli input dei test che vuoi provare anche col codice generato, scrivi i reali col punto.
- **Un avviso di troppo sui vettori, in un caso.** Se in un ciclo un elemento di un vettore viene letto in una riga che sta prima di quella che lo riempie, AlgoDesign può avvisare che il dato «potrebbe non avere ancora un valore» anche quando il programma è giusto. Succede, per esempio, coi numeri di Fibonacci calcolati con un «se» dentro il ciclo. È un avviso, non un errore: il programma si esegue lo stesso. Sparisce se riempi i primi elementi prima del ciclo.
