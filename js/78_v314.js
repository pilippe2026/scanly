/* =====================================================================
   SCANIBOOK V3.14 – LARGEUR DES MEUBLES
   1. Par défaut, un meuble a la largeur de sa plus large étagère (calcul dans renderRoom, js/02_piece.js :
      rmax314 / in314 / f314). Le meuble n'est plus étiré à la largeur du mur : il est centré dessus.
      Vue d'ensemble : chaque zone = largeur de son meuble (plus de répartition de la place restante).
   2. Réglage manuel : menu du meuble › « ↔ Largeur du meuble » ouvre le panneau #w314 (curseur en
      « livres par étagère », 1 livre ≈ 28 unités). Valeur gardée dans case.w314 (0 / absent = auto).
      Plus étroit que la plus large étagère : les livres de ce meuble sont réduits pour tenir (au plus ×0,3).
      « Auto » remet la largeur de la plus large étagère. Le curseur enregistre à la fin du geste
      (un seul pas d'annulation J70).
   ===================================================================== */
'use strict';
const W314 = {id: null, raf: 0, BOOK: 28};
function w314Case() { return cases.find(c => c.id === W314.id); }
function w314Rmax(c) { // largeur (unités livre) de la plus large étagère du meuble
  const g = {...c, bs: books.filter(b => (CAM.ghost || !b.wish) && caseOf(b) === c.id)};
  return Math.max(0, ...rowsOf(g, rowsCount(g)).map(rowWidth));
}
function w314Place() { // grand écran : à droite, sous le choix d'ambiance ; téléphone / tablette : en bas, au-dessus de la barre de vue (le meuble reste visible)
  const p = document.getElementById('w314'); if (!p || !p.classList.contains('on')) return;
  const wide = innerWidth >= 900, rect = id => { const e = document.getElementById(id), r = e && e.getBoundingClientRect(); return r && r.height ? r : null; };
  p.classList.toggle('side314', wide);
  if (wide) { const tb = rect('themeBar') || rect('caseBar'); p.style.top = Math.max(8, tb ? tb.bottom + 8 : 120) + 'px'; return; }
  const cam = rect('camBar'), tabs = rect('tabs29'), floor = Math.min(cam ? cam.top : innerHeight, tabs ? tabs.top : innerHeight, innerHeight);
  const cb = rect('caseBar'); p.style.top = Math.max(cb ? cb.bottom + 8 : 8, floor - p.offsetHeight - 8) + 'px';
}
function w314Fill() {
  const p = document.getElementById('w314'), c = w314Case(); if (!p || !c) return closeWidth314();
  const rmax = w314Rmax(c), cur = c.w314 > 0 ? c.w314 : Math.max(rmax, W314.BOOK * 5), rg = p.querySelector('#w314r');
  const max = Math.max(W314.BOOK * 50, Math.ceil(rmax * 1.6 / W314.BOOK) * W314.BOOK);
  rg.min = W314.BOOK * 5; rg.max = max; if (document.activeElement !== rg || !W314.drag) rg.value = Math.min(max, cur);
  const nb = v => Math.max(1, Math.round(v / W314.BOOK)), auto = !(c.w314 > 0);
  p.querySelector('.n314').textContent = T28('≈ {0} livres par étagère').replace('{0}', nb(+rg.value));
  p.querySelector('.m314').textContent = auto ? T28('Automatique : la largeur de la plus large étagère') : T28('Largeur réglée à la main');
  const narrow = !auto && rmax > c.w314 + 1;
  p.querySelector('.w314n').hidden = !narrow;
  p.querySelector('[data-w314a="auto"]').classList.toggle('on', auto);
  p.querySelector('.t314').textContent = c.name;
}
function openWidth314(id) {
  const c = cases.find(x => x.id === (id || curCase)); if (!c) return;
  W314.id = c.id; let p = document.getElementById('w314');
  if (!p) {
    p = document.createElement('div'); p.id = 'w314'; p.className = 'glass'; p.setAttribute('role', 'dialog');
    p.innerHTML = `<div class="h314"><b>${T28('Largeur du meuble')}</b> <span class="t314" data-no-i18n></span><button type="button" class="x314" data-w314a="close" aria-label="${T28('Fermer')}">✕</button></div>
      <input type="range" id="w314r" step="7" aria-label="${T28('Largeur du meuble')}">
      <div class="n314"></div><div class="m314"></div>
      <div class="w314n" hidden>${T28('Plus étroit que la plus large étagère : les livres de ce meuble sont réduits pour tenir.')}</div>
      <div class="b314"><button type="button" data-w314a="auto">↔ ${T28('Auto (plus large étagère)')}</button><button type="button" class="ok314" data-w314a="ok">${T28('OK')}</button></div>`;
    (document.getElementById('v-lib') || document.body).appendChild(p);
    const rg = p.querySelector('#w314r');
    rg.addEventListener('pointerdown', () => { W314.drag = true; });
    rg.addEventListener('input', () => { const c = w314Case(); if (!c) return; c.w314 = +rg.value; w314Fill(); w314Place();
      cancelAnimationFrame(W314.raf); W314.raf = requestAnimationFrame(() => { try { renderRoom(); } catch (e) {} }); });
    rg.addEventListener('change', async () => { W314.drag = false; const c = w314Case(); if (!c) return; c.w314 = +rg.value; await DB.put('cases', c); renderRoom(); w314Fill(); w314Place(); });
    p.addEventListener('click', async e => {
      const b = e.target.closest('[data-w314a]'); if (!b) return; const a = b.dataset.w314a, c = w314Case();
      if (a === 'auto' && c) { delete c.w314; await DB.put('cases', c); renderRoom(true); w314Fill(); w314Place(); toast(T28('Largeur automatique : la plus large étagère')); }
      else closeWidth314();
    });
  }
  p.classList.add('on'); w314Fill(); w314Place();
  setTimeout(() => $$('.ddw').forEach(w => w.classList.remove('open')), 0);
}
function closeWidth314() { const p = document.getElementById('w314'); if (p) p.classList.remove('on'); W314.id = null; }
// le panneau suit le meuble affiché : autre meuble ou vue d'ensemble → fermé ; sinon mis à jour (livres ajoutés…)
function w314Sync() { // appelé à la fin de renderRoom (js/02_piece.js)
  try { if (W314.id) { if (curCase !== W314.id || !$('#v-lib').classList.contains('on')) closeWidth314(); else if (!W314.drag) { w314Fill(); w314Place(); } } } catch (e) {}
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && W314.id) closeWidth314(); });
addEventListener('resize', () => { if (W314.id) w314Place(); });

