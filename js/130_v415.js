/* =====================================================================
   SCANIBOOK V4.15 – BORDS D'APRÈS LA COULEUR ET LES ÉCRITURES
   Avant, un bord était la ligne la plus nette du voisinage : l'alignement des lettres d'un titre ou le côté d'une
   étiquette pouvaient passer pour le bord du livre, et le cadre coupait la tranche.
   grow415 contrôle chaque côté du cadre :
   1. couleur de fond de la tranche, zone par zone. Une ombre change la clarté, presque pas la teinte : c'est la teinte qui compte ;
   2. un côté est FAUX si, là où il n'y a pas d'écriture, la même couleur continue de l'autre côté sans ligne ni sillon ;
   3. le cadre est alors agrandi jusqu'au premier vrai changement (autre couleur, ligne ou sillon entre deux livres).
   Sans limite sûre (livre noir devant un fond noir), le cadre n'est pas touché.
   ===================================================================== */
'use strict';

const G415 = {H: 420, side: .9, cap: .22, tc: .13, tl: .3, fine: 1, biais: .64};
/* Vue redressée du cadre Q avec une marge : {w, h, x0, x1, y0, y1, l (clarté, log), a, b (teinte, log), inv (vue -> photo)} */
function view415(img, Q) {
  const IW = imgW(img), IH = imgH(img), {hr, wr} = size363(Q); if (!(hr > 30 && wr > 3)) return null;
  const H = Math.round(Math.min(G415.H, hr * 1.5)), W = Math.max(10, Math.round(wr * H / hr)), mx = Math.round(Math.max(W * G415.side, H * .05)), my = Math.round(H * (G415.cap + .05));
  const w = W + 2 * mx, h = H + 2 * my, R = [[mx, my], [mx + W, my], [mx + W, my + H], [mx, my + H]], inv = solveH(R, Q);
  const B = quadBox([[0, 0], [w, 0], [w, h], [0, h]].map(p => ap363(inv, p))); if (!Object.values(B).every(isFinite)) return null;
  const sx = clamp(Math.floor(B.x0), 0, IW - 2), sy = clamp(Math.floor(B.y0), 0, IH - 2), ex = clamp(Math.ceil(B.x1), sx + 2, IW), ey = clamp(Math.ceil(B.y1), sy + 2, IH);
  const f = Math.min(1, 1.3 * H / hr), cw = Math.max(2, Math.round((ex - sx) * f)), ch = Math.max(2, Math.round((ey - sy) * f)), c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingQuality = 'high'; x.drawImage(img, sx, sy, ex - sx, ey - sy, 0, 0, cw, ch);
  const d = x.getImageData(0, 0, cw, ch).data, n = w * h, l = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n), ok = new Uint8Array(n);
  for (let v = 0, j = 0; v < h; v++) for (let u = 0; u < w; u++, j++) {
    const p = ap363(inv, [u + .5, v + .5]), X = (p[0] - sx) * cw / (ex - sx) - .5, Y = (p[1] - sy) * ch / (ey - sy) - .5; if (X < -.5 || Y < -.5 || X > cw - .5 || Y > ch - .5) continue;
    const xa = clamp(Math.floor(X), 0, cw - 2), ya = clamp(Math.floor(Y), 0, ch - 2), fx = clamp(X - xa, 0, 1), fy = clamp(Y - ya, 0, 1), i = (ya * cw + xa) * 4, k = i + cw * 4;
    const m = q => (d[i + q] * (1 - fx) + d[i + 4 + q] * fx) * (1 - fy) + (d[k + q] * (1 - fx) + d[k + 4 + q] * fx) * fy, r = m(0) + 14, g = m(1) + 14, e = m(2) + 14;
    l[j] = Math.log(.3 * r + .59 * g + .11 * e); a[j] = Math.log(r / g); b[j] = Math.log(e / g); ok[j] = 1; }
  return {w, h, x0: mx, x1: mx + W, y0: my, y1: my + H, l, a, b, ok, inv};
}
/* Couleur de fond (la plus présente) dans une zone : {l, a, b, part} */
function bg415(V, xa, xb, ya, yb) {
  const bins = new Map(); let n = 0;
  for (let y = Math.max(0, ya | 0); y < Math.min(V.h, yb); y++) for (let x = xa | 0; x < xb; x++) { const j = y * V.w + x; if (!V.ok[j]) continue; n++;
    const k = Math.round(V.l[j] / .16) * 10000 + Math.round((V.a[j] + 3) / .1) * 100 + Math.round((V.b[j] + 3) / .1), e = bins.get(k) || [0, 0, 0, 0]; e[0]++; e[1] += V.l[j]; e[2] += V.a[j]; e[3] += V.b[j]; bins.set(k, e); }
  if (n < 12) return null; let best = null; bins.forEach(e => { if (!best || e[0] > best[0]) best = e; });
  let c = {l: best[1] / best[0], a: best[2] / best[0], b: best[3] / best[0]}, m = 0;
  for (let it = 0; it < 2; it++) { let sl = 0, sa = 0, sb = 0; m = 0; for (let y = Math.max(0, ya | 0); y < Math.min(V.h, yb); y++) for (let x = xa | 0; x < xb; x++) { const j = y * V.w + x; if (!V.ok[j] || !like415(V, j, c)) continue; m++; sl += V.l[j]; sa += V.a[j]; sb += V.b[j]; } if (m) c = {l: sl / m, a: sa / m, b: sb / m}; }
  return {...c, part: m / n};
}
const like415 = (V, j, c, tl = G415.tl) => Math.abs(V.l[j] - c.l) < tl && Math.hypot(V.a[j] - c.a, V.b[j] - c.b) < G415.tc;
/* Un côté (dir = 1 : droite, −1 : gauche). Rend la nouvelle abscisse, ou null si le bord actuel est bon ou si rien de sûr n'est vu */
function side415(V, Z, dir) {
  const e0 = dir > 0 ? V.x1 : V.x0, W = V.x1 - V.x0, lim = dir > 0 ? V.w - 3 : 2, gap = Math.max(2, Math.round(W * .05)), rows = V.y1 - V.y0;
  // (médiane : quelques lettres posées sur le bord ne comptent pas comme une ligne)
  // part des lignes où la couleur passe à travers x sans rupture / où x porte une ligne ou un sillon / où x est de la couleur du fond
  const at = x => { let both = 0, flat = 0, out = 0, n = 0, ds = 0; const D = [];
    for (let y = V.y0 + 2; y < V.y1 - 2; y++) { const c = Z.at(y); if (!c) continue; const o = y * V.w, i = o + x - dir * gap, q = o + x + dir * gap; if (q < o || q >= o + V.w || !V.ok[q]) continue; n++;
      const A = like415(V, i, c), B = like415(V, q, c); if (B) out++; if (!A || !B) continue; both++;
      const m = (V.l[i] + V.l[q]) / 2; let dv = 0; for (let t = -gap + 1; t < gap; t++) { const g = V.l[o + x + t] - m; if (Math.abs(g) > Math.abs(dv)) dv = g; } D.push(dv); ds += V.l[q] - V.l[i]; if (Math.abs(dv) < .13) flat++; }
    return {both: both / Math.max(1, n), flat: both ? flat / both : 0, out: out / Math.max(1, n), line: both ? Math.abs(median24(D)) : 0, step: both ? Math.abs(ds / both) : 0, n}; };
  const s0 = at(e0); if (s0.n < rows * .3) return null;
  if (G415.log) G415.log.push([dir, 'bord', s0]);
  if (s0.out < .4 || s0.both < .22 || s0.flat < .62 || s0.line > .1 || s0.step > .13) return null;
  // on avance jusqu'au premier vrai changement
  const F = x => share415(V, Z, x);
  const f0 = Math.max(.3, s0.out);
  for (let x = e0 + dir * 2; dir > 0 ? x <= lim - gap : x >= lim + gap; x += dir) {
    const f = F(x); if (f < 0) return null;
    if (f < f0 * .5 && F(x + dir) < f0 * .5 && F(x + 2 * dir) < f0 * .5) { if (Math.abs(x - e0) < Math.max(2, W * .04)) return null; return x - (dir > 0 ? 0 : -1); }
    const s = at(x); if (Math.abs(x - e0) > gap + 1 && s.both > .3 && (s.flat < .3 || s.line > .16)) { // ligne ou sillon : milieu de la ligne
      let bx = x, bv = -1; for (let t = 0; t <= gap + 1; t++) { const q = at(x + dir * t); if (q.line > bv) { bv = q.line; bx = x + dir * t; } } return bx; } }
  return null;
}
/* Bande d'une autre couleur prise dans le cadre (couverture du livre d'à côté, sillon noir ; un dos arrondi plus sombre au bord garde sa teinte et n'est pas touché) : abscisse où commence vraiment la tranche, ou null */
function inner415(V, Z, dir) {
  const e0 = dir > 0 ? V.x1 : V.x0, W = V.x1 - V.x0, F = x => share415(V, Z, x, .75), lim = Math.round(W * .4), P = []; for (let t = 1; t <= lim + 4; t++) P.push(F(dir > 0 ? e0 - t : e0 + t - 1));
  if (P[0] < 0 || P[1] < 0) return null; const top = pct20(P.slice(Math.round(W * .1)).filter(v => v >= 0), .8); if (top < .5) return null;
  let t = 0; while (t < P.length && P[t] < Math.min(.3, top * .4)) t++; if (t < Math.max(2, W * .06) || t >= lim) return null;
  let u = t; while (u < P.length && P[u] < top * .75) u++; if (u - t > Math.max(3, W * .07)) return null;   // la limite doit être franche, pas un bord d'illustration
  const x = Math.round((t + u) / 2); return dir > 0 ? e0 - x : e0 + x;
}
/* V4.74 : couverture du livre lui-même, vue de biais à côté d'une tranche mince. Elle peut occuper plus de la moitié du cadre : la couleur
   la plus présente n'est alors plus celle de la tranche. On part donc du bord opposé. Rend la nouvelle abscisse, seulement si la partie
   gardée est unie sur toute la hauteur et si la partie enlevée est une image (plusieurs couleurs de haut en bas) : un dos fait de deux
   bandes unies reste entier. */
