# SCANIBOOK – règles pour chaque nouvelle version

## 1. L'aide et la visite guidée suivent CHAQUE version (règle depuis la V2.61)

Toute fonction visible ajoutée ou modifiée doit être expliquée dans l'aide intégrée :

- **Aide « ? »** : bibliothèque de sujets par thème, `themes51()` dans `js/19_v251.js`,
  complétée par `topics61()` dans `js/27_v261.js`. Ajoutez un sujet (ou mettez à jour le
  texte d'un sujet existant) avec :
  - `t` (titre), `s` (sous-titre), `kw` (mots-clés de recherche, sans accents) ;
  - `steps` : le texte affiché et, si possible, `prep` + `sel` pour MONTRER le vrai
    bouton / réglage dans l'application (halo doré) ;
  - **`v: ['2.xx']`** : la ou les versions que ce sujet explique.
- **Visite guidée** (`steps41()` dans `js/14_v241.js`) : à compléter si la fonction fait
  partie de l'essentiel à connaître dès la première ouverture.
- **Traductions** : chaque nouveau texte de l'aide a son entrée dans `i18n_extra.js`
  (en, es, ko, de).

Garde-fou : `helpCoverage61()` liste chaque version depuis la V2.52 (fichiers
`nouveautes/NOUVEAUTES_V*.txt` + version en cours) et le sujet d'aide qui l'explique. Une version
sans changement visible va dans `HELP_SKIP61` avec sa raison. Le test
`SCANLY_TESTS/test_v261.js` échoue si une version n'est ni couverte ni exemptée.

Les sujets dont `v` fait partie des 12 dernières versions portent le badge « Nouveau »
et ressortent avec la recherche « nouveau ».

## 2. Socle (V3.10) : moins de surcouches, moins de lecture

- **Avant de modifier une fonction**, ouvrez `CARTE_DU_CODE.md` : elle donne le fichier où la fonction est
  déclarée et TOUTES les surcouches qui la modifient, dans l'ordre. Régénérez-la à chaque version :
  `node outils/carte_du_code.js`.
- **Ne plus empiler** : pour corriger ou changer une fonction, modifiez-la là où elle est déclarée (ou dans sa
  dernière surcouche) au lieu d'ajouter une nouvelle couche `x = function () { before(); … }` dans le fichier
  de la version. Le fichier `js/NN_vXYZ.js` d'une version ne garde que ce qui est vraiment nouveau
  (et l'aide). Une surcouche qui remplace entièrement une fonction doit supprimer l'ancienne.
- **Tests** : `node SCANLY_TESTS/tout_tester.js "<dossier>"` lance tout et compare à
  `SCANLY_TESTS/echecs_connus.json`. Une livraison n'a AUCUN échec nouveau. Un test de version vérifie
  `VERSION >= 'x.yy'` (jamais `===`). Les tests de fonctions remplacées vont dans `SCANLY_TESTS/archives/`.

## 3. Rappels habituels

- Tous les environnements : iPhone (debout / couché, Safari et application installée),
  iPad, Android, Mac, PC.
- Mode économie V2.52 : pas de calque 3D par livre ni d'animation permanente ; iOS 14.5
  minimum (voir `js/20_v252.js`).
- Monter la version : `VERSION` (`js/01_base.js`), `CACHE` et liste des fichiers de
  `sw.js`, `<script>` dans `index.html`, `serveur.ps1`, `INSTALLER_SUR_IPHONE_IPAD_MAC.txt`,
  `LISEZMOI.txt`, et ajouter `nouveautes/NOUVEAUTES_Vx.yy.txt`.
- Service worker (V3.09, « cache d'abord ») : tout script ajouté dans `index.html` DOIT être
  ajouté à la liste `CODE` de `sw.js`, et `CACHE` DOIT changer à chaque version, sinon les
  appareils gardent l'ancienne version. Les fichiers de `assets/` et `js/vendor/` vont dans le
  cache permanent `ASSETS` : pour modifier une image, donnez-lui un NOUVEAU nom (ou changez
  `ASSETS`). Test : `SCANLY_TESTS/test_v309.js`.
- `i18n_extra.js` n'est chargé que hors français : le code ne doit pas en dépendre en français.
- Le dépôt `scanly-data` (données de synchronisation) n'est jamais modifié.
