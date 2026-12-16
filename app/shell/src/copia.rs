// La copia in Applicazioni dell'app aperta dal disco del `.dmg`, solo sul Mac.
//
// Scaricato col browser, il disco del `.dmg` porta il segno di quarantena sul volume, e ogni copia normale lo eredita
// (`cp -R`, `ditto`, il Finder): aperta da Applicazioni, una copia così mostra «Sposta nel Cestino» come pulsante
// predefinito (misurato su macOS 27). Una copia scritta escludendo il segno si apre senza Gatekeeper, anche dopo un
// riavvio (macOS 27 e 13.3). Qui l'app capisce se è aperta dal disco (il volume in sola lettura: quello del `.dmg`, o la
// copia isolata in cui macOS la sposta), guarda che cosa c'è già nelle cartelle delle app e decide che cosa proporre.
// La decisione è una funzione pura, provata su ogni sistema; il resto, solo sul Mac, esegue: la copia senza il segno,
// la riapertura dalla copia e la chiusura di questa.
//
// Che cosa NON guarda: se Gatekeeper apre davvero la copia (lo misura la prova nei Mac virtuali, col `.dmg` scaricato
// col browser); una copia di AlgoDesign con un altro nome; un pacchetto che si chiama così e non dice di chi è (l'`Info.plist`
// non si legge): si tratta come una versione vecchia di AlgoDesign.

// Fuori dal Mac la decisione serve solo alle prove.
#![cfg_attr(not(target_os = "macos"), allow(dead_code))]

use serde::Serialize;
use std::cmp::Ordering;
use std::path::{Path, PathBuf};

/// Il nome dell'app nelle cartelle delle app.
pub const NOME_DELL_APP: &str = "AlgoDesign.app";

/// Il file del segno che l'app aperta dal disco lascia, prima di chiudersi, nella cartella di configurazione: dice alla
/// copia riaperta che è appena stata scritta.
const SEGNO: &str = "copia-appena-fatta.txt";

/// La copia appena scritta, letta all'avvio dal segno (che si toglie): così la copia riaperta dice «Fatto» una volta sola.
pub struct AppenaCopiata(pub Option<PathBuf>);

/// Il segno lasciato nella `cartella` di configurazione, letto e tolto.
pub fn leggi_il_segno(cartella: &Path) -> Option<PathBuf> {
    let file = cartella.join(SEGNO);
    let letto = std::fs::read_to_string(&file).ok()?;
    let _ = std::fs::remove_file(&file);
    let percorso = letto.trim();
    (!percorso.is_empty()).then(|| PathBuf::from(percorso))
}

/// Che cosa proporre, chiesto dall'interfaccia all'apertura e a «Riprova». Fuori dal Mac, nulla. Fuori dal ciclo della
/// finestra: guarda le cartelle delle app e i processi, e una cartella Inizio su un disco di rete può essere lenta.
#[tauri::command(async)]
pub fn stato_della_copia(app: tauri::AppHandle) -> StatoDellaCopia {
    #[cfg(target_os = "macos")]
    {
        mac::situazione(&app).map_or(StatoDellaCopia::Nessuna, |s| che_cosa_fare(&s))
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = app;
        StatoDellaCopia::Nessuna
    }
}

/// La riapertura dalla copia, in due tempi: la copia scritta in questa apertura, e che cosa aprire quando questa app è
/// uscita (la copia fra le app e il progetto aperto). La seconda la arma l'interfaccia solo dopo la domanda delle
/// modifiche non salvate: annullata quella, nulla resta in attesa, e chiudendo più tardi l'app non si riapre da sola.
#[derive(Default)]
pub struct Riapertura {
    pub copiata: std::sync::Mutex<Option<PathBuf>>,
    pub da_aprire: std::sync::Mutex<Option<(PathBuf, Option<PathBuf>)>>,
}

/// Gli argomenti di `open` per aprire `app`, col `progetto` se c'è (`open -a <app> <progetto>`: il progetto arriva alla
/// copia come un file aperto dal Finder).
pub fn argomenti_di_open(app: &Path, progetto: Option<&Path>) -> Vec<std::ffi::OsString> {
    match progetto {
        Some(p) => vec!["-a".into(), app.into(), p.into()],
        None => vec![app.into()],
    }
}

/// «Copia in Applicazioni e riapri» (anche «Sostituisci la versione …»): la copia senza il segno di quarantena, e basta.
/// Poi l'interfaccia chiede delle modifiche non salvate, arma la riapertura (`apri_da_applicazioni`) e chiude la
/// finestra. Fuori dal ciclo della finestra: la copia dura qualche secondo.
#[tauri::command(async)]
pub fn copia_in_applicazioni(app: tauri::AppHandle) -> Result<(), ErroreDellaCopia> {
    #[cfg(target_os = "macos")]
    {
        use tauri::Manager;
        let s = mac::situazione(&app).ok_or_else(|| ErroreDellaCopia::altro("non trovo dove si trova AlgoDesign"))?;
        let (destinazione, amministratore) = match che_cosa_fare(&s) {
            StatoDellaCopia::Proponi { destinazione, .. } => (PathBuf::from(destinazione), false),
            StatoDellaCopia::Sostituisci { destinazione, amministratore, .. } | StatoDellaCopia::ConSegno { destinazione, amministratore, .. } => (PathBuf::from(destinazione), amministratore),
            altro => return Err(ErroreDellaCopia::altro(format!("niente da copiare ({altro:?})"))),
        };
        if amministratore { mac::copia_da_amministratore(&s.app, &destinazione)? } else { mac::copia(&s.app, &destinazione)? }
        if let Some(r) = app.try_state::<Riapertura>() {
            *r.copiata.lock().unwrap_or_else(|e| e.into_inner()) = Some(destinazione);
        }
        Ok(())
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = app;
        Err(ErroreDellaCopia::altro("la copia in Applicazioni c'è solo sul Mac"))
    }
}

