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
   SCANIBOOK V2.91 – Proposition de l'IA dans le livre 3D : bouton « Enregistrer ».
   - Après « Identifier avec l'IA », la proposition affiche « Enregistrer » à côté de « Vérifier et
     enregistrer dans la fiche » : les informations trouvées (titre, auteur, série, tome, éditeur, type)
     sont enregistrées tout de suite, sans quitter le livre 3D (‹ › pour enchaîner sur le livre suivant).
   - Enregistrement par le chemin normal de la fiche (avec vos autres modifications), puis contrôle :
     si une information trouvée n'a pas été enregistrée (enregistrement bloqué ou remplacé par une
     recherche ISBN), elle est écrite directement dans le livre.
   SCANIBOOK V2.91 – Zoom dans le livre 3D ; message « Aucun ouvrage sur ce meuble » éphémère.
   - Livre 3D : pincer à deux doigts (iPhone, iPad) ; molette, pincement du pavé tactile ou boutons + / − / 1:1
     (Mac, PC) ; zoom de 100 % à 500 % centré sur les doigts ou la souris. Glisser un doigt fait toujours
     tourner le livre ; toucher ailleurs revient toujours à la fiche (pas après un pincement).
   - Meuble vide : le message « Aucun ouvrage sur ce meuble » s'efface tout seul au bout de 3 secondes.
   - « Photographier une étagère » : la fenêtre s'ouvre d'abord sur le choix du mode (Rafale guidée, appareil
     photo, Photos…) ; l'appareil photo ne s'ouvre qu'après ce choix (avant : il s'ouvrait aussitôt).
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

/* ---------- Proposition de l'IA : « Enregistrer » directement ---------- */
const AI91 = {id: null, f: null, busy: false};
if (typeof fillFields49 === 'function') { const ff91 = fillFields49; fillFields49 = function (f) { AI91.id = NAV.cur; AI91.f = f ? {...f} : null; return ff91.apply(this, arguments); }; }
const MAP91 = {titre: 'title', auteur: 'author', serie: 'series', tome: 'volume', editeur: 'publisher', type: 'type'};
async function saveAI91() {
  const id = NAV.cur, b = books.find(x => x.id === id); if (!b || AI91.busy) return false;
  const f = AI91.id === id ? AI91.f : null; AI91.busy = true;
  try {
    const s = $('#drawer #bSave');
    if (s && typeof s.onclick === 'function') { K89.keep = true; K89.skipped = false; try { await s.onclick.call(s); } catch (e) { console.warn('SCANIBOOK V2.91 enregistrement', e); } finally { K89.keep = false; } }
    const bk = books.find(x => x.id === id) || b; let fix = false;
    if (f) for (const [k, field] of Object.entries(MAP91)) { let v = f[k]; if (v == null || v === '') continue; if (k === 'type' && !TYPES.includes(v)) continue;
      if (k === 'tome') v = parseInt(v) || v; if (String(bk[field] ?? '') !== String(v)) { bk[field] = v; fix = true; } }
    if (fix) { if (bk.title) delete bk.unknown; await saveBook(bk); }
    bookDirty = false; AI91.id = null; AI91.f = null;
    try { renderAll(); } catch (e) {}
    openBook(id, false, true);   // fiche à jour sous le livre 3D (le livre 3D reste affiché)
    toast('✓ ' + T28('Enregistré'));
    return true;
  } finally { AI91.busy = false; }
}
if (typeof msgHTML63 === 'function') { const mh91 = msgHTML63;
  msgHTML63 = function () { let h = mh91.apply(this, arguments);
    if (/data-z63="fiche"/.test(h) && !/data-z91/.test(h)) h = h.replace(/(<button type="button" data-z63="fiche">)/, `<button type="button" class="z91-save" data-z91="save">${esc(T28('Enregistrer'))}</button>$1`);
    return h; }; }
window.addEventListener('click', e => {
  const k = typeof Z55 !== 'undefined' && Z55.open && e.target.closest && e.target.closest('#zoom55 [data-z91="save"]'); if (!k) return;
  e.preventDefault(); e.stopPropagation(); if (typeof Z56 !== 'undefined') Z56.moved = false;
  k.disabled = true; k.innerHTML = '<span class="spin"></span> ' + esc(T28('Enregistrement…'));
  saveAI91();
}, true);
{ const st = document.createElement('style'); st.id = 'css91';
  st.textContent = '#zoom55 .z63-msg .z91-save{background:#c9a24a!important;color:#0b1f44!important;border-color:#c9a24a!important;font-weight:700}\n' +
    /* iPhone couché : la fenêtre du message est basse → les boutons d'abord, le texte ensuite (défilable) */
    '@media (max-height:500px){#zoom55 .z63-msg{display:flex;flex-direction:column}#zoom55 .z63-msg .fiche-tools20{order:-1;margin:0 0 4px;flex-wrap:nowrap}#zoom55 .z63-msg .fiche-tools20 button{padding-top:6px;padding-bottom:6px}}';
  document.head.appendChild(st); }

