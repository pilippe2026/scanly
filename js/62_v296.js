/* =====================================================================
   SCANIBOOK V2.96
   1. « À vérifier » › fiche ouvrage : bandeau « À vérifier k / n » en haut de la fiche (comme le bandeau
      « Doublon » V2.83) avec la raison de l'alerte et les gestes de validation :
        ✓ C'est bon (même effet que sur la carte ; passe au livre suivant), ‹ Précédent / Suivant ›,
        ✓ Appliquer la proposition de l'IA (lecture de tranche V2.84 restée en proposition),
        Chercher la couverture, Identifier avec l'IA, ⧉ Comparer les doublons.
      Les modifications en cours de la fiche sont enregistrées avant de valider.
   2. « Voir dans la bibliothèque » / « Voir dans la pièce » : le ou les livres restent en évidence
      (halo + repères) pendant le zoom, le déplacement et le défilement de la pièce, et même si la pièce
      est redessinée. Ils ne s'effacent qu'à la prochaine action : toucher un livre, un bouton, un menu,
      changer de vue ou de meuble, Échap.
   Perf : aucun nouveau calque 3D par livre ; repères limités à 8 battements (pas d'animation infinie).
   ===================================================================== */
'use strict';
const t96 = s => T28(s);

/* ---------- 1. Valider depuis la fiche ---------- */
const REV96 = {list: null};
{ const prev = openReviewBook18;
  openReviewBook18 = function () { const r = prev.apply(this, arguments); REV96.list = NAV.list; try { banner96(); } catch (e) {} return r; }; }
