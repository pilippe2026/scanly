/* =====================================================================
   SCANIBOOK V2.82
   1. Déplacer un livre : le menu des meubles ne recouvre plus la pièce. Pendant le glisser, il devient une fine
      bande de cibles (« Déposer dans : » + autres meubles + Non rangés) en haut de la pièce ; tout le reste
      (vue d'ensemble, + Meuble, étagères, sélection) est masqué. Rien n'apparaît s'il n'y a aucune autre cible.
   2. Détourage : haut des tranches (planche du dessus écartée) — voir js/06_demarrage.js (TOP82) et
      js/08_tactile_et_v2.js (autoQuad20, « Détection automatique »).
   3. Vue d'ensemble : sa propre ambiance (univers + nuit), enregistrée à part (scanly_theme82all / scanly_dusk82all).
      Avant, la choisir changeait l'univers général, donc l'ambiance de tous les meubles qui n'en ont pas, et la nuit
      se mélangeait entre les vues. Sans choix, elle suit l'univers général comme avant.
   ===================================================================== */
'use strict';
const ALL82 = {
  th: () => { const k = localStorage.getItem('scanly_theme82all'); return THEMES[k] ? k : null; },
  dusk: () => { const v = localStorage.getItem('scanly_dusk82all'); return v == null ? localStorage.getItem('scanly_dusk') === '1' : v === '1'; }
};

/* ---------- 3. Ambiance propre à la vue d'ensemble ---------- */
(() => {
  const prevAT = activeTheme;
  activeTheme = function () { if (curCase === ALL) return ALL82.th() || theme; return prevAT.apply(this, arguments); };
  // la nuit de la vue d'ensemble est appliquée au dernier moment (après la synchro V2.68 qui lit la nuit générale)
  const prevAC = applyCam;
  applyCam = function () { if (curCase === ALL) CAM.dusk = ALL82.dusk(); return prevAC.apply(this, arguments); };
  // le meuble affiché est corrigé AVANT de lire son ambiance (meuble supprimé, vue d'ensemble avec un seul meuble)
  const prevRR = renderRoom;
  renderRoom = function () {
    try { const gs = caseGroups(); if (curCase === ALL && gs.length < 2) curCase = gs[0]?.id || ''; else if (curCase !== ALL && !gs.some(g => g.id === curCase)) curCase = gs[0]?.id || ''; } catch (e) {}
    return prevRR.apply(this, arguments);
  };
  const tb = $('#themeBar');
  if (tb) tb.addEventListener('click', e => {
    if (curCase !== ALL) return; const b = e.target.closest('[data-theme]'); if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault(); const k = b.dataset.theme;
    localStorage.setItem('scanly_theme82all', k);
    toast(`Ambiance « ${THEMES[k].name} » enregistrée pour la vue d’ensemble (les meubles gardent la leur)`);
    setTimeout(() => $$('.ddw').forEach(w => w.classList.remove('open')), 0); renderRoom(true);
  }, true);
  const cb = $('#camBar');
  if (cb) cb.addEventListener('click', e => {
    if (curCase !== ALL) return; const b = e.target.closest('[data-cam="dusk"]'); if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault();
    const v = !ALL82.dusk(); localStorage.setItem('scanly_dusk82all', v ? '1' : '0');
    $('#scene').style.transition = 'transform .7s cubic-bezier(.2,.7,.2,1)'; applyCam();
    toast(v ? 'Ambiance nuit enregistrée pour la vue d’ensemble' : 'Ambiance de jour enregistrée pour la vue d’ensemble');
    setTimeout(() => $$('.ddw').forEach(w => w.classList.remove('open')), 0);
  }, true);
  // bulle d'aide du bouton d'univers
  const prevTB = renderThemeBar;
  renderThemeBar = function () { const r = prevTB.apply(this, arguments);
    if (curCase === ALL) { const t = $('#themeBar [data-dd]'); if (t) t.title = 'Ambiance de la vue d’ensemble (chaque meuble garde la sienne)'; }
    return r; };
})();

