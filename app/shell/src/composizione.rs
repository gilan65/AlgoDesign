//! Il PDF finito della stampa sul Mac e su Linux: i PDF dei gruppi del contenuto (uno per verso) uniti nell'ordine, con sotto
//! ogni foglio il foglio delle righe in alto e in basso. Senza sistema operativo: si prova ovunque con `cargo test`.
//!
//! Le righe vanno SOTTO: il motore stampa la loro pagina con un fondo bianco a tutta pagina, che sopra coprirebbe tutto
//! (misurato su WebKit del Mac e su WebKitGTK); il contenuto dipinge il bianco solo nell'area utile. Le due pagine diventano
//! due riquadri (`/Form`) del foglio, ognuno con le risorse sue: i caratteri hanno gli stessi nomi (`/TT1`, `/F4`) nelle due e
//! così non si toccano. I flussi si copiano come sono, senza decomprimerli.
//!
//! La tabella dei riferimenti è la fonte: ogni voce usata deve portare proprio al suo oggetto. I PDF del Mac hanno voci in
//! uso a offset 0 per oggetti che nel file non ci sono: passano finché nessuno le riferisce.
//!
//! Che cosa NON guarda, e rifiuta se lo trova: tabelle compresse o a più revisioni, file cifrati, pagine ruotate, contenuti
//! in più flussi (nessuno dei motori ne fa, misurato). Che cosa non vede: un foglio vuoto o tagliato (il testo non si legge),
//! annotazioni, segnalibri e collegamenti, che non passano nel PDF finito.

// Lo chiama `stampa.rs` dove il guscio stampa per gruppi; su Windows lo usano solo le prove.
#![cfg_attr(not(any(target_os = "macos", target_os = "linux")), allow(dead_code))]

use std::collections::{HashMap, HashSet};
use std::fmt;

/// Di quanto può differire la misura dei due fogli, in punti (i motori arrotondano l'A4 in modi diversi).
const TOLLERANZA: f64 = 2.0;
/// Quanto a fondo si seguono elenchi, dizionari e alberi delle pagine: oltre, il file non è di un motore di stampa.
const PROFONDITA: usize = 64;

/// Perché il PDF non si può comporre.
#[derive(Debug, Clone, PartialEq)]
pub enum Guasto {
    /// Il file finisce prima della sua chiusura.
    Tronco,
    /// La tabella dei riferimenti non porta all'oggetto cercato (0: la tabella stessa).
    Tabella { oggetto: u32 },
    /// I fogli del contenuto e quelli delle righe non sono tanti quanti.
    Fogli { contenuto: usize, righe: usize },
    /// Il foglio (da 1) ha un verso e le sue righe un altro.
    Verso { foglio: usize },
    /// Il foglio (da 1) e le sue righe hanno lo stesso verso e misure diverse.
    Misura { foglio: usize },
    /// Una forma del PDF che i motori di stampa non fanno.
    NonAtteso(String),
}

impl fmt::Display for Guasto {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Guasto::Tronco => write!(f, "il PDF è tronco"),
            Guasto::Tabella { oggetto } => write!(f, "la tabella dei riferimenti del PDF è sbagliata (oggetto {oggetto})"),
            Guasto::Fogli { contenuto, righe } => write!(f, "{contenuto} fogli di contenuto e {righe} di righe"),
            Guasto::Verso { foglio } => write!(f, "foglio {foglio}: le righe hanno un altro verso"),
            Guasto::Misura { foglio } => write!(f, "foglio {foglio}: le righe hanno un'altra misura"),
            Guasto::NonAtteso(che) => write!(f, "PDF non atteso: {che}"),
        }
    }
}

/// Il PDF finito: i fogli dei gruppi del `contenuto` nell'ordine, ognuno sopra il foglio di pari posto dei gruppi delle `righe`.
/// Con `quali` solo quelli (i posti, da 0) e nell'ordine dato, anche ripetuti: un foglio ripetuto è un'altra pagina con gli
/// stessi riquadri, copiati una volta sola.
pub fn componi(contenuto: &[&[u8]], righe: &[&[u8]], quali: Option<&[usize]>) -> Result<Vec<u8>, Guasto> {
    let (doc_contenuto, doc_righe) = (apri_tutti(contenuto)?, apri_tutti(righe)?);
    let (fogli, sotto) = (fogli_di(&doc_contenuto)?, fogli_di(&doc_righe)?);
    if fogli.len() != sotto.len() {
        return Err(Guasto::Fogli { contenuto: fogli.len(), righe: sotto.len() });
    }
    if fogli.is_empty() {
        return Err(Guasto::NonAtteso("nessun foglio".into()));
    }
    for (i, ((_, c), (_, r))) in fogli.iter().zip(&sotto).enumerate() {
        if c.orizzontale() != r.orizzontale() {
            return Err(Guasto::Verso { foglio: i + 1 });
        }
        if (c.larga() - r.larga()).abs() > TOLLERANZA || (c.alta() - r.alta()).abs() > TOLLERANZA {
            return Err(Guasto::Misura { foglio: i + 1 });
        }
    }
    let tutti: Vec<usize> = (0..fogli.len()).collect();
    let quali = quali.unwrap_or(&tutti);
    if quali.is_empty() || quali.iter().any(|i| *i >= fogli.len()) {
        return Err(Guasto::NonAtteso(format!("fogli scelti {quali:?} su {}", fogli.len())));
    }

    let mut uscita = Uscita::nuova();
    let (catalogo, albero, info) = (uscita.riserva(), uscita.riserva(), uscita.riserva());
    // Una mappa per documento: ciò che più fogli dello stesso gruppo condividono (i caratteri) si copia una volta sola.
    let mut mappe_contenuto = vec![HashMap::new(); doc_contenuto.len()];
    let mut mappe_righe = vec![HashMap::new(); doc_righe.len()];
    let mut fatti: HashMap<usize, (u32, u32)> = HashMap::new();
    let mut figli = vec![];
    for i in quali {
        let ((dc, c), (dr, r)) = (&fogli[*i], &sotto[*i]);
        let (forma_righe, forma_contenuto) = match fatti.get(i) {
            Some(forme) => *forme,
            None => {
                let forme = (uscita.riquadro(&doc_righe[*dr], &mut mappe_righe[*dr], r)?, uscita.riquadro(&doc_contenuto[*dc], &mut mappe_contenuto[*dc], c)?);
                fatti.insert(*i, forme);
                forme
            }
        };
        let disegno = format!("q 1 0 0 1 {} {} cm /Righe Do Q\nq /Contenuto Do Q\n", c.foglio[0] - r.foglio[0], c.foglio[1] - r.foglio[1]);
        let flusso = uscita.riserva();
        uscita.scrivi(flusso, &Valore::Diz(vec![]), Some(disegno.as_bytes()));
        let pagina = uscita.riserva();
        let riquadri = Valore::Diz(vec![(b"Righe".to_vec(), Valore::Rif(forma_righe, 0)), (b"Contenuto".to_vec(), Valore::Rif(forma_contenuto, 0))]);
        uscita.scrivi(
            pagina,
            &Valore::Diz(vec![
                (b"Type".to_vec(), nome("Page")),
                (b"Parent".to_vec(), Valore::Rif(albero, 0)),
                (b"MediaBox".to_vec(), c.rettangolo()),
                (b"Resources".to_vec(), Valore::Diz(vec![(b"XObject".to_vec(), riquadri)])),
                (b"Contents".to_vec(), Valore::Rif(flusso, 0)),
            ]),
            None,
        );
        figli.push(Valore::Rif(pagina, 0));
    }
    uscita.scrivi(catalogo, &Valore::Diz(vec![(b"Type".to_vec(), nome("Catalog")), (b"Pages".to_vec(), Valore::Rif(albero, 0))]), None);
    let quanti = numero(figli.len());
    uscita.scrivi(albero, &Valore::Diz(vec![(b"Type".to_vec(), nome("Pages")), (b"Count".to_vec(), quanti), (b"Kids".to_vec(), Valore::Elenco(figli))]), None);
    uscita.scrivi(info, &Valore::Diz(vec![(b"Producer".to_vec(), Valore::Atomo(b"(AlgoDesign)".to_vec()))]), None);
    Ok(uscita.chiudi(catalogo, info))
}

