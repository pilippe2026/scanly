/* =====================================================================
   SCANIBOOK V2.55 – ZOOM SUR LE LIVRE DANS LA FICHE OUVRAGE
   Toucher (ou cliquer) le livre de la fiche l'affiche en grand : la couverture,
   ou le dos du livre s'il est tourné côté dos. Toucher / cliquer n'importe où,
   ou la touche Échap, referme le zoom et rend la fiche exactement comme avant
   (même position de défilement, même rotation du livre).
   Faire tourner le livre au doigt ou à la souris n'ouvre pas le zoom.
   Aucun calque 3D ni animation permanente (mode économie V2.52 respecté).
   ===================================================================== */
'use strict';
const Z55 = {down: null, open: false};
function zoomFace55() {
  const v = $('#b3v'); if (!v) return null;
  const bx = v.querySelector('.bx'), m = /rotateY\((-?[\d.]+)deg\)/.exec(bx && bx.style.transform || '');
  const ry = m ? +m[1] : (+v.dataset.ry || 28), back = Math.cos(ry * Math.PI / 180) < 0;
  const face = v.querySelector(back ? '.fc.back' : '.fc.front') || v.querySelector('.fc.front'); if (!face) return null;
  const img = face.querySelector('img');
  if (img && img.getAttribute('src')) return {src: img.getAttribute('src')};
  if (back) { const f = v.querySelector('.fc.front'), fi = f && f.querySelector('img'); if (fi && fi.getAttribute('src')) return {src: fi.getAttribute('src')}; }
  const f = v.querySelector('.fc.front'); return f ? {bg: f.style.background, html: (f.querySelector('.ftx') || {}).outerHTML || ''} : null;
}
function openZoom55() {
  const face = zoomFace55(); if (!face) return;
  let o = $('#zoom55');
  if (!o) { o = document.createElement('div'); o.id = 'zoom55'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Livre agrandi'); document.body.appendChild(o);
    o.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); closeZoom55(); });
    o.addEventListener('touchmove', e => e.preventDefault(), {passive: false}); }
  o.innerHTML = (face.src
    ? `<img class="z55-img" alt="" src="${esc(face.src)}">`
    : `<div class="z55-flat" data-no-i18n style="background:${esc(face.bg)}">${face.html}</div>`)
    + `<div class="z55-hint">${IS_TOUCH ? 'Touchez l’écran pour revenir à la fiche' : 'Cliquez ou appuyez sur Échap pour revenir à la fiche'}</div>`;
  const im = o.querySelector('.z55-img'); if (im) { im.onerror = () => { im.remove(); }; im.onload = fitZoom55; if (im.complete) fitZoom55(); }
  Z55.open = true; Z55.focus = document.activeElement; o.classList.add('on');
}
/* la couverture est agrandie à toute la place libre (même une petite vignette), sans dépasser l'écran ni l'encoche */
function fitZoom55() {
  const o = $('#zoom55'), im = o && o.querySelector('.z55-img'); if (!im || !im.naturalWidth) return;
  const cs = getComputedStyle(o), hint = o.querySelector('.z55-hint');
  const aw = o.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const ah = o.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - (hint ? hint.offsetHeight + 14 : 0);
  const k = Math.min(aw / im.naturalWidth, ah / im.naturalHeight);
  im.style.width = Math.max(1, Math.floor(im.naturalWidth * k)) + 'px'; im.style.height = Math.max(1, Math.floor(im.naturalHeight * k)) + 'px';
}
window.addEventListener('resize', () => { if (Z55.open) fitZoom55(); });
function closeZoom55() {
  const o = $('#zoom55'); if (!o || !Z55.open) return;
  Z55.open = false; o.classList.remove('on'); o.innerHTML = '';
  try { Z55.focus && Z55.focus.focus && Z55.focus.focus({preventScroll: true}); } catch (e) {}
}
/* un simple toucher / clic (sans faire tourner le livre) ouvre le zoom */
document.addEventListener('mousedown', e => { const v = e.target.closest && e.target.closest('#b3v'); Z55.down = v ? {x: e.clientX, y: e.clientY, t: Date.now()} : null; }, true);
document.addEventListener('click', e => {
  const v = e.target.closest && e.target.closest('#b3v'); if (!v || Z55.open) return;
  const d = Z55.down; Z55.down = null;
  if (d && (Math.abs(e.clientX - d.x) > 6 || Math.abs(e.clientY - d.y) > 6)) return;   // le livre a tourné : pas de zoom
  if (d && Date.now() - d.t > 700) return;                                              // appui long : pas de zoom
  openZoom55();
});
document.addEventListener('keydown', e => { if (!Z55.open) return;
  if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); closeZoom55(); return; }
  if (/^Arrow|^Page|Tab/.test(e.key)) { e.preventDefault(); e.stopPropagation(); } }, true);
/* si la fiche se ferme ou change de livre pendant le zoom, il disparaît aussi */
(function () { const _ob = openBook; openBook = function () { closeZoom55(); return _ob.apply(this, arguments); }; })();
window.addEventListener('pagehide', closeZoom55);
