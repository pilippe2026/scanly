/* =====================================================================
   SCANIBOOK V3.67 – LECTURE POUR TOUS (dernière proposition de la critique de la V3.53)
   1. Pile à lire (« Mes lectures », js/97_v338.js) : chaque livre a une poignée ⠿ à glisser (doigt, souris, stylet) ;
      le premier est présenté comme « Prochaine lecture », en plus grand. Toucher la poignée ouvre les autres gestes
      sur iPhone (Je commence) ; au clavier : flèches ↑ ↓ sur la poignée, Échap annule un glisser.
      Le rang est propre à chaque lecteur : b.pal338 (lecteur principal, inchangé) ou b.pal367 = {prénom: rang}.
   2. (Résumé lu à voix haute : retiré à la V4.11, la voix de l'appareil était trop robotique.)
   3. Mode enfant : grandes couvertures (fiche, Mes lectures, Catalogue), fiche sans les détails techniques.
   4. Moins de 18 ans : « Ajouter » et l'accueil mettent en avant le scan en série au lieu d'un vide à la place
      de la photo d'étagère (réservée aux adultes, IA). « Mettre à jour une étagère » (photo + IA) y est caché.
   Perf : aucune couche 3D ; pendant un glisser, seules des translations sont changées.
   ===================================================================== */
'use strict';
const t367 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Pile à lire ---------- */
const autre367 = () => typeof FAM339 !== 'undefined' && FAM339.on && who339() !== V27.me ? who339() : ''; // lecteur actif s'il n'est pas le principal
function rang367(b) { const P = autre367(); return P ? (b.pal367 || {})[P] : b.pal338; }
function setRang367(b, n) { const P = autre367(); if (P) b.pal367 = {...(b.pal367 || {}), [P]: n}; else b.pal338 = n; }
/* « Je commence » depuis la pile : pour le lecteur actif (avant la V3.67, le statut du lecteur principal changeait) */
function commence367(b) { const P = autre367(); if (!P) return start327(b); const v = view339(b, P); start327(v); back339(b, P, v); }
async function move367(b, j) {
  const P = pile338(), i = P.indexOf(b); if (i < 0 || j < 0 || j >= choisis375(P).length || i === j) return false; // V3.75 : seulement parmi les lectures choisies
  P.splice(j, 0, P.splice(i, 1)[0]); await rank338(P, j + 1); reads327(); return true;
}
const DRAG367 = {on: null, quiet: 0};
function place367(D) { // livre tenu : suit le doigt ; les autres s'écartent
  const dy = D.y - D.y0 + D.zone.scrollTop - D.s0, mid = D.tops[D.i] + D.h[D.i] / 2 + dy; let j = 0;
  D.rows.forEach((r, k) => { if (k !== D.i && D.tops[k] + D.h[k] / 2 < mid) j++; }); D.j = j;
  D.rows.forEach((r, k) => { r.style.transform = k === D.i ? `translateY(${dy}px)` : k > D.i && k <= j ? `translateY(${-D.h[D.i]}px)` : k < D.i && k >= j ? `translateY(${D.h[D.i]}px)` : ''; });
}
function tick367() { // défilement automatique près des bords
  const D = DRAG367.on; if (!D) return; if (!D.row.isConnected) return end367(false);
  if (D.moved) { const r = D.zone.getBoundingClientRect(), m = 70, bas = Math.min(r.bottom, innerHeight - (document.body.classList.contains('tabs29') && $('#tabs29') ? $('#tabs29').offsetHeight : 0));
    const v = D.y < r.top + m ? -(r.top + m - D.y) : D.y > bas - m ? D.y - bas + m : 0;
    if (v) { const s = D.zone.scrollTop; D.zone.scrollTop = s + clamp(v / 5, -14, 14); if (D.zone.scrollTop !== s) place367(D); } }
  D.raf = requestAnimationFrame(tick367);
}
async function end367(ok) {
  const D = DRAG367.on; if (!D) return; DRAG367.on = null; cancelAnimationFrame(D.raf);
  if (D.moved) DRAG367.quiet = Date.now() + 400; // le clic qui suit un glisser n'ouvre rien
  const b = books.find(x => x.id === D.id);
  if (ok && D.moved && b && D.row.isConnected && D.j !== D.i && await move367(b, D.j)) { toast(D.j ? `${dispTitle(b)} : ${t367('n°')} ${D.j + 1}` : `${vt345('Prochaine lecture', 'Ta prochaine lecture')} : ${dispTitle(b)}`, 2000); return; }
  D.rows.forEach(r => { r.style.transform = ''; }); D.row.classList.remove('drag367'); D.box.classList.remove('dnd367');
}
document.addEventListener('pointerdown', e => {
  const h = e.target && e.target.closest && e.target.closest('[data-hd367]'); if (!h || DRAG367.on || (e.pointerType === 'mouse' && e.button)) return;
  const box = h.closest('#rvPal338'), row = h.closest('.pal338r'), zone = $('#v-reads'); if (!box || !row) return;
  const rows = [...box.querySelectorAll('.pal338r')], R = rows.map(r => r.getBoundingClientRect());
  DRAG367.on = {id: h.dataset.hd367, p: e.pointerId, box, row, rows, zone, i: rows.indexOf(row), j: rows.indexOf(row), y0: e.clientY, y: e.clientY, s0: zone.scrollTop, tops: R.map(r => r.top), h: R.map(r => r.height), moved: false};
  try { h.setPointerCapture(e.pointerId); } catch (er) {}
  DRAG367.on.raf = requestAnimationFrame(tick367);
});
document.addEventListener('pointermove', e => {
  const D = DRAG367.on; if (!D || e.pointerId !== D.p) return; D.y = e.clientY;
  if (!D.moved) { if (Math.abs(D.y - D.y0) < 5) return; D.moved = true; D.row.classList.add('drag367'); D.box.classList.add('dnd367'); }
  place367(D);
});
document.addEventListener('pointerup', e => { if (DRAG367.on && e.pointerId === DRAG367.on.p) end367(true); });
document.addEventListener('pointercancel', e => { if (DRAG367.on && e.pointerId === DRAG367.on.p) end367(false); });
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  if (Date.now() < DRAG367.quiet && t.closest('#rvPal338')) { DRAG367.quiet = 0; e.preventDefault(); e.stopImmediatePropagation(); return; }
  const h = t.closest('[data-hd367]'); if (!h) return; e.preventDefault(); e.stopImmediatePropagation();
  const o = S338.open !== h.dataset.hd367; S338.open = o ? h.dataset.hd367 : null;
  $$('#rvPal338 .pal338r').forEach(r => { const on = r.dataset.id === S338.open; r.classList.toggle('open367', on); const x = r.querySelector('.hd367'); if (x) x.setAttribute('aria-expanded', String(on)); });
}, true);
document.addEventListener('keydown', async e => {
  if (e.key === 'Escape' && DRAG367.on) { e.preventDefault(); e.stopImmediatePropagation(); return end367(false); }
  const h = e.target && e.target.closest && e.target.closest('[data-hd367]'); if (!h || !/^Arrow(Up|Down)$/.test(e.key)) return;
  e.preventDefault(); e.stopImmediatePropagation(); const id = h.dataset.hd367, b = books.find(x => x.id === id); if (!b) return;
  if (await move367(b, pile338().indexOf(b) + (e.key === 'ArrowUp' ? -1 : 1))) { const n = $$('#rvPal338 [data-hd367]').find(x => x.dataset.hd367 === id); if (n) n.focus(); }
}, true);

