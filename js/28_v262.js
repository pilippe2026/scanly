/* =====================================================================
   SCANEBOOK V2.62 – TOUS LES OUTILS DE TRANCHE ET DE COUVERTURE DANS LE LIVRE 3D
   Les menus « Tranche » et « Couverture » du livre agrandi (V2.60) regroupent maintenant
   TOUS les outils qui étaient aussi en bas de la fiche, et ces boutons du bas sont retirés
   (ils faisaient doublon).
   - Tranche : Identifier avec l'IA, Agrandir, Ajuster le détourage, Redresser auto,
     Séparer en plusieurs livres, Reprendre sur la photo d'origine, Rescanner une zone,
     Revenir à la tranche précédente, Même taille que la série (selon le livre).
   - Couverture : Ajouter / Modifier la couverture, le dos du livre, Couverture incorrecte ?
   En bas de la fiche, la rubrique devient « Tranche photographiée » : la photo de la tranche
   (toucher = agrandir), les messages de l'IA, et un bouton « Outils tranche et couverture »
   qui ouvre directement le livre en 3D avec ses outils.
   Les boutons d'origine restent dans la page, invisibles : chaque outil garde exactement
   son fonctionnement et son enregistrement.
   ===================================================================== */
'use strict';
TOOLS58.spine = ['#bIdent', '#bLoupe', '#bQuad', '#bStraight', '#bSplit', '#bOrigPhoto', '#bZone', '#bSpinePrevious', '#bSeriesSize24'];
TOOLS58.cover = ['#bCoverOpen', '#bBackOpen', '#bCoverCheck21'];
Object.assign(ICON60, {
  ident: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM18.5 14l.9 2.1l2.1.9l-2.1.9l-.9 2.1l-.9-2.1l-2.1-.9l2.1-.9z"/>',
  split: '<path d="M6 3h4v18H6zM14 3h4v18h-4z"/><path d="M12 2v3M12 9v2M12 15v2M12 20v2"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  series: '<path d="M4 6h4v14H4zM10 4h4v16h-4zM16 6h4v14h-4z"/><path d="M3 21h18"/>',
});
Object.assign(IC60, {bIdent: 'ident', bSplit: 'split', bSpinePrevious: 'undo', bSeriesSize24: 'series'});
/* plus de règle « Rescanner une zone seulement sans tranche photo » : tous les outils présents sont proposés */
ids60 = function (key) { return TOOLS58[key].filter(s => { const b = $('#dBody ' + s); return b && !b.disabled; }); };
/* rubrique du bas de la fiche : photo de la tranche + messages de l'IA + accès aux outils */
function slimImages62() {
  const sec = $('#dBody details.fsec20[data-sec="images"]'); if (!sec || sec.dataset.s62) return;
  sec.dataset.s62 = '1'; sec.classList.add('s62');
  const sum = sec.querySelector('summary'); if (sum) sum.textContent = sec.querySelector('.spinebox') ? 'Tranche photographiée' : 'Tranche et couverture';
  const body = sec.querySelector('.fsec20-body'); if (!body || !$('#b3v')) return;
  body.insertAdjacentHTML('beforeend', `<div class="t62"><p class="hint">Les outils de tranche et de couverture sont dans le livre : touchez-le en haut de la fiche, puis « Tranche » ou « Couverture ».</p><button type="button" class="btn s sm" id="bTools62">Outils tranche et couverture</button></div>`);
  $('#bTools62').onclick = e => { e.preventDefault(); openZoom55(); setTimeout(() => { const t = $('#zoom55.on .z60-tab'); if (t) openMenu60(t); }, 30); };
}
(function () { const _ob = openBook; openBook = function () { const r = _ob.apply(this, arguments); try { slimImages62(); } catch (e) {} return r; }; })();
/* outils dont le résultat s'affiche dans la fiche : on montre où regarder */
document.addEventListener('click', e => {
  const it = e.target.closest && e.target.closest('#zoom55 .z60-item'); if (!it) return;
  const id = it.dataset.t58;
  if (id === 'bIdent') { toast(T28('Lecture de la tranche par l’IA…'), 4000);
    setTimeout(() => { const s = $('#dBody details.fsec20[data-sec="images"]'); if (s) { s.open = true; (s.querySelector('.spinebox') || s).scrollIntoView({block: 'center', behavior: 'smooth'}); } }, 60); }
  if (id === 'bCoverCheck21') toast(T28('Recherche d’une couverture correspondant au titre…'), 5000);
}, true);
/* Aide intégrée :
   - le sujet sur les outils du livre 3D (ou, à défaut, celui du zoom 3D) présente tous les outils
     et le bouton du bas de la fiche ;
   - les sujets qui montraient un bouton de tranche / couverture en bas de la fiche (V2.61) ouvrent
     maintenant le livre 3D avec la bonne liste, puisque ces boutons n'y sont plus. */
const HID62 = {spine: ['#bIdent', '#bLoupe', '#bQuad', '#bStraight', '#bSplit', '#bOrigPhoto', '#bZone', '#bSpinePrevious', '#bSeriesSize24'], cover: ['#bCoverOpen', '#bBackOpen', '#bCoverCheck21', '#bBackFlip']};
async function zoomMenu62(grp) {
  if (typeof fiche61 === 'function') await fiche61(null, grp === 'spine'); else await fiche51('#b3v');   // un livre avec tranche photo pour les outils de tranche
  try { if (!Z55.open) openZoom55(); } catch (e) {}
  if (Z55.open && typeof H61 !== 'undefined') { H61.zoom = true; document.documentElement.classList.add('h61z'); }   // l'aide (V2.61) passe au-dessus du zoom et le referme
  await wait51(200);
  const t = $(`#zoom55.on .z60-tab[data-grp60="${grp}"]`) || $('#zoom55.on .z60-tab'); if (t) openMenu60(t);
  await wait51(150);
}
if (typeof themes51 === 'function') {
  const themesBefore62 = themes51;
  themes51 = function () {
    const T = themesBefore62(), all = T.flatMap(t => t.topics || []);
    for (const tp of all) for (const st of tp.steps || []) {
      const sel = [].concat(st.sel || []), first = sel[0] || '';
      const grp = HID62.spine.includes(first) ? 'spine' : HID62.cover.includes(first) ? 'cover' : null; if (!grp || st.z62) continue;
      st.z62 = true; st.prep = () => zoomMenu62(grp); st.sel = ['#zoom55 .z60-menu', '#zoom55 .z58-tools'];
      st.x = (grp === 'spine' ? 'Touchez le livre en haut de la fiche, puis « Tranche » : ' : 'Touchez le livre en haut de la fiche, puis « Couverture » : ') + String(st.x || '').replace(/^Dans la fiche, /, '');
      tp.v = [...new Set([...(tp.v || []), '2.62'])];
    }
    const tp = all.find(p => /outils barre tranche/.test(p.kw || '')) || all.find(p => /zoom3d/.test(p.kw || ''));
    if (tp && tp.steps && !tp.steps.some(s => s.s62)) {
      tp.steps.push({s62: true, x: 'Tous les outils de tranche (identifier avec l’IA, agrandir, détourer, redresser, séparer en plusieurs livres, reprendre sur la photo d’origine, rescanner une zone…) et de couverture sont dans ces deux listes. En bas de la fiche, « Outils tranche et couverture » les ouvre aussi directement.',
        prep: async () => { if (typeof Z55 !== 'undefined' && Z55.open) closeZoom55(); await fiche51('#bTools62'); }, sel: ['#bTools62', '#drawer']});
      tp.v = [...new Set([...(tp.v || []), '2.62'])];
    }
    return T;
  };
}
