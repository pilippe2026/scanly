/* =====================================================================
   LibraID V4.52 – PHOTO D'ÉTAGÈRE FIABLE
   Constat sur une photo réelle (13 livres, un livre de biais, montants du meuble, étagère du dessous coupée) :
   1. sans lecture d'ensemble (IA trop lente), le découpage travaillait seul : montant du meuble pris pour des livres, livre coupé
      en plusieurs. La lecture d'ensemble a plus de temps, et tri452 ne garde que ce que l'IA a vu ou lu ;
   2. étagère du dessous dont on ne voit que le haut des livres : des dizaines de faux cadres → entieres452 ;
   3. iPhone en paysage : zone photo plus haute que l'écran, et pièce 3D gardée en mémoire derrière la fenêtre ;
   4. pincer à côté du cadre zoomait toute la page (redémarrage) : le pincement agit maintenant sur la photo seulement.
   ===================================================================== */
'use strict';
const t452 = s => T28(s);
/* ---------- 1. Découpage ---------- */
/* l'IA nomme parfois autrement le cadre demandé */
function boite452(d) { if (d && !Array.isArray(d.boite)) { const b = d.box_2d || d.bbox || d.box || d.cadre; if (Array.isArray(b)) d.boite = b; } return d; }
/* étagère coupée par le haut ou le bas de la photo : écartée si une autre est entière */
function entieres452(bands, H) {
  if (bands.length < 2) return bands;
  const h = B => median24(B.G.map(d => d.y1 - d.y0)), mx = Math.max(...bands.map(h));
  const coupe = B => h(B) < mx * .55 && (median24(B.G.map(d => d.y1)) > .975 || median24(B.G.map(d => d.y0)) < .025);
  const L = bands.filter(B => !coupe(B)); return L.length ? L : bands;
}
const bord452 = (p, q, y) => q[1] === p[1] ? (p[0] + q[0]) / 2 : p[0] + (q[0] - p[0]) * clamp((y - p[1]) / (q[1] - p[1]), 0, 1);
/* largeur d'un cadre à mi-hauteur */
function larg452(s) { const y = (Math.max(s.Q[0][1], s.Q[1][1]) + Math.min(s.Q[2][1], s.Q[3][1])) / 2, l = bord452(s.Q[0], s.Q[3], y), r = bord452(s.Q[1], s.Q[2], y); return {l, r, w: Math.max(1, r - l), c: (l + r) / 2}; }
function joint452(M, L) {   // L : morceaux voisins, de gauche à droite → un seul cadre
  const f = L[0], z = L[L.length - 1], ty = Math.min(...L.map(s => Math.min(s.Q[0][1], s.Q[1][1]))), by = Math.max(...L.map(s => Math.max(s.Q[2][1], s.Q[3][1])));
  const at = (p, q, y) => q[1] === p[1] ? p[0] : p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]);
  const lu = L.filter(s => s.t).sort((a, b) => (b.c || 0) - (a.c || 0))[0];
  const Q = [[at(f.Q[0], f.Q[3], ty), ty], [at(z.Q[1], z.Q[2], ty), ty], [at(z.Q[1], z.Q[2], by), by], [at(f.Q[0], f.Q[3], by), by]];
  Object.assign(f, {Q, Qr: [f.Qr[0], z.Qr[1], z.Qr[2], f.Qr[3]], wImg: L.reduce((n, s) => n + (s.wImg || 0), 0), merged: true, spineQ: null, g: f.g || (L.find(s => s.g) || {}).g});
  if (lu && lu !== f) Object.assign(f, {t: lu.t, a: lu.a, se: lu.se, cy: lu.cy, v: lu.v, e: lu.e, ty: lu.ty, c: lu.c});
  L.slice(1).forEach(s => M.splice(M.indexOf(s), 1));
}
/* V5.05 : deux tomes voisins de la même série, lus avec le même titre et pris par l'IA pour un seul livre (cadre de la largeur de deux livres).
   Chaque morceau a été lu pour lui-même, avec son titre, et a la largeur des livres d'à côté : ce sont des livres distincts, jamais recollés. */