{ const st = document.createElement('style'); st.id = 'css314';
  st.textContent = [
    '#w314{position:fixed;left:50%;top:120px;transform:translateX(-50%);-webkit-transform:translateX(-50%);z-index:40;display:none;flex-direction:column;gap:6px;width:420px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:10px 14px 12px;border-radius:16px;background:rgba(11,31,68,.94);color:#F8F6F0;box-shadow:0 10px 30px rgba(0,0,0,.45);font-size:.875rem}',
    '#w314.on{display:flex}',
    '#w314.side314{left:auto;right:16px;transform:none;-webkit-transform:none;width:340px}',
    '@media (max-width:899px){#w314{padding:8px 12px 10px;gap:4px}#w314 .m314{display:none}}',
    '#w314 .h314{display:flex;align-items:center;gap:6px;min-width:0}#w314 .t314{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#D4AF7C}',
    '#w314 .x314{background:none;border:0;color:#F8F6F0;font-size:1.125rem;min-width:40px;min-height:40px;cursor:pointer}',
    '#w314 input[type=range]{width:100%;min-height:36px;accent-color:#D4AF7C;touch-action:pan-y}',
    '#w314 .n314{font-weight:700}#w314 .m314,#w314 .w314n{font-size:.75rem;opacity:.85}#w314 .w314n{color:#ffd39a}',
    '#w314 .b314{display:flex;gap:8px;flex-wrap:wrap;margin-top:2px}#w314 .b314 button{flex:1;min-height:40px;border-radius:10px;border:1px solid rgba(212,175,124,.6);background:transparent;color:#F8F6F0;font-weight:600;cursor:pointer;padding:6px 10px}',
    '#w314 .b314 button.on{background:rgba(212,175,124,.25)}#w314 .b314 .ok314{background:#D4AF7C;color:#0B1F44;flex:0 0 auto;min-width:72px}',
    'html[data-mode29="light"] #w314{background:rgba(248,246,240,.97);color:#0B1F44}html[data-mode29="light"] #w314 .x314,html[data-mode29="light"] #w314 .b314 button{color:#0B1F44}html[data-mode29="light"] #w314 .w314n{color:#8a4b00}html[data-mode29="light"] #w314 .t314{color:#8a6a3a}',
    'html[data-mode29="light"] #w314 .b314 .ok314{color:#0B1F44}'
  ].join('\n');
  document.head.appendChild(st); }

/* ---------- Aide intégrée et visite guidée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51;
    if (!T.flatMap(t => t.topics || []).some(p => p.k314)) {
      const th = T.find(t => t.k === 'order') || T[0];
      th.topics.unshift({k314: true, v: ['3.14'], t: 'Largeur d’un meuble', s: 'Automatique ou réglée à la main',
        kw: 'largeur meuble etroit large etagere taille bibliotheque regler auto vue ensemble',
        steps: [
          {x: 'Un meuble a automatiquement la largeur de sa plus large étagère : il s’agrandit quand vous ajoutez des livres et se resserre quand vous en retirez. Dans la vue d’ensemble, chaque meuble garde cette largeur.',
            prep: async () => { if (typeof view51 === 'function') await view51('lib'); const c = cases.find(x => x.id === curCase) || cases[0]; if (c && curCase !== c.id) { curCase = c.id; renderRoom(true); } }, sel: '#unit'},
          {x: 'Pour choisir vous-même : menu du meuble (en haut à gauche) › « ↔ Largeur du meuble ». Le curseur règle la largeur en livres par étagère, la pièce suit en direct. Plus étroit que la plus large étagère, les livres de ce meuble sont réduits pour tenir. « Auto » revient à la largeur de la plus large étagère.',
            prep: async () => { if (cases.some(x => x.id === curCase)) openWidth314(curCase); await new Promise(r => setTimeout(r, 200)); }, sel: ['#w314', '#caseBar']}]});
    }
    return T;
  });
}
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, s = S.find(x => x && x.sel === '#caseBar');
    if (s && !s.s314) { s.s314 = true; s.x += ' Chaque meuble prend la largeur de sa plus large étagère ; son menu permet aussi de la régler (« ↔ Largeur du meuble »).'; }
    if (s && !s.s364) { s.s364 = true; s.x += ' Dans la vue d’ensemble, tout est réduit ensemble (livres, planches, étiquettes) : zoomez pour lire les tranches.'; }
    return S;
  });
}
