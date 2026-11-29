/* =====================================================================
   SCANIBOOK V2.63 – TOUT SE FAIT DANS LE LIVRE 3D, DE FAÇON UNIFORME
   - La rubrique « Tranche photographiée » disparaît de la fiche : tout est dans le livre 3D
     (les boutons d'origine restent dans la page, invisibles, pour garder leur fonctionnement).
   - Les messages de l'IA s'affichent dans la vue 3D, juste au-dessus des boutons
     « Tranche » / « Couverture » : lecture en cours, proposition et confiance, texte lu sur la
     tranche, choix « d'après les voisins », livre non reconnu au scan, recherche de couverture.
   - En sortant d'un outil (✕, Fermer, Enregistrer…), on revient au livre 3D, sur la même face.
   - Livre précédent / suivant partout : en haut de la vue 3D (‹ titre n / N ›, ou PagePréc /
     PageSuiv au clavier) et en haut de chaque outil, y compris Couverture, Dos du livre et
     Rescanner une zone qui n'en avaient pas encore.
   Aucune animation permanente, aucun calque en plus hors du zoom (mode économie V2.52 respecté).
   ===================================================================== */
'use strict';
const Z63 = {ret: false, auto: 0, t: 0, rot: null, html: '', raf: 0};
const STAY63 = ['bIdent', 'bCoverCheck21', 'bSpinePrevious', 'bSeriesSize24'];   // actions sans fenêtre : le livre 3D reste affiché
const tour63 = () => !!$('#tuto41.on');   // pendant l'aide guidée, elle seule pilote le zoom
const cur63 = () => books.find(x => x.id === NAV.cur);

/* ---------- 1. La rubrique du bas de la fiche disparaît ---------- */
function hideImages63() { const s = $('#dBody details.fsec20[data-sec="images"]'); if (s) s.classList.add('s63'); }

/* ---------- 2. Retour au livre 3D en sortant d'un outil ---------- */
function want63() {
  if (!Z55.open || tour63()) return;
  Z63.ret = true; Z63.rot = typeof Z56 !== 'undefined' ? {rx: Z56.rx, ry: Z56.ry, id: NAV.cur} : null;
}
function restoreRot63() {
  const r = Z63.rot, o = $('#zoom55'); Z63.rot = null;
  if (!r || r.id !== NAV.cur || !o || typeof Z56 === 'undefined' || !o.querySelector('.z56-stage')) return;
  Z56.rx = r.rx; Z56.ry = r.ry; setT56(o);
}
function check63(delay) {
  clearTimeout(Z63.t);
  Z63.t = setTimeout(() => {
    if (!Z63.ret) return;
    if (!$('#drawer').classList.contains('on') || tour63() || !$('#dBody #b3v')) { Z63.ret = false; return; }
    if ($('#modal').classList.contains('on') || Z55.open) return;
    Z63.ret = false; openZoom55(); restoreRot63();
  }, delay == null ? 350 : delay);
}
{ const before = closeZoom55;
  closeZoom55 = function () {
    if (Z55.open && !Z63.auto) Z63.ret = false;   // fermé par l'utilisateur : on reste sur la fiche
    document.documentElement.classList.remove('z63on');
    return before.apply(this, arguments);
  }; }
{ const before = openModal;
  openModal = function () {   // un outil s'ouvre par-dessus le livre 3D : on y reviendra
    if (Z55.open && !tour63()) { want63(); Z63.auto++; try { closeZoom55(); } finally { Z63.auto--; } }
    return before.apply(this, arguments);
  }; }
{ const before = openBook;
  openBook = function () {
    if (Z55.open && !Z63.ret) want63();
    let r; Z63.auto++; try { r = before.apply(this, arguments); } finally { Z63.auto--; }
    try { hideImages63(); } catch (e) {}
    if (Z63.ret) check63(60);
    return r;
  }; }
{ const m = $('#modal'); if (m) new MutationObserver(() => { if (!m.classList.contains('on')) check63(); }).observe(m, {attributes: true, attributeFilter: ['class']}); }