/// Quanti fogli ha il PDF di un gruppo.
pub fn quanti_fogli(pdf: &[u8]) -> Result<usize, Guasto> {
    Ok(Documento::apri(pdf)?.fogli()?.len())
}

fn apri_tutti<'a>(file: &[&'a [u8]]) -> Result<Vec<Documento<'a>>, Guasto> {
    file.iter().map(|b| Documento::apri(b)).collect()
}

/// I fogli di tutti i documenti, nell'ordine, ognuno col posto del suo documento.
fn fogli_di(documenti: &[Documento]) -> Result<Vec<(usize, Foglio)>, Guasto> {
    let mut fuori = vec![];
    for (i, d) in documenti.iter().enumerate() {
        fuori.extend(d.fogli()?.into_iter().map(|f| (i, f)));
    }
    Ok(fuori)
}

/// Un valore del PDF. Numeri, nomi, stringhe e parole restano i byte che erano; i nomi nelle chiavi sono senza la barra.
#[derive(Debug, Clone, PartialEq)]
enum Valore {
    Atomo(Vec<u8>),
    Rif(u32, u32),
    Elenco(Vec<Valore>),
    Diz(Vec<(Vec<u8>, Valore)>),
}

fn nome(n: &str) -> Valore {
    Valore::Atomo(format!("/{n}").into_bytes())
}

fn numero(n: impl fmt::Display) -> Valore {
    Valore::Atomo(n.to_string().into_bytes())
}

impl Valore {
    fn voce(&self, chiave: &str) -> Option<&Valore> {
        match self {
            Valore::Diz(voci) => voci.iter().find(|(k, _)| k == chiave.as_bytes()).map(|(_, v)| v),
            _ => None,
        }
    }

    fn e_nome(&self, n: &str) -> bool {
        matches!(self, Valore::Atomo(a) if a.strip_prefix(b"/") == Some(n.as_bytes()))
    }

    /// Il numero, se lo è (mai infinito).
    fn quanto(&self) -> Option<f64> {
        match self {
            Valore::Atomo(a) => std::str::from_utf8(a).ok()?.parse::<f64>().ok().filter(|n| n.is_finite()),
            _ => None,
        }
    }

    fn scrivi(&self, b: &mut Vec<u8>) {
        match self {
            Valore::Atomo(a) => b.extend_from_slice(a),
            Valore::Rif(n, g) => b.extend_from_slice(format!("{n} {g} R").as_bytes()),
            Valore::Elenco(voci) => {
                b.push(b'[');
                for (i, v) in voci.iter().enumerate() {
                    if i > 0 {
                        b.push(b' ');
                    }
                    v.scrivi(b);
                }
                b.push(b']');
            }
            Valore::Diz(voci) => {
                b.extend_from_slice(b"<<");
                for (k, v) in voci {
                    b.extend_from_slice(b" /");
                    b.extend_from_slice(k);
                    b.push(b' ');
                    v.scrivi(b);
                }
                b.extend_from_slice(b" >>");
            }
        }
    }
}

fn spazio(c: u8) -> bool {
    matches!(c, 0 | b'\t' | b'\n' | 12 | b'\r' | b' ')
}

fn delimitatore(c: u8) -> bool {
    matches!(c, b'(' | b')' | b'<' | b'>' | b'[' | b']' | b'{' | b'}' | b'/' | b'%')
}

/// Chi legge i valori, dal punto dato. `None` vuol dire che lì non c'è un valore ben fatto.
struct Lettore<'a> {
    b: &'a [u8],
    qui: usize,
}

