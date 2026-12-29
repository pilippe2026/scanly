/* =====================================================================
   SCANIBOOK V2.93 – REPHOTOGRAPHIER UNE ÉTAGÈRE : L'ORDRE DE LA PHOTO EST RESPECTÉ
   Avant : les livres déjà présents étaient décochés (« Déjà présent ») et laissés où ils étaient ;
   les nouveaux livres se mettaient au bout de l'étagère ; un livre rangé ailleurs restait ailleurs.
   Maintenant, en rangeant une photo d'étagère (« Ranger dans ma bibliothèque ») :
   1. Chaque livre de la photo est rapproché des livres de la bibliothèque (même série + tome,
      sinon même titre + tome + auteur : sameEdition18 V2.83 ; sinon même clé titre/auteur/tome).
      Un livre de la bibliothèque ne sert qu'une fois (deux exemplaires = deux livres).
   2. Les livres déjà présents sont REMIS DANS L'ORDRE DE LA PHOTO, sans doublon.
   3. Un livre déjà présent sur une autre étagère ou dans un autre meuble est DÉPLACÉ à sa place
      sur la photo (au lieu d'être ajouté une 2e fois).
   4. Un nouveau livre est inséré à SA place (entre ses voisins de la photo), pas au bout.
   5. Les livres de l'étagère absents de la photo (photo partielle) restent où ils étaient :
      avant, après, ou juste après leur voisin de gauche.
   6. Les étagères de la photo comptent aussi les livres déjà présents (décochés d'office) : avant,
      une rangée du haut faite de livres connus décalait les étagères. Une rangée décochée à la main
      garde le fonctionnement V2.38 (la suivante prend l'étagère choisie).
   Une case « Remettre les livres déjà présents dans l'ordre de la photo » (cochée) permet de
   revenir à l'ancien fonctionnement. Tout est annulable en une seule fois (↶, journal V2.70).
   Un livre déjà présent coché à la main reste un 2e exemplaire (choix explicite).
   ===================================================================== */
'use strict';
const R93 = {
  get on() { return localStorage.getItem('scanly_reorder93') !== '0'; },
  set on(v) { localStorage.setItem('scanly_reorder93', v ? '1' : '0'); },
  last: null
};
const tr93 = s => (typeof T28 === 'function' ? T28(s) : s);
/* même livre ? (détection de la photo d ; livre de la bibliothèque b) */
function same93(d, b) {
  if (!d.title && !d.isbn) return false;
  try { if (sameEdition18(d, b)) return true; } catch (e) {}
  return !!d.title && keyOf(d) === keyOf(b);
}
const xOf93 = d => d._box ? (d._box[1] + d._box[3]) / 2 : 0;
/* plan : pour chaque livre repéré, le livre de la bibliothèque qui lui correspond */
function plan93(dest) {
  const used = new Set(), match = new Map();
  const pool = books.filter(b => !b.wish);
  const rank = (b, d) => (b.caseId === dest ? 0 : 2) + ((b.row || 1) === (d.row || 1) ? 0 : 1);
  // un livre coché sans être marqué « déjà présent » mais reconnu (sameEdition) compte aussi comme déjà présent
  const L = detected.filter(d => (d.title || d.isbn) && (!d._sel || (!d._dup && !d._pick93)));
  for (const d of L) {
    const C = pool.filter(b => !used.has(b.id) && same93(d, b)).sort((p, q) => rank(p, d) - rank(q, d) || Math.abs((p.position || 0) - (d.position || 0)) - Math.abs((q.position || 0) - (d.position || 0)));
    if (C.length) { used.add(C[0].id); match.set(d, C[0]); }
  }
  return match;
}
/* ordre final d'une étagère : P = livres de la photo (dans l'ordre), S = étagère actuelle */
function order93(S, P) {
  const inP = new Set(P.map(b => b.id)), idx = S.map((b, i) => inP.has(b.id) ? i : -1).filter(i => i >= 0);
  if (!idx.length) return [...S.filter(b => !inP.has(b.id)), ...P];
  const first = idx[0], last = idx[idx.length - 1], after = new Map();
  let anchor = null;
  for (let i = first; i <= last; i++) { const b = S[i]; if (inP.has(b.id)) anchor = b.id; else { if (!after.has(anchor)) after.set(anchor, []); after.get(anchor).push(b); } }
  const out = S.slice(0, first).filter(b => !inP.has(b.id));
  P.forEach(b => { out.push(b); (after.get(b.id) || []).forEach(o => out.push(o)); });
  return out.concat(S.slice(last + 1).filter(b => !inP.has(b.id)));
}
const where93 = b => { const c = cases.find(x => x.id === b.caseId); return (c ? c.name : tr93('Non rangés')) + ' · ' + tr93('étagère') + ' ' + (b.row || 1); };