/// «Apri da Applicazioni» (e la riapertura dopo la copia): arma l'apertura della copia fra le app, col progetto aperto
/// (`percorso`), per quando questa app sarà uscita; la finestra la chiude poi l'interfaccia. Aprirla subito attiverebbe
/// questa (lo stesso identificatore) invece di avviare quella.
#[tauri::command(async)]
pub fn apri_da_applicazioni(app: tauri::AppHandle, percorso: Option<String>) -> Result<(), ErroreDellaCopia> {
    #[cfg(target_os = "macos")]
    {
        use tauri::Manager;
        let s = mac::situazione(&app).ok_or_else(|| ErroreDellaCopia::altro("non trovo dove si trova AlgoDesign"))?;
        let destinazione = match che_cosa_fare(&s) {
            StatoDellaCopia::GiaPresente { destinazione, .. } | StatoDellaCopia::PiuNuova { destinazione, .. } => PathBuf::from(destinazione),
            altro => return Err(ErroreDellaCopia::altro(format!("niente da aprire ({altro:?})"))),
        };
        let r = app.try_state::<Riapertura>().ok_or_else(|| ErroreDellaCopia::altro("la riapertura non è pronta"))?;
        *r.da_aprire.lock().unwrap_or_else(|e| e.into_inner()) = Some((destinazione, percorso.map(PathBuf::from)));
        Ok(())
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = (app, percorso);
        Err(ErroreDellaCopia::altro("la copia in Applicazioni c'è solo sul Mac"))
    }
}

/// All'uscita dell'app (`RunEvent::Exit`), se è armata: il segno per la copia riaperta (se è quella appena scritta), poi
/// l'apertura della copia quando questo processo è finito.
#[cfg(target_os = "macos")]
pub fn all_uscita(app: &tauri::AppHandle) {
    use tauri::Manager;
    let Some(r) = app.try_state::<Riapertura>() else { return };
    let Some((destinazione, progetto)) = r.da_aprire.lock().unwrap_or_else(|e| e.into_inner()).take() else { return };
    if r.copiata.lock().unwrap_or_else(|e| e.into_inner()).as_deref() == Some(destinazione.as_path()) {
        if let Ok(cartella) = app.path().app_config_dir() {
            let _ = std::fs::create_dir_all(&cartella);
            let _ = std::fs::write(cartella.join(SEGNO), destinazione.display().to_string());
        }
    }
    let _ = mac::apri_dopo_l_uscita(&argomenti_di_open(&destinazione, progetto.as_deref()));
}

/// Ciò che solo il Mac sa fare: dove sta l'app e se il suo volume è in sola lettura, le copie presenti, la copia senza il
/// segno, l'apertura della copia dopo l'uscita di questa.
#[cfg(target_os = "macos")]
mod mac {
    use super::*;
    use std::ffi::CString;
    use std::os::unix::ffi::OsStrExt;
    use std::process::{Command, Stdio};
    use tauri::Manager;

    /// Il pacchetto di questa app: l'eseguibile sta in `AlgoDesign.app/Contents/MacOS/`.
    fn pacchetto() -> Option<PathBuf> {
        std::env::current_exe().ok()?.ancestors().nth(3).map(Path::to_path_buf)
    }

    fn c(p: &Path) -> Option<CString> {
        CString::new(p.as_os_str().as_bytes()).ok()
    }

    /// Il volume di `p` è in sola lettura: il disco del `.dmg`, o la copia isolata in cui macOS sposta un'app col segno.
    fn in_sola_lettura(p: &Path) -> bool {
        let Some(percorso) = c(p) else { return false };
        // SAFETY: `statfs` scrive solo nella struttura passata, azzerata e della misura giusta.
        let mut s: libc::statfs = unsafe { std::mem::zeroed() };
        unsafe { libc::statfs(percorso.as_ptr(), &mut s) == 0 && (s.f_flags & libc::MNT_RDONLY as u32) != 0 }
    }

    /// L'utente può scrivere nella cartella (un account standard non può in `/Applications`).
    fn scrivibile(p: &Path) -> bool {
        // SAFETY: `access` legge solo il percorso, terminato da zero.
        c(p).is_some_and(|percorso| unsafe { libc::access(percorso.as_ptr(), libc::W_OK) == 0 })
    }

    /// Una voce dell'`Info.plist` di un'app (la versione, l'identificatore), se si legge.
    fn voce_di(app: &Path, voce: &str) -> Option<String> {
        let o = Command::new("/usr/libexec/PlistBuddy").arg("-c").arg(format!("Print :{voce}")).arg(app.join("Contents").join("Info.plist")).stdin(Stdio::null()).output().ok()?;
        let v = String::from_utf8_lossy(&o.stdout).trim().to_owned();
        (o.status.success() && !v.is_empty()).then_some(v)
    }

    /// Un processo in esecuzione ha l'eseguibile dentro `app`.
    fn aperta(app: &Path) -> bool {
        let Ok(o) = Command::new("/bin/ps").args(["-axww", "-o", "comm="]).stdin(Stdio::null()).output() else { return false };
        let dentro = format!("{}/Contents/MacOS/", app.display());
        String::from_utf8_lossy(&o.stdout).lines().any(|r| r.trim_start().starts_with(&dentro))
    }

    fn presente(cartella: &Path, identificatore: &str) -> Option<CopiaPresente> {
        let app = cartella.join(NOME_DELL_APP);
        app.is_dir().then(|| CopiaPresente {
            versione: voce_di(&app, "CFBundleShortVersionString"),
            aperta: aperta(&app),
            con_segno: ha_il_segno(&app),
            di_un_altro: voce_di(&app, "CFBundleIdentifier").is_some_and(|i| i != identificatore),
        })
    }