impl<'a> Lettore<'a> {
    fn resto(&self) -> &'a [u8] {
        self.b.get(self.qui..).unwrap_or(&[])
    }

    fn salta_spazi(&mut self) {
        while let Some(&c) = self.b.get(self.qui) {
            if c == b'%' {
                while self.b.get(self.qui).is_some_and(|c| !matches!(c, b'\n' | b'\r')) {
                    self.qui += 1;
                }
            } else if spazio(c) {
                self.qui += 1;
            } else {
                break;
            }
        }
    }

    /// La parola che comincia qui (dopo gli spazi), fino a uno spazio o a un delimitatore; può essere vuota.
    fn parola(&mut self) -> &'a [u8] {
        self.salta_spazi();
        let resto = self.resto();
        let fine = resto.iter().position(|&c| spazio(c) || delimitatore(c)).unwrap_or(resto.len());
        self.qui += fine;
        &resto[..fine]
    }

    /// Un numero intero senza segno; se non c'è, non si muove.
    fn intero(&mut self) -> Option<usize> {
        let da = self.qui;
        let p = self.parola();
        let n = if p.iter().all(u8::is_ascii_digit) { std::str::from_utf8(p).ok().and_then(|t| t.parse().ok()) } else { None };
        if n.is_none() {
            self.qui = da;
        }
        n
    }

    /// Passa oltre la parola attesa.
    fn attesa(&mut self, p: &str) -> Option<()> {
        (self.parola() == p.as_bytes()).then_some(())
    }

    fn valore(&mut self, livello: usize) -> Option<Valore> {
        if livello > PROFONDITA {
            return None;
        }
        self.salta_spazi();
        let da = self.qui;
        match *self.resto().first()? {
            b'<' if self.resto().starts_with(b"<<") => {
                self.qui += 2;
                let mut voci = vec![];
                loop {
                    self.salta_spazi();
                    if self.resto().starts_with(b">>") {
                        self.qui += 2;
                        return Some(Valore::Diz(voci));
                    }
                    if *self.resto().first()? != b'/' {
                        return None;
                    }
                    self.qui += 1;
                    let chiave = self.parola().to_vec();
                    voci.push((chiave, self.valore(livello + 1)?));
                }
            }
            b'<' => {
                self.qui += self.resto().iter().position(|&c| c == b'>')? + 1;
                Some(Valore::Atomo(self.b[da..self.qui].to_vec()))
            }
            b'(' => {
                let mut aperte = 0;
                loop {
                    match *self.resto().first()? {
                        b'\\' => self.qui += 1,
                        b'(' => aperte += 1,
                        b')' => aperte -= 1,
                        _ => {}
                    }
                    self.qui += 1;
                    if aperte == 0 {
                        return Some(Valore::Atomo(self.b.get(da..self.qui)?.to_vec()));
                    }
                }
            }
            b'[' => {
                self.qui += 1;
                let mut voci = vec![];
                loop {
                    self.salta_spazi();
                    if *self.resto().first()? == b']' {
                        self.qui += 1;
                        return Some(Valore::Elenco(voci));
                    }
                    voci.push(self.valore(livello + 1)?);
                }
            }
            b'/' => {
                self.qui += 1;
                self.parola();
                Some(Valore::Atomo(self.b[da..self.qui].to_vec()))
            }
            _ => {
                // «12 0 R» è un riferimento; «12 0» seguito da altro sono due numeri.
                if let Some(n) = self.intero() {
                    let dopo_il_primo = self.qui;
                    if let Some(g) = self.intero() {
                        if self.parola() == b"R" {
                            return Some(Valore::Rif(u32::try_from(n).ok()?, u32::try_from(g).ok()?));
                        }
                    }
                    self.qui = dopo_il_primo;
                    return Some(Valore::Atomo(self.b[da..self.qui].trim_ascii().to_vec()));
                }
                let p = self.parola();
                (!p.is_empty()).then(|| Valore::Atomo(p.to_vec()))
            }
        }
    }
}

/// Un oggetto letto: il valore e, se è un flusso, i suoi byte come stanno nel file.
struct Oggetto<'a> {
    valore: Valore,
    flusso: Option<&'a [u8]>,
}

/// Un foglio di un documento: il rettangolo (due angoli, in punti), le risorse e il flusso che lo disegna.
struct Foglio {
    foglio: [f64; 4],
    risorse: Valore,
    disegno: Option<u32>,
}

impl Foglio {
    fn larga(&self) -> f64 {
        self.foglio[2] - self.foglio[0]
    }

    fn alta(&self) -> f64 {
        self.foglio[3] - self.foglio[1]
    }

    fn orizzontale(&self) -> bool {
        self.larga() > self.alta()
    }

    fn rettangolo(&self) -> Valore {
        Valore::Elenco(self.foglio.iter().map(numero).collect())
    }
}

/// Un PDF di un motore di stampa, con la sua tabella dei riferimenti.
struct Documento<'a> {
    b: &'a [u8],
    /// Dove comincia ogni oggetto in uso, con la sua generazione.
    tabella: HashMap<u32, (usize, u32)>,
    radice: u32,
}

impl<'a> Documento<'a> {
    fn apri(b: &'a [u8]) -> Result<Self, Guasto> {
        if !b.starts_with(b"%PDF-") {
            return Err(if b"%PDF-".starts_with(b) { Guasto::Tronco } else { Guasto::NonAtteso("non è un PDF".into()) });
        }
        // La chiusura: «startxref», il posto della tabella e «%%EOF», in fondo al file.
        let coda = b.trim_ascii_end().strip_suffix(b"%%EOF").ok_or(Guasto::Tronco)?;
        let segno = b"startxref";
        let posto = coda.windows(segno.len()).rposition(|w| w == segno).ok_or(Guasto::Tronco)?;
        let storta = Guasto::Tabella { oggetto: 0 };
        let da = Lettore { b: coda, qui: posto + segno.len() }.intero().ok_or(storta.clone())?;
        let mut l = Lettore { b: coda, qui: da };
        if !l.resto().starts_with(b"xref") {
            return Err(storta);
        }
        l.qui += 4;
        let mut tabella = HashMap::new();
        while let Some(primo) = l.intero() {
            let quanti = l.intero().ok_or(storta.clone())?;
            for n in primo..primo.saturating_add(quanti) {
                let (dove, generazione) = (l.intero().ok_or(storta.clone())?, l.intero().ok_or(storta.clone())?);
                match l.parola() {
                    b"n" => {
                        let voce = (u32::try_from(n), u32::try_from(generazione));
                        let (Ok(n), Ok(generazione)) = voce else { return Err(storta) };
                        tabella.insert(n, (dove, generazione));
                    }
                    b"f" => {}
                    _ => return Err(storta),
                }
            }
        }
        l.attesa("trailer").ok_or(storta.clone())?;
        let fine = l.valore(0).ok_or(storta.clone())?;
        for k in ["Prev", "XRefStm", "Encrypt"] {
            if fine.voce(k).is_some() {
                return Err(Guasto::NonAtteso(format!("/{k} nella chiusura")));
            }
        }
        let Some(Valore::Rif(radice, _)) = fine.voce("Root") else { return Err(storta) };
        Ok(Documento { b, tabella, radice: *radice })
    }

