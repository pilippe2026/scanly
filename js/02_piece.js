/* SCANIBOOK – 02_piece.js : Rendu, univers, caméra, meubles, livres 3D, pièce, sélection, glisser-déposer, rangement, exports, catalogue, séries, tableau de bord.
   Les fichiers js/ sont chargés dans l'ordre par index.html et partagent les mêmes variables globales. */
'use strict';
/* =====================================================================
   RENDU GÉNÉRAL
   ===================================================================== */
function renderAll() {
  reviewCache18=new Map(); ensureTypes20();
  const own = books.filter(b => !b.wish && !b.lib338).length, w = books.filter(b => b.wish).length, u = books.filter(b => b.unknown).length;
  $('#hcount').textContent = own + ' ouvrage' + (own > 1 ? 's' : '') + (u ? ` · ${u} à identifier` : '') + (w ? ` · ${w} souhait${w > 1 ? 's' : ''}` : '');
  renderToolbar(); renderRoom(); renderCat(); renderList(); renderSeries(); renderDash();renderReviewQueue18();renderWishlist18(); updUndoBtns();
}
function opt(arr, all, cur) { return `<option value="">${all}</option>` + arr.map(v => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(v)}</option>`).join(''); }
function renderToolbar() {
  renderCompactFilters19();
  const types = TYPES.filter(t => books.some(b => b.type === t));
  $('#chips').innerHTML = `<button class="chip ${F.type ? '' : 'on'}" data-t="">Tout</button>` + types.map(t => `<button class="chip ${F.type === t ? 'on' : ''}" data-t="${t}">${t}<span class="n">${books.filter(b => b.type === t && !b.wish).length}</span></button>`).join('');
  $('#fAuthor').innerHTML = opt([...new Set(books.flatMap(b => (b.author || '').split(',').map(a => a.trim()).filter(Boolean)))].sort((a, b) => a.localeCompare(b, 'fr')), 'Tous auteurs', F.author);
  $('#fGenre').innerHTML = opt([...new Set(books.map(b => b.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')), 'Tous genres', F.genre);
}

/* =====================================================================
   UNIVERS (général + par meuble)
   ===================================================================== */
function activeTheme() { const c = curCase !== ALL ? cases.find(x => x.id === curCase) : null; return c && THEMES[c.theme] ? c.theme : theme; }
function renderThemeBar() {
  const kc = curCase !== ALL ? cases.find(c => c.id === curCase) : null;
  // V2.68 : sur un meuble, l'univers choisi est enregistré pour CE meuble, tout de suite (plus besoin de l'épingle)
  const tip = kc ? `Ambiance du meuble « ${kc.name} » (enregistrée dès que vous la choisissez)` : 'Univers général (meubles sans ambiance propre)';
  // V3.15 : univers rangés par catégorie, avec vignette (chargée seulement quand le menu s'ouvre : loading="lazy")
  // V3.16 : sur iPhone le menu devient un panneau (titre, ✕, raccourcis de catégorie, grille de vignettes) qui tient entre le haut de la pièce et la barre d'onglets
  const G = themeGroups();
  $('#themeBar').innerHTML = `<div class="ddw down right"><button class="ddt" data-dd title="${esc(tip)}">${I(rt)}<span class="k326">${T28('Ambiance :')}</span><span class="lb">${THEMES[rt].short || THEMES[rt].name}</span><span class="car">▾</span></button><div class="dd th315">` +
    `<div class="top316"><div class="hd316"><b>Choisir un univers</b><button class="x316" data-x316 aria-label="Fermer" title="Fermer">✕</button></div><div class="ch316">` + G.map(g => `<button data-jump316="${g.k}">${esc(g.short || g.name)}</button>`).join('') + '</div></div>' +
    (kc && kc.theme ? `<button data-pin class="pin68" title="Ce meuble reprend l'univers général">↺ <span class="lb">Univers général</span></button>` : '') + G.map(g => `<span class="ddh315" data-g316="${g.k}">${esc(g.name)}</span><div class="ddg315">` + g.keys.map(k => { const t = THEMES[k];
      return `<button data-theme="${k}" class="${k === rt ? 'on' : ''}" title="${esc(t.tip || 'Univers ' + t.name)}"><img class="tv315" src="${t.thumb}" width="240" height="160" alt="" loading="lazy" decoding="async"><span class="lb">${t.name}</span></button>`; }).join('') + '</div>').join('') +
    '</div></div>';
}
function applyTheme() {
  const T = THEMES[rt], lib = $('#v-lib');
  Object.keys(THEMES).forEach(k => lib.classList.toggle('th-' + k, k === rt));
  lib.style.setProperty('--roomImg', `url(${T.img})`);
  let fx = '';
  if (rt === 'magie') {
    const C = [[150, 120, 260], [260, 70, 200], [1250, 90, 240], [1360, 150, 180], [620, 40, 320], [930, 55, 300], [1080, 30, 280], [430, 30, 330]];
    fx = C.map(([x, y, z], i) => `<div class="fcandle" style="left:${x}px;top:${y}px;transform:translateZ(${z}px);animation-delay:${-i * .7}s;animation-duration:${4 + i % 3}s"><i class="candle"></i><i class="flame" style="animation-delay:${i * .05}s"></i></div>`).join('');
    // V3.15 bibliothèque enchantée : quelques livres ouverts flottent autour du meuble (même animation que les bougies, coupée en mode économie)
    const B = [[190, 330, 220, -14], [1290, 300, 200, 12], [560, 20, 260, 6], [1010, 15, 240, -8], [250, 560, 160, 10]];
    fx += B.map(([x, y, z, r], i) => `<div class="fcandle fbook315" style="left:${x}px;top:${y}px;transform:translateZ(${z}px);animation-delay:${-i * 1.1}s;animation-duration:${5 + i % 3}s"><i style="transform:rotate(${r}deg)"></i></div>`).join('');
  } else if (rt === 'futur') {
    fx = Array.from({length: 18}, (_, i) => `<i class="spark" style="left:${300 + (hash('s' + i) % 940)}px;top:${640 + (hash('t' + i) % 120)}px;transform:translateZ(${60 + hash('z' + i) % 220}px);animation-duration:${6 + i % 5}s;animation-delay:${-(i * 0.9)}s"></i>`).join('');
  } else if (rt === 'bnf') {
    fx = Array.from({length: 16}, (_, i) => `<i class="mote" style="left:${240 + (hash('m' + i) % 420)}px;top:${120 + (hash('n' + i) % 380)}px;transform:translateZ(${80 + hash('o' + i) % 200}px);animation-duration:${9 + i % 6}s;animation-delay:${-(i * 1.3)}s"></i>`).join('');
  }
  $('#fx').innerHTML = fx;
}
/* V3.16 : l'image d'un univers est décodée AVANT de changer de décor (plus de saccade ni de fond vide pendant le chargement) */
const BG316 = new Map();
function preload316(src) { if (BG316.has(src)) return BG316.get(src);
  const p = new Promise(r => { const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode() : Promise.resolve()).then(r, r); im.onerror = r; im.src = src; setTimeout(r, 2500); });
  BG316.set(src, p); return p; }
$('#themeBar').onclick = async e => {
  const kc = curCase !== ALL ? cases.find(c => c.id === curCase) : null;
  const j = e.target.closest('[data-jump316]');
  if (j) { const d = j.closest('.dd'), h = d.querySelector(`[data-g316="${j.dataset.jump316}"]`), top = d.querySelector('.top316');
    if (h) d.scrollTo({top: h.offsetTop - (top ? top.offsetHeight : 0) - 4, behavior: 'smooth'}); return; }
  if (e.target.closest('[data-x316]')) { $$('.ddw.open').forEach(w => w.classList.remove('open')); sync316(); return; }
  if (e.target.closest('[data-pin]') && kc) { kc.theme = null; await DB.put('cases', kc);
    toast(`« ${kc.name} » reprend l'univers général`); return renderRoom(); }
  const b = e.target.closest('[data-theme]'); if (!b) return; const k = b.dataset.theme;
  if (kc) { // V2.68 : enregistrement automatique sur le meuble affiché (synchronisé avec les meubles)
    if (kc.theme !== k) { kc.theme = k; await DB.put('cases', kc); }
    toast(`Ambiance « ${THEMES[k].name} » enregistrée pour « ${kc.name} »`);
  } else { theme = k; localStorage.setItem('scanly_theme', theme); toast(`Univers général : « ${THEMES[k].name} »`); }
  const nk = activeTheme(), prev = rt; await preload316(THEMES[nk].img);
  // V3.16 : même emplacement du meuble dans la pièce = on change seulement le décor, sans reconstruire les centaines de livres
  const U0 = THEMES[prev] && THEMES[prev].unit, U1 = THEMES[nk].unit;
  if (nk !== prev && U0 && U0.x === U1.x && U0.y === U1.y && U0.w === U1.w && U0.h === U1.h) { rt = nk; applyTheme(); renderThemeBar(); }
  else renderRoom(true);
};

/* =====================================================================
   CAMÉRA, ZOOM ET DÉPLACEMENT DANS LA PIÈCE
   ===================================================================== */
const U = {D: 118, T: 16};
const VIEW = {z: 1, px: 0, py: 0, R: 1, k: 1, key: ''};
function zMin() { const vp = $('#viewport'); return Math.min(1, vp.clientWidth / (1536 * VIEW.R * VIEW.k), vp.clientHeight / (1024 * VIEW.R * VIEW.k)); }
function applyView(mode) {
  const vp = $('#viewport'), Vw = vp.clientWidth, Vh = vp.clientHeight; if (!Vw || !Vh) return;
  const R = VIEW.R, T = THEMES[rt].unit; VIEW.k = Math.min(Vw / (1536 * 0.82), Vh / 1000);
  const z435 = curCase !== ALL && VIEW.boost98 > 1.01 ? VIEW.boost98 : 1; // V4.35 : pièce allégée après un redémarrage (livres réduits) : même taille à l'écran
  if (mode === 'reset') { VIEW.z = z435; const sc = VIEW.k * z435;
    const ux = parseFloat($('#unit').style.left), L = isFinite(ux) ? ux : T.x * R; // V3.14 : meuble centré (plus étroit que le mur)
    const uw = parseFloat($('#unit').style.width) || 0;
    if (R > 1.02) { VIEW.px = uw * sc < Vw - 140 ? -(L + uw / 2 - 768 * R) * sc : 70 - Vw / 2 - (L - 768 * R) * sc; VIEW.py = 30 - Vh / 2 - (T.y * R - 512 * R) * sc; } else { VIEW.px = 0; VIEW.py = 0; } }
  if (mode === 'reset') frame325(Vw, Vh);
  if (mode === 'all') { VIEW.z = zMin(); VIEW.px = 0; VIEW.py = 0; }
  VIEW.z = clamp(VIEW.z, Math.min(zMin(), 1), ZMAX81);
  const sc = VIEW.k * VIEW.z, Sw = 1536 * R * sc, Sh = 1024 * R * sc, mx = Math.max(0, (Sw - Vw) / 2), my = Math.max(0, (Sh - Vh) / 2);
  VIEW.px = clamp(VIEW.px, -mx, mx); VIEW.py = clamp(VIEW.py, -my, my);
  if (typeof cull412 === 'function') cull412(sc, Vw, Vh); // V4.12 : livres loin de l'écran masqués
  const st = $('#stage'); st.style.width = 1536 * R + 'px'; st.style.height = 1024 * R + 'px';
  st.style.transform = `translate(-50%,-50%) translate(${VIEW.px.toFixed(1)}px,${VIEW.py.toFixed(1)}px) scale(${sc.toFixed(4)})`;
  const ox = 768 * R - VIEW.px / sc, oy = 512 * R - VIEW.py / sc;
  st.style.perspectiveOrigin = `${ox.toFixed(0)}px ${(oy - 60 / sc).toFixed(0)}px`; $('#scene').style.transformOrigin = `${ox.toFixed(0)}px ${oy.toFixed(0)}px`;
  if (typeof wall356 === 'function') wall356(ox, oy - 60 / sc); // V3.58 : mur reculé (Safari)
  if (typeof calm435 === 'function') calm435(mode, Vw, Vh); // V4.35 : photos de tranches adaptées au zoom, une fois le geste terminé
  const zl = $('#zoomLbl'), zt = Math.round(VIEW.z / z435 * 100) + '%'; if (zl.textContent !== zt) zl.textContent = zt; // V4.12 : réécrit à chaque mouvement, il obligeait à recalculer toute la page
}
/* V3.29 : cadrage automatique sur téléphone et tablette en portrait (écran ≤ 900 px de large) : le meuble remplit la place
   libre entre les boutons du haut (meuble / univers) et la barre du bas, au lieu d'un tiers de l'écran. Zoom jamais réduit, au plus ×2,5. */
function frame325(Vw, Vh) {
  if (Vw > 900) return frameWide355(Vw, Vh); // V3.55 : Mac / PC / iPad à l'horizontale
  if (Vh < Vw * .9) return; const u = $('#unit'); if (!u) return;
  const R = VIEW.R, uw = parseFloat(u.style.width) || 0, uh = parseFloat(u.style.height) || 0, ux = parseFloat(u.style.left), uy = parseFloat(u.style.top); if (!uw || !uh || !isFinite(ux) || !isFinite(uy)) return;
  const top = 74, bot = 80, k = VIEW.k, z = clamp(Math.min(Vw * .94 / (uw * k), (Vh - top - bot) * .96 / (uh * k)), 1, 2.5); if (z <= 1.02) return;
  const sc = k * z; VIEW.z = z; VIEW.px = -((ux + uw / 2) - 768 * R) * sc; VIEW.py = -((uy + uh / 2) - 512 * R) * sc + (top - bot) / 2;
}
/* V3.55 « Grand écran » : sur Mac / PC (fenêtre > 900 px de large), le meuble remplit l'espace libre entre les boutons
   du haut (Meuble / Ambiance) et la barre du bas, au lieu d'environ un quart de la largeur. Quand c'est possible sans
   couper le meuble, le zoom va jusqu'à ce que le fond de l'univers couvre toute la fenêtre (plus de bandes sur les côtés).
   Au plus ×2,2 ; un meuble trop grand pour l'écran est réduit pour tenir en entier (pas la vue d'ensemble). */
