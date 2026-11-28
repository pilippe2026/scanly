/* =====================================================================
   SCANEBOOK V2.60 – DEUX BOUTONS « TRANCHE » ET « COUVERTURE » SOUS LE LIVRE 3D
   La barre d'outils de la V2.58 débordait de l'écran sur iPhone (« Redresser » coupé).
   Il n'y a plus que deux gros boutons sous le livre : « Tranche » et « Couverture ».
   Toucher l'un ouvre la liste de ses outils juste au-dessus ; on choisit l'outil dans la liste.
   - Tranche : Agrandir, Ajuster le détourage, Redresser auto, Reprendre sur la photo d'origine
     (ou Rescanner une zone s'il n'y a pas encore de tranche photographiée).
   - Couverture : Ajouter / Modifier la couverture, le dos du livre, Couverture incorrecte ?
   Retoucher le même bouton, toucher ailleurs ou Échap referme la liste (sans quitter le zoom).
   Le bouton de la face que l'on regarde est mis en avant. Le livre garde presque toute la place.
   ===================================================================== */
'use strict';
const ICON60 = {
  loupe: '<path d="M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13zM15.5 15.5L21 21"/>',
  quad: '<path d="M5 4l14 2l-1 14l-13-2z"/><circle cx="5" cy="4" r="1.6"/><circle cx="19" cy="6" r="1.6"/><circle cx="18" cy="20" r="1.6"/><circle cx="5" cy="18" r="1.6"/>',
  straight: '<path d="M12 3v18M7 7l5-4l5 4M5 21h14"/>',
  photo: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
  zone: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M8 12h8"/>',
  cover: '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M6 3v18M9.5 8h5M9.5 11h5"/>',
  back: '<path d="M18 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h11z"/><path d="M9 7h6M9 10h6M9 13h4M9 17h6"/>',
  check: '<path d="M12 3a9 9 0 1 1 0 18a9 9 0 0 1 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/>',
  spine: '<path d="M8 3h8v18H8z"/><path d="M8 7h8M8 17h8"/>',
};
const IC60 = {bLoupe: 'loupe', bQuad: 'quad', bStraight: 'straight', bOrigPhoto: 'photo', bZone: 'zone', bCoverOpen: 'cover', bBackOpen: 'back', bCoverCheck21: 'check'};
const svg60 = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON60[k] || ''}</svg>`;
function ids60(key) {
  let ids = TOOLS58[key].filter(s => { const b = $('#dBody ' + s); return b && !b.disabled; });
  if (key === 'spine' && ids.some(s => s !== '#bZone')) ids = ids.filter(s => s !== '#bZone');   // « Rescanner une zone » seulement sans tranche photo
  return ids;
}
toolsHTML58 = function () {
  const ry = ((Z56.ry % 360) + 360) % 360, side = Math.sin(ry * Math.PI / 180) > .7;
  const tab = (key, title, icon) => ids60(key).length
    ? `<button type="button" class="z60-tab${(key === 'spine') === side ? ' face60' : ''}" data-grp60="${key}" aria-haspopup="menu" aria-expanded="false">${svg60(icon)}<span>${title}</span><b class="z60-car" aria-hidden="true">▾</b></button>` : '';
  const t = tab('spine', 'Tranche', 'spine') + tab('cover', 'Couverture', 'cover');
  return t ? `<div class="z58-tools z60-tools" role="toolbar" aria-label="Outils"><div class="z60-menu" role="menu" hidden></div><div class="z60-tabs">${t}</div></div>` : '';
};
function closeMenu60() {
  const m = $('#zoom55 .z60-menu'); if (!m || m.hidden) return false;
  m.hidden = true; m.innerHTML = ''; $$('#zoom55 .z60-tab').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); });
  return true;
}
function openMenu60(tabBtn) {
  const key = tabBtn.dataset.grp60, m = $('#zoom55 .z60-menu'); if (!m) return;
  if (tabBtn.classList.contains('on')) { closeMenu60(); return; }
  closeMenu60();
  m.innerHTML = `<div class="z60-mt">${key === 'spine' ? 'Tranche' : 'Couverture'}</div>` + ids60(key).map(s => {
    const id = s.slice(1), b = $('#dBody ' + s), full = (b.textContent || '').replace(/^[^\wÀ-ÿ]+/, '').replace(/\s+/g, ' ').trim();
    return `<button type="button" class="z58-b z60-item" role="menuitem" data-t58="${id}">${svg60(IC60[id])}<span>${esc(full)}</span></button>`; }).join('');
  m.dataset.side = key; m.hidden = false; tabBtn.classList.add('on'); tabBtn.setAttribute('aria-expanded', 'true');
  const first = m.querySelector('.z60-item'); if (first && !IS_TOUCH) try { first.focus({preventScroll: true}); } catch (e) {}
}
/* avant les autres gestionnaires du zoom : boutons Tranche / Couverture et fermeture de la liste */
document.addEventListener('click', e => {
  if (!Z55.open || !e.target.closest) return;
  const tabBtn = e.target.closest('#zoom55 .z60-tab');
  if (tabBtn) { e.preventDefault(); e.stopPropagation(); openMenu60(tabBtn); return; }
  if (e.target.closest('#zoom55 .z60-item')) return;   // l'outil choisi est lancé par la V2.58
  const m = $('#zoom55 .z60-menu');
  if (m && !m.hidden && e.target.closest('#zoom55')) { e.preventDefault(); e.stopPropagation(); closeMenu60(); if (typeof Z56 !== 'undefined') Z56.moved = false; }
}, true);
document.addEventListener('pointerdown', e => { if (Z55.open && e.target.closest && e.target.closest('#zoom55 .z60-menu')) e.stopPropagation(); }, true);
window.addEventListener('keydown', e => {
  if (!Z55.open || e.key !== 'Escape') return;
  if (closeMenu60()) { e.preventDefault(); e.stopPropagation(); }
}, true);
/* Aide intégrée : le zoom 3D et ses outils (sujet ajouté une seule fois, même si l'aide en contient déjà un) */
if (typeof themes51 === 'function') {
  const themesBefore60 = themes51;
  themes51 = function () {
    const T = themesBefore60(), st = T.find(t => t.k === 'start') || T[0];
    const has = T.some(t => (t.topics || []).some(p => /zoom3d/.test(p.kw || '')));
    if (st && !has) st.topics.splice(2, 0, {t: 'Voir un livre en grand, en 3D', s: 'Le faire tourner, outils tranche et couverture', kw: 'zoom3d zoom agrandir 3d tourner livre couverture dos tranche outils detourer redresser',
      steps: [{x: 'Dans la fiche, touchez (ou cliquez) le livre : il s’affiche en grand et en volume. Glissez pour le faire tourner (couverture, tranche, dos). Sous le livre, touchez « Tranche » ou « Couverture » : la liste de leurs outils s’ouvre, choisissez celui qu’il vous faut. Touchez ailleurs (ou Échap) pour revenir à la fiche.',
        prep: () => fiche51('#b3v'), sel: ['#b3v', '#drawer .det-top', '#drawer']}]});
    return T;
  };
}
