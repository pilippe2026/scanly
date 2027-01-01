/* =====================================================================
   SCANIBOOK V2.72 – « À vérifier » simplifié et doublons côte à côte.
   Avant : une grille de cartes, chacune avec « Corriger », « Agrandir », « Valider » ;
   les doublons étaient mélangés aux autres alertes, sans voir l'autre fiche.
   Maintenant :
   - En haut, des puces de filtre avec leur nombre : Tout · Doublons · Non reconnus ·
     Incertains · Sans couverture.
   - « Doublons possibles » : chaque groupe montre les fiches CÔTE À CÔTE (2 colonnes sur
     iPhone, défilement horizontal au-delà), les différences surlignées en doré, les
     informations manquantes marquées « — ». Un seul geste pour choisir :
       ✓ Garder celle-ci   (les autres fiches vont à la corbeille)
       ⇄ Fusionner         (garde la fiche la plus complète et la complète avec les autres)
       Garder les 2        (vrais exemplaires distincts : l'alerte disparaît pour ce groupe)
       ◎ Voir dans la bibliothèque (les fiches numérotées 1, 2… sont mises en évidence
         ensemble dans la pièce 3D, avec meuble, étagère et position ; « ↩ À vérifier »
         ramène à la page)
   - « Livres à compléter » : toucher le livre ouvre directement sa fiche ouvrage.
     « C'est bon » remplace « Valider » (même effet).
   - ↶ annule chaque choix (journal V2.70 : un geste = une étape).
   Données : seul un champ facultatif « dupOK72 » (liste d'identifiants des autres
   exemplaires acceptés) est ajouté au livre quand on choisit « Garder les 2 ». Il voyage
   avec la sauvegarde et la synchronisation ; une ancienne version l'ignore.
   Perf : groupes calculés avec l'index V2.52 (pas de comparaison de tout à tout).
   ===================================================================== */
'use strict';
const RV72 = {filter: 'all'};
const tr72 = s => T28(s);

/* ---------- doublons : liste et groupes ---------- */
function dupsOf72(b) { // fiches du même livre que b (index V2.52, règle doublon498), hors souhaits et emprunts
  if (b.wish || b.lib338) return [];
  const idx = rvIndex52(), seen = new Set(), out = []; let commun;
  for (const k of cles498(b)) for (const o of idx.get(k) || []) { if (o.id === b.id || seen.has(o)) continue; seen.add(o);
    const r = garde498(o, b); if (r && !(r === 'sous' && (commun ??= nomCommun498(b, idx)))) out.push(o); }
  return out;
}
const accepted72 = (a, o) => (Array.isArray(a.dupOK72) && a.dupOK72.includes(o.id)) || (Array.isArray(o.dupOK72) && o.dupOK72.includes(a.id));
const DC72 = {rc: null, m: new Map(), ok: false}; // cache par rendu (même durée de vie que reviewCache18)
function dc72() { if (DC72.rc !== reviewCache18) { DC72.rc = reviewCache18; DC72.m = new Map(); DC72.ok = books.some(b => Array.isArray(b.dupOK72) && b.dupOK72.length); } return DC72; }
const openDups72 = b => { if (b.wish) return []; const C = dc72(); let L = C.m.get(b.id); if (!L) { L = dupsOf72(b).filter(o => !accepted72(b, o)); C.m.set(b.id, L); } return L; };

{ const before72 = reviewReasons18; // « Garder les 2 » : l'alerte doublon disparaît pour les exemplaires acceptés
  reviewReasons18 = function (b) {
    const had = reviewCache18.has(b.id), r = before72(b);
    if (!had && r.includes('duplicate') && dc72().ok && !openDups72(b).length) { const k = r.indexOf('duplicate'); r.splice(k, 1); }
    return r;
  }; }

