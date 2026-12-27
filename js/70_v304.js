/* =====================================================================
   SCANIBOOK V3.04 – MENU OUTILS (🔧) DE LA BARRE DU BAS : UN SEUL APPUI
   Avant (iPhone/iPad) : il fallait toucher deux fois « Sélection », « Ranger »,
   « Imports » ou « Mettre à jour » pour que l'outil s'ouvre, et
   certains ne s'ouvraient jamais.
   Cause : au toucher, Safari envoie d'abord un « survol » (mouseover). Le
   gestionnaire de survol fitDD (02_piece.js) remettait le menu à sa place
   d'origine (transform = '') avant de le recaler à l'image suivante : le menu
   sautait de ~90 px pendant le toucher, donc le clic tombait à côté du bouton
   (ou Safari, voyant la page changer au survol, attendait un 2e toucher).
   En plus, « .ddw:hover > .dd » ouvrait les menus au survol sur écran tactile.
   Maintenant : fitDD ne touche au menu que si sa position doit vraiment
   changer (aucun saut), et sur écran tactile les menus ne s'ouvrent qu'au
   toucher (scanly.css, bloc V3.04).
   ===================================================================== */
'use strict';
fitDD = function (w) {
  const d = w && w.querySelector(':scope>.dd'); if (!d) return;
  requestAnimationFrame(() => {
    const r = d.getBoundingClientRect(); if (!r.width) return;
    const cx = +d.dataset.fx304 || 0, cy = +d.dataset.fy304 || 0, m = 8;
    const L = r.left - cx, R = r.right - cx, T = r.top - cy, B = r.bottom - cy; let dx = 0, dy = 0;
    if (R > innerWidth - m) dx = innerWidth - m - R; if (L + dx < m) dx = m - L;
    if (T < m) dy = m - T; if (B + dy > innerHeight - m) dy = innerHeight - m - B;
    dx = Math.round(dx); dy = Math.round(dy); if (dx === cx && dy === cy) return;
    d.dataset.fx304 = dx; d.dataset.fy304 = dy; d.style.transform = dx || dy ? `translate(${dx}px,${dy}px)` : '';
  });
};

/* ---------- Aide « ? » : le menu Outils ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, th = T.find(t => t.k === 'order');
    if (th && !th.topics.some(p => p.k304)) th.topics.unshift({k304: true, v: ['3.04'], t: 'Le menu Outils (clé à molette)', s: 'Sélection, Ranger, Imports, Mettre à jour',
      kw: 'outils cle molette menu barre bas selection ranger imports mettre a jour un seul appui',
      steps: [
        {x: 'Dans la barre du bas de la pièce, la clé à molette ouvre les outils. Un seul toucher suffit pour ouvrir le menu, puis un seul pour l’outil choisi. Ils marchent sur un meuble comme dans la vue d’ensemble.', prep: () => dd51(DD51.tools), sel: [() => DD51.tools()?.closest('.dd'), '#camBar']},
        {x: '« Sélection » coche des livres ; « Ranger » trie le meuble (ou chaque meuble de la vue d’ensemble) ; « Imports » retrouve chaque photo importée ; « Mettre à jour » compare une nouvelle photo d’étagère avec votre bibliothèque.', prep: () => dd51(DD51.tools), sel: '#camBar [data-act="sort"]'}]});
    return T;
  });
}
