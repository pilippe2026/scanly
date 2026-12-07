/* =====================================================================
   SCANIBOOK V2.64 – LE LIVRE 3D RESPECTE LES PROPORTIONS DES PHOTOS
   Avant, le livre de la fiche (et donc le livre agrandi en 3D) avait toujours la même
   forme : largeur fixe, hauteur = 1,5 × largeur, épaisseur devinée (14 à 44 px). La photo
   de la tranche était étirée à 100 % × 100 % sur cette face : une tranche fine de BD
   devenait large et déformée, alors que les outils (détourage, redresser…) la montrent juste.
   Maintenant :
   - l'épaisseur du livre = hauteur × (largeur / hauteur de la photo de tranche) ;
   - la largeur de la couverture = hauteur × (largeur / hauteur de la photo de couverture,
     sinon du dos du livre) ;
   la photo s'affiche donc à son ratio d'origine, sans aucun étirement.
   Léger : les proportions sont lues une seule fois par image (mémorisées), la fiche
   s'affiche tout de suite et le livre prend sa forme exacte dès que l'image est lue
   (les faces existantes sont simplement redimensionnées, rien n'est ajouté) : compatible
   avec le mode économie V2.52 et les anciens iOS.
   ===================================================================== */
'use strict';
const RAT64 = new Map(), PEND64 = new Map();   // clé image -> largeur / hauteur ; lectures en cours
const key64 = s => s ? (s.length > 200 ? s.length + ':' + s.slice(0, 64) + s.slice(-64) : s) : '';
function ratio64(src) { const k = key64(src); return k && RAT64.has(k) ? RAT64.get(k) : undefined; }
function load64(src) {
  const k = key64(src); if (!k) return Promise.resolve(null);
  if (RAT64.has(k)) return Promise.resolve(RAT64.get(k));
  if (PEND64.has(k)) return PEND64.get(k);
  const pr = new Promise(res => { const im = new Image(); let done = false;
    const end = v => { if (done) return; done = true; RAT64.set(k, v); im.onload = im.onerror = null; res(v); };
    im.onload = () => end(im.naturalWidth > 0 && im.naturalHeight > 0 ? im.naturalWidth / im.naturalHeight : null);
    im.onerror = () => end(null);
    setTimeout(() => { if (!done) { done = true; res(null); } }, 8000);   // image trop lente : on garde la forme par défaut, on réessaiera
    im.src = src; }).then(v => { PEND64.delete(k); return v; });
  PEND64.set(k, pr); return pr;
}
const coverSrc64 = b => b.cover || b.backCover || '';
/* dimensions du livre de la fiche, d'après les photos quand leurs proportions sont connues */
function dims64(b) {
  const W0 = b.type === 'Manga' ? 116 : 130, H0 = Math.round(W0 * 1.5), MAXW = 150, MAXH = 200;
  let W = W0, H = H0, exact = {cover: false, spine: false};
  const cr = b.dimL && b.dimH ? b.dimL / b.dimH : coverSrc64(b) && !b.faceOut ? ratio64(coverSrc64(b)) : null;   // V3.13 : dimensions saisies d'abord
  if (cr && cr > .3 && cr < 2.5) {
    H = H0; W = H * cr;
    if (W > MAXW) { W = MAXW; H = W / cr; }
    if (H > MAXH) { H = MAXH; W = H * cr; }
    W = Math.round(W); H = Math.round(H); exact.cover = true;
  }
  let D = Math.round(clamp(b.faceOut ? 26 : bookDims(b).w * .9, b.spineImg ? 20 : 14, 44));
  const sr = b.spineImg ? ratio64(spineURL(b)) : null;
  if (b.dimE && b.dimH) { D = Math.max(3, Math.round(H * b.dimE / b.dimH * 10) / 10); if (D > W * 1.6) D = Math.round(W * 1.6); exact.spine = true; }
  else if (sr && sr > 0) { D = Math.max(3, Math.round(H * sr * 10) / 10); if (D > W * 1.6) D = Math.round(W * 1.6); exact.spine = true; }
  return {W, H, D, exact};
}
viewer3D = function (b) {
  const {W, H, D} = dims64(b), col = colOf(b), tc = txtCol(col);
  const pages = 'repeating-linear-gradient(90deg,#f6efdf 0 1px,#e0d4bb 1px 2px)', pagesH = 'repeating-linear-gradient(180deg,#f6efdf 0 1px,#e0d4bb 1px 2px)';
  const f = (cls, w, h, tf, bg, inner = '') => `<i class="fc ${cls}" style="width:${w}px;height:${h}px;left:${(W - w) / 2}px;top:${(H - h) / 2}px;transform:${tf};background:${bg}">${inner}</i>`;
  const ry49 = b.spineImg && !b.cover && !b.faceOut ? 64 : 28;
  const ins = Math.min(3, Math.floor(D / 3));   // retrait des pages (aucun pour un livre très fin)
  return `<div class="b3v" id="b3v" data-ry="${ry49}" data-id64="${esc(b.id || '')}" title="Fais tourner le livre à la souris" style="position:relative;--ry:${ry49}deg"><div class="b3v-shadow"></div><div class="bx in" style="width:${W}px;height:${H}px">
    ${f('front', W, H, `translateZ(${D / 2}px)`, `linear-gradient(135deg,${col},${shade(col, .62)})`, `<div class="ftx" style="color:${tc}">${esc(dispTitle(b))}<small>${esc(b.author || '')}</small></div>${b.cover ? `<img src="${esc(b.cover)}" alt="" onerror="this.remove()">` : ''}`)}
    ${f('back', W, H, `rotateY(180deg) translateZ(${D / 2}px)`, `linear-gradient(135deg,${shade(col, .8)},${shade(col, .6)})`, b.backCover ? `<img src="${esc(b.backCover)}" alt="" onerror="this.remove()">` : '')}
    ${f('spine', D, H, `rotateY(-90deg) translateZ(${W / 2}px)`, b.spineImg ? `url('${spineURL(b)}') center/100% 100% no-repeat,${col}` : `linear-gradient(90deg,${shade(col, .7)},${shade(col, 1.08)} 50%,${shade(col, .72)})`, b.spineImg ? '' : `<div class="stx" style="color:${tc}">${esc(b.series && b.volume ? b.series + ' ' + b.volume : dispTitle(b))}</div>`)}
    ${f('pages', D, H - 2 * ins, `rotateY(90deg) translateZ(${W / 2 - ins}px)`, pages)}
    ${f('top', W - 2 * ins, D, `rotateX(90deg) translateZ(${H / 2 - ins}px)`, pagesH)}
    ${f('bottom', W - 2 * ins, D, `rotateX(-90deg) translateZ(${H / 2 - ins}px)`, pagesH)}
  </div></div>`;
};
/* forme exacte dès que les proportions sont lues : on redimensionne les faces du livre déjà affiché
   (le même élément .bx est gardé : la rotation à la souris / au doigt continue de fonctionner) */