function dupGroups72() { // groupes (union-find) des livres qui ont l'alerte « doublon »
  const par = new Map(), find = x => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
  const byId = new Map(books.map(b => [b.id, b]));
  for (const b of books) { if (!reviewReasons18(b).includes('duplicate')) continue; if (!par.has(b.id)) par.set(b.id, b.id);
    for (const o of openDups72(b)) { if (!par.has(o.id)) par.set(o.id, o.id); const ra = find(b.id), rb = find(o.id); if (ra !== rb) par.set(rb, ra); } }
  const G = new Map(); for (const id of par.keys()) { const r = find(id); (G.get(r) || G.set(r, []).get(r)).push(byId.get(id)); }
  // au plus 4 fiches comparées à la fois (lisible sur iPhone) : les suivantes forment un autre groupe
  const out = []; for (const g of G.values()) { if (g.length < 2) continue; const S = sorted(g); for (let i = 0; i < S.length; i += 4) { const p = S.slice(i, i + 4); if (p.length > 1) out.push(p); else out[out.length - 1].push(p[0]); } }
  return out.sort((a, b) => textNorm18(dispTitle(a[0])).localeCompare(textNorm18(dispTitle(b[0]))));
}
function dupWhy72(g) {
  const a = g[0], b = g[1], ia = isbnKey52(a);
  if (ia && ia === isbnKey52(b)) return 'Même ISBN';
  if (serKey52(a) && serKey52(a) === serKey52(b)) return 'Même série et même tome';
  return 'Même titre et même auteur';
}

/* ---------- comparaison ---------- */
const stars72 = n => n ? '★'.repeat(n) : '';
const FIELDS72 = [
  ['Titre', b => b.title], ['Auteur', b => b.author],
  ['Série', b => b.series ? b.series + (b.volume ? ' · T' + b.volume : '') : (b.volume ? 'T' + b.volume : '')],
  ['ISBN', b => b.isbn], ['Éditeur', b => b.publisher], ['Année', b => b.year], ['Pages', b => b.pages],
  ['Type', b => b.type], ['Genre', b => b.genre], ['Statut', b => b.status],
  ['Note', b => stars72(+b.rating || 0)], ['Prix', b => b.price != null && b.price !== '' ? eur(b.price, b.priceSource) : ''],
  ['Prêté à', b => b.loanTo], ['Notes', b => b.notes ? String(b.notes).slice(0, 80) + (String(b.notes).length > 80 ? '…' : '') : ''],
  ['Couverture', b => hasImg360(b, 'cover') ? tr72('Oui') : ''], ['Tranche photo', b => hasImg360(b, 'spineImg') ? tr72('Oui') : '']
];
function where72(b) {
  const c = cases.find(x => x.id === b.caseId); if (!c) return tr72('Non rangé');
  const p = +b.position || 0;
  return `${esc(c.name)} · ${tr72('étagère')} ${b.row || 1}${p ? ` · ${p}${p === 1 ? tr72('er') : tr72('e')} ${tr72('livre en partant de la gauche')}` : ''}`;
}
function picHTML72(b) {
  if (hasImg360(b, 'cover')) return coverHTML(b, 'cover', true); // V3.73 : l'image n'est prise sur l'appareil qu'à l'approche de l'écran (fillImgs360)
  const s = b.spineImg ? spineURL(b) : ''; return s ? `<img class="sp72" src="${esc(s)}" alt="">` : coverHTML(b);
}
function score72(b) { let n = 0; for (const [, f] of FIELDS72) if (f(b)) n++; if (hasImg360(b, 'cover')) n += 2; if (b.description) n++; if (b.caseId) n++; return n; }
function groupHTML72(g, gi) {
  const vals = FIELDS72.map(([l, f]) => { const v = g.map(b => { const x = f(b); return x == null ? '' : String(x); }); return {l, v}; }).filter(r => r.v.some(Boolean));
  const diff = r => { const s = new Set(r.v.map(x => textNorm18(x).replace(/ /g, '') || String(x).trim())); return s.size > 1; };
  const n = g.length;
  return `<section class="dup72" data-g72="${gi}">
    <div class="dup72-h"><b>${n} ${tr72('fiches pour')} <span data-no-i18n>« ${esc(dispTitle(g[0]))} »</span></b><span class="hint">${tr72(dupWhy72(g))}</span></div>
    <div class="dup72-cols" style="--n72:${Math.min(n, 3)}">${g.map((b, k) => `<div class="dup72-col" data-id="${b.id}">
      <div class="dup72-no">${tr72('Fiche')} ${k + 1}</div>
      <button type="button" class="dup72-pic" data-open72="${b.id}" title="${tr72('Ouvrir la fiche')}">${picHTML72(b)}</button>
      <dl>${vals.map(r => `<div class="${diff(r) ? 'd72' : ''}"><dt>${tr72(r.l)}</dt><dd data-no-i18n>${r.v[k] ? esc(r.v[k]) : '<i>—</i>'}</dd></div>`).join('')}</dl>
      <p class="dup72-where" data-no-i18n>${I424('place')} ${where72(b)}</p>
      <button type="button" class="btn p sm" data-keep72="${b.id}">✓ ${tr72('Garder celle-ci')}</button>
      <button type="button" class="btn s sm" data-open72="${b.id}">${tr72('Ouvrir la fiche')}</button>
    </div>`).join('')}</div>
    <div class="btns dup72-acts">
      <button type="button" class="btn g sm" data-merge72="${gi}">⇄ ${tr72('Fusionner en une fiche')}</button>
      <button type="button" class="btn s sm" data-both72="${gi}">${n > 2 ? tr72('Garder toutes (plusieurs exemplaires)') : tr72('Garder les 2 (2 exemplaires)')}</button>
      <button type="button" class="btn s sm" data-loc72="${gi}">◎ ${tr72('Voir dans la bibliothèque')}</button>
    </div></section>`;
}
function cardHTML72(b) {
  const rs = reviewReasons18(b).filter(k => k !== 'duplicate');
  return `<article class="rv72-card" data-open72="${b.id}" tabindex="0" role="button">
    <div class="enhance-cover">${picHTML72(b)}</div>
    <div class="rv72-txt"><h3 data-no-i18n>${esc(dispTitle(b))}</h3><p data-no-i18n>${esc(b.author || '')}</p><p class="hint" data-no-i18n>${I424('place')} ${where72(b)}</p>
      <div>${rs.map(k => `<span class="badge">${tr72(reviewLabels18[k])}</span>`).join(' ')}</div>
      <div class="btns"><button type="button" class="btn s sm" data-ok72="${b.id}" title="${tr72('Masque les alertes jusqu’à une modification de la fiche')}">✓ ${tr72('C’est bon')}</button></div></div>
    <span class="rv72-go" aria-hidden="true">›</span></article>`;
}

