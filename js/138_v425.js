/* =====================================================================
   LibraID V4.25 – MOINS DE BOUTONS
   1. Pièce 3D sur téléphone et petite tablette tactile : « Meuble », « Ambiance », la barre du bas et le bandeau « Non rangés »
      s'effacent (html.fade425) après 5 s sans toucher, pour laisser voir le meuble. Toucher la pièce, l'onglet « Bibliothèque »,
      ou changer de meuble les ramène. Ils ne s'effacent pas pendant une sélection, un menu, une fenêtre, l'aide, un
      glisser-déposer, ni quand un de leurs boutons a le focus du clavier. Rien n'est redessiné : opacité seulement.
      Réglage de l'appareil : scanly_bars425 = 'on' (toujours visibles), Paramètres › Apparence et langue › Lisibilité.
   2. Mode enfant (html.kid337) : plus de prêts, filtres, outils, zoom, cases à cocher ni modification de fiche ou de meuble.
      Restent : pièce, ambiance, ↶ ↷, Vue, catalogue, lectures, étoiles, ajout. Atteints quand même (raccourci) : code parent
      (GUARD337, js/96_v337.js). Un filtre posé par un lien (« voir ces livres ») se retire avec « Tout afficher ✕ ».
   3. Écrans vides : une étagère dessinée, une phrase et une seule action (vide425), au lieu de cases à zéro.
   Appelé par : setView (bar325, js/89), renderRoom (js/02), lisible336 (js/95), les vues (js/02, 03, 38, 87, 100, 128).
   ===================================================================== */
'use strict';
const t425 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Boutons de la pièce qui s'effacent ---------- */
var BARS425 = { // var : setView et renderRoom peuvent passer avant que ce fichier soit exécuté
  K: 'scanly_bars425', D: 5000, L: [['auto', 'S’effacent'], ['on', 'Toujours visibles']], timer: 0, wake: 0, room: '',
  mq: matchMedia('(max-width:900px),(max-height:500px)'),
  get() { try { return localStorage.getItem(this.K) === 'on' ? 'on' : 'auto'; } catch (e) { return 'auto'; } },
  set(v) { try { if (v === 'on') localStorage.setItem(this.K, 'on'); else localStorage.removeItem(this.K); } catch (e) {} this.show(); },
  can() { return IS_TOUCH && this.mq.matches && this.get() === 'auto' && !!$('#v-lib')?.classList.contains('on') && books.length > 0; },
  hold() { return busy326() || CAM.sel || SEL.size > 0 || !!document.querySelector('#selBar.on,.lift') || !!document.querySelector('#caseBar :focus-visible,#themeBar :focus-visible,#camBar :focus-visible,#loose421 :focus-visible'); },
  show() {
    const h = document.documentElement; clearTimeout(this.timer);
    if (h.classList.contains('fade425')) { // le toucher qui les ramène ne doit pas appuyer sur un bouton encore invisible
      h.classList.remove('fade425'); h.classList.add('wake425'); clearTimeout(this.wake); this.wake = setTimeout(() => h.classList.remove('wake425'), 400); }
    if (this.can()) this.timer = setTimeout(() => this.hide(), this.D);
  },
  hide() {
    clearTimeout(this.timer); if (!this.can()) return;
    if (this.hold()) { this.timer = setTimeout(() => this.again(), 700); return; }
    document.documentElement.classList.add('fade425');
    tip326(t425('Les boutons s’effacent pour montrer le meuble. Touchez la pièce pour les revoir.'), 5000, 'scanly_tip425', {si: () => document.documentElement.classList.contains('fade425') && !!$('#v-lib')?.classList.contains('on')}); // V4.48 : pas sur une autre vue
  },
  again() { if (this.can() && this.hold()) this.timer = setTimeout(() => this.again(), 700); else this.show(); } // fenêtre refermée : 5 s entières
};
/* appelé par renderRoom : seulement si l'on change de meuble (les mises à jour en arrière-plan ne ramènent pas les boutons) */
function room425() { if (BARS425 && BARS425.room !== curCase) { BARS425.room = curCase; BARS425.show(); } }
document.addEventListener('pointerdown', e => { if (e.target && e.target.closest && e.target.closest('#v-lib')) BARS425.show(); }, true);
document.addEventListener('focusin', e => { if (e.target && e.target.closest && e.target.closest('#caseBar,#themeBar,#camBar,#loose421')) BARS425.show(); });
try { BARS425.mq.addEventListener('change', () => BARS425.show()); } catch (e) {}
/* réglage, dans « Lisibilité » (lisible336) */
function set425(grp) { return IS_TOUCH ? grp('pBars425', 'Boutons de la pièce 3D', BARS425.L, BARS425.get(), 'data-bars425') : ''; }

