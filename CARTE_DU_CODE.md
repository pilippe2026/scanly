# Carte du code LibraID

Générée par `node outils/carte_du_code.js` (104 fichiers js/, 1895.4 Ko). À régénérer à chaque version. Une « surcouche » est un fichier plus récent qui redéfinit une fonction d’un autre fichier : « enveloppe » = elle appelle l’ancienne version, « REMPLACE » = l’ancienne n’est plus utilisée.

## Fonctions les plus modifiées

Pour changer l’une d’elles, lire TOUTES ses couches dans l’ordre.

| Fonction | Déclarée dans | Couches (ordre de chargement) |
|---|---|---|
| `renderRoom` | 02_piece.js | 34_v268.js:18 → 48_v282.js:28 → 49_v283.js:30 → 54_v288.js:28 → 57_v291.js:180 → 64_v298.js:96 |
| `reviewReasons18` | 03_fiche.js | 20_v252.js:107 (REMPLACE) → 38_v272.js:44 → 49_v283.js:60 → 74_v308.js:37 |
| `openZoom55` | 22_v255.js | 23_v256.js:54 (REMPLACE) → 24_v258.js:37 → 29_v263.js:95 → 57_v291.js:120 |
| `coverFor` | 01_base.js | 46_v280.js:56 → 52_v286.js:103 → 55_v289.js:105 → 80_v319.js:139 |
| `settingsHTML300` | 66_v300.js | 80_v319.js:186 → 81_v321.js:160 → 82_v322.js:107 → 84_v324.js:181 |
| `openModal` | 04_scan.js | 29_v263.js:50 → 33_v267.js:11 → 57_v291.js:36 |
| `addManual` | 03_fiche.js | 09_v227.js:107 → 39_v273.js:40 |
| `bindFiche20` | 08_tactile_et_v2.js | 09_v227.js:219 → 84_v324.js:219 |
| `renderSeries` | 02_piece.js | 09_v227.js:351 → 60_v294.js:47 |
| `closeDrawer` | 03_fiche.js | 15_v243.js:19 → 55_v289.js:21 |
| `room56` | 23_v256.js | 24_v258.js:31 (REMPLACE) → 29_v263.js:93 |
| `toolsHTML58` | 24_v258.js | 26_v260.js:32 (REMPLACE) → 44_v278.js:33 (REMPLACE) |
| `renderReviewQueue18` | 03_fiche.js | 38_v272.js:120 (REMPLACE) → 61_v295.js:115 |
| `isbnLookup` | 06_demarrage.js | 46_v280.js:66 → 50_v284.js:341 |
| `coverWeb86` | 52_v286.js | 71_v305.js:84 → 73_v307.js:86 |

## Crochets (socle V3.30)

L’aide, la visite guidée et la fiche ne se modifient plus par surcouche : chaque version s’enregistre avec `aide51(fn)` / `sujet51(thème, sujet)` (js/19_v251.js), `visite41(fn)` (js/14_v241.js), `ficheAvant(fn)` / `ficheApres(fn)` (js/03_fiche.js). 74 compléments d’aide, 32 de visite guidée, 26 crochets de fiche.

## Fichiers

