/* =====================================================================
   LibraID V4.35 – IPHONE : PLUS DE REDÉMARRAGE EN CHANGEANT DE MEUBLE, EN ZOOMANT OU EN TOURNANT L'ÉCRAN
   Mesuré sur un iPhone simulé (meuble de 500 livres avec photos) : 49 Mpx de surfaces graphiques, dont 22 pour le seul fond
   de la pièce, et 97 à 121 Mo de photos de tranches décodées en 720 px de haut pour être affichées sur 140 px.
   Safari ferme une page qui prend trop de mémoire, puis la recharge : c'est le redémarrage constaté.
   1. Mur et voile de nuit à la taille de leur image, agrandis par la carte graphique : wall356 (js/111_v356.js).
   2. Tranches en format intermédiaire (MID435, 360 px, gardé sur l'appareil avec les vignettes THUMB98) tant que le zoom ne demande pas plus ; la photo entière
      est chargée pour les seuls livres proches de l'écran, et déchargée quand on dézoome : res435.
   3. Étagères entières hors du champ masquées (cull412, js/127_v412.js).
   4. Rotation : un seul dessin par image, et le meuble est recadré si la vue n'avait pas été déplacée : resize435.
   5. Si l'appli redémarre quand même (marque run435, CRASH435 dans js/01_base.js) : c'est noté dans le journal des erreurs,
      l'ouverture est immédiate et la pièce est plafonnée à CAP435 sur cet appareil : cap435 (renderRoom, js/02_piece.js).
   ===================================================================== */
'use strict';

const RES435 = {hi: new Set(), low: new Set(), cs: '', q: [], busy: 0, t: 0, up: 0}, NEED435 = 230, CAP435 = 2.2;
/* format intermédiaire des tranches : 360 px de haut pour 230 px d'écran au plus (toujours ≥ 1,5 fois ce que l'écran affiche, Retina compris) ;
   au-delà, la photo entière. Les vignettes de 200 px restent réservées à la vue d'ensemble. */
const MID435 = {h: 360, tag: ':m', map: new Map()};
const eco435 = () => document.documentElement.classList.contains('eco52');
function cap435() { try { return eco435() && localStorage.getItem('scanly_cap435') ? CAP435 : 6; } catch (e) { return 6; } }

/* Ouverture : les vignettes gardées sur l'appareil sont relues avant le premier dessin (0,6 s au plus) */
function thumbsFirst435() { return eco435() && books.length ? Promise.race([loadThumbs98(), new Promise(r => setTimeout(r, 600))]) : null; }
/* appelée au début de chaque dessin de la pièce (js/64_v298.js) ; all = vue d'ensemble */
function begin435(all) {
  drop437(); THUMB98.one = !all && eco435(); RES435.low = new Set();
  if (RES435.cs !== curCase) { RES435.cs = curCase; RES435.hi.clear(); }
  if (THUMB98.one && !THUMB98.loaded) loadThumbs98().then(() => { if (curCase !== ALL) res435(); });
}

/* ---------- Finesse des tranches selon le zoom ---------- */
const need435 = r => !r.far && Math.max(r.y1 - r.y0, r.el.classList.contains('plat466') ? r.x1 - r.x0 : 0) * VIEW.k * VIEW.z * (window.devicePixelRatio || 1) > NEED435;
function res435() {
  if (!eco435() || curCase === ALL || !CAM.photo || !THUMB98.ready) return;
  let by = null; const book = id => (by || (by = new Map(books.map(b => [b.id, b])))).get(id);
  RES435.q = [];
  for (const r of CULL412.L) {
    if (r.fr === undefined) { r.fr = r.el.querySelector('.fr.ph'); r.id = r.el.dataset.id; r.full = !RES435.low.has(r.id); }
    if (!r.fr) continue; const want = need435(r);
    if (want) RES435.hi.add(r.id); else RES435.hi.delete(r.id);
    if (want === r.full) continue;
    const b = book(r.id); if (!b || !hasImg360(b, 'spineImg')) continue;
    if (want) { RES435.q.push([r, THUMB98.full(b), true]); continue; }
    const k = tkey98(b) + MID435.tag, u = MID435.map.get(k);
    if (!u) queueThumb98(b, k); else if (r.far) set435(r, u, false); else RES435.q.push([r, u, false]);
  }
  while (RES435.busy < 3 && RES435.q.length) work435();
}
function set435(r, u, full) { r.fr.style.backgroundImage = `url("${u}"),none`; r.full = full; }
/* image décodée AVANT de remplacer l'autre : rien ne clignote */
async function work435() {
  RES435.busy++;
  try { while (RES435.q.length) { const [r, u, full] = RES435.q.shift(), im = new Image(); im.decoding = 'async'; im.src = u;
      try { await im.decode(); } catch (e) { continue; }
      if (r.el.isConnected && need435(r) === full) { set435(r, u, full); if (full) RES435.up++; } } }
  finally { RES435.busy--; }
}

