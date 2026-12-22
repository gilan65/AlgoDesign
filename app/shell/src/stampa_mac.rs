//! La stampa per gruppi sul Mac: AppKit, coi soli messaggi di `objc2` (il resto è in `stampa.rs`).
//!
//! Un gruppo si stampa su un file senza pannelli: `printOperationWithPrintInfo:` del WKWebView, con una COPIA delle
//! impostazioni condivise (il verso, la destinazione e il percorso scritti in quelle resterebbero per le stampe dopo).
//! `canSpawnSeparateThread` a YES e `runOperationModalForWindow:`: con NO, o con `runOperation`, la stampa su file di un
//! WKWebView non finisce mai (misurato: il file cresce senza fermarsi). La fine arriva allora su un filo secondario.
//!
//! Il pannello stampa una vista nostra, che dà il verso foglio per foglio in `rectForPage:` e disegna la pagina del PDF: la
//! stampa di PDFKit gira invece i fogli orizzontali su quelli verticali (misurato). L'anteprima del pannello ha un verso solo
//! per tutte le miniature: lì il foglio resta verticale e quello orizzontale si disegna ridotto e dritto su un fondo grigio.
//!
//! CHE COSA NON GUARDA: una carta diversa dall'A4 scelta nel pannello (la vista disegna sulle misure del PDF).

use crate::stampa::{Errore, Esito};
use objc2::encode::{Encode, Encoding, RefEncode};
use objc2::ffi::NSUInteger;
use objc2::runtime::{AnyClass, AnyObject, Bool, ClassBuilder, Sel};
use objc2::{class, msg_send, sel};
use std::ffi::{CString, c_void};
use std::path::Path;
use std::ptr::null_mut;
use std::sync::OnceLock;
use std::sync::atomic::{AtomicPtr, Ordering};
use std::sync::mpsc::Sender;

#[repr(C)]
#[derive(Clone, Copy)]
struct Punto(f64, f64);
#[repr(C)]
#[derive(Clone, Copy)]
struct Misura(f64, f64);
#[repr(C)]
#[derive(Clone, Copy)]
struct Riquadro(Punto, Misura);
#[repr(C)]
struct Intervallo(NSUInteger, NSUInteger);
/// Il contesto di disegno e il documento PDF di CoreGraphics, solo dietro un puntatore.
#[repr(C)]
struct ContestoCg([u8; 0]);

// SAFETY: le codifiche di `CGPoint`, `CGSize`, `CGRect`, `NSRange` e `CGContextRef`, con gli stessi campi nello stesso ordine.
unsafe impl Encode for Punto {
    const ENCODING: Encoding = Encoding::Struct("CGPoint", &[f64::ENCODING, f64::ENCODING]);
}
unsafe impl Encode for Misura {
    const ENCODING: Encoding = Encoding::Struct("CGSize", &[f64::ENCODING, f64::ENCODING]);
}
unsafe impl Encode for Riquadro {
    const ENCODING: Encoding = Encoding::Struct("CGRect", &[Punto::ENCODING, Misura::ENCODING]);
}
unsafe impl Encode for Intervallo {
    const ENCODING: Encoding = Encoding::Struct("_NSRange", &[NSUInteger::ENCODING, NSUInteger::ENCODING]);
}
unsafe impl RefEncode for Intervallo {
    const ENCODING_REF: Encoding = Encoding::Pointer(&Self::ENCODING);
}
unsafe impl RefEncode for ContestoCg {
    const ENCODING_REF: Encoding = Encoding::Pointer(&Encoding::Struct("CGContext", &[]));
}

#[link(name = "CoreGraphics", kind = "framework")]
unsafe extern "C" {
    fn CGDataProviderCreateWithCFData(dati: *const AnyObject) -> *mut c_void;
    fn CGDataProviderRelease(fonte: *mut c_void);
    fn CGPDFDocumentCreateWithProvider(fonte: *mut c_void) -> *mut c_void;
    fn CGPDFDocumentRelease(documento: *mut c_void);
    fn CGPDFDocumentGetNumberOfPages(documento: *mut c_void) -> usize;
    fn CGPDFDocumentGetPage(documento: *mut c_void, da_uno: usize) -> *mut c_void;
    fn CGPDFPageGetBoxRect(pagina: *mut c_void, quale: i32) -> Riquadro;
    fn CGContextDrawPDFPage(contesto: *mut ContestoCg, pagina: *mut c_void);
}

/// L'A4 in punti, verticale.
const A4: Misura = Misura(595.276, 841.89);
/// Ogni foglio ha il suo posto nella vista, uno sopra l'altro.
const PASSO: f64 = 1000.0;
/// `NSPrintRenderingQualityResponsive`: la qualità dell'anteprima; la stampa vera ha 0.
const QUALITA_DELL_ANTEPRIMA: isize = 1;