/* ---------- 4. Moins de 18 ans : le scan en série à la place de la photo d'étagère ---------- */
/* appelée par openAdd29 (js/10_v229.js) */
function scan367() {
  return `<button type="button" class="sheet29-b scan367" id="ad29Rf"><span class="si">▥</span><span><b>${esc(t367('Scanne toute ton étagère'))}</b><small>${esc(t367('Un bip par livre : la couverture et le résumé arrivent tout seuls. Passe-les l’un après l’autre, puis touche « Terminer ».'))}</small></span></button>`;
}
/* accueil (bibliothèque vide), appelée par renderRoom (js/02_piece.js) */
function accueil367() {
  const p = $('#welcome p'), c = $('#welcome .bar344'), min = IA.kid(); if (!p || !c || (!min && !p.dataset.v367)) return;
  const s = c.querySelector('span'), b = c.querySelector('b');
  if (min && !p.dataset.v367) { [p, s, b].forEach(x => { x.dataset.v367 = window.SCANLY_I18N ? SCANLY_I18N.source(x) : x.textContent; });   // V3.78 : le texte d'origine, pas sa version tutoyée
    p.textContent = t367('Prends une pile de livres et scanne les codes-barres au dos : un bip par livre, et ta bibliothèque se remplit toute seule.');
    b.textContent = t367('Scanne tes livres'); s.textContent = t367('Un ou toute une étagère, à la suite'); }
  else if (!min) [p, s, b].forEach(x => { x.textContent = x.dataset.v367; delete x.dataset.v367; });
}

