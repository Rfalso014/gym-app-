#!/usr/bin/env bash
# Prueba, compila y publica una versión en GitHub. Los teléfonos con la app la ven y se actualizan.
# Uso, en Git Bash:   ./publicar.sh 1.2.0 "Qué hay de nuevo"
set -euo pipefail
cd "$(dirname "$0")"
[ $# -eq 2 ] || { echo 'Uso: ./publicar.sh 1.2.0 "Qué hay de nuevo"'; exit 1; }
H="$(cygpath -m "$HOME/herramientas-android")"
. "$H/entorno.sh"

# 1. Escribe la versión en package.json (de ahí la lee Android) y en version.json (de ahí la lee el teléfono).
node -e '
  const fs = require("fs"), [nueva, novedades] = process.argv.slice(1)
  if (!/^\d+\.\d{1,2}\.\d{1,2}$/.test(nueva)) throw Error("La versión debe ser como 1.2.0")
  const codigo = nueva.split(".").reduce((t, n) => t * 100 + Number(n), 0)
  const anterior = fs.existsSync("version.json") ? JSON.parse(fs.readFileSync("version.json", "utf8")).codigo : 0
  if (codigo <= anterior) throw Error("La versión debe ser mayor que la publicada")
  for (const f of ["app/package.json", "app/package-lock.json"]) {
    const p = JSON.parse(fs.readFileSync(f, "utf8"))
    p.version = nueva
    if (p.packages) p.packages[""].version = nueva
    fs.writeFileSync(f, JSON.stringify(p, null, 2) + "\n")
  }
  fs.writeFileSync("version.json.nueva", JSON.stringify({ codigo, nombre: nueva, novedades }, null, 2) + "\n")' "$1" "$2"

# 2. Prueba y compila. Si algo falla, se detiene aquí y no se publica nada.
cd app
npm test </dev/null
npm run build </dev/null
npm run e2e </dev/null
npx cap sync android </dev/null
(cd android && ./gradlew :app:testDebugUnitTest assembleRelease --console=plain -q </dev/null)
cd ..
APK=app/android/app/build/outputs/apk/release/app-release.apk

# 3. Con otra firma, Android rechazaría la actualización: mejor descubrirlo aquí que en el teléfono.
FIRMA=b01cd0308f568be4f7e7f35c32aef38c6b7c8a61a2364ba4b99c5d9dbab98c13
"$(ls -d "$H"/sdk/build-tools/*/apksigner.bat | tail -1)" verify --print-certs "$APK" 2>/dev/null | grep -q "SHA-256 digest: $FIRMA" || { echo "ERROR: la firma no es la de siempre. No se publica."; exit 1; }

# 4. El APK y version.json van juntos: nunca se anuncia una versión que no está.
cp "$APK" MiGimnasio.apk
mv version.json.nueva version.json
git add -A
git commit -m "Versión $1" ${COAUTOR:+-m "$COAUTOR"}
git push -u origin main
echo "Publicada la versión $1."
