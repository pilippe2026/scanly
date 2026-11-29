/* =====================================================================
   SCANIBOOK V2.68 – Une ambiance par meuble, enregistrée automatiquement.
   - Univers (salon, loft, grande bibliothèque…) : quand un meuble est affiché, l'univers choisi
     est enregistré pour CE meuble dès le choix (js/02_piece.js, renderThemeBar / #themeBar).
     Plus besoin du bouton épingle. « ↺ Univers général » rend le meuble à l'univers général.
   - Nuit (☾ dans Vue) : même principe, chaque meuble garde son réglage nuit (case.dusk).
   - Données : champs `theme` et `dusk` de l'enregistrement du meuble (IndexedDB « cases »),
     donc synchronisés entre appareils avec les meubles. Un meuble sans réglage suit l'univers
     général (scanly_theme) et la nuit générale (scanly_dusk), comme avant : rien ne change
     pour les meubles existants tant qu'on n'y choisit pas une ambiance.
   ===================================================================== */
(() => {
  const kc68 = () => (curCase && curCase !== ALL) ? cases.find(c => c.id === curCase) : null;
  const duskG68 = () => localStorage.getItem('scanly_dusk') === '1';
  const syncDusk68 = () => { const c = kc68(); CAM.dusk = c && typeof c.dusk === 'boolean' ? c.dusk : duskG68(); };
  const prevRR = renderRoom;
  renderRoom = function () { try { syncDusk68(); } catch (e) {} return prevRR.apply(this, arguments); };
  // capture : passe avant le gestionnaire de #camBar (02_piece.js) pour le bouton Nuit
  const bar = $('#camBar');
  if (bar) bar.addEventListener('click', async e => {
    const b = e.target.closest('[data-cam="dusk"]'), c = kc68(); if (!b || !c) return;
    e.stopImmediatePropagation(); e.preventDefault();
    c.dusk = !CAM.dusk; CAM.dusk = c.dusk;
    $('#scene').style.transition = 'transform .7s cubic-bezier(.2,.7,.2,1)'; applyCam();
    toast(c.dusk ? `Ambiance nuit enregistrée pour « ${c.name} »` : `Ambiance de jour enregistrée pour « ${c.name} »`);
    try { await DB.put('cases', c); } catch (err) { console.warn('SCANIBOOK V2.68', err); }
    setTimeout(() => $$('.ddw').forEach(w => w.classList.remove('open')), 0);
  }, true);
  const st = document.createElement('style'); st.id = 'v268css';
  st.textContent = '#themeBar button.pin68{white-space:nowrap;-webkit-user-select:none;user-select:none}';
  document.head.appendChild(st);
})();

/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  const themesBefore68 = themes51;
  themes51 = function () {
    const T = themesBefore68(), all = T.flatMap(t => t.topics || []);
    const dec = all.find(p => /^decor univers theme ambiance/.test(p.kw || ''));
    if (dec && dec.steps && !dec.steps.some(s => s.s68)) {
      dec.t = 'Changer de décor (ambiance par meuble)';
      dec.s = 'Chaque meuble garde la sienne';
      dec.steps.push({s68: true, x: 'Chaque meuble a sa propre ambiance. Affichez un meuble, puis choisissez un univers ici : il est enregistré aussitôt pour ce meuble, sans autre bouton, et vous le retrouvez en revenant sur ce meuble (aussi sur vos autres appareils synchronisés). « ↺ Univers général », en bas de la liste, rend le meuble à l’univers commun.',
        prep: () => dd51('#themeBar [data-dd]'), sel: ['#themeBar .ddw.open .dd', '#themeBar']});
      dec.steps.push({s68: true, x: 'L’ambiance nuit (☾ Nuit, dans Vue) est elle aussi enregistrée pour le meuble affiché. Dans la vue « Tous les meubles », l’univers et la nuit choisis deviennent les réglages généraux, utilisés par les meubles qui n’ont pas encore d’ambiance.',
        prep: () => dd51(DD51.view), sel: [() => DD51.view()?.closest('.dd'), '#camBar']});
      dec.kw = (dec.kw || '') + ' meuble chaque propre enregistre automatique nuit sauvegarde';
      dec.v = [...new Set([...(dec.v || []), '2.68'])];
    }
    return T;
  };
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  const stepsBefore68 = steps41;
  steps41 = function () {
    const S = stepsBefore68.apply(this, arguments), d = S.find(s => s.t === 'Le décor');
    if (d) d.x = 'Changez l’ambiance de la pièce : salon, loft, grande bibliothèque… Chaque meuble garde la sienne : elle est enregistrée dès que vous la choisissez.';
    return S;
  };
}
