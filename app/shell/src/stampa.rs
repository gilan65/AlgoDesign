//! La stampa per gruppi di fogli, dove il motore dà a ogni stampa un verso solo e non legge le regole `@page`: sul Mac, e su
//! Linux quando il suo guscio la saprà fare. L'interfaccia mostra un gruppo di fogli alla volta e chiede `stampa_gruppo`,
//! che lo stampa su un file coi margini e il verso dati; poi `apri_stampa` compone i gruppi (`composizione.rs`: le righe in
//! alto e in basso sotto il contenuto) e apre il pannello di stampa del sistema sul PDF finito. Il contratto intero è in
//! `ui/stampa/a-gruppi.ts`. Qui ciò che non dipende dal sistema: il posto dei gruppi, il file temporaneo, le attese con una
//! fine. AppKit è in `stampa_mac.rs`.
//!
//! Il PDF di un gruppo si legge in memoria e il suo file si toglie subito, anche dopo un errore: col pannello aperto non c'è
//! nessun file nostro. I due comandi girano fuori dal filo della finestra (`async`): aspettano il motore e chi stampa, e la
//! finestra intanto risponde.
//!
//! CHE COSA NON FA: fermare una stampa del motore che non finisce (il comando smette di aspettarla e risponde con un
//! errore); guardare se un foglio è vuoto o tagliato.

// Dove il guscio non stampa per gruppi lo usano solo le prove.
#![cfg_attr(not(any(test, target_os = "macos")), allow(dead_code))]

use crate::composizione;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::sync::mpsc::{Receiver, RecvTimeoutError};
use std::time::Duration;

/// Come finisce un'operazione di stampa del sistema: riuscita o no (`Ok(false)` è anche «Annulla»), o perché non è partita.
pub type Esito = Result<bool, String>;

/// Quanto si aspetta il motore per un gruppo di fogli: di solito meno di un secondo.
const LIMITE_DEL_GRUPPO: Duration = Duration::from_secs(60);
/// Ogni quanto, a pannello aperto, si guarda se il pannello c'è ancora.
const OGNI_QUANTO: Duration = Duration::from_secs(5);

/// Millimetri in punti tipografici (1/72 di pollice), l'unità dei margini di `NSPrintInfo`.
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
    fn parte(&mut self, parte: &str, indice: u32) -> Result<&mut Vec<Vec<u8>>, String> {
        if parte == "contenuto" && indice == 0 {
            *self = Gruppi::default();
        }
        let dove = match parte {
            "contenuto" => &mut self.contenuto,
            "righe" => &mut self.righe,
            altra => return Err(format!("parte della stampa sconosciuta: {altra}")),
        };
        if dove.len() != indice as usize {
            return Err(format!("gruppo {parte} {indice} fuori posto: ce ne sono {}", dove.len()));
        }
        Ok(dove)
    }
}

/// La stampa in preparazione, fra un comando e l'altro.
#[derive(Default)]
pub struct StampaInCorso(Mutex<Gruppi>);

impl StampaInCorso {
    fn gruppi(&self) -> std::sync::MutexGuard<'_, Gruppi> {
        self.0.lock().unwrap_or_else(|e| e.into_inner())
    }

    /// Un gruppo: `stampa` lo scrive nel file dato, dentro `cartella`, che c'è solo per questo tempo; risponde i fogli usciti.
    fn gruppo(&self, cartella: &Path, parte: &str, indice: u32, stampa: impl FnOnce(&Path) -> Result<(), String>) -> Result<u32, String> {
        self.gruppi().parte(parte, indice)?;
        // Resta solo se una stampa di prima ha scritto dopo che non la si aspettava più.
        let _ = std::fs::remove_dir_all(cartella);
        std::fs::create_dir_all(cartella).map_err(|e| format!("la cartella temporanea della stampa: {e}"))?;
        let file = cartella.join("gruppo.pdf");
        let letto = stampa(&file).and_then(|()| std::fs::read(&file).map_err(|e| format!("il PDF del gruppo: {e}")));
        let _ = std::fs::remove_dir_all(cartella);
        let pdf = letto?;
        let fogli = composizione::quanti_fogli(&pdf).map_err(|e| e.to_string())?;
        self.gruppi().parte(parte, indice)?.push(pdf);
        u32::try_from(fogli).map_err(|e| e.to_string())
    }

    /// Il PDF finito dai gruppi stampati, che devono essere quanti l'interfaccia dice; i gruppi escono dalla memoria.
    fn composto(&self, contenuto: u32, righe: u32) -> Result<Vec<u8>, String> {
        let g = std::mem::take(&mut *self.gruppi());
        if (g.contenuto.len(), g.righe.len()) != (contenuto as usize, righe as usize) {
            return Err(format!("gruppi stampati {} e {}, attesi {contenuto} e {righe}", g.contenuto.len(), g.righe.len()));
        }
        let [c, r] = [&g.contenuto, &g.righe].map(|v| v.iter().map(Vec::as_slice).collect::<Vec<_>>());
        composizione::componi(&c, &r).map_err(|e| e.to_string())
    }
}