/* ---------- Après chaque geste (applyView) ---------- */
const REST435 = {z: 0, px: 0, py: 0, w: 0, h: 0, raf: 0};
function calm435(mode, Vw, Vh) {
  move437(); Object.assign(SIZE442, {w: Vw, h: Vh, k: VIEW.k}); if (SIZE442.wide === null) SIZE442.wide = Vw > Vh;
  if (mode === 'reset') Object.assign(REST435, {z: VIEW.z, px: VIEW.px, py: VIEW.py, w: Vw, h: Vh});
  clearTimeout(RES435.t); RES435.t = setTimeout(idle435, 160);
}
function idle435() { if (PAN412.raf || Date.now() - PAN412.last < 150) { RES435.t = setTimeout(idle435, 160); return; }
  if (VP.clientWidth && curCase !== ALL) cull412(VIEW.k * VIEW.z, VP.clientWidth, VP.clientHeight, true); // d'abord écarter les livres loin de l'écran : leurs photos entières ne sont pas chargées
  res435(); run435(); sharp437(); }
/* V4.42 : la pièce est redessinée dès que SA taille change (ResizeObserver), pas seulement sur l'événement « resize » : iOS l'envoie parfois
   avant d'avoir fini de tourner, et il se perd quand la pièce est cachée (autre onglet) ou réduite au bandeau de la fiche. Le meuble restait alors
   à l'échelle de l'ancien écran, tout petit. Écran tourné : on garde un vrai zoom, sinon le meuble est recadré comme à l'ouverture. */
const SIZE442 = {w: 0, h: 0, k: 0, wide: null, vw: 0, vh: 0}; // dernier dessin (w, h, k) ; dernière taille prise en compte par resize435 (wide, vw, vh)
const ficheOut442 = () => !!(OUT49.id || OUT49.saved); // fiche ouverte : c'est elle qui cadre la pièce (js/18_v250.js, js/21_v253.js)
function resize435() { if (REST435.raf) return;
  REST435.raf = requestAnimationFrame(() => { REST435.raf = 0; const w = VP.clientWidth, h = VP.clientHeight; if (!w || !h) return;
    const S = SIZE442; S.vw = w; S.vh = h; if (ficheOut442()) return applyView();
    const k0 = S.k, turned = S.wide !== null && S.wide !== w > h, {z, px, py} = VIEW;
    const still = z === REST435.z && px === REST435.px && py === REST435.py; S.wide = w > h;
    if (still ? Math.abs(w - REST435.w) > 40 || Math.abs(h - REST435.h) > 40 : turned) {
      applyView('reset'); if (still || z <= VIEW.z * 1.05) return;
      VIEW.z = z; VIEW.px = px; VIEW.py = py; }
    const f = k0 ? Math.min(w / (1536 * .82), h / 1000) / k0 : 1; VIEW.px *= f; VIEW.py *= f; // même endroit de la pièce au centre
    applyView(); }); }
if (window.ResizeObserver) new ResizeObserver(() => { const w = VP.clientWidth, h = VP.clientHeight; if (w && h && (w !== SIZE442.vw || h !== SIZE442.vh)) resize435(); }).observe(VP);

/* ---------- Redémarrage subi : repéré, noté, allégé ---------- */
const RUN435 = {t: 0};
function run435() {
  const on = eco435() && curCase !== ALL && document.visibilityState !== 'hidden' && $('#v-lib').classList.contains('on') && books.length > 0, now = Date.now();
  try { if (!on) { if (RUN435.t) { RUN435.t = 0; localStorage.removeItem('scanly_run435'); } }
    else if (now - RUN435.t > 3000) { RUN435.t = now; localStorage.setItem('scanly_run435', String(now)); } } catch (e) {}
}
document.addEventListener('visibilitychange', () => run435());
addEventListener('pagehide', () => { RUN435.t = 0; try { localStorage.removeItem('scanly_run435'); } catch (e) {} });
if (CRASH435) { LOG361.add('redémarrage', 'La page a été fermée par le navigateur dans la pièce 3D : affichage allégé', 'écran ' + innerWidth + '×' + innerHeight);
  setTimeout(() => tip326('L’application avait redémarré : la pièce 3D est maintenant plus légère sur cet appareil.', 6000), 1500); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('look', {k435: true, v: ['4.35', '4.42'], t: 'iPhone : une pièce 3D plus légère', s: 'Changer de meuble, zoomer, tourner l’écran',
  kw: 'iphone ipad redemarrage redemarre lent lenteur memoire paysage portrait rotation tourner ecran zoom flou tranche photo meuble',
  steps: [
    {x: 'Les tranches s’affichent d’abord en petit format. Zoomez : les photos des livres à l’écran deviennent nettes en un instant.',
      prep: async () => { if (typeof setView === 'function') setView('lib'); await new Promise(r => setTimeout(r, 250)); }, room: true, sel: ['#viewport']},
    {x: 'Tournez l’iPhone : le meuble se recadre tout seul pour remplir l’écran. Si vous aviez zoomé, votre zoom est gardé.', sel: ['#viewport']},
    {x: 'Si l’application redémarre malgré tout, elle rouvre le même meuble et allège la pièce sur cet appareil. Pour revenir à l’affichage complet, choisissez de nouveau un réglage dans Paramètres › Apparence et langue › Affichage de la pièce 3D.'}]});
