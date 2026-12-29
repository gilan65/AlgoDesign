//! La stampa per gruppi di fogli, dove il motore dà a ogni stampa un verso solo e non legge le regole `@page`: sul Mac e su
//! Linux. L'interfaccia mostra un gruppo di fogli alla volta e chiede `stampa_gruppo`, che lo stampa su un file coi margini e
//! il verso dati; poi `apri_stampa` compone i gruppi (`composizione.rs`: le righe in alto e in basso sotto il contenuto) e
//! apre il pannello di stampa del sistema sul PDF finito. Il contratto intero è in `ui/stampa/a-gruppi.ts`. Qui ciò che non
//! dipende dal sistema: il posto dei gruppi, il file temporaneo, le attese con una fine, quali fogli chiede chi stampa su
//! Linux. AppKit è in `stampa_mac.rs`, GTK in `stampa_linux.rs`.
//!
//! Il PDF di un gruppo si legge in memoria e il suo file si toglie subito, anche dopo un errore: col pannello aperto non c'è
//! nessun file nostro. I due comandi girano fuori dal filo della finestra (`async`): aspettano il motore e chi stampa, e la
//! finestra intanto risponde.
//!
//! CHE COSA NON FA: fermare una stampa del motore che non finisce (il comando smette di aspettarla e risponde con un
//! errore); guardare se un foglio è vuoto o tagliato.

// Su Windows stampa il motore: lo usano solo le prove.
#![cfg_attr(not(any(target_os = "macos", target_os = "linux")), allow(dead_code))]

use crate::composizione;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::mpsc::{Receiver, RecvTimeoutError};
use std::time::Duration;

/// Un errore della stampa: il genere, che l'interfaccia dice con parole sue, e il dettaglio (`ui/stampa/errore.ts`).
#[derive(Debug, Clone, PartialEq, serde::Serialize)]
pub struct Errore {
    genere: &'static str,
    dettaglio: String,
}

impl Errore {
    /// Un guasto nostro: il dettaglio serve a chi lo cerca, l'interfaccia lo annota e non lo mostra.
    pub fn interno(dettaglio: impl Into<String>) -> Self {
        Errore { genere: "interno", dettaglio: dettaglio.into() }
    }
    /// I fogli non si sono preparati, con le parole del motore o del sistema.
    pub fn sistema(e: impl std::fmt::Display) -> Self {
        Errore { genere: "sistema", dettaglio: e.to_string() }
    }
    /// I fogli non sono arrivati al file o alla stampante scelti, con le parole del sistema.
    #[cfg(any(test, target_os = "linux"))]
    pub fn consegna(e: impl std::fmt::Display) -> Self {
        Errore { genere: "consegna", dettaglio: e.to_string() }
    }
    /// Nessuno dei `fogli` è fra le pagine scelte: il dettaglio è quanti sono.
    #[cfg(any(test, target_os = "linux"))]
    fn intervallo(fogli: usize) -> Self {
        Errore { genere: "intervallo", dettaglio: fogli.to_string() }
    }
}

impl From<composizione::Guasto> for Errore {
    fn from(g: composizione::Guasto) -> Self {
        Errore::interno(g.to_string())
    }
}

/// Come finisce un'operazione di stampa del sistema: riuscita o no (`Ok(false)` è anche «Annulla»), o perché non è partita.
pub type Esito = Result<bool, Errore>;

/// L'evento della pagina che dice un PDF salvato dalla stampa (`eventoDelPdfSalvato` in `ui/file.ts`).
const EVENTO_DEL_PDF: &str = "algodesign-pdf-salvato";

/// Lo script che dà alla pagina il percorso di un PDF salvato dalla stampa, com'è.
pub fn pdf_salvato_alla_pagina(percorso: &Path) -> String {
    let dettaglio = serde_json::to_string(&percorso.to_string_lossy()).unwrap_or_else(|_| "null".into());
    format!("window.dispatchEvent(new CustomEvent('{EVENTO_DEL_PDF}', {{ detail: {dettaglio} }}))")
}

/// L'evento della pagina che dice una stampa non riuscita quando il comando ha già risposto (`eventoDellaStampaNonRiuscita` in
/// `ui/stampa/errore.ts`).
#[cfg(any(test, target_os = "linux"))]
const EVENTO_DELL_ERRORE: &str = "algodesign-stampa-non-riuscita";

/// Lo script che dà alla pagina un errore arrivato dopo la risposta del comando.
#[cfg(any(test, target_os = "linux"))]
fn errore_alla_pagina(errore: &Errore) -> String {
    let dettaglio = serde_json::to_string(errore).unwrap_or_else(|_| "null".into());
    format!("window.dispatchEvent(new CustomEvent('{EVENTO_DELL_ERRORE}', {{ detail: {dettaglio} }}))")
}

/// La fine di un lavoro della stampante, a chi aspetta il dialogo; se non aspetta più (il dialogo si chiude subito, e una
/// stampante di rete può rispondere molto dopo), un errore lo riceve `in_ritardo`: nessun errore si perde.
#[cfg(any(test, target_os = "linux"))]
pub fn di_la_fine(dillo: &std::sync::mpsc::Sender<Esito>, esito: Esito, in_ritardo: &dyn Fn(&Errore)) {
    if let Err(std::sync::mpsc::SendError(Err(e))) = dillo.send(esito) {
        in_ritardo(&e);
    }
}

