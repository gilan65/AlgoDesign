# AlgoDesign: registro delle modifiche

Le novità e le correzioni di ogni versione, dalla più recente. Il dettaglio di una versione è nelle sue note di rilascio (`NOTE-DI-RILASCIO.md`); come si usa AlgoDesign è nella guida per lo studente (`GUIDA-PER-LO-STUDENTE.md`).

## 1.1.2, 30 dicembre 2026

La stampa è la stessa su Windows, su Linux e sul Mac. Quando salvi un PDF dalla stampa, AlgoDesign dice dove si trova. Sul Mac sono cambiati i tasti per eseguire il programma passo per passo. Le correzioni riguardano la tabella di traccia, i messaggi e i nomi lunghi.

### Novità

- **La stampa è la stessa su Windows, su Linux e sul Mac.** Su Linux e sul Mac ogni foglio è verticale o orizzontale come su Windows, anche dentro la stessa stampa. In alto c'è il nome del progetto e della parte; in basso, se li lasci scelti, il numero di pagina e la data con l'ora. Prima i fogli avevano tutti lo stesso verso e quelle righe mancavano. Nella finestra di stampa del sistema il verso non si sceglie più.
- **Quando salvi un PDF dalla stampa** (su Windows con «Salva come PDF»), AlgoDesign dice il nome del file e la cartella, con «Mostra nella cartella» accanto. Il nome proposto è quello del progetto.
- **«Flowchart e codice affiancati»**, nella finestra «Stampa», si sceglie con un clic solo: «Flowchart» e «Codice in» vengono spuntati insieme. Sotto «Progetto», «Dati» e «Test» la finestra dice che cosa stampano, o perché non si possono scegliere.
- **Se i fogli non si possono preparare**, AlgoDesign lo dice e «Riprova…» riapre la finestra «Stampa» con le scelte di prima. Su Linux lo fa anche quando il PDF non è stato salvato o la stampante non ha ricevuto i fogli.
- **Un vettore riempito in un ciclo e letto dopo il ciclo** non dà più l'avviso che «potrebbe non avere ancora un valore». Vale anche per le matrici, per le tabelle e per i vettori riempiti da una procedura. Se il ciclo ne riempie solo una parte, l'esecuzione si ferma sulla lettura dell'elemento senza valore e indica il blocco.
- **«Informazioni su AlgoDesign»** dice, accanto alla versione, anche un numero che indica la copia esatta, per esempio «(b321)»: scrivilo quando segnali un problema.

### Correzioni su tutti i sistemi

- **Le tabelle stampate** dei dati, dei record e dei test restano dentro il foglio anche con una parola molto lunga, che va a capo.
- **La tabella di traccia**, quando una funzione ritorna, mostra la colonna del dato che riceve il valore: prima poteva restare nascosta sotto la colonna «Regola», che resta ferma. Se hai stretto in una sola le colonne di una procedura o di una funzione, quando cambia un suo dato viene evidenziata quella colonna. Il nome sopra le colonne di una funzione resta leggibile mentre la tabella scorre.
- **I messaggi sul flowchart**, quando c'è un angolo libero, non coprono più «Inizio», «Fine» e le parti di un ciclo e non finiscono sotto la guida aperta. Il percorso lungo di una cartella va a capo dentro il messaggio. La conferma di un file salvato non sparisce più al primo passo dell'esecuzione animata.
- **I nomi lunghi** nella scheda «Dati» vanno a capo e non spingono più fuori le altre colonne. In «Procedure e funzioni», coi nomi lunghi, il menu «⋯» resta sempre in vista mentre la tabella scorre di lato.
- **Nella scheda «Dati»** la barra di scorrimento sparisce quando non serve più, dopo che hai chiuso i campi di un dato.
- **La scritta che compare col puntatore del mouse su un pulsante** sparisce quando lo premi e non copre più ciò che si è aperto.
- **Nelle finestre che chiedono una scelta**, un contorno mostra quale pulsante risponde a Invio.
- **I segni ▼ e ▲** mostrano dove si apre e si chiude una parte, come «Altre opzioni ▼». Nelle Impostazioni i pulsanti ↑ e ↓ spostano un linguaggio del codice generato nell'elenco.

### Correzioni su Linux

- **Mentre i fogli si preparano**, la riga di stato dice «Preparazione della stampa…».
- **Un errore della stampante** che arriva quando la finestra di stampa è già chiusa ora viene mostrato.
- **Copiando il codice generato** con Ctrl+C, i numeri di riga restano fuori. Trascinando un messaggio o il titolo di una colonna non viene più selezionato il testo vicino.