function frameWide355(Vw, Vh) {
  const u = $('#unit'), vp = $('#viewport'); if (!u || !vp) return;
  const R = VIEW.R, uw = parseFloat(u.style.width) || 0, uh = parseFloat(u.style.height) || 0, ux = parseFloat(u.style.left), uy = parseFloat(u.style.top); if (!uw || !uh || !isFinite(ux) || !isFinite(uy)) return;
  const V = vp.getBoundingClientRect(), hb = s => { const e = $(s); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return r.height ? r : null; };
  let top = 16, bot = 16; const B = []; // barres posées sur la pièce, en coordonnées de la fenêtre de la pièce
  const bar = (r, t) => B.push({l: r.left - V.left - 8, r: r.right - V.left + 8, t: t - V.top - 8, b: r.bottom - V.top + 8});
  ['#caseBar', '#themeBar'].forEach(s => { const r = hb(s); if (r && r.top < V.top + Vh / 3) { top = Math.max(top, r.bottom - V.top + 8); bar(r, r.top); } });
  ['#camBar', '#selBar'].forEach(s => { const r = hb(s); if (!r) return; let t = r.top; // barre de sélection : ses boutons de mode dépassent au-dessus
    $(s).querySelectorAll('*').forEach(c => { const q = c.getBoundingClientRect(); if (q.height && q.top < t) t = q.top; });
    if (t > V.top + Vh / 2) { bot = Math.max(bot, V.bottom - t + 8); bar(r, t); } });
  top = Math.min(top, Vh * .2); bot = Math.min(bot, Vh * .3);
  const k = VIEW.k, fitW = Vw * .9 / (uw * k), fitH = (Vh - top - bot) * .96 / (uh * k), fit = Math.min(fitW, fitH);
  const cov = Math.max(Vw / (1536 * R * k), Vh / (1024 * R * k));
  // meuble plus grand que l'écran (beaucoup de livres par étagère) : on le montre en entier (sauf la vue d'ensemble)
  let z = fit >= 1 ? clamp(fit, 1, 2.2) : curCase !== ALL ? Math.max(fit, zMin()) : 1;
  if (z >= 1 && z < cov && cov <= Math.min(Vw / (uw * k), (Vh - top - bot) / (uh * k))) z = cov;
  // position voulue, puis bornée comme dans applyView (une pièce plus petite que la fenêtre ne se déplace pas) :
  // on réduit encore un peu si le meuble passerait alors sous une barre
  const pos = z => { const sc = k * z, mx = Math.max(0, (1536 * R * sc - Vw) / 2), my = Math.max(0, (1024 * R * sc - Vh) / 2);
    const px = clamp(-((ux + uw / 2) - 768 * R) * sc, -mx, mx), py = clamp(-((uy + uh / 2) - 512 * R) * sc + (top - bot) / 2, -my, my);
    const l = Vw / 2 + px + (ux - 768 * R) * sc, t = Vh / 2 + py + (uy - 512 * R) * sc;
    const r = l + uw * sc, b = t + uh * sc; // dans la fenêtre et sous aucune barre (les barres sont dans les coins ou au centre)
    return {px, py, ok: l >= -1 && r <= Vw + 1 && t >= -1 && b <= Vh + 1 && !B.some(q => q.l < r && q.r > l && q.t < b && q.b > t)}; };
  const lo = curCase !== ALL ? zMin() : 1; for (let i = 0; i < 40 && z * .97 >= lo && !pos(z).ok; i++) z *= .97;
  if (Math.abs(z - 1) <= .02 || (z < 1 && !pos(z).ok)) return; // réduire sans tout montrer n'apporte rien : cadrage d'origine
  const P = pos(z); VIEW.z = z; VIEW.px = P.px; VIEW.py = P.py;
}
function fitStage() { applyView(); }
function applyCam() {
  const a356 = typeof camBase356 === 'function' ? camBase356() : 7, base = {left: a356, front: 0, right: -a356}[CAM.view] || 0, // V3.57 : angle plus fort devant un meuble à niches
    f = 1 / Math.sqrt(VIEW.R);
  const ry = base * f + (CAM.move ? CAM.mx * 2 * f : 0), rx = CAM.move ? -CAM.my * 1.5 * f : 0, z = CAM.view === 'front' ? 0 : -40;
  if (typeof cam437 === 'function') cam437(); // V4.37 : la copie nette de la vue d'ensemble suit l'angle
  $('#scene').style.transform = `translateZ(${z}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  $('#v-lib').classList.toggle('dusk', CAM.dusk);
  if (typeof wall356 === 'function') wall356(); // V3.58
  $('#unit').style.setProperty('--ledOn', CAM.dusk ? 1 : (rt === 'salon' ? .35 : rt === 'bnf' ? .45 : .7));
  $$('#camBar [data-cam]').forEach(b => { const c = b.dataset.cam; b.classList.toggle('on', c === CAM.view || (c === 'move' && CAM.move) || (c === 'dusk' && CAM.dusk) || (c === 'ghost' && CAM.ghost) || (c === 'photo' && CAM.photo) || (c === 'select' && CAM.sel)); });
}
$('#camBar').onclick = e => {
  const a = e.target.closest('[data-act]'); if (a) return ({undo, redo, origin: restoreOrigin, sort: openSortMenu, imports: openImports, shot: exportImageFile})[a.dataset.act]();
  const zb = e.target.closest('[data-z]'); if (zb) { const d = +zb.dataset.z; if (!d) applyView(VIEW.z <= zMin() + .01 ? 'reset' : 'all'); else zoomAt(d > 0 ? 1.25 : 0.8); return; }
  const b = e.target.closest('[data-cam]'); if (!b) return; const c = b.dataset.cam;
  const tg = (k, ls) => { CAM[k] = !CAM[k]; localStorage.setItem(ls, CAM[k] ? '1' : '0'); };
  if (c === 'move') { tg('move', 'scanly_move'); CAM.mx = CAM.my = 0; }
  else if (c === 'dusk') tg('dusk', 'scanly_dusk');
  else if (c === 'ghost') { tg('ghost', 'scanly_ghost'); toast(CAM.ghost ? 'Liste de souhaits affichée sur les étagères' : 'Liste de souhaits masquée'); return renderRoom(); }
  else if (c === 'select') { CAM.sel = !CAM.sel; toast(CAM.sel ? 'Mode sélection : cliquez sur des livres ou sur « Étagère n » pour tout cocher, puis Déplacer ou Supprimer' : 'Mode sélection désactivé', 5000); return renderRoom(); }
  else if (c === 'photo') { tg('photo', 'scanly_photo'); toast(CAM.photo ? 'Tranches réelles (photos) affichées' : 'Tranches dessinées (titre + couleur)'); return renderRoom(); }
  else { CAM.view = c; localStorage.setItem('scanly_cam', c); }
  $('#scene').style.transition = 'transform .7s cubic-bezier(.2,.7,.2,1)'; applyCam();
};
function zoomAt(f, cx = 0, cy = 0) { const old = VIEW.k * VIEW.z; VIEW.z = clamp(VIEW.z * f, Math.min(zMin(), 1), ZMAX81); const nsc = VIEW.k * VIEW.z;
  VIEW.px = cx - (cx - VIEW.px) * nsc / old; VIEW.py = cy - (cy - VIEW.py) * nsc / old; applyView(); }
const VP = $('#viewport');
/* V2.1 : zoom sur un livre ou une étagère (double-clic) */
function centerOn(el) { const r = el.getBoundingClientRect(), v = VP.getBoundingClientRect(); VIEW.px += (v.left + v.width / 2) - (r.left + r.width / 2); VIEW.py += (v.top + v.height / 2) - (r.top + r.height / 2); applyView(); }
function unionRect(els) { const R = els.map(e => (e.querySelector('.fr') || e).getBoundingClientRect()); return {left: Math.min(...R.map(r => r.left)), top: Math.min(...R.map(r => r.top)), right: Math.max(...R.map(r => r.right)), bottom: Math.max(...R.map(r => r.bottom)),
  get width() { return this.right - this.left; }, get height() { return this.bottom - this.top; }}; }
/* coordonnées « pièce » (indépendantes du zoom et des effets 3D) */
function stageBox(els) { const u = $('#unit'), ux = parseFloat(u.style.left) || 0, uy = parseFloat(u.style.top) || 0;
  const B = els.map(el => { const x = ux + parseFloat(el.style.left), y = uy + parseFloat(el.style.top); return [x, y, x + parseFloat(el.style.width), y + parseFloat(el.style.height)]; });
  return {x0: Math.min(...B.map(b => b[0])), y0: Math.min(...B.map(b => b[1])), x1: Math.max(...B.map(b => b[2])), y1: Math.max(...B.map(b => b[3]))}; }
function zoomToBox(b, fw, fh) {
  const v = VP.getBoundingClientRect(), w = b.x1 - b.x0, h = b.y1 - b.y0;
  VIEW.z = clamp(Math.min(fw * v.width / (w * VIEW.k), fh * v.height / (h * VIEW.k)), Math.min(zMin(), 1), ZMAX81);
  const sc = VIEW.k * VIEW.z, R = VIEW.R; VIEW.px = -((b.x0 + b.x1) / 2 - 768 * R) * sc; VIEW.py = -((b.y0 + b.y1) / 2 - 512 * R) * sc;
  if (CAM.view !== 'front') { CAM.view = 'front'; localStorage.setItem('scanly_cam', 'front'); applyCam(); }
  applyView(); }
function zoomBook(id) { const el = $(`#unit .book[data-id="${id}"]`); if (!el) return;
  const b = stageBox([el]), h = b.y1 - b.y0; zoomToBox({x0: b.x0 - h * .35, x1: b.x1 + h * .35, y0: b.y0 - h * .08, y1: b.y1 + h * .08}, .9, .82);
  el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 1800); toast(IS_TOUCH ? 'Zoom sur le livre – menu Vue › « Tout voir » pour revenir' : 'Zoom sur le livre – Échap ou « Tout voir » pour revenir', 2500); }
function zoomRow(y) { // étagère la plus proche du point cliqué
  const books = $$('#unit .book'); if (!books.length) return;
  const rows = {}; books.forEach(el => { const k = el.dataset.case + '|' + el.dataset.row; (rows[k] = rows[k] || []).push(el); });
  let best = null, bd = 1e9; Object.values(rows).forEach(L => { const R = L.map(e => e.getBoundingClientRect()), t = Math.min(...R.map(r => r.top)), bt = Math.max(...R.map(r => r.bottom)), d = y < t ? t - y : y > bt ? y - bt : 0; if (d < bd) { bd = d; best = L; } });
  if (!best) return; const b = stageBox(best), h = b.y1 - b.y0; zoomToBox({x0: b.x0 - 20, x1: b.x1 + 20, y0: b.y0 - h * .15, y1: b.y1 + h * .25}, .94, .85);
  toast(IS_TOUCH ? 'Zoom sur l\'étagère – menu Vue › « Tout voir » pour revenir' : 'Zoom sur l\'étagère – Échap ou « Tout voir » pour revenir', 2500); }
VP.addEventListener('dblclick', e => { if (e.target.closest('.shgrip,.plaque,.rowsel')) return; e.preventDefault();
  clearTimeout(window._bkClick); const bk = e.target.closest('.book'); if (bk) return zoomBook(bk.dataset.id); zoomRow(e.clientY); });