/* ---------- 1. Glisser un livre : bande de cibles au lieu du menu complet ---------- */
(() => {
  const st = document.createElement('style'); st.id = 'css82';
  st.textContent = [
    'body.dnd #caseBar .ddw>.dd{flex-direction:row;flex-wrap:wrap;align-items:center;min-width:0;width:max-content;max-width:calc(100vw - 24px);max-height:none;overflow:visible;padding:4px 6px;gap:4px;transform:none!important}',
    'body.dnd #caseBar .ddw>.dd::before{display:none}',
    'body.dnd #caseBar .ddw>.dd::after{content:attr(data-drop82);order:-1;font-size:11px;opacity:.75;color:#d6deec;padding:0 4px;white-space:nowrap}',
    'body.dnd #caseBar .ddw>.dd>.sep,body.dnd #caseBar .ddw>.dd>.rowb,body.dnd #caseBar .ddw>.dd>[data-shelves21],body.dnd #caseBar .ddw>.dd>[data-sel21],body.dnd #caseBar .ddw>.dd>[data-w314],' +
      'body.dnd #caseBar .ddw>.dd>[data-case="__all__"],body.dnd #caseBar .ddw>.dd>[data-case="__add"],body.dnd #caseBar .ddw>.dd>[data-case="__clearai"],body.dnd #caseBar .ddw>.dd>button.on{display:none!important}',
    'body.dnd #caseBar .ddw>.dd>button{width:auto;padding:6px 10px;border:1px dashed rgba(212,175,124,.55)}',
    'body.dnd.dnd0_82 #caseBar .ddw>.dd{display:none!important}'
  ].join('\n');
  document.head.appendChild(st);
  const mark = () => { const dd = $('#caseBar .ddw>.dd'); if (dd) dd.setAttribute('data-drop82', 'Déposer dans :');
    const on = document.body.classList.contains('dnd'); let n = 0;
    if (on && dd) n = [...dd.querySelectorAll(':scope>button[data-case]')].filter(b => !['__all__', '__add', '__clearai'].includes(b.dataset.case) && !b.classList.contains('on')).length;
    document.body.classList.toggle('dnd0_82', on && !n); };
  new MutationObserver(mark).observe(document.body, {attributes: true, attributeFilter: ['class']});
  const cbar = $('#caseBar'); if (cbar) new MutationObserver(mark).observe(cbar, {childList: true});
  mark();
})();

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore82 = themes51;
  themes51 = function () {
    const T = themesBefore82(), all = T.flatMap(t => t.topics || []);
    const mv = all.find(p => p.t === 'Déplacer un livre');
    if (mv && mv.steps && !mv.steps.some(s => s.s82)) {
      mv.steps.push({s82: true, x: 'Pendant le glisser, une fine bande « Déposer dans : » apparaît en haut de la pièce avec vos autres meubles et « Non rangés » : lâchez le livre sur l’un d’eux pour l’y envoyer. Le reste du menu des meubles se cache pour ne plus gêner.', room: true, sel: ['#caseBar', '#viewport']});
      mv.v = [...new Set([...(mv.v || []), '2.82'])]; mv.kw = (mv.kw || '') + ' meuble bande deposer non ranges menu gene';
    }
    const dec = all.find(p => /^decor univers theme ambiance/.test(p.kw || ''));
    if (dec && dec.steps && !dec.steps.some(s => s.s82)) {
      dec.steps.forEach(s => { if (s.s68 && /Tous les meubles/.test(s.x)) s.x = 'L’ambiance nuit (☾ Nuit, dans Vue) est elle aussi enregistrée pour le meuble affiché.'; });
      dec.steps.push({s82: true, x: 'La vue d’ensemble a maintenant sa propre ambiance (univers et nuit) : la changer ne touche plus vos meubles. L’univers général, utilisé par les meubles sans ambiance, se règle dans Paramètres.', prep: () => dd51('#themeBar [data-dd]'), sel: ['#themeBar .ddw.open .dd', '#themeBar']});
      dec.v = [...new Set([...(dec.v || []), '2.82'])]; dec.kw += ' vue ensemble tous meubles conflit';
    }
    const det = all.find(p => p.t === 'Agrandir ou ajuster une tranche');
    if (det && det.steps && !det.steps.some(s => s.s82)) {
      det.steps.push({s82: true, x: 'Le haut des tranches est mieux trouvé sur les étagères serrées : le cadre s’arrête sous la planche du dessus au lieu de la prendre (au scan et avec « Détection automatique »).'});
      det.v = [...new Set([...(det.v || []), '2.82'])]; det.kw += ' planche haut bas etagere serree';
    }
    return T;
  };
}
if (typeof steps41 === 'function') {
  const stepsBefore82 = steps41;
  steps41 = function () {
    const S = stepsBefore82.apply(this, arguments), d = S.find(s => s.t === 'Le décor');
    if (d && !/vue d’ensemble/.test(d.x)) d.x += ' La vue d’ensemble a aussi la sienne.';
    return S;
  };
}
