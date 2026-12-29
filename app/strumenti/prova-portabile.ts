// Prova sul prodotto, solo Windows: `bun run prova-portabile`. Costruisce l'eseguibile di release, lo
// copia in una cartella con spazi (`.collaudo/prova portabile/`) e ci lancia sopra due giri, pilotando
// la finestra con Playwright attraverso la porta di debug di WebView2 (4352, aperta solo da qui).
//
// 1. Giro PORTABILE (con `data\` accanto all'eseguibile):
//    - FINESTRA: l'app si apre ingrandita (la finestra occupa l'area di lavoro dello schermo);
//    - LINGUA: l'app parte nella lingua del sistema, si passa all'altra (nelle Impostazioni, con
//      «Conferma»), si chiude per PID (come dopo ogni clausola, tranne la CHIUSURA), si riapre e la ritrova; `data\preferenze.json` contiene la lingua;
//    - PREFERENZE: alla seconda apertura si scelgono nelle Impostazioni i colori «Contrasto forte», le
//      condizioni lunghe su una riga, i campi dei blocchi nel pannello a destra e, nel menu dei linguaggi in fondo alla scheda
//      «Generale», lo pseudocodice spento e il C portato sopra il Python; chiusa per PID e riaperta, l'app li ritrova (i
//      colori applicati al documento, il modo scelto nella finestra, le linguette del codice C e Python, col C mostrato)
//      insieme alla lingua, e il file li contiene. Controllo positivo: tolto il file, si riapre nella lingua iniziale,
//      coi colori predefiniti e le tre linguette (è il file a ripristinarli);
//    - GUIDA: «Guida per lo studente» dal menu «Aiuto» apre sulla WebView2 vera la finestra della guida, col titolo e
//      l'indice coi capitoli del Markdown della lingua; Esc la chiude; F1, come messaggio alla finestra d'input, la
//      riapre e il motore non apre altro; «Per cominciare» la apre sul primo progetto passo per passo, col fuoco sul
//      titolo. Controlli positivi: prima del clic non c'è; su about:blank F1 arriva alla pagina e il motore non apre nulla;
//    - DIMENSIONE: Ctrl + due volte (via CDP, alla pagina) porta tutta l'interfaccia al 125%: il rapporto dei pixel della
//      pagina 1,25 volte quello d'avvio, il pulsantino della riga di stato e il file a 125; riaperta, nasce al 125%; Ctrl 0
//      la riporta al rapporto d'avvio e il file a 100; riaperta, resta lì (la WebView2 non ricorda lo zoom da sé).
//      Controllo positivo: prima dei tasti il pulsantino dice 100 e il rapporto non cambia da solo;
//    - FILE: l'app parte col file di un progetto dato come argomento, FUORI da `data\` (accanto
//      all'eseguibile, con spazi nel nome); dall'interfaccia si cambia l'autore (finestra Proprietà) e «Salva»
//      riscrive quel file senza chiedere dove: sul disco ci sono esattamente i byte attesi (il progetto del
//      corpus con l'autore, salvato dal nucleo), e nessun temporaneo resta accanto. Al primo avvio la cartella
//      `data\esempi` ha ricevuto i dodici esempi forniti, nei loro tre gruppi (le sottocartelle scritte dal guscio vero).
//      Controllo positivo: il file prima del giro è
//      diverso dall'atteso (la modifica è arrivata davvero sul disco);
//    - LIBRERIA: l'app parte con la libreria del corpus (segnata) data come argomento, fuori da `data\`; dalla finestra
//      «Importa procedure e funzioni…» del menu «Progetto», «Aggiungi il progetto aperto» scrive (il guscio vero, nella
//      cartella predefinita `data\librerie`) il file nel gruppo proposto, coi byte del progetto; la finestra, riletta la
//      cartella, mostra il gruppo nuovo. Controllo positivo: prima della clausola `data\librerie` non c'è (è il primo file
//      nuovo che l'app scrive in `data\`). La guardia della cartella di prova la riconosce (il rilancio la cancella), e
//      ha il suo controllo positivo: un file che non è `.algo` dentro un gruppo delle librerie le è estraneo;
//    - COSTRUZIONE: l'app parte con un progetto VUOTO dato come argomento (lo stesso file fuori da `data\`: i
//      metadati e la fine dell'atteso, nessun dato, nessun blocco e nessun caso d'uso); dall'interfaccia, nei modi predefiniti e
//      nella lingua del sistema, si costruisce il programma di riferimento della tappa 2 intero (gli 8 dati e i blocchi,
//      coi due cicli `per`, con gli stessi passi della prova nel browser, `e2e/costruzione.ts`: i dati, il caso d'uso, le
//      regole) e «Salva» scrive sul disco esattamente i byte di `e2e/attesi/riferimento-media-voti-per.algo`, senza
//      temporanei accanto. Il rosso elenca i percorsi dei campi diversi. Controllo positivo: il file di partenza è diverso
//      dall'atteso;
//    - FUNZIONI: allo stesso modo, il programma di riferimento della tappa 3 costruito dall'interfaccia in un progetto
//      VUOTO dato come argomento (le due procedure dai campi dei loro salti, la funzione dal pulsante «Funzione», i
//      parametri, ciò che restituisce, i casi di ognuna; `e2e/costruzione.ts`), e «Salva» scrive esattamente i byte di
//      `e2e/attesi/riferimento-media-voti-funzioni.algo`. Controllo positivo: il file di partenza è diverso dall'atteso;
//    - CASO: nella stessa costruzione, il caso d'uso scritto con i clic si esegue dalla sua riga («Esegui» del caso,
//      nella scheda dei casi): coi soli dati il pallino passa da «mai eseguito» a «non raggiunto» e l'ultima riga della
//      console dice «non raggiunto (2 differenze)» (controllo positivo: il confronto sa dire no); con le regole, coi
//      cicli `per`, il pallino passa da «da rieseguire» a «raggiunto» e l'ultima riga della console lo dice. Le parole
//      sono quelle della lingua del sistema; le corse non cambiano il file (lo prova la COSTRUZIONE, che salva dopo);
//    - ESECUZIONE: l'app parte col programma di riferimento dato come argomento; F5 (via CDP, alla pagina: che il tasto
//      vero arrivi lo prova la RICARICA) lo esegue, i valori del suo caso si scrivono nella console, e alla fine
//      l'output della console è l'atteso del caso (lo stesso che verifica `bun run casi`). Poi «Esporta la tabella…»
//      dal menu «Progetto»: la finestra del sistema per salvare (quella vera, aperta dal comando del guscio) si
//      compila coi messaggi di Windows (`finestra-vera.ps1 <pid> salva`), col nome senza estensione, e il file
//      `.csv` scritto accanto è il CSV atteso della lingua (`core/esecuzione/atteso-del-riferimento.ts`, col BOM),
//      byte per byte. Controllo positivo: prima di F5 l'output è diverso dall'atteso (e il file non c'è);
//    - SICUREZZA: nella stessa esecuzione, dall'apertura del file all'esportazione, la pagina non annota violazioni
//      della politica di sicurezza dei contenuti (quella della configurazione di Tauri). Controllo positivo direttiva per
//      direttiva: per ognuna una cosa vietata fatta nella pagina (uno script e uno stile scritti nella pagina, `eval`,
//      un'immagine, un carattere, un oggetto e un video incorporati, una richiesta altrove, un indirizzo di base, un
//      modulo spedito altrove: `strumenti/sonde-della-politica.ts`) fermata con la sua violazione, cioè la politica è
//      attiva nel prodotto per ogni direttiva; direttive e sonde appaiate nei due versi;
//    - CODICE: con la copia di una matrice del corpus (`tipi/copia-di-una-matrice`) chiamata «con» (un nome che Windows
//      riserva) dato come argomento, la colonna del codice sulla WebView2 vera mostra il Python, con la copia della
//      matrice nei suoi due cicli; «Copia il codice» lo mette negli appunti di Windows (letti da PowerShell, prima c'era
//      una sentinella; quelli dell'utente si rimettono alla fine); «Salva il codice…» apre prima l'avviso del nome col nome
//      «con (2)», «Continua» apre la finestra vera del sistema, che propone «con (2).py» (letto dal campo prima di
//      compilarlo), e il file scritto è il codice mostrato, byte per byte;
//    - ACCADEMICO: «Accademico», spento di partenza, acceso nelle Impostazioni (scheda «Generale»): con `tre-livelli` dato
//      come argomento la sua linguetta mostra il testo del generatore del nucleo, riga per riga; riaperta l'app con
//      `libreria-dei-voti`, che non ci sta, la linguetta c'è ancora, in fondo, e mostra l'elenco di ciò che manca, voce
//      per voce (frase e posto) come lo costruisce la colonna del codice. Controllo positivo: prima la linguetta non c'è;
//    - VETTORE: l'app parte col vettore di 1000 elementi riempito da un ciclo (`e2e/vettore-riempito.ts`, lo stesso
//      programma della prova nei motori) dato come argomento; F5 lo esegue nella forma predefinita della tabella (le
//      colonne dei primi dieci e una per gli altri), «Ferma», poi nelle Impostazioni si sceglie la forma in fila e F5
//      lo esegue di nuovo. In ciascuna corsa la risposta della pagina (un giro di andata e ritorno) due secondi dopo F5
//      e alla fine, il fotogramma più lungo dal tasto alla fine e «Ferma» stanno entro un secondo, come nella prova nei
//      motori; il log ha i valori e il margine. Controlli positivi: le due corse hanno mostrato due forme diverse (la
//      riga sopra la tabella, il numero delle colonne) e il campionatore dei fotogrammi ne ha contati;
//    - RICORSIONE: nella WebView2 vera, che le prove nei motori non provano, la funzione `conta` che chiama sé stessa:
//      con 499 finisce (500 chiamate in corso, il tetto) e la console ha 499; con 500 l'esecuzione si ferma col
//      messaggio del tetto delle chiamate, «Dove sei» ha il principio, «… 496 chiamate …» e la fine, e la pagina
//      risponde entro un secondo. Controllo positivo: la prima corsa finisce senza errore (il tetto non scatta prima);
//    - CHIUSURA: col file del progetto dato come argomento, il messaggio di chiusura alla finestra (WM_CLOSE,
//      come la X; `finestra-vera.ps1`): senza modifiche la finestra si chiude; con modifiche (l'autore cambiato)
//      resta e chiede se salvare; «Annulla» la lascia aperta e una seconda richiesta chiede di nuovo; «Non
//      salvare» la chiude lasciando il file com'era; in un secondo avvio «Salva» scrive il file (i byte attesi)
//      e la chiude. Mentre si chiude dopo la domanda dell'app, il motore non chiede nulla (`beforeunload`).
//      Controllo positivo: lo stesso messaggio chiude la finestra senza modifiche. Un messaggio che non parte
//      è rosso, mai verde;
//    - RICARICA: col progetto modificato, F5 mandato come messaggio di Windows alla finestra d'input di
//      WebView2 (`finestra-vera.ps1`: la via dei tasti veri, senza primo piano; i tasti via CDP arrivano solo
//      alla pagina e non agli acceleratori di WebView2: misurato, non ricaricavano nemmeno il codice che non li
//      fermava, mentre questo messaggio sì) non arriva al motore: niente ricarica e niente domanda di
//      `beforeunload` (che col progetto modificato fermerebbe la ricarica e nasconderebbe un tasto non fermato:
//      misurato togliendo il fermo). F5 è il tasto dell'esecuzione: arrivato alla pagina, il riferimento parte
//      e aspetta il primo valore (poi la prova la ferma). Una ricarica chiesta dalla pagina fa
//      chiedere conferma al motore (rifiutata, la pagina resta). Due controlli positivi a ogni corsa: la stessa
//      via scrive una lettera nel campo dell'autore (arriva alla pagina), e lo stesso F5 ricarica una pagina
//      senza il fermo (`about:blank`: arriva agli acceleratori). Un tasto che non parte è rosso, mai verde. I tasti del
//      browser di certe tastiere («Aggiorna», «Indietro»), Alt+freccia e i pulsanti «indietro» e «avanti» del mouse non
//      passano da qui: mandati come messaggio non raggiungono il motore nemmeno su `about:blank` (misurato),
//      e si misurano coi tasti veri, una tantum, col primo piano;
//    - ESPORTA: col riferimento della tappa 3 dato come argomento e le preferenze tolte (i colori predefiniti),
//      «Esporta il flowchart…» dal menu «Progetto» in SVG, in PNG e in PDF, la finestra del sistema compilata coi
//      messaggi di Windows; l'SVG scritto è uguale byte per byte a quello del nucleo col disegno impaginato con la misura
//      del testo presa dal canvas della WebView2 (`e2e/disegno-nel-motore.ts`); il PNG, decodificato nella pagina, misura
//      il doppio dell'SVG, ha l'angolo bianco e i pixel del colore dell'inizio e della fine; il PDF, scritto dalla pagina
//      col canvas e la compressione della WebView2, ha un foglio A4 nel verso del disegno e l'immagine dentro il foglio,
//      fitta almeno 295 pixel per pollice della sua misura sulla carta (letta dal PDF). Controlli positivi: con un altro colore delle linee l'SVG del nucleo esce diverso; al fattore 1 la
//      misura del PNG è un'altra; il foglio del PDF non è dell'altro verso. Nel log, la
//      misura del canvas più grande che dà il PNG nella WebView2 (`misura-del-canvas.ts`: una misura, non decide);
//    - CTRL+MAIUSC+P e DOPO L'ANTEPRIMA, dopo un avviso all'utente (non tocca nulla: la prova prende il primo piano):
//      col riferimento della tappa 3 e Playwright collegato, Ctrl+Maiusc+P coi tasti veri (`finestra-vera.ps1 <pid>
//      tasto-vero`), che nel motore è la stampa con la finestra del sistema, arriva alla pagina fermato e apre la finestra
//      «Stampa» dell'app; nessuna anteprima del motore, la pagina risponde. Un tasto che non arriva si ripete, tre volte.
//      Controllo positivo dello stesso livello: su `about:blank` lo stesso gesto fa stampare il motore. Poi «Stampa…»
//      apre l'anteprima di Edge (il bersaglio CDP `edge://print`), Esc vero la chiude, e dopo `afterprint` nel documento
//      non restano la pagina stampata né le sue regole `@page`. Controllo positivo: nella pagina preparata della
//      ESPORTA, senza la stampa del motore, il rilevatore le vede;
//    - STAMPA, con Playwright collegato (stesso avvio): la finestra «Stampa» con le predefinite (il solo flowchart; il
//      linguaggio mostrato, lo pseudocodice di partenza), `window.print` sostituito da un contatore; i fogli preparati
//      hanno le intestazioni dell'atteso scritto a mano (cinque fogli: il programma principale su due, le altre
//      funzioni su uno); poi, con gli affiancati scelti, le righe del codice stanno nel loro lato alla larghezza della
//      carta (il carattere del codice e il suo passo nella WebView2). Controllo positivo del rilevatore delle scritte del motore (data con l'anno in
//      due cifre, titolo, indirizzo `tauri.localhost`, numero «n/m»): nel PDF del motore con le sue intestazioni, sulla
//      pagina di tutti i giorni, le vede tutte e quattro;
//    - STAMPA, SENZA Playwright collegato: il profilo della WebView e le preferenze tolti, un avviso all'utente (una
//      finestra di Windows, la prova aspetta «OK»), l'avvio senza la porta di debug col riferimento della tappa 3;
//      l'utente fa Ctrl+P, «Stampa…», «Salva come PDF» nella finestra di stampa di Edge e «Salva»; la «Salva con nome», che è
//      del runtime WebView2 e sta in un processo discendente dell'app, la compila la prova col percorso del PDF
//      (`finestra-vera.ps1 <pid> salva-dai-figli`; con Playwright collegato il PDF finirebbe nella cartella dove
//      Playwright dirotta i download). Il PDF (`lettore-pdf.ts`): tanti fogli quanti nell'atteso, tutti A4
//      verticali dalla `/MediaBox` (il solo flowchart del riferimento), la nostra intestazione nel testo di ognuno,
//      nessuna scritta del motore, l'area stampabile letta; si conserva accanto al log. Controllo positivo: lo stesso
//      PDF contro l'atteso orizzontale è rosso su ogni foglio;
//    - TRACCE (stampa): il registro dell'utente (`reg export HKCU`) in tre fotografie, prima dell'avvio della stampa,
//      ad app aperta (il profilo nuovo si è scritto) e dopo la stampa, e in due intervalli a vuoto lunghi quanto quel
//      giro (almeno 30 s) per il rumore; ogni cambiamento fuori dal rumore deve essere ammesso (`ammesso`): per nome
//      la firma del profilo di Edge (`EdgeWebView\PreferenceMACs\Default`: `schedule_to_flush_to_disk`,
//      `extensions.settings` e le sue due estensioni), che il runtime riscrive all'avvio con un profilo nuovo e alla
//      prima stampa, e le voci di Windows per qualunque programma col percorso dell'eseguibile; per chiave le liste dei
//      recenti della «Salva con nome», i passaggi fra le finestre e il conto d'uso dei programmi (i gesti
//      dell'utente); per ramo la vista delle cartelle; per forma esatta l'appunto della shell sulla finestra aperta
//      (`SessionInfo\<n>\ApplicationViewManagement\W32:<identificativo>`, aggiunto e tolto); la PowerShell della prova.
//      Nei messaggi chiave e nome del valore, mai il dato;
//    - SEGNALAZIONE: il comando dal menu «Aiuto», in pausa; rinunciando nessun file; col gesto il file è il testo mostrato, senza percorsi;
//    - REGISTRAZIONE: attivata dal menu «Aiuto» il segno la dice e conta l'esecuzione; non scrive le preferenze; riaperta l'app è spenta;
//    - TRACCE: nessuna cartella dell'identificatore e nessuna voce nuova al primo livello di
//      %APPDATA%, %LOCALAPPDATA% e della cartella temporanea dell'app, che ne ha una sua (`cartella-temporanea.ts`); nella
//      cartella di prova, accanto all'eseguibile, nient'altro che `data\`. Voci ammesse: nessuna. Nella cartella
//      temporanea dell'utente (%TEMP%, e %TMP% se è un'altra) una voce nuova col nome dell'identificatore è rossa, le altre
//      sono di altri programmi e si scrivono come informazione. Controlli positivi: un processo con l'ambiente dell'app
//      scrive nella sua cartella temporanea, e si vede; uno con l'ambiente dell'utente scrive in %TEMP%, e non è rosso.
//      Il log dice quanto pesa `data\webview`.
// 2. Giro SENZA `data\` (controllo positivo delle tracce): lo stesso eseguibile, con un cambio di
//    lingua, deve far comparire la cartella dell'identificatore in %LOCALAPPDATA% (profilo della
//    WebView) e in %APPDATA% (preferenza), e tutti e due i rilevatori devono vederla. Dopo, quelle
//    cartelle si descrivono nel log e si cancellano. Oltre a loro la prova cancella solo la propria
//    cartella di prova (in `.collaudo\`, o sotto `--radice`), con la guardia descritta in fondo.
//    Senza `data\` anche gli esempi vanno nella cartella dell'identificatore in %APPDATA%.
// 3. REGISTRO (controllo positivo del rilevatore del registro e del filtro): una chiave della prova
//    (`HKCU\Software\<identificatore>.sonda`) aggiunta, poi col dato cambiato, ciascun passo con la sua fotografia, deve
//    uscire dal filtro che decide le TRACCE (stampa) come voce non ammessa, fuori dal rumore; il filtro accetta le sue
//    voci e rifiuta quelle vicine (un altro valore della firma del profilo di Edge, un'altra sua estensione, un altro
//    profilo, …); un valore di testo dell'export vero troncato al suo nome è la sola riga non letta. Poi la chiave si toglie.
//
// I due rilevatori delle tracce: (1) voci di primo livello il cui nome contiene l'identificatore;
// (2) voci di primo livello nuove (assenti nella fotografia presa al marcatore d'inizio del giro). Le
// voci modificate dopo quel marcatore si stampano come informazione e non decidono l'esito: le radici
// cambiano anche per conto di altri processi. In %TEMP% scrivono tutti (il Chrome dell'utente a ogni avvio di un suo
// processo, gli aggiornamenti di Visual Studio): per questo l'app ha una cartella temporanea sua, e lì ogni voce è sua.
// Una voce nuova di un altro programma in %APPDATA% o %LOCALAPPDATA% invece è rossa: il messaggio dà dimensione e ora di
// ciascuna; non si ammettono per nome.
//
// La prova vuole lo schermo libero: l'app parte dietro le finestre già aperte, e se una finestra ingrandita la
// copre per intero la WebView2 sospende il disegno. Allora la CHIUSURA usciva rossa con «la seconda richiesta,
// dopo «Annulla», resta ma non chiede» e la RICARICA con «finestre d'input di WebView2 0» (misurato
// con lo stesso eseguibile: rossa 5 volte su 6 sotto una finestra ingrandita, verde 2 su 2 con lo schermo libero).
// La premessa è asserita a ogni avvio dell'app: le finestre che le stanno SOPRA nell'ordine di Windows e la coprono
// per intero (`finestra-vera.ps1 <pid> coperta`); se ce n'è una, il rosso è della PREMESSA e la nomina. Non dalla pagina: coperta, la WebView2 resta «visible» e continua a disegnare i fotogrammi
// (misurato), quindi `document.visibilityState` non lo sa dire.
// Vuole anche la sessione SBLOCCATA: con la schermata di blocco Windows nega gli appunti a ogni processo (accesso negato),
// e la clausola CODICE usciva rossa con «negli appunti c'è null» (misurato, tre corse: il PC si era bloccato da solo).
// Prima della clausola CODICE si apre gli appunti: se non si aprono, il rosso è della PREMESSA e dice perché.
//
// Che cosa questa prova NON guarda:
// - il registro di Windows fuori dall'avvio della stampa; e, intorno a lei, un cambiamento dell'app su una chiave che
//   anche altri processi cambiano negli intervalli a vuoto (finisce nel rumore), o su una voce ammessa per chiave o per
//   ramo (ammettono ogni nome di valore); HKLM;
// - nella STAMPA, i gesti dell'utente come tali (la prova vede solo la «Salva con nome» e il PDF: se l'utente scegliesse
//   un'altra destinazione, la clausola resta rossa per tempo scaduto); le altre parti della finestra «Stampa» e le
//   scelte che non sono le predefinite (le provano i motori, `e2e/stampa.e2e.ts`); il contenuto dei fogli oltre
//   all'intestazione e alle scritte del motore (il disegno e il codice nel PDF si guardano a occhio, nel PDF conservato);
//   la stampante vera e «Microsoft Print to PDF»; una lingua diversa da quella del sistema;
// - nella CTRL+MAIUSC+P, Ctrl+Alt+P (misurato una volta sulla WebView2 156: arriva alla pagina e il motore non fa nulla,
//   né sull'app né su `about:blank`; è AltGr+P, che su certe tastiere scrive) e la stampa del motore dal menu col tasto
//   destro (l'app lo ferma fuori dai campi); nella DOPO L'ANTEPRIMA, la pagina dopo una stampa FATTA: si guarda dopo
//   l'anteprima chiusa con Esc (lo stesso `afterprint`), mentre la STAMPA, che salva il PDF, è senza Playwright e non
//   legge la pagina;
// - nell'ESPORTA, i tre modi di colore e lo sfondo trasparente (li provano i motori, `e2e/esporta.e2e.ts`), i flowchart
//   delle altre funzioni, il PNG pixel per pixel (la misura, l'angolo e i pixel di un colore);
// - le scritture DENTRO cartelle già esistenti nelle radici (una cartella condivisa di Microsoft
//   che riceve un file risulta solo «modificata»);
// - una voce creata e cancellata durante il giro (la fotografia è prima e dopo);
// - tutto ciò che sta fuori dalle radici e dalla cartella di prova (per esempio %ProgramData%);
// - la cartella dell'identificatore nelle due cartelle temporanee: il rilevatore la cerca lì con lo stesso codice, ma
//   nessun giro ve la fa comparire;
// - una scrittura dell'app nella cartella temporanea dell'utente, trovata senza leggere l'ambiente e con un nome che non
//   dice di chi è: è fra le informazioni del log;
// - un utente diverso da quello che la lancia: guarda le radici di chi la esegue. Per un utente senza
//   diritti la si lancia come quell'utente (`runas`), con `--senza-build`;
// - Linux e macOS;
// - la finestra del file nativa per aprire e per «Salva con nome», e quella della scelta di una cartella:
//   Playwright non le comanda (la sola compilata qui è quella dell'esportazione, nella clausola ESECUZIONE, coi
//   messaggi di Windows; le altre usano lo stesso codice del guscio per scegliere, e le regole del nome stanno nei
//   test Rust). Le loro tracce su Windows sono state misurate a mano: il registro dell'utente riceve
//   gli ultimi file aperti o salvati e la vista delle cartelle (accettate e dichiarate nel README); su Linux quelle
//   del selettore di file GTK non sono misurate. Qui il file si dà come argomento;
// - nella ESECUZIONE, il watch e l'esecuzione animata: la WebView2 è Chromium come quello della prova nel browser,
//   che li prova coi tempi e col movimento ridotto emulato; sul prodotto non c'è nulla di diverso da guardare se non
//   la preferenza «riduci il movimento» letta da Windows, che la prova non cambia (è un'impostazione del sistema);
//   una lettura non valida, i punti di interruzione e un passo alla volta (li prova il browser);
// - nella ESECUZIONE, un eseguibile mutato a ogni corsa: dei suoi rilevatori due sono stati visti rossi su un
//   eseguibile mutato, una volta (l'output in maiuscolo, il CSV senza BOM); gli altri mai (F5 che non parte, la
//   finestra del sistema non compilata per un difetto dell'app, l'avviso dell'esportazione, i temporanei, le righe
//   del CSV in un altro ordine). Il confronto del CSV non ha un controllo positivo nello stesso giro: solo il file
//   che non c'è prima. L'esportazione sopra un file che esiste e un nome con lettere accentate: nessuna prova;
// - nel VETTORE, gli altri programmi pesanti della prova nei motori (il ciclo che non finisce e scrive, l'avvio con un
//   vettore inizializzato, le stringhe al limite): sul prodotto solo il vettore riempito, nelle due forme; il tempo con
//   un carico sulla macchina diverso da quello del momento (una corsa sola, con la macchina com'è); il tasto F5 arriva
//   via CDP, come nella ESECUZIONE. Il rilevatore del tempo è stato visto rosso una volta, su un eseguibile mutato
//   che mostra una colonna per elemento e disegna tutte le righe (risposta dopo 7905 ms, un fotogramma di 9814 ms);
//   con la sola colonna per elemento la finestra restava entro la soglia (la tabella disegna solo le righe in
//   vista), e il rosso era quello delle forme (nessuna riga sopra la tabella). Il rosso del campionatore spento,
//   mai; e mai la sola correzione delle righe in vista (tutte le righe disegnate, con le colonne col tetto). Il
//   programma finisce prima dei due secondi: la risposta «dopo 2 s» e quella «alla fine» misurano la pagina a corsa
//   finita, e la corsa la osserva il solo campionatore dei fotogrammi;
// - la riga d'esito pretende la riga verde di ogni clausola, nell'ordine dichiarato in `clausole`: una clausola nuova
//   che non entra in quell'elenco, o una che torna senza la sua riga, fa la riga d'esito rossa (vista una volta, con
//   la riga verde del VETTORE stampata fuori dal registro: «11 (…) invece di 12 (…)»);
// - la dimensione minima della finestra (960 × 600): la prova non ridimensiona la finestra nativa;
// - nella LIBRERIA, l'importazione stessa (la provano il browser e i test sotto happy-dom: sul prodotto non c'è nulla di
//   diverso), «Salva come libreria…» e «Da un altro file…» (vogliono le finestre del file native), la cartella delle
//   librerie scelta nelle Impostazioni;
// - nella RICARICA, Ctrl+R, Ctrl+F5 e Ctrl+Maiusc+R: il messaggio non porta Ctrl (arriva una R semplice), e i
//   tasti veri col primo piano non portano sempre il fuoco della tastiera nella WebView2. Misurati in una sola
//   sessione di misura (eseguibile col fermo d'impronta sha256 d41d77546aad8d2d…, la versione della
//   WebView2 non annotata) coi tasti veri col primo piano, a progetto NON modificato (la rete di
//   `beforeunload` non nasconde nulla): sull'eseguibile col fermo i tre tasti arrivano alla pagina con Ctrl,
//   fermati, e nessuna ricarica, in due corse della sessione; sull'eseguibile senza il fermo lo stesso gesto
//   ricarica ognuno dei tre. Quella misura non si ripete a ogni corsa; che l'app li fermi lo prova il browser
//   (`e2e/lavoro-al-sicuro.e2e.ts`);
// - le altre vie di ricarica o di navigazione: i tasti del browser di certe tastiere (Aggiorna, Indietro),
//   Alt+Freccia e il pulsante «indietro» del mouse (l'app ha una sola voce di cronologia), un file trascinato
//   sulla finestra (il guscio lascia a Tauri il trascinamento, col suo predefinito), lo spegnimento o la
//   disconnessione di Windows (nessun messaggio di chiusura alla finestra): nessuna è provata;
// - il menu del motore col tasto destro (con «Aggiorna»): un menu nativo non si legge da qui; che l'app lo
//   fermi fuori dai campi di testo lo prova il browser;
// - nella CHIUSURA, un eseguibile mutato a ogni corsa: dei nove rilevatori della clausola, quattro sono stati visti
//   rossi su un eseguibile mutato, una volta («Annulla» che chiude la finestra; «Salva» che chiude senza scrivere;
//   la chiusura senza domanda, col guscio che non fermava la chiusura; «Annulla» che non fa nulla, rossa «non
//   chiude la domanda»); gli altri cinque mai (la finestra che si chiude mentre chiede, «Non salvare» che non
//   chiude o che cambia il file, «Salva» che non chiude, le domande del motore). La clausola senza modifiche ha il
//   suo controllo positivo a ogni corsa; la PREMESSA dello schermo libero è stata vista rossa una volta, sotto una
//   finestra ingrandita sopra tutte;
// - la premessa dello schermo libero dopo l'avvio: una finestra aperta sopra l'app a prova in corso non è vista
//   (la premessa si legge a ogni avvio, non prima di ogni clausola), né una copertura fatta da più finestre
//   insieme, nessuna delle quali copre l'app per intero;
// - nella CHIUSURA, il rilevatore delle domande del motore non si accende se l'app smette di tacere la rete di
//   `beforeunload` dopo la sua domanda: nella WebView2 la finestra distrutta non porta quella domanda (misurato
//   neutralizzando il segno dell'app); vale solo se il guscio chiudesse in un altro modo;
// - nella CHIUSURA e nella RICARICA, del testo scritto in campi aperti (di un blocco, la scheda, le celle): qui
//   l'autore si cambia con la finestra Proprietà e si conferma; i campi aperti li prova il browser col guscio
//   simulato;
// - nella CHIUSURA, «Salva» rinunciato (vuole la finestra del file nativa: lo prova il browser col guscio
//   simulato) e «Salva» con la scrittura che fallisce (nessuno); la chiusura da Alt+F4 o dal menu della
//   finestra, che mandano lo stesso messaggio; una finestra del processo diversa da quella dell'app
//   (`finestra-vera.ps1` prende la prima finestra visibile del processo: oggi è una sola);
// - dopo il riavvio, delle preferenze tornano lingua, colori, condizioni e modo dei campi dei blocchi; non
//   la barra, il modo dei dati, la conferma prima di cancellare un dato, i limiti, la cartella degli esempi;
// - nel CASO, «Passo passo» sulla riga, le differenze sotto il caso e i comandi dall'esito (li prova il
//   browser col guscio simulato, `e2e/costruzione.e2e.ts` e `e2e/casi.e2e.ts`); il caso confrontato dalla riga di comando
//   sul file salvato (lo fa la prova nel browser); un eseguibile mutato: il controllo positivo è il caso coi soli dati,
//   non raggiunto nella stessa corsa;
// - nella COSTRUZIONE, il pannello e le celle (sul prodotto solo i modi predefiniti; gli altri due li prova
//   il browser), «Nuovo» e la numerazione da un progetto nuovo (si parte da un file con i metadati e la Fine);
//   il suo controllo positivo è una condizione sul file di partenza, non una prova che il confronto sappia
//   dire rosso (quella è nel browser).
//
// L'esito del build si legge dall'eseguibile (data e dimensione), non dal solo exit code. Gli exit
// code si leggono dal processo avviato (`await proc.exited`), mai attraverso una pipe.
//
// Dal pacchetto della release: `--pacchetto <cartella>` (per esempio `..\dist\<versione>`) prende la cartella che
// lo strumento del pacchetto ha composto, controlla che abbia le voci dell'elenco e `data` vuota, e la copia intera nella
// cartella di prova (che ha uno spazio nel nome): l'eseguibile provato è `AlgoDesign.exe` del pacchetto, coi file del
// pacchetto accanto (ammessi accanto all'eseguibile), e la riga del BUILD dice la sua impronta intera. Esclude
// `--senza-build`.
//
// `--senza-stampa`: senza le quattro clausole che vogliono i gesti dell'utente (CTRL+MAIUSC+P, DOPO L'ANTEPRIMA, STAMPA,
// TRACCE (stampa)). Serve a rifare i controlli dopo un rosso arrivato quando la stampa era già verde, o a provare il resto
// senza nessuno davanti al PC; della stampa resta il giudizio della pagina preparata. La riga d'esito dice quali clausole
// mancano: da sola non è la prova di una release.
//
// Due opzioni, per le prove con un utente senza diritti e con la chiavetta:
// - `--senza-build`: usa l'eseguibile già costruito (`shell\target\release`), senza Rust. La sua
//   impronta si stampa; il riferimento è l'impronta stampata dal giro che l'ha costruito (nel log di
//   quel giro), e il confronto si fa a occhio. La riga d'esito dice che il build è stato saltato;
// - `--radice <cartella>`: la cartella di prova si crea lì (per esempio sulla chiavetta) invece che in
//   `.collaudo\`. Ogni opzione si dà al più una volta, e il valore di `--radice` non comincia con `--`.
// In ogni caso la cartella di prova si cancella solo se contiene ciò che ci mettono la prova e l'app:
// al primo livello l'eseguibile e i file del pacchetto (file), `data` (una cartella), il file del progetto di prova, la
// tabella esportata, le due immagini esportate e il PDF stampato, e in
// `data` solo `preferenze.json`, `webview`, `esempi` e `librerie` (con soli file `.algo`, anche nelle sottocartelle dei gruppi).
// Altrimenti la prova si ferma
// con un rosso e non tocca nulla.

