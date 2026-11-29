/* =====================================================================
   SCANIBOOK V2.71 – Laisser un espace (serre-livre) entre des livres d'une étagère.
   - Donnée : champ `gapAfter` du livre (largeur de l'espace laissé APRÈS ce livre, en unités de
     livre ; une tranche moyenne ≈ 27). Absent = pas d'espace, comme avant. Rangé avec le livre
     (IndexedDB « books ») : part dans les sauvegardes et la synchronisation ; une ancienne
     version ignore simplement le champ.
   - Un espace au bout de l'étagère sert aux prochains ajouts : les nouveaux livres se placent
     après lui (nextPos ne change pas, l'espace suit le dernier livre déjà présent).
   - Pièce 3D (js/02_piece.js renderRoom) : l'espace est dessiné avec un serre-livre (bookend3D,
     3 faces, quelques-uns seulement : compatible mode économie V2.52). Toucher le serre-livre
     ouvre son menu : largeur, déplacer à gauche / à droite, retirer.
   - Menu d'étagère (rond numéroté) : « Espace au bout » et « Espace après un livre… ».
   - Photo d'étagère : case « Laisser un espace » avant d'ajouter (js/04_scan.js addDetected).
   - ↶ / ↷ : le journal V2.70 (js/36_v270.js) enregistre toute écriture des livres, donc gapAfter aussi.
   - Si le livre qui porte l'espace quitte sa place (glisser, déplacer, supprimer), l'espace reste
     entre les mêmes groupes : il passe au livre qui le précédait. « Ranger automatiquement »
     retire les espaces des meubles rangés (↶ les remet).
   ===================================================================== */
const GAP71 = {sizes: [['Petit', 22], ['Moyen', 45], ['Grand', 80]], def: 45, pick: null};
const row71 = (cid, row) => books.filter(b => caseOf(b) === cid && (b.row || 1) === (row || 1)).sort((a, b) => (a.position || 999) - (b.position || 999));
const rowOfBook71 = b => row71(caseOf(b), b.row || 1);

function gap3D71(b, x, y, s, gw) {
  const h = 110 * s, end = typeof bookend3D === 'function' ? bookend3D(x + gw / 2 - 5 * s, y, s) : '';
  return end + `<div class="gap71" data-gap="${b.id}" role="button" aria-label="${T28('Espace sur l’étagère')}" title="${T28('Espace (serre-livre) : toucher pour le régler')}" style="left:${x.toFixed(1)}px;top:${(y - h).toFixed(1)}px;width:${gw.toFixed(1)}px;height:${h.toFixed(1)}px;transform:translateZ(${U.D - 4}px)"></div>`;
}
async function save71(list) { list = list.filter(Boolean); if (!list.length) return; const now = Date.now(); list.forEach(b => b.updatedAt = now); await DB.putMany('books', list); }
function setW71(b, w) { if (w > 0) b.gapAfter = Math.round(w); else delete b.gapAfter; delete b.gapFrom71; }

/* ---------- Ajout d'un espace ---------- */
async function addGapAfter71(b, label) {
  if (!b) return false; if (b.gapAfter > 0) { toast(T28('Il y a déjà un espace à cet endroit')); return false; }
  pushUndo(label || T28('Espace ajouté sur l’étagère')); setW71(b, GAP71.def); await save71([b]);
  renderRoom(); showUndo(T28('Espace ajouté sur l’étagère')); flash71(b.id); return true;
}
async function addGapEnd71(cid, row) {
  const L = row71(cid, row); if (!L.length) { toast(T28('Étagère vide : ajoutez d’abord des livres, l’espace se place après eux.')); return false; }
  return addGapAfter71(L[L.length - 1], T28('Espace au bout de l’étagère'));
}
// Photo d'étagère (js/04_scan.js) : appelé juste après pushUndo, avant l'ajout des nouveaux livres.
async function gapBeforeAdd71(cid, rows) {
  const ch = [];
  for (const r of rows) { const L = row71(cid, r), last = L[L.length - 1]; if (last && !(last.gapAfter > 0)) { setW71(last, GAP71.def); ch.push(last); } }
  await save71(ch); return ch.length;
}
function flash71(id) { setTimeout(() => { const el = $(`#unit .gap71[data-gap="${id}"]`); if (el) { el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 1600); } }, 60); }

