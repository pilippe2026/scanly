/* =====================================================================
   SCANIBOOK V2.94 — Onglet Séries : les longues séries sont repliées
   - Une série dont les numéros tiennent sur plus d'une ligne n'affiche
     d'abord que la 1re ligne de numéros.
   - Un appui sur la ligne de titre de la série (ou sur « Tout afficher »)
     déplie / replie la liste. L'état est gardé tant que l'app est ouverte
     (ajouter un tome aux souhaits ne replie pas la série).
   - iPhone / iPad / Mac / PC : clic, toucher, clavier (Entrée / Espace).
   Données : aucune modification.
   ===================================================================== */
'use strict';

const S94 = {open: new Set(), folded: 0};

function fold94() {
  const root = document.getElementById('v-series'); if (!root || !root.classList.contains('on')) return;
  S94.folded = 0;
  root.querySelectorAll('.scard').forEach(card => {
    const vols = card.querySelector('.vols'), sh = card.querySelector('.sh'); if (!vols || !sh) return;
    const tiles = vols.children; if (!tiles.length) return;
    const top = tiles[0].offsetTop; let perRow = 0;
    while (perRow < tiles.length && Math.abs(tiles[perRow].offsetTop - top) < 3) perRow++;
    const key = (sh.querySelector('b') || sh).textContent.trim();
    const long = perRow > 0 && perRow < tiles.length;
    card.classList.toggle('f94', long);
    let more = card.querySelector('.m94');
    if (!long) { sh.removeAttribute('role'); sh.removeAttribute('tabindex'); sh.removeAttribute('aria-expanded'); more && more.remove(); return; }
    S94.folded++;
    const open = S94.open.has(key);
    card.classList.toggle('o94', open); card.dataset.k94 = key;
    card.style.setProperty('--h94', (tiles[0].offsetHeight || 34) + 'px');
    sh.setAttribute('role', 'button'); sh.setAttribute('tabindex', '0'); sh.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!sh.querySelector('.ch94')) { const c = document.createElement('span'); c.className = 'ch94'; c.setAttribute('aria-hidden', 'true'); c.textContent = '▸'; const b = sh.querySelector('b'); b ? b.before(c) : sh.prepend(c); }
    if (!more) { more = document.createElement('button'); more.type = 'button'; more.className = 'm94'; vols.after(more); }
    more.innerHTML = open ? '<span>▴ Replier</span>' : `<span>▾ Tout afficher</span> <span data-no-i18n>(${tiles.length})</span>`;
  });
}

function toggle94(card) {
  const k = card && card.dataset.k94; if (!k) return;
  S94.open.has(k) ? S94.open.delete(k) : S94.open.add(k);
  fold94();
}

const renderSeriesBefore94 = renderSeries;
renderSeries = function () { const r = renderSeriesBefore94.apply(this, arguments); try { fold94(); } catch (e) { console.warn('SCANIBOOK V2.94', e); } return r; };

{ const root = document.getElementById('v-series');
  if (root) {
    root.addEventListener('click', e => {
      const t = e.target.closest('.f94 .sh, .f94 .m94'); if (!t) return;
      e.preventDefault(); toggle94(t.closest('.scard'));
    });
    root.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const t = e.target.closest && e.target.closest('.f94 .sh'); if (!t || t !== e.target) return;
      e.preventDefault(); toggle94(t.closest('.scard'));
    });
    // la vue Séries vient d'apparaître (dessinée en retard par V2.74) ou l'écran a tourné : recalcul
    try { new MutationObserver(() => { if (root.classList.contains('on')) requestAnimationFrame(fold94); }).observe(root, {attributes: true, attributeFilter: ['class']}); } catch (e) {}
    let tm = 0; window.addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(fold94, 200); });
  }
}

/* ---------- Styles ---------- */
(function () { const s = document.createElement('style'); s.id = 'css94';
  s.textContent = '.scard.f94 .sh{cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;border-radius:8px}'
    + '.scard.f94 .sh:focus{outline:2px solid var(--gold);outline-offset:3px}'
    + '.ch94{display:inline-block;margin-right:6px;color:var(--gold2);font-size:12px;transition:transform .15s;vertical-align:1px}'
    + '.scard.o94 .ch94{transform:rotate(90deg)}'
    + '.scard.f94:not(.o94) .vols{max-height:var(--h94,34px);overflow:hidden}'
    + '.m94{display:block;margin:6px 0 0;padding:4px 2px;background:none;border:0;color:var(--gold2);font:600 12px var(--fT);cursor:pointer;-webkit-tap-highlight-color:transparent}';
  document.head.appendChild(s); })();

/* ---------- Aide intégrée et visite guidée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore94 = themes51;
  themes51 = function () {
    const T = themesBefore94();
    const p = T.flatMap(t => t.topics || []).find(p => /Séries et tomes manquants/.test(p.t || ''));
    if (p && !p.k94) {
      p.k94 = true; p.v = (p.v || []).concat('2.94'); p.kw = (p.kw || '') + ' replier deplier longue liste numeros';
      p.steps = (p.steps || []).concat({x: 'Les longues séries (par exemple une collection de 200 numéros) n’affichent d’abord que la première ligne de numéros. Touchez la ligne du titre de la série (ou « Tout afficher ») pour voir tous les numéros ; touchez-la à nouveau pour replier.',
        prep: async () => { if (typeof view51 === 'function') await view51('series'); }, sel: ['.scard.f94 .sh', '#v-series .scard .sh']});
    }
    return T;
  };
}
if (typeof steps41 === 'function') {
  const stepsBefore94 = steps41;
  steps41 = function () {
    const S = stepsBefore94.apply(this, arguments);
    const d = S.find(s => /^Les vues/i.test(s.t || '')) || S.find(s => /séries/i.test(s.x || ''));
    if (d && !/première ligne de numéros/.test(d.x)) d.x += ' Les longues séries n’affichent que la première ligne de numéros : touchez le titre pour tout voir.';
    return S;
  };
}