/// Il PDF che il pannello sta stampando: uno solo, come il pannello.
static DOCUMENTO: AtomicPtr<c_void> = AtomicPtr::new(null_mut());

/// Una stringa di Cocoa, dal pool del chiamante. Un carattere nullo, che non ci passerebbe, si toglie.
unsafe fn testo(t: &str) -> *mut AnyObject {
    let c = CString::new(t.replace('\0', "")).unwrap_or_default();
    unsafe { msg_send![class!(NSString), stringWithUTF8String: c.as_ptr()] }
}

/// Una copia delle impostazioni di stampa condivise: A4, il verso e i margini (sopra, destra, sotto, sinistra, in punti).
unsafe fn impostazioni(orizzontale: bool, [sopra, destra, sotto, sinistra]: [f64; 4]) -> *mut AnyObject {
    unsafe {
        let condivise: *mut AnyObject = msg_send![class!(NSPrintInfo), sharedPrintInfo];
        let info: *mut AnyObject = msg_send![condivise, copy];
        let info: *mut AnyObject = msg_send![info, autorelease];
        // Il verso scambia i lati della carta: prima l'A4 in verticale, poi il verso.
        let _: () = msg_send![info, setOrientation: 0isize];
        let _: () = msg_send![info, setPaperSize: A4];
        let _: () = msg_send![info, setOrientation: isize::from(orizzontale)];
        let _: () = msg_send![info, setTopMargin: sopra];
        let _: () = msg_send![info, setRightMargin: destra];
        let _: () = msg_send![info, setBottomMargin: sotto];
        let _: () = msg_send![info, setLeftMargin: sinistra];
        info
    }
}

/// Un oggetto solo, per tutta la vita dell'app, che riceve la fine delle operazioni di stampa.
fn chi_ascolta() -> Option<*mut AnyObject> {
    extern "C-unwind" fn finita(_chi: &AnyObject, _comando: Sel, operazione: *mut AnyObject, riuscita: Bool, contesto: *mut c_void) {
        // SAFETY: il contesto è quello che `avvia` ha dato all'operazione, che lo rende una volta sola.
        let dillo = unsafe { Box::from_raw(contesto.cast::<Sender<Esito>>()) };
        let _ = dillo.send(Ok(riuscita.as_bool()));
        // SAFETY: chiude il `retain` di `avvia`.
        let _: () = unsafe { msg_send![operazione, release] };
    }
    static UNO: OnceLock<Option<usize>> = OnceLock::new();
    let posto = UNO.get_or_init(|| {
        let mut c = ClassBuilder::new(c"AlgoDesignFineDellaStampa", class!(NSObject))?;
        // SAFETY: la firma del `didRunSelector` di `NSPrintOperation`: l'operazione, un `BOOL`, il contesto.
        unsafe { c.add_method(sel!(stampa:riuscita:contesto:), finita as extern "C-unwind" fn(_, _, _, _, _)) };
        let nuovo: *mut AnyObject = unsafe { msg_send![c.register(), new] };
        (!nuovo.is_null()).then_some(nuovo as usize)
    });
    posto.map(|p| p as *mut AnyObject)
}

/// Fa partire l'operazione come foglio della finestra; la fine arriva a `dillo`.
unsafe fn avvia(operazione: *mut AnyObject, finestra: *mut AnyObject, dillo: Sender<Esito>) {
    let Some(ascolta) = chi_ascolta() else {
        let _ = dillo.send(Err(Errore::interno("chi ascolta la fine della stampa non c'è")));
        return;
    };
    unsafe {
        let _: *mut AnyObject = msg_send![operazione, retain];
        let contesto = Box::into_raw(Box::new(dillo)).cast::<c_void>();
        let _: () = msg_send![operazione, runOperationModalForWindow: finestra, delegate: ascolta, didRunSelector: sel!(stampa:riuscita:contesto:), contextInfo: contesto];
    }
}

