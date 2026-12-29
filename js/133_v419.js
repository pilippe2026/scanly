/* =====================================================================
   SCANIBOOK V4.19 – À CHACUN SA LECTURE
   1. Note, citations et relectures propres à chaque lecteur. Le stockage (b.perso419) et la lecture/écriture sont dans
      js/98_v339.js (note419, setPerso419, vue419, view339, back339) ; le lecteur principal garde les champs habituels du livre.
      Ce fichier : bloc « De la famille » dans la fiche (ce que les autres ont noté ou recopié, avec « C'est à moi »)
      et, dans Paramètres › Famille et âge, la reprise groupée de ce qui avait été saisi avant la V4.19 (tout était
      commun et reste au lecteur principal tant que personne ne le reprend : rien n'est effacé).
   2. Ménage des photos en ligne : les images que plus rien n'utilise (livres, meubles, imports, corbeille) sont retirées du
      dépôt de synchronisation. Automatique lors d'un envoi, 30 jours après que cet appareil les a vues inutiles
      (scanly_orph419, propre à l'appareil) ; ou tout de suite par un bouton des Paramètres. L'historique GitHub les garde.
      Un appareil qui se sert encore d'une photo la renvoie tout seul à son prochain envoi (syncPush compare au dépôt).
   ===================================================================== */
'use strict';
const t419 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Fiche : ce que la famille a noté ---------- */
function famille419(b) {
  if (!FAM339.on || !b || b.__v339) return '';
  const P = who339(), kid = typeof kid337 === 'function' && kid337(), L = [];
  const moi = (n, k, i) => kid ? '' : `<button type="button" class="btn s sm" data-moi419="${esc(n)}" data-k419="${k}" data-i419="${i}">${esc(t419('C’est à moi'))}</button>`;
  V27.readers.filter(n => n !== P).forEach(n => {
    const p = perso419(b, n), nt = note419(b, n), R = p.reads338 || [], Q = p.quotes338 || []; if (!nt && !R.length && !Q.length) return;
    L.push(`<div class="fq419"><b>${avH339(n)} <span data-no-i18n>${esc(n)}</span></b>
      ${nt ? `<div class="fl419"><span role="img" aria-label="${nt}/5">${'★'.repeat(nt)}</span>${note419(b, P) ? '' : moi(n, 'rating', 0)}</div>` : ''}
      ${R.map((r, i) => `<div class="fl419"><span>↺ ${r.e ? esc(fmt327(r.e)) : esc(t419('date inconnue'))}</span>${moi(n, 'reads338', i)}</div>`).join('')}
      ${Q.map((q, i) => `<blockquote class="q338"><p data-no-i18n>${esc(q.t).replace(/\n/g, '<br>')}</p><footer><span>${q.p ? esc(t419('page')) + ' ' + esc(q.p) : ''}</span>${moi(n, 'quotes338', i)}</footer></blockquote>`).join('')}</div>`);
  });
  return L.length ? `<details class="c338" id="fam419"${famille419.open === b.id ? ' open' : ''}><summary>${I424('family')} ${esc(t419('Notes et citations de la famille'))}</summary>${L.join('')}</details>` : '';
}
const triLu419 = (a, c) => String(a.e || '').localeCompare(String(c.e || ''));
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target.closest('#fam419 [data-moi419]') : null; if (!t) return;
  e.preventDefault(); e.stopPropagation();
  const b = NAV.cur && books.find(x => x.id === NAV.cur); if (!b) return;
  const n = t.dataset.moi419, k = t.dataset.k419, i = +t.dataset.i419, P = who339(), de = perso419(b, n), a = perso419(b, P);
  if (k === 'rating') { const v = note419(b, n); setPerso419(b, n, {rating: 0}); setPerso419(b, P, {rating: v}); }
  else { const reste = [...(de[k] || [])], [x] = reste.splice(i, 1); if (!x) return;
    const mien = [...(a[k] || []), x]; if (k === 'reads338') mien.sort(triLu419);
    setPerso419(b, n, {[k]: reste}); setPerso419(b, P, {[k]: mien}); }
  famille419.open = b.id; await actBase327(b, () => {});
}, true);