    fn oggetto(&self, n: u32) -> Result<Oggetto<'a>, Guasto> {
        self.leggi(n, true)
    }

    /// L'oggetto `n`. `con_flusso` a falso per la lunghezza di un flusso, che è un numero: così due lunghezze che si
    /// riferiscono a vicenda non girano all'infinito.
    fn leggi(&self, n: u32, con_flusso: bool) -> Result<Oggetto<'a>, Guasto> {
        let guasto = || Guasto::Tabella { oggetto: n };
        let &(dove, generazione) = self.tabella.get(&n).ok_or_else(guasto)?;
        let mut l = Lettore { b: self.b, qui: dove };
        // Proprio lì, senza spazi prima: a offset 0 c'è «%PDF», che un lettore salterebbe come un commento.
        if !l.resto().first().is_some_and(u8::is_ascii_digit) || l.intero() != Some(n as usize) || l.intero() != Some(generazione as usize) {
            return Err(guasto());
        }
        l.attesa("obj").ok_or_else(guasto)?;
        let malfatto = || Guasto::NonAtteso(format!("oggetto {n} illeggibile"));
        let valore = l.valore(0).ok_or_else(malfatto)?;
        match l.parola() {
            b"endobj" => Ok(Oggetto { valore, flusso: None }),
            b"stream" if con_flusso => {
                let lunga = match valore.voce("Length") {
                    Some(Valore::Rif(m, _)) => self.leggi(*m, false)?.valore.quanto(),
                    v => v.and_then(Valore::quanto),
                };
                let lunga = lunga.filter(|q| *q >= 0.0 && q.fract() == 0.0).ok_or_else(malfatto)? as usize;
                let resto = l.resto();
                let resto = resto.strip_prefix(b"\r\n").or_else(|| resto.strip_prefix(b"\n")).ok_or_else(malfatto)?;
                let (dati, dopo) = resto.split_at_checked(lunga).ok_or_else(malfatto)?;
                Lettore { b: dopo, qui: 0 }.attesa("endstream").ok_or_else(malfatto)?;
                Ok(Oggetto { valore, flusso: Some(dati) })
            }
            _ => Err(malfatto()),
        }
    }

    /// Il valore, seguito se è un riferimento.
    fn risolto(&self, v: &Valore) -> Result<Valore, Guasto> {
        match v {
            Valore::Rif(n, _) => Ok(self.oggetto(*n)?.valore),
            altro => Ok(altro.clone()),
        }
    }

    fn fogli(&self) -> Result<Vec<Foglio>, Guasto> {
        let catalogo = self.oggetto(self.radice)?.valore;
        let Some(Valore::Rif(albero, _)) = catalogo.voce("Pages") else { return Err(Guasto::NonAtteso("senza l'albero delle pagine".into())) };
        let mut fuori = vec![];
        self.scendi(*albero, &[], &mut HashSet::new(), &mut fuori)?;
        Ok(fuori)
    }

    /// Le pagine sotto il nodo, nell'ordine; ciò che un nodo dichiara vale per i figli che non lo ridicono.
    fn scendi(&self, n: u32, sopra: &[Valore], visti: &mut HashSet<u32>, fuori: &mut Vec<Foglio>) -> Result<(), Guasto> {
        if !visti.insert(n) || sopra.len() > PROFONDITA {
            return Err(Guasto::NonAtteso("albero delle pagine che si ripete".into()));
        }
        let nodo = self.oggetto(n)?.valore;
        if let Some(figli) = nodo.voce("Kids") {
            let Valore::Elenco(figli) = self.risolto(figli)? else { return Err(Guasto::NonAtteso("/Kids non è un elenco".into())) };
            let mut catena = sopra.to_vec();
            catena.push(nodo);
            for f in &figli {
                let Valore::Rif(f, _) = f else { return Err(Guasto::NonAtteso("una pagina che non è un riferimento".into())) };
                self.scendi(*f, &catena, visti, fuori)?;
            }
            return Ok(());
        }
        if !nodo.voce("Type").is_some_and(|t| t.e_nome("Page")) {
            return Err(Guasto::NonAtteso(format!("oggetto {n} non è una pagina")));
        }
        let eredita = |k: &str| nodo.voce(k).or_else(|| sopra.iter().rev().find_map(|s| s.voce(k)));
        if let Some(r) = eredita("Rotate") {
            if self.risolto(r)?.quanto() != Some(0.0) {
                return Err(Guasto::NonAtteso("pagina ruotata".into()));
            }
        }
        let senza_misura = || Guasto::NonAtteso("pagina senza misura".into());
        let Valore::Elenco(angoli) = self.risolto(eredita("MediaBox").ok_or_else(senza_misura)?)? else { return Err(senza_misura()) };
        let angoli: Vec<f64> = angoli.iter().filter_map(Valore::quanto).collect();
        let [x0, y0, x1, y1] = angoli[..] else { return Err(senza_misura()) };
        let disegno = match nodo.voce("Contents") {
            None => None,
            Some(Valore::Rif(m, _)) => Some(*m),
            Some(_) => return Err(Guasto::NonAtteso("contenuto in più flussi".into())),
        };
        fuori.push(Foglio {
            foglio: [x0.min(x1), y0.min(y1), x0.max(x1), y0.max(y1)],
            risorse: eredita("Resources").cloned().unwrap_or(Valore::Diz(vec![])),
            disegno,
        });
        Ok(())
    }
}

/// Il PDF che si scrive: i byte e dove comincia ogni oggetto (il numero è il posto più uno).
struct Uscita {
    b: Vec<u8>,
    posti: Vec<usize>,
}

impl Uscita {
    fn nuova() -> Self {
        let mut b = b"%PDF-1.4\n%".to_vec();
        // Quattro byte oltre l'ASCII: chi trasporta il file capisce che non è testo.
        b.extend_from_slice(&[0xE2, 0xE3, 0xCF, 0xD3, b'\n']);
        Uscita { b, posti: vec![] }
    }

    /// Il numero del prossimo oggetto, che si scrive poi.
    fn riserva(&mut self) -> u32 {
        self.posti.push(0);
        self.posti.len() as u32
    }