const prop96 = b => { const a = b && b.ai84; return a && a.titre && !a.applied && !a.confirmed && !a.err && !a.dismissed ? a : null; };
function banner96() {
  const old = $('#rev96'), L = REV96.list;
  if (!L || NAV.list !== L || !L.includes(NAV.cur) || !$('#drawer').classList.contains('on') || $('#dup83')) { if (old) old.remove(); if (L && NAV.list !== L) REV96.list = null; return; }
  const body = $('#dBody'), b = books.find(x => x.id === NAV.cur); if (!body || !b) return;
  const i = L.indexOf(NAV.cur), n = L.length, rs = reviewReasons18(b), p = prop96(b);
  const extra = [];
  if (rs.includes('cover') && b.title && !b.coverManual) extra.push(`<button type="button" class="btn s sm" data-r96="cover">${I424('search')} ${t96('Chercher la couverture')}</button>`);
  if ((rs.includes('unknown') || rs.includes('uncertain')) && (b.spineImg || b.quad)) extra.push(`<button type="button" class="btn s sm" data-r96="ident">${t96('Identifier avec l’IA')}</button>`);
  if (rs.includes('duplicate') && openDups72(b).length) extra.push(`<button type="button" class="btn s sm" data-r96="dup">⧉ ${t96('Comparer les doublons')}</button>`);
  const el = old || document.createElement('div'); el.id = 'rev96';
  el.innerHTML = `<div class="r96-t">✎ ${t96('À vérifier')} <b>${i + 1} / ${n}</b> ${rs.length ? rs.map(k => `<span class="r96-k">${t96(reviewLabels18[k] || k)}</span>`).join(' ') : `<span class="r96-k ok">✓ ${t96('Validé')}</span>`}</div>
    ${p ? `<div class="r96-p"><span>${t96('Proposition de l’IA')} :</span> <b data-no-i18n>« ${esc(p.titre)} »</b><span data-no-i18n>${p.auteur ? ' · ' + esc(p.auteur) : ''}${p.serie ? ' · ' + esc(p.serie) : ''}${p.tome ? ' T' + esc(String(p.tome)) : ''}</span>
      <div class="r96-b"><button type="button" class="btn g sm" data-r96="apply">✓ ${t96('Appliquer la proposition')}</button><button type="button" class="btn s sm" data-r96="nope">✕ ${t96('Ignorer')}</button></div></div>` : ''}
    <div class="r96-b"><button type="button" class="btn s sm" data-r96="-1" ${i ? '' : 'disabled'} aria-label="${t96('Livre précédent')}">‹</button>
      <button type="button" class="btn p sm r96-ok" data-r96="ok" ${rs.length ? '' : 'disabled'}>✓ ${t96('C’est bon')}</button>
      <button type="button" class="btn s sm" data-r96="1" ${i < n - 1 ? '' : 'disabled'} aria-label="${t96('Livre suivant')}">›</button></div>
    ${extra.length ? `<div class="r96-b r96-x">${extra.join('')}</div>` : ''}`;
  if (body.firstChild !== el) body.insertBefore(el, body.firstChild);
}
{
  ficheApres(function () {
  try { banner96(); setTimeout(banner96, 0); } catch (e) {}
}); }
async function saveFirst96() { // enregistre les modifications en cours sans fermer la fiche (V2.89)
  if (!bookDirty) return true;
  const s = $('#drawer #bSave'); if (!s || typeof s.onclick !== 'function') return false;
  K89.keep = true; K89.skipped = false; try { await s.onclick.call(s); } catch (e) { console.warn('LibraID V2.96', e); } finally { K89.keep = false; }
  return !bookDirty;
}
async function act96(k) {
  const id = NAV.cur, L = REV96.list; if (!L) return;
  if (k === '1' || k === '-1') return goNav(+k);
  if (!(await saveFirst96())) return;
  const b = books.find(x => x.id === id); if (!b) return;
  if (k === 'ok') {
    if (reviewReasons18(b).includes('duplicate')) accepte498(b, openDups72(b));   // V4.98 : l'alerte « Doublon » était affichée : ces fiches-là sont acceptées, pas les suivantes
    b.reviewValidated = reviewFingerprint18(b); await saveBook(b); renderAll();
    const j = L.indexOf(id), next = L.slice(j + 1).find(x => books.some(o => o.id === x && reviewReasons18(o).length));
    toast(t96('Validé.') + ' ' + (next ? t96('Livre suivant') + ' ›' : t96('C’était le dernier livre à vérifier.')) + ' ↶ ' + t96('pour annuler'), 2500);
    if (next) { NAV.list = L; openBook(next, false, true); } else { NAV.list = L; openBook(id, false, true); }
    return;
  }
  if (k === 'apply' || k === 'nope') {
    const p = prop96(b); if (!p) return;
    if (k === 'nope') p.dismissed = true;
    else { b.title = String(p.titre).trim(); if (p.auteur) b.author = p.auteur; if (p.serie) b.series = p.serie; if (p.tome) b.volume = p.tome;
      b.unknown = false; b.scanConfidence = Math.max(+(b.scanConfidence ?? 0) || 0, .9); p.applied = true; p.byUser96 = true; sur478(b); }
    await saveBook(b);
    renderAll(); NAV.list = L; openBook(id, false, true);
    if (k === 'apply') (async () => { // complète ensuite (éditeur, ISBN, couverture…) sans faire attendre
      // V3.74 : la recherche travaille sur une copie ; si vous avez touché ↶ ou modifié la fiche entre-temps, rien n'est écrasé
      const S = x => JSON.stringify(x), t = {...b, ai84: {...b.ai84}}, av = {...t};
      try { await suite477(t); } catch (e) {}
      if (!books.includes(b) || b.title !== av.title || !(b.ai84 && b.ai84.applied)) return;
      const neuf = Object.keys(t).filter(k => S(t[k]) !== S(av[k]) && S(b[k]) === S(av[k])); if (!neuf.length) return;
      const J = typeof J70 !== 'undefined' ? J70.J : null; if (J) J.tait(b.id); // automatique : pas une étape de ↶
      try { neuf.forEach(k => { b[k] = t[k]; }); await saveBook(b); } catch (e) {} finally { if (J) J.rend(b.id); }
      if (NAV.cur === id && !bookDirty && $('#drawer').classList.contains('on')) { renderAll(); openBook(id, false, true); } })();
    return toast(k === 'apply' ? t96('Proposition appliquée.') + ' ↶ ' + t96('pour annuler') : t96('Proposition ignorée.'), 2500);
  }
  if (k === 'cover') { const c = $('#bCoverFind69') || $('#bCoverCheck21'); if (c) c.click(); else toast(t96('Ouvrez « Couverture » dans le livre 3D pour en ajouter une.')); return; }
  if (k === 'ident') { const c = $('#bIdent'); if (c) c.click(); return; }
  if (k === 'dup') {
    const g = [b, ...openDups72(b)].slice(0, 4); if (g.length < 2) return;
    DUP83.list = g.map(x => x.id); DUP83.title = dispTitle(b); NAV.list = DUP83.list; NAV.cur = b.id; openBook(b.id, false, true);
  }
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('#rev96 [data-r96]'); if (!t || t.disabled) return;
  e.preventDefault(); e.stopPropagation(); act96(t.dataset.r96);
});

