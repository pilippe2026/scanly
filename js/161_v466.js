/* =====================================================================
   LibraID V4.66 – LIVRES POSÉS À L'HORIZONTAL
   Constat (utilisateur, iPhone) : un livre couché sur une rangée de livres debout n'était pas repéré ; ajouté avec un cadre à la main, il
   était rangé debout entre deux livres, avec sa tranche écrasée (image large étirée dans un livre haut).
   Causes : les cadres plus larges que hauts de la lecture d'ensemble étaient jetés (bandsFrom) ; le découpage ne cherche que des bords
   verticaux ; la photo de la tranche était gardée dans le sens de la photo.
   Maintenant :
   - la tranche est TOUJOURS enregistrée debout (haut du livre en haut) : fiche, livre 3D et relecture par l'IA ne changent pas ;
   - book.couche466 dit comment le livre est posé : 'dessus' (couché sur ses voisins debout), 'pile' (couché sur la planche, en pile
     avec les livres couchés voisins), absent = debout ;
   - rang466 place les livres d'une étagère (pièce 3D, vue d'ensemble, « Montrer mon étagère »).
   ===================================================================== */
'use strict';
const t466 = s => T28(s);
const plat466 = b => !!b && !!b.couche466 && !b.faceOut;
const RATIO466 = 1.6;   // au moins 1,6 fois plus large que haut : tranche d'un livre couché

/* ---------- 1. Géométrie d'un cadre ---------- */
/* cadre posé à plat sur la photo, quel que soit l'ordre de ses coins */
function aplat466(Q) { const {hr, wr} = size363(Q), [p, q] = wr > hr * RATIO466 ? [Q[0], Q[1]] : hr > wr * RATIO466 ? [Q[0], Q[3]] : []; return !!p && Math.abs(q[0] - p[0]) > 1.2 * Math.abs(q[1] - p[1]); }
/* coins remis dans l'ordre d'une tranche debout [hg, hd, bd, bg] : le haut du livre est à droite, le titre se lit de gauche à droite */
function droit466(Q) { const {hr, wr} = size363(Q); return wr > hr * RATIO466 && aplat466(Q) ? [Q[1], Q[2], Q[3], Q[0]] : Q; }
const demi466 = Q => [Q[2], Q[3], Q[0], Q[1]];   // demi-tour
const photo466 = Q => { const s = [...Q].sort((a, b) => a[0] - b[0]), g = s.slice(0, 2).sort((a, b) => a[1] - b[1]), d = s.slice(2).sort((a, b) => a[1] - b[1]); return [g[0], d[0], d[1], g[1]]; };   // coins dans l'ordre de la photo
/* zone autour du cadre, tournée d'un quart de tour : le livre couché y est debout */
function tourne466(img, Q, max = 1400) {
  const IW = imgW(img), IH = imgH(img), B = quadBox(Q), w = B.x1 - B.x0, h = B.y1 - B.y0, x0 = clamp(B.x0 - w * .12, 0, IW), x1 = clamp(B.x1 + w * .12, 0, IW), y0 = clamp(B.y0 - h * .9, 0, IH), y1 = clamp(B.y1 + h * .9, 0, IH);
  const k = Math.min(1, max / Math.max(1, x1 - x0)), c = document.createElement('canvas'); c.width = Math.max(8, Math.round((y1 - y0) * k)); c.height = Math.max(8, Math.round((x1 - x0) * k));
  const x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingQuality = 'high'; x.setTransform(0, -k, k, 0, -y0 * k, x1 * k); x.drawImage(img, 0, 0);
  return {c, va: p => [(p[1] - y0) * k, (x1 - p[0]) * k], vient: p => [clamp(x1 - p[1] / k, 0, IW), clamp(y0 + p[0] / k, 0, IH)]};
}
/* détection automatique d'un livre couché : la même que pour un livre debout, sur la zone tournée */
function auto466(img, Q) {
  const D = droit466(Q), inv = D[0][0] < D[3][0], T = tourne466(img, D), r = auto415(T.c, (inv ? demi466(D) : D).map(T.va)), q = r.quad.map(T.vient);
  T.c.width = 0; return {...r, quad: inv ? demi466(q) : q};
}

