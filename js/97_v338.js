/* =====================================================================
   SCANIBOOK V3.38 – CARNET DU LECTEUR
   Proposition 3 de la critique par âges de la V3.35 (regard du passionné de livres).
   1. Citations : dans la fiche (mode lecture), « ❝ Citations » : ajouter un passage avec sa page,
      le retirer d'un ✕. b.quotes338 = [{t: texte, p: page|null, d: 'AAAA-MM-JJ'}].
   2. Relectures datées : « ↺ Je le relis » garde la lecture précédente dans b.reads338 = [{s: début, e: fin, r: note}] ;
      la fiche affiche « Lu N fois » et l'historique ; « ＋ Une lecture passée » ajoute une date de fin ancienne.
   3. Emprunts en médiathèque : b.lib338 = {n: nom, d: emprunté le, due: à rendre le, ret: rendu le}.
      Un livre emprunté n'est rangé dans aucun meuble (ni dans « Non rangés »), ne compte pas dans « ouvrages »
      ni dans les tomes possédés d'une série, porte l'icône 🏛️. « Mes lectures » liste les emprunts en cours
      (Rendu, +3 semaines, Nouvel emprunt) ; rappel au lancement 3 jours avant la date de retour et en retard.
   4. L'objet livre : section « Mon exemplaire » de la fiche (Modifier) : édition, traducteur, première édition,
      dédicace, état, provenance → b.ed338 = {ed, trd, first, ded, etat, prov} ; affichés en lecture seule.
   5. Pile à lire ordonnée (« Mes lectures », rangée depuis la V3.75 dans js/121_v375.js) : ordre (b.pal338 = rang), « attend depuis… »,
      « ▶ Je commence » ; dans la fiche d'un livre à lire : « ⇧ Lire ensuite » le met en tête.
   Tout est stocké dans le livre : synchronisation, sauvegardes et anciennes versions gardent ces champs.
   Perf : aucune couche 3D, rien de dessiné hors fiche / « Mes lectures ».
   ===================================================================== */
'use strict';
const t338 = s => (typeof T28 === 'function' ? T28(s) : s);
const S338 = {quote: false, past: false, allPile: false};
const ETATS338 = ['Neuf', 'Très bon état', 'Bon état', 'Usé', 'Abîmé'];
const libOn338 = b => !!(b && b.lib338 && !b.lib338.ret);
const libLate338 = b => libOn338(b) && b.lib338.due && b.lib338.due < today();
const timesRead338 = b => (b.reads338 || []).length + (st327(b) === 'Lu' ? 1 : 0);
function ago338(ms) {
  const d = Math.max(0, Math.floor((Date.now() - ms) / 864e5));
  if (d < 1) return t338('aujourd’hui'); if (d < 45) return d + ' ' + t338(d > 1 ? 'jours' : 'jour');
  const m = Math.round(d / 30.4); if (m < 24) return m + ' ' + t338('mois'); return Math.floor(d / 365) + ' ' + t338('ans');
}
/* « ↺ Je le relis » (js/87_v327.js) : la lecture terminée passe dans l'historique */
function again338(b) {
  if (!b.readDate && !b.readStart) return;
  (b.reads338 = b.reads338 || []).push({s: b.readStart || null, e: b.readDate || null, r: b.rating || 0});
}
/* pile à lire : livres « À lire » possédés ou empruntés (pas les souhaits), dans l'ordre choisi */
function pile338() {
  return books.filter(b => !b.wish && !b.unknown && st327(b) === 'À lire' && !(b.lib338 && b.lib338.ret))
    .sort((a, b) => (rang367(a) ?? 1e9) - (rang367(b) ?? 1e9) || (a.addedAt || 0) - (b.addedAt || 0));
}
/* V3.67 : n = nombre de livres dont le rang est fixé ; les suivants jamais rangés restent dans l'ordre d'ajout (rien à réécrire) */
async function rank338(list, n = list.length) { const ch = []; list.forEach((b, i) => { const r = rang367(b); if (r !== i + 1 && (i < n || r != null)) { setRang367(b, i + 1); b.updatedAt = Date.now(); ch.push(b); } }); if (ch.length) await DB.putMany('books', ch); }

