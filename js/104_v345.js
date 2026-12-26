/* =====================================================================
   SCANIBOOK V3.45 – DÉFIS POUR TOUS
   1. Les défis de « Mes lectures » (V3.40, js/99_v340.js) suivent l'âge du lecteur actif :
      - enfant (mode enfant V3.37 ou profil coché « enfant » V3.39) : « Mes étoiles », 8 petits défis
        (une étoile, trois, dix, vingt, une BD, deux tomes d'une série…) ; un défi réussi = une étoile qui
        s'envole (même animation que le mode enfant) ;
      - 11 à 17 ans (tranche « 15 à 17 ans » ou « Moins de 15 ans » de la V3.40, hors mode enfant) :
        défis tournés vers les séries, les genres et les BD/mangas ;
      - adulte : les 8 défis de la V3.40, inchangés.
      L'âge d'un profil est lu dans FAM339.prof[nom].age s'il existe (V3.42 : adult | teen | preteen | child), sinon le
      profil « enfant », le mode enfant, puis la tranche d'âge de l'appareil (scanly_age340).
   2. Défi familial (dès 2 lecteurs, V3.39) en tête des défis : « Ensemble » = livres lus par toute la
      famille dans l'année (objectif = somme des objectifs de chacun, 10 par personne sans objectif) avec
      la part de chacun ; « Lecture partagée » = un même livre lu par au moins deux lecteurs. Fêtés une fois.
   3. Tutoiement pour les moins de 18 ans dans les défis, la carte de lecture et leurs messages
      (vt345(vous, tu)). Les adultes restent vouvoyés (règle V3.26).
   Mémoire des défis fêtés : scanly_defis340, clé « année » pour le premier lecteur adulte (comme avant),
   « année|lecteur|tranche » pour les autres, « année|famille » pour le défi familial.
   ===================================================================== */
'use strict';
const t345 = s => (typeof T28 === 'function' ? T28(s) : s);
const who345 = () => (typeof who339 === 'function' ? who339() : (typeof V27 !== 'undefined' ? V27.me : 'Moi'));
const me345 = () => (typeof V27 !== 'undefined' ? V27.me : 'Moi');

/* ---------- 1. Âge du lecteur et jeu de défis ---------- */
function age345(P) {
  P = P || who345();
  const pr = (typeof FAM339 !== 'undefined' && FAM339.prof[P]) || {};
  if (pr.age === 'adult' || pr.age === 'teen' || pr.age === 'child') return pr.age;
  if (pr.age === 'preteen') return 'teen';   // V3.42 : 11–14 ans
  if (pr.kid) return 'child';
  if (typeof kid337 === 'function' && kid337()) return 'child';
  return (typeof AGE340 !== 'undefined' && AGE340.get()) || 'adult';
}
/* 'kid' (étoiles) | 'teen' (11–17 ans) | 'adult' */
function set345(P) {
  P = P || who345();
  const pr = (typeof FAM339 !== 'undefined' && FAM339.prof[P]) || {};
  if (pr.kid || pr.age === 'child' || (typeof kid337 === 'function' && kid337())) return 'kid';
  const a = age345(P); return a === 'adult' ? 'adult' : 'teen';
}
const tu345 = P => set345(P) !== 'adult';
/* texte au vouvoiement (adultes) ou au tutoiement (moins de 18 ans) */
const vt345 = (vous, tu, P) => t345(tu345(P) ? tu : vous);

