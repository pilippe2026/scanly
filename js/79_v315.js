/* =====================================================================
   SCANIBOOK V3.15 – NOUVEAUX UNIVERS DE BIBLIOTHÈQUE
   1. 15 univers ajoutés à THEMES (js/01_base.js), rangés en catégories THEME_CATS / themeGroups() :
      élégants et raffinés, naturels et chaleureux, imaginaires et immersifs, saisonniers, et les univers d'origine.
      Fonds : assets/univers/u315_<clé>.webp (1536×1024, ~120 Ko), vignettes t315_<clé>.webp (~8 Ko).
      Un fond n'est téléchargé que s'il est affiché (--roomImg) ; les vignettes ont loading="lazy".
   2. Sélecteur d'univers de la pièce (renderThemeBar, js/02_piece.js) : catégories + vignettes, menu défilant
      sur téléphone. Paramètres › Univers général : mêmes catégories ; liste des meubles : <optgroup>.
   3. Le Cabinet des Mystères (clé « magie », inchangée pour les données) devient une bibliothèque enchantée :
      nouveau fond (livres volants, bougies, vitraux bleus, grimoire lumineux), quelques livres ouverts qui
      flottent (applyTheme, .fbook315, coupés en mode économie comme les bougies) et lumières bleu-violet.
   V3.16 : sur téléphone, le menu devient un panneau (titre, ✕, raccourcis de catégorie, grille 4 colonnes)
      calé entre la pièce et la barre d'onglets ; le fond est décodé avant d'être affiché et, si le meuble garde
      la même place, le changement d'univers ne reconstruit plus les livres (js/02_piece.js preload316/place316).
   4. Étagères assorties à chaque univers : variables CSS #v-lib.th-<clé> (scanly.css, fin du fichier).
   ===================================================================== */
'use strict';

/* ---------- Aide intégrée et visite guidée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore315 = themes51;
  themes51 = function () {
    const T = themesBefore315.apply(this, arguments);
    if (!T.flatMap(t => t.topics || []).some(p => p.k315)) {
      const th = T.find(t => t.k === 'look') || T[0];
      th.topics.unshift({k315: true, v: ['3.15', '3.16'], t: 'Les univers de la pièce', s: 'Élégants, naturels, imaginaires, saisonniers',
        kw: 'univers decor ambiance theme piece fond categorie emeraude haussmann club zen serre chalet mediterranee nordique elfes steampunk observatoire automne noel printemps ete enchantee magique mysteres',
        steps: [
          {x: 'Le bouton en haut à droite de la pièce ouvre les univers, rangés par catégorie avec une vignette : élégants et raffinés (Palais Émeraude, Élégance Haussmannienne, Club Anglais, Zen Japonais), naturels et chaleureux (Serre Botanique, Chalet Alpin, Maison Méditerranéenne, Nordique Cocooning), imaginaires et immersifs, saisonniers (automne, Noël, printemps, été) et les univers d’origine.',
            prep: async () => { if (typeof view51 === 'function') await view51('lib'); await dd51('#themeBar [data-dd]'); }, sel: ['#themeBar .ddw.open .dd', '#themeBar']},
          {x: 'Le Cabinet des Mystères devient une bibliothèque enchantée : livres qui volent, bougies flottantes, vitraux bleus et grimoire lumineux. Les étagères de chaque univers prennent ses couleurs.',
            prep: async () => { if (typeof view51 === 'function') await view51('lib'); await dd51('#themeBar [data-dd]'); }, sel: ['#themeBar [data-theme="magie"]', '#themeBar']},
          {x: 'Sur un meuble, l’univers choisi est gardé pour ce meuble. L’univers général (Paramètres › Apparence) s’applique aux autres meubles. Chaque décor n’est téléchargé que la première fois qu’il s’affiche.'},
          {x: 'Sur iPhone, les univers s’ouvrent dans un panneau : touchez une catégorie en haut (Élégants, Naturels, Imaginaires, Saisonniers, D’origine) pour y aller directement, et ✕ pour fermer.',
            prep: async () => { if (typeof view51 === 'function') await view51('lib'); await dd51('#themeBar [data-dd]'); }, sel: ['#themeBar .ddw.open .ch316', '#themeBar'],
            prep: () => settings51('#pTheme'), sel: '#pTheme'}]});
    }
    return T;
  };
}