/// La cartella temporanea della stampa di questo processo.
fn cartella_della_stampa() -> PathBuf {
    std::env::temp_dir().join(format!("algodesign-stampa-{}", std::process::id()))
}

/// Aspetta la fine della stampa di un gruppo, al massimo `limite`.
fn attendi_il_gruppo(fine: &Receiver<Esito>, limite: Duration) -> Result<(), String> {
    match fine.recv_timeout(limite) {
        Ok(Ok(true)) => Ok(()),
        Ok(Ok(false)) => Err("il motore non ha stampato il gruppo".to_owned()),
        Ok(Err(e)) => Err(e),
        Err(RecvTimeoutError::Timeout) => Err(format!("il motore non ha finito di stampare in {} secondi", limite.as_secs())),
        Err(RecvTimeoutError::Disconnected) => Err("la finestra non ha risposto alla stampa".to_owned()),
    }
}

/// Aspetta la chiusura del pannello: il tempo lo decide chi stampa. Se la fine non arriva e il pannello non c'è più per due
/// sguardi di fila (`aperto`, uno ogni `ogni`), vale come chiuso: `Stampa…` non deve restare spenta fino al riavvio.
fn attendi_la_chiusura(fine: &Receiver<Esito>, ogni: Duration, mut aperto: impl FnMut() -> bool) -> Result<(), String> {
    let mut senza = 0;
    loop {
        match fine.recv_timeout(ogni) {
            Ok(esito) => return esito.map(drop),
            Err(RecvTimeoutError::Disconnected) => return Err("la finestra non ha aperto il pannello di stampa".to_owned()),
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
/// Finché il guscio di un sistema non la sa fare risponde con un errore.
#[tauri::command(async)]
#[allow(clippy::too_many_arguments)]
pub fn stampa_gruppo(finestra: tauri::WebviewWindow, stampa: tauri::State<'_, StampaInCorso>, parte: String, indice: u32, orizzontale: bool, sopra: f64, destra: f64, sotto: f64, sinistra: f64) -> Result<u32, String> {
    #[cfg(target_os = "macos")]
    {
        let da = std::time::Instant::now();
        let margini = [sopra, destra, sotto, sinistra].map(in_punti);
        let fogli = stampa.gruppo(&cartella_della_stampa(), &parte, indice, |file| {
            let (dillo, fine) = std::sync::mpsc::channel();
            let file = file.to_owned();
            finestra
                .with_webview(move |w| {
                    // SAFETY: `with_webview` porta sul filo principale, coi puntatori vivi della vista e della finestra.
                    unsafe { crate::stampa_mac::stampa_su_file(w.inner().cast(), w.ns_window().cast(), &file, orizzontale, margini, dillo) }
                })
                .map_err(|e| e.to_string())?;
            attendi_il_gruppo(&fine, LIMITE_DEL_GRUPPO)
        });
        eprintln!("stampa: {parte} {indice}, fogli {fogli:?}, {} ms", da.elapsed().as_millis());
        fogli
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = (finestra, stampa, parte, indice, orizzontale, sopra, destra, sotto, sinistra);
        Err(SENZA_GRUPPI.to_owned())
    }
}

/// Il pannello di stampa del sistema sul PDF composto dai gruppi già stampati (quanti del contenuto e quanti delle righe),
/// col nome proposto per il file; risponde quando il pannello si è chiuso, dopo la stampa o con «Annulla». Un errore c'è
/// solo se il pannello non si è aperto.
#[tauri::command(async)]
pub fn apri_stampa(finestra: tauri::WebviewWindow, stampa: tauri::State<'_, StampaInCorso>, contenuto: u32, righe: u32, nome: String) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        let da = std::time::Instant::now();
        let pdf = stampa.composto(contenuto, righe).inspect_err(|e| eprintln!("stampa: PDF non composto: {e}"))?;
        eprintln!("stampa: composti {contenuto} e {righe} gruppi, {} byte, {} ms", pdf.len(), da.elapsed().as_millis());
        let (dillo, fine) = std::sync::mpsc::channel();
        finestra
            .with_webview(move |w| {
                // SAFETY: come in `stampa_gruppo`.
                unsafe { crate::stampa_mac::apri_il_pannello(w.ns_window().cast(), &pdf, &nome, dillo) }
            })
            .map_err(|e| e.to_string())?;
        let aperto = || {
            let (dillo, c_e) = std::sync::mpsc::channel();
            // SAFETY: come sopra. Un filo principale occupato non vuol dire un pannello chiuso.
            let chiesto = finestra.with_webview(move |w| {
                let _ = dillo.send(unsafe { crate::stampa_mac::ha_un_foglio(w.ns_window().cast()) });
            });
            chiesto.is_ok() && c_e.recv_timeout(OGNI_QUANTO).unwrap_or(true)
        };
        attendi_la_chiusura(&fine, OGNI_QUANTO, aperto).inspect_err(|e| eprintln!("stampa: pannello non aperto: {e}"))
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = (finestra, stampa, contenuto, righe, nome);
        Err(SENZA_GRUPPI.to_owned())
    }
}

#[cfg(not(target_os = "macos"))]
const SENZA_GRUPPI: &str = "la stampa per gruppi su questo sistema non c'è";

#[cfg(test)]
mod prove {
    use super::*;
    use std::sync::mpsc::channel;

    const CONTENUTO: &[u8] = include_bytes!("../dati-di-prova/linux-contenuto.pdf");
    const RIGHE: &[u8] = include_bytes!("../dati-di-prova/linux-righe.pdf");

    fn scrive(pdf: &[u8]) -> impl FnOnce(&Path) -> Result<(), String> + '_ {
        move |file| std::fs::write(file, pdf).map_err(|e| e.to_string())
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
        let cartella = base.join("stampa");
        let s = StampaInCorso::default();
        assert_eq!(s.gruppo(&cartella, "contenuto", 0, scrive(CONTENUTO)), Ok(1));
        assert!(!cartella.exists());
        assert_eq!(s.gruppo(&cartella, "righe", 0, scrive(RIGHE)), Ok(1));
        assert!(!cartella.exists());
        let pdf = s.composto(1, 1).unwrap();
        assert_eq!(composizione::quanti_fogli(&pdf), Ok(1));
        // I gruppi sono usciti dalla memoria: un secondo pannello senza una stampa nuova non si apre.
        assert_eq!(s.composto(1, 1), Err("gruppi stampati 0 e 0, attesi 1 e 1".to_owned()));
        std::fs::remove_dir_all(&base).unwrap();
    }

    #[test]
    fn dopo_un_errore_nessun_file_resta_e_la_stampa_dopo_comincia_da_capo() {
        let base = crate::cartella_di_prova("stampa-errori");
        let cartella = base.join("stampa");
        let s = StampaInCorso::default();
        s.gruppo(&cartella, "contenuto", 0, scrive(CONTENUTO)).unwrap();
        // Il motore scrive metà file e poi dice di no; un file che non è un PDF; un file mai scritto.
        let a_meta = |file: &Path| {
            std::fs::write(file, b"%PDF-1.3").unwrap();
            Err("il motore non stampa".to_owned())
        };
        assert_eq!(s.gruppo(&cartella, "contenuto", 1, a_meta), Err("il motore non stampa".to_owned()));
        assert!(!cartella.exists());
        assert!(s.gruppo(&cartella, "contenuto", 1, scrive(b"niente")).is_err());
        assert!(!cartella.exists());
        assert!(s.gruppo(&cartella, "contenuto", 1, |_| Ok(())).unwrap_err().starts_with("il PDF del gruppo"));
        assert!(!cartella.exists());
        // Ciò che una stampa abbandonata ha lasciato si toglie alla prossima.
        std::fs::create_dir_all(&cartella).unwrap();
        std::fs::write(cartella.join("gruppo.pdf"), b"vecchio").unwrap();
        assert_eq!(s.gruppo(&cartella, "contenuto", 0, scrive(CONTENUTO)), Ok(1));
        assert!(!cartella.exists());
        assert_eq!(s.gruppi().contenuto.len(), 1);
        std::fs::remove_dir_all(&base).unwrap();
    }

    #[test]
    fn un_gruppo_fuori_posto_non_si_stampa() {
        let base = crate::cartella_di_prova("stampa-posto");
        let s = StampaInCorso::default();
        let mai = |_: &Path| -> Result<(), String> { panic!("non si doveva stampare") };
        assert!(s.gruppo(&base, "contenuto", 1, mai).is_err());
        assert!(s.gruppo(&base, "righe", 1, mai).is_err());
        assert!(s.gruppo(&base, "copertina", 0, mai).is_err());
        let _ = std::fs::remove_dir_all(&base);
    }

    #[test]
    fn un_motore_che_non_finisce_ha_un_limite() {
        let (dillo, fine) = channel::<Esito>();
        assert_eq!(attendi_il_gruppo(&fine, Duration::from_millis(20)), Err("il motore non ha finito di stampare in 0 secondi".to_owned()));
        // Finisce tardi: chi lo dice non trova più nessuno, e non succede nulla.
        dillo.send(Ok(true)).unwrap();
        assert_eq!(attendi_il_gruppo(&fine, Duration::from_millis(20)), Ok(()));
        dillo.send(Ok(false)).unwrap();
        assert!(attendi_il_gruppo(&fine, Duration::from_millis(20)).is_err());
        dillo.send(Err("manca la finestra".to_owned())).unwrap();
        assert_eq!(attendi_il_gruppo(&fine, Duration::from_millis(20)), Err("manca la finestra".to_owned()));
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
        dillo.send(Err("il PDF non si legge".to_owned())).unwrap();
        assert_eq!(attendi_la_chiusura(&fine, ogni, || true), Err("il PDF non si legge".to_owned()));
    }
}
