// Il lessico dei testi italiani che l'utente legge: dal blocco della 1.1.0 il «caso d'uso» si chiama «Test» (la scheda, i
// pulsanti, gli esiti, e anche i messaggi della console e dei controlli). La prova guarda TUTTI i dizionari italiani:
// l'interfaccia (`it.ts`), i messaggi dei codici, quelli sul risultato, le cause e i motivi.
// CHE COSA NON GUARDA: le guide (le guarda `strumenti/documenti-in-due-lingue.test.ts` per la parità, non il lessico),
// i commenti del codice, i nomi interni (`casi`, `test_case`), l'inglese («test case» è giusto).
import { expect, test } from "bun:test";
import { testiDeiCodici, testiDelleCause, testiSulRisultato } from "./codici";
import { it } from "./it";
import { testiDeiMotivi } from "./motivi";

/** Ogni stringa dentro un valore (oggetti e array annidati), col suo percorso. */
function stringhe(valore: unknown, percorso: string): { percorso: string; testo: string }[] {
  if (typeof valore === "string") return [{ percorso, testo: valore }];
  if (valore !== null && typeof valore === "object") return Object.entries(valore).flatMap(([k, v]) => stringhe(v, `${percorso}.${k}`));
  return [];
}

test("nessun testo italiano dice ancora «caso d'uso»", () => {
  const tutte = [
    ...stringhe(it, "it"),
    ...stringhe(testiDeiCodici.it, "codici"),
    ...stringhe(testiSulRisultato.it, "sulRisultato"),
    ...stringhe(testiDelleCause.it, "cause"),
    ...stringhe(testiDeiMotivi.it, "motivi"),
  ];
  // Il denominatore: i dizionari sono stati letti davvero (l'interfaccia ha centinaia di voci).
  expect(tutte.length).toBeGreaterThan(500);
  expect(tutte.some((s) => /\bTest\b/.test(s.testo))).toBe(true);
  expect(tutte.filter((s) => /d['’]uso/i.test(s.testo)).map((s) => s.percorso)).toEqual([]);
});