/* ---------- 2. Mise en évidence qui reste ---------- */
const LOC96 = {ids: null, num: false, cc: null, view: null, down: null};
function clearLoc96() {
  LOC96.ids = null; clearTimeout(window._loc20);
  $$('#unit .locate20').forEach(x => x.classList.remove('locate20', 'hit', 'loc96'));
  $$('#unit .locpin20:not(.pin49)').forEach(x => x.remove());
}
function pin96(el, k) {
  const pin = document.createElement('div'); pin.setAttribute('aria-hidden', 'true'); const u = $('#unit'); if (!u) return;
  const x = (parseFloat(el.style.left) + parseFloat(el.style.width) / 2) + 'px';
  if (LOC96.num) { pin.className = 'locpin20 locpin72 p96'; pin.textContent = String(k + 1); pin.style.top = (parseFloat(el.style.top) + 6) + 'px'; }
  else { pin.className = 'locpin20 p96'; pin.textContent = '▼'; pin.style.top = (parseFloat(el.style.top) - 46) + 'px'; }
  pin.style.left = x; u.appendChild(pin);
}
function take96() { // reprend la main sur la mise en évidence qui vient d'être posée (et annule son effacement automatique)
  let n = 0; const tick = () => {
    const hl = $$('#unit .book.locate20');
    if (!hl.length) { if (++n < 40) return setTimeout(tick, 50); return; }
    clearTimeout(window._loc20);
    LOC96.num = !!$('#unit .locpin72'); LOC96.cc = curCase; LOC96.view = 'lib';
    LOC96.ids = LOC96.num && LOC96.idsNum ? LOC96.idsNum.filter(id => books.some(b => b.id === id)) : hl.map(el => el.dataset.id);
    $$('#unit .locpin20:not(.pin49)').forEach(p => p.classList.add('p96'));
  };
  setTimeout(tick, 60);
}
{ const prevLB = locateBook20;
  locateBook20 = function (id) { clearLoc96(); const r = prevLB.apply(this, arguments); LOC96.idsNum = null; take96(); return r; }; }
{ const prevLM = locateMany72;
  locateMany72 = function (ids) { clearLoc96(); const r = prevLM.apply(this, arguments); LOC96.idsNum = (ids || []).slice(); take96(); return r; }; }
function reapply96() {
  if (!LOC96.ids) return;
  if (curCase !== LOC96.cc || !$('#v-lib').classList.contains('on')) return clearLoc96();
  if ($('#unit .book.locate20')) return;
  LOC96.ids.forEach((id, k) => { if (!id) return; const el = $(`#unit .book[data-id="${id}"]`); if (!el) return; el.classList.add('locate20', 'hit', 'loc96'); pin96(el, k); });
}
{ const prevRR = renderRoom; renderRoom = function () { const r = prevRR.apply(this, arguments); try { reapply96(); } catch (e) {} return r; }; }
{ const prevSV = setView; setView = function (v) { if (LOC96.ids && v !== 'lib') clearLoc96(); return prevSV.apply(this, arguments); }; }
// une « autre action » efface : toucher un livre, un bouton, un menu… mais pas glisser / pincer / zoomer
const KEEP96 = '[data-z],#zoomLbl,#back72';
const ACT96 = 'button,a[href],input,select,textarea,label,summary,[role=button],[data-act],.book,.shgrip,.sh-front,.rowtag37,[data-shelfkey],.gap71';
document.addEventListener('pointerdown', e => { LOC96.down = {x: e.clientX, y: e.clientY}; }, true);
document.addEventListener('click', e => {
  if (!LOC96.ids || !e.isTrusted) return;
  const d = LOC96.down; if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return; // fin d'un glissement
  const t = e.target; if (!t || !t.closest || t.closest(KEEP96) || !t.closest(ACT96)) return;
  clearLoc96();
}, true);
document.addEventListener('keydown', e => { if (LOC96.ids && (e.key === 'Escape' || e.key === 'Esc')) clearLoc96(); }, true);

