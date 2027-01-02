/* =====================================================================
   SCANIBOOK V3.27 – FICHE LECTURE + « MES LECTURES »
   Version 4 de l'analyse du 12 déc. 2026 (expérience du lecteur).
   1. La fiche d'un livre s'ouvre en MODE LECTURE (et non plus comme un formulaire) :
      couverture, titre, résumé, puis une carte « Ma lecture » avec les gestes du lecteur :
        À lire   → « ▶ Je commence »  (statut En cours, commencé aujourd'hui)
        En cours → page actuelle (barre de progression) + « ✓ J'ai fini » (Lu, date de fin aujourd'hui)
        Lu       → date de fin modifiable + « ↺ Je le relis »
      Les étoiles et ces gestes sont enregistrés aussitôt (↶ annule). Les détails utiles (série, éditeur,
      pages, ISBN, prêt, étiquettes, notes) sont affichés en lecture seule.
      « ✏️ Modifier la fiche » (bas de la fiche) affiche le formulaire habituel ; « Enregistrer » ou
      « Annuler » reviennent au mode lecture. Nouveau livre, livre à identifier, bandeaux « À vérifier » et
      « Doublon » : formulaire directement. Les outils Notice (ISBN, bases, BnF, IA) passent seuls en
      modification puisqu'ils remplissent le formulaire.
      Réglage sur l'appareil : scanly_read327 = '0' pour ouvrir toujours le formulaire (tests : désactivé
      sous navigator.webdriver sauf scanly_read327 = '1').
   2. Nouvelle vue « Mes lectures » (#v-reads, bouton du sélecteur de vues ; sur iPhone l'onglet du bas
      « Lectures » de la navigation unifiée appelle openReads325) : objectif de l'année, chiffres de l'année,
      livres en cours (page + « J'ai fini » sans ouvrir la fiche), historique des livres lus par année,
      pile à lire. Données existantes uniquement (status, page, readStart, readDate, rating, scanly_goal27) :
      rien de nouveau n'est stocké, la synchronisation et les anciennes versions ne changent pas.
   Perf : aucune nouvelle couche 3D ; la vue n'est dessinée que lorsqu'elle est visible, 200 lignes max.
   ===================================================================== */
'use strict';
const t327 = s => (typeof T28 === 'function' ? T28(s) : s);
const RD327 = {
  edit: null, year: String(new Date().getFullYear()), goalEdit: false,
  get on() { if (kid337()) return true; const v = localStorage.getItem('scanly_read327'); return v ? v !== '0' : !navigator.webdriver; }
};
const st327 = b => (typeof readOf27 === 'function' ? readOf27(b).status : (b.status === 'Prêté' ? (b.prevStatus || 'À lire') : (b.status || 'À lire')));
function setSt327(b, s) { if (b.status === 'Prêté') b.prevStatus = s; else b.status = s; }
const fmt327 = d => { try { return d ? new Date(d + 'T12:00:00').toLocaleDateString(document.documentElement.lang || 'fr-FR', {day: 'numeric', month: 'long', year: 'numeric'}) : ''; } catch (e) { return d; } };
const pct327 = b => (b.pages && b.page ? Math.min(100, Math.round(b.page / b.pages * 100)) : null);

