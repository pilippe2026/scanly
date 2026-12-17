/* =====================================================================
   SCANIBOOK V3.33 – Nom du meuble, flèche ↶ et filtres
   1. Barre « Meuble : … » / « Ambiance : … » (pièce 3D) : un nom de meuble long ne passe plus
      sous la barre Ambiance. fit333 essaie : tout afficher ; sinon masquer « Meuble : » et
      « Ambiance : » (icônes gardées) ; sinon partager la largeur et couper le nom par « … »
      (nom complet dans la liste des meubles et en touchant le nom).
   2. Flèche ↶ flottante (js/36_v270.js) : pastille « ↶ Annuler : … » 8 s après une modification
      (« ↷ Rétablir : … » après une annulation), puis plus rien (choix de l'utilisateur, 17 déc. 2026).
      La barre de la pièce 3D garde ses ↶ ↷ permanents.
   3. Filtres : l'onglet Séries suit aussi la recherche et les filtres (js/02_piece.js renderSeries,
      filterOn333 / pass333) : séries sans livre correspondant masquées, tomes hors filtre grisés,
      bandeau « Filtre actif : N séries sur M · Tout afficher ».
   ===================================================================== */
const FIT333 = (() => {
  const GAP = 8;
  let busy = false, t = 0;
  function clear(c, b) {
    [c, b].forEach(el => { el.classList.remove('t333', 'c333'); el.style.removeProperty('max-width'); });
  }
  const over = (c, b) => c.getBoundingClientRect().right + GAP > b.getBoundingClientRect().left;
  function fit() {
    const c = $('#caseBar'), b = $('#themeBar'); if (!c || !b || busy) return;
    busy = true;
    try {
      clear(c, b);
      const cr = c.getBoundingClientRect(), br = b.getBoundingClientRect();
      if (cr.width < 4 || br.width < 4 || !over(c, b)) return 0;
      c.classList.add('t333'); b.classList.add('t333');               // niveau 1 : sans « Meuble : » / « Ambiance : »
      if (!over(c, b)) return 1;
      const c1 = c.getBoundingClientRect(), b1 = b.getBoundingClientRect();
      const W = b1.right - c1.left - GAP;                               // largeur à partager
      const bw = Math.ceil(Math.min(b1.width + 1, Math.max(W - c1.width, W * .42)));   // l'ambiance garde son nom si elle tient dans 42 %
      const cw = Math.max(60, Math.floor(W - bw));
      c.classList.add('c333'); b.classList.add('c333');                // niveau 2 : noms coupés par « … »
      c.style.setProperty('max-width', cw + 'px', 'important');
      b.style.setProperty('max-width', bw + 'px', 'important');
      return 2;
    } finally { busy = false; }
  }
  const later = () => { cancelAnimationFrame(t); t = requestAnimationFrame(fit); };
  function start() {
    const mo = new MutationObserver(later);
    ['#caseBar', '#themeBar'].forEach(s => { const el = $(s); if (el) mo.observe(el, {childList: true, subtree: true, characterData: true}); });
    ['resize', 'orientationchange'].forEach(ev => window.addEventListener(ev, () => setTimeout(later, 120)));
    try { document.fonts && document.fonts.ready.then(later); } catch (e) {}
    const v = $('#v-lib'); if (v) new MutationObserver(later).observe(v, {attributes: true, attributeFilter: ['class']});
    later();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  /* toucher le nom coupé : nom complet en message (la liste s'ouvre aussi, comme avant) */
  document.addEventListener('click', e => {
    const n = e.target.closest && e.target.closest('#caseBar.c333 .ddt');
    if (!n) return; const s = n.querySelector('.nm333'); if (s && s.scrollWidth > s.clientWidth + 1) toast(s.textContent.trim(), 2500);
  }, true);
  return {fit};
})();

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') sujet51('order', {k333: true, v: ['3.33'], t: 'Filtres partout, nom du meuble, flèche ↶', s: 'Séries filtrées, nom long ajusté, ↶ seulement après une modification',
  kw: 'filtre filtres series serie recherche nom meuble long coupe deborde ambiance annuler fleche retour arriere undo',
  steps: [
    {x: 'Un filtre (recherche, type, statut, auteur, genre, format) s’applique à tous les onglets : Pièce 3D, Catalogue, Liste et maintenant Séries. Dans Séries, seules les séries qui ont un livre correspondant restent, les tomes hors filtre sont grisés ; « Tout afficher » enlève le filtre.', sel: ['#filtersOpen19', '#viewSeg [data-v="series"]']},
    {x: 'Un nom de meuble long s’adapte à l’écran : « Meuble : » et « Ambiance : » s’effacent d’abord (les icônes restent), puis le nom se termine par « … ». Touchez-le pour lire le nom complet et choisir un autre meuble.', room: true, sel: ['#caseBar', '#themeBar']},
    {x: 'Hors de la pièce 3D, une pastille « ↶ Annuler : … » apparaît 8 secondes après chaque modification (« ↷ Rétablir » après une annulation), puis disparaît. Jamais à l’ouverture ni sur l’aide. Dans la pièce 3D, ↶ ↷ restent toujours dans la barre du bas ; au clavier : Ctrl+Z (Cmd+Z sur Mac).', sel: ['#bUndo', '#camBar']}]});
