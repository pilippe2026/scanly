/* =====================================================================
   SCANIBOOK V4.17 – RIEN NE SE PERD
   1. Enregistrement refusé (plus de place, base coupée par iOS). Avant : aucune alerte, la modification restait à l'écran
      et disparaissait à la fermeture. DB.putMany / DB.delMany (js/01_base.js) appellent lost417 : bandeau rouge qui reste,
      fiches gardées dans LOST417.q, « Réessayer » les écrit. kept417 les retire dès qu'elles sont enregistrées.
      La corbeille n'est pas réessayée (une suppression refusée n'a pas eu lieu : le livre est toujours là), ni les réglages
      (localStorage) : le bandeau demande alors de refaire le changement.
   2. Fusion des listes et des réglages : js/07_synchro.js (list417, readers417, settings417).
   3. Retour dans l'application : wake417 regarde si un autre appareil a envoyé quelque chose (au plus toutes les 30 s) et le
      récupère. RS417.auto = synchronisation que personne n'a demandée : elle attend un écran libre (free417) et n'affiche pas
      d'erreur ; la pastille ☁ suffit.
   ===================================================================== */
'use strict';
const LOST417 = {q: new Map(), seen: new WeakSet(), full: false, soft: false, busy: false, autoAt: 0, hideUntil: 0};
const full417 = e => !!e && (e.name === 'QuotaExceededError' || /quota|disk.*full|not enough (?:space|storage)/i.test(e.message || ''));
const cut417 = e => !!e && (/^(InvalidStateError|UnknownError)$/.test(e.name) || /connection.*(lost|clos)/i.test(e.message || '')); // iOS coupe parfois la base en arrière-plan
const list417of = st => ({books, cases, imports})[st];

/* ---------- 1. Enregistrement refusé ---------- */
function lost417(e, st, objs, ids) {
  if (e && typeof e === 'object') { if (LOST417.seen.has(e)) return; LOST417.seen.add(e); }
  const L = LOST417, arr = st && list417of(st); L.full = full417(e);
  if (arr) {
    (objs || []).forEach(o => { if (!o || o.id == null) return; L.q.set(st + '|' + o.id, {st, id: o.id, o}); if (!arr.some(x => x.id === o.id)) arr.push(o); }); // livre tout juste créé : visible, et dans une éventuelle sauvegarde
    (ids || []).forEach(id => L.q.set(st + '|' + id, {st, id, o: null}));
  } else L.soft = true;
  LOG361.add('erreur', e || 'Enregistrement refusé');
  if (L.busy) return; // « Réessayer » en cours : il affiche lui-même le résultat
  if (cut417(e) && Date.now() - L.autoAt > 5000) { L.autoAt = Date.now(); setTimeout(() => retry417(true), 300); return; } // base coupée : on la rouvre d'abord
  if (Date.now() > L.hideUntil) paint417();
}
function kept417(st, ids) { const q = LOST417.q; if (!q.size) return; ids.forEach(id => q.delete(st + '|' + id)); if (!q.size && !LOST417.busy) { LOST417.soft = false; paint417(); } }
/* réglages (localStorage plein) : l'erreur n'est rattrapée nulle part */
addEventListener('error', e => { if (full417(e.error)) lost417(e.error); });
addEventListener('unhandledrejection', e => { if (full417(e.reason)) lost417(e.reason); });
addEventListener('beforeunload', e => { if (LOST417.q.size) { e.preventDefault(); e.returnValue = ''; } });

