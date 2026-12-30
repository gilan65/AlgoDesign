# AlgoDesign

**Italiano** · [English](README.md)

**Alternativa open source (licenza MIT) e multipiattaforma a Flowgorithm, che è gratuito ma non open source e gira solo su Windows.** Diagrammi di flusso, esecuzione passo passo, traduzione in pseudocodice, Python, C e TypeScript. Funziona offline e senza un programma d'installazione, anche sui PC di laboratorio senza diritti di amministratore.

![AlgoDesign in pausa su un punto di interruzione: il flowchart col blocco corrente, il valore di un dato sotto il puntatore del mouse, il codice Python con la riga corrente evidenziata e la console](docs/img/it/finestra-in-pausa.png)

**Scarica la versione 1.1.2:** [Windows](https://github.com/gilan65/AlgoDesign/releases/download/v1.1.2/AlgoDesign-1.1.2-windows-x64.zip) · [Linux](https://github.com/gilan65/AlgoDesign/releases/download/v1.1.2/AlgoDesign-1.1.2-linux-x64.tar.gz) · [macOS](https://github.com/gilan65/AlgoDesign/releases/download/v1.1.2/AlgoDesign-1.1.2-macos-universal.dmg) · [tutti i file e le versioni precedenti](https://github.com/gilan65/AlgoDesign/releases)

**Per cominciare, in 3 passi**

1. Scarica il file del tuo sistema (per il Mac quello che finisce in `.dmg`).
2. Su Windows e Linux estrailo dove vuoi: il Desktop, una cartella dei documenti, una chiavetta USB. Sul Mac fai doppio clic sul file scaricato: si apre in alto a sinistra una finestra piccola, coi passi.
3. Su Windows e Linux apri la cartella `AlgoDesign-1.1.2` e fai doppio clic su `AlgoDesign.exe` o su `AlgoDesign.AppImage`; sul Mac segui i sei passi di quella finestra, che sono anche in [«Sul Mac»](#sul-mac).

Poi apri un esempio dal menu **Progetto**, «Esempi…», oppure segui la guida per cominciare, [`PER-COMINCIARE.md`](docs/PER-COMINCIARE.md). Al primo avvio Windows e macOS avvisano perché l'app non è firmata: che cosa fare è spiegato in [«Scaricare e avviare»](#scaricare-e-avviare); sul Mac non scegliere mai «Sposta nel Cestino».

Versione 1.1.2 del 30 dicembre 2026, per Windows 10 e 11 a 64 bit, per Linux a 64 bit e per macOS 13.3 o successivo.

AlgoDesign è un ambiente didattico per chi impara a programmare: prima si progetta e si prova l'algoritmo come flowchart, poi si guarda come lo stesso ragionamento diventa codice. È un'applicazione **locale e leggera**: funziona senza internet, senza un programma d'installazione e, su Windows e Linux, senza diritti di amministratore.

Pagina del progetto: https://www.lancellotti.info/AlgoDesign/

## Perché AlgoDesign

Chi inizia a programmare deve imparare due cose nello stesso momento: a ragionare per algoritmi e a scrivere la soluzione in un linguaggio di programmazione, con la sua sintassi, la sua punteggiatura e i suoi messaggi d'errore. Spesso il secondo compito copre il primo, e chi impara si ferma su una parentesi mancante prima ancora di aver capito che cosa voleva far fare al computer.

AlgoDesign separa i due compiti: prima si **progetta** l'algoritmo come flowchart, lo si **prova** e lo si corregge; solo dopo si guarda come diventa codice.

## Che cosa fa

- **Vista dei dati** accanto al disegno: costanti e variabili, ciascuna con il suo tipo (intero, reale, carattere, stringa, booleano, anche come vettore o matrice; un record, anche in una tabella), il suo valore iniziale e il suo ruolo.
- **Editor di flowchart** con i blocchi che si usano in aula: inizio e fine, assegnazione, lettura, scrittura, selezione («se»), cicli con il controllo in testa («mentre») e in coda («ripeti»), i cicli che contano («per») e che percorrono un vettore o una stringa («per ogni»), la chiamata di una procedura, commento. Si lavora con il mouse o da tastiera, anche su più blocchi insieme; gli errori sono segnalati sul blocco e nella riga di stato, con la causa precisa e un suggerimento.
- **Procedure e funzioni**: un algoritmo si divide in pezzi con un nome, ognuno nella sua scheda, coi suoi dati e i suoi parametri, per valore, per riferimento o di uscita; una procedura compie un lavoro, una funzione calcola un risultato, anche una stringa o un vettore. Possono chiamare sé stesse (la ricorsione), e si importano da un altro progetto o da una cartella di librerie.
- **Esecuzione passo passo**: tutto insieme, un'azione alla volta o in modo animato, dentro e fuori dalle procedure e dalle funzioni, con i punti di interruzione; si segue il blocco attivo, si scrivono i valori nella console e nella tabella di traccia si vede come cambiano i dati man mano che le regole vengono applicate; la tabella si esporta per un foglio di calcolo. Il valore di un dato si legge col puntatore del mouse sul suo nome, o da tastiera.
- **Test**: un algoritmo, o una sua procedura o funzione da sola, si prova sui valori che legge e sull'output atteso, come un piccolo collaudo, anche prima di scrivere le regole; un'esecuzione finita si salva come test.
- **Traduzione** del flowchart in pseudocodice (in italiano o in inglese), Python, C e, se attivati, TypeScript e «Accademico», lo pseudocodice delle Selezioni scolastiche delle Olimpiadi di Informatica, accanto al disegno, con la riga corrente evidenziata durante l'esecuzione; il codice si copia o si salva in un file. Quali linguaggi mostrare, e in che ordine, si sceglie nelle Impostazioni.
- **Stampa ed esportazione**: il progetto si stampa, anche in un PDF, coi dati, i flowchart, il codice e i test, anche col flowchart e il codice affiancati; il flowchart si esporta come immagine PNG o SVG, o in un PDF su un foglio A4.
- **Esempi** pronti da aprire e da modificare, in gruppi.
- **Per tutti, anche alla LIM**: le opzioni per l'inclusione, pensate per chi vede poco o legge con fatica, ingrandiscono tutta l'interfaccia fino al 200% o solo il testo dei blocchi e spaziano il testo; AlgoDesign segue il contrasto elevato del sistema. Per la LIM, una casella rende più spesse le linee e più grande il testo.
- Interfaccia in **italiano** e **inglese**.

Tipi e regole sono quelli del linguaggio C, con in più un tipo stringa, perché il passaggio dal flowchart al codice sia naturale. Il codice generato, però, è fatto per essere letto e non controlla i calcoli che escono dalle regole (un intero fuori dal suo intervallo, una divisione intera per zero, un indice fuori dal vettore e pochi altri, elencati nelle note di rilascio): AlgoDesign li ferma sempre, il Python, il C e il TypeScript generati no e su quei calcoli possono dare risultati diversi fra loro.

Per cominciare, la **guida «per cominciare»**, [`PER-COMINCIARE.md`](docs/PER-COMINCIARE.md) (in inglese [`GETTING-STARTED.md`](docs/GETTING-STARTED.md)), accompagna la scrittura del primo algoritmo, passo per passo, con le figure della finestra. Come si usa AlgoDesign è nella **guida per lo studente**, `GUIDA-PER-LO-STUDENTE.md` (in inglese `STUDENT-GUIDE.md`): nel pacchetto sta nella cartella `guide`, nel repository nella cartella `docs`. Dentro AlgoDesign la guida si apre dal menu **Aiuto**, «Guida per lo studente», nella lingua dell'interfaccia. Come si usa «Accademico» per allenarsi alle Selezioni è nella **guida ad «Accademico»**, `GUIDA-AD-ACCADEMICO.md`; lo strumento a riga di comando nella **guida ad `algodesign-tools`**, `GUIDA-AD-ALGODESIGN-TOOLS.md`. Stanno accanto alla guida per lo studente. Le novità di ogni versione sono nel registro delle modifiche, `CHANGELOG.md`.

## Scaricare e avviare

AlgoDesign si scarica dalla pagina delle release, https://github.com/gilan65/AlgoDesign/releases: per Windows lo zip `AlgoDesign-1.1.2-windows-x64.zip`, per Linux l'archivio `AlgoDesign-1.1.2-linux-x64.tar.gz`, per macOS il file `AlgoDesign-1.1.2-macos-universal.dmg`, ognuno con la sua impronta, il file `.sha256` accanto. Fra gli altri file c'è anche lo zip per macOS, `AlgoDesign-1.1.2-macos-universal.zip`, con lo stesso contenuto del file `.dmg`: serve a chi lo cerca, e chi scarica AlgoDesign per il Mac usa il file `.dmg`.

**Da dove vengono i file.** Ogni archivio della pagina delle release (lo zip, il `.tar.gz`, il `.dmg`) ha un'attestazione di provenienza: dice che è stato costruito su GitHub, dal workflow `release` di questo repository, a partire dall'etichetta della versione e che da allora non è cambiato. Chi ha GitHub CLI la controlla con `gh attestation verify <nome del file> -R gilan65/AlgoDesign`. Non è la firma del codice: Windows e macOS avvisano lo stesso al primo avvio.

**Il nucleo per Node.** C'è anche un pacchetto per tutti i sistemi, `AlgoDesign-Core-1.1.2.zip`, con la sua impronta: `algodesign-core.cjs` è il nucleo di AlgoDesign in un solo file, senza interfaccia, per aprire, controllare e tradurre in codice i progetti da un'altra applicazione con Node. Non serve per usare AlgoDesign. Come si usa lo dice il `LEGGIMI.md` del pacchetto.

### Su Windows

1. Scarica lo zip e, se vuoi, controllane l'impronta: il file `.sha256` contiene il suo codice SHA-256, che in PowerShell si calcola con `Get-FileHash <nome dello zip>` (PowerShell lo scrive in maiuscolo, il file in minuscolo: le lettere maiuscole e minuscole non contano).
2. Estrai lo zip dove preferisci (il Desktop, una cartella dei documenti, una chiavetta): con «Estrai tutto» di Esplora file nasce una cartella col nome dello zip, con dentro la cartella `AlgoDesign-1.1.2`.
3. Apri la cartella `AlgoDesign-1.1.2` e fai doppio clic su `AlgoDesign.exe`.

**Lo strumento a riga di comando.** Accanto allo zip di AlgoDesign c'è un pacchetto a parte, `AlgoDesign-Tools-1.1.2-windows.zip`, con la sua impronta: `algodesign-tools.exe` ha tre comandi. `accademico` legge un testo scritto in «Accademico» e ne fa una libreria di AlgoDesign, da aprire ed eseguire passo passo; `stampa` scrive da un progetto una pagina da stampare con due testi di codice affiancati e una pagina che prova il JavaScript nel browser; `flowgorithm` converte i file di Flowgorithm (`.fprg`) in progetti di AlgoDesign. Si usa da PowerShell; come, lo dicono il `LEGGIMI.md` del pacchetto e la guida ad `algodesign-tools`, che il pacchetto porta con sé.

**L'avviso di Windows al primo avvio.** AlgoDesign non è firmato digitalmente, e Windows avvisa quando si avvia un programma non firmato scaricato da internet. Se compare la finestra «PC protetto da Windows», scegli «Ulteriori informazioni» e poi «Esegui comunque». Per evitarla, prima di estrarre lo zip apri le sue Proprietà (tasto destro sullo zip), segna «Sblocca» in basso nella scheda «Generale» e conferma con «OK».

<p><img src="docs/img/it/windows-1-avviso.png" width="320" alt="La finestra «PC protetto da Windows» di Microsoft Defender SmartScreen, col collegamento «Ulteriori informazioni»"> <img src="docs/img/it/windows-2-esegui-comunque.png" width="320" alt="La stessa finestra dopo «Ulteriori informazioni»: App AlgoDesign.exe, Autore Editore sconosciuto, i pulsanti «Esegui comunque» e «Non eseguire»"></p>

*Le due finestre di Windows al primo avvio: prima «Ulteriori informazioni», poi «Esegui comunque».*

**Se Windows blocca AlgoDesign senza il pulsante «Esegui comunque».** Succede su un Windows 11 con il «Controllo intelligente delle app» (Smart App Control) attivo, che di solito c'è solo sui PC installati da poco: blocca i programmi non firmati digitalmente che Microsoft non conosce, e non permette un'eccezione per un programma solo. Per usare AlgoDesign su quel PC bisogna spegnere il controllo, in «Sicurezza di Windows», «Controllo app e browser». Spegnerlo toglie quella protezione a tutti i programmi, non solo ad AlgoDesign: su un Windows 11 aggiornato almeno ad aprile 2026 lo si riaccende quando si vuole, su uno più vecchio, una volta spento, non si riaccende senza reinstallare Windows. Se il PC non è tuo (per esempio in un laboratorio), chiedi a chi lo gestisce.

**La cartella `data`.** Accanto a `AlgoDesign.exe` c'è la cartella `data`: lì AlgoDesign tiene le preferenze, gli esempi e i dati della sua finestra, e non scrive nulla di suo nel profilo dell'utente né nel registro di Windows. Per portare AlgoDesign altrove si copia l'intera cartella, anche su una chiavetta (provato su chiavette NTFS, exFAT e FAT32; su exFAT e FAT32 un file salvato sopra uno con l'estensione scritta con altre maiuscole, per esempio `media.ALGO`, tiene il nome di prima). Se la cartella `data` non c'è, AlgoDesign usa le cartelle standard del profilo dell'utente. Se hai già una versione precedente, copia il contenuto della sua cartella `data` in quella nuova prima di aprire AlgoDesign: ritrovi le tue impostazioni e gli esempi.

**Le finestre per aprire e salvare un file** sono quelle di Windows, non di AlgoDesign: hanno l'aspetto e la lingua del sistema, anche quando AlgoDesign è in un'altra lingua. Prima di salvare un progetto con un nome che non può essere il nome di un file, AlgoDesign propone un altro nome, che si può cambiare.

Windows stesso, invece, annota nel registro dell'utente alcune cose anche per un programma portabile: le sue finestre per aprire e salvare un file, o per scegliere una cartella, ricordano gli ultimi file e cartelle usati (anche il PDF di una stampa); l'elenco dei programmi avviati ricorda il percorso di `AlgoDesign.exe`; il componente WebView2 ricorda quando è stato usato e, con la stampa, annota una firma delle sue impostazioni. Sono tracce di Windows, non di AlgoDesign.

### Su Linux

1. Scarica l'archivio e, se vuoi, controllane l'impronta: nel terminale, `sha256sum <nome dell'archivio>` calcola il codice da confrontare con il file `.sha256`.
2. Estrai l'archivio dove preferisci: con il gestore dei file, tasto destro → «Estrai», nasce una cartella col nome dell'archivio, con dentro la cartella `AlgoDesign-1.1.2`; dal terminale, con `tar xzf <nome dell'archivio>`, nasce solo la seconda.
3. Apri la cartella `AlgoDesign-1.1.2` e fai doppio clic su `AlgoDesign.AppImage`, un'AppImage che si avvia senza installarla e senza diritti di amministratore.

Anche su Linux AlgoDesign è portabile, con la cartella `data` accanto all'AppImage. Come si avvia, che cosa fare se l'AppImage non parte (il permesso di esecuzione, la libreria FUSE, la finestra bianca) e che cosa su Linux è diverso da Windows, come le finestre per aprire e salvare un file, è nel file `ALGODESIGN-PER-LINUX.md` (in inglese `ALGODESIGN-FOR-LINUX.md`) dentro l'archivio. Lo strumento a riga di comando per Linux è in un archivio a parte, `AlgoDesign-Tools-1.1.2-linux-x64.tar.gz`, e si usa dal terminale con `./algodesign-tools`.

### Sul Mac

Per il Mac ci sono due file con la stessa app: il file `AlgoDesign-1.1.2-macos-universal.dmg`, che si apre con una finestra coi passi e propone di copiare AlgoDesign fra le tue app, e lo zip `AlgoDesign-1.1.2-macos-universal.zip`. Ti serviranno il nome e la password di chi amministra il Mac (per esempio un genitore), una volta per ogni versione nuova.

**Col file `.dmg`**

Scarica il file `AlgoDesign-1.1.2-macos-universal.dmg`; se Safari chiede se consentire lo scaricamento, scegli «Consenti». Poi fai clic sul pulsante degli scaricamenti in alto a destra di Safari, il cerchio con la freccia verso il basso (con un altro browser apri la cartella Download) e fai doppio clic sul file scaricato: si apre in alto a sinistra una finestra piccola con questi stessi passi. Se vuoi controllarne l'impronta: nel Terminale, `shasum -a 256 <nome del file>` calcola il codice da confrontare con il file `.sha256`.

1. Nella finestra coi passi fai doppio clic su `AlgoDesign` (non trascinarla): è la stessa per i Mac con chip Apple e per quelli con processore Intel.
2. Il Mac dice che non l'ha aperta, perché non è firmata da Apple: fai clic su «Fine» (o «OK»). In questa finestra e in quelle dei passi 4 e 5 il Mac parla di malware e di possibili danni: lo dice di ogni app che Apple non ha controllato. Su macOS 13 e 14 parla anche di aggiornare il software: non serve aggiornare nulla.
3. Subito dopo: il menu Apple (la mela in alto a sinistra), Impostazioni di Sistema; nel campo Cerca scrivi «sicurezza» e fai clic su «Impostazioni di sicurezza», quella con «Privacy e sicurezza» scritto sotto (su macOS 13 «Impostazioni sicurezza»): si apre la sezione «Sicurezza»; lì fai clic su «Apri comunque». Se «Apri comunque» non c'è più, rifai il doppio clic su AlgoDesign nella finestra coi passi e torna qui.
4. Se il Mac chiede conferma, di nuovo «Apri comunque».
5. Scrivi il nome e la password di chi amministra il Mac. Su macOS 13 e 14 torna poi la finestra del passo 2, ora con «Apri»: fai clic lì. Se non torna, rifai i passi 1, 2 e 3: questa volta la password non serve.
6. AlgoDesign si apre e, in cima alla sua finestra, propone di mettersi fra le tue app: fai clic su «Copia in Applicazioni e riapri». AlgoDesign si copia nella cartella Applicazioni e si riapre da lì.

<p><img src="docs/img/it/mac-1-non-aperta.png" width="220" alt="La finestra di macOS «AlgoDesign non è stata aperta», col solo pulsante «Fine»"> <img src="docs/img/it/mac-2-apri-comunque.png" width="420" alt="Impostazioni di Sistema, Privacy e sicurezza: «Il Mac ha bloccato AlgoDesign per garantire la sicurezza» col pulsante «Apri comunque»"> <img src="docs/img/it/mac-3-vuoi-aprire.png" width="220" alt="La finestra di macOS «Vuoi aprire AlgoDesign?», coi pulsanti «Fine» e «Apri comunque»"></p>

*Le finestre di macOS 27 ai passi 2, 3 e 4, con AlgoDesign aperta dal file `.dmg`; su macOS 13 e 14 le parole sono diverse, i passi gli stessi.*

<p><img src="docs/img/it/mac-4-copia.png" width="760" alt="In cima alla finestra di AlgoDesign: «Metti AlgoDesign fra le tue app: la prossima volta si apre subito, senza la password.», coi pulsanti «Copia in Applicazioni e riapri» e «Non ora»"></p>

**Con lo zip**

1. Scarica lo zip `AlgoDesign-1.1.2-macos-universal.zip`. Safari lo estrae da solo nella cartella Download e mette lo zip nel Cestino: è normale. Con un altro browser fai doppio clic sullo zip nella cartella Download.
2. Apri la cartella `AlgoDesign-1.1.2` e fai doppio clic su `AlgoDesign`. Nella finestra «AlgoDesign non è stata aperta» scegli «Fine». ⚠️ Con lo zip questa finestra propone anche **«Sposta nel Cestino», ed è il pulsante blu: non sceglierlo**: l'app finirebbe nel Cestino. Su macOS 13 e 14 la finestra dice «Impossibile aprire "AlgoDesign"…» e parla di aggiornare il software: scegli «OK», non serve aggiornare nulla.
3. Subito dopo, nelle Impostazioni di Sistema, come al passo 3 del file `.dmg`: la ricerca «sicurezza», «Impostazioni di sicurezza» (su macOS 13 «Impostazioni sicurezza»), «Apri comunque». Nella finestra «Vuoi aprire AlgoDesign?» scegli di nuovo «Apri comunque», non «Sposta nel Cestino» (anche qui è il pulsante blu). Poi scrivi il nome e la password di chi amministra il Mac; se poi compare «Apri», fai clic lì.

Se l'hai già spostata nel Cestino, apri il Cestino, fai clic col tasto destro su `AlgoDesign` e scegli «Ripristina», poi ricomincia dal passo 2.

<p><img src="docs/img/it/mac-zip-1-non-aperta.png" width="220" alt="Con lo zip, la finestra di macOS «AlgoDesign non è stata aperta», coi pulsanti «Sposta nel Cestino», in blu, e «Fine»"> <img src="docs/img/it/mac-zip-3-vuoi-aprire.png" width="220" alt="Con lo zip, la finestra di macOS «Vuoi aprire AlgoDesign?», coi pulsanti «Sposta nel Cestino», in blu, «Apri comunque» e «Fine»"></p>

**Le volte dopo** apri AlgoDesign dalla cartella Applicazioni (o dal Dock, o con Spotlight: ⌘ Spazio, poi scrivi AlgoDesign), non dal file scaricato: riaperta da quel file dopo un riavvio, macOS la blocca di nuovo e chiede la password. Il file scaricato, dopo la copia, si può eliminare. Con lo zip, se non l'hai copiata fra le tue app, le volte dopo basta il doppio clic su AlgoDesign nella cartella dove l'hai aperta.

**Se non amministri il Mac**, AlgoDesign si copia nella cartella Applicazioni del tuo utente, che il Finder non mostra fra le Applicazioni: le volte dopo aprila con Spotlight, come dice il messaggio dopo la copia. Se nella cartella Applicazioni del Mac c'è una versione vecchia, per sostituirla macOS chiede il nome e la password di chi amministra il Mac: la richiesta viene da AlgoDesign, che mette la versione nuova al posto di quella vecchia, e si può accettare.

**Le copie vecchie.** Se hai usato una versione precedente di AlgoDesign da una cartella (per esempio lo zip estratto in Download), sposta quella cartella nel Cestino: con più copie sul Mac, Spotlight può aprire quella vecchia.

AlgoDesign non si installa: è una sola app copiata nella cartella Applicazioni col tuo consenso, e si toglie spostandola nel Cestino. Le preferenze e gli esempi stanno nella Libreria dell'utente, non in una cartella `data`. Come si apre la prima volta, passo per passo, che cosa resta sul Mac e come toglierlo, e che cosa sul Mac è diverso da Windows, come i tasti, è nel file `ALGODESIGN-PER-MAC.md` (in inglese `ALGODESIGN-FOR-MAC.md`), più in basso nella finestra coi passi; su macOS 13 si apre col tasto destro › «Apri con» › TextEdit. Lo strumento a riga di comando per il Mac è in uno zip a parte, `AlgoDesign-Tools-1.1.2-macos-universal.zip`, e si usa dal Terminale con `./algodesign-tools`.

## Requisiti

Su Windows:

- **Windows 10 o Windows 11 a 64 bit.**
- **Microsoft Edge WebView2**, il componente di Windows che disegna la finestra di AlgoDesign: senza, AlgoDesign non si apre. È già presente su Windows 11 e, quasi sempre, su Windows 10 aggiornato. Per controllare se c'è: nelle Impostazioni di Windows, «App», poi «App installate» (su Windows 10 «App e funzionalità»), cerca «WebView2»: la voce è «Microsoft Edge WebView2 Runtime». Se manca, si scarica gratis dal sito di Microsoft, https://developer.microsoft.com/microsoft-edge/webview2/, nella parte «Evergreen». Si può installare anche senza diritti di amministratore: in quel caso, secondo Microsoft, vale per il solo utente che lo installa.
- **Nessuna installazione e nessun diritto di amministratore**: AlgoDesign funziona anche con un utente senza diritti, da una cartella qualunque o da una chiavetta.
- **Spazio su disco**: circa 20 MB (il programma è di 9 MB, i dati della finestra nella cartella `data` crescono fino a una decina di MB).

Su Linux:

- **Linux a 64 bit su processore Intel o AMD** (x86_64), non ARM.
- **Una distribuzione uscita dal 2022 in poi**, con la libreria di sistema glibc 2.34 o più recente: per esempio Ubuntu 22.04, Linux Mint 21, Debian 12, Fedora 35 o successivi.
- Un desktop grafico (GNOME, KDE, Cinnamon, XFCE…).
- **Nessuna installazione e nessun diritto di amministratore**, salvo la libreria FUSE sui sistemi che non l'hanno.
- **Spazio su disco**: circa 100 MB (l'AppImage è di 82 MB).

Sul Mac:

- **macOS 13.3 Ventura o successivo**, su un Mac con chip Apple o con processore Intel. Su un macOS più vecchio, macOS non apre l'app e lo dice.
- **Nessun programma d'installazione**: l'app propone di copiarsi da sé nella cartella Applicazioni; il nome e la password di chi amministra il Mac servono una volta per ogni versione nuova, per sbloccarla al primo avvio.
- **Spazio su disco**: circa 25 MB (l'app è di 22 MB).

Su tutti e tre:

- Uno schermo di almeno 960 × 600 punti: la finestra non si stringe sotto quella misura.
- Non serve una connessione a internet.

## La tabella di traccia in un foglio di calcolo

«Esporta la tabella…» scrive la tabella di traccia in un file CSV, che si apre con un foglio di calcolo. Il separatore delle celle si sceglie nelle Impostazioni, scheda «Tabella di traccia», quello dei decimali nella scheda «Generale»; di partenza seguono la lingua dell'interfaccia: in italiano il punto e virgola e la virgola, che Excel in italiano apre con un doppio clic.

Una cella che comincia con `=`, `+`, `-` o `@` e non è un numero (per esempio un testo scritto dal programma, come `=1+2` o `-a`) si scrive nel file preceduta da un apostrofo, perché il foglio di calcolo non la prenda per una formula da calcolare. Microsoft Excel e LibreOffice Calc la aprono come testo e mostrano l'apostrofo davanti: `'=1+2`.

## Da sapere

- **Dove è stata provata** questa versione, sistema per sistema:
  - **Windows**: Windows 11 Home 26H2, con WebView2 159; l'utente senza diritti di amministratore e le chiavette NTFS, exFAT e FAT32 su una versione precedente, con la stessa cartella `data`. Windows 10 non è stato provato.
  - **Linux**: Ubuntu 26.04 con il desktop GNOME (Wayland), in una macchina virtuale, anche con la stampa confrontata foglio per foglio con quella di Windows; l'avvio su Ubuntu 22.04 e 24.04 appena installati; su Ubuntu 22.04 e 24.04, le prove automatiche, che usano l'applicazione come farebbe una persona. Gli altri desktop e le altre distribuzioni non sono stati provati.
  - **macOS**: macOS 13.3 e 27 in italiano e macOS 27 in inglese, in Mac virtuali su un Mac con chip Apple, come lo usa chi impara: il file `.dmg` scaricato con Safari, lo sblocco al primo avvio e la copia in Applicazioni; in italiano, anche la riapertura dopo un riavvio e la stampa confrontata foglio per foglio con quella di Windows; su macOS 13.2.1, il rifiuto di macOS; su macOS 15 con chip Apple, le prove automatiche, anche nella parte per Intel con Rosetta. Su una versione precedente, lo scaricamento con Chrome e, su macOS 27, un utente che non amministra il Mac. Un Mac con processore Intel vero non è stato provato.
- I difetti già conosciuti e non ancora corretti sono nella parte «Difetti noti» delle note di rilascio, `NOTE-DI-RILASCIO.md`, accanto all'applicazione.
- Non sono provati lo spegnimento o il riavvio di Windows con modifiche non salvate (prima conviene salvare) e un file trascinato sulla finestra (per aprirlo si usa «Apri»). I tasti del browser che ricaricherebbero la finestra o tornerebbero indietro (F5, Ctrl+R, «Aggiorna» e «Indietro» di certe tastiere, Alt+freccia) AlgoDesign li ferma: F5 esegue il programma.
- Il codice generato non ha il limite delle azioni: un ciclo che non finisce, che AlgoDesign ferma dopo un milione di azioni, nel Python, nel C e nel TypeScript generati va fermato a mano.

## Segnalare un malfunzionamento

Se AlgoDesign non si comporta come dovrebbe, lo si può segnalare perché venga corretto: dal menu **Aiuto** si salva un file con ciò che è successo e lo si allega a una segnalazione su GitHub, https://github.com/gilan65/AlgoDesign/issues/new, con una frase su che cosa ci si aspettava. AlgoDesign non invia nulla da solo. Tutto il percorso è nella **guida per segnalare un malfunzionamento**, [`GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md`](docs/GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md) (in inglese [`GUIDE-TO-REPORTING-A-MALFUNCTION.md`](docs/GUIDE-TO-REPORTING-A-MALFUNCTION.md)): nel pacchetto sta nella cartella `guide`, nel repository nella cartella `docs`.

Per una domanda, un'idea o per raccontare come usi AlgoDesign c'è invece lo spazio delle discussioni, https://github.com/gilan65/AlgoDesign/discussions.

## Come è stato sviluppato

AlgoDesign è un progetto in *vibe coding*: l'autore descrive che cosa serve, prende le decisioni didattiche e verifica ogni risultato, mentre gran parte del codice è scritta da un assistente di intelligenza artificiale. Il diario dello sviluppo è sul sito:
https://www.lancellotti.info/blog/tag/algodesign/

## Per chi sviluppa

### Prerequisiti

- [Bun](https://bun.sh) 1.4.2 e [Rust](https://rustup.rs) stabile (1.99.0).
- Windows 10 o 11 con WebView2.
- Per il collaudo, il confronto del codice generato: un gcc e un clang (C11) e Python 3, dati con le variabili `ALGODESIGN_CC` (gli eseguibili dei compilatori, separati come nel `PATH`) e `ALGODESIGN_PYTHON`, oppure nel file `app/.collaudo/toolchain.json` (`{ "c": [ … ], "python": "…" }`, non versionato), oppure trovati nel `PATH`; e Node.js 24, per il TypeScript e il JavaScript.
- Solo per la prova nel container Linux: Docker Desktop.

### Comandi

Tutti i comandi si danno nella cartella `app/`, dopo `bun install`.

| Che cosa | Comando |
|---|---|
| L'app in sviluppo, in una finestra | `bun tauri dev` |
| Browser per i test dell'interfaccia (solo la prima volta) | `bun --bun playwright install chromium webkit` |
| Test del corpus di esempi (`casi/`), oppure di un progetto dato | `bun run casi`, `bun run casi <progetto.algo>` |
| Da un testo in «Accademico» una libreria di AlgoDesign (le opzioni nel capitolo 6 della guida ad «Accademico») | `bun run accademico <testo.txt>`, `bun run accademico -h` |
| Da un progetto due testi di codice affiancati e la pagina di prova (le opzioni nella guida ad `algodesign-tools`) | `bun run tools stampa <progetto.algo>`, `bun run tools stampa -h` |
| Dai file di Flowgorithm i progetti di AlgoDesign (le opzioni nella guida ad `algodesign-tools`) | `bun run flowgorithm <file.fprg>`, `bun run flowgorithm -h` |
| Collaudo (tipi, test di unità, test dei progetti, confronto del codice generato, build, test del guscio in Rust, test dell'interfaccia in Chromium) | `bun run collaudo` |
| Collaudo completo, coi test dell'interfaccia anche in WebKit | `bun run collaudo --completo` |
| Confronto del codice generato con l'esecuzione sui test dei progetti | `bun run differenziale` |
| Eseguibile di release per Windows | `bun tauri build --no-bundle` → `shell/target/release/algodesign.exe` |
| Pacchetti della release per Windows: quello di AlgoDesign, quello dello strumento a riga di comando e quello del nucleo per Node, dallo stesso albero (cartelle, zip e impronte in `dist/` alla radice; il primo porta questo file, `README.md`, le due guide per lo studente, la guida ad «Accademico», quella ai file di Flowgorithm, quella dello strumento e le due per segnalare un malfunzionamento da `docs/`, le due guide «per cominciare» con la cartella `img/` e le note di rilascio, il secondo l'eseguibile dello strumento, le tre guide e i due testi brevi, il terzo il file per Node, i due testi brevi e le licenze; i testi si danno allo strumento) | `bun run pacchetto --testi ../rilascio/windows` (con `--prova` da un albero con modifiche, in `dist/prova/`) |
| Lo JSON Schema del formato, dopo un cambio del lettore dei file | `bun ./strumenti/schema-del-formato.ts` |

### Le prove sul prodotto

- `bun run prova-portabile`: costruisce l'eseguibile, lo avvia con e senza `data` e controlla lingua, preferenze (col menu dei linguaggi del codice generato), la guida per lo studente aperta dal menu «Aiuto», apertura e salvataggio di un file dato all'avvio, la costruzione di un programma intero dall'interfaccia col suo test, eseguito dalla sua riga prima e dopo le regole, e di uno con due procedure e una funzione, gli esempi forniti nei loro gruppi, l'esecuzione di un programma coi valori scritti nella console e l'esportazione della sua tabella di traccia, senza violazioni della politica di sicurezza dei contenuti, la finestra che risponde entro un secondo mentre esegue un vettore di 1000 elementi, nelle due forme della tabella, la chiusura della finestra con e senza modifiche, il tasto F5 che esegue e non ricarica la finestra, l'esportazione del flowchart in SVG, in PNG e in PDF, la stampa in PDF dalla finestra di stampa di Edge (di partenza il solo flowchart, poi flowchart e codice affiancati), e le tracce, nel profilo e accanto all'eseguibile. Le tracce si cercano nelle cartelle dei dati delle applicazioni e dei file temporanei (`%APPDATA%`, `%LOCALAPPDATA%`, `%TEMP%`): nessuna cartella dell'app e nessuna voce nuova al loro primo livello; non guarda dentro le cartelle che esistono già. Il registro dell'utente lo guarda solo intorno alla stampa, con tre fotografie da un profilo nuovo: ogni cambiamento fuori dal rumore di fondo deve essere ammesso (la firma delle impostazioni di WebView2 e le tracce che Windows annota per ogni programma). La stampa vuole l'utente davanti al PC per quattro gesti (Ctrl+P, «Stampa…», «Salva come PDF», «Salva»): la prova lo avvisa con una finestra e aspetta «OK». `--senza-build` usa l'eseguibile già costruito, `--radice <cartella>` crea la cartella di prova altrove (per esempio sulla chiavetta), `--pacchetto <cartella>` prova la cartella composta dallo strumento del pacchetto, copiata intera.
- `bun run prova-linux` (Docker Desktop avviato): costruisce l'app in un container Ubuntu 22.04 e controlla la lingua, l'esecuzione di un programma coi valori scritti nella console, la finestra che risponde entro un secondo con un vettore di 1000 elementi, la stampa fino alla finestra di stampa del sistema, e le tracce, con e senza `data`.

### Scelte tecniche, in breve

- Guscio desktop **Tauri 2**; interfaccia React + TypeScript + Ark UI, con **Bun** per pacchetti, server di sviluppo, build e test.
- Il flowchart è un **albero sintattico**; il nucleo (modello, controllo dei tipi, interprete, generatori di codice) è TypeScript puro, separato da interfaccia e guscio.
- Tipi e semantica del **C11**, più un tipo `stringa`.
- Un progetto è un solo file `.algo`, in JSON: il formato è spiegato campo per campo in `FORMATO-FILE-ALGO.md`, e scritto come JSON Schema in `algo.schema.json`, nella cartella `docs/` del repository del progetto.

## Code signing policy

AlgoDesign non è firmato digitalmente. La firma del codice è condizionata alla diffusione del progetto, perché i certificati gratuiti per il software open source sono riservati ai progetti già conosciuti: arriverà in una versione successiva, quando AlgoDesign sarà più diffuso.

Privacy: AlgoDesign non trasmette alcuna informazione ad altri sistemi in rete, se non su richiesta esplicita di chi lo usa o lo installa.

## Licenza

© 2026 Giuseppe Lancellotti. Due licenze, a seconda del tipo di contenuto:

| Contenuto | Licenza | Testo |
|---|---|---|
| **Codice**: sorgenti, script, configurazioni di build e di test | [MIT](https://opensource.org/license/mit) | [`LICENSE`](LICENSE) |
| **Documentazione**: i file Markdown (`*.md`) del repository, inclusi manuali e guide in `docs/` | [Creative Commons Attribuzione 4.0 Internazionale (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.it) | [`LICENSE-DOCS`](LICENSE-DOCS) |

AlgoDesign usa librerie di terze parti, ciascuna con la propria licenza: nel pacchetto, l'elenco e i testi delle licenze sono nel file `LICENZE-DI-TERZE-PARTI.txt`.

## Il nome

"AlgoDesign" è il nome di questo progetto, usato dal 4 ottobre 2026 da Giuseppe Lancellotti:
https://www.lancellotti.info/AlgoDesign/

La licenza MIT riguarda il **codice**, non il nome. Chi distribuisce una versione modificata deve darle un nome diverso, perché nessuno la scambi per quella originale. Può scrivere che è "basata su AlgoDesign", con un link alla pagina del progetto.

## Autore

Giuseppe Lancellotti, docente di Scienze e tecnologie informatiche: https://www.lancellotti.info