import { chromium, type Browser, type Page } from "@playwright/test";
import { createHash } from "node:crypto";
import { appendFileSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { basename, join, relative, resolve } from "node:path";
import { opzioniPredefinite } from "../core/disegno/impaginazione";
import { svgDelDisegno } from "../core/disegno/svg";
import { geometriaPredefinita } from "../core/disegno/tema";
import { apri as apriProgetto, salva as testoDel } from "../core/progetto/formato";
import { disegnoNelMotore } from "../e2e/disegno-nel-motore";
import { CARTA, righeNelLato } from "../e2e/stampa-pagina";
import { misuraDelPng } from "../ui/disegno/esporta";
import { doveSta } from "../ui/file";
import { fileDa, scelteIniziali } from "../ui/preferenze";
import { nomeNellaStampa } from "../ui/stampa/parti";
import { leggiPdf } from "./lettore-pdf";
import { conLaTemporanea, divisiPerNome } from "./cartella-temporanea";
import { percorsiEProfilo } from "./registrazioni-del-corpus";
import { A4, difettiDelPdf, scritteDiEdge, type FoglioAtteso } from "./pdf-stampato";
import { csvIngleseAtteso, csvItalianoAtteso } from "../core/esecuzione/atteso-del-riferimento";
import { costruisci as costruisciIlRiferimento, differenze, primaDifferenza, riferimentoDellaTappa2, riferimentoDellaTappa3 } from "../e2e/costruzione";
// La soglia della finestra che risponde: la stessa della prova nei motori.
import { SOGLIA_MS } from "../e2e/risposta";
import { vettoreRiempito } from "../e2e/vettore-riempito";
import { differenzeDallElenco, elencoDelPacchetto } from "./elenco-del-pacchetto";
import { finestraVera as finestraDelProcesso, type AzioneDellaFinestra } from "./finestra-vera";
import { misuraDelCanvas, rigaDellaMisura } from "./misura-del-canvas";
import { politicaDelProdotto } from "./politica";
import { direttiveSenzaSonda, provaLaSonda, sonde } from "./sonde-della-politica";
import { testoDelMessaggio } from "../i18n/codici";
import { fileDelleGuide } from "../ui/guida/guide";
import { ANCORE_DELL_APP, idDellAncora, senzaAncore } from "../ui/guida/guida";
import { tetti } from "../core/controllo/controllo";
import { partiDellaFine } from "../core/disegno/impaginazione";
import type { Generato } from "../core/genera/forma";
import { trova } from "../core/modifica/operazioni";
import { nomeDelBlocco } from "../ui/disegno/accessibile";
import { testiDelDisegno } from "../ui/disegno/testi";
import { codiceDi } from "../ui/genera/codice";
import { vociDelleMancanze } from "../ui/genera/mancanze";
import { dizionari, linguaDelSistema, nomiLingue, riempi, type Lingua } from "../i18n/lingue";

if (process.platform !== "win32") {
  console.error("prova-portabile: solo Windows");
  process.exit(2);
}

const radice = join(import.meta.dir, "..");
const identificatore = JSON.parse(readFileSync(join(radice, "shell", "tauri.conf.json"), "utf8")).identifier as string;
const portaDebug = 4352;
const cartellaLog = join(radice, ".collaudo");
mkdirSync(cartellaLog, { recursive: true });
const fileLog = join(cartellaLog, `prova-portabile-${new Date().toISOString().replace(/[:.]/g, "-")}.log`);
const argomenti = process.argv.slice(2);
const senzaBuild = argomenti.includes("--senza-build");
const senzaStampa = argomenti.includes("--senza-stampa");
const radiceProva = argomenti.includes("--radice") ? argomenti[argomenti.indexOf("--radice") + 1] : cartellaLog;
const pacchetto = argomenti.includes("--pacchetto") ? argomenti[argomenti.indexOf("--pacchetto") + 1] : undefined;
const conValore = ["--radice", "--pacchetto"];
const sconosciuti = argomenti.filter((a, i) => a !== "--senza-build" && a !== "--senza-stampa" && !conValore.includes(a) && !conValore.includes(argomenti[i - 1] ?? ""));
const ripetute = ["--senza-build", "--senza-stampa", ...conValore].filter((o) => argomenti.filter((a) => a === o).length > 1);
const valoreMancante = (o: string, v: string | undefined) => argomenti.includes(o) && (v === undefined || v.startsWith("--"));
if (valoreMancante("--radice", radiceProva) || valoreMancante("--pacchetto", pacchetto) || radiceProva === undefined || sconosciuti.length > 0 || ripetute.length > 0 || (senzaBuild && pacchetto !== undefined)) {
  console.error(
    `uso: prova-portabile [--senza-build | --pacchetto <cartella del pacchetto>] [--radice <cartella>] [--senza-stampa] (non riconosciuti: ${JSON.stringify(sconosciuti)}, ripetute: ${JSON.stringify(ripetute)}, --radice: ${JSON.stringify(radiceProva ?? null)}, --pacchetto: ${JSON.stringify(pacchetto ?? null)})`,
  );
  process.exit(2);
}
const cartellaProva = join(radiceProva, "prova portabile");
// Dal pacchetto la cartella di prova è la copia della cartella del pacchetto: l'eseguibile ha il suo nome, e accanto
// ci sono i file del pacchetto.
const nomeEseguibile = pacchetto === undefined ? "algodesign.exe" : "AlgoDesign.exe";
// Dal pacchetto, accanto all'eseguibile ci sono anche le sue cartelle (le figure delle guide), senza la barra finale.
const vociDelPacchetto = elencoDelPacchetto.filter((v) => v !== "data/");
const accantoAmmessi = pacchetto === undefined ? [nomeEseguibile] : vociDelPacchetto.map((v) => v.replace(/\/$/, ""));
const eseguibile = join(cartellaProva, nomeEseguibile);
const dati = join(cartellaProva, "data");
// Il progetto della clausola FILE, fuori da `data\`, e il suo contenuto di partenza (un file del corpus).
const nomeProgetto = "progetto di prova.algo";
const progettoFuori = join(cartellaProva, nomeProgetto);
// La tabella della clausola ESECUZIONE, accanto al progetto: il nome scritto nella finestra del sistema, senza `.csv`.
const nomeEsportata = "tabella esportata";
const nomeDellaSegnalazione = "segnalazione di prova";
// Le immagini della clausola ESPORTA (il nome scritto nella finestra del sistema, senza l'estensione) e il PDF della
// clausola STAMPA, accanto al progetto; tolti dopo la loro clausola (il PDF si conserva accanto al log).
const nomeDellImmagineEsportata = "flowchart esportato";
const pdfStampato = join(cartellaProva, "stampa di prova.pdf");
// Il progetto delle clausole ESPORTA e STAMPA: il riferimento della tappa 3 (quattro funzioni), lo stesso delle prove
// della stampa nei motori.
const testoDellaStampa = readFileSync(join(radice, "casi", "tappa-3", "riferimento-media-voti-funzioni.algo"), "utf8");
const testoDiPartenza = readFileSync(join(radice, "casi", "tappa-1", "riferimento-media-voti.algo"), "utf8");
/** Il progetto della clausola CODICE: una matrice, copiata col suo nome coi due cicli. */
const testoDellaMatrice = readFileSync(join(radice, "casi", "tipi", "copia-di-una-matrice.algo"), "utf8");
// La cartella temporanea dell'app: sua, nuova a ogni prova, accanto alla cartella di prova.
const temporaneaDellApp = join(radiceProva, "temporanea della prova portabile");
const ambienteDellApp = conLaTemporanea(process.env, temporaneaDellApp);
const radiciTracce: Record<string, string> = { APPDATA: process.env.APPDATA!, LOCALAPPDATA: process.env.LOCALAPPDATA!, "temporanea dell'app": temporaneaDellApp };
// Le cartelle temporanee dell'utente, dove scrivono tutti. `GetTempPath` usa `TMP` prima di `TEMP`: se sono due cartelle
// diverse, si guardano tutte e due.
const radiciDellUtente: Record<string, string> = { TEMP: process.env.TEMP! };
const tmp = process.env.TMP;
if (tmp !== undefined && resolve(tmp).toLowerCase() !== resolve(radiciDellUtente.TEMP!).toLowerCase()) radiciDellUtente.TMP = tmp;
const tutteLeRadici = { ...radiciTracce, ...radiciDellUtente };

function log(testo: string): void {
  appendFileSync(fileLog, testo.endsWith("\n") ? testo : `${testo}\n`);
}

function riga(testo: string): void {
  console.log(testo);
  log(testo);
}

class ClausolaRossa extends Error {}

function rosso(clausola: string, motivo: string): never {
  throw new ClausolaRossa(`${clausola}: ROSSA — ${motivo}`);
}

/** Le clausole della prova, nell'ordine in cui corrono, col nome che hanno nella riga d'esito: la riga d'esito è
 * verde solo se ciascuna ha stampato la sua riga verde, in quest'ordine (una clausola che tornasse senza rosso e
 * senza riga non passa). */
const clausole: [string, string][] = [
  ["BUILD", "build"],
  ["FINESTRA", "finestra"],
  ["LINGUA", "lingua"],
  ["PREFERENZE", "preferenze"],
  ["GUIDA", "guida dal menu «Aiuto», con F1 e «Per cominciare»"],
  ["DIMENSIONE", "tutta l'interfaccia al 125% con Ctrl +, ricordata, e al 100% con Ctrl 0"],
  ["FILE", "file"],
  ["LIBRERIA", "libreria aggiunta"],
  ["COSTRUZIONE", "costruzione"],
  ["CASO", "caso d'uso"],
  ["FUNZIONI", "costruzione con le funzioni"],
  ["ESECUZIONE", "esecuzione"],
  ["SICUREZZA", "politica di sicurezza dei contenuti"],
  ["SEGNALAZIONE", "file per una segnalazione"],
  ["REGISTRAZIONE", "registrazione delle esecuzioni"],
  ["CODICE", "codice generato"],
  ["ACCADEMICO", "«Accademico» dal menu dei linguaggi"],
  ["VETTORE", "vettore di 1000 elementi"],
  ["RICORSIONE", "ricorsione al tetto"],
  ["CHIUSURA", "chiusura"],
  ["RICARICA", "ricarica"],
  ["ESPORTA", "flowchart esportato in SVG e PNG"],
  ["CTRL+MAIUSC+P", "Ctrl+Maiusc+P vero: la stampa dell'app, non quella del motore"],
  ["DOPO L'ANTEPRIMA", "la pagina stampata tolta dopo l'anteprima del motore"],
  ["STAMPA", "stampa in PDF dall'anteprima, senza Playwright collegato"],
  ["TRACCE (stampa)", "registro intorno alla stampa"],
  ["TRACCE (portabile)", "tracce"],
  ["TRACCE (controllo positivo)", "controllo positivo delle tracce"],
  ["REGISTRO (controllo positivo)", "controllo positivo del registro"],
];
/** Le clausole che vogliono i gesti dell'utente: `--senza-stampa` le salta. */
const coiGesti = ["CTRL+MAIUSC+P", "DOPO L'ANTEPRIMA", "STAMPA", "TRACCE (stampa)"];
const daEseguire = clausole.filter(([c]) => !senzaStampa || !coiGesti.includes(c));
/** Le clausole che hanno stampato la riga verde, nell'ordine. */
const verdi: string[] = [];

function verde(clausola: string, dettaglio: string): void {
  riga(`${clausola}: VERDE | ${dettaglio}`);
  verdi.push(clausola);
}

/** Un testo nel messaggio di un rosso: fra virgolette, coi caratteri che non si vedono (il BOM, gli spazi diversi
 * dallo spazio, i caratteri di formato) scritti in forma di fuga, come quelli di controllo che `JSON.stringify` scrive
 * già così; altrimenti due righe diverse possono uscire identiche a occhio. */
function visibile(testo: string | undefined): string {
  return JSON.stringify(testo ?? null).replace(/[\p{Cf}\p{Z}]/gu, (c) => (c === " " ? c : `\\u${c.codePointAt(0)!.toString(16).padStart(4, "0")}`));
}

async function esegui(cmd: string[]): Promise<number> {
  log(`$ ${cmd.join(" ")}`);
  const proc = Bun.spawn({ cmd, cwd: radice, stdout: "pipe", stderr: "pipe" });
  const [out, err, codice] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
  log(out + err);
  log(`(exit ${codice})`);
  return codice;
}

/** I file del profilo della WebView possono restare bloccati per qualche istante dopo la chiusura. */
async function cancella(percorso: string): Promise<void> {
  for (let i = 0; ; i++) {
    try {
      rmSync(percorso, { recursive: true, force: true });
      return;
    } catch (e) {
      if (i === 20) throw e;
      await Bun.sleep(250);
    }
  }
}

async function portaLibera(): Promise<boolean> {
  try {
    const prova = Bun.listen({ hostname: "127.0.0.1", port: portaDebug, socket: { data() {} } });
    prova.stop(true);
    return true;
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------------------------------- tracce

type Fotografia = Record<string, Set<string>>;

function fotografa(): Fotografia {
  return Object.fromEntries(Object.entries(tutteLeRadici).map(([nome, cartella]) => [nome, new Set(readdirSync(cartella))]));
}

function cartelleIdentificatore(): string[] {
  return Object.values(tutteLeRadici).flatMap((cartella) =>
    readdirSync(cartella)
      .filter((voce) => voce.toLowerCase().includes(identificatore.toLowerCase()))
      .map((voce) => join(cartella, voce)),
  );
}

/** `altrui`: le voci nate nelle cartelle temporanee dell'utente senza l'identificatore, di altri programmi (informazione). */
type Tracce = { conIdentificatore: string[]; nuove: string[]; modificate: string[]; altrui: string[] };

/** I due rilevatori, rispetto alla fotografia e alla soglia prese al marcatore d'inizio del giro. */
function rileva(prima: Fotografia, soglia: Date): Tracce {
  const nuove: string[] = [];
  const modificate: string[] = [];
  for (const [nome, cartella] of Object.entries(radiciTracce)) {
    for (const voce of readdirSync(cartella)) {
      const pieno = join(cartella, voce);
      if (!prima[nome]!.has(voce)) nuove.push(pieno);
      else {
        try {
          if (statSync(pieno).mtimeMs >= soglia.getTime()) modificate.push(pieno);
        } catch {
          // Sparita fra l'elenco e la lettura: un altro processo, non conta.
        }
      }
    }
  }
  const nate = Object.entries(radiciDellUtente).flatMap(([nome, cartella]) => readdirSync(cartella).filter((v) => !prima[nome]!.has(v)).map((v) => join(cartella, v)));
  const { suoi, altrui } = divisiPerNome(nate, identificatore);
  return { conIdentificatore: cartelleIdentificatore(), nuove: [...nuove, ...suoi], modificate, altrui };
}

/** Una voce nuova per il messaggio rosso: dimensione e ora. */
function descriviVoceNuova(percorso: string): string {
  try {
    const st = statSync(percorso);
    const tipo = st.isDirectory() ? "cartella" : `${st.size} byte`;
    return `${percorso} (${tipo}, ${st.mtime.toISOString()})`;
  } catch {
    return `${percorso} (sparita prima della lettura)`;
  }
}

function descriviTracce(t: Tracce): void {
  riga(`  rilevatore identificatore: ${t.conIdentificatore.length} ${JSON.stringify(t.conIdentificatore)}`);
  riga(`  rilevatore voci nuove: ${t.nuove.length} ${JSON.stringify(t.nuove)}`);
  riga(`  nate nella cartella temporanea dell'utente, di altri programmi (informazione): ${t.altrui.length} ${JSON.stringify(t.altrui)}`);
  riga(`  voci modificate senza l'identificatore (informazione): ${t.modificate.length} ${JSON.stringify(t.modificate)}`);
}

function contaFile(cartella: string): { file: number; byte: number } {
  let file = 0;
  let byte = 0;
  for (const voce of readdirSync(cartella, { withFileTypes: true, recursive: true })) {
    if (!voce.isFile()) continue;
    file++;
    try {
      byte += statSync(join(voce.parentPath, voce.name)).size;
    } catch {
      // Un file che sparisce mentre si conta.
    }
  }
  return { file, byte };
}

/** Le cartelle dell'identificatore si guardano (descritte nel log) e poi si cancellano: nient'altro. */
async function guardaECancella(): Promise<string[]> {
  const trovate = cartelleIdentificatore();
  for (const cartella of trovate) {
    const { file, byte } = contaFile(cartella);
    riga(`  guardata ${cartella}: ${file} file, ${byte} byte, primo livello ${JSON.stringify(readdirSync(cartella))}`);
    await cancella(cartella);
  }
  return trovate;
}

// ----------------------------------------------------------------------------------------- registro

// Il registro dell'utente si guarda solo intorno all'avvio della STAMPA (tre fotografie da un profilo nuovo della
// WebView: prima dell'avvio, ad app aperta, dopo la stampa) e nei due intervalli a vuoto che seguono, col rumore.
// Nei messaggi la chiave e il nome del valore, mai il dato; l'export (che ha dati personali) si cancella appena letto.
// La chiave della sonda: sotto `Software`, col nome dell'identificatore (non è di nessun altro).
const chiaveSonda = `HKCU\\Software\\${identificatore}.sonda`;
const chiaveSondaNellExport = `HKEY_CURRENT_USER\\Software\\${identificatore}.sonda`;
// I cambiamenti che fanno Windows e il runtime WebView2 per qualunque programma con una finestra, non l'app (misurati su
// altre app con Tauri 2.12.1, e gli stessi di Explorer con un programma di Windows copiato e lanciato allo stesso modo):
// la chiave di EdgeUpdate è del «Microsoft Edge WebView2 Runtime», che ne aggiorna `lastrun` a ogni avvio e alza `dr`
// al primo uso del giorno; MuiCache e UserAssist al primo avvio da un percorso nuovo; la ricerca di Windows annota il
// profilo della WebView. Ammessi per nome esatto, col percorso dell'eseguibile di prova. Nell'export i nomi dei valori
// raddoppiano la barra rovescia, e UserAssist li scrive in ROT13.
const nellExport = (testo: string) => testo.replaceAll("\\", "\\\\");
const rot13 = (testo: string) => testo.replace(/[a-z]/gi, (c) => String.fromCharCode(((c.toLowerCase().charCodeAt(0) - 97 + 13) % 26) + (c <= "Z" ? 65 : 97)));
const diWindows = new Set([
  `HKEY_CURRENT_USER\\Software\\Microsoft\\EdgeUpdate\\ClientState\\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5} :: "lastrun"`,
  `HKEY_CURRENT_USER\\Software\\Microsoft\\EdgeUpdate\\ClientState\\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5} :: "dr"`,
  `HKEY_CURRENT_USER\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\Shell\\MuiCache :: "${nellExport(eseguibile)}.FriendlyAppName"`,
  `HKEY_CURRENT_USER\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\Shell\\MuiCache :: "${nellExport(eseguibile)}.ApplicationCompany"`,
  `HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\UserAssist\\{CEBFF5CD-ACE2-4F4F-9178-9926F41749EA}\\Count :: "${nellExport(rot13(eseguibile))}"`,
  `HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Search\\JumplistData :: "MSEdgeWebView.EBWebView.Default"`,
]);
// Le liste dei file e delle cartelle usati di recente e la misura della finestra, che la «Salva con nome» del PDF
// aggiorna per qualunque programma, e i passaggi fra le finestre e il conto d'uso dei programmi, che Windows annota ai
// gesti dell'utente (la stampa si fa coi suoi gesti). Ammesse per chiave: i nomi dei valori sono numeri che ruotano, o
// sono i programmi a cui l'utente passa.
const listeDeiRecenti = "HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\ComDlg32";
const diWindowsPerChiave = new Set([
  `${listeDeiRecenti}\\LastVisitedPidlMRU`,
  `${listeDeiRecenti}\\CIDSizeMRU`,
  `${listeDeiRecenti}\\OpenSavePidlMRU\\pdf`,
  `${listeDeiRecenti}\\OpenSavePidlMRU\\*`,
  "HKEY_CURRENT_USER\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\Shell\\BagMRU",
  "HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\FeatureUsage\\AppSwitched",
  "HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\UserAssist\\{CEBFF5CD-ACE2-4F4F-9178-9926F41749EA}\\Count",
]);
// La vista delle cartelle che la finestra del sistema tocca, per ramo: una sotto-chiave per ogni cartella del percorso.
const sottoChiaviDiWindows = ["HKEY_CURRENT_USER\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\Shell\\BagMRU\\"];
// La data d'uso che Windows annota per le app di sistema installate come pacchetto: un programma che non è un pacchetto,
// come l'app, lì non scrive. Rumore di Windows più raro degli intervalli a vuoto.
const appDiSistema = /^HKEY_CURRENT_USER\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\CurrentVersion\\AppModel\\SystemAppData\\[^\\]+\\HAM\\AUI\\/;
// L'appunto che la shell di Windows tiene per ogni finestra aperta, col suo identificativo: aggiunto quando la finestra
// dell'app si apre e tolto quando si chiude (misurato: aggiunto fra la prima e la seconda fotografia, tolto fra la
// seconda e la terza; fra la prima e l'ultima non si vede). Ammesso solo in questa forma, come chiave aggiunta o tolta.
const vistaDellaFinestra = /^HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\SessionInfo\\\d+\\ApplicationViewManagement\\W32:[0-9A-F]{16} :: <chiave (aggiunta|tolta)>$/;
// Il rumore che cambia più di rado dei due intervalli a vuoto: OneDrive annota il suo ultimo aggiornamento ogni 2–4
// minuti, con l'app chiusa. Il Sensore di memoria di Windows gira a orari suoi e annota l'ultimo avvio, l'ultimo errore e lo spazio del giorno, un
// valore col nome della data (visto due volte: l'ha preso nell'intervallo della stampa, e spariva al rilancio).
// Il motore degli script di Windows conta il proprio uso per nome del processo (nella stessa chiave powerpnt.exe e
// wmiprvse.exe), e quello di msedgewebview2.exe lo può muovere chiunque usi quel runtime: la ricerca di Windows ne tiene
// aperto uno (il genitore è SearchHost). NON è ammesso: visto cambiare una volta intorno alla stampa, poi misurato fermo
// per 55 minuti con l'app aperta una ventina di volte e la stampa intera (un campione ogni 15 s); se cambia, il rosso lo
// dice e si guarda la ricerca di Windows.
const sensoreDiMemoria = "HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\StorageSense\\Parameters\\StoragePolicy";
const usoDegliScript = `HKEY_CURRENT_USER\\Software\\Microsoft\\Windows Script\\Settings\\Telemetry\\msedgewebview2.exe :: "JScript9LegacySetScriptStateStarted"`;
// L'account Microsoft di Windows rinnova ogni tanto il suo biglietto e il cookie d'accesso (il servizio di identità, non
// l'app né il runtime WebView2): visti cambiare una volta nell'intervallo della stampa, poi fermi per 18 minuti con l'app
// aperta, un progetto stampato in PDF coi gesti dell'utente compreso (un campione al minuto). Ammessi questi nomi.
const identitaDiWindows = [
  `HKEY_CURRENT_USER\\Software\\Microsoft\\AuthCookies\\Live\\Default\\DIDC :: "Data"`,
  `HKEY_CURRENT_USER\\Software\\Microsoft\\IdentityCRL\\Immersive\\production\\Property :: "001880185B9F59D2"`,
  `HKEY_CURRENT_USER\\Software\\Microsoft\\IdentityCRL\\Immersive\\production\\Token\\{67082621-8D18-4333-9C64-10DE93676363} :: "DeviceTicket"`,
];
const rumoreLento = new Set([
  `HKEY_CURRENT_USER\\Software\\Microsoft\\OneDrive\\Accounts :: "LastUpdate"`,
  `${sensoreDiMemoria} :: "StoragePoliciesLastFailure"`,
  `${sensoreDiMemoria} :: "StoragePoliciesLastTrigger"`,
  ...identitaDiWindows,
]);
const spazioDelGiorno = new RegExp(`^${sensoreDiMemoria.replace(/\\/g, "\\\\")}\\\\SpaceHistory :: "\\d{8}"$`);
// La firma delle impostazioni del profilo «Default» del runtime WebView2, una chiave che condividono tutti i suoi host:
// la riscrive l'avvio con un profilo nuovo (`schedule_to_flush_to_disk`, `extensions.settings` tolta) e la stampa in PDF
// (`extensions.settings` di nuovo, col visore PDF del motore e un'altra estensione interna). L'app non la evita (un
// altro nome di profilo la sposterebbe soltanto). Ammessi questi nomi: un altro valore della stessa chiave resta rosso.
const macDelProfilo = "HKEY_CURRENT_USER\\Software\\Microsoft\\EdgeWebView\\PreferenceMACs\\Default";
const dellaStampa = new Set([
  `${macDelProfilo} :: "schedule_to_flush_to_disk"`,
  `${macDelProfilo}\\extensions.settings :: <chiave aggiunta>`,
  `${macDelProfilo}\\extensions.settings :: <chiave tolta>`,
  `${macDelProfilo}\\extensions.settings :: "mhjfbmdgcfjbbpaeojofohoefgiehjai"`,
  `${macDelProfilo}\\extensions.settings :: "dgiklkfkllikcanfonkcabmbdfmgleag"`,
]);
// La PowerShell che la prova lancia per compilare la finestra del sistema e per l'avviso all'utente: Windows ne annota
// l'avvio nella ricerca. L'app non avvia PowerShell.
const dellaProva = new Set([`HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Search\\JumplistData :: "${nellExport("{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe")}"`]);
// Altri programmi che scrivono nel registro dell'utente a orari loro: l'aiutante degli aggiornamenti di Office
// (`sdxhelper`, le configurazioni delle prove di Word, Excel e PowerPoint, e la telemetria di Office) e il servizio dei
// contenuti in evidenza di Windows (`IrisService`, le immagini della schermata di blocco). Visti cambiare insieme una
// volta nell'intervallo della stampa, con Office e il browser chiusi: l'app non scrive in
// nessuna delle due chiavi. Ammessi per chiave, sotto questi due rami soltanto.
const altriProgrammi = ["HKEY_CURRENT_USER\\Software\\Microsoft\\Office\\", "HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\IrisService"];
/** Un cambiamento del registro scritto da Windows per qualunque programma, dal runtime WebView2 con la stampa, dalla
 * prova o da un altro processo noto, non dall'app. */
const ammesso = (c: string) => {
  const chiave = c.slice(0, c.indexOf(" :: "));
  return (
    diWindows.has(c) ||
    rumoreLento.has(c) ||
    spazioDelGiorno.test(c) ||
    dellaStampa.has(c) ||
    dellaProva.has(c) ||
    vistaDellaFinestra.test(c) ||
    diWindowsPerChiave.has(chiave) ||
    sottoChiaviDiWindows.some((s) => chiave.startsWith(s)) ||
    altriProgrammi.some((s) => chiave === s || chiave.startsWith(s.endsWith("\\") ? s : `${s}\\`)) ||
    appDiSistema.test(chiave)
  );
};
/** Il filtro che decide il giro e la sonda: i cambiamenti fuori dal rumore, ammessi o no. */
function giudica(cambiati: Iterable<string>, rumore: Set<string>): { ammessi: string[]; fuori: string[] } {
  const fuoriDalRumore = [...cambiati].filter((c) => !rumore.has(c));
  return { ammessi: fuoriDalRumore.filter(ammesso), fuori: fuoriDalRumore.filter((c) => !ammesso(c)) };
}

type Registro = Map<string, Map<string, string>>;

type LettoDallExport = { registro: Registro; intestazioni: number; nonLette: string[]; suPiuRighe: number };

/** L'export di `reg` (testo già decodificato): chiave → (nome del valore → dato). Un dato esadecimale continua sulle
 * righe dopo finché la riga finisce con la barra rovescia; un dato di testo continua, con gli a capo, finché l'apice che
 * lo chiude. Ogni riga che non è l'intestazione del file, un'intestazione di chiave, un valore o una sua
 * continuazione finisce in `nonLette`, col suo numero e la sua lunghezza. */
function leggiExport(testo: string): LettoDallExport {
  const righe = testo.split(/\r?\n/);
  const registro: Registro = new Map();
  const valore = /^(@|"(?:[^"\\]|\\.)*")=(.*)$/s;
  const testoChiuso = /^"(?:[^"\\]|\\.)*"$/s;
  const nonLette: string[] = [];
  let intestazioni = 0;
  let suPiuRighe = 0;
  let corrente: Map<string, string> | undefined;
  for (let i = righe[0] === "Windows Registry Editor Version 5.00" ? 1 : 0; i < righe.length; i++) {
    const r = righe[i]!;
    if (r === "") continue;
    if (r.startsWith("[") && r.endsWith("]")) {
      intestazioni++;
      corrente = new Map();
      registro.set(r.slice(1, -1), corrente);
      continue;
    }
    const m = corrente ? r.match(valore) : null;
    if (!corrente || !m) {
      // Il numero della riga e la sua lunghezza, mai il testo: può essere un dato.
      nonLette.push(`${i + 1}: ${r.length} caratteri`);
      continue;
    }
    let dato = m[2]!;
    const da = i;
    if (dato.startsWith('"')) {
      while (!testoChiuso.test(dato) && i + 1 < righe.length) dato += `\n${righe[++i]}`;
      if (!testoChiuso.test(dato)) nonLette.push(`${da + 1}: testo senza l'apice che lo chiude`);
    } else {
      while (dato.endsWith("\\") && i + 1 < righe.length) dato = dato.slice(0, -1) + righe[++i]!.trim();
    }
    if (i > da) suPiuRighe++;
    corrente.set(m[1]!, dato);
  }
  return { registro, intestazioni, nonLette, suPiuRighe };
}

