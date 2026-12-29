# AlgoDesign {{versione}}: note di rilascio

Versione {{delData}}, per Windows 10 e 11 a 64 bit, nella forma portabile: si estrae lo zip e si avvia `AlgoDesign.exe`, senza installarlo. Dalla stessa pagina si scaricano anche le versioni per Linux e per macOS. Come si avvia l'applicazione, i suoi requisiti e l'avviso di Windows al primo avvio sono nel file `LEGGIMI.md` (in inglese `README.md`); la scrittura del primo algoritmo, passo per passo, è nella guida «per cominciare», `guide/PER-COMINCIARE.md` (in inglese `guide/GETTING-STARTED.md`); come si usa l'applicazione è nella guida per lo studente, `guide/GUIDA-PER-LO-STUDENTE.md` (in inglese `guide/STUDENT-GUIDE.md`).

## Che cosa c'è di nuovo

Con questa versione la stampa è la stessa su Windows, su Linux e sul Mac. Su Windows i fogli cambiano poco: sono quelli che conosci già, con qualche correzione. Ci sono anche alcune novità più piccole e molte correzioni. Questa versione ha anche le novità delle precedenti: sono elencate nel registro delle modifiche, `CHANGELOG.md`.

### Novità

- **Quando salvi un PDF con «Salva come PDF»**, AlgoDesign dice il nome del file e la cartella, con «Mostra nella cartella» accanto, al posto dell'elenco dei download che si apriva prima. Il nome proposto è quello del progetto, non più «AlgoDesign».
- **«Flowchart e codice affiancati»**, nella finestra «Stampa», si sceglie con un clic solo: «Flowchart» e «Codice in» vengono spuntati insieme. Sotto «Progetto», «Dati» e «Test» la finestra dice che cosa stampano, o perché non si possono scegliere.
- **Se i fogli non si possono preparare**, AlgoDesign lo dice e «Riprova…» riapre la finestra «Stampa» con le scelte di prima.
- **Un vettore riempito in un ciclo e letto dopo il ciclo** non dà più l'avviso che «potrebbe non avere ancora un valore». Vale anche per le matrici, per le tabelle e per i vettori riempiti da una procedura. Se il ciclo ne riempie solo una parte, l'esecuzione si ferma sulla lettura dell'elemento senza valore e indica il blocco.
- **«Informazioni su AlgoDesign»** dice, accanto alla versione, anche un numero che indica la copia esatta, per esempio «(b321)»: scrivilo quando segnali un problema.

### Correzioni

- **Le tabelle stampate** dei dati, dei record e dei test restano dentro il foglio anche con una parola molto lunga, che va a capo.
- **La tabella di traccia**, quando una funzione ritorna, mostra la colonna del dato che riceve il valore: prima poteva restare nascosta sotto la colonna «Regola», che resta ferma. Se hai stretto in una sola le colonne di una procedura o di una funzione, quando cambia un suo dato viene evidenziata quella colonna. Il nome sopra le colonne di una funzione resta leggibile mentre la tabella scorre.
- **I messaggi sul flowchart**, quando c'è un angolo libero, non coprono più «Inizio», «Fine» e le parti di un ciclo e non finiscono sotto la guida aperta. Il percorso lungo di una cartella va a capo dentro il messaggio. La conferma di un file salvato non sparisce più al primo passo dell'esecuzione animata.
- **I nomi lunghi** nella scheda «Dati» vanno a capo e non spingono più fuori le altre colonne. In «Procedure e funzioni», coi nomi lunghi, il menu «⋯» resta sempre in vista mentre la tabella scorre di lato.
- **Nella scheda «Dati»** la barra di scorrimento sparisce quando non serve più, dopo che hai chiuso i campi di un dato.
- **La scritta che compare col puntatore del mouse su un pulsante** sparisce quando lo premi e non copre più ciò che si è aperto.
- **Nelle finestre che chiedono una scelta**, un contorno mostra quale pulsante risponde a Invio.
- **I segni ▼ e ▲** mostrano dove si apre e si chiude una parte, come «Altre opzioni ▼». Nelle Impostazioni i pulsanti ↑ e ↓ spostano un linguaggio del codice generato nell'elenco.

## Che cosa c'è