VP.addEventListener('wheel', e => { e.preventDefault(); const r = VP.getBoundingClientRect();
  if (e.shiftKey) { VIEW.px -= e.deltaY; applyView(); return; }
  zoomAt(Math.exp(-e.deltaY * .0015), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }, {passive: false});
let pan = null, pxRaf = 0;
VP.addEventListener('mousedown', e => { if ((e.button !== 0 && e.button !== 1) || (e.button === 0 && e.target.closest('.book,.plaque,.rowsel,.shgrip'))) return;
  pan = {x: e.clientX, y: e.clientY, px: VIEW.px, py: VIEW.py, moved: false}; e.preventDefault(); });
window.addEventListener('mousemove', e => {
  if (pan) { const dx = e.clientX - pan.x, dy = e.clientY - pan.y; if (Math.abs(dx) + Math.abs(dy) > 4) { pan.moved = true; VP.classList.add('panning'); } VIEW.px = pan.px + dx; VIEW.py = pan.py + dy; panSoon412(); return; }
  if (!CAM.move || drag || !e.target.closest || !e.target.closest('#viewport')) return; const r = VP.getBoundingClientRect();
  CAM.mx = ((e.clientX - r.left) / r.width - .5) * 2; CAM.my = ((e.clientY - r.top) / r.height - .5) * 2;
  if (!pxRaf) pxRaf = requestAnimationFrame(() => { pxRaf = 0; $('#scene').style.transition = 'transform .5s ease-out'; applyCam(); });
});
window.addEventListener('mouseup', () => { if (pan) { if (pan.moved) { justDragged = true; setTimeout(() => justDragged = false, 60); } pan = null; VP.classList.remove('panning'); } });
VP.addEventListener('mouseleave', () => { if (CAM.move && !drag) { CAM.mx = CAM.my = 0; applyCam(); } $('#tip').style.display = 'none'; });

/* =====================================================================
   MEUBLES
   ===================================================================== */
function caseGroups() {
  const vis = b => CAM.ghost || !b.wish;
  const g = cases.map(c => ({...c, bs: books.filter(b => vis(b) && caseOf(b) === c.id)}));
  const loose = books.filter(b => vis(b) && caseOf(b) === NONE && !b.lib338); // V3.38 : un emprunt en médiathèque n'est rangé nulle part
  if (loose.length) g.push({id: NONE, name: 'Non rangés', bs: loose, photos: []});
  return g;
}
/* V2.28: user-chosen unit names are never translated; system labels (Non rangés…) are. */
const nm28 = g => (g.id === NONE || g.id === 'demo') ? esc(g.name) : `<span data-no-i18n>${esc(g.name)}</span>`;
const rowsCount = g => Math.max(g.rows || 3, 1, ...g.bs.map(b => b.row || 1));
function renderCaseBar(groups) {
  const q = F.q.trim(), hitsOf = g => q ? g.bs.filter(b => matchQ(b, q) && passF(b)).length : 0, ownN = g => g.bs.filter(b => !b.wish).length;
  const allHits = groups.reduce((s, g) => s + hitsOf(g), 0), kc = cases.find(c => c.id === curCase);
  const curName = curCase === ALL ? 'Vue d\'ensemble' : (groups.find(g => g.id === curCase)?.name || 'Meubles'), curN = curCase === ALL ? books.filter(b => !b.wish).length : (groups.find(g => g.id === curCase) ? ownN(groups.find(g => g.id === curCase)) : 0);
  $('#caseBar').innerHTML = `<div class="ddw down left"><button class="ddt" data-dd title="Choisir un meuble, la vue d'ensemble, ajouter un meuble ou une étagère">${I('shelfI')} ${curCase === ALL || !groups.find(g => g.id === curCase) ? `<span class="nm333">${esc(curName)}</span>` : `<span class="k326">${T28('Meuble :')}</span> <span class="nm333">` + nm28(groups.find(g => g.id === curCase)) + '</span>'} <span class="n">${curN}</span>${allHits ? `<span class="hitn">${allHits}</span>` : ''}<span class="car">▾</span></button><div class="dd">` + (aiHits ? `<button data-case="__clearai" class="ai" title="Revenir à l'affichage normal">Sélection IA (${aiHits.size}) ✕</button><span class="sep"></span>` : '') +
    (groups.length > 1 ? `<button data-case="${ALL}" class="${curCase === ALL ? 'on' : ''}" title="Tous les meubles réunis en un seul, par zones">Vue d'ensemble<span class="n">${books.filter(b => !b.wish).length}</span>${allHits ? `<span class="hitn">${allHits}</span>` : ''}</button><span class="sep"></span>` : '') +
    groups.map(g => { const h = hitsOf(g); return `<button data-case="${g.id}" class="${g.id === curCase ? 'on' : ''}" title="Glissez un livre ici pour le déplacer dans ce meuble">${nm28(g)}<span class="n">${ownN(g)}</span>${h ? `<span class="hitn">${h}</span>` : ''}</button>`; }).join('') +
    `<button data-case="__add" title="Nouveau meuble">＋ Meuble</button>` +
    (kc ? `<span class="sep"></span><div class="rowb"><button data-rows="-1" title="Retirer la dernière étagère (si elle est vide)">−</button><span class="rn">${rowsCount({...kc, bs: books.filter(b => b.caseId === kc.id)})} étagères</span><button data-rows="1" title="Ajouter une étagère à ce meuble">＋ Étagère</button></div><button data-shelves21="1" title="Choisir une étagère : sélectionner, vider ou supprimer">Gérer / supprimer une étagère…</button><button data-sel21="1" title="Toucher des livres pour les déplacer ou les supprimer">☑ Sélectionner des livres</button><button data-w314="1" title="Largeur automatique (plus large étagère) ou réglée à la main">↔ Largeur du meuble <span class="n">${kc.w314 > 0 ? Math.max(1, Math.round(kc.w314 / 28)) + ' ' + T28('livres') : T28('auto')}</span></button>` : '') + '</div></div>';
}
$('#caseBar').onclick = async e => {
  const rb = e.target.closest('[data-rows]'); if (rb) return changeRows(+rb.dataset.rows);
  if (e.target.closest('[data-shelves21]')) return openShelves21();
  if (e.target.closest('[data-w314]')) { if (typeof openWidth314 === 'function') openWidth314(curCase); return; }
  if (e.target.closest('[data-sel21]')) { CAM.sel = true; renderRoom(); return toast('Touchez les livres à sélectionner, puis Supprimer ou Déplacer dans la barre du bas', 4500); }
  const b = e.target.closest('[data-case]'); if (!b) return;
  if (b.dataset.case === '__clearai') { aiHits = null; return renderRoom(); }
  if (b.dataset.case === '__add') { const n = prompt('Nom du nouveau meuble :', 'Bureau – Étagère'); if (!n) return; curCase = (await newCase(n)).id; }
  else curCase = b.dataset.case;
  localStorage.setItem('scanly_case', curCase); renderRoom(true);
};
async function changeRows(d) {
  const c = cases.find(x => x.id === curCase); if (!c) return;
  const used = Math.max(0, ...books.filter(b => b.caseId === c.id).map(b => b.row || 1)), cur = Math.max(c.rows || 3, used);
  if (d < 0 && cur <= used) return toast(`La dernière étagère contient des livres : déplace-les d'abord (ou ⇅ Ranger).`, 4000);
  c.rows = clamp(cur + d, 1, 15); await DB.put('cases', c); renderRoom(); toast(`${c.name} : ${c.rows} étagère${c.rows > 1 ? 's' : ''}`);
}

/* =====================================================================
   LIVRES 3D
   ===================================================================== */
/* V3.23 : livre numérique / audio = taille standard de son type (pas de dimensions papier ni de hasard) ;
   livres d'une même série = même hauteur (médiane des tomes du même format), cache SH323 vidé à chaque renderRoom. */
const STD323 = {BD: 182, Comics: 182, 'Beau livre': 182, Manga: 126};
const digital323 = b => !!b && (b.format323 === 'numerique' || b.format323 === 'audio');
function tallSmall323(b) { return {tall: b.height === 'grande' || ['BD', 'Beau livre', 'Comics'].includes(b.type), small: b.height === 'petite' || ['Manga'].includes(b.type) || /poche|folio|pocket|j'ai lu/i.test(b.publisher || '')}; }
function rawH323(b) {
  if (digital323(b)) return STD323[b.type] || 154;
  const {tall, small} = tallSmall323(b);
  /* V3.13 : dimensions saisies en cm = proportions réelles (≈ 7 unités par cm en hauteur) */
  return b.dimH ? Math.round(clamp(b.dimH * 7, 70, 260)) : b.hU || (tall ? 178 + hash(b.id) % 8 : small ? 126 + hash(b.id) % 8 : 150 + hash(b.id) % 22);
}
let SH323 = null;
const serKey323 = b => b && b.series ? (digital323(b) ? 'n|' : 'p|') + norm(b.series) : '';
function seriesH323(b) {
  const k = serKey323(b); if (!k) return 0;
  if (!SH323) { SH323 = new Map(); const g = new Map();
    for (const o of books) { const ko = !o.wish && serKey323(o); if (!ko) continue; if (!g.has(ko)) g.set(ko, []); g.get(ko).push(rawH323(o)); }
    for (const [key, a] of g) if (a.length > 1) { a.sort((x, y) => x - y); SH323.set(key, a[(a.length - 1) >> 1]); } }
  return SH323.get(k) || 0;
}
function bookDims(b) {
  const {tall} = tallSmall323(b), dig = digital323(b);
  const h = seriesH323(b) || rawH323(b);
  if (b.faceOut) return {w: Math.round(h * (!dig && b.dimL && b.dimH ? clamp(b.dimL / b.dimH, .4, 1.6) : .68)), h, d: 22};
  /* épaisseur exagérée ×2 comme les autres tranches pour rester lisible ; numérique : d'après les pages seulement */
  let w = dig ? (b.pages ? clamp(10 + b.pages / 13, 16, 54) : 27) : b.dimE ? Math.round(clamp(b.dimE * 14, 5, 90)) : b.wU || {fine: 20, moyenne: 29, epaisse: 42}[b.thickness] || (b.pages ? clamp(10 + b.pages / 13, 16, 54) : 27);
  if (!dig && !b.wU && !b.dimE && tall && !b.thickness && !b.pages) w = 18;
  return {w, h, d: Math.min(U.D - 10, Math.round(h * (tall ? .62 : .58)))};
}
function book3D(b, x, yBottom, s, dimmed) {
  const {w: w0, h: h0, d: d0} = bookDims(b), w = w0 * s, h = h0 * s, d = Math.min(64, d0 * Math.max(s, .8)), supportZ = U.D - 8, backZ = supportZ - d;
  const col = colOf(b), tc = txtCol(col), side = shade(col, .62), deco = hash(b.id) % 3, loan = isLoaned(b);
  const ph = CAM.photo && hasImg360(b, 'spineImg') && !b.faceOut && !b.wish ? spineURL(b) : '';
  const label = b.unknown ? '?' : (b.series && b.volume ? b.series : b.title);
  const cls = ['book', dimmed && 'dim', b.wish && 'ghost', loan && 'loaned', b.faceOut && 'face', b.unknown && 'unk', SEL.has(b.id) && 'sel'].filter(Boolean).join(' ');
  const front = b.faceOut
    ? `<i class="fr" style="transform:translateZ(${d}px);color:${tc};background:linear-gradient(135deg,${col},${shade(col, .7)})"><span class="ft" style="font-size:${Math.max(8, 12 * s)}px">${esc(dispTitle(b))}</span>${b.cover && !b.wish ? `<img src="${esc(b.cover)}" alt="" data-oe="rm">` : ''}</i>`
    : `<i class="fr${ph ? ' ph' : ''}" style="transform:translateZ(${d}px);color:${tc};background:${ph ? `url('${ph}') center/100% 100% no-repeat,${col}` : `linear-gradient(90deg,${shade(col, .85)},${col} 25%,${shade(col, 1.1)} 50%,${col} 75%,${shade(col, .8)})`}">
      ${!ph && deco ? '<span class="band b1"></span>' : ''}${!ph && deco === 2 ? '<span class="band b2"></span>' : ''}
      ${b.volume ? `<span class="vol" style="font-size:${Math.max(8, 11 * s)}px">${b.volume}</span>` : ''}
      <span class="st" style="max-height:${h - 60 * s}px;font-size:${Math.max(8, 12 * s)}px">${esc(label)}</span>
      <span class="sa" style="font-size:${Math.max(7, 9.5 * s)}px">${esc(lastName(b))}</span></i>`;
  const flat = document.documentElement.classList.contains('eco52'); // V2.74 : en mode économie, les faces cachées (dessus, côtés, contact) ne sont plus créées du tout
  if (flat) return `<div class="${cls}" data-id="${b.id}" data-case="${caseOf(b)}" data-row="${b.row || 1}" style="left:${x.toFixed(1)}px;top:${(yBottom - h).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--bookZ:${backZ.toFixed(2)}px">${front}${loan ? `<i class="rib" style="transform:translateZ(${d + 1}px)">${T28('PRÊTÉ')}</i>` : ''}${b.wish ? `<i class="rib wishr" style="transform:translateZ(${d + 1}px)">${T28('SOUHAIT')}</i>` : ''}${b.unknown && w > 14 ? `<i class="rib unkr" style="transform:translateZ(${d + 1}px)">?</i>` : ''}</div>`;
  return `<div class="${cls}" data-id="${b.id}" data-case="${caseOf(b)}" data-row="${b.row || 1}" style="left:${x.toFixed(1)}px;top:${(yBottom - h).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--bookZ:${backZ.toFixed(2)}px">${front}<i class="contact" style="top:${h}px;width:${w}px;height:${d}px;transform:rotateX(90deg)"></i>
    ${loan ? `<i class="rib" style="transform:translateZ(${d + 1}px)">${T28('PRÊTÉ')}</i>` : ''}${b.wish ? `<i class="rib wishr" style="transform:translateZ(${d + 1}px)">${T28('SOUHAIT')}</i>` : ''}${b.unknown && w > 14 ? `<i class="rib unkr" style="transform:translateZ(${d + 1}px)">?</i>` : ''}
    <i class="tp" style="width:${w}px;height:${d}px;transform:rotateX(90deg);background:linear-gradient(90deg,${shade(col, .55)} 0 9%,transparent 9% 91%,${shade(col, .55)} 91%),linear-gradient(0deg,rgba(0,0,0,.35),rgba(0,0,0,0) 70%),repeating-linear-gradient(90deg,#e6dcc6 0 1px,#cdbfa3 1px 2px)"></i>
    <i class="sl" style="left:0;width:${d}px;height:${h}px;background:linear-gradient(90deg,${shade(col, .45)},${side});transform:rotateY(-90deg)"></i>
    <i class="sr" style="left:${w}px;width:${d}px;height:${h}px;background:linear-gradient(90deg,${shade(col, .55)},${shade(col, .4)});transform:translateZ(${d}px) rotateY(90deg)"></i>
  </div>`;
}
function bookend3D(x, yBottom, s) {
  const w = 10 * s, h = 92 * s, d = 70 * s;
  const c = rt === 'futur' ? ['#9eeaff', '#2b394c', '#0c131d'] : rt === 'magie' ? ['#e2c27e', '#9c7a3c', '#6b4e22'] : rt === 'bnf' ? ['#eef0f3', '#b8bdc5', '#6b717a'] : ['#e8cc98', '#c9a46e', '#9c7a48'];
  return `<div class="bookend" style="left:${x}px;top:${yBottom - h}px;width:${w}px;height:${h}px">
    <i style="top:0;right:0;bottom:0;left:0;inset:0;transform:translateZ(${d}px);background:linear-gradient(90deg,${c[0]},${c[1]} 50%,${c[2]});border-radius:2px 6px 0 0;${rt === 'futur' ? 'box-shadow:0 0 10px rgba(80,200,255,.8)' : ''}"></i>
    <i style="left:0;top:0;width:${d}px;height:${h}px;transform-origin:left;transform:rotateY(-90deg);background:linear-gradient(90deg,${c[2]},${c[1]})"></i>
    <i style="left:0;top:0;width:${w}px;height:${d}px;transform-origin:top;transform:rotateX(90deg);background:${c[0]}"></i></div>`;
}
function stackFlat(x, yB, s, cols, topper) {
  let h = '', y = yB;
  cols.forEach((c, i) => { const w = (120 - i * 12) * s, t = (16 - i * 2) * s, d = 80 * s; y -= t;
    h += `<div class="bookend" style="left:${x + i * 5 * s}px;top:${y}px;width:${w}px;height:${t}px">
      <i style="top:0;right:0;bottom:0;left:0;inset:0;transform:translateZ(${d}px);background:linear-gradient(180deg,${shade(c, 1.15)},${c});border-radius:1px"></i>
      <i style="left:0;top:0;width:${w}px;height:${d}px;transform-origin:top;transform:rotateX(90deg);background:${shade(c, 1.2)}"></i>
      <i style="left:${w}px;top:0;width:${d}px;height:${t}px;transform-origin:left;transform:translateZ(${d}px) rotateY(90deg);background:repeating-linear-gradient(180deg,#f4ecdc 0 1px,#d8cbb0 1px 2px)"></i></div>`; });
  return h + topper(x + 40 * s, y, s);
}
function decor3D(kind, xEnd, yB, s) {
  const Z = z => `transform:translateZ(${z * s}px)`, ball = cls => (x, y, s2) => `<div class="decor" style="left:${x}px;top:${y - 32 * s2}px;width:${32 * s2}px;height:${32 * s2}px;transform:translateZ(${50 * s2}px)"><i class="${cls}" style="top:0;right:0;bottom:0;left:0;inset:0"></i></div>`;
  if (rt === 'futur') {
    if (kind === 0) { const w = 64 * s; return `<div class="decor" style="left:${xEnd - w - 20 * s}px;top:${yB - 120 * s}px;width:${w}px;height:${120 * s}px;${Z(55)}"><i class="pedestal" style="left:0;right:0;bottom:0;height:${18 * s}px"></i><i class="beam" style="left:${10 * s}px;right:${10 * s}px;bottom:${18 * s}px;height:${90 * s}px"></i><i class="holo" style="left:${14 * s}px;top:${18 * s}px;width:${36 * s}px;height:${36 * s}px"></i></div>`; }
    if (kind === 1) { const w = 56 * s; return `<div class="decor" style="left:${xEnd - w - 20 * s}px;top:${yB - 96 * s}px;width:${w}px;height:${96 * s}px;${Z(55)}"><i class="pedestal" style="left:${6 * s}px;right:${6 * s}px;bottom:0;height:${24 * s}px;border-radius:4px"></i><i class="orb" style="left:${8 * s}px;top:${10 * s}px;width:${40 * s}px;height:${40 * s}px"></i></div>`; }
    return stackFlat(xEnd - 130 * s, yB, s, ['#1b2433', '#2b394c', '#0f5f86'], ball('orb'));
  }
  if (rt === 'magie') {
    if (kind === 0) { const w = 90 * s; let c = '';
      [[0, 70], [30, 95], [60, 60]].forEach(([dx, h], i) => { c += `<i class="candle" style="left:${dx * s}px;bottom:${8 * s}px;width:${14 * s}px;height:${h * s}px"></i><i class="flame" style="left:${(dx + 2) * s}px;bottom:${(h + 6) * s}px;transform:scale(${s});animation-delay:${i * .07}s"></i>`; });
      return `<div class="decor" style="left:${xEnd - w - 20 * s}px;top:${yB - 130 * s}px;width:${w}px;height:${130 * s}px;${Z(60)}">${c}<i class="brass" style="left:${-6 * s}px;right:0;bottom:0;height:${9 * s}px"></i></div>`; }
    if (kind === 1) { const w = 64 * s; return `<div class="decor" style="left:${xEnd - w - 20 * s}px;top:${yB - 80 * s}px;width:${w}px;height:${80 * s}px;${Z(55)}"><i class="brass" style="left:${8 * s}px;right:${8 * s}px;bottom:0;height:${20 * s}px"></i><i class="cball" style="left:${4 * s}px;top:0;width:${56 * s}px;height:${56 * s}px"></i></div>`; }
    return stackFlat(xEnd - 130 * s, yB, s, ['#5e1a1a', '#2c4a2c', '#6b4423'], (x, y, s2) => `<div class="decor" style="left:${x + 10 * s2}px;top:${y - 44 * s2}px;width:${12 * s2}px;height:${44 * s2}px;transform:translateZ(${50 * s2}px)"><i class="candle" style="top:0;right:0;bottom:0;left:0;inset:0"></i><i class="flame" style="left:${s2}px;top:${-17 * s2}px;transform:scale(${s2})"></i></div>`);
  }
  if (rt === 'bnf') {
    if (kind === 0) { const w = 80 * s, h = 120 * s; return `<div class="decor" style="left:${xEnd - w - 20 * s}px;top:${yB - h}px;width:${w}px;height:${h}px;${Z(55)}"><i class="brass" style="left:${22 * s}px;width:${36 * s}px;bottom:0;height:${8 * s}px"></i><i class="brass" style="left:${37 * s}px;width:${6 * s}px;bottom:${8 * s}px;height:${78 * s}px;border-radius:2px"></i><i class="lshade" style="left:0;right:0;top:0;height:${34 * s}px"></i></div>`; }
    if (kind === 1) { const w = 104 * s, h = 132 * s; return `<div class="decor" style="left:${xEnd - w}px;top:${yB - h}px;width:${w}px;height:${h}px;transform:translateZ(${30 * s}px) rotateX(-6deg);transform-origin:bottom"><i class="frame" style="top:0;right:0;bottom:0;left:0;inset:0;border-color:#8d939c"><img src="assets/symbole.png" alt=""></i></div>`; }
    return stackFlat(xEnd - 130 * s, yB, s, ['#7a2a1e', '#c3c8cf', '#0B1F44'], ball('steel'));
  }
  if (kind === 0) { const w = 104 * s, h = 132 * s; return `<div class="decor" style="left:${xEnd - w}px;top:${yB - h}px;width:${w}px;height:${h}px;transform:translateZ(${30 * s}px) rotateX(-6deg);transform-origin:bottom"><i class="frame" style="top:0;right:0;bottom:0;left:0;inset:0"><img src="assets/symbole.png" alt=""></i></div>`; }
  if (kind === 1) { const w = 70 * s, h = 92 * s; let leaves = '';
    for (let k = 0; k < 7; k++) { const a = -50 + k * 17, len = (60 + (k % 3) * 18) * s;
      leaves += `<i class="stem" style="left:${w / 2}px;bottom:${h - 4}px;height:${len}px;transform:rotate(${a}deg)"><i class="leaf" style="left:-10px;top:-6px;transform:rotate(${a < 0 ? 200 : -20}deg) scale(${s})"></i></i>`; }
    return `<div class="decor" style="left:${xEnd - w - 10 * s}px;top:${yB - h}px;width:${w}px;height:${h}px;${Z(55)}">${leaves}<i class="vase" style="top:0;right:0;bottom:0;left:0;inset:0"></i></div>`; }
  return stackFlat(xEnd - 130 * s, yB, s, ['#0B1F44', '#D4AF7C', '#64748B'], ball('sphere'));
}
/* V2.37 : numéro d'étagère sur le chant de la tablette (vue 3D) */
function rowTag37(n, x, y, key, e = 1) { return `<div class="rowtag37${key ? ' tap46' : ''}"${key ? ` data-shelfkey="${key}" title="Menu de l'étagère"` : ''} style="left:${x}px;top:${y + 1}px;transform:translateZ(${U.D + 2}px)${e < 1 ? ` scale(${e.toFixed(3)});transform-origin:0 0` : ''}"><span>${T28('Étagère')}</span> <b data-no-i18n>${n}</b></div>`; }
function shelf3D(y, x, w, key, e = 1) { // V3.64 : e = échelle de la vue d'ensemble (planche, ombre et lueur réduites comme les livres)
  const D = U.D, T = U.T * e, sc = h => e < 1 ? `;height:${(h * e).toFixed(1)}px` : '', k46 = key ? ` data-shelfkey="${key}" title="Menu de l'étagère"` : '';
  return `<div class="shelf" style="top:${y}px;left:${x}px;width:${w}px;height:${T}px;--D:${D}px">
    <div class="sh-shadow" style="top:${T}px${sc(30)}"></div><div class="sh-glow" style="top:${T}px${sc(170)}"></div>
    <div class="sh-top" style="top:0;transform:translateZ(${D}px) rotateX(-90deg)"></div>
    <div class="sh-bot" style="top:${T}px;transform:translateZ(${D}px) rotateX(-90deg)"></div>
    <div class="sh-front${key ? ' tap46' : ''}"${k46} style="top:0;transform:translateZ(${D}px)${sc(U.T)}"></div></div>`;
}
function divider3D(x, top, h, e = 1) {
  const w = Math.max(3, 10 * e), D = U.D;
  return `<div class="divider" style="left:${x - w / 2}px;top:${top}px;width:${w}px;height:${h}px">
    <i style="top:0;right:0;bottom:0;left:0;inset:0;transform:translateZ(${D}px);background:var(--div);box-shadow:0 0 8px rgba(0,0,0,.4)"></i>
    <i style="left:0;top:0;width:${D}px;height:${h}px;transform-origin:left;transform:translateZ(${D}px) rotateY(90deg);background:var(--shBot);opacity:.9"></i>
    <i style="left:${w}px;top:0;width:${D}px;height:${h}px;transform-origin:left;transform:translateZ(${D}px) rotateY(90deg);background:var(--shBot);opacity:.7"></i></div>`;
}
const rowsOf = (g, n) => Array.from({length: n}, (_, i) => g.bs.filter(b => (b.row || 1) === i + 1).sort((a, b) => (a.position || 999) - (b.position || 999)));
/* V3.64 : vue d'ensemble, les livres « Non rangés » (tous sur l'étagère 1, parfois plus de 100) sont répartis sur toutes les étagères,
   sinon leur zone, très large, rapetissait tous les livres de la pièce. Affichage seulement : rien n'est modifié dans la bibliothèque. */
function rowsAll364(g, n) {
  const rows = rowsOf(g, n); if (curCase !== ALL || g.id !== NONE || n < 2) return rows;
  const L = rows.flat(), max = rowWidth(L) / n, out = Array.from({length: n}, () => []); let i = 0, w = 0;
  L.forEach(b => { const bw = rowWidth([b]); if (i < n - 1 && w + bw / 2 > max * (i + 1)) i++; out[i].push(b); w += bw; });
  return out;
}
const rowWidth = r => r.reduce((s, b) => s + bookDims(b).w + 1 + (b.gapAfter > 0 ? b.gapAfter : 0), 0); // V2.71 : espaces (serre-livres) compris

/* =====================================================================
   PIÈCE 3D (la pièce s'agrandit quand il y a beaucoup de livres)
   ===================================================================== */
function renderRoom(resetView) {
  SEARCH361.late = false;
  SH323 = null;   // V3.23 : hauteurs de série recalculées ; tranches dessinées remises à la bonne forme (js/83_v323.js)
  if (typeof RG323 !== 'undefined' && !RG323.busy) RG323.schedule();
  const groups = caseGroups(), q = F.q.trim();
  if (curCase !== ALL && !groups.some(g => g.id === curCase)) curCase = groups[0]?.id || '';
  if (curCase === ALL && groups.length < 2) curCase = groups[0]?.id || '';
  if (q && !aiHits && curCase !== ALL) { const cur = groups.find(g => g.id === curCase);
    if (!cur || !cur.bs.some(b => matchQ(b, q) && passF(b))) { const g = groups.find(g => g.bs.some(b => matchQ(b, q) && passF(b))); if (g) { curCase = g.id; resetView = true; } } }
  /* V3.18 : nombre de livres dessinés -> économie automatique au-delà de SHOWN318 (js/20_v252.js) */
  try { PERF52.shown = (curCase === ALL ? groups : groups.filter(g => g.id === curCase)).reduce((n, g) => n + g.bs.length, 0); applyPerf52(); } catch (e) {}
  const nrt = activeTheme(); if (nrt !== rt || !$('#v-lib').classList.contains('th-' + nrt)) { rt = nrt; applyTheme(); }
  renderCaseBar(groups); renderThemeBar(); renderSelBar();
  $('#caseBar').style.display = 'flex';
  $('#welcome').classList.toggle('on', !books.length); if (!books.length && typeof accueil367 === 'function') accueil367();
  // V3.26 : premier lancement = accueil seul (barres Meuble / Ambiance / outils masquées tant que la bibliothèque est vide) ;
  // rappel de la clé Gemini dans l'accueil ; astuce d'installation proposée après le premier livre.
  document.documentElement.classList.toggle('empty326', !books.length);
  // V3.44 : plus de rappel de clé dans l'accueil ; elle est demandée au premier usage de la photo d'étagère (askKey344)
  if (books.length && typeof a2hs326 === 'function') a2hs326();
  const dimmed = b => aiHits ? !aiHits.has(b.id) : !(passF(b) && matchQ(b, q));
  const T = THEMES[rt].unit, W0 = T.w, H0 = T.h, TOP = 46, GAP = 22;
  const dz = (cid, row, x, y, w, h) => `<div class="dropz" data-case="${cid}" data-row="${row}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:translateZ(${U.D / 2}px)"></div>`;
  let html = '', R = 1;
  const isAll = curCase === ALL, zones = isAll ? groups.filter(g => g.bs.length || g.id !== NONE) : [groups.find(x => x.id === curCase) || {id: 'demo', name: 'Ma bibliothèque', bs: [], rows: 3}];
  const rowsN = Math.max(...zones.map(rowsCount));
  const allB = zones.flatMap(g => g.bs), maxBH = Math.max(150, ...allB.map(b => bookDims(b).h));
  let s = clamp(((H0 - TOP) / 3 - U.T - GAP) / maxBH, .45, 1);
  // V3.14 : largeur d'un meuble = sa plus large étagère (auto) ou la largeur réglée (case.w314, en unités « livre ») ; réglée plus étroite → livres réduits (f314)
  const rmax314 = zones.map(g => Math.max(0, ...rowsAll364(g, rowsN).map(rowWidth))), in314 = zones.map((g, i) => { const c = cases.find(x => x.id === g.id), w = c && c.w314 > 0 ? c.w314 : 0; return w ? Math.max(w, rmax314[i] * .3) : rmax314[i]; });
  const f314 = zones.map((g, i) => rmax314[i] > in314[i] ? in314[i] / rmax314[i] : 1); VIEW.w314 = {rmax: rmax314, inner: in314, f: f314};
  // V3.64 : quand la vue d'ensemble réduit les livres (V2.98), e réduit aussi les planches, les séparations, les marges et les étiquettes d'étagère
  const s0 = s; let e = 1;
  const needOf = () => zones.map((g, i) => Math.max(isAll ? Math.max(110, 170 * e) : 360, in314[i] * s + (isAll ? 40 * e + 14 * s : 48 + 24 * s)));
  let rowHneed = maxBH * s + U.T + GAP, need = needOf(), sumNeed = need.reduce((a, b) => a + b, 0);
  // V2.98 : vue d'ensemble sur iPhone/iPad, la pièce n'est plus agrandie au-delà de RC : les livres sont réduits à la place
  const RC = isAll ? (typeof allCap98 === 'function' ? allCap98() : 6) : typeof cap435 === 'function' ? cap435() : 6; // V4.35 : un meuble seul aussi, après un redémarrage
  for (let k = 0; k < 12 && RC < 6; k++) { const over = Math.max(sumNeed / (W0 * RC), (TOP + rowsN * rowHneed) / (H0 * RC)); if (over <= 1.001) break;
    s = s / over * .98; e = s / s0; rowHneed = maxBH * s + (U.T + GAP) * e; need = needOf(); sumNeed = need.reduce((a, b) => a + b, 0); }
  R = clamp(Math.max(1, sumNeed / W0, (TOP + rowsN * rowHneed) / H0), 1, RC);
  VIEW.boost98 = s0 / s;
  const W = W0 * R, H0R = H0 * R, UT = U.T * e, pad = isAll ? 20 * e : 20,
    // hauteur d'une étagère : proportionnée aux livres (au plus 1,6 fois le nécessaire) au lieu d'être étirée sur tout le mur
    H = e < 1 ? Math.min(H0R, TOP + rowsN * rowHneed * 1.6) : H0R, rowH = (H - TOP) / rowsN, tagE = e < 1 ? Math.max(e, .3) : 1;
  $('#emptyMsg').style.display = !isAll && books.length && !zones[0].bs.length ? 'block' : 'none';
  const Wu = sumNeed; let zx = 0; // V3.14 : le meuble n'est plus étiré à la largeur du mur : il est centré dessus
  zones.forEach((g, zi) => {
    const zw = need[zi], sz = s * f314[zi];
    if (isAll) { html += `<div class="zonebg" style="left:${zx + 4}px;top:4px;width:${zw - 8}px;height:${H - 8}px"></div>`;
      html += `<div class="plaque zl" data-goto="${g.id}" title="Ouvrir ce meuble" style="left:${zx + zw / 2}px;top:10px${e < 1 ? `;max-width:${Math.round(zw - 10)}px;padding:5px ${zw < 170 ? 6 : 14}px` : ''}">${nm28(g)}<small>${g.bs.filter(b => !b.wish).length}</small></div>`; }
    else if (books.length) html += `<div class="plaque" data-ren="${g.id}" title="Renommer" style="left:${Wu < 520 ? Wu / 2 : Math.min(Wu * .72, Wu - 160)}px;top:4px">${nm28(g)}<small>${g.bs.filter(b => !b.wish).length} ouvrage${g.bs.filter(b => !b.wish).length > 1 ? 's' : ''}</small></div>`;
    rowsAll364(g, rowsN).forEach((r, i) => {
      const y = Math.round(TOP + (i + 1) * rowH - UT); let x = zx + pad;
      const sk46 = !isAll && g.id !== NONE && g.id !== 'demo' ? g.id + '|' + (i + 1) : '';
      if (!isAll) html += `<div class="rowgrp" data-rg="${i + 1}">${shelf3D(y, 0, Wu, sk46, e)}${g.id !== NONE && g.id !== 'demo' ? `<div class="shgrip" data-grip="${g.id}|${i + 1}" style="left:-52px;top:${y - 22}px" title="Cliquer : menu de l'étagère (sélectionner, supprimer). Maintenir puis glisser : déplacer l'étagère" aria-label="Étagère ${i + 1}"><i class="ghit46"></i><b class="g37n" data-no-i18n>${i + 1}</b></div>` : ''}`;
      html += dz(g.id, i + 1, zx, TOP + i * rowH, zw, rowH);
      if (CAM.sel) { const ids = r.filter(b => !b.wish).map(b => b.id), all = ids.length && ids.every(id => SEL.has(id));
        html += `<button class="rowsel${all ? ' on' : ''}" data-rs="${g.id}|${i + 1}" style="left:${zx + 6}px;top:${TOP + i * rowH + 6 * e}px${e < 1 ? `;transform:translateZ(125px) scale(${Math.max(e, .45).toFixed(3)});transform-origin:0 0` : ''}">${all ? '☑' : '☐'} Étagère ${i + 1}${ids.length ? ` (${ids.length})` : ''}</button>`; }
      if (!isAll) html += rowTag37(i + 1, zx + 24, y, sk46, tagE);
      r.forEach(b => { html += book3D(b, x, y, sz, dimmed(b)); x += (bookDims(b).w + 1) * sz;
        if (b.gapAfter > 0 && typeof gap3D71 === 'function') { const gw = b.gapAfter * sz; html += gap3D71(b, x, y, sz, gw); x += gw; } }); // V2.71 : espace + serre-livre
      if (r.length && !(r[r.length - 1].gapAfter > 0) && x + 14 * sz < zx + zw - 6) html += bookend3D(x + 3, y, sz);
      if (!isAll && zx + zw - x > 190 * s) html += decor3D((i + hash(g.id)) % 3, zx + zw - 30, y, s);
      if (!isAll) html += '</div>';
    });
    zx += zw; if (isAll && zi < zones.length - 1) html += divider3D(zx, 0, H - 4, e);
  });
  if (isAll) for (let i = 0; i < rowsN; i++) { const y = Math.round(TOP + (i + 1) * rowH - UT);
    html += shelf3D(y, 0, Wu, '', e) + rowTag37(i + 1, 10 * e, y, '', tagE); } // V3.64 : étiquette dessinée après la planche (pièce à plat sur iPhone : elle passait derrière)
  if (!isAll && typeof meuble356 === 'function') html = meuble356(Wu, H, TOP, rowH, rowsN, UT) + html; // V3.56 : niches éclairées (js/111_v356.js)
  const u = $('#unit'); Object.assign(u.style, {left: T.x * R + Math.max(0, (W - Wu) / 2) + 'px', top: T.y * R + (H0R - H) / 2 + 'px', width: Wu + 'px', height: H + 'px'});
  u.dataset.rowh = rowH; if (typeof unit98 === 'function') unit98(u, html); else u.innerHTML = html; u.classList.toggle('m356', !isAll && typeof meuble356 === 'function'); $('#fx').style.transform = `scale(${R})`;
  const key = curCase + '|' + rt; const reset = resetView || VIEW.key !== key || Math.abs(VIEW.R - R) > .01; VIEW.R = R; VIEW.key = key;
  applyView(reset ? 'reset' : null); applyCam();
  if (q || aiHits) $$('#unit .book:not(.dim)').forEach(el => el.classList.add('hit'));
  if (typeof room425 === 'function') room425(); // V4.25 : boutons qui s'effacent (js/138_v425.js)
  if (typeof bar421 === 'function') bar421(); // V4.23 : outils du meuble « Non rangés » (js/136_v423.js)
  if (typeof w314Sync === 'function') w314Sync(); // V3.14 : panneau de largeur du meuble
}
function focusBook(id) { // centre la vue sur un livre
  const el = $(`#unit .book[data-id="${id}"]`); if (!el) return; const r = el.getBoundingClientRect(), v = VP.getBoundingClientRect();
  VIEW.px += (v.left + v.width / 2) - (r.left + r.width / 2); VIEW.py += (v.top + v.height / 2) - (r.top + r.height / 2); applyView();
}
$('#unit').addEventListener('click', async e => {
  if (justDragged) return;
  const gp = e.target.closest('.shgrip'); if (gp) return openShelfMenu20(gp.dataset.grip);
  const sk = e.target.closest('[data-shelfkey]'); if (sk && !CAM.sel) return openShelfMenu20(sk.dataset.shelfkey); // V2.46 : planche ou étiquette « Étagère n »
  const bk = e.target.closest('.book');
  const rs = e.target.closest('[data-rs]'); if (rs) return selectRow(rs.dataset.rs);
  if (bk) { if (CAM.sel || e.ctrlKey || e.metaKey || e.shiftKey) { SEL.has(bk.dataset.id) ? SEL.delete(bk.dataset.id) : SEL.add(bk.dataset.id); bk.classList.toggle('sel'); return renderSelBar(); } const id = bk.dataset.id; clearTimeout(window._bkClick); window._bkClick = setTimeout(() => openBook(id), 260); return; }
  const go = e.target.closest('[data-goto]'); if (go) { curCase = go.dataset.goto; localStorage.setItem('scanly_case', curCase); return renderRoom(true); }
  const rn = e.target.closest('[data-ren]'); if (rn) { const c = cases.find(x => x.id === rn.dataset.ren); if (!c) return;
    const n = prompt('Nom du meuble :', c.name); if (n && n.trim()) { c.name = n.trim(); await DB.put('cases', c); renderAll(); } }
});
$('#unit').addEventListener('mousemove', e => {
  const bk = e.target.closest('.book'), t = $('#tip'); if (!bk || drag || pan) { t.style.display = 'none'; return; }
  const b = books.find(x => x.id === bk.dataset.id); if (!b) return;
  const cn = cases.find(c => c.id === b.caseId)?.name;
  t.innerHTML = `<b>${esc(dispTitle(b))}${b.volume && !norm(b.title).includes(String(b.volume)) ? ' – T' + b.volume : ''}</b><div class="m">${esc(b.author || (b.unknown ? 'Cliquez pour compléter la fiche' : 'Auteur inconnu'))}</div><div class="m">${[b.type, b.year, b.publisher].filter(Boolean).map(esc).join(' · ')}</div>${curCase === ALL && cn ? `<div class="m">${esc(cn)}</div>` : ''}${b.wish ? '<div style="color:var(--gold)">Liste de souhaits</div>' : ''}${isLoaned(b) ? `<div style="color:#ff9b8a">Prêté${b.loanTo ? ' à ' + esc(b.loanTo) : ''}${isLate(b) ? ' – en retard' : ''}</div>` : ''}${b.price && !b.wish ? `<div style="color:var(--gold)">${eur(b.price, b.priceSource)}</div>` : ''}<div class="m" style="margin-top:4px;font-size:.625rem">Clic : fiche · Double-clic : zoom · Glisser : déplacer · Ctrl+clic : sélectionner</div>`;
  t.style.display = 'block'; t.style.left = Math.min(e.clientX + 16, innerWidth - 300) + 'px'; t.style.top = Math.min(e.clientY + 16, innerHeight - 150) + 'px';
});
$('#welcome').addEventListener('click', e => { const c = e.target.closest('[data-act]'); if (!c) return; ({cam: () => openScan(null, 'cam'), imp: () => openScan(null, 'imp'), add: addManual, key: () => openSettings(), bar: () => (typeof firstBar344 === 'function' ? firstBar344() : openBarcode(newFromIsbn)), join: () => join346()})[c.dataset.act](); });
window.addEventListener('resize', () => resize435()); // V4.35 : un seul dessin par image, meuble recadré quand l'écran tourne (js/141_v435.js)

/* =====================================================================
   SÉLECTION MULTIPLE ET DÉPLACEMENT GROUPÉ
   ===================================================================== */
const caseOptions = (cur, withNone = false) => cases.map(c => `<option value="${c.id}" ${c.id === cur ? 'selected' : ''}>${esc(c.name)}</option>`).join('') + (withNone ? `<option value="${NONE}">Non rangés</option>` : '') + `<option value="__new">＋ Nouveau meuble…</option>`;
function renderSelBar() {
  [...SEL].forEach(id => { if (!books.some(b => b.id === id)) SEL.delete(id); });
  const bar = $('#selBar'); if (!SEL.size && !CAM.sel) { bar.classList.remove('on'); return; }
  bar.classList.add('on');
  const done = CAM.sel ? '<button class="btn s sm" id="selDone">Terminer la sélection</button>' : '';
  if (!SEL.size) { bar.innerHTML = `<b>Mode sélection</b><span class="hint" style="color:#c9d3e6">Touchez des livres, ou « ☐ Étagère n » pour toute une étagère.</span><button class="btn s sm" id="selCase2" title="Sélectionner tous les livres du meuble affiché">Tout le meuble</button>${done}`; }
  else bar.innerHTML = `<b>${SEL.size} livre${SEL.size > 1 ? 's' : ''} sélectionné${SEL.size > 1 ? 's' : ''}</b><span class="hint" style="color:#c9d3e6">Déplacer vers</span>
    <select id="selCase">${caseOptions(cases.some(c => c.id === curCase) ? curCase : '')}</select><span class="hint" style="color:#c9d3e6">étagère</span><input id="selRow" type="number" min="1" max="15" value="1" style="width:56px">
    <button class="btn g sm" id="selGo">Déplacer</button>${curCase === NONE ? `<button class="btn s sm" data-a421="sel" title="Ranger ces livres sur plusieurs étagères, chaque tome à côté de sa série">Répartir…</button>` : ''}<select id="selFmt323" title="Format des livres sélectionnés"><option value="">Format…</option>${FORMATS323.map(([v, t, i]) => `<option value="${v || 'papier'}">${i} ${t}</option>`).join('')}</select><button class="btn k sm" id="selDel">Supprimer (${SEL.size})</button><button class="btn s sm" id="selCase2" title="Sélectionner tous les livres du meuble affiché">Tout le meuble</button><button class="btn s sm" id="selClear">Tout désélectionner</button>${done}`;
  if ($('#selDel')) $('#selDel').onclick = () => deleteBooks([...SEL], 'Suppression de la sélection');
  $('#selCase2').onclick = () => { books.filter(b => !b.wish && (curCase === ALL || caseOf(b) === curCase)).forEach(b => SEL.add(b.id)); renderRoom(); };
  if ($('#selGo')) $('#selGo').onclick = async () => { const ok = await moveBooks([...SEL], $('#selCase').value, Math.max(1, parseInt($('#selRow').value) || 1), `Déplacement de ${SEL.size} livre(s)`); if (ok) { SEL.clear(); renderAll(); } };
  if ($('#selFmt323')) $('#selFmt323').onchange = e => { const v = e.target.value; if (v) setFormat323([...SEL], v); };
  if ($('#selClear')) $('#selClear').onclick = () => { SEL.clear(); renderRoom(); renderList(); };
  if ($('#selDone')) $('#selDone').onclick = () => { CAM.sel = false; SEL.clear(); renderRoom(); renderList(); };
}
function selectRow(key) {
  const i = key.lastIndexOf('|'), cid = key.slice(0, i), row = +key.slice(i + 1);
  const gN = curCase === ALL && cid === NONE && caseGroups().find(g => g.id === NONE); // V3.64 : « Non rangés » réparti sur plusieurs étagères
  const ids = (gN ? rowsAll364(gN, Math.max(...caseGroups().map(rowsCount)))[row - 1] || [] : books.filter(b => caseOf(b) === cid && (b.row || 1) === row)).filter(b => !b.wish).map(b => b.id); if (!ids.length) return toast('Cette étagère est vide');
  const all = ids.every(id => SEL.has(id)); ids.forEach(id => all ? SEL.delete(id) : SEL.add(id)); renderRoom(); renderList();
}
async function moveBooks(ids, dest, row, label) {
  if (dest === '__new') { const n = prompt('Nom du nouveau meuble :', 'Nouveau meuble'); if (!n) return false; dest = (await newCase(n, row)).id; }
  if (dest === NONE) dest = null;
  const c = cases.find(x => x.id === dest); if (c && (c.rows || 3) < row) { c.rows = row; await DB.put('cases', c); }
  const set = new Set(ids), list = books.filter(b => set.has(b.id)).sort((a, b) => (a.caseId || '').localeCompare(b.caseId || '') || (a.row || 1) - (b.row || 1) || (a.position || 0) - (b.position || 0));
  pushUndo(label); const base = nextPos(dest, row, set) - 1;
  list.forEach((b, i) => { b.caseId = dest; b.row = row; b.position = base + i + 1; });
  await DB.putMany('books', list); if (dest) { curCase = dest; localStorage.setItem('scanly_case', curCase); }
  renderAll(); showUndo(`${list.length} livre(s) déplacé(s) vers ${c ? c.name : 'Non rangés'}`); return true;
}

/* =====================================================================
   GLISSER-DÉPOSER DES LIVRES
   ===================================================================== */
$('#unit').addEventListener('mousedown', e => { if (e.button !== 0) return; const bk = e.target.closest('.book'); if (!bk) return; drag = {id: bk.dataset.id, x0: e.clientX, y0: e.clientY, on: false, el: bk}; e.preventDefault(); });
window.addEventListener('mousemove', e => {
  if (!drag) return;
  if (!drag.on) { if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return; startDrag(); }
  const g = $('#dragGhost'); if (g) { g.style.left = (e.clientX - 15) + 'px'; g.style.top = (e.clientY - 75) + 'px'; }
  updateDrop(e.clientX, e.clientY);
});
window.addEventListener('mouseup', async () => { if (!drag) return; const d = drag; drag = null; if (!d.on) return; justDragged = true; setTimeout(() => justDragged = false, 80); await endDrag(d); });
function startDrag() {
  drag.on = true; const b = books.find(x => x.id === drag.id), col = colOf(b);
  const g = document.createElement('div'); g.id = 'dragGhost'; g.style.background = col; g.style.color = txtCol(col);
  if (b.spineImg && CAM.photo) g.style.backgroundImage = `url('${spineURL(b)}')`; else g.textContent = b.series && b.volume ? b.series + ' ' + b.volume : dispTitle(b);
  document.body.appendChild(g);
  drag.el.classList.add('lifted'); $('#unit').classList.add('dragging'); document.body.classList.add('dnd'); $('#tip').style.display = 'none'; document.body.style.cursor = 'grabbing';
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-dd]');
  // V3.16 : toucher un raccourci, un titre ou le fond du panneau des univers ne le referme pas
  if (!t && e.target.closest('.dd.th315') && !e.target.closest('[data-theme],[data-pin],[data-x316]')) return;
  $$('.ddw.open').forEach(w => { if (!t || w !== t.parentElement) w.classList.remove('open'); });
  if (t) { t.parentElement.classList.toggle('open'); e.stopPropagation(); }
  else if (e.target.closest('.ddw .dd button[data-case],.ddw .dd button[data-theme],.ddw .dd button[data-cam],.ddw .dd button[data-act],.ddw .dd button[data-z]')) setTimeout(() => $$('.ddw').forEach(w => w.classList.remove('open')), 0);
}, true);
/* V2.13 : un menu déroulant ne sort jamais de l'écran */
function fitDD(w) { const d = w && w.querySelector(':scope>.dd'); if (!d) return; d.style.transform = '';
  if (d.classList.contains('th315') && matchMedia('(max-width:600px)').matches) return place316(d);
  requestAnimationFrame(() => { const r = d.getBoundingClientRect(); if (!r.width) return; const m = 8; let dx = 0, dy = 0;
    if (r.right > innerWidth - m) dx = innerWidth - m - r.right; if (r.left + dx < m) dx = m - r.left;
    if (r.top < m) dy = m - r.top; if (r.bottom + dy > innerHeight - m) dy = innerHeight - m - r.bottom;
    if (dx || dy) d.style.transform = `translate(${Math.round(dx)}px,${Math.round(dy)}px)`; }); }
document.addEventListener('mouseover', e => { const w = e.target.closest && e.target.closest('.ddw'); if (w) fitDD(w); });
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-dd]'); if (t) setTimeout(() => fitDD(t.parentElement), 0); });
/* V3.16 : panneau des univers sur téléphone, calé entre le haut de la pièce et la barre d'onglets ; le bouton ↶ flottant se cache pendant ce temps */
function sync316() { document.body.classList.toggle('th316', !!document.querySelector('#themeBar .ddw.open')); }
function place316(d) { const t = $('#themeBar'), tb = $('#tabs29'); const r = t.getBoundingClientRect();
  const tr = tb && getComputedStyle(tb).display !== 'none' ? tb.getBoundingClientRect() : null;
  d.style.setProperty('--t316', Math.max(8, Math.round(r.bottom + 6)) + 'px');
  d.style.setProperty('--b316', Math.max(8, Math.round(innerHeight - (tr && tr.top < innerHeight ? tr.top : innerHeight) + 8)) + 'px'); }