    pub fn situazione(app: &tauri::AppHandle) -> Option<Situazione> {
        let pacchetto = pacchetto()?;
        let di_tutti = PathBuf::from("/Applications");
        let dell_utente = PathBuf::from(std::env::var_os("HOME")?).join("Applications");
        let dal_disco = in_sola_lettura(&pacchetto);
        let identificatore = &app.config().identifier;
        // Le copie presenti contano solo aperta dal disco: da Applicazioni non si propone nulla, e non si guarda nulla.
        let presente = |cartella: &Path| if dal_disco { presente(cartella, identificatore) } else { None };
        Some(Situazione {
            dal_disco,
            propria: app.package_info().version.to_string(),
            appena_copiata: app.try_state::<AppenaCopiata>().and_then(|s| s.0.clone()),
            presente_di_tutti: presente(&di_tutti),
            presente_dell_utente: presente(&dell_utente),
            di_tutti_scrivibile: scrivibile(&di_tutti),
            app: pacchetto,
            di_tutti,
            dell_utente,
        })
    }

    fn esegui(comando: &mut Command) -> Result<(), ErroreDellaCopia> {
        let o = comando.stdin(Stdio::null()).output().map_err(|e| ErroreDellaCopia::da_io(&e))?;
        if o.status.success() { Ok(()) } else { Err(ErroreDellaCopia::da_testo(&String::from_utf8_lossy(&o.stderr))) }
    }

    fn ha_il_segno(p: &Path) -> bool {
        Command::new("/usr/bin/xattr").args(["-p", "com.apple.quarantine"]).arg(p).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null()).status().is_ok_and(|s| s.success())
    }

    /// La copia di `sorgente` in `destinazione` **escludendo il segno di quarantena**: `ditto --noqtn` in un pacchetto
    /// provvisorio accanto, il segno tolto comunque e controllato, poi lo scambio con la copia di prima, se c'è (rimessa
    /// a posto se lo scambio non riesce).
    pub fn copia(sorgente: &Path, destinazione: &Path) -> Result<(), ErroreDellaCopia> {
        let cartella = destinazione.parent().ok_or_else(|| ErroreDellaCopia::altro("la destinazione non ha una cartella"))?;
        std::fs::create_dir_all(cartella).map_err(|e| ErroreDellaCopia::da_io(&e))?;
        let id = std::process::id();
        let nuova = cartella.join(format!(".AlgoDesign-nuova-{id}.app"));
        let vecchia = cartella.join(format!(".AlgoDesign-vecchia-{id}.app"));
        let _ = std::fs::remove_dir_all(&nuova);
        let scritta = esegui(Command::new("/usr/bin/ditto").arg("--noqtn").arg(sorgente).arg(&nuova)).and_then(|()| {
            let _ = esegui(Command::new("/usr/bin/xattr").args(["-dr", "com.apple.quarantine"]).arg(&nuova));
            if ha_il_segno(&nuova) || ha_il_segno(&nuova.join("Contents").join("MacOS").join("algodesign")) {
                Err(ErroreDellaCopia { genere: "segno", dettaglio: "la copia ha ancora il segno di quarantena".to_owned() })
            } else {
                Ok(())
            }
        });
        if let Err(e) = scritta {
            let _ = std::fs::remove_dir_all(&nuova);
            return Err(e);
        }
        if destinazione.exists() {
            if let Err(e) = std::fs::rename(destinazione, &vecchia) {
                let _ = std::fs::remove_dir_all(&nuova);
                return Err(ErroreDellaCopia::da_io(&e));
            }
            if let Err(e) = std::fs::rename(&nuova, destinazione) {
                let _ = std::fs::rename(&vecchia, destinazione);
                let _ = std::fs::remove_dir_all(&nuova);
                return Err(ErroreDellaCopia::da_io(&e));
            }
            let _ = std::fs::remove_dir_all(&vecchia);
        } else if let Err(e) = std::fs::rename(&nuova, destinazione) {
            let _ = std::fs::remove_dir_all(&nuova);
            return Err(ErroreDellaCopia::da_io(&e));
        }
        Ok(())
    }

    /// La stessa copia come chi amministra il Mac: macOS chiede nome e password nella sua finestra (`osascript`, «with
    /// administrator privileges»); annullata, l'errore è del genere `annullata`. Il segno lo controlla lo script prima dello
    /// scambio, e qui si guarda anche l'eseguibile, come nella copia dell'utente.
    pub fn copia_da_amministratore(sorgente: &Path, destinazione: &Path) -> Result<(), ErroreDellaCopia> {
        esegui(Command::new("/usr/bin/osascript").arg("-e").arg(script_da_amministratore(sorgente, destinazione, std::process::id())))?;
        if ha_il_segno(destinazione) || ha_il_segno(&destinazione.join("Contents").join("MacOS").join("algodesign")) {
            return Err(ErroreDellaCopia { genere: "segno", dettaglio: "la copia ha ancora il segno di quarantena".to_owned() });
        }
        Ok(())
    }

    /// `open` con gli `argomenti` quando questo processo è uscito: aprire la copia prima attiverebbe questa (lo stesso
    /// identificatore) invece di avviare quella.
    pub fn apri_dopo_l_uscita(argomenti: &[std::ffi::OsString]) -> Result<(), String> {
        Command::new("/bin/sh")
            .arg("-c")
            .arg("pid=\"$1\"; shift; while /bin/kill -0 \"$pid\" 2>/dev/null; do /bin/sleep 0.2; done; exec /usr/bin/open \"$@\"")
            .arg("apri-dopo-l-uscita")
            .arg(std::process::id().to_string())
            .args(argomenti)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .map(drop)
            .map_err(|e| e.to_string())
    }
}

/// Una copia di AlgoDesign già presente in una cartella delle app: la sua versione (assente se non si legge) e se è
/// aperta in questo momento.
#[derive(Debug, Clone, PartialEq)]
pub struct CopiaPresente {
    pub versione: Option<String>,
    pub aperta: bool,
    /// Porta il segno di quarantena (trascinata col Finder dal disco): aperta, macOS proporrebbe il Cestino.
    pub con_segno: bool,
    /// Si chiama così ma dice di essere un'altra app (`CFBundleIdentifier`): non si tocca.
    pub di_un_altro: bool,
}

