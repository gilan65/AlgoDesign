# AlgoDesign per macOS

**Progettare algoritmi con i flowchart, eseguirli passo passo e tradurli in pseudocodice, Python, C e TypeScript.**

Versione {{versione}} {{delData}}, **per macOS** 13.3 o successivo, sui Mac con chip Apple e su quelli con processore Intel.

È la stessa AlgoDesign delle versioni per Windows e per Linux: questo file dice come si avvia sul Mac, che cosa le serve e che cosa sul Mac è diverso. La scrittura del primo algoritmo, passo per passo, è nella guida «per cominciare», `guide/PER-COMINCIARE.md`; come si usa l'applicazione è nella guida per lo studente, `guide/GUIDA-PER-LO-STUDENTE.md`, che nel capitolo «Sul Mac» dice i tasti del Mac; i difetti già conosciuti sono nelle note di rilascio, `NOTE-DI-RILASCIO.md`, nella parte «Difetti noti».

AlgoDesign è un ambiente didattico per chi impara a programmare: prima si progetta e si prova l'algoritmo come flowchart, poi si guarda come lo stesso ragionamento diventa codice.

Pagina del progetto: https://www.lancellotti.info/AlgoDesign/

## Perché AlgoDesign

Chi inizia a programmare deve imparare due cose nello stesso momento: a ragionare per algoritmi e a scrivere la soluzione in un linguaggio di programmazione, con la sua sintassi, la sua punteggiatura e i suoi messaggi d'errore. Spesso il secondo compito copre il primo, e chi impara si ferma su una parentesi mancante prima ancora di aver capito che cosa voleva far fare al computer.

AlgoDesign separa i due compiti: prima si **progetta** l'algoritmo come flowchart, lo si **prova** e lo si corregge; solo dopo si guarda come diventa codice.

## Com'è fatto

- **Un'app sola, `AlgoDesign`**, per i Mac con chip Apple e per quelli con processore Intel. Non ha un programma d'installazione: aperta dal disco la prima volta, si copia da sé nella cartella Applicazioni, se glielo chiedi, e si toglie spostandola nel Cestino.
- **Le preferenze, gli esempi e i dati della finestra** stanno nella cartella Libreria dell'utente, come per le altre app del Mac: sul Mac non c'è la cartella `data` delle versioni per Windows e per Linux. Dove stanno, e come toglierli, lo dice più sotto «Che cosa resta sul Mac».
- Interfaccia in **italiano** e **inglese**; il menu in cima allo schermo è nella lingua di AlgoDesign, le finestre di macOS per aprire e salvare un file nella lingua del sistema se è l'italiano o l'inglese, altrimenti in inglese.

## Scaricare e avviare

Ti serviranno il nome e la password di chi amministra il Mac (per esempio un genitore), una volta per ogni versione nuova.

1. Scarica il disco `AlgoDesign-{{versione}}-macos-universal.dmg` dalla pagina delle release, https://github.com/gilan65/AlgoDesign/releases; se Safari chiede se consentire lo scaricamento, scegli «Consenti».
2. Fai clic sul pulsante degli scaricamenti in alto a destra di Safari, il cerchio con la freccia verso il basso (con un altro browser apri la cartella Download) e fai doppio clic sul disco. Si apre in alto a sinistra una finestra piccola coi passi: questo file sta più in basso nella stessa finestra, insieme alle guide.

   Se vuoi controllare l'impronta del disco: il file `.sha256` accanto al disco, sulla pagina delle release, contiene il suo codice SHA-256, che nel Terminale si calcola con `shasum -a 256 <nome del disco>`. Fra gli altri file della release c'è anche lo zip `AlgoDesign-{{versione}}-macos-universal.zip`, con lo stesso contenuto del disco.

   **Con lo zip**: Safari lo estrae da solo nella cartella Download e mette lo zip nel Cestino (è normale; con un altro browser fai doppio clic sullo zip). Apri la cartella `AlgoDesign-{{versione}}` e fai doppio clic su `AlgoDesign`: le finestre di macOS sono quelle descritte qui sotto, ma con lo zip **«Sposta nel Cestino» c'è ed è il pulsante blu, in tutte e due**: scegli «Fine», poi nelle Impostazioni «Apri comunque», poi di nuovo «Apri comunque», mai «Sposta nel Cestino». Se l'hai già scelto, nel Cestino tasto destro su `AlgoDesign` › «Ripristina». Con lo zip, se non la copi fra le tue app, le volte dopo basta il doppio clic su AlgoDesign nella sua cartella.
