/* =====================================================================
   SCANIBOOK V3.08 – LE CATALOGUE MONTRE LA MÊME COUVERTURE QUE LA FICHE ET LA PIÈCE 3D
   Retour réel (iPhone, 7 déc. 2026) : « Gardiens des Cités Perdues » tome 6 « Nocturna »
   (ISBN 9782266293822) a sa vraie couverture dans la fiche ouvrage et dans la pièce 3D, mais le
   Catalogue affichait une couverture générée (fond bleu « 6 Nocturna »).
   Cause : depuis longtemps, renderCat (js/02_piece.js) remplaçait EN SILENCE, dans le Catalogue
   seulement, toute couverture que sharedCovers() trouvait aussi sur un autre tome (autre numéro
   ou autre nom de série, souhaits compris ; depuis la V2.75 la comparaison passe par l'adresse
   d'origine coverUrl75). La fiche, la pièce 3D, les Séries, « À vérifier » et les Prêts ne le
   faisaient pas → la même image apparaissait ici, pas là.
   Correction :
   1. js/02_piece.js : le Catalogue affiche toujours b.cover, comme toutes les autres vues.
   2. Ici : le doute n'est plus caché, il est signalé. Les livres dont la couverture est la même
      qu'un AUTRE tome ont l'alerte « Même couverture qu’un autre tome » dans « À vérifier » (et dans
      le bandeau de la fiche ouverte depuis À vérifier, V2.96). La raison indique l'autre livre.
      « Valider » la fait disparaître tant que la couverture ne change pas ; « Couverture
      incorrecte ? » (V2.90) permet de choisir la bonne.
   ===================================================================== */
'use strict';
const SC308 = {cache: null, map: null};
reviewLabels18.samecov308 = 'Même couverture qu’un autre tome';
/* clé de couverture -> livres (avec série et tome) qui la portent, seulement quand au moins 2 tomes différents la partagent */
function sameCovers308() {
  if (SC308.cache === reviewCache18 && SC308.map) return SC308.map;
  const m = new Map(), bad = sharedCovers();
  if (bad.size) books.forEach(b => { if (!b.cover || !b.series || !b.volume) return; const k = ckey(b.cover); if (!bad.has(k)) return; const L = m.get(k); if (L) L.push(b); else m.set(k, [b]); });
  SC308.cache = reviewCache18; SC308.map = m; return m;
}
/* autres tomes qui portent la même couverture que b */
function sameCoverOthers308(b) {
  if (!b || !b.cover || !b.series || !b.volume) return [];
  const L = sameCovers308().get(ckey(b.cover)) || [], me = norm(b.series) + '#' + b.volume;
  return L.filter(o => o.id !== b.id && norm(o.series) + '#' + o.volume !== me);
}
{ const before308 = reviewReasons18;
  reviewReasons18 = function (b) {
    const had = reviewCache18.has(b.id), r = before308(b);
    if (!had && !b.wish && (r.length || b.reviewValidated !== fp52(b)) && !r.includes('samecov308') && sameCoverOthers308(b).length) { r.push('samecov308'); reviewCache18.set(b.id, r); }
    return r;
  }; }

/* le bandeau « À vérifier » de la fiche (V2.96) et les cartes nomment l'autre livre */
const other308 = b => { const o = sameCoverOthers308(b)[0]; return o ? `${o.series} – T${o.volume}${o.wish ? ' (' + T28('souhait') + ')' : ''}` : ''; };
{ const note = () => {
    document.querySelectorAll('#rev96 .r96-k, #v-review .badge').forEach(el => {
      if (el.dataset.n308 || (el.textContent || '').trim() !== T28(reviewLabels18.samecov308)) return;
      const card = el.closest('[data-open72], .enhance-card'), id = card && (card.dataset.open72 || card.querySelector('[data-review-open]')?.dataset.reviewOpen);
      const b = books.find(x => x.id === (el.closest('#rev96') ? NAV.cur : id)); const t = b && other308(b);
      if (t) { el.dataset.n308 = '1'; el.title = T28('Aussi sur :') + ' ' + t; el.textContent += ' · ' + t; }
    });
  };
  try { const mo = new MutationObserver(() => { clearTimeout(SC308.t); SC308.t = setTimeout(note, 60); });
    const go = () => { ['#v-review', '#drawer'].forEach(s => { const el = document.querySelector(s); if (el) mo.observe(el, {childList: true, subtree: true}); }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); } catch (e) {} }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore308 = themes51;
  themes51 = function () {
    const T = themesBefore308.apply(this, arguments), all = T.flatMap(t => t.topics || []);
    if (!all.some(p => p.k308)) {
      const add = T.find(t => t.topics && t.topics.some(p => p.k87)) || T.find(t => t.k === 'tools') || T[0];
      const i = add.topics.findIndex(p => p.k87);
      add.topics.splice(i < 0 ? add.topics.length : i + 1, 0, {k308: true, v: ['3.08'], t: 'Même couverture partout', s: 'Catalogue, fiche et pièce 3D affichent la même image',
        kw: 'catalogue couverture differente generee bleue decalage fiche meme image autre tome partagee',
        steps: [
          {x: 'Le Catalogue, la fiche ouvrage, la pièce 3D, les Séries et « À vérifier » montrent toujours la même couverture. Avant la V3.08, le Catalogue remplaçait parfois une vraie couverture par une couverture générée (fond de couleur avec le numéro du tome).',
            prep: async () => { if (typeof view51 === 'function') await view51('cat'); }, sel: ['#grid .bk', '#v-cat']},
          {x: 'Quand deux tomes différents portent la même image, l’un des deux a sans doute une mauvaise couverture : « À vérifier » affiche « Même couverture qu’un autre tome » et nomme l’autre livre. Ouvrez-le, puis « Couverture incorrecte ? » pour choisir la bonne, ou « Valider » si les deux sont justes.',
            prep: async () => { if (typeof view51 === 'function') await view51('review'); }, sel: ['#v-review .rv72-chips', '#v-review']}]});
    }
    return T;
  };
}
if (typeof steps41 === 'function') {
  const stepsBefore308 = steps41;
  steps41 = function () {
    const S = stepsBefore308.apply(this, arguments);
    const d = S.find(s => /^Les vues/i.test(s.t || ''));
    if (d && !/même couverture/.test(d.x)) d.x += ' Le catalogue montre la même couverture que la fiche du livre.';
    return S;
  };
}
