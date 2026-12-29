// La pagina non ha permessi del guscio oltre ai comandi dell'app: in `shell/capabilities/` non c'è nessun file e
// `tauri.conf.json` non ne dichiara. Un permesso (il disco, la stampa, una finestra) si aggiunge solo sapendolo: allora questa
// prova cambia insieme a lui, col perché.
//
// CHE COSA NON GUARDA: ciò che fanno i comandi dell'app (`shell/src/`), che non passano dai permessi.
import { expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** I permessi del guscio in `cartella`: i file di `capabilities/`, e quelli scritti nella configurazione. */
function permessi(cartella: string): string[] {
  const file = existsSync(join(cartella, "capabilities")) ? readdirSync(join(cartella, "capabilities"), { recursive: true }).map(String) : [];
  const conf = JSON.parse(readFileSync(join(cartella, "tauri.conf.json"), "utf8")) as { app: { security?: { capabilities?: unknown[] } } };
  return [...file, ...(conf.app.security?.capabilities ?? []).map((c) => `tauri.conf.json: ${JSON.stringify(c)}`)];
}

test("la pagina non ha permessi del guscio", () => {
  const guscio = join(import.meta.dir, "..", "shell");
  expect(permessi(guscio)).toEqual([]);
  // Controllo positivo, sulla configurazione vera: un file in più, e un permesso nella configurazione, si vedono.
  const copia = mkdtempSync(join(tmpdir(), "algodesign-permessi-"));
  try {
    const conf = JSON.parse(readFileSync(join(guscio, "tauri.conf.json"), "utf8")) as { app: { security?: Record<string, unknown> } };
    conf.app.security = { ...conf.app.security, capabilities: ["uno"] };
    writeFileSync(join(copia, "tauri.conf.json"), JSON.stringify(conf));
    mkdirSync(join(copia, "capabilities"));
    writeFileSync(join(copia, "capabilities", "stampa.json"), "{}");
    expect(permessi(copia)).toEqual(["stampa.json", 'tauri.conf.json: "uno"']);
  } finally {
    rmSync(copia, { recursive: true, force: true });
  }
});