/* ---------- 1. Fiche en mode lecture : relectures, citations, exemplaire, médiathèque ---------- */
function card338(b) {
  const row = (k, v) => v ? `<div><dt>${t338(k)}</dt><dd data-no-i18n>${v}</dd></div>` : '';
  let h = '';
  if (libOn338(b) || (b.lib338 && b.lib338.ret)) { const L = b.lib338, late = libLate338(b);
    h += `<div class="c338 lib338${late ? ' late338' : ''}"><b>🏛️ ${t338('Emprunté')}${L.n ? ' · <span data-no-i18n>' + esc(L.n) + '</span>' : ''}</b>
      <small>${L.ret ? t338('Rendu le') + ' ' + esc(fmt327(L.ret)) : (late ? '⚠️ ' + t338('En retard : à rendre le') : t338('À rendre le')) + ' ' + esc(fmt327(L.due))}</small>
      ${L.ret ? '' : `<div class="btns"><button type="button" class="btn p sm" id="libRet338">✓ ${t338('Rendu')}</button><button type="button" class="btn s sm" id="libExt338">＋3 ${t338('semaines')}</button></div>`}</div>`; }
  if (!b.wish) {
    const s = st327(b), R = b.reads338 || [], n = timesRead338(b);
    if (s === 'À lire') { const P = pile338(), i = P.findIndex(x => x.id === b.id);
      if (i >= 0) h += `<div class="c338 pal338"><span>${t338('Pile à lire')}${rang367(b) != null || !i ? ` : <b>n° ${i + 1}</b> / ${P.length}` : ` (${P.length})`}</span>${i > 0 ? `<button type="button" class="btn s sm" id="palTop338">⇧ ${t338('Lire ensuite')}</button>` : ''}</div>`; }
    if (R.length || s === 'Lu') {
      h += `<div class="c338" id="rr338"><h4>↺ ${n > 1 ? t338('Lu') + ' ' + n + ' ' + t338('fois') : t338('Mes lectures de ce livre')}</h4>
        ${R.length ? `<ul class="rr338">${R.map((r, i) => `<li><span>${r.s && r.e && r.s !== r.e ? esc(fmt327(r.s)) + ' → ' : ''}${r.e ? esc(fmt327(r.e)) : t338('date inconnue')}${r.r ? ' · ' + '★'.repeat(r.r) : ''}</span><button type="button" class="x338" data-rrdel338="${i}" aria-label="${t338('Retirer cette lecture')}">✕</button></li>`).join('')}</ul>` : ''}
        ${S338.past ? `<div class="rd327-page"><label for="rrIn338">${t338('Fini le')}</label><input class="fld" id="rrIn338" type="date" max="${today()}"><button type="button" class="btn p sm" id="rrOk338">OK</button></div>`
          : `<button type="button" class="linkbtn20" id="rrAdd338">＋ ${t338('Une lecture passée')}</button>`}</div>`; }
  }
  const Q = b.quotes338 || [];
  h += `<div class="c338" id="qq338"><h4>❝ ${t338('Citations')}${Q.length ? ' (' + Q.length + ')' : ''}</h4>
    ${Q.map((q, i) => `<blockquote class="q338"><p data-no-i18n>${esc(q.t).replace(/\n/g, '<br>')}</p><footer>${q.p ? t338('page') + ' ' + esc(q.p) : ''}<button type="button" class="x338" data-qdel338="${i}" aria-label="${t338('Retirer cette citation')}">✕</button></footer></blockquote>`).join('')}
    ${S338.quote ? `<div class="qf338"><textarea class="fld" id="qT338" rows="3" aria-label="${t338('Citation')}" placeholder="${t338('Recopiez le passage…')}"></textarea>
      <div class="rd327-page"><label for="qP338">${t338('Page')}</label><input class="fld" id="qP338" type="number" inputmode="numeric" min="0" value="${esc(b.page ?? '')}"><button type="button" class="btn p sm" id="qOk338">${t338('Ajouter')}</button><button type="button" class="btn s sm" id="qNo338">${t338('Annuler')}</button></div></div>`
      : `<button type="button" class="linkbtn20" id="qAdd338">＋ ${t338('Ajouter une citation')}</button>`}</div>`;
  const E = b.ed338 || {};
  const ex = [row('Édition', esc(E.ed || '')), row('Traduction', E.trd ? esc(E.trd) : ''), row('Première édition', E.first ? '✓' : ''),
    row('Dédicace', esc(E.ded || '')), row('État', E.etat ? esc(t338(E.etat)) : ''), row('Provenance', esc(E.prov || '')), row('Prix payé', b.paid366 != null ? eur(b.paid366) : ''), row('Acheté le', b.bought366 ? esc(fmt327(b.bought366)) : '')].join('');
  if (ex) h += `<div class="c338"><h4>📕 ${t338('Mon exemplaire')}</h4><dl class="rd327-info">${ex}</dl></div>`;
  return h;
}
function fiche338(b, isNew) {
  if (!b) return; if (S338.past !== b.id) S338.past = false; if (S338.quote !== b.id) S338.quote = false;
  const rd = $('#rd327'); if (rd && !isNew) { rd.querySelectorAll('.c338').forEach(e => e.remove()); rd.insertAdjacentHTML('beforeend', card338(b)); }
  form338(b, isNew);
}
/* formulaire (✏️ Modifier la fiche) : section « Mon exemplaire et médiathèque » */
function form338(b, isNew) {
  const body = $('#dBody'), notes = body && body.querySelector('details[data-sec="notes"]'); if (!notes || $('#eEd338')) return;
  const E = b.ed338 || {}, L = b.lib338 || null;
  const d = document.createElement('details'); d.className = 'fsec20'; d.dataset.sec = 'ex338'; d.open = !!L || ficheSecOpen20('ex338', false);
  d.innerHTML = `<summary>${t338('Mon exemplaire et médiathèque')}</summary><div class="fsec20-body">
    <div class="g2"><div><label class="l" for="eEd338">${t338('Édition / collection')}</label><input class="fld" id="eEd338" value="${esc(E.ed || '')}" placeholder="${t338('ex. Folio, 2019')}"></div>
      <div><label class="l" for="eTrd338">${t338('Traduit par')}</label><input class="fld" id="eTrd338" value="${esc(E.trd || '')}" placeholder="${t338('Traducteur et langue d’origine')}"></div></div>
    <div class="g2"><div><label class="l" for="eDed338">${t338('Dédicace')}</label><input class="fld" id="eDed338" value="${esc(E.ded || '')}" placeholder="${t338('ex. Signé par l’auteur, Salon du livre 2024')}"></div>
      <div><label class="l" for="eEtat338">${t338('État')}</label><select class="fld" id="eEtat338"><option value="">—</option>${ETATS338.map(x => `<option value="${x}" ${E.etat === x ? 'selected' : ''}>${t338(x)}</option>`).join('')}</select></div></div>
    <div class="g2"><div><label class="l" for="ePaid366">${t338('Prix payé (€)')}</label><input class="fld" id="ePaid366" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(b.paid366 ?? '')}"></div>
      <div><label class="l" for="eBought366">${t338('Acheté le')}</label><input class="fld" id="eBought366" type="date" max="${today()}" value="${esc(b.bought366 || '')}"></div></div>
    <div class="g2"><div><label class="l" for="eProv338">${t338('Provenance')}</label><input class="fld" id="eProv338" value="${esc(E.prov || '')}" placeholder="${t338('ex. Cadeau de Marie, bouquiniste…')}"></div>
      <div><label class="chk338"><input type="checkbox" id="eFirst338" ${E.first ? 'checked' : ''}> ${t338('Première édition / édition originale')}</label></div></div>
    <div class="fsub20"><label class="chk338"><input type="checkbox" id="eLib338" ${L ? 'checked' : ''}> 🏛️ ${t338('Emprunté à une médiathèque (je ne le possède pas)')}</label>
      <div class="g3" id="eLibF338" ${L ? '' : 'hidden'}><div><label class="l" for="eLibN338">${t338('Médiathèque')}</label><input class="fld" id="eLibN338" value="${esc(L ? L.n || '' : lastLib338())}" placeholder="${t338('Nom de la médiathèque')}"></div>
        <div><label class="l" for="eLibD338">${t338('Emprunté le')}</label><input class="fld" id="eLibD338" type="date" value="${esc(L ? L.d || '' : today())}"></div>
        <div><label class="l" for="eLibR338">${t338('À rendre le')}</label><input class="fld" id="eLibR338" type="date" value="${esc(L ? L.due || '' : addDays(today(), 21))}"></div></div>
      ${L && L.ret ? `<p class="hint">${t338('Rendu le')} ${esc(fmt327(L.ret))}</p>` : ''}</div></div>`;
  notes.before(d);
  d.addEventListener('toggle', () => { try { const s = JSON.parse(localStorage.getItem('scanly_fiche_sections') || '{}'); s.ex338 = d.open; localStorage.setItem('scanly_fiche_sections', JSON.stringify(s)); } catch (e) {} });
  $('#eLib338').addEventListener('change', e => { $('#eLibF338').hidden = !e.target.checked; if (e.target.checked && $('#eCase')) $('#eCase').value = ''; });
  const sv = $('#bSave'); if (!sv || sv.dataset.w338) return; sv.dataset.w338 = '1'; const orig = sv.onclick;
  sv.onclick = async function () {
    const v = id => ($(id) ? $(id).value.trim() : ''), e = {ed: v('#eEd338'), trd: v('#eTrd338'), ded: v('#eDed338'), etat: v('#eEtat338'), prov: v('#eProv338'), first: !!($('#eFirst338') && $('#eFirst338').checked)};
    Object.keys(e).forEach(k => { if (!e[k]) delete e[k]; }); if (Object.keys(e).length) b.ed338 = e; else delete b.ed338;
    { const p = paidOf366(v('#ePaid366')), d = v('#eBought366'); if (p == null) delete b.paid366; else b.paid366 = p; if (d) b.bought366 = d; else delete b.bought366; }   // V3.69
    if ($('#eLib338') && $('#eLib338').checked) { const dd = v('#eLibD338') || today(); b.lib338 = {n: v('#eLibN338'), d: dd, due: v('#eLibR338') || addDays(dd, 21), ...(b.lib338 && b.lib338.ret ? {ret: b.lib338.ret} : {})};
      if ($('#eCase')) $('#eCase').value = ''; if (b.lib338.n) localStorage.setItem('scanly_lib338', b.lib338.n); }
    else delete b.lib338;
    return orig ? orig.apply(this, arguments) : undefined;
  };
}
const lastLib338 = () => localStorage.getItem('scanly_lib338') || '';
ficheApres(function (idOrBook, isNew = false) {
  try { fiche338(isNew ? idOrBook : books.find(x => x.id === idOrBook), isNew); } catch (e) { console.warn('SCANIBOOK V3.38 fiche', e); }
});
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t || !t.closest('#rd327 .c338')) return;
  const b = NAV.cur && books.find(x => x.id === NAV.cur); if (!b) return;
  const go = fn => { e.preventDefault(); e.stopPropagation(); return act327(b, fn); };
  if (t.closest('#qAdd338')) { e.preventDefault(); S338.quote = b.id; fiche338(b); const q = $('#qT338'); if (q) q.focus(); return; }
  if (t.closest('#qNo338')) { e.preventDefault(); S338.quote = false; return fiche338(b); }
  if (t.closest('#qOk338')) { const tx = ($('#qT338').value || '').trim(); if (!tx) return toast(t338('Recopiez d’abord le passage'));
    const p = parseInt($('#qP338').value) || null; S338.quote = false; return go(x => { (x.quotes338 = x.quotes338 || []).push({t: tx.slice(0, 2000), p, d: today()}); }); }
  const qd = t.closest('[data-qdel338]'); if (qd) { if (!(await ask312(t338('Retirer cette citation ?')))) return; return go(x => { x.quotes338.splice(+qd.dataset.qdel338, 1); if (!x.quotes338.length) delete x.quotes338; }); }
  if (t.closest('#rrAdd338')) { e.preventDefault(); S338.past = b.id; fiche338(b); const i = $('#rrIn338'); if (i) i.focus(); return; }
  if (t.closest('#rrOk338')) { const d = $('#rrIn338').value; if (!d) return toast(t338('Choisissez la date de fin de cette lecture')); S338.past = false;
    return go(x => { if (st327(x) === 'À lire') { setSt327(x, 'Lu'); x.readDate = d; return; }
      (x.reads338 = x.reads338 || []).push({s: null, e: d, r: 0}); x.reads338.sort((a, c) => String(a.e || '').localeCompare(String(c.e || ''))); }); }
  const rd = t.closest('[data-rrdel338]'); if (rd) { if (!(await ask312(t338('Retirer cette lecture de l’historique ?')))) return; return go(x => { x.reads338.splice(+rd.dataset.rrdel338, 1); if (!x.reads338.length) delete x.reads338; }); }
  if (t.closest('#libRet338')) return go(x => { x.lib338 = {...x.lib338, ret: today()}; });
  if (t.closest('#libExt338')) return go(x => { x.lib338 = {...x.lib338, due: addDays(x.lib338.due && x.lib338.due > today() ? x.lib338.due : today(), 21)}; });
  if (t.closest('#palTop338')) { e.preventDefault(); const P = pile338().filter(x => x !== b); P.unshift(b); await rank338(P, 1); toast(t338('En tête de la pile à lire'), 1800); return fiche338(b); }
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'rrIn338') { e.preventDefault(); $('#rrOk338').click(); } });

