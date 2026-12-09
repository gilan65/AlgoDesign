#!/usr/bin/env bash
# Il controllo delle attestazioni di provenienza nei lavori della CI su Linux e sul Mac, subito dopo il passo che le scrive:
# ogni archivio raccolto in `uscita/` (quelli con la loro impronta `.sha256` accanto) deve avere l'attestazione del
# workflow `release` di questo repository, costruita da questo ramo o da questa etichetta. Un archivio che il passo
# dell'attestazione non ha preso fa rossa la build. Il controllo positivo, a ogni corsa: lo stesso archivio con un byte in
# più non ha attestazione, e il controllo deve rifiutarlo.
# Su Windows lo stesso controllo sta nel workflow, in PowerShell.
set -euo pipefail

firma="${GITHUB_REPOSITORY}/.github/workflows/release.yml"
n=0
ultimo=""
for impronta in uscita/*.sha256; do
  test -f "${impronta}" || { echo "ROSSO: nessun archivio raccolto in uscita/"; exit 1; }
  archivio="${impronta%.sha256}"
  gh attestation verify "${archivio}" -R "${GITHUB_REPOSITORY}" --signer-workflow "${firma}" --source-ref "${GITHUB_REF}" \
    || { echo "ROSSO: ${archivio#uscita/} senza l'attestazione di provenienza di ${GITHUB_REF}"; exit 1; }
  n=$((n + 1))
  ultimo="${archivio}"
done

sonda="${RUNNER_TEMP:-/tmp}/sonda-$(basename "${ultimo}")"
cp "${ultimo}" "${sonda}"
printf 'x' >> "${sonda}"
if gh attestation verify "${sonda}" -R "${GITHUB_REPOSITORY}" --signer-workflow "${firma}" --source-ref "${GITHUB_REF}"; then
  echo "ROSSO: il controllo accetta ${ultimo#uscita/} con un byte in più"; exit 1
fi
echo "VERDE: ${n} archivi con l'attestazione di provenienza di ${GITHUB_REF}; lo stesso archivio con un byte in più rifiutato"