/* ---------- Styles (rem) ---------- */
{ const st = document.createElement('style'); st.id = 'css367';
  st.textContent = `.next367h{margin:4px 0 0;font:700 .8125rem var(--fT);color:var(--gold2)}
.pal338r.next367{padding:12px;margin:6px 0 10px;border:1px solid var(--gold);border-radius:12px;background:rgba(184,145,58,.09)}
.pal338r.next367 .n338{display:none}.next367 .rv327-cv,.next367 .rv327-cv .cover{width:76px}.next367 .rv327-cv .cover{height:114px}
.next367 .rv327-t b{font-size:1.0625rem;white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3}
.hd367{flex:none;min-width:44px;min-height:44px;border:0;border-radius:10px;background:none;color:var(--slate);font-size:1.375rem;line-height:1;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.hd367:hover{background:rgba(184,145,58,.14)}
.dnd367{-webkit-user-select:none;user-select:none}.dnd367 .pal338r{transition:transform .15s}.dnd367 .hd367{cursor:grabbing}
.dnd367 .drag367{transition:none;position:relative;z-index:3;background:var(--white);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.28)}
@media(prefers-reduced-motion:reduce){.dnd367 .pal338r{transition:none}}
@media(max-width:560px){.pal338r:not(.next367):not(.open367) .rv327-b{display:none}.pal338r.next367 .rv327-b{padding-left:0}}
@media(min-width:561px){.pal338r .hd367{order:3}}
.sheet29 .scan367{border:2px solid var(--gold);background:rgba(184,145,58,.1)}
html.kid337 #stats{display:none}
html.kid337 .rv327-cv,html.kid337 .rv327-cv .cover{width:88px}html.kid337 .rv327-cv .cover{height:132px}
html.kid337 .next367 .rv327-cv,html.kid337 .next367 .rv327-cv .cover{width:128px}html.kid337 .next367 .rv327-cv .cover{height:192px}
html.kid337 .rv327-t b{white-space:normal;font-size:1.0625rem}
@media(min-width:900px){html.kid337 .grid{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}}
html.kid337 #drawer.rd327 :is(.rd327-info,.det-top .price,.det-top .price+.hint,.det-top .badge:not(.g):not(.k)){display:none!important}
html.kid337 #drawer.rd327 .det-top.hero29{flex-direction:column;align-items:center;text-align:center;padding:14px 16px}
html.kid337 #drawer.rd327 .det-top.hero29 .b3v{transform:scale(1.15);margin:16px 0 18px}
html.kid337 #drawer.rd327 .det-top.hero29 h2{font-size:1.5rem}
html.kid337 #drawer.rd327 .det-top .desc{font-size:1.0625rem;line-height:1.6}`;
  document.head.appendChild(st); }

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') {
  const lect = async () => { setView('reads'); await new Promise(r => setTimeout(r, 300)); };
  sujet51('read', {k367: true, v: ['3.67'], t: 'Prochaine lecture', s: 'Glisser la pile à lire',
    kw: 'pile a lire glisser deplacer ordre prochaine lecture poignee enfant grande couverture',
    steps: [
      {x: '« Mes lectures » › « Pile à lire » : le livre du haut est votre « Prochaine lecture ». Glissez la poignée ⠿ pour changer l’ordre de vos lectures choisies. Chaque lecteur de la famille a son propre ordre.', prep: lect, sel: ['#rvPal338', '#v-reads']},
      {x: 'Sur iPhone, touchez la poignée ⠿ sans glisser pour afficher « Je commence ». Au clavier, les flèches ↑ ↓ déplacent le livre.', prep: lect, sel: ['#rvPal338 .hd367', '#rvPal338', '#v-reads']},
      {x: 'En mode enfant, les couvertures sont plus grandes et la fiche va à l’essentiel.',
        prep: async () => { RD327.edit = null; const b = books.find(x => !x.wish && !x.unknown && x.description) || books[0]; if (!b) return; openBook(b.id); await new Promise(r => setTimeout(r, 600)); }, sel: ['#rd327', '#dBody']}]});
  sujet51('add', {k367a: true, v: ['3.67'], t: 'Moins de 18 ans : scanner en série', s: 'Toute une étagère, un bip par livre',
    kw: 'enfant ado adolescent mineur moins de 18 ans scan serie code barre etagere photo ia',
    steps: [{x: 'Sur un profil de moins de 18 ans, « Ajouter » propose d’abord le scan en série : un bip par livre, puis « Terminer » les range tous. La photo d’étagère, qui utilise l’IA, est réservée aux adultes.', prep: () => addSheet51(), sel: ['#ad29Rf', '#tabs29 [data-tab="add"]', '#hScan']}]});
}
if (typeof visite41 === 'function') visite41(function (S) {
  const a = S.find(x => x && x.s338); if (a && !a.s367) { a.s367 = true; a.x += ' ' + t367('« Ranger ma pile » : touchez les couvertures dans l’ordre voulu.'); }
  return S;
});