/* ---------- 2. « Mes lectures » : emprunts, pile à lire ordonnée, relectures, citations ---------- */
function reads338(v) {
  const root = v && v.querySelector('.rv327'); if (!root) return;
  const cov = b => `<div class="rv327-cv">${coverHTML(b, 'cover')}</div>`;
  const ttl = b => `<b data-no-i18n>${esc(typeof dispTitle === 'function' ? dispTitle(b) : b.title)}</b><small data-no-i18n>${esc(b.author || '')}</small>`;
  const L = books.filter(libOn338).sort((a, b) => String(a.lib338.due || '').localeCompare(String(b.lib338.due || '')));
  const lib = `<section class="rv327-card" id="rvLib338"><h3>🏛️ ${t338('Emprunts en médiathèque')} (${L.length})</h3>
    ${L.map(b => `<div class="rv327-row" data-id="${esc(b.id)}">${cov(b)}<div class="rv327-t" data-open327="${esc(b.id)}">${ttl(b)}<small class="${libLate338(b) ? 'late338' : ''}">${libLate338(b) ? '⚠️ ' + t338('En retard : à rendre le') : t338('À rendre le')} ${esc(fmt327(b.lib338.due))}${b.lib338.n ? ' · <span data-no-i18n>' + esc(b.lib338.n) + '</span>' : ''}</small></div>
      <div class="rv327-b"><button type="button" class="btn p sm" data-libret338="${esc(b.id)}">✓ ${t338('Rendu')}</button><button type="button" class="btn s sm" data-libext338="${esc(b.id)}">＋3 ${t338('sem.')}</button></div></div>`).join('')
      || `<p class="hint">${t338('Notez ici les livres empruntés : ils entrent dans vos lectures sans être rangés dans vos meubles.')}</p>`}
    <button type="button" class="btn s sm" id="rvLibNew338">＋ ${t338('Nouvel emprunt')}</button></section>`;
  /* V3.75 : seules les lectures choisies (rang posé) sont numérotées ; le reste de la pile se range dans « Ranger ma pile » (js/121_v375.js) */
  const P = pile338(), S = choisis375(P), top = S.length ? S : P.slice(0, 1), rest = P.slice(top.length), shown = S338.allPile ? top.slice(0, 200) : top.slice(0, 10);
  const pile = `<section class="rv327-card" id="rvPal338"><h3>📚 ${t338('Pile à lire')} (${P.length})</h3>
    ${P.length > 1 ? `<button type="button" class="btn p" id="rvRange375">☝️ ${vt345('Ranger ma pile', 'Ranger ma pile')}</button><p class="hint">${vt345('Touchez les couvertures dans l’ordre où vous voulez les lire.', 'Touche les couvertures dans l’ordre où tu veux les lire.')}</p>` : P.length ? '' : `<p class="hint">${t338('Aucun livre à lire.')}</p>`}
    ${shown.map((b, i) => `${i ? '' : `<h4 class="next367h" id="next367">${vt345('Prochaine lecture', 'Ta prochaine lecture')}</h4>`}<div class="rv327-row pal338r${i ? '' : ' next367'}${S338.open === b.id ? ' open367' : ''}" data-id="${esc(b.id)}"><span class="n338">${i + 1}</span>${cov(b)}<div class="rv327-t" data-open327="${esc(b.id)}">${ttl(b)}<small>${b.volume ? `<span data-no-i18n>T${esc(b.volume)}</span>${b.addedAt ? ' · ' : ''}` : ''}${b.addedAt ? t338('attend depuis') + ' ' + ago338(b.addedAt) : ''}${libOn338(b) ? ' · 🏛️' : ''}</small></div>${S.length > 1 ? `<button type="button" class="hd367" data-hd367="${esc(b.id)}" aria-label="${t338('Déplacer dans la pile')} : ${esc(dispTitle(b))}" aria-expanded="${S338.open === b.id}">⠿</button>` : ''}
      <div class="rv327-b"><button type="button" class="btn p sm" data-go338="${esc(b.id)}">▶ ${t338('Je commence')}</button></div></div>`).join('')}
    ${top.length > 10 ? `<button type="button" class="linkbtn20" id="rvPalAll338">${S338.allPile ? t338('Réduire') : t338('Tout afficher') + ' (' + top.length + ')'}</button>` : ''}
    ${rest.length ? `<h4 class="rest375h">${t338('Le reste de la pile')} (${rest.length})</h4><div class="rest375" data-range375 aria-hidden="true">${rest.slice(0, 12).map(b => coverHTML(b, 'cover')).join('')}${rest.length > 12 ? `<span>+${rest.length - 12}</span>` : ''}</div>` : ''}</section>`;
  const RR = books.filter(b => !b.wish && (b.reads338 || []).length).sort((a, b) => timesRead338(b) - timesRead338(a)).slice(0, 50);
  const rr = RR.length ? `<section class="rv327-card" id="rvRe338"><h3>↺ ${t338('Relectures')} (${RR.length})</h3>${RR.map(b => `<div class="rv327-row" data-id="${esc(b.id)}">${cov(b)}<div class="rv327-t" data-open327="${esc(b.id)}">${ttl(b)}<small>${t338('lu')} ${timesRead338(b)} ${t338('fois')} · ${[...b.reads338.map(r => r.e), st327(b) === 'Lu' ? b.readDate : null].filter(Boolean).map(d => esc(String(d).slice(0, 4))).join(', ')}</small></div></div>`).join('')}</section>` : '';
  const Q = books.flatMap(b => (b.quotes338 || []).map(q => ({b, q}))).sort((a, b) => String(b.q.d || '').localeCompare(String(a.q.d || '')));
  const qq = Q.length ? `<section class="rv327-card" id="rvQ338"><h3>❝ ${t338('Mes citations')} (${Q.length})</h3>${Q.slice(0, 12).map(({b, q}) => `<blockquote class="q338" data-open327="${esc(b.id)}"><p data-no-i18n>${esc(q.t).slice(0, 400).replace(/\n/g, '<br>')}</p><footer data-no-i18n>${esc(dispTitle(b))}${b.author ? ', ' + esc(b.author) : ''}${q.p ? ' · p. ' + esc(q.p) : ''}</footer></blockquote>`).join('')}</section>` : '';
  const first = root.querySelector('.rv327-card'); // après « En cours »
  if (first) first.insertAdjacentHTML('afterend', pile + lib); else root.insertAdjacentHTML('beforeend', pile + lib);
  root.insertAdjacentHTML('beforeend', rr + qq); suivre375();
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t || !t.closest('#v-reads')) return;
  const id = k => { const el = t.closest(`[data-${k}]`); return el && books.find(x => x.id === el.dataset[k]); };
  const done = async (b, msg) => { await saveBook(b); try { renderAll(); } catch (er) {} reads327(); if (msg) toast(msg, 2000); };
  let b;
  if ((b = id('libret338'))) { b.lib338 = {...b.lib338, ret: today()}; return done(b, t338('Emprunt rendu') + ' : ' + dispTitle(b)); }
  if ((b = id('libext338'))) { b.lib338 = {...b.lib338, due: addDays(b.lib338.due && b.lib338.due > today() ? b.lib338.due : today(), 21)}; return done(b, t338('À rendre le') + ' ' + fmt327(b.lib338.due)); }
  if ((b = id('go338'))) { commence367(b); return done(b, t338('Bonne lecture !')); }
  if (t.closest('#rvPalAll338')) { S338.allPile = !S338.allPile; return reads327(); }
  if (t.closest('#rvLibNew338')) { const nb = newBook({caseId: null, lib338: {n: lastLib338(), d: today(), due: addDays(today(), 21)}}); return openBook(nb, true); }
}, true);

