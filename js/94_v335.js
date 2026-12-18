/* =====================================================================
   SCANIBOOK V3.35 – Suite de la critique de la V3.33 (démarrage et clé Gemini inchangés, choix de l'utilisateur)
   1. « À vérifier » (js/38_v272.js) : la puce « À traiter » (ex-« Tout ») et le compteur ne comptent plus
      les livres dont la seule raison est l'absence de couverture ; ils restent sous « Sans couverture »
      (rappel .cv335 sous les puces). Menu « Plus » (js/89_v329.js) : « N livres : doublons, non reconnus,
      incertains · M sans couverture ».
   2. iPhone / iPad : le bouton ✦ de l'en-tête porte le libellé « IA » (.s335, masqué sous 360 px).
   3. Liste en tableau (PC, iPad) : les colonnes Série, Genre, Éditeur, Année et Prix vides pour tous les
      livres affichés sont masquées (#tlist.h335-N, js/02_piece.js renderList).
   ===================================================================== */
if (typeof sujet51 === 'function') sujet51('order', {k335: true, v: ['3.35'], t: 'À vérifier : l’urgent d’abord', s: 'Couvertures à part, libellé IA, colonnes vides masquées',
  kw: 'a verifier urgent traiter couverture manquante doublon incertain non reconnu ia assistant etincelle liste colonnes vides',
  steps: [
    {x: 'Dans « À vérifier », la puce « À traiter » ne montre que ce qui demande votre attention : doublons, livres non reconnus, tranches incertaines. Les livres à qui il manque seulement la couverture sont sous la puce « Sans couverture ».', prep: async () => { if (typeof view51 === 'function') await view51('review'); }, sel: ['#v-review .rv72-chips', '#v-review']},
    {x: 'Sur iPhone et iPad, le bouton ✦ « IA » en haut ouvre l’assistant : recommandations, tomes manquants, où se trouve un livre…', sel: '#hAI'},
    {x: 'Dans la Liste (tableau), les colonnes que vous n’avez remplies pour aucun livre affiché (Série, Genre, Éditeur, Année, Prix) sont masquées ; elles reviennent dès qu’un livre en a une.', prep: async () => { if (typeof view51 === 'function') await view51('list'); }, sel: ['#tlist', '#v-list']}]});