function reshape64(b) {
  const v = $('#b3v'); if (!v || v.dataset.id64 !== String(b.id || '')) return false;
  const bx = v.querySelector('.bx'), t = document.createElement('div'); t.innerHTML = viewer3D(b);
  const nb = t.querySelector('.bx'); if (!bx || !nb) return false;
  if (bx.style.width === nb.style.width && bx.style.height === nb.style.height && bx.querySelector('.fc.spine')?.style.width === nb.querySelector('.fc.spine')?.style.width) return false;
  bx.style.width = nb.style.width; bx.style.height = nb.style.height;
  const old = {}; bx.querySelectorAll('.fc').forEach(x => { old[x.className] = x; });
  nb.querySelectorAll('.fc').forEach(x => { const o = old[x.className]; if (!o) return; ['width', 'height', 'left', 'top', 'transform'].forEach(p => { o.style[p] = x.style[p]; }); });
  /* livre agrandi en 3D déjà ouvert sur ce livre : on le reconstruit à la nouvelle forme */
  try { if (typeof Z55 !== 'undefined' && Z55.open && typeof faces56 === 'function' && typeof Z56 !== 'undefined') { const d = faces56(); if (d) { Z56.dims = d; fitZoom55(); } } } catch (e) {}
  return true;
}
function fit64(b) {
  if (!b) return;
  const need = [];
  if (b.spineImg) { const u = spineURL(b); if (u && ratio64(u) === undefined) need.push(load64(u)); }
  const c = coverSrc64(b); if (c && !b.faceOut && ratio64(c) === undefined) need.push(load64(c));
  if (need.length) Promise.all(need).then(() => { try { reshape64(b); } catch (e) { console.warn('SCANIBOOK V2.64', e); } });
}
/* la fiche (et le livre précédent / suivant) : on lit les proportions des photos du livre affiché */
if (typeof initViewer === 'function') {
  const initViewerBefore64 = initViewer;
  initViewer = function () {
    const r = initViewerBefore64.apply(this, arguments);
    try { const v = $('#b3v'), id = v && v.dataset.id64, b = id && (books.find(o => String(o.id) === id) || (window.curBook64 && window.curBook64.id === id ? window.curBook64 : null)); if (b) fit64(b); } catch (e) {}
    return r;
  };
}
/* fiche d'un livre pas encore enregistré (scan) : on garde une référence pour lire ses photos */
if (typeof openBook === 'function') {
  const openBookBefore64 = openBook;
  openBook = function (idOrBook, isNew) {
    try { window.curBook64 = isNew && idOrBook && typeof idOrBook === 'object' ? idOrBook : null; } catch (e) {}
    const r = openBookBefore64.apply(this, arguments);
    try { const v = $('#b3v'), b = window.curBook64 || (v && books.find(o => String(o.id) === v.dataset.id64)); if (b) fit64(b); } catch (e) {}
    return r;
  };
}

/* ---------- Aide intégrée (bibliothèque d'aide + visite guidée) ---------- */
if (typeof themes51 === 'function') {
  const themesBefore64 = themes51;
  themes51 = function () {
    const T = themesBefore64(), all = T.flatMap(t => t.topics || []);
    const tp = all.find(p => /zoom3d/.test(p.kw || ''));
    if (tp && tp.steps && !tp.steps.some(s => s.s64)) {
      tp.steps.push({s64: true, x: 'Le livre 3D garde les vraies proportions de vos photos : son épaisseur suit la photo de la tranche et sa largeur celle de la couverture. La tranche s’affiche donc comme dans les outils (détourage, redresser…), sans être élargie ni déformée. Après un recadrage, le livre prend aussitôt sa nouvelle forme.',
        prep: async () => { if (typeof zoom61 === 'function') await zoom61(); else { await fiche51('#b3v'); try { openZoom55(); } catch (e) {} await wait51(200); } },
        sel: ['#zoom55 .z56-stage', '#drawer #b3v', '#drawer']});
      tp.kw = (tp.kw || '') + ' ratio proportions deforme etire elargi epaisseur forme';
      tp.v = [...new Set([...(tp.v || []), '2.64'])];
    }
    return T;
  };
}
