/* =====================================================================
   SCANIBOOK V2.77 – Rafale guidée + fusion des chevauchements.
   Avant : une photo par étagère, prise à la main ; pour une bibliothèque moyenne, il fallait
   beaucoup de photos et de manipulations. « Rafale ×4 » prenait 4 photos à l'aveugle
   (compte à rebours), et les livres vus sur deux photos assemblées apparaissaient deux fois.
   Maintenant :
   1. Rafale guidée (#bRaf77 dans la fenêtre « Scanner », et l'ancien bouton Rafale) :
      l'appareil photo reste ouvert en plein écran ; on longe l'étagère doucement et la photo
      part TOUTE SEULE quand l'image est nette et stable et qu'elle a avancé d'environ 70 %
      depuis la photo précédente (30 % de chevauchement). Un repère doré montre où s'arrête la
      photo précédente ; la photo part quand il atteint la zone verte. Messages : ralentir,
      revenir en arrière (chevauchement perdu), image floue. « ⤵ Autre étagère » prend la
      photo suivante sans exiger de chevauchement (changement d'étagère ou de meuble).
      Le suivi du mouvement est fait sur l'appareil (profils d'image 160 px, ~8 fois par
      seconde), sans IA ni vidéo enregistrée : seules les photos retenues sont analysées.
   2. Fusion des chevauchements (photos de la rafale, et photos importées avec la case
      « assembler ») : chaque photo est lue séparément (plus de limite à 8 photos), puis les
      photos sont recalées entre elles (corrélation d'image, guidée par le suivi de la
      rafale) ; un livre vu sur deux photos n'est gardé qu'une fois (la vue la plus complète
      et la mieux lue, complétée par l'autre) ; les étagères et les positions sont
      renumérotées sur l'ensemble du meuble.
   Performances (règles V2.52/V2.74) : rien dans la pièce 3D ; boucle d'analyse arrêtée dès que
   la rafale est fermée ou l'application cachée. iOS 14.5+ (getUserMedia en application
   installée depuis iOS 13.4).
   ===================================================================== */
'use strict';
const SHOT77 = new Map();            // photo (dataURL) -> {x, y, jump, n} position de l'appareil (en largeurs / hauteurs de photo)
const R77 = {on: false, stream: null, t: 0, run: false, paused: false};
const F77 = {last: null};
const tr77 = s => (typeof T28 === 'function' ? T28(s) : s);

(function css77() {
  const s = document.createElement('style'); s.id = 'css77';
  s.textContent = `
.raf77{position:fixed;top:0;right:0;bottom:0;left:0;z-index:90;background:#000;color:#fff;display:flex;flex-direction:column;-webkit-user-select:none;user-select:none;touch-action:none}
.raf77 video{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:contain;background:#000}
.raf77 .r77-g{position:absolute;pointer-events:none}
.raf77 .r77-line{position:absolute;top:0;bottom:0;width:0;border-left:3px dashed #e8b64a;box-shadow:0 0 6px rgba(0,0,0,.6);display:none}
.raf77 .r77-line.h{left:0;right:0;top:auto;bottom:auto;height:0;width:auto;border-left:0;border-top:3px dashed #e8b64a}
.raf77 .r77-tgt{position:absolute;top:0;bottom:0;width:8%;background:rgba(80,200,120,.22);border:2px solid rgba(80,200,120,.85);border-top:0;border-bottom:0;display:none}
.raf77 .r77-tgt.h{left:0;right:0;top:auto;bottom:auto;width:auto;height:8%;border:2px solid rgba(80,200,120,.85);border-left:0;border-right:0}
.raf77 .r77-top{position:relative;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 10px max(12px,env(safe-area-inset-left));background:linear-gradient(rgba(0,0,0,.75),rgba(0,0,0,0))}
.raf77 .r77-top b{flex:1;font-size:.9375rem;text-shadow:0 1px 3px #000}
.raf77 button.r77-ic{min-width:44px;min-height:44px;border-radius:22px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);color:#fff;font-size:1.125rem;padding:0 12px}
.raf77 .r77-sp{flex:1}
.raf77 .r77-bot{position:relative;padding:10px max(12px,env(safe-area-inset-right)) calc(12px + env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.8) 30%);display:flex;flex-direction:column;gap:8px}
.raf77 .r77-msg{font-size:.9375rem;line-height:1.35;text-align:center;text-shadow:0 1px 3px #000;min-height:2.7em}
.raf77 .r77-msg.warn{color:#ffb4a8}
.raf77 .r77-bar{height:6px;border-radius:3px;background:rgba(255,255,255,.25);overflow:hidden}
.raf77 .r77-bar i{display:block;height:100%;width:0;background:#e8b64a}
.raf77 .r77-bar.ok i{background:#50c878}
.raf77 .r77-bar.ko i{background:#ff6b5a}
.raf77 .r77-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.raf77 .r77-th{display:flex;gap:4px;flex:1;min-width:0;overflow:hidden}
.raf77 .r77-th img{height:46px;width:auto;border-radius:4px;border:1px solid rgba(255,255,255,.5)}
.raf77 .r77-shoot{width:68px;height:68px;border-radius:50%;border:4px solid #fff;background:rgba(255,255,255,.25);flex:none}
.raf77 .r77-shoot:active{background:#fff}
.raf77 .r77-r{flex:1;display:flex;flex-direction:column;align-items:flex-end;gap:6px}
.raf77 .r77-r .btn{min-height:44px}
.raf77 .r77-flash{position:absolute;top:0;right:0;bottom:0;left:0;background:#fff;opacity:0;pointer-events:none}
.raf77 .r77-dot{width:10px;height:10px;border-radius:50%;background:#ff4d4d;display:inline-block;margin-right:6px;vertical-align:middle}
.raf77.paused .r77-dot{background:#999}
.raf77 .r77-mid{flex:1}
#bRaf77{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;margin:8px 0 10px;text-align:left;min-height:48px}
#bRaf77 span{font-weight:400;font-size:.75rem;opacity:.85}
#review .f77{margin:6px 0 0;color:var(--navy)}
@media (orientation:landscape) and (max-height:500px){.raf77 .r77-msg{min-height:0;font-size:.8125rem}.raf77 .r77-th img{height:34px}.raf77 .r77-shoot{width:56px;height:56px}}`;
  document.head.appendChild(s);
})();

