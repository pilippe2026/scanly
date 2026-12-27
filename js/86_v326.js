/* =====================================================================
   SCANIBOOK V3.26 – Messages et accueil
   1. Un seul gestionnaire de messages (MSG326, js/01_base.js) : les astuces, rappels et propositions
      (« N livres n'ont pas de couverture », sauvegarde, prêts en retard, nouveaux tomes, zoom, installation)
      attendent un écran libre : jamais sur une fiche ouverte, une fenêtre, l'aide, le zoom 3D, ni pendant
      la saisie au clavier ; un seul à la fois. La carte des couvertures se cache si une fiche s'ouvre.
   2. Premier lancement : l'accueil est seul à l'écran (barres Meuble / Ambiance / outils masquées tant
      que la bibliothèque est vide), en liste compacte sur iPhone (les 3 choix visibles), rappel de la clé
      Gemini DANS l'accueil ; l'astuce « installer sur l'écran d'accueil » arrive après le premier livre.
   3. Fiche : étoiles vides en contour (☆) + « Pas encore noté ».
   4. Pièce : « Meuble : Salon » et « Ambiance : Salon » (les deux boutons ne se confondent plus).
   5. Vouvoiement partout dans l'interface (accueil, astuces, fenêtres, assistant IA, rafale guidée…).
   6. Tableau de bord : tuiles régulières (grille), « valeur estimée » masquée tant qu'aucun prix n'est connu.
   7. Écrans tactiles : ↶ ↷, zoom −/＋, ✕ et flèches de la fiche, micro : au moins 44 px.
   CSS : fin de scanly.css (section V3.26).
   ===================================================================== */
'use strict';

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const st = T.find(t => t.k === 'start') || T[0];
    if (!all.some(p => p.k326)) st.topics.push({k326: true, v: ['3.26', '4.43'], t: 'Accueil, messages et astuces', s: 'Un message à la fois, jamais sur une fiche',
      kw: 'message astuce rappel notification accueil premier lancement couverture manquante installer meuble ambiance',
      steps: [
        {x: 'Bibliothèque vide : l’accueil propose les trois façons d’ajouter vos livres (photo, import, saisie). Les barres « Meuble » et « Ambiance » apparaissent dès le premier livre.', room: true, sel: ['#caseBar', '#viewport']},
        {x: '« Meuble : … » choisit le meuble affiché (ou la vue d’ensemble) ; « Ambiance : … » choisit le décor de ce meuble.', room: true, sel: ['#caseBar', '#themeBar']},
        {x: 'Les astuces et propositions (couvertures manquantes, sauvegarde, prêts en retard, installation sur l’écran d’accueil…) attendent que vous ayez fini : jamais pendant une saisie, ni sur une fiche ou une fenêtre ouverte, et une seule à la fois.', room: true, sel: ['#viewport']},
        {x: '« Gardez une copie de vos livres » : touchez « Enregistrer » pour créer une sauvegarde. Ce rappel s’affiche une fois par jour au plus, et jamais en mode enfant.', room: true, sel: ['#viewport']}]});
    const n = all.find(p => /Statut de lecture et note/.test(p.t || ''));
    if (n && !n.k326) { n.k326 = true; n.v = [...new Set([...(n.v || []), '3.26'])];
      n.steps.push({x: 'Étoiles vides (☆) et « Pas encore noté » : le livre n’a pas encore de note. Touchez une étoile pour noter ; touchez à nouveau la même pour retirer la note.', prep: () => fiche51('#bStars'), sel: ['#bStars', '#drawer']}); }
    return T;
  });
}
