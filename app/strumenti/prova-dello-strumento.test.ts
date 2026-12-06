// Le radici delle tracce dello strumento a riga di comando (`radiciDelleTracceDi`): di una radice si guardano solo i nomi
// al primo livello, quindi una cartella che nasce sotto una cartella già esistente si vede solo se quella è una radice.
// Su una casa vera (una cartella temporanea), non sul disco dell'utente.
import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fotografiaDelleRadici, nomiNuoviNelleRadici, radiciDelleTracceDi } from "./prova-dello-strumento";

const create: string[] = [];
afterEach(() => {
  for (const c of create.splice(0)) rmSync(c, { recursive: true, force: true });
});
function casaFinta(...cartelle: string[]): { casa: string; temporanea: string } {
  const base = mkdtempSync(join(tmpdir(), "algodesign-radici-"));
  create.push(base);
  const casa = join(base, "casa");
  const temporanea = join(base, "tmp");
  for (const c of [casa, temporanea, ...cartelle.map((c) => join(casa, c))]) mkdirSync(c, { recursive: true });
  return { casa, temporanea };
}

test("con ~/.local e senza ~/.local/share, una cartella nata in ~/.local/share si vede", () => {
  const { casa, temporanea } = casaFinta(".local", ".config");
  const radici = radiciDelleTracceDi("linux", casa, temporanea);
  const prima = fotografiaDelleRadici(radici);
  mkdirSync(join(casa, ".local", "share", "io.github.esempio.app"), { recursive: true });
  expect(nomiNuoviNelleRadici(radici, prima)).toEqual(["~/.local/share"]);
});

test("con ~/.local/share già presente, la cartella nata lì dentro si vede col suo nome", () => {
  const { casa, temporanea } = casaFinta(".local/share");
  const radici = radiciDelleTracceDi("linux", casa, temporanea);
  const prima = fotografiaDelleRadici(radici);
  mkdirSync(join(casa, ".local", "share", "io.github.esempio.app"));
  expect(nomiNuoviNelleRadici(radici, prima)).toEqual(["~/.local/share/io.github.esempio.app"]);
});

test("le radici che non ci sono restano fuori; la casa e la temporanea sempre", () => {
  const { casa, temporanea } = casaFinta();
  expect(Object.keys(radiciDelleTracceDi("linux", casa, temporanea))).toEqual(["casa", "tmp"]);
  expect(Object.keys(radiciDelleTracceDi("macos", casa, temporanea))).toEqual(["casa", "tmp"]);
  const conLibreria = casaFinta("Library/Caches");
  expect(Object.keys(radiciDelleTracceDi("macos", conLibreria.casa, conLibreria.temporanea))).toEqual(["casa", "~/Library", "~/Library/Caches", "tmp"]);
});
