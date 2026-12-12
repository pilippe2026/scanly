# Carte du code SCANIBOOK

Générée par `node outils/carte_du_code.js` (83 fichiers js/, 1479.3 Ko). À régénérer à chaque version. Une « surcouche » est un fichier plus récent qui redéfinit une fonction d’un autre fichier : « enveloppe » = elle appelle l’ancienne version, « REMPLACE » = l’ancienne n’est plus utilisée.

## Fonctions les plus modifiées

Pour changer l’une d’elles, lire TOUTES ses couches dans l’ordre.

| Fonction | Déclarée dans | Couches (ordre de chargement) |
|---|---|---|
| `renderRoom` | 02_piece.js | 34_v268.js:18 → 48_v282.js:28 → 49_v283.js:29 → 54_v288.js:28 → 57_v291.js:179 → 64_v298.js:92 |
| `reviewReasons18` | 03_fiche.js | 20_v252.js:103 (REMPLACE) → 38_v272.js:43 → 49_v283.js:57 → 74_v308.js:37 |
| `openZoom55` | 22_v255.js | 23_v256.js:54 (REMPLACE) → 24_v258.js:37 → 29_v263.js:95 → 57_v291.js:119 |
| `coverFor` | 01_base.js | 46_v280.js:50 → 52_v286.js:100 → 55_v289.js:105 → 80_v319.js:131 |
| `settingsHTML300` | 66_v300.js | 80_v319.js:176 → 81_v321.js:155 → 82_v322.js:107 → 84_v324.js:175 |
| `openModal` | 04_scan.js | 29_v263.js:50 → 33_v267.js:11 → 57_v291.js:36 |
| `addManual` | 03_fiche.js | 09_v227.js:96 → 39_v273.js:40 |
| `bindFiche20` | 08_tactile_et_v2.js | 09_v227.js:207 → 84_v324.js:213 |
| `renderSeries` | 02_piece.js | 09_v227.js:348 → 60_v294.js:47 |
| `openSettings` | 05_parametres.js | 09_v227.js:357 → 47_v281.js:99 |
| `closeDrawer` | 03_fiche.js | 15_v243.js:19 → 55_v289.js:21 |
| `room56` | 23_v256.js | 24_v258.js:31 (REMPLACE) → 29_v263.js:93 |
| `toolsHTML58` | 24_v258.js | 26_v260.js:32 (REMPLACE) → 44_v278.js:35 (REMPLACE) |
| `renderReviewQueue18` | 03_fiche.js | 38_v272.js:119 (REMPLACE) → 61_v295.js:111 |
| `spineURL` | 01_base.js | 40_v274.js:83 → 64_v298.js:67 |
| `isbnLookup` | 06_demarrage.js | 46_v280.js:56 → 50_v284.js:334 |
| `geminiWeb80` | 46_v280.js | 47_v281.js:71 (REMPLACE) → 50_v284.js:349 |
| `coverWeb86` | 52_v286.js | 71_v305.js:84 → 73_v307.js:83 |

## Crochets (socle V3.30)

L’aide, la visite guidée et la fiche ne se modifient plus par surcouche : chaque version s’enregistre avec `aide51(fn)` / `sujet51(thème, sujet)` (js/19_v251.js), `visite41(fn)` (js/14_v241.js), `ficheAvant(fn)` / `ficheApres(fn)` (js/03_fiche.js). 58 compléments d’aide, 27 de visite guidée, 23 crochets de fiche.

## Fichiers

