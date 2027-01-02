/* =====================================================================
   LibraID V4.69 – UN PRIX POUR CHAQUE LIVRE
   Constat (utilisateur) : « il me manque beaucoup de valorisation de livres ».
   Causes :
   1. les notices de la BnF portent souvent le prix de vente (zone 010 $d, « 13.00 EUR », « 79 F ») : LibraID ne le lisait pas ;
   2. la BnF classe les livres d'avant 2007 sous leur ISBN à 10 chiffres : cherchés avec 13 chiffres, ils étaient introuvables
      (corrigé aussi dans book_sources.js, pour toute la fiche) ;
   3. sans prix trouvé, le livre comptait pour 0 €.
   Maintenant :
   - PRIX467 : en arrière-plan, sans IA, 20 livres par demande, le prix BnF remplit les prix absents ou estimés par l'IA (rang 2 : setPrice80) ;
   - est467 : à défaut, une estimation CALCULÉE à l'affichage, jamais enregistrée (même série, puis livres semblables, puis prix courant).
     Elle suit donc les vrais prix dès qu'ils arrivent, et ne passe jamais devant l'un d'eux.
   Une recherche sans résultat est partagée avec la famille (js/156_v461.js).
   ===================================================================== */
'use strict';
const BNF467 = 'BnF (prix à la parution)';
const EST467 = {serie: 'Estimation (même série)', pareil: 'Estimation (livres semblables)', courant: 'Estimation (prix courant)'};

/* ---------- 1. Estimation ---------- */
/* ordres de grandeur du neuf en France, seulement quand la bibliothèque ne contient pas assez de prix comparables */
const COURANT467 = {Roman: 20, BD: 15, Manga: 7.5, Comics: 18, Essai: 20, Jeunesse: 12, 'Beau livre': 35, Pratique: 18, Revue: 8, Autre: 15};
const POCHE467 = /\b(folio|pocket|poche|j ?ai lu|points|10 18|babel|librio|gf|garnier flammarion|harlequin)\b/;
const poche467 = b => ['Roman', 'Essai', 'Autre'].includes(b.type || 'Autre') && (POCHE467.test(norm(b.publisher || '').replace(/[^a-z0-9]+/g, ' ')) || (Number(b.dimH) > 0 && Number(b.dimH) <= 18.5));
const genre467 = b => [b.type || 'Autre', b.format323 || '', poche467(b) ? 'p' : ''].join('|');
let IX467 = null;
function index467() {   // valable le temps d'un affichage : reconstruit au suivant
  if (IX467) return IX467; const S = {}, E = {}, G = {}, add = (o, k, v) => (o[k] || (o[k] = [])).push(v);
  for (const b of books) { const p = Number(b.price); if (!(p > 0) || b.priceSource === 'Estimation IA') continue; const g = genre467(b);
    if (b.series) add(S, norm(b.series) + '|' + (b.format323 || ''), p); if (b.publisher) add(E, norm(b.publisher) + '|' + g, p); add(G, g, p); }
  IX467 = {S, E, G}; setTimeout(() => { IX467 = null; }, 0); return IX467;
}
const median467 = L => { const s = [...L].sort((a, b) => a - b), n = s.length >> 1; return s.length % 2 ? s[n] : (s[n - 1] + s[n]) / 2; };
function est467(b) {
  const I = index467(), g = genre467(b), s = b.series && I.S[norm(b.series) + '|' + (b.format323 || '')], e = b.publisher && I.E[norm(b.publisher) + '|' + g], t = I.G[g], r = v => Math.round(v * 100) / 100;
  if (s) return {v: r(median467(s)), s: EST467.serie};
  if (e && e.length >= 3) return {v: r(median467(e)), s: EST467.pareil};
  if (t && t.length >= 5) return {v: r(median467(t)), s: EST467.pareil};
  const c = poche467(b) ? 8.5 : COURANT467[b.type] || COURANT467.Autre;
  return {v: b.format323 === 'numerique' ? Math.round(c * 1.3) / 2 : b.format323 === 'audio' ? 22 : c, s: EST467.courant};
}
/* prix d'un livre : le sien, sinon l'estimation (un emprunt de médiathèque n'en a pas) ; un prix saisi à 0 reste 0 */
const sansPrix467 = b => b.price == null || b.price === '' || isNaN(b.price);
const prix467 = b => !sansPrix467(b) ? {v: Number(b.price), s: b.priceSource || ''} : b.lib338 ? {v: null, s: ''} : est467(b);
const estime467 = b => /^Estimation/.test(prix467(b).s);