function biais474(V, dir) {
  const e0 = dir > 0 ? V.x1 : V.x0, W = V.x1 - V.x0, H = V.y1 - V.y0, nz = 14, X = k => dir > 0 ? e0 - k : e0 + k - 1, zone = (p, q) => Array.from({length: nz}, (_, i) => bg415(V, Math.min(X(p), X(q)), Math.max(X(p), X(q)) + 1, V.y0 + H * i / nz, V.y0 + H * (i + 1) / nz));
  if (W < 10) return null; const z = zone(Math.round(W * .7), Math.round(W * .95)).map(c => c && c.part > .4 ? c : null); if (z.filter(Boolean).length < nz * .8) return null;
  const Z = {at: y => z[clamp(Math.floor((y - V.y0) / H * nz), 0, nz - 1)]}, P = []; for (let k = 1; k < W * .94; k++) P.push(share415(V, Z, X(k), .75));
  const mean = (p, q) => { const L = P.slice(p, q).filter(v => v >= 0); return L.length ? L.reduce((m, v) => m + v, 0) / L.length : -1; };
  let t = 0; while (t < P.length && P[t] < .35) t++; if (t < W * .3 || t > W * G415.biais) return null;
  let u = t; while (u < P.length && P[u] < .75) u++; if (u - t > Math.max(3, W * .07) || mean(u + 1) < .8 || mean(0, t - 1) > .25) return null;
  const C = zone(2, Math.max(3, t - 1)).filter(Boolean); if (C.length < nz * .7) return null;
  if (Math.max(...C.map(c => C.filter(o => Math.abs(o.l - c.l) < .6 && Math.hypot(o.a - c.a, o.b - c.b) < G415.tc).length)) >= C.length * .75) return null;
  const x = Math.round((t + u) / 2); return dir > 0 ? e0 - x : e0 + x;
}
/* V4.38 : sillon entre deux livres. Un dos bombé (cuir, reliure) change de clarté ET de teinte du bord au milieu : il n'a pas UNE
   couleur de fond. Mais là où deux livres se touchent, il reste un creux sombre, au même endroit sur presque toute la hauteur.
   Rend, pour chaque colonne, la part des zones où elle est au fond d'un tel creux, et le profil {l, a, b} de chaque zone. */
