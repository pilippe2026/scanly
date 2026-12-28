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
  if (lu && lu !== f) Object.assign(f, {t: lu.t, a: lu.a, se: lu.se, v: lu.v, e: lu.e, ty: lu.ty, c: lu.c});
  L.slice(1).forEach(s => M.splice(M.indexOf(s), 1));
}
const cle452 = s => s.t ? norm(s.t) + '|' + (parseInt(s.v) || '') : '';
function tri452(M, bands, W, ko) {
  const n0 = M.length;
  bands.forEach((B, r) => {
    const G = (B.G || []).map(d => ({d, l: d.x0 * W, r: d.x1 * W, w: (d.x1 - d.x0) * W, c: (d.x0 + d.x1) / 2 * W})), gw = G.length ? median24(G.map(g => g.w)) : 0, bh = B.y1 - B.y0;
    const rang = () => M.filter(s => s.row === r + 1).map(s => ({s, ...larg452(s)})).sort((a, b) => a.c - b.c);
    // a. plusieurs cadres dans un seul livre vu par l'IA, sans deux titres différents : un seul livre
    for (const g of G) { if (g.w > gw * 2.2) continue;
      const L = rang().filter(o => o.c > g.l && o.c < g.r && Math.min(o.r, g.r) - Math.max(o.l, g.l) >= o.w * .6); if (L.length < 2 || !L.some(o => o.s.vu452)) continue;
      if (new Set(L.map(o => cle452(o.s)).filter(Boolean)).size < 2) joint452(M, L.map(o => o.s)); }
    // b. voisins de même titre et même tome, ou morceau signalé par la lecture (« suite »), dans la largeur d'un seul livre
    const lim = gw ? gw * 1.5 : bh * .3;
    for (let i = 1, L = rang(); i < L.length; i++) { const p = L[i - 1], q = L[i], w = q.r - p.l;
      if (w > lim || q.l - p.r > Math.min(p.w, q.w) * .35 || G.filter(g => g.c > p.l && g.c < q.r).length > 1) continue;
      const meme = p.s.t && cle452(p.s) === cle452(q.s) && G.length, suite = q.s.cont && (!q.s.t || !p.s.t || cle452(p.s) === cle452(q.s));
      if (meme || suite) { joint452(M, [p.s, q.s]); L = rang(); i--; } }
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
 .camwrap,#mbox .camwrap[style]{aspect-ratio:auto!important;height:calc(100vh - 130px);height:calc(100dvh - 130px);min-height:160px}
 .camwrap video{object-fit:contain}
 #mbox.fe67>.mbody{overflow-y:auto}
 html.photo452 #mbox>.dhead{padding-top:calc(4px + env(safe-area-inset-top));padding-bottom:4px}
 #review .cad452{max-height:calc(100vh - 110px);max-height:calc(100dvh - 110px)}
 #mbox .mbody{padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right))}
}`; document.head.appendChild(s); }
if (typeof sujet51 === 'function') sujet51('add', {k452: true, v: ['4.52'], t: 'Photo d’étagère : zoomer et corriger un cadre', s: 'Le zoom agit sur la photo, pas sur l’écran',
  kw: 'zoom pincer photo etagere cadre recadrer detourage meuble morceau coupe paysage',
  steps: [
    {x: 'Après l’analyse, pincez-la à deux doigts, ou touchez ＋, pour agrandir la photo. Touchez un cadre pour le corriger : le même geste zoome aussi dans la fenêtre de détourage.'},
    {x: 'Une étagère coupée par le bord de la photo est ignorée. Photographiez une étagère à la fois, livres entiers. Un livre manque : « ＋ Livre oublié ».'},
    {x: 'Si l’IA ne répond pas, LibraID le dit au lieu de proposer des cadres au hasard. Vos photos restent là : touchez de nouveau « Analyser avec l’IA ».'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  const s = S.find(x => x && x.s451); if (s && !s.s452) { s.s452 = true; s.x += ' ' + t452('Le zoom agit sur la photo, pas sur l’écran') + '.'; }
  return S;
});