/// Un errore della copia, col genere che l'interfaccia dice con parole sue (`permesso`, `spazio`, `segno`, `altro`) e il
/// dettaglio del sistema, per chi lo cerca.
#[derive(Serialize, Debug, Clone, PartialEq)]
pub struct ErroreDellaCopia {
    pub genere: &'static str,
    pub dettaglio: String,
}

impl ErroreDellaCopia {
    /// Un errore del file system (lo scambio delle copie, la cartella creata).
    pub fn da_io(e: &std::io::Error) -> Self {
        use std::io::ErrorKind;
        let genere = match e.kind() {
            ErrorKind::PermissionDenied | ErrorKind::ReadOnlyFilesystem => "permesso",
            ErrorKind::StorageFull | ErrorKind::QuotaExceeded => "spazio",
            _ => "altro",
        };
        ErroreDellaCopia { genere, dettaglio: e.to_string() }
    }

    /// Il testo d'errore di un programma del sistema (`ditto`), in inglese.
    pub fn da_testo(t: &str) -> Self {
        // La finestra della password chiusa con «Annulla» (AppleScript, errore -128): non è un errore da dire.
        let genere = if t.contains("(-128)") {
            "annullata"
        } else if t.contains(ANCORA_COL_SEGNO) {
            "segno"
        } else if t.contains("Permission denied") || t.contains("Operation not permitted") || t.contains("Read-only file system") {
            "permesso"
        } else if t.contains("No space left") || t.contains("quota exceeded") {
            "spazio"
        } else {
            "altro"
        };
        ErroreDellaCopia { genere, dettaglio: t.trim().to_owned() }
    }

    /// Un errore senza un genere suo.
    pub fn altro(dettaglio: impl Into<String>) -> Self {
        ErroreDellaCopia { genere: "altro", dettaglio: dettaglio.into() }
    }
}

/// Ciò che l'app sa di sé e delle cartelle delle app, raccolto dal Mac (o scritto da una prova).
#[derive(Debug, Clone)]
pub struct Situazione {
    /// Aperta dal disco del `.dmg`: il volume dell'app è in sola lettura.
    pub dal_disco: bool,
    /// La versione di questa app.
    pub propria: String,
    /// Il pacchetto di questa app (`…/AlgoDesign.app`).
    pub app: PathBuf,
    /// La copia appena scritta da un'altra apertura, prima di riaprire da lì (il segno lasciato prima di chiudersi).
    pub appena_copiata: Option<PathBuf>,
    /// La cartella delle app di tutti (`/Applications`) e quella dell'utente (`~/Applications`).
    pub di_tutti: PathBuf,
    pub dell_utente: PathBuf,
    /// Le copie già presenti nelle due cartelle.
    pub presente_di_tutti: Option<CopiaPresente>,
    pub presente_dell_utente: Option<CopiaPresente>,
    /// Se l'utente può scrivere nella cartella delle app di tutti (un account standard non può).
    pub di_tutti_scrivibile: bool,
}

/// Che cosa l'app propone. `destinazione` è il pacchetto in una cartella delle app; `inizio` è il nome della cartella
/// Inizio quando la destinazione è la cartella delle app dell'utente (`~/Applications`), assente per quella di tutti.
#[derive(Serialize, Debug, Clone, PartialEq)]
#[serde(tag = "caso", rename_all = "camelCase")]
pub enum StatoDellaCopia {
    /// Non aperta dal disco (o non sul Mac): niente da proporre.
    Nessuna,
    /// Nessuna copia nelle cartelle delle app: proporre di copiarla.
    Proponi { destinazione: String, inizio: Option<String> },
    /// Una versione più vecchia (o illeggibile) nelle cartelle delle app: proporre di sostituirla.
    /// `amministratore`: la cartella non è scrivibile dall'utente (la versione vecchia l'ha messa chi amministra il Mac):
    /// la copia chiede il nome e la password di chi amministra, con la finestra di macOS.
    Sostituisci { destinazione: String, inizio: Option<String>, versione: Option<String>, amministratore: bool },
    /// Una versione più vecchia, aperta in questo momento: si fa chiudere prima di sostituirla.
    ChiudiPrima { destinazione: String, inizio: Option<String>, versione: Option<String> },
    /// La stessa versione c'è già: si porta lì, senza proporre una copia.
    GiaPresente { destinazione: String, inizio: Option<String> },
    /// La stessa versione c'è già, ma col segno (trascinata col Finder): si propone di copiarla al suo posto.
    ConSegno { destinazione: String, inizio: Option<String>, amministratore: bool },
    /// Una versione più nuova c'è già: si porta lì, e non si sostituisce mai all'indietro.
    PiuNuova { destinazione: String, inizio: Option<String>, versione: String, propria: String },
    /// Questa è la copia appena scritta, riaperta da lì.
    Fatta { destinazione: String, inizio: Option<String> },
}

/// Il confronto fra due versioni come `1.1.0` o `0.5.0-beta.1`: i numeri uno per uno, poi una versione senza
/// suffisso viene dopo la stessa col suffisso, e due suffissi si confrontano parte per parte (numeri come numeri).
pub fn confronta_versioni(a: &str, b: &str) -> Ordering {
    fn parti(v: &str) -> (Vec<u64>, Option<&str>) {
        let (numeri, suffisso) = match v.trim().split_once('-') {
            Some((n, s)) => (n, Some(s)),
            None => (v.trim(), None),
        };
        (numeri.split('.').map(|n| n.parse().unwrap_or(0)).collect(), suffisso)
    }
    let ((na, sa), (nb, sb)) = (parti(a), parti(b));
    for i in 0..na.len().max(nb.len()) {
        let o = na.get(i).unwrap_or(&0).cmp(nb.get(i).unwrap_or(&0));
        if o != Ordering::Equal {
            return o;
        }
    }
    match (sa, sb) {
        (None, None) => Ordering::Equal,
        (None, Some(_)) => Ordering::Greater,
        (Some(_), None) => Ordering::Less,
        (Some(x), Some(y)) => {
            let (px, py): (Vec<&str>, Vec<&str>) = (x.split('.').collect(), y.split('.').collect());
            for i in 0..px.len().max(py.len()) {
                let o = match (px.get(i), py.get(i)) {
                    (None, None) => Ordering::Equal,
                    (None, Some(_)) => Ordering::Less,
                    (Some(_), None) => Ordering::Greater,
                    (Some(p), Some(q)) => match (p.parse::<u64>(), q.parse::<u64>()) {
                        (Ok(m), Ok(n)) => m.cmp(&n),
                        _ => p.cmp(q),
                    },
                };
                if o != Ordering::Equal {
                    return o;
                }
            }
            Ordering::Equal
        }
    }
}