async function retry417(quiet) {
  const L = LOST417; if (L.busy) return false; if (!L.q.size) { L.soft = false; paint417(); return true; }
  L.busy = true; if (!quiet) paint417(); let ok = false;
  try {
    try { await DB.run('books', 'readonly', s => s.count()); } catch (e) { try { DB.db.close(); } catch (x) {} await DB.open(); }
    for (const st of ['cases', 'imports', 'books']) {
      const it = [...L.q.values()].filter(x => x.st === st), put = it.filter(x => x.o).map(x => x.o), del = it.filter(x => !x.o).map(x => x.id);
      if (put.length) await DB.putMany(st, put); if (del.length) await DB.delMany(st, del);
      const arr = list417of(st); del.forEach(id => { const i = arr.findIndex(x => x.id === id); if (i >= 0) arr.splice(i, 1); }); }
    ok = !L.q.size;
  } catch (e) { L.full = full417(e); }
  L.busy = false; if (ok) L.soft = false; paint417();
  if (ok) { try { renderAll(); } catch (e) { console.warn('LibraID V4.17', e); } toast('✔ ' + T28('Modification enregistrée'), 3000); }
  return ok;
}
function paint417() {
  const L = LOST417, n = L.q.size; let el = $('#lost417'); if (!n && !L.soft) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'lost417'; el.setAttribute('role', 'alert'); document.body.appendChild(el);
    el.addEventListener('click', async e => { const b = e.target.closest('[data-x417]'); if (!b) return; const k = b.dataset.x417;
      if (k === 'retry') return retry417(); if (k === 'save') return backupNow();
      LOST417.hideUntil = Date.now() + 10000; el.remove(); if (!LOST417.q.size) LOST417.soft = false;
      if (k === 'room') { openSettings(); setTimeout(() => { const p = $('#pStore25'), d = p && p.closest('details'); if (d) d.open = true; if (p) p.scrollIntoView({block: 'center'}); }, 350); } }); }
  const kid = typeof kid337 === 'function' && kid337(), btn = (k, t, c) => `<button type="button" class="btn ${c}" data-x417="${k}">${esc(T28(t))}</button>`;
  const why = L.full ? 'L’appareil n’a plus assez de place.' : 'L’appareil a refusé l’enregistrement.';
  const what = n ? 'Gardez l’application ouverte : votre modification est encore là, mais elle serait perdue en fermant.' : 'Le dernier changement n’a pas été gardé : il faudra le refaire.';
  el.innerHTML = `<b>⚠︎ ${esc(T28('Modification non enregistrée'))}</b><p>${esc(T28(why))} ${esc(T28(what))}</p><div class="btns">${n ? L.busy ? `<button type="button" class="btn p" disabled><span class="spin"></span> ${esc(T28('Enregistrement…'))}</button>` : btn('retry', 'Réessayer', 'p') : ''}${
    kid ? '' : (L.full ? btn('room', 'Voir la place utilisée', 's') : '') + (n ? btn('save', 'Sauvegarder dans un fichier', 's') : '')}${btn('hide', n ? 'Masquer' : 'Fermer', 's')}</div>`;
}

/* ---------- 3. Retour dans l'application ---------- */
const RS417 = {GAP: 30000, WAIT: 90000, t: 0, auto: false};
const screenBusy417 = () => busy326() || SEL.size > 0 || !!CAM.sel || BG.running || !!drag;
const later417 = ms => { clearTimeout(RS417.t); RS417.t = setTimeout(check417, ms); };
/* avant de remplacer la bibliothèque : rien ne doit rester à enregistrer, sinon la modification serait écrasée en mémoire */
async function ready417() { if (await retry417(true)) return true; SY.err = T28('Modification non enregistrée'); syncPill(); return false; }
/* synchronisation automatique : attend que l'écran soit libre avant d'écrire */
async function free417() {
  if (!RS417.auto) return;
  for (const t0 = Date.now(); screenBusy417(); await new Promise(r => setTimeout(r, 500)))
    if (document.hidden || Date.now() - t0 > RS417.WAIT) throw Object.assign(new Error('plus tard'), {later417: true});
}
/* échec d'une synchronisation (js/07_synchro.js) */
function fail417(e) {
  if (e.later417) { later417(5000); return; }
  if (e.code462) demander462(); // V4.62 : copie en ligne chiffrée
  if (full417(e)) e = new Error(T28('L’appareil n’a plus assez de place.'));
  SY.err = e.message; syncMsg('⚠︎ ' + esc(e.message)); if (!RS417.auto) toast('Synchronisation : ' + e.message, 6000);
}
function wake417() {
  if (document.hidden || !DB.db) return;
  if (LOST417.q.size) retry417(true);
  if (!syncOn() || !SY.auto || Date.now() - (SY.seen || 0) < RS417.GAP || (typeof noc340 === 'function' && noc340())) return;
  later417(400);
}
async function check417(again = 0) {
  if (document.hidden || !syncOn() || !SY.auto) return; // au prochain retour
  if (SY.busy || RS417.auto || screenBusy417()) return later417(2000);
  RS417.auto = true;
  try {
    const h = await headInfo(); SY.err = '';
    if (!h.hasData || (SY.last && h.sha === SY.last.sha)) { if (SY.dirty) await syncPush(); }
    else if (!SY.dirty && (SY.last || !tous491('books').length)) await syncPull(h); else await syncMerge(h);
  } catch (e) { if (again < 2) { clearTimeout(RS417.t); RS417.t = setTimeout(() => check417(again + 1), 4000); } else SY.err = e.message; } // le réseau met parfois quelques secondes à revenir
  finally { RS417.auto = false; syncPill(); }
}
document.addEventListener('visibilitychange', wake417);
['pageshow', 'online', 'focus'].forEach(k => addEventListener(k, wake417));

{ const st = document.createElement('style'); st.id = 'css417';
  st.textContent = `#lost417{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));max-width:520px;margin:0 auto;z-index:10040;background:#8f1d1d;color:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 10px 34px rgba(0,0,0,.45);font-size:.9375rem;line-height:1.4}
#lost417 b{font-size:1.0625rem}#lost417 p{margin:6px 0 10px;color:#fff}#lost417 .btns{display:flex;flex-wrap:wrap;gap:8px;margin:0}#lost417 .btn{min-height:44px;background:transparent;border:1px solid rgba(255,255,255,.7);color:#fff}#lost417 .btn.p{background:#fff;border-color:#fff;color:#8f1d1d}`;
  document.head.appendChild(st); }
