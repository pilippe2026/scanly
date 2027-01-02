/* =====================================================================
   SCANIBOOK V3.02 – ONGLET SÉRIES NETTOYÉ
   Avant : toute valeur du champ « Série » d'un livre créait une carte, même
   - sans aucun tome possédé (ex. « Astérix 0/40 » : seulement un souhait,
     ou un livre rangé sans numéro de tome) ;
   - avec un seul livre (« Amazing Spider-Man 1/1 ») ;
   - pour une collection d'éditeur dont le « tome » est le numéro de collection
     (ex. J'ai lu « Aventure secrète » n° 2 667… → « 7/200 », 200 cases vides).
   Maintenant une série n'apparaît que si vous possédez au moins 2 livres de cette
   série (souhaits exclus) et si ses numéros ressemblent à des tomes.
   Les groupes écartés restent visibles en bas, repliés (« Masquées »), avec la raison.
   Aucune donnée n'est modifiée. Les fonctions IA (tomes parus, nouveautés)
   n'interrogent plus que les vraies séries : moins de consommation Gemini.
   ===================================================================== */
'use strict';
const SER302 = {MIN: 2, hidden: []};

/* numéros de collection plutôt que tomes : très grands numéros, très clairsemés */
function collection302(g) {
  const v = g.items.filter(b => !b.wish && b.volume > 0).map(b => b.volume), top = Math.max(0, ...v);
  if (!v.length) return false;
  if (top > 999) return true;
  return top > 120 && new Set(v).size / top < .15;
}
function why302(g, freres = 0) {
  const owned = g.items.filter(b => !b.wish);
  if (!owned.length) return g.items.length ? 'seulement dans vos souhaits' : 'aucun livre';
  const n = new Set(owned.map(b => b.volume > 0 ? 'v' + b.volume : 'i' + b.id)).size;
  if (n < SER302.MIN && freres < SER302.MIN) return 'un seul livre possédé';
  const nat = nature489(g); if (nat) return nat;   // V4.89
  if ((SMETA[g.key] || {}).natU !== 'oui' && collection302(g)) return 'numéros de collection, pas des tomes';
  return '';
}
const seriesGroupsAll302 = seriesGroups;
seriesGroups = function () {
  const all = seriesGroupsAll302.apply(this, arguments), keep = [];
  SER302.hidden = [];
  const racine = g => norm(sansCycle503(g.items[0].series)), N = new Map(); all.forEach(g => { const k = racine(g); if (g.items.some(b => !b.wish)) N.set(k, (N.get(k) || 0) + 1); });   // V5.03 : un seul tome d'un cycle, mais d'autres de la même série
  all.forEach(g => { const r = why302(g, N.get(racine(g)) || 0); if (r) SER302.hidden.push({...g, why: r}); else keep.push(g); });
  return keep;
};

/* bas de l'onglet : groupes masqués (repliés), un appui ouvre le livre.
   La vue Séries peut être dessinée par la V2.74 (vue cachée dessinée en retard) sans passer par
   renderSeries : on complète donc la vue dès que son contenu est remplacé. */
function hidden302() {
  const el = document.getElementById('v-series'); if (!el || el.querySelector('.hid302')) return;
  const H = SER302.hidden; if (!H.length) return;
  const li = H.map(g => { const b = g.items.find(x => !x.wish) || g.items[0];
    return `<li><button type="button" class="lk302" data-open="${b.id}"><b data-no-i18n>${esc(g.name)}</b></button> <span class="hint" data-no-i18n>· ${g.items.length} ${g.items.length > 1 ? 'livres' : 'livre'} ·</span> <span class="hint">${esc(T28(g.why))}</span>${/^(écartée|collection|ouvrage|numéros)/.test(g.why) ? ` <button type="button" class="lnk re489" data-remet489="${esc(g.key)}">${esc(T28('Remettre'))}</button>` : ''}</li>`; }).join('');
  el.insertAdjacentHTML('beforeend', `<details class="hid302"><summary>Masquées <span data-no-i18n>(${H.length})</span></summary><p class="hint">Une série n’apparaît qu’à partir de 2 livres possédés. Pour en réunir, ouvrez un livre et corrigez son champ « Série » (ou videz-le).</p><ul>${li}</ul></details>`);
}
{ const el = document.getElementById('v-series');
  if (el) try { new MutationObserver(() => { try { hidden302(); } catch (e) { console.warn('LibraID V3.02', e); } }).observe(el, {childList: true}); } catch (e) {} }

(function () { const s = document.createElement('style'); s.id = 'css302';
  s.textContent = '.hid302{margin:18px 2px 8px;color:var(--slate)}.hid302 summary{cursor:pointer;font:600 .8125rem var(--fT);color:var(--gold2);padding:6px 0;-webkit-tap-highlight-color:transparent}'
    + '.hid302 ul{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:4px}.hid302 li{font-size:.8125rem;line-height:1.5}'
    + '.lk302{background:none;border:0;padding:0;color:inherit;font:inherit;cursor:pointer;text-align:left;text-decoration:underline dotted}';
  document.head.appendChild(s); })();

/* ---------- Aide intégrée et visite guidée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51;
    const p = T.flatMap(t => t.topics || []).find(x => /Séries et tomes manquants/.test(x.t || ''));
    if (p && !p.k302) {
      p.k302 = true; p.v = [...new Set([...(p.v || []), '3.02'])]; p.kw = (p.kw || '') + ' masquee seul livre deux 2 collection numero';
      p.steps = (p.steps || []).concat({s302: true, x: 'Une série n’apparaît qu’à partir de 2 livres possédés (les souhaits ne comptent pas). Les collections d’éditeur numérotées (par exemple « J’ai lu » n° 2 667) ne sont pas des séries. Ces groupes sont listés tout en bas, dans « Masquées », avec la raison ; touchez un nom pour ouvrir le livre et corriger son champ « Série ».',
        prep: async () => { if (typeof view51 === 'function') await view51('series'); }, sel: ['#v-series .hid302 summary', '#v-series .scard .sh']});
    }
    return T;
  });
}
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41;
    const d = S.find(s => /^Les vues/i.test(s.t || '')) || S.find(s => /séries/i.test(s.x || ''));
    if (d && !/2 livres possédés/.test(d.x)) d.x += ' Une série n’apparaît qu’à partir de 2 livres possédés.';
    return S;
  });
}