function grooves415(V) {
  if (V.gr) return V.gr; const nz = 16, w = V.w, H = V.y1 - V.y0, W = V.x1 - V.x0, P = [], hit = new Float32Array(w), r = Math.max(3, Math.round(W * .07)), d = Math.max(1, Math.round(W * .02)), mid = [];
  for (let i = 0; i < nz; i++) { const ya = Math.round(V.y0 + H * i / nz), yb = Math.round(V.y0 + H * (i + 1) / nz), q = {l: new Float32Array(w).fill(NaN), a: new Float32Array(w), b: new Float32Array(w)};
    for (let x = 0; x < w; x++) for (const k of ['l', 'a', 'b']) { mid.length = 0; for (let y = ya; y < yb; y++) { const j = y * w + x; if (V.ok[j]) mid.push(V[k][j]); } if (mid.length > (yb - ya) * .6) { mid.sort((m, n) => m - n); q[k][x] = mid[mid.length >> 1]; } }
    P.push(q); const one = new Uint8Array(w);
    for (let x = r; x < w - r; x++) { const v = q.l[x]; let L = -9, R = -9, low = true; for (let t = 1; t <= r; t++) { if (q.l[x - t] > L) L = q.l[x - t]; if (q.l[x + t] > R) R = q.l[x + t]; if (t <= d + 1 && (q.l[x - t] < v || q.l[x + t] < v)) low = false; }
      if (low && Math.min(L, R) - v > .24) for (let t = -d - 1; t <= d + 1; t++) one[x + t] = 1; }
    for (let x = 0; x < w; x++) hit[x] += one[x] / nz; }
  return V.gr = {hit, P};
}
/* Bord ramené (ou repoussé) sur le sillon le plus proche : nouvelle abscisse ou null */
function groove415(V, dir) {
  const {hit, P} = grooves415(V), e0 = dir > 0 ? V.x1 : V.x0, W = V.x1 - V.x0, near = Math.max(2, Math.round(W * .035)), g = Math.max(2, Math.round(W * .06)), at = t => e0 - dir * t;   // t > 0 : vers l'intérieur
  const peak = t => { let k = 0, n = 0, m = 0; for (let u = -near; u <= near; u++) m = Math.max(m, hit[at(t + u)] || 0); for (let u = -near; u <= near; u++) if (hit[at(t + u)] >= m - .01) { k += t + u; n++; } return {v: m, t: Math.round(k / n)}; };
  const col = (x, d) => { const o = {}; for (const k of ['l', 'a', 'b']) o[k] = P.map(q => { const v = []; for (let u = near + 1; u <= near + g; u++) v.push(q[k][x + d * u]); return median24(v); }); return o; };
  if (G415.log) G415.log.push(['sillon', dir, W, Array.from(hit, (v, x) => v >= .5 ? (x - V.x0) + ':' + v.toFixed(2) : '').filter(Boolean).join(' ')]);
  const other = x => { const i = col(x, -dir), o = col(x, dir); let k = 0, n = 0; P.forEach((q, z) => { if (i.a[z] == null || o.a[z] == null) return; n++; if (Math.hypot(i.a[z] - o.a[z], i.b[z] - o.b[z]) > .13 || Math.abs(i.l[z] - o.l[z]) > .45) k++; }); return n > 5 && k / n >= .6; };   // deux livres différents de part et d'autre
  const now = peak(0).v; if (now >= .9) return null;   // déjà sur un sillon franc
  const find = sg => { let m = 0, best = null; for (let t = near + 1; t <= W * .3; t++) m = Math.max(m, hit[at(sg * t)] || 0); if (m < .65 || m < now + .2) return null;
    for (let t = near + 1; t <= W * .3; t++) if (hit[at(sg * t)] >= m - .1) { best = peak(sg * t).t; break; } return best != null && other(at(best)) ? at(best) : null; };
  const v = find(1); if (v != null) return v;
  return now < .3 && !other(e0) ? find(-1) : null;   // rien ne marque le bord actuel : le cadre s'arrête au milieu du dos
}
/* part des lignes où x est de la couleur du fond (zones où ce fond est sûr) */
function share415(V, Z, x, tl) {
  let m = 0, n = 0; for (let y = V.y0 + 2; y < V.y1 - 2; y++) { const c = Z.at(y), j = y * V.w + x; if (!c || x < 0 || x >= V.w || !V.ok[j]) continue; n++; if (like415(V, j, c, tl)) m++; }
  return n > (V.y1 - V.y0) * .3 ? m / n : -1;
}
/* Qualité d'un côté : part des lignes où la tranche s'arrête bien là (0 à 1) */
function sure415(V, Z, dir) {
  const e0 = dir > 0 ? V.x1 : V.x0, W = V.x1 - V.x0, g = Math.max(2, Math.round(W * .05)); let k = 0, n = 0;
  for (let y = V.y0 + 2; y < V.y1 - 2; y++) { const c = Z.at(y); if (!c) continue; const o = y * V.w; let q = 0, u = 0, lo = 9; for (let t = 1; t <= g; t++) { const i = o + e0 - dir * (t + 1), j = o + e0 + dir * (t + 1); if (V.ok[i] && like415(V, i, c)) q++; if (!V.ok[j] || !like415(V, j, c, .22)) u++; }
    for (let t = -2; t <= 2; t++) lo = Math.min(lo, V.l[o + e0 + t]); n++; if (q >= g * .5 && (u >= g * .5 || c.l - lo > .3)) k++; }
  return n ? k / n : 0;
}
/* Lignes du haut ou du bas : part des colonnes où la photo change nettement d'une ligne à l'autre (y = première ligne au-delà) */
function cross415(V, xa, xb, y, g) {
  let k = 0, n = 0; const m = Math.max(1, Math.round((xb - xa) * .1));
  for (let x = xa + m; x < xb - m; x++) { const p = [0, 0, 0], q = [0, 0, 0]; let c = 0;
    for (let t = 1; t <= g; t++) { const i = (y - t - 1) * V.w + x, j = (y + t) * V.w + x; if (i < 0 || j >= V.l.length || !V.ok[i] || !V.ok[j]) continue; c++; p[0] += V.l[i]; p[1] += V.a[i]; p[2] += V.b[i]; q[0] += V.l[j]; q[1] += V.a[j]; q[2] += V.b[j]; }
    if (!c) continue; n++; if (Math.abs(p[0] - q[0]) / c > .22 || Math.hypot(p[1] - q[1], p[2] - q[2]) / c > .13) k++; }
  return n ? k / n : 0;
}
/* Côtés du livre visibles à la ligne y : autre couleur, ou ligne, de part et d'autre (0, 1 ou 2 côtés) */
function flank415(V, xa, xb, y, only) {
  const g = Math.max(2, Math.round((xb - xa) * .07)), o = y * V.w, side = (x, d) => { const p = [0, 0, 0], q = [0, 0, 0]; let n = 0;
    for (let t = 1; t <= g; t++) { const i = o + x - d * t, j = o + x + d * (t + 1); if (x + d * (t + 1) < 0 || x + d * (t + 1) >= V.w || !V.ok[i] || !V.ok[j]) continue; n++; p[0] += V.l[i]; p[1] += V.a[i]; p[2] += V.b[i]; q[0] += V.l[j]; q[1] += V.a[j]; q[2] += V.b[j]; }
    if (!n) return 0; if (Math.abs(p[0] - q[0]) / n > .2 || Math.hypot(p[1] - q[1], p[2] - q[2]) / n > .12) return 1;
    let lo = 9; for (let t = -2; t <= 2; t++) lo = Math.min(lo, V.l[o + x + t]); return Math.min(p[0], q[0]) / n - lo > .15 ? 1 : 0; };
  return only ? side(only < 0 ? xa : xb - 1, only) : side(xa, -1) + side(xb - 1, 1);
}
/* V4.74 : au-delà de y0 (n lignes dans le sens d), un côté du livre a-t-il disparu ? Le fond passe alors sans rupture au-dessus de lui.
   Un voisin plus haut garde l'autre côté visible : il ne prouve pas que le livre continue. */
