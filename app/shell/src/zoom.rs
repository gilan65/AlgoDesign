//! La dimensione di tutta l'interfaccia: lo zoom della pagina della WebView (su Windows `SetZoomFactor` di WebView2, sul
//! Mac `pageZoom` di WKWebView, su Linux `zoom-level` di WebKitGTK). I tasti dello zoom propri della WebView restano
//! spenti (`zoom_hotkeys_enabled`, di partenza in wry): Ctrl + / Ctrl − / Ctrl 0 li gestisce l'interfaccia coi suoi sei
//! passi (`ui/zoom.ts`), e la scelta sta nelle preferenze. Qui solo il fattore, controllato: un fattore fuori dai passi
//! non arriva alla WebView.

/// I passi della dimensione dell'interfaccia, gli stessi delle Impostazioni e dei tasti (100% … 200%).
pub const PASSI: [f64; 6] = [1.0, 1.1, 1.25, 1.5, 1.75, 2.0];

/// Un fattore che è uno dei passi.
pub fn fattore_ammesso(fattore: f64) -> bool {
    PASSI.contains(&fattore)
}

/// Porta la pagina della finestra al fattore dato, uno dei passi.
#[tauri::command]
pub fn imposta_zoom(webview: tauri::Webview, fattore: f64) -> Result<(), String> {
    if !fattore_ammesso(fattore) {
        return Err(format!("dimensione dell'interfaccia non ammessa: {fattore}"));
    }
    webview.set_zoom(fattore).map_err(|e| e.to_string())
}

#[cfg(test)]
mod prove {
    use super::*;

    #[test]
    fn i_sei_passi_e_nient_altro() {
        for p in PASSI {
            assert!(fattore_ammesso(p), "{p}");
        }
        for f in [0.0, 0.5, 0.9, 1.05, 1.2, 2.5, 3.0, f64::NAN, f64::INFINITY] {
            assert!(!fattore_ammesso(f), "{f}");
        }
    }
}
