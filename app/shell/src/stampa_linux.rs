//! La stampa per gruppi su Linux: WebKitGTK e GTK 3 (il resto è in `stampa.rs`).
//!
//! Un gruppo si stampa su un file senza dialogo: `WebKitPrintOperation` col suo foglio e la stampante «Stampa su file» di GTK.
//! Un foglio orizzontale è una carta 297 × 210 in VERTICALE: con l'A4 girato il motore dà pagine delle misure giuste e vuote
//! (misurato nella 2.50.4 e nella 2.52.6; WebKit 286614 e 316395). I margini sono quelli del foglio, mai quelli di `@page`.
//!
//! Il dialogo è `GtkPrintUnixDialog` sul PDF già composto (`gtk_print_job_set_source_file`), coi fogli già nel loro verso: la
//! carta e l'orientamento non si scelgono lì. A un PDF già fatto GTK non applica l'intervallo, le copie e l'ordine scelti da
//! chi stampa: li dice il lavoro di stampa (ciò che una stampante sa fare da sé non c'è più) e li applica `Scelta`.
//!
//! Tutto gira sul filo principale, quello di GTK, dove porta `with_webview`. Il crate `gtk` non ha il dialogo, la stampante e
//! il lavoro di stampa di Unix: le loro funzioni sono dichiarate qui, dalle intestazioni di GTK 3.24.
//!
//! CHE COSA NON GUARDA: una carta diversa dall'A4 nella stampante; se la stampante ha stampato (il lavoro è della coda).

use crate::stampa::{Errore, Esito, Parita, Scelta, di_la_fine};
use gtk::ffi::{GtkPageRange, GtkPageSetup, GtkPrintSettings, GtkWidget, GtkWindow};
use gtk::glib::ffi::{GDestroyNotify, GError, gboolean};
use gtk::glib::translate::{ToGlibPtr, from_glib_full, from_glib_none};
use gtk::glib::{self, gobject_ffi};
use gtk::prelude::*;
use std::cell::RefCell;
use std::ffi::{CString, c_char, c_int, c_uint, c_void};
use std::path::{Path, PathBuf};
use std::ptr::{null, null_mut};
use std::rc::Rc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::Sender;
use webkit2gtk::{PrintOperation, PrintOperationExt, SettingsExt, WebView, WebViewExt};

/// Il dialogo, la stampante e il lavoro di stampa di GTK, solo dietro un puntatore.
#[repr(C)]
struct Dialogo([u8; 0]);
#[repr(C)]
struct Stampante([u8; 0]);
#[repr(C)]
struct Lavoro([u8; 0]);

type FineDelLavoro = unsafe extern "C" fn(*mut Lavoro, *mut c_void, *const GError);

// Sono in `libgtk-3`, che il crate `gtk` collega già.
unsafe extern "C" {
    fn gtk_print_unix_dialog_new(titolo: *const c_char, finestra: *mut GtkWindow) -> *mut GtkWidget;
    fn gtk_print_unix_dialog_set_manual_capabilities(dialogo: *mut Dialogo, che: c_uint);
    fn gtk_print_unix_dialog_set_settings(dialogo: *mut Dialogo, impostazioni: *mut GtkPrintSettings);
    fn gtk_print_unix_dialog_set_page_setup(dialogo: *mut Dialogo, foglio: *mut GtkPageSetup);
    fn gtk_print_unix_dialog_get_selected_printer(dialogo: *mut Dialogo) -> *mut Stampante;
    fn gtk_print_unix_dialog_get_settings(dialogo: *mut Dialogo) -> *mut GtkPrintSettings;
    fn gtk_print_unix_dialog_get_page_setup(dialogo: *mut Dialogo) -> *mut GtkPageSetup;
    fn gtk_print_job_new(titolo: *const c_char, stampante: *mut Stampante, impostazioni: *mut GtkPrintSettings, foglio: *mut GtkPageSetup) -> *mut Lavoro;
    fn gtk_print_job_get_pages(lavoro: *mut Lavoro) -> c_int;
    fn gtk_print_job_get_page_ranges(lavoro: *mut Lavoro, quanti: *mut c_int) -> *mut GtkPageRange;
    fn gtk_print_job_get_page_set(lavoro: *mut Lavoro) -> c_int;
    fn gtk_print_job_get_num_copies(lavoro: *mut Lavoro) -> c_int;
    fn gtk_print_job_get_collate(lavoro: *mut Lavoro) -> gboolean;
    fn gtk_print_job_get_reverse(lavoro: *mut Lavoro) -> gboolean;
    fn gtk_print_job_set_source_file(lavoro: *mut Lavoro, file: *const c_char, errore: *mut *mut GError) -> gboolean;
    fn gtk_print_job_send(lavoro: *mut Lavoro, fine: Option<FineDelLavoro>, dati: *mut c_void, libera: GDestroyNotify);
}