/* ---------- 3. Messages de l'IA dans la vue 3D ---------- */
function msgHTML63() {
  const b = cur63(), btn = $('#dBody #bIdent'), box = $('#dBody #ident49'), cv = $('#dBody #bCoverCheck21'), out = [];
  const bt = btn ? (btn.textContent || '').replace(/\s+/g, ' ').trim() : '';
  if (btn && btn.querySelector('.spin')) out.push(`<p><span class="spin"></span> ${esc(T28('Lecture de la tranche par l’IA…'))}</p>`);
  else if (btn && /\d\s*%/.test(bt)) out.push(`<p class="z63-ok">${esc(bt)}</p>`);
  if (box && box.innerHTML.trim()) out.push(`<div class="z63-box">${box.innerHTML}</div>`);
  if (btn && !btn.querySelector('.spin') && /\d\s*%/.test(bt)) out.push(`<div class="fiche-tools20"><button type="button" data-z63="fiche">${esc(T28('Vérifier et enregistrer dans la fiche'))}</button></div>`);
  if (!out.length && b && b.unknown && b.spineImg) out.push(`<p class="hint">${esc(T28('L’IA n’a pas pu lire cette tranche lors du scan. Touchez « Tranche », puis « Identifier avec l’IA » pour une nouvelle lecture, ou complétez le titre dans la fiche.'))}</p>`);
  if (cv && cv.querySelector('.spin')) out.push(`<p><span class="spin"></span> ${esc(T28('Recherche d’une couverture correspondant au titre…'))}</p>`);
  return out.join('');
}
function refreshMsg63() {
  Z63.raf = 0; const o = $('#zoom55'), m = o && Z55.open && o.querySelector('.z63-msg'); if (!m) return;
  const h = msgHTML63(); if (h === Z63.html) return;
  const before = m.offsetHeight; Z63.html = h; m.innerHTML = h;
  if (m.offsetHeight !== before) fitZoom55();
}
const queueMsg63 = () => { if (Z55.open && !Z63.raf) Z63.raf = requestAnimationFrame(refreshMsg63); };
{ const d = $('#dBody'); if (d) new MutationObserver(queueMsg63).observe(d, {childList: true, subtree: true, characterData: true}); }

/* ---------- 4. Livre précédent / suivant en haut de la vue 3D ---------- */
function topHTML63() {
  const L = NAV.list || [], i = L.indexOf(NAV.cur), b = cur63(); if (!b) return '';
  const nav = (d, ok, lab, txt) => `<button type="button" class="z63-nav" data-d63="${d}" aria-label="${esc(T28(lab))}" title="${esc(T28(lab))}" ${ok ? '' : 'disabled'}>${txt}</button>`;
  return `<div class="z63-top">${i >= 0 ? nav(-1, i > 0, 'Livre précédent', '‹') : ''}<span class="z63-pos"><b data-no-i18n>${esc(dispTitle(b))}</b>${i >= 0 ? `<small>${i + 1} / ${L.length}</small>` : ''}</span>${i >= 0 ? nav(1, i < L.length - 1, 'Livre suivant', '›') : ''}</div>`;
}
function nav63(d) {
  const L = NAV.list || [], i = L.indexOf(NAV.cur), id = L[i + d]; if (i < 0 || !id) return;
  want63(); if (Z63.rot) Z63.rot.id = id;   // même face sur le livre suivant
  goNav(d);
}
{ const before = room56;
  room56 = function (o) { const r = before(o), t = o.querySelector('.z63-top'); if (t && getComputedStyle(t).position !== 'absolute') r.h -= t.offsetHeight + 10; return r; }; }   // iPhone couché : ‹ › sur les côtés, sans prendre de hauteur
{ const before = openZoom55;
  openZoom55 = function () {
    const r = before.apply(this, arguments);
    try {
      const o = $('#zoom55'); if (!o || !Z55.open) return r;
      o.classList.add('z63'); document.documentElement.classList.add('z63on');
      if (!o.querySelector('.z63-top')) o.insertAdjacentHTML('afterbegin', topHTML63());
      const tools = o.querySelector('.z60-tools'), hint = o.querySelector('.z55-hint');
      if (!o.querySelector('.z63-msg')) { const m = '<div class="z63-msg" aria-live="polite"></div>'; if (tools) tools.insertAdjacentHTML('afterbegin', m); else if (hint) hint.insertAdjacentHTML('beforebegin', m); }
      Z63.html = ''; const m = o.querySelector('.z63-msg'); if (m) { Z63.html = msgHTML63(); m.innerHTML = Z63.html; }
      if (hint) hint.textContent = T28(IS_TOUCH ? 'Glissez pour tourner le livre · ‹ › livre précédent / suivant · touchez ailleurs pour revenir à la fiche' : 'Glissez pour tourner le livre · ‹ › ou PagePréc / PageSuiv : livre précédent / suivant · clic ailleurs ou Échap : retour à la fiche');
      fitZoom55();
    } catch (e) { console.warn('SCANIBOOK V2.63', e); }
    return r;
  }; }