/* ---------- 2. Photo d'étagère ---------- */
/* livres couchés vus par la lecture d'ensemble (lu : cadres 0-1), cadres ajustés sur la photo */
function plats466(img, lu, W, H) {
  const h = d => (d.y1 - d.y0) * H, w = d => (d.x1 - d.x0) * W, debout = lu.filter(d => w(d) < h(d) * 1.3), hm = debout.length ? median24(debout.map(h)) : 0, out = [];
  for (const d of lu) {
    if (w(d) < h(d) * (d.pl ? 1.3 : RATIO466) || h(d) < 4 || (hm && (w(d) < hm * .35 || w(d) > hm * 2.2 || h(d) > hm * .7))) continue;
    const Q0 = [[d.x0 * W, d.y0 * H], [d.x1 * W, d.y0 * H], [d.x1 * W, d.y1 * H], [d.x0 * W, d.y1 * H]]; let Q = droit466(Q0); if (Q === Q0) Q = [Q0[1], Q0[2], Q0[3], Q0[0]];
    // un cadre ajusté n'est gardé que s'il reste sur le même livre
    try { const q = auto466(img, Q).quad, a = quadBox(Q), b = quadBox(q), it = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
      const s = B => (B.x1 - B.x0) * (B.y1 - B.y0); if (it > .6 * (s(a) + s(b) - it)) Q = q; } catch (e) { console.warn('LibraID 4.66 cadre couché', e); }
    if (out.some(o => { const a = quadBox(o.Q), b = quadBox(Q), it = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)); return it > .5 * Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)); })) continue;   // vu deux fois
    const Qr = photo466(Q); out.push({plat: true, Q, Qr, read: extractQuad(img, Qr, 420).crop, hint: d.t ? d.t + (d.v ? ' (tome ' + d.v + ')' : '') : '', g: d, tilt: 0, cand: [], wImg: 0});
  }
  return out;
}
/* faux livres debout découpés à travers une pile de livres couchés */
function sansPlats466(L, PL) {
  if (!PL.length) return L; const B = PL.map(p => quadBox(p.Q));
  return L.filter(s => { const q = quadBox(s.Q), c = (q.x0 + q.x1) / 2, h = q.y1 - q.y0, S = B.filter(b => b.x0 < c && b.x1 > c); if (!S.length) return true;
    const pris = S.reduce((n, b) => n + Math.max(0, Math.min(b.y1, q.y1) - Math.max(b.y0, q.y0)), 0); return pris < h * .5 && !S.some(b => b.y1 > q.y1 - h * .12); });
}
/* titres non lus : ceux de la lecture d'ensemble ; tranche photographiée à l'envers : remise dans le sens de lecture */
function lus466(PL) {
  return PL.filter(s => { if (!s.ok && s.g.t) Object.assign(s, {t: s.g.t, a: s.g.a, se: s.g.s, cy: s.g.cy, v: s.g.v, e: s.g.e, ty: s.g.ty, c: Math.min(.6, s.g.c || .6)}); if (s.envers) s.Q = demi466(s.Q); return !(s.notBook && !s.g.t); });
}
/* étagère et place de chaque livre couché : d'après ce qui le porte (livres debout, autre livre couché, planche). M : livres debout, déjà dans l'ordre */
function pose466(PL, M) {
  const bx = s => { const q = quadBox(s.Q); return {...q, s, row: s.row, cle: (q.x0 + q.x1) / 2}; }, U = M.map(bx), hm = U.length ? median24(U.map(o => o.y1 - o.y0)) : 0, P = [];
  const rangs = [...new Set(U.map(o => o.row))].map(row => { const L = U.filter(o => o.row === row); return {row, bas: median24(L.map(o => o.y1)), haut: median24(L.map(o => o.y0))}; }).sort((a, b) => a.bas - b.bas);
  for (const o of PL.map(bx).sort((a, b) => b.y1 - a.y1)) { const l = o.x1 - o.x0, e = o.y1 - o.y0, tol = Math.max(e * .6, (hm || l) * .12);
    const base = [...U, ...P].filter(p => Math.min(o.x1, p.x1) - Math.max(o.x0, p.x0) > .25 * Math.min(l, p.x1 - p.x0) && p.y1 > o.y1 && Math.abs(p.y0 - o.y1) < tol).sort((a, b) => Math.abs(a.y0 - o.y1) - Math.abs(b.y0 - o.y1))[0];
    if (base) { o.row = base.row; o.s.pose = base.s.pose === 'pile' ? 'pile' : 'dessus'; if (base.s.pose) o.cle = base.cle; }
    else { const r = rangs.find(r => Math.abs(r.bas - o.y1) < hm * .15) || rangs.find(r => o.y1 < r.bas && o.y1 > r.haut - hm * .3), v = P.find(p => p.sol && Math.abs(p.y1 - o.y1) < l * .3);
      o.s.pose = r && Math.abs(r.bas - o.y1) >= hm * .15 ? 'dessus' : 'pile'; o.sol = o.s.pose === 'pile';
      if (r) o.row = r.row; else if (v) o.row = v.row; else { const n = rangs.filter(r => r.bas < o.y1).pop(), nouv = P.filter(p => p.sol && p.row % 1).length + 1; o.row = (n ? n.row : 0) + 1 - nouv * .01; } }   // étagère qui ne porte que des livres couchés
    o.s.row = o.row; P.push(o);
    // un livre debout s'arrête sous le livre couché qu'il porte
    if (o.s.pose === 'dessus') U.forEach(u => { const c = (u.x0 + u.x1) / 2, Q = u.s.Q; if (u.row !== o.row || c < o.x0 || c > o.x1 || u.y1 < o.y1 || u.s.spineQ) return; const q = photo466(o.s.Q), y = q[3][1] + (q[2][1] - q[3][1]) * clamp((c - q[3][0]) / Math.max(1, q[2][0] - q[3][0]), 0, 1), t = (Q[0][1] + Q[1][1]) / 2;
      if (t > y - (u.y1 - u.y0) * .01) return; const at = (p, z) => [p[0] + (z[0] - p[0]) * (y - p[1]) / ((z[1] - p[1]) || 1), y]; u.s.Q = [at(Q[0], Q[3]), at(Q[1], Q[2]), Q[2], Q[3]]; });
  }
  const cle = s => { const p = P.find(o => o.s === s); if (p) return p.cle; const q = quadBox(s.Q); return (q.x0 + q.x1) / 2; };
  P.forEach(o => { let i = M.findIndex(s => s.row > o.row || (s.row === o.row && cle(s) > o.cle)); if (i < 0) i = M.length; M.splice(i, 0, o.s); });
}
/* même chose pour un cadre ajouté à la main : B = autres cadres de la photo [y0, x0, y1, x1] ; renvoie le livre voisin et la pose */
function voisin466(box, B) {
  const [y0, x0, y1, x1] = box, dx = d => Math.max(0, Math.max(x0, d._box[1]) - Math.min(x1, d._box[3])), sous = B.filter(d => !d.couche466 && dx(d) === 0 && d._box[2] > y1), hm = median24(B.filter(d => !d.couche466).map(d => d._box[2] - d._box[0])) || 0;
  const s = sous.filter(d => d._box[0] - y1 < hm * .5).sort((a, b) => Math.abs((a._box[1] + a._box[3]) - x0 - x1) - Math.abs((b._box[1] + b._box[3]) - x0 - x1))[0];
  if (s) return {near: s, pose: 'dessus'};
  const c = B.filter(d => d.couche466 && dx(d) === 0).sort((a, b) => Math.abs(a._box[0] - y1) - Math.abs(b._box[0] - y1))[0]; if (c && Math.abs(c._box[0] - y1) < (y1 - y0) * 1.5) return {near: c, pose: c.couche466};
  return {near: null, pose: 'pile'};
}