/* ---------- 1. Fiche en mode lecture ---------- */
/* V3.39 : card327 / act327 / reads327 passent par la famille (js/98_v339.js) quand elle existe */
function card327(b) { return typeof card339 === 'function' ? card339(b) : cardBase327(b); }
function cardBase327(b) {
  const s = st327(b), p = pct327(b), loan = typeof isLoaned === 'function' && isLoaned(b);
  let read = '';
  if (!b.wish) {
    const pill = s === 'Lu' ? `✓ ${t327('Lu')}${b.readDate ? ' · ' + esc(fmt327(b.readDate)) : ''}` : s === 'En cours' ? `${I424('book')} ${t327('En cours')}${b.readStart ? ' · ' + t327('depuis le') + ' ' + esc(fmt327(b.readStart)) : ''}` : `○ ${t327('À lire')}`;
    read = `<div class="rd327-h"><b>${t327('Ma lecture')}</b><span class="rd327-pill s-${s === 'Lu' ? 'lu' : s === 'En cours' ? 'cours' : 'alire'}">${pill}</span></div>`;
    if (s === 'En cours') read += `<div class="rd327-prog"><div class="pbar"><i style="width:${p || 0}%"></i></div>
      <div class="rd327-page"><label for="rdPage327">${t327('Page')}</label><input class="fld" id="rdPage327" type="number" inputmode="numeric" min="0" value="${esc(b.page ?? '')}" placeholder="0"><span>${b.pages ? '/ ' + b.pages : ''}${p != null ? ' · ' + p + ' %' : ''}</span><button type="button" class="btn s sm" id="rdPageOk327">OK</button></div></div>`;
    if (s === 'Lu') read += `<div class="rd327-page"><label for="rdDate327">${t327('Fini le')}</label><input class="fld" id="rdDate327" type="date" value="${esc(b.readDate || '')}"></div>`;
    read += `<div class="btns rd327-act">${s === 'En cours' ? `<button type="button" class="btn p" id="rdDone327">✓ ${t327('J’ai fini')}</button>` : s === 'Lu' ? `<button type="button" class="btn s" id="rdAgain327">↺ ${t327('Je le relis')}</button>` : `<button type="button" class="btn p" id="rdStart327">▶ ${t327('Je commence')}</button>`}</div>`;
  }
  const row = (k, v) => v ? `<div><dt>${t327(k)}</dt><dd data-no-i18n>${v}</dd></div>` : '';
  const tags = typeof tagsOf27 === 'function' ? tagsOf27(b) : [];
  const fmtF = b.format323 && typeof FORMATS323 !== 'undefined' ? (FORMATS323.find(f => f[0] === b.format323) || [])[1] : '';
  const info = [
    row('Série', b.series ? esc(b.series) + (collection499(b) ? esc(num499(b)) : b.volume ? ' · ' + t327('tome') + ' ' + esc(b.volume) : '') : ''),
    row('Cycle', b.series ? esc(ecrit503(cyc503(b))) : ''),
    row('Éditeur', esc(b.publisher || '') + (b.year ? (b.publisher ? ', ' : '') + esc(b.year) : '')),
    row('Pages', b.pages ? esc(b.pages) : ''),
    row('Format', fmtF ? esc(fmtF) : ''),
    row('ISBN', esc(b.isbn || '')),
    row('Prêt', loan ? esc(b.loanTo || '?') + (b.loanDue ? ' · ' + t327('retour le') + ' ' + esc(fmt327(b.loanDue)) : '') : ''),
    row('Étiquettes', tags.map(esc).join(', ')),
    row('Mes notes', b.notes ? esc(b.notes).slice(0, 600).replace(/\n/g, '<br>') : '')].join('');
  return `<section id="rd327" class="rdc327">${read}${info ? `<dl class="rd327-info">${info}</dl>` : ''}</section>`;
}
function fiche327(b, isNew) {
  const dr = $('#drawer'), body = $('#dBody'); if (!dr || !body || !b) return;
  const old = $('#rd327'); if (old) old.remove();
  if (!RD327.on || isNew) { dr.classList.remove('rd327', 'ed327'); return; }
  if (RD327.edit && RD327.edit !== b.id) RD327.edit = null;
  const q = body.querySelector('.det-top') || body.querySelector('.fiche-quick20');
  if (q) q.insertAdjacentHTML('afterend', card327(b));
  const foot = $('#dFoot .btns') || ($('#bSave') && $('#bSave').parentElement);
  if (foot && !$('#bEdit327')) { foot.insertAdjacentHTML('afterbegin', `<button type="button" class="btn p" id="bEdit327">${I424('pen')} ${t327('Modifier la fiche')}</button>`);
    const sv = $('#bSave'); if (sv) sv.insertAdjacentHTML('beforebegin', `<button type="button" class="btn s" id="bCancel327">${t327('Annuler')}</button>`); }
  const reading = kid337() || !b.unknown && RD327.edit !== b.id && !$('#dup83');
  dr.classList.toggle('rd327', reading); dr.classList.add('ed327');
  queueMicrotask(() => { if (dr.classList.contains('rd327') && ($('#rev96') || $('#dup83'))) edit327(false); });
}
function edit327(scroll = true) {
  const dr = $('#drawer'); if (!dr || kid337()) return; RD327.edit = NAV.cur || null; // V4.25 : pas de modification en mode enfant
  dr.classList.remove('rd327');
  const s = $('#dBody details.fsec20[data-sec=info]'); if (s) s.open = true;
  if (scroll && s) s.scrollIntoView({block: 'start', behavior: 'smooth'});
}
function act327(b, fn) { return typeof act339 === 'function' ? act339(b, fn) : actBase327(b, fn); }
async function actBase327(b, fn) {
  fn(b); await saveBook(b);
  const sc = $('#dBody') ? $('#dBody').scrollTop : 0;
  try { renderAll(); } catch (e) {}
  if ($('#drawer').classList.contains('on') && NAV.cur === b.id) { openBook(b.id, false, true); const d = $('#dBody'); if (d) d.scrollTop = sc; }
}
const start327 = b => { setSt327(b, 'En cours'); if (!b.readStart) b.readStart = today(); };
const done327 = b => { setSt327(b, 'Lu'); b.readDate = today(); if (b.pages) b.page = Number(b.pages); if (typeof reward337 === 'function') reward337(b); if (typeof check340 === 'function') setTimeout(() => { try { check340(); } catch (e) {} }, 600); }; // V3.37 : étoile en mode enfant
async function page327(b, v) {
  const n = Math.max(0, parseInt(v) || 0);
  if (n && b.pages && n >= Number(b.pages) && await ask312(t327('Dernière page atteinte : marquer ce livre comme « Lu » ?'))) return act327(b, done327);
  return act327(b, x => { x.page = n || null; if (n && st327(x) === 'À lire') start327(x); });
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  const dr = $('#drawer'); if (!dr || !t.closest('#drawer')) return;
  if (t.closest('#bEdit327')) { e.preventDefault(); return edit327(); }
  if (t.closest('#bCancel327')) { e.preventDefault(); const id = NAV.cur; if (!id) return;
    if (bookDirty && !(await ask312(t327('Abandonner les modifications de la fiche ?')))) return;
    bookDirty = false; RD327.edit = null; openBook(id, false, true); return; }
  /* outils qui remplissent le formulaire : on passe en modification pour voir et enregistrer */
  if (dr.classList.contains('rd327') && t.closest('#bScanIsbn,#bIsbnUpd,#bEdition,#bIdent')) return edit327(false);
  /* Enregistrer (livre existant) : retour au mode lecture */
  if (t.closest('#bSave,#bookSaveNext') && NAV.cur && !dr.classList.contains('rd327')) { RD327.edit = null; if (dr.classList.contains('ed327')) setTimeout(() => { if ($('#drawer.rd327') && Date.now() - DIT433.t > 3000) toast(t327('Enregistré'), 1800); }, 500); return; }
  const b = NAV.cur && books.find(x => x.id === NAV.cur); if (!b || !dr.classList.contains('rd327')) return;
  if (t.closest('#rdStart327')) return act327(b, start327);
  if (t.closest('#rdDone327')) return act327(b, done327);
  if (t.closest('#rdAgain327')) return act327(b, x => { if (typeof again338 === 'function') again338(x); setSt327(x, 'En cours'); x.readStart = today(); x.page = null; });
  if (t.closest('#rdPageOk327')) return page327(b, $('#rdPage327').value);
}, true);
document.addEventListener('input', e => { if (e.target && e.target.closest && e.target.closest('#rd327')) e.stopPropagation(); }, true); // pas de « modifications non enregistrées »
document.addEventListener('change', e => {
  const t = e.target; if (!t || !t.closest || !t.closest('#rd327')) return; e.stopPropagation(); if (!$('#drawer.rd327')) return;
  const b = NAV.cur && books.find(x => x.id === NAV.cur); if (!b) return;
  if (t.id === 'rdDate327' && t.value) { act327(b, x => { x.readDate = t.value; }); }
  else if (t.id === 'rdPage327') { page327(b, t.value); }
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'rdPage327') { e.preventDefault(); e.target.blur(); } });
/* étoiles : enregistrées aussitôt en mode lecture (après le gestionnaire d'origine) */
document.addEventListener('click', e => {
  const s = e.target && e.target.closest && e.target.closest('#bStars b'); if (!s || !$('#drawer.rd327')) return;
  const b = NAV.cur && books.find(x => x.id === NAV.cur); if (!b) return;
  setTimeout(async () => { setPerso419(b, who339(), {rating: $$('#bStars b.on').length}); await saveBook(b); bookDirty = false; }, 0);
});
{
  ficheApres(function (idOrBook, isNew = false) {
  try { fiche327(isNew ? idOrBook : books.find(x => x.id === idOrBook), isNew); } catch (e) { console.warn('LibraID V3.27 fiche', e); }
}); }