### Novità e correzioni sul Mac

- **I tasti dell'esecuzione sono cambiati.** Ora «Passo» è fn+F6, «Entra» è fn+F7, «Esci» è fn+⇧F7 e «Pausa qui» è fn+F8 (⇧ è il tasto Maiusc). Il riquadro coi dati di un blocco si apre con fn+⇧F8. Prima servivano fn+F9, fn+F10 e fn+F11, che macOS usa per spostare le finestre e mostrare la scrivania. Se nelle Impostazioni di Sistema li hai tolti a macOS, funzionano ancora.
- **Mentre i fogli si preparano**, la riga di stato dice «Preparazione della stampa…».
- **Su macOS 27** la barra di scorrimento c'è di nuovo nelle finestre, nei menu lunghi e nel codice generato. Nelle stampe i bordi delle tabelle sono spessi come su Windows.
- **La tabella dei dati stampata** è chiusa anche a destra.
- **La striscia che propone di copiare AlgoDesign in Applicazioni** ha i pulsanti accanto al testo, dove le notifiche di macOS non li coprono.
- **Copiando il codice generato** con ⌘C, i numeri di riga restano fuori. Trascinando un messaggio o il titolo di una colonna non viene più selezionato il testo vicino.

## 1.1.1, 18 dicembre 2026

Una versione con solo correzioni, per Windows, Linux e Mac. Le due più importanti: un dato rinominato cambia sempre nome anche nelle regole e, sul Mac, il primo avvio non finisce più nel Cestino.

### Correzioni su tutti i sistemi

- **Rinominare un dato** cambia sempre il nome anche nelle regole. Prima, se scrivevi un nome che non va bene (già usato, vuoto o con uno spazio) e poi lo correggevi, il flowchart restava col nome vecchio. Vale anche per i parametri, i record e i loro campi; una frase dice se le regole sono cambiate o che cosa manca.
- **Con la scheda di un dato aperta**, il doppio clic su un altro dato apre proprio quello, e il clic sul suo segno d'errore o sul suo menu «⋯» non si perde più. Lo stesso vale per i record e per i test.
- **L'errore e i pulsanti «Conferma» e «Annulla»** restano in vista nella scheda di un dato, di un record o di un test, anche sullo schermo piccolo di un portatile.
- **La vista dei dati si legge meglio**: il nome di un dato non si spezza più a metà parola quando c'è posto, una riga sotto i dati dice come si modificano, e quando c'è un solo avviso o errore la riga di stato ha «Leggi l'avviso» o «Leggi l'errore». I messaggi sul flowchart vanno in un angolo dove non coprono i blocchi, se ce n'è uno libero.
- **La finestra non scorre più tutta intera** quando l'elenco dei dati è lungo: scorre solo la vista dei dati.
- **Nella tabella di traccia**, in pausa, la riga «▶» della prossima azione dice «da eseguire». Prima le sue celle erano vuote, e sembrava che i valori si fossero persi.
- **Nelle finestre**, il percorso lungo di una cartella e il nome lungo di un gruppo di esempi vanno a capo invece di uscire dal bordo.
- **Le parole e i segni**: le parti di una finestra fra cui si passa con un clic si chiamano sempre «schede», e la freccia di «Apri recenti» è più visibile.
- **La guida per lo studente** spiega come si passa da un carattere al suo codice e da una lettera minuscola alla maiuscola.

### Correzioni sul Mac e su Linux

- **Il primo avvio sul Mac non finisce più nel Cestino.** AlgoDesign per il Mac si scarica in un file `.dmg`, che si apre con una finestra piccola coi sei passi da fare: aperta da lì, macOS non propone più di spostarla nel Cestino. Alla prima apertura AlgoDesign si offre di copiarsi fra le tue app: le volte dopo si apre subito, senza la password. I passi, con le figure, sono anche nel README; lo zip c'è ancora, fra gli altri file.
- **Su macOS 13** i titoli dentro le finestre, come «Stampa» e le Impostazioni, stanno su una riga, e quelle finestre non scorrono più di lato. Negli «Esempi», cercando, gli esempi trovati non finiscono più fuori vista.
- **Sul Mac**, dove si cerca o si scrive un nome, macOS non cambia più da sé ciò che scrivi (per esempio «media» in «Media»), e negli «Esempi» il clic su «Apri» non va più perso. Coi nomi lunghi la vista dei dati non scorre più di lato.
- **Sul Mac**, con le barre di scorrimento visibili solo mentre si scorre, l'ultima riga della tabella di traccia e quella del codice non restano più coperte.
- **La stampa su Linux e sul Mac**: la finestra «Stampa» e le guide dicono com'è davvero, cioè che tutti i fogli si stampano in verticale. Su Linux, nella finestra di stampa del sistema, l'orientamento va lasciato su «Verticale»: prima AlgoDesign diceva che si poteva cambiare, ma con «Orizzontale» i fogli restano bianchi.
- **La guida per Linux e quella per il Mac** ci sono anche in inglese: `ALGODESIGN-FOR-LINUX.md` e `ALGODESIGN-FOR-MAC.md`.