/* ---------- 2. Prix dans les notices de la BnF ---------- */
/* « 13.00 EUR », « 13,99 EUR », « 79 F », « 1 200 F (rel.) » → euros. Avant 1990, le prix d'époque n'a plus de sens : ignoré */
function euros467(s, an) {
  const m = /(\d{1,3}(?:[ \u00a0]\d{3})+|\d+)(?:[.,](\d{1,2}))?\s*(EUR\b|€|FF?\b)/i.exec(String(s || '')); if (!m) return null;
  const v = Number(m[1].replace(/\D/g, '') + '.' + (m[2] || 0)), f = /^F/i.test(m[3]); if (!(v > 0) || (f && !(an >= 1990))) return null;
  return Math.round((f ? v / 6.55957 : v) * 100) / 100;
}
/* prix par ISBN (13 chiffres) d'une réponse BnF ; plusieurs notices pour un ISBN : la plus récente */
function lire467(text) {
  const xml = new DOMParser().parseFromString(text, 'application/xml'), all = (e, n) => [...e.getElementsByTagNameNS('*', n)];
  if (xml.getElementsByTagName('parsererror').length || all(xml, 'diagnostic').length || !all(xml, 'numberOfRecords').length) throw new Error('Réponse BnF illisible');
  const P = new Map();
  for (const r of all(xml, 'record').filter(r => all(r, 'datafield').length && !all(r, 'recordData').length)) {
    const F = all(r, 'datafield'), sub = (f, c) => all(f, 'subfield').filter(s => s.getAttribute('code') === c).map(s => s.textContent.trim()).join(' ');
    const y = /\b(1[89]\d{2}|20\d{2})\b/.exec(F.filter(f => ['210', '214'].includes(f.getAttribute('tag'))).map(f => sub(f, 'd')).join(' ')), an = y ? +y[1] : 0;
    const L = F.filter(f => f.getAttribute('tag') === '010').map(f => ({i: SCANLY_SOURCES.isbn13(sub(f, 'a')), b: sub(f, 'b'), p: euros467(sub(f, 'd'), an)}));
    const vols = L.filter(x => /\bvol|\bt\.|\btome/i.test(x.b)), prix = L.filter(x => x.p);
    for (const x of L) { let p = x.p;
      // ouvrage en plusieurs volumes, un seul prix pour l'ensemble (« sous coffret ») : partagé entre les volumes
      if (vols.length > 1 && prix.length === 1 && /coffret|ensemble|compl/i.test(prix[0].b)) p = vols.includes(x) ? prix[0].p / vols.length : prix[0].p;
      if (p && SCANLY_SOURCES.validISBN(x.i) && !(P.has(x.i) && P.get(x.i).an > an)) P.set(x.i, {p: Math.round(p * 100) / 100, an}); }
  }
  return P;
}
const PRIX467 = {LOT: 20, RETRY: 90 * 864e5, FAIL: 'scanly_prix467', busy: false, found: 0, timer: 0};
const isbn467 = b => { const i = SCANLY_SOURCES.isbn13(b.isbn); return i.length === 13 && SCANLY_SOURCES.validISBN(i) ? i : ''; };
function todo467() { const f = lire461(PRIX467.FAIL, {}), now = Date.now(); return pasAutre461(books).filter(b => !b.lib338 && !b.format323 && rank80(b) < 2 && isbn467(b) && !(now - f[b.id] < PRIX467.RETRY)); }
async function demande467(L) {   // sans le cache des recherches : ces réponses sont trop lourdes pour lui
  const q = L.map(isbn467).flatMap(i => SCANLY_SOURCES.formes(i)).join(' '), c = new AbortController(), t = setTimeout(() => c.abort(), 25000);
  try { await SCANLY_SOURCES.place('https://catalogue.bnf.fr/'); const r = await fetch('https://catalogue.bnf.fr/api/SRU?' + new URLSearchParams({version: '1.2', operation: 'searchRetrieve', query: `bib.isbn any "${q}"`, recordSchema: 'unimarcXchange', maximumRecords: '100'}), {signal: c.signal});
    if (!r.ok) throw new Error('HTTP ' + r.status); return lire467(await r.text()); } finally { clearTimeout(t); }
}
async function run467() {
  if (PRIX467.busy || localStorage.getItem('scanly_bnf_auto') === '0' || typeof books === 'undefined' || !DB.db) return;
  PRIX467.busy = true; let n = 0;
  try {
    await pret461();
    for (let L; (L = todo467().slice(0, PRIX467.LOT)).length;) {
      while (!idle319()) { if (document.visibilityState === 'hidden' || navigator.onLine === false) return; await sleep(1500); }
      const P = await demande467(L), f = lire461(PRIX467.FAIL, {}), ok = [];
      for (const b0 of L) { const b = books.find(x => x.id === b0.id), h = b && P.get(isbn467(b)); if (!b) continue;   // la bibliothèque a pu changer pendant la demande
        if (h && setPrice80(b, h.p, BNF467)) { b.updatedAt = Date.now(); ok.push(b); delete f[b.id]; } else f[b.id] = Date.now(); }
      for (const k of Object.keys(f)) if (Date.now() - f[k] > PRIX467.RETRY) delete f[k];
      ecrire461(PRIX467.FAIL, f);
      if (ok.length) { const J = typeof J70 !== 'undefined' ? J70.J : null, ids = ok.map(b => b.id); if (J) J.tait(ids);
        try { await DB.putMany('books', ok); } finally { if (J) J.rend(ids); }
        n += ok.length; PRIX467.found += ok.length; ok.forEach(b => { if (ficheShows79(b)) syncForm80(b); }); }
      await sleep(3000);
    }
  } catch (e) { console.warn('LibraID 4.69 prix', e); }   // panne ou refus : rien n'est noté, reprise au prochain passage
  finally { PRIX467.busy = false; if (n) { try { renderCat(); renderList(); renderDash(); } catch (e) {} } noter461(); }
}
PRIX467.schedule = (ms = 30000) => { clearTimeout(PRIX467.timer); if (!navigator.webdriver) PRIX467.timer = setTimeout(run467, ms); };
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) PRIX467.schedule(25000); else setTimeout(boot, 3000); }; setTimeout(boot, 2500); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') PRIX467.schedule(20000); });