function perdu474(V, xa, xb, y0, d, n, H) {
  return [-1, 1].some(s => { let r = 0, m = 0, f = 0, k = 0; for (let t = Math.round(H * .05); t < H * .2; t++, m++) r += flank415(V, xa, xb, y0 - d * t, s); for (let t = 0; t < n; t++) { const y = y0 + d * t; if (y < 0 || y >= V.h) break; f += flank415(V, xa, xb, y, s); k++; } return k > 2 && r / m > .8 && f / k < .35; });
}
/* Haut (dir = −1) ou bas (dir = 1) : les deux côtés du livre et sa couleur continuent-ils au-delà du cadre ? */
function end415(V, Z, dir, xa, xb) {
  const e0 = dir > 0 ? V.y1 : V.y0, H = V.y1 - V.y0, W = xb - xa, m = Math.max(1, Math.round(W * .12)), lim = Math.round(H * G415.cap), g = Math.max(2, Math.round(H * .008)), c = Z.end(dir), end = y => cross415(V, xa, xb, y, g);
  // côtés visibles à cette hauteur dans le livre lui-même : sert de référence
  let ref = 0, nr = 0; for (let t = Math.round(H * .03); t < H * .2; t++) { ref += flank415(V, xa, xb, e0 - dir * t); nr++; } ref /= nr; if (ref < .9) return null;
  let here = 0; for (let t = -2; t <= 2; t++) here = Math.max(here, end(e0 + t));
  const col = y => { let k = 0, n = 0; for (let x = xa + m; x < xb - m; x++) { const j = y * V.w + x; if (!V.ok[j]) continue; n++; if (c && Math.hypot(V.a[j] - c.a, V.b[j] - c.b) < G415.tc && V.l[j] - c.l < .3 && V.l[j] - c.l > -1.1) k++; } return n >= (W - 2 * m) * .8 ? k / n : -1; };
  const win = Math.max(4, Math.round(H * .02)), L = []; let sf = 0, sc = 0, stop = -1;
  for (let t = 0; t < lim; t++) { const y = e0 + dir * t; if (y < g + 1 || y >= V.h - g - 1) break; const k = col(y); if (k < 0) break; L.push([flank415(V, xa, xb, y), k]); sf += L[t][0]; sc += k;
    if (t >= win) { sf -= L[t - win][0]; sc -= L[t - win][1]; } if (t >= win - 1 && sf / win < ref * .5) { stop = t - (win >> 1); break; } }
  if (stop < H * .015) return null;
  // fin nette : la ligne la plus franche près de l'endroit où les côtés s'arrêtent
  let by = null, bv = 0; for (let t = Math.max(1, stop - win); t <= stop + win; t++) { const v = end(e0 + dir * t) * (1 - .3 * Math.abs(t - stop) / win); if (v > bv) { bv = v; by = e0 + dir * t; } }
  let mc = 0; for (let t = 0; t < stop && t < L.length; t++) mc += L[t][1]; mc /= Math.min(stop, L.length);
  if (G415.log) G415.log.push([dir > 0 ? 'bas' : 'haut', {ref, here, stop: stop / H, bv, mc}]);
  if (bv < .55 && mc >= .8 && here < .5) { bv = 1; by = e0 + dir * stop; }   // bas arrondi ou dans l'ombre : pas de ligne franche, mais la couleur de la tranche va jusque-là
  if (by == null || bv < .55 || (by - e0) * dir < H * .012) return null;
  // le bord actuel est une vraie fin : on ne le quitte que si la couleur de la tranche reprend au-delà (étiquette)
  if (here > .7 && mc < .5) return null;
  if (dir < 0 && c && Math.hypot(c.a, c.b) < .1 && perdu474(V, xa, xb, e0 - 3, dir, e0 - by - 5, H)) return null;   // V4.74 : sur toute la rallonge, un côté d'un livre blanc, gris ou noir n'existe plus : c'est le mur
  return by;
}
/* V4.74 : petit vide au-dessus (ou au-dessous) d'une tranche unie : le cadre est ramené au ras du livre (4 % de la hauteur au plus).
   Une bande décorative au bout du dos garde les deux côtés du livre visibles : elle n'est pas enlevée. */
