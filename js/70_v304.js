/* =====================================================================
   SCANIBOOK V3.04 – MENU OUTILS (🔧) DE LA BARRE DU BAS : UN SEUL APPUI
   Avant (iPhone/iPad) : il fallait toucher deux fois « Sélection », « Ranger »,
   « Imports », « Image » ou « Mettre à jour » pour que l'outil s'ouvre, et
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

/* ---------- « Image » sur iPhone/iPad : l'image s'affiche, un bouton la partage ----------
   Avant : le partage était lancé après le dessin de toute la bibliothèque (plusieurs
   secondes avec les tranches photo) ; Safari refuse alors le partage (le toucher est
   « trop ancien ») et le téléchargement de secours ne fait rien dans l'app installée :
   rien ne se passait. Maintenant l'image apparaît dans une fenêtre, et « Partager /
   Enregistrer » ouvre tout de suite la feuille de partage (Enregistrer l'image, AirDrop,
   Messages…). Un appui long sur l'image marche aussi. Sur ordinateur : inchangé. */
const IMG304 = {busy: false, url: ''};
function imgWanted304() { return !window.showSaveFilePicker && (IS_IOS || document.documentElement.classList.contains('touch')); }
{ const o = exportImageFile; exportImageFile = async function () {
    if (!imgWanted304()) return o.apply(this, arguments);
    if (IMG304.busy) return; IMG304.busy = true;
    openModal(`<div class="dhead"><h3>Image de la bibliothèque</h3><button class="x" data-close>×</button></div><div class="mbody img304"><p class="hint" id="img304Msg">Préparation de l’image…</p><div class="img304w"><span class="spin304"></span></div></div>`, 'sm');
    try {
      const cv = await renderImage(), blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9));
      if (!blob) throw new Error('canvas');
      const name = `scanibook_bibliotheque_${today()}.jpg`, file = new File([blob], name, {type: 'image/jpeg'});
      if (IMG304.url) URL.revokeObjectURL(IMG304.url); IMG304.url = URL.createObjectURL(blob);
      const body = $('#mbox .img304'); if (!body || !$('#modal').classList.contains('on')) return;
      const canShare = !!(navigator.canShare && navigator.canShare({files: [file]}));
      body.innerHTML = `<p class="hint" id="img304Msg">${canShare ? 'Touchez « Partager / Enregistrer », puis « Enregistrer l’image » pour la garder dans Photos.' : 'Touchez « Enregistrer », ou maintenez le doigt sur l’image.'}</p>
        <div class="img304w"><img id="img304" alt="Image de la bibliothèque" src="${IMG304.url}"></div>
        <div class="btns"><button type="button" class="btn g" id="img304Go">${canShare ? 'Partager / Enregistrer' : 'Enregistrer'}</button></div>
        <p class="hint">Astuce : un appui long sur l’image propose aussi « Enregistrer dans Photos ».</p>`;
      $('#img304Go').onclick = async () => {
        if (canShare) { try { await navigator.share({files: [file], title: name}); return; } catch (e) { if (e.name === 'AbortError') return; } }
        const a = document.createElement('a'); a.href = IMG304.url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      };
    } catch (e) { const m = $('#img304Msg'); if (m) m.textContent = 'L’image n’a pas pu être créée. Réessayez depuis un seul meuble.'; }
    finally { IMG304.busy = false; }
  }; }

/* ---------- Aide « ? » : le menu Outils ---------- */
if (typeof themes51 === 'function') {
  const themesBefore304 = themes51;
  themes51 = function () {
    const T = themesBefore304.apply(this, arguments), th = T.find(t => t.k === 'order');
    if (th && !th.topics.some(p => p.k304)) th.topics.unshift({k304: true, v: ['3.04'], t: 'Le menu Outils (clé à molette)', s: 'Sélection, Ranger, Imports, Image, Mettre à jour',
      kw: 'outils cle molette menu barre bas selection ranger imports image mettre a jour un seul appui',
      steps: [
        {x: 'Dans la barre du bas de la pièce, la clé à molette ouvre les outils. Un seul toucher suffit pour ouvrir le menu, puis un seul pour l’outil choisi. Ils marchent sur un meuble comme dans la vue d’ensemble.', prep: () => dd51(DD51.tools), sel: [() => DD51.tools()?.closest('.dd'), '#camBar']},
        {x: '« Sélection » coche des livres ; « Ranger » trie le meuble (ou chaque meuble de la vue d’ensemble) ; « Imports » retrouve chaque photo importée ; « Mettre à jour » compare une nouvelle photo d’étagère avec votre bibliothèque.', prep: () => dd51(DD51.tools), sel: '#camBar [data-act="sort"]'},
        {x: '« Image » dessine la bibliothèque affichée. Sur iPhone et iPad, l’image s’affiche : touchez « Partager / Enregistrer » puis « Enregistrer l’image » pour la garder dans Photos.', prep: () => dd51(DD51.tools), sel: '#camBar [data-act="shot"]'}]});
    return T;
  };
}