/* ---------- 3. Écrans vides ---------- */
const VIDE425 = {
  cat: 'Votre bibliothèque est vide', list: 'Votre bibliothèque est vide', series: 'Vos séries se formeront ici', reads: 'Vos lectures s’afficheront ici',
  dash: 'Vos statistiques s’afficheront ici', sug: 'Des idées de lecture vous attendent'};
const ART425 = `<svg class="art425" viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 104V10a4 4 0 0 1 4-4h108a4 4 0 0 1 4 4v94M22 54h116M22 98h116"/><path d="M36 98V68h9v30M45 98V74h8v24"/><path d="m62 97 8-28 8 2.5-7 25.5"/><path stroke-dasharray="4 5" d="M100 54V20h13v34M113 54V25h11v29"/></svg>`;
const ACT425 = {add: 'Ajouter un livre', wish: 'Ajouter un souhait', loan: '＋ Nouvel emprunt', clear: 'Tout afficher'};
/* t = titre, s = phrase, act = clé d'ACT425 (une seule action) ou rien */
function vide425(t, s, act) {
  return `<div class="vide425">${ART425}<h3>${esc(t425(t))}</h3>${s ? `<p>${esc(t425(s))}</p>` : ''}${act ? `<button type="button" class="btn p" ${act === 'loan' ? 'id="libNew413"' : `data-v425="${act}"`}>${esc(t425(ACT425[act]))}</button>` : ''}</div>`;
}
const debut425 = v => vide425(VIDE425[v], 'Ajoutez un premier livre pour commencer.', 'add');
/* Catalogue et Liste sans résultat : bibliothèque vide, ou filtre trop étroit */
const aucun425 = v => !books.length ? debut425(v) : filterOn333() || filterCount19() ? vide425('Aucun livre ne correspond', 'La recherche ou les filtres cachent tous vos livres.', 'clear') : vide425('Aucun livre ici', '', 'add');
function tout425() { const c = $('#filterClear19'); if (c) c.click(); $('#fReset').click(); }

document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  const s = t.closest('[data-bars425]');
  if (s) { BARS425.set(s.dataset.bars425); $$('[data-bars425]').forEach(b => { const on = b === s; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); return; }
  const b = t.closest('[data-v425]'); if (!b) return;
  if (b.dataset.v425 === 'add') openAdd29(); else if (b.dataset.v425 === 'wish') openWishForm18(); else tout425();
});
/* mode enfant : le bouton Filtres n'apparaît que si un filtre est posé, et le retire */
document.addEventListener('click', e => { if (kid337() && e.target.closest && e.target.closest('#filtersOpen19')) { e.preventDefault(); e.stopImmediatePropagation(); tout425(); } }, true);