/// Ciò che facciamo noi e non la stampante (`GtkPrintCapabilities`): facciate pari o dispari, copie, fascicoli, ordine
/// contrario; e il file è un PDF.
const FACCIAMO_NOI: c_uint = 1 | 1 << 1 | 1 << 2 | 1 << 3 | 1 << 5;

/// Un foglio A4 nel verso dato, coi margini (sopra, destra, sotto, sinistra) in punti.
fn foglio(orizzontale: bool, margini: [f64; 4]) -> gtk::PageSetup {
    let carta = if orizzontale {
        gtk::PaperSize::new_custom("a4_orizzontale", "A4", 297.0, 210.0, gtk::Unit::Mm)
    } else {
        gtk::PaperSize::new(Some("iso_a4"))
    };
    let f = gtk::PageSetup::new();
    f.set_paper_size_and_default_margins(&carta);
    let [sopra, destra, sotto, sinistra] = margini;
    f.set_top_margin(sopra, gtk::Unit::Points);
    f.set_right_margin(destra, gtk::Unit::Points);
    f.set_bottom_margin(sotto, gtk::Unit::Points);
    f.set_left_margin(sinistra, gtk::Unit::Points);
    f
}

/// Stampa la vista su `file` senza dialogo; la fine, o il perché di un errore, arriva a `dillo`.
pub fn stampa_su_file(vista: &WebView, file: &Path, orizzontale: bool, margini: [f64; 4], dillo: Sender<Esito>) {
    let indirizzo = match glib::filename_to_uri(file, None) {
        Ok(i) => i,
        Err(e) => {
            let _ = dillo.send(Err(Errore::interno(e.to_string())));
            return;
        }
    };
    let impostazioni = gtk::PrintSettings::new();
    impostazioni.set(gtk::PRINT_SETTINGS_OUTPUT_URI, Some(indirizzo.as_str()));
    impostazioni.set(gtk::PRINT_SETTINGS_OUTPUT_FILE_FORMAT, Some("pdf"));
    // La stampante si cerca per nome, e GTK dà a questa il nome tradotto.
    impostazioni.set_printer(&glib::dgettext(Some("gtk30"), "Print to File"));

    // Gli sfondi non si stampano, come su Windows e sul Mac: qui il motore di suo li stamperebbe.
    if let Some(s) = WebViewExt::settings(vista) {
        s.set_print_backgrounds(false);
    }
    let operazione = PrintOperation::new(vista);
    operazione.set_page_setup(&foglio(orizzontale, margini));
    operazione.set_print_settings(&impostazioni);
    // L'operazione resta viva fino alla fine. Dopo un errore il motore manda anche `finished`: conta il primo che arriva.
    let tenuta = Rc::new(RefCell::new(None));
    let errore = dillo.clone();
    operazione.connect_failed(move |_, e| drop(errore.send(Err(Errore::sistema(e)))));
    let fino_alla_fine = Rc::clone(&tenuta);
    operazione.connect_finished(move |_| {
        let _ = dillo.send(Ok(true));
        fino_alla_fine.borrow_mut().take();
    });
    *tenuta.borrow_mut() = Some(operazione.clone());
    operazione.print();
}

static APERTO: AtomicBool = AtomicBool::new(false);

