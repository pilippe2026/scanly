/* =====================================================================
   SCANIBOOK V2.50 – TRANCHES PLUS NETTES + LIVRE QUI SORT DE LA BIBLIOTHÈQUE
   1. Netteté : les tranches sont désormais enregistrées jusqu'à SPINE_H px de haut (01_base.js),
      au lieu de 280 à 340 px après un recadrage : plus de détails dans la pièce 3D et la fiche.
      « Rendre les tranches plus nettes » (Paramètres) redécoupe les tranches déjà enregistrées
      dans la photo d'origine conservée (même cadre, même taille du livre), une photo à la fois
      pour ménager la mémoire de l'iPhone. Seules les tranches qui y gagnent vraiment sont remplacées.
   2. Quand on ouvre la fiche d'un livre (depuis n'importe quel onglet, la recherche ou la pièce),
      le livre sort de son étagère dans la pièce 3D, visible à côté de la fiche (Mac, PC, iPad paysage)
      ou au-dessus d'elle (iPhone, iPad portrait). À la fermeture : retour à l'onglet et à la vue d'avant.
   ===================================================================== */
'use strict';
/* livres dont la tranche peut être redécoupée dans la photo d'origine */
function sharpCandidates49(list) {
  return list.filter(b => b.spineImg && Array.isArray(b.quad) && b.quad.length === 4 && b.srcRef && b.srcRef.imp && !b.srcRef.orig
    && imports.some(i => i.id === b.srcRef.imp && i.hd && i.hd[b.srcRef.pi || 0]));
}
/* redécoupe : renvoie true si la tranche a été remplacée */
async function sharpenOne49(b, hdImg) {
  const Q = quadPx(b.quad, hdImg), dd = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]);
  const hpx = (dd(Q[0], Q[3]) + dd(Q[1], Q[2])) / 2, can = Math.min(hpx, SPINE_H);
  const old = await srcToImg(b.spineImg), oldH = old.naturalHeight || 0;
  if (can < oldH * 1.2 || can < 60) return false;   // rien à gagner (déjà net, ou photo d'origine trop petite)
  const sp = extractQuad(hdImg, Q);
  b.spineImg = sp.crop;   // même cadre : couleur et dimensions du livre inchangées
  return true;
}
async function sharpenSpines49(list, btn) {
  const L = sharpCandidates49(list);
  if (!L.length) return toast(T28('Aucune tranche à améliorer : elles sont déjà nettes ou la photo d\'origine n\'est plus disponible.'), 5000);
  if (!await safetyPoint18('Avant amélioration de la netteté des tranches')) return;
  const groups = new Map(); L.forEach(b => { const k = b.srcRef.imp + '|' + (b.srcRef.pi || 0); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(b); });
  const lbl = btn ? btn.innerHTML : ''; let n = 0, done = 0;
  try {
    for (const [k, G] of groups) {
      const [id, pi] = k.split('|'), imp = imports.find(i => i.id === id);
      let hd = null; try { hd = await srcToImg(imp.hd[+pi]); } catch (e) { done += G.length; continue; }
      for (const b of G) { try { if (await sharpenOne49(b, hd)) { await DB.put('books', b); n++; } } catch (e) { console.warn('LibraID netteté', e); }
        done++; if (btn) btn.innerHTML = `<span class="spin"></span> ${done}/${L.length}`; if (done % 6 === 0) await sleep(0); }
      hd.src = ''; hd = null; await sleep(30);   // libère la photo avant la suivante (mémoire iPhone)
    }
  } finally { if (btn) btn.innerHTML = lbl; }
  renderAll();
  toast(n ? T28('{0} tranche(s) rendue(s) plus nette(s) à partir des photos d\'origine.').replace('{0}', n) : T28('Les tranches sont déjà à la meilleure netteté possible.'), 6000);
  return n;
}
{ const o = openSettings; openSettings = function () { const r = o.apply(this, arguments);
    const st = document.querySelector('#pStraight');
    if (st && !document.querySelector('#pSharp49')) {
      st.insertAdjacentHTML('afterend', `<button class="btn s" id="pSharp49" title="${esc(T28('Redécoupe les tranches dans les photos d\'origine conservées, en meilleure résolution (même cadre, même taille de livre)'))}">${T28('Rendre les tranches plus nettes')}</button>`);
      $('#pSharp49').onclick = e => sharpenSpines49(books.filter(b => !b.wish), e.currentTarget);
    }
    return r; }; }