/* ---------- Calculs d'image (communs à la rafale et à la fusion) ---------- */
function gray77(src, w, crop) {   // niveaux de gris réduits ; crop = [x, y, w, h] en fractions (facultatif)
  const W = src.naturalWidth || src.videoWidth || src.width, H = src.naturalHeight || src.videoHeight || src.height;
  const c0 = crop || [0, 0, 1, 1], sw = W * c0[2], sh = H * c0[3], h = Math.max(8, Math.round(w * sh / sw));
  const c = gray77.c || (gray77.c = document.createElement('canvas')); c.width = w; c.height = h;
  const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(src, W * c0[0], H * c0[1], sw, sh, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = d[j] * .299 + d[j + 1] * .587 + d[j + 2] * .114;
  return {g, w, h};
}
function prof77(G) {   // profils : moyenne par colonne et par ligne
  const cx = new Float32Array(G.w), cy = new Float32Array(G.h);
  for (let y = 0; y < G.h; y++) { let s = 0; const r = y * G.w; for (let x = 0; x < G.w; x++) { const v = G.g[r + x]; s += v; cx[x] += v; } cy[y] = s / G.w; }
  for (let x = 0; x < G.w; x++) cx[x] /= G.h;
  return {cx, cy};
}
function shift77(P, Q, maxS) {   // décalage s tel que Q[i] ≈ P[i + s] (s > 0 : l'appareil a avancé)
  const n = P.length; let best = {s: 0, c: -2}; const sc = [];
  for (let s = -maxS; s <= maxS; s++) {
    const i0 = Math.max(0, -s), i1 = Math.min(n, n - s); if (i1 - i0 < n * .5) { sc.push(-2); continue; }
    let k = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
    for (let i = i0; i < i1; i++) { const a = P[i + s], b = Q[i]; k++; sa += a; sb += b; saa += a * a; sbb += b * b; sab += a * b; }
    const va = saa - sa * sa / k, vb = sbb - sb * sb / k, c = va > 1e-3 && vb > 1e-3 ? (sab - sa * sb / k) / Math.sqrt(va * vb) : -1;
    sc.push(c); if (c > best.c) best = {s, c};
  }
  const j = best.s + maxS; if (j > 0 && j < sc.length - 1 && sc[j - 1] > -2 && sc[j + 1] > -2) { const a = sc[j - 1], b = sc[j], c = sc[j + 1], den = a - 2 * b + c; if (den < 0) best.s += clamp(.5 * (a - c) / den, -.5, .5); }
  return best;
}
function sharp77(G) {   // netteté = variance du laplacien
  let n = 0, s = 0, ss = 0; const w = G.w, g = G.g;
  for (let y = 1; y < G.h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; n++; s += l; ss += l * l; }
  return n ? ss / n - (s / n) * (s / n) : 0;
}
function ncc77(A, B, ox, oy, st) {   // B posée en (ox, oy) dans A (pixels)
  const x0 = Math.max(0, ox), y0 = Math.max(0, oy), x1 = Math.min(A.w, ox + B.w), y1 = Math.min(A.h, oy + B.h);
  if (x1 - x0 < 4 || y1 - y0 < 4) return {c: -2, f: 0};
  let n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
  for (let y = y0; y < y1; y += st) { const ra = y * A.w, rb = (y - oy) * B.w - ox; for (let x = x0; x < x1; x += st) { const a = A.g[ra + x], b = B.g[rb + x]; n++; sa += a; sb += b; saa += a * a; sbb += b * b; sab += a * b; } }
  const va = saa - sa * sa / n, vb = sbb - sb * sb / n;
  return {c: va > 1e-3 && vb > 1e-3 ? (sab - sa * sb / n) / Math.sqrt(va * vb) : -2, f: (x1 - x0) * (y1 - y0) / (B.w * B.h), fx: (x1 - x0) / B.w, fy: (y1 - y0) / B.h};
}
/* Recalage de deux photos : renvoie où commence la photo B dans la photo A, en fractions de A
   (dx > 0 : B est plus à droite). o = {dx, dy, rx, ry} : position attendue et marge de recherche. */
function register77(imA, imB, o) {
  const lv = [[72, 2], [240, 1]]; let best = null;
  for (let L = 0; L < lv.length; L++) {
    const [w, st] = lv[L], A = gray77(imA, w), B = gray77(imB, w); let cand = [];
    if (!best) { const sx = Math.max(1, Math.round(w * .02)), x0 = Math.round((o.dx - o.rx) * A.w), x1 = Math.round((o.dx + o.rx) * A.w), y0 = Math.round((o.dy - o.ry) * A.h), y1 = Math.round((o.dy + o.ry) * A.h);
      for (let oy = y0; oy <= y1; oy += sx) for (let ox = x0; ox <= x1; ox += sx) cand.push([ox, oy]); }
    else { const cx = Math.round(best.dx * A.w), cy = Math.round(best.dy * A.h), r = Math.ceil(w / lv[L - 1][0]) + 2;
      for (let oy = cy - r; oy <= cy + r; oy++) for (let ox = cx - r; ox <= cx + r; ox++) cand.push([ox, oy]); }
    let b = null;
    for (const [ox, oy] of cand) { const m = ncc77(A, B, ox, oy, st); if (m.fx < .12 || m.fy < .45) continue; const sc = m.c - .08 * (1 - m.f); if (!b || sc > b.sc) b = {sc, c: m.c, f: m.f, ox, oy}; }
    if (!b) return null;
    if (!best && st > 1) { let bb = b; for (let oy = b.oy - 2; oy <= b.oy + 2; oy++) for (let ox = b.ox - 2; ox <= b.ox + 2; ox++) { const m = ncc77(A, B, ox, oy, 1); if (m.fx < .12 || m.fy < .45) continue; const sc = m.c - .08 * (1 - m.f); if (sc > bb.sc) bb = {sc, c: m.c, f: m.f, ox, oy}; } b = bb; }
    best = {dx: b.ox / A.w, dy: b.oy / A.h, c: b.c, f: b.f};
  }
  return best;
}

/* ---------- 1. Rafale guidée ---------- */
const STEP77 = .7, FAR77 = 1.0, MAXSHOTS77 = 40;
function raf77Html() {
  return `<div class="raf77" id="raf77" role="dialog" aria-label="${tr77('Rafale guidée')}">
  <video id="r77v" autoplay playsinline muted></video>
  <div class="r77-g" id="r77g"><i class="r77-tgt" id="r77tgt"></i><i class="r77-line" id="r77line"></i></div>
  <div class="r77-top"><button type="button" class="r77-ic" id="r77x" title="${tr77('Fermer')}">✕</button><b><span class="r77-dot"></span><span id="r77n">${tr77('Rafale guidée')}</span></b>
    <button type="button" class="r77-ic" id="r77p" title="${tr77('Pause')}">⏸</button></div>
  <div class="r77-mid"></div>
  <div class="r77-bot"><div class="r77-msg" id="r77msg">${tr77('Ouverture de l’appareil photo…')}</div>
    <div class="r77-bar" id="r77bar"><i></i></div>
    <div class="r77-row"><div class="r77-th" id="r77th"></div><button type="button" class="r77-shoot" id="r77shoot" title="${tr77('Prendre la photo maintenant')}"></button>
      <div class="r77-r"><button type="button" class="btn s sm" id="r77next">⤵ ${tr77('Autre étagère')}</button><button type="button" class="btn p sm" id="r77done">${tr77('Terminer')}</button></div></div></div>
  <div class="r77-flash" id="r77flash"></div></div>`;
}
async function openRaf77() {
  if ($('#raf77')) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(tr77('Rafale guidée impossible : cet appareil ne donne pas accès à la caméra dans le navigateur.'), 5000); return; }
  if (typeof stopCam === 'function') stopCam();
  document.body.insertAdjacentHTML('beforeend', raf77Html());
  Object.assign(R77, {on: true, run: false, paused: false, x: 0, y: 0, last: null, prev: null, steady: 0, lostN: 0, lost: false, jump: true, next: false, sharpRef: 0, n: 0, msgK: '', t0: Date.now(), stable0: 0});
  $('#r77x').addEventListener('click', () => closeRaf77());
  $('#r77done').addEventListener('click', () => closeRaf77());
  $('#r77shoot').addEventListener('click', () => capture77(true));
  $('#r77next').addEventListener('click', () => { R77.next = true; R77.nextAt = Date.now() + 900; say77(tr77('Placez-vous devant l’étagère suivante (à gauche) et tenez l’appareil immobile : la photo part toute seule.')); });
  $('#r77p').addEventListener('click', () => { R77.paused = !R77.paused; $('#raf77').classList.toggle('paused', R77.paused); $('#r77p').textContent = R77.paused ? '▶' : '⏸'; if (!R77.paused) { R77.prev = null; R77.jump = true; } say77(R77.paused ? tr77('En pause. ▶ pour reprendre.') : tr77('Reprise : tiens l’appareil immobile un instant.')); });
  window.addEventListener('resize', place77);
  const v = $('#r77v'); v.addEventListener('loadedmetadata', place77);
  try {
    let st = null;
    try { st = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 3840}, height: {ideal: 2160}}, audio: false}); }
    catch (e) { if (e && e.name === 'NotAllowedError') throw e; st = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 1920}, height: {ideal: 1080}}, audio: false}); }
    if (!R77.on) { st.getTracks().forEach(t => t.stop()); return; }
    R77.stream = st; v.srcObject = st; try { await v.play(); } catch (e) {}
    say77(tr77('Cadrez le DÉBUT de l’étagère (à gauche), d’assez près pour lire les tranches. La 1re photo part toute seule dès que l’image est stable et nette.'));
    R77.run = true; loop77();
  } catch (e) { closeRaf77(true); toast(tr77('Caméra inaccessible') + ' : ' + (e && e.name === 'NotAllowedError' ? tr77('autorisation refusée') : (e && e.message || e)), 4500); }
}
function closeRaf77(silent) {
  R77.on = false; R77.run = false; clearTimeout(R77.t);
  if (R77.stream) { R77.stream.getTracks().forEach(t => t.stop()); R77.stream = null; }
  window.removeEventListener('resize', place77);
  const el = $('#raf77'); if (el) el.remove();
  if (silent) return;
  const n = R77.n || 0;
  if (n > 1 && $('#sMerge')) { $('#sMerge').checked = true; }
  if (n) toast(n > 1 ? `${n} ${tr77('photos prises : les livres vus sur deux photos ne seront gardés qu’une fois')}` : tr77('1 photo prise'), 4000);
}
function place77() {   // le repère suit la zone réellement affichée de la vidéo (object-fit: contain)
  const v = $('#r77v'), g = $('#r77g'); if (!v || !g || !v.videoWidth) return;
  const W = v.clientWidth, H = v.clientHeight, k = Math.min(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k;
  Object.assign(g.style, {left: (W - w) / 2 + 'px', top: (H - h) / 2 + 'px', width: w + 'px', height: h + 'px'});
}
function say77(t, warn) { const m = $('#r77msg'); if (!m) return; if (m.textContent !== t) m.textContent = t; m.classList.toggle('warn', !!warn); }
function loop77() {
  if (!R77.run) return;
  R77.t = setTimeout(loop77, 110);
  if (R77.paused || document.hidden) return;
  try { tick77(); } catch (e) { console.warn('rafale77', e); }
}
function tick77() {
  const v = $('#r77v'); if (!v || !v.videoWidth || v.readyState < 2) return;
  const G = gray77(v, 160), P = prof77(G), S = sharp77(gray77(v, 360, [.2, .2, .6, .6]));
  let mv = 0;
  if (R77.prev) {
    const a = shift77(R77.prev.cx, P.cx, Math.round(G.w * .3)), b = shift77(R77.prev.cy, P.cy, Math.round(G.h * .3));
    if (a.c < .4 && b.c < .4) { if (++R77.lostN >= 2) { R77.lost = true; R77.jump = true; } }
    else { R77.lostN = 0; R77.x += a.s / G.w; R77.y += b.s / G.h; mv = Math.max(Math.abs(a.s / G.w), Math.abs(b.s / G.h)); }
  }
  R77.prev = P;
  R77.sharpRef = Math.max(S, R77.sharpRef * .985);
  const sharp = S >= R77.sharpRef * .55 && S > 4, still = mv < .012;
  R77.steady = still && !R77.lostN ? R77.steady + 1 : 0;
  const L = R77.last, ax = L ? R77.x - L.x : 0, ay = L ? R77.y - L.y : 0, adv = Math.max(Math.abs(ax), Math.abs(ay));
  guide77(L, ax, ay, adv);
  if (R77.n >= MAXSHOTS77) return say77(tr77('40 photos : touchez « Terminer » pour lancer la reconnaissance, puis recommencez pour la suite.'), true);
  if (R77.lost && R77.steady < 3) return say77(tr77('Repère perdu : bouge plus doucement. La photo suivante partira quand l’image sera stable.'), true);
  if (!L || R77.next || R77.lost) {   // 1re photo, autre étagère ou repère perdu : dès que l'image est stable
    if (R77.next && Date.now() < R77.nextAt) return;
    if (R77.steady >= 4 && sharp) return capture77(false);
    if (R77.steady >= 3 && !sharp) say77(tr77('Image floue : approchez-vous un peu ou attendez la mise au point.'), true);
    return;
  }
  if (adv > FAR77) return say77(tr77('Trop loin : reviens un peu en arrière pour garder un morceau de la photo précédente.'), true);
  if (adv >= STEP77) {
    if (R77.steady >= 2 && sharp) return capture77(false);
    return say77(mv >= .012 ? tr77('Ralentis et tiens l’appareil immobile : la photo part dès que l’image est nette.') : tr77('Image floue : attends la mise au point.'), true);
  }
  say77(adv < .08 ? tr77('Glissez doucement le long de l’étagère (vers la droite) : la photo suivante part quand le repère doré atteint la zone verte.') : `${tr77('Continuez…')} ${Math.round(adv / STEP77 * 100)} %`);
}
function guide77(L, ax, ay, adv) {
  const ln = $('#r77line'), tg = $('#r77tgt'), bar = $('#r77bar'); if (!ln || !tg || !bar) return;
  bar.querySelector('i').style.width = Math.min(100, Math.round(adv / STEP77 * 100)) + '%';
  bar.className = 'r77-bar' + (adv > FAR77 ? ' ko' : adv >= STEP77 ? ' ok' : '');
  if (!L || R77.lost || R77.next || adv < .02) { ln.style.display = 'none'; tg.style.display = 'none'; return; }
  const hz = Math.abs(ax) >= Math.abs(ay), d = hz ? ax : ay, p = d > 0 ? 1 - d : -d, t = d > 0 ? 1 - STEP77 : STEP77;
  ln.className = 'r77-line' + (hz ? '' : ' h'); tg.className = 'r77-tgt' + (hz ? '' : ' h');
  ln.style.display = p >= 0 && p <= 1 ? 'block' : 'none'; tg.style.display = 'block';
  if (hz) { ln.style.left = (p * 100) + '%'; ln.style.top = '0'; tg.style.left = ((d > 0 ? t - .08 : t) * 100) + '%'; tg.style.top = '0'; }
  else { ln.style.top = (p * 100) + '%'; ln.style.left = '0'; tg.style.top = ((d > 0 ? t - .08 : t) * 100) + '%'; tg.style.left = '0'; }
}
function capture77(manual) {
  const v = $('#r77v'); if (!v || !v.videoWidth || R77.n >= MAXSHOTS77) return;
  const url = resize(v, 2560, .9);
  SHOT77.set(url, {x: R77.x, y: R77.y, jump: !!(R77.jump || !R77.last), n: R77.n, manual: !!manual});
  shots.push(url); if (typeof renderShots === 'function') renderShots();
  R77.last = {x: R77.x, y: R77.y}; R77.n++; R77.jump = false; R77.lost = false; R77.next = false; R77.steady = 0;
  const f = $('#r77flash'); if (f && f.animate) f.animate([{opacity: .8}, {opacity: 0}], 260);
  try { navigator.vibrate && navigator.vibrate(30); } catch (e) {}
  const th = $('#r77th'); if (th) { th.insertAdjacentHTML('afterbegin', `<img src="${url}" alt="">`); while (th.children.length > 4) th.lastElementChild.remove(); }
  const n = $('#r77n'); if (n) n.textContent = R77.n + ' ' + tr77(R77.n > 1 ? 'photos' : 'photo');
  say77(R77.n === 1 ? tr77('1re photo prise ! Glissez doucement vers la droite le long de l’étagère.') : tr77('Photo prise. Continuez de glisser doucement.'));
}
// L'ancien bouton « Rafale ×4 » ouvre maintenant la rafale guidée
burst = function () { return openRaf77(); };

/* ---------- 2. Fusion des chevauchements ---------- */
async function fuse77(meta) {
  const used = [...new Set(detected.map(d => d._shot).filter(v => v != null && shots[v]))].sort((a, b) => a - b);
  const res = {photos: used.length, merged: 0, reg: 0, prior: 0, none: 0, rows: 0}, t0 = performance.now(); F77.last = res;
  if (used.length < 2) return res;
  const imgs = {}; for (const si of used) imgs[si] = await srcToImg(shots[si]);
  const ratio = si => (imgs[si].naturalHeight || 1) / (imgs[si].naturalWidth || 1);
  // position de chaque photo, en unités « largeur de photo = 1000 »
  const P = {}; P[used[0]] = {x: 0, y: 0};
  for (let k = 1; k < used.length; k++) {
    const a = used[k - 1], b = used[k], ma = meta[a], mb = meta[b];
    const prior = ma && mb && !mb.jump ? {dx: mb.x - ma.x, dy: (mb.y - ma.y)} : null;
    let r = null;
    try { r = prior ? register77(imgs[a], imgs[b], {dx: prior.dx, dy: prior.dy, rx: .14, ry: .14}) : register77(imgs[a], imgs[b], ma && mb ? {dx: 0, dy: 0, rx: .95, ry: .6} : {dx: .5, dy: 0, rx: .45, ry: .25}); } catch (e) { console.warn(e); }
    let dx, dy;
    if (r && r.c >= .5) { dx = r.dx; dy = r.dy; res.reg++; }
    else if (prior) { dx = prior.dx; dy = prior.dy; res.prior++; }
    else if (ma && mb) { dx = 0; dy = 1.05; res.none++; }   // sautée : nouvelle bande, en dessous
    else { dx = 1.02; dy = 0; res.none++; }   // photos importées sans chevauchement reconnu : côte à côte
    P[b] = {x: P[a].x + dx * 1000, y: P[a].y + dy * 1000 * ratio(a)};
  }
  res.pos = used.map(si => [si, Math.round(P[si].x), Math.round(P[si].y)]);
  // cadres de chaque livre sur l'ensemble du meuble
  const G = d => { const p = P[d._shot], bx = d._box, r = ratio(d._shot) * 1000; if (!p) return null;
    if (!bx) return {x0: p.x + 450, x1: p.x + 550, y0: p.y + r * .4, y1: p.y + r * .6, nob: true};
    return {x0: p.x + bx[1], x1: p.x + bx[3], y0: p.y + bx[0] / 1000 * r, y1: p.y + bx[2] / 1000 * r, edge: bx[1] < 12 || bx[3] > 988}; };
  detected.forEach(d => { d._g77 = G(d); });
  const L = detected.filter(d => d._g77);
  // doublons : même livre vu sur deux photos différentes
  const par = new Map(L.map(d => [d, d])), shotsOf = new Map(L.map(d => [d, new Set([d._shot])]));
  const find = d => { while (par.get(d) !== d) { par.set(d, par.get(par.get(d))); d = par.get(d); } return d; };
  const ov = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
  const same = (a, b) => a.title && b.title && (keyOf(a) === keyOf(b) || norm(a.title) === norm(b.title) || sim(a.title, b.title) >= .6 && (!a.volume || !b.volume || a.volume === b.volume));
  const differ = (a, b) => a.title && b.title && !same(a, b);
  const pairs = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; if (a._shot === b._shot || a._g77.nob || b._g77.nob) continue;
    const A = a._g77, B = b._g77, wa = A.x1 - A.x0, wb = B.x1 - B.x0, ha = A.y1 - A.y0, hb = B.y1 - B.y0;
    const vo = ov(A.y0, A.y1, B.y0, B.y1) / Math.max(1, Math.min(ha, hb)); if (vo < .5) continue;
    const ho = ov(A.x0, A.x1, B.x0, B.x1) / Math.max(1, Math.min(wa, wb)), dc = Math.abs((A.x0 + A.x1) - (B.x0 + B.x1)) / 2;
    let sc = 0;
    if (same(a, b) && dc < 1.5 * Math.max(wa, wb) + 25) sc = 2 + ho;
    else if (ho >= .5 && !(differ(a, b) && ho < .85)) sc = ho;
    if (sc) pairs.push([sc, a, b]);
  }
  pairs.sort((p, q) => q[0] - p[0]);
  for (const [, a, b] of pairs) { const ra = find(a), rb = find(b); if (ra === rb) continue;
    const sa = shotsOf.get(ra), sb = shotsOf.get(rb); if ([...sa].some(s => sb.has(s))) continue;   // jamais deux livres d'une même photo
    par.set(rb, ra); sb.forEach(s => sa.add(s)); }
  const groups = new Map(); L.forEach(d => { const r = find(d); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(d); });
  const score = d => (d.title ? 3 : 0) + (+d.confidence || 0) + (d._g77.edge ? -2 : 0) + (d.spineImg ? .3 : 0) + Math.min(1, (d._g77.x1 - d._g77.x0) / 60) * .3;
  const drop = new Set();
  groups.forEach(G2 => { if (G2.length < 2) return; G2.sort((a, b) => score(b) - score(a)); const k = G2[0];
    for (const o of G2.slice(1)) { ['author', 'series', 'volume', 'publisher', 'isbn'].forEach(f => { if ((k[f] == null || k[f] === '') && o[f] != null && o[f] !== '') k[f] = o[f]; });
      if (k.unknown && o.title) Object.assign(k, {title: o.title, unknown: false, confidence: o.confidence});
      drop.add(o); res.merged++; } });
  if (drop.size) for (let i = detected.length - 1; i >= 0; i--) if (drop.has(detected[i])) detected.splice(i, 1);
  // étagères : rangées de chaque photo regroupées par hauteur sur le meuble
  const rg = new Map(); detected.forEach(d => { if (!d._g77) return; const k = d._shot + ':' + (d.row || 1); if (!rg.has(k)) rg.set(k, []); rg.get(k).push(d); });
  const hs = detected.filter(d => d._g77 && !d._g77.nob && !d.couche466).map(d => d._g77.y1 - d._g77.y0).sort((a, b) => a - b), hm = hs.length ? hs[hs.length >> 1] : 200;
  const R = [...rg.values()].map(ds => { const box = (D => D.some(d => !d.couche466) ? D.filter(d => !d.couche466) : D)(ds.filter(d => !d._g77.nob)), use = box.length ? box : ds; return {ds, yc: use.reduce((s, d) => s + (d._g77.y0 + d._g77.y1) / 2, 0) / use.length}; }).sort((a, b) => a.yc - b.yc);
  const clusters = []; R.forEach(g => { const c = clusters[clusters.length - 1]; if (c && Math.abs(g.yc - c.yc) < hm * .5) { c.items.push(g); c.yc = c.items.reduce((s, x) => s + x.yc, 0) / c.items.length; } else clusters.push({yc: g.yc, items: [g]}); });
  clusters.forEach((c, ri) => { const ds = c.items.flatMap(g => g.ds).sort((a, b) => (a._g77.x0 + a._g77.x1) - (b._g77.x0 + b._g77.x1)); ds.forEach((d, pi) => { d.row = ri + 1; d.position = pi + 1; }); });
  res.rows = clusters.length;
  detected.forEach(d => delete d._g77);
  // « déjà présent » : seulement face à la bibliothèque ou à un autre livre de ce scan
  detected.sort((a, b) => a.row - b.row || a.position - b.position);
  const I480 = index480(possede480()); detected.forEach((d, i) => { const dup = !!d.title && (!!I480.trouve(d) || detected.slice(0, i).some(x => x.title && keyOf(x) === keyOf(d))); if (dup !== d._dup) { d._dup = dup; d._sel = !dup; } });
  REV38.merge = true; prows38(); REV38.base = 1; rows38(); res.ms = Math.round(performance.now() - t0);
  return res;
}
{ const o = analyze; analyze = async function () {
    const mg = $('#sMerge'), merge = mg && mg.checked && shots.length > 1;
    if (!merge) return o.apply(this, arguments);
    const meta = shots.map(s => SHOT77.get(s) || null);
    mg.checked = false; let r;
    try { r = await o.apply(this, arguments); } finally { mg.checked = true; }
    // les photos redressées (V2.36) gardent la position mesurée par la rafale
    shots.forEach((s, i) => { if (meta[i] && !SHOT77.has(s)) SHOT77.set(s, meta[i]); });
    if (!detected.length) return r;
    let res = null; try { res = await fuse77(meta); } catch (e) { console.warn('fusion77', e); }
    if (res && res.photos > 1) { const m = $('#sMsg'); if (m) m.textContent += ` · ${res.photos} ${tr77('photos assemblées')}${res.merged ? `, ${res.merged} ${tr77(res.merged > 1 ? 'livres vus sur deux photos gardés une seule fois' : 'livre vu sur deux photos gardé une seule fois')}` : ''}`; }
    renderReview(true);
    return r; }; }
{ const o = renderReview; renderReview = function () { const r = o.apply(this, arguments); const R = F77.last, h = $('#review .hint');
    if (R && R.photos > 1 && h && detected.length && !$('#review .f77')) h.insertAdjacentHTML('afterend', `<p class="hint f77">${I424('join')} ${R.photos} ${tr77('photos assemblées en un seul meuble')}${R.merged ? ` · ${R.merged} ${tr77(R.merged > 1 ? 'livres vus sur deux photos gardés une seule fois' : 'livre vu sur deux photos gardé une seule fois')}` : ''} · ${tr77('étagères et positions numérotées sur l’ensemble')}.</p>`);
    return r; }; }

