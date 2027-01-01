/* SCANIBOOK V3.54 « Premier lancement en un seul fil »
   Constat (critique de la V3.53, iPhone) : juste après « Qui utilise cet appareil ? », la visite guidée
   s'ouvrait par-dessus l'accueil et cachait « Scanner un code-barres » ; sa 1re étape faisait ~110 mots ;
   une pastille « ↶ Annuler : 18 ans ou plus… » (le choix d'âge pris pour une modification) recouvrait « Précédent ».
   Le fil devient : assistant → accueil (code-barres en tête) → premier livre → fiche refermée → visite proposée.
   1. attente354() : proposeTuto41 (js/14_v241.js) ne propose pas la visite tant que l'accueil (bibliothèque vide),
      une fiche, une fenêtre ou l'assistant est à l'écran ; differe354() la propose dès que la voie est libre.
      L'accueil garde un lien discret « ▶ Visite guidée (1 min) » (#wtour354) pour la lancer soi-même.
   2. Visite courte : 40 mots au plus par étape (textes dans visiteCourte344, js/103_v344.js).
   3. finish342 (js/101_v342.js) suspend le journal ↶ (J70) : l'assistant ne laisse plus d'étape « Annuler ».
      Pendant une visite (html.t354, posé par go41/endTuto41), la pastille ↶ flottante est cachée.
   4. #t41F[hidden] vraiment caché (un bouton blanc vide s'affichait à l'étape « Bienvenue »). */
const t354 = s => (typeof T28 === 'function' ? T28(s) : s);
const PREM354 = {timer: 0};
const BLOQUE354 = '#welcome.on,#drawer.on,#modal.on,#help51.on,#zoom55.on,#who342,#ouv491,#age340,#rec342,#pinNew342,#pin337,#pinAsk340,#raf77,#ask312,#k344,.a312';
function attente354() {
  try { return [...document.querySelectorAll(BLOQUE354)].some(e => e.getClientRects().length); } catch (e) { return false; }
}
function differe354() {
  if (PREM354.timer) return;
  PREM354.timer = setInterval(() => {
    const fin = () => { clearInterval(PREM354.timer); PREM354.timer = 0; };
    if ((typeof tutoPref41 === 'function' && tutoPref41()) || document.querySelector('#tuto41.on')) return fin();
    if (document.hidden || attente354()) return;
    fin(); setTimeout(() => { if (!attente354() && !(typeof tutoPref41 === 'function' && tutoPref41()) && !document.querySelector('#tuto41.on')) proposeTuto41(); }, 600);
  }, 1500);
}

/* lien discret dans l'accueil */
function lien354() {
  const w = document.getElementById('welcome'); if (!w || document.getElementById('wtour354')) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'wtour354'; b.className = 'wtour354';
  b.textContent = '▶ ' + t354('Visite guidée (1 min)');
  b.addEventListener('click', e => { e.stopPropagation(); if (typeof startTuto41 === 'function') startTuto41('court'); });
  const j = document.getElementById('wjoin346'); if (j) j.before(b); else w.appendChild(b);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lien354); else lien354();

/* ---------- Aide « ? » et visite complète ---------- */
if (typeof sujet51 === 'function') {
  sujet51('start', {k354: true, v: ['3.54'], t: 'Premier lancement', s: 'Une question, l’accueil, votre premier livre, puis la visite',
    kw: 'premier lancement debut ouverture installation accueil visite guidee age qui utilise code barres annuler',
    steps: [
      {x: 'À la première ouverture, une seule question : « Qui utilise cet appareil ? » (âge, profils). Votre réponse se change ensuite dans Paramètres › Famille et âge, pas avec « ↶ Annuler ».',
        prep: async () => { if (typeof setView === 'function') setView('lib'); await new Promise(r => setTimeout(r, 250)); }, sel: ['#welcome [data-act=bar]', '#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
      {x: 'Ensuite l’accueil reste libre : « Scanner un code-barres » ajoute votre premier livre. La visite guidée est proposée une fois la fiche refermée, ou tout de suite avec « ▶ Visite guidée (1 min) ».',
        sel: ['#wtour354', '#hHelp41']},
      {x: 'La visite courte tient en quelques phrases par étape. « ? » › « Visite guidée complète » détaille toutes les fonctions.', sel: '#hHelp41'}]});
}
if (typeof visite41 === 'function') visite41(function (S) {
  const a = S.find(s => s && s.t === 'Ajouter des livres');
  if (a && !a.s354) { a.s354 = true; a.x = (a.x || '') + ' ' + t354('Au tout premier lancement, l’accueil propose « Scanner un code-barres » ; la visite attend que la fiche de ce premier livre soit refermée.'); }
  return S;
});

/* ---------- Styles (tailles en rem, V3.36) ---------- */
(function css354() { if (document.getElementById('css354')) return; const st = document.createElement('style'); st.id = 'css354';
  st.textContent = `#tuto41 #t41F[hidden]{display:none!important}
html.t354 #undo70{display:none!important}
#welcome .wtour354{display:block;margin:10px auto 0;min-height:44px;padding:8px 16px;background:none;border:0;color:var(--gold);font:inherit;font-size:.9375rem;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}`;
  document.head.appendChild(st); })();