/* ---------- Zoom dans le livre 3D ---------- */
const ZM91 = {s: 1, tx: 0, ty: 0, P: new Map(), pinch: null, quiet: 0, MAX: 5};
const stage91 = () => { const o = $('#zoom55'); return o && Z55.open ? o.querySelector('.z56-stage') : null; };
function apply91() {
  const st = stage91(); if (!st) return;
  if (ZM91.s <= 1.001) { ZM91.s = 1; ZM91.tx = ZM91.ty = 0; }
  st.style.scale = ZM91.s === 1 ? '' : String(ZM91.s); st.style.translate = ZM91.s === 1 ? '' : `${Math.round(ZM91.tx)}px ${Math.round(ZM91.ty)}px`;
  const o = $('#zoom55'); if (o) { o.classList.toggle('zm91', ZM91.s > 1); const p = o.querySelector('.z91-pct'); if (p) p.textContent = Math.round(ZM91.s * 100) + ' %'; }
}
/* zoom vers s2, le point (px, py) de l'écran restant sous le doigt / la souris */
function zoomAt91(s2, px, py) {
  const st = stage91(); if (!st) return; s2 = clamp(s2, 1, ZM91.MAX);
  const r = st.getBoundingClientRect(), cx = r.left + r.width / 2 - ZM91.tx, cy = r.top + r.height / 2 - ZM91.ty;
  if (px == null) { px = r.left + r.width / 2; py = r.top + r.height / 2; }
  const k = s2 / ZM91.s;
  ZM91.tx = px - cx - k * (px - cx - ZM91.tx); ZM91.ty = py - cy - k * (py - cy - ZM91.ty); ZM91.s = s2;
  const lim = (ZM91.s - 1) * Math.max(innerWidth, innerHeight) * .6; ZM91.tx = clamp(ZM91.tx, -lim, lim); ZM91.ty = clamp(ZM91.ty, -lim, lim);
  apply91();
}
function reset91() { ZM91.s = 1; ZM91.tx = ZM91.ty = 0; ZM91.P.clear(); ZM91.pinch = null; apply91(); }
const zbHTML91 = () => `<div class="z91-zb" data-no-i18n><button type="button" data-zm91="in" aria-label="${esc(T28('Agrandir'))}">+</button><span class="z91-pct">100 %</span><button type="button" data-zm91="out" aria-label="${esc(T28('Réduire'))}">−</button><button type="button" data-zm91="1" aria-label="100 %">1:1</button></div>`;
{ const oz91 = openZoom55;
  openZoom55 = function () { ZM91.s = 1; ZM91.tx = ZM91.ty = 0; ZM91.P.clear(); ZM91.pinch = null;
    const r = oz91.apply(this, arguments);
    try { const o = $('#zoom55'); if (o && Z55.open && o.querySelector('.z56-stage')) {
        if (!IS_TOUCH && !o.querySelector('.z91-zb')) o.insertAdjacentHTML('beforeend', zbHTML91());
        const h = o.querySelector('.z55-hint'); if (h && !h.dataset.z91) { h.dataset.z91 = '1'; h.textContent += ' · ' + T28(IS_TOUCH ? 'pincez pour zoomer' : 'molette ou + / − : zoom'); }
        apply91(); } } catch (e) { console.warn('SCANIBOOK V2.91 zoom', e); }
    return r; }; }
{ const fz91 = fitZoom55; fitZoom55 = function () { const r = fz91.apply(this, arguments); try { apply91(); } catch (e) {} return r; }; }
/* boutons + / − / 1:1 : ne ferment pas le livre 3D */
window.addEventListener('pointerdown', e => { if (Z55.open && e.target.closest && e.target.closest('#zoom55 .z91-zb')) e.stopPropagation(); }, true);
window.addEventListener('click', e => {
  if (!Z55.open || !e.target.closest) return;
  if (Date.now() < ZM91.quiet && e.target.closest('#zoom55')) { e.preventDefault(); e.stopPropagation(); return; }   // fin d'un pincement : pas de retour à la fiche
  const b = e.target.closest('#zoom55 [data-zm91]'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); if (typeof Z56 !== 'undefined') Z56.moved = false;
  const k = b.dataset.zm91; if (k === '1') reset91(); else zoomAt91(ZM91.s * (k === 'in' ? 1.4 : 1 / 1.4));
}, true);
/* molette / pincement du pavé tactile (ctrl + molette) */
window.addEventListener('wheel', e => {
  if (!Z55.open || !stage91() || !e.target.closest || !e.target.closest('#zoom55') || e.target.closest('#zoom55 .z63-msg, #zoom55 .z60-menu')) return;
  e.preventDefault(); e.stopPropagation();
  const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY; zoomAt91(ZM91.s * Math.exp(-d * (e.ctrlKey ? .01 : .0025)), e.clientX, e.clientY);
}, {capture: true, passive: false});
/* pincement à deux doigts (pointeurs) : avant la rotation du livre (V2.56) */
const tgt91 = e => Z55.open && stage91() && e.target.closest && e.target.closest('#zoom55') && !e.target.closest('#zoom55 .z63-top, #zoom55 .z63-msg, #zoom55 .z58-tools, #zoom55 .z60-tools, #zoom55 .z60-menu, #zoom55 .z91-zb, #zoom55 button');
window.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' || !tgt91(e)) return;
  ZM91.P.set(e.pointerId, {x: e.clientX, y: e.clientY});
  if (ZM91.P.size === 2) {
    const [a, b] = [...ZM91.P.values()];
    ZM91.pinch = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: ZM91.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2};
    if (typeof Z56 !== 'undefined') { Z56.drag = null; Z56.moved = true; }   // pas de rotation, pas de fermeture
    $('#zoom55').classList.remove('grab56'); e.stopPropagation();
  } else if (ZM91.P.size > 2) e.stopPropagation();
}, true);
window.addEventListener('pointermove', e => {
  if (!ZM91.P.has(e.pointerId)) return; ZM91.P.set(e.pointerId, {x: e.clientX, y: e.clientY});
  const p = ZM91.pinch; if (!p || ZM91.P.size < 2) return; e.stopPropagation();
  const [a, b] = [...ZM91.P.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  zoomAt91(p.s * d / p.d, mx, my); ZM91.tx += mx - p.mx; ZM91.ty += my - p.my; p.mx = mx; p.my = my; p.s = ZM91.s; p.d = d; apply91();
}, true);
const up91 = e => { if (!ZM91.P.has(e.pointerId)) return; ZM91.P.delete(e.pointerId);
  if (ZM91.pinch) { e.stopPropagation(); ZM91.quiet = Date.now() + 450; if (typeof Z56 !== 'undefined') { Z56.drag = null; Z56.moved = true; } if (ZM91.P.size < 2) ZM91.pinch = null; } };
window.addEventListener('pointerup', up91, true); window.addEventListener('pointercancel', up91, true);
/* Safari iOS : gestes de pincement natifs (gesturestart…) neutralisés dans le livre 3D */
['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => { if (Z55.open && e.target.closest && e.target.closest('#zoom55')) e.preventDefault(); }, {passive: false}));
{ const st = document.createElement('style'); st.id = 'css91z';
  st.textContent = '#zoom55 .z91-zb{position:absolute;right:max(12px,env(safe-area-inset-right));top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;z-index:5;' +
    'background:rgba(11,31,68,.78);border:1px solid rgba(201,162,74,.55);border-radius:14px;padding:6px}' +
    '#zoom55 .z91-zb button{width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:700 20px/1 system-ui;cursor:pointer}' +
    '#zoom55 .z91-zb button[data-zm91="1"]{font-size:12px}#zoom55 .z91-pct{color:#e8d9a8;font:600 11px system-ui;min-width:40px;text-align:center}' +
    '#zoom55.zm91 .z56-stage{animation:none;z-index:0}' +
    /* livre agrandi : il passe sous les boutons et textes du livre 3D, qui restent utilisables */
    '#zoom55.zm91 .z63-top,#zoom55.zm91 .z63-nav,#zoom55.zm91 .z58-tools,#zoom55.zm91 .z60-tools,#zoom55.zm91 .z55-hint,#zoom55.zm91 .z63-msg,#zoom55.zm91 .z60-menu{z-index:4}' +
    '#zoom55.zm91 .z55-hint{position:relative;text-shadow:0 1px 3px #000}';
  document.head.appendChild(st); }

/* ---------- Meuble vide : message éphémère (3 s) ---------- */
const EM91 = {key: null, t: 0, timer: 0};
{ const rr91 = renderRoom;
  renderRoom = function () { const r = rr91.apply(this, arguments);
    try { const m = $('#emptyMsg'); if (m) {
        if (m.style.display === 'block') {
          const key = String(curCase);
          if (EM91.key !== key) { EM91.key = key; EM91.t = Date.now(); m.classList.remove('gone91'); }
          const left = 3000 - (Date.now() - EM91.t);
          if (left <= 0) m.style.display = 'none';
          else { clearTimeout(EM91.timer); EM91.timer = setTimeout(() => { if (EM91.key === key) { m.classList.add('gone91'); setTimeout(() => { if (EM91.key === key && m.classList.contains('gone91')) { m.style.display = 'none'; m.classList.remove('gone91'); } }, 420); } }, left); }
        } else { EM91.key = null; clearTimeout(EM91.timer); m.classList.remove('gone91'); }
      } } catch (e) {}
    return r; }; }
{ const st = document.createElement('style'); st.id = 'css91e'; st.textContent = '#emptyMsg{transition:opacity .4s}#emptyMsg.gone91{opacity:0}'; document.head.appendChild(st); }

/* ---------- Photographier une étagère : choisir le mode d'abord ---------- */
{ const os91 = openScan;
  openScan = function (caseId, mode) {
    const cam = mode === 'cam', args = [...arguments]; if (cam) args[1] = '';
    const r = os91.apply(this, args);
    if (IS_TOUCH) { const d = $('#mbox #camoff > div'); if (d && /Webcam/.test(d.textContent)) d.textContent = T28('Une photo à la fois'); }
    if (cam || $('#mbox #bRaf77')) setTimeout(() => { const b = $('#mbox #bRaf77'); if (!b) return;
      if (!$('#mbox #pick91')) b.insertAdjacentHTML('beforebegin', `<p class="hint" id="pick91" style="margin:6px 0">${esc(T28('Choisissez comment photographier : Rafale guidée (conseillé pour une longue étagère), une photo à la fois, ou des photos déjà prises.'))}</p>`);
      b.scrollIntoView({block: 'nearest'}); }, 30);
    return r; }; }
$('#fabCam').onclick = () => openScan();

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
    const z = all.find(x => (x.steps || []).some(st => st.s63 && /messages de l’IA/.test(st.x || '')));
    if (z && !z.steps.some(st => st.s91b)) { z.steps.push({s91b: true, x: 'Après « Identifier avec l’IA », la proposition affiche « Enregistrer » : les informations trouvées (titre, auteur, série, tome, éditeur, type) sont enregistrées tout de suite, sans quitter le livre 3D ; ‹ › passe ensuite au livre suivant. « Vérifier et enregistrer dans la fiche » ouvre la fiche pour les relire avant d’enregistrer.'}); z.v = [...new Set([...(z.v || []), '2.91'])]; }
    const z3 = all.find(x => /zoom3d/.test(x.kw || ''));
    if (z3 && z3.steps && !z3.steps.some(st => st.s91z)) { z3.steps.push({s91z: true, x: IS_TOUCH ? 'Pincez à deux doigts pour zoomer dans le livre 3D (jusqu’à 500 %), écartez ou rapprochez les doigts pour régler. Un doigt fait toujours tourner le livre ; un simple toucher ailleurs ramène à la fiche.' : 'Zoomez dans le livre 3D avec la molette (ou en pinçant le pavé tactile), ou avec les boutons + et − à droite ; 1:1 revient à 100 %. Le zoom suit la souris, jusqu’à 500 %.'});
      z3.kw = (z3.kw || '') + ' zoomer pincer agrandir molette'; z3.v = [...new Set([...(z3.v || []), '2.91'])]; }
    const ph = all.find(x => x.t === 'Photographier une étagère');
    if (ph && ph.steps && !ph.steps.some(st => st.s91p)) { ph.steps.push({s91p: true, x: '« Photographier une étagère » ouvre d’abord le choix : Rafale guidée, une photo à la fois (appareil photo) ou des photos déjà prises (Photos…). L’appareil photo ne s’ouvre qu’après votre choix.'}); ph.v = [...new Set([...(ph.v || []), '2.91'])]; }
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