    fn scrivi(&mut self, n: u32, v: &Valore, flusso: Option<&[u8]>) {
        self.posti[n as usize - 1] = self.b.len();
        self.b.extend_from_slice(format!("{n} 0 obj\n").as_bytes());
        match (v, flusso) {
            (Valore::Diz(voci), Some(dati)) => {
                // La lunghezza è sempre quella dei byte scritti qui.
                let mut voci: Vec<_> = voci.iter().filter(|(k, _)| k != b"Length").cloned().collect();
                voci.push((b"Length".to_vec(), numero(dati.len())));
                Valore::Diz(voci).scrivi(&mut self.b);
                self.b.extend_from_slice(b"\nstream\n");
                self.b.extend_from_slice(dati);
                self.b.extend_from_slice(b"\nendstream");
            }
            _ => v.scrivi(&mut self.b),
        }
        self.b.extend_from_slice(b"\nendobj\n");
    }

    /// Il valore coi riferimenti rinumerati; ogni oggetto nuovo si segna in `mappa` e fra quelli `da_copiare`.
    fn rinumera(&mut self, v: &Valore, mappa: &mut HashMap<u32, u32>, da_copiare: &mut Vec<u32>) -> Valore {
        match v {
            Valore::Rif(n, _) => {
                let nuovo = *mappa.entry(*n).or_insert_with(|| {
                    da_copiare.push(*n);
                    self.riserva()
                });
                Valore::Rif(nuovo, 0)
            }
            Valore::Elenco(voci) => Valore::Elenco(voci.iter().map(|x| self.rinumera(x, mappa, da_copiare)).collect()),
            // La lunghezza di un flusso si riscrive: il suo oggetto, se era un riferimento, non serve più.
            Valore::Diz(voci) => Valore::Diz(voci.iter().map(|(k, x)| (k.clone(), self.rinumera(x, mappa, da_copiare))).collect()),
            Valore::Atomo(_) => v.clone(),
        }
    }

    /// Il foglio come riquadro a sé, con le sue risorse e tutto ciò che nominano.
    fn riquadro(&mut self, doc: &Documento, mappa: &mut HashMap<u32, u32>, foglio: &Foglio) -> Result<u32, Guasto> {
        let (mut voci, dati) = match foglio.disegno {
            None => (vec![], &[][..]),
            Some(n) => {
                let o = doc.oggetto(n)?;
                let (Valore::Diz(voci), Some(dati)) = (o.valore, o.flusso) else { return Err(Guasto::NonAtteso("il contenuto della pagina non è un flusso".into())) };
                (voci.into_iter().filter(|(k, _)| k != b"Length").collect(), dati)
            }
        };
        voci.push((b"Type".to_vec(), nome("XObject")));
        voci.push((b"Subtype".to_vec(), nome("Form")));
        voci.push((b"BBox".to_vec(), foglio.rettangolo()));
        voci.push((b"Resources".to_vec(), foglio.risorse.clone()));
        let mut da_copiare = vec![];
        let forma = self.riserva();
        let dizionario = self.rinumera(&Valore::Diz(voci), mappa, &mut da_copiare);
        self.scrivi(forma, &dizionario, Some(dati));
        while let Some(vecchio) = da_copiare.pop() {
            let mut o = doc.oggetto(vecchio)?;
            if let (Valore::Diz(voci), Some(_)) = (&mut o.valore, o.flusso) {
                voci.retain(|(k, _)| k != b"Length");
            }
            let valore = self.rinumera(&o.valore, mappa, &mut da_copiare);
            self.scrivi(mappa[&vecchio], &valore, o.flusso);
        }
        Ok(forma)
    }

    /// La tabella dei riferimenti e la chiusura.
    fn chiudi(mut self, catalogo: u32, info: u32) -> Vec<u8> {
        let da = self.b.len();
        let quanti = self.posti.len() + 1;
        self.b.extend_from_slice(format!("xref\n0 {quanti}\n0000000000 65535 f \n").as_bytes());
        for p in &self.posti {
            self.b.extend_from_slice(format!("{p:010} 00000 n \n").as_bytes());
        }
        self.b.extend_from_slice(format!("trailer\n<< /Size {quanti} /Root {catalogo} 0 R /Info {info} 0 R >>\nstartxref\n{da}\n%%EOF\n").as_bytes());
        self.b
    }
}

#[cfg(test)]
mod prove {
    use super::*;
    use std::path::Path;

    /// Una coppia vera di WebKitGTK (il motore dell'AppImage): il contenuto e le righe di un foglio orizzontale.
    const LINUX_CONTENUTO: &[u8] = include_bytes!("../dati-di-prova/linux-contenuto.pdf");
    const LINUX_RIGHE: &[u8] = include_bytes!("../dati-di-prova/linux-righe.pdf");

    /// Un PDF scritto qui, nella forma di quelli del Mac: ogni numero senza oggetto ha una voce in uso a offset 0.
    /// L'oggetto 1 è il catalogo.
    fn pdf(oggetti: &[(usize, String)]) -> Vec<u8> {
        let ultimo = oggetti.iter().map(|(n, _)| *n).max().unwrap();
        let mut b = b"%PDF-1.3\n".to_vec();
        let mut posti = vec![0; ultimo + 1];
        for (n, corpo) in oggetti {
            posti[*n] = b.len();
            b.extend_from_slice(format!("{n} 0 obj\n{corpo}\nendobj\n").as_bytes());
        }
        let da = b.len();
        b.extend_from_slice(format!("xref\n0 {}\n0000000000 65535 f \n", ultimo + 1).as_bytes());
        for p in &posti[1..] {
            b.extend_from_slice(format!("{p:010} 00000 n \n").as_bytes());
        }
        b.extend_from_slice(format!("trailer\n<< /Size {} /Root 1 0 R >>\nstartxref\n{da}\n%%EOF\n", ultimo + 1).as_bytes());
        b
    }

    fn flusso(testo: &str) -> String {
        format!("<< /Length {} >>\nstream\n{testo}\nendstream", testo.len())
    }