/* ---------- 1. Rangement : remise en ordre après l'ajout des nouveaux livres ---------- */
const add93 = addDetected;
addDetected = async function () {
  if (!R93.on || !detected.length) return add93.apply(this, arguments);
  rows38();
  detected.forEach(d => { d.row = clamp(parseInt(d.row) || 1, 1, 15); });
  const v = $('#rCase').value, destKnown = v !== '__new' ? v : null;
  const match = plan93(destKnown);
  const sel = detected.filter(d => d._sel && !match.has(d));
  if (!match.size) return add93.apply(this, arguments);
  const moved = [...match.values()].filter(b => b.caseId !== destKnown || (b.row || 1) !== ([...match].find(([, x]) => x === b)[0].row || 1));
  const cName = v === '__new' ? ($('#rNew').value || tr93('Nouveau meuble')) : (cases.find(c => c.id === v)?.name || '?');
  const rs = [...new Set(detected.filter(d => d._sel || match.has(d)).map(d => d.row))].sort((a, b) => a - b);
  const msg = `${tr93('Ranger la photo dans')} « ${cName} », ${tr93(rs.length > 1 ? 'étagères' : 'étagère')} ${rs.join(', ')} ?\n`
    + `• ${match.size} ${tr93('livre(s) déjà présent(s) : remis dans l’ordre de la photo, sans doublon')}`
    + (moved.length ? `\n• ${tr93('dont')} ${moved.length} ${tr93('déplacé(s) depuis une autre étagère ou un autre meuble')}` : '')
    + (sel.length ? `\n• ${sel.length} ${tr93('nouveau(x) livre(s) : ajouté(s) à leur place sur la photo')}` : '')
    + '\n' + tr93('Vous pourrez annuler avec ↶.');
  if (!await ask312(msg)) return;
  // ordre de la photo, noté avant l'ajout (qui renumérote les nouveaux livres au bout de l'étagère)
  const K = new Map(detected.map(d => [d, [d._shot ?? 0, d.position || 999, xOf93(d)]]));
  // les livres reconnus ne sont pas ajoutés une 2e fois
  const was = new Map(); match.forEach((b, d) => { was.set(d, d._sel); d._sel = false; });
  let dest = destKnown, newIds = new Set();
  if (sel.length) {
    const c0 = window.confirm; window.confirm = () => true;   // la confirmation vient d'être demandée
    const before = new Set(books.map(b => b.id));
    try { await add93.apply(this, arguments); } finally { window.confirm = c0; }
    newIds = new Set(books.filter(b => !before.has(b.id)).map(b => b.id));
    if (!newIds.size) { was.forEach((s, d) => { d._sel = s; }); return; }   // ajout interrompu
    dest = books.find(b => newIds.has(b.id)).caseId;
  } else {
    if (v === '__new') dest = (await newCase($('#rNew').value || 'Nouveau meuble', Math.max(...rs))).id;
    const kc = cases.find(c => c.id === dest); if (kc && (kc.rows || 3) < Math.max(...rs)) { kc.rows = Math.max(...rs); await DB.put('cases', kc); }
    pushUndo(tr93('Étagère remise dans l’ordre de la photo'));
  }
  // livres de la photo, étagère par étagère, dans l'ordre de la photo
  const byRow = new Map();
  detected.filter(d => match.has(d) || newIds.has(d.id)).forEach(d => { const r = d.row; if (!byRow.has(r)) byRow.set(r, []); byRow.get(r).push(d); });
  const changed = new Set(), from = new Map(), plan = [];
  byRow.forEach((D, r) => {
    D.sort((p, q) => { const a = K.get(p), b = K.get(q); return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; });
    plan.push({r, P: D.map(d => match.get(d) || books.find(b => b.id === d.id)).filter(Boolean)});
  });
  const allP = new Set(plan.flatMap(x => x.P.map(b => b.id)));
  // étagère actuelle (avant tout déplacement), sans les livres de la photo rangés sur une autre étagère de la photo
  plan.forEach(x => { const mine = new Set(x.P.map(b => b.id));
    x.S = books.filter(b => !b.wish && b.caseId === dest && (b.row || 1) === x.r && !newIds.has(b.id) && (!allP.has(b.id) || mine.has(b.id))).sort((p, q) => (p.position || 0) - (q.position || 0)); });
  plan.forEach(({r, P, S}) => {
    P.forEach(b => { if (!newIds.has(b.id) && (b.caseId !== dest || (b.row || 1) !== r)) { from.set(b.id, where93(b)); b.caseId = dest; b.row = r; changed.add(b); } });
    order93(S, P).forEach((b, i) => { if (b.position !== i + 1) { b.position = i + 1; changed.add(b); } });
  });
  // un livre reconnu récupère la photo de tranche s'il n'en avait pas
  match.forEach((b, d) => { if (d.spineImg && (b.couche466 || '') !== (d.couche466 || '')) { if (d.couche466) b.couche466 = d.couche466; else delete b.couche466; changed.add(b); }   // V4.66 : debout ou couché comme sur la photo
    const g321 = typeof isGen321 === 'function' && isGen321(b);   // V3.21 : une vraie photo remplace la tranche dessinée
    if ((!b.spineImg || g321) && d.spineImg) { b.spineImg = d.spineImg; delete b.spineGen321; if (d.color && (!b.color || g321)) b.color = d.color; changed.add(b); } });
  newIds.forEach(id => { const b = books.find(x => x.id === id); if (b) { b.orig = {caseId: dest, row: b.row, position: b.position}; changed.add(b); } });
  if (changed.size) await DB.putMany('books', [...changed]);
  R93.last = {matched: match.size, moved: from.size, added: newIds.size, from: [...from.values()]};
  closeModal(); setView('lib'); curCase = dest; localStorage.setItem('scanly_case', curCase); renderRoom(true); renderAll();
  newIds.forEach(id => { const el = $(`#unit .book[data-id="${id}"]`); if (el) el.classList.add('new'); });
  toast(`${match.size} ${tr93('livre(s) remis dans l’ordre de la photo')}${from.size ? `, ${from.size} ${tr93('déplacé(s) ici')}` : ''}${newIds.size ? `, ${newIds.size} ${tr93('ajouté(s) à leur place')}` : ''}`, 6000);
  if (typeof showUndo === 'function') showUndo(tr93('Étagère remise dans l’ordre de la photo'));
};