/// Il file è un PDF: dal pannello del Mac si salva anche un PostScript, e l'avviso direbbe il falso.
fn e_un_pdf(file: &Path) -> bool {
    use std::io::Read;
    let mut inizio = [0; 5];
    std::fs::File::open(file).and_then(|mut f| f.read_exact(&mut inizio)).is_ok() && inizio == *b"%PDF-"
}

/// Chi dice alla pagina il PDF salvato dal pannello o dal dialogo di stampa.
#[cfg(any(target_os = "macos", target_os = "linux"))]
fn dice_il_pdf(finestra: &tauri::WebviewWindow) -> impl Fn(&Path) + Send + 'static {
    let pagina = finestra.clone();
    move |file| {
        if e_un_pdf(file) {
            let _ = pagina.eval(pdf_salvato_alla_pagina(file));
        }
    }
}

/// Quanto si aspetta il motore per un gruppo di fogli: di solito meno di un secondo. Su Linux il motore è molto più lento con
/// tanti fogli (45 secondi per 768, in una macchina virtuale con due processori), e il limite non deve fermare chi lavora.
const LIMITE_DEL_GRUPPO: Duration = Duration::from_secs(if cfg!(target_os = "linux") { 300 } else { 60 });
/// Ogni quanto, a pannello aperto, si guarda se il pannello c'è ancora.
const OGNI_QUANTO: Duration = Duration::from_secs(5);

/// Millimetri in punti tipografici (1/72 di pollice), l'unità dei margini di `NSPrintInfo` e una di quelle di GTK.
fn in_punti(millimetri: f64) -> f64 {
    millimetri * 72.0 / 25.4
}

/// I PDF dei gruppi già stampati, nell'ordine, fino al pannello.
#[derive(Default)]
struct Gruppi {
    contenuto: Vec<Vec<u8>>,
    righe: Vec<Vec<u8>>,
}

impl Gruppi {
    /// La parte dove va il gruppo, se è il suo posto. Il primo del contenuto comincia una stampa nuova: ciò che resta di
    /// quella di prima si butta.
    fn parte(&mut self, parte: &str, indice: u32) -> Result<&mut Vec<Vec<u8>>, Errore> {
        if parte == "contenuto" && indice == 0 {
            *self = Gruppi::default();
        }
        let dove = match parte {
            "contenuto" => &mut self.contenuto,
            "righe" => &mut self.righe,
            altra => return Err(Errore::interno(format!("parte della stampa sconosciuta: {altra}"))),
        };
        if dove.len() != indice as usize {
            return Err(Errore::interno(format!("gruppo {parte} {indice} fuori posto: ce ne sono {}", dove.len())));
        }
        Ok(dove)
    }

    /// Il PDF finito, coi soli fogli `quali` se dati (`composizione::componi`).
    fn composti(&self, quali: Option<&[usize]>) -> Result<Vec<u8>, Errore> {
        let [c, r] = [&self.contenuto, &self.righe].map(|v| v.iter().map(Vec::as_slice).collect::<Vec<_>>());
        Ok(composizione::componi(&c, &r, quali)?)
    }
}

/// Una cartella nuova in `temporanee`, che su Mac e Linux solo chi usa l'app può aprire. Il nome cambia a ogni file: su Linux la
/// cartella delle temporanee è di tutti gli utenti, e una che c'è già può essere di un altro; e un motore che non si aspettava
/// più, se scrive in ritardo, non scrive nel file della stampa dopo.
fn cartella_nuova(temporanee: &Path) -> std::io::Result<PathBuf> {
    static QUANTE: AtomicU32 = AtomicU32::new(0);
    let mut esito = Err(std::io::ErrorKind::AlreadyExists.into());
    for _ in 0..1000 {
        let cartella = temporanee.join(format!("{NOME_DELLA_CARTELLA}{}-{}", std::process::id(), QUANTE.fetch_add(1, Ordering::Relaxed)));
        #[allow(unused_mut)]
        let mut crea = std::fs::DirBuilder::new();
        #[cfg(unix)]
        std::os::unix::fs::DirBuilderExt::mode(&mut crea, 0o700);
        esito = crea.create(&cartella).map(|()| cartella);
        if !esito.as_ref().is_err_and(|e| e.kind() == std::io::ErrorKind::AlreadyExists) {
            break;
        }
    }
    esito
}

/// Un file in una cartella sua dentro `temporanee`, che c'è solo per il tempo di `usa`, anche se finisce con un errore.
fn col_file_temporaneo<T>(temporanee: &Path, usa: impl FnOnce(&Path) -> Result<T, Errore>) -> Result<T, Errore> {
    let cartella = cartella_nuova(temporanee).map_err(Errore::sistema)?;
    let esito = usa(&cartella.join(FILE_DEL_GRUPPO));
    let _ = std::fs::remove_dir_all(&cartella);
    esito
}

/// La stampa in preparazione, fra un comando e l'altro.
#[derive(Default)]
pub struct StampaInCorso(Mutex<Gruppi>);