document.addEventListener('click', () => setTimeout(sync316, 0), true);
addEventListener('resize', () => { const d = document.querySelector('#themeBar .ddw.open>.dd.th315'); if (d) fitDD(d.parentElement); });
function dropTarget(x, y) {
  const els = document.elementsFromPoint(x, y);
  const cb = els.find(el => el.matches && el.matches('#caseBar button[data-case]') && ![ALL, '__add', '__clearai'].includes(el.dataset.case));
  if (cb) return {kind: 'case', caseId: cb.dataset.case, el: cb};
  const z = els.find(el => el.classList && el.classList.contains('dropz')); if (z) return {kind: 'row', caseId: z.dataset.case, row: +z.dataset.row, el: z};
  return null;
}
function rowSlots(caseId, row, exclId) {
  return $$('#unit .book').filter(el => el.dataset.case === caseId && +el.dataset.row === row && el.dataset.id !== exclId)
    .map(el => ({id: el.dataset.id, r: el.querySelector('.fr').getBoundingClientRect()})).sort((a, b) => a.r.left - b.r.left);
}
function updateDrop(x, y) {
  $$('.dropz.over,#caseBar .dropok').forEach(el => el.classList.remove('over', 'dropok'));
  const m = $('#dropMark'); m.style.display = 'none';
  const t = dropTarget(x, y); drag.t = t; if (!t) return;
  if (t.kind === 'case') { t.el.classList.add('dropok'); return; }
  t.el.classList.add('over');
  const sl = rowSlots(t.caseId, t.row, drag.id), i = sl.filter(s => s.r.left + s.r.width / 2 < x).length; t.index = i;
  const zr = t.el.getBoundingClientRect(), ref = sl[Math.min(i, sl.length - 1)]?.r;
  const mx = sl.length ? (i < sl.length ? sl[i].r.left - 3 : sl[sl.length - 1].r.right + 1) : zr.left + 20;
  Object.assign(m.style, {display: 'block', left: mx + 'px', top: (ref ? ref.top : zr.top + 10) + 'px', height: (ref ? ref.height : Math.max(40, zr.height - 30)) + 'px'});
}
async function endDrag(d) {
  $('#dragGhost')?.remove(); $('#dropMark').style.display = 'none'; $('#unit').classList.remove('dragging'); document.body.classList.remove('dnd'); document.body.style.cursor = '';
  $$('.dropz.over,#caseBar .dropok').forEach(el => el.classList.remove('over', 'dropok'));
  const b = books.find(z => z.id === d.id), t = d.t; d.el.classList.remove('lifted');
  if (!b || !t) return;
  const newCase_ = t.caseId === NONE ? null : t.caseId;
  if (t.kind === 'case') {
    if (newCase_ === b.caseId) return;
    pushUndo(`Déplacement de « ${dispTitle(b)} »`);
    b.caseId = newCase_; b.row = 1; b.position = nextPos(newCase_, 1, new Set([b.id])); await saveBook(b);
    renderAll(); showUndo(`« ${dispTitle(b)} » déplacé vers ${cases.find(c => c.id === newCase_)?.name || 'Non rangés'}`); return;
  }
  const order = rowSlots(t.caseId, t.row, d.id).map(s => books.find(z => z.id === s.id)).filter(Boolean);
  order.splice(Math.min(t.index ?? order.length, order.length), 0, b);
  pushUndo(`Déplacement de « ${dispTitle(b)} »`);
  b.caseId = newCase_; b.row = t.row; order.forEach((z, i) => z.position = i + 1);
  await DB.putMany('books', order); animateRender(renderAll);
  showUndo(`« ${dispTitle(b)} » déplacé`);
}
function animateRender(fn) {
  const old = {}; $$('#unit .book').forEach(el => old[el.dataset.id] = [el.style.left, el.style.top]); fn();
  const els = $$('#unit .book').filter(el => old[el.dataset.id]), nw = els.map(el => [el.style.left, el.style.top]);
  els.forEach(el => { [el.style.left, el.style.top] = old[el.dataset.id]; }); void $('#unit').offsetWidth;
  els.forEach((el, i) => { el.classList.add('anim'); [el.style.left, el.style.top] = nw[i]; });
  setTimeout(() => els.forEach(el => el.classList.remove('anim')), 1000);
}
function showUndo(txt, fn) {
  $('#undoTxt').textContent = txt; $('#undo').classList.add('on');
  $('#undoBtn').onclick = async () => { $('#undo').classList.remove('on'); await (fn || undo)(); };
  clearTimeout(showUndo._t); showUndo._t = setTimeout(() => $('#undo').classList.remove('on'), 10000);
}