/// Stampa ciò che la vista mostra adesso nel `file`, senza finestre, coi margini in punti. Torna subito: la fine a `dillo`.
///
/// # Safety
/// Sul filo principale, con un WKWebView e la sua finestra vivi (o nulli: allora è un errore).
pub unsafe fn stampa_su_file(vista: *mut AnyObject, finestra: *mut AnyObject, file: &Path, orizzontale: bool, margini: [f64; 4], dillo: Sender<Esito>) {
    unsafe {
        let Some(vista) = vista.as_ref().filter(|_| !finestra.is_null()) else {
            let _ = dillo.send(Err(Errore::interno("manca la finestra")));
            return;
        };
        let info = impostazioni(orizzontale, margini);
        let _: () = msg_send![info, setJobDisposition: testo("NSPrintSaveJob")];
        let percorso: *mut AnyObject = msg_send![class!(NSURL), fileURLWithPath: testo(&file.to_string_lossy())];
        let voci: *mut AnyObject = msg_send![info, dictionary];
        let _: () = msg_send![voci, setObject: percorso, forKey: testo("NSJobSavingURL")];
        let operazione: *mut AnyObject = msg_send![vista, printOperationWithPrintInfo: info];
        if operazione.is_null() {
            let _ = dillo.send(Err(Errore::interno("il motore non prepara la stampa")));
            return;
        }
        let _: () = msg_send![operazione, setShowsPrintPanel: false];
        let _: () = msg_send![operazione, setShowsProgressPanel: false];
        let _: () = msg_send![operazione, setCanSpawnSeparateThread: true];
        avvia(operazione, finestra, dillo);
    }
}

/// Apre il pannello di stampa di macOS sul PDF, col verso di ogni foglio e il nome proposto. Torna subito: la chiusura a
/// `dillo`, con «Annulla» come `Ok(false)`.
///
/// # Safety
/// Sul filo principale, con una finestra viva (o nulla: allora è un errore).
pub unsafe fn apri_il_pannello(finestra: *mut AnyObject, pdf: &[u8], nome: &str, dillo: Sender<Esito>) {
    unsafe {
        let documento = apri_il_pdf(pdf);
        let fogli = if documento.is_null() { 0 } else { CGPDFDocumentGetNumberOfPages(documento) };
        let classe = if finestra.is_null() || fogli == 0 { None } else { classe_della_vista() };
        let Some(classe) = classe else {
            CGPDFDocumentRelease(documento);
            let _ = dillo.send(Err(Errore::interno(if finestra.is_null() { "manca la finestra" } else { "il PDF della stampa non si apre" })));
            return;
        };
        CGPDFDocumentRelease(DOCUMENTO.swap(documento, Ordering::AcqRel));
        let vista: *mut AnyObject = msg_send![classe, alloc];
        let vista: *mut AnyObject = msg_send![vista, initWithFrame: Riquadro(Punto(0.0, 0.0), Misura(PASSO, PASSO * fogli as f64))];
        let vista: *mut AnyObject = msg_send![vista, autorelease];
        let operazione: *mut AnyObject = msg_send![class!(NSPrintOperation), printOperationWithView: vista, printInfo: impostazioni(false, [0.0; 4])];
        let _: () = msg_send![operazione, setJobTitle: testo(if nome.trim().is_empty() { "AlgoDesign" } else { nome })];
        avvia(operazione, finestra, dillo);
    }
}

/// La finestra ha un foglio aperto: il pannello di stampa, o quello per salvare il PDF.
///
/// # Safety
/// Sul filo principale, con una finestra viva o nulla.
pub unsafe fn ha_un_foglio(finestra: *mut AnyObject) -> bool {
    let foglio: *mut AnyObject = if finestra.is_null() { null_mut() } else { unsafe { msg_send![finestra, attachedSheet] } };
    !foglio.is_null()
}

/// Il documento di CoreGraphics dai byte del PDF (che copia), nullo se non è un PDF.
unsafe fn apri_il_pdf(pdf: &[u8]) -> *mut c_void {
    unsafe {
        let dati: *mut AnyObject = msg_send![class!(NSData), dataWithBytes: pdf.as_ptr().cast::<c_void>(), length: pdf.len()];
        let fonte = CGDataProviderCreateWithCFData(dati);
        let documento = CGPDFDocumentCreateWithProvider(fonte);
        CGDataProviderRelease(fonte);
        documento
    }
}

/// La vista che stampa il PDF di `DOCUMENTO`, un foglio per pagina.
fn classe_della_vista() -> Option<&'static AnyClass> {
    static CLASSE: OnceLock<Option<&'static AnyClass>> = OnceLock::new();
    *CLASSE.get_or_init(|| {
        let mut c = ClassBuilder::new(c"AlgoDesignFogliDaStampare", class!(NSView))?;
        // SAFETY: le firme dei metodi di `NSView` per la stampa.
        unsafe {
            c.add_method(sel!(knowsPageRange:), quanti_fogli as extern "C-unwind" fn(_, _, _) -> _);
            c.add_method(sel!(rectForPage:), riquadro_del_foglio as extern "C-unwind" fn(_, _, _) -> _);
            c.add_method(sel!(locationOfPrintRect:), posto_sulla_carta as extern "C-unwind" fn(_, _, _) -> _);
            c.add_method(sel!(drawRect:), disegna as extern "C-unwind" fn(_, _, _));
        }
        Some(c.register())
    })
}

