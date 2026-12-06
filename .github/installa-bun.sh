#!/usr/bin/env bash
# Bun per i lavori della CI su Linux e sul Mac: il pacchetto della versione `BUN_VERSION` (con o senza `bun-v` davanti),
# scaricato dal rilascio di Bun su GitHub e controllato con l'impronta scritta qui, dal file SHASUMS256.txt di quel
# rilascio. Lo script di installazione di bun.sh cambia senza versione; il pacchetto di una versione no.
# Una versione nuova vuole le impronte nuove (`gh release download bun-v<versione> -R oven-sh/bun -p SHASUMS256.txt`):
# con l'impronta vecchia il controllo è rosso, ed è giusto.
# Su Windows lo stesso controllo sta nel workflow, in PowerShell.
set -euo pipefail

versione="${BUN_VERSION#bun-v}"
test "${versione}" = "1.4.2" || { echo "ROSSO: impronte scritte per Bun 1.4.2, chiesta la ${versione}"; exit 1; }
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64) pacchetto=bun-linux-x64; impronta=36368faef7527875d5ffa52e53cd48021741f2a83eb6208a8dd64068d422a913 ;;
  Darwin-arm64) pacchetto=bun-darwin-aarch64; impronta=90987a3a16d7db556d886ac3d551e7b6d3edf0a1cf43acaed622e8676be1d12f ;;
  *) echo "ROSSO: nessuna impronta per $(uname -s)-$(uname -m)"; exit 1 ;;
esac
dove="${RUNNER_TEMP:-/tmp}/bun-${versione}"
mkdir -p "${dove}"
curl -fsSLo "${dove}/${pacchetto}.zip" "https://github.com/oven-sh/bun/releases/download/bun-v${versione}/${pacchetto}.zip"
if command -v sha256sum > /dev/null; then calcolata=$(sha256sum "${dove}/${pacchetto}.zip" | cut -d' ' -f1); else calcolata=$(shasum -a 256 "${dove}/${pacchetto}.zip" | cut -d' ' -f1); fi
test "${calcolata}" = "${impronta}" || { echo "ROSSO: ${pacchetto}.zip ha l'impronta ${calcolata}, attesa ${impronta}"; exit 1; }
if command -v unzip > /dev/null; then unzip -q -o "${dove}/${pacchetto}.zip" -d "${dove}"; else python3 -m zipfile -e "${dove}/${pacchetto}.zip" "${dove}"; chmod +x "${dove}/${pacchetto}/bun"; fi
mkdir -p "${HOME}/.bun/bin"
mv -f "${dove}/${pacchetto}/bun" "${HOME}/.bun/bin/bun"
ln -sf bun "${HOME}/.bun/bin/bunx"
echo "${HOME}/.bun/bin" >> "${GITHUB_PATH}"
echo "Bun ${versione} (${pacchetto}), impronta controllata: ${calcolata}"
