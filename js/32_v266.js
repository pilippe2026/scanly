/* =====================================================================
   SCANIBOOK V2.66 – ZOOM PRÉCIS DANS « SÉPARER EN PLUSIEURS LIVRES »
   Pour placer finement une coupure : zoom proportionnel (jamais déformé) avec − / +,
   pincement à deux doigts ou Ctrl + molette ; glisser pour se déplacer dans l'image zoomée,
   toucher sans glisser pour placer / retirer une coupure. Après « Séparer » et en passant
   au livre précédent / suivant, l'outil revient à la taille initiale (splitZoom66 dans
   js/03_fiche.js). Ce fichier ajoute l'explication dans l'aide intégrée et la visite guidée.
   ===================================================================== */
'use strict';
if (typeof themes51 === 'function') {
  const themesBefore66 = themes51;
  themes51 = function () {
    const T = themesBefore66(), all = T.flatMap(t => t.topics || []);
    const tp = all.find(p => /separer couper plusieurs/.test(p.kw || ''));
    if (tp && tp.steps && !tp.steps.some(s => s.s66)) {
      tp.steps.push({s66: true, x: 'Pour viser juste, zoomez sur la tranche avec + / −, en pinçant à deux doigts ou avec Ctrl + molette : l’image grossit sans jamais être déformée. Faites glisser pour vous déplacer, touchez sans glisser pour placer une coupure. « Taille initiale » revient à la vue d’ensemble, et l’outil y revient tout seul après « Séparer » et en changeant de livre.',
        prep: () => fiche61('#bSplit', true), sel: ['#bSplit', '#drawer [data-sec="images"]', '#drawer']});
      tp.kw = (tp.kw || '') + ' zoom zoomer loupe agrandir precis pincer ligne coupure';
      tp.v = [...new Set([...(tp.v || []), '2.66'])];
    }
    return T;
  };
}
