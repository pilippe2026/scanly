/* =====================================================================
   SCANIBOOK V3.63 – PHOTO REDRESSÉE ET TAILLES PAR FORMAT
   1. rect363 : avant le découpage, la photo est remise « de face ». Les bords des planches et des livres donnent
      l'inclinaison de l'appareil et la perspective (photo prise de côté, d'en haut ou d'en bas) ; le découpage et la
      lecture se font sur la photo redressée, puis les cadres sont reportés sur la photo d'origine.
   2. sizes363 : la taille d'un livre ne dépend plus de la photo. Avant, la hauteur médiane de CHAQUE photo valait 170 :
      une photo de BD et une photo de poches donnaient la même hauteur. Ici l'échelle (pixels par cm) est déduite des
      formats connus présents sur la photo, puis chaque livre est ramené au format courant le plus proche.
   ===================================================================== */
'use strict';

/* ---------- 1. Photo redressée ---------- */
/* Droites longues proches de l'horizontale (vert = false) ou de la verticale (vert = true). u = le long de la droite, v = en travers :
   v = c + s·(u − u0). Le logarithme de la clarté rend le résultat indépendant de l'éclairage. */
function lines363(L, w, h, vert) {
  const U = vert ? h : w, V = vert ? w : h, u0 = U / 2, at = vert ? (u, v) => L[u * w + v] : (u, v) => L[v * w + u];
  const P = [], SM = .3, ST = .004, NS = Math.round(2 * SM / ST) + 1, off = Math.ceil(SM * u0) + 2, NC = V + 2 * off;
  for (let u = 1; u < U - 1; u += 2) for (let v = 1; v < V - 1; v++) {
    const dv = at(u - 1, v + 1) + 2 * at(u, v + 1) + at(u + 1, v + 1) - at(u - 1, v - 1) - 2 * at(u, v - 1) - at(u + 1, v - 1), a = Math.abs(dv); if (a < .22) continue;
    const du = at(u + 1, v - 1) + 2 * at(u + 1, v) + at(u + 1, v + 1) - at(u - 1, v - 1) - 2 * at(u - 1, v) - at(u - 1, v + 1), s = -du / dv; if (Math.abs(s) > SM) continue;
    P.push(u, v, s); }
  const acc = new Uint16Array(NS * NC), n = P.length / 3, used = new Uint8Array(n), R = Math.round(.03 / ST);
  const vote = (i, sg) => { const u = P[3 * i] - u0, v = P[3 * i + 1], k0 = Math.round((P[3 * i + 2] + SM) / ST);
    for (let k = Math.max(0, k0 - R); k <= Math.min(NS - 1, k0 + R); k++) acc[k * NC + Math.round(v - (k * ST - SM) * u) + off] += sg; };
  for (let i = 0; i < n; i++) vote(i, 1);
  const out = [], min = U * (vert ? .08 : .2);
  for (let q = 0; q < (vert ? 50 : 16); q++) { let bi = -1, bv = 0; for (let i = 0; i < acc.length; i++) if (acc[i] > bv) { bv = acc[i]; bi = i; } if (bv * 2 < min) break;
    const s = Math.floor(bi / NC) * ST - SM, c = bi % NC - off, seen = new Uint8Array(U); let m = 0, su = 0, sv = 0, uu = 0, uv = 0, cov = 0;
    for (let i = 0; i < n; i++) { if (used[i]) continue; const u = P[3 * i] - u0, v = P[3 * i + 1]; if (Math.abs(v - c - s * u) > 1.8 || Math.abs(P[3 * i + 2] - s) > .06) continue;
      used[i] = 1; vote(i, -1); m++; su += u; sv += v; uu += u * u; uv += u * v; if (!seen[P[3 * i]]) { seen[P[3 * i]] = 1; cov += 2; } }
    acc[bi] = 0; if (cov < min || m < 6) continue;
    const d = m * uu - su * su, ss = d ? (m * uv - su * sv) / d : s; out.push({s: ss, c: (sv - ss * su) / m, len: cov}); }
  return out;
}
/* Pente commune s(v) = a + b·t (t = position en travers, −1 à 1) : b = fuite due à la perspective. Les droites qui ne suivent pas
   (livre penché, côté de meuble qui part vers le fond) sont ignorées. */
