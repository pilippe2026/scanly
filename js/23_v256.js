/* =====================================================================
   SCANIBOOK V2.56 – ZOOM DU LIVRE EN 3D
   Le zoom de la V2.55 montre maintenant le livre en volume, en grand :
   on le fait tourner au doigt ou à la souris (couverture, tranche, dos, pages),
   et un simple toucher / clic sans glisser ramène à la fiche (Échap aussi).
   Léger : on reprend les 6 faces déjà prêtes du petit livre de la fiche (mêmes images,
   rien n'est rechargé ni recalculé), construites à la bonne taille pour rester nettes.
   6 faces seulement, présentes uniquement pendant le zoom, aucune animation permanente :
   compatible avec le mode économie V2.52. Les flèches du clavier font aussi tourner le livre.
   ===================================================================== */
'use strict';
const Z56 = {rx: 4, ry: 28, drag: null, moved: false, dims: null};
const openZoomFlat56 = openZoom55;
function faces56() {
  const v = $('#b3v'), bx = v && v.querySelector('.bx'); if (!bx) return null;
  const W = parseFloat(bx.style.width), H = parseFloat(bx.style.height), sp = bx.querySelector('.fc.spine');
  if (!W || !H || !sp) return null;
  const D = parseFloat(sp.style.width) || 20, F = {};
  bx.querySelectorAll('.fc').forEach(f => { const k = ['front', 'back', 'spine', 'pages', 'top', 'bottom'].find(c => f.classList.contains(c)); if (k) F[k] = {bg: f.style.background, html: f.innerHTML}; });
  if (!F.front) return null;
  const m = /rotateX\((-?[\d.]+)deg\)\s*rotateY\((-?[\d.]+)deg\)/.exec(bx.style.transform || '');
  return {W, H, D, F, rx: m ? +m[1] : 4, ry: m ? +m[2] : (+v.dataset.ry || 28)};
}
/* place libre dans le zoom (marges, encoche et aide déduites) */
function room56(o) {
  const cs = getComputedStyle(o), hint = o.querySelector('.z55-hint');
  return {w: o.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
    h: o.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - (hint ? hint.offsetHeight + 14 : 0)};
}
function build56(o) {
  const d = Z56.dims, st = o.querySelector('.z56-stage'); if (!d || !st) return;
  const r = room56(o), k = Math.max(.5, Math.min(r.w / Math.hypot(d.W, d.D) * .92, r.h / (d.H * (innerHeight <= 500 ? 1.1 : 1.22))));
  const W = Math.round(d.W * k), H = Math.round(d.H * k), D = Math.max(8, Math.round(d.D * k)), F = d.F;
  /* V2.57 : volume toujours fermé. Les 6 faces se rejoignent exactement (plus de jour aux arêtes) ;
     une face absente reçoit une couleur de secours. Couverture / dos du livre / tranche photographiée
     s'affichent quand ils ont été ajoutés, sinon la face reste pleine (couleur du livre). */
  const PAGES = 'repeating-linear-gradient(90deg,#f6efdf 0 1px,#e0d4bb 1px 2px)', PAGESH = 'repeating-linear-gradient(180deg,#f6efdf 0 1px,#e0d4bb 1px 2px)';
  const FALL = {front: '#53627f', back: '#46546f', spine: '#3c4860', pages: PAGES, top: PAGESH, bottom: PAGESH};
  const f = (cls, w, h, tf) => { const x = F[cls] || {bg: '', html: ''}, bg = x.bg || FALL[cls];
    return `<i class="fc ${cls}" style="width:${w + 1}px;height:${h + 1}px;left:${(W - w - 1) / 2}px;top:${(H - h - 1) / 2}px;transform:${tf};background:${esc(bg)}">${x.html}</i>`; };
  st.style.width = W + 'px'; st.style.height = H + 'px'; st.style.setProperty('--k56', k.toFixed(3)); st.style.margin = Math.round(H * .05) + 'px 0'; st.style.perspective = st.style.webkitPerspective = Math.round(H * 3.5) + 'px';
  st.innerHTML = `<div class="z56-shadow"></div><div class="bx" style="width:${W}px;height:${H}px">`
    + f('front', W, H, `translateZ(${D / 2}px)`)
    + f('back', W, H, `rotateY(180deg) translateZ(${D / 2}px)`)
    + f('spine', D, H, `rotateY(-90deg) translateZ(${W / 2}px)`)
    + f('pages', D, H, `rotateY(90deg) translateZ(${W / 2}px)`)
    + f('top', W, D, `rotateX(90deg) translateZ(${H / 2}px)`)
    + f('bottom', W, D, `rotateX(-90deg) translateZ(${H / 2}px)`) + '</div>';
  st.querySelectorAll('img').forEach(im => { im.onerror = () => im.remove(); });
  setT56(o);
}
function setT56(o) { const bx = o.querySelector('.z56-stage .bx'); if (bx) bx.style.transform = `rotateX(${Z56.rx}deg) rotateY(${Z56.ry}deg)`; }
openZoom55 = function () {
  const d = faces56(); if (!d) return openZoomFlat56();
  let o = $('#zoom55');
  if (o && !o.dataset.z56) { o.remove(); o = null; }   // ancien zoom à plat (V2.55) : remplacé
  if (!o) {
    o = document.createElement('div'); o.id = 'zoom55'; o.dataset.z56 = '1'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Livre agrandi'); document.body.appendChild(o);
    o.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (Z56.moved) { Z56.moved = false; return; } closeZoom55(); });
    o.addEventListener('touchmove', e => e.preventDefault(), {passive: false});
    o.addEventListener('pointerdown', e => { if (!o.querySelector('.z56-stage')) return; Z56.drag = {x: e.clientX, y: e.clientY, rx: Z56.rx, ry: Z56.ry, id: e.pointerId}; Z56.moved = false; o.classList.add('grab56'); const bx = o.querySelector('.z56-stage .bx'); if (bx) bx.style.transition = 'none'; });
    o.addEventListener('pointermove', e => { const g = Z56.drag; if (!g || g.id !== e.pointerId) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!Z56.moved && Math.abs(dx) + Math.abs(dy) > 8) { Z56.moved = true; try { o.setPointerCapture(e.pointerId); } catch (err) {} }
      if (!Z56.moved) return;
      Z56.ry = g.ry + dx * .5; Z56.rx = clamp(g.rx - dy * .35, -45, 45); setT56(o); });
    const end = e => { const g = Z56.drag; if (!g || g.id !== e.pointerId) return; Z56.drag = null; o.classList.remove('grab56');
      try { o.releasePointerCapture(e.pointerId); } catch (err) {}
      if (e.type === 'pointercancel') Z56.moved = false; };
    o.addEventListener('pointerup', end); o.addEventListener('pointercancel', end);
  }
  Z56.dims = d; Z56.rx = d.rx; Z56.ry = d.ry; Z56.moved = false; Z56.drag = null;
  o.innerHTML = `<div class="z56-stage" data-no-i18n></div><div class="z55-hint">${IS_TOUCH ? 'Glissez pour tourner le livre · touchez pour revenir à la fiche' : 'Glissez pour tourner le livre · cliquez ou Échap pour revenir à la fiche'}</div>`;
  Z55.open = true; Z55.focus = document.activeElement; o.classList.add('on');
  build56(o);
};
fitZoom55 = function () { const o = $('#zoom55'); if (o && o.querySelector('.z56-stage')) build56(o); };
document.addEventListener('keydown', e => { if (!Z55.open) return; const o = $('#zoom55'); if (!o || !o.querySelector('.z56-stage')) return;
  const s = {ArrowLeft: [0, -15], ArrowRight: [0, 15], ArrowUp: [8, 0], ArrowDown: [-8, 0]}[e.key]; if (!s) return;
  e.preventDefault(); e.stopPropagation(); Z56.rx = clamp(Z56.rx + s[0], -45, 45); Z56.ry += s[1];
  const bx = o.querySelector('.z56-stage .bx'); if (bx) bx.style.transition = 'transform .25s ease-out'; setT56(o); }, true);
