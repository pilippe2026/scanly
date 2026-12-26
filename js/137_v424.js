/* =====================================================================
   SCANIBOOK V4.24 – PREMIÈRE IMPRESSION
   Un seul nom (LibraID depuis la V4.26), un seul slogan (« Chaque livre a une identité. »), aperçu du lien partagé (index.html),
   dessins au trait à la place des emojis (PATHS et I424 dans 01_base.js), genre masqué s'il répète le type (genre424),
   vignettes, onglets et étoiles (fin de scanly.css). Ici : seulement l'aide.
   ===================================================================== */
'use strict';
if (typeof sujet51 === 'function') sujet51('look', {k424: true, v: ['4.24'], t: 'Icônes, onglets et partage du lien', s: 'Ce qui change à l’écran',
  kw: 'icone emoji dessin dore onglet bas taille etoile contraste vignette titre coupe lien partager apercu message slogan nom scanibook',
  steps: [
    {x: 'Les onglets du bas sont écrits plus grand. « Prêts » ouvre toujours vos prêts et vos emprunts en médiathèque.', prep: () => { if (typeof setView === 'function') setView('lib'); }, sel: ['#tabs29', '#viewSeg']},
    {x: 'Dans la Liste, le titre des couvertures dessinées n’est plus coupé, et le genre ne s’affiche plus quand il répète le type.', prep: async () => { if (typeof setView === 'function') setView('list'); await new Promise(r => setTimeout(r, 300)); }, sel: ['#tlist', '#v-list']},
    {x: 'Envoyez l’adresse de LibraID à un proche : son message montre une image et une phrase de présentation, jamais vos livres.'}]});