3. Nella finestra del disco fai doppio clic su `AlgoDesign` (non trascinarla: più sotto il perché).

**Al primo avvio macOS blocca AlgoDesign.** AlgoDesign non è firmata da Apple (la firma di Apple vuole un abbonamento a pagamento), e macOS non apre da sé un'app scaricata da internet senza quella firma. Si apre dalle Impostazioni di Sistema, una volta per ogni versione nuova. La finestra cambia con la versione di macOS:

- **Da macOS 15 in poi** la finestra dice «AlgoDesign non è stata aperta», con **«Fine»**: scegli **«Fine»**. ⚠️ Se la finestra propone anche **«Sposta nel Cestino»** (succede con l'app trascinata fuori dal disco, o estratta dallo zip), non sceglierlo mai: butta via l'app (se l'hai già scelto, scarica di nuovo il disco e ricomincia). Poi apri le Impostazioni di Sistema dal menu Apple (la mela in alto a sinistra); nel campo Cerca scrivi «sicurezza» e fai clic su «Impostazioni di sicurezza», quella con «Privacy e sicurezza» scritto sotto: si apre la sezione «Sicurezza» (la voce «Privacy e sicurezza» della colonna di sinistra, su macOS 27, sta sotto le altre e non si vede senza scorrere). Accanto a «Il Mac ha bloccato AlgoDesign per garantire la sicurezza.» fai clic su **«Apri comunque»**. Nella finestra «Vuoi aprire AlgoDesign?» scegli di nuovo **«Apri comunque»** (mai «Sposta nel Cestino»), poi scrivi il nome e la password di chi amministra il Mac.
- **Su macOS 13 e 14** la finestra dice «Impossibile aprire "AlgoDesign" perché Apple non può verificare la presenza di malware.», con **«OK»**: scegli «OK». Poi apri le Impostazioni di Sistema, «Privacy e sicurezza» (nella colonna di sinistra, o scrivi «sicurezza» nel campo Cerca e fai clic su «Impostazioni sicurezza»), sezione «Sicurezza»: accanto a «L'utilizzo di "AlgoDesign" è stato bloccato perché non proviene da uno sviluppatore identificato.» fai clic su **«Apri comunque»** e scrivi il nome e la password di chi amministra il Mac. Nella finestra che torna, scegli **«Apri»**.
- **Se «Apri comunque» non c'è** (può succedere se si torna alle Impostazioni molto più tardi, per esempio quando arriva chi amministra il Mac): rifai il doppio clic su AlgoDesign nella finestra del disco, scegli di nuovo «Fine» (o «OK») e torna alle Impostazioni.

**La copia in Applicazioni.** Aperta dal disco, AlgoDesign mostra in cima alla sua finestra «Per ritrovare AlgoDesign la prossima volta senza rifare questi passi, mettila fra le tue app.»: fai clic su **«Copia in Applicazioni e riapri»**. AlgoDesign si copia nella cartella Applicazioni e si riapre da lì, e dice «Fatto: la prossima volta apri AlgoDesign da Applicazioni, non dal file scaricato.». Con «Non ora» resta aperta dal disco, e la proposta torna alla prossima apertura dal disco.

- **Le volte dopo** apri AlgoDesign dalla cartella Applicazioni, dal Dock o con Spotlight (⌘ Spazio, poi scrivi AlgoDesign), **non dal disco**: riaperta dal disco dopo un riavvio, macOS la blocca di nuovo e chiede la password. Il disco, dopo, si può buttare.
- **Se non amministri il Mac**, la cartella Applicazioni del Mac non accetta copie da te: AlgoDesign si copia nella cartella Applicazioni del tuo utente, e il messaggio dopo la copia dice come aprirla la prossima volta. Il Finder non mostra quella cartella fra le Applicazioni: le volte dopo apri AlgoDesign con Spotlight.
- **Se in Applicazioni c'è già AlgoDesign**: la stessa versione si apre da lì, e la proposta dice di aprirla da Applicazioni; una versione più vecchia si sostituisce, dopo averla chiusa se è aperta (se la cartella Applicazioni è del Mac e non tua, macOS chiede il nome e la password di chi amministra il Mac: la sua finestra parla di uno «script avviato da AlgoDesign», che è la copia dell'app, e si sceglie «Consenti accesso»); una più nuova non si sostituisce mai.
- **Le copie vecchie**: se hai usato una versione precedente di AlgoDesign da una cartella (per esempio lo zip estratto in Download), sposta quella cartella nel Cestino. Con più copie sul Mac, Spotlight e il doppio clic su un progetto possono aprire quella vecchia.
- **Non trascinare AlgoDesign dal disco in Applicazioni col Finder**: la copia trascinata porta con sé il segno «scaricato da internet» e macOS la blocca di nuovo, questa volta con «Sposta nel Cestino» in blu. Se l'hai già fatto, sposta quella copia nel Cestino e rifai la copia col pulsante, aprendo AlgoDesign dal disco.

**Aprire un progetto dal Finder.** Dopo che AlgoDesign è stata aperta la prima volta, un file `.algo` si apre col doppio clic nel Finder, col tasto destro › «Apri con» › AlgoDesign, o trascinandolo sull'icona dell'app: con l'app chiusa AlgoDesign parte con quel progetto, con l'app già aperta lo apre come fa **Apri**. Se il doppio clic apre un'altra app, per esempio un'altra copia di AlgoDesign, scegli quella giusta con «Apri con».

**Lo strumento a riga di comando** è in uno zip a parte, `AlgoDesign-Tools-{{versione}}-macos-universal.zip`: come si usa lo dicono il suo `LEGGIMI.md` e la guida ad `algodesign-tools`, `guide/GUIDA-AD-ALGODESIGN-TOOLS.md`.

## Requisiti

- **macOS 13.3 Ventura o successivo.** Su un macOS più vecchio, macOS stesso non apre l'app e lo dice: «Non puoi utilizzare questa versione dell'applicazione "AlgoDesign" con questa versione di macOS».
- **Un Mac con chip Apple** (M1 e successivi) **o con processore Intel**: la stessa app funziona su tutti e due i tipi di Mac, senza scegliere una versione diversa.
- **Nessun programma d'installazione**: servono il nome e la password di chi amministra il Mac, una volta per ogni versione nuova, per sbloccarla al primo avvio.
- **Spazio su disco**: circa 25 MB (l'app è di 22 MB), più i dati della finestra che macOS tiene nella Libreria.
- Uno schermo di almeno 960 × 600 punti: la finestra non si stringe sotto quella misura.
- Non serve una connessione a internet.

## Sul Mac, rispetto a Windows

### Che cosa è stato provato

- **Come lo usa chi impara**, su macOS 13.3 e su macOS 27, in italiano, e su macOS 27 in inglese, in Mac virtuali su un Mac con chip Apple: lo zip scaricato con Safari, lo sblocco al primo avvio, l'uscita con ⌘Q con modifiche non salvate, un file aperto dal Terminale, le finestre per aprire e salvare un file, la stampa in PDF, l'esportazione del flowchart in PNG, il Tab nelle finestre, lo strumento a riga di comando nel Terminale.
- **Su macOS 13.2.1**, la versione appena più vecchia: il rifiuto di macOS.
- **Su macOS 15 con chip Apple, con prove automatiche**: l'avvio, anche nella parte per i processori Intel (con Rosetta), l'uscita e i menu coi tasti veri, e le prove dell'interfaccia, che usano l'applicazione come farebbe una persona.

### Che cosa è diverso

- **I tasti**: ⌘ al posto di Ctrl, e i tasti funzione con **fn**; la guida per lo studente li elenca nel capitolo «Sul Mac».
- **Il menu in cima allo schermo** ha tre voci: AlgoDesign (Informazioni, Impostazioni ed Esci), Modifica e Finestra. Gli altri comandi stanno nella barra dentro la finestra.
- **La stampa**: «Stampa…» apre la finestra di stampa di macOS. Per avere un PDF fai clic su «PDF»: il nome proposto è «AlgoDesign», da cambiare. I fogli si stampano tutti in verticale, senza l'intestazione e senza il piè di pagina (le note di rilascio, «Difetti noti»). Da macOS 15 in poi, alla prima stampa, macOS chiede «Vuoi consentire a AlgoDesign di trovare i dispositivi sulle reti locali?»: «Consenti» serve per una stampante di rete; per un PDF basta «Non consentire».
- **Il Tab** passa solo fra i campi, e salta i pulsanti, finché nelle Impostazioni di Sistema, «Tastiera», non si accende «Navigazione da tastiera»: è una scelta di macOS, che vale per tutte le app.
- **Le finestre per aprire e salvare un file** sono quelle di macOS, nella lingua del sistema, provate in italiano.

### Non provato

- **Un Mac con processore Intel vero**: la parte per Intel è provata con Rosetta su un Mac con chip Apple.
- **Un Mac vero**: le prove d'uso sono fatte in Mac virtuali.
- **macOS 14, 15 e 26 a mano**: lì questa versione non è stata provata nell'uso (su macOS 14 l'interfaccia nel motore di Safari, su macOS 26 la versione 1.0.0); le prove automatiche corrono su macOS 15.
- **I programmi lunghi o pesanti** su un Mac vero (vettori grandi, cicli con molte azioni, tabelle di traccia lunghe).

### Che cosa resta sul Mac

AlgoDesign tiene i suoi dati nella Libreria dell'utente, in quattro posti col suo nome, `io.github.gilan65.algodesign`:

- `~/Library/Application Support/io.github.gilan65.algodesign`: le preferenze e gli esempi;
- `~/Library/Caches/io.github.gilan65.algodesign` e `~/Library/WebKit/io.github.gilan65.algodesign`: i dati della finestra;
- `~/Library/Preferences/io.github.gilan65.algodesign.plist`: le impostazioni che macOS tiene per ogni app.

I file che salvi stanno dove li metti tu. **Per togliere AlgoDesign** dal Mac: sposta nel Cestino AlgoDesign dalla cartella Applicazioni (o da quella del tuo utente, se lì l'ha copiata), e il disco da Download; poi nel Finder scegli «Vai», «Vai alla cartella…», scrivi `~/Library` e sposta nel Cestino quei quattro elementi. Le risposte date al Terminale per le cartelle Documenti e Download restano nelle Impostazioni di Sistema, «Privacy e sicurezza», «File e cartelle».

### Se qualcosa non va

Guarda prima la parte «Difetti noti» delle note di rilascio: se il difetto è lì, è già conosciuto. Altrimenti la guida per segnalare un malfunzionamento, `guide/GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md`, dice come farlo sapere. Se AlgoDesign non parte, avvialo dal Terminale col percorso del programma che sta dentro l'app (con l'app in Applicazioni: `/Applications/AlgoDesign.app/Contents/MacOS/algodesign`; dal disco aperto: `/Volumes/AlgoDesign/AlgoDesign.app/Contents/MacOS/algodesign`) e copia nella segnalazione i messaggi che scrive. Se la copia in Applicazioni non riesce, il messaggio in cima alla finestra dice perché e che cosa fare.

## Come è stato sviluppato

AlgoDesign è un progetto in *vibe coding*: l'autore descrive che cosa serve, prende le decisioni didattiche e verifica ogni risultato, mentre gran parte del codice è scritta da un assistente di intelligenza artificiale. Il diario dello sviluppo è sul sito:
https://www.lancellotti.info/blog/tag/algodesign/

## Licenza

Il codice è rilasciato con licenza **MIT**: vedi il file `LICENSE`.
Copyright (c) 2026 Giuseppe Lancellotti.

Le guide, questo file, le note di rilascio e il registro delle modifiche (`CHANGELOG.md`) sono rilasciati con licenza **Creative Commons Attribuzione 4.0 Internazionale (CC BY 4.0)**: vedi il file `LICENSE-DOCS`.

AlgoDesign usa librerie di terze parti, ciascuna con la propria licenza: l'elenco e i testi delle licenze sono nel file `LICENZE-DI-TERZE-PARTI.txt`.

## Il nome

"AlgoDesign" è il nome di questo progetto, usato dal 4 ottobre 2026 da Giuseppe Lancellotti:
https://www.lancellotti.info/AlgoDesign/

La licenza MIT riguarda il **codice**, non il nome. Chi distribuisce una versione modificata deve darle un nome diverso, perché nessuno la scambi per quella originale. Può scrivere che è "basata su AlgoDesign", con un link alla pagina del progetto.

## Autore

Giuseppe Lancellotti, docente di Scienze e tecnologie informatiche: https://www.lancellotti.info