/* numéro d'un cadre sur la photo : à côté d'un livre couché, et dans le livre debout qui en porte un, pour ne pas cacher sa tranche */
const num466 = (d, L) => d.couche466 ? ' cote466' : L.some(o => o.couche466 && o._shot === d._shot && o._box && o._box[1] < d._box[3] && o._box[3] > d._box[1] && o._box[2] <= d._box[0] + 40 && o._box[2] > d._box[0] - 60) ? ' dans466' : '';

/* ---------- 3. Place des livres sur une étagère (unités de livre) ---------- */
const PILE466 = 190;   // hauteur au-delà de laquelle une nouvelle pile commence
const larg466 = b => plat466(b) ? (b.couche466 === 'dessus' ? 0 : bookDims(b).w) : rowWidth([b]);   // place prise en largeur, pour répartir des livres
/* r : livres dans l'ordre → P[i] = {x, y (au-dessus de la planche), w, h, gx : début de l'espace qui suit}, w et h de l'ensemble */
function rang466(r) {
  const P = [], pose = [], sur = [], seul = !r.some(b => !plat466(b)); let x = 0, pile = null, h = 0;
  r.forEach((b, i) => { const d = bookDims(b), gap = b.gapAfter > 0 ? b.gapAfter : 0; let p;
    if (!plat466(b)) { pile = null; p = {x, y: 0, w: d.w, h: d.h}; x += d.w + 1; }
    else if (b.couche466 === 'pile' || seul) { if (!pile || pile.h + d.w > PILE466) { pile = {x, h: 0, w: 0}; } p = {x: pile.x, y: pile.h, w: d.h, h: d.w}; pile.h += d.w; if (d.h > pile.w) { x = pile.x + d.h + 1; pile.w = d.h; } }
    else { p = {x, y: 0, w: d.h, h: d.w}; sur.push(p); }
    P[i] = p; p.gx = x; if (gap) { x += gap; pile = null; } if (!sur.includes(p)) pose.push(p); });
  const tot = Math.max(x, ...sur.map(p => p.w + 1));
  for (const p of sur) { p.x = clamp(p.x - p.w / 2, 0, tot - p.w - 1); p.y = Math.max(0, ...pose.filter(o => o.x < p.x + p.w - 2 && o.x + o.w > p.x + 2).map(o => o.y + o.h)); pose.push(p); }
  pose.forEach(p => { h = Math.max(h, p.y + p.h); });
  return {P, w: tot, h};
}
const haut466 = r => r.some(plat466) ? rang466(r).h : Math.max(0, ...r.map(b => bookDims(b).h));