    /// Un gruppo di fogli della misura data, uno per testo; il carattere si chiama /TT1 in tutti i gruppi, come sul Mac.
    /// I numeri 4 e 5 mancano.
    fn gruppo(larga: u32, alta: u32, carattere: &str, testi: &[&str]) -> Vec<u8> {
        let figli: Vec<String> = (0..testi.len()).map(|i| format!("{} 0 R", 6 + 2 * i)).collect();
        let mut oggetti = vec![
            (1, "<< /Type /Catalog /Pages 2 0 R >>".to_string()),
            (2, format!("<< /Type /Pages /MediaBox [0 0 {larga} {alta}] /Count {} /Kids [ {} ] >>", testi.len(), figli.join(" "))),
            (3, format!("<< /Type /Font /Subtype /Type1 /BaseFont /{carattere} >>")),
        ];
        for (i, t) in testi.iter().enumerate() {
            oggetti.push((6 + 2 * i, format!("<< /Type /Page /Parent 2 0 R /Resources << /Font << /TT1 3 0 R >> >> /Contents {} 0 R >>", 7 + 2 * i)));
            oggetti.push((7 + 2 * i, flusso(&format!("BT /TT1 9 Tf 40 40 Td ({t}) Tj ET"))));
        }
        pdf(&oggetti)
    }

    /// Tutti i fogli.
    fn componi(contenuto: &[&[u8]], righe: &[&[u8]]) -> Result<Vec<u8>, Guasto> {
        super::componi(contenuto, righe, None)
    }

    fn posto(b: &[u8], ago: &str) -> usize {
        b.windows(ago.len()).position(|w| w == ago.as_bytes()).unwrap_or_else(|| panic!("manca «{ago}»"))
    }

    /// La voce della tabella di un oggetto riscritta; dice anche che la modifica ha toccato qualcosa.
    fn con_la_voce(b: &[u8], oggetto: usize, dove: usize) -> Vec<u8> {
        let mut fuori = b.to_vec();
        let prima = posto(b, "\n0000000000 65535 f") + 1;
        let voce = prima + 20 * oggetto;
        fuori[voce..voce + 10].copy_from_slice(format!("{dove:010}").as_bytes());
        assert_ne!(fuori, b, "la modifica non ha toccato nulla");
        fuori
    }

    /// Un foglio del PDF finito: misura, i caratteri e il disegno delle righe e del contenuto, letti dai due riquadri.
    #[derive(Debug, PartialEq)]
    struct Letto {
        misura: (f64, f64),
        righe: (String, Vec<u8>),
        contenuto: (String, Vec<u8>),
    }

    /// Il PDF finito riletto. Pretende che la tabella porti a ogni oggetto, nessuno escluso, e che le righe si disegnino prima.
    fn rileggi(b: &[u8]) -> Vec<Letto> {
        let d = Documento::apri(b).unwrap();
        let scritti = b.windows(5).filter(|w| w == b" obj\n").count();
        assert!(d.tabella.len() <= scritti && !d.tabella.is_empty(), "tabella di {} voci, {scritti} oggetti", d.tabella.len());
        for n in d.tabella.keys() {
            d.oggetto(*n).unwrap();
        }
        let testo = |v: &Valore| match v {
            Valore::Atomo(a) => String::from_utf8(a.clone()).unwrap(),
            altro => panic!("{altro:?}"),
        };
        d.fogli()
            .unwrap()
            .iter()
            .map(|f| {
                let disegno = d.oggetto(f.disegno.unwrap()).unwrap().flusso.unwrap();
                assert!(posto(disegno, "/Righe Do") < posto(disegno, "/Contenuto Do"), "le righe vanno sotto");
                let riquadro = |n: &str| {
                    let Some(Valore::Rif(r, _)) = f.risorse.voce("XObject").and_then(|x| x.voce(n)) else { panic!("manca il riquadro {n}") };
                    let o = d.oggetto(*r).unwrap();
                    let risorse = d.risolto(o.valore.voce("Resources").unwrap()).unwrap();
                    let caratteri = d.risolto(risorse.voce("Font").unwrap()).unwrap();
                    let Valore::Diz(voci) = caratteri else { panic!() };
                    let primo = d.risolto(&voci[0].1).unwrap();
                    (testo(primo.voce("BaseFont").unwrap()), o.flusso.unwrap().to_vec())
                };
                Letto { misura: (f.larga(), f.alta()), righe: riquadro("Righe"), contenuto: riquadro("Contenuto") }
            })
            .collect()
    }

    fn disegno_di(b: &[u8], foglio: usize) -> Vec<u8> {
        let d = Documento::apri(b).unwrap();
        d.oggetto(d.fogli().unwrap()[foglio].disegno.unwrap()).unwrap().flusso.unwrap().to_vec()
    }

    // I rossi.

    #[test]
    fn rosso_un_file_tronco() {
        let righe = gruppo(842, 595, "Righe", &["r1"]);
        let intero = gruppo(842, 595, "Testo", &["c1"]);
        for (che, b, r) in [("scritto qui", &intero[..], &righe[..]), ("vero", LINUX_CONTENUTO, LINUX_RIGHE)] {
            // Fino al solo «%%EO»: tolto il solo ritorno a capo in fondo, il file è ancora intero.
            let fine = b.trim_ascii_end().len();
            for lungo in [0, 3, 9, 200, fine / 2, fine - 30, fine - 7, fine - 1] {
                assert_eq!(componi(&[&b[..lungo]], &[r]), Err(Guasto::Tronco), "contenuto {che}, {lungo} byte su {}", b.len());
                assert_eq!(componi(&[r], &[&b[..lungo]]), Err(Guasto::Tronco), "righe {che}, {lungo} byte su {}", b.len());
            }
        }
    }

    #[test]
    fn rosso_una_tabella_dei_riferimenti_sbagliata() {
        let righe = gruppo(842, 595, "Righe", &["r1"]);
        let buono = gruppo(842, 595, "Testo", &["c1"]);
        let catalogo = posto(&buono, "1 0 obj");
        // Il carattere (oggetto 3): verso un altro oggetto, un byte più in là, fuori dal file, a zero.
        for dove in [catalogo, posto(&buono, "3 0 obj") + 1, buono.len() + 50, 0] {
            assert_eq!(componi(&[&con_la_voce(&buono, 3, dove)], &[&righe]), Err(Guasto::Tabella { oggetto: 3 }), "voce {dove}");
        }
        // La tabella non sta dove dice la chiusura.
        let testo = String::from_utf8(buono.clone()).unwrap();
        let spostata = testo.replacen("startxref\n", "startxref\n1", 1);
        assert_ne!(spostata, testo);
        assert_eq!(componi(&[spostata.as_bytes()], &[&righe]), Err(Guasto::Tabella { oggetto: 0 }));
        // Lo stesso sul file vero: il carattere (oggetto 4) sul posto del catalogo.
        let vero = con_la_voce(LINUX_CONTENUTO, 4, posto(LINUX_CONTENUTO, "\n7 0 obj") + 1);
        assert_eq!(componi(&[&vero], &[LINUX_RIGHE]), Err(Guasto::Tabella { oggetto: 4 }));
    }