/* ---------- 2. Vue « Mes lectures » ---------- */
function reads327() { return typeof reads339 === 'function' ? reads339() : readsBase327(); }
function readsBase327() {
  const v = $('#v-reads'); if (!v || !v.classList.contains('on')) return;
  if (!books.length) { v.innerHTML = debut425('reads'); return; } // V4.25
  const own = books.filter(b => !b.wish && !b.unknown), y = RD327.year, all = y === 'all';
  const cur = own.filter(b => st327(b) === 'En cours').sort((a, b) => String(b.readStart || '').localeCompare(String(a.readStart || '')) || (pct327(b) || 0) - (pct327(a) || 0));
  const lus = own.filter(b => st327(b) === 'Lu'), yr = lus.filter(b => all || String(b.readDate || '').startsWith(y))
    .sort((a, b) => String(b.readDate || '').localeCompare(String(a.readDate || '')));
  const pages = yr.reduce((s, b) => s + (Number(b.pages) || 0), 0), rated = yr.filter(b => b.rating), avg = rated.length ? rated.reduce((s, b) => s + b.rating, 0) / rated.length : 0;
  const pile = own.filter(b => st327(b) === 'À lire').length;
  const nd334 = all ? 0 : lus.filter(b => !/^\d{4}/.test(String(b.readDate || ''))).length; // V3.34 : « Lu » sans date de fin
  const nd334h = nd334 ? `<p class="hint nd334">${nd334} ${t327(nd334 > 1 ? 'livres « Lu » sans date de fin ne comptent dans aucune année.' : 'livre « Lu » sans date de fin ne compte dans aucune année.')} <button type="button" class="linkbtn20" id="rvNoDate334">${t327('Les compter en')} ${esc(y)}</button> · <button type="button" class="linkbtn20" id="rvAll334">${t327('Voir toutes les années')}</button></p>` : '';
  const years = [...new Set([String(new Date().getFullYear()), ...lus.map(b => String(b.readDate || '').slice(0, 4)).filter(x => /^\d{4}$/.test(x))])].sort().reverse();
  const g = all ? 0 : (typeof V27 !== 'undefined' ? V27.goal(y) : 0), gq = g ? Math.min(100, Math.round(yr.length / g * 100)) : 0;
  const cov = b => `<div class="rv327-cv">${coverHTML(b, 'cover')}</div>`;
  const ttl = b => `<b data-no-i18n>${esc(typeof dispTitle === 'function' ? dispTitle(b) : b.title)}</b><small data-no-i18n>${esc(b.author || '')}</small>`;
  const goal = all ? '' : `<section class="rv327-card rv327-goal"><h3>${t327('Objectif')} ${esc(y)}</h3>
      <div class="rv327-big"><b>${yr.length}</b>${g ? ` / ${g}` : ''} <span>${t327(yr.length > 1 ? 'livres lus' : 'livre lu')}</span></div>
      ${g ? `<div class="pbar"><i style="width:${gq}%"></i></div><p class="hint">${yr.length >= g ? but433(yr.length) : t327('Encore') + ' ' + (g - yr.length) + ' ' + t327('pour atteindre l’objectif')}</p>` : `<p class="hint">${t327('Pas d’objectif fixé')}</p>`}
      ${RD327.goalEdit ? `<div class="rd327-page"><input class="fld" id="rvGoalIn327" type="number" inputmode="numeric" min="0" value="${g || 12}"><button type="button" class="btn p sm" id="rvGoalOk327">OK</button></div>` : `<button type="button" class="linkbtn20" id="rvGoal327">${g ? t327('Modifier l’objectif') : t327('Fixer un objectif')}</button>`}</section>`;
  v.innerHTML = `<div class="rv327">
    <div class="rv327-head"><h2>${t327('Mes lectures')}</h2><select class="tsel" id="rvYear327" aria-label="${t327('Année')}">${years.map(x => `<option value="${x}" ${x === y ? 'selected' : ''}>${x}</option>`).join('')}<option value="all" ${all ? 'selected' : ''}>${t327('Toutes les années')}</option></select></div>
    <section class="rv327-card"><h3>${t327('En cours')} (${cur.length})</h3>${cur.length ? cur.slice(0, 50).map(b => { const p = pct327(b);
      return `<div class="rv327-row" data-id="${esc(b.id)}">${cov(b)}<div class="rv327-t" data-open327="${esc(b.id)}">${ttl(b)}<div class="pbar"><i style="width:${p || 0}%"></i></div><small>${b.page ? t327('page') + ' ' + b.page + (b.pages ? ' / ' + b.pages : '') : t327('page non renseignée')}${p != null ? ' · ' + p + ' %' : ''}</small></div>
        <div class="rv327-b"><input class="fld" type="number" inputmode="numeric" min="0" data-pg327="${esc(b.id)}" value="${esc(b.page ?? '')}" placeholder="${t327('page')}" aria-label="${t327('Page actuelle')}"><button type="button" class="btn p sm" data-done327="${esc(b.id)}">✓ ${t327('J’ai fini')}</button></div></div>`; }).join('')
      : `<p class="hint">${t327('Aucun livre en cours. Ouvrez la fiche d’un livre et touchez « Je commence ».')}</p>`}</section>
    <div class="rv327-top">${goal}<section class="rv327-card rv327-stats"><h3>${all ? t327('Bilan') : t327('Bilan') + ' ' + esc(y)}</h3>
      <div class="rv327-nums"><div><b>${yr.length}</b><span>${t327('lus')}</span></div><div><b>${pages.toLocaleString('fr-FR')}</b><span>${t327('pages')}</span></div><div><b>${avg ? avg.toFixed(1).replace('.', ',') + ' ★' : '—'}</b><span>${t327('note moyenne')}</span></div></div>
      ${nd334h}<p class="hint">${t327('Pile à lire')} : <b>${pile}</b> ${pile ? `· <button type="button" class="linkbtn20" id="rvPile327">${t327('voir ces livres')}</button>` : ''}</p></section></div>
    <section class="rv327-card"><h3>${all ? t327('Livres lus') : t327('Lus en') + ' ' + esc(y)} (${yr.length})</h3>${yr.length ? yr.slice(0, 200).map(b =>
      `<div class="rv327-row" data-open327="${esc(b.id)}">${cov(b)}<div class="rv327-t">${ttl(b)}<small>${b.readDate ? t327('fini le') + ' ' + esc(fmt327(b.readDate)) : t327('date de fin inconnue')}</small></div><div class="rv327-st">${b.rating ? '★'.repeat(b.rating) : ''}</div></div>`).join('')
      : `<p class="hint">${t327('Aucun livre terminé pour cette période.')}</p>`}</section></div>`;
  if (typeof reads338 === 'function') try { reads338(v); } catch (e) { console.warn('LibraID V3.38', e); } // pile à lire, médiathèque, relectures, citations
  if (typeof defis340 === 'function') { try { defis340(v, {y, all}); } catch (e) { console.warn('LibraID 3.40 défis', e); } }   // V3.40 : défis de lecture
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t || !t.closest('#v-reads')) return;
  const o = t.closest('[data-open327]'); const dn = t.closest('[data-done327]');
  if (dn) { const b = books.find(x => x.id === dn.dataset.done327); if (b) { done327(b); await saveBook(b); try { renderAll(); } catch (er) {} reads327(); toast(t327('Bravo ! Livre terminé') + ' : ' + dispTitle(b), 2500); } return; }
  if (t.closest('#rvGoal327')) { RD327.goalEdit = true; reads327(); const i = $('#rvGoalIn327'); if (i) { i.focus(); i.select(); } return; }
  if (t.closest('#rvGoalOk327')) { const G = V27.goals, n = parseInt($('#rvGoalIn327').value) || 0, k = RD327.year + '|' + V27.me; if (n > 0) G[k] = n; else delete G[k]; V27.goals = G; RD327.goalEdit = false; return reads327(); }
  if (t.closest('#rvAll334')) { RD327.year = 'all'; return reads327(); }
  if (t.closest('#rvNoDate334')) { // V3.34 : date de fin = 31 décembre de l'année affichée (ou aujourd'hui pour l'année en cours) ; ↶ annule
    const y = RD327.year, d = y === String(new Date().getFullYear()) ? today() : y + '-12-31';
    const L = books.filter(b => !b.wish && !b.unknown && st327(b) === 'Lu' && !/^\d{4}/.test(String(b.readDate || '')));
    if (!L.length) return reads327();
    if (L.length > 1 && !await ask312(t327('Marquer ces livres comme lus en') + ' ' + y + ' (' + L.length + ') ?')) return;
    try { pushUndo(t327('Date de lecture') + ' : ' + L.length + ' ' + t327('livres')); } catch (er) {}
    L.forEach(b => { b.readDate = d; }); await DB.putMany('books', L); try { renderAll(); } catch (er) {} reads327(); toast(L.length + ' ' + t327('livres comptés en') + ' ' + y, 2500); return; }
  if (t.closest('#rvPile327')) { Object.assign(F, {status: 'À lire'}); if ($('#fStatus')) $('#fStatus').value = 'À lire'; setView('cat'); return renderAll(); }
  if (o && !t.closest('input,button')) return openBook(o.dataset.open327);
});
document.addEventListener('change', async e => {
  const t = e.target; if (!t || !t.closest || !t.closest('#v-reads')) return;
  if (t.id === 'rvYear327') { RD327.year = t.value; RD327.goalEdit = false; return reads327(); }
  if (t.dataset.pg327) { const b = books.find(x => x.id === t.dataset.pg327); if (!b) return; const n = Math.max(0, parseInt(t.value) || 0);
    if (n && b.pages && n >= Number(b.pages) && await ask312(t327('Dernière page atteinte : marquer ce livre comme « Lu » ?'))) done327(b); else b.page = n || null;
    await saveBook(b); reads327(); }
});
document.addEventListener('keydown', e => { const t = e.target; if (e.key === 'Enter' && t && (t.dataset && t.dataset.pg327 || t.id === 'rvGoalIn327')) { e.preventDefault(); if (t.id === 'rvGoalIn327') $('#rvGoalOk327').click(); else t.blur(); } });
{ const sv327 = setView;
  setView = function (v) { const r = sv327.apply(this, arguments); if (v === 'reads') { RD327.goalEdit = false; reads327(); } return r; }; }
{ const ra327 = renderAll;
  renderAll = function () { const r = ra327.apply(this, arguments); try { if ($('#v-reads.on') && !document.activeElement?.closest?.('#v-reads')) reads327(); } catch (e) {} return r; }; }