/* =====================================================================
   RANGEMENT (photo d'origine, auteur, série…)
   ===================================================================== */
const SORTS = {photo: 'Ordre de la photo d\'origine', author: 'Auteur', series: 'Série et tome', title: 'Titre', genre: 'Genre', type: 'Type', color: 'Couleur', year: 'Année de parution'};
function sortCmp(key) {
  const c = (a, b) => String(a || '\uffff').localeCompare(String(b || '\uffff'), 'fr', {numeric: true});
  const ser = (a, b) => c(a.series || a.title, b.series || b.title) || (a.volume || 0) - (b.volume || 0);
  return {author: (a, b) => c(lastName(a), lastName(b)) || ser(a, b), series: ser, title: (a, b) => c(a.title, b.title),
    genre: (a, b) => c(a.genre, b.genre) || c(lastName(a), lastName(b)) || ser(a, b), type: (a, b) => TYPES.indexOf(a.type) - TYPES.indexOf(b.type) || ser(a, b),
    color: (a, b) => hueOf(colOf(a)) - hueOf(colOf(b)), year: (a, b) => (a.year || 9999) - (b.year || 9999) || ser(a, b)}[key];
}
function openSortMenu() {
  if (!cases.length || curCase === NONE) return toast('Choisissez d\'abord un meuble à ranger');
  const scope = curCase === ALL ? 'chaque meuble (séparément)' : `le meuble « ${esc(cases.find(c => c.id === curCase)?.name || '')} »`;
  openModal(`<div class="dhead"><h3>Rangement automatique</h3><button class="x" data-close>×</button></div><div class="mbody">
    <p class="hint">Réorganisez ${scope}. Les livres se déplacent sous vos yeux ; <b>↶ Annuler</b> (Ctrl+Z) revient en arrière à tout moment.</p>
    <div class="btns"><button class="btn g" data-sort="photo">${SORTS.photo}</button></div>
    <p class="hint">Remet chaque livre importé à l'étagère et à la place qu'il occupait sur la photo. Les livres ajoutés à la main restent à la suite.</p>
    <div class="btns">${Object.entries(SORTS).filter(([k]) => k !== 'photo').map(([k, v]) => `<button class="btn s" data-sort="${k}">${v}</button>`).join('')}</div>
    <p class="hint" style="margin-top:12px">Les tris par auteur, série, etc. répartissent les livres sur toutes les étagères du meuble.</p></div>`, 'sm');
  $('#mbox').onclick = e => { const b = e.target.closest('[data-sort]'); if (b) { closeModal(); setView('lib'); autoSort(b.dataset.sort); } };
}
async function reorderByOrig(list, label) { // remet une liste de livres à leur emplacement d'origine
  pushUndo(label); const rows = new Set(), set = new Set(list.map(b => b.id));
  list.filter(b => b.orig).forEach(b => { b.caseId = b.orig.caseId; b.row = b.orig.row; rows.add((b.caseId || '') + '|' + b.row); });
  const ch = [];
  rows.forEach(k => { const [cid, r] = k.split('|'), caseId = cid || null, row = +r;
    const L = books.filter(b => (b.caseId || null) === caseId && (b.row || 1) === row);
    const key = b => set.has(b.id) && b.orig ? b.orig.position - .5 : (b.position || 999);
    L.sort((a, b) => key(a) - key(b) || (a.importOrder || 0) - (b.importOrder || 0)).forEach((b, i) => { b.position = i + 1; ch.push(b); }); });
  await DB.putMany('books', ch); animateRender(renderAll);
}
async function autoSort(key) {
  const ids = curCase === ALL ? cases.map(c => c.id) : [curCase];
  if (key === 'photo') {
    const L = books.filter(b => ids.includes(b.caseId) && b.orig && ids.includes(b.orig.caseId));
    if (!L.length) return toast('Aucun livre importé par photo dans ce meuble'); await reorderByOrig(L, 'Ordre de la photo d\'origine');
    return showUndo('Livres remis dans l\'ordre de la photo d\'origine');
  }
  pushUndo('Rangement par ' + SORTS[key].toLowerCase()); const ch = [];
  for (const cid of ids) {
    const c = cases.find(x => x.id === cid); if (!c) continue;
    const list = books.filter(b => b.caseId === cid).sort(sortCmp(key)); if (!list.length) continue;
    const rowsN = Math.max(c.rows || 3, 1), total = list.reduce((s, b) => s + bookDims(b).w + 1, 0), per = total / rowsN;
    let row = 1, acc = 0, pos = 0;
    list.forEach(b => { const w = bookDims(b).w + 1; if (acc + w / 2 > per * row && row < rowsN) { row++; pos = 0; } acc += w; b.row = row; b.position = ++pos; ch.push(b); });
  }
  await DB.putMany('books', ch); animateRender(renderAll); showUndo('Rangé par ' + SORTS[key].toLowerCase());
}

