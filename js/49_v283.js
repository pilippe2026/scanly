/* =====================================================================
   SCANIBOOK V2.83
   1. Écran d'ouverture animé (#splash83, écrit dans index.html pour apparaître dès la première image) :
      il reste jusqu'à ce que la pièce soit dessinée ET son décor chargé, puis s'efface en fondu.
      Fini l'écran vide puis les livres qui surgissent d'un coup. Pas d'animation infinie (règle perf iOS).
   2. Doublons (« À vérifier ») : la tranche lue (titre, série, tome) passe avant l'ISBN.
      Deux livres au même ISBN mais aux titres ou tomes différents (ex. Charlie T1 / T2, ISBN mal saisi par
      l'éditeur ou la recherche) ne sont plus des doublons : alerte « ISBN partagé à vérifier » à la place.
   3. Ouvrir la fiche d'un doublon depuis la comparaison : bandeau « Doublon k / n » avec ‹ › limités au groupe
      et « Garder celle-ci » (les autres à la corbeille, ↶ annule).
   ===================================================================== */
'use strict';

/* ---------- 1. Écran d'ouverture ---------- */
const S83 = {t0: Date.now(), done: false};
function hideSplash83() {
  if (S83.done) return; S83.done = true; const s = document.getElementById('splash83'); if (!s) return;
  s.classList.add('out'); setTimeout(() => s.remove(), 500);
}
(() => {
  if (!document.getElementById('splash83')) { S83.done = true; return; }
  const MIN = navigator.webdriver || CRASH435 || CRASH317 ? 0 : 1100, // V4.35 : après un redémarrage subi, on revient au meuble sans attendre l'animation
     MAX = 6000; // l'animation (≈1,4 s) a le temps de se jouer ; jamais plus de 6 s
  setTimeout(hideSplash83, MAX);
  const ready = () => { if (S83.done) return; const wait = Math.max(0, MIN - (Date.now() - S83.t0)); setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(hideSplash83)), wait); };
  const bgReady = () => new Promise(res => { try { const src = THEMES[rt] && THEMES[rt].img; if (!src) return res(); const im = new Image(); let ok = false; const fin = () => { if (!ok) { ok = true; res(); } };
    im.onload = fin; im.onerror = fin; setTimeout(fin, 2500); im.src = src; if (im.decode) im.decode().then(fin, fin); } catch (e) { res(); } });
  const prevRR = renderRoom;
  renderRoom = function () {
    const r = prevRR.apply(this, arguments);
    if (!S83.done && !S83.wait && DB.db) { S83.wait = true; bgReady().then(ready); } // 1er dessin après chargement de la base
    return r;
  };
})();

