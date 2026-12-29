//! Il suggerimento di un pulsante premuto (il suo `title`), sul Mac: il WebKit lo dà ad AppKit quando il puntatore del mouse
//! arriva sul pulsante, e AppKit lo mostra circa un secondo dopo. L'interfaccia lo svuota alla pressione
//! (`ui/suggerimenti-al-clic.ts`), ma il motore se ne accorge solo quando il mouse si muove: premuto il pulsante appena
//! arrivati, compariva sopra ciò che si era aperto. Qui si toglie quello già dato ad AppKit; al prossimo passaggio del
//! puntatore del mouse il motore ne dà uno nuovo (misurato su macOS 27).
//!
//! Che cosa NON guarda: Windows e Linux, dove svuotare il `title` basta.

/// Toglie il suggerimento che la vista ha già dato al sistema; fuori dal Mac non fa nulla.
#[tauri::command]
pub fn ritira_il_suggerimento(finestra: tauri::WebviewWindow) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    finestra
        .with_webview(|w| {
            // SAFETY: `with_webview` porta sul filo principale, col puntatore vivo della vista; `removeAllToolTips` è di ogni `NSView`.
            unsafe {
                let vista: *mut objc2::runtime::AnyObject = w.inner().cast();
                let _: () = objc2::msg_send![vista, removeAllToolTips];
            }
        })
        .map_err(|e| e.to_string())?;
    #[cfg(not(target_os = "macos"))]
    let _ = finestra;
    Ok(())
}