/// Che cosa scrive lo script di chi amministra quando la copia ha ancora il segno: il genere `segno` lo riconosce da qui.
const ANCORA_COL_SEGNO: &str = "AlgoDesign: com.apple.quarantine";

/// L'AppleScript che fa la copia come chi amministra il Mac (la finestra di macOS chiede nome e password).
pub fn script_da_amministratore(sorgente: &Path, destinazione: &Path, id: u32) -> String {
    let comandi = comandi_da_amministratore(sorgente, destinazione, id);
    format!("do shell script \"{}\" with administrator privileges", comandi.replace('\\', "\\\\").replace('"', "\\\""))
}

/// I comandi per la shell: gli stessi passi della copia dell'utente. Il segno si controlla sulla copia nuova, prima dello
/// scambio; se un passo non riesce, la copia di prima resta (o torna) al suo posto e quella provvisoria si toglie.
fn comandi_da_amministratore(sorgente: &Path, destinazione: &Path, id: u32) -> String {
    // Fra apici per la shell (un apice chiude, si scrive e riapre), poi barre e virgolette chiuse per AppleScript.
    let sh = |p: &str| format!("'{}'", p.replace('\'', r"'\''"));
    let cartella = destinazione.parent().map(|c| c.display().to_string()).unwrap_or_default();
    let (s, d) = (sh(&sorgente.display().to_string()), sh(&destinazione.display().to_string()));
    let (n, v) = (sh(&format!("{cartella}/.AlgoDesign-nuova-{id}.app")), sh(&format!("{cartella}/.AlgoDesign-vecchia-{id}.app")));
    format!(
        "{{ /bin/rm -rf {n} && /usr/bin/ditto --noqtn {s} {n} && {{ /usr/bin/xattr -dr com.apple.quarantine {n} || true; }} && {{ ! /usr/bin/xattr -p com.apple.quarantine {n} >/dev/null 2>&1 || {{ echo '{ANCORA_COL_SEGNO}' >&2; false; }}; }} && {{ [ ! -e {d} ] || /bin/mv {d} {v}; }} && {{ /bin/mv {n} {d} || {{ [ ! -e {v} ] || /bin/mv {v} {d}; false; }}; }}; }} || {{ /bin/rm -rf {n}; exit 1; }}; /bin/rm -rf {v}"
    )
}

/// Il pacchetto dell'app dentro una cartella delle app, scritto coi separatori del Mac.
fn pacchetto_in(cartella: &Path) -> String {
    format!("{}/{NOME_DELL_APP}", cartella.display())
}

/// Che cosa proporre, deciso da ciò che l'app sa di sé e delle cartelle delle app.
pub fn che_cosa_fare(s: &Situazione) -> StatoDellaCopia {
    // La copia appena scritta, riaperta da lì: lo dice il segno lasciato dall'apertura dal disco.
    if s.appena_copiata.as_deref() == Some(s.app.as_path()) {
        let inizio = s.app.parent().and_then(|c| inizio_se_dell_utente(c, s));
        return StatoDellaCopia::Fatta { destinazione: s.app.display().to_string(), inizio };
    }
    if !s.dal_disco {
        return StatoDellaCopia::Nessuna;
    }
    // Conta prima la cartella di tutti: è quella che «Applicazioni» del Finder mostra.
    let presente = match (&s.presente_di_tutti, &s.presente_dell_utente) {
        (Some(p), _) => Some((&s.di_tutti, p)),
        (None, Some(p)) => Some((&s.dell_utente, p)),
        (None, None) => None,
    };
    let Some((cartella, copia)) = presente else {
        let cartella = if s.di_tutti_scrivibile { &s.di_tutti } else { &s.dell_utente };
        return StatoDellaCopia::Proponi { destinazione: pacchetto_in(cartella), inizio: inizio_se_dell_utente(cartella, s) };
    };
    // Un'altra app con lo stesso nome: sostituirla la cancellerebbe. Nessuna proposta, e da qui AlgoDesign si usa lo stesso.
    if copia.di_un_altro {
        return StatoDellaCopia::Nessuna;
    }
    let (destinazione, inizio) = (pacchetto_in(cartella), inizio_se_dell_utente(cartella, s));
    // La copia di chi amministra il Mac, in una cartella dove l'utente non può scrivere.
    let amministratore = cartella == &s.di_tutti && !s.di_tutti_scrivibile;
    let ordine = copia.versione.as_deref().map(|v| confronta_versioni(v, &s.propria));
    match ordine {
        // Trascinata col Finder e mai aperta: da lì macOS proporrebbe il Cestino. Aperta, è già approvata.
        Some(Ordering::Equal) if copia.con_segno && !copia.aperta => StatoDellaCopia::ConSegno { destinazione, inizio, amministratore },
        Some(Ordering::Equal) => StatoDellaCopia::GiaPresente { destinazione, inizio },
        Some(Ordering::Greater) => StatoDellaCopia::PiuNuova { destinazione, inizio, versione: copia.versione.clone().unwrap_or_default(), propria: s.propria.clone() },
        // Più vecchia, o illeggibile.
        _ if copia.aperta => StatoDellaCopia::ChiudiPrima { destinazione, inizio, versione: copia.versione.clone() },
        _ => StatoDellaCopia::Sostituisci { destinazione, inizio, versione: copia.versione.clone(), amministratore },
    }
}

