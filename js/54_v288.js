/* =====================================================================
   SCANIBOOK V2.88 – « Vue d'ensemble » ne fait plus redémarrer l'application sur iPhone.
   Cause mesurée (595 livres, 4 meubles, profil iPhone, mode économie) : dans la vue d'ensemble, les livres ne sont
   pas rangés dans des groupes d'étagère « à plat » (.rowgrp, V2.52) mais posés directement dans le meuble en 3D :
   chaque livre devenait un calque graphique séparé (≈ 750 calques contre ≈ 120 sur un meuble seul), et le voile
   « nuit » (#dusk), aussi grand que la pièce agrandie, restait un calque même éteint. Surface graphique ≈ 86 Mpx
   (×9 sur un écran Retina) : iOS ferme alors la page, qui se recharge.
   Correctifs (mode économie, donc iPhone/iPad) :
   - vue d'ensemble : le meuble est dessiné à plat (comme chaque étagère d'un meuble seul) ;
   - voile nuit : simple calque de la taille de l'écran (plus de la pièce entière), retiré quand la nuit est éteinte.
   ===================================================================== */
'use strict';
(() => {
  const st = document.createElement('style'); st.id = 'css88';
  const R88 = [
    '#unit.all88{transform-style:flat}',
    '#unit.all88 .dropz,#unit.all88 .zonebg{transform:none!important}',
    '#unit.all88:not(.dragging) .dropz{display:none}',
    '#dusk{display:none!important}',
    '#v-lib.dusk #viewport::after{content:"";position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;z-index:1;' +
      'background:radial-gradient(ellipse at 50% 35%,rgba(5,12,30,.15),rgba(3,8,20,.62))}'
  ];
  // mode économie (auto sur iPhone/iPad) ET tout écran tactile, même si l'économie a été désactivée dans Paramètres
  st.textContent = R88.map(r => 'html.eco52 ' + r + '\n' + 'html.touch ' + r).join('\n');
  document.head.appendChild(st);
  const prevRR = renderRoom;
  renderRoom = function () { const r = prevRR.apply(this, arguments); try { $('#unit').classList.toggle('all88', curCase === ALL); } catch (e) {} return r; };
})();

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore87 = themes51;
  themes51 = function () {
    const T = themesBefore87(), all = T.flatMap(t => t.topics || []);
    const dec = all.find(p => /^decor univers theme ambiance/.test(p.kw || ''));
    if (dec && dec.steps && !dec.steps.some(s => s.s88)) {
      dec.steps.push({s88: true, x: 'Sur iPhone et iPad, la vue d’ensemble est dessinée plus légèrement (livres à plat, voile de nuit sur l’écran seulement) : elle s’ouvre sans faire redémarrer l’application, même avec plusieurs centaines de livres et des ambiances différentes par meuble.'});
      dec.v = [...new Set([...(dec.v || []), '2.88'])];
    }
    return T;
  };
}