/* ---------- la page ---------- */
let groups72 = [];
renderReviewQueue18 = function () {
  reviewCache18 = new Map(); const root = $('#v-review'); if (!root) return;
  const q = textNorm18(REVIEW18.q), hit = b => !q || textNorm18([b.title, b.author, b.series, b.isbn].join(' ')).includes(q);
  const all = books.filter(b => reviewReasons18(b).length);
  const urg = all.filter(b => reviewReasons18(b).some(k => k !== 'cover')); // V3.35 : « À traiter » = tout sauf « seulement sans couverture »
  const G = dupGroups72();
  const cnt = {all: urg.length, duplicate: G.length};
  for (const k of ['unknown', 'uncertain', 'cover']) cnt[k] = all.filter(b => reviewReasons18(b).includes(k)).length;
  const f = RV72.filter = REVIEW18.filter = cnt[REVIEW18.filter] != null ? REVIEW18.filter : 'all';
  groups72 = f === 'all' || f === 'duplicate' ? G.filter(g => g.some(hit)) : [];
  const list = f === 'duplicate' ? [] : sorted(all.filter(b => hit(b) && reviewReasons18(b).some(k => k !== 'duplicate' && (f === 'all' ? k !== 'cover' : k === f))));
  const chip = (k, l) => `<button type="button" class="rv72-chip${f === k ? ' on' : ''}" data-f72="${k}" aria-pressed="${f === k}">${tr72(l)} <b>${cnt[k]}</b></button>`;
  const lim = REVIEW18.limit, gShow = groups72.slice(0, lim), lShow = list.slice(0, lim);
  const nul425 = !REVIEW18.q && !Object.values(cnt).some(Boolean); root.classList.toggle('nul425', nul425); // V4.25 : rien à vérifier = pas de puces à zéro
  root.innerHTML = `<div class="rv72">
    <div class="enhance-head"><h2>${tr72('À vérifier')} <span class="badge">${urg.length}</span></h2><button type="button" class="btn s sm" id="reviewReread">${tr72('Relire les éléments incertains')}</button></div>
    <div class="rv72-chips" role="toolbar">${chip('all', 'À traiter')}${chip('duplicate', 'Doublons')}${chip('unknown', 'Non reconnus')}${chip('uncertain', 'Incertains')}${chip('cover', 'Sans couverture')}</div>
    ${etat476()}
    ${f === 'all' && cnt.cover ? `<p class="hint cv335">${cnt.cover} ${tr72(cnt.cover > 1 ? 'livres sans couverture : puce « Sans couverture ».' : 'livre sans couverture : puce « Sans couverture ».')}</p>` : ''}
    <input class="fld rv72-q" id="reviewSearch" type="search" value="${esc(REVIEW18.q)}" placeholder="${tr72('Rechercher')}">
    ${gShow.length ? `<h3 class="rv72-sec">⧉ ${tr72('Doublons possibles')} <span class="badge">${groups72.length}</span></h3>
      <p class="hint">${tr72('Les fiches sont côte à côte, les différences en doré. Choisissez celle à garder, fusionnez-les ou gardez-les toutes. ↶ annule.')}</p>
      ${gShow.map((g, i) => groupHTML72(g, i)).join('')}` : ''}
    ${lShow.length ? `<h3 class="rv72-sec">✎ ${tr72('Livres à compléter')} <span class="badge">${list.length}</span></h3>
      <p class="hint">${tr72('Touchez un livre pour ouvrir sa fiche.')}</p>
      <div class="rv72-grid">${lShow.map(cardHTML72).join('')}</div>` : ''}
    ${!gShow.length && !lShow.length ? nul425 ? vide425('Rien à vérifier', 'Toutes vos fiches sont en ordre.') : `<p class="rv72-empty">${tr72(f === 'all' && cnt.cover ? 'Rien d’urgent à vérifier.' : 'Aucun élément à vérifier.')}</p>` : ''}
    ${groups72.length > lim || list.length > lim ? `<button type="button" class="btn s" id="reviewMore">${tr72('Afficher davantage')}</button>` : ''}
  </div>`;
  fillImgs360(root);
  $('#reviewReread').onclick = () => rereadUncertain18();
  $('#reviewSearch').onchange = e => { REVIEW18.q = e.target.value; REVIEW18.limit = 60; renderReviewQueue18(); };
  if ($('#reviewMore')) $('#reviewMore').onclick = () => { REVIEW18.limit += 60; renderReviewQueue18(); };
  root.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.rv72-card')) { e.preventDefault(); openReviewBook18(e.target.dataset.open72); } };
  root.onclick = e => act72(e);
};
async function act72(e) {
  const t = e.target.closest('[data-f72],[data-ok72],[data-keep72],[data-merge72],[data-both72],[data-loc72],[data-open72]'); if (!t) return;
  const d = t.dataset;
  if (d.f72) { REVIEW18.filter = d.f72; REVIEW18.limit = 60; return renderReviewQueue18(); }
  if (d.ok72) { const b = books.find(x => x.id === d.ok72); if (!b) return; b.reviewValidated = reviewFingerprint18(b); await saveBook(b); renderAll(); return toast(tr72('Alertes masquées pour ce livre. ↶ pour annuler'), 2500); }
  if (d.keep72) return keep72(d.keep72, t.closest('[data-g72]'));
  if (d.merge72 != null) return merge72(groups72[+d.merge72]);
  if (d.both72 != null) return both72(groups72[+d.both72]);
  if (d.loc72 != null) return locateMany72((groups72[+d.loc72] || []).map(b => b.id));
  if (d.open72) return openReviewBook18(d.open72);
}
const grpOf72 = el => { const g = el && groups72[+el.dataset.g72]; return g ? g.filter(b => books.some(x => x.id === b.id)) : []; };
async function keep72(id, el) {
  const g = grpOf72(el), others = g.filter(b => b.id !== id).map(b => b.id); if (!others.length) return;
  const ok = await deleteBooks(others, tr72('Doublon'), false);
  if (ok) toast(`${tr72('Fiche gardée')}, ${others.length} ${others.length > 1 ? tr72('autres mises à la corbeille') : tr72('autre mise à la corbeille')}. ↶ ${tr72('pour annuler')}`, 4000);
}
const SKIP72 = new Set(['id', 'caseId', 'row', 'position', 'orig', 'gapAfter', 'reviewValidated', 'dupOK72', 'updatedAt', 'faceOut', 'trashBatch', 'deletedAt', 'trashLabel', 'previousSpine18']);
const empty72 = v => v == null || v === '' || (Array.isArray(v) && !v.length);
const union419 = (a, b) => { const k = new Set(), out = []; for (const x of [...(a || []), ...(b || [])]) { const j = JSON.stringify(x); if (!k.has(j)) { k.add(j); out.push({...x}); } } return out; };
function mergeInto72(base, others) { // complète la fiche gardée sans rien écraser
  for (const o of others) for (const k of Object.keys(o)) {
    if (SKIP72.has(k)) continue;
    if (k === 'rating') { base.rating = Math.max(+base.rating || 0, +o.rating || 0) || base.rating; continue; }
    if (k === 'status' && base.status === 'À lire' && !empty72(o.status)) { base.status = o.status; continue; } // V4.23 : « Lu » n'est pas perdu quand l'autre fiche est restée « À lire »
    if (k === 'quotes338' || k === 'reads338') { base[k] = union419(base[k], o[k]); continue; } // V4.19 : citations et relectures des deux fiches
    if (k === 'perso419') { for (const P of Object.keys(o[k] || {})) { const x = (base[k] || {})[P] || {}, y = o[k][P] || {};
      base[k] = {...base[k], [P]: Object.fromEntries(Object.entries({rating: Math.max(+x.rating || 0, +y.rating || 0), quotes338: union419(x.quotes338, y.quotes338), reads338: union419(x.reads338, y.reads338)}).filter(e => plein419(e[1])))}; } continue; }
    if (k === 'notes' && o.notes && base.notes && textNorm18(o.notes) !== textNorm18(base.notes) && !String(base.notes).includes(o.notes)) { base.notes = base.notes + '\n' + o.notes; continue; }
    if (k === 'spineImg' && !base.spineImg && o.spineImg) { for (const s of spineFields18) if (o[s] != null) base[s] = JSON.parse(JSON.stringify(o[s])); continue; }
    if (empty72(base[k]) && !empty72(o[k])) base[k] = JSON.parse(JSON.stringify(o[k]));
  }
  if (base.title) base.unknown = false;
  delete base.reviewValidated;
  return base;
}
async function merge72(g) {
  g = (g || []).filter(b => books.some(x => x.id === b.id)); if (g.length < 2) return;
  const base = g.slice().sort((a, b) => score72(b) - score72(a) || (a.caseId ? -1 : 1))[0], others = g.filter(b => b !== base);
  mergeInto72(base, others); await saveBook(base);
  const ok = await deleteBooks(others.map(b => b.id), tr72('Doublon fusionné'), false);
  if (ok) toast(`${tr72('Fiches fusionnées en une seule')} (${where72(base).replace(/<[^>]+>/g, '')}). ↶ ${tr72('pour annuler')}`, 4500);
}
async function both72(g) {
  g = (g || []).filter(b => books.some(x => x.id === b.id)); if (g.length < 2) return;
  for (const b of g) { const s = new Set(Array.isArray(b.dupOK72) ? b.dupOK72 : []); g.forEach(o => o.id !== b.id && s.add(o.id)); b.dupOK72 = [...s]; await saveBook(b); }
  renderAll(); toast(`${tr72('Les exemplaires sont gardés, l’alerte disparaît.')} ↶ ${tr72('pour annuler')}`, 3500);
}

