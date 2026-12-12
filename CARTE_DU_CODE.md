# Carte du code SCANIBOOK

Générée par `node outils/carte_du_code.js` (93 fichiers js/, 1573.1 Ko). À régénérer à chaque version. Une « surcouche » est un fichier plus récent qui redéfinit une fonction d’un autre fichier : « enveloppe » = elle appelle l’ancienne version, « REMPLACE » = l’ancienne n’est plus utilisée.

## Fonctions les plus modifiées

Pour changer l’une d’elles, lire TOUTES ses couches dans l’ordre.

| Fonction | Déclarée dans | Couches (ordre de chargement) |
|---|---|---|
| `themes51` | 19_v251.js | 26_v260.js:71 → 28_v262.js:63 → 29_v263.js:149 → 30_v264.js:111 → 31_v265.js:15 → 32_v266.js:13 → 33_v267.js:50 → 34_v268.js:38 → 35_v269.js:127 → 36_v270.js:302 → 37_v271.js:155 → 38_v272.js:265 → 39_v273.js:65 → 40_v274.js:113 → 41_v275.js:105 → 42_v276.js:191 → 43_v277.js:349 → 44_v278.js:182 → 45_v279.js:417 → 46_v280.js:228 → 47_v281.js:96 → 48_v282.js:81 → 49_v283.js:110 → 50_v284.js:545 → 51_v285.js:178 → 52_v286.js:125 → 54_v288.js:34 → 55_v289.js:131 → 56_v290.js:166 → 57_v291.js:208 → 58_v292.js:261 → 59_v293.js:167 → 60_v294.js:79 → 61_v295.js:134 → 62_v296.js:151 → 63_v297.js:127 → 64_v298.js:131 → 65_v299.js:171 → 66_v300.js:297 → 67_v301.js:61 → 68_v302.js:64 → 69_v303.js:16 → 70_v304.js:66 → 71_v305.js:112 → 72_v306.js:97 → 73_v307.js:96 → 74_v308.js:60 → 75_v309.js:17 → 76_v312.js:73 → 77_v313.js:17 → 78_v314.js:94 → 79_v315.js:23 → 80_v319.js:190 → 81_v321.js:169 → 82_v322.js:117 → 83_v323.js:110 → 84_v324.js:235 → 85_v325.js:127 → 86_v326.js:23 → 87_v327.js:187 → 88_v328.js:123 → 89_v329.js:76 |
| `steps41` | 14_v241.js | 34_v268.js:57 → 35_v269.js:144 → 36_v270.js:320 → 37_v271.js:173 → 38_v272.js:284 → 39_v273.js:79 → 40_v274.js:127 → 41_v275.js:115 → 42_v276.js:207 → 43_v277.js:371 → 44_v278.js:206 → 45_v279.js:437 → 48_v282.js:104 → 55_v289.js:150 → 57_v291.js:232 → 58_v292.js:275 → 59_v293.js:183 → 60_v294.js:92 → 61_v295.js:151 → 62_v296.js:171 → 63_v297.js:141 → 66_v300.js:316 → 68_v302.js:77 → 74_v308.js:78 → 77_v313.js:43 → 78_v314.js:111 → 87_v327.js:208 |
| `openBook` | 03_fiche.js | 29_v263.js:55 → 30_v264.js:100 → 44_v278.js:143 → 45_v279.js:327 → 46_v280.js:149 → 49_v283.js:82 → 50_v284.js:472 → 51_v285.js:154 → 55_v289.js:123 → 58_v292.js:241 → 62_v296.js:44 → 65_v299.js:144 → 66_v300.js:222 → 81_v321.js:148 → 84_v324.js:140 → 87_v327.js:126 |
| `renderRoom` | 02_piece.js | 34_v268.js:18 → 48_v282.js:28 → 49_v283.js:29 → 54_v288.js:28 → 57_v291.js:179 → 64_v298.js:92 |
| `reviewReasons18` | 03_fiche.js | 20_v252.js:103 (REMPLACE) → 38_v272.js:43 → 49_v283.js:57 → 74_v308.js:37 |
| `openZoom55` | 22_v255.js | 23_v256.js:54 (REMPLACE) → 24_v258.js:37 → 29_v263.js:99 → 57_v291.js:119 |
| `coverFor` | 01_base.js | 46_v280.js:50 → 52_v286.js:100 → 55_v289.js:105 → 80_v319.js:131 |
| `settingsHTML300` | 66_v300.js | 80_v319.js:176 → 81_v321.js:157 → 82_v322.js:107 → 84_v324.js:175 |
| `openModal` | 04_scan.js | 29_v263.js:50 → 33_v267.js:11 → 57_v291.js:36 |
| `addManual` | 03_fiche.js | 09_v227.js:96 → 39_v273.js:40 |
| `bindFiche20` | 08_tactile_et_v2.js | 09_v227.js:207 → 84_v324.js:213 |
| `renderSeries` | 02_piece.js | 09_v227.js:346 → 60_v294.js:47 |
| `closeDrawer` | 03_fiche.js | 15_v243.js:19 → 55_v289.js:21 |
| `room56` | 23_v256.js | 24_v258.js:31 (REMPLACE) → 29_v263.js:97 |
| `toolsHTML58` | 24_v258.js | 26_v260.js:32 (REMPLACE) → 44_v278.js:35 (REMPLACE) |
| `renderReviewQueue18` | 03_fiche.js | 38_v272.js:119 (REMPLACE) → 61_v295.js:111 |
| `spineURL` | 01_base.js | 40_v274.js:83 → 64_v298.js:67 |
| `isbnLookup` | 06_demarrage.js | 46_v280.js:56 → 50_v284.js:334 |
| `coverWeb86` | 52_v286.js | 71_v305.js:84 → 73_v307.js:83 |

