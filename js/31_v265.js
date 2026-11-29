/* =====================================================================
   SCANIBOOK V2.65 – « SÉPARER EN PLUSIEURS LIVRES » N'ÉTIRE PLUS LA TRANCHE
   Avant, l'image de l'outil avait une largeur minimale de 260 px et était étirée
   (object-fit:fill) : après une séparation, chaque morceau (plus étroit) apparaissait
   grossi et déformé, et les livres précédents / suivants aussi.
   Maintenant l'image garde le ratio réel de la photo (fitSplit65 dans js/03_fiche.js) :
   la tranche s'affiche comme dans le livre 3D (V2.64) et les autres outils.
   Les images des nouveaux livres étaient déjà découpées au pixel près, sans étirement.
   Ce fichier ajoute l'explication dans l'aide intégrée et la visite guidée.
   ===================================================================== */
'use strict';
if (typeof themes51 === 'function') {
  const themesBefore65 = themes51;
  themes51 = function () {
    const T = themesBefore65(), all = T.flatMap(t => t.topics || []);
    const tp = all.find(p => /separer couper plusieurs/.test(p.kw || ''));
    if (tp && tp.steps && !tp.steps.some(s => s.s65)) {
      tp.steps.push({s65: true, x: 'La tranche garde ses vraies proportions dans l’outil : après « Séparer », chaque livre obtenu s’affiche à sa largeur réelle, sans être grossi ni déformé, y compris en passant au livre précédent ou suivant (‹ ›). Le bouton « Annuler » du message annule la séparation.',
        prep: () => fiche61('#bSplit', true), sel: ['#bSplit', '#drawer [data-sec="images"]', '#drawer']});
      tp.kw = (tp.kw || '') + ' deforme etire grossi elargi ratio proportions';
      tp.v = [...new Set([...(tp.v || []), '2.65'])];
    }
    return T;
  };
}
