// Il contrasto elevato del sistema su Linux.
//
// La pagina lo riceve come `prefers-contrast: more`, che WebKitGTK con GTK 3 accende solo quando il tema di GTK si chiama
// «HighContrast» o «HighContrastInverse» (WebKit, ThemeAdwaita.cpp, dal 2023). Nell'AppImage il gancio di avvio di
// linuxdeploy impone `GTK_THEME=Adwaita:light` o `Adwaita:dark` (seguendo il tema chiaro o scuro del sistema), quindi
// l'interruttore «Contrasto elevato» di GNOME non arriva mai alla pagina. Qui, prima che GTK parta, si legge l'interruttore
// e, se è acceso, il tema diventa «HighContrast», conservando la variante scura scelta dal gancio.
//
// Da dove si legge: il portale delle impostazioni (`org.freedesktop.appearance contrast`, 1 = più contrasto), lo stesso
// che il gancio interroga per il tema scuro; se il portale non risponde, la chiave di GNOME
// `org.gnome.desktop.a11y.interface high-contrast`. Misurato nella VM Ubuntu 26.04: le due seguono l'interruttore.
// Il cambio vale dall'avvio successivo dell'app (GTK legge il tema una volta).

/// Il tema di GTK da imporre quando il sistema chiede più contrasto, dato quello già impostato (dal gancio
/// dell'AppImage, o niente). `None` = nessun cambio: contrasto normale, un tema ad alto contrasto già scelto, o un tema
/// scelto da chi usa l'app (diverso da quelli del gancio), che si rispetta.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub fn tema_col_contrasto(tema_attuale: Option<&str>, piu_contrasto: bool) -> Option<String> {
    if !piu_contrasto {
        return None;
    }
    let (nome, variante) = match tema_attuale {
        None => ("Adwaita", None),
        Some(tema) => match tema.split_once(':') {
            Some((nome, variante)) => (nome, Some(variante)),
            None => (tema, None),
        },
    };
    // Solo il tema del gancio (o nessuno) si sostituisce: un tema scelto da chi usa l'app resta suo.
    if nome != "Adwaita" {
        return None;
    }
    Some(match variante {
        Some("dark") => "HighContrast:dark".to_string(),
        _ => "HighContrast".to_string(),
    })
}

/// La risposta di `dbus-send … org.freedesktop.portal.Settings.ReadOne org.freedesktop.appearance contrast`:
/// `Some(true)` se chiede più contrasto, `Some(false)` se no, `None` se la risposta non c'è o non si capisce.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub fn contrasto_dal_portale(uscita: &str) -> Option<bool> {
    let ultima = uscita.lines().rev().find(|riga| !riga.trim().is_empty())?;
    match ultima.split_whitespace().collect::<Vec<_>>().as_slice() {
        [.., "uint32", "1"] => Some(true),
        [.., "uint32", "0"] => Some(false),
        _ => None,
    }
}

/// La risposta di `gsettings get org.gnome.desktop.a11y.interface high-contrast`.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub fn contrasto_da_gsettings(uscita: &str) -> Option<bool> {
    match uscita.trim() {
        "true" => Some(true),
        "false" => Some(false),
        _ => None,
    }
}

#[cfg(target_os = "linux")]
fn esegui(programma: &str, argomenti: &[&str]) -> Option<String> {
    let uscita = std::process::Command::new(programma).args(argomenti).output().ok()?;
    if !uscita.status.success() {
        return None;
    }
    Some(String::from_utf8_lossy(&uscita.stdout).into_owned())
}

/// Da chiamare per prima in `main`, prima che Tauri faccia partire GTK.
#[cfg(target_os = "linux")]
pub fn segui_il_contrasto_del_sistema() {
    let dal_portale = esegui(
        "dbus-send",
        &[
            "--session",
            "--dest=org.freedesktop.portal.Desktop",
            "--type=method_call",
            "--print-reply",
            "--reply-timeout=1000",
            "/org/freedesktop/portal/desktop",
            "org.freedesktop.portal.Settings.ReadOne",
            "string:org.freedesktop.appearance",
            "string:contrast",
        ],
    )
    .and_then(|u| contrasto_dal_portale(&u));
    let piu_contrasto = match dal_portale {
        Some(valore) => valore,
        None => esegui("gsettings", &["get", "org.gnome.desktop.a11y.interface", "high-contrast"])
            .and_then(|u| contrasto_da_gsettings(&u))
            .unwrap_or(false),
    };
    let attuale = std::env::var("GTK_THEME").ok();
    if let Some(tema) = tema_col_contrasto(attuale.as_deref(), piu_contrasto) {
        // SAFETY: nessun altro thread esiste ancora (`main` non ha avviato nulla), quindi nessuno legge l'ambiente insieme.
        unsafe { std::env::set_var("GTK_THEME", tema) };
    }
}

#[cfg(test)]
mod prove {
    use super::*;

    #[test]
    fn il_tema_del_gancio_diventa_ad_alto_contrasto_e_tiene_la_variante() {
        assert_eq!(tema_col_contrasto(Some("Adwaita:light"), true).as_deref(), Some("HighContrast"));
        assert_eq!(tema_col_contrasto(Some("Adwaita:dark"), true).as_deref(), Some("HighContrast:dark"));
        assert_eq!(tema_col_contrasto(Some("Adwaita"), true).as_deref(), Some("HighContrast"));
        assert_eq!(tema_col_contrasto(None, true).as_deref(), Some("HighContrast"));
    }

    #[test]
    fn senza_contrasto_o_con_un_tema_scelto_nessun_cambio() {
        assert_eq!(tema_col_contrasto(Some("Adwaita:light"), false), None);
        assert_eq!(tema_col_contrasto(None, false), None);
        assert_eq!(tema_col_contrasto(Some("HighContrast"), true), None);
        assert_eq!(tema_col_contrasto(Some("HighContrastInverse:dark"), true), None);
        assert_eq!(tema_col_contrasto(Some("Yaru-dark"), true), None);
    }

    #[test]
    fn la_risposta_del_portale() {
        // Le righe vere di `dbus-send --print-reply` nella VM (ReadOne): l'ultima porta il valore.
        let acceso = "method return time=1.2 sender=:1.20 -> destination=:1.99 serial=55 reply_serial=2\n   variant       uint32 1\n";
        let spento = "method return time=1.2 sender=:1.20 -> destination=:1.99 serial=55 reply_serial=2\n   variant       uint32 0\n";
        assert_eq!(contrasto_dal_portale(acceso), Some(true));
        assert_eq!(contrasto_dal_portale(spento), Some(false));
        assert_eq!(contrasto_dal_portale(""), None);
        assert_eq!(contrasto_dal_portale("Error org.freedesktop.portal.Error.NotFound: Requested setting not found"), None);
    }

    #[test]
    fn la_risposta_di_gsettings() {
        assert_eq!(contrasto_da_gsettings("true\n"), Some(true));
        assert_eq!(contrasto_da_gsettings("false\n"), Some(false));
        assert_eq!(contrasto_da_gsettings("No such schema “org.gnome.desktop.a11y.interface”\n"), None);
    }
}