/* ---------- 3. Rappel des retours en médiathèque (au lancement, une fois par jour) ---------- */
function boot338() {
  const soon = addDays(today(), 3), L = books.filter(b => libOn338(b) && b.lib338.due && b.lib338.due <= soon);
  const k = 'scanly_lib338_tip'; if (!L.length || localStorage.getItem(k) === today()) return;
  localStorage.setItem(k, today()); const late = L.filter(libLate338).length;
  tip326(`🏛️ ${late ? late + ' ' + t338(late > 1 ? 'emprunts en retard' : 'emprunt en retard') : t338('À rendre bientôt à la médiathèque')} : ${L.slice(0, 3).map(b => '« ' + dispTitle(b) + ' » (' + fmtD(b.lib338.due) + ')').join(', ')} – ${t338('voir « Mes lectures »')}`, 8000);
}

/* ---------- CSS (tailles en rem) ---------- */
{ const st = document.createElement('style'); st.id = 'css338';
  st.textContent = `.c338{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}.c338 h4{margin:0 0 6px;font-size:.9375rem}
.c338.lib338{border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}.c338.lib338 small,.late338{font-size:.8125rem}
.late338,.c338.late338 small{color:#c0392b;font-weight:600}html[data-mode29=dark] .late338,html[data-mode29=dark] .c338.late338 small{color:#ff8a7a}
.pal338{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.875rem}
.rr338{list-style:none;margin:0 0 6px;padding:0}.rr338 li{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.875rem;padding:3px 0}
.q338{margin:6px 0;padding:8px 12px;border-left:3px solid var(--gold,#b8913a);background:rgba(184,145,58,.08);border-radius:0 8px 8px 0;font-style:italic;font-size:.9375rem;line-height:1.45}
.q338 p{margin:0}.q338 footer{display:flex;align-items:center;justify-content:space-between;gap:8px;font-style:normal;font-size:.8125rem;opacity:.8;margin-top:4px}
#rvQ338 .q338{cursor:pointer}.x338{background:none;border:0;color:inherit;opacity:.6;font-size:1rem;min-width:44px;min-height:44px;cursor:pointer}.x338:hover{opacity:1}
.qf338 textarea{width:100%;min-height:4.5em;font-size:1rem}.chk338{display:flex;align-items:center;gap:8px;font-size:.875rem;min-height:44px;cursor:pointer}
.pal338r .n338{min-width:1.6em;text-align:center;font-weight:700;opacity:.7;font-size:.9375rem}
.lib338i{font-size:.875em}`;
  document.head.appendChild(st); }

