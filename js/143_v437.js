/* =====================================================================
   LibraID V4.37 – VUE D'ENSEMBLE NETTE QUAND ON ZOOME (iPhone, iPad, mode économie)
   Pour tenir en mémoire, la vue d'ensemble dessine des livres tout petits (pièce plafonnée, tranches de 200 px) : agrandis par le
   zoom, ils devenaient flous. Au repos, sharp437 pose par-dessus une copie des seuls livres à l'écran (et des plaques et numéros
   d'étagère), dessinée à la taille réelle de l'écran avec les photos entières. Coût : un calque de la taille de l'écran.
   - Pendant un geste, la copie suit la pièce (move437) ; elle est refaite 160 ms après l'arrêt (idle435, js/141_v435.js).
   - La copie ne reçoit aucun toucher et disparaît dès que la pièce change (MutationObserver, renderRoom → drop437).
   - Vue de face seulement : en 3D gauche / droite la pièce est inclinée.
   ===================================================================== */
'use strict';
const HD437 = {el: null, sc: 0, px: 0, py: 0, run: 0, mo: null, css: false, t: 0, made: 0}, PIX437 = 130; // hauteur (px d'écran) au-delà de laquelle 200 px ne suffisent plus

function drop437() { HD437.run++; if (HD437.mo) HD437.mo.disconnect(); if (HD437.el) { HD437.el.remove(); HD437.el = null; } }
function move437() { const H = HD437; if (!H.el) return; const S = VIEW.k * VIEW.z / H.sc;
  H.el.style.transform = `translate(${(VIEW.px - S * H.px).toFixed(1)}px,${(VIEW.py - S * H.py).toFixed(1)}px) scale(${S.toFixed(4)})`; }
function later437(ms) { clearTimeout(HD437.t); HD437.t = setTimeout(sharp437, ms); }
function cam437() { if (HD437.el) drop437(); later437(850); } // la pièce tourne pendant 0,7 s

/* Les règles de scanly.css écrites pour « #unit .book… » valent aussi pour la copie */
function css437() { if (HD437.css) return; HD437.css = true; const out = [];
  const walk = L => { for (const r of L) { const s = r.selectorText;
    if (s) { const m = s.split(',').filter(x => /#unit \.(book|plaque|rowtag37)/.test(x)).map(x => x.replace('#unit ', '#hd437 ')); if (m.length) out.push(m.join(',') + '{' + r.style.cssText + '}'); }
    else if (r.media && r.cssRules && matchMedia(r.media.mediaText).matches) walk(r.cssRules); } };
  for (const sh of document.styleSheets) try { walk(sh.cssRules); } catch (e) {}
  out.push('#hd437{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;transform-origin:50% 50%}#hd437>div{position:absolute;transform-style:flat}#hd437 .book>.fr{border-top-width:.7px!important;border-radius:1px 1px 0 0!important}#hd437 *{animation:none!important;transition:none!important}');
  const st = document.createElement('style'); st.id = 'css437'; st.textContent = out.join('\n'); document.head.appendChild(st); }

async function sharp437() {
  const H = HD437, u = $('#unit'), all = curCase === ALL && eco435() && $('#v-lib').classList.contains('on');
  if (!all || CAM.view !== 'front' || drag || !u.firstChild) { if (H.el) drop437(); return; }
  if (PAN412.raf || Date.now() - PAN412.last < 150) return later437(160);
  const sc = VIEW.k * VIEW.z, dpr = window.devicePixelRatio || 1, px = VIEW.px, py = VIEW.py, V = VP.getBoundingClientRect(), O = u.getBoundingClientRect(), Wu = parseFloat(u.style.width) || 1;
  if (!V.width) return;
  if (Math.abs(O.width / Wu / sc - 1) > .01) return later437(300); // la pièce finit de tourner
  if (H.el && Math.abs(H.sc - sc) < 1e-6 && H.px === VIEW.px && H.py === VIEW.py) return;
  // partie visible (plus une petite marge) en coordonnées du meuble
  const m = .12, x0 = (V.left - O.left - V.width * m) / sc, x1 = (V.right - O.left + V.width * m) / sc, y0 = (V.top - O.top - V.height * m) / sc, y1 = (V.bottom - O.top + V.height * m) / sc;
  const L = [], n = s => parseFloat(s) || 0; let big = 0;
  for (const e of u.children) { const bk = e.classList.contains('book'); if (!bk && !e.matches('.plaque,.rowtag37')) continue;
    const s = e.style, x = n(s.left), y = n(s.top), w = n(s.width) || 400, h = n(s.height) || 60, xl = bk ? x : x - w / 2;
    if (xl > x1 || xl + w < x0 || y > y1 || y + h < y0) continue;
    if (bk) { if (e.matches('.dim,.ghost,.loaned')) continue; big = Math.max(big, (e.classList.contains('plat466') ? w : h) * sc * dpr); } // à demi transparents : la copie les assombrirait
    L.push(e); }
  if (big <= PIX437) { if (H.el) drop437(); return; }
  const run = ++H.run, by = new Map(books.map(b => [b.id, b])), box = document.createElement('div'), jobs = [];
  for (const e of L) { const c = e.cloneNode(true); c.removeAttribute('title'); ['id', 'case', 'row', 'goto'].forEach(k => delete c.dataset[k]);
    if (e.classList.contains('book')) { const b = by.get(e.dataset.id), f = c.querySelector('.fr');
      if (f && b && CAM.photo && !b.faceOut && hasImg360(b, 'spineImg')) { f.dataset.b = b.id; jobs.push([f, THUMB98.full(b)]); } }
    box.appendChild(c); }
  // photos décodées avant d'être montrées : rien ne clignote
  const one = async () => { while (jobs.length && run === H.run) { const [f, src] = jobs.shift(), im = new Image(); im.decoding = 'async'; im.src = src;
    try { await im.decode(); } catch (e) { continue; } const col = f.style.backgroundColor; f.classList.add('ph'); f.style.background = `url("${src}") center/100% 100% no-repeat,${/^(|initial|transparent)$/.test(col) ? colOf(by.get(f.dataset.b)) : col}`; } };
  await Promise.all([one(), one(), one(), one()]);
  if (run !== H.run || curCase !== ALL) return;
  css437(); const el = document.createElement('div'); el.id = 'hd437'; el.setAttribute('aria-hidden', 'true');
  box.style.left = (O.left - V.left) / sc + 'px'; box.style.top = (O.top - V.top) / sc + 'px'; box.style.zoom = sc; // « zoom » agrandit la mise en page (texte et photos redessinés nets), pas l'image
  el.appendChild(box); const old = H.el; Object.assign(H, {el, sc, px, py}); // position au moment du calcul : move437 rattrape un geste commencé entre-temps
  VP.appendChild(el); if (old) old.remove(); H.made++; move437();
  if (!H.mo) H.mo = new MutationObserver(() => { drop437(); later437(200); });
  H.mo.disconnect(); H.mo.observe(u, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style']});
}

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('look', {k437: true, v: ['4.37'], t: 'Vue d’ensemble nette', s: 'Zoomez pour lire les tranches de tous vos meubles',
  kw: 'vue ensemble zoom flou net nettete tranche photo iphone ipad lire titre',
  steps: [{x: 'Dans la « Vue d’ensemble », zoomez puis levez les doigts : les livres à l’écran deviennent nets en un instant, avec leur vraie photo.',
    prep: async () => { if (typeof setView === 'function') setView('lib'); await new Promise(r => setTimeout(r, 250)); }, sel: ['#caseBar', '#viewport']}]});
