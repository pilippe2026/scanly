/* =====================================================================
   SCANIBOOK V3.01 – LE DOS SUIT LA COUVERTURE
   Dès qu'un livre reçoit une couverture (trouvée sur Internet, photographiée, choisie dans
   « Couverture incorrecte ? », relance en masse, scan…), son dos (4e de couverture) est cherché
   tout de suite, sans attendre la file d'arrière-plan de la V3.00 ni les 20 jours après un échec.
   Même recherche et mêmes vérifications que la V3.00 (fiches produit, code-barres = ISBN, IA ou
   « à confirmer »). Un dos déjà présent ou photographié n'est jamais remplacé.
   Réglage : Paramètres › « Chercher aussi le dos dès qu'une couverture est ajoutée » (activé par défaut).
   ===================================================================== */
'use strict';
const FOL301 = {seen: new Map(), q: new Set(), busy: false, timer: 0, done: 0, KEY: 'scanly_back301'};
FOL301.on = () => localStorage.getItem(FOL301.KEY) !== '0';
const cov301 = b => (b && hasImg360(b, 'cover') ? ckey(imgKey360(b, 'cover')) : '');
function seed301() { try { books.forEach(b => FOL301.seen.set(b.id, cov301(b))); } catch (e) {} }
/* chaque enregistrement de livre : couverture nouvelle ou changée → dos à chercher */
{ const o = DB.putMany.bind(DB);
  DB.putMany = async function (st, a) {
    const r = await o(...arguments);
    try { if (st === 'books' && Array.isArray(a)) for (const b of a) {
      if (!b || !b.id) continue; const k = cov301(b), before = FOL301.seen.get(b.id); FOL301.seen.set(b.id, k);
      if (k && k !== before && before !== undefined && !hasImg360(b, 'backCover') && !b.wish && FOL301.on()) FOL301.q.add(b.id);
      else if (k && before === undefined && !hasImg360(b, 'backCover') && !b.wish && FOL301.on() && Date.now() - (+b.addedAt || 0) < 120000) FOL301.q.add(b.id);   // livre ajouté avec sa couverture
    } } catch (e) {}
    if (FOL301.q.size) { clearTimeout(FOL301.timer); FOL301.timer = setTimeout(() => IA.inBg(run301), 300);   /* V3.28 : fond */ }
    return r; }; }
async function run301() {
  if (FOL301.busy) return; FOL301.busy = true;
  const lane = async () => {   // V3.70 : 3 livres à la fois
    while (FOL301.q.size) {
      const id = FOL301.q.values().next().value; FOL301.q.delete(id);
      const b = books.find(x => x.id === id); if (!b || hasImg360(b, 'backCover') || !hasImg360(b, 'cover')) continue;
      if (typeof DOS300 !== 'undefined' && DOS300.busy) { FOL301.q.add(id); await sleep(1500); continue; }
      let r = null;
      if (typeof find300 === 'function' && i13of300(b)) { try { r = await find300(b, {ai: !!cfg.key}); } catch (e) { r = null; } }
      if (r && typeof apply300 === 'function' && await apply300(b, r)) {
        setFail300(b.id, 0);
        if (r.state === 'ok') { FOL301.done++; refresh300(b); if (NAV.cur === b.id) toast(t300('Dos du livre ajouté') + ` (${r.src})`, 5000); }
        else if (NAV.cur === b.id) { toast(t300('Dos trouvé : à confirmer'), 5000); refresh300(b); }
      } else if (typeof setFail300 === 'function' && navigator.onLine !== false && i13of300(b) && shopOn325()) setFail300(b.id, Date.now());
      await sleep(200);
    } };
  try { await Promise.all([lane(), lane(), lane()]);
  } catch (e) { console.warn('LibraID V3.01', e); }
  finally { FOL301.busy = false; noter461(); }
}
FOL301.run = run301;
{ const t0 = Date.now(), boot = () => { if (typeof books !== 'undefined' && DB.db && (books.length || Date.now() - t0 > 15000)) seed301(); else setTimeout(boot, 400); }; boot(); }
/* après une synchronisation / restauration, la liste connue est refaite (pas de recherche en rafale) */
{ if (typeof DB.replaceAll === 'function') { const o = DB.replaceAll.bind(DB); DB.replaceAll = async function () { const r = await o(...arguments); setTimeout(seed301, 300); return r; }; } }

/* ---------- Paramètres ---------- */
{ const o = openSettings; openSettings = function () { const r = o.apply(this, arguments);
    try { const a = $('#pBackAuto300'); if (a && !$('#pBackFol301')) {
      a.closest('label').insertAdjacentHTML('afterend', `<label class="chk"><input type="checkbox" id="pBackFol301" ${FOL301.on() ? 'checked' : ''}> ${T28('Chercher aussi le dos dès qu’une couverture est ajoutée')}</label>`);
      $('#pBackFol301').addEventListener('change', e => localStorage.setItem(FOL301.KEY, e.target.checked ? '1' : '0')); } } catch (e) {}
    return r; }; }

/* ---------- Aide ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, p = T.flatMap(t => t.topics || []).find(x => x.k300);
    if (p && p.steps && !p.steps.some(s => s.s301)) {
      p.steps.splice(1, 0, {s301: true, x: 'Dès qu’un livre reçoit une couverture (trouvée sur Internet, photographiée ou choisie), son dos est cherché tout de suite. Réglage dans les Paramètres : « Chercher aussi le dos dès qu’une couverture est ajoutée ».', prep: () => (typeof settings51 === 'function' ? settings51('#pBack300') : null), sel: ['#pBackFol301', '#pBack300']});
      p.kw += ' couverture ajoutee suit en meme temps';
      p.v = [...new Set([...(p.v || []), '3.01'])];
    }
    return T;
  });
}