/* ---------- Styles ---------- */
{ const st = document.createElement('style'); st.id = 'css425'; const K = 'html.kid337 ';
  st.textContent = `#caseBar,#themeBar,#camBar,#loose421{transition:opacity .35s ease}
html.fade425 :is(#caseBar,#themeBar,#camBar,#loose421){opacity:0}
html.fade425 :is(#caseBar,#themeBar,#camBar,#loose421),html.fade425 :is(#caseBar,#themeBar,#camBar,#loose421) *,html.wake425 :is(#caseBar,#themeBar,#camBar,#loose421),html.wake425 :is(#caseBar,#themeBar,#camBar,#loose421) *{pointer-events:none!important}
@media (prefers-reduced-motion:reduce){#caseBar,#themeBar,#camBar,#loose421{transition:none}}
.vide425{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;max-width:22rem;margin:0 auto;padding:clamp(24px,9vh,88px) 20px 32px;color:var(--navy)}
.vide425 .art425{width:min(200px,52vw);height:auto;color:var(--gold2,#8a6530);margin-bottom:8px}
.vide425 h3{margin:0;font:600 1.125rem/1.3 var(--fT)}.vide425 p{margin:0;color:var(--slate);font-size:.9375rem;line-height:1.45}
.vide425 .btn{margin-top:10px;min-height:48px;padding:0 22px;font-size:.9375rem}
#tlist td.empty .vide425{white-space:normal}#tlist td.empty:has(.vide425){border:0;background:none}
#v-wish.nul425 :is(.enhance-head .btn,.enhance-filters,.enhance-grid),#v-wish.nul425>.hint,#v-review.nul425 :is(#reviewReread,.rv72-chips,.rv72-q,.badge),#v-wish.nul425 .badge{display:none!important}
#stats[hidden],#listBar[hidden]{display:none!important}
html.empty326 #filtersOpen19{display:none!important}
${[ '#tabs29 [data-tab=loan]', '#viewSeg [data-n355=loan]', '#filtersOpen19:not(.active)', '#camBar .ddw.out425', '#camBar [data-z="-1"]', '#camBar [data-z="1"]', '#zoomLbl', '#camBar>.sep',
    '#caseBar [data-case=__add]', '#caseBar .rowb', '#caseBar [data-shelves21]', '#caseBar [data-sel21]', '#caseBar [data-w314]', '#bEdit327', '#bTools62', '#tap78', '#zoom55 .z60-tools',
    '#listBar', '#tlist .ck325', '#tlist:not(.cards325) :is(th,td):first-child:not(.empty)', '#srAI', '#srRel27', '#srAllWish', '[data-shop366]', '#v-series .tot378', '#inc378',
    '#wishShare27', '#v-wish [data-wish-edit]', '#v-wish [data-wish-buy]', '#welcome [data-act=cam]', '#welcome [data-act=imp]', '#v-dash .adu425'].map(s => K + s).join(',')}{display:none!important}`;
  document.head.appendChild(st); }

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') {
  const lib = async () => { if (typeof setView === 'function') setView('lib'); BARS425.show(); await new Promise(r => setTimeout(r, 300)); };
  sujet51('look', {k425: true, v: ['4.25'], t: 'Moins de boutons à l’écran', s: 'La pièce sans boutons, le mode enfant allégé, les écrans vides',
    kw: 'boutons effacer disparaitre cacher barre meuble ambiance vue outils toujours visibles enfant simple vide',
    steps: [
      {x: 'Sur téléphone, les boutons de la pièce 3D s’effacent après quelques secondes pour laisser voir le meuble. Touchez la pièce ou l’onglet « Bibliothèque » : ils reviennent.', prep: lib, room: true, sel: ['#viewport']},
      {x: 'Vous préférez les garder ? Paramètres › « Lisibilité » › « Boutons de la pièce 3D » : « Toujours visibles ».', prep: async () => { if (kid337()) return; openSettings(); if (typeof H51 !== 'undefined') H51.modal = true; await new Promise(r => setTimeout(r, 400));
        const el = document.querySelector('#pBars425') || document.querySelector('#pTxt336'), d = el && el.closest('details'); if (d) d.open = true; el?.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 200)); }, sel: ['#pBars425', '#mbox']},
      {x: 'En mode enfant, les prêts, les filtres, les outils et la modification des fiches ont disparu : il reste les livres, les lectures, les étoiles et l’ajout.', sel: ['#viewport', '#viewSeg']},
      {x: 'Un écran encore vide montre une étagère dessinée et un seul bouton : la chose à faire pour le remplir.', sel: ['.vide425', '#viewSeg']}]});
}
if (typeof visite41 === 'function') visite41(function (S) {
  const s = IS_TOUCH && BARS425.mq.matches && S.find(x => x && x.sel === '#themeBar');
  if (s && !s.s425) { s.s425 = true; s.x = T28(s.x) + ' ' + t425('Ces boutons s’effacent au bout de quelques secondes : touchez la pièce pour les revoir.'); }
  return S;
});