function ras474(V, Z, dir, xa, xb) {
  const e0 = dir > 0 ? V.y1 - 1 : V.y0, H = V.y1 - V.y0, m = Math.max(1, Math.round((xb - xa) * .15)), c = Z.end(dir); if (!c) return null;
  const col = t => { const y = e0 - dir * t; let k = 0, n = 0; for (let x = xa + m; x < xb - m; x++) { const j = y * V.w + x; if (!V.ok[j]) continue; n++; if (Math.hypot(V.a[j] - c.a, V.b[j] - c.b) < G415.tc && V.l[j] - c.l > -.2 && V.l[j] - c.l < .55) k++; } return n ? k / n : 0; };
  const lim = Math.round(H * .04), P = []; for (let t = 0; t < lim + 8; t++) P.push(col(t));
  let t = 0; while (t <= lim && P[t] < .35) t++; if (t < 3 || t > lim) return null;
  let u = t; while (u < P.length && P[u] < .75) u++; if (u - t > 4 || u + 3 > P.length || P[u + 1] < .7 || P[u + 2] < .7) return null;
  return perdu474(V, xa, xb, e0 - dir * (t - 1), dir, t, H) ? (dir > 0 ? V.y1 - t : V.y0 + t) : null;
}
/* Cadre contrôlé : {quad, moved: {l, r, t, b}, score} ; quad = Q si rien n'est à corriger. score = netteté des 4 côtés (0 à 4) */
function grow415(img, Q, opt = {}) {
  let q = Q, score = 0, score0 = 0; const moved = {};
  for (let pass = 0; pass < 3; pass++) {
    const V = view415(img, q); if (!V) break; const nz = 14, W = V.x1 - V.x0, H = V.y1 - V.y0, pad = Math.max(1, Math.round(W * .06)), i0 = V.x0 + pad, i1 = V.x1 - pad;
    const z = Array.from({length: nz}, (_, i) => bg415(V, i0, i1, V.y0 + H * i / nz, V.y0 + H * (i + 1) / nz)), all = bg415(V, i0, i1, V.y0, V.y1), near = (p, r) => p && r && Math.hypot(p.a - r.a, p.b - r.b) < G415.tc;
    const sureZ = z.map(c => c && c.part > .4 ? c : null), Z = {at: y => sureZ[clamp(Math.floor((y - V.y0) / H * nz), 0, nz - 1)],
      end: dir => (dir > 0 ? z.slice(-6).reverse() : z.slice(0, 6)).find(c => c && c.part > .35 && near(c, all)) || null};
    const g = Math.max(2, Math.round(H * .008)), sharp = e => { let v = 0; for (let t = -2; t <= 2; t++) v = Math.max(v, cross415(V, V.x0, V.x1, e + t, g)); return v; }, past = (e, dir) => { let v = 0; const m = Math.round(H * .04); for (let t = 3; t < 3 + m; t++) if (e + dir * t >= 0 && e + dir * t < V.h) v += flank415(V, V.x0, V.x1, e + dir * t) / 2; return v / m; };
    const side = dir => { const c = sure415(V, Z, dir), e = dir > 0 ? V.x1 : V.x0; let k = 0; for (let t = -2; t <= 2; t++) k = Math.max(k, grooves415(V).hit[e + t] || 0); return k >= .8 && inner415(V, Z, dir) == null ? Math.max(c, k) : c; };   // V5.08 : le creux sombre entre deux livres ne rend pas juste un cadre qui le contient
    score = side(-1) + side(1) + sharp(V.y0) * (1 - .6 * past(V.y0, -1)) + sharp(V.y1) * (1 - .6 * past(V.y1, 1));
    if (!pass) score0 = score; if (pass === 2) break;
    let l = V.x0, r = V.x1, t = V.y0, b = V.y1, v;
    for (const dir of [-1, 1]) { const k = dir > 0 ? 'r' : 'l'; if (pass && !moved[k]) continue; v = side415(V, Z, dir); if (v == null && !pass) v = groove415(V, dir) ?? inner415(V, Z, dir) ?? biais474(V, dir); if (v == null) continue;
      moved[k] = (moved[k] || 0) + (dir > 0 ? v - V.x1 : V.x0 - v) / W; if (dir > 0) r = v; else l = v; }
    if (r - l < W * .35) { l = V.x0; r = V.x1; }
    if (opt.ends !== false) for (const dir of [-1, 1]) { const k = dir < 0 ? 't' : 'b'; v = (pass ? null : end415(V, Z, dir, l, r)) ?? (moved[k] ? null : ras474(V, Z, dir, l, r)); if (v == null) continue; if (dir < 0) { t = v; moved.t = (moved.t || 0) + (V.y0 - v) / H; } else { b = v; moved.b = (moved.b || 0) + (v - V.y1) / H; } }
    if (l === V.x0 && r === V.x1 && t === V.y0 && b === V.y1) break;
    const IW = imgW(img), IH = imgH(img); q = [[l, t], [r, t], [r, b], [l, b]].map(p => { const o = ap363(V.inv, p); return [clamp(o[0], 0, IW), clamp(o[1], 0, IH)]; });
  }
  return {quad: q, moved: Object.keys(moved).length ? moved : null, score, score0};
}
/* « Détection automatique » : le cadre affiché et la recherche habituelle sont contrôlés tous les deux ; le plus net des deux est gardé.
   Avant, la recherche repartait de zéro et pouvait abîmer un cadre déjà bon. */