/* =====================================================================
   EXPORT IMAGE / PDF
   ===================================================================== */
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_TOUCH = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
/* V3.60 : content peut être une fonction asynchrone ; elle n'est appelée qu'une fois l'emplacement choisi (le navigateur refuse
   d'ouvrir la fenêtre d'enregistrement trop longtemps après le clic) */
async function saveFile(name, content, mime, ext, desc) {
  let blob = null; const make = async () => { if (!blob) { const c = typeof content === 'function' ? await content() : content; blob = c instanceof Blob ? c : new Blob([c], {type: mime}); } return blob; };
  if (window.showSaveFilePicker) {
    try { const h = await window.showSaveFilePicker({suggestedName: name, types: [{description: desc, accept: {[mime]: [ext]}}]});
      const w = await h.createWritable(); await w.write(await make()); await w.close(); return h.name; }
    catch (e) { if (e.name === 'AbortError') return null; }
  }
  await make();
  if (IS_IOS && navigator.canShare) { try { const f = new File([blob], name, {type: mime}); if (navigator.canShare({files: [f]})) { await navigator.share({files: [f], title: name}); return name; } }
    catch (e) { if (e.name === 'AbortError') return null; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); return name;
}
async function renderImage() {
  if (!$('#unit .shelf')) renderRoom();
  const T = THEMES[rt], R = VIEW.R, f = Math.min(1, 4096 / (1536 * R)), cv = document.createElement('canvas'); cv.width = Math.round(1536 * R * f); cv.height = Math.round(1024 * R * f);
  const x = cv.getContext('2d');
  try { x.drawImage(await srcToImg(T.img), 0, 0, cv.width, cv.height); } catch (e) { x.fillStyle = '#0B1F44'; x.fillRect(0, 0, cv.width, cv.height); }
  x.scale(f, f);
  const ox = parseFloat($('#unit').style.left) || T.unit.x * R, oy = parseFloat($('#unit').style.top) || T.unit.y * R, px = el => ['left', 'top', 'width', 'height'].map(k => parseFloat(el.style[k]) || 0);
  const wood = rt === 'futur' ? ['#2a3a4f', '#0a1019'] : rt === 'magie' ? ['#7a4d28', '#3a2210'] : rt === 'bnf' ? ['#e9ebee', '#868c95'] : ['#d9b386', '#9c7146'];
  $$('#unit .zonebg').forEach(z => { const [l, t, w, h] = px(z); x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(ox + l, oy + t, w, h); });
  $$('#unit .divider').forEach(d => { const [l, t, w, h] = px(d); x.fillStyle = wood[0]; x.fillRect(ox + l, oy + t, w, h); });
  $$('#unit .shelf').forEach(s => { const [l, t, w, h] = px(s); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(ox + l, oy + t + h, w, h * 9 / 16);
    const g = x.createLinearGradient(0, oy + t, 0, oy + t + h); g.addColorStop(0, wood[0]); g.addColorStop(1, wood[1]); x.fillStyle = g; x.fillRect(ox + l, oy + t, w, h);
    if (rt === 'futur') { x.fillStyle = '#4fd6ff'; x.fillRect(ox + l, oy + t, w, 2); } });
  const fit = (s, max) => { s = String(s); while (s.length > 1 && x.measureText(s).width > max) s = s.slice(0, -2); return s; };
  for (const el of $$('#unit .book')) { const b = books.find(z => z.id === el.dataset.id); if (!b) continue; const [l, t, w, h] = px(el), bx = ox + l, by = oy + t, col = colOf(b);
    x.globalAlpha = b.wish ? .35 : el.classList.contains('dim') ? .3 : 1;
    let drawn = false;
    if (CAM.photo && b.spineImg && !b.faceOut && !b.wish) { try { x.drawImage(await srcToImg(b.spineImg), bx, by, w, h); drawn = true; } catch (e) {} }
    if (!drawn) { const g = x.createLinearGradient(bx, 0, bx + w, 0); g.addColorStop(0, shade(col, .75)); g.addColorStop(.5, shade(col, 1.1)); g.addColorStop(1, shade(col, .7)); x.fillStyle = g; x.fillRect(bx, by, w, h);
      x.fillStyle = txtCol(col); x.save();
      if (b.faceOut) { x.font = `700 ${Math.max(9, w / 9)}px Segoe UI, Arial`; x.textAlign = 'center'; x.fillText(fit(dispTitle(b), w - 8), bx + w / 2, by + h / 2); }
      else { x.translate(bx + w / 2, by + h - 8); x.rotate(-Math.PI / 2); x.font = `600 ${clamp(w * .42, 7, 12)}px Segoe UI, Arial`; x.textBaseline = 'middle'; x.fillText(fit(b.unknown ? '?' : b.series && b.volume ? b.series + ' ' + b.volume : b.title, h - 16), 0, 0); }
      x.restore(); }
    x.globalAlpha = 1; }
  $$('#unit .plaque').forEach(p => { const l = parseFloat(p.style.left), t = parseFloat(p.style.top) || 0, txt = (p.childNodes[0]?.textContent || '').toUpperCase();
    x.font = '700 13px Segoe UI, Arial'; const tw = x.measureText(txt).width + 28;
    x.fillStyle = rt === 'futur' ? 'rgba(8,18,30,.9)' : rt === 'bnf' ? '#e9ebee' : '#D4AF7C'; x.fillRect(ox + l - tw / 2, oy + t, tw, 26);
    x.fillStyle = rt === 'futur' ? '#7fe3ff' : rt === 'magie' ? '#5e1a1a' : '#0B1F44'; x.textAlign = 'center'; x.fillText(txt, ox + l, oy + t + 17); x.textAlign = 'left'; });
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = 'rgba(11,31,68,.78)'; x.fillRect(0, cv.height - 40, cv.width, 40); x.fillStyle = '#F8F6F0'; x.font = '800 20px Segoe UI, Arial'; x.fillText('LibraID', 20, cv.height - 13);
  const lw = x.measureText('LibraID').width; x.font = '500 13px Segoe UI, Arial'; x.fillStyle = '#D4AF7C';
  x.fillText(`${new Date().toLocaleDateString('fr-FR')} · ${books.filter(b => !b.wish).length} ouvrages · ${curCase === ALL ? 'Vue d\'ensemble' : (cases.find(c => c.id === curCase)?.name || '')}`, Math.max(120, 20 + lw + 16), cv.height - 14);
  return cv;
}
async function exportImageFile() {
  const cv = await renderImage(), blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const n = await saveFile(`scanly_bibliotheque_${today()}.png`, blob, 'image/png', '.png', 'Image PNG'); if (n) toast('Image enregistrée : ' + n);
}
/* V3.69 : valeur d'un livre possédé = prix payé, sinon prix indiqué / public / estimé (inventaire : js/119_v369.js) */
const valOf366 = b => b.wish || b.lib338 ? 0 : Number(b.paid366) > 0 ? Number(b.paid366) : Number(b.price) || 0;

/* =====================================================================
   CATALOGUE & LISTE
   ===================================================================== */
const COLL361 = new Intl.Collator('fr', {numeric: true}); // V3.61 : même ordre que localeCompare, beaucoup plus rapide
function sorted(list) {
  const c = (a, b) => COLL361.compare(String(a || '\uffff'), String(b || '\uffff'));
  const ci = new Map(cases.map((x, i) => [x.id, i])), cIdx = id => ci.has(id) ? ci.get(id) : 999;
  const S = { shelf: (a, b) => cIdx(a.caseId) - cIdx(b.caseId) || (a.row || 1) - (b.row || 1) || (a.position || 999) - (b.position || 999),
    title: (a, b) => c(a.title, b.title), author: (a, b) => c(lastName(a), lastName(b)) || c(a.title, b.title),
    series: (a, b) => c(a.series || a.title, b.series || b.title) || (a.volume || 0) - (b.volume || 0),
    year: (a, b) => (b.year || 0) - (a.year || 0), yearAsc: (a, b) => (a.year || 9999) - (b.year || 9999),
    added: (a, b) => (b.addedAt || 0) - (a.addedAt || 0), price: (a, b) => (b.price || 0) - (a.price || 0), rating: (P => (a, b) => note419(b, P) - note419(a, P))(who339()) };
  return list.sort(S[F.sort] || S.title);
}
const visible = () => sorted(books.filter(b => passF(b) && matchQ(b, F.q)));
/* V3.60 : lazy (catalogue, liste) = l'image n'est prise sur l'appareil qu'à l'approche de l'écran (fillImgs360 après l'insertion) */
function coverHTML(b, cls = 'cover', lazy = false) {
  const col = colOf(b), tc = txtCol(col), ph = `<div class="${cls} phc" style="--m424:${Math.max(4, ...String(b.series || dispTitle(b)).split(/[\s-]+/).map(w => w.length))};background:linear-gradient(150deg,${shade(col, 1.15)},${col} 45%,${shade(col, .6)});color:${tc}"><span class="pht">${esc(b.series || dispTitle(b))}</span>${b.volume ? `<span class="phv">${b.volume}</span>` : (b.series ? '' : '')}${(() => { if (!b.series || !b.title) return ''; const sub = b.title.replace(new RegExp('^' + b.series.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[-–:]?\\s*', 'i'), '').replace(/^(tome|t\.?)\s*\d+\s*[-–:]?\s*/i, '').replace(/^\d+\s*[-–:]?\s*/, '').trim(); return sub && norm(sub) !== norm(b.series) ? `<span class="phs">${esc(sub)}</span>` : ''; })()}<span class="pha">${esc(b.author || '')}</span></div>`;
  const h = lazy && refOf360(b, 'cover'); if (h && !IMGCACHE.has(h)) return `<img class="${cls}" data-h360="${h}" alt="" data-ph="${esc(ph)}" data-oe="ph">`;
  return b.cover ? `<img class="${cls}" loading="lazy" src="${esc(b.cover)}" alt="" data-ph="${esc(ph)}" data-oe="ph">` : ph;
}
/* V3.61 : Catalogue et Liste de plus de BIG livres : les PART premiers tout de suite, la suite par petits lots sans bloquer l'écran.
   En dessous de BIG, tout est dessiné d'un coup, comme avant. L'impression termine toujours la liste. */
const PART361 = {BIG: 400, PART: 150, run: new Map(), all: false};
function fill361(el, list, card, head, empty) {
  const old = PART361.run.get(el); if (old) { clearTimeout(old.timer); PART361.run.delete(el); }
  const big = list.length > PART361.BIG && !PART361.all, n = big ? PART361.PART : list.length;
  el.innerHTML = head + (list.slice(0, n).map(card).join('') || empty); if (!big) return;
  const job = {i: n, timer: 0, step(all) { const L = list.slice(job.i, all ? undefined : job.i + PART361.PART); job.i += L.length;
    const box = el.tagName === 'TABLE' ? el.tBodies[0] || el : el, n0 = box.children.length; box.insertAdjacentHTML('beforeend', L.map(card).join('')); fillImgs360(el, n0 ? [...box.children].slice(n0) : null);
    if (job.i < list.length) job.timer = setTimeout(job.step, 30); else PART361.run.delete(el); }};
  PART361.run.set(el, job); job.timer = setTimeout(job.step, 60);
}
function finish361() { [...PART361.run.values()].forEach(j => { clearTimeout(j.timer); j.step(true); }); }
addEventListener('beforeprint', () => { PART361.all = true; finish361(); }); addEventListener('afterprint', () => { PART361.all = false; });
/* V3.72 : un seul calcul des livres lus pour le catalogue et le tableau de bord : lecteur actif, livres prêtés et emprunts de médiathèque compris */
const lus372 = y => books.filter(b => !b.wish && (y ? readIn27(b, undefined, y) : readOf27(b).status === 'Lu'));
const who372 = () => FAM339.on ? `<span data-no-i18n> · ${esc(who339())}</span>` : '';
function renderCat() {
  $('#stats').hidden = !books.length; // V4.25 : pas de cases à zéro (vide425)
  const list = visible(), own = books.filter(b => !b.wish && !b.lib338), val = own.reduce((s, b) => s + valOf366(b), 0), wn = books.filter(b => b.wish).length, un = books.filter(b => b.unknown).length;
  $('#stats').innerHTML = `<div class="stat"><b>${own.length}</b><span>ouvrages</span></div><div class="stat"><b>${new Set(own.map(b => (b.author || '').split(',')[0].trim()).filter(Boolean)).size}</b><span>auteurs</span></div><div class="stat"><b>${new Set(own.map(b => b.series).filter(Boolean)).size}</b><span>séries</span></div><div class="stat"><b>${lus372().length}</b><span>lus${who372()}</span></div><div class="stat g"><b>${val ? Math.round(val).toLocaleString('fr-FR') + ' €' : '—'}</b><span>valeur estimée</span></div>${un ? `<div class="stat k"><b>${un}</b><span>à identifier</span></div>` : ''}${wn ? `<div class="stat"><b>${wn}</b><span>souhaits</span></div>` : ''}${list.length !== books.length ? `<div class="stat res418"><b>${list.length}</b><span>${F.q.trim() && list.length && !aiHits && near418() ? 'résultats proches' : 'résultats'}</span></div>` : ''}`;
  // V3.08 : le catalogue montre la même couverture que la fiche et la pièce 3D (avant : une couverture partagée par 2 tomes
  // était remplacée ici seulement par une couverture générée → décalage). Le doute est signalé dans « À vérifier » (js/74_v308.js).
  fill361($('#grid'), list, b => `<div class="bk${b.wish ? ' ghost' : ''}" data-id="${b.id}"><div class="cv">${coverHTML(b, 'cover', true)}</div><div class="t">${b.unknown ? '<b class="q424" title="à identifier">?</b> ' : ''}${fmtIcon323(b)}${esc(b.series && b.volume ? b.series + ' – T' + b.volume : dispTitle(b))}</div><div class="a">${esc(b.author || '')}${b.year ? ' · ' + b.year : ''}</div></div>`, '', aucun425('cat'));
  fillImgs360($('#grid'));
}
const setImg360 = im => { const h = im.dataset.h360; if (!h) return; im.removeAttribute('data-h360'); const u = imgURL360(h); if (u) im.src = u; else im.outerHTML = im.dataset.ph; };
const IO360 = new Map(); // zone qui défile -> observateur (la marge d'avance ne compte que si c'est elle qui sert de repère)
const scroller360 = el => { for (let p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p; return null; };
function fillImgs360(root, only) { const L = only ? only.flatMap(x => [...x.querySelectorAll('img[data-h360]')]) : root.querySelectorAll('img[data-h360]'); if (!L.length) return;
  if (typeof IntersectionObserver !== 'function') return L.forEach(setImg360);
  const zone = scroller360(root); let io = IO360.get(zone);
  if (!io) IO360.set(zone, io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); setImg360(e.target); } }), {root: zone, rootMargin: '800px 0px'}));
  L.forEach(im => io.observe(im)); }
