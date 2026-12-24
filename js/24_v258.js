/* =====================================================================
   SCANIBOOK V2.58 – OUTILS DE TRANCHE ET DE COUVERTURE DANS LA VUE 3D
   Sous le livre agrandi en 3D, une barre donne accès directement aux outils de la fiche :
   - Tranche : agrandir, ajuster le détourage, redresser, reprendre sur la photo d'origine
     (ou rescanner une zone s'il n'y a pas encore de tranche photographiée) ;
   - Couverture : ajouter / modifier la couverture, le dos du livre, « Couverture incorrecte ? ».
   Chaque bouton ferme le zoom et lance exactement le même outil que dans la fiche
   (mêmes réglages, même enregistrement). Seuls les outils disponibles pour ce livre apparaissent.
   Le groupe de la face que l'on regarde (tranche ou couverture) est placé en premier.
   Aucun calque ni animation en plus : simples boutons.
   ===================================================================== */
'use strict';
const TOOLS58 = {
  spine: ['#bLoupe', '#bQuad', '#bStraight', '#bOrigPhoto', '#bZone'],
  cover: ['#bCoverOpen', '#bBackOpen', '#bCoverCheck21'],
};
function toolsHTML58() {
  const g = (key, title) => {
    let ids = TOOLS58[key].filter(s => { const b = $('#dBody ' + s); return b && !b.disabled; });
    if (key === 'spine' && ids.some(s => s !== '#bZone')) ids = ids.filter(s => s !== '#bZone');   // « Rescanner une zone » seulement sans tranche photo
    if (!ids.length) return '';
    return `<div class="z58-grp" data-grp="${key}"><span class="z58-t">${title}</span>${ids.map(s => { const b = $('#dBody ' + s);
      return `<button type="button" class="z58-b" data-t58="${s.slice(1)}">${esc((b.textContent || '').replace(/\s+/g, ' ').trim())}</button>`; }).join('')}</div>`;
  };
  const ry = ((Z56.ry % 360) + 360) % 360, side = Math.abs(Math.sin(ry * Math.PI / 180)) > .7 && Math.sin(ry * Math.PI / 180) > 0;   // tranche tournée vers nous
  const sp = g('spine', 'Tranche'), cv = g('cover', 'Couverture');
  return sp || cv ? `<div class="z58-tools" role="toolbar" aria-label="Outils">${side ? sp + cv : cv + sp}</div>` : '';
}
/* place libre : on retire aussi la hauteur de la barre d'outils */
room56 = function (o) {
  const cs = getComputedStyle(o), hint = o.querySelector('.z55-hint'), bar = o.querySelector('.z58-tools');
  return {w: o.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
    h: o.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - (hint ? hint.offsetHeight + (parseFloat(getComputedStyle(hint).marginTop) || 0) : 0) - (bar ? bar.offsetHeight + (parseFloat(getComputedStyle(bar).marginTop) || 0) : 0)};
};
const openZoom3D58 = openZoom55;
openZoom55 = function () {
  openZoom3D58();
  const o = $('#zoom55'); if (!o || !Z55.open || !o.querySelector('.z56-stage')) return;
  const html = toolsHTML58(); if (!html) return;
  o.querySelector('.z55-hint').insertAdjacentHTML('beforebegin', html);
  if (!o.dataset.z58) {
    o.dataset.z58 = '1';
    const stop = e => { if (e.target.closest && e.target.closest('.z58-tools')) e.stopPropagation(); };
    o.addEventListener('pointerdown', stop, true);   // un toucher sur la barre ne fait pas tourner le livre
    o.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('.z58-b'); if (!t) { if (e.target.closest && e.target.closest('.z58-tools')) { e.stopPropagation(); } return; }
      e.preventDefault(); e.stopPropagation(); Z56.moved = false;
      const b = $('#dBody #' + t.dataset.t58);
      closeZoom55(); if (b) b.click();
    }, true);
  }
  fitZoom55();
};
