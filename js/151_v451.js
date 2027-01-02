/* =====================================================================
   LibraID V4.51 – RECONNAISSANCE D'UNE ÉTAGÈRE : PLUS COURTE, BORNÉE, VISIBLE
   Constat (V4.50), étagère de 13 livres :
   - la lecture d'ensemble demandait à l'IA des champs jamais utilisés (coins, alternatives, ISBN, épaisseur…) : c'est la longueur de
     la réponse qui fait la durée ;
   - toutes les tranches étaient lues dans une seule réponse, puis les tranches larges dans une autre, l'une après l'autre ;
   - 4 essais par modèle, jusqu'à 240 s chacun : IA saturée ou lente = 2 minutes et plus ;
   - rien à l'écran avant la fin.
   Maintenant : réponses courtes, tranches en 2 à 4 lots lus en même temps que les tranches larges, second modèle en secours et durée
   bornée (IA.vite, V4.49), photo suivante préparée d'avance, titres affichés dès qu'ils sont lus. Un livre non lu à temps garde son
   cadre : il est relu en arrière-plan une fois rangé (js/50_v284.js).
   ===================================================================== */
'use strict';
const t451 = s => T28(s);
/* durées en ms : relais = départ du second modèle ; patience = priorité laissée au premier ; limite = on prend ce qu'on a ;
   fin (V4.59) = attente si on n'a encore rien : une analyse n'est plus coupée en route */
const VITE451 = {
  fast: {ensemble: {relais: 4000, patience: 8000, limite: 22000, fin: 90000, course: 8000}, lecture: {relais: 4000, patience: 9000, limite: 18000, fin: 60000, course: 8000}, larges: {relais: 4000, patience: 6000, limite: 12000, fin: 12000, course: 6000}},
  precise: {ensemble: {relais: 20000, patience: 20000, limite: 60000, fin: 180000}, lecture: {relais: 20000, patience: 20000, limite: 60000, fin: 150000}, larges: {relais: 15000, patience: 15000, limite: 40000}}
};
const liste451 = o => Array.isArray(o) ? o : (o && (o.livres || o.tranches)) || [];
/* note d'une réponse du second modèle : part des livres lus avec assurance ; trop faible, on attend le modèle principal */
function vite451(quoi, n) {
  const v = VITE451[scanMode()][quoi], V = {...v, lent: () => lent459()};
  if (quoi === 'larges') return {...V, bon: 0};
  if (quoi === 'ensemble') return {...V, bon: .6, note: o => { const L = liste451(o).filter(d => d && Array.isArray(d.boite) && d.boite.length === 4); return L.length < 2 ? 0 : L.filter(d => d.titre && (+d.confiance || 0) >= .5).length / L.length; }};
  return {...V, bon: .7, note: o => liste451(o).filter(d => d && (d.livre === false || d.suite || d.titre && (+d.confiance || 0) >= .6)).length / Math.max(1, n)};
}
const lot451 = n => Math.min(25, Math.max(6, Math.ceil(n / Math.min(4, Math.ceil(n / 16)))));   // V4.59 : 16 tranches par lot (8 avant) : une demande de moins par photo sur le quota du jour
/* lecture d'ensemble : seulement ce que le découpage utilise */
const ENS451 = `Tu es un expert bibliothécaire (livres, bandes dessinées, mangas, comics – édition française en priorité).
Repère CHAQUE livre visible sur la photo, sans en oublier aucun, étagère par étagère, de gauche à droite. Lis les textes des tranches (souvent verticaux, parfois à l'envers).
Réponds UNIQUEMENT en JSON compact, sans retours à la ligne ni espaces :
{"livres":[{"titre":"…","auteur":"…","serie":"…","tome":1,"haut_cm":23,"confiance":0.9,"boite":[ymin,xmin,ymax,xmax]}]}
Règles :
- boite = cadre PRÉCIS de la tranche entière (du haut au bas du livre), coordonnées normalisées de 0 à 1000 ; n'englobe ni le fond ni les livres voisins.
- Étagère coupée par le bord de la photo, dont on ne voit que le haut ou le bas des livres : ignore-la.
- Livre posé de biais : boite = sa tranche seulement, sans la couverture.
- Livre posé à plat (couché sur la rangée, ou en pile) : à ne pas oublier ; un objet par livre, boite = sa tranche horizontale, et "couche":true.
- haut_cm = hauteur réelle habituelle, en cm, de cette édition ou collection (ex. poche 17.8, manga 18, roman grand format 22.5, BD 30), d'après tes connaissances et non d'après la photo.
- confiance de 0 à 1. Omets les champs inconnus.
- Une tranche que tu ne peux pas lire DOIT quand même figurer dans la liste, avec sa boite et sans titre. N'invente jamais de titre.`;