/* ---------- Aide intégrée + visite guidée ---------- */
if (typeof sujet51 === 'function') {
  const fiche = async () => { RD327.edit = null; const b = books.find(x => !x.wish && !x.unknown) || books[0]; if (!b) return; openBook(b.id); await new Promise(r => setTimeout(r, 600)); };
  const lect = async () => { setView('reads'); await new Promise(r => setTimeout(r, 300)); };
  sujet51('read', {k338: true, v: ['3.38'], t: 'Carnet du lecteur', s: 'Citations, relectures, médiathèque, pile à lire, exemplaire',
    kw: 'carnet lecteur citation passage extrait relecture relire relu historique mediatheque bibliotheque emprunt rendre retour pile a lire ordre prochaine edition traducteur dedicace premiere edition etat exemplaire',
    steps: [
      {x: 'Dans la fiche d’un livre, « ❝ Citations » garde vos passages préférés avec leur page ; « ↺ Je le relis » conserve la lecture précédente : la fiche affiche « Lu 3 fois » et les dates. « ＋ Une lecture passée » ajoute une ancienne lecture.', prep: fiche, sel: ['#qq338', '#rd327', '#dBody']},
      {x: '« ✏️ Modifier la fiche » › « Mon exemplaire et médiathèque » : édition, traducteur, première édition, dédicace, état, provenance. Cochez « Emprunté à une médiathèque » pour un livre que vous ne possédez pas : il n’est rangé dans aucun meuble et porte l’icône 🏛️.', prep: fiche, sel: ['#bEdit327', '#rd327']},
      {x: '« Mes lectures » : la pile à lire (« Ranger ma pile » pour choisir l’ordre, « attend depuis… » montre les oubliés), les emprunts en médiathèque avec leur date de retour (✓ Rendu, ＋3 semaines, rappel 3 jours avant), vos relectures et vos citations.', prep: lect, sel: ['#rvPal338', '#v-reads']}]});
}
if (typeof visite41 === 'function') {
  visite41(function (S41) {
    const S = S41;
    if (!S.some(x => x && x.s338)) { const i = S.findIndex(x => x && x.s327);
      S.splice(i >= 0 ? i + 1 : S.length, 0, {s338: true, t: 'Carnet du lecteur', sel: ['#tabs29 [data-tab="reads"]', '#viewSeg [data-v="reads"]', '#viewCompact19'], x: 'Citations et relectures dans la fiche d’un livre ; pile à lire dans l’ordre de votre choix et emprunts en médiathèque (avec rappel de retour) dans « Mes lectures ».'}); }
    return S;
  });
}