impl StampaInCorso {
    fn gruppi(&self) -> std::sync::MutexGuard<'_, Gruppi> {
        self.0.lock().unwrap_or_else(|e| e.into_inner())
    }

    /// Un gruppo: `stampa` lo scrive nel file dato, in una cartella di `temporanee` che c'è solo per questo tempo; risponde i
    /// fogli usciti.
    fn gruppo(&self, temporanee: &Path, parte: &str, indice: u32, stampa: impl FnOnce(&Path) -> Result<(), Errore>) -> Result<u32, Errore> {
        self.gruppi().parte(parte, indice)?;
        let pdf = col_file_temporaneo(temporanee, |file| {
            stampa(file)?;
            std::fs::read(file).map_err(|e| Errore::interno(format!("il PDF del gruppo: {e}")))
        })?;
        let fogli = composizione::quanti_fogli(&pdf)?;
        self.gruppi().parte(parte, indice)?.push(pdf);
        u32::try_from(fogli).map_err(|e| Errore::interno(e.to_string()))
    }

    /// I gruppi stampati, che devono essere quanti l'interfaccia dice, e il loro PDF finito; i gruppi escono di qui.
    fn composto(&self, contenuto: u32, righe: u32) -> Result<(Gruppi, Vec<u8>), Errore> {
        let g = std::mem::take(&mut *self.gruppi());
        if (g.contenuto.len(), g.righe.len()) != (contenuto as usize, righe as usize) {
            return Err(Errore::interno(format!("gruppi stampati {} e {}, attesi {contenuto} e {righe}", g.contenuto.len(), g.righe.len())));
        }
        let pdf = g.composti(None)?;
        Ok((g, pdf))
    }
}

/// Quali dei fogli chiesti si stampano, per posto (il primo è dispari).
#[cfg(any(test, target_os = "linux"))]
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Parita {
    Tutti,
    Dispari,
    Pari,
}

/// Che cosa chiede chi stampa nel dialogo di GTK, che a un PDF già fatto non lo applica da sé: i fogli, le copie, l'ordine.
#[cfg(any(test, target_os = "linux"))]
#[derive(Debug, Clone, PartialEq)]
pub struct Scelta {
    /// Gli intervalli di fogli, da 0 ed estremi compresi, come li dà GTK: un estremo sotto zero in fondo è «fino alla fine».
    /// Nessun intervallo: tutti i fogli.
    pub intervalli: Vec<(i32, i32)>,
    pub parita: Parita,
    pub copie: usize,
    /// Le copie una dopo l'altra (1 2 3, 1 2 3), non foglio per foglio (1 1, 2 2, 3 3).
    pub fascicola: bool,
    pub al_contrario: bool,
}

#[cfg(any(test, target_os = "linux"))]
impl Scelta {
    /// I posti (da 0) dei fogli da stampare, nell'ordine, su `quanti`; vuoto se la scelta non ne prende nessuno.
    fn fogli(&self, quanti: usize) -> Vec<usize> {
        let tutti = [(0, -1)];
        let intervalli = if self.intervalli.is_empty() { &tutti[..] } else { &self.intervalli[..] };
        let chiesti = intervalli.iter().flat_map(|(da, a)| {
            let fine = usize::try_from(*a).map_or(quanti, |a| (a + 1).min(quanti));
            usize::try_from(*da).unwrap_or(0)..fine
        });
        let mut fogli: Vec<usize> = chiesti
            .enumerate()
            .filter(|(posto, _)| match self.parita {
                Parita::Tutti => true,
                Parita::Dispari => posto % 2 == 0,
                Parita::Pari => posto % 2 == 1,
            })
            .map(|(_, foglio)| foglio)
            .collect();
        if self.al_contrario {
            fogli.reverse();
        }
        let copie = self.copie.max(1);
        if self.fascicola { fogli.repeat(copie) } else { fogli.iter().flat_map(|f| std::iter::repeat_n(*f, copie)).collect() }
    }
}

/// Il nome proposto per il file, senza ciò che in un nome di file di Linux non può stare o lo nasconderebbe.
#[cfg(any(test, target_os = "linux"))]
fn nome_di_file(nome: &str) -> String {
    let pulito: String = nome.chars().map(|c| if c == '/' || c.is_control() { '-' } else { c }).collect();
    let pulito = pulito.trim().trim_start_matches('.').trim_start();
    // 255 byte al massimo, compresa l'estensione che aggiunge GTK.
    let mut fine = pulito.len().min(200);
    while !pulito.is_char_boundary(fine) {
        fine -= 1;
    }
    if fine == 0 { "AlgoDesign".to_owned() } else { pulito[..fine].to_owned() }
}

/// Come si chiama una cartella temporanea della stampa, prima del numero del processo e di quello della cartella.
const NOME_DELLA_CARTELLA: &str = "algodesign-stampa-";
/// Il file di un gruppo, dentro quella cartella.
const FILE_DEL_GRUPPO: &str = "gruppo.pdf";