const ser345 = L => { const m = {}; L.forEach(b => { if (b.series) { const k = norm(b.series); m[k] = (m[k] || 0) + 1; } }); return Math.max(0, ...Object.values(m)); };
const gen345 = L => new Set(L.map(b => norm(b.genre || '')).filter(Boolean)).size;
const d340f = k => (DEFIS340.find(d => d.k === k) || {}).v;
const DEFIS345 = {
  kid: [
    {k: 'k1', ic: 'obs', t: 'Une étoile', s: 'Finis ton premier livre de l’année', n: 1, v: L => L.length},
    {k: 'k3', ic: 'stars', t: 'Trois étoiles', s: 'Finis 3 livres', n: 3, v: L => L.length},
    {k: 'k10', ic: 'spark', t: 'Dix étoiles', s: 'Finis 10 livres', n: 10, v: L => L.length},
    {k: 'k20', ic: 'trophy', t: 'Vingt étoiles', s: 'Finis 20 livres', n: 20, v: L => L.length},
    {k: 'kbd', ic: 'bubble', t: 'Bulles', s: 'Lis une BD ou un manga', n: 1, v: L => L.filter(bd340).length},
    {k: 'kser', ic: 'next', t: 'La suite !', s: 'Lis 2 tomes de la même série', n: 2, v: L => ser345(L)},
    {k: 'kgen', ic: 'compass', t: 'Curieux', s: 'Lis 3 sortes d’histoires différentes', n: 3, v: L => gen345(L)},
    {k: 'knote', ic: 'smile', t: 'Mon avis', s: 'Donne une note à 3 livres', n: 3, v: L => L.filter(b => note419(b)).length}],
  teen: [
    {k: 'first', ic: 'book', t: 'Premier livre', s: 'Finis un livre cette année', n: 1, v: L => L.length},
    {k: 'month', ic: 'calendar', t: 'Trois dans le mois', s: 'Finis 3 livres le même mois', n: 3, v: (L, o) => d340f('month')(L, o)},
    {k: 'serie5', ic: 'books', t: 'Accro à une série', s: 'Lis 5 tomes d’une même série', n: 5, v: L => ser345(L)},
    {k: 'series', ic: 'flag', t: 'Série terminée', s: 'Lis tous tes tomes d’une série (3 tomes ou plus)', n: 1, v: (L, o) => d340f('series')(L, o)},
    {k: 'genres', ic: 'compass', t: 'Explorateur', s: 'Lis 4 genres différents', n: 4, v: L => gen345(L)},
    {k: 'bulles', ic: 'bubble', t: 'Bulles', s: 'Lis 10 BD, mangas ou comics', n: 10, v: L => L.filter(bd340).length},
    {k: 'pages', ic: 'page', t: 'Mille pages', s: 'Lis 1 000 pages dans l’année', n: 1000, v: L => L.reduce((s, b) => s + (Number(b.pages) || 0), 0)},
    {k: 'critic', ic: 'pen', t: 'Critique', s: 'Note 5 livres lus dans l’année', n: 5, v: L => L.filter(b => note419(b)).length}]
};
function defisFor345(P) { const s = set345(P); return s === 'adult' ? DEFIS340 : DEFIS345[s]; }
/* clé de mémoire des défis fêtés (le premier lecteur adulte garde la clé de la V3.40) */
function seenKey345(year, P) { P = P || who345(); const s = set345(P); return s === 'adult' && P === me345() ? String(year) : `${year}|${P}|${s}`; }

/* enfant : un défi réussi = une étoile qui s'envole (animation du mode enfant) */
function cele345(r) {
  if (set345() !== 'kid') return false;
  const p = document.createElement('div'); p.className = 'pop337'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = I424(r.d.ic || 'obs');
  document.body.appendChild(p); setTimeout(() => p.remove(), 1600);
  const m = `${t345('Nouvelle étoile !')} ${t345(r.d.t)}`; if (typeof tip326 === 'function') tip326(m, 5000); else toast(m, 5000);
  return true;
}

