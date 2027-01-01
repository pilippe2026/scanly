/* =====================================================================
   LIBRAID V4.61 – UNE RECHERCHE FAITE SUR UN APPAREIL SERT À TOUTE LA FAMILLE
   Déjà partagé avant : couvertures et dos copiés, adresse des couvertures que leur site interdit de copier, résumés, ISBN.
   Ce qui ne l'était pas : les recherches SANS résultat (dos, ISBN), le nombre de tomes parus et la vérification des parutions.
   Chaque appareil de la famille les refaisait donc de son côté, IA comprise.
   1. partage461 / recevoir461 : ces réponses voyagent dans settings.rech461 de la synchronisation (js/07_synchro.js).
      union461 : la plus récente gagne, jamais un conflit, rien n'est retiré.
   2. pret461 : une recherche de fond attend d'avoir reçu ce que les autres appareils ont déjà trouvé.
   3. autre461 : un livre ajouté sur un AUTRE appareil depuis moins de 24 h lui est laissé (il est en train de le compléter).
   Une recherche demandée par un bouton n'attend jamais.
   ===================================================================== */
'use strict';
const RECH461 = {DOS: 20 * 864e5, ISBN: 30 * 864e5, TOMES: 7 * 864e5, FRAIS: 10 * 60000, ATTENTE: 10 * 60000, ERREUR: 30000, MIENS: 'scanly_miens461', JOUR: 864e5, demande: 0, sig: null};
const lire461 = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } };
const ecrire461 = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const synchro461 = () => syncOn() && SY.auto && !(typeof noc340 === 'function' && noc340());

/* ---------- 1. Réponses partagées ---------- */
/* dos (sur un appareil sans IA : seulement les échecs reçus, une recherche sans IA n'empêche pas l'appareil qui en a une de chercher),
   isbn : livre → date de l'échec ; tomes : série → {t, total, statut} ; parus : dernière vérification et nouveaux tomes */
function partage461() {
  const now = Date.now(), ids = new Set(books.map(b => b.id));
  const garde = (o, ttl) => Object.fromEntries(Object.keys(o).filter(k => ids.has(k) && now - o[k] < ttl).sort().map(k => [k, o[k]]));
  const T = lire461('scanly_tomes328', {});
  return {dos: garde(cfg.key ? fails300() : lire461('scanly_dos461', {}), RECH461.DOS), isbn: garde(fails319(), RECH461.ISBN), prix: garde(lire461(PRIX467.FAIL, {}), PRIX467.RETRY), couv: garde(lire461(C494.FAIL, {}), C494.RETRY),
    tomes: Object.fromEntries(Object.keys(T).filter(k => T[k] && now - T[k].t < RECH461.TOMES).sort().map(k => [k, T[k]])),
    parus: {t: +localStorage.getItem('scanly_release_last27') || 0, L: releases27().map(({seen, ...r}) => r)}};   // « vu » reste propre à chaque appareil
}
function parus461(a, b) {   // deux listes de parutions : le tome le plus récent de chaque série
  const m = new Map(); [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])].forEach(r => { if (!r || !r.key) return; const o = m.get(r.key); if (!o || +r.to > +o.to) m.set(r.key, r); });
  return [...m.values()].slice(-60);
}
function union461(a, b) {
  if (!a || !b) return a || b; const o = {};
  for (const k of ['dos', 'isbn', 'prix', 'couv']) { o[k] = {...(a[k] || {})}; for (const [i, t] of Object.entries(b[k] || {})) if (!(o[k][i] >= t)) o[k][i] = t; }
  o.tomes = {...(a.tomes || {})}; for (const [i, x] of Object.entries(b.tomes || {})) if (x && !(o.tomes[i] && o.tomes[i].t >= x.t)) o.tomes[i] = x;
  const p = a.parus || {}, q = b.parus || {}; o.parus = {t: Math.max(+p.t || 0, +q.t || 0), L: parus461(p.L, q.L)};
  return o;
}
function recevoir461(r) {
  if (!r || typeof r !== 'object') return; const max = Date.now() + 864e5, vrai = o => Object.fromEntries(Object.entries(o || {}).filter(([, t]) => Number.isFinite(+t) && +t < max));   // horloge déréglée d'un autre appareil : ignorée
  const u = union461({dos: fails300(), isbn: fails319(), prix: lire461(PRIX467.FAIL, {}), couv: lire461(C494.FAIL, {}), tomes: lire461('scanly_tomes328', {})}, {couv: vrai(r.couv), dos: vrai(r.dos), isbn: vrai(r.isbn), prix: vrai(r.prix), tomes: Object.fromEntries(Object.entries(r.tomes || {}).filter(([, x]) => x && +x.t < max))});
  ecrire461('scanly_dos461', vrai(r.dos)); ecrire461(DOS300.FAILKEY, u.dos); ecrire461(ISBN319.FAIL, u.isbn); ecrire461(PRIX467.FAIL, u.prix); ecrire461(C494.FAIL, u.couv); ecrire461('scanly_tomes328', u.tomes);
  const p = r.parus || {}; if (+p.t < max && +p.t > (+localStorage.getItem('scanly_release_last27') || 0)) localStorage.setItem('scanly_release_last27', String(+p.t));
  if (Array.isArray(p.L) && p.L.length) ecrire461('scanly_releases27', parus461(releases27(), p.L.map(x => ({...x, seen: false}))));   // déjà ici : garde son « vu »
  RECH461.sig = JSON.stringify(partage461());
}
/* fin d'une recherche de fond : ce qu'elle a appris part avec le prochain envoi */
function noter461() { if (!synchro461()) return; const s = JSON.stringify(partage461()); if (s === RECH461.sig) return; RECH461.sig = s; SY.dirty = true; pushLater359(); }

