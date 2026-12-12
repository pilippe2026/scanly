/* =====================================================================
   SCANIBOOK V2.76 – Sélectionner une série de livres pour la déplacer.
   Avant : en mode Sélection, il fallait toucher les livres un par un, et le livre choisi
   n'était entouré que d'un fin liseré bleu, presque invisible (surtout sur iPhone, où la
   barre bleue cachait aussi une partie des étagères) : on ne savait pas ce qui était choisi.
   Maintenant :
   - repère net sur chaque livre choisi : tranche teintée de bleu avec une grosse coche ✓ et un
     contour lumineux ; les autres livres sont atténués tant qu'une sélection existe ;
   - la barre bleue liste les titres choisis (toucher un titre le retire) et se replie (▾) pour
     dégager les étagères ;
   - trois façons de choisir (boutons en haut de la barre) :
       ☝ Un par un      : toucher un livre le coche / le décoche (comme avant) ;
       ⇥ Du 1er au dernier : toucher le premier livre de la série puis le dernier ; tous les
                          livres entre les deux sont choisis, même sur plusieurs étagères ;
       ▭ Fenêtre        : glisser le doigt (ou la souris) pour tracer un cadre ; les livres
                          dans le cadre sont choisis (aperçu pendant le tracé). Deux doigts
                          zooment toujours.
     Sur ordinateur : Maj+clic choisit aussi tout depuis le dernier livre touché ;
   - le déplacement vers une autre étagère ou un autre meuble se fait comme avant (barre bleue),
     en une seule étape d'historique ↶.
   Performances (règles V2.52/V2.74) : aucun calque 3D ajouté ; la teinte est un pseudo-élément
   dans la face avant ; l'atténuation n'est pas animée ; la fenêtre mémorise la position des
   livres une seule fois au début du tracé.
   ===================================================================== */
'use strict';
const S76 = {mode: 'tap', anchor: null, min: false, rect: null, noClick: 0};
try { const m = sessionStorage.getItem('scanly_sel76'); if (m === 'range' || m === 'win') S76.mode = m; } catch (e) {}

(function css76() {
  const s = document.createElement('style'); s.id = 'css76';
  s.textContent = `
#unit .book.sel>.fr{outline:4px solid #3fd3ff;outline-offset:1px;box-shadow:0 0 0 2px #fff,0 0 22px 6px rgba(63,211,255,.85)}
#unit .book.sel>.fr::after,#unit .book.pre76>.fr::after,#unit .book.anc76>.fr::after{content:'✓';position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:flex-start;justify-content:center;padding-top:6px;
  background:linear-gradient(180deg,rgba(20,150,230,.78),rgba(20,150,230,.5));color:#fff;font:900 22px/1 system-ui,-apple-system,sans-serif;text-shadow:0 1px 3px #0009;pointer-events:none;z-index:3}
#unit .book.pre76:not(.sel)>.fr::after{background:rgba(63,211,255,.42);content:'+'}
#unit .book.anc76>.fr::after{content:'1er';font-size:15px;background:linear-gradient(180deg,rgba(232,170,40,.92),rgba(232,170,40,.6))}
#unit .book.anc76>.fr{outline:4px solid #ffc94a;outline-offset:1px;box-shadow:0 0 0 2px #fff,0 0 22px 6px rgba(255,201,74,.85)}
html.sel76 #unit .book:not(.sel):not(.pre76):not(.anc76){opacity:.42;transition:none}
html.sel76.eco52 #unit .book.sel{transform:translateY(-6px)!important}
#selBar .m76{display:flex;gap:4px;flex:1 1 100%;align-items:center;flex-wrap:wrap}
#selBar .m76 button{border:1px solid #ffffff40;background:#ffffff14;color:#fff;border-radius:999px;padding:5px 11px;font:600 12px/1.2 var(--fB,system-ui);cursor:pointer;min-height:32px}
#selBar .m76 button.on{background:#3fd3ff;border-color:#3fd3ff;color:#04223a}
#selBar .m76 .sp76{flex:1}
#selBar #min76{min-width:36px;padding:5px 8px}
#selBar .tip76{flex:1 1 100%;color:#c9e9ff;font-size:12px}
#selBar .ch76{flex:1 1 100%;display:flex;gap:5px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:2px 0 4px;max-width:100%}
#selBar .ch76 button{flex:0 0 auto;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:0;border-radius:999px;background:#3fd3ff;color:#04223a;font:600 12px/1.2 var(--fB,system-ui);padding:5px 10px;cursor:pointer}
#selBar .ch76 button::after{content:' ✕';opacity:.7}
#selBar .ch76 .more76{background:#ffffff22;color:#fff}
#selBar .ch76 .more76::after{content:''}
#selBar.min76>*:not(.m76):not(.tip76){display:none!important}
@media (min-width:901px){#selBar{max-width:min(900px,calc(100% - 40px))}}
#win76{position:fixed;z-index:60;pointer-events:none;border:2px dashed #3fd3ff;background:rgba(63,211,255,.16);border-radius:4px;display:none;top:0;left:0}
html.win76 #viewport{cursor:crosshair}
@media (max-width:900px){
  #selBar{max-height:46vh;overflow-y:auto;padding:8px 10px;gap:6px;width:calc(100% - 20px);max-width:calc(100% - 20px);box-sizing:border-box}
  #selBar .btn.sm{padding:6px 9px}
  #selBar .m76{gap:3px}
  #selBar .m76 button{padding:5px 7px;font-size:11px}
}`;
  document.head.appendChild(s);
})();