/// Se il dialogo di stampa è aperto adesso.
pub fn dialogo_aperto() -> bool {
    APERTO.load(Ordering::SeqCst)
}

/// Apre il dialogo di stampa di GTK, col nome `proposto` per il file; `nome` è quello del lavoro nella coda di una stampante.
/// Con «Stampa» `consegna` prepara i fogli scelti e li dà alla stampante. Con «Stampa su file» `salvato` riceve il PDF, quando
/// è scritto. A `dillo` arriva la fine: `Ok(false)` con «Annulla», un errore se i fogli non sono arrivati; a `in_ritardo` lo
/// stesso errore, se nessuno aspetta più `dillo`.
pub fn apri_il_dialogo(vista: &WebView, nome: &str, proposto: &str, consegna: impl Fn(&Scelta, &dyn Fn(&Path) -> Result<(), Errore>) -> Result<(), Errore> + 'static, salvato: impl Fn(&Path) + 'static, in_ritardo: impl Fn(&Errore) + 'static, dillo: Sender<Esito>) {
    let finestra = vista.toplevel().and_then(|f| f.downcast::<gtk::Window>().ok());
    let impostazioni = gtk::PrintSettings::new();
    impostazioni.set(gtk::PRINT_SETTINGS_OUTPUT_BASENAME, Some(proposto));
    let carta = foglio(false, [0.0; 4]);
    // SAFETY: siamo sul filo principale di GTK, coi tipi delle sue intestazioni; un titolo nullo è quello di GTK, tradotto.
    let dialogo: gtk::Dialog = unsafe {
        let d = gtk_print_unix_dialog_new(null(), finestra.as_ref().map_or(null_mut(), |f| f.to_glib_none().0));
        gtk_print_unix_dialog_set_manual_capabilities(d.cast(), FACCIAMO_NOI);
        gtk_print_unix_dialog_set_settings(d.cast(), impostazioni.to_glib_none().0);
        gtk_print_unix_dialog_set_page_setup(d.cast(), carta.to_glib_none().0);
        from_glib_none(d.cast::<gtk::ffi::GtkDialog>())
    };
    dialogo.set_modal(true);
    dialogo.set_destroy_with_parent(true);
    dialogo.connect_destroy(|_| APERTO.store(false, Ordering::SeqCst));
    let titolo = CString::new(nome.replace('\0', "")).unwrap_or_default();
    let salvato: Rc<dyn Fn(&Path)> = Rc::new(salvato);
    let in_ritardo: Rc<dyn Fn(&Errore)> = Rc::new(in_ritardo);
    dialogo.connect_response(move |d, risposta| {
        if risposta == gtk::ResponseType::Ok {
            if let Err(e) = manda(d, &titolo, &consegna, &salvato, &in_ritardo, &dillo) {
                let _ = dillo.send(Err(e));
            }
        } else {
            let _ = dillo.send(Ok(false));
        }
        // SAFETY: il dialogo è nostro e nessuno lo usa più.
        unsafe { d.destroy() };
    });
    APERTO.store(true, Ordering::SeqCst);
    dialogo.present();
}

