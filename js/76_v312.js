/* =====================================================================
   SCANIBOOK V3.12 – FICHE PLUS SIMPLE, CONFIRMATIONS DANS L'APPLICATION
   Chantier 4 de l'analyse de fond (7 déc. 2026) :
   1. Fiche simple par défaut : « Édition et classement » (éditeur, année, pages, prix, âge, dépôt légal…)
      est rangée derrière le bouton « Afficher toute la fiche » en bas de la fiche (#bMore312). Le choix est
      gardé sur l'appareil (scanly_fiche312 = simple | full). CSS html.fs312 dans scanly.css.
   2. « Supprimer » discret (contour rouge, à droite) : plus de grosse touche rouge à côté d'« Enregistrer ».
   4. Rappels de prêt dans l'application (chantier 5) : les rappels V2.27 passaient seulement par les
      notifications (souvent refusées ou indisponibles sur iPhone). Une fois par jour, à l'ouverture, si des
      prêts sont à rendre sous 2 jours ou en retard, un panneau les liste avec « Relancer » (message SMS /
      e-mail V2.27) et « Rendu ». Réglage : scanly_loan312 = '0' pour ne plus l'afficher.
   3. Les 34 demandes de confirmation des fonctions asynchrones utilisent ask312 (js/01_base.js) : un panneau
      de l'application au lieu de la fenêtre du navigateur (qui affiche l'adresse du site sur iPhone).
   ===================================================================== */
