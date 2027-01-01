/* SCANIBOOK V3.55 « Grand écran »
   Constat (critique de la V3.53, Mac / PC à 1440 px) : le meuble n'occupait qu'environ un quart de la largeur,
   neuf onglets de vues en haut contre cinq sur iPhone, et des bandes sombres à bords nets de chaque côté du fond
   « Salon » (le fond de l'univers ne couvrait pas toute la fenêtre).
   1. Cadrage automatique sur grand écran : frameWide355 (js/02_piece.js, appelé par applyView('reset')).
   2. Les vues regroupées comme sur iPhone : Pièce 3D · Catalogue · Liste · Séries | Lectures | Prêts | Plus ▾.
      Souhaits, Tableau de bord, À vérifier et Suggestions passent dans « Plus » (le même menu que sur iPhone).
      nav355(v) est appelé par setView (js/02_piece.js) pour allumer « Plus » sur ces vues.
   3. Raccourcis clavier (hors saisie et hors fenêtre ouverte) : 1 à 4 = vues de la bibliothèque, L Lectures,
      P Prêts, M Plus, A Ajouter, ? la liste des raccourcis.
   4. Raccords du fond : les bords de l'image de l'univers se fondent dans le flou des côtés (masque en dégradé) ;
      les images des univers ne sont pas modifiées. */
'use strict';
const t355 = s => (typeof T28 === 'function' ? T28(s) : s);
const MORE355 = ['dash', 'review', 'wish', 'sug'];
const KEYS355 = [['1', 'Pièce 3D'], ['2', 'Catalogue'], ['3', 'Liste'], ['4', 'Séries'], ['L', 'Lectures'], ['P', 'Prêts et emprunts'], ['M', 'Plus (souhaits, tableau de bord, À vérifier, suggestions, paramètres)'],
  ['A', 'Ajouter des livres'], ['Ctrl/⌘ + F', 'Rechercher'], ['Ctrl/⌘ + Z', 'Annuler'], ['+ / −', 'Zoom dans la pièce'], ['Échap', 'Recadrer le meuble / fermer'], ['?', 'Cette liste']];

/* ---------- 2. Barre des vues regroupée ---------- */
function initNav355() {
  const seg = document.getElementById('viewSeg'); if (!seg || seg.querySelector('.b355')) return;
  const tip = {lib: '1', cat: '2', list: '3', series: '4', reads: 'L'};
  seg.querySelectorAll('button[data-v]').forEach(b => { const k = tip[b.dataset.v]; if (k) b.title = t355('Raccourci clavier : ' + k); });
  const rd = seg.querySelector('[data-v="reads"]'); if (rd) rd.textContent = t355('Lectures');
  const sr = seg.querySelector('[data-v="series"]'); if (sr && !seg.querySelector('.sep355')) { const i = document.createElement('i'); i.className = 'sep355'; i.setAttribute('aria-hidden', 'true'); sr.after(i); }
  const add = (n, html, title, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'b355'; b.dataset.n355 = n; b.innerHTML = html; b.title = title;
    b.addEventListener('click', e => { e.stopPropagation(); fn(); }); seg.appendChild(b); return b; };
  add('loan', t355('Prêts et emprunts') + '<i class="dot355" hidden></i>', t355('Livres prêtés et empruntés — raccourci : P'), () => openLoans29());
  const m = add('more', t355('Plus') + ' <span aria-hidden="true">▾</span>', t355('Souhaits, tableau de bord, À vérifier, suggestions, paramètres — raccourci : M'), () => openMore325());
  m.setAttribute('aria-haspopup', 'dialog');
  try { updateLoanDot29(); } catch (e) {}
  nav355(($('.view.on')?.id || 'v-lib').slice(2));
}
function nav355(v) {
  const m = document.querySelector('#viewSeg .b355[data-n355="more"]'); if (m) m.classList.toggle('on', MORE355.includes(v));
  const h = document.getElementById('hMenu'); if (h) h.classList.toggle('on', MORE355.includes(v)); // V4.31
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNav355); else initNav355();

/* ---------- 3. Raccourcis clavier ---------- */
const OCC355 = '#modal.on,#drawer.on,#help51.on,#tuto41.on,#zoom55.on,#welcome.on,#who342,#ouv491,#age340,#raf77,#editor.on';
function libre355(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return false;
  const a = document.activeElement; if (a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable)) return false;
  try { return ![...document.querySelectorAll(OCC355)].some(x => x.getClientRects().length); } catch (er) { return false; }
}
function openKeys355() {
  openModal(`<div class="dhead"><h3>${t355('Raccourcis clavier')}</h3><button class="x" data-close>×</button></div><div class="mbody keys355">
    <table>${KEYS355.map(([k, l]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(t355(l))}</td></tr>`).join('')}</table>
    <p class="hint">${t355('Les raccourcis ne fonctionnent pas pendant une saisie ni quand une fenêtre est ouverte.')}</p></div>`, 'sm');
}
document.addEventListener('keydown', e => {
  if (!libre355(e)) return;
  const d = {Digit1: 'lib', Digit2: 'cat', Digit3: 'list', Digit4: 'series', Numpad1: 'lib', Numpad2: 'cat', Numpad3: 'list', Numpad4: 'series'}[e.code];
  const k = (e.key || '').toLowerCase(); let f = null;
  if (d) f = () => setView(d);
  else if (k === 'l') f = () => openReads325();
  else if (k === 'p') f = () => openLoans29();
  else if (k === 'm') f = () => openMore325();
  else if (k === 'a') f = () => openAdd29();
  else if (e.key === '?') f = openKeys355;
  if (!f) return; e.preventDefault(); f();
});

/* ---------- Styles (tailles en rem, V3.36) ---------- */
(function css355() { if (document.getElementById('css355')) return; const st = document.createElement('style'); st.id = 'css355';
  st.textContent = `#viewSeg [data-v=dash],#viewSeg [data-v=review],#viewSeg [data-v=wish],#viewSeg [data-v=sug]{display:none!important}