const stop63 = e => { e.preventDefault(); e.stopPropagation(); if (typeof Z56 !== 'undefined') Z56.moved = false; };
/* avant tous les autres gestionnaires du zoom */
window.addEventListener('pointerdown', e => { if (Z55.open && e.target.closest && e.target.closest('#zoom55 .z63-nav, #zoom55 .z63-msg')) e.stopPropagation(); }, true);
window.addEventListener('touchmove', e => { if (Z55.open && e.target.closest && e.target.closest('#zoom55 .z63-msg')) e.stopPropagation(); }, {capture: true, passive: true});
window.addEventListener('click', e => {
  if (!Z55.open || !e.target.closest || !e.target.closest('#zoom55')) return;
  const nv = e.target.closest('#zoom55 [data-d63]');
  if (nv) { stop63(e); if (!nv.disabled) nav63(+nv.dataset.d63); return; }
  const k = e.target.closest('#zoom55 .z63-msg [data-i49]');
  if (k) { stop63(e); const src = $(`#dBody #ident49 [data-i49="${k.dataset.i49}"]`); if (src) src.click(); queueMsg63(); return; }
  if (e.target.closest('#zoom55 [data-z63="fiche"]')) { stop63(e); closeZoom55(); const t = $('#dBody #eTitle'); if (t) t.scrollIntoView({block: 'center'}); return; }
  const it = e.target.closest('#zoom55 .z60-item'); if (!it) return;
  const id = it.dataset.t58;
  if (STAY63.includes(id)) {   // action directe : le livre 3D reste affiché, avec son message
    stop63(e); closeMenu60(); if (id !== 'bIdent') want63();
    const b = $('#dBody #' + id); if (b) b.click();
    queueMsg63(); return;
  }
  want63(); Z63.auto++;   // l'outil s'ouvre (le zoom se ferme) ; on reviendra au livre 3D à sa sortie
  setTimeout(() => { Z63.auto = Math.max(0, Z63.auto - 1); check63(900); }, 0);
}, true);
window.addEventListener('keydown', e => {
  if (!Z55.open || (e.key !== 'PageDown' && e.key !== 'PageUp') || tour63()) return;
  e.preventDefault(); e.stopPropagation(); nav63(e.key === 'PageDown' ? 1 : -1);
}, true);

/* ---------- 5. Livre précédent / suivant dans tous les outils ---------- */
[['openCoverTool', 'cover'], ['openBackTool22', 'back'], ['openZoneTool', 'zone']].forEach(([fn, kind]) => {
  const before = window[fn]; if (typeof before !== 'function') return;
  const wrapped = function (b) { const r = before.apply(this, arguments); try { if (b && books.some(o => o.id === b.id) && !$('#mbox .tool-nav')) toolNav(b, kind); } catch (e) {} return r; };
  if (fn === 'openCoverTool') openCoverTool = wrapped; else if (fn === 'openBackTool22') openBackTool22 = wrapped; else openZoneTool = wrapped;
});

/* ---------- 6. Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore63 = themes51;
  themes51 = function () {
    const T = themesBefore63(), all = T.flatMap(t => t.topics || []);
    const tp = all.find(p => (p.steps || []).some(s => s.s62)) || all.find(p => /outils barre tranche/.test(p.kw || '')) || all.find(p => /zoom3d/.test(p.kw || ''));
    if (tp && tp.steps && !tp.steps.some(s => s.s63)) {
      tp.steps = tp.steps.filter(s => !s.s62);   // le bouton du bas de la fiche n'existe plus
      tp.steps.push({s63: true, x: 'Tout se fait dans le livre 3D : la rubrique « Tranche photographiée » n’est plus dans la fiche. En haut, ‹ et › passent au livre précédent ou suivant. Les messages de l’IA (lecture de la tranche, proposition, livre non reconnu) s’affichent juste au-dessus de « Tranche » et « Couverture ». En sortant d’un outil, vous revenez au livre 3D, sur la même face.',
        prep: async () => { if (typeof zoom61 === 'function') await zoom61(); else { await fiche51('#b3v'); try { openZoom55(); } catch (e) {} await wait51(200); } },
        sel: ['#zoom55 .z63-top', '#zoom55 .z58-tools', '#drawer']});
      tp.steps.push({s63: true, x: 'Dans chaque outil (agrandir, détourage, redresser, séparer, photo d’origine, couverture, dos du livre, rescanner une zone), ‹ et › en haut de la fenêtre passent aussi au livre précédent ou suivant.',
        prep: async () => { if (typeof Z55 !== 'undefined' && Z55.open) closeZoom55(); if (typeof fiche61 === 'function') await fiche61(null); else await fiche51('#b3v'); const b = cur63(); if (b) { openCoverTool(b); H51.modal = true; } await wait51(250); },
        sel: ['#mbox .tool-nav', '#mbox .dhead', '#mbox']});
      tp.kw = (tp.kw || '') + ' suivant precedent navigation message ia retour';
      tp.v = [...new Set([...(tp.v || []), '2.63'])];
    }
    return T;
  };
}