/* ---------- 4. Livres déjà enregistrés ---------- */
async function tourneImg466(src, quarts) {   // quarts de tour vers la gauche
  const im = await srcToImg(src), w = imgW(im), h = imgH(im), c = document.createElement('canvas'), x = c.getContext('2d'); [c.width, c.height] = quarts % 2 ? [h, w] : [w, h];
  x.translate(c.width / 2, c.height / 2); x.rotate(-quarts * Math.PI / 2); x.drawImage(im, -w / 2, -h / 2); return c.toDataURL('image/jpeg', .92);
}
/* tranche à l'envers : demi-tour de la photo et de son cadre */
async function retourne466(b) { if (!b.spineImg) return false; b.spineImg = await tourneImg466(b.spineImg, 2); if (Array.isArray(b.quad) && b.quad.length === 4) { const ok = frameKept(b); b.quad = demi466(b.quad); if (ok) b.okQuad = JSON.stringify(b.quad); } b.sens466 = 1; return true; }
/* tranche large rangée debout par une version précédente : remise dans le bon sens, livre couché */
async function repare466() {
  const L = books.filter(b => !b.wish && !b.faceOut && !b.couche466 && hasImg360(b, 'spineImg') && (+b.wU > +b.hU * .5 || (Array.isArray(b.quad) && b.quad.length === 4 && (B => B.x1 - B.x0 > (B.y1 - B.y0) * .9)(quadBox(b.quad))))), faits = [];
  for (const b of L) { try {
    const im = await srcToImg(b.spineImg); if (imgW(im) < imgH(im) * RATIO466) continue; const w = imgW(im), h = imgH(im);
    const imp = b.srcRef?.imp ? imports.find(i => i.id === b.srcRef.imp) : null, src = imp && b.quad && (imp.hd?.[b.srcRef.pi ?? 0] || imp.photos?.[b.srcRef.pi ?? 0]); let H = 0;
    if (src) { const ph = await srcToImg(src), len = size363(photo466(quadPx(b.quad, ph))).wr;   // taille d'après les voisins de la même photo
      const k = median24(books.filter(o => o !== b && o.hU && o.quad && o.srcRef?.imp === imp.id && (o.srcRef.pi ?? 0) === (b.srcRef.pi ?? 0)).map(o => o.hU / size363(quadPx(o.quad, ph)).hr)); if (k) H = len * k; }
    if (b.quad) b.quad = droit466(photo466(b.quad.map(p => [p[0] * w * 10, p[1] * h]))).map(p => [p[0] / w / 10, p[1] / h]);
    b.spineImg = await tourneImg466(b.spineImg, 1); b.couche466 = 'dessus'; b.hU = Math.round(clamp(H || 145, 90, 300)); b.wU = Math.round(clamp(b.hU * h / w, 6, 95)); faits.push(b);
  } catch (e) { console.warn('LibraID 4.66 livre couché', e); } }
  if (faits.length) { await DB.putMany('books', faits); renderAll(); }
  return faits.length;
}
if (!navigator.webdriver) setTimeout(() => repare466().catch(e => console.warn('LibraID 4.66', e)), 6000);
/* l'IA a lu la tranche tête en bas : une seule correction par livre, jamais après un choix fait à la main */
const NOTE466 = 'Ce livre est posé à plat : si le texte de la tranche tournée d’un quart de tour est tête en bas, ajoute "envers":true.';
async function envers466(b, o) { if (!plat466(b) || b.sens466 || !o || o.envers !== true) return; try { if (await retourne466(b)) await DB.put('books', b); } catch (e) { console.warn('LibraID 4.66 sens', e); } }