/* ---------- Choisir le livre après lequel laisser l'espace ---------- */
function startPick71(cid, row) {
  GAP71.pick = {cid, row}; document.body.classList.add('pick71');
  let bar = $('#pick71'); if (!bar) { bar = document.createElement('div'); bar.id = 'pick71'; document.body.appendChild(bar); }
  bar.innerHTML = `<span>${T28('Touchez le livre après lequel laisser un espace')}</span><button type="button" class="btn s sm" id="pick71X">${T28('Annuler')}</button>`;
  bar.classList.add('on'); $('#pick71X').onclick = stopPick71;
}
function stopPick71() { GAP71.pick = null; document.body.classList.remove('pick71'); $('#pick71')?.classList.remove('on'); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && GAP71.pick) stopPick71(); });

/* ---------- Menu d'un espace ---------- */
function openGap71(id) {
  const b = books.find(x => x.id === id); if (!b || !(b.gapAfter > 0)) return;
  $('#undo')?.classList.remove('on'); // le bandeau « Annuler » ne cache pas le menu (↶ reste dans la barre)
  const L = rowOfBook71(b), i = L.findIndex(x => x.id === b.id), nx = L[i + 1], w = b.gapAfter;
  const cur = GAP71.sizes.reduce((p, q) => Math.abs(q[1] - w) < Math.abs(p[1] - w) ? q : p)[1];
  openModal(`<div class="dhead"><h3>${T28('Espace sur l’étagère')}</h3><button class="x" data-close>×</button></div><div class="mbody g71">
    <p class="hint">${T28('Serre-livre placé après')} <b data-no-i18n>« ${esc(dispTitle(b))} »</b>${nx ? `, ${T28('avant')} <b data-no-i18n>« ${esc(dispTitle(nx))} »</b>.` : '.'}</p>
    ${nx ? '' : `<p class="hint">${T28('Il est au bout de l’étagère : les livres ajoutés plus tard sur cette étagère se placeront après lui.')}</p>`}
    <div class="g71row"><span>${T28('Largeur')}</span>${GAP71.sizes.map(([n, v]) => `<button type="button" class="btn s sm${v === cur ? ' on' : ''}" data-g71w="${v}">${T28(n)}</button>`).join('')}</div>
    <div class="g71row"><span>${T28('Déplacer')}</span><button type="button" class="btn s sm" data-g71m="-1" ${i > 0 ? '' : 'disabled'}>◀ ${T28('Un livre à gauche')}</button><button type="button" class="btn s sm" data-g71m="1" ${nx ? '' : 'disabled'}>${T28('Un livre à droite')} ▶</button></div>
    <div class="btns"><button type="button" class="btn k" id="g71Del">${T28('Retirer l’espace')}</button></div>
    <p class="hint">${T28('↶ annule chaque changement.')}</p></div>`, 'sm');
  $$('[data-g71w]').forEach(x => x.onclick = async () => { const v = +x.dataset.g71w; if (v === b.gapAfter) return;
    pushUndo(T28('Largeur de l’espace')); setW71(b, v); await save71([b]); renderRoom(); openGap71(b.id); });
  $$('[data-g71m]').forEach(x => x.onclick = async () => { const t = L[i + +x.dataset.g71m]; if (!t) return;
    if (t.gapAfter > 0) return toast(T28('Il y a déjà un espace à cet endroit'));
    pushUndo(T28('Espace déplacé')); setW71(t, b.gapAfter); setW71(b, 0); await save71([b, t]); renderRoom(); openGap71(t.id); flash71(t.id); });
  $('#g71Del').onclick = async () => { pushUndo(T28('Espace retiré')); setW71(b, 0); await save71([b]); closeModal(); renderRoom(); showUndo(T28('Espace retiré')); };
}

/* ---------- Clics dans la pièce (avant le gestionnaire de js/02_piece.js) ---------- */
$('#unit').addEventListener('click', async e => {
  if (GAP71.pick) {
    const bk = e.target.closest('.book'); e.stopImmediatePropagation(); e.preventDefault();
    if (!bk) return; const b = books.find(x => x.id === bk.dataset.id); stopPick71(); if (b) await addGapAfter71(b); return;
  }
  const g = e.target.closest('.gap71'); if (!g || (typeof justDragged !== 'undefined' && justDragged)) return;
  e.stopImmediatePropagation(); e.preventDefault(); openGap71(g.dataset.gap);
}, true);