/* ---------- ordre des livres dans la pièce (étagère par étagère, de gauche à droite) ---------- */
function order76() { return $$('#unit .book').filter(el => !el.classList.contains('ghost')).map(el => el.dataset.id); }
function setAnchor76(id) {
  S76.anchor = id; $$('#unit .book.anc76').forEach(el => el.classList.remove('anc76'));
  if (id) { const el = $(`#unit .book[data-id="${id}"]`); if (el) el.classList.add('anc76'); }
}
function selectRange76(a, b) {
  const L = order76(); let i = L.indexOf(a), j = L.indexOf(b); if (i < 0 || j < 0) return 0;
  if (i > j) [i, j] = [j, i]; const ids = L.slice(i, j + 1); ids.forEach(id => SEL.add(id));
  ids.forEach(id => { const el = $(`#unit .book[data-id="${id}"]`); if (el) el.classList.add('sel'); });
  return ids.length;
}
function setMode76(m) {
  S76.mode = m; try { sessionStorage.setItem('scanly_sel76', m); } catch (e) {}
  setAnchor76(null); CAM.sel = true;
  document.documentElement.classList.toggle('win76', m === 'win');
  if (m !== 'tap' && matchMedia('(max-width:900px),(max-height:500px)').matches) S76.min = true; // iPhone : barre repliée pour voir les étagères
  renderRoom(); if (typeof renderList === 'function') renderList();
}