## 1.1.0, 10 dicembre 2026

Una versione più semplice da usare e più leggibile, sui tre sistemi: ogni compito è stato rivisto dal primo progetto alla consegna e arrivano lo schermo proiettato per la LIM e le opzioni per l'inclusione, pensate per chi vede poco o legge con fatica.

### Novità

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

### Correzioni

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

## 1.0.1, 19 novembre 2026

La prima versione per macOS. Per tutti e tre i sistemi, lo strumento a riga di comando converte i file di Flowgorithm.

### Novità

- **La versione per macOS**: un'app universale, per i Mac con chip Apple e per quelli con processore Intel, da macOS 13.3 in poi, in uno zip, con lo strumento a riga di comando in un altro zip.
- **Lo strumento a riga di comando converte i file di Flowgorithm**: il comando `flowgorithm` legge i file `.fprg` e ne fa progetti di AlgoDesign, che si aprono e si eseguono passo passo: un file, più file o una cartella intera. Che cosa si converte e che cosa no lo dice la guida ai file di Flowgorithm (`GUIDA-AI-FILE-DI-FLOWGORITHM.md`).
- **Aprire un progetto all'avvio**: la guida per lo studente dice come dare il file ad AlgoDesign su ogni sistema.
- **Il nucleo per Node** disegna anche il flowchart di un progetto, come l'esportazione in SVG di AlgoDesign, e dà gli errori e gli avvisi del controllo con le loro frasi.
- **La firma del codice**: i due README dicono perché AlgoDesign non è ancora firmato e quando lo sarà.

### Correzioni

- Su Linux, un progetto dato all'avvio dal terminale con un percorso relativo si apre dalla cartella da cui si è partiti.

## 1.0.0, 8 novembre 2026

Prima versione stabile, per Windows e per Linux. La versione per macOS arriverà con la 1.0.1.

### Novità

- **La versione per Linux**: un'AppImage portabile, in un archivio a parte, con lo strumento a riga di comando in un altro archivio.
- **Correggere in pausa**: fermi in pausa, il flowchart, i dati e i casi d'uso si modificano; «Riesegui» (F5) riesegue il programma modificato con le stesse letture e si ferma allo stesso passaggio dello stesso blocco.
- **Scrivere un valore a mano**: in pausa, o mentre il programma aspetta una lettura, un doppio clic su una cella della tabella di traccia corregge il valore senza cambiare il programma.
- **Segnalare un malfunzionamento**: due comandi del menu «Aiuto» salvano in un file di testo ciò che serve a riprodurre un'esecuzione. AlgoDesign non invia nulla da solo: la guida per segnalare un malfunzionamento spiega come allegare il file su GitHub.
- **La guida «per cominciare»** (`PER-COMINCIARE.md`, in inglese `GETTING-STARTED.md`): il primo algoritmo, passo per passo, con le figure della finestra.
- **Ctrl+Maiusc+P** apre la finestra «Stampa» di AlgoDesign, come Ctrl+P.
- **Il PNG di un flowchart di grandi dimensioni** viene salvato ridotto, quando supera la misura che la finestra sa disegnare; la riga di stato dice la misura in pixel.
- **Lo strumento a riga di comando**: `accademico` accetta le forme dei testi più vecchi delle Selezioni scolastiche, aggiunge da sé `massimo` e `minimo` e al posto di un codice d'errore scrive una frase che dice che cosa non va.
- **Il nucleo per Node**: un pacchetto a parte, `AlgoDesign-Core-1.0.0.zip`, con il nucleo di AlgoDesign in un solo file, senza interfaccia, per aprire, controllare e tradurre in codice i progetti da un'altra applicazione.

### Correzioni