/* ---------- Bouton dans la fenêtre « Scanner » ---------- */
{ const o = openScan; openScan = function () { F77.last = null; const r = o.apply(this, arguments);
    const grid = $('#mbox .scan-grid');
    if (grid && !$('#bRaf77')) { grid.insertAdjacentHTML('beforebegin', `<button type="button" class="btn p" id="bRaf77">${I424('film')} ${tr77('Rafale guidée')}<span>${tr77('Longez l’étagère : les photos partent toutes seules, avec le bon chevauchement')}</span></button>`);
      $('#bRaf77').addEventListener('click', () => { openRaf77(); }); }
    const bb = $('#burstBtn'); if (bb) { bb.textContent = tr77('Rafale guidée'); bb.title = tr77('Photos automatiques en longeant l’étagère'); }
    const mg = $('#sMerge'); if (mg && mg.parentElement && !mg.parentElement.dataset.l77) { mg.parentElement.dataset.l77 = '1'; mg.parentElement.lastChild.textContent = ' ' + tr77('Ces photos se chevauchent (un même meuble) : les assembler et ne garder qu’une fois les livres vus sur deux photos'); }
    return r; }; }
document.addEventListener('visibilitychange', () => { if (document.hidden && R77.on) R77.prev = null; });

/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, add = T.find(t => t.k === 'add');
    const openS = () => { if (!$('#bRaf77') && typeof openScan === 'function' && cfg.key) openScan(); };
    if (add && add.topics && !add.topics.some(x => x.k77)) {
      const i = add.topics.findIndex(x => x.t === 'Photographier une étagère');
      add.topics.splice(i + 1, 0, {k77: true, t: 'Rafale guidée', s: 'Les photos partent toutes seules en longeant l’étagère', v: ['2.77'],
        kw: 'rafale guidee automatique photos auto video panoramique panorama chevauchement assembler doublon fusion longer glisser bibliotheque entiere rapide vite plusieurs etageres',
        steps: [
          {x: 'Dans la fenêtre « Scanner », « Rafale guidée » ouvre l’appareil photo en plein écran. Cadrez le début de l’étagère (à gauche), d’assez près pour lire les tranches : la 1re photo part toute seule dès que l’image est stable et nette.', prep: openS, sel: ['#bRaf77', '#fabCam', '#hScan']},
          {x: 'Glissez ensuite doucement vers la droite : un repère doré montre où s’arrête la photo précédente. Quand il atteint la zone verte (environ 70 % d’avance, 30 % de chevauchement), la photo suivante part seule. Si vous allez trop loin ou trop vite, un message vous demande de revenir un peu ou de ralentir.', prep: openS, sel: ['#bRaf77']},
          {x: '« ⤵ Autre étagère » : placez-vous devant l’étagère suivante ; la photo part sans exiger de chevauchement. Le gros bouton blanc prend une photo tout de suite, ⏸ met en pause, « Terminer » revient à la fenêtre « Scanner » avec toutes les photos.', prep: openS, sel: ['#bRaf77']},
          {x: 'À l’analyse, les photos sont assemblées : un livre vu sur deux photos n’est gardé qu’une fois (la vue la plus lisible), et les étagères et positions sont numérotées sur tout le meuble. Cela marche aussi avec des photos importées si la case « Ces photos se chevauchent » est cochée.', prep: openS, sel: ['#sMerge', '#bRaf77']}]});
    }
    const p = T.flatMap(t => t.topics || []).find(x => x.t === 'Photographier une étagère');
    if (p && !p.s77) { p.s77 = true; p.v = [...new Set([...(p.v || []), '2.77'])]; p.kw += ' rafale guidee automatique chevauchement';
      p.steps = [...p.steps, {x: 'Depuis la V2.77, pour une grande bibliothèque, préférez « Rafale guidée » : vous longez l’étagère et les photos partent toutes seules, avec le bon chevauchement ; les livres vus deux fois ne sont gardés qu’une fois.', prep: openS, sel: ['#bRaf77', '#fabCam', '#hScan']}]; }
    return T;
  });
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, d = S.find(s => s.t === 'Ajouter des livres');
    if (d && !/Rafale guidée/.test(d.x)) d.x += ' Pour toute une bibliothèque, la « Rafale guidée » prend les photos toute seule pendant que vous longez les étagères.';
    return S;
  });
}