addEventListener('beforeprint', () => document.querySelectorAll('img[data-h360]').forEach(setImg360));
function renderList() {
  const list = visible();
  // V3.29 : sous 600 px de large, la liste devient des cartes (couverture, titre, auteur, série, statut, note, emplacement)
  const cards = typeof CARDS325 !== 'undefined' && CARDS325.matches; $('#tlist').classList.toggle('cards325', cards);
  if (cards) { fill361($('#tlist'), list, b => { const st = b.wish ? 'Souhait' : isLoaned(b) ? `Prêté – ${esc(b.loanTo || '')}${isLate(b) ? ' (retard)' : ''}` : esc(readSt372(b));
      return `<tr data-id="${b.id}" class="c325${b.wish ? ' wish' : ''}${SEL.has(b.id) ? ' chk' : ''}"><td class="cv325">${coverHTML(b, 'cover', true)}</td><td class="tx325"><b>${fmtIcon323(b)}${esc(dispTitle(b))}</b>${b.unknown ? ' <span class="badge k">à identifier</span>' : ''}${b.author ? `<small>${esc(b.author)}</small>` : ''}${b.series ? `<small class="sr325">${esc(b.series + (b.volume ? ' – T' + b.volume : ''))}</small>` : ''}<small class="st325"><span>${st}</span>${note419(b) ? `<span class="rt325" aria-label="${note419(b)}/5">${'★'.repeat(note419(b))}</span>` : ''}</small>${b.caseId ? `<small class="lc325">${esc(locOf(b))}</small>` : ''}</td><td class="ck325"><input type="checkbox" data-chk="${b.id}" aria-label="${esc(T28('Cocher') + ' : ' + dispTitle(b))}" ${SEL.has(b.id) ? 'checked' : ''}></td></tr>`; }, '', `<tr><td class="empty">${aucun425('list')}</td></tr>`);
    fillImgs360($('#tlist')); return renderListBar(); }
  fill361($('#tlist'), list, b => `<tr data-id="${b.id}" class="${b.wish ? 'wish' : ''}${SEL.has(b.id) ? ' chk' : ''}"><td><input type="checkbox" data-chk="${b.id}" aria-label="${esc(T28('Cocher') + ' : ' + dispTitle(b))}" ${SEL.has(b.id) ? 'checked' : ''}></td><td>${fmtIcon323(b)}<b>${esc(dispTitle(b))}</b>${b.unknown ? ' <span class="badge k">à identifier</span>' : ''}</td><td>${esc(b.author)}</td><td>${esc(b.series ? b.series + (b.volume ? ' T' + b.volume : '') : '')}</td><td>${esc(b.type)}</td><td>${esc(genre424(b))}</td><td>${esc(b.publisher)}</td><td>${b.year || ''}</td><td>${eur(b.price, b.priceSource)}</td><td>${b.wish ? 'Souhait' : isLoaned(b) ? `Prêté – ${esc(b.loanTo || '')}${isLate(b) ? ' (retard)' : ''}` : esc(readSt372(b))}</td><td style="color:var(--gold2)">${'★'.repeat(note419(b))}</td><td class="hint">${b.caseId ? esc(locOf(b)) : '—'}</td></tr>`,
    `<tr><th style="width:34px"></th><th data-s="title">Titre</th><th data-s="author">Auteur</th><th data-s="series">Série</th><th>Type</th><th>Genre</th><th>Éditeur</th><th data-s="year">Année</th><th data-s="price">Prix</th><th>Statut</th><th data-s="rating">Note</th><th data-s="shelf">Emplacement</th></tr>`, `<tr><td colspan="12" class="empty">${aucun425('list')}</td></tr>`);
  // V3.35 : colonnes facultatives vides pour tous les livres affichés = masquées (Série, Genre, Éditeur, Année, Prix)
  { const t = $('#tlist'); [[3, 'series'], [5, 'genre'], [6, 'publisher'], [7, 'year'], [8, 'price']].forEach(([n, k]) => t.classList.toggle('h335-' + n, list.length > 0 && !list.some(b => k === 'genre' ? genre424(b) : b[k]))); }
  renderListBar();
}
$('#grid').onclick = e => { const b = e.target.closest('.bk'); if (b) openBook(b.dataset.id); };
$('#tlist').onclick = e => { const ck = e.target.closest('[data-chk]'); if (ck) { ck.checked ? SEL.add(ck.dataset.chk) : SEL.delete(ck.dataset.chk); ck.closest('tr').classList.toggle('chk', ck.checked); renderListBar(); return renderSelBar(); } const th = e.target.closest('th[data-s]'); if (th) { F.sort = th.dataset.s; $('#fSort').value = F.sort; return renderAll(); } const tr = e.target.closest('tr[data-id]'); if (tr) openBook(tr.dataset.id); };