/// Il nome della cartella Inizio, quando `cartella` è la cartella delle app dell'utente.
fn inizio_se_dell_utente(cartella: &Path, s: &Situazione) -> Option<String> {
    (cartella == s.dell_utente).then(|| s.dell_utente.parent().and_then(Path::file_name).map(|n| n.to_string_lossy().into_owned()).unwrap_or_default())
}

#[cfg(test)]
mod prove {
    use super::*;

    fn situazione() -> Situazione {
        Situazione {
            dal_disco: true,
            propria: "1.1.1".to_owned(),
            app: PathBuf::from("/private/var/folders/x/AppTranslocation/ABC/d/AlgoDesign.app"),
            appena_copiata: None,
            di_tutti: PathBuf::from("/Applications"),
            dell_utente: PathBuf::from("/Users/mario/Applications"),
            presente_di_tutti: None,
            presente_dell_utente: None,
            di_tutti_scrivibile: true,
        }
    }

    fn presente(versione: &str, aperta: bool) -> Option<CopiaPresente> {
        Some(CopiaPresente { versione: Some(versione.to_owned()), aperta, con_segno: false, di_un_altro: false })
    }

    #[test]
    fn la_stessa_versione_trascinata_col_segno_si_copia_al_suo_posto() {
        // Trascinata col Finder, la copia porta il segno: aperta da lì, macOS proporrebbe «Sposta nel Cestino».
        let s = Situazione { presente_di_tutti: Some(CopiaPresente { versione: Some("1.1.1".to_owned()), aperta: false, con_segno: true, di_un_altro: false }), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::ConSegno { destinazione: DI_TUTTI.to_owned(), inizio: None, amministratore: false });
        // Aperta, è già stata approvata e si apre: ci si porta lì.
        let s = Situazione { presente_di_tutti: Some(CopiaPresente { versione: Some("1.1.1".to_owned()), aperta: true, con_segno: true, di_un_altro: false }), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::GiaPresente { destinazione: DI_TUTTI.to_owned(), inizio: None });
        // Una versione vecchia col segno si sostituisce comunque.
        let s = Situazione { presente_di_tutti: Some(CopiaPresente { versione: Some("1.1.0".to_owned()), aperta: false, con_segno: true, di_un_altro: false }), ..situazione() };
        assert!(matches!(che_cosa_fare(&s), StatoDellaCopia::Sostituisci { .. }));
    }

    #[test]
    fn una_copia_nella_cartella_di_tutti_non_scrivibile_si_sostituisce_con_chi_amministra() {
        // La versione vecchia messa in Applicazioni da chi amministra il Mac; l'utente standard non può scriverci.
        let s = Situazione { presente_di_tutti: presente("1.1.0", false), di_tutti_scrivibile: false, ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Sostituisci { destinazione: DI_TUTTI.to_owned(), inizio: None, versione: Some("1.1.0".to_owned()), amministratore: true });
        let s = Situazione { presente_di_tutti: Some(CopiaPresente { versione: Some("1.1.1".to_owned()), aperta: false, con_segno: true, di_un_altro: false }), di_tutti_scrivibile: false, ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::ConSegno { destinazione: DI_TUTTI.to_owned(), inizio: None, amministratore: true });
        // Nella cartella dell'utente non serve mai.
        let s = Situazione { presente_dell_utente: presente("1.1.0", false), di_tutti_scrivibile: false, ..situazione() };
        assert!(matches!(che_cosa_fare(&s), StatoDellaCopia::Sostituisci { amministratore: false, .. }));
    }

