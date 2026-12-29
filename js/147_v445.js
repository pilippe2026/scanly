/* =====================================================================
   LibraID V4.45 – MONTRER MON ÉTAGÈRE
   Bouton doré « Montrer » dans la barre du bas de la pièce 3D : une image de ses livres dans leur meuble éclairé, signée
   LibraID, à partager ou à enregistrer. Remplace l'ancienne « Image » du menu Outils (planches sans meuble).
   1. Contenu : un meuble (toutes ses étagères ou une seule) ou toute la bibliothèque. Jamais de souhait, de prêt ni de lecteur ;
      le nom du meuble se retire d'une case.
   2. planches445 : quand une étagère est si longue que les livres deviendraient illisibles, elle continue sur la planche
      suivante, dans le même ordre. Rien n'est modifié dans la bibliothèque.
   3. dessin445 : dessiné sur l'appareil, d'après les photos de tranche ENTIÈRES (jamais les vignettes) et l'univers affiché.
      Une couverture (livre de face, ou tranche fabriquée d'après la couverture) est redessinée, sauf réglage « vraies
      couvertures » (partage379). ctx.filter n'existe pas dans Safari : le flou du mur est fait par réduction puis agrandissement.
   Coupé comme la carte d'identité (partage433) : mode enfant, moins de 15 ans sans accord.
   ===================================================================== */
'use strict';
const M445 = {id: '', row: 0, story: false, nom: true, photo: true, n: 0, url: '', file: null};
const F445 = {carree: [2160, 2160], story: [1620, 2880]};   // même poids : 4,7 Mpx
const t445 = t433, e445 = e433;

/* ---------- 1. Livres et planches ---------- */
const meubles445 = () => { const L = cases.filter(c => rangs445(c.id).length); if (!L.length && rangs445(NONE).length) L.push({id: NONE, name: ''}); return L; };
/* étagères non vides : [{row, bs}] */
function rangs445(id) {
  if (id === ALL) return cases.flatMap(c => rangs445(c.id));
  const g = new Map(); books.filter(b => !b.wish && !b.lib338 && caseOf(b) === id).forEach(b => { const r = b.row || 1; if (!g.has(r)) g.set(r, []); g.get(r).push(b); });
  return [...g].sort((a, b) => a[0] - b[0]).map(([row, bs]) => ({row, bs: bs.sort((a, b) => (a.position || 999) - (b.position || 999))}));
}
const T445 = {F: 18, P: 14, M: 20};   // cadre, planche, marge (en unités de livre, comme bookDims)
/* répartit les livres sur les planches pour qu'ils soient le plus grands possible dans RW × RH */
function planches445(rangs, RW, RH, suite) {
  const src = suite ? [rangs.flatMap(r => r.bs)] : rangs.map(r => r.bs), haut = Math.max(...src.map(haut466)) + 26, larg = larg466;
  const coupe = (L, c) => { const tot = rowWidth(L), out = [[]]; let w = 0; for (const b of L) { const bw = larg(b); if (out.length < c && w + bw / 2 > tot / c * out.length) out.push([]); out[out.length - 1].push(b); w += bw; } return out; };
  let best = null;
  for (let c = 1; c <= 60; c++) {
    const L = src.flatMap(r => coupe(r, c)), W = Math.max(200, ...L.map(rowWidth)) + 2 * T445.M, H = L.length * (haut + T445.P) + T445.F - T445.P;
    const k = Math.min(RW / (W + 2 * T445.F), RH / (H + T445.F));
    if (!best || k > best.k * (best.c === 1 && !suite ? 1.3 : 1.001)) best = {c, L, W, H, haut, k};   // une étagère n'est coupée que si le gain se voit
    if (L.length > 60 || c >= Math.max(...src.map(r => r.length))) break;
  }
  return best;
}

