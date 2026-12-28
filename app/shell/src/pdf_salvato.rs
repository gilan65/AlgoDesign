//! Su Windows, il PDF salvato dall'anteprima di stampa. La WebView2 non avvisa il guscio (misurato, runtime 159: né
//! `DownloadStarting` né gli eventi di scaricamento): apre solo il suo elenco dei download, da cui il file si apre in una
//! finestra da browser. Qui l'elenco si chiude appena si apre e il percorso si legge da dove Windows annota l'ultimo file
//! scelto in una finestra «Salva con nome»; la pagina lo dice come ogni altro file scritto, solo se lì c'è un PDF intero
//! appena scritto. Se non si trova, l'elenco si riapre: meglio quello che nessuna risposta.
//!
//! Che cosa NON guarda: un PDF fatto da una stampante («Microsoft Print to PDF»), che non passa dall'elenco.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, SystemTime};
use webview2_com::IsDefaultDownloadDialogOpenChangedEventHandler;
use webview2_com::Microsoft::Web::WebView2::Win32::ICoreWebView2_9;
use windows::Win32::Foundation::{HWND, LPARAM};
use windows::Win32::System::Registry::{HKEY_CURRENT_USER, RRF_RT_REG_BINARY, RegGetValueW};
use windows::Win32::UI::Shell::Common::ITEMIDLIST;
use windows::Win32::UI::Shell::SHGetPathFromIDListW;
use windows::Win32::UI::WindowsAndMessaging::{EnumWindows, GetWindowThreadProcessId, IsWindowVisible, SW_HIDE, ShowWindowAsync};
use windows::core::{BOOL, HSTRING, Interface};

/// L'evento della pagina che dice il PDF salvato (`eventoDelPdfSalvato` in `ui/file.ts`).
const EVENTO: &str = "algodesign-pdf-salvato";

/// Dove Windows annota i PDF scelti nelle finestre per aprire e salvare.
const RECENTI: &str = r"Software\Microsoft\Windows\CurrentVersion\Explorer\ComDlg32\OpenSavePidlMRU\pdf";

/// Quanto può essere vecchio il file per essere quello appena salvato, e quante volte lo si cerca, ogni decimo di secondo.
const APPENA: Duration = Duration::from_secs(10);
const TENTATIVI: u32 = 30;

/// Lo script che dà alla pagina il percorso, com'è.
fn detto_alla_pagina(percorso: &Path) -> String {
    let dettaglio = serde_json::to_string(&percorso.to_string_lossy()).unwrap_or_else(|_| "null".into());
    format!("window.dispatchEvent(new CustomEvent('{EVENTO}', {{ detail: {dettaglio} }}))")
}

/// Un valore binario della chiave dei PDF recenti.
fn valore(nome: &str) -> Option<Vec<u8>> {
    let (chiave, nome) = (HSTRING::from(RECENTI), HSTRING::from(nome));
    let mut quanti = 0u32;
    // SAFETY: la prima chiamata chiede solo la misura, la seconda scrive in uno spazio di quella misura.
    unsafe { RegGetValueW(HKEY_CURRENT_USER, &chiave, &nome, RRF_RT_REG_BINARY, None, None, Some(&mut quanti)) }.ok().ok()?;
    let mut byte = vec![0u8; quanti as usize];
    unsafe { RegGetValueW(HKEY_CURRENT_USER, &chiave, &nome, RRF_RT_REG_BINARY, None, Some(byte.as_mut_ptr().cast()), Some(&mut quanti)) }.ok().ok()?;
    byte.truncate(quanti as usize);
    Some(byte)
}

/// Il primo di `MRUListEx`: numeri a 32 bit dal più recente, chiusi da -1.
fn piu_recente(elenco: &[u8]) -> Option<u32> {
    let n = u32::from_le_bytes(elenco.get(..4)?.try_into().ok()?);
    (n != u32::MAX).then_some(n)
}

/// L'ultimo PDF scelto in una finestra del sistema per aprire o salvare.
fn ultimo_scelto() -> Option<PathBuf> {
    let voce = valore(&piu_recente(&valore("MRUListEx")?)?.to_string())?;
    // Un elenco di identificativi della shell finisce con due zeri: senza, la funzione leggerebbe oltre.
    if !voce.ends_with(&[0, 0]) {
        return None;
    }
    // Lo spazio per un percorso lungo quanto la funzione può scrivere (MAX_PATH).
    let mut percorso = [0u16; 260];
    // SAFETY: l'elenco finisce coi due zeri, e lo spazio è quello che la funzione chiede.
    unsafe { SHGetPathFromIDListW(voce.as_ptr().cast::<ITEMIDLIST>(), &mut percorso) }.as_bool().then(|| {
        let fine = percorso.iter().position(|c| *c == 0).unwrap_or(percorso.len());
        PathBuf::from(String::from_utf16_lossy(&percorso[..fine]))
    })
}

/// Un PDF intero, scritto dopo quel momento.
fn scritto_dopo(percorso: &Path, da: SystemTime) -> bool {
    let fresco = std::fs::metadata(percorso).and_then(|m| m.modified()).is_ok_and(|m| m >= da);
    fresco && std::fs::read(percorso).is_ok_and(|b| b.starts_with(b"%PDF-") && b.windows(5).rev().take(1024).any(|f| f == b"%%EOF"))
}