const mediane505 = (R, L) => { const i = R.indexOf(L[0]), A = R.map((o, k) => [Math.abs(k - i), o]).filter(([, o]) => !L.includes(o)).sort((p, q) => p[0] - q[0]).slice(0, 6).map(([, o]) => o.w); return A.length > 1 ? median24(A) : 0; };
function distincts505(R, L) { const m = mediane505(R, L), w = L.map(o => o.w); return m > 0 && L.every(o => o.s.vu452 && o.s.t && !o.s.cont) && Math.min(...w) >= m * .4 && Math.max(...w) <= m * 1.6 && w.reduce((a, b) => a + b, 0) > m * 1.45; }
/* la coupure entre deux tomes pris pour un seul est parfois tombée à côté (dessin de la tranche) : remise au milieu, le dernier contrôle la pose sur le vrai bord */
function milieu505(L) { if (L.length !== 2) return; const [a, b] = L; if (Math.min(a.w, b.w) > Math.max(a.w, b.w) * .7) return;
  for (const [k, n] of [[0, 1], [3, 2]]) { const l = a.s.Q[k], r = b.s.Q[n], x = (l[0] + r[0]) / 2, y = (l[1] + r[1]) / 2; for (const c of ['Q', 'Qr']) { a.s[c] = a.s[c].map((p, i) => i === n ? [x, c === 'Q' ? y : p[1]] : p); b.s[c] = b.s[c].map((p, i) => i === k ? [x, c === 'Q' ? y : p[1]] : p); } }
  a.s.wImg = b.s.wImg = (a.w + b.w) / 2; a.s.merged = b.s.merged = true; }
const cle452 = s => s.t ? norm(s.t) + '|' + (parseInt(s.v) || '') : '';
function tri452(M, bands, W, ko) {
  const n0 = M.length;
  bands.forEach((B, r) => {
    const G = (B.G || []).map(d => ({d, l: d.x0 * W, r: d.x1 * W, w: (d.x1 - d.x0) * W, c: (d.x0 + d.x1) / 2 * W})), gw = G.length ? median24(G.map(g => g.w)) : 0, bh = B.y1 - B.y0;
    const rang = () => M.filter(s => s.row === r + 1).map(s => ({s, ...larg452(s)})).sort((a, b) => a.c - b.c);
    // a. plusieurs cadres dans un seul livre vu par l'IA, sans deux titres différents : un seul livre
    for (const g of G) { if (g.w > gw * 2.2) continue;
      const R = rang(), L = R.filter(o => o.c > g.l && o.c < g.r && Math.min(o.r, g.r) - Math.max(o.l, g.l) >= o.w * .6); if (L.length < 2 || !L.some(o => o.s.vu452)) continue;
      if (new Set(L.map(o => cle452(o.s)).filter(Boolean)).size < 2) { if (distincts505(R, L)) milieu505(L); else joint452(M, L.map(o => o.s)); } }
    // b. voisins de même titre et même tome, ou morceau signalé par la lecture (« suite »), dans la largeur d'un seul livre
    const lim = gw ? gw * 1.5 : bh * .3;
    for (let i = 1, L = rang(); i < L.length; i++) { const p = L[i - 1], q = L[i], w = q.r - p.l;
      if (w > lim || q.l - p.r > Math.min(p.w, q.w) * .35 || G.filter(g => g.c > p.l && g.c < q.r).length > 1) continue;
      const meme = p.s.t && cle452(p.s) === cle452(q.s) && G.length, suite = q.s.cont && (!q.s.t || !p.s.t || cle452(p.s) === cle452(q.s));
      if ((meme && !distincts505(L, [p, q])) || suite) { joint452(M, [p.s, q.s]); L = rang(); i--; } }
    // c. ni titre lu, ni livre vu par l'IA à cet endroit : morceau de meuble, fond, couverture vue de biais
    //    (tranche jamais lue, faute de réponse : gardée si elle est entre deux livres vus par l'IA)
    const g0 = Math.min(...G.map(g => g.l)), g1 = Math.max(...G.map(g => g.r));
    rang().forEach(o => { if (!o.s.t && (o.s.vu452 || o.c < g0 || o.c > g1 || !G.length) && !G.some(g => Math.min(o.r, g.r) - Math.max(o.l, g.l) > Math.min(o.w, g.w) * .35)) M.splice(M.indexOf(o.s), 1); });
  });
  if (ko && !M.length) throw ko;   // rien vu, rien lu : l'erreur est dite, au lieu de cadres au hasard
  if (M.length !== n0) console.log(`LibraID 4.52 : ${n0} cadres → ${M.length} livres`);
}
/* livre avancé ou de biais : son bas descend plus que la bande découpée ; le cadre va jusqu'au bas vu par l'IA */
function bas452(s, B, H) {
  if (!s.g || !B || s.spineQ) return; const y = Math.min(s.Q[2][1], s.Q[3][1]), h = y - Math.min(s.Q[0][1], s.Q[1][1]), v = Math.min(H, s.g.y1 * H);
  if (y < B.y1 - h * .04 || v - y < h * .04 || v - y > h * .35) return;
  const at = (p, q) => q[1] === p[1] ? q : [p[0] + (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1]), v]; s.Q = [s.Q[0], s.Q[1], at(s.Q[1], s.Q[2]), at(s.Q[0], s.Q[3])];
}

