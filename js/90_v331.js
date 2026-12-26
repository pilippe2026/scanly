/* =====================================================================
   SCANIBOOK V3.31 — LISTES DE CHOIX PAR ORDRE ALPHABÉTIQUE
   Toutes les listes de choix « de contenu » (type, genre, format, statut,
   auteur, meuble, étiquette…) s'affichent par ordre alphabétique, partout :
   fiche du livre, filtres, ajout, scan, import, barre de sélection.
   - Tri selon la langue de l'application, sans tenir compte des accents ni
     des majuscules (« À lire » se range avec les A), nombres dans l'ordre
     naturel (T2 avant T10), emoji de début ignorés (📖 Papier → P).
   - Entrées spéciales gardées à leur place logique :
       en haut  : « Tous… », « Toutes… », « Aucun », « — », « Non rangé »,
                  « Univers général », « Format… » ;
       en bas   : « Autre », « ＋ Nouveau… », vues spéciales (valeurs __…,
                  ex. « À identifier », « Souhaits » dans le filtre Statut).
   - Les listes à ordre logique ne sont PAS triées : tri, années, priorité,
     taille du livre, réglages, photos, univers (groupés par catégorie).
   Un seul observateur (MutationObserver) trie chaque liste au moment où elle
   est créée ou remplie : aucun code existant n'est enveloppé. La valeur
   choisie est conservée (un <select> sans option « selected » afficherait
   sinon la nouvelle première option).
   Pour exclure une liste : data-tri331="0" ; pour en ajouter une : data-tri331="1".
   ===================================================================== */
'use strict';
const TRI331 = {
  sel: ['#eType', '#eGenre', '#eFormat323', '#eStatus', '#eCase', '#fStatus', '#fAuthor', '#fGenre', '#selFmt323', '#selCase',
    '#filterType19', '#filterFormat323', '#filterStatus19', '#filterAuthor19', '#filterGenre19', '#filterTag27',
    'select[data-k="type"]', 'select[data-f="case"]', 'select[data-rd-st]', '#sCase', '#rCase', '#rfCase', '#rfStatus',
    '#imCase', '#li33Case', '#u34Case', '#u34Case2', '#lbCase', 'select[data-tri331="1"]'].join(','),
  top: /^(tous\b|toutes\b|aucun|aucune|non rang|univers g[ée]n[ée]ral|format\s*…|—|-+$)/i,
  n: 0
};
function col331() { // tri selon la langue de l'application (recalculé si elle change)
  const l = document.documentElement.lang || 'fr';
  if (TRI331.lang !== l) { TRI331.lang = l; try { TRI331.col = new Intl.Collator(l, {sensitivity: 'base', numeric: true}); } catch (e) { TRI331.col = null; } }
  return TRI331.col;
}
function cle331(o) { return (o.textContent || '').replace(/^[^\p{L}\p{N}]+/u, '').trim(); }
function cmp331(a, b) { const x = cle331(a), y = cle331(b), c = col331(); return c ? c.compare(x, y) : x.localeCompare(y, 'fr', {sensitivity: 'base', numeric: true}); }
function place331(o, i, sel) { // 0 = en haut, 1 = trié, 2 = en bas
  const t = (o.textContent || '').trim(), v = o.value || '';
  if (v.startsWith('__') || /^[＋+]/.test(t) || /^(autres?|other|otro|otros|andere|sonstige|기타)\s*…?$/i.test(t)) return 2;
  // première option à valeur vide = « Tous… », « — », « Non rangé » (aussi une fois traduite),
  // sauf le Format de la fiche où la valeur vide est « Papier », un vrai choix
  if (TRI331.top.test(t) || (!v && !cle331(o)) || (!v && i === 0 && sel && sel.id !== 'eFormat323')) return 0;
  return 1;
}
function trierBloc331(box) {
  const opts = [...box.children].filter(o => o.tagName === 'OPTION');
  if (opts.length < 3) return false;
  const sel = box.closest('select'), g = [[], [], []]; opts.forEach((o, i) => g[place331(o, i, sel)].push(o));
  g[1].sort(cmp331); // tri stable : l'ordre d'origine départage les égalités
  const want = [...g[0], ...g[1], ...g[2]];
  if (want.every((o, i) => o === opts[i])) return false;
  const after = opts[opts.length - 1].nextSibling; // garde les <optgroup> éventuels après les options
  for (const o of want) box.insertBefore(o, after);
  return true;
}
function trier331(sel) {
  if (!sel || sel.tagName !== 'SELECT' || sel.dataset.tri331 === '0' || !sel.matches(TRI331.sel)) return false;
  const v = sel.value, i = sel.selectedIndex;
  let moved = trierBloc331(sel);
  for (const og of sel.querySelectorAll('optgroup')) moved = trierBloc331(og) || moved;
  if (moved) { TRI331.n++; if (i >= 0 && sel.value !== v) try { sel.value = v; } catch (e) {} }
  return moved;
}
function trierTout331(root) { for (const s of (root || document).querySelectorAll('select')) trier331(s); }
(function () {
  const todo = new Set();
  const voir = n => {
    if (!n) return;
    if (n.nodeType !== 1) n = n.parentElement;
    if (!n) return;
    if (n.tagName === 'SELECT') { todo.add(n); return; }
    if (n.tagName === 'OPTION' || n.tagName === 'OPTGROUP') { const s = n.closest('select'); if (s) todo.add(s); return; }
    if (n.getElementsByTagName('select').length) for (const s of n.getElementsByTagName('select')) todo.add(s);
  };
  const mo = new MutationObserver(ms => {
    for (const m of ms) {
      const t = m.target, tn = t.nodeType === 1 ? t.tagName : (t.parentElement && t.parentElement.tagName);
      if (tn === 'SELECT' || tn === 'OPTION' || tn === 'OPTGROUP') voir(t);
      else for (const a of m.addedNodes) if (a.nodeType === 1) voir(a);
    }
    if (!todo.size) return;
    const L = [...todo]; todo.clear();
    for (const s of L) try { trier331(s); } catch (e) { console.warn('ScaniBook tri', e); }
  });
  const go = () => { trierTout331(document); mo.observe(document.documentElement, {childList: true, subtree: true, characterData: true}); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') sujet51('order', {k331: true, v: ['3.31'], t: 'Listes de choix par ordre alphabétique', s: 'Type, genre, format, statut, auteur, meuble…',
  kw: 'ordre alphabetique trier tri liste choix type genre format statut auteur meuble etiquette menu deroulant',
  steps: [
    {x: 'Toutes les listes de choix (type, genre, format, statut, auteur, meuble, étiquette) sont classées par ordre alphabétique, sans tenir compte des accents ni des majuscules : « À lire » se range avec les A.', prep: tb51, sel: ['#fGenre', '#fAuthor', '#fStatus', '#filtersOpen19']},
    {x: 'Les entrées spéciales restent à leur place : « Tous… », « Aucun » ou « Non rangé » en haut, « Autre » et « ＋ Nouveau… » en bas. Les listes qui ont un ordre logique (tri, années, priorité, taille du livre) ne changent pas.', sel: ['#fSort']}]});