/* ---------- 2. Étagères de la photo : calculées avec tous les livres repérés ---------- */
{ const o = rows38;
  rows38 = function () {
    if (!R93.on) return o.apply(this, arguments);
    const keep = detected.map(d => d._sel); detected.forEach(d => { if (!d._sel && (d._dup || d._auto93)) d._sel = true; });   // livres déjà présents décochés d'office (pas ceux décochés à la main)
    try { return o.apply(this, arguments); } finally { detected.forEach((d, i) => { d._sel = keep[i]; }); }
  }; }

/* ---------- 3. Tableau de vérification : case + badges ---------- */
{ const o = renderReview;
  renderReview = function () {
    const r = o.apply(this, arguments);
    try {
      const dest = $('#review .dest'); if (!dest || $('#rOrd93')) return r;
      const m = R93.on && detected.length ? plan93($('#rCase') && $('#rCase').value !== '__new' ? $('#rCase').value : null) : new Map();
      const sp = [...dest.querySelectorAll('span.hint')].find(s => /à la suite de ceux déjà présents/.test(s.textContent));
      if (sp && R93.on) sp.textContent = tr93('(1 = étagère du haut, comme les numéros de la pièce 3D ; la colonne « Étagère » montre où chaque livre sera rangé ; les livres déjà présents sont remis dans l’ordre de la photo, les nouveaux s’insèrent à leur place)');
      dest.insertAdjacentHTML('beforeend', `<label class="hint ord93" style="display:flex;gap:6px;align-items:center;flex-basis:100%"><input type="checkbox" id="rOrd93" ${R93.on ? 'checked' : ''} style="accent-color:var(--navy)"> ${esc(tr93('Remettre les livres déjà présents dans l’ordre de la photo (et déplacer ici ceux rangés ailleurs)'))}</label>`);
      $('#rOrd93').addEventListener('change', e => { R93.on = e.target.checked; rows38(); renderReview(); });
      m.forEach((b, d) => { const tr = $(`#review tr[data-i="${detected.indexOf(d)}"]`), bd = tr && tr.querySelector('.badge.k'); if (!tr) return;
        const elsewhere = b.caseId !== ($('#rCase').value) || (b.row || 1) !== (d.row || 1);
        const t = elsewhere ? tr93('Vient de') + ' ' + where93(b).replace(tr93('étagère'), tr93('ét.')) : tr93('Déjà là · remis en ordre');
        // reconnu comme déjà présent : décoché une fois (le recocher = 2e exemplaire voulu)
        if (d._sel && !d._dup && !d._pick93 && !d._auto93) { d._auto93 = true; d._sel = false; const c = tr.querySelector('[data-k="_sel"]'); if (c) c.checked = false; $(`#review .bbox[data-bi="${detected.indexOf(d)}"]`)?.classList.add('off'); }
        if (bd && /Déjà présent/.test(bd.textContent)) bd.textContent = t; else tr.querySelector('td:nth-child(4)')?.insertAdjacentHTML('beforeend', `<span class="badge k">${esc(t)}</span>`);
        tr.classList.add('m93'); });
      $('#review table')?.addEventListener('input', e => { const tr = e.target.closest('tr.m93'); if (tr && e.target.dataset.k === '_sel') { const d = detected[+tr.dataset.i]; if (d) d._pick93 = e.target.checked; } });
      const rc = $('#rCase'); if (rc) rc.addEventListener('change', () => { setTimeout(() => renderReview(), 0); });
    } catch (e) { console.warn('LibraID V2.93 tableau', e); }
    return r;
  }; }

