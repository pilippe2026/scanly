/* =====================================================================
   SCANIBOOK V3.51 – LES NOUVEAUX TOMES SE RANGENT DANS L'ORDRE DE LA SÉRIE
   Demande : « Quand on ajoute un livre/souhait d'une série, je veux qu'il apparaisse par défaut
   dans la logique de l'ordre des tomes. »
   Un livre ou un souhait qui a une Série et un Tome se place, par défaut, à côté des autres tomes
   de la même série déjà rangés : juste après le tome inférieur le plus proche (sinon juste avant
   le tome supérieur le plus proche), sur le même meuble et la même étagère.
     - Fiche « Nouvel ouvrage » (à la main, par ISBN, code-barres seul) : si « Position » est vide.
       Si vous avez choisi un autre meuble que celui proposé, seuls les tomes de CE meuble comptent.
     - « Ajouter un souhait », souhait depuis Suggestions : le souhait (livre fantôme) se range à sa place.
     - Ajout de plusieurs livres (codes-barres, scan en série, import de fichier) : dans le meuble
       choisi, chaque tome se range à côté des tomes de sa série ; une recherche d'ISBN qui finit
       plus tard range le livre dès qu'elle trouve sa série et son tome.
     - « Je l'ai acheté › Ranger » propose le meuble, l'étagère et la position du souhait.
   Les livres rangés par une photo d'étagère gardent l'ordre de la photo (pas touchés ici).
   ===================================================================== */
'use strict';
/* V5.03 : rang dans la série : le cycle, puis le tome */
const rang503 = b => { const v = vol351(b); return v ? (cyc503(b).n || 1) * 1000 + Math.min(999, v) : 0; };
const vol351 = b => { const v = Number(b && b.volume); return v > 0 ? v : 0; };
const byPos351 = (a, b) => (a.position ?? 999) - (b.position ?? 999);

/* Où ranger b d'après sa série ? → {caseId, row, index} (index = place dans l'étagère, 0 = début, b exclu), ou null.
   opt.caseId : ne regarder que les tomes de ce meuble ; opt.owned : ignorer les souhaits (livres fantômes). */
function place351(b, opt = {}) {
  const v = rang503(b); if (!b || !b.series || !v || b.lib338) return null;
  const k = norm(sansCycle503(b.series)), only = opt.caseId;
  const sibs = books.filter(x => x !== b && x.id !== b.id && x.caseId && !x.lib338 && rang503(x) && x.series && norm(sansCycle503(x.series)) === k && (!only || x.caseId === only) && !(opt.owned && x.wish));
  if (!sibs.length) return null;
  // tome inférieur le plus proche (même tome = exemplaire en double : on se met après) ; à égalité, le plus à droite
  const low = sibs.filter(x => rang503(x) <= v).sort((a, c) => rang503(c) - rang503(a) || byPos351(c, a))[0];
  const up = low ? null : sibs.filter(x => rang503(x) > v).sort((a, c) => rang503(a) - rang503(c) || byPos351(a, c))[0];
  const ref = low || up, row = ref.row || 1;
  const L = books.filter(x => x !== b && x.id !== b.id && x.caseId === ref.caseId && (x.row || 1) === row && !(opt.owned && x.wish)).sort(byPos351);
  let i = L.indexOf(ref); if (i < 0) return null;
  if (low) { i++; while (i < L.length && L[i].series && norm(sansCycle503(L[i].series)) === k && rang503(L[i]) && rang503(L[i]) <= v) i++; }   // après les tomes ≤ v qui suivent
  else { while (i > 0 && L[i - 1].series && norm(sansCycle503(L[i - 1].series)) === k && rang503(L[i - 1]) > v) i--; }                       // avant les tomes > v qui précèdent
  return {caseId: ref.caseId, row, index: i};
}

/* Range b à sa place de série et enregistre les étagères touchées. Renvoie true si le livre a bougé. */
async function range351(b, opt = {}) {
  const p = place351(b, opt); if (!p) return false;
  const old = b.caseId ? [b.caseId, b.row || 1] : null, inBooks = books.includes(b);
  const L = books.filter(x => x !== b && x.caseId === p.caseId && (x.row || 1) === p.row).sort(byPos351);
  if (old && old[0] === p.caseId && old[1] === p.row) { const cur = books.filter(x => x.caseId === p.caseId && (x.row || 1) === p.row).sort(byPos351); if (cur.indexOf(b) === p.index) return false; }
  b.caseId = p.caseId; b.row = p.row; L.splice(p.index, 0, b); L.forEach((x, i) => { x.position = i + 1; });
  const touched = L.filter(x => inBooks || x !== b);
  if (old && (old[0] !== p.caseId || old[1] !== p.row)) touched.push(...renumber(old[0], old[1]));
  if (touched.length) await DB.putMany('books', touched);
  return true;
}

/* Plusieurs livres ajoutés d'un coup : du plus petit tome au plus grand, chacun à côté de sa série. */
async function rangeMany351(list) {
  const L = (list || []).filter(b => b && b.series && vol351(b) && !b.lib338).sort((a, c) => rang503(a) - rang503(c));
  let n = 0; for (const b of L) { try { if (await range351(b, b.wish || !b.caseId ? {} : {caseId: b.caseId})) n++; } catch (e) { console.warn('LibraID 3.51 rangement', e); } }
  return n;
}

/* « Je l'ai acheté › Ranger » : meuble, étagère et position proposés (position comptée sans les livres fantômes,
   comme le fait le rangement de l'achat). */
function purchasePlace351(b) {
  try {
    const p = place351(b, {owned: true}); if (p) return {caseId: p.caseId, row: p.row, pos: p.index + 1};
    if (b && b.caseId) { const L = books.filter(x => x.caseId === b.caseId && (x.row || 1) === (b.row || 1) && (!x.wish || x === b)).sort(byPos351); return {caseId: b.caseId, row: b.row || 1, pos: L.indexOf(b) + 1 || ''}; }
  } catch (e) { console.warn('LibraID 3.51 achat', e); }
  return {};
}

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k351: true, v: ['3.51'], t: 'Les tomes se rangent dans l’ordre de la série', s: 'Un nouveau tome va à côté des autres',
  kw: 'serie tome ordre rangement place position etagere nouveau livre souhait fantome suite',
  steps: [
    {x: 'Quand vous ajoutez un livre ou un souhait qui a une « Série » et un « Tome », LibraID le range tout seul à côté des autres tomes de cette série : juste après le tome précédent (ou juste avant le tome suivant), sur le même meuble et la même étagère.'},
    {x: 'Dans la fiche d’un nouveau livre, laissez « Position » vide pour ce rangement automatique. Si vous tapez une position, elle est respectée. Si vous choisissez un autre meuble, le livre se range parmi les tomes de ce meuble.'},
    {x: 'Un souhait apparaît en livre fantôme à sa place dans la série. Quand vous touchez « Je l’ai acheté », sa place est déjà proposée.'},
    {x: 'Les livres ajoutés par une photo d’étagère gardent l’ordre de la photo.'}]});