/* ---------- localiser plusieurs livres dans la pièce ---------- */
function locateMany72(ids) {
  const L = ids.map(id => books.find(b => b.id === id)).filter(Boolean); if (!L.length) return;
  const placed = L.filter(b => caseOf(b) !== NONE), cs = [...new Set(placed.map(caseOf))];
  try { bookDirty = false; closeDrawer(); } catch (e) {} try { closeModal(); } catch (e) {}
  setView('lib'); Object.assign(F, {q: '', type: '', status: '', author: '', genre: '', format: ''}); $('#q').value = ''; aiHits = null;
  if (cs.length === 1 && curCase !== ALL) curCase = cs[0]; else if (cs.length > 1) curCase = ALL;
  renderAll(); renderRoom(true); back72(true);
  if (!placed.length) return toast(tr72('Ces fiches ne sont rangées dans aucun meuble.'), 3500);
  requestAnimationFrame(() => setTimeout(() => {
    const els = L.map(b => $(`#unit .book[data-id="${b.id}"]`));
    const vis = els.filter(Boolean); if (!vis.length) return toast(tr72('Livres non visibles dans la pièce (filtre ou meuble masqué)'));
    const B = stageBox(vis), bh = Math.max(...vis.map(el => parseFloat(el.style.height) || 0), B.y1 - B.y0 > 0 ? 40 : 40);
    const padX = Math.max(bh * 1.1, (B.x1 - B.x0) * .12);
    zoomToBox({x0: B.x0 - padX, x1: B.x1 + padX, y0: B.y0 - bh * .5, y1: B.y1 + bh * .3}, .92, .84);
    $$('#unit .locate20').forEach(x => x.classList.remove('locate20', 'hit')); $$('#unit .locpin20').forEach(x => x.remove());
    els.forEach((el, k) => { if (!el) return; el.classList.add('locate20', 'hit');
      const pin = document.createElement('div'); pin.className = 'locpin20 locpin72'; pin.setAttribute('aria-hidden', 'true'); pin.textContent = String(k + 1);
      pin.style.left = (parseFloat(el.style.left) + parseFloat(el.style.width) / 2) + 'px'; pin.style.top = (parseFloat(el.style.top) + 6) + 'px'; $('#unit').appendChild(pin); });
    toast(L.map((b, k) => `${k + 1} : ${where72(b).replace(/<[^>]+>/g, '')}`).join(' — '), 6500);
    clearTimeout(window._loc20); window._loc20 = setTimeout(() => { $$('#unit .locate20').forEach(x => x.classList.remove('locate20', 'hit')); $$('#unit .locpin72').forEach(x => x.remove()); }, 9000);
  }, 80));
}
function back72(on, to) { // V4.23 : to = {t, go} pour revenir ailleurs qu'à « À vérifier »
  let b = $('#back72');
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'back72'; b.className = 'btn p sm'; b.textContent = '↩ ' + tr72('À vérifier'); document.body.appendChild(b); }
  if (on) { b.textContent = '↩ ' + tr72(to ? to.t : 'À vérifier'); b.onclick = () => { back72(false); to ? to.go() : setView('review'); }; }
  b.classList.toggle('on', !!on);
}
{ const sv72 = setView; setView = function (v) { if (v !== 'lib') back72(false); return sv72.apply(this, arguments); }; }