function vanish363(L, V, tol, U) {
  const T = L.map(l => ({t: l.c / V * 2 - 1, s: l.s, w: l.len})), tot = T.reduce((a, l) => a + l.w, 0); if (!T.length) return null;
  const sc = (a, b) => T.reduce((q, l) => { const e = Math.abs(l.s - a - b * l.t); return q + (e < tol ? l.w * (1 - e / tol * .5) : 0); }, 0);
  let best = null; const tryAB = (a, b, pen) => { if (Math.abs(b) > .22 || Math.abs(a) > .28) return; const v = sc(a, b) * (1 - pen); if (!best || v > best.v) best = {a, b, v}; };
  T.forEach(l => tryAB(l.s, 0, 0));
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const dt = T[j].t - T[i].t; if (Math.abs(dt) < .35) continue; const b = (T[j].s - T[i].s) / dt; tryAB(T[i].s - b * T[i].t, b, .06); }
  if (!best) return null; const pers = best.b !== 0;
  for (let it = 0; it < 3; it++) { let w = 0, x = 0, y = 0, xx = 0, xy = 0; T.forEach(l => { if (Math.abs(l.s - best.a - best.b * l.t) >= tol) return; w += l.w; x += l.w * l.t; y += l.w * l.s; xx += l.w * l.t * l.t; xy += l.w * l.t * l.s; });
    const d = w * xx - x * x; if (!w) break; const b = pers && d > 1e-6 ? (w * xy - x * y) / d : 0; best = {...best, a: (y - b * x) / w, b}; }
  const inl = T.filter(l => Math.abs(l.s - best.a - best.b * l.t) < tol), len = inl.reduce((q, l) => q + l.w, 0);
  return {a: best.a, b: best.b, len, part: len / tot, n: inl.length};
}
const ap363 = (h, p) => { const z = h[6] * p[0] + h[7] * p[1] + 1; return [(h[0] * p[0] + h[1] * p[1] + h[2]) / z, (h[3] * p[0] + h[4] * p[1] + h[5]) / z]; };
/* Éclairage : photo sombre, ou zones très inégales (coin dans l'ombre, reflet) */
function light363(g, w, h) {
  const nx = 6, ny = 4, S = Array.from({length: nx * ny}, () => []); for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) S[Math.min(ny - 1, y * ny / h | 0) * nx + Math.min(nx - 1, x * nx / w | 0)].push(g[y * w + x]);
  const m = S.map(a => { a.sort((p, q) => p - q); return a[Math.floor(a.length * .7)]; }).sort((p, q) => p - q), med = m[m.length >> 1], lo = m[2];
  window.LIGHT363 = {med: Math.round(med), lo: Math.round(lo), bad: med < 110 || lo < 38}; return window.LIGHT363;
}
/* Géométrie de la photo : null si elle est déjà de face (ou si rien de sûr n'est trouvé). H : photo -> photo redressée, Hi : retour. */
function plan363(img) {
  const W = imgW(img), Hh = imgH(img), k = Math.min(1, 800 / Math.max(W, Hh)), w = Math.max(16, Math.round(W * k)), h = Math.max(16, Math.round(Hh * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
  const g = grayOf(c), lum = light363(g, w, h); for (let i = 0; i < g.length; i++) g[i] = Math.log(g[i] + 12);
  const hz = vanish363(lines363(g, w, h, false), h, .014, w), vt = vanish363(lines363(g, w, h, true), w, .022, h);
  const X63 = window.W46 || {}; const okH = hz && hz.len >= w * .6 && hz.part >= .3, okV = vt && vt.len >= h * .8 && vt.part >= .35;
  if (okV && X63.v === 1) vt.b = 0; if (okV && X63.v === 2) { vt.a = okH ? -hz.a : 0; vt.b = 0; }
  const sh = t => okH ? hz.a + hz.b * t : 0, sv = t => okV ? vt.a + vt.b * t : 0;
  const amp = Math.max(Math.abs(sh(-1)), Math.abs(sh(1)), Math.abs(sv(-1)), Math.abs(sv(1))); 
  // presque de face : le découpage suit déjà une légère pente, inutile de recalculer la photo (netteté, temps)
  const skip = !lum.bad && amp < (X63.amp ?? .08) && (!okH || Math.abs(hz.b) < .022) && (!okV || Math.abs(vt.b) < .06);
  // quatre droites du plan de l'étagère -> un rectangle
  const f = .8, X = W / 2, Y = Hh / 2, cross = (tx, ty) => { const a = sv(tx), b = sh(ty), x0 = X + tx * X, y0 = Y + ty * Y, dx = x0 - X, yy = (y0 + b * (dx - a * Y) - Y * 0) / (1 - a * b); return [x0 + a * (yy - Y), yy]; };
  const Q = [cross(-f, -f), cross(f, -f), cross(f, f), cross(-f, f)], D = [[X - f * X, Y - f * Y], [X + f * X, Y - f * Y], [X + f * X, Y + f * Y], [X - f * X, Y + f * Y]];
  let H = solveH(Q, D); const B = quadBox([[0, 0], [W, 0], [W, Hh], [0, Hh]].map(p => ap363(H, p)));
  if (!Object.values(B).every(isFinite)) return null;
  const x0 = Math.max(B.x0, -.12 * W), y0 = Math.max(B.y0, -.12 * Hh), x1 = Math.min(B.x1, 1.12 * W), y1 = Math.min(B.y1, 1.12 * Hh), z = Math.min(1, 2560 / Math.max(x1 - x0, y1 - y0));
  const NW = Math.round((x1 - x0) * z), NH = Math.round((y1 - y0) * z), Hi = solveH(D.map(p => [(p[0] - x0) * z, (p[1] - y0) * z]), Q); H = solveH(Q, D.map(p => [(p[0] - x0) * z, (p[1] - y0) * z]));
  const dg = v => Math.round(Math.atan(v) / DEG * 10) / 10;
  return {W: NW, Hh: NH, H, Hi, skip, d: `planches ${dg(sh(-1))}°/${dg(sh(1))}° livres ${dg(sv(-1))}°/${dg(sv(1))}°`};
}
function draw363(img, R) {
  const W = imgW(img), Hh = imgH(img), s = document.createElement('canvas'); s.width = W; s.height = Hh; const sx = s.getContext('2d', {willReadFrequently: true}); sx.drawImage(img, 0, 0);
  const S = new Uint32Array(sx.getImageData(0, 0, W, Hh).data.buffer), c = document.createElement('canvas'); c.width = R.W; c.height = R.Hh; const cx = c.getContext('2d'), od = cx.createImageData(R.W, R.Hh), O = new Uint32Array(od.data.buffer), h = R.Hi;
  for (let y = 0, j = 0; y < R.Hh; y++) { let X = h[1] * y + h[2], Y = h[4] * y + h[5], Z = h[7] * y + 1;
    for (let x = 0; x < R.W; x++, j++, X += h[0], Y += h[3], Z += h[6]) {
      let fx = X / Z, fy = Y / Z; fx = fx < 0 ? 0 : fx > W - 1.001 ? W - 1.001 : fx; fy = fy < 0 ? 0 : fy > Hh - 1.001 ? Hh - 1.001 : fy;   // hors photo : le bord est prolongé (pas de faux bord noir)
      const x0 = fx | 0, y0 = fy | 0, ax = (fx - x0) * 256 | 0, ay = (fy - y0) * 256 | 0, i = y0 * W + x0, a = S[i], b = S[i + 1], e = S[i + W], g = S[i + W + 1];
      const w1 = (256 - ax) * (256 - ay), w2 = ax * (256 - ay), w3 = (256 - ax) * ay, w4 = ax * ay;
      O[j] = 0xff000000 | (((a >> 16 & 255) * w1 + (b >> 16 & 255) * w2 + (e >> 16 & 255) * w3 + (g >> 16 & 255) * w4) >> 16) << 16
        | (((a >> 8 & 255) * w1 + (b >> 8 & 255) * w2 + (e >> 8 & 255) * w3 + (g >> 8 & 255) * w4) >> 16) << 8 | (((a & 255) * w1 + (b & 255) * w2 + (e & 255) * w3 + (g & 255) * w4) >> 16); } }
  cx.putImageData(od, 0, 0); return c.toDataURL('image/jpeg', .93);
}
/* Photo redressée prête pour le découpage : {url, img, H, Hi, …} ou null */
async function rect363(img) {
  window.LAST363 = null; window.GEO363 = null;
  try { const R = plan363(img); window.GEO363 = R; if (!R || R.skip) return null;   // presque de face : la géométrie ne sert qu'à mesurer les tailles
    R.url = draw363(img, R); R.img = await srcToImg(R.url); window.LAST363 = R; console.log('ScaniBook 3.63 : photo redressée, ' + R.d); return R; }
  catch (e) { console.warn('ScaniBook 3.63 redressement', e); return null; }
}
/* taille d'un cadre mesurée sur la photo redressée (hr, wr) */
function size363(Q) { const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); return {hr: (dd(Q[0], Q[3]) + dd(Q[1], Q[2])) / 2, wr: (dd(Q[0], Q[1]) + dd(Q[3], Q[2])) / 2}; }
/* Hauts et bas cohérents avec les voisins (photo redressée : la planche est horizontale).
   - bas nettement SOUS celui des voisins : c'est le bord de la planche, on remonte au niveau des voisins ;
   - haut isolé alors que les voisins des deux côtés sont d'accord : on prend le bord vu à leur hauteur, sauf si l'IA confirme la mesure. */
function level363(M, G, W, H) {
  const X = window.W46 || {}; if (X.lev === 0) return;
  for (const row of new Set(M.map(s => s.row))) {
    const L = M.filter(s => s.row === row && !s.spineQ).sort((p, q) => p.Q[0][0] + p.Q[2][0] - q.Q[0][0] - q.Q[2][0]); if (L.length < 4) continue;
    const top = s => (s.Q[0][1] + s.Q[1][1]) / 2, bot = s => (s.Q[2][1] + s.Q[3][1]) / 2, cx = s => (s.Q[0][0] + s.Q[1][0] + s.Q[2][0] + s.Q[3][0]) / 4, hm = median24(L.map(s => bot(s) - top(s))), T = L.map(top), B = L.map(bot);
    const at = (s, y, i, j) => { const p = s.Q[i], q = s.Q[j], f = (y - p[1]) / ((q[1] - p[1]) || 1); return [p[0] + (q[0] - p[0]) * f, y]; };
    // consensus des voisins (2 de chaque côté, complétés de l'autre côté au bord) : valeur commune à au moins 3 d'entre eux
    const agree = (V, i, tol) => { const n = []; for (let d = 1; n.length < 4 && d < 5; d++) { if (i - d >= 0) n.push(V[i - d]); if (i + d < V.length) n.push(V[i + d]); } let best = null; n.forEach(v => { const k = n.filter(o => Math.abs(o - v) <= tol); if (k.length >= 3 && (!best || k.length > best.length)) best = k; }); return best ? median24(best) : null; };
    const nb = L.map((s, i) => agree(B, i, hm * .015)), nt = L.map((s, i) => agree(T, i, hm * .015));
    L.forEach((s, i) => {
      if (nb[i] != null && B[i] - nb[i] > hm * .03) s.Q = [s.Q[0], s.Q[1], at(s, nb[i], 1, 2), at(s, nb[i], 0, 3)];
      const d = nt[i] == null ? 0 : T[i] - nt[i]; if (Math.abs(d) < hm * .025 || Math.abs(d) > hm * .3) return;
      const g = G.filter(o => o.x0 * W < cx(s) && o.x1 * W > cx(s)).sort((p, q) => Math.abs((p.x0 + p.x1) * W / 2 - cx(s)) - Math.abs((q.x0 + q.x1) * W / 2 - cx(s)))[0], ia = g ? g.y0 * H : null;
      if (ia != null && Math.abs(ia - T[i]) < Math.abs(ia - nt[i])) return;
      const c = (s.cand || []).filter(o => Math.abs(o.y - nt[i]) < hm * .015).sort((p, q) => q.v - p.v)[0]; if (!c && ia == null) return;
      const y = c ? c.y : nt[i]; s.Q = [at(s, y, 0, 3), at(s, y, 1, 2), s.Q[2], s.Q[3]]; });
  }
}

/* ---------- 2. Tailles par format ---------- */
/* formats courants en cm -> hauteur dans la pièce (mêmes repères que les livres sans photo) */
const FMT363 = [[17.8, 126], [20.5, 145], [23, 161], [26.5, 176], [30, 182]];
const POCHE363 = /poche|folio|pocket|j'ai lu|10\s*\/\s*18|librio|points\b|babel|harlequin/i;
const typeCm363 = b => b.type === 'Manga' || POCHE363.test(b.publisher || '') ? [17.8, 1] : b.type === 'BD' ? [30, .6] : b.type === 'Comics' ? [26.5, .3] : b.type === 'Beau livre' ? [29, .1] : [21.5, .15];
/* hauteur réelle probable d'un livre [cm, poids] : cotes saisies ou série déjà mesurée, sinon collection, avis de l'IA, type */
function refCm363(b, haut) {
  if (+b.dimH > 5) return [+b.dimH, 1.5];
  const k = serKey323(b), P = k ? books.filter(o => o !== b && o.id !== b.id && !o.wish && serKey323(o) === k) : [], dm = P.filter(o => +o.dimH > 5).map(o => +o.dimH), cm = P.filter(o => +o.cm363 > 5).map(o => +o.cm363);
  if (dm.length) return [median24(dm), 1.5]; if (cm.length) return [median24(cm), 1.5];
  const t = typeCm363(b); if (t[1] >= 1) return t;
  return +haut >= 11 && +haut <= 45 ? [+haut, .8] : t;
}
/* ramène une hauteur mesurée au format courant : celui du type de livre s'il est proche (9 %), sinon le plus proche */
function format363(cm, b) {
  const near = (v, t) => Math.abs(Math.log(cm / v)) < t, t = typeCm363(b); if (t[1] >= .3 && near(t[0], .09)) return t[0];
  if (cm < 16.4 || cm > 32.7) return Math.round(cm * 10) / 10;
  return FMT363.reduce((p, q) => Math.abs(Math.log(cm / q[0])) < Math.abs(Math.log(cm / p[0])) ? q : p)[0];
}
function unit363(cm) {
  const F = [[10, 71], ...FMT363, [36, 216], [45, 270]]; let i = 1; while (i < F.length - 1 && cm > F[i][0]) i++;
  const [a, u] = F[i - 1], [c, v] = F[i]; return Math.round(clamp(u + (v - u) * (cm - a) / (c - a), 60, 300));
}
/* L = livres d'UNE photo [{b, hr, wr (photo redressée), hpx, haut}] : écrit hU, wU, cm363 et pxMed (échelle locale, gardée pour les recadrages) */
function sizes363(L) {
  const A = L.filter(o => o.b && o.hr > 4 && o.wr > 0); if (!A.length) return 0;
  const S = A.map(o => { const [cm, w] = refCm363(o.b, o.haut); return {v: Math.log(o.hr / cm), w}; }).sort((p, q) => p.v - q.v), W = S.reduce((q, o) => q + o.w, 0);
  let c = 0, s = S[S.length - 1].v; for (const o of S) { c += o.w; if (c >= W / 2) { s = o.v; break; } } const k = Math.exp(s);
  for (const o of A) { const b = o.b, cm = format363(o.hr / k, b); b.cm363 = cm; b.hU = unit363(cm); b.wU = Math.round(clamp(b.hU * o.wr / o.hr, 6, 95)); b.pxMed = 170 * (o.hpx || o.hr) / b.hU; }
  return k;
}
const spSize363 = sp => ({hr: sp.hr || sp.hpx, wr: sp.wr || sp.wpx, hpx: sp.hpx});

/* Livres déjà enregistrés : tailles recalculées sur les photos gardées (même méthode qu'un nouveau scan) */
async function harmonize363(btn) {
  const B = books.filter(b => !b.wish && !digital323(b) && +b.hU > 0 && +b.wU > 0 && (b.pxMed || b.quad)); if (!B.length) return toast(T28('Aucun livre photographié à harmoniser'));
  if (!await safetyPoint18('Avant harmonisation des tailles')) return;
  const lbl = btn ? btn.innerHTML : '', G = new Map(), old = new Map(B.map(b => [b.id, {hU: b.hU, wU: b.wU, pxMed: b.pxMed, cm363: b.cm363}])); if (btn) btn.disabled = true;
  B.forEach(b => { const k = (b.srcRef?.imp || b.importId || '') + '|' + (b.srcRef?.pi ?? 0); if (k[0] === '|') return; if (!G.has(k)) G.set(k, []); G.get(k).push(b); });
  let n = 0;
  try {
    for (const [k, L] of G) { if (btn) btn.innerHTML = `<span class="spin"></span> ${++n}/${G.size}`; await sleep(0);
      const [id, pi] = k.split('|'), imp = imports.find(i => i.id === id), src = imp?.hd?.[+pi] || imp?.photos?.[+pi]; let img = null, R = null;
      if (src) { try { img = await srcToImg(src); R = plan363(img); } catch (e) { img = null; } }
      sizes363(L.map(b => { if (img && b.quad && b.srcRef?.imp) { const Q = quadPx(b.quad, img), m = size363(R ? Q.map(p => ap363(R.H, p)) : Q); return {b, ...m, hpx: size363(Q).hr}; }
        return b.pxMed ? {b, hr: b.hU * b.pxMed / 170, wr: b.wU * b.pxMed / 170} : {b}; })); }
    const ch = B.filter(b => { const o = old.get(b.id); return o.hU !== b.hU || o.wU !== b.wU; }); await DB.putMany('books', B); renderAll();
    if (!ch.length) return toast(T28('Les tailles étaient déjà harmonisées'));
    toast(T28(`${ch.length} livre(s) remis à la taille de leur format`), 5000);
    showUndo('Tailles harmonisées', async () => { for (const b of B) { const cur = books.find(x => x.id === b.id), o = old.get(b.id); if (!cur) continue; for (const f in o) if (o[f] == null) delete cur[f]; else cur[f] = o[f]; await DB.put('books', cur); } renderAll(); });
  } finally { if (btn) { btn.disabled = false; btn.innerHTML = lbl; } }
}

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k363: true, v: ['3.63'], t: 'Photo de biais, sombre, tailles des livres', s: 'Ce que ScaniBook corrige tout seul',
  kw: 'detourage angle perspective biais penche inclinaison luminosite contraste sombre reflet taille format hauteur harmoniser',
  steps: [{x: 'Une photo prise de biais, d’en haut ou un peu penchée est remise de face avant le découpage, et une zone sombre ou un reflet est compensé. Le mieux reste une photo bien en face de l’étagère, avec les planches du haut et du bas visibles.'},
    {x: 'La taille des livres ne dépend plus de la photo : elle vient de leur format (poche, roman, comics, BD…). Deux livres du même format ont la même hauteur, même sur deux photos différentes.'},
    {x: 'Pour les livres déjà enregistrés : Paramètres › « Harmoniser les tailles ». Les tailles sont recalculées sur les photos gardées ; ↶ annule.', prep: () => settings51('#pSize363'), sel: '#pSize363'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  if (S.some(x => x && x.s363)) return S; const i = S.findIndex(x => x && /photo/i.test(String(x.t || '')));
  S.splice(i >= 0 ? i + 1 : S.length, 0, {s363: true, t: 'Photo de biais ou sombre', sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu'],
    x: 'La photo est remise de face et sa lumière équilibrée avant le découpage. Les livres d’un même format ont la même taille, quelle que soit la photo.'});
  return S;
});