function auto415(img, Q, tHint) {
  if (aplat466(Q)) return auto466(img, Q);   // V4.66 : livre couché
  const r = autoQuad(img, quadBox(Q), tHint), a = grow415(img, Q), b = grow415(img, r.quad);
  const k = a.score >= b.score - .12 ? a : b; return {...r, quad: k.quad, score: k.score, gain: k.score - a.score0};   // gain : netteté gagnée sur le cadre de départ
}
/* Au scan : tous les cadres d'une photo. Un cadre agrandi ne peut pas empiéter sur le livre voisin. */
function edges415(img, M) {
  if (window.OFF415) return;
  const mid = (Q, i, j) => (Q[i][0] + Q[j][0]) / 2, wd = Q => (mid(Q, 1, 2) - mid(Q, 0, 3)), old = new Map();
  M.forEach(s => { if (s.spineQ) return; old.set(s, s.Q);
    try { const a = grow415(img, s.Q), b = s.Q0 && s.Q0 !== s.Q ? grow415(img, s.Q0) : null; const g = b && b.score > a.score + .12 ? b : a, fine = size363(s.Q).wr < 34;   // tranche de quelques pixels : la couleur du bord est mêlée à celle du voisin, il faut un gain net
      if (g.moved && g.score > g.score0 + (fine ? G415.fine : .05)) s.Q = g.quad; else if (g === b && !fine) s.Q = b.quad; } catch (e) { console.warn('LibraID V4.15 bords', e); } });
  for (const row of new Set(M.map(s => s.row))) { const L = M.filter(s => s.row === row && !s.spineQ).sort((p, q) => mid(old.get(p), 0, 2) - mid(old.get(q), 0, 2));
    for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i], over = Math.min(mid(p.Q, 1, 2), mid(q.Q, 1, 2)) - Math.max(mid(q.Q, 0, 3), mid(p.Q, 0, 3)); if (over < .2 * Math.min(wd(old.get(p)), wd(old.get(q)))) continue;
      const po = old.get(p), qo = old.get(q); if (mid(p.Q, 1, 2) > mid(po, 1, 2)) p.Q = [p.Q[0], po[1], po[2], p.Q[3]]; if (mid(q.Q, 0, 3) < mid(qo, 0, 3)) q.Q = [qo[0], q.Q[1], q.Q[2], qo[3]]; } }
}

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k415: true, v: ['4.15'], t: 'Cadre qui coupe le titre ou l’étiquette', s: 'Bords trouvés d’après la couleur de la tranche',
  kw: 'detourage cadre bord coupe rogne titre etiquette couleur ombre lettres ecriture tranche detection automatique',
  steps: [{x: 'Le bord d’un livre est cherché là où la couleur de la tranche s’arrête vraiment, même dans l’ombre. Les lettres du titre et les étiquettes ne sont plus prises pour un bord.'},
    {x: 'Pour un livre déjà mal découpé : dans « Ajuster le détourage », touchez « Détection automatique », vérifiez l’aperçu, puis « Appliquer ». Un cadre déjà bon n’est pas déplacé.'},
    {x: 'Pour corriger toute la bibliothèque : Paramètres › Couvertures et fiches › « Redresser toutes les tranches photo ». Un point de restauration est créé avant.', prep: () => settings51('#pStraight'), sel: '#pStraight'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  if (S.some(x => x && x.s415)) return S; const i = S.findIndex(x => x && x.s363);
  S.splice(i >= 0 ? i + 1 : S.length, 0, {s415: true, t: 'Bords d’après la couleur', sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu'],
    x: 'Chaque tranche est suivie jusqu’au bout de sa couleur, même dans l’ombre : le titre et les étiquettes ne sont plus coupés.'});
  return S;
});
/* V4.74 : couverture vue de biais */
if (typeof sujet51 === 'function') sujet51('add', {k474: true, v: ['4.74'], t: 'Couverture visible à côté de la tranche', s: 'Livre mince photographié de côté',
  kw: 'detourage cadre large couverture biais cote mince fin photo inclinee vide haut tranche', steps: [
    {x: 'Quand la photo est prise de côté, la couverture d’un livre mince se voit à côté de sa tranche. LibraID ne garde que la tranche, et retire le petit vide au-dessus du livre.'},
    {x: 'Pour un livre déjà enregistré, ouvrez « Ajuster le détourage » : le cadre plus juste est proposé, « Appliquer » le garde.'},
    {x: 'Pour tous vos livres d’un coup : Paramètres › Couvertures et fiches › « Redresser toutes les tranches photo ».', prep: () => settings51('#pStraight'), sel: '#pStraight'}]});
