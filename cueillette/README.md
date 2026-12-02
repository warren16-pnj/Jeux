# La Cueillette de Lili (jeu privé)

La page `index.html` est **chiffrée** (AES-GCM, clé tirée du code d'accès par PBKDF2) : sans le code, on ne voit que l'écran « Code d'accès ».
La version lisible du jeu n'est **jamais** dans ce dépôt ; elle est gardée dans le projet Claude « Jeux ».

Pour publier une nouvelle version :

1. Modifier la version lisible.
2. `node cueillette/chiffrer.mjs chemin/vers/source.html <code>` (réécrit `cueillette/index.html` à partir de `coquille.html`).
3. Augmenter le numéro `CACHE` dans `cueillette/sw.js`, puis pousser.

`three.min.js` : Three.js r128, licence MIT (© 2010-2021 Three.js Authors).