#viewSeg .sep355{flex:none;width:1px;align-self:stretch;margin:5px 6px;background:var(--line)}
#viewSeg .b355{position:relative}#viewSeg .b355[data-n355=loan]{padding-right:22px}
#viewSeg .dot355{position:absolute;top:50%;right:3px;margin-top:-.5rem;min-width:1rem;height:1rem;padding:0 3px;border-radius:9px;background:#C0392B;color:#fff;font:700 .625rem/1rem var(--fB);font-style:normal;text-align:center}
#viewSeg .dot355[hidden]{display:none}
.keys355 table{width:100%;border-collapse:collapse}.keys355 td{padding:6px 4px;border-bottom:1px solid var(--line);font-size:.9375rem}
.keys355 td:first-child{width:8.5rem;white-space:nowrap}
.keys355 kbd{display:inline-block;min-width:1.6rem;padding:2px 7px;border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;background:var(--cream);color:#0B1F44;font:600 .8125rem var(--fB);text-align:center}
@media (min-width:901px),(orientation:landscape) and (max-height:500px){ /* V4.48 : iPhone couché aussi */
  #wall{-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 calc(110px / var(--q435,1)),#000 calc(100% - 110px / var(--q435,1)),transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 calc(110px / var(--q435,1)),#000 calc(100% - 110px / var(--q435,1)),transparent 100%)}
}
@media (min-width:901px){#v-lib::before{filter:blur(28px) brightness(.8)}}`;
  document.head.appendChild(st); })();

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') {
  sujet51('start', {k355: true, v: ['3.55'], t: 'Sur grand écran (Mac, PC)', s: 'Meuble cadré, vues regroupées, raccourcis clavier',
    kw: 'grand ecran ordinateur mac pc clavier raccourcis touches cadrage zoom meuble vues onglets plus prets lectures',
    steps: [
      {x: 'Sur Mac et PC, le meuble remplit l’écran dès son ouverture. Échap ou le pourcentage du zoom le recadrent ; + et − zooment.', prep: async () => { if (typeof setView === 'function') setView('lib'); await new Promise(r => setTimeout(r, 250)); }, sel: ['#unit', '#camBar']},
      {x: 'En haut, comme sur iPhone : Pièce 3D, Catalogue, Liste, Séries, puis Lectures, Prêts et emprunts, et « Plus » (souhaits, tableau de bord, À vérifier, suggestions, paramètres).', sel: ['#viewSeg .b355[data-n355="more"]', '#tabs29', '#viewSeg']},
      {x: 'Raccourcis : 1 à 4 pour les vues, L Lectures, P Prêts et emprunts, M Plus, A Ajouter, Ctrl/⌘+F rechercher. Touche « ? » : la liste complète.', sel: ['#viewSeg', '#hHelp41']}]});
  /* les sujets qui montraient un bouton passé dans « Plus » montrent maintenant « Plus » */
  aide51(T => { T.flatMap(t => t.topics || []).forEach(p => (p.steps || []).forEach(s => {
    const L = Array.isArray(s.sel) ? s.sel : s.sel ? [s.sel] : [];
    if (L.some(x => /#viewSeg \[data-v="?(dash|review|wish|sug)/.test(x)) && !L.includes('#viewSeg .b355[data-n355="more"]')) s.sel = [...L, '#viewSeg .b355[data-n355="more"]', '#hMenu']; })); return T; });
}
if (typeof visite41 === 'function') visite41(function (S) {
  const v = S.find(s => s && s.t === 'Les vues'), wide = innerWidth > 900 && !(typeof IS_TOUCH !== 'undefined' && IS_TOUCH);
  // on ne remplace que la phrase d'origine : les compléments ajoutés par d'autres versions restent
  if (v && wide && !v.s355 && /^Passez de la pièce 3D[^.]*\./.test(v.x || '')) { v.s355 = true; v.x = v.x.replace(/^Passez de la pièce 3D[^.]*\./, t355('Pièce 3D, Catalogue, Liste ou Séries ; puis Lectures, Prêts et emprunts, et « Plus » pour les souhaits, le tableau de bord, « À vérifier » et les paramètres. Raccourcis : 1 à 4, L, P, M ; « ? » les liste tous.')); }
  return S;
});
