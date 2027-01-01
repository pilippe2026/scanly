/* =====================================================================
   SCANIBOOK V4.23 – RANGER ET VÉRIFIER LES LIVRES « NON RANGÉS »
   Quand le meuble affiché est « Non rangés », un bandeau (#loose421, au-dessus de la barre du bas) propose :
   1. « Déjà présents ailleurs ? » : les livres non rangés dont la même édition est déjà dans un meuble (mêmes règles que
      les doublons de « À vérifier » : sameEdition18, « Garder les 2 » = dupOK72). Un par un ou tous ensemble :
      - Fusionner : la fiche RANGÉE est gardée à sa place et complétée ; la fiche non rangée va à la corbeille ;
      - Garder les 2 : ce sont deux exemplaires, le livre reste à ranger.
      « Tout fusionner » laisse de côté les formats différents (papier / numérique).
   2. « Ranger ces livres » : d'abord chaque tome à côté de sa série déjà rangée (place351), puis le reste réparti sur les
      étagères choisies d'un meuble, remplies de façon équilibrée (largeur réelle des livres, livres déjà là compris),
      sans couper une série quand elle tient sur une étagère. Une sélection (barre bleue) peut aussi être rangée ainsi.
   Un rangement = une seule étape ↶. Aucun nouveau champ dans les données.
   Le bandeau est rafraîchi par renderRoom (js/02_piece.js) ; masqué en mode enfant et pendant une sélection.
   ===================================================================== */
'use strict';
const t421 = s => T28(s);
const n421 = (n, un, pl) => t421(`${n} ${n > 1 ? pl : un}`);
const loose421 = () => books.filter(b => !b.wish && !b.lib338 && caseOf(b) === NONE);
const fmt421 = b => (typeof digital323 === 'function' && digital323(b) ? b.format323 : 'papier');

/* ---------- 1. Déjà présents ailleurs ---------- */
/* → [{b, o, autres, fmt}] : b non rangé, o la fiche rangée la plus complète, autres = nombre d'autres exemplaires rangés */
function ailleurs421() {
  return loose421().map(b => { const L = dupsOf72(b).filter(o => !o.wish && caseOf(o) !== NONE && !accepted72(b, o)); if (!L.length) return null;
    const same = L.filter(o => fmt421(o) === fmt421(b)), o = (same.length ? same : L).sort((x, y) => score72(y) - score72(x))[0];
    return {b, o, autres: L.length - 1, fmt: !same.length, proche: !meme480(b, o)}; }).filter(Boolean);
}
const pairs421 = () => { rvIndex52(true); return ailleurs421(); };
const titre421 = b => esc(dispTitle(b)) + (tome499(b) && !norm(b.title).includes(String(b.volume)) ? ' – T' + esc(String(b.volume)) : '');
function dupBody421() {
  const L = pairs421(), k = L.filter(p => !p.fmt && !p.proche).length;
  if (!L.length) return `<p class="hint">✓ ${t421('Aucun de vos livres non rangés n’est déjà dans un autre meuble.')}</p>
    ${loose421().length ? `<div class="btns"><button type="button" class="btn g" data-a421="tidy">${t421('Ranger ces livres')}</button></div>` : ''}`;
  return `<p class="hint">${t421('« Fusionner » garde la fiche déjà rangée, à sa place, et la complète. « Garder les 2 » : vous avez deux exemplaires. ↶ annule.')}</p>
    ${L.length > 1 ? `<div class="btns all421">${k ? `<button type="button" class="btn g sm" data-a421="mergeall">⇄ ${t421('Tout fusionner')} (${k})</button>` : ''}<button type="button" class="btn s sm" data-a421="bothall">${t421('Tout garder')} (${L.length})</button></div>` : ''}
    ${L.map(({b, o, autres, fmt}) => `<div class="row421" data-b421="${esc(b.id)}" data-o421="${esc(o.id)}"><span class="lc">${picHTML72(b)}</span>
      <div class="lt"><b data-no-i18n>${titre421(b)}</b><small data-no-i18n>${esc(b.author || '')}</small><small data-no-i18n>${I424('place')} ${where72(o)}</small>
        ${autres ? `<small>${n421(autres, 'autre exemplaire rangé', 'autres exemplaires rangés')}</small>` : ''}${fmt ? `<small class="w421">⚠︎ ${t421('Format différent (papier ou numérique)')}</small>` : ''}
        <div class="btns"><button type="button" class="btn p sm" data-a421="merge">⇄ ${t421('Fusionner')}</button><button type="button" class="btn s sm" data-a421="both">${t421('Garder les 2')}</button><button type="button" class="btn s sm" data-a421="see">◎ ${t421('Voir')}</button></div></div></div>`).join('')}`;
}
function openDup421() {
  openModal(`<div class="dhead"><h3>${t421('Déjà présents ailleurs ?')}</h3><button class="x" data-close>×</button></div><div class="mbody" id="dup421">${dupBody421()}</div>`, 'sm');
  fillImgs360($('#dup421'));
}
const redup421 = () => { const m = $('#dup421'); if (m) { m.innerHTML = dupBody421(); fillImgs360(m); } };
async function merge421(P) {
  if (!P.length || !(await deleteBooks(P.map(p => p.b.id), t421('Doublon fusionné'), false))) return;
  const M = new Map(); P.forEach(({b, o}) => (M.get(o.id) || M.set(o.id, []).get(o.id)).push(b));
  const T = []; for (const [id, L] of M) { const o = books.find(x => x.id === id); if (!o) continue; mergeInto72(o, L); o.updatedAt = Date.now(); T.push(o); }
  await DB.putMany('books', T); renderAll(); redup421();
  $('#undo').classList.remove('on'); // « n livres supprimés » prêterait à confusion, et n'annulerait que la moitié : la flèche ↶ annule toute la fusion
  toast(`${n421(P.length, 'livre fusionné avec sa fiche rangée', 'livres fusionnés avec leur fiche rangée')}. ↶ ${tr72('pour annuler')}`, 4000);
}
async function both421(P) {
  const T = new Set(), ok = (a, o) => { a.dupOK72 = [...new Set([...(Array.isArray(a.dupOK72) ? a.dupOK72 : []), o.id])]; a.updatedAt = Date.now(); T.add(a); };
  P.forEach(({b}) => dupsOf72(b).filter(o => caseOf(o) !== NONE).forEach(o => { ok(b, o); ok(o, b); }));
  await DB.putMany('books', [...T]); renderAll(); redup421();
  toast(`${t421('Les exemplaires sont gardés, l’alerte disparaît.')} ↶ ${tr72('pour annuler')}`, 3500);
}

