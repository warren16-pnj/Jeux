# Moteur du backgammon (GNU Backgammon)

Les conseils et les niveaux « Fort » et « Champion » du jeu utilisent le réseau de neurones
de **GNU Backgammon** (https://www.gnu.org/software/gnubg/), dans sa traduction en Go
**bgweb-api** (https://github.com/foochu/bgweb-api), tous deux sous licence **GPL v3**
(voir `LICENSE`).

Ce dossier contient le code source correspondant au fichier `../engine.wasm` :

- `gnubg/` : le moteur, repris de bgweb-api (`internal/gnubg`, fichiers de test retirés) ;
  ajout de `gnubg/plies.go` pour choisir la profondeur de recherche.
- `cmd/wasm/main.go` : point d'entrée WebAssembly qui expose `bg_moves()` au JavaScript.
- `cmd/wasm/data/` : poids du réseau de neurones, base de sortie à un côté et table d'équité.

Recompiler :

```sh
cd engine-src
GOARCH=wasm GOOS=js go build -trimpath -ldflags="-s -w" -o ../engine.wasm ./cmd/wasm
cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" ..
```