- Un valore rifiutato nella tabella di traccia trattiene i comandi che proseguono, e «Ferma» ferma sempre.
- In una tabella di traccia lunga, il testo scritto in un campo c'è ancora quando il campo torna in vista con la rotella.
- In una cella con più valori il nome accanto a un parametro per riferimento è quello giusto; la console nomina il campo o l'elemento chiesto, non solo il dato.
- Una funzione che restituisce una matrice di record è un errore, come per un dato; importando procedure e funzioni, un dato che ha il nome di un record del programma è segnalato subito.
- La pagina di prova dello strumento a riga di comando mostra la riga di un errore anche in Firefox.

## 0.7.0-beta.3, 1 novembre 2026

Terza versione beta, per Windows.

### Novità

- **I record**: un tipo con dei campi, che si definisce una volta per tutto il progetto, con «Aggiungi un record» del menu «Progetto»; il record intero si copia, si passa a una procedura o a una funzione e può essere il risultato di una funzione.
- **Le matrici**: la forma «matrice» di un dato, con le righe e le colonne; una riga va dovunque va un vettore.
- **Le tabelle**: un vettore di record. Con i record e le matrici si eseguono passo passo, si stampano e si generano in ogni linguaggio tranne «Accademico»; come si mostrano nella tabella di traccia si sceglie nelle Impostazioni.
- **TypeScript**, fra i linguaggi che si attivano nelle Impostazioni: «Salva…» scrive un file `.ts`, che si esegue con Node.js 24.
- **JavaScript e la pagina di prova**: lo stesso programma senza i tipi, affiancato al TypeScript in una pagina da stampare ed eseguito nel browser in una pagina di prova, dallo strumento a riga di comando.
- **Lo strumento cambia nome**: `algodesign-accademico.exe` ora è `algodesign-tools.exe`, in un pacchetto a parte (`AlgoDesign-Tools-0.7.0-beta.3-windows.zip`), con l'icona di AlgoDesign. Ciò che faceva prima si scrive con `accademico` dopo il nome nuovo; il comando nuovo, `stampa`, scrive da un progetto due testi di codice affiancati, anche due linguaggi a scelta.
- Un progetto salvato con questa versione non si apre con le versioni precedenti.

## 0.6.0-beta.2, 28 ottobre 2026

Seconda versione beta, per Windows.

### Novità