function setView(v) {document.body.classList.toggle('utility-view',v==='wish'||v==='review'); $$('#viewSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v)); if (v === 'lib') { if (SEARCH361.late) renderRoom(); applyView(); }if(typeof run435==='function')run435();if(v==='review')renderReviewQueue18();if(v==='wish')renderWishlist18();if(v==='sug'&&typeof renderSug341==='function')renderSug341();renderCompactFilters19();if(typeof nav355==='function')try{nav355(v);}catch(e){}requestAnimationFrame(()=>$('#viewSeg button.on')?.scrollIntoView({block:'nearest',inline:'nearest'})); }
$('#viewSeg').onclick = e => { const b = e.target.closest('button'); if (b) setView(b.dataset.v); };
/* setupCompactFilters19() est appelée dans js/03_fiche.js, juste après sa définition */
$('#chips').onclick = e => { const c = e.target.closest('.chip'); if (!c) return; F.type = c.dataset.t; renderAll(); };
[['#fStatus', 'status'], ['#fAuthor', 'author'], ['#fGenre', 'genre'], ['#fSort', 'sort']].forEach(([s, k]) => $(s).onchange = e => { F[k] = e.target.value; if (k === 'status' && F.status === '__wish' && !CAM.ghost) { CAM.ghost = true; localStorage.setItem('scanly_ghost', '1'); } renderAll(); });
$('#fReset').onclick = () => { Object.assign(F, {q: '', type: '', status: '', author: '', genre: '', format: '', sort: 'shelf'}); aiHits = null; $('#q').value = ''; $('#fStatus').value = ''; $('#fSort').value = 'shelf'; renderAll(); };
/* V3.61 : pendant la frappe, la pièce n'est plus reconstruite : seuls les livres dont l'état change sont estompés ou mis en valeur.
   Elle est redessinée normalement si la recherche fait changer de meuble ou si ce qui est affiché n'est plus à jour. */
const SEARCH361 = {late: false, fast: 0, full: 0};
function roomSearch361() {
  if (!$('#v-lib').classList.contains('on')) { SEARCH361.late = true; return; } // pièce cachée : à jour quand on y revient (setView)
  if (quickRoom361()) SEARCH361.fast++; else { SEARCH361.full++; renderRoom(); }
}
function quickRoom361() {
  const q = F.q.trim(), groups = caseGroups(), zones = curCase === ALL ? groups : groups.filter(g => g.id === curCase), els = $$('#unit .book');
  if (!els.length || VIEW.key !== curCase + '|' + rt || activeTheme() !== rt || els.length !== zones.reduce((n, g) => n + g.bs.length, 0)) return false;
  const ok = new Map(); zones.forEach(g => g.bs.forEach(b => ok.set(b.id, passF(b) && matchQ(b, q))));
  if (els.some(el => !ok.has(el.dataset.id))) return false;
  if (q && curCase !== ALL && ![...ok.values()].some(Boolean) && groups.some(g => g.bs.some(b => passF(b) && matchQ(b, q)))) return false; // trouvé dans un autre meuble : on y va
  els.forEach(el => { const y = ok.get(el.dataset.id), c = el.classList; if (c.contains('dim') === y) c.toggle('dim', !y); if (c.contains('hit') !== !!(q && y)) c.toggle('hit', !!(q && y)); });
  renderCaseBar(groups); return true;
}
$('#q').oninput = e => { F.q = e.target.value; aiHits = null; clearTimeout(window._qt); window._qt = setTimeout(() => { roomSearch361(); renderCat(); renderList(); renderSeries(); }, 140); };

/* =====================================================================
   SÉRIES & LISTE DE SOUHAITS
   ===================================================================== */
function seriesGroups() {
  const m = new Map();
  books.forEach(b => { if (!b.series) return; const k = norm(b.series); if (!m.has(k)) m.set(k, {key: k, name: b.series, author: '', items: []}); const g = m.get(k); g.items.push(b); if (!g.author && b.author) g.author = b.author; });
  return [...m.values()].map(g => {
    const vn = b => Number(b.volume) || 0; // V3.34 : un tome enregistré en texte (« 3 ») compte comme le tome 3
    const own = new Set(g.items.filter(b => !b.wish && !b.lib338 && vn(b)).map(vn)), wish = new Set(g.items.filter(b => b.wish && vn(b)).map(vn));
    const meta = SMETA[g.key] || {}, max = Math.min(200, Math.max(meta.total || 0, ...g.items.map(vn), 1));
    const miss = []; for (let v = 1; v <= max; v++) if (!own.has(v)) miss.push(v);
    return {...g, own, wish, max, miss, meta};
  }).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}
/* V3.78 : une série n'est « complète » que si le nombre de tomes parus est connu (IA, ou saisi à la main : total378, js/123_v378.js) */
const complete378 = s => !!s.meta.total && !s.miss.length;
/* V3.33 : les filtres (recherche, type, statut, auteur, genre, format, sélection IA) s'appliquent aussi aux séries */
function filterOn333() { return !!(aiHits || (F.q || '').trim() || ['type', 'status', 'author', 'genre', 'format'].some(k => F[k])); }
function pass333(b) { return aiHits ? aiHits.has(b.id) : passF(b) && matchQ(b, F.q); }
function renderSeries() {
  const S0 = seriesGroups(), el = $('#v-series'), fon = filterOn333(), S = fon ? S0.filter(s => s.items.some(pass333)) : S0;
  const dim333 = b => fon && !pass333(b) ? ' dim333' : '';
  const bar333 = fon ? `<div class="f333" role="status">Filtre actif : ${S.length} série${S.length > 1 ? 's' : ''} sur ${S0.length} <button class="lnk" data-freset333>Tout afficher</button></div>` : '';
  if (!S0.length) { el.innerHTML = books.length ? vide425('Aucune série pour l’instant', 'Une série apparaît dès que vous avez deux tomes : la série et le tome se remplissent avec la fiche.', 'add') : debut425('series'); return; }
  if (!S.length) { el.innerHTML = bar333 + '<div class="empty">Aucune série ne correspond au filtre.</div>'; return; }
  const totalMiss = S.reduce((a, s) => a + s.miss.filter(v => !s.wish.has(v)).length, 0);
  el.innerHTML = bar333 + `<div class="stats"><div class="stat"><b>${S.length}</b><span>séries</span></div><div class="stat"><b>${S.filter(complete378).length}</b><span>complètes</span></div><div class="stat g"><b>${S.reduce((a, s) => a + s.miss.length, 0)}</b><span>tomes manquants</span></div><div class="stat"><b>${books.filter(b => b.wish).length}</b><span>souhaits</span></div>
    <div style="display:flex;gap:8px;align-items:center;margin-left:auto;flex-wrap:wrap"><button class="btn s" id="srAI">Nombre de tomes parus (IA)</button><button class="btn s" type="button" data-shop366>En librairie</button><button class="btn g" id="srAllWish" ${totalMiss ? '' : 'disabled'}>Tous les manquants → souhaits (${totalMiss})</button></div></div>
    <p class="hint" style="margin-top:-6px">Clic sur un tome manquant (gris) : ajout à la liste de souhaits. Il apparaît alors en « livre fantôme » à sa place sur l'étagère.</p>${S.some(s => !s.meta.total) ? `<p class="hint" id="inc378" style="margin-top:-6px">${esc(T28('Une série est dite complète quand son nombre de tomes parus est connu : touchez « ✎ Indiquer » sous son nom.'))}</p>` : ''}
    <div class="sgrid">${S.map(s => { const pct = Math.round(s.own.size / s.max * 100);
      return `<div class="scard"><div class="sh"><div><b>${esc(s.name)}</b><div class="hint">${esc(s.author)} · ${s.meta.total ? `${s.meta.total} tomes parus${s.meta.status ? ' · ' + esc(s.meta.status) : ''}${s.meta.m378 ? ` <button type="button" class="lnk tot378" data-tot378="${esc(s.key)}" aria-label="${esc(T28('Modifier le nombre de tomes parus'))}">✎</button>` : ' <i>(IA)</i>'}` : `<span>nombre de tomes parus inconnu</span> <button type="button" class="lnk tot378" data-tot378="${esc(s.key)}">${esc(T28('✎ Indiquer'))}</button>`}</div></div><span class="pc">${s.meta.total ? `${s.own.size}/${s.max}` : `${s.own.size} tome${s.own.size > 1 ? 's' : ''}`}</span></div>
        ${s.meta.total ? `<div class="pbar"><i style="width:${pct}%"></i></div>` : ''}
        <div class="vols">${Array.from({length: s.max}, (_, k) => { const v = k + 1, ob = s.items.find(b => Number(b.volume) === v && !b.wish), wb = s.items.find(b => Number(b.volume) === v && b.wish);
          return ob ? `<span class="vol own${dim333(ob)}" data-open="${ob.id}" title="Tome ${v} – ${esc(ob.title)}" style="background:${colOf(ob)};color:${txtCol(colOf(ob))}">${v}</span>`
            : wb ? `<span class="vol wish${dim333(wb)}" data-open="${wb.id}" title="Tome ${v} – dans votre liste de souhaits">${v}</span>`
            : `<span class="vol miss" data-addwish="${esc(s.key)}|${v}" title="Tome ${v} manquant – clic : ajouter aux souhaits">${v}</span>`; }).join('')}</div>
        ${s.miss.length ? `<div class="hint" style="margin-top:6px">Manquants : ${s.miss.slice(0, 25).join(', ')}${s.miss.length > 25 ? '…' : ''}</div>` : complete378(s) ? '<div class="hint" style="margin-top:6px;color:var(--ok)">Série complète</div>' : `<div class="hint" style="margin-top:6px">${esc(T28('Aucun tome ne manque jusqu’au tome {0}').replace('{0}', s.max))}</div>`}</div>`; }).join('')}</div>`;
}
async function addWish(key, v, batch = false) {
  const s = seriesGroups().find(x => x.key === key); if (!s || s.own.has(v) || s.wish.has(v)) return;
  const lower = s.items.filter(b => b.volume && b.volume < v).sort((a, b) => b.volume - a.volume)[0], upper = s.items.filter(b => b.volume > v).sort((a, b) => a.volume - b.volume)[0];
  const ref = lower || upper || s.items[0];
  const b = newBook({title: `${s.name} – Tome ${v}`, series: s.name, volume: v, author: ref.author, type: ref.type, publisher: ref.publisher, wish: true, status: 'À lire',
    color: ref.color, thickness: ref.thickness, height: ref.height, hU: ref.hU, wU: ref.wU, caseId: ref.caseId || null, row: ref.row || 1, position: (ref.position || 0) + (lower ? .5 : -.5)});
  books.push(b); renumber(b.caseId, b.row);
  await DB.putMany('books', books.filter(x => x.caseId === b.caseId && (x.row || 1) === b.row));
  if (!batch) { if (!CAM.ghost) { CAM.ghost = true; localStorage.setItem('scanly_ghost', '1'); } renderAll(); toast(`Tome ${v} ajouté à votre liste de souhaits`); }
}
async function seriesAI() {
  const S = seriesGroups(); if (!S.length) return; const btn = $('#srAI'); btn.innerHTML = '<span class="spin"></span> Interrogation de l\'IA…';
  try {
    const out = await seriesTotals328(S);   // V3.28 : une seule consigne pour les tomes parus (aussi alertes de parution)
    let n = 0; (Array.isArray(out) ? out : out.series || []).forEach(o => { const s = S[o.i]; if (s && parseInt(o.total) && !(s.meta.m378 && s.meta.total >= parseInt(o.total))) { SMETA[s.key] = {total: parseInt(o.total), status: o.statut || ''}; n++; } });
    localStorage.setItem('scanly_series', JSON.stringify(SMETA)); renderSeries(); toast(`${n} série(s) mise(s) à jour (estimation IA, à vérifier)`);
  } catch (e) { toast(e.message, 4000); btn.textContent = 'Nombre de tomes parus (IA)'; }
}
$('#v-series').onclick = async e => {
  const o = e.target.closest('[data-open]'); if (o) return openBook(o.dataset.open);
  const w = e.target.closest('[data-addwish]'); if (w) { const i = w.dataset.addwish.lastIndexOf('|'); return addWish(w.dataset.addwish.slice(0, i), +w.dataset.addwish.slice(i + 1)); }
  if (e.target.closest('[data-freset333]')) return $('#fReset').click();
  if (e.target.closest('#srAI')) return seriesAI();
  const nt = e.target.closest('[data-tot378]'); if (nt) return total378(nt);
  if (e.target.closest('#srAllWish')) {
    const todo = (filterOn333() ? seriesGroups().filter(s => s.items.some(pass333)) : seriesGroups()).flatMap(s => s.miss.filter(v => !s.wish.has(v)).map(v => [s.key, v])); if (!todo.length) return;
    if (todo.length > 20 && !await ask312(`Ajouter ${todo.length} tomes manquants à votre liste de souhaits ?`)) return;
    for (const [k, v] of todo) await addWish(k, v, true);
    if (!CAM.ghost) { CAM.ghost = true; localStorage.setItem('scanly_ghost', '1'); }
    renderAll(); toast(`${todo.length} tome(s) ajouté(s) à votre liste de souhaits`);
  }
};

/* =====================================================================
   TABLEAU DE BORD
   ===================================================================== */
const PAL = ['#0B1F44', '#D4AF7C', '#64748B', '#2d4f86', '#b8915b', '#9fb0cc', '#7d2a33', '#2c5d4a', '#c9c2b0', '#4f3769'];
const countBy = (arr, f) => { const m = {}; arr.forEach(b => { const k = f(b); if (k != null && k !== '') m[k] = (m[k] || 0) + 1; }); return Object.entries(m).map(([l, v]) => ({l, v})).sort((a, b) => b.v - a.v); };
function barsSVG(data, {color = '#D4AF7C', fmt = v => v} = {}) {
  if (!data.length) return '<div class="hint">Pas encore de données</div>';
  const w = 380, max = Math.max(...data.map(d => d.v), 1), rh = 24, lw = 130, h = data.length * rh + 4;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w + 60}px">${data.map((d, i) => { const bw = (w - lw - 60) * d.v / max;
    return `<text x="${lw - 8}" y="${i * rh + 16}" text-anchor="end" font-size="12" class="bl303" fill="#334">${esc(String(d.l).slice(0, 20))}</text><rect x="${lw}" y="${i * rh + 5}" width="${Math.max(2, bw)}" height="${rh - 9}" rx="3" fill="${color}"${/^#0B1F44$/i.test(color) ? ' class="bn303"' : ''}/><text x="${lw + bw + 6}" y="${i * rh + 16}" font-size="11" class="bv303" fill="#64748B">${fmt(d.v)}</text>`; }).join('')}</svg>`;
}
function donutSVG(data) {
  if (!data.length) return '<div class="hint">Pas encore de données</div>';
  const tot = data.reduce((s, d) => s + d.v, 0), R = 62, r = 38, cx = 72, cy = 72; let a = -Math.PI / 2;
  const P = (ang, rad) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)].map(n => n.toFixed(2));
  const arcs = data.length === 1 ? `<circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="${PAL[0]}" stroke-width="${R - r}"/>` : data.map((d, i) => {
    const a2 = a + 2 * Math.PI * d.v / tot, lg = a2 - a > Math.PI ? 1 : 0, [x1, y1] = P(a, R), [x2, y2] = P(a2, R), [x3, y3] = P(a2, r), [x4, y4] = P(a, r); a = a2;
    return `<path d="M${x1},${y1}A${R},${R} 0 ${lg} 1 ${x2},${y2}L${x3},${y3}A${r},${r} 0 ${lg} 0 ${x4},${y4}Z" fill="${PAL[i % PAL.length]}"/>`; }).join('');
  return `<div style="display:flex;gap:16px;align-items:center"><svg viewBox="0 0 144 144" width="144">${arcs}<text x="72" y="78" text-anchor="middle" font-size="20" font-weight="800" class="dt303" fill="#0B1F44">${tot}</text></svg><div>${data.map((d, i) => `<div class="hint" style="display:flex;align-items:center;gap:6px;margin:2px 0"><i style="width:10px;height:10px;border-radius:2px;background:${PAL[i % PAL.length]};display:inline-block"></i>${esc(d.l)} <b class="dt303">${d.v}</b></div>`).join('')}</div></div>`;
}
/* V3.72 : mêmes doublons que « À vérifier » (dupGroups72 : même ISBN, même série et tome, même titre), « Garder les 2 » et « Valider » compris.
   S'y ajoutent les éditions différentes : même titre et même auteur, ISBN ou éditeur différents. */
function findDuplicates() {
  const D = dupGroups72(), seen = new Set(D.flat().map(b => b.id)), m = new Map(), ok = (a, b) => (a.dupOK72 || []).includes(b.id) || (b.dupOK72 || []).includes(a.id);
  books.filter(b => !b.wish && b.title).forEach(b => { const k = norm(b.title).replace(/\b(tome|t|vol|volume|n)\b/g, '').replace(/\s+/g, ' ').trim() + '|' + (b.volume || '') + '|' + norm(lastName(b)); if (!m.has(k)) m.set(k, []); m.get(k).push(b); });
  const diff = g => new Set(g.map(b => String(b.isbn || '').replace(/\D/g, '')).filter(Boolean)).size > 1 || new Set(g.map(b => norm(b.publisher)).filter(Boolean)).size > 1;
  const E = [...m.values()].filter(g => g.length > 1 && !g.every(b => seen.has(b.id)) && !g.every((b, i) => g.every((o, k) => i === k || ok(b, o))) && diff(g));
  return [...D.map(g => ({kind: diff(g) ? 'edition' : 'doublon', items: g, why: dupWhy72(g)})), ...E.map(g => ({kind: 'edition', items: g}))];
}
function dupGroupHTML(kind, items, why = '') {
  return `<div class="dupg"><span class="badge ${kind === 'doublon' ? 'k' : 'g'}">${kind === 'doublon' ? 'Doublon' : 'Éditions différentes'}</span>${why ? `<span class="hint"> ${esc(why)}</span>` : ''}
    ${items.map(b => `<div class="dupi"><b>${esc(b.title)}${b.volume ? ' – T' + b.volume : ''}</b><span class="hint">${esc(b.author || '')} · ${esc(b.publisher || 'éditeur ?')} · ${b.year || '—'} · ${b.isbn ? 'ISBN ' + esc(b.isbn) : 'sans ISBN'} · ${esc(locOf(b))}</span><span style="margin-left:auto;display:flex;gap:6px"><button class="btn s sm" data-open="${b.id}">Fiche</button><button class="btn k sm" data-del="${b.id}">Supprimer</button></span></div>`).join('')}</div>`;
}
function renderDash() {
  if (!books.length) { $('#v-dash').innerHTML = debut425('dash'); return; }
  const own = books.filter(b => !b.wish && !b.lib338), y = String(new Date().getFullYear()), val = own.reduce((s, b) => s + valOf366(b), 0);
  const loans = own.filter(isLoaned).sort((a, b) => String(a.loanDue || '9').localeCompare(String(b.loanDue || '9'))), late = loans.filter(isLate), unk = own.filter(b => b.unknown);
  const readY = countBy(lus372().map(b => readOf27(b)).filter(r => r.date), r => r.date.slice(0, 4)).sort((a, b) => a.l.localeCompare(b.l));
  const dec = countBy(own.filter(b => b.year), b => Math.floor(b.year / 10) * 10 + 's').sort((a, b) => a.l.localeCompare(b.l));
  const S = seriesGroups(), dups = findDuplicates(), last = localStorage.getItem('scanly_lastsave');
  $('#v-dash').innerHTML = `<div class="stats">
      <div class="stat"><b>${own.length}</b><span>ouvrages</span></div>
      ${val ? `<div class="stat g"><b>${Math.round(val).toLocaleString('fr-FR')} €</b><span>valeur estimée</span></div>` : ''}
      <div class="stat"><b>${lus372().length}</b><span>lus au total${who372()}</span></div>
      <div class="stat"><b>${lus372(y).length}</b><span>lus en ${y}${who372()}</span></div>
      ${S.length ? `<div class="stat"><b>${S.filter(complete378).length}/${S.length}</b><span>séries complètes</span></div>` : ''}
      ${unk.length ? `<div class="stat k adu425"><b>${unk.length}</b><span>à identifier</span></div>` : ''}
      ${loans.length ? `<div class="stat adu425 ${late.length ? 'k' : ''}"><b>${loans.length}</b><span>${late.length ? `prêts en cours (${late.length} en retard)` : 'prêts en cours'}</span></div>` : ''}
      <div class="stat adu425"><b>${last ? new Date(last).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'}) : 'jamais'}</b><span>dernière sauvegarde</span></div>
    </div>
    <div class="dgrid">
      ${unk.length ? `<div class="dcard wide"><h3>Livres à identifier (${unk.length})</h3><p class="hint">Tranches non lues par l'IA lors du scan : ouvrez la fiche pour voir la photo de la tranche et compléter le titre (ou « Identifier avec l'IA »).</p><div style="display:flex;gap:6px;flex-wrap:wrap">${unk.map(b => `<button class="btn s sm" data-open="${b.id}" style="padding:4px">${b.spineImg ? `<img src="${spineURL(b)}" style="height:60px;max-width:26px;object-fit:cover;border-radius:2px">` : '?'}</button>`).join('')}</div></div>` : ''}
      <div class="dcard"><h3>Répartition par type</h3>${donutSVG(countBy(own, b => b.type || 'Autre'))}</div>
      <div class="dcard"><h3>Genres principaux</h3>${barsSVG(countBy(own, b => b.genre).slice(0, 8))}</div>
      <div class="dcard"><h3>Livres lus par année</h3>${barsSVG(readY, {color: '#0B1F44'})}<p class="hint">Basé sur la date « Lu le » (remplie automatiquement quand vous passez un livre en « Lu »).</p></div>
      <div class="dcard"><h3>Époque de publication</h3>${barsSVG(dec, {color: '#64748B'})}</div>
      ${dashValue366()}
      <div class="dcard"><h3>Auteurs les plus présents</h3>${barsSVG(countBy(own, b => (b.author || '').split(',')[0].trim() || null).slice(0, 8), {color: '#b8915b'})}</div>
      <div class="dcard wide"><h3>Prêts en cours (${loans.length})</h3>${loans.length ? `<table class="mini loans418"><tr><th>Ouvrage</th><th>Prêté à</th><th>Depuis le</th><th>Retour prévu</th><th></th></tr>${loans.map(b => `<tr><td><b>${esc(b.title)}</b></td><td data-l="${T28('Prêté à')}">${esc(b.loanTo || '—')}</td><td data-l="${T28('Depuis le')}">${fmtD(b.loanDate)}</td><td data-l="${T28('Retour prévu')}" style="${isLate(b) ? 'color:var(--ko);font-weight:700' : ''}">${fmtD(b.loanDue)}${isLate(b) ? ' – en retard' : ''}</td><td style="text-align:right"><button class="btn s sm" data-open="${b.id}">Fiche</button> <button class="btn g sm" data-ret="${b.id}">Rendu</button></td></tr>`).join('')}</table>` : '<p class="hint">Aucun prêt en cours. Pour prêter un livre : ouvrez sa fiche et renseignez « Prêté à ».</p>'}</div>
      <div class="dcard wide"><h3>Doublons et éditions différentes</h3>${dups.length ? dups.map(g => dupGroupHTML(g.kind, g.items, g.why)).join('') : '<p class="hint">Aucun doublon évident (même ISBN, même tome ou même titre).</p>'}
        <div class="btns" style="margin-top:6px"><button class="btn s" id="dbAI">Analyse IA approfondie (traductions, rééditions, titres différents)</button></div><div style="margin-top:10px">${dupAIhtml}</div></div>
    </div>`;
}
async function dupAI() {
  const own = books.filter(b => !b.wish && b.title).slice(0, 600); if (own.length < 2) return toast('Pas assez d\'ouvrages'); $('#dbAI').innerHTML = '<span class="spin"></span> Analyse en cours…';
  try {
    const out = await gemini([{text: `Voici une bibliothèque (id | titre | auteur | éditeur | année | ISBN). Repère les ouvrages qui sont la MÊME œuvre : doublons exacts, éditions différentes (poche / grand format, réédition, intégrale), traductions ou titres légèrement différents. Ignore les tomes différents d'une même série.
JSON : [{"ids":["id1","id2"],"type":"doublon|edition","raison":"courte explication"}] (liste vide si rien).
${own.map(b => `${b.id} | ${b.title}${b.volume ? ' T' + b.volume : ''} | ${b.author || ''} | ${b.publisher || ''} | ${b.year || ''} | ${b.isbn || ''}`).join('\n')}`}], {task: 'doublons', json: true});
    const groups = (Array.isArray(out) ? out : out.groupes || []).map(g => ({...g, items: (g.ids || []).map(id => books.find(b => b.id === id)).filter(Boolean)})).filter(g => g.items.length > 1);
    dupAIhtml = `<div class="hint" style="margin-bottom:6px"><b>Résultat de l'analyse IA :</b></div>` + (groups.length ? groups.map(g => dupGroupHTML(g.type === 'doublon' ? 'doublon' : 'edition', g.items, g.raison)).join('') : '<p class="hint">L\'IA n\'a trouvé aucun autre doublon.</p>');
  } catch (e) { dupAIhtml = `<p class="hint">${esc(e.message)}</p>`; }
  renderDash();
}
$('#v-dash').onclick = async e => {
  const o = e.target.closest('[data-open]'); if (o) return openBook(o.dataset.open);
  const r = e.target.closest('[data-ret]'); if (r) { const b = books.find(x => x.id === r.dataset.ret); if (!b) return; returnLoan(b); await saveBook(b); renderAll(); return toast(`« ${b.title} » est revenu dans votre bibliothèque`); }
  const d = e.target.closest('[data-del]'); if (d) { const b = books.find(x => x.id === d.dataset.del); if (b) { dupAIhtml = ''; await deleteBooks([b.id], 'Doublon'); } return; }
  if (e.target.closest('#dbAI')) dupAI();
};
function returnLoan(b) { b.status = b.prevStatus && b.prevStatus !== 'Prêté' ? b.prevStatus : (b.readDate ? 'Lu' : 'À lire'); b.loanTo = ''; b.loanDate = ''; b.loanDue = ''; }