| Fichier | Taille | Sujet | Surcouches posées |
|---|---|---|---|
| 00_ancien.js | 1.4 Ko | V2.52 (fichier depuis la V3.25) : appareil trop ancien -> message clair au lieu d'un écran vide (écrit en anci | – |
| 00_exemple.js | 4.1 Ko | V4.47 : bibliothèque d'exemple, étanche. Chargé AVANT tout le reste (index.html), sans rien qui dépende de l'a | – |
| 00_langue.js | 0.2 Ko | V3.09 (fichier depuis la V3.25) : traductions supplémentaires seulement hors français | – |
| 00_moderne.js | 0.3 Ko | V3.25 : test de syntaxe moderne (?. et ??). Un navigateur trop ancien ne sait pas lire ce fichier : SCANLY_MOD | – |
| 00_splash.js | 1.5 Ko | V3.77 : « Tout effacer de cet appareil » (js/122_v377.js) pose la marque scanly_effacer377 puis recharge la pa | – |
| 01_base.js | 106.8 Ko | SCANIBOOK – 01_base.js : Configuration, utilitaires, stockage IndexedDB, IA Gemini, images, reconnaissance, en | – |
| 01_ia.js | 43.4 Ko | IA ÉCONOME : UN SEUL POINT D'ENTRÉE POUR TOUTE L'IA | – |
| 02_piece.js | 107.4 Ko | SCANIBOOK – 02_piece.js : Rendu, univers, caméra, meubles, livres 3D, pièce, sélection, glisser-déposer, range | – |
| 03_fiche.js | 147.3 Ko | SCANIBOOK – 03_fiche.js : Fiche livre, reprise sur la photo d'origine, ajout d'un livre. Les fichiers js/ sont | modalExtraCleanup (remplace) |
| 04_scan.js | 54.7 Ko | SCANIBOOK – 04_scan.js : Scanner, historique des imports, voix, assistant IA. Les fichiers js/ sont chargés da | – |
| 05_parametres.js | 28.9 Ko | SCANIBOOK – 05_parametres.js : Sauvegarde, paramètres, stockage protégé, conversion des images. Les fichiers j | – |
| 06_demarrage.js | 116.2 Ko | SCANIBOOK – 06_demarrage.js : Boutons, raccourcis, démarrage, code-barres, corbeille, détourage, étagères, rec | parseJSON, recognize (remplace) |
| 07_synchro.js | 34.3 Ko | SCANLY – 07_synchro.js : Synchronisation GitHub entre appareils. Les fichiers js/ sont chargés dans l'ordre pa | – |
| 08_tactile_et_v2.js | 50.7 Ko | SCANIBOOK – 08_tactile_et_v2.js : Tactile iPhone/iPad, ajouts V2.20 et suivants (types, réglage fin, étagères) | – |
| 09_v227.js | 48.5 Ko | SCANIBOOK – 09_v227.js : nouveautés V2.27. 1. Scan d'ISBN en rafale 5. Étiquettes libres et listes personnel | addManual, bindFiche20, passF, filterCount19, openFilters19, renderDash, renderWishlist18, renderSeries, openSettings |
| 10_v229.js | 12.3 Ko | design | – |
| 11_v233.js | 21.1 Ko | IMPORT D'UNE LISTE DE LIVRES | – |
| 12_v234.js | 22.5 Ko | METTRE À JOUR UNE ÉTAGÈRE PAR PHOTO | – |
| 13_v236.js | 10.6 Ko | REDRESSEMENT AUTOMATIQUE DES PHOTOS | – |
| 14_v241.js | 18.5 Ko | DIDACTICIEL INTÉGRÉ | – |
| 15_v243.js | 1.9 Ko |  | openAI, closeDrawer, applyView |
| 16_v246.js | 1.1 Ko | VERSION VISIBLE PARTOUT | – |
| 17_v249.js | 15.5 Ko | « IDENTIFIER AVEC L'IA » FIABLE SUR UNE TRANCHE FINE | – |
| 18_v250.js | 9.1 Ko | TRANCHES PLUS NETTES + LIVRE QUI SORT DE LA BIBLIOTHÈQUE | – |
| 19_v251.js | 30.0 Ko | BIBLIOTHÈQUE D'AIDE PAR THÈME | – |
| 20_v252.js | 16.0 Ko | FLUIDITÉ ET COMPATIBILITÉ (iPhone, iPad, anciens iOS) | reviewFingerprint18 (remplace), reviewReasons18 (remplace) |
| 21_v253.js | 5.9 Ko | FICHE OUVRAGE PLUS HAUTE SUR IPHONE | – |
| 22_v255.js | 4.7 Ko | ZOOM SUR LE LIVRE DANS LA FICHE OUVRAGE | – |
| 23_v256.js | 6.7 Ko | ZOOM DU LIVRE EN 3D | openZoom55 (remplace), fitZoom55 (remplace) |
| 24_v258.js | 3.5 Ko | OUTILS DE TRANCHE ET DE COUVERTURE DANS LA VUE 3D | openZoom55, room56 (remplace) |
| 25_v259.js | 5.2 Ko | redressement livre par livre (« Redresser » de la fiche, | autoQuad |
| 26_v260.js | 6.0 Ko | DEUX BOUTONS « TRANCHE » ET « COUVERTURE » SOUS LE LIVRE 3D | toolsHTML58 (remplace) |
| 27_v261.js | 15.6 Ko | L'AIDE SUIT CHAQUE VERSION | – |
| 28_v262.js | 6.3 Ko | TOUS LES OUTILS DE TRANCHE ET DE COUVERTURE DANS LE LIVRE 3D | ids60 (remplace) |
| 29_v263.js | 11.5 Ko | TOUT SE FAIT DANS LE LIVRE 3D, DE FAÇON UNIFORME | openZoom55, room56, closeZoom55, openModal |
| 30_v264.js | 8.9 Ko | LE LIVRE 3D RESPECTE LES PROPORTIONS DES PHOTOS | viewer3D (remplace), initViewer |
| 31_v265.js | 1.6 Ko | « SÉPARER EN PLUSIEURS LIVRES » N'ÉTIRE PLUS LA TRANCHE | – |
| 32_v266.js | 1.6 Ko | ZOOM PRÉCIS DANS « SÉPARER EN PLUSIEURS LIVRES » | – |
| 33_v267.js | 4.7 Ko | « Ajuster le détourage » (et recadrage de couverture) tient dans l'écran. | openModal |
| 34_v268.js | 4.0 Ko | Une ambiance par meuble, enregistrée automatiquement. | renderRoom |
| 35_v269.js | 12.7 Ko | Les couvertures reviennent automatiquement. | – |
| 36_v270.js | 29.6 Ko | La flèche ↶ annule TOUT, depuis n'importe quelle page. | undo (remplace), redo (remplace), pushUndo (remplace), updUndoBtns (remplace), persistUndo (remplace), showUndo |
| 37_v271.js | 14.7 Ko | Laisser un espace (serre-livre) entre des livres d'une étagère. | openShelfMenu20 |
| 38_v272.js | 26.9 Ko | « À vérifier » simplifié et doublons côte à côte. | reviewReasons18, renderReviewQueue18 (remplace) |
| 39_v273.js | 6.3 Ko | Saisie manuelle de l'ISBN réparée. | addManual, openBarcode |
| 40_v274.js | 6.8 Ko | Plus de lenteurs ni de blocages d'écran. | applyPerf52 |
| 41_v275.js | 10.5 Ko | Les couvertures trouvées sur Internet sont enregistrées sur l'appareil. | sharedCovers (remplace) |
| 42_v276.js | 17.4 Ko | Sélectionner une série de livres pour la déplacer. | renderSelBar |
| 43_v277.js | 31.2 Ko | Rafale guidée + fusion des chevauchements. | burst (remplace) |
| 44_v278.js | 13.3 Ko | TOUS LES OUTILS DANS LE LIVRE 3D, FICHE PLUS CLAIRE | toolsHTML58 (remplace), openMenu60 |
| 45_v279.js | 36.3 Ko | CODES-BARRES EN PHOTO (1 OU PLUSIEURS) + RECHERCHE EN FOND | openRafale27 |
| 46_v280.js | 20.1 Ko | PRIX RÉEL, COUVERTURE ET TITRE COMPLET MIEUX TROUVÉS | coverFor, isbnLookup, finish79, applyTo79 |
| 47_v281.js | 8.3 Ko | MODÈLES GEMINI À JOUR, DOS DÉTOURÉ, ZOOM 800 % | fetchT |
| 48_v282.js | 7.5 Ko | ===================================================================== SCANIBOOK V2.82 1. Déplacer un livre : l | renderRoom, activeTheme, applyCam, renderThemeBar |
| 49_v283.js | 9.8 Ko | ===================================================================== SCANIBOOK V2.83 1. Écran d'ouverture ani | reviewReasons18, renderRoom, sameEdition18 (remplace), dupWhy72 (remplace) |
| 50_v284.js | 64.9 Ko | RECONNAISSANCE IA AUTOMATIQUE DES TRANCHES + MOTEUR BIBLIOGRAPHIQUE MONDIAL | isbnLookup, enrich, web80, geminiWeb80 |
| 51_v285.js | 16.9 Ko | CONSEILLER UN LIVRE À QUELQU'UN (SMS / E-MAIL) | – |
| 52_v286.js | 11.5 Ko | COUVERTURE INTROUVABLE : RECHERCHE SUR TOUT LE WEB | coverFor, webFill80, webOne80 |
| 54_v288.js | 2.6 Ko | « Vue d'ensemble » ne fait plus redémarrer l'application sur iPhone. | renderRoom |
| 55_v289.js | 11.6 Ko | « Enregistrer » ne ferme plus la fiche ouvrage. | closeDrawer, coverFor |
| 56_v290.js | 15.6 Ko | « COUVERTURE INCORRECTE ? » : NOUVELLE RECHERCHE + PROPOSITIONS | coverFor21 |
| 57_v291.js | 19.4 Ko | En sortant de n'importe quel outil, on revient à la fiche ouvrage. | openZoom55, openModal, renderRoom, msgHTML63, openScan |
| 58_v292.js | 23.4 Ko | « CONSEILLER » EN UN APPUI, AVEC UNE IMAGE 3D DU LIVRE | openReco85 |
| 59_v293.js | 14.5 Ko | REPHOTOGRAPHIER UNE ÉTAGÈRE : L'ORDRE DE LA PHOTO EST RESPECTÉ | addDetected, rows38, renderReview |
| 60_v294.js | 5.6 Ko | ===================================================================== SCANIBOOK V2.94 — Onglet Séries : les lo | renderSeries |
| 61_v295.js | 10.7 Ko | « À vérifier » › « Sans couverture » : relancer la recherche en masse. | renderReviewQueue18 |
| 62_v296.js | 14.7 Ko | ===================================================================== SCANIBOOK V2.96 1. « À vérifier » › fich | openReviewBook18, locateBook20, locateMany72 |
| 63_v297.js | 17.4 Ko | PROFIL → PARAMÈTRES, RANGÉS PAR THÈMES | – |
| 64_v298.js | 12.6 Ko | Vue d'ensemble sur iPhone : plus d'écran blanc ni de redémarrage (avec ou sans filtre). | renderRoom, spineURL, book3D |
| 65_v299.js | 13.0 Ko | LE RÉSUMÉ SUIT LA LANGUE DE L'APPLICATION | – |
| 66_v300.js | 24.8 Ko | LE DOS DES LIVRES (4e DE COUVERTURE) ENFIN AJOUTÉ | – |
| 67_v301.js | 5.0 Ko | LE DOS SUIT LA COUVERTURE | – |
| 68_v302.js | 5.7 Ko | ONGLET SÉRIES NETTOYÉ | seriesGroups |
| 69_v303.js | 1.5 Ko | TABLEAU DE BORD LISIBLE | – |
| 70_v304.js | 2.8 Ko | MENU OUTILS (🔧) DE LA BARRE DU BAS : UN SEUL APPUI | fitDD (remplace) |
| 71_v305.js | 9.4 Ko | COUVERTURE INTROUVABLE : RETROUVER D'ABORD L'ISBN SUR LE WEB | desc86 (remplace), coverWeb86 |
| 72_v306.js | 6.0 Ko | EN-TÊTE QUI TIENT SUR TOUS LES ÉCRANS | bgPill (remplace) |
| 73_v307.js | 7.9 Ko | COUVERTURE INTROUVABLE : RECHERCHE D'ISBN PLUS TOLÉRANTE + DIAGNOSTIC | coverWeb86, match305 (remplace), id305 |
| 74_v308.js | 5.8 Ko | LE CATALOGUE MONTRE LA MÊME COUVERTURE QUE LA FICHE ET LA PIÈCE 3D | reviewReasons18 |
| 75_v309.js | 2.1 Ko | OUVERTURE PLUS RAPIDE, APPLICATION PLUS LÉGÈRE | – |
| 76_v312.js | 7.5 Ko | FICHE PLUS SIMPLE, CONFIRMATIONS DANS L'APPLICATION | – |
| 77_v313.js | 3.8 Ko | CHANGER L'ISBN D'UN LIVRE EN LE SCANNANT, DIMENSIONS DU LIVRE | – |
| 78_v314.js | 9.4 Ko | LARGEUR DES MEUBLES | – |
| 79_v315.js | 3.8 Ko | NOUVEAUX UNIVERS DE BIBLIOTHÈQUE | – |
| 80_v319.js | 18.3 Ko | ISBN RETROUVÉS À LA BnF (SANS IA) : COUVERTURES ET DOS | coverFor, settingsHTML300 |
| 81_v321.js | 15.9 Ko | TRANCHE DESSINÉE + PHOTOS PROPOSÉES APRÈS UN AJOUT PAR ISBN | settingsHTML300 |
| 82_v322.js | 9.9 Ko | AJOUT PAR ISBN : TOUS LES CHAMPS REMPLIS | settingsHTML300 |
| 83_v323.js | 12.1 Ko | ===================================================================== SCANIBOOK V3.23 1. Genre = liste de choi | – |
| 84_v324.js | 23.4 Ko | ===================================================================== SCANIBOOK V3.24 1. Genre et séries : cho | bindFiche20, settingsHTML300 |
| 85_v325.js | 26.4 Ko | Sécurité et conformité | – |
| 86_v326.js | 3.2 Ko | Messages et accueil | – |
| 87_v327.js | 23.0 Ko | FICHE LECTURE + « MES LECTURES » | setView, renderAll |
| 88_v328.js | 12.9 Ko | IA ÉCONOME | – |
| 89_v329.js | 8.4 Ko | ===================================================================== SCANIBOOK V3.29 — NAVIGATION UNIFIÉE 1.  | – |
| 90_v331.js | 6.2 Ko | ===================================================================== SCANIBOOK V3.31 — LISTES DE CHOIX PAR OR | – |
| 91_v332.js | 9.9 Ko | ===================================================================== SCANIBOOK V3.32 — RECHERCHES VISIBLES, E | – |
| 92_v333.js | 4.8 Ko | Nom du meuble, flèche ↶ et filtres | – |
| 93_v334.js | 2.8 Ko | Corrections issues de la critique de la V3.33 | – |
| 94_v335.js | 2.0 Ko | Suite de la critique de la V3.33 (démarrage et clé Gemini inchangés, choix de l'utilisateur) | – |
| 95_v336.js | 7.8 Ko | « Lisible par tous » (critique par âges de la V3.35, version 1) | – |
| 96_v337.js | 19.4 Ko | MODE SIMPLE ET MODE ENFANT (code parent) | – |
| 97_v338.js | 23.8 Ko | CARNET DU LECTEUR | – |
| 98_v339.js | 41.8 Ko | FAMILLE (profils lecteurs) | – |
| 99_v340.js | 31.6 Ko | ADOS ET PARTAGE | – |

Total : 108 surcouches sur 80 fonctions, dont 25 remplacements complets.
