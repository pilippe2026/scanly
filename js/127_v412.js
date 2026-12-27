/* =====================================================================
   SCANIBOOK V4.12 – EN-TÊTE LISIBLE ET DÉPLACEMENT FLUIDE SUR IPHONE
   1. Bandeau du haut blanc : en mode sombre avec le contraste élevé (réglage iPhone « Augmenter le contraste »),
      la couleur --navy passait au blanc sur toute la page, alors qu'elle sert de fond à l'en-tête et aux messages.
      Correction dans scanly.css (« Contraste élevé »).
   2. Déplacement saccadé : à chaque image, le navigateur reprenait tous les livres du meuble (plus de 500), même ceux
      très loin de l'écran. cull412 (appelée par applyView, js/02_piece.js) masque les livres éloignés ; ils
      réapparaissent avant d'entrer dans l'écran. Mode économie (iPhone, iPad, gros meubles) et hors vue d'ensemble.
   3. panSoon412 / pinch412 : un seul dessin par image, même si le doigt envoie plusieurs positions.
   ===================================================================== */
'use strict';

const CULL412 = {first: null, L: [], px: 0, py: 0, sc: 0, w: 0, h: 0, t: 0};
/* Limites en pixels d'écran autour de la fenêtre : on montre à moins de 0,75 écran, on masque au-delà de 1,25 écran.
   La vue est revue tous les 0,2 écran de déplacement ; pendant le geste on ne fait que montrer, on masque à l'arrêt. */
function cull412(sc, Vw, Vh, idle) {
  const C = CULL412, u = document.getElementById('unit'); if (!u) return;
  const on = document.documentElement.classList.contains('eco52') && curCase !== ALL;
  if (!on) { if (C.L.length) { C.L.forEach(b => { if (b.far) b.el.classList.remove('far412'); }); C.L = []; } if (C.G) { C.G.forEach(g => g.el.classList.remove('far435')); C.G = null; } C.first = null; return; }
  let fresh = false;
  if (C.first !== u.firstChild || (C.L.length && !C.L[0].el.isConnected)) { // meuble redessiné
    fresh = true; C.first = u.firstChild;
    C.L = [...u.querySelectorAll('.book')].map(el => { const x = parseFloat(el.style.left) || 0, y = parseFloat(el.style.top) || 0;
      return {el, x0: x, x1: x + (parseFloat(el.style.width) || 0), y0: y, y1: y + (parseFloat(el.style.height) || 0), far: el.classList.contains('far412')}; });
    // V4.35 : étagères entières (planche, ombres, étiquette) : hors du champ, leur calque graphique n'est plus gardé en mémoire
    const rh = +u.dataset.rowh || 0; C.G = rh ? [...u.querySelectorAll('.rowgrp')].map(el => { const i = +el.dataset.rg - 1; return {el, x0: -1e6, x1: 1e6, y0: 46 + i * rh - 60, y1: 46 + (i + 1) * rh + 60, far: false}; }) : [];
  }
  if (!C.L.length) return;
  const same = !fresh && sc === C.sc && Vw === C.w && Vh === C.h;
  if (same && !idle && Math.abs(VIEW.px - C.px) < Vw * .2 && Math.abs(VIEW.py - C.py) < Vh * .2) return;
  C.px = VIEW.px; C.py = VIEW.py; C.sc = sc; C.w = Vw; C.h = Vh;
  // fenêtre visible, en coordonnées du meuble
  const cx = 768 * VIEW.R - VIEW.px / sc - (parseFloat(u.style.left) || 0), cy = 512 * VIEW.R - VIEW.py / sc - (parseFloat(u.style.top) || 0);
  const box = m => [cx - Vw * (.5 + m) / sc, cx + Vw * (.5 + m) / sc, cy - Vh * (.5 + m) / sc, cy + Vh * (.5 + m) / sc];
  const N = box(.75), F = box(1.25), out = (b, B) => b.x1 < B[0] || b.x0 > B[1] || b.y1 < B[2] || b.y0 > B[3], hide = fresh || idle;
  let late = false;
  for (const b of C.L) {
    if (b.far) { if (!out(b, N)) { b.far = false; b.el.classList.remove('far412'); } }
    else if (out(b, F)) { if (hide) { b.far = true; b.el.classList.add('far412'); } else late = true; }
  }
  const NG = box(.5), FG = box(.8);
  for (const g of C.G || []) {
    if (g.far) { if (!out(g, NG)) { g.far = false; g.el.classList.remove('far435'); } }
    else if (out(g, FG)) { if (hide) { g.far = true; g.el.classList.add('far435'); } else late = true; }
  }
  clearTimeout(C.t); if (late) C.t = setTimeout(rest412, 250);
}
/* geste terminé : on masque ce qui est sorti du champ (si le doigt est encore posé, on attend) */
function rest412() { const C = CULL412, vp = document.getElementById('viewport');
  if (PAN412.raf || Date.now() - PAN412.last < 200) { C.t = setTimeout(rest412, 250); return; }
  if (!vp || !vp.clientWidth) return; cull412(VIEW.k * VIEW.z, vp.clientWidth, vp.clientHeight, true); }

const PAN412 = {raf: 0, last: 0};
function panSoon412() { PAN412.last = Date.now(); if (!PAN412.raf) PAN412.raf = requestAnimationFrame(() => { PAN412.raf = 0; applyView(); }); }
/* pincement : même calcul que la molette (zoomAt), autour du milieu des deux doigts, plus leur déplacement */
function pinch412(f, x, y, dx, dy) {
  const r = VP.getBoundingClientRect(), cx = x - r.left - r.width / 2, cy = y - r.top - r.height / 2, old = VIEW.k * VIEW.z;
  VIEW.z = clamp(VIEW.z * f, Math.min(zMin(), 1), ZMAX81); const n = VIEW.k * VIEW.z / old;
  VIEW.px = cx - (cx - VIEW.px) * n + dx; VIEW.py = cy - (cy - VIEW.py) * n + dy; panSoon412(); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('look', {k412: true, v: ['4.12'], t: 'Contraste élevé et déplacement fluide', s: 'En-tête lisible en mode sombre, pièce 3D qui suit le doigt',
  kw: 'contraste eleve bandeau blanc entete haut illisible sombre iphone saccade latence lent fluide deplacer doigt zoom',
  steps: [
    {x: 'Si l’iPhone est réglé sur « Augmenter le contraste », LibraID renforce ses textes. L’en-tête et les messages gardent leur fond bleu nuit. Vous pouvez choisir Standard ou Élevé dans Paramètres › Contraste.', sel: ['header']},
    {x: 'Glissez un doigt pour vous déplacer dans la pièce, même devant un grand meuble zoomé : seuls les livres proches de l’écran sont dessinés.',
      prep: async () => { if (typeof setView === 'function') setView('lib'); await new Promise(r => setTimeout(r, 250)); }, room: true, sel: ['#viewport']}]});