/* Dernier contrôle des cadres, sur la photo entière et EN COULEUR. Constat (photo réelle, IA muette) : cadre du 1er livre monté sur le
   meuble, 5e livre avec le vide au-dessus, dernier livre coupé en bas et élargi à sa couverture. Chaque cadre est repris :
   - côté posé là où il n'y a aucun bord, ou bande d'une autre couleur prise dans le cadre : ramené au vrai bord, avec son inclinaison ;
   - bord arrêté sur un filet doré alors que la couleur du livre continue jusqu'au voisin : repoussé (dos en cuir) ;
   - haut et bas : là où la couleur du livre et ses deux côtés commencent et finissent vraiment.
   Un cadre n'est changé que si le nouveau est nettement meilleur. px : image RGBA w × h ; Qs : cadres [hg, hd, bd, bg]. */
function cale452(px, w, h, Qs) {
  const P = {inn: .45, out: .12, dt: 2.5, bas: 18, min: 22, r: 1.8, pal: .3, pj: .3, jr: 2.5, fil: .8};
  const N = w * h, DX = new Uint8Array(N), DY = new Uint8Array(N), at = (p, q, y) => q[1] === p[1] ? p[0] : p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]);
  // écart de COULEUR (la plus forte des trois composantes) entre les deux côtés d'un point, dans les deux sens
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) { const i = (y * w + x) * 4, r = w * 4; let a = 0, b = 0;
    for (let c = 0; c < 3; c++) { const j = i + c, u = Math.abs(px[j + 4] + px[j + 8] + px[j + 12] - px[j - 4] - px[j - 8] - px[j - 12]) / 3, v = Math.abs(px[j + r] + px[j + 2 * r] + px[j + 3 * r] - px[j - r] - px[j - 2 * r] - px[j - 3 * r]) / 3; if (u > a) a = u; if (v > b) b = v; }
    DX[y * w + x] = a; DY[y * w + x] = b; }
  const bin = i => (px[i] >> 5) * 64 + (px[i + 1] >> 5) * 8 + (px[i + 2] >> 5), tri = (L, f) => L[Math.min(L.length - 1, Math.floor(L.length * f))];
  // bord droit : présent à presque toutes les hauteurs
  const cote = (x0, y0, tn, ya, yb) => { const L = []; for (let y = ya; y < yb; y += 2) { const x = Math.round(x0 + (y - y0) * tn); if (x < 3 || x >= w - 3) return 0; const i = Math.round(y) * w + x; L.push(Math.min(60, Math.max(DX[i], DX[i - 1], DX[i + 1]))); } if (L.length < 12) return 0; L.sort((p, q) => p - q); return tri(L, .2) + tri(L, .5); };
  const F = Qs.map((Q, i) => { const top = (Q[0][1] + Q[1][1]) / 2, bot = (Q[2][1] + Q[3][1]) / 2, ym = bot - (bot - top) * .35, l = at(Q[0], Q[3], ym), r = at(Q[1], Q[2], ym);
    return {i, top, bot, ym, l, r, tl: (Q[3][0] - Q[0][0]) / (Q[3][1] - Q[0][1]), tr: (Q[2][0] - Q[1][0]) / (Q[2][1] - Q[1][1]), w: r - l}; });
  // un côté dont la ligne n'est PAS un vrai bord (presque rien à cet endroit) va au bord le plus proche et le plus net, vers l'intérieur d'abord
  const lr = (f, ya, yb) => { if (f.w < 50) return; for (const s of ['l', 'r']) { const t0 = s === 'l' ? f.tl : f.tr, v0 = f[s], y0 = f.ym, dir = s === 'l' ? 1 : -1; let cur = 0; for (let x = -2; x <= 2; x++) for (const d of [-.5, 0, .5]) cur = Math.max(cur, cote(v0 + x, y0, t0 + d * .01745, ya, yb));
      let best = null; for (let d = -P.dt; d <= P.dt; d += .25) { const tn = t0 + Math.tan(d * Math.PI / 180); for (let u = -Math.round(f.w * P.out); u <= f.w * P.inn; u++) { const v = cote(v0 + dir * u, y0, tn, ya, yb), sc = v * (1 - .1 * Math.abs(d) / P.dt - .3 * Math.abs(u) / f.w); if (!best || sc > best.sc) best = {sc, v, u, tn}; } }
      if (cur < P.bas && best.v > Math.max(P.min, cur * P.r)) { f[s] = v0 + dir * best.u; f['t' + s] = best.tn; } } f.w = f.r - f.l; };
  // côté sans voisin immédiat : une bande d'une AUTRE couleur prise dans le cadre (couverture vue de biais, fond) est retirée, jusqu'au bord net le plus proche
  const pal = (f, x0, x1, tn) => { const L = new Float64Array(512); let n = 0; const H1 = f.bot - f.top; for (let y = Math.round(f.top + H1 * f.z0); y < f.bot - H1 * .06; y += 2) for (let x = Math.round(x0); x < x1; x++) { L[bin((y * w + CLz452(Math.round(x + (y - f.ym) * tn), w)) * 4)]++; n++; } return L.map(v => v / Math.max(1, n)); };
  const pal2 = f => { f.z0 = .06; return pal(f, f.l + f.w * .04, f.r - f.w * .04, (f.tl + f.tr) / 2); };
  const bande = (f, z0) => { f.z0 = z0; if (f.w < 50) return; const H1 = f.bot - f.top, ya = f.top + H1 * z0, yb = f.bot - H1 * .06;
    for (const s of ['l', 'r']) { const dir = s === 'l' ? 1 : -1, tn = s === 'l' ? f.tl : f.tr;
      const joint = (F.some(o => o !== f && Math.min(o.bot, f.bot) - Math.max(o.top, f.top) > H1 * .4 && Math.abs((s === 'l' ? o.r : o.l) - f[s]) < f.w * .3));
      const cur = cote(f[s], f.ym, tn, ya, yb); let b = null;
      for (let u = Math.round(f.w * .14); u <= f.w * .4; u++) for (const d of [-1, -.5, 0, .5, 1]) { const t = tn + d * .01745, v = cote(f[s] + dir * u, f.ym, t, ya, yb); if (!b || v > b.v) b = {v, u, t}; }
      if (!b || b.v < (joint ? 70 : 60) || b.v < cur * (joint ? P.jr : 1.6)) continue; const x = f[s] + dir * b.u, O = s === 'l' ? pal(f, f.l + 1, x - 1, b.t) : pal(f, x + 1, f.r - 1, b.t), I = s === 'l' ? pal(f, x + 2, f.r - 2, b.t) : pal(f, f.l + 2, x - 2, b.t); let k = 0; for (let i = 0; i < 512; i++) k += Math.min(O[i], I[i]);
      if (k < (joint ? P.pj : P.pal)) { f[s] = x; f['t' + s] = b.t; f.w = f.r - f.l; } } };
  /* V5.05 : les livres voisins sont posés sur la même planche. Un bas ne descend pas bien plus loin qu'eux si une ligne marque déjà la fin du
     livre à leur hauteur et si ses deux côtés ne continuent pas nettement : c'est un objet de la même couleur posé devant, ou son reflet. */
  const B0 = F.map(f => ({f, x: (f.l + f.r) / 2, b: f.bot, h: f.bot - f.top}));
  const planche505 = f => { const me = B0.find(o => o.f === f), L = B0.filter(o => o !== me && Math.abs(o.b - me.b) < me.h * .5).sort((p, q) => Math.abs(p.x - me.x) - Math.abs(q.x - me.x)).slice(0, 4).map(o => o.b).sort((p, q) => p - q); return L.length > 1 ? L[L.length >> 1] : null; };
  /* V5.05 : l'intervalle entre deux livres est-il un creux sombre (plus sombre que les deux dos, ligne après ligne) ? */
  const lum = i => px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11, creux505 = (A, B, ar, bl, ya, yb) => { let k = 0, n = 0, t = 0; const H1 = yb - ya;
    for (let y = Math.round(ya + H1 * .05); y < yb - H1 * .05; y += 2) { t++; const m = (a, b) => { let v = 0, c = 0; for (let x = Math.round(a); x <= b; x++) { v += lum((y * w + CLz452(x, w)) * 4); c++; } return c ? v / c : 0; }, a = ar(y), b = bl(y), g = (b - a) * .2;
      const u = Math.min(m(a - A.w * .12, a - 3), m(b + 3, b + B.w * .12)); if (u < 22) continue; n++; if (m(a + g, b - g) < u * .72) k++; }
    return n > t * .3 && k / n > .6; };
  for (const f of F) {
    f.bot0 = f.bot; const H0 = f.bot - f.top; lr(f, f.bot - H0 * .5, f.bot - H0 * .05); bande(f, .5);
    // haut et bas : au-dessous (au-dessus), la couleur du livre ou ses deux bords ; au-delà, ni l'une ni les autres
    const X = y => [f.l + (y - f.ym) * f.tl, f.r + (y - f.ym) * f.tr], HB = new Float64Array(512); let nb = 0;
    for (let y = Math.round(f.bot - H0 * .5); y < f.bot - H0 * .05; y += 2) { const [a, b] = X(y), m = (b - a) * .08; for (let x = Math.round(a + m); x < b - m; x += 1) { HB[bin((y * w + CLz452(x, w)) * 4)]++; nb++; } }
    // couleurs présentes juste à côté du livre n'aident pas à le reconnaître : seules comptent les couleurs fréquentes du livre
    const y0 = Math.max(4, Math.round(f.top - H0 * .55)), y1 = Math.min(h - 5, Math.round(f.bot + H0 * .35)), C = [], S = [], E = [], B = [];
    for (let y = y0; y <= y1; y++) { const [a, b] = X(y), m = (b - a) * .08; let c = 0, n = 0; for (let x = Math.round(a + m); x < b - m; x++) { const p = HB[bin((y * w + CLz452(x, w)) * 4)] / nb; c += Math.min(1, p / .03); n++; }
      C.push(n ? c / n : 0); const g = v => { const x = CLz452(Math.round(v), w), i = y * w + x; return Math.min(1, Math.max(DX[i], DX[Math.max(0, i - 1)], DX[i + 1]) / 14); }; S.push(Math.min(g(a), g(b)));
      // bord horizontal, légèrement incliné si besoin
      let e = 0; for (const t of [-.08, -.04, 0, .04, .08]) { const L = []; for (let x = Math.round(a + m); x < b - m; x += 1) { const yy = Math.round(y + (x - (a + b) / 2) * t); if (yy < 3 || yy >= h - 3) continue; const i = yy * w + CLz452(x, w); L.push(Math.min(60, Math.max(DY[i], DY[i - w], DY[i + w]))); } L.sort((p, q) => p - q); if (L.length) e = Math.max(e, (tri(L, .25) + tri(L, .5)) / 120 - Math.abs(t) * .2); } E.push(e); }
    const n = C.length, cs = A => { const P = [0]; A.forEach(v => P.push(P[P.length - 1] + v)); return P; }, PC = cs(C), PS = cs(S), mean = (P, a, b) => { a = Math.max(0, a); b = Math.min(n, b); return b > a ? (P[b] - P[a]) / (b - a) : 0; };
    const z = Math.max(6, Math.round(H0 * .07)), like = (a, b) => Math.max(mean(PC, a, b), mean(PS, a, b)), J = (y, s) => { const i = y - y0, g = 3; const inn = s > 0 ? like(i + g, i + g + z) : like(i - g - z, i - g), out = s > 0 ? like(i - g - z, i - g) : like(i + g, i + g + z); return E[i] * 1 + inn - out; };
    const pick = (cur, a, b, s) => { let k = null, c = -9; for (let y = Math.max(y0, Math.round(a)); y <= Math.min(y1, Math.round(b)); y++) { const i0 = Math.round(Math.min(y, cur)) - y0 + 3, i1 = Math.round(Math.max(y, cur)) - y0 - 3, plus = (y < cur) === (s > 0);
        if (i1 - i0 > 4) { const q = plus ? Math.min(mean(PC, i0, i1), 9) : mean(PC, i0, i1); if (plus ? q < .55 || mean(PS, i0, i1) < .4 : q > .5) continue; }
        const v = J(y, s) - .25 * Math.abs(y - cur) / H0; if (!k || v > k.v) k = {v, y}; if (Math.abs(y - cur) <= 4) c = Math.max(c, J(y, s)); } return k && k.v > c + ((k.y < cur) === (s > 0) ? .12 : c < .7 ? .35 : 9) ? k.y : cur; };
    let ici = -9; for (let y = Math.max(y0 + 4, Math.round(f.top) - 4); y <= f.top + 4; y++) ici = Math.max(ici, J(y, 1));
    f.top = pick(f.top, f.top - H0 * (ici < .4 ? .5 : .15), f.bot - H0 * .35, 1); const bas = pick(f.bot, f.bot - H0 * .2, f.bot + H0 * .33, -1); const pl = planche505(f); f.bot = bas;
    if (pl != null && bas - pl > H0 * .06 && pl > f.bot0 - H0 * .03) { const n0 = Math.round(pl) - y0; let y = null, v = .2; for (let k = Math.round(-H0 * .03); k <= H0 * .03; k++) if ((E[n0 + k] || 0) > v) { v = E[n0 + k]; y = y0 + n0 + k; } if (y != null && mean(PS, n0 + 3, Math.round(bas) - y0 - 3) < .7) f.bot = y; }
  }
  for (const f of F) bande(f, .06);
  // petit intervalle entre deux voisins, de la couleur de l'un d'eux (cadre arrêté sur un filet doré) : rendu à ce livre
  { const O = [...F].sort((p, q) => p.l + p.r - q.l - q.r); for (let i = 1; i < O.length; i++) { const A = O[i - 1], B = O[i], ya = Math.max(A.top, B.top), yb = Math.min(A.bot, B.bot), H1 = yb - ya, m = Math.min(A.w, B.w); if (m < 30 || H1 < .6 * Math.max(A.bot - A.top, B.bot - B.top)) continue;
    const ar = y => A.r + (y - A.ym) * A.tr, bl = y => B.l + (y - B.ym) * B.tl, g = bl((ya + yb) / 2) - ar((ya + yb) / 2); if (g < m * .06 || g > m * .55 || creux505(A, B, ar, bl, ya, yb)) continue; const n = Math.max(3, Math.round(g)), a = pal2(A), b = pal2(B), dA = [], dB = [];
    for (let u = 0; u < n; u++) { let p = 0, q = 0, k = 0; for (let y = Math.round(ya + H1 * .05); y < yb - H1 * .05; y += 2) { const j = bin((y * w + CLz452(Math.round(ar(y) + (bl(y) - ar(y)) * (u + .5) / n), w)) * 4); p += Math.min(1, a[j] / .025); q += Math.min(1, b[j] / .025); k++; } dA.push(p / k); dB.push(q / k); }
    let best = null, sum = dB.reduce((p, q) => p + q, 0); for (let z = 0; z <= n; z++) { if (!best || sum > best.v) best = {v: sum, z}; if (z < n) sum += dA[z] - dB[z]; }
    if (best.v / n < P.fil) continue; const f = Math.abs(dA.reduce((p, q) => p + q, 0) - dB.reduce((p, q) => p + q, 0)) < n * .1 ? .5 : best.z / n, X = y => ar(y) + (bl(y) - ar(y)) * f, t = (X(yb) - X(ya)) / H1, x = X(ya);
    if (f) { A.r = x + (A.ym - ya) * t; A.tr = t; } if (f < 1) { B.l = x + (B.ym - ya) * t; B.tl = t; } } }
  return F.map(f => { const X = (x, t, y) => [x + (y - f.ym) * t, y]; return [X(f.l, f.tl, f.top), X(f.r, f.tr, f.top), X(f.r, f.tr, f.bot), X(f.l, f.tl, f.bot)]; });
}
const CLz452 = (x, w) => x < 0 ? 0 : x >= w ? w - 1 : x;
function justes452(img, M) {
  const L = M.filter(s => !s.spineQ); if (!L.length) return;
  const IW = imgW(img), IH = imgH(img), k = Math.min(1, 1600 / Math.max(IW, IH)), fin = s => size363(s.Q).wr * k < 34,   // BD fines : couleur mêlée à celle des voisins, le découpage est plus sûr
     c = document.createElement('canvas'); c.width = Math.round(IW * k); c.height = Math.round(IH * k);
  const x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
  try { const R = cale452(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, L.map(s => s.Q.map(p => [p[0] * k, p[1] * k])));
    R.forEach((q, i) => { const s = L[i]; if (fin(s)) return; const n = q.map(p => [clamp(p[0] / k, 0, IW), clamp(p[1] / k, 0, IH)]), h = Math.max(1, s.Q[3][1] - s.Q[0][1]); if (n.every((p, j) => Math.hypot(p[0] - s.Q[j][0], p[1] - s.Q[j][1]) < h * .008)) return; s.Q = n; s.Q0 = null; s.merged = true; });
  } catch (e) { console.warn('LibraID 4.52 cadres', e); }
  c.width = c.height = 0;
}