/* ---------- Menu d'étagère : deux boutons de plus ---------- */
if (typeof openShelfMenu20 === 'function') {
  const o = openShelfMenu20;
  openShelfMenu20 = function (key) {
    const r = o.apply(this, arguments), m = $('#mbox .shelfmenu20'); if (!m) return r;
    const i = key.lastIndexOf('|'), cid = key.slice(0, i), row = +key.slice(i + 1), n = row71(cid, row).filter(b => b.gapAfter > 0).length;
    const d = document.createElement('div'); d.className = 'shelfgap71';
    d.innerHTML = `<button type="button" class="btn s" id="shGapEnd71">＋ ${T28('Espace au bout (pour les prochains livres)')}</button><button type="button" class="btn s" id="shGapPick71">＋ ${T28('Espace après un livre…')}</button>`
      + (n ? `<button type="button" class="btn s" id="shGapClr71">${T28('Retirer les espaces de l’étagère')} (${n})</button>` : '');
    m.after(d);
    $('#shGapEnd71').onclick = async () => { closeModal(); await addGapEnd71(cid, row); };
    $('#shGapPick71').onclick = () => { closeModal(); if (!row71(cid, row).length) return toast(T28('Étagère vide : ajoutez d’abord des livres, l’espace se place après eux.')); startPick71(cid, row); };
    if ($('#shGapClr71')) $('#shGapClr71').onclick = async () => { closeModal(); const L = row71(cid, row).filter(b => b.gapAfter > 0); pushUndo(T28('Espaces retirés')); L.forEach(b => setW71(b, 0)); await save71(L); renderRoom(); showUndo(T28('Espaces retirés')); };
    return r;
  };
}

/* ---------- L'espace reste entre les mêmes groupes quand son livre part ---------- */
function prep71(ids) {
  const set = new Set(ids); return books.filter(b => set.has(b.id) && b.gapAfter > 0).map(b => {
    const L = rowOfBook71(b).filter(x => !set.has(x.id) || x.id === b.id), k = L.findIndex(x => x.id === b.id), p = L.slice(0, k).reverse().find(x => !set.has(x.id));
    return {id: b.id, cid: caseOf(b), row: b.row || 1, w: b.gapAfter, pred: p ? p.id : null, pos: b.position};
  });
}
async function settle71(pre, deleted) {
  const ch = [];
  for (const r of pre) {
    const X = books.find(b => b.id === r.id), P = r.pred && books.find(b => b.id === r.pred);
    if (X) { const L = rowOfBook71(X), k = L.findIndex(b => b.id === X.id), np = k > 0 ? L[k - 1].id : null;
      if (caseOf(X) === r.cid && (X.row || 1) === r.row && np === r.pred) continue; // resté à sa place
      setW71(X, 0); ch.push(X); }
    if (P && caseOf(P) === r.cid && (P.row || 1) === r.row && !(P.gapAfter > 0)) { setW71(P, r.w); if (deleted) P.gapFrom71 = r.id; ch.push(P); }
  }
  if (ch.length) { await save71([...new Set(ch)]); renderRoom(); }
  return ch.length;
}
if (typeof endDrag === 'function') { const o = endDrag; endDrag = async function (d) { const pre = d && d.t ? prep71([d.id]) : []; const r = await o.apply(this, arguments); if (pre.length) await settle71(pre); return r; }; }
if (typeof moveBooks === 'function') { const o = moveBooks; moveBooks = async function (ids) { const pre = prep71(ids || []); const r = await o.apply(this, arguments); if (r && pre.length) await settle71(pre); return r; }; }
if (typeof deleteBooks === 'function') { const o = deleteBooks; deleteBooks = async function (ids) { const pre = prep71(ids || []); const r = await o.apply(this, arguments); if (r && pre.length) await settle71(pre, true); return r; }; }
// Corbeille : le livre revient avec son espace ; celui qu'on avait passé au voisin est retiré.
if (typeof restoreTrash === 'function') { const o = restoreTrash; restoreTrash = async function () {
  const before = new Set(books.map(b => b.id)), r = await o.apply(this, arguments);
  const back = books.filter(b => !before.has(b.id) && b.gapAfter > 0).map(b => b.id), ch = books.filter(b => b.gapFrom71 && back.includes(b.gapFrom71));
  if (ch.length) { ch.forEach(b => setW71(b, 0)); await save71(ch); renderRoom(); } return r; }; }