/* ---------- barre bleue : modes, titres choisis, repli ---------- */
{ const before76 = renderSelBar;
  renderSelBar = function () {
    before76.apply(this, arguments);
    const bar = $('#selBar'), on = !!bar && bar.classList.contains('on');
    document.documentElement.classList.toggle('sel76', SEL.size > 0 && on);
    document.documentElement.classList.toggle('win76', on && CAM.sel && S76.mode === 'win');
    if (!on) { S76.anchor = null; return; }
    const md = (k, ic, t) => `<button type="button" data-m76="${k}" class="${S76.mode === k ? 'on' : ''}" aria-pressed="${S76.mode === k}">${ic} ${T28(t)}</button>`;
    bar.insertAdjacentHTML('afterbegin', `<div class="m76">${md('tap', '☝', 'Un par un')}${md('range', '⇥', 'Du 1er au dernier')}${md('win', '▭', 'Fenêtre')}<span class="sp76"></span><button type="button" id="min76" title="${T28(S76.min ? 'Afficher la barre' : 'Replier la barre pour voir les étagères')}" aria-label="${T28('Replier')}">${S76.min ? '▴ ' + SEL.size : '▾'}</button></div>`);
    const tip = S76.mode === 'range' ? (S76.anchor ? 'Touchez maintenant le DERNIER livre de la série.' : 'Touchez le PREMIER livre de la série.')
      : S76.mode === 'win' ? 'Glissez pour tracer un cadre autour des livres à choisir.' : (IS_TOUCH ? 'Touchez un livre pour le cocher ou le décocher.' : 'Clic : cocher / décocher · Maj+clic : tout depuis le dernier livre touché.');
    const head = bar.querySelector('.m76');
    head.insertAdjacentHTML('afterend', `<span class="tip76">${T28(tip)}</span>`);
    if (SEL.size) {
      const L = [...SEL].map(id => books.find(b => b.id === id)).filter(Boolean), max = 40;
      const chips = L.slice(0, max).map(b => `<button type="button" data-un76="${b.id}" title="${T28('Retirer de la sélection')}"><span data-no-i18n>${esc(dispTitle(b))}${b.volume && !norm(b.title).includes(String(b.volume)) ? ' T' + esc(String(b.volume)) : ''}</span></button>`).join('')
        + (L.length > max ? `<button type="button" class="more76" disabled>+ ${L.length - max}</button>` : '');
      const cnt = bar.querySelector('.m76 ~ b'); (cnt || bar.querySelector('.tip76')).insertAdjacentHTML('afterend', `<div class="ch76" aria-label="${T28('Livres choisis')}">${chips}</div>`);
    }
    bar.classList.toggle('min76', S76.min);
    head.onclick = e => { const b = e.target.closest('[data-m76]'); if (b) return setMode76(b.dataset.m76);
      if (e.target.closest('#min76')) { S76.min = !S76.min; renderSelBar(); } };
    const ch = bar.querySelector('.ch76'); if (ch) ch.onclick = e => { const b = e.target.closest('[data-un76]'); if (!b) return;
      SEL.delete(b.dataset.un76); if (S76.anchor === b.dataset.un76) S76.anchor = null;
      const el = $(`#unit .book[data-id="${b.dataset.un76}"]`); if (el) el.classList.remove('sel', 'anc76');
      renderSelBar(); if (typeof renderListBar === 'function') try { renderListBar(); } catch (er) {} };
    const done = $('#selDone'); if (done) done.addEventListener('click', () => { S76.anchor = null; S76.min = false; document.documentElement.classList.remove('win76', 'sel76'); });
  };
}
{ const room76 = renderRoom; renderRoom = function () { const r = room76.apply(this, arguments); if (S76.anchor) setAnchor76(S76.anchor); return r; }; }

/* ---------- « Du 1er au dernier » et Maj+clic ---------- */
$('#unit').addEventListener('click', e => {
  if (typeof justDragged !== 'undefined' && justDragged) return;
  const bk = e.target.closest('.book'); if (!bk || bk.classList.contains('ghost') || e.target.closest('[data-rs]')) return;
  const id = bk.dataset.id, range = CAM.sel && S76.mode === 'range', shift = e.shiftKey && S76.anchor && S76.anchor !== id;
  if (!range && !shift) { // un par un : on retient le dernier livre touché (pour Maj+clic)
    if (CAM.sel || e.ctrlKey || e.metaKey || e.shiftKey) setTimeout(() => { S76.anchor = SEL.has(id) ? id : null; }, 0);
    return; }
  if (CAM.sel && S76.mode === 'win') return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (!S76.anchor || !order76().includes(S76.anchor)) { SEL.add(id); bk.classList.add('sel'); setAnchor76(id); renderSelBar(); return; }
  if (S76.anchor === id) { setAnchor76(null); renderSelBar(); return; }
  const n = selectRange76(S76.anchor, id); setAnchor76(null); renderSelBar();
  if (typeof renderList === 'function') renderList();
  toast(`${n} ${T28(n > 1 ? 'livres ajoutés à la sélection' : 'livre ajouté à la sélection')} · ${SEL.size} ${T28('au total')}`, 3500);
}, true);