/* ---------- styles (pas de calque 3D, pas d'animation permanente) ---------- */
{ const st = document.createElement('style'); st.id = 'css72';
  st.textContent = '.rv72{max-width:1200px;margin:0 auto}'
    + '.rv72-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}'
    + '.rv72-chip{-webkit-appearance:none;appearance:none;border:1px solid var(--line,#d9d2c3);background:var(--white,#fff);color:var(--navy,#1b2a4a);border-radius:999px;padding:7px 12px;font:600 .8125rem var(--fB,system-ui);cursor:pointer;min-height:36px}'
    + '.rv72-chip b{display:inline-block;min-width:18px;margin-left:4px;padding:1px 6px;border-radius:999px;background:var(--cream,#f5efe3);font-weight:700}'
    + '.rv72-chip.on{background:var(--navy,#1b2a4a);color:var(--white,#fff);border-color:var(--navy,#1b2a4a)}.rv72-chip.on b,html[data-mode29=dark] .rv72-chip.on b{background:var(--gold,#d8b25a);color:#1b2a4a}'
    + '.rv72-q{max-width:420px;margin-bottom:6px}'
    + '.rv72-sec{font:700 1.0625rem var(--fT,serif);margin:18px 0 2px;display:flex;align-items:center;gap:8px}'
    + '.dup72{border:1px solid var(--line,#d9d2c3);border-radius:14px;background:var(--white,#fff);padding:12px;margin:10px 0 14px}'
    + '.dup72-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin-bottom:8px}.dup72-h b{font-size:.9375rem}'
    + '.dup72-cols{display:grid;grid-template-columns:repeat(var(--n72,2),minmax(138px,380px));gap:10px;overflow-x:auto;-webkit-overflow-scrolling:touch}'
    + '.dup72-col{display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px;border-radius:10px;background:var(--cream,#f5efe3)}'
    + '.dup72-no{font:700 .75rem var(--fB,system-ui);letter-spacing:.04em;text-transform:uppercase;color:var(--slate,#5b6b86)}'
    + '.dup72-pic{-webkit-appearance:none;appearance:none;border:0;background:none;padding:0;cursor:pointer;display:flex;justify-content:center;height:120px;align-items:center}'
    + '.dup72-pic img,.dup72-pic .cover{max-height:120px;max-width:100%;width:auto;height:auto;border-radius:4px}.dup72-pic .cover{width:80px;height:118px}.dup72-pic img.sp72{max-width:40px}'
    + '.dup72 dl{margin:0;display:flex;flex-direction:column;gap:2px}.dup72 dl>div{padding:3px 6px;border-radius:6px}'
    + '.dup72 dt{font:600 .6875rem var(--fB,system-ui);color:var(--slate,#5b6b86)}.dup72 dd{margin:0;font-size:.8125rem;overflow-wrap:anywhere}.dup72 dd i{color:var(--slate,#5b6b86)}'
    + '.dup72 dl>div.d72{background:rgba(216,178,90,.28);box-shadow:inset 3px 0 0 var(--gold,#d8b25a)}html[data-mode29=dark] .dup72 .d72 :is(dt,i){color:#c3cee2}'
    + '.dup72-where{margin:2px 0;font-size:.75rem;color:var(--slate,#5b6b86)}'
    + '.dup72-col .btn{width:100%;justify-content:center;white-space:normal}'
    + '.dup72-acts{margin-top:10px;display:flex;flex-wrap:wrap;gap:8px}.dup72-acts .btn{flex:1 1 180px;justify-content:center;white-space:normal}'
    + '.rv72-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;margin-top:6px}'
    + '.rv72-card{position:relative;display:flex;gap:12px;align-items:flex-start;padding:10px 26px 10px 10px;border:1px solid var(--line,#d9d2c3);border-radius:12px;background:var(--white,#fff);cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '@supports (content-visibility:auto){.rv72>.dup72{content-visibility:auto;contain-intrinsic-size:auto 620px}.rv72-grid>.rv72-card{content-visibility:auto;contain-intrinsic-size:auto 126px}}'
    + '.rv72-card:hover{border-color:var(--gold,#d8b25a)}.rv72-card:active{background:var(--cream,#f5efe3)}'
    + '.rv72-card .enhance-cover{flex:0 0 auto;width:70px;display:flex;justify-content:center}.rv72-card .enhance-cover img,.rv72-card .enhance-cover .cover{max-width:70px;max-height:104px}.rv72-card img.sp72{max-width:34px}'
    + '.rv72-txt{min-width:0;flex:1}.rv72-txt h3{margin:0 0 2px;font-size:.9375rem}.rv72-txt p{margin:0 0 4px}'
    + '.rv72-go{position:absolute;right:10px;top:50%;margin-top:-12px;font-size:1.375rem;color:var(--slate,#5b6b86)}'
    + '.rv72-empty{padding:30px 0;text-align:center;color:var(--slate,#5b6b86)}'
    + '#unit .locpin20.locpin72{width:30px;height:30px;border-radius:50%;background:var(--navy,#1b2a4a);color:var(--gold,#d8b25a);border:2px solid var(--gold,#d8b25a);font:800 16px/26px var(--fB,system-ui);text-align:center;text-shadow:none;box-shadow:0 2px 8px rgba(0,0,0,.6);animation:none}'
    + '#back72{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translateX(-50%);z-index:1500;display:none;box-shadow:0 4px 16px rgba(0,0,0,.3)}#back72.on{display:inline-flex}'
    + 'body.utility-view #back72{display:none}'
    + '@media(max-width:600px){.rv72-grid{grid-template-columns:1fr}.dup72{padding:8px;border-radius:12px}.dup72-cols{gap:6px;grid-template-columns:repeat(var(--n72,2),minmax(128px,1fr))}.dup72-col{padding:6px}.dup72-pic{height:96px}.dup72-pic img,.dup72-pic .cover{max-height:96px}.dup72-pic .cover{width:64px;height:94px}.dup72-acts .btn{flex:1 1 100%}}'
    + 'html[data-mode29=dark] .dup72,html[data-mode29=dark] .rv72-card,html[data-mode29=dark] .rv72-chip{background:#13244b;color:#ECE7DC;border-color:#2a3d68}'
    + 'html[data-mode29=dark] .dup72-col,html[data-mode29=dark] .rv72-chip b{background:#0e1a38}'
    + 'html[data-mode29=dark] .rv72-chip.on{background:#ECE7DC;color:#13244b}';
  document.head.appendChild(st); }