/* ---------- 2. Paramètres › Famille : reprendre ce qui avait été saisi avant la V4.19 ---------- */
/* livres que « P » est seul à avoir ouverts, et dont la note, les citations ou les relectures sont au nom du lecteur principal */
function aReprendre419(P) {
  const me = V27.me;
  return books.filter(b => { if (b.wish || !PK419.some(k => k !== 'carte433' && plein419(b[k]))) return false;
    const r = readOf27(b, me); if (r.status !== 'À lire' || r.date || r.page) return false;
    const qui = V27.others.filter(n => readOf27(b, n).status !== 'À lire'); return qui.length === 1 && qui[0] === P; });
}
function reprise419() {
  if (!FAM339.on) return '';
  const L = V27.others.map(n => [n, aReprendre419(n).length]).filter(x => x[1]); if (!L.length) return '';
  return `<div class="rep419" id="rep419"><b>${esc(t419('Notes et citations d’avant'))}</b><p class="hint">${esc(t419('Avant, la note, les citations et les relectures étaient communes : elles sont gardées au nom du lecteur principal. Pour les livres qu’une seule autre personne a lus, vous pouvez les lui rendre.'))}</p>
    ${L.map(([n, c]) => `<button type="button" class="btn s" data-rep419="${esc(n)}">${avH339(n)} ${esc(t419('Rendre à'))} <span data-no-i18n>${esc(n)}</span> (${c} ${esc(t419(c > 1 ? 'livres' : 'livre'))})</button>`).join('')}</div>`;
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-rep419]') : null; if (!t) return;
  const P = t.dataset.rep419, L = aReprendre419(P); if (!L.length) return refam339();
  if (!(await ask312(`${t419('Donner la note, les citations et les relectures de ces livres à')} ${P} ? (${L.length})`))) return;
  try { pushUndo(t419('Notes et citations') + ' : ' + P); } catch (er) {}
  L.forEach(b => { const a = perso419(b, P);
    setPerso419(b, P, {rating: +a.rating || +b.rating || 0, quotes338: [...(a.quotes338 || []), ...(b.quotes338 || [])], reads338: [...(a.reads338 || []), ...(b.reads338 || [])].sort(triLu419), carte433: a.carte433 || b.carte433});
    b.rating = 0; delete b.carte433; delete b.quotes338; delete b.reads338; b.updatedAt = Date.now(); });
  await DB.putMany('books', L); refam339(); try { renderAll(); } catch (er) {}
  toast(`${L.length} ${t419(L.length > 1 ? 'livres' : 'livre')} : ${t419('notes et citations rendues à')} ${P}`, 3500);
});

/* ---------- 3. Ménage des photos en ligne ---------- */
const MEN419 = {KEY: 'scanly_orph419', DONE: 'scanly_menage419', DAYS: 30, LOT: 300,
  get vus() { try { return JSON.parse(localStorage.getItem(this.KEY) || '{}') || {}; } catch (e) { return {}; } },
  get fait() { try { return JSON.parse(localStorage.getItem(this.DONE) || 'null'); } catch (e) { return null; } }};