if (typeof visite41 === 'function') visite41(S => { const v = S.find(s => s && s.s415); if (v && !v.s474) { v.s474 = true; v.x = 'Chaque tranche est suivie jusqu’au bout de sa couleur, même dans l’ombre : le titre et les étiquettes ne sont plus coupés. Une couverture vue de biais n’est plus prise pour la tranche.';   // un seul texte : il est traduit d'un bloc
  } return S; });
/* V5.08 : creux sombre entre deux livres, objet posé devant, tomes presque identiques */
if (typeof sujet51 === 'function') sujet51('add', {k505: true, v: ['5.08'], t: 'Tomes d’une même série, presque identiques', s: 'Aucun tome oublié, cadres ajustés',
  kw: 'detourage cadre tome serie identique semblable oublie manque saute fusion espace sombre ombre album devant', steps: [
    {x: 'Des tranches voisines presque identiques restent des livres distincts, même si l’IA les prend pour un seul. L’ombre entre deux livres n’est plus gardée dans le cadre.'},
    {x: 'Après l’analyse, LibraID signale au-dessus de la photo un espace où un livre a pu être oublié, ou un cadre large comme deux livres. Touchez « Ajouter ce livre » ou « Voir ce cadre ».'},
    {x: 'Une tranche déjà découpée, ou dessinée par LibraID, est gardée entière : « Redresser » et « Détection automatique » ne rognent plus son titre. Les tranches dessinées déjà rognées sont réparées toutes seules.'},
    {x: 'Pour les livres déjà enregistrés : Paramètres › Couvertures et fiches › « Redresser toutes les tranches photo ».', prep: () => settings51('#pStraight'), sel: '#pStraight'}]});
if (typeof visite41 === 'function') visite41(S => { const v = S.find(s => s && s.s415); if (v && !v.s505) { v.s505 = true; v.x = 'Chaque tranche est suivie jusqu’au bout de sa couleur, même dans l’ombre. Les tomes presque identiques restent séparés, et un livre peut-être oublié est signalé au-dessus de la photo.'; } return S; });
