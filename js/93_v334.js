/* =====================================================================
   SCANIBOOK V3.34 – Corrections issues de la critique de la V3.33
   1. Plus de carte « N livres n'ont pas de couverture » par-dessus une autre vue : la proposition
      vit dans « À vérifier » (js/35_v269.js offerHTML69, placée par place95 dans js/61_v295.js).
   2. Chiffres justes :
      - Mes lectures (js/87_v327.js) : les livres « Lu » sans date de fin sont signalés
        (« ne comptent dans aucune année ») avec « Les compter en AAAA » (↶ annule) ou « Voir toutes les années ».
      - Séries (js/02_piece.js) : un tome enregistré en texte (« 3 ») compte comme le tome 3 ;
        sans nombre de tomes parus, le compteur affiche « N tomes » (et non « 12/12 · total inconnu »),
        « complètes* » est expliqué.
   3. Fiche : « position ? » n'est plus affiché quand la position est inconnue (js/03_fiche.js).
   4. Pastille ↶ (js/36_v270.js) : dit ce qu'elle annule (« « Germinal » », « 3 livres », « meuble « Salon » »)
      au lieu de « Modification » ; ne couvre plus couvertures, tomes, barre 3D ni propositions
      (15 points testés au lieu de 5) ; ne se cache plus elle-même la barre ↶ ↷ de la pièce 3D.
   ===================================================================== */

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') sujet51('order', {k334: true, v: ['3.34'], t: 'Chiffres justes et messages à leur place', s: 'Lectures sans date, séries, proposition de couvertures, flèche ↶',
  kw: 'lu sans date lecture objectif bilan annee serie complete tomes total inconnu couverture manquante proposition annuler fleche pastille',
  steps: [
    {x: 'Dans « Mes lectures », un livre marqué « Lu » sans date de fin ne compte dans aucune année. Un message l’indique : « Les compter en 2026 » leur donne une date dans l’année affichée (↶ annule), « Voir toutes les années » les montre tous.', prep: async () => { if (typeof view51 === 'function') await view51('reads'); }, sel: ['#v-reads .nd334', '#v-reads']},
    {x: 'Dans « Séries », sans le nombre de tomes parus, le compteur affiche simplement le nombre de tomes possédés. « Vérifier le nombre de tomes parus » complète l’information.', prep: async () => { if (typeof view51 === 'function') await view51('series'); }, sel: ['#v-series .pc', '#srAI', '#v-series']},
    {x: 'La proposition « N livres n’ont pas de couverture » ne s’affiche plus par-dessus l’écran : elle se trouve dans « À vérifier », en haut de la liste.', prep: async () => { if (typeof view51 === 'function') await view51('review'); }, sel: ['#offer69', '#v-review .rv72-chips', '#v-review']},
    {x: 'La pastille « ↶ Annuler : … » nomme ce qu’elle annule (le titre du livre, « 3 livres », le meuble…) et se décale pour ne jamais cacher un bouton, une couverture ou un tome.'}]});
