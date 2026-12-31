/* =====================================================================
   SCANIBOOK V3.28 – IA ÉCONOME
   Le point d'entrée unique de l'IA est dans js/01_ia.js (fournisseur Gemini ou Claude, clé dans
   l'application ou serveur relais, modèle léger pour les tâches simples, jamais de montée de modèle
   en silence, consommation comptée et plafonds). Ce fichier ajoute :
   1. Une seule « fiche web » par livre : les 4 recherches web qui portaient sur le même livre
      (compléter la fiche, couverture, dos, identité/ISBN) posaient chacune leur question à l'IA.
      Chaque recherche garde sa consigne (même pertinence) et demande en plus les champs utiles aux
      trois autres ; les réponses s'additionnent dans la fiche web du livre (30 jours). Une recherche
      suivante qui y trouve déjà sa réponse ne rappelle pas l'IA ; un nouvel essai de la même
      recherche, ou une fiche qui ne contient pas la réponse, refait une vraie recherche.
   2. Paramètres › Intelligence artificielle : fournisseur, mode (clé ou relais), modèles,
      consommation du jour et du mois par usage, plafonds (voir 05_parametres.js).
   3. Aide intégrée.
   ===================================================================== */
'use strict';
const t328 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Fiche web unique par livre ---------- */
const WEB328 = {key: 'scanly_web328', ttl: 30 * 864e5, max: 80, hits: 0, calls: 0};
const FLOWS328 = [
  ['fiche', /^Recherche sur le web \(/],
  ['couv', /^Trouve sur le web la PREMIÈRE DE COUVERTURE/],
  ['dos', /^Trouve sur le web la QUATRIÈME DE COUVERTURE/],
  ['id', /^Retrouve sur le web l'IDENTITÉ EXACTE/]
];
function jsonIn328(p) {   // premier objet JSON écrit dans la consigne (le livre recherché)
  let i = p.indexOf('{"'); if (i < 0) return null;
  for (let j = p.indexOf('}', i); j > 0 && j - i < 4000; j = p.indexOf('}', j + 1)) { try { const o = JSON.parse(p.slice(i, j + 1)); if (o && typeof o === 'object') return o; } catch (e) {} }
  return null;
}
function key328(D) {
  const i = String(D.isbn || '').replace(/[^0-9X]/gi, '');
  if (i && SCANLY_SOURCES.validISBN(i)) return 'i' + SCANLY_SOURCES.isbn13(i);
  const t = norm(D.titre || ''); if (!t) return null;
  return 't' + [t, norm(D.auteur || ''), D.tome || ''].join('|');
}
const store328 = () => { try { return JSON.parse(localStorage.getItem(WEB328.key) || '{}') || {}; } catch (e) { return {}; } };
function keep328(S) { const K = Object.keys(S); if (K.length > WEB328.max) K.sort((a, b) => S[a].t - S[b].t).slice(0, K.length - WEB328.max).forEach(k => delete S[k]);
  try { localStorage.setItem(WEB328.key, JSON.stringify(S)); } catch (e) { try { localStorage.removeItem(WEB328.key); } catch (er) {} } }
/* même consigne qu'avant (pertinence inchangée) + les champs qui servent aux 3 autres recherches */
const EXTRA328 = `
Pour éviter une autre recherche sur ce même livre, ajoute au MÊME objet JSON, en plus des champs demandés, ceux-ci s'ils sont écrits sur les pages ouvertes (sinon null, n'invente rien) : "titre","auteur","editeur","annee","nb_pages","prix_eur","resume","isbn13_papier","pages_web":[{"page":"adresse de la page","site":"nom du site","couverture":"adresse exacte de l'image de face ou null","dos":"adresse exacte de l'image arrière (résumé, code-barres) ou null"}].`;
const isbnOk328 = v => { const i = String(v || '').replace(/[^0-9X]/gi, ''); return SCANLY_SOURCES.validISBN(i) ? SCANLY_SOURCES.isbn13(i) : null; };
function merge328(M, flow, o) {   // fiche web du livre = union de toutes les réponses reçues
  M = M || {pages_web: []}; o = o || {};
  const P = M.pages_web || (M.pages_web = []), add = (page, site, cv, ds, ti) => {
    if (!page && !cv && !ds) return; const x = page && P.find(q => q.page === page);
    if (x) { x.couverture = x.couverture || cv || null; x.dos = x.dos || ds || null; if (ti && !x.titre) x.titre = ti; } else P.push({page: page || '', site: site || 'web', couverture: cv || null, dos: ds || null, ...(ti ? {titre: ti} : {})}); };
  (Array.isArray(o.pages_web) ? o.pages_web : []).forEach(q => q && add(q.page, q.site, q.couverture, q.dos));
  (Array.isArray(o.pages) ? o.pages : []).forEach(q => q && add(q.page, q.site, flow === 'couv' ? q.image : q.couverture, flow === 'dos' ? q.dos : null, q.titre));
  const cv = o.couverture_url || (typeof o.couverture === 'string' ? o.couverture : null); if (cv && !P.some(q => q.couverture === cv)) add('', 'web', cv, null);
  for (const [k, v] of Object.entries(o)) if (!['pages', 'pages_web', 'couverture', 'couverture_url', 'isbn'].includes(k) && v != null && v !== '' && M[k] == null) M[k] = v;
  if (typeof o.pages === 'number' && M.nb_pages == null) M.nb_pages = o.pages;
  if (flow === 'couv' && isbnOk328(o.isbn)) { M.isbnc = isbnOk328(o.isbn); if (!M.isbn13_papier) M.isbn13_papier = M.isbnc; }
  P.splice(10); return M;
}
function has328(flow, M) {   // la fiche contient-elle déjà la réponse ?
  const P = M.pages_web || [];
  if (flow === 'fiche') return !!(M.titre && (M.editeur || M.annee || M.prix_eur));
  if (flow === 'couv') return P.some(q => q.couverture);
  if (flow === 'dos') return P.some(q => q.dos);
  return !!(M.titre && (isbnOk328(M.isbn13_papier) || isbnOk328(M.isbn10_papier)));
}
function view328(flow, M) {
  const P = M.pages_web || [], cov = (P.find(q => q.couverture) || {}).couverture || null;
  if (flow === 'fiche') return {titre: M.titre, sous_titre: M.sous_titre, auteur: M.auteur, editeur: M.editeur, collection: M.collection, date_parution: M.date_parution, annee: M.annee, pages: M.nb_pages,
    prix_eur: M.prix_eur, prix_source: M.prix_source, couverture_url: cov, age: M.age, resume: M.resume, genre: M.genre, type: M.type};
  if (flow === 'couv') return {isbn: M.isbnc || null, pages: P.filter(q => q.couverture).map(q => ({page: q.page, site: q.site, image: q.couverture, titre: q.titre}))};
  if (flow === 'dos') return {pages: P.map(q => ({page: q.page, site: q.site, dos: q.dos, couverture: q.couverture}))};
  return {titre: M.titre, sous_titre: M.sous_titre, auteur: M.auteur, serie: M.serie, tome: M.tome, editeur: M.editeur, annee: M.annee, isbn13_papier: M.isbn13_papier,
    isbn10_papier: M.isbn10_papier, isbn13_numerique: M.isbn13_numerique, page_isbn: M.page_isbn, couverture: cov};
}
/* appelé par geminiWeb80 (46_v280.js) pour toute recherche web */
async function webAsk328(prompt, task) {
  const p = String(prompt || ''), fl = FLOWS328.find(f => f[1].test(p));
  const t = task || (/^Ouvre chacune de ces pages/.test(p) ? 'web.pages' : fl && fl[0] === 'id' ? 'web.isbn' : IA.bg > 0 ? 'web.auto' : fl ? 'web.fiche' : 'web');
  if (!fl || localStorage.getItem('scanly_web328') === '0' || /REFUSÉES/.test(p)) return IA.web(t, p);   // le choix de couverture (images refusées) cherche toujours
  const flow = fl[0], D = jsonIn328(p) || {}, k = key328(D);
  if (!k) return IA.web(t, p);
  const S = store328(), e = S[k];
  if (e && Date.now() - e.t < WEB328.ttl && !(e.u || []).includes(flow) && has328(flow, e.o)) {   // déjà trouvé pour ce livre : réutilisé
    e.u = [...(e.u || []), flow]; keep328(S); WEB328.hits++;
    return {o: view328(flow, e.o), src: e.src || [], cached328: true};
  }
  WEB328.calls++;
  const r = await IA.web(t, p + EXTRA328), o = r.o || {};
  const S2 = store328(), old = S2[k] && Date.now() - S2[k].t < WEB328.ttl ? S2[k] : null;
  const ent = {t: old ? old.t : Date.now(), o: merge328(old && old.o, flow, o), src: [...new Set([...(old && old.src || []), ...(r.src || [])])].slice(0, 12), u: [...new Set([...(old && old.u || []), flow])]};
  S2[k] = ent;
  const i = isbnOk328(ent.o.isbn13_papier);   // la même fiche sert aussi quand on cherche ce livre par son ISBN
  if (k[0] === 't' && i) S2['i' + i] = ent;
  keep328(S2);
  return {o, src: r.src || []};   // la fonction qui a demandé reçoit la réponse telle qu'avant
}

/* ---------- 2. Paramètres : consommation visible ---------- */
const eur328 = v => (v < .01 && v > 0 ? '< 0,01' : v.toFixed(2).replace('.', ',')) + ' €';
function usageHTML328() {
  const T = IA.today(), M = IA.month(), cd = IA.capDay(), cm = IA.capMonth();
  const top = Object.entries(M.t).sort((a, b) => b[1][0] - a[1][0]).slice(0, 8);
  const pct = cd ? Math.min(100, Math.round(T.n / cd * 100)) : 0;
  return `<div id="pUse328" class="use328">
    <div class="u328row"><b>${t328('Aujourd’hui')}</b> : <span data-no-i18n>${T.n}</span> ${t328('appel(s)')}${T.bg ? ` (<span data-no-i18n>${T.bg}</span> ${t328('en fond')})` : ''} · ≈ <span data-no-i18n>${eur328(T.c)}</span>${cd ? ` · ${t328('plafond')} <span data-no-i18n>${cd}</span>` : ''}</div>
    ${cd ? `<div class="u328bar" aria-hidden="true"><i style="width:${pct}%"></i></div>` : ''}
    <div class="u328row"><b>${t328('Ce mois-ci')}</b> : <span data-no-i18n>${M.n}</span> ${t328('appel(s)')} · <span data-no-i18n>${Math.round((M.i + M.o) / 1000)}</span> k ${t328('jetons')}${M.w ? ` · <span data-no-i18n>${M.w}</span> ${t328('recherche(s) web')}` : ''} · ≈ <span data-no-i18n>${eur328(M.c)}</span>${cm ? ` ${t328('sur')} <span data-no-i18n>${cm}</span> €` : ''}</div>
    ${top.length ? `<table class="u328t"><tbody>${top.map(([k, v]) => `<tr><td>${esc(t328(IA.label(k)))}</td><td data-no-i18n>${v[0]}</td><td data-no-i18n>≈ ${eur328(v[1])}</td></tr>`).join('')}</tbody></table>` : `<p class="hint">${t328('Aucun appel à l’IA ce mois-ci.')}</p>`}
    <p class="hint">${t328('Coût estimé au tarif payant du fournisseur (l’offre gratuite de Gemini ne facture rien, mais elle limite le nombre d’appels par jour).')}${WEB328.hits ? ` ${t328('Recherches web évitées (fiche web réutilisée)')} : <span data-no-i18n>${WEB328.hits}</span>.` : ''}</p></div>`;
}
window.addEventListener('scanly-ia', () => { if (VENTEIA488) return; const u = document.getElementById('pUse328'); if (u) u.outerHTML = usageHTML328(); });

/* ---------- Styles ---------- */
(function () { const s = document.createElement('style'); s.id = 'css328';
  s.textContent = '.use328{margin:6px 0 4px;font-size:.8125rem}.u328row{margin:3px 0}.u328bar{height:6px;border-radius:3px;background:rgba(127,127,127,.25);overflow:hidden;margin:4px 0 6px}.u328bar i{display:block;height:100%;background:var(--gold,#c9a227)}' +
    '.u328t{width:100%;border-collapse:collapse;margin:6px 0;font-size:.7813rem}.u328t td{padding:3px 4px;border-bottom:1px solid rgba(127,127,127,.18)}.u328t td:nth-child(n+2){text-align:right;white-space:nowrap}' +
    '.g328{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media (max-width:520px){.g328{grid-template-columns:1fr}}.ia328 [hidden]{display:none!important}';
  document.head.appendChild(s); })();

/* ---------- 3. Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const set328 = sel => async () => { if (typeof settings51 === 'function') await settings51(sel); };
    const old = all.find(p => /Clé IA Gemini/.test(p.t || ''));
    if (old && !old.k328) { old.k328 = true; old.t = 'Clé IA (Gemini ou Claude)'; old.kw = (old.kw || '') + ' claude anthropic fournisseur relais serveur';
      old.steps = [{x: 'Paramètres › Intelligence artificielle : choisissez le fournisseur (Google Gemini pendant la bêta, ou Claude), puis collez la clé et « Tester la connexion ». Mode « Serveur relais » : la clé reste sur votre serveur, l’application n’en a pas besoin.', prep: set328('#pProv328'), sel: ['#pProv328', '#pKey']}];
      old.v = [...new Set([...(old.v || []), '3.28'])]; }
    const th = T.find(t => (t.topics || []).includes(old)) || T.find(t => t.k === 'add') || T[0];
    if (!all.some(p => p.k328c)) th.topics.unshift({k328c: true, v: ['3.28', '4.54'], t: 'Consommation de l’IA et plafonds', s: 'Appels, coût estimé, limite par jour et par mois',
      kw: 'ia consommation cout prix plafond limite quota appels jetons tokens econome gemini claude modele leger fond',
      steps: [
        {x: 'Paramètres › Intelligence artificielle › Consommation : nombre d’appels à l’IA aujourd’hui et ce mois-ci, jetons, recherches web et coût estimé, détaillés par usage (tranches, codes-barres, recherche web…).', prep: set328('#pUse328'), sel: ['#pUse328', '#pKey']},
        {x: 'Plafonds : appels par jour et coût par mois. Au-delà, les traitements en arrière-plan (tranches reconnues en fond, dos, résumés) s’arrêtent jusqu’au lendemain ; une action que vous demandez vous propose de continuer. 0 = sans plafond.', sel: ['#pCapD328', '#pUse328']},
        {x: 'LibraID économise l’IA : modèle léger pour les tâches simples, code-barres lu d’abord par l’appareil, tranches reconnues en fond par lots de 4 en une seule demande, une seule recherche web par livre (couverture, dos, ISBN et fiche ensemble), et le modèle choisi ne change jamais tout seul pour un modèle plus cher.', sel: ['#pModel', '#pUse328']},
        {x: 'Quota gratuit de Google : il est compté par modèle et par jour, et se recharge vers 9 h, heure de Paris. Quand le modèle principal est épuisé, un modèle plus léger prend le relais. Quand tout est épuisé, LibraID donne l’heure de la recharge et les lectures en arrière-plan attendent ; le code-barres, l’ISBN et la saisie à la main marchent toujours.', sel: ['#pUse328']}]});
    return T;
  });
}