if (typeof window.openReads325 !== 'function') window.openReads325 = () => { try { closeModal(); } catch (e) {} setView('reads'); };

/* ---------- Aide intégrée + visite guidée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const th = T.find(t => t.k === 'read') || T[0];
    const fiche = async () => { RD327.edit = null; const b = books.find(x => !x.wish && !x.unknown) || books[0]; if (!b || typeof openBook !== 'function') return; openBook(b.id); await new Promise(r => setTimeout(r, 600)); };
    if (!all.some(p => p.k327f)) th.topics.unshift({k327f: true, v: ['3.27'], t: 'La fiche d’un livre en mode lecture', s: 'Je commence, j’ai fini, page actuelle',
      kw: 'fiche lecture lire commence fini termine page progression note etoile modifier formulaire relire',
      steps: [
        {x: 'La fiche s’ouvre en mode lecture : couverture, résumé et votre carte « Ma lecture ». « ▶ Je commence » passe le livre en cours ; « ✓ J’ai fini » le marque lu avec la date du jour. Tout est enregistré aussitôt (↶ annule).', prep: fiche, sel: ['#rd327', '#dBody']},
        {x: 'Livre en cours : indiquez la page atteinte, la barre de progression suit. Les étoiles en haut donnent votre note, enregistrée d’un geste.', sel: ['#rd327', '#bStars']},
        {x: '« Modifier la fiche » affiche tous les champs (titre, série, rangement, prêt, notes…). « Enregistrer » ou « Annuler » reviennent au mode lecture.', sel: ['#bEdit327', '#dFoot']}]});
    if (!all.some(p => p.k327v)) th.topics.unshift({k327v: true, v: ['3.27'], t: 'Mes lectures', s: 'En cours, objectif de l’année, historique',
      kw: 'mes lectures objectif annee historique lus en cours pile a lire bilan statistiques',
      steps: [{x: '« Mes lectures » réunit vos livres en cours (page et « J’ai fini » sans ouvrir la fiche), votre objectif de l’année, le bilan et l’historique des livres lus, année par année.',
        prep: async () => { setView('reads'); await new Promise(r => setTimeout(r, 300)); }, sel: ['#tabs29 [data-tab="reads"]', '#viewSeg [data-v="reads"]', '#viewCompact19', '#v-reads']}]});
    const old = all.find(p => p.t === 'Statut de lecture et note');
    if (old && !old.k327) { old.k327 = true; old.v = [...new Set([...(old.v || []), '3.27'])]; old.steps = [{x: 'Dans la fiche d’un livre, la carte « Ma lecture » : « Je commence », page actuelle, « J’ai fini ». Les étoiles en haut de la fiche donnent votre note.', prep: async () => { RD327.edit = null; const b = books.find(x => !x.wish) || books[0]; if (b) { openBook(b.id); await new Promise(r => setTimeout(r, 600)); } }, sel: ['#rd327', '#dBody']}]; }
    return T;
  });
}
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41;
    if (!S.some(x => x && x.s327)) { const i = S.findIndex(x => x && x.t === 'Les vues');
      S.splice(i >= 0 ? i + 1 : S.length, 0, {s327: true, t: 'Mes lectures', sel: ['#tabs29 [data-tab="reads"]', '#viewSeg [data-v="reads"]', '#viewCompact19'], x: 'Vos livres en cours, votre objectif de l’année et l’historique de vos lectures. Dans la fiche d’un livre, « Je commence » et « J’ai fini » suffisent.'}); }
    return S;
  });
}