/// La pagina `n` (da 1) del PDF e la sua misura; nulla e A4 se non c'è.
unsafe fn foglio(n: isize) -> (*mut c_void, Misura) {
    unsafe {
        let documento = DOCUMENTO.load(Ordering::Acquire);
        let pagina = if documento.is_null() || n < 1 { null_mut() } else { CGPDFDocumentGetPage(documento, n as usize) };
        (pagina, if pagina.is_null() { A4 } else { CGPDFPageGetBoxRect(pagina, 0).1 })
    }
}

/// L'operazione di stampa in corso disegna l'anteprima del pannello.
unsafe fn in_anteprima(operazione: *mut AnyObject) -> bool {
    let qualita: isize = unsafe { msg_send![operazione, preferredRenderingQuality] };
    qualita == QUALITA_DELL_ANTEPRIMA
}

extern "C-unwind" fn quanti_fogli(_vista: &AnyObject, _comando: Sel, intervallo: *mut Intervallo) -> Bool {
    unsafe {
        let documento = DOCUMENTO.load(Ordering::Acquire);
        let n = if documento.is_null() { 0 } else { CGPDFDocumentGetNumberOfPages(documento) };
        if let Some(i) = intervallo.as_mut() {
            *i = Intervallo(1, n);
        }
    }
    Bool::YES
}

extern "C-unwind" fn riquadro_del_foglio(_vista: &AnyObject, _comando: Sel, n: isize) -> Riquadro {
    let origine = Punto(0.0, (n - 1) as f64 * PASSO);
    unsafe {
        let (_, misura) = foglio(n);
        let operazione: *mut AnyObject = msg_send![class!(NSPrintOperation), currentOperation];
        if operazione.is_null() {
            return Riquadro(origine, misura);
        }
        let info: *mut AnyObject = msg_send![operazione, printInfo];
        if in_anteprima(operazione) {
            let _: () = msg_send![info, setOrientation: 0isize];
            return Riquadro(origine, msg_send![info, paperSize]);
        }
        let _: () = msg_send![info, setOrientation: isize::from(misura.0 > misura.1)];
        Riquadro(origine, misura)
    }
}

extern "C-unwind" fn posto_sulla_carta(_vista: &AnyObject, _comando: Sel, _foglio: Riquadro) -> Punto {
    Punto(0.0, 0.0)
}

extern "C-unwind" fn disegna(_vista: &AnyObject, _comando: Sel, r: Riquadro) {
    unsafe {
        let n = (r.0.1 / PASSO).round() as isize + 1;
        let (pagina, misura) = foglio(n);
        let operazione: *mut AnyObject = msg_send![class!(NSPrintOperation), currentOperation];
        let ora: *mut AnyObject = msg_send![class!(NSGraphicsContext), currentContext];
        if pagina.is_null() || operazione.is_null() || ora.is_null() {
            return;
        }
        let _: () = msg_send![ora, saveGraphicsState];
        let sposta: *mut AnyObject = msg_send![class!(NSAffineTransform), transform];
        let base = (n - 1) as f64 * PASSO;
        if in_anteprima(operazione) && misura.0 > misura.1 {
            // Il foglio orizzontale intero dentro quello verticale, coi lati scambiati.
            let (larga, alta) = (misura.1, misura.0);
            let scala = larga / misura.0;
            let su = base + (alta - misura.1 * scala) / 2.0;
            riempi(0.85, Riquadro(Punto(0.0, base), Misura(larga, alta)));
            riempi(1.0, Riquadro(Punto(0.0, su), Misura(larga, misura.1 * scala)));
            let _: () = msg_send![sposta, translateXBy: 0.0f64, yBy: su];
            let _: () = msg_send![sposta, scaleBy: scala];
        } else {
            let _: () = msg_send![sposta, translateXBy: 0.0f64, yBy: base];
        }
        let _: () = msg_send![sposta, concat];
        let contesto: *mut ContestoCg = msg_send![ora, CGContext];
        CGContextDrawPDFPage(contesto, pagina);
        let _: () = msg_send![ora, restoreGraphicsState];
    }
}

/// Riempie un riquadro di grigio (0 nero, 1 bianco).
unsafe fn riempi(grigio: f64, r: Riquadro) {
    unsafe {
        let colore: *mut AnyObject = msg_send![class!(NSColor), colorWithWhite: grigio, alpha: 1.0f64];
        let _: () = msg_send![colore, set];
        let _: () = msg_send![class!(NSBezierPath), fillRect: r];
    }
}