    #[test]
    fn lo_script_della_copia_da_amministratore_esclude_il_segno_e_scambia_le_copie() {
        let sorgente = Path::new("/private/var/folders/x/AppTranslocation/A B/d/AlgoDesign.app");
        let script = script_da_amministratore(sorgente, Path::new(DI_TUTTI), 42);
        assert!(script.starts_with("do shell script \""), "{script}");
        assert!(script.ends_with("\" with administrator privileges"), "{script}");
        for parte in [
            "/usr/bin/ditto --noqtn '/private/var/folders/x/AppTranslocation/A B/d/AlgoDesign.app' '/Applications/.AlgoDesign-nuova-42.app'",
            "/usr/bin/xattr -dr com.apple.quarantine '/Applications/.AlgoDesign-nuova-42.app'",
            "/bin/mv '/Applications/AlgoDesign.app' '/Applications/.AlgoDesign-vecchia-42.app'",
            "/bin/mv '/Applications/.AlgoDesign-nuova-42.app' '/Applications/AlgoDesign.app'",
            "/bin/rm -rf '/Applications/.AlgoDesign-vecchia-42.app'",
        ] {
            assert!(script.contains(parte), "manca «{parte}» in {script}");
        }
        // Un apice, una virgolette e una barra rovesciata nel percorso: chiusi per la shell, poi per AppleScript.
        let strano = script_da_amministratore(Path::new("/Volumes/x/l'a\"b\\c/AlgoDesign.app"), Path::new(DI_TUTTI), 1);
        assert!(strano.contains(r#"'/Volumes/x/l'\\''a\"b\\c/AlgoDesign.app'"#), "{strano}");
    }

    /// I comandi di chi amministra eseguiti davvero da una shell, con `ditto` e `xattr` finti in una cartella di prova. La
    /// copia che riesce, quella che non riesce (il disco pieno) e quella che ha ancora il segno: negli ultimi due casi la
    /// versione di prima resta, e nessuna copia provvisoria.
    #[cfg(unix)]
    #[test]
    fn i_comandi_di_chi_amministra_lasciano_sempre_una_copia_e_nessun_provvisorio() {
        use std::os::unix::fs::PermissionsExt;
        let eseguibile = |p: &Path, testo: &str| {
            std::fs::write(p, format!("#!/bin/sh\n{testo}\n")).unwrap();
            std::fs::set_permissions(p, std::fs::Permissions::from_mode(0o755)).unwrap();
        };
        let copia_tutto = "shift; cp -R \"$1\" \"$2\"";
        for (nome, ditto, xattr, atteso, genere) in [
            ("riesce", copia_tutto, "[ \"$1\" = -dr ]", "nuova", None),
            ("spazio", "shift; mkdir \"$2\"; echo 'ditto: No space left on device' >&2; exit 1", "[ \"$1\" = -dr ]", "vecchia", Some("spazio")),
            ("segno", copia_tutto, "exit 0", "vecchia", Some("segno")),
        ] {
            let qui = crate::cartella_di_prova(&format!("copia-da-amministratore-{nome}"));
            let (sorgente, app) = (qui.join("disco l'altro").join(NOME_DELL_APP), qui.join("Applicazioni").join(NOME_DELL_APP));
            for (p, testo) in [(&sorgente, "nuova"), (&app, "vecchia")] {
                std::fs::create_dir_all(p).unwrap();
                std::fs::write(p.join("versione"), testo).unwrap();
            }
            eseguibile(&qui.join("ditto"), ditto);
            eseguibile(&qui.join("xattr"), xattr);
            let comandi = comandi_da_amministratore(&sorgente, &app, 42)
                .replace("/usr/bin/ditto", &qui.join("ditto").display().to_string())
                .replace("/usr/bin/xattr", &qui.join("xattr").display().to_string());
            let o = std::process::Command::new("/bin/sh").arg("-c").arg(&comandi).output().unwrap();
            let errore = String::from_utf8_lossy(&o.stderr).into_owned();
            assert_eq!(std::fs::read_to_string(app.join("versione")).unwrap(), atteso, "{nome}: {errore}");
            assert_eq!(std::fs::read_dir(app.parent().unwrap()).unwrap().count(), 1, "{nome}: resta una copia provvisoria");
            assert_eq!((!o.status.success()).then(|| ErroreDellaCopia::da_testo(&errore).genere), genere, "{nome}: {errore}");
            std::fs::remove_dir_all(&qui).unwrap();
        }
    }

    #[test]
    fn un_altra_app_con_lo_stesso_nome_non_si_tocca() {
        let altra = |versione: Option<&str>| Some(CopiaPresente { versione: versione.map(str::to_owned), aperta: false, con_segno: false, di_un_altro: true });
        for versione in [Some("0.1.0"), Some("9.0.0"), None] {
            let s = Situazione { presente_di_tutti: altra(versione), ..situazione() };
            assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Nessuna);
        }
    }

    #[test]
    fn la_password_annullata_non_e_un_errore() {
        assert_eq!(ErroreDellaCopia::da_testo("0:123: execution error: User canceled. (-128)").genere, "annullata");
        assert_eq!(ErroreDellaCopia::da_testo("execution error: Utente ha annullato. (-128)").genere, "annullata");
    }

    #[test]
    fn la_copia_si_riapre_col_progetto_aperto() {
        let app = Path::new(DI_TUTTI);
        assert_eq!(argomenti_di_open(app, None), vec![std::ffi::OsString::from(DI_TUTTI)]);
        let progetto = Path::new("/Users/mario/Documents/media voti.algo");
        assert_eq!(argomenti_di_open(app, Some(progetto)), ["-a", DI_TUTTI, "/Users/mario/Documents/media voti.algo"].map(std::ffi::OsString::from).to_vec());
    }

    #[test]
    fn gli_errori_della_copia_hanno_il_loro_genere() {
        use std::io::{Error, ErrorKind};
        assert_eq!(ErroreDellaCopia::da_io(&Error::from(ErrorKind::PermissionDenied)).genere, "permesso");
        assert_eq!(ErroreDellaCopia::da_io(&Error::from(ErrorKind::StorageFull)).genere, "spazio");
        assert_eq!(ErroreDellaCopia::da_io(&Error::from(ErrorKind::Other)).genere, "altro");
        // Il testo di `ditto`, in inglese.
        assert_eq!(ErroreDellaCopia::da_testo("ditto: /Applications/x: Permission denied").genere, "permesso");
        assert_eq!(ErroreDellaCopia::da_testo("ditto: Operation not permitted").genere, "permesso");
        assert_eq!(ErroreDellaCopia::da_testo("ditto: No space left on device").genere, "spazio");
        assert_eq!(ErroreDellaCopia::da_testo("ditto: qualcos'altro").genere, "altro");
        // Il dettaglio resta, per chi lo cerca; all'interfaccia arriva come genere e dettaglio.
        let e = ErroreDellaCopia::da_testo("No space left on device");
        assert_eq!(serde_json::to_string(&e).unwrap(), r#"{"genere":"spazio","dettaglio":"No space left on device"}"#);
    }

    const DI_TUTTI: &str = "/Applications/AlgoDesign.app";
    const DELL_UTENTE: &str = "/Users/mario/Applications/AlgoDesign.app";

    #[test]
    fn le_versioni_si_confrontano_per_numeri_e_poi_per_suffisso() {
        assert_eq!(confronta_versioni("1.1.0", "1.1.1"), Ordering::Less);
        assert_eq!(confronta_versioni("1.10.0", "1.9.0"), Ordering::Greater);
        assert_eq!(confronta_versioni("1.1.1", "1.1.1"), Ordering::Equal);
        assert_eq!(confronta_versioni("1.1", "1.1.0"), Ordering::Equal);
        assert_eq!(confronta_versioni("1.0.0-beta.1", "1.0.0"), Ordering::Less);
        assert_eq!(confronta_versioni("0.5.0-beta.2", "0.5.0-beta.10"), Ordering::Less);
        assert_eq!(confronta_versioni("0.5.0-alpha.1", "0.5.0-beta.1"), Ordering::Less);
        assert_eq!(confronta_versioni("2.0.0", "1.99.99"), Ordering::Greater);
    }

    #[test]
    fn non_aperta_dal_disco_non_propone_nulla() {
        let s = Situazione { dal_disco: false, ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Nessuna);
        // Nemmeno con una copia vecchia nelle cartelle delle app.
        let s = Situazione { dal_disco: false, presente_di_tutti: presente("1.1.0", false), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Nessuna);
    }

    #[test]
    fn dal_disco_senza_copie_propone_la_cartella_di_tutti() {
        assert_eq!(che_cosa_fare(&situazione()), StatoDellaCopia::Proponi { destinazione: DI_TUTTI.to_owned(), inizio: None });
    }

    #[test]
    fn chi_non_puo_scrivere_nella_cartella_di_tutti_ha_la_cartella_delle_app_dell_utente() {
        let s = Situazione { di_tutti_scrivibile: false, ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Proponi { destinazione: DELL_UTENTE.to_owned(), inizio: Some("mario".to_owned()) });
    }

    #[test]
    fn la_stessa_versione_gia_presente_porta_li_senza_proporre_una_copia() {
        let s = Situazione { presente_di_tutti: presente("1.1.1", false), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::GiaPresente { destinazione: DI_TUTTI.to_owned(), inizio: None });
        // Aperta o no, è la stessa: ci si porta lì.
        let s = Situazione { presente_di_tutti: presente("1.1.1", true), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::GiaPresente { destinazione: DI_TUTTI.to_owned(), inizio: None });
        // Anche nella cartella dell'utente.
        let s = Situazione { presente_dell_utente: presente("1.1.1", false), di_tutti_scrivibile: false, ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::GiaPresente { destinazione: DELL_UTENTE.to_owned(), inizio: Some("mario".to_owned()) });
    }

    #[test]
    fn una_versione_vecchia_si_sostituisce_detta_col_numero() {
        let s = Situazione { presente_di_tutti: presente("1.1.0", false), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Sostituisci { destinazione: DI_TUTTI.to_owned(), inizio: None, versione: Some("1.1.0".to_owned()), amministratore: false });
        // Una versione che non si legge si tratta come vecchia, senza numero.
        let s = Situazione { presente_di_tutti: Some(CopiaPresente { versione: None, aperta: false, con_segno: false, di_un_altro: false }), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Sostituisci { destinazione: DI_TUTTI.to_owned(), inizio: None, versione: None, amministratore: false });
    }

    #[test]
    fn una_versione_vecchia_aperta_si_fa_chiudere_prima() {
        let s = Situazione { presente_di_tutti: presente("1.1.0", true), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::ChiudiPrima { destinazione: DI_TUTTI.to_owned(), inizio: None, versione: Some("1.1.0".to_owned()) });
    }

    #[test]
    fn una_versione_piu_nuova_non_si_sostituisce_mai() {
        let s = Situazione { presente_di_tutti: presente("1.2.0", false), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::PiuNuova { destinazione: DI_TUTTI.to_owned(), inizio: None, versione: "1.2.0".to_owned(), propria: "1.1.1".to_owned() });
        // Anche aperta: si porta lì.
        let s = Situazione { presente_di_tutti: presente("1.2.0", true), ..situazione() };
        assert!(matches!(che_cosa_fare(&s), StatoDellaCopia::PiuNuova { .. }));
    }

    #[test]
    fn conta_prima_la_copia_nella_cartella_di_tutti() {
        // Due copie: quella di tutti è quella che «Applicazioni» del Finder mostra.
        let s = Situazione { presente_di_tutti: presente("1.1.0", false), presente_dell_utente: presente("1.1.1", false), ..situazione() };
        assert!(matches!(che_cosa_fare(&s), StatoDellaCopia::Sostituisci { destinazione, .. } if destinazione == DI_TUTTI));
    }

    #[test]
    fn la_copia_appena_scritta_e_riaperta_da_li_dice_fatto() {
        let s = Situazione { dal_disco: false, app: PathBuf::from(DI_TUTTI), appena_copiata: Some(PathBuf::from(DI_TUTTI)), presente_di_tutti: presente("1.1.1", true), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Fatta { destinazione: DI_TUTTI.to_owned(), inizio: None });
        let s = Situazione { dal_disco: false, app: PathBuf::from(DELL_UTENTE), appena_copiata: Some(PathBuf::from(DELL_UTENTE)), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Fatta { destinazione: DELL_UTENTE.to_owned(), inizio: Some("mario".to_owned()) });
        // Il segno di un'altra copia non conta.
        let s = Situazione { dal_disco: false, app: PathBuf::from(DI_TUTTI), appena_copiata: Some(PathBuf::from(DELL_UTENTE)), ..situazione() };
        assert_eq!(che_cosa_fare(&s), StatoDellaCopia::Nessuna);
    }

    #[test]
    fn lo_stato_arriva_all_interfaccia_col_caso_e_i_campi_in_italiano() {
        let json = serde_json::to_string(&StatoDellaCopia::PiuNuova { destinazione: DI_TUTTI.to_owned(), inizio: None, versione: "1.2.0".to_owned(), propria: "1.1.1".to_owned() }).unwrap();
        assert_eq!(json, r#"{"caso":"piuNuova","destinazione":"/Applications/AlgoDesign.app","inizio":null,"versione":"1.2.0","propria":"1.1.1"}"#);
        assert_eq!(serde_json::to_string(&StatoDellaCopia::Nessuna).unwrap(), r#"{"caso":"nessuna"}"#);
    }

    #[test]
    fn il_segno_della_copia_si_legge_una_volta_sola() {
        let cartella = crate::cartella_di_prova("segno-della-copia");
        assert_eq!(leggi_il_segno(&cartella), None);
        std::fs::write(cartella.join(SEGNO), format!("{DI_TUTTI}\n")).unwrap();
        assert_eq!(leggi_il_segno(&cartella), Some(PathBuf::from(DI_TUTTI)));
        assert!(!cartella.join(SEGNO).exists(), "il segno resta dopo la lettura");
        assert_eq!(leggi_il_segno(&cartella), None);
        // Un segno vuoto non è una copia.
        std::fs::write(cartella.join(SEGNO), "").unwrap();
        assert_eq!(leggi_il_segno(&cartella), None);
        std::fs::remove_dir_all(&cartella).unwrap();
    }
}