/// Toglie da `temporanee` le cartelle della stampa di processi che non ci sono più (`vivo`): un'app chiusa a forza mentre i
/// fogli si preparano lascia la sua. Si toglie solo ciò che la stampa ci mette, il file del gruppo: una cartella con altro
/// dentro, o un collegamento, resta dov'è.
fn togli_le_abbandonate(temporanee: &Path, vivo: impl Fn(u32) -> bool) {
    for voce in std::fs::read_dir(temporanee).into_iter().flatten().flatten() {
        let nome = voce.file_name();
        let Some(pid) = nome.to_str().and_then(|n| n.strip_prefix(NOME_DELLA_CARTELLA)).and_then(|n| n.split('-').next()?.parse().ok()) else { continue };
        if vivo(pid) || !voce.file_type().is_ok_and(|t| t.is_dir()) {
            continue;
        }
        let _ = std::fs::remove_file(voce.path().join(FILE_DEL_GRUPPO));
        // Con altro dentro la cartella non è vuota, e questo non la toglie.
        let _ = std::fs::remove_dir(voce.path());
    }
}

/// All'avvio: via le cartelle della stampa rimaste da un'app chiusa a forza.
#[cfg(any(target_os = "macos", target_os = "linux"))]
pub fn togli_le_cartelle_abbandonate() {
    togli_le_abbandonate(&std::env::temp_dir(), processo_vivo);
}

/// Il processo c'è ancora (anche di un altro utente).
#[cfg(target_os = "linux")]
fn processo_vivo(pid: u32) -> bool {
    Path::new(&format!("/proc/{pid}")).exists()
}

#[cfg(target_os = "macos")]
fn processo_vivo(pid: u32) -> bool {
    // SAFETY: il segnale 0 non arriva a nessuno: chiede solo se il processo c'è.
    let c_e = unsafe { libc::kill(pid as libc::pid_t, 0) } == 0;
    c_e || std::io::Error::last_os_error().raw_os_error() == Some(libc::EPERM)
}

/// Aspetta la fine della stampa di un gruppo, al massimo `limite`.
fn attendi_il_gruppo(fine: &Receiver<Esito>, limite: Duration) -> Result<(), Errore> {
    match fine.recv_timeout(limite) {
        Ok(Ok(true)) => Ok(()),
        Ok(Ok(false)) => Err(Errore::interno("il motore non ha stampato il gruppo")),
        Ok(Err(e)) => Err(e),
        Err(RecvTimeoutError::Timeout) => Err(Errore::interno(format!("il motore non ha finito di stampare in {} secondi", limite.as_secs()))),
        Err(RecvTimeoutError::Disconnected) => Err(Errore::interno("la finestra non ha risposto alla stampa")),
    }
}

/// Aspetta la chiusura del pannello: il tempo lo decide chi stampa. Se la fine non arriva e il pannello non c'è più per due
/// sguardi di fila (`aperto`, uno ogni `ogni`), vale come chiuso: `Stampa…` non deve restare spenta fino al riavvio.
fn attendi_la_chiusura(fine: &Receiver<Esito>, ogni: Duration, mut aperto: impl FnMut() -> bool) -> Result<(), Errore> {
    let mut senza = 0;
    loop {
        match fine.recv_timeout(ogni) {
            Ok(esito) => return esito.map(drop),
            Err(RecvTimeoutError::Disconnected) => return Err(Errore::interno("la finestra non ha aperto il pannello di stampa")),
            Err(RecvTimeoutError::Timeout) => {
                senza = if aperto() { 0 } else { senza + 1 };
                if senza == 2 {
                    return Ok(());
                }
            }
        }
    }
}

/// Un gruppo di fogli: ciò che la pagina mostra adesso, stampato su un file col verso e i margini dati (in millimetri), senza
/// finestre; risponde quanti fogli sono usciti, quando il motore ha finito. `parte` è `contenuto` o `righe` (le righe in alto e
/// in basso, a margini zero), `indice` il posto del gruppo nella sua parte: il primo del contenuto comincia una stampa nuova.
/// Su Windows, dove stampa il motore, risponde con un errore.
#[tauri::command(async)]
#[allow(clippy::too_many_arguments)]
pub fn stampa_gruppo(finestra: tauri::WebviewWindow, stampa: tauri::State<'_, StampaInCorso>, parte: String, indice: u32, orizzontale: bool, sopra: f64, destra: f64, sotto: f64, sinistra: f64) -> Result<u32, Errore> {
    #[cfg(any(target_os = "macos", target_os = "linux"))]
    {
        let da = std::time::Instant::now();
        let margini = [sopra, destra, sotto, sinistra].map(in_punti);
        let fogli = stampa.gruppo(&std::env::temp_dir(), &parte, indice, |file| {
            let (dillo, fine) = std::sync::mpsc::channel();
            let file = file.to_owned();
            finestra
                .with_webview(move |w| {
                    // SAFETY: `with_webview` porta sul filo principale, coi puntatori vivi della vista e della finestra.
                    #[cfg(target_os = "macos")]
                    unsafe {
                        crate::stampa_mac::stampa_su_file(w.inner().cast(), w.ns_window().cast(), &file, orizzontale, margini, dillo)
                    }
                    #[cfg(target_os = "linux")]
                    crate::stampa_linux::stampa_su_file(&w.inner(), &file, orizzontale, margini, dillo);
                })
                .map_err(|e| Errore::interno(e.to_string()))?;
            attendi_il_gruppo(&fine, LIMITE_DEL_GRUPPO)
        });
        eprintln!("stampa: {parte} {indice}, fogli {fogli:?}, {} ms", da.elapsed().as_millis());
        fogli
    }
    #[cfg(not(any(target_os = "macos", target_os = "linux")))]
    {
        let _ = (finestra, stampa, parte, indice, orizzontale, sopra, destra, sotto, sinistra);
        Err(Errore::interno(SENZA_GRUPPI))
    }
}