// Le chiavi del registro dell'utente sono decine di migliaia: un export che ne porta meno di così è tronco o letto male,
// non un registro piccolo.
const minimoChiavi = 10_000;
const fileRegistro = join(cartellaLog, "registro-utente.reg");
/** Il testo dell'ultimo export, per il controllo positivo della lettura (`sondaDelRegistro`). */
let ultimoExport = "";

/** Il registro dell'utente, dall'export di `reg` in UTF-16: ogni riga letta, le chiavi tante quante le intestazioni. */
async function fotografaRegistro(): Promise<Registro> {
  let testo: string;
  try {
    const codice = await esegui(["reg", "export", "HKCU", fileRegistro, "/y"]);
    if (codice !== 0 || !existsSync(fileRegistro)) rosso("REGISTRO", `reg export HKCU: exit ${codice}`);
    testo = new TextDecoder("utf-16le").decode(readFileSync(fileRegistro));
  } finally {
    rmSync(fileRegistro, { force: true });
  }
  const letto = leggiExport(testo);
  if (letto.nonLette.length > 0 || letto.registro.size !== letto.intestazioni || letto.registro.size < minimoChiavi)
    rosso(
      "REGISTRO",
      `export letto male: ${letto.nonLette.length} righe non lette (${letto.nonLette.slice(0, 3).join(" · ")}), ${letto.registro.size} chiavi per ${letto.intestazioni} intestazioni, minimo ${minimoChiavi}`,
    );
  ultimoExport = testo;
  return letto.registro;
}

/** I cambiamenti fra due fotografie del registro, come «chiave :: nome del valore» (o la chiave aggiunta o tolta). */
function cambiamenti(a: Registro, b: Registro): Set<string> {
  const fuori = new Set<string>();
  for (const chiave of new Set([...a.keys(), ...b.keys()])) {
    const va = a.get(chiave);
    const vb = b.get(chiave);
    if (!va) fuori.add(`${chiave} :: <chiave aggiunta>`);
    else if (!vb) fuori.add(`${chiave} :: <chiave tolta>`);
    else for (const nome of new Set([...va.keys(), ...vb.keys()])) if (va.get(nome) !== vb.get(nome)) fuori.add(`${chiave} :: ${nome}`);
  }
  return fuori;
}

const elenco = (voci: Iterable<string>) => JSON.stringify([...voci].sort());

// ------------------------------------------------------------------------------------------ finestra

type Avvio = { proc: Bun.Subprocess; browser?: Browser; pagina?: Page };

/** L'app in esecuzione, da chiudere anche se la prova si ferma a metà. */
let aperta: Avvio | undefined;