/* ---------- 2. D'abord recevoir ---------- */
const frais461 = () => !SY.busy && !RS417.auto && !!SY.last && Date.now() - (SY.seen || 0) < RECH461.FRAIS && SY.vu461 === SY.last.sha;
async function pret461() {
  for (const t0 = Date.now(); synchro461() && !frais461() && Date.now() - t0 < RECH461.ATTENTE; await sleep(500)) {
    if (SY.err && !SY.busy && Date.now() - t0 > RECH461.ERREUR) return;   // synchronisation en panne : on ne bloque pas l'application
    if (!SY.busy && !RS417.auto && Date.now() - RECH461.demande > 15000) { RECH461.demande = Date.now(); check417(); }
  }
}

/* ---------- 3. Livres en cours sur un autre appareil ---------- */
function miens461(L) {   // appelé par DB.putMany (js/01_base.js) : livres ajoutés ici
  const now = Date.now(), n = L.filter(b => b && now - (+b.addedAt || 0) < 120000); if (!n.length) return;
  const m = lire461(RECH461.MIENS, {}); let neuf = false; n.forEach(b => { if (!m[b.id]) { m[b.id] = +b.addedAt; neuf = true; } }); if (!neuf) return;
  for (const k of Object.keys(m)) if (now - m[k] > RECH461.JOUR) delete m[k]; ecrire461(RECH461.MIENS, m);
  PRIX467.schedule(20000);   // V4.69 : prix des nouveaux livres
}
function pasAutre461(L) {   // retire les livres laissés à l'appareil qui vient de les ajouter
  if (!synchro461()) return L; const m = lire461(RECH461.MIENS, {}), now = Date.now();
  return L.filter(b => m[b.id] || now - (+b.addedAt || 0) > RECH461.JOUR);
}

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') sujet51('save', {k461: true, v: ['4.61'], t: 'Une recherche sert à toute la famille', s: 'Couvertures, dos, résumés et parutions partagés',
  kw: 'famille partage couverture dos recherche consommation quota ia economie synchronisation prive public confidentialite', steps: [
    {x: 'Quand la synchronisation est active, ce qu’un appareil a trouvé (couverture, dos, résumé, ISBN) arrive sur les autres avec la bibliothèque. Une recherche sans résultat est partagée aussi : personne ne la refait pour rien.', prep: () => settings51('#syInfo'), sel: ['#syInfo', '#mbox']},
    {x: 'Certains sites peuvent interdire la copie de leurs images. LibraID partage alors l’adresse de la couverture : l’image est rechargée, mais aucune recherche n’est refaite.', prep: () => settings51('#pCov75'), sel: ['#pCov75', '#mbox']},
    {x: 'Votre bibliothèque en ligne doit rester privée : si le dépôt GitHub devient public, LibraID arrête l’envoi et vous le dit.', prep: () => settings51('#syInfo'), sel: ['#syInfo', '#mbox']}]});
if (typeof visite41 === 'function') visite41(S => { const d = S.find(s => s.s439), t = s => typeof T28 === 'function' ? T28(s) : s; if (d && !d.s461) { d.s461 = true; d.x = t(d.x) + ' ' + t('Ce qu’un appareil a trouvé sert à toute la famille.'); } return S; });