/// Il pannello di stampa del sistema sul PDF composto dai gruppi già stampati (quanti del contenuto e quanti delle righe),
/// col nome proposto per il file; risponde quando il pannello si è chiuso, dopo la stampa o con «Annulla». Un errore c'è
/// solo se il pannello non si è aperto o, su Linux, se i fogli scelti lì non sono arrivati al file o alla stampante.
#[tauri::command(async)]
pub fn apri_stampa(finestra: tauri::WebviewWindow, stampa: tauri::State<'_, StampaInCorso>, contenuto: u32, righe: u32, nome: String) -> Result<(), Errore> {
    #[cfg(target_os = "macos")]
    {
        let da = std::time::Instant::now();
        let (_, pdf) = stampa.composto(contenuto, righe).inspect_err(|e| eprintln!("stampa: PDF non composto: {e:?}"))?;
        eprintln!("stampa: composti {contenuto} e {righe} gruppi, {} byte, {} ms", pdf.len(), da.elapsed().as_millis());
        let (dillo, fine) = std::sync::mpsc::channel();
        let salvato = Box::new(dice_il_pdf(&finestra));
        finestra
            .with_webview(move |w| {
                // SAFETY: come in `stampa_gruppo`.
                unsafe { crate::stampa_mac::apri_il_pannello(w.ns_window().cast(), &pdf, &nome, salvato, dillo) }
            })
            .map_err(|e| Errore::interno(e.to_string()))?;
        let aperto = || {
            let (dillo, c_e) = std::sync::mpsc::channel();
            // SAFETY: come sopra. Un filo principale occupato non vuol dire un pannello chiuso.
            let chiesto = finestra.with_webview(move |w| {
                let _ = dillo.send(unsafe { crate::stampa_mac::ha_un_foglio(w.ns_window().cast()) });
            });
            chiesto.is_ok() && c_e.recv_timeout(OGNI_QUANTO).unwrap_or(true)
        };
        attendi_la_chiusura(&fine, OGNI_QUANTO, aperto).inspect_err(|e| eprintln!("stampa: pannello non aperto: {e:?}"))
    }
    #[cfg(target_os = "linux")]
    {
        let da = std::time::Instant::now();
        let (gruppi, pdf) = stampa.composto(contenuto, righe).inspect_err(|e| eprintln!("stampa: PDF non composto: {e:?}"))?;
        let fogli = composizione::quanti_fogli(&pdf)?;
        eprintln!("stampa: composti {contenuto} e {righe} gruppi, {fogli} fogli, {} byte, {} ms", pdf.len(), da.elapsed().as_millis());
        // I fogli scelti nel dialogo, in un file che `prendi` apre e che poi non c'è più.
        let consegna = move |scelta: &Scelta, prendi: &dyn Fn(&Path) -> Result<(), Errore>| {
            let quali = scelta.fogli(fogli);
            if quali.is_empty() {
                return Err(Errore::intervallo(fogli));
            }
            let pdf = gruppi.composti(Some(&quali))?;
            eprintln!("stampa: scelti {} fogli su {fogli}, {} byte", quali.len(), pdf.len());
            col_file_temporaneo(&std::env::temp_dir(), |file| {
                std::fs::write(file, &pdf).map_err(Errore::sistema)?;
                prendi(file)
            })
        };
        let (dillo, fine) = std::sync::mpsc::channel();
        let proposto = nome_di_file(&nome);
        let salvato = dice_il_pdf(&finestra);
        let pagina = finestra.clone();
        let in_ritardo = move |e: &Errore| {
            eprintln!("stampa: non riuscita, a dialogo già chiuso: {e:?}");
            let _ = pagina.eval(errore_alla_pagina(e));
        };
        finestra
            .with_webview(move |w| crate::stampa_linux::apri_il_dialogo(&w.inner(), &nome, &proposto, consegna, salvato, in_ritardo, dillo))
            .map_err(|e| Errore::interno(e.to_string()))?;
        attendi_la_chiusura(&fine, OGNI_QUANTO, crate::stampa_linux::dialogo_aperto).inspect_err(|e| eprintln!("stampa: non riuscita: {e:?}"))
    }
    #[cfg(not(any(target_os = "macos", target_os = "linux")))]
    {
        let _ = (finestra, stampa, contenuto, righe, nome);
        Err(Errore::interno(SENZA_GRUPPI))
    }
}

#[cfg(not(any(target_os = "macos", target_os = "linux")))]
const SENZA_GRUPPI: &str = "la stampa per gruppi su questo sistema non c'è";

#[cfg(test)]
mod prove {
    use super::*;
    use std::sync::mpsc::channel;

    const CONTENUTO: &[u8] = include_bytes!("../dati-di-prova/linux-contenuto.pdf");
    const RIGHE: &[u8] = include_bytes!("../dati-di-prova/linux-righe.pdf");

    /// I nomi rimasti in una cartella.
    fn restano(cartella: &Path) -> Vec<String> {
        std::fs::read_dir(cartella).unwrap().map(|v| v.unwrap().file_name().into_string().unwrap()).collect()
    }