if (typeof autoSort === 'function') { const o = autoSort; autoSort = async function () {
  const ids = curCase === ALL ? cases.map(c => c.id) : [curCase], key = b => (b.caseId || '') + '|' + (b.row || 1) + '|' + b.position;
  const was = new Map(books.filter(b => ids.includes(b.caseId)).map(b => [b.id, key(b)])), r = await o.apply(this, arguments);
  if (books.some(b => was.has(b.id) && was.get(b.id) !== key(b))) { /* le rangement a bien eu lieu */ const L = books.filter(b => ids.includes(b.caseId) && b.gapAfter > 0); if (L.length) { L.forEach(b => setW71(b, 0)); await save71(L); renderRoom(); } }
  return r; }; }

{ const st = document.createElement('style'); st.id = 'v271css';
  st.textContent = '#unit .gap71{position:absolute;cursor:pointer;border-radius:6px;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}'
    + '#unit .gap71:hover,#unit .gap71.on{outline:2px dashed var(--gold,#d8b25a);outline-offset:-2px;background:rgba(216,178,90,.12)}'
    + '#unit.dragging .gap71{pointer-events:none}'
    + 'body.pick71 #unit .book{cursor:copy}body.pick71 #unit .book:hover .fr{outline:2px dashed var(--gold,#d8b25a)}'
    + '#pick71{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 70px);transform:translateX(-50%);z-index:2000;display:none;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;background:rgba(14,22,40,.94);color:#fff;font-size:14px;box-shadow:0 6px 24px rgba(0,0,0,.35);max-width:calc(100vw - 32px)}'
    + '#pick71.on{display:flex}'
    + '.g71 .g71row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0}.g71 .g71row>span{min-width:72px;font-weight:600}'
    + '.g71 .btn.on{background:var(--navy,#1b2a4a);color:#fff}'
    + '.shelfgap71{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}';
  document.head.appendChild(st); }

/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  const themesBefore71 = themes51;
  themes51 = function () {
    const T = themesBefore71(), ord = T.find(t => t.k === 'order');
    if (ord && !ord.topics.some(p => p.g71)) {
      const k = ord.topics.findIndex(p => /^deplacer glisser/.test(p.kw || ''));
      ord.topics.splice(k >= 0 ? k + 1 : ord.topics.length, 0, {g71: true, t: 'Laisser un espace sur une étagère', s: 'Serre-livre entre deux groupes de livres',
        kw: 'espace vide separation serre livre serre-livres intervalle trou suite ajouter plus tard groupe', v: ['2.71'],
        steps: [
          {x: 'Touchez le rond numéroté d’une étagère : « Espace au bout » laisse une place après les livres déjà rangés. Les livres que vous ajouterez plus tard sur cette étagère se placeront après cet espace, pas collés aux premiers. « Espace après un livre… » : touchez ensuite le livre après lequel laisser l’espace.', grip: true, sel: '#unit .shgrip'},
          {x: 'L’espace est marqué par un serre-livre. Touchez-le pour changer sa largeur (petit, moyen, grand), le déplacer d’un livre à gauche ou à droite, ou le retirer. ↶ annule chaque changement.', room: true, sel: ['#unit .gap71', '#unit .book']},
          {x: 'En rangeant les livres d’une photo d’étagère, cochez « Laisser un espace (serre-livre)… » sous « Ranger dans » : les nouveaux livres se placent après un espace. Si vous déplacez le livre qui tient le serre-livre, l’espace reste entre les mêmes livres. « Ranger automatiquement » retire les espaces (↶ les remet).'}
        ]});
    }
    return T;
  };
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  const stepsBefore71 = steps41;
  steps41 = function () {
    const S = stepsBefore71.apply(this, arguments), d = S.find(s => s.t === 'Les numéros d’étagère');
    if (d && !/espace/.test(d.x)) d.x += ' Son menu permet aussi de laisser un espace (serre-livre) pour les prochains livres.';
    return S;
  };
}
