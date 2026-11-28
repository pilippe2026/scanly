/* =====================================================================
   SCANEBOOK V2.53 – FICHE OUVRAGE PLUS HAUTE SUR IPHONE
   Sur téléphone en portrait, quand la fiche s'ouvre avec le livre sorti de son étagère (V2.50) :
   - l'en-tête bleu (logo, recherche) et la barre « Pièce 3D / Filtres » se replient ;
   - la pièce 3D ne garde qu'un bandeau étroit en haut, où le livre sorti reste visible ;
   - la fiche commence donc beaucoup plus haut, avec une couverture plus compacte
     (le titre à côté) et des boutons Enregistrer / Supprimer sur une seule ligne, toujours visibles ;
   - la petite poignée en haut de la fiche (toucher ou glisser vers le haut) l'agrandit en plein écran,
     et la remet sous le bandeau d'un second geste.
   À la fermeture, tout revient comme avant. iPad, Mac et PC ne changent pas (sauf la poignée sur iPad portrait).
   ===================================================================== */
'use strict';
const C53 = {phone: () => innerWidth <= 640};
const H53 = document.documentElement;
/* la pièce n'occupe plus que le bandeau au-dessus de la fiche : la caméra peut alors y amener n'importe quelle étagère (même la plus basse) */
function fitStrip53() {
  VP.style.bottom = '';
  if (!H53.classList.contains('c53')) return;
  const top = parseFloat(getComputedStyle($('#drawer')).top) || 0, v = VP.getBoundingClientRect();
  if (top > v.top + 60 && top < v.bottom) VP.style.bottom = Math.round(v.bottom - top) + 'px';
}
function syncCompact53() {
  const on = document.body.classList.contains('peek49') && $('#drawer').classList.contains('on');
  H53.classList.toggle('c53', on && C53.phone());
  H53.classList.toggle('p53', on);
  if (!on) H53.classList.remove('full53');
  fitStrip53();
}
/* le livre sort : on replie l'en-tête AVANT de cadrer la caméra, pour que le cadrage tienne compte de la place gagnée */
{ const o = pullOut49; pullOut49 = function (b) {
    if (peekLayout49() && C53.phone() && b && !(b.wish && !CAM.ghost) && caseOf(b) !== NONE) { H53.classList.add('c53', 'p53'); H53.classList.remove('full53'); document.body.classList.add('peek49'); fitStrip53(); }
    let r; try { r = o.apply(this, arguments); } finally { try { syncCompact53(); } catch (e) {} }
    return r; }; }
/* fermeture : l'en-tête revient AVANT de restaurer le zoom d'origine */
{ const o = putBack49; putBack49 = function () { H53.classList.remove('c53', 'p53', 'full53'); VP.style.bottom = ''; return o.apply(this, arguments); }; }
new MutationObserver(() => { if (!$('#drawer').classList.contains('on')) { H53.classList.remove('c53', 'p53', 'full53'); VP.style.bottom = ''; } })
  .observe($('#drawer'), {attributes: true, attributeFilter: ['class']});

/* poignée : fiche en plein écran ↔ fiche sous le bandeau de la pièce */
function setFull53(full) {
  if (!H53.classList.contains('p53')) return;
  H53.classList.toggle('full53', !!full);
  const g = $('#grab53'); if (g) { g.setAttribute('aria-expanded', full ? 'true' : 'false'); g.title = T28(full ? 'Réduire la fiche (voir la pièce)' : 'Agrandir la fiche'); }
  if (!full) setTimeout(() => { try { const el = OUT49.id && $(`#unit .book[data-id="${OUT49.id}"]`); if (el) frameBook49(el); } catch (e) {} }, 300);
}
(function () {
  const d = $('#drawer'); if (!d || $('#grab53')) return;
  d.insertAdjacentHTML('afterbegin', `<button type="button" id="grab53" class="grab53" aria-expanded="false" title="${esc(T28('Agrandir la fiche'))}"><i></i></button>`);
  const g = $('#grab53'); let y0 = null, moved = false;
  g.addEventListener('click', () => { if (moved) { moved = false; return; } setFull53(!H53.classList.contains('full53')); });
  g.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; moved = false; }, {passive: true});
  g.addEventListener('touchend', e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null;
    if (dy < -24) { moved = true; setFull53(true); } else if (dy > 24) { moved = true; setFull53(false); } }, {passive: true});
})();
/* rotation de l'iPhone pendant que la fiche est ouverte */
addEventListener('resize', () => { if (!$('#drawer').classList.contains('on') || !OUT49.id) return;
  const was = H53.classList.contains('c53'); syncCompact53();
  if (was !== H53.classList.contains('c53')) { const el = $(`#unit .book[data-id="${OUT49.id}"]`); if (el) setTimeout(() => frameBook49(el), 60); } });
/* cadrage dans le bandeau : la pièce a exactement la taille du bandeau, on ajuste seulement le zoom pour que le livre (sorti, donc un peu soulevé) y tienne en entier */
{ const o = frameBook49; frameBook49 = function (el) {
    if (!H53.classList.contains('c53') || H53.classList.contains('full53')) return o.apply(this, arguments);
    fitStrip53(); applyView();   // la pièce vient peut-être d'apparaître (fiche ouverte depuis la Liste, le Catalogue…)
    const v = VP.getBoundingClientRect(), vw = v.width, vh = v.height; if (vw < 120 || vh < 90) return;
    const b = stageBox([el]), bh = b.y1 - b.y0, cx = (b.x0 + b.x1) / 2, half = Math.max(bh * .9, (b.x1 - b.x0) * 5);
    const box = {x0: cx - half, x1: cx + half, y0: b.y0 - bh * .22, y1: b.y1 + bh * .1};
    VIEW.z = clamp(Math.min(.94 * vw / ((box.x1 - box.x0) * VIEW.k), .92 * vh / ((box.y1 - box.y0) * VIEW.k)), Math.min(zMin(), 1), IS_TOUCH ? 3.5 : 6);
    for (let k = 0; k < 2; k++) {   // 2e passe : VIEW.k suit la nouvelle taille de la pièce
      const sc = VIEW.k * VIEW.z, R = VIEW.R;
      VIEW.px = -((box.x0 + box.x1) / 2 - 768 * R) * sc; VIEW.py = -((box.y0 + box.y1) / 2 - 512 * R) * sc; applyView();
    }
    // garde-fou : livre encore coupé -> on dézoome un peu
    for (let k = 0, r = el.getBoundingClientRect(); k < 6 && (r.top < v.top || r.bottom > v.bottom) && VIEW.z > Math.min(zMin(), 1) + 1e-6; k++, r = el.getBoundingClientRect()) {
      VIEW.z = Math.max(Math.min(zMin(), 1), VIEW.z / 1.25); const sc = VIEW.k * VIEW.z, R = VIEW.R;
      VIEW.px = -((box.x0 + box.x1) / 2 - 768 * R) * sc; VIEW.py = -((box.y0 + box.y1) / 2 - 512 * R) * sc; applyView(); }
  }; }
