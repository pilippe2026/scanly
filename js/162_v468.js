/* =====================================================================
   LibraID V4.68 – UN LIVRE SE REDRESSE OU SE COUCHE LÀ OÙ ON LE DÉPOSE
   Demande de l'utilisateur : glisser un livre couché entre deux livres debout doit le redresser, et inversement.
   La hauteur du doigt (ou de la souris) décide, et le repère doré le montre avant de lâcher :
   - à hauteur des livres debout : debout, entre les deux (repère vertical) ;
   - au-dessus des livres debout : couché sur eux (repère horizontal) ;
   - sur une pile : couché dans la pile, à la hauteur visée ;
   - planche vide : le livre garde sa position.
   Rien n'est changé pour un livre présenté de face. ↶ remet la place ET la position (journal V2.70).
   ===================================================================== */
'use strict';
/* sl : livres de l'étagère, dans l'ordre (rowSlots) ; b : livre tenu ; renvoie {pose, index, m : repère en px d'écran} */
function depot468(sl, x, y, b, zr) {
  const S = sl.map(s => { const z = books.find(o => o.id === s.id); return {...s, pose: s.plat && z ? z.couche466 : ''}; }), deb = S.filter(s => !s.plat), dessus = S.filter(s => s.pose === 'dessus'), pile = S.filter(s => s.plat && (s.pose === 'pile' || !deb.length));
  const e = (deb[0] || S[0])?.r, d = bookDims(b), k = e ? (() => { const s = deb[0] || S[0], o = bookDims(books.find(z => z.id === s.id)); return s.plat ? e.width / o.h : e.height / o.h; })() : zr.height / 220, L = d.h * k, ep = d.w * k, couche = plat466(b);
  const barre = (cx, yy) => { const l = Math.min(L, zr.width); return {left: clamp(cx - l / 2, zr.left, Math.max(zr.left, zr.right - l)), top: yy - 2, width: l, height: 4}; };
  const trait = (xx, r) => ({left: xx, top: r ? r.top : zr.top + 10, width: 4, height: r ? r.height : Math.max(40, zr.height - 30)});
  if (!b.faceOut) {
    // dans une pile (les bords de la pile servent à ranger debout, à côté)
    const p = pile.filter(s => x > s.r.left + s.r.width * .12 && x < s.r.right - s.r.width * .12), haut = Math.min(...p.map(s => s.r.top)), cx = p.length ? (p[0].r.left + p[0].r.right) / 2 : 0;
    if (p.length) { const sous = p.filter(s => s.r.top + s.r.height / 2 > y), t = sous[sous.length - 1]; return {pose: 'pile', index: t ? S.indexOf(t) + 1 : S.indexOf(p[0]), m: barre(cx, t ? t.r.top : p[0].r.bottom), haut}; }
    // au-dessus des livres debout : ceux de chaque côté du doigt
    const g = deb.filter(s => s.r.left <= x).pop(), dr = deb.find(s => s.r.right >= x), V = [...new Set([g, dr].filter(Boolean))], sur = dessus.some(s => x > s.r.left && x < s.r.right && y > s.r.top - 6 && y < s.r.bottom);
    const dedans = deb.length && x > deb[0].r.left - ep && x < deb[deb.length - 1].r.right + ep, top = V.length ? Math.min(...V.map(s => s.r.top)) : 0;
    if (dedans && (sur || y < top + (couche ? V[0].r.height * .06 : 0))) {
      const i = S.reduce((n, s, j) => !s.plat && s.r.left + s.r.width / 2 < x ? j + 1 : n, 0), l = Math.min(L, zr.width) / 2, base = Math.min(...S.filter(s => s.r.right > x - l + 2 && s.r.left < x + l - 2).map(s => s.r.top)); return {pose: 'dessus', index: i, m: barre(x, base)};
    }
    if (couche && !dedans) { const der = S[S.length - 1]; return {pose: 'pile', index: der && x > der.r.left ? S.length : 0, m: barre(x, zr.bottom - 8)}; }   // planche libre : il reste couché
  }
  const R = S.filter(s => s.pose !== 'dessus' || !deb.length), n = R.reduce((q, s, j) => s.r.left + s.r.width / 2 < x ? j + 1 : q, 0), s = R[n], av = R[n - 1];
  return {pose: '', index: s ? S.indexOf(s) : S.length, m: s ? trait(s.r.left - 3, s.r) : av ? trait(av.r.right + 1, av.r) : trait(zr.left + 20)};
}
/* position enregistrée au moment du dépôt ; renvoie le mot à ajouter au message */
function pose468(b, pose) {
  if (pose == null || b.faceOut || (b.couche466 || '') === pose) return ''; const av = plat466(b);
  if (pose) b.couche466 = pose; else delete b.couche466; return av === !!pose ? '' : pose ? 'couché' : 'redressé';
}
{ const s = document.createElement('style'); s.id = 'css468'; s.textContent = `
#dragGhost{transition:transform .16s;opacity:.88}#dropMark{z-index:121;box-shadow:0 0 0 1px #0B1F44,0 0 12px var(--gold)}
#dragGhost.photo468{transform:none}#dragGhost.couche468{transform:rotate(270deg)}#dragGhost.photo468.couche468{transform:rotate(90deg)}
@media (prefers-reduced-motion:reduce){#dragGhost{transition:none}}`; document.head.appendChild(s); }

if (typeof aide51 === 'function') aide51(function (T) {
  const p = T.flatMap(t => t.topics || []).find(p => p.t === 'Déplacer un livre'); if (!p || !p.steps || p.steps.some(s => s.s468)) return;
  p.steps.push({s468: true, x: 'Entre deux livres debout, le livre déplacé se met debout. Lâché au-dessus d’eux, ou sur une pile, il se couche. Le repère doré vous le montre avant de lâcher.', room: true, sel: ['#viewport']});
  p.v = [...new Set([...(p.v || []), '4.68'])]; p.kw = (p.kw || '') + ' redresser debout coucher horizontal vertical pile';
});
