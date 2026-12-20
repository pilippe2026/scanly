# SCANIBOOK – règles pour chaque nouvelle version

## 0. Un seul fichier de code chargé : js/scanibook.js (depuis la V3.49)

L'application ne charge plus les fichiers `js/NN_*.js` un par un : `index.html` charge `js/scanibook.js`, fabriqué
à partir d'eux (commentaires et blancs retirés, code inchangé, mode strict). On continue à travailler dans les
fichiers sources `js/NN_*.js`, comme avant.

- **Nouvelle version** : créer `js/NN_vXYZ.js` (qui commence par `'use strict';`), l'ajouter à la fin de
  `outils/regroupement.json` (avant `i18n.js`), PAS dans `index.html` ni dans `sw.js`.
- **Après chaque modification d'une source** : `node outils/regrouper.js` (refait `js/scanibook.js` et
  `js/scanibook.js.map`). Première fois sur une machine : `npm install --prefix outils`. Les tests le font tout seuls
  (`SCANLY_TESTS/harness.js`), et `node outils/verifier_socle.js` (donc GitHub) échoue si le fichier est périmé.
- Ne jamais modifier `js/scanibook.js` à la main. En cas de conflit sur ce fichier ou sur sa carte (fusion de deux
  versions) : garder n'importe lequel des deux, puis relancer `node outils/regrouper.js` et le committer.
- Dans un seul fichier, deux sources ne peuvent pas déclarer le même nom au premier niveau (`const`, `let`,
  `function`) : le regroupement échoue et le dit.

## 1. L'aide et la visite guidée suivent CHAQUE version (règle depuis la V2.61)

Toute fonction visible ajoutée ou modifiée doit être expliquée dans l'aide intégrée :

- **Aide « ? »** : bibliothèque de sujets par thème, `themes51()` dans `js/19_v251.js`,
  complétée par `topics61()` dans `js/27_v261.js`. **Depuis la V3.30, ne plus jamais écrire
  `themes51 = function…`** : un nouveau sujet s'ajoute par `sujet51('order', {k330: true, …})`,
  une modification de sujets existants par `aide51(T => { …; return T; })`. Un sujet a :
  - `t` (titre), `s` (sous-titre), `kw` (mots-clés de recherche, sans accents) ;
  - `steps` : le texte affiché et, si possible, `prep` + `sel` pour MONTRER le vrai
    bouton / réglage dans l'application (halo doré) ;
  - **`v: ['2.xx']`** : la ou les versions que ce sujet explique.
- **Visite guidée** (`steps41()` dans `js/14_v241.js`) : à compléter si la fonction fait
  partie de l'essentiel à connaître dès la première ouverture, par `visite41(S => { …; return S; })`
  (jamais `steps41 = function…`).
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
- **Fiche du livre (V3.30)** : ne plus envelopper `openBook`. Ce qui doit se passer à l'ouverture d'une fiche
  s'enregistre par `ficheApres((idOrBook, isNew) => …)` (après l'affichage, dans l'ordre de chargement) ou
  `ficheAvant(…)` (avant ; le dernier enregistré passe en premier). Une erreur dans un crochet est isolée.
- **Garde-fou (V3.30)** : `node outils/verifier_socle.js` échoue si une surcouche revient sur `themes51`,
  `steps41` ou `openBook`, si le nombre total de surcouches dépasse `outils/socle_max.json` (on ne fait que
  le baisser), si un script de `index.html` manque dans `sw.js` ou si `CACHE` ne suit pas `VERSION`.
- **Intégration continue (V3.30)** : les tests sont dans le dépôt (`SCANLY_TESTS/`) et GitHub les lance à chaque
  pull request (`.github/workflows/tests.yml`, onglet « Actions », 4 morceaux en parallèle). Croix rouge = ne pas
  fusionner. Les photos réelles d'étagères (`fixtures_*/etagere.*`) restent hors du dépôt public.
- **Tests (règle du 13 déc. 2026, pour économiser le forfait)** : en local, lancer SEULEMENT le test de la version
  (`SCANLY_TESTS/test_vXYZ.js`) et `node outils/verifier_socle.js`. La suite complète
  (`node SCANLY_TESTS/tout_tester.js "<dossier>"`, comparée à `SCANLY_TESTS/echecs_connus.json`) tourne sur GitHub
  à chaque pull request ; ne s'en occuper que si GitHub affiche une croix rouge. Une livraison n'a AUCUN échec nouveau. Un test de version vérifie
  `VERSION >= 'x.yy'` (jamais `===`). Les tests de fonctions remplacées vont dans `SCANLY_TESTS/archives/`.

## 3. Rappels habituels

- Tous les environnements : iPhone (debout / couché, Safari et application installée),
  iPad, Android, Mac, PC.
- Mode économie V2.52 : pas de calque 3D par livre ni d'animation permanente ; iOS 14.5
  minimum (voir `js/20_v252.js`).
- Monter la version : `VERSION` (`js/01_base.js`), `CACHE` de `sw.js`, nouveau fichier dans
  `outils/regroupement.json` puis `node outils/regrouper.js` (V3.49), `serveur.ps1`, `INSTALLER_SUR_IPHONE_IPAD_MAC.txt`,
  `LISEZMOI.txt`, et ajouter `nouveautes/NOUVEAUTES_Vx.yy.txt`.
- Service worker (V3.09, « cache d'abord ») : tout script ajouté dans `index.html` (rare depuis la V3.49 : le code
  va dans `js/scanibook.js`) DOIT être ajouté à la liste `CODE` de `sw.js`, et `CACHE` DOIT changer à chaque version, sinon les
  appareils gardent l'ancienne version. Les fichiers de `assets/` et `js/vendor/` vont dans le
  cache permanent `ASSETS` : pour modifier une image, donnez-lui un NOUVEAU nom (ou changez
  `ASSETS`). Test : `SCANLY_TESTS/test_v309.js`.
- `i18n_extra.js` n'est chargé que hors français : le code ne doit pas en dépendre en français.
- Le dépôt `scanly-data` (données de synchronisation) n'est jamais modifié.