{ const st = document.createElement('style'); st.id = 'css96';
  st.textContent = '#rev96{position:sticky;top:0;z-index:6;margin:0 0 10px;padding:10px 12px;border-radius:12px;background:var(--navy,#1b2a4a);color:var(--cream,#f5efe3);border:1px solid var(--gold,#d8b25a);box-shadow:0 4px 12px rgba(0,0,0,.18)}'
    + '#rev96 .r96-t{font-size:.8125rem;margin-bottom:8px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}#rev96 .r96-t b{color:var(--gold,#d8b25a)}'
    + '#rev96 .r96-k{display:inline-block;padding:2px 8px;border-radius:999px;background:rgba(216,178,90,.22);border:1px solid rgba(216,178,90,.55);font-size:.75rem}#rev96 .r96-k.ok{background:#2e7d4f;border-color:#2e7d4f;color:#fff}'
    + '#rev96 .r96-p{margin:0 0 8px;padding:8px;border-radius:10px;background:rgba(255,255,255,.08);font-size:.8125rem;overflow-wrap:anywhere}#rev96 .r96-p b{color:var(--gold,#d8b25a)}#rev96 .r96-p .r96-b{margin-top:6px}'
    + '#rev96 .r96-b{display:flex;flex-wrap:wrap;gap:6px}#rev96 .r96-b .btn{flex:1 1 auto;min-height:40px;justify-content:center;white-space:normal}'
    + '#rev96 .r96-b .btn[data-r96="-1"],#rev96 .r96-b .btn[data-r96="1"]{flex:0 0 48px;font-size:1.25rem}#rev96 .r96-x{margin-top:6px}'
    + '#rev96 .btn.r96-ok{background:#2e7d4f;border-color:#7fc79c;color:#fff;font-weight:700}#rev96 .btn[disabled]{opacity:.45}'
    + '#unit .book.loc96 .fr{animation:none}#unit .locpin20.p96{animation-iteration-count:8}';
  document.head.appendChild(st); }

/* ---------- Aide intégrée et visite guidée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, add = T.find(t => t.k === 'add') || T[0];
    if (add && add.topics && !T.some(t => (t.topics || []).some(p => p.k96))) {
      const k = add.topics.findIndex(p => p.g72);
      add.topics.splice(k >= 0 ? k + 1 : add.topics.length, 0, {k96: true, v: ['2.96', '4.53'], t: 'Valider un livre depuis sa fiche', s: '« C’est bon », proposition de l’IA, livre suivant',
        kw: 'valider validation c est bon a verifier fiche proposition ia suivant precedent confirmer alerte',
        steps: [
          {x: 'Dans « À vérifier », touchez un livre : sa fiche s’ouvre avec un bandeau « À vérifier 1 / n » qui rappelle pourquoi il est à vérifier (non reconnu, incertain, sans couverture, doublon…).', prep: async () => { await view51('review'); REVIEW18.filter = 'all'; renderReviewQueue18(); await wait51(120); }, sel: ['#v-review .rv72-card', '#v-review [data-f72="all"]']},
          {x: '« ✓ C’est bon » confirme les informations (comme sur la carte) et passe au livre suivant ; ‹ et › parcourent la liste sans rien valider. Si l’IA a lu la tranche sans en être sûre, sa proposition s’affiche : « Appliquer la proposition » ou « Ignorer ». Les boutons « Chercher la couverture », « Identifier avec l’IA » et « Comparer les doublons » apparaissent selon l’alerte. ↶ annule.'},
          {x: 'Textes trop pâles ou trop petits ? Dans les Paramètres, partie « Lisibilité », choisissez un texte plus grand ou un contraste élevé, en mode clair comme en mode sombre.'}
        ]});
      const lib = T.find(t => (t.topics || []).some(p => p.g72)) || add;
      lib.topics.push({k96: true, v: ['2.96'], t: 'Retrouver un livre dans la pièce', s: 'La mise en évidence reste pendant le zoom',
        kw: 'voir dans la bibliotheque voir dans la piece localiser trouver evidence surligner zoom deplacer reste',
        steps: [{x: '« Voir dans la bibliothèque » (À vérifier) ou « Voir dans la pièce » (fiche) entoure le ou les livres d’un halo doré avec un repère. Ils restent en évidence pendant que vous zoomez, glissez ou faites défiler la pièce ; ils s’effacent dès que vous touchez un livre, un bouton ou un menu, changez de vue ou de meuble (ou Échap).'}]});
    }
    return T;
  });
}
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, d = S.find(s => s.t === 'Les vues');
    if (d && !/C’est bon/.test(d.x)) d.x += ' Depuis la fiche d’un livre à vérifier, « ✓ C’est bon » le valide et passe au suivant.';
    return S;
  });
}