    #[test]
    fn rosso_un_foglio_in_piu_nelle_righe() {
        let contenuto = gruppo(842, 595, "Testo", &["c1", "c2"]);
        for (testi, righe) in [(&["r1", "r2", "r3"][..], 3), (&["r1"][..], 1)] {
            assert_eq!(componi(&[&contenuto], &[&gruppo(842, 595, "Righe", testi)]), Err(Guasto::Fogli { contenuto: 2, righe }));
        }
        assert_eq!(componi(&[LINUX_CONTENUTO], &[LINUX_RIGHE, LINUX_RIGHE]), Err(Guasto::Fogli { contenuto: 1, righe: 2 }));
    }

    #[test]
    fn rosso_un_verso_diverso() {
        let contenuto = [gruppo(595, 842, "Testo", &["c1"]), gruppo(842, 595, "Testo", &["c2"])];
        let righe = [gruppo(595, 842, "Righe", &["r1", "r2"])];
        assert_eq!(componi(&[&contenuto[0], &contenuto[1]], &[&righe[0]]), Err(Guasto::Verso { foglio: 2 }));
        assert_eq!(componi(&[LINUX_CONTENUTO], &[&contenuto[0]]), Err(Guasto::Verso { foglio: 1 }));
    }

    #[test]
    fn rosso_una_misura_diversa() {
        let contenuto = gruppo(842, 595, "Testo", &["c1"]);
        assert_eq!(componi(&[&contenuto], &[&gruppo(792, 612, "Righe", &["r1"])]), Err(Guasto::Misura { foglio: 1 }));
        // Un punto di differenza è l'arrotondamento dei motori.
        assert!(componi(&[&contenuto], &[&gruppo(841, 595, "Righe", &["r1"])]).is_ok());
    }

    #[test]
    fn rosso_cio_che_i_motori_non_fanno() {
        let righe = gruppo(842, 595, "Righe", &["r1"]);
        let pagina = |voci: &str| {
            pdf(&[
                (1, "<< /Type /Catalog /Pages 2 0 R >>".into()),
                (2, "<< /Type /Pages /MediaBox [0 0 842 595] /Kids [3 0 R] >>".into()),
                (3, format!("<< /Type /Page {voci} >>")),
                (4, flusso("BT ET")),
                (5, "<< /Length 99999 >>\nstream\nBT ET\nendstream".into()),
                (6, "<< /Length 6 0 R >>\nstream\nBT ET\nendstream".into()),
                (7, "<< /Type /Font".into()),
            ])
        };
        // Controllo positivo: la stessa pagina senza stranezze passa, anche senza disegno.
        assert!(componi(&[&pagina("/Contents 4 0 R")], &[&righe]).is_ok());
        assert!(componi(&[&pagina("")], &[&righe]).is_ok());
        for voci in ["/Contents [4 0 R 4 0 R]", "/Rotate 90 /Contents 4 0 R", "/MediaBox [0 0 842]", "/Contents 1 0 R", "/Contents 5 0 R", "/Contents 6 0 R", "/Resources << /Font 7 0 R >> /Contents 4 0 R"] {
            let esito = componi(&[&pagina(voci)], &[&righe]);
            assert!(matches!(&esito, Err(Guasto::NonAtteso(_))), "{voci}: {esito:?}");
        }
        // Un file cifrato, o con una tabella che rimanda a un'altra.
        let intero = String::from_utf8(pagina("/Contents 4 0 R")).unwrap();
        for k in ["Prev", "XRefStm", "Encrypt"] {
            let storto = intero.replacen("/Root", &format!("/{k} 9 /Root"), 1);
            assert_ne!(storto, intero);
            assert_eq!(componi(&[storto.as_bytes()], &[&righe]), Err(Guasto::NonAtteso(format!("/{k} nella chiusura"))));
        }
        // Un albero delle pagine che torna su se stesso si ferma.
        let anello = pdf(&[(1, "<< /Pages 2 0 R >>".into()), (2, "<< /Type /Pages /Kids [2 0 R] >>".into())]);
        for strano in [&anello[..], b"GIF89a, non un PDF"] {
            assert!(matches!(componi(&[strano], &[&righe]), Err(Guasto::NonAtteso(_))));
        }
        assert_eq!(componi(&[], &[]), Err(Guasto::NonAtteso("nessun foglio".into())));
    }

    // Il PDF finito.

    #[test]
    fn i_gruppi_nell_ordine_e_sotto_ognuno_le_sue_righe() {
        // Il contenuto e le righe divisi in gruppi diversi, come può succedere; gli stessi nomi dei caratteri ovunque.
        let contenuto = [gruppo(595, 842, "Uno", &["c1"]), gruppo(842, 595, "Due", &["c2", "c3"])];
        let righe = [gruppo(595, 842, "Tre", &["r1"]), gruppo(842, 595, "Quattro", &["r2"]), gruppo(842, 595, "Cinque", &["r3"])];
        let b = componi(&[&contenuto[0], &contenuto[1]], &[&righe[0], &righe[1], &righe[2]]).unwrap();
        let disegno = |t: &str| format!("BT /TT1 9 Tf 40 40 Td ({t}) Tj ET").into_bytes();
        let foglio = |misura, r: (&str, &str), c: (&str, &str)| Letto { misura, righe: (r.0.into(), disegno(r.1)), contenuto: (c.0.into(), disegno(c.1)) };
        assert_eq!(
            rileggi(&b),
            [
                foglio((595.0, 842.0), ("/Tre", "r1"), ("/Uno", "c1")),
                foglio((842.0, 595.0), ("/Quattro", "r2"), ("/Due", "c2")),
                foglio((842.0, 595.0), ("/Cinque", "r3"), ("/Due", "c3")),
            ]
        );
        // Il carattere di due fogli dello stesso gruppo si copia una volta sola.
        assert_eq!(b.windows(4).filter(|w| w == b"/Due").count(), 1);
    }

