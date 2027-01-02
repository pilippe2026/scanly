/* =====================================================================
   LibraID V4.81 – SÉRIES PAR CYCLE, ET TEXTES LISIBLES PARTOUT
   Constat (bilan de la V4.77) :
   1. une série en plusieurs cycles recommence au tome 1. Les tomes manquants se comptaient par numéro seul : le tome 2 d'un cycle cachait
      l'absence du tome 2 de l'autre, et la série pouvait passer pour complète ;
   2. des textes étaient trop pâles : bleu nuit sur or (devenu clair sur or en mode sombre), rouge des boutons, lignes de souhaits en transparence.
      Corrigé à la source (scanly.css) : texte fixe sur l'or, --ko pour les textes et --ko-fond pour les fonds.
   ===================================================================== */
'use strict';
/* cycle écrit dans la série, le titre ou le sous-titre ; le premier cycle garde le nom de la série */
function cycle481(b) {
  const {k, serie} = lire506(b), {n: c, nom} = cycle506(b); if (!c && nom) return {k: k + ' ' + norm(nom), nom: `${serie} – ${nom}`}; return c > 1 ? {k: k + ' cycle ' + c, nom: `${serie} – Cycle ${c}${nom ? ' · ' + nom : ''}`} : {k, nom: serie};
}
/* avant la V5.06, chaque écriture du cycle avait sa clé : le nombre de tomes parus et les corrections déjà saisis suivent la série */
function reprend506(key, items, vues) {
  if (SMETA[key]) return; for (const b of items) { const k = norm(b.series), {n, nom} = b.cycle ? parse503(b.cycle) : {n: cycle470(b.title), nom: ''}; for (const v of [n > 1 ? k + ' cycle ' + n : nom ? k + ' ' + norm(nom) : k, k]) if (v !== key && SMETA[v] && !vues.has(v)) { SMETA[key] = SMETA[v]; delete SMETA[v]; return; } }
}
/* tomes différents possédés : deux tomes 1 de titres différents comptent pour deux */
function tomes481(items) {
  const P = new Map(); items.forEach(b => { const v = Number(b.volume) || 0; if (b.wish || b.lib338 || !v) return; P.has(v) ? P.get(v).push(b) : P.set(v, [b]); });
  const N = [...P].map(([v, L]) => [v, tuiles470(L).length]), cycles = Math.max(1, ...N.map(x => x[1])), haut = Math.max(0, ...P.keys());
  return {n: N.reduce((a, x) => a + x[1], 0), cycles, seuls: cycles > 1 ? N.filter(x => x[1] < cycles && x[0] <= haut).map(x => x[0]).sort((a, b) => a - b) : []};
}
const note481 = s => T28('Plusieurs livres portent le même numéro : cette série a sans doute plusieurs cycles.') + ' '
  + (s.seuls.length ? T28('Présents dans un seul cycle : tomes {0}.').replace('{0}', s.seuls.slice(0, 25).join(', ')) + ' ' : '') + T28('Touchez « Vérifier cette série » : LibraID cherche le cycle de chaque livre.');

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('read', {k481: true, v: ['4.81'], t: 'Séries en plusieurs cycles', s: 'Tomes manquants comptés cycle par cycle',
  kw: 'serie cycle saison tome manquant complete numero recommence lisible contraste', steps: [
    {x: 'Une série recommence au tome 1 à chaque cycle ? Le champ « Cycle » de la fiche dit lequel (« 2 ») : chaque cycle a sa ligne et ses tomes manquants dans l’onglet Séries.', prep: async () => { if (typeof view51 === 'function') await view51('series'); }, sel: '#v-series'},
    {x: 'Si deux livres différents portent le même numéro, LibraID vous le signale et ne dit plus que la série est complète.'}]});
