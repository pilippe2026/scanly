/* =====================================================================
   SCANIBOOK V3.03 – TABLEAU DE BORD LISIBLE
   Avant : dans les graphiques du Tableau de bord (Genres, Époque, Valeur par
   type, Auteurs…), les noms des lignes étaient écrits en bleu nuit fixe :
   en mode sombre, bleu nuit sur bleu nuit = illisibles. Idem pour le total
   du camembert, les barres « Livres lus par année » et les textes rouges.
   Maintenant les couleurs suivent le mode clair / sombre (scanly.css, bloc
   V3.03 ; classes bl303 / bv303 / dt303 / bn303 posées par barsSVG et
   donutSVG dans 02_piece.js). Contraste vérifié ≥ 4,5:1 (test_v303.js).
   Ce fichier ne fait que compléter l'aide « ? ».
   ===================================================================== */
'use strict';
if (typeof themes51 === 'function') {
  const themesBefore303 = themes51;
  themes51 = function () {
    const T = themesBefore303.apply(this, arguments);
    const p = T.flatMap(t => t.topics || []).find(x => /^Tableau de bord/.test(x.t || ''));
    if (p && !p.k303) {
      p.k303 = true; p.v = [...new Set([...(p.v || []), '3.03'])]; p.kw = (p.kw || '') + ' graphique lisible sombre auteur genre epoque';
      p.steps = (p.steps || []).concat({s303: true, x: 'Les graphiques (genres, époques, valeur par type, auteurs les plus présents) se lisent aussi bien en mode clair qu’en mode sombre : le nom de chaque ligne est à gauche de sa barre, le nombre à droite.',
        prep: async () => { if (typeof view51 === 'function') await view51('dash'); }, sel: ['#v-dash .dcard svg', '#v-dash']});
    }
    return T;
  };
}