/* ---------- 2. Fenêtres photo : pièce 3D masquée, pincement réservé à la photo ---------- */
const photo452 = () => { const m = $('#modal'), b = $('#mbox'); return !!(m && m.classList.contains('on') && b.querySelector('#sGo,#u34Go,.fe20-area')); };
const pose452 = () => document.documentElement.classList.toggle('photo452', photo452());
new MutationObserver(pose452).observe($('#modal'), {attributes: true, attributeFilter: ['class']});
new MutationObserver(pose452).observe($('#mbox'), {childList: true});
const PINCE452 = {d: 0, x: 0, y: 0, v: null}, ZOOM452 = new Map();   // zoom de chaque photo, gardé quand la liste est redessinée
const deux452 = e => { const [a, b] = e.touches; return {d: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2}; };
const num452 = v => { const b = v.closest('.shotw48')?.querySelector('[data-add48]'); return b ? b.dataset.add48 : '0'; };
/* agrandit la photo de vérification autour du point (x, y) de l'écran */
function zoom452(v, z, x, y, dx = 0, dy = 0) {
  const c = v.closest('.cad452'); if (!c) return; const k0 = ZOOM452.get(num452(v)) || 1, k = clamp(z, 1, 6), r = c.getBoundingClientRect(), px = (x - r.left + c.scrollLeft) / k0, py = (y - r.top + c.scrollTop) / k0;
  ZOOM452.set(num452(v), k); v.style.setProperty('--z452', k); c.scrollLeft = px * k - (x - r.left) - dx; c.scrollTop = py * k - (y - r.top) - dy;
}
document.addEventListener('touchstart', e => {
  if (e.touches.length !== 2 || !photo452()) return; e.preventDefault(); Object.assign(PINCE452, deux452(e)); const t = e.target; PINCE452.v = t.closest && t.closest('#review .shotv');
}, {passive: false, capture: true});
document.addEventListener('touchmove', e => {
  if (e.touches.length < 2 || !photo452()) return; e.preventDefault(); const n = deux452(e), P = PINCE452, f = n.d / (P.d || n.d), ed = ED452.ed;
  if (P.v && P.v.isConnected) zoom452(P.v, (ZOOM452.get(num452(P.v)) || 1) * f, n.x, n.y, n.x - P.x, n.y - P.y);
  else if (ed && ![...e.touches].every(t => t.target === ed.cv)) ed.pince(f, n.x, n.y, n.x - P.x, n.y - P.y);   // les deux doigts sur la photo : déjà géré par l'éditeur
  Object.assign(P, n);
}, {passive: false, capture: true});
/* Safari : le zoom de la page est refusé dans ces fenêtres (il faisait redessiner toute l'application en grand) */
['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => { if (photo452()) e.preventDefault(); }, {passive: false}));
/* photo de vérification : cadre défilant et boutons − / ＋ */
function cadre452() {
  $$('#review .shotv').forEach(v => { if (v.closest('.cad452')) return; const c = document.createElement('div'); c.className = 'cad452'; v.before(c); c.append(v); v.style.setProperty('--z452', ZOOM452.get(num452(v)) || 1);
    const b = document.createElement('div'); b.className = 'zb452'; b.innerHTML = `<button type="button" class="btn s" data-z452="-1" aria-label="${esc(t452('Dézoomer'))}">−</button><button type="button" class="btn s" data-z452="1" aria-label="${esc(t452('Zoomer'))}">＋</button>`; c.after(b);
    b.addEventListener('click', e => { const k = e.target.closest('[data-z452]'); if (!k) return; e.stopPropagation(); const r = c.getBoundingClientRect(); zoom452(v, (ZOOM452.get(num452(v)) || 1) * (+k.dataset.z452 > 0 ? 1.5 : 1 / 1.5), r.left + r.width / 2, r.top + r.height / 2); }); });
}
new MutationObserver(() => { const r = $('#review'); if (r && r.querySelector('.shotv')) cadre452(); }).observe($('#mbox'), {childList: true, subtree: true});

{ const s = document.createElement('style'); s.id = 'css452'; s.textContent = `
html.photo452.touch #viewport,html.photo452.touch #viewport *{visibility:hidden!important}
html.photo452 #mbox{touch-action:pan-x pan-y}
#review .shots{align-items:flex-start}#review .shotw48{max-width:100%;flex:none}
#review .cad452{overflow:auto;max-width:100%;max-height:min(70vh,560px);border-radius:10px;overscroll-behavior:contain;padding-top:18px}
#review .cad452 .shotv{width:calc(var(--z452,1)*min(100%,var(--l452,480px)))}#review .cad452 .shotv img{width:100%;height:auto;max-width:none}
.zb452{display:flex;gap:8px;justify-content:flex-end;margin:6px 0}.zb452 .btn{min-width:44px;min-height:44px;font-size:1.125rem}
@media (min-width:701px){#review .cad452 .shotv{--l452:640px}}
@media (max-height:500px) and (orientation:landscape){
 .camwrap:not(#camwrap),#camwrap.on459,#mbox .camwrap[style]{aspect-ratio:auto!important;height:calc(100vh - 130px);height:calc(100dvh - 130px);min-height:160px}
 .camwrap video{object-fit:contain}
 #mbox.fe67>.mbody{overflow-y:auto}
 html.photo452 #mbox>.dhead{padding-top:calc(4px + env(safe-area-inset-top));padding-bottom:4px}
 #review .cad452{max-height:calc(100vh - 110px);max-height:calc(100dvh - 110px)}
 #mbox .mbody{padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right))}
}`; document.head.appendChild(s); }
if (typeof sujet51 === 'function') sujet51('add', {k452: true, v: ['4.52'], t: 'Photo d’étagère : zoomer et corriger un cadre', s: 'Le zoom agit sur la photo, pas sur l’écran',
  kw: 'zoom pincer photo etagere cadre recadrer detourage meuble morceau coupe paysage',
  steps: [
    {x: 'Après l’analyse, pincez-la à deux doigts, ou touchez ＋, pour agrandir la photo. Touchez un cadre pour le corriger : le même geste zoome aussi dans la fenêtre de détourage.', sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
    {x: 'Une étagère coupée par le bord de la photo est ignorée. Photographiez une étagère à la fois, livres entiers. Un livre manque : « ＋ Livre oublié ».'},
    {x: 'Si l’IA ne répond pas, LibraID le dit au lieu de proposer des cadres au hasard. Vos photos restent là : touchez de nouveau « Analyser avec l’IA ».'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  const s = S.find(x => x && x.s451); if (s && !s.s452) { s.s452 = true; s.x = 'Pendant l’analyse d’une étagère, les titres s’affichent au fur et à mesure. La fiche, la couverture et le dos se cherchent ensuite en arrière-plan : vous pouvez enregistrer sans attendre. Le zoom agit sur la photo, pas sur l’écran.';   // une seule phrase : elle est traduite d'un bloc
  }
  return S;
});
