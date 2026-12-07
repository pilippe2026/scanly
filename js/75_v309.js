/* =====================================================================
   SCANIBOOK V3.09 – OUVERTURE PLUS RAPIDE, APPLICATION PLUS LÉGÈRE
   Suite de l'analyse de fond du 7 déc. 2026 (chantier 1 « gains rapides ») :
   1. sw.js « cache d'abord » : le code est servi tout de suite depuis l'appareil (avant : 83 requêtes
      réseau à chaque ouverture, jusqu'à 3 s d'attente en 4G faible). Images et lecteur de codes-barres
      dans un cache permanent qui n'est plus retéléchargé à chaque version.
   2. i18n_extra.js (460 Ko) chargé seulement hors français (index.html + i18n.js loadExtra).
   3. Fonds d'univers en WebP (2,1 Mo -> 1,2 Mo), mis en cache seulement quand ils servent.
   4. Onglet « Ajouter » aligné, liens dorés lisibles sur fond clair (scanly.css).
   5. Dépôt rangé : les NOUVEAUTES_V*.txt sont dans le dossier nouveautes/.
   Ce fichier n'ajoute que l'aide intégrée.
   ===================================================================== */
'use strict';
if (typeof themes51 === 'function') {
  const themesBefore309 = themes51;
  themes51 = function () {
    const T = themesBefore309.apply(this, arguments);
    if (!T.flatMap(t => t.topics || []).some(p => p.k309)) {
      const th = T.find(t => t.k === 'set') || T[T.length - 1];
      th.topics.push({k309: true, v: ['3.09'], t: 'Ouverture rapide, même hors ligne', s: 'L’application démarre depuis votre appareil',
        kw: 'rapide lent ouverture demarrage hors ligne reseau 4g leger poids mise a jour cache version',
        steps: [
          {x: 'SCANIBOOK s’ouvre directement depuis votre appareil, sans attendre Internet : l’ouverture est plus rapide, surtout en 4G faible ou sans réseau.'},
          {x: 'Quand une nouvelle version est publiée, elle se télécharge en arrière-plan ; l’application se recharge d’elle-même au retour (ou vous propose de la rouvrir si une fiche est ouverte).'},
          {x: 'Les images des univers ne sont téléchargées qu’une fois, quand vous les utilisez. Votre version est indiquée en haut des Paramètres.',
            prep: async () => { if (typeof settings51 === 'function') await settings51('#pLanguage'); }, sel: ['#pLanguage']}]});
    }
    return T;
  };
}