/* ---------- 2. Dessin ---------- */
const pause445 = () => new Promise(r => setTimeout(r));
/* tranche sans photo : mêmes couleurs, filets et textes que dans la pièce (book3D, js/02_piece.js) */
function tranche445(x, b, w, h) {
  const col = colOf(b), tc = txtCol(col), deco = hash(b.id) % 3, g = x.createLinearGradient(0, 0, w, 0);
  [[0, .85], [.25, 1], [.5, 1.1], [.75, 1], [1, .8]].forEach(([p, s]) => g.addColorStop(p, shade(col, s))); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = tc; x.globalAlpha = .55; if (deco) x.fillRect(0, 6, w, 1.4); if (deco === 2) x.fillRect(0, h - 7, w, 1.4); x.globalAlpha = 1;
  const F = '"Inter","Segoe UI",Arial,sans-serif'; let bas = h - 12;
  if (b.volume) { const f = clamp(w * .5, 5, 12); x.font = `700 ${f}px ${F}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(cut366(x, b.volume, w - 2), w / 2, h - 12); bas -= f + 6; }
  x.save(); x.translate(w / 2, bas); x.rotate(-Math.PI / 2); x.textBaseline = 'middle'; x.textAlign = 'left';
  const au = lastName(b), fa = clamp(w * .32, 4.5, 9), ft = clamp(w * .46, 5.5, 14); x.font = `500 ${fa}px ${F}`; const la = Math.min(x.measureText(au).width, h * .3), L = bas - 14;
  x.globalAlpha = .85; x.fillText(cut366(x, au, la + 1), L - la, 0); x.globalAlpha = 1;
  const ti = String(b.unknown ? '?' : b.series && b.volume ? b.series : b.title || ''), lt = L - la - 7; x.font = `600 ${ft}px ${F}`; x.font = `600 ${Math.max(Math.min(ft, 5.5), ft * Math.min(1, lt / (x.measureText(ti).width || 1)))}px ${F}`;   // titre long : lettres plus petites avant de couper
  x.fillText(cut366(x, ti, lt + .5), 0, 0); x.restore();
}
/* image d'un livre, ou null s'il faut le dessiner */
async function photo445(b, photo) {
  if (b.faceOut) return partage379() && b.cover && !/^§img:/.test(b.cover) ? await loadImg92(b.cover) : null;
  if (!photo || !hasImg360(b, 'spineImg') || (isGen321(b) && !partage379())) return null;
  return loadImg92(THUMB98.full(b) || '');
}
const poly445 = (x, P) => { x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); };
async function dessin445({id, row = 0, story = false, nom = true, photo = true}, avance = () => true) {
  let rangs = rangs445(id); if (row) rangs = rangs.filter(r => r.row === row); if (!rangs.length) return null;
  const [W, H] = F445[story ? 'story' : 'carree'], u = W / 1080, bord = 50 * u, haut = story ? 170 * u : 62 * u, pied = story ? 330 * u : 178 * u;
  const pl = planches445(rangs, W - 2 * bord, H - haut - pied, id === ALL || id === NONE), {L, W: Wi, haut: rh} = pl, {F, P, M} = T445, k = Math.min(pl.k, 5.2 * u / 2);
  const css = getComputedStyle($('#v-lib')), v = n => css.getPropertyValue(n).trim(), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high';
  const hex = c => { x.fillStyle = '#000'; x.fillStyle = c; return x.fillStyle; }, led = hex(v('--led') || '#fff1cf'), glow = hex((v('--ledGlow') || '#ffd696').replace(/^(rgba\([^,]+,[^,]+,[^,]+),.*$/, '$1,1)').replace(/^(#[0-9a-f]{6})[0-9a-f]{2}$/i, '$1')), nuit = !!CAM.dusk;
  const A = v('--w356a') || '#d9b386', B = v('--w356b') || '#b98a59', C = v('--w356c') || '#9c7146', rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join()},${a})`;
  // le mur de l'univers, flou comme derrière un objet photographié de près
  const TH = THEMES[rt], mur = await loadImg92(TH.img); x.fillStyle = '#0B1F44'; x.fillRect(0, 0, W, H);
  if (mur) { const iw = mur.naturalWidth, ih = mur.naturalHeight, s = Math.max(W / iw, H / ih), w = W / s, h = H / s, sx = clamp((TH.unit.x + TH.unit.w / 2) / 1536 * iw - w / 2, 0, iw - w), sy = clamp((TH.unit.y + TH.unit.h / 2) / 1024 * ih - h / 2, 0, ih - h);
    let a = document.createElement('canvas'), n = 540; a.width = n; a.height = Math.round(n * H / W); a.getContext('2d').drawImage(mur, sx, sy, w, h, 0, 0, a.width, a.height);
    for (const q of [180, 420]) { const b = document.createElement('canvas'); b.width = q; b.height = Math.round(q * H / W); const y = b.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(a, 0, 0, b.width, b.height); a = b; }
    x.drawImage(a, 0, 0, W, H); }
  x.fillStyle = `rgba(6,14,32,${nuit ? .5 : .16})`; x.fillRect(0, 0, W, H);
  // bois : veines de la pièce multipliées par les teintes de l'univers
  const veine = await loadImg92('assets/bois356.webp'); let motif = null;
  if (veine) { const c = document.createElement('canvas'); c.width = c.height = Math.max(64, Math.round(220 * k)); c.getContext('2d').drawImage(veine, 0, 0, c.width, c.height); motif = c; }
  const MW = Wi + 2 * F, MH = L.length * (rh + P) - P + 2 * F, X0 = (W - MW * k) / 2, Y0 = haut + (H - haut - pied - MH * k) / 2;
  x.setTransform(k, 0, 0, k, X0, Y0);
  const bois = (pts, c1, c2, vert = true) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), g = vert ? x.createLinearGradient(0, c, 0, d) : x.createLinearGradient(a, 0, b, 0);
    g.addColorStop(0, c1); g.addColorStop(1, c2); x.save(); poly445(x, pts); x.fillStyle = g; x.fill();
    if (motif) { x.clip(); x.globalCompositeOperation = 'multiply'; x.setTransform(1, 0, 0, 1, X0, Y0); x.fillStyle = x.createPattern(motif, 'repeat'); x.fillRect(a * k - 1, c * k - 1, (b - a) * k + 2, (d - c) * k + 2); } x.restore(); };
  const rect = (a, b, w, h) => [[a, b], [a + w, b], [a + w, b + h], [a, b + h]];
  const fondu = (pts, x1, y1, x2, y2, arrets) => { const g = x.createLinearGradient(x1, y1, x2, y2); arrets.forEach(([p, c]) => g.addColorStop(p, c)); poly445(x, pts); x.fillStyle = g; x.fill(); };
  x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60 * u; x.shadowOffsetY = 22 * u; x.fillStyle = hex(C); x.fillRect(0, 0, MW, MH); x.restore();
  bois(rect(0, 0, MW, MH), A, B);
  const total = L.flat().length, ix = 13, iy = 11, is = 10, force = nuit ? 1 : .78; let fait = 0;
  for (const [i, bs] of L.entries()) {
    const l = F, t = F + i * (rh + P), r = l + Wi, b = t + rh;
    // la niche : fond, plafond, côtés éclairés, dessus de la planche
    bois(rect(l, t, Wi, rh), B, C); x.fillStyle = `rgba(0,0,0,${nuit ? .42 : .2})`; x.fillRect(l, t, Wi, rh);
    const lw = Math.min(Wi * .42, rh * 1.1);
    for (const [e, d] of [[l + ix, 1], [r - ix, -1]]) fondu(rect(Math.min(e, e + d * lw), t + iy, lw, rh - iy - is), e, 0, e + d * lw, 0, [[0, rgba(glow, .85 * force)], [.3, rgba(glow, .34 * force)], [1, rgba(glow, 0)]]);
    bois([[l, t], [r, t], [r - ix, t + iy], [l + ix, t + iy]], C, C); x.fillStyle = 'rgba(0,0,0,.4)'; x.fill();
    for (const [e, d] of [[l, 1], [r, -1]]) { const p = [[e, t], [e + d * ix, t + iy], [e + d * ix, b - is], [e, b]]; bois(p, B, B); fondu(p, e, 0, e + d * ix, 0, [[0, rgba(glow, .15)], [1, rgba(led, .75 * force)]]);
      x.fillStyle = led; poly445(x, [[e + d * 2.5, t + 2.1], [e + d * 5, t + 4.2], [e + d * 5, b - 3.8], [e + d * 2.5, b - 1.9]]); x.fill(); }
    bois([[l + ix, b - is], [r - ix, b - is], [r, b], [l, b]], C, A);
    fondu(rect(l + ix, t + iy, Wi - 2 * ix, 26), 0, t + iy, 0, t + iy + 26, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    // les livres
    const sol = b - 3, L466 = bs.some(plat466) ? rang466(bs) : null; let X = l + M;
    for (let j = 0; j < bs.length; j += 8) {
      const lot = bs.slice(j, j + 8), ims = await Promise.all(lot.map(z => photo445(z, photo))); if (!avance(fait / total)) return null;
      lot.forEach((z, q) => { const {w, h} = bookDims(z), p466 = L466 && L466.P[j + q], couche = plat466(z), X1 = X; if (p466) X = l + M + p466.x; const y = sol - h, im = ims[q];
        x.save(); if (p466) x.translate(0, -p466.y); if (couche) { x.translate(X + h, sol - w); x.rotate(Math.PI / 2); x.translate(-X, -y); }   // V4.66 : même dessin, tourné d'un quart de tour
        fondu(rect(X - 3, sol - 2.5, w + 9, 5), 0, sol - 2.5, 0, sol + 2.5, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
        fondu(rect(X + w, y + 3, 13, h - 3), X + w, 0, X + w + 13, 0, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
        x.save(); x.beginPath(); x.moveTo(X, sol); x.lineTo(X, y + 1.6); x.quadraticCurveTo(X, y, X + 1.6, y); x.lineTo(X + w - 1.6, y); x.quadraticCurveTo(X + w, y, X + w, y + 1.6); x.lineTo(X + w, sol); x.closePath(); x.clip();
        if (im) x.drawImage(im, X, y, w, h); else if (z.faceOut) x.drawImage(fakeCover92(z, Math.round(w * k), Math.round(h * k)), X, y, w, h); else { x.translate(X, y); tranche445(x, z, w, h); x.translate(-X, -y); }
        const g = x.createLinearGradient(X, 0, X + w, 0); (z.faceOut ? [[0, 'rgba(0,0,0,.25)'], [.06, 'rgba(255,255,255,.12)'], [.12, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.12)']] : [[0, 'rgba(0,0,0,.34)'], [.12, 'rgba(0,0,0,.06)'], [.32, 'rgba(255,255,255,.13)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]).forEach(([p, c]) => g.addColorStop(p, c));
        x.fillStyle = g; x.fillRect(X, y, w, h); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(X, y, w, .8); x.restore(); x.restore();
        if (p466) X = z.gapAfter > 0 ? l + M + p466.gx : j + q === bs.length - 1 ? l + M + L466.w : X1; else X += w + 1; const der = j + q === bs.length - 1, serre = (e, s) => { const hs = 92 * s, y2 = sol - hs; x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 5 * k; x.shadowOffsetX = 2 * k; const m = x.createLinearGradient(e, 0, e + 9, 0); m.addColorStop(0, '#f0dcae'); m.addColorStop(.5, '#c9a46e'); m.addColorStop(1, '#8a6a35'); x.fillStyle = m; x.fillRect(e, y2, 9, hs); x.restore(); };
        if (z.gapAfter > 0 && !der) { serre(X + z.gapAfter / 2 - 5, 1); X += z.gapAfter; } else if (der && r - M - X > 24) serre(X + 3, 1); });
      fait += lot.length; await pause445();
    }
    if (r - M - X > 150 && rh > 130) vase445(x, r - M - 46, sol, Math.min(1, rh / 190));
    fondu(rect(l, t, Wi, 12), 0, t, 0, t + 12, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
    if (i < L.length - 1) { bois(rect(l, b, Wi, P), A, C); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(l, b, Wi, .9); fondu(rect(l, b + P, Wi, 9), 0, b + P, 0, b + P + 9, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]); }
  }
  // arêtes du cadre
  x.lineWidth = .9; x.strokeStyle = 'rgba(255,255,255,.35)'; x.strokeRect(.5, .5, MW - 1, MH - 1); x.strokeStyle = 'rgba(0,0,0,.4)'; x.strokeRect(F, F, Wi, MH - 2 * F);
  // signature
  x.setTransform(1, 0, 0, 1, 0, 0); const hp = pied * (story ? 1.25 : 1.15), g = x.createLinearGradient(0, H - hp, 0, H); g.addColorStop(0, 'rgba(8,18,42,0)'); g.addColorStop(.42, 'rgba(8,18,42,.78)'); g.addColorStop(1, 'rgba(8,18,42,.95)');
  const yb = Math.max(H - hp, Y0 + MH * k); x.save(); x.beginPath(); x.rect(0, yb, W, H - yb); x.rect(0, H - hp, X0, hp); x.rect(X0 + MW * k, H - hp, W, hp); x.clip(); x.fillStyle = g; x.fillRect(0, H - hp, W, hp); x.restore();
  const base = H - (story ? 170 : 74) * u, D = W - bord, FT = css.getPropertyValue('--fT') || 'sans-serif', sym = await loadImg92('assets/symbole_inverse.png');
  x.textBaseline = 'alphabetic'; x.textAlign = 'right'; x.font = `600 ${46 * u}px "Outfit",${FT}`; x.fillStyle = '#D4AF7C'; x.fillText('ID', D, base); const wi = x.measureText('ID').width; x.fillStyle = '#F8F6F0'; x.fillText('Libra', D - wi, base); const wl = wi + x.measureText('Libra').width;
  if (sym) { const hs = 46 * u, ws = hs * sym.naturalWidth / sym.naturalHeight; x.drawImage(sym, D - wl - ws - 12 * u, base - 40 * u, ws, hs); }
  x.font = `500 ${22 * u}px "Inter","Segoe UI",sans-serif`; x.fillStyle = '#d6deec'; const sl = t445('Chaque livre a une identité.'); x.fillText(sl, D, base + 36 * u);
  if (nom) { const max = W - 2 * bord - Math.max(wl + 70 * u, x.measureText(sl).width) - 30 * u, n = id === ALL || id === NONE ? t445('Ma bibliothèque') : cases.find(c => c.id === id)?.name || '';
    x.textAlign = 'left'; x.fillStyle = '#F8F6F0'; x.font = `600 ${40 * u}px ${FT}`; x.fillText(cut366(x, n, max), bord, base); x.fillStyle = '#D4AF7C'; x.font = `500 ${24 * u}px "Inter","Segoe UI",sans-serif`; x.fillText(total > 1 ? t445('{0} livres', total) : t445('1 livre'), bord, base + 36 * u); }
  const bl = await new Promise(res => cv.toBlob(res, 'image/jpeg', .92)); cv.width = cv.height = 0;
  return bl && new File([bl], `libraid_etagere_${today()}.jpg`, {type: 'image/jpeg'});
}
/* petit vase quand la planche a de la place, comme dans la pièce */
function vase445(x, cx, sol, s) {
  x.save(); x.translate(cx, sol); x.scale(s, s);
  x.strokeStyle = '#4d6b3a'; x.lineWidth = 1.5; [[-30, -128, -.9], [-12, -142, -.4], [8, -134, .3], [26, -118, .9], [-38, -100, -1.3], [36, -96, 1.3]].forEach(([a, b, r]) => {
    x.beginPath(); x.moveTo(0, -60); x.quadraticCurveTo(a * .2, b * .75, a, b); x.stroke(); const g = x.createLinearGradient(a - 8, b - 8, a + 8, b + 8); g.addColorStop(0, '#86ad62'); g.addColorStop(1, '#3f6a35'); x.fillStyle = g;
    x.save(); x.translate(a, b); x.rotate(r); x.beginPath(); x.moveTo(0, 9); x.quadraticCurveTo(-8, -3, 0, -17); x.quadraticCurveTo(8, -3, 0, 9); x.fill(); x.restore(); });
  const v = x.createRadialGradient(-9, -42, 4, 0, -34, 40); v.addColorStop(0, '#ffffff'); v.addColorStop(.6, '#ece7de'); v.addColorStop(1, '#b9b1a4'); x.fillStyle = v; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 12; x.shadowOffsetX = 4;
  x.beginPath(); x.moveTo(-10, -66); x.bezierCurveTo(-14, -58, -28, -50, -27, -28); x.bezierCurveTo(-26, -8, -18, 0, -12, 0); x.lineTo(12, 0); x.bezierCurveTo(18, 0, 26, -8, 27, -28); x.bezierCurveTo(28, -50, 14, -58, 10, -66); x.closePath(); x.fill(); x.restore();
}

/* ---------- 3. La fenêtre ---------- */
async function apercu445() {
  const m = $('#mont445'); if (!m) return; const n = ++M445.n, vu = () => n === M445.n && m.isConnected, go = $('#go445'), box = m.querySelector('.img304w'); M445.file = null; go.disabled = true;
  if (!box.querySelector('img')) box.innerHTML = `<p class="hint"><span class="spin"></span> ${e445('Préparation…')} <span id="pc445"></span></p>`; else box.classList.add('att445');
  let f = null; try { f = await dessin445(M445, p => { const e = $('#pc445'); if (e && p) e.textContent = Math.round(p * 100) + ' %'; return vu(); }); } catch (e) { console.warn('LibraID V4.45', e); }
  if (!vu()) return; box.classList.remove('att445'); if (!f) { box.textContent = t445('L’image n’a pas pu être créée.'); return; }
  if (M445.url) URL.revokeObjectURL(M445.url); M445.url = URL.createObjectURL(f); M445.file = f;
  box.innerHTML = `<img id="img445" alt="${e445('Mon étagère en image')}" src="${M445.url}">`; go.disabled = false; go.lastChild.textContent = ' ' + t445(peut433(f) ? 'Partager / Enregistrer' : 'Enregistrer l’image');
}
function openMontrer445() {
  if (!partage433()) return;
  const L = meubles445(); if (!L.length) return toast(t445('Rangez d’abord un livre dans un meuble.'), 3500);
  const dispo = id => id === ALL ? L.length > 1 : L.some(c => c.id === id); M445.id = dispo(curCase) ? curCase : L.length > 1 && curCase === ALL ? ALL : L[0].id; M445.row = 0;
  const seg = (k, l) => `<button type="button" class="btn ${M445.story === k ? 'p' : 's'} sm" role="radio" aria-checked="${M445.story === k}" data-f445="${k ? 1 : 0}">${e445(l)}</button>`, chk = (id, on, l) => `<label class="chk"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}> ${e445(l)}</label>`;
  openModal(`<div class="dhead"><h3>${e445('Montrer mon étagère')}</h3><button class="x" data-close aria-label="${e445('Fermer')}">×</button></div><div class="mbody" id="mont445"><div class="img304w" aria-live="polite"></div>
    <div class="btns"><button type="button" class="btn g" id="go445" disabled>${I('share', 'ico i424')}<span> ${e445('Enregistrer l’image')}</span></button></div>
    <div class="btns" role="radiogroup" aria-label="${e445('Format de l’image')}">${seg(false, 'Carrée')}${seg(true, 'Story')}</div>
    <div class="ch445">${L.length > 1 ? `<select class="fld" id="cas445" data-tri331="1" aria-label="${e445('Meuble')}"><option value="${ALL}">${e445('Toute la bibliothèque')}</option>${L.map(c => `<option value="${esc(c.id)}" data-no-i18n>${esc(c.name)}</option>`).join('')}</select>` : ''}<select class="fld" id="row445" data-tri331="0" aria-label="${e445('Étagère')}"></select></div>
    ${chk('nom445', M445.nom, 'Afficher le nom du meuble et le nombre de livres')}${books.some(b => hasImg360(b, 'spineImg')) ? chk('pho445', M445.photo, 'Montrer mes tranches en photo') : ''}
    <p class="hint">${e445('Ni souhait, ni prêt, ni lecteur sur l’image. Vérifiez-la avant de l’envoyer.')}</p></div>`, 'sm');
  const c = $('#cas445'); if (c) c.value = M445.id; rangees445(); apercu445();
}
function rangees445() {
  const s = $('#row445'), R = M445.id === ALL || M445.id === NONE ? [] : rangs445(M445.id); s.hidden = R.length < 2;
  s.innerHTML = `<option value="0">${e445('Toutes les étagères')}</option>` + R.map(r => `<option value="${r.row}">${e445('Étagère {0}', r.row)}</option>`).join(''); s.value = '0';
}
async function envoi445() {
  const f = M445.file; if (!f) return;
  if (peut433(f)) { try { await navigator.share({files: [f]}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = M445.url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return; if (t.closest('#go445')) return void envoi445();
  const f = t.closest('[data-f445]'); if (f) { M445.story = f.dataset.f445 === '1'; $$('[data-f445]').forEach(x => { const on = x === f; x.className = `btn ${on ? 'p' : 's'} sm`; x.setAttribute('aria-checked', on); }); apercu445(); }
});
document.addEventListener('change', e => {
  const t = e.target; if (!t || !t.closest || !t.closest('#mont445')) return;
  if (t.id === 'cas445') { M445.id = t.value; M445.row = 0; rangees445(); } else if (t.id === 'row445') M445.row = +t.value; else if (t.id === 'nom445') M445.nom = t.checked; else if (t.id === 'pho445') M445.photo = t.checked; else return;
  apercu445();
});

/* ---------- 4. Style, aide, visite ---------- */
{ const s = document.createElement('style'); s.id = 'css445'; s.textContent = `
#camBar #bMontrer445{background:var(--gold);color:var(--navy);font-weight:700;margin-left:4px}#camBar #bMontrer445:hover{background:#e0bf90;color:var(--navy)}
#bMontrer445 .ico{width:18px;height:18px}#bMontrer445 .c445{display:none}
@media (max-width:900px) and (min-height:501px){#camBar #bMontrer445{flex-direction:column;justify-content:center;gap:1px;min-width:54px;padding:3px 6px!important}#bMontrer445 .ico{width:20px;height:20px}#bMontrer445 .l445{display:none}#bMontrer445 .c445{display:block;font:700 .625rem/1.1 var(--fB)}}
@media (max-width:480px) and (min-height:501px){#camBar{gap:1px;padding:3px 4px}#camBar>.sep,#camBar #bRedo + .sep{display:none!important}#camBar #bUndo,#camBar #bRedo,#camBar .ddt,#zoomLbl,#camBar #bMontrer445{min-width:44px;padding:3px 4px!important}#camBar #bMontrer445{padding:3px 7px!important}}
@media (max-width:360px) and (min-height:501px){#camBar #zoomLbl{display:none!important}}
@media (min-width:361px) and (max-width:480px) and (min-height:501px){#camBar #bUndo,#camBar #bRedo,#camBar .ddt,#zoomLbl{min-width:52px}}
@media (max-height:500px){#bMontrer445 .l445{display:none}}
#mont445 .img304w{min-height:180px;margin-top:0;transition:opacity .2s}#mont445 .img304w.att445{opacity:.45}#mont445 .img304w img{max-height:44vh}
#go445{flex:1;min-height:48px;justify-content:center}#mont445 .btns{margin-top:10px}#mont445 .chk{display:flex;gap:8px;align-items:center;min-height:44px}
.ch445{display:flex;gap:8px;margin-top:10px}.ch445 .fld{flex:1;min-width:0;min-height:44px}.ch445 [hidden]{display:none}
`; document.head.appendChild(s); }
if (typeof sujet51 === 'function') sujet51('order', {k445: true, v: ['4.45'], t: 'Montrer mon étagère', s: 'Une belle image de vos livres, à partager',
  kw: 'montrer partager image photo etagere bibliotheque meuble story instagram whatsapp enregistrer signature outils',
  steps: [
    {x: 'Dans la pièce 3D, le bouton doré « Montrer » prépare une image de votre meuble, avec vos livres et l’univers choisi. Elle reste sur votre appareil tant que vous ne la partagez pas.', prep: async () => { closeModal(); setView('lib'); BARS425.show(); await new Promise(r => setTimeout(r, 300)); }, sel: ['#bMontrer445', '#camBar']},
    {x: 'Choisissez une image carrée ou une story, tout le meuble ou une seule étagère. Une étagère très longue continue sur la planche suivante, dans le même ordre, pour que les titres restent lisibles.'},
    {x: 'Le nom du meuble se retire d’une case. Ni souhait, ni prêt, ni lecteur n’apparaît sur l’image.'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  const i = S.findIndex(x => x && x.sel === '#camBar'); if (i >= 0 && partage433() && !S.some(x => x && x.s445)) S.splice(i + 1, 0, {s445: true, t: 'Montrer mon étagère', x: 'Le bouton doré « Montrer » fait de votre meuble une image à partager ou à enregistrer.', sel: '#bMontrer445'}); return S; });