    fn scrive(pdf: &[u8]) -> impl FnOnce(&Path) -> Result<(), Errore> + '_ {
        move |file| std::fs::write(file, pdf).map_err(Errore::sistema)
    }

    #[test]
    fn il_percorso_del_pdf_arriva_alla_pagina_intatto() {
        let codice = pdf_salvato_alla_pagina(Path::new("C:\\compiti\\l'orario \"1\".pdf"));
        assert_eq!(codice, r#"window.dispatchEvent(new CustomEvent('algodesign-pdf-salvato', { detail: "C:\\compiti\\l'orario \"1\".pdf" }))"#);
        assert_eq!(pdf_salvato_alla_pagina(Path::new("/home/pino/Città/media.pdf")), r#"window.dispatchEvent(new CustomEvent('algodesign-pdf-salvato', { detail: "/home/pino/Città/media.pdf" }))"#);
    }

    #[test]
    fn si_dice_salvato_solo_un_pdf() {
        let base = crate::cartella_di_prova("stampa-un-pdf");
        let scritto = |nome: &str, byte: &[u8]| {
            std::fs::write(base.join(nome), byte).unwrap();
            e_un_pdf(&base.join(nome))
        };
        assert!(scritto("media.pdf", CONTENUTO));
        assert!(!scritto("media.ps", b"%!PS-Adobe-3.0"));
        assert!(!scritto("vuoto.pdf", b""));
        assert!(!e_un_pdf(&base.join("non c'è.pdf")));
        assert!(!e_un_pdf(&base));
        std::fs::remove_dir_all(&base).unwrap();
    }

    #[test]
    fn i_margini_in_punti() {
        assert_eq!(in_punti(25.4), 72.0);
        // I margini del contenuto, 22 12 17 mm.
        let punti = [22.0, 12.0, 17.0].map(|m| (in_punti(m) * 100.0).round() / 100.0);
        assert_eq!(punti, [62.36, 34.02, 48.19]);
    }

    #[test]
    fn i_gruppi_stampati_diventano_un_pdf_e_nessun_file_resta() {
        let base = crate::cartella_di_prova("stampa-gruppi");
        let s = StampaInCorso::default();
        assert_eq!(s.gruppo(&base, "contenuto", 0, scrive(CONTENUTO)), Ok(1));
        assert_eq!(restano(&base), [""; 0]);
        assert_eq!(s.gruppo(&base, "righe", 0, scrive(RIGHE)), Ok(1));
        assert_eq!(restano(&base), [""; 0]);
        let (gruppi, pdf) = s.composto(1, 1).unwrap();
        assert_eq!(composizione::quanti_fogli(&pdf), Ok(1));
        // I fogli scelti nel dialogo si compongono dagli stessi gruppi.
        assert_eq!(composizione::quanti_fogli(&gruppi.composti(Some(&[0, 0])).unwrap()), Ok(2));
        // I gruppi sono usciti dalla memoria: un secondo pannello senza una stampa nuova non si apre.
        assert_eq!(s.composto(1, 1).err(), Some(Errore::interno("gruppi stampati 0 e 0, attesi 1 e 1")));
        std::fs::remove_dir_all(&base).unwrap();
    }

    #[test]
    fn dopo_un_errore_nessun_file_resta_e_la_stampa_dopo_comincia_da_capo() {
        let base = crate::cartella_di_prova("stampa-errori");
        let s = StampaInCorso::default();
        s.gruppo(&base, "contenuto", 0, scrive(CONTENUTO)).unwrap();
        // Il motore scrive metà file e poi dice di no; un file che non è un PDF; un file mai scritto.
        let a_meta = |file: &Path| {
            std::fs::write(file, b"%PDF-1.3").unwrap();
            Err(Errore::sistema("il motore non stampa"))
        };
        assert_eq!(s.gruppo(&base, "contenuto", 1, a_meta), Err(Errore::sistema("il motore non stampa")));
        assert!(s.gruppo(&base, "contenuto", 1, scrive(b"niente")).is_err());
        assert!(s.gruppo(&base, "contenuto", 1, |_| Ok(())).unwrap_err().dettaglio.starts_with("il PDF del gruppo"));
        assert_eq!(restano(&base), [""; 0]);
        // Un motore che non si aspettava più scrive nel suo file, non in quello della stampa dopo.
        let mut vecchio = PathBuf::new();
        assert!(s.gruppo(&base, "contenuto", 1, |file| { vecchio = file.to_owned(); Err(Errore::interno("scaduto")) }).is_err());
        let esito = s.gruppo(&base, "contenuto", 0, |file| {
            assert_ne!(file, vecchio);
            assert!(std::fs::write(&vecchio, b"in ritardo").is_err(), "la cartella di prima non c'è più");
            scrive(CONTENUTO)(file)
        });
        assert_eq!(esito, Ok(1));
        assert_eq!(restano(&base), [""; 0]);
        assert_eq!(s.gruppi().contenuto.len(), 1);
        std::fs::remove_dir_all(&base).unwrap();
    }

    #[test]
    fn la_cartella_della_stampa_e_nuova_e_solo_di_chi_usa_l_app() {
        let base = crate::cartella_di_prova("stampa-cartella");
        let prima = cartella_nuova(&base).unwrap();
        // I nomi che verrebbero dopo ci sono già, come se li avesse creati un altro utente: non si usano e non si toccano.
        let n: u32 = prima.to_str().unwrap().rsplit('-').next().unwrap().parse().unwrap();
        let altrui: Vec<PathBuf> = (1..=40).map(|i| base.join(format!("{NOME_DELLA_CARTELLA}{}-{}", std::process::id(), n + i))).collect();
        for a in &altrui {
            // Una prova accanto può aver già preso il numero, in un'altra cartella: qui i nomi sono liberi.
            std::fs::create_dir(a).unwrap();
            std::fs::write(a.join(FILE_DEL_GRUPPO), b"di un altro").unwrap();
        }
        let nuova = cartella_nuova(&base).unwrap();
        assert!(!altrui.contains(&nuova) && nuova != prima, "{nuova:?}");
        assert_eq!(std::fs::read_dir(&nuova).unwrap().count(), 0);
        assert!(altrui.iter().all(|a| std::fs::read(a.join(FILE_DEL_GRUPPO)).unwrap() == b"di un altro"));
        #[cfg(unix)]
        assert_eq!(std::os::unix::fs::PermissionsExt::mode(&std::fs::metadata(&nuova).unwrap().permissions()) & 0o777, 0o700);
        // Senza la cartella delle temporanee è un errore, non un giro senza fine.
        assert!(cartella_nuova(&base.join("non c'è")).is_err());
        std::fs::remove_dir_all(&base).unwrap();
    }

    #[test]
    fn un_errore_della_stampante_arriva_anche_a_dialogo_gia_chiuso() {
        let in_ritardo = std::cell::RefCell::new(vec![]);
        let annota = |e: &Errore| in_ritardo.borrow_mut().push(errore_alla_pagina(e));
        let rotto = || Err(Errore::consegna("la coda non risponde"));
        // Chi aspetta c'è ancora: lo riceve lui, una volta sola.
        let (dillo, fine) = channel::<Esito>();
        di_la_fine(&dillo, rotto(), &annota);
        assert_eq!(fine.recv(), Ok(rotto()));
        assert!(in_ritardo.borrow().is_empty());
        // Non aspetta più: un errore va alla pagina, una stampa riuscita no.
        drop(fine);
        di_la_fine(&dillo, Ok(true), &annota);
        assert!(in_ritardo.borrow().is_empty());
        di_la_fine(&dillo, rotto(), &annota);
        assert_eq!(*in_ritardo.borrow(), [r#"window.dispatchEvent(new CustomEvent('algodesign-stampa-non-riuscita', { detail: {"genere":"consegna","dettaglio":"la coda non risponde"} }))"#]);
    }

    #[test]
    fn le_cartelle_di_un_app_chiusa_a_forza_si_tolgono_al_riavvio() {
        let base = crate::cartella_di_prova("stampa-abbandonate");
        let crea = |nome: &str, file: Option<&str>| {
            std::fs::create_dir_all(base.join(nome)).unwrap();
            if let Some(f) = file {
                std::fs::write(base.join(nome).join(f), b"%PDF").unwrap();
            }
        };
        crea("algodesign-stampa-11", None);
        crea("algodesign-stampa-12-3", Some("gruppo.pdf"));
        // Di un'app ancora aperta; con un file che la stampa non scrive; di altri programmi, o con un nome che non è il nostro.
        crea("algodesign-stampa-13-0", Some("gruppo.pdf"));
        crea("algodesign-stampa-14", Some("appunti.txt"));
        crea("algodesign-stampa-15b", None);
        crea("altro-programma-11", None);
        std::fs::write(base.join("algodesign-stampa-16"), b"un file").unwrap();
        togli_le_abbandonate(&base, |pid| pid == 13);
        let mut restano: Vec<_> = std::fs::read_dir(&base).unwrap().map(|v| v.unwrap().file_name().into_string().unwrap()).collect();
        restano.sort();
        assert_eq!(restano, ["algodesign-stampa-13-0", "algodesign-stampa-14", "algodesign-stampa-15b", "algodesign-stampa-16", "altro-programma-11"]);
        assert!(base.join("algodesign-stampa-13-0").join("gruppo.pdf").exists());
        // Questo processo c'è; senza la cartella delle temporanee non succede nulla.
        #[cfg(any(target_os = "macos", target_os = "linux"))]
        assert!(processo_vivo(std::process::id()));
        togli_le_abbandonate(&base.join("non c'è"), |_| false);
        std::fs::remove_dir_all(&base).unwrap();
    }

    #[test]
    fn un_gruppo_fuori_posto_non_si_stampa() {
        let base = crate::cartella_di_prova("stampa-posto");
        let s = StampaInCorso::default();
        let mai = |_: &Path| -> Result<(), Errore> { panic!("non si doveva stampare") };
        assert!(s.gruppo(&base, "contenuto", 1, mai).is_err());
        assert!(s.gruppo(&base, "righe", 1, mai).is_err());
        assert!(s.gruppo(&base, "copertina", 0, mai).is_err());
        let _ = std::fs::remove_dir_all(&base);
    }

    #[test]
    fn i_fogli_scelti_nel_dialogo_di_gtk() {
        let scelta = |intervalli: &[(i32, i32)], parita, copie, fascicola, al_contrario| Scelta { intervalli: intervalli.to_vec(), parita, copie, fascicola, al_contrario }.fogli(5);
        let intervalli = |i: &[(i32, i32)]| scelta(i, Parita::Tutti, 1, true, false);
        assert_eq!(intervalli(&[]), [0, 1, 2, 3, 4]);
        // «2-3», «4-» (GTK dà -1 in fondo), «5, 1», «3-99» oltre l'ultimo, «7» che non c'è.
        assert_eq!(intervalli(&[(1, 2)]), [1, 2]);
        assert_eq!(intervalli(&[(3, -1)]), [3, 4]);
        assert_eq!(intervalli(&[(4, 4), (0, 0)]), [4, 0]);
        assert_eq!(intervalli(&[(2, 98)]), [2, 3, 4]);
        assert_eq!(intervalli(&[(6, 6)]), [] as [usize; 0]);
        // Le facciate pari e dispari contano il posto fra i fogli scelti, come il motore.
        assert_eq!(scelta(&[], Parita::Dispari, 1, true, false), [0, 2, 4]);
        assert_eq!(scelta(&[(1, 3)], Parita::Pari, 1, true, false), [2]);
        assert_eq!(scelta(&[(0, 1)], Parita::Tutti, 2, true, false), [0, 1, 0, 1]);
        assert_eq!(scelta(&[(0, 1)], Parita::Tutti, 2, false, true), [1, 1, 0, 0]);
        assert_eq!(scelta(&[(0, 0)], Parita::Tutti, 0, false, false), [0]);
    }

    #[test]
    fn il_nome_proposto_e_un_nome_di_file() {
        for (nome, atteso) in [("Media dei voti", "Media dei voti"), ("prove 1/2", "prove 1-2"), ("../casa", "-casa"), (" .nascosto ", "nascosto"), ("v1.2", "v1.2"), ("», 文 «è»", "», 文 «è»"), ("", "AlgoDesign"), ("...", "AlgoDesign"), ("a\nb", "a-b")] {
            assert_eq!(nome_di_file(nome), atteso);
        }
        let lungo = nome_di_file(&"文".repeat(90));
        assert_eq!((lungo.len(), lungo.chars().count()), (198, 66));
    }

    #[test]
    fn un_motore_che_non_finisce_ha_un_limite() {
        let (dillo, fine) = channel::<Esito>();
        assert_eq!(attendi_il_gruppo(&fine, Duration::from_millis(20)), Err(Errore::interno("il motore non ha finito di stampare in 0 secondi")));
        // Finisce tardi: chi lo dice non trova più nessuno, e non succede nulla.
        dillo.send(Ok(true)).unwrap();
        assert_eq!(attendi_il_gruppo(&fine, Duration::from_millis(20)), Ok(()));
        dillo.send(Ok(false)).unwrap();
        assert!(attendi_il_gruppo(&fine, Duration::from_millis(20)).is_err());
        dillo.send(Err(Errore::interno("manca la finestra"))).unwrap();
        assert_eq!(attendi_il_gruppo(&fine, Duration::from_millis(20)), Err(Errore::interno("manca la finestra")));
        // La finestra chiusa prima di cominciare: chi doveva dirlo non c'è più.
        drop(dillo);
        assert!(attendi_il_gruppo(&fine, Duration::from_secs(60)).is_err());
    }

    #[test]
    fn il_pannello_si_aspetta_quanto_serve_e_non_per_sempre() {
        let ogni = Duration::from_millis(5);
        // Aperto a lungo, poi «Annulla».
        let (dillo, fine) = channel::<Esito>();
        let mut sguardi = 0;
        let esito = attendi_la_chiusura(&fine, ogni, || {
            sguardi += 1;
            if sguardi == 6 {
                dillo.send(Ok(false)).unwrap();
            }
            true
        });
        assert_eq!((esito, sguardi), (Ok(()), 6));
        // Sparito senza dirlo: un solo sguardo senza pannello non basta, due di fila sì.
        let (_dillo, fine) = channel::<Esito>();
        let mut visto = [true, false, true, false, false].into_iter();
        assert_eq!(attendi_la_chiusura(&fine, ogni, || visto.next().expect("uno sguardo di troppo")), Ok(()));
        assert_eq!(visto.next(), None);
        // Mai aperto.
        let (dillo, fine) = channel::<Esito>();
        dillo.send(Err(Errore::interno("il PDF non si legge"))).unwrap();
        assert_eq!(attendi_la_chiusura(&fine, ogni, || true), Err(Errore::interno("il PDF non si legge")));
    }

    #[test]
    fn gli_errori_della_stampa_arrivano_col_loro_genere() {
        // Le chiavi e i generi che `ui/stampa/errore.ts` riconosce.
        let json = |e: Errore| serde_json::to_string(&e).unwrap();
        assert_eq!(json(Errore::interno("manca la finestra")), r#"{"genere":"interno","dettaglio":"manca la finestra"}"#);
        assert_eq!(json(Errore::sistema("disco pieno")), r#"{"genere":"sistema","dettaglio":"disco pieno"}"#);
        assert_eq!(json(Errore::consegna("Permesso negato")), r#"{"genere":"consegna","dettaglio":"Permesso negato"}"#);
        assert_eq!(json(Errore::intervallo(3)), r#"{"genere":"intervallo","dettaglio":"3"}"#);
    }
}
