/* =====================================================================
   LibraID V4.99 – LE TITRE DU LIVRE, PAS SA COLLECTION
   Constat (capture) : le Catalogue affichait « Classiques & Cie Collège – T25 » pour Le Tour du monde en 80 jours et « Aventure Secrète – T9190 »
   pour un livre du Dalaï-Lama. Pour une série, le nom et le tome remplacent le titre ; or une collection d'éditeur était traitée comme une série.
   Maintenant tome499(b) répond partout où un livre est nommé (Catalogue, pièce, dos dessinés, fiche, partages) : le tome, ou rien si ce numéro est
   celui d'une collection. Les fiches ne changent pas. Le choix fait dans l'onglet Séries (« vraie série » ou non) passe avant.
   ===================================================================== */
'use strict';
const C499 = {n: -1, at: 0, g: null, m: new Map()};
/* livres possédés par nom de série, refait au plus une fois par seconde */
function groupes499() {
  const t = Date.now(); if (C499.g && C499.n === books.length && t - C499.at < 1000) return C499.g;
  const g = new Map(); for (const b of books) { if (b.wish || !b.series) continue; const k = norm(b.series), L = g.get(k); if (L) L.push(b); else g.set(k, [b]); }
  Object.assign(C499, {n: books.length, at: t, g, m: new Map()}); return g;
}
/* la « série » de ce livre est-elle une collection d'éditeur ? Dans le doute, non : rien ne change */
function collection499(b) {
  const v = +b.volume || 0; if (!b.series || !v || DESSINE489.test(b.type)) return false;
  const k = norm(b.series), g = groupes499(), m = SMETA[k] || SMETA[cycle481(b).k] || {}; if (m.natU === 'oui' || m.nat === 'serie') return false;
  const haut = (g.get(k) || []).every(x => +x.volume > 20 || x === b);   // aucun premier tome : une longue série (Perry Rhodan 1 et 142) reste une série
  let r = C499.m.get(k); if (r === undefined) { const items = g.get(k) || [b]; r = !!nature489({key: k, name: b.series, items}) || collection302({items}) && (haut || items.some(x => +x.volume > 999)); C499.m.set(k, r); } if (r) return true;
  return v > 60 && propre470(b.title, b.series).length > 0 && haut;   // numéro très haut et titre à lui
}
const tome499 = b => collection499(b) ? 0 : b.volume;
/* numéro écrit à côté du nom de la série : « T3 », ou « n° 25 » pour une collection */
const num499 = (b, av = ' ') => b.volume ? collection499(b) ? ' n° ' + b.volume : av + 'T' + b.volume : '';

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('read', {k499: true, v: ['4.99'], t: 'Série ou collection d’éditeur', s: 'Pourquoi un livre affiche son titre, et non un tome',
  kw: 'collection editeur folio classiques numero tome serie titre catalogue', steps: [
    {x: 'Un livre d’une série est nommé par sa série et son tome. Un livre d’une collection d’éditeur (Folio, Librio, Classiques & Cie…) est nommé par son titre : le numéro de la collection n’est pas un tome.', prep: async () => { if (typeof view51 === 'function') await view51('cat'); }, sel: ['#grid .bk', '#grid']},
    {x: 'LibraID s’est trompé ? Dans l’onglet Séries, indiquez s’il s’agit d’une vraie série : votre choix passe avant.'}]});