/* photos du dépôt que « core » n'utilise pas ; [] au moindre doute (liste incomplète) */
function inutiles419(tree, core, C) { // C : coffre du code familial (V4.62), noms déjà prévus
  if (!tree || tree.truncated || !Array.isArray(tree.tree) || !core || !Array.isArray(core.books)) return [];
  const refs = collectRefs(core, new Set()), noms = C ? new Set([...refs].map(k => C.chemin(k))) : null;
  if (C) return tree.tree.filter(x => x.type === 'blob' && x.path.startsWith(CH462.ENC) && !noms.has(x.path));
  return tree.tree.filter(x => x.type === 'blob' && x.path.startsWith(IMGP) && x.path.endsWith('.txt') && !refs.has(x.path.slice(IMGP.length, -4)));
}
const retrait419 = x => ({path: x.path, mode: '100644', type: 'blob', sha: null});
/* appelée par syncPush (js/07_synchro.js) : entrées à retirer dans cet envoi. force = envoi qui écrase la version en ligne : on ne retire rien */
function menage419(tree, core, force, C) {
  try {
    if (!tree || tree.truncated) return [];
    const L = inutiles419(tree, core, C), vus = MEN419.vus, now = {}, lim = addDays(today(), -MEN419.DAYS), out = [];
    const vide = !core.books.length && !core.cases.length; // bibliothèque vide : peut-être un accident, on garde tout
    L.forEach(x => { const k = x.path.split('/').pop().slice(0, 12), d = vus[k] || today();
      if (!force && !vide && d <= lim && out.length < MEN419.LOT) out.push(retrait419(x)); else now[k] = d; });
    MEN419.next = {vus: now, n: out.length};
    return out;
  } catch (e) { console.warn('LibraID V4.19 ménage', e); MEN419.next = null; return []; }
}
/* l'envoi a réussi : les dates sont retenues */
function menageFait419() {
  const N = MEN419.next; MEN419.next = null; if (!N) return;
  try { localStorage.setItem(MEN419.KEY, JSON.stringify(N.vus)); if (N.n) localStorage.setItem(MEN419.DONE, JSON.stringify({d: today(), n: N.n})); } catch (e) {}
}
const taille419 = o => o >= 1e6 ? (o / 1e6).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(o / 1e3)) + ' Ko';
/* bouton « Effacer les photos inutiles » : cherche, demande, retire */
async function nettoyer419() {
  if (!syncOn() || SY.busy) return;
  if (SY.dirty || !SY.last) await syncNow();
  if (SY.busy) return;
  let fini = false; SY.busy = true; syncPill(); syncMsg('<span class="spin"></span> ' + esc(t419('Recherche des photos inutiles…')));
  try {
    const lire = async () => { const h = await headInfo(); if (!h.hasData || !SY.last || h.sha !== SY.last.sha) throw new Error(t419('Un autre appareil vient d’envoyer des modifications : synchronisez, puis réessayez.'));
      const tree = await gh(`/git/trees/${h.tree}?recursive=1`), map = new Map(tree.tree.map(x => [x.path, x.sha])), core = tree.truncated ? null : await lireCore462(map); if (!core) throw new Error(t419('La liste des photos en ligne est incomplète : rien n’a été effacé.'));
      const C = map.has(DIR + '/core.json') ? null : await coffre462(); if (C) await C.prevoir(collectRefs(core, new Set())); return {h, L: inutiles419(tree, core, C)}; };
    let {h, L} = await lire();
    if (!L.length) { syncMsg('✔ ' + esc(t419('Aucune photo inutile en ligne.'))); return; }
    const o = L.reduce((s, x) => s + (+x.size || 0), 0);
    if (!(await ask312(`${t419('Photos en ligne qui ne servent plus à aucun livre :')} ${L.length}${o ? ' (' + taille419(o) + ')' : ''}.\n${t419('Les retirer du rangement en ligne ? Vos livres et leurs photos ne changent pas.')}`))) { syncMsg(''); return; }
    ({h, L} = await lire()); // relu après la question : un autre appareil a pu envoyer entre-temps
    const n = L.length; let tree = h.tree;
    for (let i = 0; i < n; i += MEN419.LOT) { tree = (await gh('/git/trees', 'POST', {base_tree: tree, tree: L.slice(i, i + MEN419.LOT).map(retrait419)})).sha; syncMsg(`<span class="spin"></span> ${Math.min(n, i + MEN419.LOT)}/${n}…`); }
    if (n) { const date = new Date().toISOString(), cm = await gh('/git/commits', 'POST', {message: `SCANLY · ${CH462.fam ? 'LibraID' : SY.device} · ${date} · ménage : ${n} photo(s) inutile(s)`, tree, parents: [h.sha]});
      await gh('/git/refs/heads/' + SY.branch, 'PATCH', {sha: cm.sha, force: false}); // refusé si un autre appareil a envoyé entre-temps
      SY.last = {sha: cm.sha, date, device: SY.device}; }
    try { localStorage.removeItem(MEN419.KEY); localStorage.setItem(MEN419.DONE, JSON.stringify({d: today(), n})); } catch (e) {}
    fini = true; syncMsg(`✔ ${n} ${esc(t419(n > 1 ? 'photos inutiles retirées' : 'photo inutile retirée'))}`);
  } catch (e) { syncMsg('⚠︎ ' + esc(e.message)); }
  finally { SY.busy = false; syncPill(); renderSyncInfo(); if (fini) info419(); if (SY.dirty) pushLater359(); }
}
function info419() {
  const el = $('#menInfo419'); if (!el) return; const f = MEN419.fait, n = Object.keys(MEN419.vus).length;
  el.textContent = [n ? `${n} ${t419(n > 1 ? 'photos ne servent plus' : 'photo ne sert plus')}.` : '', f ? `${t419('Dernier ménage le')} ${fmtD(f.d)} (${f.n}).` : ''].filter(Boolean).join(' ');
}
/* appelée par bindSyncSettings (js/07_synchro.js) */
function pane419() {
  const a = $('#syInfo'), m = $('#men419'); if (m && !syncOn()) m.remove(); if (!a || !syncOn() || m) return;
  a.insertAdjacentHTML('beforebegin', `<div id="men419" class="men419"><button type="button" class="btn s" id="menGo419">${I424('trash')} ${esc(t419('Effacer les photos inutiles en ligne'))}</button>
    <p class="hint">${esc(t419(VENTE379 ? 'Les photos des livres supprimés ou remplacées quittent la copie en ligne toutes seules après 30 jours.' : 'Les photos des livres supprimés ou remplacées quittent le rangement en ligne toutes seules après 30 jours. L’historique GitHub en garde une copie : pour tout effacer, supprimez le dépôt.'))} <span id="menInfo419"></span></p></div>`);
  $('#menGo419').addEventListener('click', () => { nettoyer419(); }); info419();
}

