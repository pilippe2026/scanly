/* =====================================================================
   LibraID V4.26 – L'APPLICATION S'APPELLE LibraID
   Nom affiché seulement (avant : ScaniBook, SCANLY). Inchangés, pour ne perdre aucun livre : clés scanly_*, bases IndexedDB
   (scanly, SCANLY_*, SCANIBOOK_Thumbs98), app:'SCANLY' des sauvegardes, en-têtes x-scanibook-*, js/scanibook.js, adresse, dépôts.
   Ici : seulement l'aide.
   ===================================================================== */
'use strict';
if (typeof sujet51 === 'function') sujet51('look', {k426: true, v: ['4.26'], t: 'L’application s’appelle LibraID', s: 'Nouveau nom, mêmes livres',
  kw: 'nom libraid scanibook scanly renommer icone ecran accueil ancienne sauvegarde identite',
  steps: [
    {x: 'ScaniBook devient LibraID : chaque livre a sa carte d’identité, la fiche. Vos livres, vos réglages et l’adresse de l’application ne changent pas.', prep: () => { if (typeof setView === 'function') setView('lib'); }, sel: ['header .brand']},
    {x: 'Sur l’écran d’accueil, l’icône peut garder l’ancien nom. Ne la supprimez pas pour la renommer : sur iPhone et iPad, cela efface les livres gardés dans l’application.'},
    {x: 'Vos anciennes sauvegardes s’ouvrent comme avant. Les nouvelles portent le nom « libraid_sauvegarde ».'}]});