/// I fogli scelti nel dialogo, dati alla stampante scelta; quando li ha presi, o non ci riesce, lo dice `dillo`.
fn manda(dialogo: &gtk::Dialog, titolo: &CString, consegna: &impl Fn(&Scelta, &dyn Fn(&Path) -> Result<(), Errore>) -> Result<(), Errore>, salvato: &Rc<dyn Fn(&Path)>, in_ritardo: &Rc<dyn Fn(&Errore)>, dillo: &Sender<Esito>) -> Result<(), Errore> {
    // SAFETY: come in `apri_il_dialogo`; il lavoro è nostro fino a `g_object_unref`, e mentre lavora lo tiene GTK.
    unsafe {
        let d: *mut Dialogo = ToGlibPtr::<*mut gtk::ffi::GtkDialog>::to_glib_none(dialogo).0.cast();
        let stampante = gtk_print_unix_dialog_get_selected_printer(d);
        if stampante.is_null() {
            return Err(Errore::interno("nessuna stampante scelta"));
        }
        let scelte: gtk::PrintSettings = from_glib_full(gtk_print_unix_dialog_get_settings(d));
        // Solo «Stampa su file» dice un file: con una stampante vera l'indirizzo non c'è.
        let file = scelte.get(gtk::PRINT_SETTINGS_OUTPUT_URI).and_then(|i| glib::filename_from_uri(&i).ok()).map(|(f, _)| f);
        let lavoro = gtk_print_job_new(titolo.as_ptr(), stampante, scelte.to_glib_none().0, gtk_print_unix_dialog_get_page_setup(d));
        let esito = consegna(&scelta(lavoro), &|file| {
            let file = CString::new(file.as_os_str().as_encoded_bytes()).map_err(|e| Errore::interno(e.to_string()))?;
            let mut errore = null_mut();
            // GTK apre il file qui: poi può non esserci più.
            if gtk_print_job_set_source_file(lavoro, file.as_ptr(), &mut errore) == 0 {
                return Err(if errore.is_null() { Errore::interno("il PDF della stampa non si apre") } else { Errore::sistema(from_glib_full::<_, glib::Error>(errore)) });
            }
            Ok(())
        });
        if esito.is_ok() {
            gtk_print_job_send(lavoro, Some(mandato), Box::into_raw(Box::new(Fine { dillo: dillo.clone(), salvato: Rc::clone(salvato), in_ritardo: Rc::clone(in_ritardo), file })).cast(), Some(libera));
        }
        gobject_ffi::g_object_unref(lavoro.cast());
        esito
    }
}

/// Ciò che resta da fare a noi, letto dal lavoro di stampa.
///
/// # Safety
/// `lavoro` è un `GtkPrintJob` vivo.
unsafe fn scelta(lavoro: *mut Lavoro) -> Scelta {
    unsafe {
        let mut quanti = 0;
        let dati = gtk_print_job_get_page_ranges(lavoro, &mut quanti);
        let a_intervalli = gtk_print_job_get_pages(lavoro) == gtk::ffi::GTK_PRINT_PAGES_RANGES && !dati.is_null();
        let intervalli = if a_intervalli { std::slice::from_raw_parts(dati, usize::try_from(quanti).unwrap_or(0)).iter().map(|i| (i.start, i.end)).collect() } else { vec![] };
        Scelta {
            intervalli,
            parita: match gtk_print_job_get_page_set(lavoro) {
                gtk::ffi::GTK_PAGE_SET_ODD => Parita::Dispari,
                gtk::ffi::GTK_PAGE_SET_EVEN => Parita::Pari,
                _ => Parita::Tutti,
            },
            copie: usize::try_from(gtk_print_job_get_num_copies(lavoro)).unwrap_or(1),
            fascicola: gtk_print_job_get_collate(lavoro) != 0,
            al_contrario: gtk_print_job_get_reverse(lavoro) != 0,
        }
    }
}

/// A chi dire la fine di un lavoro di stampa, e il PDF di «Stampa su file».
struct Fine {
    dillo: Sender<Esito>,
    salvato: Rc<dyn Fn(&Path)>,
    in_ritardo: Rc<dyn Fn(&Errore)>,
    file: Option<PathBuf>,
}

unsafe extern "C" fn mandato(_lavoro: *mut Lavoro, dati: *mut c_void, errore: *const GError) {
    // SAFETY: `dati` è la `Fine` di `manda`, che `libera` toglie dopo; l'errore resta di GTK.
    let (fine, errore) = unsafe { (&*dati.cast::<Fine>(), (!errore.is_null()).then(|| from_glib_none::<_, glib::Error>(errore))) };
    if let (None, Some(file)) = (&errore, fine.file.as_deref()) {
        (fine.salvato)(file);
    }
    di_la_fine(&fine.dillo, errore.map_or(Ok(true), |e| Err(Errore::consegna(e))), &*fine.in_ritardo);
}

unsafe extern "C" fn libera(dati: *mut c_void) {
    // SAFETY: GTK la chiama una volta sola, quando il lavoro è finito.
    drop(unsafe { Box::from_raw(dati.cast::<Fine>()) });
}