/* ---------- 5. Fiche : « Livre debout ou couché » ---------- */
const POSES466 = [['', 'Debout'], ['dessus', 'Couché dessus'], ['pile', 'Couché en pile']];
const champ466 = b => `<div class="g3 pose466"><div><label class="l" for="ePose466">Livre debout ou couché</label><select class="fld" id="ePose466">${POSES466.map(([v, l]) => `<option value="${v}" ${(b.couche466 || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>${hasImg360(b, 'spineImg') ? '<div><span class="l" aria-hidden="true">&nbsp;</span><button type="button" class="btn s" id="bSens466">Retourner la tranche</button></div>' : ''}</div>`;
ficheApres(function () {
  const k = $('#dBody #bSens466'), b = books.find(x => x.id === NAV.cur); if (!k || !b) return;
  k.addEventListener('click', async () => { if (!await prepareToolBook()) return; k.disabled = true; const av = {spineImg: b.spineImg, quad: b.quad, okQuad: b.okQuad, sens466: b.sens466};
    try { if (!await retourne466(b)) return; await saveBook(b); renderAll(); openBook(b.id, false, true); showUndo(t466('Tranche retournée'), async () => { const c = books.find(x => x.id === b.id); if (!c) return; for (const f in av) if (av[f] == null) delete c[f]; else c[f] = av[f]; await DB.put('books', c); renderAll(); if (NAV.cur === c.id && $('#drawer').classList.contains('on')) openBook(c.id, false, true); }); }
    catch (e) { toast(e.message); k.disabled = false; } });
});

{ const s = document.createElement('style'); s.id = 'css466'; s.textContent = `
#unit .book.plat466>.fr,#hd437 .book.plat466>.fr{right:auto;bottom:auto;border-radius:2px}
html.eco52 #unit .book.plat466>.fr,html.eco52 #hd437 .book.plat466>.fr{transform:rotate(90deg)!important;border-top:0;border-left:2px solid rgba(255,255,255,.22)}
.bbox.cote466 span{left:auto;right:calc(100% + 1px);top:-1px}.bbox.dans466 span{left:0;top:0}
#mbox.fe67 .btns .btn{min-width:0;white-space:normal;line-height:1.15;overflow-wrap:anywhere}
.pose466 .l{display:block}.pose466 .btn{min-height:44px;width:100%}`; document.head.appendChild(s); }

if (typeof sujet51 === 'function') sujet51('add', {k466: true, v: ['4.66'], t: 'Livres posés à l’horizontal', s: 'Couchés sur les autres livres, ou en pile',
  kw: 'horizontal couche plat pile pose dessus livre tranche deformee debout retourner envers etagere photo cadre',
  steps: [
    {x: 'Un livre couché sur une rangée, ou une pile de livres, est repéré sur la photo de l’étagère. Il reste couché dans la pièce 3D, à la même place.', sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
    {x: 'Il manque ? Touchez « ＋ Livre oublié », puis « Livre couché » : le cadre passe à l’horizontale. Placez-le sur la tranche et touchez « Appliquer ».'},
    {x: 'Dans la fiche, « Livre debout ou couché » change sa position. « Retourner la tranche » corrige un titre à l’envers.'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  const s = S.find(x => x && x.s452); if (s && !s.s466) { s.s466 = true; s.x = 'Photographiez une étagère entière : les livres debout, couchés ou en pile sont reconnus, et les titres s’affichent au fur et à mesure. La fiche, la couverture et le dos se cherchent ensuite en arrière-plan : vous pouvez enregistrer sans attendre.'; }
  return S;
});