## Fichiers

| Fichier | Taille | Sujet | Surcouches posées |
|---|---|---|---|
| 00_ancien.js | 1.4 Ko | V2.52 (fichier depuis la V3.25) : appareil trop ancien -> message clair au lieu d'un écran vide (écrit en anci | – |
| 00_langue.js | 0.2 Ko | V3.09 (fichier depuis la V3.25) : traductions supplémentaires seulement hors français | – |
| 00_moderne.js | 0.3 Ko | V3.25 : test de syntaxe moderne (?. et ??). Un navigateur trop ancien ne sait pas lire ce fichier : SCANLY_MOD | – |
| 00_splash.js | 0.3 Ko | V2.83 (fichier depuis la V3.25, politique de sécurité : plus de script écrit dans la page) : filet de sécurité | – |
| 01_base.js | 60.1 Ko | SCANIBOOK – 01_base.js : Configuration, utilitaires, stockage IndexedDB, IA Gemini, images, reconnaissance, en | – |
| 01_ia.js | 22.1 Ko | IA ÉCONOME : UN SEUL POINT D'ENTRÉE POUR TOUTE L'IA | – |
| 02_piece.js | 95.4 Ko | SCANIBOOK – 02_piece.js : Rendu, univers, caméra, meubles, livres 3D, pièce, sélection, glisser-déposer, range | – |
| 03_fiche.js | 147.6 Ko | SCANIBOOK – 03_fiche.js : Fiche livre, reprise sur la photo d'origine, ajout d'un livre. Les fichiers js/ sont | modalExtraCleanup (remplace) |
| 04_scan.js | 49.5 Ko | SCANIBOOK – 04_scan.js : Scanner, historique des imports, voix, assistant IA. Les fichiers js/ sont chargés da | – |
| 05_parametres.js | 26.4 Ko | SCANIBOOK – 05_parametres.js : Sauvegarde, paramètres, stockage protégé, conversion des images. Les fichiers j | – |
| 06_demarrage.js | 106.6 Ko | SCANIBOOK – 06_demarrage.js : Boutons, raccourcis, démarrage, code-barres, corbeille, détourage, étagères, rec | parseJSON, recognize (remplace) |
| 07_synchro.js | 22.6 Ko | SCANLY – 07_synchro.js : Synchronisation GitHub entre appareils. Les fichiers js/ sont chargés dans l'ordre pa | – |
| 08_tactile_et_v2.js | 50.1 Ko | SCANIBOOK – 08_tactile_et_v2.js : Tactile iPhone/iPad, ajouts V2.20 et suivants (types, réglage fin, étagères) | – |
| 09_v227.js | 46.2 Ko | SCANIBOOK – 09_v227.js : nouveautés V2.27. 1. Scan d'ISBN en rafale 5. Étiquettes libres et listes personnel | addManual, bindFiche20, passF, filterCount19, openFilters19, renderDash, renderWishlist18, renderSeries, openSettings |
| 10_v229.js | 12.8 Ko | design | – |
| 11_v233.js | 20.5 Ko | IMPORT D'UNE LISTE DE LIVRES | – |
| 12_v234.js | 21.7 Ko | METTRE À JOUR UNE ÉTAGÈRE PAR PHOTO | – |
| 13_v236.js | 10.6 Ko | REDRESSEMENT AUTOMATIQUE DES PHOTOS | – |
| 14_v241.js | 15.2 Ko | DIDACTICIEL INTÉGRÉ | – |
| 15_v243.js | 1.9 Ko |  | openAI, closeDrawer, applyView |
| 16_v246.js | 1.2 Ko | VERSION VISIBLE PARTOUT | – |
| 17_v249.js | 12.9 Ko | « IDENTIFIER AVEC L'IA » FIABLE SUR UNE TRANCHE FINE | – |
| 18_v250.js | 9.1 Ko | TRANCHES PLUS NETTES + LIVRE QUI SORT DE LA BIBLIOTHÈQUE | – |
| 19_v251.js | 23.3 Ko | BIBLIOTHÈQUE D'AIDE PAR THÈME | – |
| 20_v252.js | 14.8 Ko | FLUIDITÉ ET COMPATIBILITÉ (iPhone, iPad, anciens iOS) | reviewFingerprint18 (remplace), reviewReasons18 (remplace) |
| 21_v253.js | 5.9 Ko | FICHE OUVRAGE PLUS HAUTE SUR IPHONE | – |
| 22_v255.js | 4.8 Ko | ZOOM SUR LE LIVRE DANS LA FICHE OUVRAGE | – |
| 23_v256.js | 6.7 Ko | ZOOM DU LIVRE EN 3D | openZoom55 (remplace), fitZoom55 (remplace) |
| 24_v258.js | 3.4 Ko | OUTILS DE TRANCHE ET DE COUVERTURE DANS LA VUE 3D | openZoom55, room56 (remplace) |
| 25_v259.js | 5.2 Ko | redressement livre par livre (« Redresser » de la fiche, | autoQuad |
| 26_v260.js | 6.0 Ko | DEUX BOUTONS « TRANCHE » ET « COUVERTURE » SOUS LE LIVRE 3D | toolsHTML58 (remplace), themes51 |
| 27_v261.js | 12.9 Ko | L'AIDE SUIT CHAQUE VERSION | – |
| 28_v262.js | 6.4 Ko | TOUS LES OUTILS DE TRANCHE ET DE COUVERTURE DANS LE LIVRE 3D | themes51, ids60 (remplace) |
| 29_v263.js | 11.6 Ko | TOUT SE FAIT DANS LE LIVRE 3D, DE FAÇON UNIFORME | openZoom55, room56, themes51, closeZoom55, openModal, openBook |
| 30_v264.js | 9.0 Ko | LE LIVRE 3D RESPECTE LES PROPORTIONS DES PHOTOS | themes51, openBook, viewer3D (remplace), initViewer |
| 31_v265.js | 1.6 Ko | « SÉPARER EN PLUSIEURS LIVRES » N'ÉTIRE PLUS LA TRANCHE | themes51 |
| 32_v266.js | 1.6 Ko | ZOOM PRÉCIS DANS « SÉPARER EN PLUSIEURS LIVRES » | themes51 |
| 33_v267.js | 4.7 Ko | « Ajuster le détourage » (et recadrage de couverture) tient dans l'écran. | themes51, openModal |
| 34_v268.js | 4.1 Ko | Une ambiance par meuble, enregistrée automatiquement. | themes51, renderRoom, steps41 |
| 35_v269.js | 13.3 Ko | Les couvertures reviennent automatiquement. | themes51, steps41 |
| 36_v270.js | 24.6 Ko | La flèche ↶ annule TOUT, depuis n'importe quelle page. | themes51, steps41, undo (remplace), redo (remplace), pushUndo (remplace), updUndoBtns (remplace), persistUndo (remplace), showUndo |
| 37_v271.js | 14.8 Ko | Laisser un espace (serre-livre) entre des livres d'une étagère. | themes51, steps41, openShelfMenu20 |
| 38_v272.js | 24.8 Ko | « À vérifier » simplifié et doublons côte à côte. | reviewReasons18, themes51, steps41, renderReviewQueue18 (remplace) |
| 39_v273.js | 6.4 Ko | Saisie manuelle de l'ISBN réparée. | addManual, themes51, steps41, openBarcode |
| 40_v274.js | 9.5 Ko | Plus de lenteurs ni de blocages d'écran. | themes51, steps41, externImgs (remplace), spineURL, applyPerf52 |
| 41_v275.js | 9.3 Ko | Les couvertures trouvées sur Internet sont enregistrées sur l'appareil. | themes51, steps41, sharedCovers (remplace) |
| 42_v276.js | 17.4 Ko | Sélectionner une série de livres pour la déplacer. | themes51, steps41, renderSelBar |
| 43_v277.js | 31.2 Ko | Rafale guidée + fusion des chevauchements. | themes51, steps41, burst (remplace) |
| 44_v278.js | 13.9 Ko | TOUS LES OUTILS DANS LE LIVRE 3D, FICHE PLUS CLAIRE | toolsHTML58 (remplace), themes51, openBook, steps41, openMenu60 |
| 45_v279.js | 36.4 Ko | CODES-BARRES EN PHOTO (1 OU PLUSIEURS) + RECHERCHE EN FOND | themes51, openBook, steps41, openRafale27 |
| 46_v280.js | 19.1 Ko | PRIX RÉEL, COUVERTURE ET TITRE COMPLET MIEUX TROUVÉS | themes51, openBook, coverFor, isbnLookup, finish79, applyTo79 |
| 47_v281.js | 7.6 Ko | MODÈLES GEMINI À JOUR, DOS DÉTOURÉ, ZOOM 800 % | themes51, fetchT |
| 48_v282.js | 7.6 Ko | ===================================================================== SCANIBOOK V2.82 1. Déplacer un livre : l | themes51, renderRoom, steps41, activeTheme, applyCam, renderThemeBar |
| 49_v283.js | 9.2 Ko | ===================================================================== SCANIBOOK V2.83 1. Écran d'ouverture ani | reviewReasons18, themes51, openBook, renderRoom, sameEdition18 (remplace), dupWhy72 (remplace) |
| 50_v284.js | 59.2 Ko | RECONNAISSANCE IA AUTOMATIQUE DES TRANCHES + MOTEUR BIBLIOGRAPHIQUE MONDIAL | themes51, openBook, isbnLookup, enrich, web80, geminiWeb80 |
| 51_v285.js | 17.5 Ko | CONSEILLER UN LIVRE À QUELQU'UN (SMS / E-MAIL) | themes51, openBook |
| 52_v286.js | 11.0 Ko | COUVERTURE INTROUVABLE : RECHERCHE SUR TOUT LE WEB | themes51, coverFor, webFill80, webOne80 |
| 54_v288.js | 2.7 Ko | « Vue d'ensemble » ne fait plus redémarrer l'application sur iPhone. | themes51, renderRoom |
| 55_v289.js | 11.8 Ko | « Enregistrer » ne ferme plus la fiche ouvrage. | closeDrawer, themes51, openBook, steps41, coverFor |
| 56_v290.js | 14.7 Ko | « COUVERTURE INCORRECTE ? » : NOUVELLE RECHERCHE + PROPOSITIONS | themes51, coverFor21 |
| 57_v291.js | 19.4 Ko | En sortant de n'importe quel outil, on revient à la fiche ouvrage. | openZoom55, themes51, openModal, renderRoom, steps41, msgHTML63, openScan |
| 58_v292.js | 23.6 Ko | « CONSEILLER » EN UN APPUI, AVEC UNE IMAGE 3D DU LIVRE | themes51, openBook, steps41, openReco85 |
| 59_v293.js | 14.5 Ko | REPHOTOGRAPHIER UNE ÉTAGÈRE : L'ORDRE DE LA PHOTO EST RESPECTÉ | themes51, steps41, addDetected, rows38, renderReview |
| 60_v294.js | 5.7 Ko | ===================================================================== SCANIBOOK V2.94 — Onglet Séries : les lo | renderSeries, themes51, steps41 |
| 61_v295.js | 10.2 Ko | « À vérifier » › « Sans couverture » : relancer la recherche en masse. | themes51, steps41, renderReviewQueue18 |
| 62_v296.js | 14.0 Ko | ===================================================================== SCANIBOOK V2.96 1. « À vérifier » › fich | themes51, openBook, steps41, openReviewBook18, locateBook20, locateMany72 |
| 63_v297.js | 11.6 Ko | PROFIL → PARAMÈTRES, RANGÉS PAR THÈMES | themes51, steps41 |
| 64_v298.js | 11.1 Ko | Vue d'ensemble sur iPhone : plus d'écran blanc ni de redémarrage (avec ou sans filtre). | themes51, renderRoom, spineURL, book3D |
| 65_v299.js | 12.2 Ko | LE RÉSUMÉ SUIT LA LANGUE DE L'APPLICATION | themes51, openBook |
| 66_v300.js | 24.3 Ko | LE DOS DES LIVRES (4e DE COUVERTURE) ENFIN AJOUTÉ | themes51, openBook, steps41 |
| 67_v301.js | 4.9 Ko | LE DOS SUIT LA COUVERTURE | themes51 |
| 68_v302.js | 5.2 Ko | ONGLET SÉRIES NETTOYÉ | themes51, steps41, seriesGroups |
| 69_v303.js | 1.6 Ko | TABLEAU DE BORD LISIBLE | themes51 |
| 70_v304.js | 6.0 Ko | MENU OUTILS (🔧) DE LA BARRE DU BAS : UN SEUL APPUI | themes51, fitDD (remplace) |
| 71_v305.js | 9.1 Ko | COUVERTURE INTROUVABLE : RETROUVER D'ABORD L'ISBN SUR LE WEB | themes51, desc86 (remplace), coverWeb86 |
| 72_v306.js | 6.1 Ko | EN-TÊTE QUI TIENT SUR TOUS LES ÉCRANS | themes51, bgPill (remplace) |
| 73_v307.js | 7.5 Ko | COUVERTURE INTROUVABLE : RECHERCHE D'ISBN PLUS TOLÉRANTE + DIAGNOSTIC | themes51, coverWeb86, match305 (remplace), id305 |
| 74_v308.js | 5.8 Ko | LE CATALOGUE MONTRE LA MÊME COUVERTURE QUE LA FICHE ET LA PIÈCE 3D | reviewReasons18, themes51, steps41 |
| 75_v309.js | 2.1 Ko | OUVERTURE PLUS RAPIDE, APPLICATION PLUS LÉGÈRE | themes51 |
| 76_v312.js | 7.6 Ko | FICHE PLUS SIMPLE, CONFIRMATIONS DANS L'APPLICATION | themes51 |
| 77_v313.js | 4.0 Ko | CHANGER L'ISBN D'UN LIVRE EN LE SCANNANT, DIMENSIONS DU LIVRE | themes51, steps41 |
| 78_v314.js | 9.5 Ko | LARGEUR DES MEUBLES | themes51, steps41 |
| 79_v315.js | 3.9 Ko | NOUVEAUX UNIVERS DE BIBLIOTHÈQUE | themes51 |
| 80_v319.js | 15.8 Ko | ISBN RETROUVÉS À LA BnF (SANS IA) : COUVERTURES ET DOS | themes51, coverFor, settingsHTML300 |
| 81_v321.js | 15.3 Ko | TRANCHE DESSINÉE + PHOTOS PROPOSÉES APRÈS UN AJOUT PAR ISBN | themes51, openBook, settingsHTML300 |
| 82_v322.js | 9.9 Ko | AJOUT PAR ISBN : TOUS LES CHAMPS REMPLIS | themes51, settingsHTML300 |
| 83_v323.js | 11.9 Ko | ===================================================================== SCANIBOOK V3.23 1. Genre = liste de choi | themes51 |
| 84_v324.js | 22.6 Ko | ===================================================================== SCANIBOOK V3.24 1. Genre et séries : cho | bindFiche20, themes51, openBook, settingsHTML300 |
| 85_v325.js | 15.2 Ko | Sécurité et conformité | themes51 |
| 86_v326.js | 3.1 Ko | Messages et accueil | themes51 |
| 87_v327.js | 20.6 Ko | FICHE LECTURE + « MES LECTURES » | themes51, openBook, steps41, setView, renderAll |
| 88_v328.js | 12.5 Ko | IA ÉCONOME | themes51 |
| 89_v329.js | 7.3 Ko | ===================================================================== SCANIBOOK V3.29 — NAVIGATION UNIFIÉE 1.  | themes51 |

Total : 215 surcouches sur 84 fonctions, dont 26 remplacements complets.