    #[test]
    fn i_soli_fogli_scelti_nell_ordine_dato_anche_ripetuti() {
        let contenuto = [gruppo(595, 842, "Uno", &["c1"]), gruppo(842, 595, "Due", &["c2", "c3"])];
        let righe = [gruppo(595, 842, "Tre", &["r1"]), gruppo(842, 595, "Quattro", &["r2", "r3"])];
        let (c, r) = ([&contenuto[0][..], &contenuto[1][..]], [&righe[0][..], &righe[1][..]]);
        let tutti = rileggi(&componi(&c, &r).unwrap());
        assert_eq!(rileggi(&super::componi(&c, &r, Some(&[0, 1, 2])).unwrap()), tutti);
        let scelti = super::componi(&c, &r, Some(&[2, 0, 2])).unwrap();
        let letti = rileggi(&scelti);
        assert_eq!(letti.len(), 3);
        for (l, i) in letti.iter().zip([2, 0, 2]) {
            assert_eq!(l, &tutti[i]);
        }
        // Il foglio ripetuto è un'altra pagina, coi riquadri copiati una volta sola.
        assert_eq!(scelti.windows(11).filter(|w| w == b"/Type /Page").count(), 3 + 1); // tre pagine e «/Type /Pages»
        assert_eq!(scelti.windows(7).filter(|w| w == b"(c3) Tj").count(), 1);
        for sbagliati in [&[][..], &[0, 3]] {
            assert!(matches!(super::componi(&c, &r, Some(sbagliati)), Err(Guasto::NonAtteso(_))), "{sbagliati:?}");
        }
    }

    #[test]
    fn i_valori_passano_come_sono_e_la_lunghezza_puo_essere_un_riferimento() {
        let strano = "<< /Type /Font /BaseFont /A#20b /Titolo (una (dentro) l'altra \\) e 7 0 R) /Esa <28 29> /W [36 [639] 40 0 1 -0.5] /Nullo null /Si true >>";
        let contenuto = pdf(&[
            (1, "<< /Type /Catalog /Pages 2 0 R >>".into()),
            (2, "<</Kids[3 0 R]/Type/Pages/Resources 6 0 R>>".into()),
            (3, "<</Type/Page/MediaBox[0 0 595 842]/Contents 4 0 R>>".into()),
            (4, "<</Length 5 0 R>>stream\r\nBT ET\r\nendstream".into()),
            (5, "5".into()),
            (6, "<</Font<</F1 7 0 R>>>> % un commento".into()),
            (7, strano.into()),
        ]);
        let b = componi(&[&contenuto], &[&gruppo(595, 842, "Righe", &["r1"])]).unwrap();
        assert_eq!(rileggi(&b)[0].contenuto, ("/A#20b".into(), b"BT ET".to_vec()));
        posto(&b, "/Titolo (una (dentro) l'altra \\) e 7 0 R) /Esa <28 29> /W [36 [639] 40 0 1 -0.5] /Nullo null /Si true");
    }

    #[test]
    fn la_coppia_vera_di_linux() {
        let b = componi(&[LINUX_CONTENUTO], &[LINUX_RIGHE]).unwrap();
        let noto = "/AAAAAA+NotoSans-Regular".to_string();
        assert_eq!(rileggi(&b), [Letto { misura: (842.0, 595.0), righe: (noto.clone(), disegno_di(LINUX_RIGHE, 0)), contenuto: (noto, disegno_di(LINUX_CONTENUTO, 0)) }]);
        assert_ne!(disegno_di(LINUX_RIGHE, 0), disegno_di(LINUX_CONTENUTO, 0));
    }

    /// I PDF veri usciti dai motori, che non sono nel repository: si lancia a mano con `--ignored`, con la loro cartella nella
    /// variabile `ALGODESIGN_PDF_DI_STAMPA`. Scrive i PDF finiti in una cartella temporanea, da guardare e da misurare.
    #[test]
    #[ignore = "vuole i PDF usciti dai motori di stampa, che non sono nel repository"]
    fn i_pdf_veri_dei_motori() {
        let banco = std::env::var_os("ALGODESIGN_PDF_DI_STAMPA").expect("ALGODESIGN_PDF_DI_STAMPA: la cartella dei PDF usciti dai motori");
        let banco = Path::new(&banco);
        let fuori = std::env::temp_dir().join("algodesign-composizione");
        std::fs::create_dir_all(&fuori).unwrap();
        // (nome, prefisso, gruppi, fogli attesi: vero se orizzontale)
        let casi: [(&str, &str, usize, &[bool]); 9] = [
            ("mac27-mista", "mac/mista", 2, &[false, true, true]),
            ("mac27-nomi", "mac/nomi", 2, &[false, true, true]),
            ("mac27-lungo", "mac/lungo", 1, &[true, true]),
            ("mac27-affiancati", "mac/affiancati", 1, &[true, true]),
            ("mac27-codice-orizz", "mac/codice-orizz", 1, &[true]),
            ("mac133-mista", "mac/133-mista", 2, &[false, true, true]),
            ("mac133-nomi", "mac/133-nomi", 2, &[false, true, true]),
            ("linux-mista", "linux/mista", 2, &[false, true, true]),
            ("linux-nomi", "linux/nomi", 2, &[false, true, true]),
        ];
        for (nome, prefisso, gruppi, attesi) in casi {
            let leggi = |che: &str| -> Vec<Vec<u8>> {
                (0..gruppi).map(|g| banco.join(format!("{prefisso}-{che}-g{g}.pdf"))).map(|p| std::fs::read(&p).unwrap_or_else(|e| panic!("{}: {e}", p.display()))).collect()
            };
            let (contenuto, righe) = (leggi("contenuto"), leggi("righe"));
            let viste = |v: &[Vec<u8>]| v.iter().map(|b| b.len()).sum::<usize>();
            let b = componi(&contenuto.iter().map(Vec::as_slice).collect::<Vec<_>>(), &righe.iter().map(Vec::as_slice).collect::<Vec<_>>()).unwrap();
            let versi: Vec<bool> = rileggi(&b).iter().map(|f| f.misura.0 > f.misura.1).collect();
            assert_eq!(versi, attesi, "{nome}");
            let file = fuori.join(format!("{nome}.pdf"));
            std::fs::write(&file, &b).unwrap();
            println!("{nome}: {} fogli, {} B dai {} B dei gruppi, {}", versi.len(), b.len(), viste(&contenuto) + viste(&righe), file.display());
        }
    }
}