- **La stampa**: «Stampa…» (Ctrl+P), nel menu «Progetto», stampa su carta o in un PDF le parti scelte del progetto (progetto, dati, flowchart, codice, flowchart e codice affiancati, casi d'uso), a colori, a toni di grigio o in bianco e nero; di partenza il flowchart e il codice affiancati.
- **Il flowchart come immagine**: «Esporta il flowchart…» lo salva in PNG o in SVG, con lo sfondo bianco o trasparente.
- **I linguaggi del codice generato** si scelgono nelle Impostazioni, scheda «Console»: quali hanno una linguetta, e in che ordine.
- **«Accademico»**, lo pseudocodice delle Selezioni scolastiche delle Olimpiadi di Informatica, fra i linguaggi che si accendono, con l'elenco di ciò che manca quando un programma non ci sta; la guida ad «Accademico» (`GUIDA-AD-ACCADEMICO.md`) accanto al programma.
- **Lo strumento di «Accademico»**, in un pacchetto a parte (`AlgoDesign-Accademico-0.6.0-beta.2-windows.zip`): da un testo in «Accademico» una libreria di AlgoDesign.
- **La pila delle chiamate nel progetto**: da 5 a 500 posti nelle Proprietà, anche per il Python e il C generati; nelle Impostazioni il numero dei progetti nuovi. Un progetto creato con questa versione, o di cui si sono confermate le Proprietà, non si apre con le versioni precedenti.
- **Un esempio nuovo**, «Ricorsione senza uscita»: gli esempi forniti sono dodici.

## 0.5.0-beta.1, 26 ottobre 2026

Prima versione beta, per Windows.

### Novità

- **Un caso d'uso da un'esecuzione**: finita un'esecuzione, «Salva l'esecuzione come caso d'uso» nella console, o «Nuovo caso dall'ultima esecuzione» nella scheda dei casi, prepara un caso coi valori scritti e l'output ottenuto; una casella delle Impostazioni lo spegne.
- **Il valore di un dato dalla tastiera**: Maiusc+F9 sul blocco apre il riquadro del primo dato, col fuoco dentro; un altro Maiusc+F9 passa al dato dopo, Esc torna al blocco.
- **Le ricorsioni nella riga di stato**: la prima, quante altre ce ne sono, e «Mostra le ricorsioni» con l'elenco di tutte.
- **Il disegno**: coi cicli chiusi il punto di interruzione non tocca più il bordo del riquadro; il segno di un errore su un ciclo non cade più sulla linea che entra né sulla scritta «Vero»; il segno «↩» della ripresa sta sotto il blocco, a sinistra della linea che esce.
- **Il nome del file**: se il nome del progetto non può essere il nome di un file, prima di salvare AlgoDesign propone un altro nome, con le regole dei nomi; le stesse regole valgono per gli esempi e i loro gruppi.
- **La guida per lo studente dentro AlgoDesign**: «Guida per lo studente», nel menu «Aiuto», la apre in una finestra a destra, nella lingua dell'interfaccia, che resta aperta mentre si lavora; la ricerca si toglie e la finestra si può spostare, nelle Impostazioni.
- **La lingua nella riga di stato**: «ITA» o «ENG» all'estrema destra, e un clic apre il menu delle due lingue.
- **La guida per lo studente anche in inglese** (`STUDENT-GUIDE.md`), e il README in due lingue (`LEGGIMI.md` in italiano, `README.md` in inglese).
- **Il formato dei file `.algo`** spiegato campo per campo (`FORMATO-FILE-ALGO.md`) e scritto come JSON Schema (`algo.schema.json`), per gli editor che lo conoscono, nella cartella `docs/` del repository del progetto.

### Correzioni

- Eseguire, fermare ed eseguire di nuovo lo stesso programma lasciava vuota la tabella di traccia.
- Un blocco trascinato e lasciato fuori dal flowchart restava attaccato al puntatore del mouse.
- La tabella di traccia con centinaia di chiamate in corso si riempie in meno della metà del tempo.
- «Elimina il gruppo» elimina tutto il gruppo o niente: se un suo esempio è aperto in un'altra applicazione, il gruppo resta com'era e AlgoDesign lo dice.

## 0.4.0-alpha.4, 25 ottobre 2026

Quarta versione di prova.

### Novità

- **La ricorsione**: una procedura o una funzione chiama sé stessa, direttamente o passando per altre. «Dove sei», la tabella di traccia e il valore dei dati seguono ogni livello; una ricorsione che non finisce si ferma alla cinquecentunesima chiamata in corso, o quando i dati delle chiamate non stanno più nella pila, anche nel Python e nel C generati.
- **La pausa a metà di un blocco**, dopo il ritorno da una funzione chiamata in un'espressione; l'Animata entra nelle chiamate.
- **Le librerie**: le procedure e le funzioni si importano da un altro progetto, con quelle che chiamano e le costanti comuni che usano; la cartella delle librerie si sceglie nelle Impostazioni.
- **I parametri di uscita** (*out*), e la correzione «Sostituisci rif con out».
- **Una funzione restituisce anche una stringa o un vettore.**
- **La copia di un vettore col suo nome**, elemento per elemento.
- **La domanda nel blocco di Lettura.**
- **Più blocchi insieme**, con Maiusc+clic e Maiusc+↑ o Maiusc+↓.
- **Parentesi e virgolette che si chiudono da sé**, e l'elenco dei valori di un vettore fra graffe.
- **La causa precisa di un errore**, sotto i campi e nella riga di stato.
- **I colori dei blocchi** nelle Impostazioni, e colori di partenza nuovi per il flowchart.
- **Due esempi nuovi**: «Fattoriale con la ricorsione» e «Sequenza di Fibonacci con la ricorsione»; gli esempi forniti sono undici.
- **I casi d'uso**: i valori delle letture che una procedura chiamata fa nei suoi dati di lavoro; quando una funzione diventa una procedura, le righe «→ …» escono dall'output atteso.

### Correzioni

- Un'espressione con molte somme annidate non rallenta più la finestra.
- Eseguita da sola, una funzione in un progetto con una costante comune evidenzia «Inizio» alla prima azione.
- Annulla riporta la spunta di un caso d'uso eliminato o rinominato.
- I blocchi annidati arrivano al più a 50 livelli (prima 100), perché il Python generato li possa sempre eseguire.

## 0.3.0-alpha.3, 24 ottobre 2026

Terza versione di prova, per Windows, macOS e Linux.

### Novità

- **Le procedure e le funzioni**, con i parametri per valore e per riferimento. Ognuna ha la sua scheda, coi suoi dati e i suoi casi d'uso; si creano, si rinominano, si duplicano e si eliminano, e Annulla riporta tutto com'era.
- **L'esecuzione entra ed esce dalle chiamate**: **Entra** (F11) ed **Esci** (Maiusc+F11), «Dove sei» con le chiamate in corso, e la tabella di traccia con le colonne di ogni procedura o funzione in un gruppo.
- **Una procedura o una funzione si prova da sola**, coi suoi parametri e coi suoi casi d'uso.
- **Il codice generato** traduce le procedure e le funzioni in pseudocodice, Python e C.
- **Le costanti globali**, che si usano in ogni procedura e funzione.
- **Un avviso nuovo**: il valore intero che diventa reale passando a un parametro reale, o nel risultato di una funzione reale.
- **Gli esempi a gruppi**, con la ricerca; gli esempi forniti sono nove, tre dei quali con le procedure e le funzioni.

### Correzioni

- Tutte quelle della 0.2.1, anche per macOS e Linux: i messaggi in una frase con «Spiegazione», il ruolo «di lavoro».
- Rinominare un dato col nome di un altro dato non mescola più i due nelle regole, e la rinomina cambia il nome anche nei blocchi che hanno un errore di scrittura.
- Svuotando la lunghezza massima di una stringa, le opzioni avanzate del dato restano aperte.
- Nell'interfaccia in inglese due pulsanti della barra hanno un nome più corto, «Code» e «Clear points», perché la barra stia su una riga.

## 0.2.1-alpha.2, 20 ottobre 2026

Versione di correzione della seconda, solo per Windows.

### Correzioni

- **I messaggi in una frase.** Ogni errore e ogni avviso si legge in una frase breve; accanto, «Spiegazione» apre le cause possibili e il suggerimento, e un secondo clic le richiude.
- **Il ruolo «di lavoro»** si sceglie col suo nome, al posto di «nessuno», ed è la scelta di partenza di un dato nuovo; una costante non ha la scelta del ruolo.
- **L'avviso del dato letto o mostrato col ruolo «di lavoro»** chiede se il suo ruolo non sia un altro, invece di dire che il dato non ha un ruolo.

## 0.2.0-alpha.2, 18 ottobre 2026

Seconda versione di prova, per Windows, macOS e Linux.

### Novità

- **I cicli «per» e «per ogni»**, disegnati come un riquadro tratteggiato col «mentre» che fa la stessa cosa (nelle Impostazioni anche chiusi), eseguiti passo passo su ogni loro parte e tradotti nei tre linguaggi.
- **Due esempi nuovi**: «Parola al contrario» e «Media dei voti coi cicli per».
- **Due avvisi nuovi sui dati**: il dato che nessun blocco usa, e il dato che riceve un valore che nessun blocco legge.
- **Il menu di un blocco** col tasto destro (o il tasto Menu, o Maiusc+F10): Taglia, Copia ed Elimina.
- **Le colonne della tabella di traccia** si allargano, si stringono e si spostano; il CSV «uguale alla tabella» segue l'ordine che si vede.
- **Gli errori di un blocco o di un dato appena aggiunto** compaiono quando lo si conferma; il pulsante **«?»** accanto a «Conferma» dice che cosa scrivere nei campi.

### Correzioni

- Un dato usato solo come indice in una scrittura (la `i` di `parola[i]`) non conta più come un dato mostrato, nell'avviso sul ruolo dei dati.
- Il riquadro col valore di un dato, fermato con un clic, resta dentro la finestra quando questa cambia misura.
- Altre correzioni minori nella scheda dei casi d'uso.

## 0.1.0-alpha.1, 13 ottobre 2026

Prima versione di prova, per Windows, macOS e Linux.

### Novità

- **Il progetto** in un solo file `.algo`, coi dati, le regole (il flowchart), i casi d'uso e le informazioni sul progetto.
- **La vista dei dati** e **il flowchart**, con i blocchi assegnazione, lettura, scrittura, «se», «mentre», «ripeti» e commento; gli errori e gli avvisi si vedono mentre si scrive.
- **L'esecuzione** tutta insieme, un'azione alla volta o animata, con i punti di interruzione, la console e la tabella di traccia, che si esporta in CSV.
- **I casi d'uso**, che si eseguono uno alla volta o tutti insieme, con l'esito e le differenze.
- **Il codice generato** in pseudocodice, Python e C.
- **Gli esempi forniti**, le informazioni su AlgoDesign con le licenze, e le Impostazioni.