- **Il progetto**: un solo file `.algo` con i dati, le regole (il flowchart del programma principale e di ogni procedura o funzione), i test, il nome, l'autore, la descrizione e le note. Si crea, si apre (anche dagli ultimi cinque, con «Apri recenti»), si salva, e il messaggio dice in quale cartella, con «Mostra nella cartella» accanto; prima di perdere modifiche non salvate AlgoDesign chiede.
- **La vista dei dati**, a sinistra: costanti e variabili con nome, tipo (intero, reale, carattere, stringa, booleano o un record), forma (semplice, vettore o matrice), valore iniziale e ruolo (input, output, tutti e due o di lavoro); per una procedura o una funzione, sopra, i suoi parametri.
- **Il flowchart**, a destra: i blocchi assegnazione, lettura, scrittura, «se», «mentre», «ripeti», «per», «per ogni», procedura e commento, che si inseriscono dai «+», si scrivono nei loro campi, si spostano trascinandoli, si copiano e si cancellano; Annulla e Ripeti; tutto anche da tastiera. Gli errori e gli avvisi si vedono sul blocco e nella riga di stato in basso, ognuno con una spiegazione e un suggerimento.
- **Procedure e funzioni**, con i parametri per valore, per riferimento e di uscita, un risultato anche stringa o vettore, la ricorsione e le librerie da cui importarle.
- **L'esecuzione**: tutto insieme (F5), un'azione alla volta (F10), dentro e fuori dalle chiamate (F11, Maiusc+F11) o animata a tre velocità, con i punti di interruzione («Pausa qui», F9) o fino al blocco scelto («Esegui fino a qui», dal suo menu). Il blocco corrente è evidenziato e resta al centro della vista, una striscia in cima al flowchart dice la pausa, i valori si scrivono nella console, e la tabella di traccia mostra a ogni azione il valore di ogni dato, scorre fino alla colonna del dato appena cambiato e la segna, e in fondo, gialla come il blocco, ha la riga «▶» della prossima azione; a scelta, il riquadro «Ultimo passo» accanto alla regola eseguita dice il prima e il dopo; la tabella si esporta in un file CSV per un foglio di calcolo. Col puntatore del mouse sul nome di un dato, o con Maiusc+F9, se ne vedono tipo e valore.
- **I test**: i valori che il programma legge (input) e l'output atteso di una prova, scritti in una scheda accanto ai dati anche prima delle regole, o salvati da un'esecuzione, per il programma e per ogni procedura o funzione; si eseguono uno alla volta o tutti insieme, e l'esito dice «come atteso» o «diverso dall'atteso», con le differenze.
- **Il codice generato**: con «Codice», accanto al flowchart, lo stesso algoritmo in pseudocodice (in italiano o in inglese, come l'interfaccia), in Python e in C, e, se attivati, in TypeScript e in «Accademico», con la riga corrente evidenziata durante l'esecuzione; «Copia il codice» e «Salva il codice…», e una riga lunga scorre di lato. Sui test con cui AlgoDesign stesso è stato provato, il Python, il C, il TypeScript e il JavaScript generati danno lo stesso risultato dell'esecuzione in AlgoDesign, tranne quelli che provano i calcoli che il codice generato non controlla e il limite delle azioni (si veda «Da sapere»).
- **La stampa e le immagini**: il progetto su carta o in un PDF (di partenza il solo flowchart; le altre parti si scelgono), e il flowchart come immagine PNG o SVG o in un PDF su un foglio A4, col nome del progetto e l'autore in cima.
- **Il menu «Aiuto»**: la guida per lo studente (anche con F1, con la ricerca sempre sopra il testo), «Per cominciare», che la apre sul primo progetto passo per passo, i dodici esempi forniti, in gruppi (si aprono, se ne aggiungono, se ne eliminano), i comandi per segnalare un problema e le informazioni su AlgoDesign, con la versione e le licenze.
- **Le Impostazioni**, in sei schede, con «Generale» per prima: lingua (italiano o inglese, anche dalla riga di stato), dimensione dell'interfaccia e del testo (tutta l'interfaccia fino al 200%, il testo dei blocchi, la spaziatura), separatore dei decimali dei valori che il programma mostra (come la lingua, sempre il punto o sempre la virgola; in una Lettura un reale si scrive col punto o con la virgola), schermo proiettato per la LIM (linee più spesse, testo delle forme in grassetto, tabella di traccia e console più grandi), colori del flowchart e colori dei blocchi, disegno dei cicli, modo di scrivere blocchi e dati, test dalle esecuzioni, limiti e pila delle chiamate dei progetti nuovi, cartelle delle librerie e degli esempi, aspetto della barra, tabella di traccia, console e linguaggi del codice generato. Le scelte restano dopo il riavvio, nella cartella `data` accanto all'applicazione.

## Che cosa manca

- Compilare ed eseguire il codice generato dentro AlgoDesign: il codice si copia o si salva e si prova a parte, con un compilatore C, con Python o con Node.js.

## Cose da fare

Ciò che è previsto per le prossime versioni e che oggi non c'è. Non sono difetti.