| Fichier | Taille | Sujet | Surcouches posées |
|---|---|---|---|
| 01_base.js | 60.2 Ko | SCANIBOOK – 01_base.js : Configuration, utilitaires, stockage IndexedDB, IA Gemini, images, reconnaissance, en | – |
| 02_piece.js | 92.5 Ko | SCANIBOOK – 02_piece.js : Rendu, univers, caméra, meubles, livres 3D, pièce, sélection, glisser-déposer, range | – |
| 03_fiche.js | 148.1 Ko | SCANIBOOK – 03_fiche.js : Fiche livre, reprise sur la photo d'origine, ajout d'un livre. Les fichiers js/ sont | modalExtraCleanup (remplace) |
| 04_scan.js | 49.5 Ko | SCANIBOOK – 04_scan.js : Scanner, historique des imports, voix, assistant IA. Les fichiers js/ sont chargés da | – |
| 05_parametres.js | 21.4 Ko | SCANIBOOK – 05_parametres.js : Sauvegarde, paramètres, stockage protégé, conversion des images. Les fichiers j | – |
| 06_demarrage.js | 106.5 Ko | SCANIBOOK – 06_demarrage.js : Boutons, raccourcis, démarrage, code-barres, corbeille, détourage, étagères, rec | parseJSON, recognize (remplace) |
| 07_synchro.js | 22.6 Ko | SCANLY – 07_synchro.js : Synchronisation GitHub entre appareils. Les fichiers js/ sont chargés dans l'ordre pa | – |
| 08_tactile_et_v2.js | 50.0 Ko | SCANIBOOK – 08_tactile_et_v2.js : Tactile iPhone/iPad, ajouts V2.20 et suivants (types, réglage fin, étagères) | – |
| 09_v227.js | 46.7 Ko | SCANIBOOK – 09_v227.js : nouveautés V2.27. 1. Scan d'ISBN en rafale 5. Étiquettes libres et listes personnel | addManual, bindFiche20, passF, filterCount19, openFilters19, renderDash, renderWishlist18, renderSeries, openSettings |
| 10_v229.js | 13.9 Ko | design | – |
| 11_v233.js | 20.5 Ko | IMPORT D'UNE LISTE DE LIVRES | – |
| 12_v234.js | 21.7 Ko | METTRE À JOUR UNE ÉTAGÈRE PAR PHOTO | – |
| 13_v236.js | 10.6 Ko | REDRESSEMENT AUTOMATIQUE DES PHOTOS | – |
| 14_v241.js | 15.5 Ko | DIDACTICIEL INTÉGRÉ | – |
| 15_v243.js | 1.9 Ko |  | openAI, closeDrawer, applyView |
| 16_v246.js | 1.2 Ko | VERSION VISIBLE PARTOUT | – |
| 17_v249.js | 10.4 Ko | « IDENTIFIER AVEC L'IA » FIABLE SUR UNE TRANCHE FINE | – |
| 18_v250.js | 9.0 Ko | TRANCHES PLUS NETTES + LIVRE QUI SORT DE LA BIBLIOTHÈQUE | – |
| 19_v251.js | 24.3 Ko | BIBLIOTHÈQUE D'AIDE PAR THÈME | – |
| 20_v252.js | 14.8 Ko | FLUIDITÉ ET COMPATIBILITÉ (iPhone, iPad, anciens iOS) | reviewFingerprint18 (remplace), reviewReasons18 (remplace) |
| 21_v253.js | 5.9 Ko | FICHE OUVRAGE PLUS HAUTE SUR IPHONE | – |
| 22_v255.js | 4.7 Ko | ZOOM SUR LE LIVRE DANS LA FICHE OUVRAGE | – |
| 23_v256.js | 6.7 Ko | ZOOM DU LIVRE EN 3D | openZoom55 (remplace), fitZoom55 (remplace) |
| 24_v258.js | 3.4 Ko | OUTILS DE TRANCHE ET DE COUVERTURE DANS LA VUE 3D | openZoom55, room56 (remplace) |
| 25_v259.js | 5.2 Ko | redressement livre par livre (« Redresser » de la fiche, | autoQuad |
| 26_v260.js | 6.0 Ko | DEUX BOUTONS « TRANCHE » ET « COUVERTURE » SOUS LE LIVRE 3D | toolsHTML58 (remplace) |
| 27_v261.js | 12.9 Ko | L'AIDE SUIT CHAQUE VERSION | – |
| 28_v262.js | 6.3 Ko | TOUS LES OUTILS DE TRANCHE ET DE COUVERTURE DANS LE LIVRE 3D | ids60 (remplace) |
| 29_v263.js | 11.5 Ko | TOUT SE FAIT DANS LE LIVRE 3D, DE FAÇON UNIFORME | openZoom55, room56, closeZoom55, openModal |
| 30_v264.js | 8.9 Ko | LE LIVRE 3D RESPECTE LES PROPORTIONS DES PHOTOS | viewer3D (remplace), initViewer |
| 31_v265.js | 1.6 Ko | « SÉPARER EN PLUSIEURS LIVRES » N'ÉTIRE PLUS LA TRANCHE | – |
| 32_v266.js | 1.6 Ko | ZOOM PRÉCIS DANS « SÉPARER EN PLUSIEURS LIVRES » | – |
| 33_v267.js | 4.7 Ko | « Ajuster le détourage » (et recadrage de couverture) tient dans l'écran. | openModal |
| 34_v268.js | 4.0 Ko | Une ambiance par meuble, enregistrée automatiquement. | renderRoom |
| 35_v269.js | 13.2 Ko | Les couvertures reviennent automatiquement. | – |
| 36_v270.js | 24.5 Ko | La flèche ↶ annule TOUT, depuis n'importe quelle page. | undo (remplace), redo (remplace), pushUndo (remplace), updUndoBtns (remplace), persistUndo (remplace), showUndo |
| 37_v271.js | 14.7 Ko | Laisser un espace (serre-livre) entre des livres d'une étagère. | openShelfMenu20 |
| 38_v272.js | 24.7 Ko | « À vérifier » simplifié et doublons côte à côte. | reviewReasons18, renderReviewQueue18 (remplace) |
| 39_v273.js | 6.3 Ko | Saisie manuelle de l'ISBN réparée. | addManual, openBarcode |
| 40_v274.js | 9.4 Ko | Plus de lenteurs ni de blocages d'écran. | externImgs (remplace), spineURL, applyPerf52 |
| 41_v275.js | 9.2 Ko | Les couvertures trouvées sur Internet sont enregistrées sur l'appareil. | sharedCovers (remplace) |
| 42_v276.js | 17.3 Ko | Sélectionner une série de livres pour la déplacer. | renderSelBar |
| 43_v277.js | 31.1 Ko | Rafale guidée + fusion des chevauchements. | burst (remplace) |
| 44_v278.js | 13.7 Ko | TOUS LES OUTILS DANS LE LIVRE 3D, FICHE PLUS CLAIRE | toolsHTML58 (remplace), openMenu60 |
| 45_v279.js | 36.2 Ko | CODES-BARRES EN PHOTO (1 OU PLUSIEURS) + RECHERCHE EN FOND | openRafale27 |
| 46_v280.js | 20.6 Ko | PRIX RÉEL, COUVERTURE ET TITRE COMPLET MIEUX TROUVÉS | coverFor, isbnLookup, finish79, applyTo79 |
| 47_v281.js | 10.0 Ko | MODÈLES GEMINI À JOUR, DOS DÉTOURÉ, ZOOM 800 % | openSettings, fetchT, geminiWeb80 (remplace) |
| 48_v282.js | 7.5 Ko | ===================================================================== SCANIBOOK V2.82 1. Déplacer un livre : l | renderRoom, activeTheme, applyCam, renderThemeBar |
| 49_v283.js | 9.1 Ko | ===================================================================== SCANIBOOK V2.83 1. Écran d'ouverture ani | reviewReasons18, renderRoom, sameEdition18 (remplace), dupWhy72 (remplace) |
| 50_v284.js | 57.9 Ko | RECONNAISSANCE IA AUTOMATIQUE DES TRANCHES + MOTEUR BIBLIOGRAPHIQUE MONDIAL | isbnLookup, geminiWeb80, enrich, web80 |
| 51_v285.js | 17.3 Ko | CONSEILLER UN LIVRE À QUELQU'UN (SMS / E-MAIL) | – |
| 52_v286.js | 11.0 Ko | COUVERTURE INTROUVABLE : RECHERCHE SUR TOUT LE WEB | coverFor, webFill80, webOne80 |
| 54_v288.js | 2.6 Ko | « Vue d'ensemble » ne fait plus redémarrer l'application sur iPhone. | renderRoom |
| 55_v289.js | 11.6 Ko | « Enregistrer » ne ferme plus la fiche ouvrage. | closeDrawer, coverFor |
| 56_v290.js | 14.7 Ko | « COUVERTURE INCORRECTE ? » : NOUVELLE RECHERCHE + PROPOSITIONS | coverFor21 |
| 57_v291.js | 19.3 Ko | En sortant de n'importe quel outil, on revient à la fiche ouvrage. | openZoom55, openModal, renderRoom, msgHTML63, openScan |
| 58_v292.js | 23.4 Ko | « CONSEILLER » EN UN APPUI, AVEC UNE IMAGE 3D DU LIVRE | openReco85 |
| 59_v293.js | 14.4 Ko | REPHOTOGRAPHIER UNE ÉTAGÈRE : L'ORDRE DE LA PHOTO EST RESPECTÉ | addDetected, rows38, renderReview |
| 60_v294.js | 5.6 Ko | ===================================================================== SCANIBOOK V2.94 — Onglet Séries : les lo | renderSeries |
| 61_v295.js | 10.1 Ko | « À vérifier » › « Sans couverture » : relancer la recherche en masse. | renderReviewQueue18 |
| 62_v296.js | 13.9 Ko | ===================================================================== SCANIBOOK V2.96 1. « À vérifier » › fich | openReviewBook18, locateBook20, locateMany72 |
| 63_v297.js | 11.8 Ko | PROFIL → PARAMÈTRES, RANGÉS PAR THÈMES | openProfile29 (remplace) |
| 64_v298.js | 11.1 Ko | Vue d'ensemble sur iPhone : plus d'écran blanc ni de redémarrage (avec ou sans filtre). | renderRoom, spineURL, book3D |
| 65_v299.js | 12.1 Ko | LE RÉSUMÉ SUIT LA LANGUE DE L'APPLICATION | – |
| 66_v300.js | 23.4 Ko | LE DOS DES LIVRES (4e DE COUVERTURE) ENFIN AJOUTÉ | – |
| 67_v301.js | 4.8 Ko | LE DOS SUIT LA COUVERTURE | – |
| 68_v302.js | 5.1 Ko | ONGLET SÉRIES NETTOYÉ | seriesGroups |
| 69_v303.js | 1.5 Ko | TABLEAU DE BORD LISIBLE | – |
| 70_v304.js | 5.9 Ko | MENU OUTILS (🔧) DE LA BARRE DU BAS : UN SEUL APPUI | fitDD (remplace) |
| 71_v305.js | 9.1 Ko | COUVERTURE INTROUVABLE : RETROUVER D'ABORD L'ISBN SUR LE WEB | desc86 (remplace), coverWeb86 |
| 72_v306.js | 6.0 Ko | EN-TÊTE QUI TIENT SUR TOUS LES ÉCRANS | bgPill (remplace) |
| 73_v307.js | 7.4 Ko | COUVERTURE INTROUVABLE : RECHERCHE D'ISBN PLUS TOLÉRANTE + DIAGNOSTIC | coverWeb86, match305 (remplace), id305 |
| 74_v308.js | 5.7 Ko | LE CATALOGUE MONTRE LA MÊME COUVERTURE QUE LA FICHE ET LA PIÈCE 3D | reviewReasons18 |
| 75_v309.js | 2.1 Ko | OUVERTURE PLUS RAPIDE, APPLICATION PLUS LÉGÈRE | – |
| 76_v312.js | 7.5 Ko | FICHE PLUS SIMPLE, CONFIRMATIONS DANS L'APPLICATION | – |
| 77_v313.js | 3.8 Ko | CHANGER L'ISBN D'UN LIVRE EN LE SCANNANT, DIMENSIONS DU LIVRE | – |
| 78_v314.js | 9.4 Ko | LARGEUR DES MEUBLES | – |
| 79_v315.js | 3.8 Ko | NOUVEAUX UNIVERS DE BIBLIOTHÈQUE | – |
| 80_v319.js | 15.7 Ko | ISBN RETROUVÉS À LA BnF (SANS IA) : COUVERTURES ET DOS | coverFor, settingsHTML300 |
| 81_v321.js | 15.2 Ko | TRANCHE DESSINÉE + PHOTOS PROPOSÉES APRÈS UN AJOUT PAR ISBN | settingsHTML300 |
| 82_v322.js | 9.8 Ko | AJOUT PAR ISBN : TOUS LES CHAMPS REMPLIS | settingsHTML300 |
| 83_v323.js | 11.8 Ko | ===================================================================== SCANIBOOK V3.23 1. Genre = liste de choi | – |
| 84_v324.js | 22.4 Ko | ===================================================================== SCANIBOOK V3.24 1. Genre et séries : cho | bindFiche20, settingsHTML300 |

Total : 111 surcouches sur 80 fonctions, dont 28 remplacements complets.