'use strict';
const F312 = {get simple() { return localStorage.getItem('scanly_fiche312') !== 'full'; }};
function apply312() {
  document.documentElement.classList.toggle('fs312', F312.simple);
  const b = document.getElementById('bMore312'); if (!b) return;
  b.textContent = F312.simple ? '▾ ' + T28('Afficher toute la fiche (édition, prix, pages…)') : '▴ ' + T28('Fiche simple');
  b.setAttribute('aria-expanded', F312.simple ? 'false' : 'true');
}
apply312();
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#bMore312'); if (!b) return;
  e.preventDefault(); localStorage.setItem('scanly_fiche312', F312.simple ? 'full' : 'simple'); apply312();
  if (!F312.simple) { const s = document.querySelector('#dBody details.fsec20[data-sec=edit78]'); if (s) { s.open = true; s.scrollIntoView({block: 'start', behavior: 'smooth'}); } }
});
/* le bouton est ajouté à chaque ouverture de fiche, après les sections */
function place312() { // bouton en bas du contenu de la fiche (pas dans la barre Enregistrer / Supprimer)
  const body = document.getElementById('dBody'); if (!body || !body.querySelector('details.fsec20[data-sec=edit78]')) return;
  let b = document.getElementById('bMore312');
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'more312'; b.id = 'bMore312'; }
  if (b.parentElement !== body || body.lastElementChild !== b) body.appendChild(b);
  if (!b.textContent) apply312();
}
try { const mo = new MutationObserver(() => { mo.disconnect(); try { place312(); } finally { go(); } });
  function go() { const d = document.getElementById('drawer') || document.body; mo.observe(d, {childList: true, subtree: true}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); } catch (e) {}

/* ---------- Rappels de prêt à l'ouverture (une fois par jour) ---------- */
function loanPanel312(force) {
  if (typeof loanSoon27 !== 'function' || typeof books === 'undefined') return false;
  const L = loanSoon27().sort((a, b) => String(a.loanDue).localeCompare(String(b.loanDue)));
  if (!L.length) return false;
  if (!force) { if (localStorage.getItem('scanly_loan312') === '0' || localStorage.getItem('scanly_loan312d') === today()) return false;
    if (document.querySelector('#modal.on, #drawer.on, #help51.on, #ask312') || (navigator.webdriver && !window.LOAN312_FORCE)) return false; }
  localStorage.setItem('scanly_loan312d', today());
  const row = b => { const late = isLate(b); return `<div class="ln312" data-id="${esc(b.id)}"><div class="ln312-t"><b data-no-i18n>${esc(dispTitle(b))}</b><small><span data-no-i18n>${esc(b.loanTo || '?')}</span> · ${late ? T28('en retard depuis le') : T28('à rendre le')} ${fmtD(b.loanDue)}</small></div>
    <div class="ln312-b"><button type="button" class="btn p" data-r312="${esc(b.id)}">${T28('Relancer')}</button><button type="button" class="btn s" data-g312="${esc(b.id)}">${T28('Rendu')}</button></div></div>`; };
  openModal(`<div class="dhead"><h3>${T28('Prêts à rendre')} (${L.length})</h3><button class="x" data-close>×</button></div><div class="mbody" id="loan312">${L.map(row).join('')}
    <p class="hint">${T28('Ce rappel s’affiche une fois par jour quand un prêt arrive à échéance.')} <button type="button" class="linkbtn20" id="loan312off">${T28('Ne plus afficher')}</button></p></div>`, 'sm');
  return true;
}
document.addEventListener('click', async e => {
  const t = e.target.closest && e.target.closest('[data-r312],[data-g312],#loan312off'); if (!t || !t.closest('#loan312')) return;
  if (t.id === 'loan312off') { localStorage.setItem('scanly_loan312', '0'); closeModal(); toast(T28('Rappels de prêt à l’ouverture désactivés'), 3000); return; }
  const b = books.find(x => x.id === (t.dataset.r312 || t.dataset.g312)); if (!b) return;
  if (t.dataset.r312) { openLoanRemind27(b); return; }
  returnLoan(b); await saveBook(b); t.closest('.ln312').remove(); toast(T28('Prêt rendu') + ' : ' + dispTitle(b), 2500);
  if (typeof renderAll === 'function') renderAll(); if (!document.querySelector('#loan312 .ln312')) closeModal();
});
(function boot312() { // après l'écran d'ouverture et le chargement de la bibliothèque
  let n = 0; const tick = () => { if (typeof DB !== 'undefined' && DB.db && (typeof S83 === 'undefined' || S83.done)) { setTimeout(() => loanPanel312(false), 1500); return; }
    if (++n < 40) setTimeout(tick, 500); };
  setTimeout(tick, 1500);
})();

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore312 = themes51;
  themes51 = function () {
    const T = themesBefore312.apply(this, arguments);
    if (!T.flatMap(t => t.topics || []).some(p => p.k312)) {
      const th = T.find(t => t.k === 'order') || T[0];
      th.topics.unshift({k312: true, v: ['3.12'], t: 'Fiche simple ou complète', s: 'Seulement l’essentiel, le reste en un geste',
        kw: 'fiche simple complete editeur annee pages prix age depot legal cacher afficher supprimer confirmation',
        steps: [
          {x: 'La fiche d’un livre montre l’essentiel : titre, auteur, série, lecture, rangement et prêt. Éditeur, année, pages, prix, âge conseillé et dépôt légal sont dans « Afficher toute la fiche », en bas. Votre choix est gardé.',
            prep: async () => { const b = books.find(x => !x.wish) || books[0]; if (b && typeof openBook === 'function') { openBook(b.id); await new Promise(r => setTimeout(r, 600)); } }, sel: ['#bMore312', '#dBody']},
          {x: '« Supprimer » est maintenant un bouton discret, à droite. Chaque suppression ou abandon vous est demandé dans une petite fenêtre de l’application : « Confirmer » ou « Annuler ».', sel: ['#bDel', '#bSave']}]});
    }
    if (!T.flatMap(t => t.topics || []).some(p => p.k312l)) {
      const th = T.find(t => t.k === 'read') || T[0];
      th.topics.unshift({k312l: true, v: ['3.12'], t: 'Rappel des prêts à l’ouverture', s: 'Même sans notifications',
        kw: 'pret rappel retour echeance retard relancer rendu notification ouverture',
        steps: [{x: 'Quand un prêt est à rendre sous 2 jours ou en retard, SCANIBOOK l’affiche à l’ouverture, une fois par jour, même si les notifications sont refusées : « Relancer » prépare le message (SMS, e-mail), « Rendu » termine le prêt.',
          prep: async () => { if (typeof view51 === 'function') await view51('dash'); }, sel: ['#tabs29 [data-tab="loan"]', '#v-dash']}]});
    }
    return T;
  };
}
