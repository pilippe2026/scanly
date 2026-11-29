/* =====================================================================
   SCANIBOOK V2.59 – redressement livre par livre (« Redresser » de la fiche,
   « Redresser toutes les tranches » des Paramètres, détourage de secours).
   Avant : l'inclinaison était mesurée sur une zone qui débordait sur les livres
   voisins ; un livre penché entre deux livres droits recevait l'angle des voisins.
   Ici chaque livre cherche ses deux bords, parallèles, avec sa propre inclinaison.
   Le découpage d'une étagère au scan fait la même chose (js/06_demarrage.js, own58, V2.59).
   ===================================================================== */
const TILT59 = {r: 14, dmin: 2.5, ratio: .75, wa: .08, cd: 90};
/* Q (pixels, ordre HG, HD, BD, BG) -> quadrilatère avec l'inclinaison propre du livre, ou null si rien de mieux */
function ownTilt59(img, Q) {
  const IW = imgW(img), IH = imgH(img), top = (Q[0][1] + Q[1][1]) / 2, bot = (Q[2][1] + Q[3][1]) / 2, hq = bot - top;
  if (!(hq > 20)) return null;
  const xs = Q.map(p => p[0]), wq = Math.max(2, ((Q[1][0] - Q[0][0]) + (Q[2][0] - Q[3][0])) / 2), mx = Math.max(wq * .5, hq * .05);
  const rx0 = clamp(Math.min(...xs) - mx, 0, IW), rx1 = clamp(Math.max(...xs) + mx, 0, IW), ry0 = clamp(top, 0, IH), ry1 = clamp(bot, 0, IH);
  const k = Math.min(2, 420 / Math.max(1, ry1 - ry0)), w = Math.max(8, Math.round((rx1 - rx0) * k)), h = Math.max(8, Math.round((ry1 - ry0) * k));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d', {willReadFrequently: true});
  cx.drawImage(img, rx0, ry0, rx1 - rx0, ry1 - ry0, 0, 0, w, h);
  const px = cx.getImageData(0, 0, w, h).data, {gx, gy} = sobel(grayOf(cv), w, h);
  const yF = Math.round(h * .12), yb = Math.round(h * .9), ym = h / 2, LB = [];
  const lineSc = (x, tn) => { LB.length = 0; for (let y = yF; y < yb; y += 2) { const xs = Math.round(x + (y - ym) * tn); if (xs < 2 || xs >= w - 2) { LB.push(0); continue; } const o = y * w;
      let v = 0; for (let j = -1; j <= 1; j++) { const q = Math.abs(gx[o + xs + j]); if (q > .8 * Math.abs(gy[o + xs + j]) && q > v) v = q; } LB.push(v); }
    if (LB.length < 20) return 0; LB.sort((p, q) => p - q); return LB[Math.floor(LB.length * .3)] + LB[Math.floor(LB.length * .5)]; };
  // bords actuels, ramenés à la mi-hauteur (coordonnées de travail)
  const toW = p => [(p[0] - rx0) * k, (p[1] - ry0) * k], P = Q.map(toW), edge = (p, q) => { const tn = (q[0] - p[0]) / Math.max(1, q[1] - p[1]); return {x: p[0] + (ym - p[1]) * tn, tn}; };
  const L0 = edge(P[0], P[3]), R0 = edge(P[1], P[2]), a = L0.x, b = R0.x, wS = b - a; if (!(wS > 2)) return null;
  const base = lineSc(a, L0.tn) + lineSc(b, R0.tn), t0 = Math.atan((L0.tn + R0.tn) / 2) / DEG, minW = Math.max(3, h * .018);
  let best = null;
  for (let d = -TILT59.r; d <= TILT59.r; d += .5) { if (Math.abs(d) < TILT59.dmin) continue; const tn = Math.tan((t0 + d) * DEG), pen = 1 - .004 * Math.abs(d);
    let bl = -1, xl = a, br = -1, xr = b;
    for (let x = Math.round(a - wS * .3); x <= Math.round(a + wS * .6); x++) { const v = lineSc(x, tn); if (v > bl) { bl = v; xl = x; } }
    for (let x = Math.round(b - wS * .6); x <= Math.round(b + wS * .3); x++) { const v = lineSc(x, tn); if (v > br) { br = v; xr = x; } }
    if (xr - xl < Math.max(minW * .6, wS * .2)) continue; const v = (bl + br) * pen; if (!best || v > best.v) best = {v, xl, xr, tn, d}; }
  if (!best || best.v < base * TILT59.ratio) return null;
  // affinage au quart de degré
  for (let d = best.d - .25; d <= best.d + .25; d += .5) { const tn = Math.tan((t0 + d) * DEG); for (const [xl, xr] of [[best.xl, best.xr], [best.xl - 1, best.xr - 1], [best.xl + 1, best.xr + 1]]) { const v = (lineSc(xl, tn) + lineSc(xr, tn)) * (1 - .004 * Math.abs(d)); if (v > best.v) Object.assign(best, {v, xl, xr, tn, d}); } }
  // coins de part et d'autre du livre penché : d'une autre couleur (fond, voisin) ; sinon c'est une ligne du dessin de la tranche
  const In = [0, 0, 0, 0], Wd = [0, 0, 0, 0], add = (S, x, y) => { const i = (y * w + x) * 4; S[0] += px[i]; S[1] += px[i + 1]; S[2] += px[i + 2]; S[3]++; };
  for (let y = yF; y < yb; y += 3) { const L = best.xl + (y - ym) * best.tn, R = best.xr + (y - ym) * best.tn, A = a + (y - ym) * L0.tn, Bx = b + (y - ym) * R0.tn, m = (R - L) * .15;
    for (let x = Math.max(1, Math.round(Math.min(A, L))); x <= Math.min(w - 2, Math.round(Math.max(Bx, R))); x++) {
      if (x > L + m && x < R - m) add(In, x, y); else if ((x < L - 1 || x > R + 1) && x >= A && x <= Bx) add(Wd, x, y); } }
  const nb = Math.max(1, wS * (yb - yF) / 3), dc = In[3] && Wd[3] ? Math.hypot(...[0, 1, 2].map(j => In[j] / In[3] - Wd[j] / Wd[3])) : 0;
  if (Wd[3] < nb * TILT59.wa || dc < TILT59.cd) return null;
  const toI = (x, y) => [rx0 + x / k, ry0 + y / k], yT = (top - ry0) * k, yB = (bot - ry0) * k, X = (x0, y) => x0 + (y - ym) * best.tn;
  return {quad: [toI(X(best.xl, yT), yT), toI(X(best.xr, yT), yT), toI(X(best.xr, yB), yB), toI(X(best.xl, yB), yB)], tilt: Math.atan(best.tn) / DEG};
}
(() => {
  const prev = autoQuad;
  autoQuad = function (img, B, tHint = null) { const r = prev(img, B, tHint); try { const o = ownTilt59(img, r.quad); if (o) return o; } catch (e) { console.warn('SCANIBOOK V2.59 redressement', e); } return r; };
})();
