/* =====================================================================
   SCANIBOOK V3.13 – CHANGER L'ISBN D'UN LIVRE EN LE SCANNANT, DIMENSIONS DU LIVRE
   1. Scanner un code-barres (« Scanner le code-barres » ou « Photographier les codes-barres ») sur un livre
      qui a déjà un ISBN, même mis automatiquement : avant, le nouveau numéro était ignoré (« Il ne sera pas
      remplacé ») ; maintenant SCANIBOOK demande « Êtes-vous sûr de vouloir changer ce numéro ? » (ask312)
      et le remplace. Code : askIsbnChange313 / isbnChange313 (js/03_fiche.js), openCodes79 / finish79.
   2. Dimensions réelles du livre (hauteur, largeur, épaisseur en cm) dans « Afficher toute la fiche »
      › « Édition et classement » : champs b.dimH, b.dimL, b.dimE (dimOf313 accepte « 21,5 »). Elles
      donnent la taille du livre dans la pièce 3D (bookDims, js/02_piece.js) et les proportions du livre 3D
      de la fiche (dims64, js/30_v264.js). Synchronisées et sauvegardées avec le livre.
   Ce fichier ne garde que l'aide.
   ===================================================================== */
'use strict';
if (typeof themes51 === 'function') {
  const themesBefore313 = themes51;
  themes51 = function () {
    const T = themesBefore313.apply(this, arguments), all = T.flatMap(t => t.topics || []);
    const openFiche313 = async full => { const b = books.find(x => !x.wish) || books[0]; if (!b || typeof openBook !== 'function') return;
      if (full) { localStorage.setItem('scanly_fiche312', 'full'); if (typeof apply312 === 'function') apply312(); }
      openBook(b.id); await new Promise(r => setTimeout(r, 600));
      const s = document.querySelector('#dBody details.fsec20[data-sec=edit78]'); if (full && s) s.open = true; };
    if (!all.some(p => p.k313)) {
      const th = T.find(t => t.topics && t.topics.some(p => p.k312)) || T[0];
      th.topics.unshift({k313: true, v: ['3.13'], t: 'Changer l’ISBN en scannant', s: 'Même si un numéro est déjà mis',
        kw: 'isbn code barre changer remplacer numero scanner modifier faux mauvais automatique ean',
        steps: [
          {x: 'Si l’ISBN d’un livre est faux (même mis automatiquement), scannez le bon code-barres : livre 3D › « Notice » › « Scanner le code-barres » ou « Photographier les codes-barres ». SCANIBOOK demande « Êtes-vous sûr de vouloir changer ce numéro ? » en montrant l’ancien et le nouveau : « Changer le numéro » le remplace, « Annuler » garde l’ancien.',
            prep: () => openFiche313(false), sel: ['#dBody #eIsbn', '#dBody']},
          {x: 'Ensuite, « Mettre à jour depuis l’ISBN » reprend la notice du bon livre (titre, éditeur, couverture…). Vous pouvez aussi taper le numéro directement dans le champ ISBN, puis « Enregistrer ».', sel: ['#dBody #eIsbn', '#dBody']}]});
      th.topics.unshift({k313d: true, v: ['3.13'], t: 'Dimensions du livre', s: 'Hauteur, largeur, épaisseur en cm',
        kw: 'dimensions taille hauteur largeur epaisseur cm centimetres format mesure 3d proportions',
        steps: [
          {x: 'Dans la fiche, « Afficher toute la fiche » › « Édition et classement » : tapez la hauteur, la largeur et l’épaisseur du livre en centimètres (21,5 ou 21.5). Puis « Enregistrer ».',
            prep: () => openFiche313(true), sel: ['#dBody #eDimH', '#dBody']},
          {x: 'Les dimensions donnent la vraie taille du livre sur l’étagère de la pièce 3D et les bonnes proportions du livre 3D de la fiche. Laissez vide pour garder la taille automatique (selon le type, les pages ou la photo).', sel: ['#dBody #eDimE', '#dBody']}]});
    }
    return T;
  };
}
if (typeof steps41 === 'function') {
  const stepsBefore313 = steps41;
  steps41 = function () {
    const S = stepsBefore313.apply(this, arguments);
    const d = S.find(s => s.t === 'Le livre en 3D') || S.find(s => /fiche/i.test(s.x || ''));
    if (d && !/dimensions/.test(d.x || '')) d.x = (d.x || '') + ' « Afficher toute la fiche » donne aussi les dimensions du livre (cm), et un ISBN peut être remplacé en scannant le bon code-barres.';
    return S;
  };
}