/* ---------- Titres affichés pendant la lecture ---------- */
const LU451 = {avant: [], ici: [], suivi: false};
/* V5.05 : les titres suivis en direct sont ceux de CETTE photo ; ils étaient rangés avec ceux de la photo d'avant, puis comptés une seconde fois.
   Une photo n'est rangée dans « avant » qu'au premier titre de la suivante. */
const range505 = suivi => { if (!LU451.suivi) LU451.avant.push(...LU451.ici.filter(x => x.t)); LU451.suivi = suivi; };
function zone451() { const m = $('#sMsg'); if (!m) return null; let z = $('#sLive'); if (!z) { z = document.createElement('div'); z.id = 'sLive'; const p = m.closest('.btns') || m; p.after(z); } return z; }
function peint451() {
  const L = [...LU451.avant, ...LU451.ici], z = L.length ? zone451() : $('#sLive'); if (!z) return; if (!L.length) { z.remove(); return; }
  const n = L.filter(x => x.t).length, neuf = !z.firstChild;
  z.innerHTML = `<b>${L.length} ${esc(t451(L.length > 1 ? 'livres repérés' : 'livre repéré'))}</b> · ${n} ${esc(t451(n > 1 ? 'titres lus' : 'titre lu'))}<ol data-no-i18n>${L.map(x => `<li class="${x.sur ? 'ok' : ''}">${x.t ? esc(x.t) : '…'}</li>`).join('')}</ol>`;
  if (neuf) z.scrollIntoView({block: 'nearest', behavior: 'smooth'});   // liste visible sans avoir à défiler
}
const titre451 = (t, v) => t ? t + (v && !String(t).includes(String(v)) ? ' · T' + v : '') : '';
function debut451() { IA.trace.length = 0; lent459(false); LU451.avant = []; LU451.ici = []; LU451.suivi = false; peint451(); }
function fin451() { lent459(false); LU451.avant = []; LU451.ici = []; LU451.suivi = false; peint451(); }
/* après la lecture d'ensemble : titres provisoires */
function vus451(G) { range505(false); const mh = G.length ? median24(G.map(d => d.y1 - d.y0)) : 1;
  LU451.ici = [...G].sort((a, b) => Math.abs(a.y0 + a.y1 - b.y0 - b.y1) > mh ? a.y0 - b.y0 : a.x0 - b.x0).map(d => ({t: titre451(d.t, d.v), sur: false})); peint451(); }
/* après chaque lot de tranches : titres vérifiés de près */
function lus451(S) { LU451.ici = S.filter(s => !s.notBook && !s.cont).map(s => ({t: titre451(s.t || s.vu459 || (s.g && s.g.t), s.t ? s.v : s.vu459 ? null : s.g && s.g.v), sur: !!(s.t || s.vu459)})); peint451(); }

{ const s = document.createElement('style'); s.id = 'css451'; s.textContent = `
#sLive{margin-top:10px;padding:10px 12px;border:1px solid var(--gold);border-radius:12px;font-size:.875rem}
#sLive ol{margin:6px 0 0;padding-left:2.2em;max-height:38vh;overflow:auto}#sLive li{margin:2px 0;opacity:.65}#sLive li.ok{opacity:1;font-weight:600}`; document.head.appendChild(s); }
if (typeof sujet51 === 'function') sujet51('add', {k451: true, v: ['4.51'], t: 'Photographier une étagère : durée et suivi', s: 'Les titres apparaissent pendant la lecture',
  kw: 'scan etagere photo long lent attente duree reconnaissance livres titres progression',
  steps: [
    {x: 'Pendant l’analyse, la liste des livres repérés s’affiche sous le bouton. Un titre passe en gras quand sa tranche a été relue de près.'},
    {x: 'Si l’IA tarde, une seconde lit la même photo, et chaque étape a une durée limite. Un livre non lu à temps garde son cadre : vous pouvez saisir son titre, ou le ranger, il sera relu en arrière-plan.'},
    {x: 'Mode rapide : le bon choix dans presque tous les cas. Le mode précis fait des contrôles de plus et prend plus de temps.'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  const s = S.find(x => x && x.s365); if (s && !s.s451) { s.s451 = true; s.x = 'Pendant l’analyse d’une étagère, les titres s’affichent au fur et à mesure. La fiche, la couverture et le dos se cherchent ensuite en arrière-plan : vous pouvez enregistrer sans attendre.'; }
  return S;
});