/* ---------- 2. Ranger ces livres ---------- */
const R421 = {ids: [], off: new Set(), dest: '', rows: null, add: 0, side: true, order: 'author', name: '', newRows: 0, open: false};
const list421 = () => { const s = new Set(R421.ids); return books.filter(b => s.has(b.id) && !R421.off.has(b.id) && caseOf(b) === NONE); };
/* livres dont la série a déjà un tome (possédé) dans un meuble */
function side421(L) {
  if (!R421.side) return [];
  const K = new Set(books.filter(x => !x.wish && !x.lib338 && x.series && vol351(x) && caseOf(x) !== NONE).map(x => norm(x.series)));
  return L.filter(b => b.series && vol351(b) && K.has(norm(b.series)));
}
const newRows421 = n => R421.newRows || clamp(Math.ceil(n / 25), 3, 15);
/* Répartit L sur les étagères rows (croissantes) de caseId → Map(étagère → livres), hauteur de remplissage égale partout */
function fill421(L, caseId, rows) {
  const have = rows.map(r => rowWidth(books.filter(b => caseId && b.caseId === caseId && !b.wish && (b.row || 1) === r)));
  const tot = rowWidth(L), S = have.slice().sort((a, b) => a - b); let T = 0;
  for (let k = 1, sum = 0; k <= S.length; k++) { sum += S[k - 1]; T = (sum + tot) / k; if (k === S.length || T <= S[k]) break; }
  const room = have.map(h => Math.max(0, T - h)), end = room.map((_, i) => room.slice(0, i + 1).reduce((a, b) => a + b, 0));
  // une série = un bloc (tomes dans l'ordre), placé là où tombe son premier livre dans l'ordre choisi
  const O = R421.order === 'now' ? L.slice().sort((a, b) => (a.row || 1) - (b.row || 1) || byPos351(a, b)) : L.slice().sort(sortCmp(R421.order));
  const B = new Map(); O.forEach(b => { const k = b.series && R421.order !== 'now' ? 's' + norm(b.series) : b.id; (B.get(k) || B.set(k, []).get(k)).push(b); });
  const out = new Map(rows.map(r => [r, []])); let i = 0, w = 0;
  for (const bl of B.values()) { if (bl.length > 1) bl.sort((a, b) => (vol351(a) || 999) - (vol351(b) || 999));
    const parts = rowWidth(bl) > T * .6 ? bl.map(b => [b]) : [bl];
    for (const p of parts) { const pw = rowWidth(p); while (i < rows.length - 1 && w + pw / 2 > end[i]) i++; out.get(rows[i]).push(...p); w += pw; } }
  return out;
}
function plan421() {
  const L = list421(), side = side421(L), S = new Set(side), rest = L.filter(b => !S.has(b)), c = cases.find(x => x.id === R421.dest);
  const nb = c ? rowsCount({...c, bs: books.filter(b => b.caseId === c.id)}) + R421.add : newRows421(rest.length), all = Array.from({length: nb}, (_, i) => i + 1).filter(r => !(HID491.avant && rangs491(c).has(r)));
  const rows = c ? all.filter(r => !R421.rows || R421.rows.has(r)) : all;
  return {L, side, rest, c, nb, rows, fill: rest.length && rows.length ? fill421(rest, c && c.id, rows) : new Map()};
}
function tidyBody421() {
  const p = plan421(), n = p.L.length, where = [...new Set(p.side.map(b => { const x = place351(b); return x && cases.find(c => c.id === x.caseId)?.name; }).filter(Boolean))];
  const dups = pairs421().filter(x => R421.ids.includes(x.b.id) && !R421.off.has(x.b.id)).length, dest = new Map();
  p.side.forEach(b => { const x = place351(b); if (x) dest.set(b.id, `${cases.find(c => c.id === x.caseId)?.name || ''} · ${t421('étagère')} ${x.row}`); });
  p.fill.forEach((L, r) => L.forEach(b => dest.set(b.id, `${p.c ? p.c.name : R421.name || t421('Nouveau meuble')} · ${t421('étagère')} ${r}`)));
  const has = side421(R421.ids.map(id => books.find(b => b.id === id)).filter(Boolean)).length || !R421.side;
  return `${dups ? `<p class="hint w421">⚠︎ ${n421(dups, 'de ces livres est déjà dans un autre meuble.', 'de ces livres sont déjà dans un autre meuble.')} <button type="button" class="linkbtn20" data-a421="dup">${t421('Vérifier d’abord')}</button></p>` : ''}
    ${has ? `<label class="ck421"><input type="checkbox" id="side421" ${R421.side ? 'checked' : ''}><span>${t421('Mettre chaque tome à côté de sa série')}${p.side.length ? `<small>${n421(p.side.length, 'livre', 'livres')} → <span data-no-i18n>${esc(where.join(', '))}</span></small>` : ''}</span></label>` : ''}
    ${p.rest.length || !n ? `<h4>${p.side.length ? n421(p.rest.length, 'autre livre à ranger', 'autres livres à ranger') : n421(p.rest.length, 'livre à ranger', 'livres à ranger')}</h4>
    <label class="l" for="dest421">${t421('Ranger dans')}</label><select class="fld" id="dest421">${cases.map(c => `<option value="${esc(c.id)}" data-no-i18n ${c.id === R421.dest ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="__new" ${p.c ? '' : 'selected'}>＋ ${t421('Nouveau meuble…')}</option></select>
    ${p.c ? '' : `<div class="g2n421"><div><label class="l" for="name421">${t421('Nom du nouveau meuble')}</label><input class="fld" id="name421" maxlength="60" value="${esc(R421.name)}" placeholder="${esc(t421('Nouveau meuble'))}"></div><div><label class="l" for="nr421">${t421('Étagères')}</label><input class="fld" id="nr421" type="number" inputmode="numeric" min="3" max="15" value="${p.nb}"></div></div>`}
    <span class="l">${t421('Livres ajoutés par étagère')}</span><div class="ch421">${Array.from({length: p.nb}, (_, i) => i + 1).map(r => { const on = p.rows.includes(r), k = (p.fill.get(r) || []).length;
      return `<button type="button" class="chip421${on ? ' on' : ''}" ${p.c ? `data-r421="${r}" aria-pressed="${on}"` : 'disabled'}><span>${t421('Étagère')}</span> <b data-no-i18n>${r}</b><small data-no-i18n>${on ? '+' + k : '–'}</small></button>`; }).join('')}
      ${p.c && p.nb < 15 ? `<button type="button" class="chip421" data-a421="addrow">＋ ${t421('Étagère')}</button>` : ''}</div>
    ${p.c ? `<p class="hint">${t421('Touchez une étagère pour ne pas l’utiliser. Les livres se placent après ceux qui y sont déjà.')}</p>` : ''}
    <label class="l" for="ord421">${t421('Dans quel ordre')}</label><select class="fld" id="ord421">${[['author', 'Auteur, puis série'], ['genre', 'Genre'], ['title', 'Titre'], ['now', 'Ordre actuel']].map(([v, l]) => `<option value="${v}" ${v === R421.order ? 'selected' : ''}>${t421(l)}</option>`).join('')}</select>` : ''}
    <details class="det421" ${R421.open ? 'open' : ''}><summary>${t421('Voir la liste et retirer des livres')} (${R421.ids.length})</summary>${R421.open ? R421.ids.map(id => books.find(b => b.id === id)).filter(Boolean).sort(sortCmp('author')).map(b => `<label class="li421"><input type="checkbox" data-k421="${esc(b.id)}" ${R421.off.has(b.id) ? '' : 'checked'}><span data-no-i18n><b>${titre421(b)}</b><small>${dest.has(b.id) ? '→ ' + esc(dest.get(b.id)) : '—'}</small></span></label>`).join('') : ''}</details>
    <div class="btns go421"><button type="button" class="btn g" id="go421" ${n && (!p.rest.length || p.rows.length) ? '' : 'disabled'}>${t421(n > 1 ? `Ranger ${n} livres` : `Ranger ${n} livre`)}</button></div>`;
}
const retidy421 = () => { const m = $('#tidy421'); if (!m) return; const y = m.scrollTop, f = document.activeElement && m.contains(document.activeElement) && document.activeElement.id; m.innerHTML = tidyBody421(); m.scrollTop = y; if (f && $('#' + f)) $('#' + f).focus({preventScroll: true}); };
function openTidy421(ids) {
  const L = loose421(), s = ids && new Set(ids), M = s ? L.filter(b => s.has(b.id)) : L; if (!M.length) return toast(t421('Aucun livre à ranger'));
  const last = localStorage.getItem('scanly_dest421');
  Object.assign(R421, {ids: M.map(b => b.id), off: new Set(), rows: null, add: 0, side: true, name: '', newRows: 0, open: false,
    dest: cases.some(c => c.id === last) ? last : cases[0] ? cases[0].id : '__new'});
  openModal(`<div class="dhead"><h3>${t421('Ranger ces livres')}</h3><button class="x" data-close>×</button></div><div class="mbody" id="tidy421"></div>`, 'sm');
  retidy421();
}
async function run421() {
  const p = plan421(), n = p.L.length; if (!n || p.rest.length && !p.rows.length) return;
  pushUndo(`Rangement de ${n} livre(s)`);
  let c = p.c; const touched = new Set(), row = (id, r) => books.filter(x => x.caseId === id && (x.row || 1) === r).sort(byPos351);
  if (p.rest.length) {
    if (!c) c = await newCase(R421.name || t421('Nouveau meuble'), p.nb);
    else { const m = Math.max(...[...p.fill].filter(x => x[1].length).map(x => x[0])); if ((c.rows || 3) < m) { c.rows = m; await DB.put('cases', c); } }
  }
  // du plus petit tome au plus grand, chacun à côté de sa série (comme rangeMany351, mais en une seule écriture)
  p.side.sort((a, b) => vol351(a) - vol351(b)).forEach(b => { const x = place351(b); if (!x) return; const L = row(x.caseId, x.row);
    b.caseId = x.caseId; b.row = x.row; L.splice(x.index, 0, b); L.forEach((o, i) => { o.position = i + 1; touched.add(o); }); });
  p.fill.forEach((L, r) => { let pos = nextPos(c.id, r); L.forEach(b => { b.caseId = c.id; b.row = r; b.position = pos++; touched.add(b); }); });
  await DB.putMany('books', [...touched]);
  curCase = c ? c.id : p.side[0].caseId; try { localStorage.setItem('scanly_case', curCase); if (c) localStorage.setItem('scanly_dest421', c.id); } catch (e) {}
  SEL.clear(); CAM.sel = false; closeModal(); renderAll(); renderRoom(true);
  const reste = loose421().length;
  showUndo(n421(n, 'livre rangé', 'livres rangés') + (reste ? ' · ' + n421(reste, 'encore à ranger', 'encore à ranger') : ''));
}

/* ---------- Bandeau dans la pièce (appelé à la fin de renderRoom) ---------- */
function bar421() {
  redup421(); // fenêtre ouverte : ↶ remet aussi sa liste à jour
  let el = $('#loose421'); const L = curCase === NONE && !(typeof kid337 === 'function' && kid337()) ? loose421() : [];
  if (!L.length) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'loose421'; el.className = 'glass'; $('#selBar').insertAdjacentElement('afterend', el); }
  const d = ailleurs421().length;
  el.innerHTML = `<button type="button" class="btn s sm" data-a421="dup">${t421('Déjà présents ailleurs ?')}${d ? ` <b class="n421" data-no-i18n>${d}</b>` : ''}</button><button type="button" class="btn g sm" data-a421="tidy">${t421('Ranger ces livres')}</button>`;
}

document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-a421],#go421,[data-r421],.det421>summary') : null; if (!t || t.disabled) return;
  const a = t.dataset.a421;
  if (t.matches('summary')) { e.preventDefault(); R421.open = !R421.open; return retidy421(); }
  if (t.id === 'go421') { t.disabled = true; try { return await run421(); } finally { if (t.isConnected) t.disabled = false; } }
  if (t.dataset.r421) { const p = plan421(), r = +t.dataset.r421, s = new Set(p.rows); s.has(r) ? s.delete(r) : s.add(r); R421.rows = s; return retidy421(); }
  if (a === 'dup') return openDup421();
  if (a === 'tidy') return openTidy421();
  if (a === 'sel') return openTidy421([...SEL]);
  if (a === 'addrow') { const p = plan421(); R421.add++; if (R421.rows) R421.rows.add(p.nb + 1); return retidy421(); }
  const P = pairs421(), r = t.closest('.row421'), one = r && P.find(p => p.b.id === r.dataset.b421);
  if (a === 'mergeall') { const M = P.filter(p => !p.fmt && !p.proche); if (await ask312(t421(`Fusionner ${M.length} livres avec leur fiche déjà rangée ? Les fiches non rangées iront dans la corbeille.`), {ok: 'Fusionner'})) await merge421(M); return; }
  if (a === 'bothall') { if (await ask312(t421(`Garder les ${P.length} livres comme deuxièmes exemplaires ?`), {ok: 'Tout garder'})) await both421(P); return; }
  if (!one) return;
  if (a === 'merge') return merge421([one]);
  if (a === 'both') return both421([one]);
  if (a === 'see') { locateMany72([one.o.id]); back72(true, {t: 'Non rangés', go: () => { curCase = NONE; setView('lib'); renderRoom(true); openDup421(); }}); }
});
document.addEventListener('change', e => {
  const t = e.target; if (!t || !t.closest || !t.closest('#tidy421')) return;
  if (t.id === 'side421') R421.side = t.checked;
  else if (t.id === 'dest421') Object.assign(R421, {dest: t.value, rows: null, add: 0});
  else if (t.id === 'ord421') R421.order = t.value;
  else if (t.id === 'nr421') R421.newRows = clamp(Math.round(+t.value) || 3, 3, 15);
  else if (t.id === 'name421') { R421.name = t.value.trim(); return; } // pas de réaffichage : le bouton touché juste après resterait sans effet
  else if (t.dataset.k421) t.checked ? R421.off.delete(t.dataset.k421) : R421.off.add(t.dataset.k421);
  retidy421();
});

/* ---------- Styles (tailles en rem, aucun calque 3D) ---------- */
{ const st = document.createElement('style'); st.id = 'css421';
  st.textContent = `#loose421{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);z-index:4;display:flex;gap:8px;padding:8px 10px;flex-wrap:wrap;justify-content:center;max-width:calc(100% - 20px);box-sizing:border-box}
#selBar.on~#loose421{display:none}html.empty326 #loose421,html.c53 #loose421,body.dnd #loose421{display:none}
#loose421 .btn{white-space:nowrap}.n421{display:inline-block;min-width:18px;padding:1px 6px;margin-left:4px;border-radius:999px;background:var(--gold);color:#0B1F44;text-align:center}
@media (max-width:900px){body.tabs29 #loose421{bottom:66px}}
@media (max-width:430px){#loose421{width:calc(100% - 20px);gap:6px;padding:6px;flex-wrap:nowrap}#loose421 .btn{flex:1 1 auto;justify-content:center;padding-left:8px;padding-right:8px;white-space:normal}}
@media (max-height:500px){#loose421{bottom:calc(56px + env(safe-area-inset-bottom))}}
.w421{color:#8a4b00}html[data-mode29=dark] .w421{color:#ffd39a}
.all421{margin:4px 0 10px}.row421{display:flex;gap:12px;padding:12px 0;border-top:1px solid var(--line,#d9d2c3)}
.row421 .lc{flex:0 0 56px;display:flex;justify-content:center;align-items:flex-start}.row421 .lc img,.row421 .lc .cover{max-width:56px;max-height:84px;width:auto;height:auto;border-radius:4px}.row421 .lc .cover{width:56px;height:82px}
.row421 .lt{flex:1;min-width:0;overflow-wrap:anywhere}.row421 small,.ck421 small,.li421 small{display:block;font-size:.8125rem;opacity:.85}.row421 .btns{margin-top:8px;gap:6px;flex-wrap:wrap}
#tidy421 h4{margin:14px 0 4px;font-size:1rem}#tidy421 .l{display:block;margin-top:10px}.ck421,.li421{display:flex;gap:10px;align-items:flex-start;padding:8px 0;cursor:pointer;min-height:44px;box-sizing:border-box}
.ck421 input,.li421 input{flex:0 0 auto;width:20px;height:20px;margin:1px 0 0}.li421 span{min-width:0;overflow-wrap:anywhere;font-size:.875rem}
@supports (content-visibility:auto){.li421{content-visibility:auto;contain-intrinsic-size:auto 52px}}
.g2n421{display:grid;grid-template-columns:1fr 92px;gap:10px}.ch421{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.chip421{-webkit-appearance:none;appearance:none;border:1px solid var(--line,#d9d2c3);background:transparent;color:inherit;border-radius:12px;padding:6px 10px;min-height:44px;font:600 .8125rem/1.2 var(--fB,system-ui);cursor:pointer;opacity:.75}
.chip421 small{display:block;font-size:.8125rem}.chip421.on{background:var(--navy);border-color:var(--gold);color:#fff;opacity:1}.chip421:disabled{cursor:default}
.det421{margin-top:14px}.det421 summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600}.det421 summary::before{content:'▸';margin-right:8px}.det421[open] summary::before{content:'▾'}
.go421{position:sticky;bottom:0;padding:10px 0 4px}.go421 .btn{flex:1;justify-content:center}`;
  document.head.appendChild(st); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  const show = async () => { if (typeof setView === 'function') setView('lib'); if (loose421().length) { curCase = NONE; CAM.sel = false; renderRoom(true); } await new Promise(r => setTimeout(r, 300)); };
  sujet51('order', {k421: true, v: ['4.23'], t: 'Ranger les livres « Non rangés »', s: 'Vérifier s’ils sont déjà ailleurs, puis les répartir',
    kw: 'non ranges ranger deplacer masse plusieurs etageres repartir meuble doublon ailleurs present fusionner exemplaire serie tome',
    steps: [
      {x: 'Affichez le meuble « Non rangés » : deux boutons apparaissent au-dessus de la barre du bas.', prep: show, sel: ['#loose421', '#caseBar']},
      {x: '« Déjà présents ailleurs ? » liste les livres non rangés que vous avez déjà dans un meuble, avec leur emplacement. « Fusionner » garde la fiche rangée et la complète ; « Garder les 2 » si vous avez deux exemplaires. Un par un, ou tous ensemble.', prep: show, sel: ['#loose421 [data-a421="dup"]', '#caseBar']},
      {x: '« Ranger ces livres » met chaque tome à côté de sa série, puis répartit les autres sur les étagères du meuble choisi. Vous voyez le résultat avant de valider, et ↶ annule tout d’un coup.', prep: show, sel: ['#loose421 [data-a421="tidy"]', '#caseBar']},
      {x: 'Pour n’en ranger qu’une partie : sélectionnez des livres dans « Non rangés », puis touchez « Répartir… » dans la barre bleue.', prep: show, sel: ['#caseBar']}]});
}