/* ---------- « Fenêtre » : tracer un cadre ---------- */
(function win76() {
  const box = document.createElement('div'); box.id = 'win76'; document.body.appendChild(box);
  const active = () => CAM.sel && S76.mode === 'win' && $('#selBar') && $('#selBar').classList.contains('on');
  const skip = t => !t.closest || !t.closest('#viewport') || t.closest('button,select,input,a,label,.shgrip,.rowsel,#selBar,#camBar,#caseBar,#themeBar,.fab');
  let W = null, raf = 0;
  function begin(x, y) {
    const v = VP.getBoundingClientRect();
    W = {x0: x, y0: y, x, y, v, items: $$('#unit .book').filter(el => !el.classList.contains('ghost')).map(el => ({el, r: el.getBoundingClientRect()})), hit: new Set()};
  }
  function inside(r) { const x1 = Math.min(W.x0, W.x), x2 = Math.max(W.x0, W.x), y1 = Math.min(W.y0, W.y), y2 = Math.max(W.y0, W.y);
    const cx = r.left + r.width / 2, ov = Math.min(r.bottom, y2) - Math.max(r.top, y1);
    return cx >= x1 && cx <= x2 && ov >= r.height * .25; }
  function draw() { raf = 0; if (!W) return;
    const x1 = Math.max(W.v.left, Math.min(W.x0, W.x)), y1 = Math.max(W.v.top, Math.min(W.y0, W.y)), x2 = Math.min(W.v.right, Math.max(W.x0, W.x)), y2 = Math.min(W.v.bottom, Math.max(W.y0, W.y));
    Object.assign(box.style, {display: 'block', left: x1 + 'px', top: y1 + 'px', width: Math.max(0, x2 - x1) + 'px', height: Math.max(0, y2 - y1) + 'px'});
    const now = new Set(); W.items.forEach(it => { if (inside(it.r)) now.add(it.el); });
    W.hit.forEach(el => { if (!now.has(el)) el.classList.remove('pre76'); }); now.forEach(el => { if (!W.hit.has(el)) el.classList.add('pre76'); }); W.hit = now; }
  function move(x, y) { if (!W) return; W.x = x; W.y = y; if (!raf) raf = requestAnimationFrame(draw); }
  function end(cancel) {
    if (!W) return; const w = W; W = null; cancelAnimationFrame(raf); raf = 0; box.style.display = 'none';
    const els = [...w.hit]; els.forEach(el => el.classList.remove('pre76'));
    if (cancel || Math.hypot(w.x - w.x0, w.y - w.y0) < 10) return;
    if (!els.length) return toast(T28('Aucun livre dans le cadre'), 2500);
    const ids = els.map(el => el.dataset.id), all = ids.every(id => SEL.has(id));
    ids.forEach(id => all ? SEL.delete(id) : SEL.add(id)); els.forEach(el => el.classList.toggle('sel', !all));
    S76.noClick = Date.now(); renderSelBar(); if (typeof renderList === 'function') renderList();
    toast(all ? `${ids.length} ${T28(ids.length > 1 ? 'livres retirés de la sélection' : 'livre retiré de la sélection')}` : `${ids.length} ${T28(ids.length > 1 ? 'livres ajoutés à la sélection' : 'livre ajouté à la sélection')} · ${SEL.size} ${T28('au total')}`, 3500);
  }
  // fin de tracé : on recalcule les livres dans le cadre avec la dernière position
  const finish = (cancel) => { if (!W) return; if (raf) { cancelAnimationFrame(raf); raf = 0; } const w = W;
    const now = new Set(); w.items.forEach(it => { if (inside(it.r)) now.add(it.el); }); w.hit.forEach(el => { if (!now.has(el)) el.classList.remove('pre76'); }); w.hit = now; end(cancel); };
  // doigt (iPhone / iPad) : intercepté avant la gestion tactile de la pièce (V2.3)
  window.addEventListener('touchstart', e => {
    if (!active()) return;
    if (W) { if (e.touches.length > 1) finish(true); return; } // deux doigts : zoom normal
    if (e.touches.length !== 1 || skip(e.target)) return;
    e.preventDefault(); e.stopPropagation(); const t = e.touches[0]; begin(t.clientX, t.clientY);
  }, {capture: true, passive: false});
  window.addEventListener('touchmove', e => { if (!W) return; if (e.touches.length !== 1) return finish(true);
    e.preventDefault(); e.stopPropagation(); move(e.touches[0].clientX, e.touches[0].clientY); }, {capture: true, passive: false});
  window.addEventListener('touchend', e => { if (!W) return; e.preventDefault(); e.stopPropagation(); const t = e.changedTouches[0]; W.x = t.clientX; W.y = t.clientY; finish(false); }, {capture: true, passive: false});
  window.addEventListener('touchcancel', () => finish(true), true);
  // souris / pavé tactile
  window.addEventListener('mousedown', e => {
    if (!active() || e.button !== 0 || skip(e.target) || IS_TOUCH && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    e.preventDefault(); e.stopPropagation(); begin(e.clientX, e.clientY);
  }, true);
  window.addEventListener('mousemove', e => { if (!W) return; e.preventDefault(); e.stopPropagation(); move(e.clientX, e.clientY); }, true);
  window.addEventListener('mouseup', e => { if (!W) return; e.stopPropagation(); W.x = e.clientX; W.y = e.clientY; finish(false); }, true);
  window.addEventListener('click', e => { if (S76.noClick && Date.now() - S76.noClick < 400 && e.target.closest && e.target.closest('#viewport')) { S76.noClick = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && W) { e.stopPropagation(); finish(true); } }, true);
})();

/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  const themesBefore76 = themes51;
  themes51 = function () {
    const T = themesBefore76(), p = T.flatMap(t => t.topics || []).find(x => x.t === 'Sélectionner plusieurs livres');
    if (p && !p.s76) { p.s76 = true; p.v = [...new Set([...(p.v || []), '2.76'])]; p.s = 'Une série d’un coup, à la fenêtre, puis déplacer';
      p.kw += ' serie premier dernier fenetre cadre rectangle plage maj shift coche visible voir choisis lot meuble autre';
      const openSel = () => { if (typeof setView === 'function') setView('lib'); CAM.sel = true; renderRoom(); };
      p.steps = [...p.steps,
        {x: 'Depuis la V2.76, chaque livre choisi est bien visible : tranche bleue avec une grosse coche ✓, et les autres livres sont atténués. Les titres choisis sont listés dans la barre bleue (touchez un titre pour le retirer) ; ▾ replie la barre pour voir les étagères.', prep: openSel, sel: ['#selBar', '#viewport']},
        {x: '« ⇥ Du 1er au dernier » : touchez le premier livre de la série (repère doré « 1er »), puis le dernier : tous les livres entre les deux sont choisis, même sur plusieurs étagères.' + (IS_TOUCH ? '' : ' Sur ordinateur, Maj+clic fait la même chose.'), prep: openSel, sel: ['#selBar [data-m76="range"]', '#selBar']},
        {x: '« ▭ Fenêtre » : glissez le doigt (ou la souris) pour tracer un cadre ; les livres dans le cadre sont choisis (un « + » les montre pendant le tracé). Un cadre sur des livres déjà choisis les retire. Deux doigts zooment toujours.', prep: openSel, sel: ['#selBar [data-m76="win"]', '#selBar']},
        {x: 'Choisissez ensuite le meuble et l’étagère de destination puis « Déplacer » : toute la sélection change de place d’un coup (↶ annule en une fois).', prep: openSel, sel: ['#selBar #selGo', '#selBar']}]; }
    return T;
  };
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  const stepsBefore76 = steps41;
  steps41 = function () {
    const S = stepsBefore76.apply(this, arguments), d = S.find(s => s.t === 'Annuler, zoomer, ranger');
    if (d && !/Sélection/.test(d.x)) d.x += ' Le mode Sélection choisit plusieurs livres (un par un, du 1er au dernier d’une série, ou en traçant une fenêtre) pour les déplacer d’un coup ; chaque livre choisi porte une coche ✓ bleue.';
    return S;
  };
}