/* ---------- 2. Défi familial ---------- */
function fam345(y) {
  const R = typeof V27 !== 'undefined' ? V27.readers : [];
  if (R.length < 2 || typeof readIn27 !== 'function') return null;
  const all = ((typeof FAM339 !== 'undefined' && FAM339.real) || books).filter(b => !b.wish && !b.unknown);
  const rows = R.map(r => ({r, n: all.filter(b => readIn27(b, r, y)).length, g: V27.goal(y, r) || 10}));
  const total = rows.reduce((s, x) => s + x.n, 0), target = rows.reduce((s, x) => s + x.g, 0);
  const shared = all.filter(b => R.filter(r => readIn27(b, r, y)).length >= 2).length;
  return {rows, total, target, shared, ok: total >= target, okS: shared >= 1};
}
function famHTML345(y) {
  const F = fam345(y); if (!F) return '';
  const q = Math.min(100, Math.round(F.total / F.target * 100)), av = r => (typeof FAM339 !== 'undefined' ? avH339(r) : '');
  return `<div class="fam345" id="fam345">
    <div class="dfc340${F.ok ? ' ok' : ''}" data-df340="fam"><span class="dfi340" aria-hidden="true">${I424('family')}</span>
      <span class="dft340"><b>${esc(t345('Défi familial'))}</b><small>${esc(t345('Lire'))} ${F.target} ${esc(t345('livres ensemble cette année'))}</small>
      <span class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="${F.target}" aria-valuenow="${Math.min(F.total, F.target)}" aria-label="${esc(t345('Défi familial'))}"><i style="width:${q}%"></i></span>
      <small class="dfn340">${F.ok ? '✓ ' + esc(t345('Réussi')) : `${F.total} / ${F.target}`}</small>
      <span class="famr345">${F.rows.map(x => `<span class="fr345" title="${esc(x.r)}">${av(x.r)} <span data-no-i18n>${esc(x.r)}</span> <b>${x.n}</b></span>`).join('')}</span></span></div>
    <div class="dfc340${F.okS ? ' ok' : ''}" data-df340="famS"><span class="dfi340" aria-hidden="true">${I424('shared')}</span>
      <span class="dft340"><b>${esc(t345('Lecture partagée'))}</b><small>${esc(t345('Un même livre lu par au moins deux lecteurs'))}</small>
      <small class="dfn340">${F.okS ? '✓ ' + esc(t345('Réussi')) + ` (${F.shared})` : '0 / 1'}</small></span></div></div>`;
}
/* fête le défi familial une fois (sur l'appareil) */
function famCheck345(y) {
  if (y !== String(new Date().getFullYear())) return;
  const F = fam345(y); if (!F) return;
  const S = seen340(), K = y + '|famille', first = !S[K], had = new Set(S[K] || []), ok = [];
  if (F.ok) ok.push('fam'); if (F.okS) ok.push('famS');
  const nw = ok.filter(k => !had.has(k)); S[K] = [...new Set([...had, ...ok])];
  try { localStorage.setItem('scanly_defis340', JSON.stringify(S)); } catch (e) {}
  if (first) return;
  nw.forEach(k => { const m = `${t345('Défi familial réussi')} : ${t345(k === 'fam' ? 'Lire ensemble' : 'Lecture partagée')}`; if (typeof tip326 === 'function') tip326(m, 5000); else toast(m, 5000); });
}

/* ---------- Styles ---------- */
(function css345() { if (document.getElementById('css345')) return; const st = document.createElement('style'); st.id = 'css345';
  st.textContent = `
.fam345{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin:8px 0 4px}
.fam345 .dfc340{background:rgba(217,180,90,.07)}
.famr345{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:3px;font-size:.8125rem}.fr345 b{font-weight:700}
.df340.kid345 .dfc340.ok{background:rgba(255,215,90,.12)}.df340.kid345 .dfi340{font-size:2rem}`;
  document.head.appendChild(st); })();

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  sujet51('read', {k345: true, v: ['3.45'], t: 'Défis pour chaque âge et défi familial', s: 'Étoiles pour les enfants, séries pour les ados, un défi pour toute la famille',
    kw: 'defi defis etoile etoiles enfant ado adolescent famille familial ensemble partage lecture partagee tutoiement age',
    steps: [
      {x: 'Les défis de « Mes lectures » suivent l’âge de la personne qui lit : les enfants gagnent des étoiles (une étoile, trois, dix, une BD, deux tomes d’une série…), les 11–17 ans ont des défis de séries, de genres et de mangas, les adultes gardent les 8 défis habituels.',
        prep: async () => { if (typeof setView === 'function') setView('reads'); await new Promise(r => setTimeout(r, 300)); }, sel: ['#df340', '#v-reads']},
      {x: 'Dès deux lecteurs dans la famille, le « Défi familial » additionne les livres lus par chacun dans l’année (objectif : la somme des objectifs, 10 par personne sinon). « Lecture partagée » est réussie quand deux lecteurs ont lu le même livre.', sel: ['#fam345', '#df340']},
      {x: 'Pour les moins de 18 ans, les défis et la carte de lecture tutoient. L’âge vient du profil (case « enfant ») ou de la tranche d’âge choisie dans Paramètres › Confidentialité et sécurité.', sel: ['#df340', '#v-reads']}]});
}
/* Visite guidée : l'étape « Mes lectures » (V3.27) mentionne les défis (pas d'étape de plus, la visite est déjà longue) */
if (typeof visite41 === 'function') visite41(function (S) {
  const s = S.find(x => x && x.s327); if (s) s.x = 'Vos livres en cours, votre objectif de l’année, des défis adaptés à l’âge de chacun (avec un défi familial dès deux lecteurs) et l’historique de vos lectures. Dans la fiche d’un livre, « Je commence » et « J’ai fini » suffisent.';
  return S;
});