/// Nasconde la finestra dell'elenco: chiuso, svanisce in due decimi di secondo e si vedrebbe un lampo. È l'unica finestra
/// visibile del processo del motore: l'anteprima di stampa sta dentro quella dell'app.
fn nascondi(processo: u32) {
    unsafe extern "system" fn una(finestra: HWND, processo: LPARAM) -> BOOL {
        // SAFETY: la finestra la dà `EnumWindows`, e `suo` vive quanto la chiamata.
        unsafe {
            let mut suo = 0;
            GetWindowThreadProcessId(finestra, Some(&mut suo));
            if suo as isize == processo.0 && IsWindowVisible(finestra).as_bool() {
                let _ = ShowWindowAsync(finestra, SW_HIDE);
            }
        }
        true.into()
    }
    // SAFETY: la funzione chiamata non tiene niente oltre la visita.
    let _ = unsafe { EnumWindows(Some(una), LPARAM(processo as isize)) };
}

/// L'elenco riaperto da qui, che resta aperto.
static RIAPERTO: AtomicBool = AtomicBool::new(false);

/// Da chiamare una volta, a finestra creata.
pub fn ascolta(finestra: &tauri::WebviewWindow) -> tauri::Result<()> {
    let pagina = finestra.clone();
    finestra.with_webview(move |w| {
        let gestore = IsDefaultDownloadDialogOpenChangedEventHandler::create(Box::new(move |vista, _| {
            let Some(vista) = vista.and_then(|v| v.cast::<ICoreWebView2_9>().ok()) else { return Ok(()) };
            let mut aperto = BOOL::default();
            // SAFETY: la vista è quella dell'evento, sul filo principale.
            unsafe { vista.IsDefaultDownloadDialogOpen(&mut aperto)? };
            if !aperto.as_bool() || RIAPERTO.swap(false, Ordering::Relaxed) {
                return Ok(());
            }
            let mut processo = 0;
            unsafe {
                vista.CloseDefaultDownloadDialog()?;
                vista.BrowserProcessId(&mut processo)?;
            }
            nascondi(processo);
            let pagina = pagina.clone();
            // Il file può arrivare un attimo dopo l'elenco: si aspetta fuori dal filo della finestra.
            std::thread::spawn(move || racconta(&pagina, SystemTime::now() - APPENA));
            Ok(())
        }));
        // Su un motore senza questa interfaccia l'elenco resta com'era.
        let mut segno = 0;
        // SAFETY: `with_webview` porta sul filo principale, col controllore vivo.
        let _ = unsafe { w.controller().CoreWebView2() }
            .and_then(|c| c.cast::<ICoreWebView2_9>())
            .and_then(|c| unsafe { c.add_IsDefaultDownloadDialogOpenChanged(&gestore, &mut segno) });
    })
}

/// Dice alla pagina il PDF appena scritto; se in tre secondi non si trova, riapre l'elenco del motore.
fn racconta(pagina: &tauri::WebviewWindow, da: SystemTime) {
    for _ in 0..TENTATIVI {
        if let Some(percorso) = ultimo_scelto().filter(|p| scritto_dopo(p, da)) {
            let _ = pagina.eval(detto_alla_pagina(&percorso));
            return;
        }
        std::thread::sleep(Duration::from_millis(100));
    }
    let _ = pagina.with_webview(|w| {
        // SAFETY: come in `ascolta`.
        let Ok(elenco) = unsafe { w.controller().CoreWebView2() }.and_then(|c| c.cast::<ICoreWebView2_9>()) else { return };
        // Già aperto, non arriverebbe l'avviso che consuma il segno, e il PDF dopo mostrerebbe l'elenco.
        let mut aperto = BOOL::default();
        if unsafe { elenco.IsDefaultDownloadDialogOpen(&mut aperto) }.is_err() || aperto.as_bool() {
            return;
        }
        RIAPERTO.store(true, Ordering::Relaxed);
        if unsafe { elenco.OpenDefaultDownloadDialog() }.is_err() {
            RIAPERTO.store(false, Ordering::Relaxed);
        }
    });
}

#[cfg(test)]
mod prove {
    use super::*;

    #[test]
    fn il_percorso_arriva_alla_pagina_intatto() {
        let codice = detto_alla_pagina(Path::new("C:\\compiti\\l'orario \"1\".pdf"));
        assert_eq!(codice, r#"window.dispatchEvent(new CustomEvent('algodesign-pdf-salvato', { detail: "C:\\compiti\\l'orario \"1\".pdf" }))"#);
    }

    #[test]
    fn il_piu_recente_e_il_primo_dell_elenco() {
        // Come lo scrive Windows: numeri a 32 bit dal più recente, chiusi da -1.
        let elenco: Vec<u8> = [7u32, 0, 3, u32::MAX].iter().flat_map(|n| n.to_le_bytes()).collect();
        assert_eq!(piu_recente(&elenco), Some(7));
        assert_eq!(piu_recente(&u32::MAX.to_le_bytes()), None);
        assert_eq!(piu_recente(&[1, 0]), None);
    }

    #[test]
    fn vale_solo_un_pdf_intero_e_appena_scritto() {
        let base = crate::cartella_di_prova("pdf-salvato");
        let file = base.join("Città.pdf");
        let da = SystemTime::now() - APPENA;
        assert!(!scritto_dopo(&file, da), "il file non c'è");
        std::fs::write(&file, b"%PDF-1.4\n1 0 obj").unwrap();
        assert!(!scritto_dopo(&file, da), "il file è a metà");
        std::fs::write(&file, b"%PDF-1.4\n1 0 obj\n%%EOF\n").unwrap();
        assert!(scritto_dopo(&file, da));
        std::fs::write(&file, b"testo\n%%EOF\n").unwrap();
        assert!(!scritto_dopo(&file, da), "non è un PDF");
        std::fs::write(&file, b"%PDF-1.4\n%%EOF").unwrap();
        assert!(!scritto_dopo(&file, SystemTime::now() + Duration::from_secs(60)), "un PDF di prima non è quello appena salvato");
        std::fs::remove_dir_all(&base).unwrap();
    }
}