/* ---------- 2. Doublons : la tranche d'abord ---------- */
const tN83 = s => textNorm18(lig498(s)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();   // V4.98 : toutes les écritures (deux titres coréens étaient égaux)
const authOK83 = (a, b) => !a.author || !b.author || auteurs480(a.author, b.author) || tN83(a.author) === tN83(b.author) || sim(a.author, b.author) > .7;
sameEdition18 = function (a, b) {
  // même série : le tome décide, quel que soit l'ISBN
  if (a.series && b.series && a.volume && b.volume && tN83(a.series) === tN83(b.series)) return +a.volume === +b.volume && authOK83(a, b) && !autre470(a, b);   // V4.70 : tome 1 du cycle I et tome 1 du cycle II ne sont pas des doublons
  // deux titres lus : le titre (et le tome) décide, l'ISBN ne suffit plus
  if (a.title && b.title && !a.unknown && !b.unknown && isbnKey52(a) && isbnKey52(a) === isbnKey52(b) && propre470(a.title, a.series).length && propre470(b.title, b.series).length && !oppose476(a, b) && authOK83(a, b)) return true;   // V4.76 : même ISBN, et deux écritures du même titre
  if (a.title && b.title && !a.unknown && !b.unknown) return tN83(a.title) === tN83(b.title) && (+a.volume || 0) === (+b.volume || 0) && authOK83(a, b);
  // titre manquant sur l'une des fiches : l'ISBN reste le seul indice
  const ia = String(a.isbn || '').replace(/[^0-9X]/gi, ''), ib = String(b.isbn || '').replace(/[^0-9X]/gi, '');
  return !!(ia && ib) && SCANLY_SOURCES.isbn13(ia) === SCANLY_SOURCES.isbn13(ib);
};
dupWhy72 = function (g) {
  const a = g[0], b = g[1], same = (f) => f(a) && f(a) === f(b);
  const isbn = same(isbnKey52) ? ' · ' + tr72('même ISBN') : '';
  const w498 = pourquoi498(a, b); if (w498) return w498 + isbn;   // V4.98
  if (a.series && b.series && tN83(a.series) === tN83(b.series) && a.volume && +a.volume === +b.volume) return tr72('Même série et même tome') + isbn;
  if (a.title && b.title && tN83(a.title) === tN83(b.title)) return tr72('Même titre et même auteur') + isbn;
  return tr72('Même ISBN');
};
reviewLabels18.isbn83 = 'ISBN partagé à vérifier';
{ const before83 = reviewReasons18;
  reviewReasons18 = function (b) {
    const had = reviewCache18.has(b.id), r = before83(b);
    if (!had && !b.wish && (r.some(k => k !== 'duplicate') || !b.reviewValidated)) { // fiche validée sans alerte : rien n'est ajouté
      const k = isbnKey52(b);
      if (k && !r.includes('isbn83') && !r.includes('duplicate')) { const L = rvIndex52().get(k) || [];
        if (L.some(o => o.id !== b.id && !o.wish && !doublon498(o, b) && !encours476(o, b))) { r.push('isbn83'); reviewCache18.set(b.id, r); } }
    }
    return r;
  }; }

/* ---------- 3. Passer de doublon en doublon dans la fiche ---------- */
const DUP83 = {list: null, title: ''};
{ const prevORB = openReviewBook18; openReviewBook18 = function () { DUP83.list = null; return prevORB.apply(this, arguments); }; }
function banner83() {
  const old = $('#dup83'); const L = DUP83.list;
  if (!L || NAV.list !== L || !L.includes(NAV.cur) || !$('#drawer').classList.contains('on')) { if (old) old.remove(); if (L && NAV.list !== L) DUP83.list = null; return; }
  const i = L.indexOf(NAV.cur), n = L.length, body = $('#dBody'); if (!body) return;
  const el = old || document.createElement('div'); el.id = 'dup83';
  el.innerHTML = `<div class="d83-t">⧉ ${tr72('Doublon')} <b>${i + 1} / ${n}</b> <span data-no-i18n>« ${esc(DUP83.title)} »</span></div>
    <div class="d83-b"><button type="button" class="btn s sm" data-d83="-1" ${i ? '' : 'disabled'} aria-label="${tr72('Doublon précédent')}">‹ ${tr72('Précédent')}</button>
    <button type="button" class="btn s sm" data-d83="1" ${i < n - 1 ? '' : 'disabled'} aria-label="${tr72('Doublon suivant')}">${tr72('Suivant')} ›</button>
    <button type="button" class="btn p sm" data-d83k="1">✓ ${tr72('Garder celle-ci')}</button></div>`;
  if (body.firstChild !== el) body.insertBefore(el, body.firstChild);
}
{
  ficheApres(function () {
  try { banner83(); setTimeout(banner83, 0); } catch (e) {}
}); }
document.addEventListener('click', async e => {
  const t = e.target.closest && e.target.closest('#dup83 [data-d83],#dup83 [data-d83k]'); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  if (t.dataset.d83) return goNav(+t.dataset.d83);
  const keep = NAV.cur, others = (DUP83.list || []).filter(id => id !== keep && books.some(b => b.id === id)); if (!others.length) return;
  if (!await ask312(`${tr72('Garder cette fiche et mettre les')} ${others.length} ${tr72('autre(s) à la corbeille ?')}`)) return;
  const ok = await deleteBooks(others, tr72('Doublon'), false); DUP83.list = null;
  if (ok) { closeDrawer(); toast(`${tr72('Fiche gardée')}, ${others.length} ${others.length > 1 ? tr72('autres mises à la corbeille') : tr72('autre mise à la corbeille')}. ↶ ${tr72('pour annuler')}`, 4000); }
});
// dans la comparaison : ouvrir une fiche = navigation limitée aux fiches du groupe
{ const root = $('#v-review');
  if (root) root.addEventListener('click', e => {
    const t = e.target.closest('.dup72 [data-open72]'); if (!t) return;
    const sec = t.closest('[data-g72]'), g = (groups72[+sec.dataset.g72] || []).filter(b => books.some(x => x.id === b.id)); if (g.length < 2) return;
    e.stopImmediatePropagation(); e.preventDefault();
    DUP83.list = g.map(b => b.id); DUP83.title = dispTitle(g[0]); NAV.list = DUP83.list; NAV.cur = t.dataset.open72;
    openBook(t.dataset.open72, false, true);
  }, true); }
(function () { const s = document.createElement('style'); s.id = 'css83b';
  s.textContent = '#dup83{position:sticky;top:0;z-index:6;margin:0 0 10px;padding:10px 12px;border-radius:12px;background:var(--navy);color:var(--cream);border:1px solid var(--gold);box-shadow:0 4px 12px rgba(0,0,0,.18)}' +
    '#dup83 .d83-t{font-size:.8125rem;margin-bottom:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dup83 .d83-t b{color:var(--gold)}' +
    '#dup83 .d83-b{display:flex;flex-wrap:wrap;gap:6px}#dup83 .d83-b .btn{flex:1 1 auto;min-height:38px}';
  document.head.appendChild(s); })();

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    if (!all.some(p => p.k83)) {
      const dup = all.find(p => /doublon/i.test(p.kw || '') || /doublon/i.test(p.t || ''));
      const host = T.find(t => (t.topics || []).includes(dup)) || T[0];
      host.topics.push({k83: true, t: 'Comparer et trier les doublons', s: 'Titre de la tranche d’abord, fiche par fiche', v: ['2.83'], kw: 'doublon doublons isbn tranche titre tome comparer garder supprimer fiche suivant precedent verifier',
        steps: [{x: 'Dans « À vérifier », deux fiches sont des doublons quand la tranche lue dit la même chose : même titre (ou même série et même tome) et même auteur. Un ISBN identique ne suffit plus : deux tomes différents au même ISBN reçoivent l’alerte « ISBN partagé à vérifier ».'},
          {x: 'Touchez la couverture d’un doublon : sa fiche s’ouvre avec un bandeau « Doublon 1 / 2 ». « Suivant › » et « ‹ Précédent » passent aux autres fiches du même groupe pour comparer ; « ✓ Garder celle-ci » met les autres à la corbeille (↶ annule).'}]});
      T[0].topics.push({k83: true, t: 'Écran d’ouverture', s: 'Le temps de préparer la bibliothèque', v: ['2.83'], kw: 'ouverture lancement demarrage ecran vide animation chargement',
        steps: [{x: 'À l’ouverture, un écran LibraID animé s’affiche le temps de préparer votre bibliothèque et son décor, puis s’efface : la pièce apparaît déjà prête, sans écran vide.'}]});
    }
    return T;
  });
}
