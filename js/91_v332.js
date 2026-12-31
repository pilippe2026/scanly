/* =====================================================================
   SCANIBOOK V3.32 — RECHERCHES VISIBLES, ENREGISTRER IMMÉDIAT
   Après un scan de code-barres (ou un ISBN tapé), les recherches (Google Books,
   Open Library, BnF, bibliothèques nationales, couverture, lecture IA de la
   couverture, web) peuvent durer jusqu'à une minute. Avant : rien ne bougeait,
   puis « Enregistrer » attendait la fin de la recherche sans rien montrer
   (et relançait toute la recherche quand l'ISBN n'avait rien donné).
   Maintenant :
   1. ce qui se passe se voit : pastille « ⟳ Recherche du livre · Couverture… 12 s »
      dans la fiche, dans la fenêtre ouverte ou en bas de l'écran (act332 / paint332,
      js/01_base.js) ; chaque requête (bases, BnF, couvertures, IA) s'y inscrit ;
      le bouton qui a lancé une recherche tourne jusqu'à la fin (.busy332) ;
   2. la fiche d'un ISBN scanné s'ouvre tout de suite (newFromIsbn, js/06_demarrage.js)
      et se remplit dès que la recherche aboutit ;
   3. « Enregistrer » / « Ajouter à ma bibliothèque » répond immédiatement
      (bindISBNForm19, js/03_fiche.js) : le livre est enregistré tel qu'affiché, la
      recherche continue et complète ensuite le livre enregistré (bgApply332) ;
   4. scan de plusieurs livres : « Ranger » possible tout de suite, chaque ligne
      montre son étape, les fiches se complètent ensuite (js/09_v227.js).
   ===================================================================== */
'use strict';
const LK332 = new WeakMap();   // livre → ISBN déjà cherché (évite de relancer la même recherche à l'enregistrement)
const NUM332 = new Set(['volume', 'year', 'pages', 'price']);

/* Fin de recherche d'un nouveau livre : même message qu'avant (raison si rien trouvé) */
function newDone332(r) {
  if (!r) return;
  if (!r.found) toast(T28('ISBN introuvable') + (r.why322 ? ' (' + r.why322 + ')' : '') + ' : ' + T28('complétez la fiche à la main'), r.why322 ? 9000 : 5000);
  else if (r.x322 && r.x322.lu322) toast(T28('Fiche remplie d’après la couverture') + (r.x322.web80 ? ' ' + T28('et le web') : '') + ' : ' + T28('vérifiez puis ajoutez le livre'), 6000);
}

/* Le livre a été enregistré pendant la recherche : on complète le livre ENREGISTRÉ.
   Un champ n'est remplacé que s'il n'a pas changé depuis le début de la recherche (snap = valeurs de la fiche
   à ce moment-là ; {} = livre vide → seuls les champs vides sont remplis). Couverture et résumé : seulement
   s'ils n'ont pas changé non plus (couverture personnelle jamais touchée). */
async function bgApply332(b0, r, snap, code, cov0, desc0) {
  const b = books.find(x => x.id === b0.id); if (!b || !r) return [];
  if (code && cleanIsbn(b.isbn || '') !== cleanIsbn(code)) return [];
  if (!r.found) { if (b.unknown) toast(`${T28('ISBN')} ${cleanIsbn(code || b.isbn || '')} : ${T28('rien trouvé, la fiche reste à compléter (vue « À vérifier »)')}`, 6000); return []; }
  const map = typeof isbnFieldMap19 === 'object' ? isbnFieldMap19 : {title: 1, author: 1, series: 1, volume: 1, publisher: 1, year: 1, pages: 1, genre: 1, type: 1, price: 1};
  const changed = [], s = snap || {}; let ser351 = 0;
  for (const k of Object.keys(map)) {
    const v = r[k]; if (v == null || v === '') continue;
    const cur = b[k] == null ? '' : String(b[k]), was = s[k] == null ? '' : String(s[k]);
    if (cur !== was || cur === String(v)) continue;
    if (k === 'type' && typeof TYPES !== 'undefined' && !TYPES.includes(v)) continue;
    if (b.sur478 && ID478.includes(k)) continue;   // V4.78
    if (k === 'series' || k === 'volume') ser351 = 1;
    b[k] = NUM332.has(k) ? (Number(v) || null) : v; changed.push((typeof META_FIELDS === 'object' && META_FIELDS[k]) || k);
    if (k === 'price') b.priceSource = r.priceSource || null;
  }
  if (!b.coverManual && r.cover && (!b.cover || b.cover === cov0) && b.cover !== r.cover) { b.cover = r.cover; changed.push('couverture'); }
  if (r.description && (!b.description || b.description === desc0) && b.description !== r.description) { b.description = r.description; changed.push('résumé'); }
  if (r.subtitle && !b.subtitle) b.subtitle = r.subtitle;
  if (r.bnfRef && !b.bnfRef) b.bnfRef = r.bnfRef; if (r.gb379 && !b.gb379) b.gb379 = r.gb379;
  if (r.prov84 && !b.prov84) b.prov84 = r.prov84;
  if (r.sources) { b.isbnSources19 = r.sources; b.isbnVerified19 = cleanIsbn(code || r.isbn || ''); }
  if (typeof applyX322 === 'function') applyX322(b, r);
  if (b.title) b.unknown = false;
  if (!changed.length) return changed;
  /* V3.51 : livre ajouté il y a peu (hors photo d'étagère) dont la recherche vient de trouver la série ou le tome → rangé à sa place dans la série */
  if (ser351 && !b.importId && b.addedAt > Date.now() - 6e5 && typeof range351 === 'function') { try { await range351(b, b.wish || !b.caseId ? {} : {caseId: b.caseId}); } catch (e) { console.warn('LibraID 3.51', e); } }
  await saveBook(b);
  if (typeof renderAll === 'function') renderAll();
  /* fiche de ce livre ouverte : rafraîchie si l'utilisateur n'est pas en train de la modifier */
  if ($('#drawer').classList.contains('on') && NAV.cur === b.id && !bookDirty) openBook(b.id, false, true);
  toast(`« ${dispTitle(b)} » : ${T28('fiche complétée')} (${changed.map(T28).join(', ')})`, 5000);
  return changed;
}

