/* =====================================================================
   SCANIBOOK V3.52 – FICHE, BARRE DU BAS ET MENU « PLUS » HARMONISÉS
   Demande : « Le bouton Supprimer est tronqué sur l'iPhone dans la fiche ouvrage. Revoir et optimiser
   la barre du bas (retour en arrière, zoom…) en enlevant “Remettre les livres exactement…” pour le mettre
   ailleurs (Paramètres). Les icônes de “Plus” et de la barre d'onglets doivent être dorées. »
   1. Fiche ouvrage : « Supprimer » porte une icône corbeille ; sur téléphone (≤ 600 px) il devient un
      bouton carré corbeille de 44 px, toujours entier, à droite (le mot reste en aide vocale / info-bulle).
   2. Barre du bas de la pièce 3D : le bouton doré « ↺ Comme sur les photos » est retiré (index.html).
      Sur téléphone et tablette tactile, chaque commande a une icône dorée et un petit libellé dessous,
      comme les onglets : Annuler, Rétablir, Zoom (toucher = tout voir), Vue, Outils.
      « Remettre comme sur les photos » est dans Paramètres › Bibliothèque › Rangement (choix du meuble).
   3. Icônes dorées : onglets du bas (Bibliothèque, Lectures, Ajouter, Prêts, Plus) et menu « Plus »
      (dessins au trait au lieu des caractères ⬇ ☁ ⚙ ? que l'iPhone affiche en émoji gris).
   ===================================================================== */
'use strict';
const ICO352 = {
  fam: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="10.5" r="2.3"/><path d="M2.5 20c.4-4 2.5-6 5.5-6s5.1 2 5.5 6"/><path d="M15.5 15.7c3-.8 5.5.8 6 4.3"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  sug: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  wish: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  dash: '<path d="M3 21h18"/><path d="M6 17v-5M11 17V6M16 17v-8M20 17v-3"/>',
  rev: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4 2.5 4H5"/>',
  ai: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  save: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>',
  sync: '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.3 4.4 4.4 0 0 0 7 18z"/><path d="M9.5 13.5l2 2 3.5-4"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7"/><path d="M12 17h.01"/>'
};
const svg352 = k => `<svg class="ico i352" viewBox="0 0 24 24" aria-hidden="true">${ICO352[k]}</svg>`;

/* ---------- 1. Fiche : Supprimer toujours entier ---------- */
ficheApres(function () {
  const d = document.getElementById('bDel'); if (!d || d.dataset.v352) return;
  const t = T28('Supprimer'); d.dataset.v352 = '1'; d.innerHTML = `${svg352('trash')}<span class="lb352">${esc(t)}</span>`;
  d.title = T28('Supprimer ce livre'); d.setAttribute('aria-label', d.title);
  /* « Enregistrer et suivant » : « Suivant › » sur téléphone (le bouton enregistre toujours avant de passer au suivant) */
  const n = document.getElementById('bookSaveNext'); if (n && !n.dataset.v352) { const l = T28('Enregistrer et suivant'); n.dataset.v352 = '1'; n.title = l; n.setAttribute('aria-label', l);
    n.innerHTML = `<span class="l1n352">${esc(l)}</span><span class="l2n352">${esc(T28('Suivant'))} ›</span>`; }
});

/* ---------- 2. Barre du bas de la pièce : icônes dorées + libellés (tactile) ---------- */
function camBar352() {
  const bar = document.getElementById('camBar'); if (!bar || bar.dataset.v352) return; bar.dataset.v352 = '1';
  bar.querySelectorAll('.orig, .orig + .sep').forEach(e => e.remove());   // ancienne version en cache
  const lab = (el, ic, txt) => { if (!el) return; el.innerHTML = `${svg352(ic)}<span class="lb352">${esc(T28(txt))}</span>`; };
  lab(document.getElementById('bUndo'), 'undo', 'Annuler'); lab(document.getElementById('bRedo'), 'redo', 'Rétablir');
  const z = document.getElementById('zoomLbl'); if (z) z.dataset.l352 = T28('Zoom');
}
camBar352();

/* ---------- 3. Paramètres › Bibliothèque : « Remettre comme sur les photos » ---------- */
function origin352(body) {
  const sec = body.querySelector('details[data-k="v97lib"]'); if (!sec || sec.querySelector('#pOrig352')) return;
  const s = sec.querySelector('#s97lib'); if (s) s.textContent = T28('Meubles, rangement comme sur les photos, rappels');
  const L = cases.slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'fr', {sensitivity: 'base'}));   // règle : listes A→Z
  const box = document.createElement('div'); box.className = 'orig352';
  box.innerHTML = `<div class="sub97">${esc(T28('Rangement'))}</div>
    <div class="row"><select id="pOrig352" class="fld" aria-label="${esc(T28('Meuble'))}">
      ${L.length > 1 ? `<option value="${ALL}"${curCase === ALL ? ' selected' : ''}>${esc(T28('Tous les meubles'))}</option>` : ''}
      ${L.map(c => `<option value="${esc(c.id)}"${c.id === curCase ? ' selected' : ''}>${esc(c.name || '')}</option>`).join('')}</select>
    <button type="button" class="btn s" id="pOrigBtn352">↺ ${esc(T28('Remettre comme sur les photos'))}</button></div>
    <p class="hint">${esc(T28('Remet les livres et les étagères exactement comme sur les photos d’origine. ↶ annule.'))}</p>`;
  sec.insertBefore(box, sec.querySelector('.sub97 ~ .sub97'));   // après « Meubles », avant « Rappels »
  box.querySelector('#pOrigBtn352').addEventListener('click', async () => {
    const v = box.querySelector('#pOrig352').value; if (!v && !L.length) return;
    closeModal(); curCase = v; localStorage.setItem('scanly_case', curCase); setView('lib'); renderRoom(true);
    await restoreOrigin();
  });
}
{ const o = openSettings; openSettings = function () { const r = o.apply(this, arguments);
  try { const body = document.querySelector('#mbox .mbody'); if (body) { origin352(body); range493(body); } } catch (e) { console.warn('LibraID 3.52 paramètres', e); } return r; }; }