/* ---------- 2. Le livre ouvert sort de la bibliothèque ---------- */
const OUT49 = {saved: null, id: null, t: 0, keep: false};
const curView49 = () => ($('.view.on')?.id || 'v-lib').slice(2);
const peekLayout49 = () => innerWidth <= 900 && innerHeight >= 560;   // fiche plein écran : on la descend pour voir la pièce au-dessus
function visibleRoom49() {
  const v = VP.getBoundingClientRect(), d = $('#drawer'); const r = {l: v.left, t: v.top, r: v.right, b: v.bottom};
  if (d && d.classList.contains('on')) {
    if (document.body.classList.contains('peek49')) r.b = Math.min(r.b, parseFloat(getComputedStyle(d).top) || r.b);
    else if (d.offsetWidth < innerWidth - 4) r.r = Math.min(r.r, innerWidth - d.offsetWidth);
    else return null; }
  return r.r - r.l > 120 && r.b - r.t > 90 ? r : null;
}
function frameBook49(el) {
  const vis = visibleRoom49(); if (!vis) return;
  const er = el.getBoundingClientRect(), m = 12;
  if (er.left >= vis.l + m && er.right <= vis.r - m && er.top >= vis.t + m && er.bottom <= vis.b - m && er.height > (vis.b - vis.t) * .3) return;   // déjà bien visible et assez grand : la caméra ne bouge pas
  const b = stageBox([el]), bh = b.y1 - b.y0, cx = (b.x0 + b.x1) / 2, half = Math.max(bh * 1.1, (b.x1 - b.x0) * 5);
  const box = {x0: cx - half, x1: cx + half, y0: b.y0 - bh * .45, y1: b.y1 + bh * .3}, vw = vis.r - vis.l, vh = vis.b - vis.t, v = VP.getBoundingClientRect();
  VIEW.z = clamp(Math.min(.92 * vw / ((box.x1 - box.x0) * VIEW.k), .86 * vh / ((box.y1 - box.y0) * VIEW.k)), Math.min(zMin(), 1), IS_TOUCH ? 3.5 : 6);   // zoom limité sur tablette / téléphone (mémoire)
  const zMax = IS_TOUCH ? 3.5 : 6;
  // près d'un bord de la pièce, la vue ne peut pas glisser assez loin : on zoome un peu plus jusqu'à ce que le livre soit dans la zone visible
  for (let k = 0; k < 6; k++) {
    const sc = VIEW.k * VIEW.z, R = VIEW.R;
    VIEW.px = -((box.x0 + box.x1) / 2 - 768 * R) * sc + ((vis.l + vis.r) / 2 - (v.left + v.right) / 2);
    VIEW.py = -((box.y0 + box.y1) / 2 - 512 * R) * sc + ((vis.t + vis.b) / 2 - (v.top + v.bottom) / 2);
    applyView();
    const r = el.getBoundingClientRect();
    if ((r.left >= vis.l && r.right <= vis.r && r.top >= vis.t && r.bottom <= vis.b) || VIEW.z >= zMax - 1e-6) break;
    VIEW.z = Math.min(zMax, VIEW.z * 1.3);
  }
}
function addPin49(el) {
  if ($('#unit .pin49')) return;
  const pin = document.createElement('div'); pin.className = 'locpin20 pin49'; pin.setAttribute('aria-hidden', 'true'); pin.textContent = '▼';
  pin.style.left = (parseFloat(el.style.left) + parseFloat(el.style.width) / 2) + 'px'; pin.style.top = (parseFloat(el.style.top) - 56) + 'px'; $('#unit').appendChild(pin);
}
function clearOut49() {
  $$('#unit .book.out49').forEach(x => x.classList.remove('out49'));
  $$('#unit .pin49').forEach(x => x.parentNode && x.parentNode.removeChild(x));
}
function pullOut49(b) {
  clearOut49(); OUT49.id = null;
  if (!b || (b.wish && !CAM.ghost) || caseOf(b) === NONE) return false;
  if (!OUT49.saved) OUT49.saved = {view: curView49(), z: VIEW.z, px: VIEW.px, py: VIEW.py, curCase, wide: innerWidth > innerHeight};
  if (curView49() !== 'lib') setView('lib');
  if (curCase !== ALL && curCase !== caseOf(b)) { curCase = caseOf(b); renderRoom(true); }
  document.body.classList.add('out49on'); document.body.classList.toggle('peek49', peekLayout49());
  const el = $(`#unit .book[data-id="${b.id}"]`); if (!el) return false;
  OUT49.id = b.id; el.classList.add('out49'); addPin49(el);
  frameBook49(el);
  return true;
}
function putBack49() {
  clearOut49(); OUT49.id = null; document.body.classList.remove('out49on', 'peek49');
  const s = OUT49.saved; OUT49.saved = null; if (!s || OUT49.keep) { OUT49.keep = false; return; }
  if (s.curCase !== curCase) { curCase = s.curCase; renderRoom(); }
  VIEW.z = s.z; VIEW.px = s.px; VIEW.py = s.py; applyView(s.wide !== innerWidth > innerHeight ? 'reset' : null); // V4.42 : écran tourné pendant la lecture de la fiche
  if (s.view !== 'lib' && curView49() === 'lib') setView(s.view);
}
{  ficheApres(function (idOrBook, isNew = false) {
  try { if (!isNew && $('#drawer').classList.contains('on')) { const id = typeof idOrBook === 'string' ? idOrBook : idOrBook && idOrBook.id; clearTimeout(OUT49.t); pullOut49(books.find(x => x.id === id)); } }
    catch (e) { console.warn('LibraID sortie du livre', e); }
}); }
/* fermeture de la fiche (×, Retour, voile, Échap, balayage…) : on observe le tiroir lui-même */
new MutationObserver(() => {
  if ($('#drawer').classList.contains('on') || !(OUT49.saved || OUT49.id)) return;
  clearOut49(); clearTimeout(OUT49.t);
  // petit délai : une fenêtre d'outil peut rouvrir la fiche juste après (on ne change alors pas d'onglet)
  OUT49.t = setTimeout(() => { if (!$('#drawer').classList.contains('on')) putBack49(); }, 160);
}).observe($('#drawer'), {attributes: true, attributeFilter: ['class']});
{ const o = showInRoom; showInRoom = function () { OUT49.keep = true; clearTimeout(OUT49.t); putBack49(); return o.apply(this, arguments); }; }
/* après un nouveau rendu de la pièce (enregistrement, filtre…), le livre reste sorti */
{ const o = renderRoom; renderRoom = function () { const r = o.apply(this, arguments);
    if (OUT49.id && $('#drawer').classList.contains('on')) { const el = $(`#unit .book[data-id="${OUT49.id}"]`); if (el) { el.classList.add('out49'); addPin49(el); } }
    return r; }; }
