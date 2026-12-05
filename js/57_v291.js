/* =====================================================================
   SCANIBOOK V2.91 – En sortant de n'importe quel outil, on revient à la fiche ouvrage.
   Avant :
   - outils de Tranche et Couverture (agrandir, détourage, redresser, séparer, rescanner une zone,
     couverture, dos du livre…) : en sortant, on revenait au livre 3D (V2.63), pas à la fiche ;
   - sur ordinateur, la touche Échap fermait l'outil ET la fiche : on se retrouvait dans la bibliothèque.
   Maintenant :
   - quel que soit l'outil (Tranche, Couverture, Notice) et la façon d'en sortir (✕, Fermer, Enregistrer,
     appui à côté de la fenêtre, Échap), on revient à la fiche ouvrage, à jour ;
   - Échap ferme seulement l'outil (un 2e Échap ferme ensuite la fiche, comme avant) ;
   - inchangé : ‹ › dans le livre 3D (livre précédent / suivant) et les actions directes qui gardent le
     livre 3D affiché avec leur message (Identifier avec l'IA…).
   ===================================================================== */
'use strict';
const T91 = {n: 0, id: null, at: 0};
const fiche91 = () => $('#drawer').classList.contains('on') && !!NAV.cur && !$('#tuto41.on');
function noRet91() { if (typeof Z63 !== 'undefined') { Z63.ret = false; Z63.rot = null; } }

/* un outil s'ouvre depuis la fiche (ou depuis le livre 3D de la fiche) : pas de retour au livre 3D */
{ const om91 = openModal;
  openModal = function () { const from = fiche91(); const r = om91.apply(this, arguments); if (from) { T91.n++; noRet91(); if (T91.id !== NAV.cur) { const b = books.find(x => x.id === NAV.cur); T91.id = NAV.cur; T91.at = b ? b.updatedAt : 0; } } return r; }; }
/* à la sortie de l'outil, la fiche est redessinée si l'outil a modifié le livre (tranche redressée, couverture…) */
{ const m = $('#modal'); if (m) new MutationObserver(() => { if (m.classList.contains('on') || !T91.id) return;
    setTimeout(() => {
      if (m.classList.contains('on') || !T91.id) return; const id = T91.id; T91.id = null;
      if (!fiche91() || NAV.cur !== id || bookDirty) return;
      const b = books.find(x => x.id === id); if (!b || b.updatedAt === T91.at) return;
      const top = $('#dBody').scrollTop; openBook(id, false, true); const d = $('#dBody'); d.scrollTop = top; requestAnimationFrame(() => { d.scrollTop = top; });
    }, 150); }).observe(m, {attributes: true, attributeFilter: ['class']}); }
/* menus Tranche / Couverture / Notice du livre 3D : la V2.63 programmait le retour au livre 3D après l'outil */
window.addEventListener('click', e => {
  const it = typeof Z55 !== 'undefined' && Z55.open && e.target.closest && e.target.closest('#zoom55 .z60-item'); if (!it) return;
  if (typeof STAY63 !== 'undefined' && STAY63.includes(it.dataset.t58)) return;   // action directe : le livre 3D reste affiché
  setTimeout(noRet91, 0); setTimeout(noRet91, 400);
}, true);

/* Échap : ferme l'outil seulement, la fiche reste ouverte */
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !$('#modal').classList.contains('on') || $('#tuto41.on') || $('#help51.on')) return;
  if (typeof Z55 !== 'undefined' && Z55.open) return;
  e.preventDefault(); e.stopImmediatePropagation();
  noRet91(); closeModal();
}, true);

/* ---------- Aide intégrée + visite guidée ---------- */
const HELP91 = 'En sortant d’un outil (Tranche, Couverture ou Notice), par ✕, Fermer, Enregistrer, un appui à côté de la fenêtre ou Échap, vous revenez toujours à la fiche ouvrage, mise à jour. Échap ferme seulement l’outil ; un deuxième Échap ferme la fiche.';
if (typeof themes51 === 'function') {
  const themesBefore91 = themes51;
  themes51 = function () {
    const T = themesBefore91.apply(this, arguments), all = T.flatMap(t => t.topics || []);
    for (const tp of all) for (const st of tp.steps || []) if (typeof st.x === 'string' && /vous revenez au livre 3D, sur la même face\./.test(st.x)) {
      st.x = st.x.replace('En sortant d’un outil, vous revenez au livre 3D, sur la même face.', 'En sortant d’un outil, vous revenez à la fiche ouvrage.');
      tp.v = [...new Set([...(tp.v || []), '2.91'])];
    }
    const p = all.find(x => x.k78);
    if (p && p.steps && !p.steps.some(s => s.s91)) {
      p.steps.push({s91: true, x: HELP91, prep: async () => { if (typeof Z55 !== 'undefined' && Z55.open && typeof closeZoom55 === 'function') closeZoom55(); if (typeof fiche51 === 'function') await fiche51('#b3v'); }, sel: ['#dBody #b3v', '#drawer']});
      p.kw = (p.kw || '') + ' sortir outil retour fiche echap fermer';
      p.v = [...new Set([...(p.v || []), '2.91'])];
    }
    return T;
  };
}
if (typeof steps41 === 'function') {
  const stepsBefore91 = steps41;
  steps41 = function () {
    const S = stepsBefore91.apply(this, arguments);
    const d = S.find(s => /fiche/i.test(s.t || '') || /fiche/i.test(s.x || ''));
    if (d && !/revenez à la fiche/.test(d.x)) d.x += ' En sortant d’un outil, vous revenez à la fiche.';
    return S;
  };
}