/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, add = T.find(t => t.k === 'add');
    if (add && !T.some(t => t.topics.some(p => p.g72))) {
      const k = add.topics.findIndex(p => /^verifier identifier/.test(p.kw || ''));
      if (k >= 0) add.topics[k].steps[0].x = 'Les tranches mal lues, les livres sans couverture et les doublons arrivent dans « À vérifier ». Touchez un livre pour ouvrir directement sa fiche. Après un scan, la fenêtre de reconnaissance permet aussi de recadrer une tranche ou d’ajouter un livre oublié ; ↶ annule l’ajout.';
      add.topics.splice(k >= 0 ? k + 1 : add.topics.length, 0, {g72: true, t: 'Régler les doublons', s: 'Fiches côte à côte, garder, fusionner, localiser',
        kw: 'doublon doublons double deux fois meme livre comparer cote a cote fusionner garder exemplaire localiser trouver a verifier', v: ['2.72'],
        steps: [
          {x: 'Dans « À vérifier », la puce « Doublons » montre chaque groupe de fiches côte à côte. Les différences (édition, année, ISBN, emplacement…) sont surlignées en doré ; « — » signale une information manquante.', prep: async () => { await view51('review'); REVIEW18.filter = 'all'; renderReviewQueue18(); await wait51(120); }, sel: ['#v-review .dup72', '#v-review [data-f72="duplicate"]']},
          {x: 'Un seul geste : « ✓ Garder celle-ci » met les autres fiches à la corbeille ; « ⇄ Fusionner » garde la fiche la plus complète et la complète avec les autres ; « Garder les 2 » si vous avez vraiment plusieurs exemplaires (l’alerte disparaît). ↶ annule.', prep: async () => { await view51('review'); await wait51(80); }, sel: ['#v-review .dup72-acts', '#v-review [data-f72="duplicate"]']},
          {x: '« ◎ Voir dans la bibliothèque » montre les fiches numérotées 1, 2… ensemble dans la pièce 3D, avec meuble, étagère et position. « ↩ À vérifier » ramène à la liste.', prep: async () => { await view51('review'); await wait51(80); }, sel: ['#v-review [data-loc72]', '#v-review [data-f72="duplicate"]']}
        ]});
    }
    return T;
  });
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, d = S.find(s => s.t === 'Les vues');
    if (d && !/vérifier/.test(d.x)) d.x += ' « À vérifier » regroupe les doublons côte à côte et les livres à compléter.';
    return S;
  });
}