{ const s = document.createElement('style'); s.id = 'css467'; s.textContent = '#drawer .det-top .price{color:var(--gold)}'; document.head.appendChild(s); }   // lisible sur le fond bleu de la fiche

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('read', {k467: true, v: ['4.69'], t: 'Un prix pour chaque livre', s: 'Prix de la BnF, sinon une estimation (≈)',
  kw: 'prix manquant valeur estimation sans prix bnf franc euro parution serie semblable collection', steps: [
    {x: 'LibraID cherche seul les prix manquants à la Bibliothèque nationale, en arrière-plan et sans IA. C’est le prix à la parution ; un ancien prix en francs est converti en euros.', prep: () => view51('dash'), sel: ['#dVal366', '#v-dash']},
    {x: 'Pas de prix trouvé ? LibraID l’estime d’après les livres de la même série, puis vos livres semblables, sinon le prix courant pour ce type de livre. Le signe ≈ marque une estimation.', prep: () => view51('list'), sel: ['#tlist', '#v-list']},
    {x: 'Votre prix passe toujours avant : saisissez-le dans la fiche, ou dans « Prix payés et export assurance ».', prep: () => view51('dash'), sel: ['#dVal366 [data-value366]', '#v-dash']}]});
if (typeof visite41 === 'function') visite41(S => { const v = S.find(s => s && s.s366); if (v && !v.s467) { v.s467 = true; v.x = T28(v.x) + ' ' + T28('Chaque livre a un prix : le vrai, sinon une estimation (≈).'); } return S; });