/* ---------- Styles ---------- */
(function () { const s = document.createElement('style'); s.id = 'css93';
  s.textContent = '#review tr.m93 td{background:rgba(46,125,90,.07)}#review tr.m93 .badge.k{background:#e5f4e4;color:#245c3a;border-color:#bfe0c4;display:inline-block;white-space:normal;line-height:1.25}';
  document.head.appendChild(s); })();

/* ---------- Aide intégrée et visite guidée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    if (!all.some(p => p.k93)) {
      const th = T.find(t => (t.topics || []).some(p => /Photographier une étagère/i.test(p.t || ''))) || T[0];
      th.topics.push({k93: true, t: 'Rephotographier une étagère déjà rangée', s: 'L’ordre de la photo est repris, sans doublon', v: ['2.93'],
        kw: 'rephotographier reprendre photo etagere ordre doublon deplacer remettre place nouveau livre meuble',
        steps: [
          {x: 'Rephotographiez une étagère déjà rangée (« Photographier une étagère »). Dans le tableau, les livres déjà présents sont marqués « Déjà là · remis en ordre », ou « Vient de … » (avec leur emplacement actuel) s’ils sont rangés sur une autre étagère ou dans un autre meuble.'},
          {x: '« Ranger dans ma bibliothèque » remet les livres déjà présents dans l’ordre de la photo, sans les dupliquer, déplace ici ceux qui étaient ailleurs, et insère chaque nouveau livre à sa place entre ses voisins. Les livres de l’étagère qui ne sont pas sur la photo restent où ils étaient.'},
          {x: 'Pour garder l’ancien fonctionnement (nouveaux livres au bout, rien ne bouge), décochez « Remettre les livres déjà présents dans l’ordre de la photo ». Pour un 2e exemplaire, cochez la ligne du livre déjà présent. Tout s’annule en une fois avec ↶.'}]});
    }
    return T;
  });
}
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41;
    const d = S.find(s => /Ajouter des livres/i.test(s.t || '')) || S.find(s => /Photographiez une étagère/i.test(s.x || ''));
    if (d && !/ordre de la photo/.test(d.x)) d.x += ' Une étagère rephotographiée reprend l’ordre de la photo, sans doublon.';
    return S;
  });
}