/* ---------- 4. Menu « Plus » : icônes dorées au trait ---------- */
const MORE352 = {mo341Sug: 'sug', mo325Wish: 'wish', mo325Dash: 'dash', mo325Rev: 'rev', mo325AI: 'ai', mo484Fam: 'fam', mo325Save: 'save', mo325Sync: 'sync', mo325Set: 'set', mo325Help: 'help'};
function more352() { for (const [id, k] of Object.entries(MORE352)) { const si = document.querySelector(`#${id} .si`); if (si && !si.querySelector('.i352')) si.innerHTML = svg352(k); } }
/* appelée par openMore325 (js/89_v329.js) */

/* ---------- Styles ---------- */
(function () {
  const st = document.createElement('style'); st.id = 'css352';
  st.textContent = `
#bDel .i352{width:18px;height:18px}#bDel{gap:6px}
.l2n352{display:none}
@media (max-width:600px){#dFoot .btns{flex-wrap:nowrap!important;gap:6px}#dFoot .btns .btn{min-width:0;padding-left:10px;padding-right:10px}#bookSaveNext .l1n352{display:none}#bookSaveNext .l2n352{display:inline}
  html:is(.ts336-1,.ts336-2) #dFoot .btns{flex-wrap:wrap!important}
  #dFoot #bDel{flex:0 0 44px!important;width:44px;min-width:44px;padding:0!important;justify-content:center}#dFoot #bDel .lb352{display:none}}
#camBar .i352{width:18px;height:18px}
#camBar button:not(:disabled) .i352,#camBar .ddt .ico{color:var(--gold)}
#camBar .lb352{display:none}
@media (max-width:900px) and (min-height:501px){
  #camBar{gap:2px;padding:3px 6px}
  #camBar #bUndo,#camBar #bRedo{display:flex!important}
  #camBar #bUndo,#camBar #bRedo,#camBar .ddt,#zoomLbl{flex-direction:column;justify-content:center;gap:1px;min-width:54px;padding:3px 6px!important}
  #camBar .lb352,#camBar .ddt .lb,#zoomLbl::after{display:block!important;font:600 .625rem/1.1 var(--fB);color:#c8d3e6;letter-spacing:0}
  #camBar .ddt .car{display:none}
  #camBar .i352,#camBar .ddt .ico{width:20px;height:20px}
  #zoomLbl{display:flex;align-items:center;color:var(--gold);font-weight:700;font-size:.8125rem;min-height:44px;cursor:pointer}
  #zoomLbl::after{content:attr(data-l352)}
  #camBar #bRedo + .sep{display:block!important}
}
#tabs29 button .ico{color:var(--gold)}
#tabs29 button.on{background:rgba(212,175,124,.16)}
.sheet29-b .si .i352{width:22px;height:22px;color:var(--gold2)}
html[data-mode29=dark] .sheet29-b .si .i352{color:var(--gold)}`;
  document.head.appendChild(st);
})();

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') sujet51('order', {k352: true, v: ['3.52', '3.74'], t: 'Barre du bas de la pièce', s: 'Annuler, rétablir, zoom, vue, outils',
  kw: 'barre bas annuler retablir zoom vue outils origine photos remettre parametres corbeille supprimer icones',
  steps: [
    {x: 'En bas de la pièce 3D : ↶ Annuler, ↷ Rétablir, le Zoom (touchez le pourcentage pour tout voir), Vue (angle, nuit, tranches photo) et Outils (sélection, ranger, imports).', sel: ['#camBar']},
    {x: 'Sur un iPhone tenu à l’horizontale aussi, ↶ et ↷ restent dans la barre du bas de la pièce.', sel: ['#bUndo', '#camBar']},
    {x: '« Remettre comme sur les photos » a quitté cette barre : il est dans Paramètres › Bibliothèque › Rangement. Choisissez le meuble (ou tous), puis touchez le bouton ; ↶ annule.', prep: () => settings51('#pOrigBtn352'), sel: ['#pOrigBtn352', '#mbox']},
    {x: 'Dans la fiche d’un livre sur iPhone, « Supprimer » est le bouton corbeille rouge en bas à droite ; « Suivant › » enregistre puis ouvre le livre suivant.', prep: () => { try { closeModal(); } catch (e) {} }, sel: ['#bDel', '#tabs29', '#camBar']}
  ]});