{ const st = document.createElement('style'); st.id = 'css419';
  st.textContent = `.nt419{color:var(--gold2);white-space:nowrap}
#fam419 summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:6px;font-weight:600;font-size:.9375rem}
.fq419{margin:4px 0 12px}.fl419{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.875rem;min-height:44px}.fq419 .btn{min-height:44px}
.rep419{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}.rep419 .btn{margin:0 6px 6px 0;min-height:44px}
.men419{margin-top:10px}.men419 .btn{min-height:44px}`;
  document.head.appendChild(st); }

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') {
  const fiche = async () => { RD327.edit = null; const b = books.find(x => !x.wish && !x.unknown); if (!b) return; openBook(b.id); await new Promise(r => setTimeout(r, 600)); };
  const reg = id => async () => { if (typeof kid337 === 'function' && kid337()) return; openSettings(); if (typeof H51 !== 'undefined') H51.modal = true; await new Promise(r => setTimeout(r, 300));
    const d = document.querySelector(id)?.closest('details'); if (d) d.open = true; document.querySelector(id)?.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 200)); };
  sujet51('read', {k419: true, v: ['4.19'], t: 'À chacun sa note et ses citations', s: 'Note, citations et relectures par lecteur',
    kw: 'note etoiles citation citations relecture relectures famille lecteur chacun personnel separe commun rendre reprendre',
    steps: [
      {x: 'Les étoiles, les citations et les relectures appartiennent au lecteur choisi en haut de l’écran. « Mes lectures » et les défis suivent.', prep: fiche, sel: ['#bStars', '#rd327', '#dBody']},
      {x: '« Notes et citations de la famille », dans la fiche, montre celles des autres. « C’est à moi » reprend une note, une relecture ou une citation enregistrée au nom d’un autre.', prep: fiche, sel: ['#fam419', '#rd327', '#dBody']},
      {x: 'Ce qui a été saisi avant cette version est gardé au nom du lecteur principal. S’il y a des livres lus par une seule autre personne, un bouton permet de tout lui rendre ici.', prep: reg('#pFam339'), sel: ['#rep419', '#pFam339', '#mbox']}]});
  sujet51('save', {k419m: true, v: ['4.19'], t: 'Photos inutiles en ligne', s: 'Ménage de la synchronisation',
    kw: 'photo photos image supprimee inutile menage nettoyer effacer place github synchronisation depot',
    steps: [{x: 'Les photos dont plus aucun livre ne se sert quittent le rangement en ligne après 30 jours. « Effacer les photos inutiles en ligne » le fait tout de suite et indique d’abord combien il y en a.', prep: reg('#syOwner'), sel: ['#men419', '#syInfo', '#mbox']}]});
}