async function avvia(argomenti: string[] = []): Promise<{ proc: Bun.Subprocess; browser: Browser; pagina: Page }> {
  if (!(await portaLibera())) rosso("PROVA", `la porta ${portaDebug} è occupata prima dell'avvio`);
  const proc = Bun.spawn([eseguibile, ...argomenti], {
    cwd: cartellaProva,
    env: { ...ambienteDellApp, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${portaDebug}` },
    stdout: "ignore",
    stderr: "ignore",
  });
  aperta = { proc };
  log(`avviato ${eseguibile}, PID ${proc.pid}`);
  let browser: Browser | undefined;
  for (let i = 0; i < 80 && !browser; i++) {
    try {
      browser = await chromium.connectOverCDP(`http://127.0.0.1:${portaDebug}`);
    } catch {
      await Bun.sleep(250);
    }
  }
  if (!browser) rosso("PROVA", `nessuna risposta sulla porta ${portaDebug} (PID ${proc.pid})`);
  aperta.browser = browser;
  let pagina: Page | undefined;
  for (let i = 0; i < 80 && !pagina; i++) {
    pagina = browser.contexts()[0]?.pages()[0];
    if (!pagina) await Bun.sleep(250);
  }
  if (!pagina) rosso("PROVA", "collegati, ma nessuna pagina");
  // Appena collegati la pagina può essere ancora `about:blank`: si aspetta la barra, cioè il suo primo
  // pulsante (quale lingua lo dice il nome del comando delle Impostazioni, dopo).
  await pagina.getByRole("banner").getByRole("button").first().waitFor({ timeout: 15_000 });
  // La premessa: la finestra dell'app si vede. Coperta per intero, la WebView2 sospende il disegno e le clausole
  // uscirebbero rosse accusando il codice.
  const schermo = await finestraVera(proc.pid, "coperta");
  if (schermo !== "libera") rosso("PREMESSA", `schermo coperto, la finestra dell'app non si vede (${schermo}): liberare lo schermo e rilanciare`);
  return { proc, browser, pagina };
}

/** Chiusura per PID dell'albero avviato (con i processi di WebView2), mai per nome. */
async function chiudi(a: Avvio): Promise<void> {
  await a.browser?.close().catch(() => {});
  const codice = await esegui(["taskkill", "/PID", String(a.proc.pid), "/T", "/F"]);
  await a.proc.exited;
  for (let i = 0; i < 40 && !(await portaLibera()); i++) await Bun.sleep(250);
  if (!(await portaLibera())) rosso("PROVA", `dopo la chiusura del PID ${a.proc.pid} (taskkill exit ${codice}) la porta ${portaDebug} è ancora occupata`);
  // Solo adesso l'app è chiusa: se la porta restava occupata, la pulizia finale riprova.
  aperta = undefined;
}

/** L'app si chiude da sola entro `ms`: allora il browser si scollega e la porta torna libera. */
async function uscita(a: Avvio, ms: number): Promise<boolean> {
  const uscita = await Promise.race([a.proc.exited.then(() => true), Bun.sleep(ms).then(() => false)]);
  if (!uscita) return false;
  await a.browser?.close().catch(() => {});
  for (let i = 0; i < 40 && !(await portaLibera()); i++) await Bun.sleep(250);
  if (!(await portaLibera())) rosso("PROVA", `il PID ${a.proc.pid} è uscito ma la porta ${portaDebug} è ancora occupata`);
  aperta = undefined;
  return true;
}

/** La finestra vera del processo (`finestra-vera.ts`): il messaggio di un tasto o quello di chiusura, lo stato della
 * finestra, il nome nella finestra del sistema per salvare. L'esito è la prima riga (dopo «salvato» c'è il nome
 * proposto: `righeDellaFinestraVera`); ogni guasto dello strumento è un «NON inviato». */
async function finestraVera(pid: number, azione: AzioneDellaFinestra, argomento?: string): Promise<string> {
  const { esito, righe } = await finestraDelProcesso(pid, azione, argomento, { log });
  righeDellaFinestraVera = righe;
  return esito;
}

/** Le righe stampate dall'ultima chiamata dello strumento della finestra vera. */
let righeDellaFinestraVera: string[] = [];

/** Il messaggio di chiusura alla finestra; se non parte, la clausola è rossa (il guasto è dello strumento). */
async function chiudiLaFinestraVera(pid: number): Promise<void> {
  const spedita = await finestraVera(pid, "chiudi");
  if (spedita !== "chiusura spedita") rosso("CHIUSURA", `messaggio di chiusura non spedito: ${spedita}`);
}

/** Il messaggio di un tasto alla finestra d'input di WebView2; se non parte, la clausola è rossa (un gesto non
 * eseguito non è mai un verde). */
async function tastoVero(pid: number, tasto: "f5" | "f1" | "z", clausola: string): Promise<void> {
  const esito = await finestraVera(pid, "tasto", tasto);
  if (esito !== "inviato") rosso(clausola, `il tasto «${tasto}» non è stato mandato alla finestra: ${esito}`);
}

/** La finestra Proprietà, dal menu «Progetto» della barra: il menu si apre, si aspetta il fuoco dentro (Ark ce lo
 * mette un fotogramma dopo), poi la voce. */
async function apriProprieta(pagina: Page, lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  await pagina.getByRole("banner").getByRole("button", { name: testi.menuProgetto, exact: true }).click();
  await pagina.waitForFunction(() => document.activeElement?.closest('[role="menu"]') != null, undefined, { polling: "raf", timeout: 10_000 });
  await pagina.getByRole("menu", { name: testi.menuProgetto, exact: true }).getByRole("menuitem", { name: testi.progetto, exact: true }).click();
}

/** Cambia l'autore dalla finestra Proprietà: il progetto è modificato. */
async function cambiaAutore(pagina: Page, lingua: Lingua, autore: string): Promise<void> {
  const testi = dizionari[lingua];
  await apriProprieta(pagina, lingua);
  const finestra = pagina.getByRole("dialog", { name: testi.progettoTitolo, exact: true });
  await finestra.getByLabel(testi.progettoAutore, { exact: true }).fill(autore);
  await finestra.getByRole("button", { name: testi.progettoConferma, exact: true }).click();
  await finestra.waitFor({ state: "hidden" });
}

/** Il comando delle Impostazioni nella barra, col nome in una lingua: c'è solo in quella mostrata. */
const comandoImpostazioni = (pagina: Page, lingua: Lingua) => pagina.getByRole("banner").getByRole("button", { name: dizionari[lingua].impostazioni, exact: true });

async function linguaMostrata(pagina: Page): Promise<{ lingua: Lingua; lang: string }> {
  for (const lingua of Object.keys(dizionari) as Lingua[]) {
    if ((await comandoImpostazioni(pagina, lingua).count()) === 1) {
      return { lingua, lang: await pagina.evaluate(() => document.documentElement.lang) };
    }
  }
  rosso("PROVA", "il comando delle Impostazioni non è in alcuna lingua nota");
}

async function attendiLingua(pagina: Page, lingua: Lingua, clausola: string): Promise<void> {
  try {
    await comandoImpostazioni(pagina, lingua).waitFor({ timeout: 10_000 });
  } catch {
    rosso(clausola, `atteso il comando delle Impostazioni in «${lingua}», mostrato in «${(await linguaMostrata(pagina)).lingua}»`);
  }
  const lang = await pagina.evaluate(() => document.documentElement.lang);
  if (lang !== lingua) rosso(clausola, `<html lang> vale «${lang}» invece di «${lingua}»`);
}

/** Aspetta che il file delle preferenze contenga quei campi con quei valori (un elenco, uguale elemento per elemento). */
async function attendiFile(percorso: string, attesi: Record<string, string | readonly string[]>, clausola: string): Promise<void> {
  let letto: unknown = null;
  for (let i = 0; i < 40; i++) {
    try {
      letto = JSON.parse(readFileSync(percorso, "utf8"));
      if (Object.entries(attesi).every(([k, v]) => JSON.stringify((letto as Record<string, unknown>)[k]) === JSON.stringify(v))) return;
    } catch {
      // Non ancora scritto.
    }
    await Bun.sleep(250);
  }
  rosso(clausola, `${percorso} non contiene ${JSON.stringify(attesi)}: ${JSON.stringify(letto)}`);
}

/** Le Impostazioni aperte dalla barra (nella lingua mostrata), le scelte fatte, «Conferma». */
async function nelleImpostazioni(pagina: Page, lingua: Lingua, scelte: (finestra: ReturnType<Page["getByRole"]>) => Promise<void>): Promise<void> {
  await comandoImpostazioni(pagina, lingua).click();
  const finestra = pagina.getByRole("dialog", { name: dizionari[lingua].impostazioniTitolo, exact: true });
  await finestra.waitFor();
  await scelte(finestra);
  await finestra.getByRole("button", { name: dizionari[lingua].progettoConferma, exact: true }).click();
  await finestra.waitFor({ state: "hidden" });
}

/** Primo avvio senza preferenza: lingua del sistema; poi il passaggio all'altra lingua, nelle Impostazioni. */
async function primoAvvioECambio(clausola: string): Promise<{ iniziale: Lingua; opposta: Lingua; a: Avvio }> {
  const a = await avvia();
  const sistema = await a.pagina.evaluate(() => navigator.language);
  const iniziale = linguaDelSistema(sistema);
  const opposta: Lingua = iniziale === "it" ? "en" : "it";
  riga(`  indirizzo dell'interfaccia: ${a.pagina.url()} · navigator.language «${sistema}» → lingua iniziale «${iniziale}»`);
  await attendiLingua(a.pagina, iniziale, clausola);
  await nelleImpostazioni(a.pagina, iniziale, (f) => f.getByRole("radio", { name: nomiLingue[opposta], exact: true }).check());
  await attendiLingua(a.pagina, opposta, clausola);
  return { iniziale, opposta, a };
}

/** La finestra ingrandita: occupa l'area di lavoro dello schermo (a meno della cornice). */
async function ingrandita(pagina: Page): Promise<string> {
  const m = await pagina.evaluate(() => ({ larga: outerWidth, alta: outerHeight, schermoL: screen.availWidth, schermoA: screen.availHeight }));
  const descritta = `finestra ${m.larga} × ${m.alta}, area di lavoro ${m.schermoL} × ${m.schermoA}`;
  // Controllo positivo nel numero: la finestra non ingrandita è di 1024 × 720 (più la cornice), molto meno.
  if (m.schermoL - m.larga > 32 || m.schermoA - m.alta > 32) rosso("FINESTRA", `non ingrandita: ${descritta}`);
  return descritta;
}

function marcatore(giro: string): { soglia: Date; prima: Fotografia } {
  const prima = fotografa();
  const soglia = new Date();
  log(`=== INIZIO GIRO ${giro} ${soglia.toISOString()} ===`);
  return { soglia, prima };
}

// ---------------------------------------------------------------------------------------------- giri

/** Ciò che nella cartella di prova non ci hanno messo la prova e l'app: se è vuoto, la si può cancellare. */
function estraneeAllaProva(): string[] {
  if (!existsSync(cartellaProva)) return [];
  // L'eseguibile e i file del pacchetto, di una prova fatta in un modo o nell'altro (Windows non bada alle maiuscole).
  const dellaProva = new Set(["algodesign.exe", ...vociDelPacchetto.map((v) => v.replace(/\/$/, "").toLowerCase())]);
  const cartelleDelPacchetto = new Set(vociDelPacchetto.filter((v) => v.endsWith("/")).map((v) => v.slice(0, -1).toLowerCase()));
  const scritti = [nomeProgetto, `${nomeEsportata}.csv`, `${nomeDellaSegnalazione}.txt`, `${nomeDellImmagineEsportata}.svg`, `${nomeDellImmagineEsportata}.png`, `${nomeDellImmagineEsportata}.pdf`, basename(pdfStampato)];
  const estranee = readdirSync(cartellaProva).filter((v) => !dellaProva.has(v.toLowerCase()) && v !== "data" && !scritti.includes(v));
  for (const v of readdirSync(cartellaProva).filter((v) => dellaProva.has(v.toLowerCase()))) {
    const cartella = cartelleDelPacchetto.has(v.toLowerCase());
    const voce = lstatSync(join(cartellaProva, v));
    if (cartella ? !voce.isDirectory() : !voce.isFile()) estranee.push(`${v} (non è ${cartella ? "una cartella" : "un file"})`);
  }
  if (existsSync(progettoFuori) && !lstatSync(progettoFuori).isFile()) estranee.push(`${nomeProgetto} (non è un file)`);
  if (existsSync(dati)) {
    if (!lstatSync(dati).isDirectory()) estranee.push("data (non è una cartella)");
    else estranee.push(...readdirSync(dati).filter((v) => v !== "preferenze.json" && v !== "webview" && v !== "esempi" && v !== "librerie").map((v) => `data\\${v}`));
    for (const nome of ["esempi", "librerie"]) estranee.push(...estraneeNellaCartella(nome));
  }
  return estranee;
}

/** Ciò che in una cartella di progetti di `data` (gli esempi, le librerie) non è un file `.algo`, fuori da ogni gruppo o
 * in un gruppo (una sottocartella con soli file `.algo`). */
function estraneeNellaCartella(nome: string): string[] {
  const cartella = join(dati, nome);
  if (!existsSync(cartella)) return [];
  if (!lstatSync(cartella).isDirectory()) return [`data\\${nome} (non è una cartella)`];
  return readdirSync(cartella, { withFileTypes: true }).flatMap((v) =>
    v.isDirectory()
      ? readdirSync(join(cartella, v.name), { withFileTypes: true })
          .filter((w) => !w.isFile() || !w.name.endsWith(".algo"))
          .map((w) => `data\\${nome}\\${v.name}\\${w.name}`)
      : !v.isFile() || !v.name.endsWith(".algo")
        ? [`data\\${nome}\\${v.name}`]
        : [],
  );
}

/** Dal pacchetto: la cartella ha le voci dell'elenco e `data` vuota; si copia intera nella cartella di prova. */
async function dalPacchetto(cartella: string): Promise<string> {
  if (!existsSync(cartella) || !lstatSync(cartella).isDirectory()) rosso("BUILD", `--pacchetto ${cartella}: non è una cartella`);
  const voci = readdirSync(cartella, { withFileTypes: true }).map((v) => (v.isDirectory() ? `${v.name}/` : v.name)).sort();
  const differenze = differenzeDallElenco(voci);
  if (differenze.length > 0) rosso("BUILD", `--pacchetto ${cartella}: le voci non sono quelle del pacchetto: ${differenze.join(", ")}`);
  if (readdirSync(join(cartella, "data")).length > 0) rosso("BUILD", `--pacchetto ${cartella}: data non è vuota`);
  const exe = join(cartella, nomeEseguibile);
  const impronta = createHash("sha256").update(readFileSync(exe)).digest("hex");
  const estranee = estraneeAllaProva();
  if (estranee.length > 0) rosso("PROVA", `${cartellaProva} contiene altro oltre a ciò che la prova ci mette, non la cancello: ${estranee.join(", ")}`);
  await cancella(cartellaProva);
  cpSync(cartella, cartellaProva, { recursive: true });
  const copiata = createHash("sha256").update(readFileSync(eseguibile)).digest("hex");
  if (copiata !== impronta) rosso("BUILD", `la copia di ${nomeEseguibile} ha l'impronta ${copiata}, il pacchetto ${impronta}`);
  riga(`BUILD: DAL PACCHETTO | ${cartella} (${voci.length} voci dell'elenco) copiata in «${cartellaProva}» | ${nomeEseguibile} ${(statSync(exe).size / 1024 / 1024).toFixed(1)} MB, sha256 ${impronta}`);
  verdi.push("BUILD");
  return `eseguibile del pacchetto sha256 ${impronta}`;
}

/** Costruisce (o, con `--senza-build`, prende) l'eseguibile; restituisce la clausola per la riga d'esito. */
async function costruisci(): Promise<string> {
  if (pacchetto !== undefined) return dalPacchetto(resolve(pacchetto));
  const rilascio = join(radice, "shell", "target", "release", "algodesign.exe");
  let esitoBuild = "";
  if (senzaBuild) {
    if (!existsSync(rilascio)) rosso("BUILD", `--senza-build ma ${relative(radice, rilascio)} non esiste`);
  } else {
    const inizio = Date.now();
    const codice = await esegui([process.execPath, "tauri", "build", "--no-bundle"]);
    const secondi = Math.round((Date.now() - inizio) / 1000);
    if (codice !== 0) rosso("BUILD", `exit ${codice} dopo ${secondi} s (dettaglio nel log)`);
    if (!existsSync(rilascio)) rosso("BUILD", `exit 0 ma ${relative(radice, rilascio)} non esiste`);
    if (statSync(rilascio).mtime.getTime() < inizio) rosso("BUILD", `exit 0 ma l'eseguibile è del ${statSync(rilascio).mtime.toISOString()}, prima del build`);
    esitoBuild = `${secondi} s | `;
  }
  const { size, mtime } = statSync(rilascio);
  if (size === 0) rosso("BUILD", `${relative(radice, rilascio)} è vuoto (0 byte)`);
  const impronta = createHash("sha256").update(readFileSync(rilascio)).digest("hex").slice(0, 16);
  const descritto = `${relative(radice, rilascio)} ${(size / 1024 / 1024).toFixed(1)} MB del ${mtime.toISOString()}, sha256 ${impronta}… | cartella di prova «${cartellaProva}»`;
  // Saltato, il build ha la sua riga ma non è verde: la riga d'esito lo dice.
  if (senzaBuild) {
    riga(`BUILD: SALTATO (--senza-build) | ${descritto}`);
    verdi.push("BUILD");
  } else verde("BUILD", `${esitoBuild}${descritto}`);

  // La cartella di prova si cancella solo se contiene ciò che la prova ci mette (può stare su una chiavetta).
  const estranee = estraneeAllaProva();
  if (estranee.length > 0) rosso("PROVA", `${cartellaProva} contiene altro oltre a ciò che la prova ci mette, non la cancello: ${estranee.join(", ")}`);
  await cancella(cartellaProva);
  mkdirSync(dati, { recursive: true });
  cpSync(rilascio, eseguibile);
  return senzaBuild ? `build SALTATO, eseguibile esistente sha256 ${impronta}…` : "build";
}

/** Il giro portabile; restituisce il rumore del registro preso dopo la stampa, per il controllo positivo. */
async function giroPortabile(): Promise<Set<string>> {
  const { soglia, prima } = marcatore("portabile");
  const preferenze = join(dati, "preferenze.json");

  const { iniziale, opposta, a } = await primoAvvioECambio("LINGUA");
  verde("FINESTRA", `ingrandita all'apertura: ${await ingrandita(a.pagina!)}`);
  await attendiFile(preferenze, { lingua: opposta }, "LINGUA");
  await chiudi(a);

  // Alla seconda apertura la lingua c'è; si scelgono colori e modo dei campi dei blocchi.
  const testi = dizionari[opposta];
  const secondo = await avvia();
  await attendiLingua(secondo.pagina, opposta, "LINGUA");
  const coloriDi = (p: Page) => p.evaluate(() => document.documentElement.dataset.colori);
  const coloriPrima = await coloriDi(secondo.pagina);
  if (coloriPrima !== "tenue") rosso("PREFERENZE", `al primo avvio i colori sono «${coloriPrima}» invece dei predefiniti`);
  await nelleImpostazioni(secondo.pagina, opposta, async (f) => {
    // I colori e le condizioni sono in «Aspetto» (la prima scheda è «Generale»).
    await f.getByRole("tab", { name: testi.impostazioniDisegno, exact: true }).click();
    await f.getByRole("radio", { name: testi.coloriContrasto, exact: true }).check();
    await f.getByRole("radio", { name: testi.condizioniUnaRiga, exact: true }).check();
    await f.getByRole("tab", { name: testi.impostazioniModifica, exact: true }).click();
    await f.getByRole("radio", { name: testi.modoPannello, exact: true }).check();
    // Il menu dei linguaggi: lo pseudocodice spento e il C portato sopra il Python.
    await f.getByRole("tab", { name: testi.impostazioniGenerale, exact: true }).click();
    const menu = f.getByRole("group", { name: testi.linguaggiDelCodice, exact: true });
    await menu.getByRole("checkbox", { name: testi.linguaggioPseudocodice, exact: true }).uncheck();
    await menu.getByRole("button", { name: riempi(testi.linguaggioSu, { linguaggio: testi.linguaggioC }), exact: true }).click();
  });
  await attendiFile(preferenze, { lingua: opposta, colori: "contrasto", condizioni: "su-una-riga", modoDeiBlocchi: "pannello", linguaggiDelCodice: ["c", "python"] }, "PREFERENZE");
  await chiudi(secondo);

  /** Le linguette della colonna del codice, aperta con «Codice», e quella mostrata. */
  const linguetteDi = async (p: Page, t: typeof testi) => {
    await p.getByRole("banner").getByRole("button", { name: t.pannelloCodice, exact: true }).click();
    const riquadro = p.getByRole("region", { name: t.codiceGenerato, exact: true });
    await riquadro.getByRole("tab").first().waitFor();
    return { linguette: await riquadro.getByRole("tab").allTextContents(), mostrata: await riquadro.getByRole("tab", { selected: true }).textContent() };
  };
  const terzo = await avvia();
  await attendiLingua(terzo.pagina, opposta, "LINGUA");
  const coloriDopo = await coloriDi(terzo.pagina);
  if (coloriDopo !== "contrasto") rosso("PREFERENZE", `dopo il riavvio i colori sono «${coloriDopo}» invece di «contrasto»`);
  const codiceDopo = await linguetteDi(terzo.pagina, testi);
  const attese = { linguette: [testi.linguaggioC, testi.linguaggioPython], mostrata: testi.linguaggioC };
  if (JSON.stringify(codiceDopo) !== JSON.stringify(attese)) rosso("PREFERENZE", `dopo il riavvio le linguette del codice sono ${JSON.stringify(codiceDopo)} invece di ${JSON.stringify(attese)}`);
  await comandoImpostazioni(terzo.pagina, opposta).click();
  const finestra = terzo.pagina.getByRole("dialog", { name: testi.impostazioniTitolo, exact: true });
  // Le condizioni lunghe sono in «Aspetto» (la prima scheda è «Generale»).
  await finestra.getByRole("tab", { name: testi.impostazioniDisegno, exact: true }).click();
  if (!(await finestra.getByRole("radio", { name: testi.condizioniUnaRiga, exact: true }).isChecked())) rosso("PREFERENZE", "dopo il riavvio la forma delle condizioni lunghe non è «su una riga»");
  await finestra.getByRole("tab", { name: testi.impostazioniModifica, exact: true }).click();
  if (!(await finestra.getByRole("radio", { name: testi.modoPannello, exact: true }).isChecked())) rosso("PREFERENZE", "dopo il riavvio il modo dei campi dei blocchi non è il pannello");
  await chiudi(terzo);

  // Controllo positivo: senza il file la lingua e i colori salvati non possono tornare.
  rmSync(preferenze);
  const quarto = await avvia();
  await attendiLingua(quarto.pagina, iniziale, "LINGUA (controllo positivo)");
  const coloriSenza = await coloriDi(quarto.pagina);
  if (coloriSenza !== "tenue") rosso("PREFERENZE (controllo positivo)", `senza il file i colori sono «${coloriSenza}»`);
  const tIniziale = dizionari[iniziale];
  const codiceSenza = await linguetteDi(quarto.pagina, tIniziale);
  const predefinite = { linguette: [tIniziale.linguaggioPseudocodice, tIniziale.linguaggioPython, tIniziale.linguaggioC], mostrata: tIniziale.linguaggioPseudocodice };
  if (JSON.stringify(codiceSenza) !== JSON.stringify(predefinite)) rosso("PREFERENZE (controllo positivo)", `senza il file le linguette del codice sono ${JSON.stringify(codiceSenza)}`);
  await chiudi(quarto);
  verde(
    "LINGUA",
    `«${iniziale}» → «${opposta}» nelle Impostazioni, ritrovata dopo la chiusura per PID; data\\preferenze.json con «${opposta}» | controllo positivo acceso (senza il file torna «${iniziale}»)`,
  );
  verde(
    "PREFERENZE",
    `colori «tenue» → «contrasto», condizioni lunghe su una riga, campi dei blocchi nel pannello e il menu dei linguaggi (lo pseudocodice spento, il C sopra il Python), ritrovati dopo la chiusura per PID (colori del documento, scelta nella finestra, linguette ${JSON.stringify(codiceDopo.linguette)} con «${codiceDopo.mostrata}» mostrata) e scritti nel file | controllo positivo acceso (senza il file tornano i colori «tenue» e le linguette ${JSON.stringify(codiceSenza.linguette)})`,
  );
  await giroDellaGuida();
  await giroDellaDimensione();

  await giroDelFile(iniziale);
  await giroDellaLibreria(iniziale);
  await giroDellaCostruzione(iniziale);
  await giroDelleFunzioni(iniziale);
  await giroDellEsecuzione(iniziale);
  await giroDellaSegnalazione(iniziale);
  await giroDellaRegistrazione(iniziale);
  await giroDelCodice(iniziale);
  await giroDiAccademico(iniziale);
  await giroDelVettore(iniziale);
  await giroDellaRicorsione(iniziale);
  await giroDellaChiusura(iniziale);
  await giroDellaRicarica(iniziale);
  const pagina = await giroDellEsportazione(iniziale);
  giudicaLaPaginaPreparata(iniziale, pagina);
  const rumore = senzaStampa ? new Set<string>() : await giroDellaStampa(iniziale, pagina);

  const tracce = rileva(prima, soglia);
  descriviTracce(tracce);
  const profilo = join(dati, "webview");
  const { file: nelProfilo, byte: byteDelProfilo } = existsSync(profilo) ? contaFile(profilo) : { file: 0, byte: 0 };
  if (tracce.conIdentificatore.length > 0) rosso("TRACCE", `cartelle dell'identificatore: ${tracce.conIdentificatore.join("; ")}`);
  if (tracce.nuove.length > 0) rosso("TRACCE", `voci nuove fuori dall'elenco (vuoto): ${tracce.nuove.map(descriviVoceNuova).join("; ")}`);
  if (nelProfilo === 0) rosso("TRACCE", "data\\webview è vuota: il profilo della WebView non è andato in data\\");
  const accanto = readdirSync(cartellaProva).filter((v) => !accantoAmmessi.includes(v) && v !== "data");
  if (accanto.length > 0) rosso("TRACCE", `accanto all'eseguibile, fuori da data\\: ${accanto.join(", ")}`);
  // Controlli positivi sul giro stesso: due processi scrivono nella cartella temporanea che l'ambiente dice loro, uno con
  // l'ambiente dell'app (una traccia, si vede) e uno con quello dell'utente (un altro programma, non è una traccia).
  const nomeDellaSonda = `sonda delle tracce ${process.pid}.txt`;
  const scriviLaSonda = (env: Record<string, string | undefined>) =>
    Bun.spawnSync([process.execPath, "-e", "require('node:fs').writeFileSync(require('node:path').join(require('node:os').tmpdir(), process.env.NOME_DELLA_SONDA), 'sonda')"], { env: { ...env, NOME_DELLA_SONDA: nomeDellaSonda } });
  const sondaDellApp = join(temporaneaDellApp, nomeDellaSonda);
  const sondaAltrui = Object.values(radiciDellUtente).map((c) => join(c, nomeDellaSonda));
  scriviLaSonda(ambienteDellApp);
  scriviLaSonda(process.env);
  const conLeSonde = rileva(prima, soglia);
  for (const s of [sondaDellApp, ...sondaAltrui]) rmSync(s, { force: true });
  if (!conLeSonde.nuove.includes(sondaDellApp)) rosso("TRACCE (portabile)", `SPENTO: il rilevatore non vede una scrittura vera in ${sondaDellApp}`);
  if (!conLeSonde.altrui.some((v) => sondaAltrui.includes(v)) || conLeSonde.nuove.some((v) => sondaAltrui.includes(v)))
    rosso("TRACCE (portabile)", `la scrittura di un altro programma in ${sondaAltrui.join(" o ")} non è riconosciuta come sua: nuove ${JSON.stringify(conLeSonde.nuove)}, altrui ${JSON.stringify(conLeSonde.altrui)}`);
  verde("TRACCE (portabile)", `zero | controlli positivi accesi (una scrittura nella cartella temporanea dell'app si vede, una di un altro programma in %TEMP% non è una traccia; di altri programmi, durante la prova: ${tracce.altrui.length}) | profilo della WebView in data\\webview (${nelProfilo} file, ${(byteDelProfilo / 1024 / 1024).toFixed(1)} MB) | accanto all'eseguibile solo data\\${pacchetto === undefined ? "" : " e i file del pacchetto"}`);
  return rumore;
}

/** La clausola FILE: il progetto dato come argomento, fuori da `data\`, cambiato e salvato dall'interfaccia. */
async function giroDelFile(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  const autore = "Prova portabile";
  const partenza = apriProgetto(testoDiPartenza);
  if (!partenza.ok) rosso("FILE", "il file del corpus non si apre");
  const atteso = testoDel({ ...partenza.progetto, metadata: { ...partenza.progetto.metadata, author: autore } });
  if (atteso === testoDiPartenza) rosso("FILE (controllo positivo)", "l'atteso è uguale al file di partenza: il confronto non vedrebbe la scrittura");
  writeFileSync(progettoFuori, testoDiPartenza);

  const a = await avvia([progettoFuori]);
  const nome = `${testi.flowchart}: ${partenza.progetto.metadata.name}`;
  try {
    await a.pagina.getByRole("group", { name: nome, exact: true }).waitFor({ timeout: 15_000 });
  } catch {
    rosso("FILE", `il file dato come argomento non si è aperto: manca il flowchart «${nome}»`);
  }
  await cambiaAutore(a.pagina, lingua, autore);
  await a.pagina.getByRole("banner").getByRole("button", { name: testi.salva, exact: true }).click();
  let scritto = "";
  for (let i = 0; i < 40 && scritto !== atteso; i++) {
    await Bun.sleep(250);
    scritto = readFileSync(progettoFuori, "utf8");
  }
  if (scritto !== atteso) rosso("FILE", `${progettoFuori} non contiene i byte attesi dopo «Salva» (${Buffer.byteLength(scritto)} byte invece di ${Buffer.byteLength(atteso)})`);
  // I file della cartella degli esempi, «gruppo\nome» per quelli di un gruppo.
  const cartellaEsempi = join(dati, "esempi");
  const esempi = existsSync(cartellaEsempi)
    ? readdirSync(cartellaEsempi, { withFileTypes: true })
        .flatMap((v) => (v.isDirectory() ? readdirSync(join(cartellaEsempi, v.name)).map((w) => `${v.name}\\${w}`) : [v.name]))
        .sort()
    : [];
  await chiudi(a);
  const temporanei = readdirSync(cartellaProva).filter((v) => v.endsWith(".tmp"));
  if (temporanei.length > 0) rosso("FILE", `temporanei rimasti accanto al file: ${temporanei.join(", ")}`);
  const forniti = [
    ...[testi.esempioMediaVoti, testi.esempioPariDispari, testi.esempioPrimoQuadrato, testi.esempioFattoriale].map((n) => `${testi.esempiGruppoPrimiPassi}\\${n}.algo`),
    ...[testi.esempioMediaVotiPer, testi.esempioParolaAlContrario].map((n) => `${testi.esempiGruppoCicli}\\${n}.algo`),
    ...[testi.esempioMediaVotiFunzioni, testi.esempioCopie, testi.esempioTreLivelli, testi.esempioFattorialeRicorsivo, testi.esempioSequenzaDiFibonacci, testi.esempioRicorsioneSenzaUscita].map((n) => `${testi.esempiGruppoFunzioni}\\${n}.algo`),
  ].sort();
  if (JSON.stringify(esempi) !== JSON.stringify(forniti)) rosso("FILE", `data\\esempi non ha i dodici esempi forniti nei loro gruppi: ${JSON.stringify(esempi)}`);
  rmSync(progettoFuori);
  verde(
    "FILE",
    `${nomeProgetto} fuori da data\\, aperto come argomento, salvato con «Salva»: ${Buffer.byteLength(atteso)} byte uguali all'atteso, nessun temporaneo | data\\esempi con i ${forniti.length} forniti nei loro gruppi | controllo positivo acceso (il file di partenza era diverso)`,
  );
}

/** La clausola LIBRERIA: la libreria del corpus data come argomento, aggiunta alla cartella delle librerie dalla finestra
 * dell'importazione. */
async function giroDellaLibreria(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  const testo = readFileSync(join(radice, "casi", "tappa-3", "libreria-dei-voti.algo"), "utf8");
  const libreria = apriProgetto(testo);
  if (!libreria.ok || libreria.progetto.metadata.library !== true) rosso("LIBRERIA", "la libreria del corpus non si apre, o non è segnata");
  const cartella = join(dati, "librerie");
  if (existsSync(cartella)) rosso("LIBRERIA (controllo positivo)", "data\\librerie c'è già prima della clausola: la scrittura non si vedrebbe");
  writeFileSync(progettoFuori, testo);
  const a = await avvia([progettoFuori]);
  const nome = `${testi.flowchart}: ${libreria.progetto.metadata.name}`;
  try {
    await a.pagina.getByRole("group", { name: nome, exact: true }).waitFor({ timeout: 15_000 });
  } catch {
    rosso("LIBRERIA", `il file dato come argomento non si è aperto: manca il flowchart «${nome}»`);
  }
  await a.pagina.getByRole("banner").getByRole("button", { name: testi.menuProgetto, exact: true }).click();
  await a.pagina.waitForFunction(() => document.activeElement?.closest('[role="menu"]') != null, undefined, { polling: "raf", timeout: 10_000 });
  await a.pagina.getByRole("menu", { name: testi.menuProgetto, exact: true }).getByRole("menuitem", { name: testi.importaFunzioni, exact: true }).click();
  const finestra = a.pagina.getByRole("dialog", { name: testi.importaTitolo, exact: true });
  // La cartella delle librerie è vuota (controllato sopra): dal 03/12 «Aggiungi il progetto aperto» sta dietro «Altre
  // opzioni», che si apre per primo.
  await finestra.getByRole("button", { name: testi.altreOpzioni, exact: true }).click();
  await finestra.getByRole("button", { name: testi.importaAggiungi, exact: true }).click();
  // Il nome atteso è scritto qui, non ricavato dalla funzione che l'app usa per darlo: se cambiassero insieme, la prova
  // non lo vedrebbe.
  const scritto = join(cartella, testi.importaGruppoMiei, "libreria-dei-voti.algo");
  let letto = "";
  for (let i = 0; i < 40 && letto !== testo; i++) {
    await Bun.sleep(250);
    letto = existsSync(scritto) ? readFileSync(scritto, "utf8") : "";
  }
  if (letto !== testo) rosso("LIBRERIA", `${relative(cartellaProva, scritto)} non contiene i byte della libreria (${Buffer.byteLength(letto)} byte invece di ${Buffer.byteLength(testo)})`);
  try {
    await finestra.locator(`[data-gruppo="${testi.importaGruppoMiei}"]`).waitFor({ timeout: 10_000 });
  } catch {
    rosso("LIBRERIA", `la finestra, riletta la cartella, non mostra il gruppo «${testi.importaGruppoMiei}»`);
  }
  await chiudi(a);
  rmSync(progettoFuori);
  // La guardia della cartella di prova riconosce la cartella nuova; controllo positivo: un file che non è un progetto,
  // dentro il gruppo, le è estraneo.
  const prima = estraneeAllaProva();
  if (prima.length > 0) rosso("LIBRERIA", `la guardia della cartella di prova non riconosce ciò che l'app scrive: ${prima.join(", ")}`);
  const sonda = join(cartella, testi.importaGruppoMiei, "note.txt");
  writeFileSync(sonda, "x");
  const conSonda = estraneeAllaProva();
  rmSync(sonda);
  if (conSonda.length !== 1) rosso("LIBRERIA (controllo positivo)", `la guardia non vede un file estraneo fra le librerie: ${JSON.stringify(conSonda)}`);
  verde(
    "LIBRERIA",
    `«${testi.importaAggiungi}» ha scritto ${relative(cartellaProva, scritto)} (${Buffer.byteLength(testo)} byte, quelli della libreria) e la finestra mostra il gruppo | controllo positivo acceso (data\\librerie non c'era prima) | guardia della cartella di prova: riconosce le librerie, e vede ${conSonda.join(", ")}`,
  );
}

/** La clausola COSTRUZIONE: il programma di riferimento della tappa 2 (coi cicli `per`) costruito sul prodotto, in un
 * progetto vuoto dato come argomento, e salvato con «Salva» nello stesso file. */
async function giroDellaCostruzione(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  const attesoDellaCostruzione = riferimentoDellaTappa2.atteso;
  const f = attesoDellaCostruzione.progetto.functions[0]!;
  // Il caso d'uso lo scrive la costruzione: il file di partenza non lo ha (con il caso dell'atteso, la scheda dei casi
  // partiva da uno e la costruzione non la trovava: visto alla prima corsa dopo che la costruzione scrive il caso).
  const { test_cases: _, ...senzaCasi } = attesoDellaCostruzione.progetto;
  const vuoto = testoDel({ ...senzaCasi, functions: [{ ...f, data: [], body: [] }] });
  if (vuoto === attesoDellaCostruzione.testo) rosso("COSTRUZIONE (controllo positivo)", "il progetto vuoto è uguale all'atteso: il confronto non vedrebbe la costruzione");
  writeFileSync(progettoFuori, vuoto);

  const a = await avvia([progettoFuori]);
  const inizio = Date.now();
  const nomeDelCaso = attesoDellaCostruzione.progetto.test_cases![0]!.name;
  // Gli esiti attesi del caso (la clausola CASO), scritti prima della corsa: coi soli dati non raggiunto, con due
  // differenze (l'output, e l'errore dei valori del caso che avanzano: nessuna lettura li consuma); con le regole, coi
  // cicli `per`, «Esegui» del caso lo dà raggiunto, con la riga dell'esito nella console.
  const attesi = {
    prima: { prima: "mai", dopo: "non-raggiunto", console: riempi(testi.esitoDelCasoNonRaggiunto, { nome: nomeDelCaso, quante: riempi(testi.diffTante, { n: "2" }) }) },
    regole: { prima: "da-rieseguire", dopo: "raggiunto", console: riempi(testi.esitoDelCasoRaggiunto, { nome: nomeDelCaso }) },
  };
  let primaDelleRegole: EsitoSullaRiga | undefined;
  let osservato;
  try {
    osservato = await costruisciIlRiferimento(
      a.pagina,
      lingua,
      { blocchi: "riquadro", dati: "scheda" },
      false,
      async () => {
        primaDelleRegole = await eseguiIlCaso(a.pagina, lingua);
      },
      riferimentoDellaTappa2,
    );
  } catch (e) {
    // I passi lanciano solo errori che nominano il passo mancante.
    rosso("COSTRUZIONE", (e as Error).message ?? String(e));
  }
  if (osservato.riquadri !== osservato.blocchi) rosso("COSTRUZIONE", `i campi dei blocchi non si sono aperti sempre nel riquadro (modo predefinito): ${osservato.riquadri} su ${osservato.blocchi}`);
  if (osservato.cicli !== 2) rosso("COSTRUZIONE", `i cicli costruiti sono ${osservato.cicli}, non i 2 del riferimento`);
  let conLeRegole: EsitoSullaRiga;
  try {
    conLeRegole = await eseguiIlCaso(a.pagina, lingua);
  } catch (e) {
    rosso("CASO", `con le regole: ${(e as Error).message ?? String(e)}`);
  }
  await a.pagina.getByRole("banner").getByRole("button", { name: testi.salva, exact: true }).click();
  let scritto = "";
  for (let i = 0; i < 40 && scritto !== attesoDellaCostruzione.testo; i++) {
    await Bun.sleep(250);
    scritto = readFileSync(progettoFuori, "utf8");
  }
  const secondi = ((Date.now() - inizio) / 1000).toFixed(1);
  await chiudi(a);
  if (scritto !== attesoDellaCostruzione.testo) {
    let campi: string[];
    try {
      campi = differenze(JSON.parse(scritto), JSON.parse(attesoDellaCostruzione.testo));
    } catch {
      campi = ["(il file sul disco non è JSON)"];
    }
    rosso("COSTRUZIONE", `${progettoFuori} dopo «Salva» non è l'atteso (${Buffer.byteLength(scritto)} byte invece di ${Buffer.byteLength(attesoDellaCostruzione.testo)}); campi diversi: ${campi.length === 0 ? "nessuno, diversi i byte" : campi.join(", ")}; ${primaDifferenza(scritto, attesoDellaCostruzione.testo)}`);
  }
  const temporanei = readdirSync(cartellaProva).filter((v) => v.endsWith(".tmp"));
  if (temporanei.length > 0) rosso("COSTRUZIONE", `temporanei rimasti accanto al file: ${temporanei.join(", ")}`);
  rmSync(progettoFuori);
  verde(
    "COSTRUZIONE",
    `progetto vuoto fuori da data\\ dato come argomento; in «${lingua}», modi predefiniti: ${osservato!.dati} dati, il caso d'uso con ${osservato!.valoriDelCaso} valori e ${osservato!.blocchi} blocchi (più la fine; ${osservato!.cicli} cicli per) costruiti dall'interfaccia in ${secondi} s; «Salva»: ${Buffer.byteLength(scritto)} byte uguali all'atteso, nessun temporaneo | controllo positivo acceso (il file di partenza era diverso)`,
  );

  // La clausola CASO: gli esiti letti durante la costruzione, contro quelli scritti prima della corsa.
  if (primaDelleRegole === undefined) rosso("CASO", "coi soli dati il caso non è stato eseguito");
  if (JSON.stringify(primaDelleRegole) !== JSON.stringify(attesi.prima)) rosso("CASO", `coi soli dati: ${JSON.stringify(primaDelleRegole)} invece di ${JSON.stringify(attesi.prima)}`);
  if (JSON.stringify(conLeRegole!) !== JSON.stringify(attesi.regole)) rosso("CASO", `con le regole: ${JSON.stringify(conLeRegole!)} invece di ${JSON.stringify(attesi.regole)}`);
  verde(
    "CASO",
    `il caso «${nomeDelCaso}» scritto con i clic: con le regole (coi cicli per), eseguito dalla sua riga, pallino «${conLeRegole!.prima}» → «${conLeRegole!.dopo}», «${conLeRegole!.console}» | controllo positivo acceso: coi soli dati, eseguito dalla sua riga, pallino «${primaDelleRegole!.prima}» → «${primaDelleRegole!.dopo}», «${primaDelleRegole!.console}»`,
  );
}

/** La clausola FUNZIONI: il programma di riferimento della tappa 3 costruito sul prodotto in un progetto vuoto dato come
 * argomento (le due procedure dai campi dei loro salti, la funzione dal pulsante, i parametri, ciò che restituisce, i casi
 * di ognuna), e salvato con «Salva» nello stesso file. */
async function giroDelleFunzioni(lingua: Lingua): Promise<void> {
  const atteso = riferimentoDellaTappa3.atteso;
  const f = atteso.progetto.functions[0]!;
  const { test_cases: _, ...senzaCasi } = atteso.progetto;
  const vuoto = testoDel({ ...senzaCasi, functions: [{ ...f, data: [], body: [] }] });
  if (vuoto === atteso.testo) rosso("FUNZIONI (controllo positivo)", "il progetto vuoto è uguale all'atteso: il confronto non vedrebbe la costruzione");
  writeFileSync(progettoFuori, vuoto);
  const a = await avvia([progettoFuori]);
  const inizio = Date.now();
  let osservato;
  try {
    osservato = await costruisciIlRiferimento(a.pagina, lingua, { blocchi: "riquadro", dati: "scheda" }, false, async () => {}, riferimentoDellaTappa3);
  } catch (e) {
    rosso("FUNZIONI", (e as Error).message ?? String(e));
  }
  // Le premesse: i due salti (i loro campi aperti due volte: la procedura nasce lì, gli argomenti dopo), le tre procedure e
  // funzioni coi loro casi.
  const visto = { salti: osservato.salti, funzioni: osservato.funzioni, casi: osservato.casiDelleFunzioni, riquadri: osservato.riquadri - osservato.blocchi };
  if (JSON.stringify(visto) !== JSON.stringify({ salti: 2, funzioni: 3, casi: 3, riquadri: 2 })) rosso("FUNZIONI", `la costruzione non è passata da tutti i passi: ${JSON.stringify(visto)}`);
  await a.pagina.getByRole("banner").getByRole("button", { name: dizionari[lingua].salva, exact: true }).click();
  let scritto = "";
  for (let i = 0; i < 40 && scritto !== atteso.testo; i++) {
    await Bun.sleep(250);
    scritto = readFileSync(progettoFuori, "utf8");
  }
  const secondi = ((Date.now() - inizio) / 1000).toFixed(1);
  await chiudi(a);
  if (scritto !== atteso.testo) {
    let campi: string[];
    try {
      campi = differenze(JSON.parse(scritto), JSON.parse(atteso.testo));
    } catch {
      campi = ["(il file sul disco non è JSON)"];
    }
    rosso("FUNZIONI", `${progettoFuori} dopo «Salva» non è l'atteso (${Buffer.byteLength(scritto)} byte invece di ${Buffer.byteLength(atteso.testo)}); campi diversi: ${campi.length === 0 ? "nessuno, diversi i byte" : campi.join(", ")}; ${primaDifferenza(scritto, atteso.testo)}`);
  }
  rmSync(progettoFuori);
  verde(
    "FUNZIONI",
    `progetto vuoto dato come argomento; in «${lingua}»: ${osservato!.dati} dati, ${osservato!.blocchi} blocchi coi ${osservato!.salti} salti, ${osservato!.funzioni} procedure e funzioni coi loro ${osservato!.casiDelleFunzioni} casi, costruiti dall'interfaccia in ${secondi} s; «Salva»: ${Buffer.byteLength(scritto)} byte uguali all'atteso | controllo positivo acceso (il file di partenza era diverso)`,
  );
}

/** Il pallino di un caso prima e dopo la corsa, e la riga dell'esito in fondo alla console. */
type EsitoSullaRiga = { prima: string | null; dopo: string | null; console: string | null };

/** «Esegui» sul primo caso, dalla sua riga nella scheda dei casi (come `e2e/costruzione.e2e.ts`): il pallino prima e
 * dopo la corsa, e la riga dell'esito in fondo alla console. Un passo che non arriva lancia un errore che lo nomina. */
async function eseguiIlCaso(pagina: Page, lingua: Lingua): Promise<EsitoSullaRiga> {
  const testi = dizionari[lingua];
  await pagina.getByRole("tab", { name: riempi(testi.schedaCasi, { n: "1" }), exact: true }).click({ timeout: 10_000 });
  const riga = pagina.locator('tr[data-caso="0"]');
  const pallino = riga.locator("[data-esito]");
  const prima = await pallino.getAttribute("data-esito", { timeout: 10_000 });
  // La riga dell'esito di una corsa di prima sparisce quando la colonna si apre di nuovo.
  const esito = pagina.locator('[role="log"] [data-esito-del-caso]');
  await riga.locator('[data-esegui-caso="tutto"]').click({ timeout: 10_000 });
  for (let i = 0; i < 120 && (await pallino.getAttribute("data-esito")) === prima; i++) await Bun.sleep(250);
  try {
    await esito.waitFor({ timeout: 30_000 });
  } catch {
    throw new Error(`dopo «Esegui» del caso nessuna riga dell'esito nella console (pallino «${await pallino.getAttribute("data-esito")}»)`);
  }
  return { prima, dopo: await pallino.getAttribute("data-esito"), console: await esito.textContent() };
}

/** La clausola ESECUZIONE: il programma di riferimento dato come argomento, eseguito con F5 e coi valori del suo caso
 * scritti nella console; l'output è quello atteso dal caso; «Esporta la tabella…», con la finestra del sistema
 * compilata da `finestra-vera.ps1`, scrive il CSV dell'atteso. */
async function giroDellEsecuzione(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  const caso = (JSON.parse(testoDiPartenza) as { test_cases: { inputs: { data: string; text: string }[]; expected: { output: string } }[] }).test_cases[0]!;
  const csvAtteso = `\u{feff}${(lingua === "it" ? csvItalianoAtteso : csvIngleseAtteso).join("\r\n")}\r\n`;
  // Il nome si scrive senza estensione: la riceve dal guscio (o dalla finestra), come quando lo scrive l'utente.
  const esportata = join(cartellaProva, `${nomeEsportata}.csv`);
  if (existsSync(esportata)) rosso("ESECUZIONE", `${esportata} c'è già prima del giro`);
  writeFileSync(progettoFuori, testoDiPartenza);
  const partenza = apriProgetto(testoDiPartenza);
  if (!partenza.ok) rosso("ESECUZIONE", "il file del corpus non si apre");
  const a = await avvia([progettoFuori]);
  const nome = `${testi.flowchart}: ${partenza.progetto.metadata.name}`;
  try {
    await a.pagina.getByRole("group", { name: nome, exact: true }).waitFor({ timeout: 15_000 });
  } catch {
    rosso("ESECUZIONE", `il file dato come argomento non si è aperto: manca il flowchart «${nome}»`);
  }
  // SICUREZZA: da qui la pagina annota le violazioni della politica di sicurezza dei contenuti.
  await a.pagina.evaluate(() => {
    const viste: string[] = [];
    Object.assign(window, { __violazioni__: viste });
    document.addEventListener("securitypolicyviolation", (e) => viste.push(`${e.effectiveDirective} ${e.blockedURI}`));
  });
  const output = () => a.pagina.getByRole("log", { name: testi.console, exact: true }).locator("[data-scrive]").evaluateAll((els) => els.map((e) => e.textContent ?? "").join(""));
  const stato = () => a.pagina.locator("[data-stato-esecuzione]").textContent({ timeout: 5_000 });
  // Controllo positivo del confronto: prima dell'esecuzione l'output è diverso dall'atteso.
  const outputPrima = await output();
  if (outputPrima === caso.expected.output) rosso("ESECUZIONE (controllo positivo)", "l'output prima dell'esecuzione è già quello atteso: il confronto non vedrebbe nulla");

  const inizio = Date.now();
  await a.pagina.getByRole("region", { name: testi.vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
  await a.pagina.keyboard.press("F5");
  // Ogni valore si scrive quando lo stato dice che l'esecuzione lo chiede, e si aspetta la sua riga nel registro: fra due
  // letture dello stesso dato il campo resta lo stesso, e un Invio arrivato mentre l'esecuzione riprende (fra due
  // fotogrammi) non è una risposta: senza queste due attese un valore si perdeva (misurato: «aspetta il valore di voto»
  // dopo i sei valori).
  const righeDelRegistro = () => a.pagina.getByRole("log", { name: testi.console, exact: true }).evaluate((r) => r.childElementCount);
  for (const [i, { data, text }] of caso.inputs.entries()) {
    const campo = a.pagina.getByRole("textbox", { name: riempi(testi.consoleValore, { dato: data }), exact: true });
    const chiede = riempi(testi.statoChiede, { dato: data });
    let adesso = "";
    for (let k = 0; k < 40 && adesso !== chiede; k++) {
      adesso = (await stato().catch(() => "")) ?? "";
      if (adesso !== chiede) await Bun.sleep(250);
    }
    if (adesso !== chiede) rosso("ESECUZIONE", `al valore ${i + 1} di ${caso.inputs.length} la console non chiede «${data}»: stato «${adesso}», output finora ${JSON.stringify(await output())}`);
    const prima = await righeDelRegistro();
    await campo.fill(text);
    await campo.press("Enter");
    let dopo = prima;
    for (let k = 0; k < 40 && dopo <= prima; k++) {
      dopo = await righeDelRegistro();
      if (dopo <= prima) await Bun.sleep(100);
    }
    if (dopo <= prima) rosso("ESECUZIONE", `il valore ${i + 1} («${text}» per «${data}») non è stato letto: nessuna riga nuova nel registro`);
  }
  let finale = "";
  for (let i = 0; i < 60 && finale !== testi.statoFinita; i++) {
    finale = (await stato().catch(() => "")) ?? "";
    if (finale !== testi.statoFinita) await Bun.sleep(250);
  }
  const visto = await output();
  const secondi = ((Date.now() - inizio) / 1000).toFixed(1);
  if (finale !== testi.statoFinita) rosso("ESECUZIONE", `dopo i ${caso.inputs.length} valori lo stato è «${finale}» invece di «${testi.statoFinita}»`);
  // In italiano, col separatore «come la lingua», la console scrive i reali con la virgola (l'output del riferimento non
  // ha altri punti fra due cifre); il caso nel file resta col punto.
  const attesoMostrato = lingua === "it" ? caso.expected.output.replace(/(\d)\.(\d)/g, "$1,$2") : caso.expected.output;
  if (visto !== attesoMostrato) rosso("ESECUZIONE", `output della console diverso dall'atteso del caso: ${JSON.stringify(visto)} invece di ${JSON.stringify(attesoMostrato)}`);

  // «Esporta la tabella…» dal menu «Progetto»: la finestra del sistema si compila coi messaggi di Windows.
  await a.pagina.getByRole("banner").getByRole("button", { name: testi.menuProgetto, exact: true }).click();
  await a.pagina.waitForFunction(() => document.activeElement?.closest('[role="menu"]') != null, undefined, { polling: "raf", timeout: 10_000 });
  await a.pagina.getByRole("menu", { name: testi.menuProgetto, exact: true }).getByRole("menuitem", { name: testi.esportaTabella, exact: true }).click();
  const compilata = await finestraVera(a.proc.pid, "salva", join(cartellaProva, nomeEsportata));
  if (compilata !== "salvato") rosso("ESECUZIONE", `la finestra del sistema per esportare la tabella non è stata compilata: ${compilata}`);
  const avviso = riempi(testi.esportataIn, doveSta(join(cartellaProva, `${nomeEsportata}.csv`)));
  let detto = "";
  for (let i = 0; i < 40 && detto !== avviso; i++) {
    detto = (await a.pagina.locator('output[role="status"]').textContent({ timeout: 5_000 }).catch(() => "")) ?? "";
    if (detto !== avviso) await Bun.sleep(250);
  }
  const violazioni = await a.pagina.evaluate(() => [...(window as unknown as { __violazioni__: string[] }).__violazioni__]);
  // Controllo positivo direttiva per direttiva: per ognuna una cosa vietata fatta nella pagina, fermata con la sua
  // violazione (`strumenti/sonde-della-politica.ts`, le stesse dell'anteprima del build); prova anche che la politica è
  // attiva nel prodotto.
  const senzaSonda = direttiveSenzaSonda(politicaDelProdotto());
  const sondeSbagliate: string[] = [];
  for (const s of sonde) {
    const vista = await a.pagina.evaluate(provaLaSonda, s.nome);
    if (vista !== s.attesa) sondeSbagliate.push(`${s.nome}: «${vista}» invece di «${s.attesa}»`);
  }
  await chiudi(a);
  if (senzaSonda.length > 0) rosso("SICUREZZA (controllo positivo)", `direttive e sonde non appaiate: ${senzaSonda.join(", ")}`);
  if (sondeSbagliate.length > 0) rosso("SICUREZZA (controllo positivo)", `sonde della politica nel prodotto: ${sondeSbagliate.join("; ")}`);
  if (violazioni.length > 0) rosso("SICUREZZA", `violazioni della politica durante l'esecuzione e l'esportazione: ${violazioni.join("; ")}`);
  if (!existsSync(esportata)) rosso("ESECUZIONE", `nessun ${esportata} dopo «Esporta la tabella…»; avviso «${detto}»`);
  const scritto = readFileSync(esportata, "utf8");
  if (scritto !== csvAtteso) {
    const righe = scritto.split("\r\n");
    const attese = csvAtteso.split("\r\n");
    const prima = attese.findIndex((r, i) => righe[i] !== r);
    rosso("ESECUZIONE", `il CSV esportato non è l'atteso (${Buffer.byteLength(scritto)} byte invece di ${Buffer.byteLength(csvAtteso)}); prima riga diversa, la ${prima}: ${visibile(righe[prima])} invece di ${visibile(attese[prima])}`);
  }
  if (detto !== avviso) rosso("ESECUZIONE", `CSV scritto, ma l'avviso dice «${detto}» invece di «${avviso}»`);
  const temporanei = readdirSync(cartellaProva).filter((v) => v.endsWith(".tmp"));
  if (temporanei.length > 0) rosso("ESECUZIONE", `temporanei rimasti accanto al file: ${temporanei.join(", ")}`);
  rmSync(esportata);
  rmSync(progettoFuori);
  verde(
    "ESECUZIONE",
    `in «${lingua}», F5 sul riferimento dato come argomento, ${caso.inputs.length} valori del caso scritti nella console, «${finale}» in ${secondi} s: output uguale all'atteso del caso (${Buffer.byteLength(visto)} byte) | «Esporta la tabella…» con la finestra del sistema compilata («${nomeEsportata}», senza estensione): ${nomeEsportata}.csv di ${Buffer.byteLength(scritto)} byte uguali al CSV atteso, avviso «${detto}», nessun temporaneo | controllo positivo: prima di F5 l'output era diverso (${JSON.stringify(outputPrima)})`,
  );
  verde("SICUREZZA", `nessuna violazione della politica di sicurezza dei contenuti dall'apertura del file all'esportazione | controllo positivo acceso (${sonde.length} sonde per ${new Set(sonde.map((s) => s.direttiva)).size} direttive, ognuna fermata con la sua violazione)`);
}

/** La clausola SEGNALAZIONE: rinunciando nessun file; col gesto, la finestra del sistema compilata coi messaggi di Windows e il file uguale,
 * byte per byte, al testo mostrato, senza percorsi. Controllo positivo: il rilevatore si accende sul `preferenze.json` con cui l'app è partita. */
async function giroDellaSegnalazione(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  const segnalata = join(cartellaProva, `${nomeDellaSegnalazione}.txt`);
  if (existsSync(segnalata)) rosso("SEGNALAZIONE", `${segnalata} c'è già prima del giro`);
  writeFileSync(progettoFuori, testoDiPartenza);
  const partenza = apriProgetto(testoDiPartenza);
  if (!partenza.ok) rosso("SEGNALAZIONE", "il file del corpus non si apre");
  // Le preferenze con un percorso vero in uso: una cartella scelta è l'unico percorso che portano, e non deve arrivare al file.
  const preferenze = join(dati, "preferenze.json");
  writeFileSync(preferenze, JSON.stringify({ lingua, cartellaEsempi: join(dati, "esempi") }));
  const a = await avvia([progettoFuori]);
  await a.pagina.getByRole("group", { name: `${testi.flowchart}: ${partenza.progetto.metadata.name}`, exact: true }).waitFor({ timeout: 15_000 });
  await a.pagina.getByRole("region", { name: testi.vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
  await a.pagina.keyboard.press("F10");
  await a.pagina.waitForFunction((pronto) => document.querySelector("[data-stato-esecuzione]")?.textContent !== pronto, testi.statoPronto, { polling: "raf", timeout: 10_000 });
  const apri = async () => {
    await a.pagina.getByRole("banner").getByRole("button", { name: testi.menuAiuto, exact: true }).click();
    await a.pagina.waitForFunction(() => document.activeElement?.closest('[role="menu"]') != null, undefined, { polling: "raf", timeout: 10_000 });
    await a.pagina.getByRole("menu", { name: testi.menuAiuto, exact: true }).getByRole("menuitem", { name: testi.segnalaComando, exact: true }).click();
    const f = a.pagina.getByRole("dialog", { name: testi.segnalaTitolo, exact: true });
    await f.waitFor({ timeout: 10_000 });
    return f;
  };
  // Rinunciando, nessun file.
  let f = await apri();
  await f.getByRole("button", { name: testi.annullaEsc, exact: true }).click();
  await f.waitFor({ state: "detached", timeout: 10_000 });
  if (existsSync(segnalata)) rosso("SEGNALAZIONE", "un file scritto senza il gesto");
  // Il gesto.
  f = await apri();
  const mostrato = (await f.locator("[data-testo-della-segnalazione]").textContent({ timeout: 5_000 })) ?? "";
  await f.getByRole("button", { name: testi.segnalaSalva, exact: true }).click();
  const compilata = await finestraVera(a.proc.pid, "salva", join(cartellaProva, nomeDellaSegnalazione));
  if (compilata !== "salvato") rosso("SEGNALAZIONE", `la finestra del sistema non è stata compilata: ${compilata}`);
  const avviso = riempi(testi.segnalaSalvatoIn, doveSta(join(cartellaProva, `${nomeDellaSegnalazione}.txt`)));
  let detto = "";
  for (let i = 0; i < 40 && detto !== avviso; i++) {
    detto = (await a.pagina.locator('output[role="status"]').textContent({ timeout: 5_000 }).catch(() => "")) ?? "";
    if (detto !== avviso) await Bun.sleep(250);
  }
  await chiudi(a);
  if (detto !== avviso) rosso("SEGNALAZIONE", `l'avviso dice «${detto}» invece di «${avviso}»`);
  if (!existsSync(segnalata)) rosso("SEGNALAZIONE", `nessun ${segnalata} dopo il gesto`);
  const scritto = readFileSync(segnalata, "utf8");
  if (scritto !== mostrato) rosso("SEGNALAZIONE", `il file (${Buffer.byteLength(scritto)} byte) non è il testo mostrato (${Buffer.byteLength(mostrato)} byte)`);
  const trovati = percorsiEProfilo(scritto);
  if (trovati.length > 0) rosso("SEGNALAZIONE", `percorsi o nome del profilo nel file: ${trovati.join("; ")}`);
  const nellePreferenze = percorsiEProfilo(readFileSync(preferenze, "utf8"));
  if (nellePreferenze.length === 0) rosso("SEGNALAZIONE (controllo positivo)", "il rilevatore non si accende sul preferenze.json della corsa");
  rmSync(preferenze);
  rmSync(segnalata);
  rmSync(progettoFuori);
  verde("SEGNALAZIONE", `rinunciando nessun file; col gesto ${nomeDellaSegnalazione}.txt di ${Buffer.byteLength(scritto)} byte uguali al testo mostrato, avviso «${detto}», nessun percorso né il nome del profilo | controllo positivo acceso (${nellePreferenze.length} occorrenze nel preferenze.json con cui l'app è partita)`);
}

/** La clausola REGISTRAZIONE: la attiva il gesto, il segno la dice (è anche il controllo positivo di ciò che al riavvio deve mancare), non tocca le
 * preferenze; l'app chiusa e riaperta la trova spenta. */
async function giroDellaRegistrazione(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  const preferenze = join(dati, "preferenze.json");
  // Le preferenze senza i recenti: aprire il progetto lo mette in cima a «Apri recenti» (dal 03/12), un effetto
  // dell'apertura e non della registrazione, che si controlla a parte (`recentiGiusti`).
  // Il confronto è chiave per chiave (le chiavi in ordine), non sul testo: senza un file prima, l'apertura lo crea, e
  // l'atteso sono i predefiniti scritti dall'app (`fileDa`), nel suo ordine.
  const canonico = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(canonico) : v !== null && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonico((v as Record<string, unknown>)[k])])) : v;
  const senzaRecenti = (o: Record<string, unknown>) => {
    const { recenti: _, ...resto } = o;
    return JSON.stringify(canonico(resto));
  };
  const lePreferenze = () => (existsSync(preferenze) ? senzaRecenti(JSON.parse(readFileSync(preferenze, "utf8")) as Record<string, unknown>) : null);
  /** Le chiavi che differiscono fra due letture, coi due valori: il rosso dice che cosa è cambiato. */
  const chiaviCambiate = (a: string | null, b: string | null) => {
    const [x, y] = [a, b].map((t) => (t === null ? {} : (JSON.parse(t) as Record<string, unknown>)));
    const chiavi = [...new Set([...Object.keys(x!), ...Object.keys(y!)])].filter((k) => JSON.stringify(x![k]) !== JSON.stringify(y![k]));
    return `${a === null ? "prima nessun file; " : ""}${chiavi.map((k) => `${k}: ${JSON.stringify(x![k])} → ${JSON.stringify(y![k])}`).join("; ")}`;
  };
  const recentiGiusti = () => {
    const lette = existsSync(preferenze) ? (JSON.parse(readFileSync(preferenze, "utf8")) as { recenti?: unknown }).recenti : undefined;
    return Array.isArray(lette) && lette[0] === progettoFuori;
  };
  writeFileSync(progettoFuori, testoDiPartenza);
  const partenza = apriProgetto(testoDiPartenza);
  if (!partenza.ok) rosso("REGISTRAZIONE", "il file del corpus non si apre");
  const nome = `${testi.flowchart}: ${partenza.progetto.metadata.name}`;
  // Senza un file (il caso di questa corsa: l'app parte coi predefiniti), l'apertura scrive i predefiniti coi recenti.
  const primaDelFile = lePreferenze();
  const prima = primaDelFile ?? senzaRecenti(fileDa(lingua, scelteIniziali));
  const voce = async (p: Page, testo: string) => {
    await p.getByRole("banner").getByRole("button", { name: testi.menuAiuto, exact: true }).click();
    await p.waitForFunction(() => document.activeElement?.closest('[role="menu"]') != null, undefined, { polling: "raf", timeout: 10_000 });
    return p.getByRole("menu", { name: testi.menuAiuto, exact: true }).getByRole("menuitem", { name: testo, exact: true });
  };
  const a = await avvia([progettoFuori]);
  await a.pagina.getByRole("group", { name: nome, exact: true }).waitFor({ timeout: 15_000 });
  const segno = a.pagina.locator("[data-in-registrazione]");
  if ((await segno.count()) !== 0) rosso("REGISTRAZIONE", "attiva all'avvio, senza un gesto");
  await (await voce(a.pagina, testi.registraAttiva)).click();
  await segno.waitFor({ timeout: 10_000 });
  await a.pagina.getByRole("region", { name: testi.vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
  await a.pagina.keyboard.press("F10");
  await a.pagina.waitForFunction((pronto) => document.querySelector("[data-stato-esecuzione]")?.textContent !== pronto, testi.statoPronto, { polling: "raf", timeout: 10_000 });
  const detto = await segno.textContent({ timeout: 5_000 });
  if (detto !== testi.statoInRegistrazioneUna) rosso("REGISTRAZIONE", `il segno dice «${detto}» invece di «${testi.statoInRegistrazioneUna}»`);
  await chiudi(a);
  if (lePreferenze() !== prima) rosso("REGISTRAZIONE", `le preferenze sono cambiate senza un gesto che le riguardi: ${chiaviCambiate(prima, lePreferenze())}`);
  if (!recentiGiusti()) rosso("REGISTRAZIONE", "il progetto aperto non è in cima ai recenti nelle preferenze");

  const b = await avvia([progettoFuori]);
  await b.pagina.getByRole("group", { name: nome, exact: true }).waitFor({ timeout: 15_000 });
  const accesa = await b.pagina.locator("[data-in-registrazione]").count();
  if (accesa !== 0) rosso("REGISTRAZIONE", "attiva dopo il riavvio");
  await (await voce(b.pagina, testi.registraAttiva)).waitFor({ timeout: 10_000 });
  await chiudi(b);
  if (lePreferenze() !== prima) rosso("REGISTRAZIONE", "le preferenze sono cambiate al riavvio");
  rmSync(progettoFuori);
  verde("REGISTRAZIONE", `il segno «${detto}» dopo il gesto, nessuno al riavvio (segni ${accesa}), la voce di nuovo «${testi.registraAttiva}», preferenze invariate (${prima === null ? "nessun file" : `${Buffer.byteLength(prima)} byte`})`);
}

/** Una corsa del vettore di 1000 elementi, misurata come nella prova nei motori: la risposta della pagina (un giro di
 * andata e ritorno) due secondi dopo F5 e alla fine, il fotogramma più lungo dal tasto alla fine (un campionatore
 * nella pagina, acceso prima di F5, che conta anche i fotogrammi: senza fotogrammi il suo «più lungo» non direbbe
 * nulla), «Ferma» dal tasto alla colonna chiusa; la riga sopra la tabella e le colonne dell'intestazione dicono la
 * forma che si vedeva. */
async function corsaDelVettore(pagina: Page, testi: (typeof dizionari)[Lingua], forma: string) {
  const stato = () => pagina.locator("[data-stato-esecuzione]").textContent({ timeout: 5_000 }).catch(() => "");
  const risposta = async () => {
    const t0 = Date.now();
    await pagina.evaluate(() => 1);
    return Date.now() - t0;
  };
  const attendiStato = async (atteso: string, ms: number) => {
    let visto: string | null = "";
    for (const fine = Date.now() + ms; Date.now() < fine && visto !== atteso; ) {
      visto = await stato();
      if (visto !== atteso) await Bun.sleep(100);
    }
    return visto ?? "";
  };
  await pagina.getByRole("region", { name: testi.vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
  await pagina.evaluate(() => {
    const w = window as unknown as { __peggiore: number; __fotogrammi: number };
    w.__peggiore = 0;
    w.__fotogrammi = 0;
    let prima = performance.now();
    const giro = (t: number) => {
      w.__peggiore = Math.max(w.__peggiore, t - prima);
      w.__fotogrammi++;
      prima = t;
      requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
  });
  const partenza = Date.now();
  await pagina.keyboard.press("F5");
  await Bun.sleep(2_000);
  const misure: { cosa: string; ms: number }[] = [{ cosa: "risposta 2 s dopo F5", ms: await risposta() }];
  const finale = await attendiStato(testi.statoFinita, 120_000);
  const corsa = Date.now() - partenza;
  if (finale !== testi.statoFinita) rosso("VETTORE", `${forma}: dopo ${corsa} ms lo stato è «${finale}» invece di «${testi.statoFinita}»; misure finora ${JSON.stringify(misure)}`);
  const campionatore = await pagina.evaluate(() => {
    const w = window as unknown as { __peggiore: number; __fotogrammi: number };
    return { peggiore: Math.round(w.__peggiore), fotogrammi: w.__fotogrammi };
  });
  misure.push({ cosa: `fotogramma più lungo dal tasto alla fine (${campionatore.fotogrammi} fotogrammi in ${corsa} ms)`, ms: campionatore.peggiore });
  misure.push({ cosa: "risposta alla fine", ms: await risposta() });
  const vista = await pagina.evaluate(() => {
    const spiega = document.querySelector("[data-spiega]");
    return { spiegazione: spiega?.textContent ?? null, colonne: spiega?.parentElement?.querySelector("thead tr")?.children.length ?? 0, righe: document.querySelectorAll("table[data-traccia] tbody tr[data-riga]").length };
  });
  const t = Date.now();
  await pagina.keyboard.press("Shift+F5");
  const fermata = await attendiStato(testi.statoPronto, 120_000);
  misure.push({ cosa: "«Ferma»", ms: Date.now() - t });
  if (fermata !== testi.statoPronto) rosso("VETTORE", `${forma}: dopo «Ferma» lo stato è «${fermata}» invece di «${testi.statoPronto}»`);
  const descritte = `${forma}: ${misure.map((m) => `${m.cosa} ${m.ms} ms`).join(", ")}`;
  const peggiore = Math.max(...misure.map((m) => m.ms));
  if (peggiore > SOGLIA_MS) rosso("VETTORE", `la finestra non risponde entro ${SOGLIA_MS} ms: ${descritte}`);
  // Controllo positivo del campionatore: una corsa di più di due secondi ha disegnato dei fotogrammi.
  if (campionatore.fotogrammi < 10) rosso("VETTORE", `il campionatore dei fotogrammi non si è acceso (${campionatore.fotogrammi} fotogrammi): ${descritte}`);
  return { descritte, peggiore, ...vista };
}

/** La clausola VETTORE: il programma più pesante per la tabella di traccia che le Impostazioni lasciano eseguire (un
 * vettore di 1000 elementi riempito da un ciclo, lo stesso della prova nei motori), dato come argomento ed eseguito
 * con F5 nelle due forme della tabella: quella predefinita (le colonne dei primi dieci e una per gli altri) e, scelta
 * nelle Impostazioni nella stessa sessione, quella in fila. In ciascuna la finestra risponde entro la soglia. */
async function giroDelVettore(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  writeFileSync(progettoFuori, vettoreRiempito);
  const a = await avvia([progettoFuori]);
  const nome = `${testi.flowchart}: ${JSON.parse(vettoreRiempito).metadata.name}`;
  try {
    await a.pagina.getByRole("group", { name: nome, exact: true }).waitFor({ timeout: 15_000 });
  } catch {
    rosso("VETTORE", `il file dato come argomento non si è aperto: manca il flowchart «${nome}»`);
  }
  const predefinita = await corsaDelVettore(a.pagina, testi, "colonne dei primi dieci (predefinita)");
  await nelleImpostazioni(a.pagina, lingua, async (f) => {
    await f.getByRole("tab", { name: testi.impostazioniTabella, exact: true }).click();
    await f.getByRole("radio", { name: testi.formaInFila, exact: true }).check();
  });
  const inFila = await corsaDelVettore(a.pagina, testi, "in fila (scelta nelle Impostazioni)");
  await chiudi(a);
  rmSync(progettoFuori);
  // Le due corse hanno mostrato due forme diverse: la riga che spiega cambia, e in fila le colonne sono meno.
  if (predefinita.spiegazione === null || inFila.spiegazione === null || predefinita.spiegazione === inFila.spiegazione || inFila.colonne >= predefinita.colonne)
    rosso("VETTORE", `le due corse non hanno mostrato le due forme: riga sopra la tabella ${visibile(predefinita.spiegazione ?? undefined)} e ${visibile(inFila.spiegazione ?? undefined)}, colonne ${predefinita.colonne} e ${inFila.colonne}; ${predefinita.descritte}; ${inFila.descritte}`);
  // In ciascuna la tabella ha le sue righe alla fine: la seconda esecuzione, uguale alla prima nel conto dei passi,
  // lasciava la tabella vuota (visto la prima volta sul WebKitGTK della prova Linux, poi in ogni motore).
  if (predefinita.righe === 0 || inFila.righe === 0) rosso("VETTORE", `a esecuzione finita la tabella senza righe: ${predefinita.righe} nella forma predefinita, ${inFila.righe} in fila`);
  verde(
    "VETTORE",
    `in «${lingua}», F5 sul vettore di 1000 elementi riempito da un ciclo, dato come argomento; ${predefinita.descritte} (${predefinita.colonne} colonne); ${inFila.descritte} (${inFila.colonne} colonne); righe disegnate alla fine ${predefinita.righe} e ${inFila.righe}; il più lungo ${Math.max(predefinita.peggiore, inFila.peggiore)} ms, margine ${Math.round((100 * (SOGLIA_MS - Math.max(predefinita.peggiore, inFila.peggiore))) / SOGLIA_MS)}% (soglia ${SOGLIA_MS} ms) | controllo positivo: le due forme diverse (la riga sopra la tabella e le colonne), il campionatore acceso`,
  );
}

/** `conta(n)`: dà 0 se `n` è 0, altrimenti `conta(n - 1) + 1`; il programma principale scrive `conta(fino)`. Con 499 le
 * chiamate in corso arrivano a 500, il tetto; con 500 la cinquecentunesima si ferma. */
const contaFino = (fino: number): string =>
  JSON.stringify({
    format: "algodesign",
    schema_version: 2,
    metadata: { name: `conta fino a ${fino}` },
    functions: [
      { id: "f1", kind: "main", data: [{ name: "r", type: "integer" }], body: [{ id: "b1", kind: "assignment", target: "r", value: `conta(${fino})` }, { id: "b2", kind: "write", values: ["r"], newline: true }], end: { id: "b3" } },
      {
        id: "f2",
        kind: "function",
        name: "conta",
        return_type: "integer",
        data: [
          { name: "n", type: "integer", parameter: "value" },
          { name: "s", type: "integer" },
        ],
        body: [{ id: "b4", kind: "if", condition: "n == 0", then: [{ id: "b5", kind: "assignment", target: "s", value: "0" }], else: [{ id: "b6", kind: "assignment", target: "s", value: "conta(n - 1) + 1" }] }],
        end: { id: "b7", return_value: "s" },
      },
    ],
  });

/** Una corsa di `conta(fino)` data come argomento, con F5: lo stato alla fine, il testo della pagina e i nomi di «Dove
 * sei», con la risposta della pagina alla fine. */
async function corsaDellaRicorsione(lingua: Lingua, fino: number) {
  const testi = dizionari[lingua];
  writeFileSync(progettoFuori, contaFino(fino));
  const a = await avvia([progettoFuori]);
  const nome = `${testi.flowchart}: conta fino a ${fino}`;
  try {
    await a.pagina.getByRole("group", { name: nome, exact: true }).waitFor({ timeout: 15_000 });
  } catch {
    rosso("RICORSIONE", `il file dato come argomento non si è aperto: manca il flowchart «${nome}»`);
  }
  const stato = () => a.pagina.locator("[data-stato-esecuzione]").textContent({ timeout: 5_000 }).catch(() => "");
  const finali = [testi.statoFinita, testi.statoFermataDaUnErrore];
  await a.pagina.getByRole("region", { name: testi.vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
  const partenza = Date.now();
  await a.pagina.keyboard.press("F5");
  let visto: string | null = "";
  for (const fine = Date.now() + 60_000; Date.now() < fine && !finali.includes(visto ?? ""); ) {
    visto = await stato();
    if (!finali.includes(visto ?? "")) await Bun.sleep(100);
  }
  const corsa = Date.now() - partenza;
  const t0 = Date.now();
  await a.pagina.evaluate(() => 1);
  const risposta = Date.now() - t0;
  const pagina = (await a.pagina.locator("body").innerText()) ?? "";
  // La console sola: il numero sta anche nel flowchart e nel nome del progetto.
  const console = (await a.pagina.locator('[role="log"]').innerText().catch(() => "")) ?? "";
  const dove = await a.pagina.locator("[data-dove-sei] button").allTextContents();
  await chiudi(a);
  rmSync(progettoFuori);
  return { stato: visto ?? "", corsa, risposta, pagina, console, dove };
}

/** La clausola RICORSIONE: il tetto della ricorsione nella WebView2 vera (vedi in testa). */
async function giroDellaRicorsione(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  const breve = testoDelMessaggio(lingua, "recursion_too_deep", false).breve;
  const sotto = await corsaDellaRicorsione(lingua, 499);
  if (sotto.stato !== testi.statoFinita) rosso("RICORSIONE", `conta(499): lo stato è «${sotto.stato}» invece di «${testi.statoFinita}» (controllo positivo: il tetto non deve scattare prima)`);
  if (!sotto.console.split("\n").some((r) => r.trim() === "499")) rosso("RICORSIONE", `conta(499): la console non ha la riga 499 (ha ${JSON.stringify(sotto.console)})`);
  const oltre = await corsaDellaRicorsione(lingua, 500);
  if (oltre.stato !== testi.statoFermataDaUnErrore) rosso("RICORSIONE", `conta(500): lo stato è «${oltre.stato}» invece di «${testi.statoFermataDaUnErrore}»`);
  if (!oltre.pagina.includes(breve)) rosso("RICORSIONE", `conta(500): la pagina non ha il messaggio «${breve}»`);
  const nascoste = riempi(testi.doveSeiNascoste, { n: "496" });
  if (oltre.dove.length !== 6 || oltre.dove[2] !== nascoste) rosso("RICORSIONE", `conta(500): «Dove sei» è ${JSON.stringify(oltre.dove)} invece del principio, «${nascoste}» e la fine`);
  const peggiore = Math.max(sotto.risposta, oltre.risposta);
  if (peggiore > SOGLIA_MS) rosso("RICORSIONE", `la pagina non risponde entro ${SOGLIA_MS} ms alla fine: ${sotto.risposta} e ${oltre.risposta} ms`);
  verde(
    "RICORSIONE",
    `in «${lingua}», conta(499) finita in ${sotto.corsa} ms con 499 nella console; conta(500) «${oltre.stato}» in ${oltre.corsa} ms, col messaggio «${breve}», «Dove sei» ${JSON.stringify(oltre.dove)}; risposta alla fine ${sotto.risposta} e ${oltre.risposta} ms (soglia ${SOGLIA_MS} ms) | controllo positivo: conta(499) finisce senza errore`,
  );
}

/** La clausola GUIDA: sulla WebView2 vera, «Guida per lo studente» dal menu «Aiuto» apre la finestra della guida col
 * suo titolo e l'indice coi capitoli del Markdown della lingua dell'interfaccia (quello di `docs/` senza le àncore, che
 * il build porta dentro l'app); Esc la chiude. F1, mandato come messaggio alla finestra d'input (la via dei tasti veri,
 * che arriva agli acceleratori del motore: i tasti via CDP no), la riapre, e il motore non fa altro: le pagine sono le
 * stesse e l'indirizzo non cambia. «Per cominciare» la apre sul primo progetto passo per passo, in cima al testo col
 * fuoco sul titolo; Esc la chiude e il fuoco torna al menu «Aiuto». Controlli positivi: prima del clic la guida non c'è;
 * lo stesso F1 su una pagina senza l'app (`about:blank`, senza nessun fermo) arriva alla pagina e il motore non apre
 * nulla nemmeno lì: F1 non è un acceleratore della WebView2. */
async function giroDellaGuida(): Promise<void> {
  const a = await avvia();
  const { lingua } = await linguaMostrata(a.pagina);
  const testi = dizionari[lingua];
  const guida = a.pagina.locator("[data-finestra-guida]");
  const prima = await guida.count();
  if (prima !== 0) rosso("GUIDA", `prima del clic la guida c'è già (${prima}) (controllo positivo)`);
  await a.pagina.getByRole("banner").getByRole("button", { name: testi.menuAiuto, exact: true }).click();
  await a.pagina.getByRole("menu", { name: testi.menuAiuto, exact: true }).getByRole("menuitem", { name: testi.guida, exact: true }).click();
  try {
    await guida.getByRole("heading", { name: testi.guidaTitolo, exact: true }).waitFor({ timeout: 10_000 });
  } catch {
    rosso("GUIDA", `dal menu «${testi.menuAiuto}» la guida non si apre col titolo «${testi.guidaTitolo}» (finestre della guida: ${await guida.count()})`);
  }
  const markdown = readFileSync(join(radice, "..", "docs", fileDelleGuide[lingua]), "utf8");
  const attesi = [...senzaAncore(markdown).matchAll(/^## (.*)$/gm)].map((m) => m[1]!.replace(/[*`]/g, "").trim());
  const capitoli = await guida.getByRole("navigation", { name: testi.guidaIndice, exact: true }).getByRole("button").allTextContents();
  if (attesi.length === 0 || JSON.stringify(capitoli) !== JSON.stringify(attesi)) rosso("GUIDA", `l'indice della guida è ${JSON.stringify(capitoli)} invece dei ${attesi.length} capitoli del Markdown`);
  const chiudiConEsc = async (quando: string) => {
    await a.pagina.keyboard.press("Escape");
    try {
      await guida.waitFor({ state: "detached", timeout: 10_000 });
    } catch {
      rosso("GUIDA", `Esc non chiude la guida (${quando})`);
    }
  };
  await chiudiConEsc("aperta dal menu");
  // F1 come messaggio alla finestra d'input: la guida si riapre, e il motore non apre nient'altro.
  const pagine = () => a.browser.contexts().flatMap((c) => c.pages()).length;
  const [paginePrima, indirizzo] = [pagine(), a.pagina.url()];
  await tastoVero(a.proc.pid, "f1", "GUIDA");
  try {
    await guida.getByRole("heading", { name: testi.guidaTitolo, exact: true }).waitFor({ timeout: 10_000 });
  } catch {
    rosso("GUIDA", `F1 mandato alla finestra non apre la guida (finestre della guida: ${await guida.count()})`);
  }
  await a.pagina.waitForTimeout(1500);
  if (pagine() !== paginePrima || a.pagina.url() !== indirizzo) rosso("GUIDA", `F1 ha aperto altro nel motore: pagine ${paginePrima} → ${pagine()}, indirizzo ${indirizzo} → ${a.pagina.url()}`);
  await chiudiConEsc("aperta con F1");
  // «Per cominciare»: la guida sul primo progetto passo per passo, in cima al testo e col fuoco sul titolo.
  const aiuto = a.pagina.getByRole("banner").getByRole("button", { name: testi.menuAiuto, exact: true });
  await aiuto.click();
  await a.pagina.getByRole("menu", { name: testi.menuAiuto, exact: true }).getByRole("menuitem", { name: testi.perCominciare, exact: true }).click();
  const titolo = guida.locator(`#${idDellAncora(ANCORE_DELL_APP.perCominciare)}`);
  try {
    await titolo.waitFor({ timeout: 10_000 });
  } catch {
    rosso("GUIDA", `«${testi.perCominciare}» non apre la guida sul primo progetto (finestre della guida: ${await guida.count()})`);
  }
  await a.pagina.waitForTimeout(300);
  const comeSta = await titolo.evaluate((h) => {
    const t = h.closest("article")!.getBoundingClientRect();
    return { inCima: Math.abs(h.getBoundingClientRect().top - t.top) < 24, fuoco: h === document.activeElement, testo: h.textContent ?? "" };
  });
  if (!comeSta.inCima || !comeSta.fuoco) rosso("GUIDA", `«${testi.perCominciare}»: il titolo «${comeSta.testo}» ${comeSta.inCima ? "in cima" : "non in cima"} al testo, ${comeSta.fuoco ? "col fuoco" : "senza il fuoco"}`);
  await chiudiConEsc("aperta da «Per cominciare»");
  if (!(await aiuto.evaluate((p) => p === document.activeElement))) rosso("GUIDA", `chiusa la guida di «${testi.perCominciare}», il fuoco non torna al menu «${testi.menuAiuto}»`);
  // Controllo positivo dello stesso livello: su una pagina senza l'app F1 arriva alla pagina, e il motore non apre nulla.
  await a.pagina.goto("about:blank", { timeout: 15_000 });
  await a.pagina.evaluate(() => window.addEventListener("keydown", (e) => Object.assign(window, { __tastoArrivato__: e.key })));
  const [pagineVuote, indirizzoVuoto] = [pagine(), a.pagina.url()];
  await tastoVero(a.proc.pid, "f1", "GUIDA");
  await a.pagina.waitForTimeout(1500);
  const arrivato = await a.pagina.evaluate(() => (window as unknown as { __tastoArrivato__?: string }).__tastoArrivato__ ?? "nessuno");
  if (arrivato !== "F1") rosso("GUIDA", `su about:blank F1 mandato alla finestra non arriva alla pagina (arrivato: ${arrivato}): il controllo positivo non dice nulla`);
  if (pagine() !== pagineVuote || a.pagina.url() !== indirizzoVuoto) rosso("GUIDA", `su about:blank, senza nessun fermo, F1 apre altro nel motore: pagine ${pagineVuote} → ${pagine()}, indirizzo ${indirizzoVuoto} → ${a.pagina.url()}`);
  await chiudi(a);
  verde(
    "GUIDA",
    `in «${lingua}», «${testi.guida}» dal menu «${testi.menuAiuto}» apre la guida col titolo e i ${capitoli.length} capitoli del Markdown nell'indice; Esc la chiude; F1 alla finestra d'input la riapre (pagine ${paginePrima}, indirizzo invariato); «${testi.perCominciare}» la apre su «${comeSta.testo}», in cima e col fuoco, ed Esc torna al menu | controlli positivi: prima del clic la guida non c'è; su about:blank F1 arriva alla pagina e il motore non apre nulla (pagine ${pagineVuote})`,
  );
}

/** La clausola DIMENSIONE: sulla WebView2 vera Ctrl + (via CDP, alla pagina, come F5 nell'ESECUZIONE: il tasto vero lo
 * prova l'utente sulla sua tastiera) porta tutta l'interfaccia al 110% e poi al 125%: il rapporto dei pixel della pagina
 * (`devicePixelRatio`, la scala di Windows per lo zoom della WebView2) diventa 1,25 volte quello d'avvio, il pulsantino
 * della riga di stato dice 125, il file delle preferenze lo contiene; chiusa per PID e riaperta, la pagina nasce al
 * 125% (l'app lo chiede al guscio all'avvio). Ctrl 0 la riporta al rapporto d'avvio e il file a 100; chiusa e riaperta,
 * resta al rapporto d'avvio (la WebView2 non ricorda lo zoom da sé: l'app al 100% non chiede nulla). Controllo
 * positivo: prima dei tasti il pulsantino dice 100 e il rapporto non cambia da solo. */
async function giroDellaDimensione(): Promise<void> {
  const preferenze = join(dati, "preferenze.json");
  const rapporto = (p: Page) => p.evaluate(() => window.devicePixelRatio);
  const passoMostrato = (p: Page) => p.locator("[data-riga-di-stato] [data-dimensione]").getAttribute("data-dimensione");
  /** Aspetta il rapporto dei pixel atteso (al centesimo), fino a 5 secondi. */
  const attendi = async (p: Page, atteso: number, quando: string): Promise<number> => {
    let r = 0;
    for (let i = 0; i < 20; i++) {
      r = await rapporto(p);
      if (Math.abs(r - atteso) < 0.01) return r;
      await Bun.sleep(250);
    }
    rosso("DIMENSIONE", `${quando}: il rapporto dei pixel è ${r} invece di ${atteso}`);
  };
  /** Ctrl col tasto dato, alla pagina, col fuoco sul flowchart. */
  const conCtrl = async (p: Page, tasto: string, lingua: Lingua) => {
    await p.getByRole("region", { name: dizionari[lingua].vistaFlowchart, exact: true }).click({ position: { x: 5, y: 5 } });
    await p.keyboard.down("Control");
    await p.keyboard.press(tasto);
    await p.keyboard.up("Control");
  };
  const a = await avvia();
  const { lingua } = await linguaMostrata(a.pagina);
  const base = await rapporto(a.pagina);
  const passoPrima = await passoMostrato(a.pagina);
  if (passoPrima !== "100") rosso("DIMENSIONE (controllo positivo)", `prima dei tasti il pulsantino dice «${passoPrima}» invece di 100`);
  await Bun.sleep(500);
  if ((await rapporto(a.pagina)) !== base) rosso("DIMENSIONE (controllo positivo)", "il rapporto dei pixel cambia da solo, senza tasti");
  await conCtrl(a.pagina, "+", lingua);
  const al110 = await attendi(a.pagina, base * 1.1, "dopo un Ctrl +");
  await conCtrl(a.pagina, "+", lingua);
  const al125 = await attendi(a.pagina, base * 1.25, "dopo due Ctrl +");
  if ((await passoMostrato(a.pagina)) !== "125") rosso("DIMENSIONE", `dopo due Ctrl + il pulsantino dice «${await passoMostrato(a.pagina)}»`);
  await attendiFile(preferenze, { zoomDellInterfaccia: "125" }, "DIMENSIONE");
  await chiudi(a);
  const b = await avvia();
  const riaperta = await attendi(b.pagina, base * 1.25, "riaperta con 125 nelle preferenze");
  await conCtrl(b.pagina, "0", lingua);
  await attendi(b.pagina, base, "dopo Ctrl 0");
  await attendiFile(preferenze, { zoomDellInterfaccia: "100" }, "DIMENSIONE");
  await chiudi(b);
  const c = await avvia();
  await Bun.sleep(1000);
  const terza = await rapporto(c.pagina);
  if (Math.abs(terza - base) >= 0.01) rosso("DIMENSIONE", `riaperta con 100 nelle preferenze il rapporto dei pixel è ${terza} invece di ${base}: la WebView2 ricorda lo zoom da sé`);
  await chiudi(c);
  verde("DIMENSIONE", `rapporto dei pixel d'avvio ${base}; Ctrl + → ${al110}, Ctrl + → ${al125} (pulsantino 125, file 125); riaperta ${riaperta}; Ctrl 0 → ${base} (file 100); riaperta ${terza} | controllo positivo acceso (prima dei tasti 100, il rapporto fermo)`);
}

/** La clausola RICARICA: con un progetto modificato, F5 mandato come messaggio alla finestra d'input (la via dei
 * tasti veri, che sul codice di prima ricaricava) non ricarica; una ricarica chiesta dalla pagina fa chiedere
 * conferma al motore. */
async function giroDellaRicarica(lingua: Lingua): Promise<void> {
  writeFileSync(progettoFuori, testoDiPartenza);
  const a = await avvia([progettoFuori]);
  await cambiaAutore(a.pagina, lingua, "Ricarica");
  const domande: string[] = [];
  // Le domande del motore si rifiutano, tranne quella che lascia la pagina per il controllo degli acceleratori.
  let accetta = false;
  a.pagina.on("dialog", (d) => {
    domande.push(d.type());
    void (accetta ? d.accept() : d.dismiss()).catch(() => {});
  });
  const segna = () => a.pagina.evaluate(() => Object.assign(window, { __segno__: 1 }));
  /** Il segno lasciato prima c'è ancora («rimasta»), è sparito con la pagina ricaricata, o la pagina non
   * risponde più entro 15 s (visto sul codice che non fermava i tasti). */
  const dopo = async (): Promise<"rimasta" | "ricaricata" | "non risponde"> => {
    try {
      await a.pagina.getByRole("banner").waitFor({ timeout: 15_000 });
      return (await a.pagina.evaluate(() => (window as unknown as { __segno__?: number }).__segno__ ?? null)) !== null ? "rimasta" : "ricaricata";
    } catch {
      const stato = await Promise.race([
        a.pagina.evaluate(() =>
          JSON.stringify({
            segno: (window as unknown as { __segno__?: number }).__segno__ ?? null,
            barre: document.querySelectorAll("header").length,
            finestre: [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].map((d) => d.getAttribute("aria-labelledby") && document.getElementById(d.getAttribute("aria-labelledby")!)?.textContent),
            fuoco: `${document.activeElement?.tagName} ${document.activeElement?.textContent?.slice(0, 40) ?? ""}`,
          }),
        ),
        Bun.sleep(2_000).then(() => "nessuna risposta in 2 s"),
      ]).catch((e: unknown) => `errore: ${String(e).split("\n")[0]}`);
      riga(`  RICARICA, la barra non compare: ${stato}`);
      return "non risponde";
    }
  };
  // Controllo positivo del gesto: la stessa via porta un tasto alla pagina (una lettera nel campo dell'autore).
  const testi = dizionari[lingua];
  await apriProprieta(a.pagina, lingua);
  const autore = a.pagina.getByRole("dialog", { name: testi.progettoTitolo, exact: true }).getByLabel(testi.progettoAutore, { exact: true });
  // La finestra mette il fuoco nel suo primo campo un istante dopo essersi aperta: si aspetta che il fuoco sia
  // dentro, poi lo si porta sull'autore e si controlla che ci resti.
  for (let i = 0; i < 40 && !(await autore.evaluate((el) => el.closest('[role="dialog"]')!.contains(document.activeElement))); i++) await Bun.sleep(50);
  await autore.focus();
  await Bun.sleep(200);
  const sulCampo = await autore.evaluate((el) => el === document.activeElement);
  await tastoVero(a.proc.pid, "z", "RICARICA (controllo positivo)");
  await Bun.sleep(500);
  const scritto = await autore.inputValue();
  if (scritto.toLowerCase() !== "ricaricaz") {
    const fuoco = await a.pagina.evaluate(() => `${document.activeElement?.tagName} «${(document.activeElement as HTMLInputElement | null)?.value ?? ""}»`);
    riga(`  RICARICA, la lettera non è nel campo dell'autore: fuoco sul campo prima del tasto ${sulCampo}, ora su ${fuoco}`);
  }
  await a.pagina.keyboard.press("Escape");
  // F5 non deve arrivare al motore: né una ricarica né la domanda di `beforeunload`, che col progetto modificato
  // fermerebbe la ricarica e farebbe sembrare fermato il tasto (misurato togliendo il fermo di F5).
  await segna();
  const primaDiF5 = domande.length;
  await tastoVero(a.proc.pid, "f5", "RICARICA");
  await Bun.sleep(1_500);
  const conF5 = await dopo();
  const domandeDiF5 = domande.slice(primaDiF5);
  // F5 arrivato alla pagina è «Esegui»: il riferimento parte e aspetta il primo valore. Poi si ferma, per la
  // ricarica chiesta dalla pagina.
  const statoDopoF5 = await a.pagina
    .locator("[data-stato-esecuzione]")
    .textContent({ timeout: 5_000 })
    .catch((e: unknown) => `nessuno stato: ${String(e).split("\n")[0]}`);
  const esegue = statoDopoF5 === riempi(testi.statoChiede, { dato: "n" });
  await a.pagina.keyboard.press("Shift+F5");
  // La rete: una ricarica chiesta dalla pagina, col progetto modificato.
  await segna();
  await a.pagina.evaluate(() => setTimeout(() => location.reload(), 0));
  await Bun.sleep(2_000);
  const restata = (await dopo()) === "rimasta";
  const domandeDellaRete = [...domande];
  // Controllo positivo per corsa, al livello degli acceleratori: su una pagina senza il fermo (`about:blank`) lo
  // stesso messaggio F5 la ricarica (il segno sparisce). Se non la ricarica, il messaggio non raggiunge più gli
  // acceleratori di WebView2 e il verde di F5 qui sopra non proverebbe nulla.
  accetta = true;
  await a.pagina.goto("about:blank", { timeout: 15_000 });
  await a.pagina.evaluate(() => Object.assign(window, { __segno__: 1 }));
  await tastoVero(a.proc.pid, "f5", "RICARICA (controllo positivo degli acceleratori)");
  await Bun.sleep(1_500);
  const segnoVuota = await Promise.race([
    a.pagina.evaluate(() => (window as unknown as { __segno__?: number }).__segno__ ?? null),
    Bun.sleep(5_000).then(() => "nessuna risposta in 5 s"),
  ]).catch((e: unknown) => `errore: ${String(e).split("\n")[0]}`);
  await chiudi(a);
  rmSync(progettoFuori);
  // Il messaggio arriva senza lo stato di Maiusc della tastiera: la lettera può uscire maiuscola.
  if (scritto.toLowerCase() !== "ricaricaz") rosso("RICARICA (controllo positivo)", `il tasto non arriva alla pagina: l'autore vale «${scritto}» invece di «Ricaricaz»`);
  if (conF5 !== "rimasta" || domandeDiF5.length > 0) rosso("RICARICA", `F5 mandato alla finestra è arrivato al motore: pagina ${conF5}, domande del motore ${JSON.stringify(domandeDiF5)}`);
  if (!esegue) rosso("RICARICA", `F5 mandato alla finestra non ha avviato l'esecuzione: stato «${statoDopoF5}»`);
  if (!restata || !domandeDellaRete.includes("beforeunload"))
    rosso("RICARICA", `una ricarica chiesta dalla pagina con modifiche: domande del motore ${JSON.stringify(domandeDellaRete)}, ${restata ? "pagina rimasta" : "pagina ricaricata"}`);
  if (segnoVuota !== null) rosso("RICARICA (controllo positivo degli acceleratori)", `il messaggio F5 non ricarica nemmeno una pagina senza il fermo (segno ${JSON.stringify(segnoVuota)}): non raggiunge gli acceleratori, e il verde di F5 non prova nulla`);
  verde(
    "RICARICA",
    `progetto modificato; F5 mandato alla finestra d'input: nessuna ricarica e nessuna domanda del motore, e l'esecuzione parte («${statoDopoF5}»); una ricarica chiesta dalla pagina: domanda del motore (${domandeDellaRete.join(", ")}), rifiutata, la pagina resta | controlli positivi accesi: la stessa via scrive «${scritto.at(-1)}» nel campo dell'autore, e lo stesso F5 ricarica una pagina senza il fermo (about:blank)`,
  );
}

/** Il testo negli appunti di Windows (letti da PowerShell, non dalla pagina), o `null` se non c'è testo. */
function appunti(): string | null {
  const r = Bun.spawnSync(["powershell", "-NoProfile", "-Command", "[Console]::OutputEncoding = [Text.Encoding]::UTF8; $t = Get-Clipboard -Raw; if ($null -eq $t) { '<nessun testo>' } else { $t }"], { stdout: "pipe", stderr: "pipe" });
  const t = r.stdout.toString().replace(/\r?\n$/, "");
  return t === "<nessun testo>" ? null : t;
}

/** Il motivo per cui gli appunti di Windows non si aprono (l'errore di `OpenClipboard`), o `null` se si aprono. Un'altra
 * applicazione che li tiene aperti per un istante dà lo stesso errore dello schermo bloccato: la sonda riprova cinque
 * volte, a 200 ms l'una dall'altra, prima di dirli negati. */
function appuntiNegati(): string | null {
  const sonda =
    "Add-Type -Namespace Prova -Name Appunti -MemberDefinition '[DllImport(\"user32.dll\", SetLastError=true)] public static extern bool OpenClipboard(System.IntPtr h); [DllImport(\"user32.dll\")] public static extern bool CloseClipboard();'; " +
    "$e = ''; for ($i = 0; $i -lt 5; $i++) { if ([Prova.Appunti]::OpenClipboard([IntPtr]::Zero)) { [void][Prova.Appunti]::CloseClipboard(); $e = 'aperti'; break } else { $e = 'errore ' + [Runtime.InteropServices.Marshal]::GetLastWin32Error(); Start-Sleep -Milliseconds 200 } }; $e";
  const r = Bun.spawnSync(["powershell", "-NoProfile", "-Command", sonda], { stdout: "pipe", stderr: "pipe" });
  const esito = r.stdout.toString().trim();
  return esito === "aperti" ? null : esito === "errore 5" ? "errore 5, accesso negato per cinque volte in un secondo" : esito || `nessuna risposta, ${r.stderr.toString().trim()}`;
}

/** La schermata di blocco di Windows è attiva (il processo LogonUI c'è solo mentre si vede). */
function schermoBloccato(): boolean {
  const r = Bun.spawnSync(["tasklist", "/FI", "IMAGENAME eq LogonUI.exe", "/NH"], { stdout: "pipe", stderr: "pipe" });
  return /LogonUI\.exe/i.test(r.stdout.toString());
}

/** Mette un testo negli appunti di Windows (passato per variabile d'ambiente: nessuna virgoletta da sfuggire). */
function scriviAppunti(testo: string): void {
  Bun.spawnSync(["powershell", "-NoProfile", "-Command", "Set-Clipboard -Value $env:TESTO_DEGLI_APPUNTI"], { env: { ...process.env, TESTO_DEGLI_APPUNTI: testo }, stdout: "pipe", stderr: "pipe" });
}

/** La clausola CODICE: la colonna del codice sulla WebView2 vera; «Copia il codice» mette il codice Python negli appunti di Windows
 * (prima c'era una sentinella); col progetto che si chiama «con» (un nome che Windows riserva) «Salva il codice…» apre prima
 * l'avviso del nome col nome «con (2)», e «Continua» apre la finestra vera del sistema, che propone «con (2).py»; il file
 * scritto è il codice mostrato. Gli appunti dell'utente si rimettono alla fine. */
async function giroDelCodice(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  const progetto = JSON.parse(testoDellaMatrice) as { metadata: { name: string } };
  progetto.metadata.name = "con";
  writeFileSync(progettoFuori, JSON.stringify(progetto, null, 2));
  const nomeDelCodice = "codice di prova";
  const salvato = join(cartellaProva, `${nomeDelCodice}.py`);
  rmSync(salvato, { force: true });
  // La premessa: gli appunti si aprono. Con lo schermo bloccato Windows li nega a ogni processo (accesso negato), e
  // senza questa domanda il rosso diceva «negli appunti c'è null» (misurato: la schermata di blocco attiva).
  const negati = appuntiNegati();
  if (negati !== null) rosso("PREMESSA", `gli appunti di Windows non si aprono (${negati})${schermoBloccato() ? ": lo schermo è bloccato (la schermata di blocco, LogonUI, è attiva)" : ": lo schermo non è bloccato, quindi un'altra applicazione li tiene aperti"}; la clausola CODICE vuole la sessione sbloccata e gli appunti liberi`);
  const dellUtente = appunti();
  const sentinella = `sentinella di AlgoDesign ${Date.now()}`;
  scriviAppunti(sentinella);
  const a = await avvia([progettoFuori]);
  let esito: { righe: number; copiato: string | null; letture: number; avviso: string; campo: string; compilata: string; proposto: string; detto: string; scritto: string | null; testo: string };
  try {
    await a.pagina.getByRole("banner").getByRole("button", { name: testi.pannelloCodice, exact: true }).click();
    const riquadro = a.pagina.getByRole("region", { name: testi.codiceGenerato, exact: true });
    await riquadro.getByRole("tab", { name: testi.linguaggioPython, exact: true }).click();
    const righe = await riquadro.locator("[data-riga]").count();
    const testo = `${(await riquadro.locator("[data-riga] > span:last-child").allTextContents()).map((t) => (t === " " ? "" : t)).join("\n")}\n`;
    const stato = () => a.pagina.locator('output[role="status"]').textContent({ timeout: 5_000 }).catch(() => "");
    const attendiStato = async (atteso: string) => {
      let detto = "";
      for (let i = 0; i < 40 && detto !== atteso; i++) {
        detto = (await stato()) ?? "";
        if (detto !== atteso) await Bun.sleep(250);
      }
      return detto;
    };
    await riquadro.getByRole("button", { name: testi.codiceCopia, exact: true }).click();
    const copiato = await attendiStato(riempi(testi.codiceCopiato, { linguaggio: testi.linguaggioPython }));
    // Chi scrive negli appunti prima li svuota e poi ci mette il testo: letti in mezzo non hanno testo. Si rileggono
    // finché c'è un testo diverso dalla sentinella, per al più 5 s; un rosso dopo l'attesa è un difetto, non la corsa.
    let negliAppunti = appunti();
    let letture = 1;
    for (; (negliAppunti === null || negliAppunti === sentinella) && letture < 20; letture++) {
      await Bun.sleep(250);
      negliAppunti = appunti();
    }
    await riquadro.getByRole("button", { name: testi.codiceSalva, exact: true }).click();
    const avviso = a.pagina.getByRole("dialog", { name: testi.nomeCambiaTitolo, exact: true });
    const avvisoVisto = await avviso.waitFor({ timeout: 10_000 }).then(
      () => "visto",
      () => "non visto",
    );
    const campo = avvisoVisto === "visto" ? await avviso.getByLabel(testi.nomeCambiaCampo, { exact: true }).inputValue() : "";
    if (avvisoVisto === "visto") await avviso.getByRole("button", { name: testi.nomeCambiaContinua, exact: true }).click();
    const compilata = await finestraVera(a.proc.pid, "salva", join(cartellaProva, nomeDelCodice));
    const proposto = (righeDellaFinestraVera[1] ?? "").replace(/^proposto: /, "");
    const detto = await attendiStato(riempi(testi.codiceSalvatoIn, doveSta(join(cartellaProva, `${nomeDelCodice}.py`))));
    esito = { righe, copiato: negliAppunti, letture, avviso: `${avvisoVisto}; ${copiato}`, campo, compilata, proposto, detto, scritto: existsSync(salvato) ? readFileSync(salvato, "utf8") : null, testo };
  } finally {
    await chiudi(a);
    if (dellUtente !== null) scriviAppunti(dellUtente);
    rmSync(progettoFuori, { force: true });
    rmSync(salvato, { force: true });
  }
  if (esito.righe === 0) rosso("CODICE", "la colonna del codice non ha righe");
  // La matrice: la copia col nome coi due cicli, il ciclo delle colonne dentro quello delle righe.
  const dellaMatrice = ["    a: list[list[int]] = [[1, 2], [3, 4]]", "        while _indice2 < 2:", "            b[_indice][_indice2] = a[_indice][_indice2]"];
  const mancanti = dellaMatrice.filter((r) => !esito.testo.split("\n").includes(r));
  if (mancanti.length > 0) rosso("CODICE", `nel Python mostrato mancano le righe della matrice: ${JSON.stringify(mancanti)}`);
  if (esito.copiato === sentinella) rosso("CODICE", `«Copia il codice» non ha cambiato gli appunti di Windows (c'è ancora la sentinella dopo ${esito.letture} letture in 5 s); avviso «${esito.avviso}»`);
  if ((esito.copiato ?? "").replaceAll("\r\n", "\n") !== esito.testo) rosso("CODICE", `negli appunti di Windows c'è ${visibile(esito.copiato ?? undefined)} invece del codice Python mostrato (${esito.letture} letture); avviso «${esito.avviso}»`);
  if (!esito.avviso.startsWith("visto")) rosso("CODICE", `«Salva il codice…» col progetto «con» non ha aperto l'avviso del nome (${esito.avviso})`);
  if (esito.campo !== "con (2)") rosso("CODICE", `nell'avviso il nome proposto è «${esito.campo}» invece di «con (2)»`);
  if (esito.compilata !== "salvato") rosso("CODICE", `la finestra del sistema per salvare il codice non è stata compilata: ${esito.compilata}`);
  // Con le estensioni dei file nascoste (il predefinito di un profilo nuovo) la finestra mostra il nome senza «.py».
  if (esito.proposto !== "con (2).py" && esito.proposto !== "con (2)") rosso("CODICE", `la finestra del sistema proponeva «${esito.proposto}» invece di «con (2).py» (o «con (2)», con le estensioni nascoste)`);
  if (esito.scritto !== esito.testo) rosso("CODICE", `${salvato}: ${esito.scritto === null ? "non scritto" : primaDifferenza(esito.scritto, esito.testo)}; avviso «${esito.detto}»`);
  verde(
    "CODICE",
    `in «${lingua}», la colonna del codice con ${esito.righe} righe di Python; «Copia il codice»: il codice negli appunti di Windows (${Buffer.byteLength(esito.testo)} byte, alla lettura ${esito.letture}); «Salva il codice…» col progetto «con»: l'avviso del nome con «${esito.campo}», poi la finestra vera del sistema che proponeva «${esito.proposto}», e il file scritto uguale al codice mostrato | controllo positivo: prima di «Copia il codice» negli appunti c'era una sentinella`,
  );
}

/** La clausola ACCADEMICO: sulla WebView2 vera «Accademico», spento di partenza, si accende nelle Impostazioni (scheda
 * «Generale»); con un programma che ci sta la sua linguetta mostra il testo del generatore del nucleo, riga per riga;
 * riaperta l'app con un programma che non ci sta, la linguetta c'è ancora (la preferenza) e mostra l'elenco di ciò che
 * manca, voce per voce (frase e posto) come lo costruisce la colonna del codice. Controllo positivo: prima di accenderlo
 * la linguetta non c'è. */
async function giroDiAccademico(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  const delCorpus = (f: string) => readFileSync(join(radice, "casi", "tappa-3", `${f}.algo`), "utf8");
  const progetto = (t: string) => {
    const r = apriProgetto(t);
    if (!r.ok) throw new Error("un file del corpus non si apre");
    return r.progetto;
  };
  const ciSta = delCorpus("tre-livelli");
  const nonCiSta = delCorpus("libreria-dei-voti");
  const g = codiceDi(progetto(ciSta), tetti, "accademico", lingua);
  if (!g.generato) rosso("ACCADEMICO", `tre-livelli non si scrive in «Accademico» nel nucleo (${g.perche})`);
  const righeAttese = (g as Extract<Generato, { generato: true }>).righe.map((r) => r.testo);
  const p = progetto(nonCiSta);
  const m = codiceDi(p, tetti, "accademico", lingua);
  if (m.generato || m.perche !== "non-ci-sta") rosso("ACCADEMICO", "libreria-dei-voti ci sta in «Accademico» nel nucleo");
  const espressione = testiDelDisegno(lingua).espressione ?? ((t: string) => t);
  const nomeDi = (id: string) => {
    const b = trova(p, id);
    if (b) return nomeDelBlocco(b, testi, espressione, p.functions);
    const f = p.functions.find((x) => x.end.id === id)!;
    return partiDellaFine(f, testiDelDisegno(lingua)).map((x) => x.testo).join("");
  };
  const vociAttese = vociDelleMancanze((m as Extract<Generato, { perche: "non-ci-sta" }>).mancanze, p, lingua, testi, nomeDi).map((v) => [v.breve, v.posto]);
  const riquadroDi = (a: Avvio) => a.pagina!.getByRole("region", { name: testi.codiceGenerato, exact: true });
  const linguetteDi = async (a: Avvio) => {
    await a.pagina!.getByRole("banner").getByRole("button", { name: testi.pannelloCodice, exact: true }).click();
    await riquadroDi(a).getByRole("tab").first().waitFor();
    return riquadroDi(a).getByRole("tab").allTextContents();
  };

  writeFileSync(progettoFuori, ciSta);
  let prima: string[];
  let dopo: string[];
  let righe: string[];
  const a = await avvia([progettoFuori]);
  try {
    prima = await linguetteDi(a);
    await nelleImpostazioni(a.pagina, lingua, async (f) => {
      await f.getByRole("tab", { name: testi.impostazioniGenerale, exact: true }).click();
      await f.getByRole("group", { name: testi.linguaggiDelCodice, exact: true }).getByRole("checkbox", { name: testi.linguaggioAccademico, exact: true }).check();
    });
    await riquadroDi(a).getByRole("tab", { name: testi.linguaggioAccademico, exact: true }).click();
    await riquadroDi(a).locator("[data-riga]").first().waitFor();
    righe = (await riquadroDi(a).locator("[data-riga] > span:last-child").allTextContents()).map((t) => (t === " " ? "" : t));
  } finally {
    await chiudi(a);
  }
  if (prima.includes(testi.linguaggioAccademico)) rosso("ACCADEMICO (controllo positivo)", `prima di accenderlo c'è già la linguetta: ${JSON.stringify(prima)}`);
  const diversa = righe.findIndex((r, i) => r !== righeAttese[i]);
  if (righe.length !== righeAttese.length || diversa >= 0)
    rosso("ACCADEMICO", `tre-livelli: ${righe.length} righe invece di ${righeAttese.length}; la prima diversa è la ${diversa + 1}: ${visibile(righe[diversa])} invece di ${visibile(righeAttese[diversa])}`);

  writeFileSync(progettoFuori, nonCiSta);
  let voci: string[][];
  const b = await avvia([progettoFuori]);
  try {
    dopo = await linguetteDi(b);
    await riquadroDi(b).getByRole("tab", { name: testi.linguaggioAccademico, exact: true }).click();
    await riquadroDi(b).locator("[data-mancanza]").first().waitFor();
    voci = await riquadroDi(b)
      .locator("[data-mancanza]")
      .evaluateAll((v) => v.map((x) => [x.firstChild?.textContent ?? "", x.lastElementChild?.textContent ?? ""]));
  } finally {
    await chiudi(b);
    rmSync(progettoFuori, { force: true });
  }
  if (dopo.at(-1) !== testi.linguaggioAccademico) rosso("ACCADEMICO", `dopo il riavvio le linguette sono ${JSON.stringify(dopo)}: «${testi.linguaggioAccademico}» non è l'ultima`);
  const chiave = (v: readonly string[]) => `${v[0]} | ${v[1]}`;
  const mancanti = vociAttese.map(chiave).filter((x) => !voci.map(chiave).includes(x));
  const inPiu = voci.map(chiave).filter((x) => !vociAttese.map(chiave).includes(x));
  if (voci.length !== vociAttese.length || mancanti.length > 0 || inPiu.length > 0)
    rosso("ACCADEMICO", `libreria-dei-voti: ${voci.length} voci invece di ${vociAttese.length}; mancanti ${JSON.stringify(mancanti)}, in più ${JSON.stringify(inPiu)}`);
  verde(
    "ACCADEMICO",
    `in «${lingua}», «${testi.linguaggioAccademico}» acceso nelle Impostazioni: tre-livelli con le ${righe.length} righe del nucleo; dopo il riavvio la linguetta in fondo (${JSON.stringify(dopo)}) e libreria-dei-voti con le ${voci.length} voci di ciò che manca, appaiate una per una | controllo positivo: prima la linguetta non c'era (${JSON.stringify(prima)})`,
  );
}

/** La clausola CHIUSURA: il messaggio di chiusura alla finestra (come la X): senza modifiche chiude, con
 * modifiche la finestra resta e chiede; «Annulla» la lascia aperta e una seconda richiesta chiede di nuovo;
 * «Non salvare» chiude e il file resta com'era; «Salva» salva il file e chiude. Mentre la finestra si chiude
 * dopo la domanda dell'app, il motore non chiede nulla (`beforeunload`). */
async function giroDellaChiusura(lingua: Lingua): Promise<void> {
  const testi = dizionari[lingua];
  writeFileSync(progettoFuori, testoDiPartenza);
  const senza = await avvia([progettoFuori]);
  await chiudiLaFinestraVera(senza.proc.pid);
  if (!(await uscita(senza, 10_000))) rosso("CHIUSURA", "senza modifiche la finestra non si chiude col messaggio di chiusura");

  const partenza = apriProgetto(testoDiPartenza);
  if (!partenza.ok) rosso("CHIUSURA", "il file del corpus non si apre");
  const nome = partenza.progetto.metadata.name;
  /** L'app col progetto modificato (l'autore cambiato), il messaggio di chiusura spedito e la domanda comparsa;
   * le domande del motore si contano (e si rifiutano). */
  async function conLaDomanda(autore: string) {
    const a = await avvia([progettoFuori]);
    const domande: string[] = [];
    a.pagina.on("dialog", (d) => {
      domande.push(d.type());
      void d.dismiss().catch(() => {});
    });
    await cambiaAutore(a.pagina, lingua, autore);
    const conferma = a.pagina.getByRole("alertdialog", { name: riempi(testi.modificheTitolo, { nome }), exact: true });
    const chiede = async (quale: string) => {
      await chiudiLaFinestraVera(a.proc.pid);
      try {
        await conferma.waitFor({ timeout: 10_000 });
      } catch {
        rosso("CHIUSURA", `con modifiche (${quale}) ${(await uscita(a, 2_000)) ? "la finestra si è chiusa senza chiedere" : "la finestra resta ma non chiede"}`);
      }
      if (await uscita(a, 1_500)) rosso("CHIUSURA", `con modifiche (${quale}) la finestra si è chiusa mentre chiedeva`);
    };
    /** Il clic su un comando della domanda: la finestra può chiudersi mentre il clic è ancora in corso, e il suo
     * errore («Target … closed») non conta; decide l'uscita del processo. */
    const clic = (comando: string) =>
      conferma
        .getByRole("button", { name: comando, exact: true })
        .click()
        .catch((e: unknown) => log(`clic su «${comando}» interrotto dalla chiusura: ${String(e).split("\n")[0]}`));
    await chiede("prima richiesta");
    return { a, domande, conferma, chiede, clic };
  }

  // «Annulla», poi una seconda richiesta, poi «Non salvare».
  const con = await conLaDomanda("Chiusura");
  await con.clic(testi.annullaEsc);
  // Una finestra che si chiude interrompe l'attesa («Target … closed»): quell'errore non conta, decide l'uscita del
  // processo (altrimenti «Annulla» che chiude la finestra uscirebbe come un errore della prova, non con il suo
  // rosso). Ogni altro errore, il tempo scaduto compreso, è «Annulla» che non chiude la domanda.
  const nascosta = await con.conferma.waitFor({ state: "hidden", timeout: 5_000 }).then(
    () => null,
    (e: unknown) => String(e).split("\n")[0] ?? "",
  );
  if (await uscita(con.a, 2_000)) rosso("CHIUSURA", "«Annulla» ha chiuso la finestra");
  if (nascosta !== null) rosso("CHIUSURA", `«Annulla» non chiude la domanda: ${nascosta}`);
  await con.chiede("seconda richiesta, dopo «Annulla»");
  await con.clic(testi.modificheNonSalvare);
  if (!(await uscita(con.a, 10_000))) rosso("CHIUSURA", "«Non salvare» non chiude la finestra");
  if (readFileSync(progettoFuori, "utf8") !== testoDiPartenza) rosso("CHIUSURA", `«Non salvare» ha cambiato ${nomeProgetto}`);

  // «Salva»: il file è legato al progetto, si scrive senza chiedere dove, poi la finestra si chiude.
  const autore = "Chiusura salvata";
  const atteso = testoDel({ ...partenza.progetto, metadata: { ...partenza.progetto.metadata, author: autore } });
  const salva = await conLaDomanda(autore);
  await salva.clic(testi.modificheSalva);
  if (!(await uscita(salva.a, 10_000))) rosso("CHIUSURA", "«Salva» non chiude la finestra");
  if (readFileSync(progettoFuori, "utf8") !== atteso) rosso("CHIUSURA", `dopo «Salva» ${nomeProgetto} non contiene i byte attesi`);
  const domande = [...con.domande, ...salva.domande];
  if (domande.length > 0) rosso("CHIUSURA", `domande del motore durante la chiusura dopo la domanda dell'app: ${JSON.stringify(domande)}`);
  rmSync(progettoFuori);
  verde(
    "CHIUSURA",
    `messaggio di chiusura alla finestra: senza modifiche si chiude; con modifiche resta e chiede «${riempi(testi.modificheTitolo, { nome })}»; «Annulla» la lascia aperta e una seconda richiesta chiede di nuovo; «Non salvare» la chiude e il file resta com'era; «Salva» scrive ${Buffer.byteLength(atteso)} byte uguali all'atteso e la chiude; nessuna domanda del motore | controllo positivo: lo stesso messaggio chiude la finestra senza modifiche`,
  );
}

/** La riga di stato della pagina, attesa fino a `ms`: l'ultima vista. */
async function attendiLoStato(pagina: Page, atteso: string, ms = 10_000): Promise<string> {
  let visto = "";
  for (const fine = Date.now() + ms; Date.now() < fine && visto !== atteso; ) {
    visto = (await pagina.locator('output[role="status"]').textContent({ timeout: 2_000 }).catch(() => "")) ?? "";
    if (visto !== atteso) await Bun.sleep(100);
  }
  return visto;
}

/** Un file scritto per intero (lo dice `intero` sui suoi byte), atteso fino a `ms`; altrimenti null. */
async function attendiScritto(percorso: string, intero: (b: Buffer) => boolean, ms: number): Promise<Buffer | null> {
  for (const fine = Date.now() + ms; Date.now() < fine; await Bun.sleep(250)) {
    try {
      const b = readFileSync(percorso);
      if (intero(b)) return b;
    } catch {
      // Non ancora scritto.
    }
  }
  return null;
}

/** L'atteso della STAMPA, scritto a mano prima del codice e misurato in Chromium sulla stessa pagina: con le predefinite
 * della finestra «Stampa» (il solo flowchart) un foglio A4 verticale per ogni foglio del flowchart di ogni funzione,
 * nell'ordine del file: il programma principale su due, le altre su uno (misurato, tutti «a4»). */
function fogliAttesi(lingua: Lingua): FoglioAtteso[] {
  const testi = dizionari[lingua];
  const r = apriProgetto(testoDellaStampa);
  if (!r.ok) rosso("STAMPA", "il riferimento della tappa 3 non si apre");
  const fogliPerFunzione = [2, 1, 1, 1];
  const testa = `${r.progetto.metadata.name} · ${testi.stampaFlowchart}`;
  return r.progetto.functions.flatMap((f, k) =>
    Array.from({ length: fogliPerFunzione[k]! }, (_, i) => ({
      testa: `${testa} · ${nomeNellaStampa(f, testi)}`,
      destra: fogliPerFunzione[k]! > 1 ? riempi(testi.stampaFoglio, { n: String(i + 1), m: String(fogliPerFunzione[k]!) }) : "",
    })),
  );
}

type DallaPagina = { titolo: string; sezioni: FoglioAtteso[]; predefinite: boolean[]; linguaggio: string; lato: Awaited<ReturnType<typeof righeNelLato>>; accese: string[]; fogliDelControllo: number; montata: LaStampata };

/** La pagina stampata nel documento: le sezioni montate (`[data-stampa]`) e le regole `@page` nei fogli adottati. */
type LaStampata = { sezioni: number; regole: number };
const laStampata = (): LaStampata => ({
  sezioni: document.querySelectorAll("[data-stampa]").length,
  regole: document.adoptedStyleSheets.flatMap((f) => [...f.cssRules]).filter((r) => r.cssText.startsWith("@page")).length,
});

/** La clausola ESPORTA, e la parte della STAMPA che si legge con Playwright collegato: col riferimento della tappa 3 e le
 * preferenze tolte (i colori predefiniti, non quelli della PREFERENZE), «Esporta il flowchart…» in SVG e in PNG dalla
 * finestra, la finestra del sistema compilata coi messaggi di Windows; l'SVG uguale byte per byte a quello del nucleo col
 * disegno impaginato con la misura del canvas della WebView2, il PNG decodificato nella pagina (misura = SVG × 2, l'angolo
 * bianco, i pixel del colore dell'inizio e della fine). Poi la pagina preparata della stampa con le predefinite
 * (`window.print` sostituito da un contatore: l'anteprima di Edge bloccherebbe la pagina): le intestazioni dei fogli e le
 * righe del codice nel loro lato alla larghezza della carta; e il PDF del motore con le sue intestazioni sulla pagina di
 * tutti i giorni, il controllo positivo del rilevatore delle scritte del motore. */
async function giroDellEsportazione(lingua: Lingua): Promise<DallaPagina> {
  const testi = dizionari[lingua];
  const r = apriProgetto(testoDellaStampa);
  if (!r.ok) rosso("ESPORTA", "il riferimento della tappa 3 non si apre");
  const p = r.progetto;
  rmSync(join(dati, "preferenze.json"), { force: true });
  writeFileSync(progettoFuori, testoDellaStampa);
  const fileSvg = join(cartellaProva, `${nomeDellImmagineEsportata}.svg`);
  const filePng = join(cartellaProva, `${nomeDellImmagineEsportata}.png`);
  const filePdf = join(cartellaProva, `${nomeDellImmagineEsportata}.pdf`);
  for (const f of [fileSvg, filePng, filePdf]) if (existsSync(f)) rosso("ESPORTA", `${f} c'è già prima dell'esportazione`);
  const a = await avvia([progettoFuori]);
  try {
    const aperto = riempi(testi.apertoIl, { file: nomeProgetto });
    if ((await attendiLoStato(a.pagina, aperto)) !== aperto) rosso("ESPORTA", `il progetto non si è aperto: la riga di stato non dice ${visibile(aperto)}`);
    const esporta = async (formato: "svg" | "png" | "pdf", file: string) => {
      await a.pagina.getByRole("banner").getByRole("button", { name: testi.menuProgetto, exact: true }).click();
      await a.pagina.waitForFunction(() => document.activeElement?.closest('[role="menu"]') != null, undefined, { polling: "raf", timeout: 10_000 });
      await a.pagina.getByRole("menu", { name: testi.menuProgetto, exact: true }).getByRole("menuitem", { name: testi.esportaFlowchart, exact: true }).click();
      const finestra = a.pagina.getByRole("dialog", { name: testi.esportaFlowchartTitolo, exact: true });
      await finestra.getByRole("radio", { name: { svg: testi.esportaFormatoSvg, png: testi.esportaFormatoPng, pdf: testi.esportaFormatoPdf }[formato], exact: true }).check();
      await finestra.getByRole("button", { name: testi.esportaConferma, exact: true }).click();
      const compilata = await finestraVera(a.proc.pid, "salva", join(cartellaProva, nomeDellImmagineEsportata));
      if (compilata !== "salvato") rosso("ESPORTA", `${formato}: la finestra del sistema non è stata compilata: ${compilata}`);
      const avviso = riempi(testi.flowchartEsportatoIn, doveSta(file));
      const detto = await attendiLoStato(a.pagina, avviso);
      const byte = await attendiScritto(file, (b) => b.length > 0, 10_000);
      if (byte === null || detto !== avviso) rosso("ESPORTA", `${formato}: ${byte === null ? `${file} non scritto` : "scritto"}; la riga di stato dice ${visibile(detto)} invece di ${visibile(avviso)}`);
      return byte;
    };
    const svg = (await esporta("svg", fileSvg)).toString("utf8");
    const png = await esporta("png", filePng);
    // Il PDF lo scrive la pagina (canvas e compressione della WebView2): un foglio A4 col disegno.
    const pdfEsportato = await esporta("pdf", filePdf);

    // L'atteso dal nucleo, col disegno impaginato con la misura del canvas della WebView2.
    const carattere = await a.pagina.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--carattere").trim());
    const disegno = await disegnoNelMotore(a.pagina, p.functions[0]!, p.shared_constants ?? [], p.functions, opzioniPredefinite, lingua, p.records ?? []);
    const opzioni = { geometria: geometriaPredefinita, tavolozza: CARTA, carattere, fondoDeiCicli: false };
    const svgAtteso = svgDelDisegno(disegno, opzioni);
    // Controllo positivo del confronto: con un altro colore delle linee l'SVG del nucleo esce diverso.
    const svgAltro = svgDelDisegno(disegno, { ...opzioni, tavolozza: { ...CARTA, linea: "#9aa3ad" } });
    if (svgAltro === svgAtteso) rosso("ESPORTA (controllo positivo)", "l'SVG con un altro colore delle linee è uguale: il confronto non sa dire no");
    if (svg !== svgAtteso) rosso("ESPORTA", `l'SVG esportato (${Buffer.byteLength(svg)} byte) non è quello del nucleo (${Buffer.byteLength(svgAtteso)} byte): ${primaDifferenza(svg, svgAtteso)}`);
    const [, , larghezza, altezza] = /viewBox="([^"]+)"/.exec(svgAtteso)![1]!.split(" ").map(Number);
    const attesa = misuraDelPng(larghezza!, altezza!);
    const alFattore1 = misuraDelPng(larghezza!, altezza!, 1);
    const colore = [1, 3, 5].map((i) => parseInt(CARTA.forme.inizioEFine.slice(i, i + 2), 16));
    const firma = Buffer.from(png.subarray(0, 8)).toString("hex") === "89504e470d0a1a0a";
    const letto = await a.pagina.evaluate(
      async ({ base64, colore }) => {
        const byte = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
        const immagine = await createImageBitmap(new Blob([byte], { type: "image/png" }));
        const canvas = new OffscreenCanvas(immagine.width, immagine.height);
        const contesto = canvas.getContext("2d")!;
        contesto.drawImage(immagine, 0, 0);
        const d = contesto.getImageData(0, 0, immagine.width, immagine.height).data;
        let simili = 0;
        for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i]! - colore[0]!) <= 3 && Math.abs(d[i + 1]! - colore[1]!) <= 3 && Math.abs(d[i + 2]! - colore[2]!) <= 3 && d[i + 3] === 255) simili++;
        return { larghezza: immagine.width, altezza: immagine.height, angolo: [...d.subarray(0, 4)], simili };
      },
      { base64: png.toString("base64"), colore },
    );
    const difettiDelPng = [
      ...(firma ? [] : ["senza la firma PNG"]),
      ...(letto.larghezza !== attesa.larghezza || letto.altezza !== attesa.altezza ? [`${letto.larghezza} × ${letto.altezza} pixel invece di ${attesa.larghezza} × ${attesa.altezza}`] : []),
      ...(letto.angolo.join(",") !== "255,255,255,255" ? [`l'angolo ${JSON.stringify(letto.angolo)} invece del bianco opaco`] : []),
      ...(letto.simili < 100 ? [`${letto.simili} pixel del colore dell'inizio e della fine (${CARTA.forme.inizioEFine})`] : []),
    ];
    if (alFattore1.larghezza === attesa.larghezza) rosso("ESPORTA (controllo positivo)", "la misura al fattore 1 è uguale a quella al doppio");
    if (difettiDelPng.length > 0) rosso("ESPORTA", `il PNG: ${difettiDelPng.join("; ")}`);
    // Il PDF: un foglio A4 nel verso del disegno (orizzontale se è più largo che alto), l'immagine tutta dentro il foglio
    // e fitta almeno 295 pixel per pollice della sua misura sulla carta (l'app la vuole a 300), il lettore senza errori.
    // La misura sulla carta si legge dal PDF (la riga `cm` del contenuto), non dal codice dell'app che la calcola. Il
    // primo criterio, «almeno il doppio della misura del disegno», era sbagliato: il disegno sul foglio è ridotto per
    // starci (misurato il 03/12: 957 pixel di disegno, 1733 nel PDF, cioè 300 per pollice su 416 punti).
    const pdfLetto = leggiPdf(pdfEsportato);
    const versoAtteso = larghezza! > altezza! ? "o" : "v";
    const delVerso = (v: "o" | "v", box: readonly number[]) => Math.abs(box[2]! - A4[v][0]) <= 1 && Math.abs(box[3]! - A4[v][1]) <= 1;
    const testoDelPdf = pdfEsportato.toString("latin1");
    const immagine = /\/Width (\d+) \/Height (\d+)/.exec(testoDelPdf);
    const pixelLarghi = immagine ? Number(immagine[1]) : 0;
    const posta = /q ([\d.]+) 0 0 ([\d.]+) ([\d.]+) ([\d.]+) cm \/Im0 Do Q/.exec(testoDelPdf);
    const [sullaCartaW, sullaCartaH, x0, y0] = posta ? posta.slice(1).map(Number) : [0, 0, 0, 0];
    const perPollice = sullaCartaW! > 0 ? (pixelLarghi / sullaCartaW!) * 72 : 0;
    const foglio = pdfLetto.pagine[0]?.mediaBox ?? [0, 0, 0, 0];
    const dentro = posta !== null && x0! >= 0 && y0! >= 0 && x0! + sullaCartaW! <= foglio[2]! + 0.01 && y0! + sullaCartaH! <= foglio[3]! + 0.01;
    const difettiDelPdfEsportato = [
      ...pdfLetto.errori.map((e) => `lettore: ${e}`),
      ...(pdfLetto.pagine.length !== 1 ? [`${pdfLetto.pagine.length} fogli invece di 1`] : []),
      ...(pdfLetto.pagine[0] && !delVerso(versoAtteso, pdfLetto.pagine[0].mediaBox) ? [`il foglio ${JSON.stringify(pdfLetto.pagine[0].mediaBox)} invece di A4 ${versoAtteso === "o" ? "orizzontale" : "verticale"}`] : []),
      ...(posta === null ? ["nel contenuto manca la riga che mette l'immagine sul foglio"] : []),
      ...(posta !== null && !dentro ? [`l'immagine (${sullaCartaW}×${sullaCartaH} punti a ${x0}, ${y0}) esce dal foglio ${JSON.stringify(foglio)}`] : []),
      ...(perPollice < 295 ? [`l'immagine ha ${pixelLarghi} pixel su ${sullaCartaW} punti: ${perPollice.toFixed(0)} per pollice, meno di 295`] : []),
    ];
    // Controllo positivo del giudizio della densità: con metà dei pixel (l'immagine che il canvas desse a metà) è rosso.
    if (perPollice > 0 && perPollice / 2 >= 295) rosso("ESPORTA (controllo positivo)", `a metà dei pixel il PDF avrebbe ancora ${(perPollice / 2).toFixed(0)} pixel per pollice: il giudizio della densità non sa dire no`);
    // Controllo positivo del giudizio del verso: lo stesso foglio non è dell'altro verso.
    if (pdfLetto.pagine[0] && delVerso(versoAtteso === "o" ? "v" : "o", pdfLetto.pagine[0].mediaBox)) rosso("ESPORTA (controllo positivo)", "il foglio del PDF è dei due versi insieme: il giudizio del verso non sa dire no");
    if (difettiDelPdfEsportato.length > 0) rosso("ESPORTA", `il PDF (${pdfEsportato.length} byte): ${difettiDelPdfEsportato.join("; ")}`);
    // La misura del canvas più grande che dà il PNG, nella WebView2 del programma: una misura, non una prova.
    riga(`  ${rigaDellaMisura(`WebView2 ${a.browser.version()}`, await a.pagina.evaluate(misuraDelCanvas))}`);
    verde(
      "ESPORTA",
      `in «${lingua}», «${testi.esportaFlowchart}» del programma principale del riferimento della tappa 3, la finestra del sistema compilata coi messaggi di Windows: l'SVG (${Buffer.byteLength(svg)} byte) uguale byte per byte a quello del nucleo col disegno misurato nel canvas della WebView2 (viewBox ${larghezza} × ${altezza}); il PNG (${png.length} byte) decodificato nella pagina: ${letto.larghezza} × ${letto.altezza} pixel, l'angolo bianco, ${letto.simili} pixel del colore dell'inizio e della fine; il PDF (${pdfEsportato.length} byte) scritto dalla pagina: un foglio A4 ${versoAtteso === "o" ? "orizzontale" : "verticale"}, l'immagine di ${pixelLarghi} pixel su ${sullaCartaW} punti (${perPollice.toFixed(0)} per pollice), dentro il foglio | controllo positivo: con un altro colore delle linee l'SVG del nucleo è diverso, al fattore 1 il PNG sarebbe ${alFattore1.larghezza} × ${alFattore1.altezza}, il foglio del PDF non è dell'altro verso`,
    );

    // La STAMPA con Playwright collegato. Prima il controllo positivo del rilevatore delle scritte del motore: il PDF
    // della pagina di tutti i giorni (nessun riquadro di margine occupato) con le intestazioni del motore.
    const titolo = await a.pagina.title();
    const cdp = await a.pagina.context().newCDPSession(a.pagina);
    const { data } = (await cdp.send("Page.printToPDF", { displayHeaderFooter: true, printBackground: true })) as { data: string };
    await cdp.detach();
    const controllo = leggiPdf(Buffer.from(data, "base64"));
    const accese = [...new Set(controllo.pagine.flatMap((g) => scritteDiEdge(g.righe, titolo)))];
    await a.pagina.evaluate(() => {
      const w = window as unknown as { __stampe__: number };
      w.__stampe__ = 0;
      window.print = () => {
        w.__stampe__++;
      };
    });
    await a.pagina.keyboard.press("Control+p");
    const finestra = a.pagina.getByRole("dialog", { name: testi.stampaTitolo, exact: true });
    const linguaggio = await finestra.getByRole("combobox", { name: testi.stampaLinguaggio, exact: true }).inputValue();
    // Le caselle delle parti, per il loro nome (il testo prima del menu dei linguaggi, in quella del codice).
    const casella = (nome: string) => finestra.locator("label", { has: a.pagina.locator(`xpath=./span/span[1][normalize-space(.)="${nome}"]`) }).getByRole("checkbox");
    const parti = [testi.stampaProgetto, testi.stampaDati, testi.stampaFlowchart, testi.stampaCodice, testi.stampaAffiancati, testi.stampaCasi];
    const predefinite = await Promise.all(parti.map((n) => casella(n).isChecked()));
    await finestra.getByRole("button", { name: testi.stampa, exact: true }).click();
    await a.pagina.waitForFunction(() => (window as unknown as { __stampe__: number }).__stampe__ === 1, undefined, { timeout: 10_000 });
    const sezioni = await a.pagina.locator("[data-stampa] section").evaluateAll((ss) => ss.map((s) => ({ testa: s.getAttribute("data-testa") ?? "", destra: s.getAttribute("data-destra") ?? "" })));
    // Il controllo positivo del rilevatore della pagina dopo l'anteprima: senza la stampa del motore non arriva
    // `afterprint`, e la pagina stampata resta (è il pacchetto che non la toglie).
    const montata = await a.pagina.evaluate(laStampata);
    // Il codice nel suo lato alla larghezza della carta, col carattere della WebView2: una seconda stampa, con gli
    // affiancati scelti (le predefinite hanno il solo flowchart). Prima `afterprint` toglie la pagina della prima.
    await a.pagina.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await a.pagina.waitForFunction(() => document.querySelectorAll("[data-stampa]").length === 0, undefined, { timeout: 10_000 });
    await a.pagina.keyboard.press("Control+p");
    await casella(testi.stampaCodice).check();
    await casella(testi.stampaAffiancati).check();
    await finestra.getByRole("button", { name: testi.stampa, exact: true }).click();
    await a.pagina.waitForFunction(() => (window as unknown as { __stampe__: number }).__stampe__ === 2, undefined, { timeout: 10_000 });
    await a.pagina.emulateMedia({ media: "print" });
    const lato = await righeNelLato(a.pagina);
    await a.pagina.emulateMedia({ media: null });
    return { titolo, sezioni, predefinite, linguaggio, lato, accese, fogliDelControllo: controllo.pagine.length, montata };
  } finally {
    await chiudi(a);
    for (const f of [fileSvg, filePng, filePdf, progettoFuori]) rmSync(f, { force: true });
  }
}

/** L'avviso all'utente, in una finestra di Windows sopra le altre: la prova aspetta il suo «OK» (fino a 10 minuti). */
async function avvisaLUtente(testo: string): Promise<void> {
  const cmd = [
    "powershell",
    "-NoProfile",
    "-Command",
    "Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.MessageBox]::Show($env:AVVISO_DELLA_PROVA, 'AlgoDesign', 'OK', 'Information', 'Button1', 'DefaultDesktopOnly')",
  ];
  log(`$ ${cmd.join(" ")}`);
  const proc = Bun.spawn({ cmd, env: { ...process.env, AVVISO_DELLA_PROVA: testo }, stdout: "ignore", stderr: "ignore" });
  const finito = await Promise.race([proc.exited.then(() => true), Bun.sleep(10 * 60_000).then(() => false)]);
  if (!finito) {
    proc.kill();
    rosso("PREMESSA", "nessuno ha risposto all'avviso della stampa in 10 minuti: la clausola STAMPA vuole l'utente davanti al PC");
  }
}

/** I bersagli CDP dell'anteprima di stampa del motore (`edge://print`), letti dal browser: la pagina, che l'anteprima
 * blocca, non serve. */
async function anteprimeDelMotore(browser: Browser): Promise<string[]> {
  const s = await browser.newBrowserCDPSession();
  try {
    const { targetInfos } = (await s.send("Target.getTargets")) as { targetInfos: { url: string; type: string }[] };
    return targetInfos.filter((t) => /^(edge|chrome):\/\/print/.test(t.url)).map((t) => `${t.type} ${t.url}`);
  } finally {
    await s.detach().catch(() => {});
  }
}

type StatoDellaStampa = LaStampata & { visti: string[]; beforeprint: number; afterprint: number; finestra: string | null };

/** Gli ascoltatori della clausola, dopo quelli dell'app (a bolla sulla `window`): i tasti con Ctrl arrivati, fermati o
 * no, e `beforeprint` e `afterprint`. Si rimettono a ogni documento nuovo. */
async function ascoltaLaStampa(p: Page): Promise<void> {
  await p.evaluate(() => {
    const w = window as unknown as { __tasti__: string[]; __prima__: number; __dopo__: number };
    w.__tasti__ = [];
    w.__prima__ = 0;
    w.__dopo__ = 0;
    addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.ctrlKey) w.__tasti__.push(`${e.shiftKey ? "Ctrl+Maiusc+" : "Ctrl+"}${e.key.toUpperCase()}${e.defaultPrevented ? " fermato" : " passato"}`);
    });
    addEventListener("beforeprint", () => w.__prima__++);
    addEventListener("afterprint", () => w.__dopo__++);
  });
}

/** Lo stato della pagina entro 5 s, o `null` se non risponde (l'anteprima del motore, o la sua finestra di stampa del
 * sistema, la blocca). */
async function statoDellaStampa(p: Page): Promise<StatoDellaStampa | null> {
  const letto = p
    .evaluate(() => {
      const w = window as unknown as { __tasti__?: string[]; __prima__?: number; __dopo__?: number };
      const titolo = document.querySelector('[role="dialog"]')?.getAttribute("aria-labelledby");
      return {
        sezioni: document.querySelectorAll("[data-stampa]").length,
        regole: document.adoptedStyleSheets.flatMap((f) => [...f.cssRules]).filter((r) => r.cssText.startsWith("@page")).length,
        visti: w.__tasti__ ?? [],
        beforeprint: w.__prima__ ?? 0,
        afterprint: w.__dopo__ ?? 0,
        finestra: titolo ? (document.getElementById(titolo)?.textContent ?? null) : null,
      };
    })
    .catch(() => null);
  return Promise.race([letto, Bun.sleep(5_000).then(() => null)]);
}

/** I tasti veri col primo piano (`finestra-vera.ps1 <pid> tasto-vero`); se non partono, la clausola è rossa. */
async function tastiVeri(pid: number, tasti: "ctrl+shift+p" | "esc", clausola: string): Promise<void> {
  const esito = await finestraVera(pid, "tasto-vero", tasti);
  if (esito !== "inviato") rosso(clausola, `i tasti veri «${tasti}» non sono partiti: ${esito}`);
}

/** Le clausole CTRL+MAIUSC+P e DOPO L'ANTEPRIMA, coi tasti veri (primo piano: l'utente è avvisato e non tocca nulla).
 * Col riferimento della tappa 3 e Playwright collegato:
 * - Ctrl+Maiusc+P, che nel motore è la stampa con la finestra del sistema (la pagina così com'è), arriva alla pagina
 *   fermato e apre la finestra «Stampa» dell'app; nessuna anteprima del motore, la pagina risponde, nessun
 *   `beforeprint`. Un tasto che non arriva alla pagina si ripete (tre volte), poi è rosso. Controllo positivo dello
 *   stesso livello, alla fine: lo stesso gesto su `about:blank` (nessun fermo) fa stampare il motore (la pagina non
 *   risponde o l'anteprima c'è);
 * - «Stampa…» della finestra apre l'anteprima di Edge (un bersaglio `edge://print`); Esc vero la chiude; dopo, `afterprint`
 *   è arrivato e nel documento non restano la pagina stampata né le sue regole `@page`. Controllo positivo del
 *   rilevatore: senza la stampa del motore (la pagina preparata della ESPORTA) le vede. */
async function giroDeiTastiDellaStampa(lingua: Lingua, pagina: DallaPagina): Promise<void> {
  const testi = dizionari[lingua];
  if (pagina.montata.sezioni === 0 || pagina.montata.regole === 0)
    rosso("DOPO L'ANTEPRIMA (controllo positivo)", `con la pagina preparata e senza la stampa del motore il rilevatore non la vede: ${JSON.stringify(pagina.montata)}`);
  rmSync(join(dati, "preferenze.json"), { force: true });
  writeFileSync(progettoFuori, testoDellaStampa);
  await avvisaLUtente(
    "Prova sul prodotto: i tasti della stampa.\n\nDopo «OK» si apre AlgoDesign e la prova preme da sé alcuni tasti (Ctrl+Maiusc+P, Esc) portando " +
      "la finestra in primo piano. Non toccare tastiera e mouse finché AlgoDesign non si chiude (circa un minuto): poi arriva l'avviso della stampa.",
  );
  const a = await avvia([progettoFuori]);
  try {
    const aperto = riempi(testi.apertoIl, { file: nomeProgetto });
    if ((await attendiLoStato(a.pagina, aperto)) !== aperto) rosso("CTRL+MAIUSC+P", `il progetto non si è aperto: la riga di stato non dice ${visibile(aperto)}`);

    // Ctrl+Maiusc+P sull'app.
    let dopoIlTasto: StatoDellaStampa | null = null;
    let tentativi = 0;
    while (tentativi < 3 && !dopoIlTasto?.visti.some((v) => v.startsWith("Ctrl+Maiusc+P"))) {
      tentativi++;
      await ascoltaLaStampa(a.pagina);
      await tastiVeri(a.proc.pid, "ctrl+shift+p", "CTRL+MAIUSC+P");
      await Bun.sleep(3_000);
      const anteprime = await anteprimeDelMotore(a.browser);
      dopoIlTasto = await statoDellaStampa(a.pagina);
      if (dopoIlTasto === null || anteprime.length > 0)
        rosso("CTRL+MAIUSC+P", `al tentativo ${tentativi} il motore stampa: ${dopoIlTasto === null ? "la pagina non risponde in 5 s (la finestra di stampa del sistema)" : `anteprime ${JSON.stringify(anteprime)}`}`);
    }
    const arrivati = dopoIlTasto!.visti;
    if (!arrivati.some((v) => v.startsWith("Ctrl+Maiusc+P"))) rosso("CTRL+MAIUSC+P", `il tasto non è arrivato alla pagina in ${tentativi} tentativi (tasti visti ${JSON.stringify(arrivati)}): un gesto non eseguito non è un verde`);
    const difetti = [
      ...(arrivati.includes("Ctrl+Maiusc+P passato") ? ["arrivato alla pagina e non fermato"] : []),
      ...(dopoIlTasto!.finestra !== testi.stampaTitolo ? [`la finestra aperta è ${visibile(dopoIlTasto!.finestra ?? undefined)} invece di «${testi.stampaTitolo}»`] : []),
      ...(dopoIlTasto!.beforeprint > 0 ? [`${dopoIlTasto!.beforeprint} beforeprint`] : []),
    ];
    if (difetti.length > 0) rosso("CTRL+MAIUSC+P", `${difetti.join("; ")} (tasti visti ${JSON.stringify(arrivati)})`);
    await a.pagina.keyboard.press("Escape");

    // La pagina dopo l'anteprima del motore.
    await ascoltaLaStampa(a.pagina);
    await a.pagina.keyboard.press("Control+p");
    await a.pagina.getByRole("dialog", { name: testi.stampaTitolo, exact: true }).getByRole("button", { name: testi.stampa, exact: true }).click();
    let anteprime: string[] = [];
    for (let i = 0; i < 40 && anteprime.length === 0; i++) {
      await Bun.sleep(250);
      anteprime = await anteprimeDelMotore(a.browser);
    }
    if (anteprime.length === 0) rosso("DOPO L'ANTEPRIMA", "dopo «Stampa…» l'anteprima del motore non si è aperta in 10 s");
    const aperte = anteprime.length;
    let chiusa: StatoDellaStampa | null = null;
    for (let i = 0; i < 3 && (chiusa === null || anteprime.length > 0); i++) {
      await tastiVeri(a.proc.pid, "esc", "DOPO L'ANTEPRIMA");
      await Bun.sleep(2_000);
      anteprime = await anteprimeDelMotore(a.browser);
      chiusa = await statoDellaStampa(a.pagina);
    }
    if (chiusa === null || anteprime.length > 0) rosso("DOPO L'ANTEPRIMA", `Esc non chiude l'anteprima del motore: anteprime ${JSON.stringify(anteprime)}, la pagina ${chiusa === null ? "non risponde" : "risponde"}`);
    if (chiusa!.afterprint === 0 || chiusa!.sezioni > 0 || chiusa!.regole > 0)
      rosso("DOPO L'ANTEPRIMA", `chiusa l'anteprima: afterprint ${chiusa!.afterprint}, sezioni della pagina stampata ${chiusa!.sezioni}, regole @page ${chiusa!.regole} (attesi 1 o più, 0, 0)`);

    // Il controllo positivo di Ctrl+Maiusc+P, allo stesso livello: su una pagina senza il fermo il motore stampa.
    await a.pagina.goto("about:blank");
    let stampa = "";
    let arrivatoSulVuoto = false;
    for (let i = 0; i < 3 && stampa === ""; i++) {
      await ascoltaLaStampa(a.pagina);
      await tastiVeri(a.proc.pid, "ctrl+shift+p", "CTRL+MAIUSC+P (controllo positivo)");
      await Bun.sleep(3_000);
      const sulVuoto = await anteprimeDelMotore(a.browser);
      const s = await statoDellaStampa(a.pagina);
      if (s === null) stampa = "la pagina non risponde (la finestra di stampa del sistema)";
      else if (sulVuoto.length > 0) stampa = `anteprime ${JSON.stringify(sulVuoto)}`;
      else arrivatoSulVuoto ||= s.visti.some((v) => v.startsWith("Ctrl+Maiusc+P"));
    }
    if (stampa === "")
      rosso("CTRL+MAIUSC+P (controllo positivo)", `su about:blank, senza il fermo, Ctrl+Maiusc+P ${arrivatoSulVuoto ? "arriva alla pagina ma il motore non stampa" : "non arriva"}: la clausola non vedrebbe il difetto`);
    verde(
      "CTRL+MAIUSC+P",
      `in «${lingua}», coi tasti veri e il primo piano (${tentativi} ${tentativi === 1 ? "tentativo" : "tentativi"}): arrivato alla pagina fermato (${JSON.stringify(arrivati)}), la finestra «${testi.stampaTitolo}» dell'app aperta, nessuna anteprima del motore, la pagina risponde, nessun beforeprint | controllo positivo dello stesso livello: su about:blank lo stesso gesto fa stampare il motore (${stampa})`,
    );
    verde(
      "DOPO L'ANTEPRIMA",
      `«${testi.stampa}» col riferimento della tappa 3: ${aperte} anteprima del motore aperta, chiusa con Esc vero; dopo, afterprint ${chiusa!.afterprint}, nessuna sezione della pagina stampata e nessuna regola @page nel documento | controllo positivo: senza la stampa del motore il rilevatore vede ${pagina.montata.sezioni} pagina stampata e ${pagina.montata.regole} regole @page`,
    );
  } finally {
    await chiudi(a);
    rmSync(progettoFuori, { force: true });
  }
}

/** La pagina preparata dalla ESPORTA, con Playwright collegato, e il rilevatore delle scritte del motore. */
function giudicaLaPaginaPreparata(lingua: Lingua, pagina: DallaPagina): void {
  const testi = dizionari[lingua];
  const attesi = fogliAttesi(lingua);
  const sezioniDiverse = pagina.sezioni.length !== attesi.length || pagina.sezioni.some((s, i) => s.testa !== attesi[i]!.testa || s.destra !== attesi[i]!.destra);
  if (pagina.linguaggio !== "pseudocodice") rosso("STAMPA", `nella finestra «${testi.stampaTitolo}» il linguaggio è «${pagina.linguaggio}» invece dello pseudocodice di partenza`);
  // Le predefinite: Progetto, Dati, Flowchart, Codice, affiancati, Test; il solo flowchart scelto.
  if (pagina.predefinite.join() !== [false, false, true, false, false, false].join()) rosso("STAMPA", `nella finestra «${testi.stampaTitolo}» le parti scelte di partenza sono ${JSON.stringify(pagina.predefinite)} invece del solo flowchart`);
  if (sezioniDiverse) rosso("STAMPA", `la pagina preparata nella WebView2 ha i fogli ${JSON.stringify(pagina.sezioni)} invece di ${JSON.stringify(attesi)}`);
  if (pagina.lato.fuori > 0 || pagina.lato.latiStorti > 0 || pagina.lato.pre === 0) rosso("STAMPA", `il codice nella WebView2, alla larghezza della carta: ${JSON.stringify(pagina.lato)}`);
  const tutte = ["indirizzo", "data", "titolo", "numero"];
  const spente = tutte.filter((s) => !pagina.accese.includes(s));
  if (spente.length > 0) rosso("STAMPA (controllo positivo)", `il PDF del motore con le sue intestazioni (${pagina.fogliDelControllo} fogli, titolo ${visibile(pagina.titolo)}): il rilevatore non vede ${spente.join(", ")}`);
}

/** La clausola STAMPA senza Playwright collegato e la TRACCE (stampa): il profilo della WebView tolto (un profilo
 * nuovo: la sua prima stampa scrive cose che le altre non scrivono), le preferenze tolte; poi la
 * prima fotografia del registro, l'avvio SENZA la porta di debug col riferimento della tappa 3, la seconda fotografia ad
 * app aperta; l'avviso all'utente, che fa Ctrl+P, «Stampa…», «Salva come PDF» nella finestra di stampa di Edge e «Salva»; la prova compila la
 * «Salva con nome», cercata nei soli processi discendenti dell'app (è del runtime WebView2), col percorso del PDF; la
 * terza fotografia dopo la chiusura per PID; il rumore in due intervalli a vuoto. Restituisce il rumore, per la sonda. */
async function giroDellaStampa(lingua: Lingua, pagina: DallaPagina): Promise<Set<string>> {
  const testi = dizionari[lingua];
  const attesi = fogliAttesi(lingua);
  // Prima del profilo nuovo e della prima fotografia del registro: i tasti veri della stampa.
  await giroDeiTastiDellaStampa(lingua, pagina);

  if (existsSync(pdfStampato)) rosso("STAMPA", `${pdfStampato} c'è già prima della stampa`);
  await cancella(join(dati, "webview"));
  rmSync(join(dati, "preferenze.json"), { force: true });
  writeFileSync(progettoFuori, testoDellaStampa);
  const inizio = Date.now();
  const r1 = await fotografaRegistro();
  if (!(await portaLibera())) rosso("PROVA", `la porta ${portaDebug} è occupata prima dell'avvio`);
  const proc = Bun.spawn([eseguibile, progettoFuori], { cwd: cartellaProva, env: ambienteDellApp, stdout: "ignore", stderr: "ignore" });
  aperta = { proc };
  log(`avviato ${eseguibile} SENZA la porta di debug, PID ${proc.pid}`);
  let schermo = "";
  for (let i = 0; i < 60 && schermo !== "libera"; i++) {
    schermo = await finestraVera(proc.pid, "coperta");
    if (schermo !== "libera") await Bun.sleep(500);
  }
  if (schermo !== "libera") rosso("PREMESSA", `la finestra dell'app non si vede (${schermo})`);
  // Nessuna porta di debug: senza Playwright collegato davvero.
  if (!(await portaLibera())) rosso("STAMPA", `la porta ${portaDebug} è aperta: l'avvio della stampa non è senza Playwright`);
  // Il profilo nuovo si scrive all'avvio: la seconda fotografia qualche secondo dopo che la finestra si vede.
  await Bun.sleep(5_000);
  const r2 = await fotografaRegistro();
  // L'avviso solo adesso, a fotografia fatta: chi è svelto finiva i gesti prima che la prova cominciasse a cercare la finestra
  // del file (visto: PDF salvato a mano, e cinque minuti di attesa a vuoto).
  await avvisaLUtente(
    `Prova sul prodotto: la stampa.\n\nAlgoDesign è aperta col progetto «${nomeProgetto}». Dopo «OK» fai tu, senza toccare altro:\n` +
      `1. un clic su AlgoDesign, poi Ctrl+P\n2. «${testi.stampa}» nella finestra «${testi.stampaTitolo}»\n3. nella finestra di stampa di Edge, la destinazione «Salva come PDF»\n4. «Salva»\n\n` +
      "Fermati lì: il nome del file lo scrive la prova, e preme lei. Poi AlgoDesign si chiude da sé e la prova continua per qualche minuto senza di te.",
  );
  riga(`  STAMPA: app aperta SENZA Playwright collegato (PID ${proc.pid}); l'utente fa Ctrl+P, «${testi.stampa}», «Salva come PDF», «Salva». Attesa fino a 5 minuti.`);
  let esito = "";
  for (const fine = Date.now() + 5 * 60_000; Date.now() < fine && proc.exitCode === null; ) {
    esito = await finestraVera(proc.pid, "salva-dai-figli", pdfStampato);
    if (esito === "salvato") break;
  }
  if (proc.exitCode !== null) rosso("STAMPA", `l'app si è chiusa (exit ${proc.exitCode}) prima del PDF`);
  if (esito !== "salvato") rosso("STAMPA", `nessuna finestra «Salva con nome» della stampa compilata in 5 minuti: ${esito}`);
  const pdf = await attendiScritto(pdfStampato, (b) => b.subarray(-1024).toString("latin1").includes("%%EOF"), 30_000);
  await chiudi(aperta);
  const r3 = await fotografaRegistro();
  if (pdf === null) rosso("STAMPA", `la finestra compilata, ma ${pdfStampato} non è arrivato intero in 30 s`);
  // Il PDF si conserva accanto al log, da guardare anche a occhio.
  const conservato = fileLog.replace(/\.log$/, ".pdf");
  cpSync(pdfStampato, conservato);
  rmSync(pdfStampato);
  rmSync(progettoFuori, { force: true });
  const letto = leggiPdf(pdf);
  const difetti = difettiDelPdf(letto, attesi, "v", pagina.titolo);
  // Controllo positivo del giudizio: lo stesso PDF contro l'atteso orizzontale è rosso su ogni foglio.
  const alRovescio = difettiDelPdf(letto, attesi, "o", pagina.titolo).filter((d) => d.includes("invece di A4 orizzontale"));
  if (alRovescio.length !== letto.pagine.length) rosso("STAMPA (controllo positivo)", `contro l'atteso orizzontale ${alRovescio.length} fogli rossi su ${letto.pagine.length}`);
  if (difetti.length > 0) rosso("STAMPA", `il PDF dell'anteprima (${pdf.length} byte, conservato in ${conservato}): ${difetti.join("; ")}`);
  verde(
    "STAMPA",
    `in «${lingua}», le predefinite (il solo flowchart) del riferimento della tappa 3: nella WebView2 con Playwright collegato ${pagina.sezioni.length} fogli preparati con le intestazioni attese; con gli affiancati in pseudocodice scelti, il codice nel suo lato alla larghezza della carta (${pagina.lato.pre} blocchi di codice, il più largo ${(pagina.lato.piuLarga * 100).toFixed(1)}% del lato); senza Playwright collegato, «Salva come PDF» dall'anteprima di Edge con la «Salva con nome» del runtime WebView2 compilata coi messaggi di Windows: ${letto.pagine.length} fogli A4 verticali, ${pdf.length} byte, la nostra intestazione in ogni foglio, nessuna scritta del motore (conservato in ${conservato}) | controlli positivi: nel PDF del motore con le sue intestazioni il rilevatore vede ${pagina.accese.join(", ")}; contro l'atteso orizzontale ogni foglio è rosso`,
  );

  // Il rumore del registro: due intervalli a vuoto lunghi quanto il giro della stampa (almeno 30 s: un intervallo troppo
  // corto non vede chi scrive di rado), con l'app chiusa.
  const durata = Math.max(Date.now() - inizio, 30_000);
  await Bun.sleep(durata);
  const vuoto1 = await fotografaRegistro();
  await Bun.sleep(durata);
  const vuoto2 = await fotografaRegistro();
  const rumore1 = cambiamenti(r3, vuoto1);
  const rumore2 = cambiamenti(vuoto1, vuoto2);
  const rumore = new Set([...rumore1, ...rumore2]);
  // Le tre fotografie: dall'avvio col profilo nuovo e dalla stampa, ciascuna col suo tratto (una chiave tolta all'avvio e
  // rimessa dalla stampa non si vede fra la prima e l'ultima).
  const avvio = cambiamenti(r1, r2);
  const stampa = cambiamenti(r2, r3);
  const nelGiro = new Set([...avvio, ...stampa]);
  const { ammessi, fuori } = giudica(nelGiro, rumore);
  riga(
    `  registro: chiavi ${r3.size}; all'avvio ${avvio.size} cambiamenti, con la stampa ${stampa.size}; ammessi ${ammessi.length} ${elenco(ammessi)}, altri fuori dal rumore ${fuori.length}; rumore ${rumore1.size} + ${rumore2.size} in due intervalli a vuoto di ${Math.round(durata / 1000)} s`,
  );
  log(`  registro, all'avvio: ${elenco(avvio)}`);
  log(`  registro, con la stampa: ${elenco(stampa)}`);
  log(`  registro, rumore: ${elenco(rumore)}`);
  const condivise = fuori.some((c) => c.includes("\\Software\\Microsoft\\EdgeWebView\\") || c === usoDegliScript)
    ? " — fra questi una chiave condivisa con gli altri host WebView2 (EdgeWebView, o il conto d'uso degli script di msedgewebview2.exe; per esempio la ricerca di Windows, SearchHost.exe): rilancia, e se ricompare non è il rumore"
    : "";
  if (fuori.length > 0) rosso("TRACCE (stampa)", `registro dell'utente cambiato intorno alla stampa, fuori dal rumore e dalle voci ammesse: ${elenco(fuori)}${condivise}`);
  const firma = ammessi.filter((c) => dellaStampa.has(c));
  verde(
    "TRACCE (stampa)",
    `da un profilo nuovo, tre fotografie del registro (${avvio.size} cambiamenti all'avvio, ${stampa.size} con la stampa): nessuno fuori dal rumore e dalle voci ammesse; della firma del profilo di Edge ${firma.length} ${elenco(firma)}; ammessi in tutto ${ammessi.length}`,
  );
  return rumore;
}

/** Il controllo positivo del rilevatore del registro E del filtro che decide il giro: `ammesso` provato sulle sue voci e
 * su quelle vicine; poi una chiave della prova aggiunta, e il suo dato cambiato, ciascuno con la sua fotografia, deve
 * uscire da `giudica` come voce non ammessa fuori dal rumore; la lettura dell'export, con un valore troncato. Poi la
 * chiave tolta. */
async function sondaDelRegistro(rumore: Set<string>): Promise<void> {
  if ((await esegui(["reg", "query", chiaveSonda])) === 0) rosso("REGISTRO (controllo positivo)", `${chiaveSonda} esiste già prima della sonda: guardarla e toglierla a mano`);
  const contrassegno = () => crypto.randomUUID();
  const prima = await fotografaRegistro();
  try {
    if ((await esegui(["reg", "add", chiaveSonda, "/v", "contrassegno", "/d", contrassegno(), "/f"])) !== 0) rosso("REGISTRO (controllo positivo)", "reg add della sonda fallito");
    const aggiunta = await fotografaRegistro();
    if ((await esegui(["reg", "add", chiaveSonda, "/v", "contrassegno", "/d", contrassegno(), "/f"])) !== 0) rosso("REGISTRO (controllo positivo)", "reg add del dato cambiato fallito");
    const cambiata = await fotografaRegistro();
    const attese = [
      { ramo: "chiave aggiunta", voce: `${chiaveSondaNellExport} :: <chiave aggiunta>`, visti: cambiamenti(prima, aggiunta) },
      { ramo: "valore cambiato", voce: `${chiaveSondaNellExport} :: "contrassegno"`, visti: cambiamenti(aggiunta, cambiata) },
    ];
    const spenti = attese.filter((a) => !giudica(a.visti, rumore).fuori.includes(a.voce));
    if (spenti.length > 0)
      rosso("REGISTRO (controllo positivo)", `SPENTO: ${spenti.map((a) => `${a.ramo} non giudicato fuori dal rumore e non ammesso (visti ${elenco(a.visti)})`).join("; ")}`);
    // Il filtro, sulle sue voci (accetta) e su quelle vicine (rifiuta): un altro valore della chiave di EdgeUpdate, un
    // altro ramo di un'app di sistema, una lista dei recenti di un'altra estensione e la chiave madre delle liste, una
    // chiave che comincia come la vista delle cartelle senza esserne un ramo, un'altra voce della ricerca di Windows, un
    // altro valore e un'altra estensione della firma del profilo del runtime WebView2, un altro profilo, la sonda.
    const sistema = "HKEY_CURRENT_USER\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\CurrentVersion\\AppModel\\SystemAppData";
    const viste = "HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\SessionInfo\\1\\ApplicationViewManagement";
    const accettate = [
      `${viste}\\W32:0000000000FC087E :: <chiave aggiunta>`,
      `${viste}\\W32:0000000000FC087E :: <chiave tolta>`,
      ...diWindows,
      ...rumoreLento,
      `${sensoreDiMemoria}\\SpaceHistory :: "20261103"`,
      ...dellaStampa,
      ...dellaProva,
      ...[...diWindowsPerChiave].map((k) => `${k} :: "0"`),
      `${sottoChiaviDiWindows[0]}2\\0 :: "MRUListEx"`,
      `${sistema}\\Microsoft.AAD.BrokerPlugin_cw5n1h2txyewy\\HAM\\AUI\\App\\V1\\LU :: "PCT"`,
    ];
    const vicine = [
      `${sensoreDiMemoria} :: "Altro"`,
      `${sensoreDiMemoria}\\SpaceHistory :: "Altro"`,
      `${sensoreDiMemoria}\\Altro :: "20261103"`,
      `HKEY_CURRENT_USER\\Software\\Microsoft\\Windows Script\\Settings\\Telemetry\\msedgewebview2.exe :: "Altro"`,
      usoDegliScript,
      `HKEY_CURRENT_USER\\Software\\Microsoft\\Windows Script\\Settings\\Telemetry\\algodesign.exe :: "JScript9LegacySetScriptStateStarted"`,
      `${viste}\\W32:0000000000FC087E :: "0"`,
      `${viste}\\Altro :: <chiave aggiunta>`,
      `${viste} :: <chiave aggiunta>`,
      `HKEY_CURRENT_USER\\Software\\Microsoft\\EdgeUpdate\\ClientState\\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5} :: "altro"`,
      `${sistema}\\Microsoft.AAD.BrokerPlugin_cw5n1h2txyewy\\Altro :: "0"`,
      `${listeDeiRecenti}\\OpenSavePidlMRU\\exe :: "0"`,
      `${listeDeiRecenti} :: "0"`,
      `${sottoChiaviDiWindows[0]!.slice(0, -1)}Altro :: "0"`,
      `HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Search\\JumplistData :: "Altro"`,
      `${macDelProfilo} :: "altro"`,
      `${macDelProfilo}\\extensions.settings :: "altraestensionedellaprovaaaaaaaaa"`,
      `HKEY_CURRENT_USER\\Software\\Microsoft\\EdgeWebView\\PreferenceMACs\\Altro :: "schedule_to_flush_to_disk"`,
      `${chiaveSondaNellExport} :: "contrassegno"`,
    ];
    const sbagliate = [...accettate.filter((c) => !ammesso(c)).map((c) => `rifiutata ${c}`), ...vicine.filter(ammesso).map((c) => `ammessa ${c}`)];
    if (sbagliate.length > 0) rosso("REGISTRO (controllo positivo)", `il filtro delle voci ammesse: ${sbagliate.join("; ")}`);
    // La lettura dell'export: il primo valore di testo dell'export vero, troncato al suo nome, deve uscire come la sola
    // riga non letta, al suo numero.
    const righe = ultimoExport.split(/\r?\n/);
    const n = righe.findIndex((r) => /^"[^"\\]+"="[^"\\]*"$/.test(r));
    if (n < 0) rosso("REGISTRO (controllo positivo)", "nell'export nessun valore di testo su una riga da troncare");
    const troncato = [...righe.slice(0, n), righe[n]!.slice(0, righe[n]!.indexOf("=")), ...righe.slice(n + 1)].join("\r\n");
    const nonLette = leggiExport(troncato).nonLette;
    if (nonLette.length !== 1 || !nonLette[0]!.startsWith(`${n + 1}: `))
      rosso("REGISTRO (controllo positivo)", `lettura dell'export SPENTA: troncato il valore della riga ${n + 1}, righe non lette ${JSON.stringify(nonLette.slice(0, 3))}`);
    verde(
      "REGISTRO (controllo positivo)",
      `il filtro accetta le sue ${accettate.length} voci e rifiuta le ${vicine.length} vicine | acceso sui due rami, giudicati come il giro: non ammessi, fuori dal rumore (${attese.map((a) => `${a.ramo}: ${a.visti.size} cambiamenti, la sonda fra loro`).join("; ")}) | ` +
        `lettura dell'export accesa (il valore della riga ${n + 1} troncato al nome: 1 riga non letta, quella)`,
    );
  } finally {
    await esegui(["reg", "delete", chiaveSonda, "/f"]);
    if ((await esegui(["reg", "query", chiaveSonda])) === 0) riga(`sonda del registro: NON tolta, togliere a mano ${chiaveSonda}`);
  }
}

async function giroSenzaDati(): Promise<void> {
  await cancella(dati);
  const { soglia, prima } = marcatore("senza data");
  const { opposta, a } = await primoAvvioECambio("TRACCE (controllo positivo)");
  await attendiFile(join(radiciTracce.APPDATA!, identificatore, "preferenze.json"), { lingua: opposta }, "TRACCE (controllo positivo)");
  await chiudi(a);

  const tracce = rileva(prima, soglia);
  descriviTracce(tracce);
  const attese = [join(radiciTracce.LOCALAPPDATA!, identificatore), join(radiciTracce.APPDATA!, identificatore)];
  const spente = attese.flatMap((p) => [
    ...(tracce.conIdentificatore.includes(p) ? [] : [`rilevatore identificatore cieco su ${p}`]),
    ...(tracce.nuove.includes(p) ? [] : [`rilevatore voci nuove cieco su ${p}`]),
  ]);
  if (spente.length > 0) rosso("TRACCE (controllo positivo)", `SPENTO: ${spente.join("; ")}`);
  verde("TRACCE (controllo positivo)", `acceso | senza data\\ entrambi i rilevatori vedono ${attese.join(" e ")}`);
}

// -------------------------------------------------------------------------------------------- giro

log(`=== INIZIO PROVA PORTABILE ${new Date().toISOString()} · bun ${Bun.version} ===`);
console.log(`prova-portabile: log in ${relative(radice, fileLog)}`);
riga(`utente ${userInfo().username} · radici delle tracce ${JSON.stringify(tutteLeRadici)}`);

let esito = 0;
let pulire = false;
let clausolaBuild = "";
try {
  // Prima di ogni lettura delle radici: la cartella temporanea dell'app è nuova a ogni prova.
  await cancella(temporaneaDellApp);
  mkdirSync(temporaneaDellApp, { recursive: true });
  const giaPresenti = cartelleIdentificatore();
  if (giaPresenti.length > 0)
    rosso("PROVA", `radici non alla linea di base, cartelle dell'identificatore già presenti (guardarle e toglierle a mano): ${giaPresenti.join("; ")}`);
  pulire = true;
  clausolaBuild = await costruisci();
  const rumore = await giroPortabile();
  await giroSenzaDati();
  await sondaDelRegistro(rumore);
} catch (e) {
  riga(e instanceof ClausolaRossa ? e.message : `ERRORE DELLA PROVA: ${e instanceof Error ? e.stack : String(e)}`);
  esito = 1;
} finally {
  if (aperta) await chiudi(aperta).catch((e: unknown) => riga(`chiusura dopo il rosso fallita: ${String(e)}`));
  // Le cartelle dell'identificatore comparse durante la prova: si guardano e si cancellano.
  if (pulire) {
    try {
      const tolte = await guardaECancella();
      await cancella(temporaneaDellApp);
      riga(`pulizia: ${tolte.length} cartelle dell'identificatore cancellate, e la cartella temporanea dell'app`);
    } catch (e) {
      esito = 1;
      riga(`pulizia: ROSSA — non cancellate (guardarle e toglierle a mano): ${cartelleIdentificatore().join("; ")} · ${String(e)}`);
    }
  }
}
// Senza rossi, ogni clausola dichiarata deve aver stampato la sua riga verde, nell'ordine dichiarato.
const dichiarate = daEseguire.map(([c]) => c);
if (esito === 0 && verdi.join(" → ") !== dichiarate.join(" → ")) {
  riga(`ESITO: righe verdi delle clausole diverse dalle dichiarate: ${verdi.length} (${verdi.join(" → ")}) invece di ${dichiarate.length} (${dichiarate.join(" → ")})`);
  esito = 1;
}
// Ultima riga, dopo la pulizia: dice le clausole eseguite, nell'ordine, e concorda con l'exit code.
const nellEsito = daEseguire.map(([c, nome]) => (c === "BUILD" ? clausolaBuild : nome));
// Il build saltato ha la sua riga (per l'ordine) ma non è verde: non si conta fra le verdi né fra le clausole eseguite.
const saltato = senzaBuild ? 1 : 0;
riga(esito === 0 ? `ESITO: VERDE (${nellEsito.join(", ")}: ${verdi.length - saltato} righe verdi su ${dichiarate.length - saltato} clausole eseguite${saltato ? ", il build saltato" : ""}${senzaStampa ? `; SENZA le ${coiGesti.length} clausole coi gesti dell'utente (${coiGesti.join(", ")}): non è la prova di una release` : ""})` : "ESITO: ROSSO");
log("=== FINE PROVA PORTABILE ===");
process.exit(esito);