/* la fiche ou une fenêtre s'ouvre / se ferme : la pastille change de place aussitôt */
(function () { const mo = new MutationObserver(() => { if (ACT332.L.size) paint332soon(); });
  const go = () => ['drawer', 'modal'].forEach(id => { const el = document.getElementById(id); if (el) mo.observe(el, {attributes: true, attributeFilter: ['class']}); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); })();

/* ---------- Style ---------- */
(function css332() { if (document.getElementById('css332')) return; const st = document.createElement('style'); st.id = 'css332';
  st.textContent = [
    '#act332{display:flex;align-items:center;gap:8px;font-size:.8125rem;line-height:1.3;flex-wrap:wrap}',
    '#act332[hidden]{display:none}',
    '#act332 .t332{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis}',
    '#act332 .n332{opacity:.75;font-variant-numeric:tabular-nums;white-space:nowrap}',
    '#act332 .h332{flex-basis:100%;opacity:.85;font-size:.75rem}',
    '#act332 .spin{flex:none}',
    /* flottante : en bas, au-dessus de la barre d'onglets et des messages ; ne gêne aucun toucher */
    '#act332.fl332{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(72px + env(safe-area-inset-bottom));z-index:1140;max-width:calc(100% - 24px);box-sizing:border-box;flex-wrap:nowrap;' +
      'background:rgba(20,32,58,.94);color:#fff;padding:8px 14px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none}',
    '#act332.fl332 .t332{white-space:nowrap}',
    'body.tabs29 #act332.fl332{bottom:calc(124px + env(safe-area-inset-bottom))}',
    '#toast.on~#act332.fl332{bottom:calc(120px + env(safe-area-inset-bottom))}',
    'body.tabs29 #toast.on~#act332.fl332{bottom:calc(172px + env(safe-area-inset-bottom))}',
    /* dans la fiche ou la fenêtre : bandeau collé en haut */
    '#act332.in332{position:-webkit-sticky;position:sticky;top:0;z-index:5;margin:0 0 10px;padding:9px 12px;border-radius:10px;background:#e8f0fb;color:#14203a;border:1px solid #bcd0ee}',
    'html[data-mode29=dark] #act332.in332{background:#1d2b45;color:#e8eefb;border-color:#34507e}',
    /* bouton qui a lancé une recherche : il tourne jusqu'à la fin */
    '.busy332{cursor:progress}',
    '.busy332::before{content:"";display:inline-block;width:.85em;height:.85em;margin-right:6px;vertical-align:-1px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:sp .8s linear infinite;-webkit-box-sizing:border-box;box-sizing:border-box}',
    '@media (prefers-reduced-motion:reduce){.busy332::before,#act332 .spin{animation-duration:2.4s}}'
  ].join('\n');
  document.head.appendChild(st); })();

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k332: true, v: ['3.32', '4.34'], t: 'Recherches en cours : ce qui se passe', s: 'Après un scan de code-barres : étapes visibles, Enregistrer tout de suite',
  kw: 'recherche en cours progression attente lent bloque fige rien ne se passe enregistrer code barre scan isbn couverture patienter',
  steps: [
    {x: 'Après un scan de code-barres (ou un ISBN tapé), la fiche s’ouvre tout de suite. Un bandeau « ⟳ Recherche du livre » indique l’étape en cours (Google Books, BnF, bibliothèques nationales, couverture, lecture IA…) et le temps écoulé.', sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
    {x: 'Inutile d’attendre : « Ajouter à ma bibliothèque » et « Enregistrer » répondent immédiatement. La recherche continue en arrière-plan et complète le livre enregistré (titre, couverture, résumé…) ; un message le confirme.', sel: ['#drawer #bSave', '#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
    {x: 'Partout ailleurs (couverture, recherche web, ISBN…), une pastille « ⟳ » montre la recherche en cours et le bouton touché tourne jusqu’à la fin. En scannant plusieurs livres, chaque ligne affiche son étape et « Ranger » est possible sans attendre.', sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
    {x: 'Ouvrir une fiche ne lance plus de recherche déjà faite : si un résumé ou un auteur reste introuvable, LibraID s’en souvient. Pour relancer, touchez le livre, puis « Notice ».', sel: ['#dBody #b3v', '#drawer']}]});

/* ---------- Visite guidée ---------- */
if (typeof visite41 === 'function') visite41(function (S) {
  if (S.some(x => x && x.s332)) return S;
  const i = S.findIndex(x => x && /Ajouter|code-barres/i.test(String(x.t || '') + ' ' + String(x.x || '')));
  S.splice(i >= 0 ? i + 1 : S.length, 0, {s332: true, t: 'Recherches visibles', sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu'],
    x: 'Après un scan, la fiche s’ouvre aussitôt et un bandeau « ⟳ Recherche » montre chaque étape. Vous pouvez enregistrer sans attendre : la fiche se complète toute seule.'});
  return S;
});