- **In «Accademico» e nello strumento a riga di comando**: le matrici, i tipi `float` e `char`, `SQRT` e `-Infinity`.
- **Il limite di un milione di azioni e quello dei 1000 elementi di un vettore**: la guida ad «Accademico» spiega come rispondere lo stesso a un esercizio che li supera.

## Da sapere

- **I progetti delle versioni precedenti**, anche quelli fatti su Linux e sul Mac, si aprono con questa senza cambiamenti. **Non vale il contrario**: un progetto salvato con questa versione non si apre con le versioni precedenti alla 0.7.0-beta.3.
- **Il codice generato è semplice, da leggere**: non controlla i calcoli che il C lascia senza una regola (un intero che esce dal suo intervallo, una divisione intera per zero, un indice fuori dal vettore, un reale fuori dall'intervallo degli interi convertito in intero, un dato letto prima di avere un valore), né un reale che diventa infinito o non è un numero. Un commento in testa al programma Python, C e TypeScript lo dice; AlgoDesign, invece, ferma l'esecuzione su ognuno di questi errori e indica il blocco. Su questi calcoli il Python, il C e il TypeScript generati possono dare risultati diversi fra loro.
- **Un ciclo che non finisce**: AlgoDesign ferma l'esecuzione dopo un milione di azioni; il Python, il C e il TypeScript generati non hanno questo limite e il programma va fermato a mano.
- **Il Python generato** vuole Python 3.11 o successivo; il C generato si compila con un compilatore C11; il TypeScript generato si esegue con Node.js 24.
- **La pagina di prova** è provata in Chrome, in Edge e in Firefox. In Safari non è provata: per la riga dell'errore la pagina potrebbe mostrare «?», col motivo giusto.
- **Lo strumento a riga di comando** scrive solo i file che il comando produce e i suoi messaggi sono in italiano.
- **L'avviso di Windows al primo avvio**: AlgoDesign e lo strumento a riga di comando non sono firmati digitalmente; come procedere è nel `LEGGIMI.md`.
- **WebView2**: senza il componente di Windows che disegna la finestra, AlgoDesign non si apre; come controllare se c'è e dove scaricarlo è nel `LEGGIMI.md`.
- **Il file CSV della tabella di traccia**: una cella che comincia come una formula (`=`, `+`, `-`, `@`) si scrive preceduta da un apostrofo, che Excel e LibreOffice Calc mostrano (il `LEGGIMI.md` lo spiega).
- **La versione portabile non scrive nulla di suo nel profilo dell'utente né nel registro di Windows**: preferenze ed esempi stanno nella cartella `data` accanto all'applicazione, e i file che salvi stanno dove li metti tu. Windows, invece, annota da sé nel registro dell'utente gli ultimi file e cartelle delle sue finestre per aprire e salvare, il percorso dell'applicazione avviata, l'ultimo uso del componente WebView2 e, con la stampa, una firma delle sue impostazioni (il `LEGGIMI.md` lo spiega).
- **Da dove vengono i file**: ogni archivio della pagina delle release (lo zip, il `.tar.gz`, il `.dmg`) ha un'attestazione di provenienza, che dice che è stato costruito su GitHub dal codice di questa versione e si controlla con `gh attestation verify <nome del file> -R gilan65/AlgoDesign` (il `LEGGIMI.md` lo spiega).

## Difetti noti

I difetti già conosciuti e non ancora corretti in questa versione. Se ne trovi un altro, la guida per segnalare un malfunzionamento, `guide/GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md`, dice come farlo sapere.

- **Node.js all'uscita, su Windows.** Raramente, dopo aver eseguito il TypeScript generato, Node.js scrive alcune righe d'errore dopo il risultato, che è giusto: è un difetto di Node.js su Windows, non del programma (visto tre volte, in prove con molte centinaia di esecuzioni).
- **La virgola nei reali, nel codice generato.** AlgoDesign accetta un reale letto scritto con la virgola, `7,5`, come col punto; il codice generato lo legge solo col punto: lo stesso input `7,5` nel Python o nel C generati è un valore non valido. Negli input dei test che vuoi provare anche col codice generato, scrivi i reali col punto.
- **Un avviso di troppo sui vettori, in un caso.** Se in un ciclo un elemento di un vettore viene letto in una riga che sta prima di quella che lo riempie, AlgoDesign può avvisare che il dato «potrebbe non avere ancora un valore» anche quando il programma è giusto. Succede, per esempio, coi numeri di Fibonacci calcolati con un «se» dentro il ciclo. È un avviso, non un errore: il programma si esegue lo stesso. Sparisce se riempi i primi elementi prima del ciclo.
