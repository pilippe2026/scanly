/* =====================================================================
   SCANIBOOK V3.05 – COUVERTURE INTROUVABLE : RETROUVER D'ABORD L'ISBN SUR LE WEB
   Cas réel : « La Quête du Temps, Tome 3 » (Lise Barrow, autoédition, 2024) : la couverture
   s'affiche dans Google Images (Fnac, Booknode, Babelio, Amazon) mais l'application ne la
   trouvait pas.
   Causes (vérifiées sur la fiche synchronisée et sur les sites) :
   1. La fiche n'a pas d'ISBN, et ce livre n'est dans AUCUNE base interrogée par l'application
      (BnF : 0 notice, Open Library / Google Books : rien pour l'autoédition). Sans ISBN, les
      couvertures « par ISBN » (Amazon, Open Library) ne peuvent pas être demandées.
   2. La fiche contient des informations devinées à la lecture de la tranche : éditeur
      « Pocket Jeunesse », année 2020 (en réalité : autoédition Lise Barrow, novembre 2024,
      sous-titre « Discordances »). La recherche web IA (V2.86) les envoyait comme sûres :
      l'IA cherchait un livre Pocket Jeunesse qui n'existe pas.
   3. La recherche web (V2.80) ne rapportait jamais l'ISBN trouvé : la fiche restait sans ISBN.
   4. Les pages des libraires (Fnac, Babelio, Booknode, Amazon) ne peuvent pas être lues
      directement par une application web (protection CORS des navigateurs) : seule l'IA avec
      recherche Google peut les lire.
   Maintenant (id305, avant la recherche d'image V2.86) :
   - l'IA cherche d'abord l'IDENTITÉ du livre (ISBN papier, ISBN numérique, sous-titre, vrai
     éditeur) sur Babelio, Booknode, Fnac, Amazon, Decitre, site de l'auteur… Titre, auteur,
     série et tome sont donnés comme sûrs, éditeur et année comme « peut-être faux » ;
   - la réponse n'est gardée que si l'auteur, le titre (ou la série) et le tome correspondent,
     et si l'ISBN n'est pas déjà celui d'un autre livre de la bibliothèque ;
   - la couverture est alors demandée par ISBN (Amazon, Open Library) : images vérifiées ;
   - la fiche est complétée : ISBN, sous-titre, et l'éditeur deviné est corrigé (l'ancien est
     gardé dans b.pubOld305 ; ↶ annule) ;
   - même si aucune image n'est trouvée, l'ISBN trouvé est enregistré (les prochaines
     recherches de couverture, dos, prix en profitent).
   ===================================================================== */
'use strict';
const t305 = s => (typeof T28 === 'function' ? T28(s) : s);
const ID305 = {calls: 0, last: null};

/* les indices sûrs d'un côté, les indices devinés (tranche, IA) de l'autre */
desc86 = function (b) {
  const i = b.isbn ? String(b.isbn).replace(/[^0-9X]/gi, '') : null;
  return {titre: b.title || null, sous_titre: b.subtitle || null, auteur: b.author || null, serie: b.series || null, tome: b.volume || null, isbn: i || null,
    indices_peut_etre_faux: {editeur: b.publisher || null, collection: b.edition79 || null, annee: b.year || null}};
};
const sites305 = () => ['Babelio', 'Booknode', 'Fnac', 'Amazon.fr', 'Decitre', 'Cultura', 'Leslibraires.fr', 'Furet du Nord', 'Gibert', 'site de l’auteur', 'TheBookEdition', 'BoD', 'Librinova', 'Goodreads'];

/* la réponse décrit-elle bien CE livre ? */
function match305(b, o) {
  if (!o || !o.titre) return false;
  const na = norm(b.author || ''), oa = norm(o.auteur || '');
  if (na) { const last = na.split(' ').filter(w => w.length > 2).pop() || na; if (!oa.includes(last) && !na.includes(oa.split(' ').pop() || '~')) return false; }
  const ot = norm([o.titre, o.sous_titre, o.serie].filter(Boolean).join(' '));
  const tOk = sim(b.title || '', o.titre) >= .5 || (b.series && ot.includes(norm(b.series))) || ot.includes(norm(b.title || '').replace(/\btome \d+\b/, '').trim());
  if (!tOk) return false;
  if (b.volume != null && b.volume !== '' && o.tome != null && o.tome !== '' && Number(o.tome) !== Number(b.volume)) return false;
  return true;
}
const isbnOf305 = v => { const s = String(v || '').replace(/[^0-9X]/gi, ''); if (!SCANLY_SOURCES.validISBN(s)) return ''; return s.length === 10 ? SCANLY_SOURCES.isbn13(s) : s; };
const takenBy305 = (b, i13) => books.find(x => x.id !== b.id && x.isbn && isbnOf305(x.isbn) === i13);

/* identité du livre par la recherche web : ISBN, sous-titre, éditeur réel */
async function id305(b) {
  ID305.calls++;
  const D = desc86(b);
  const {o} = await geminiWeb80(`Retrouve sur le web l'IDENTITÉ EXACTE de ce livre (édition papier), y compris en autoédition ou chez un petit éditeur : ${JSON.stringify(D)}.
Titre, auteur, série et tome sont sûrs. Les « indices_peut_etre_faux » ont été devinés (lecture de la tranche ou estimation) : ne t'y fie pas, corrige-les.
Cherche sur : ${sites305().join(', ')}. Recopie l'ISBN tel qu'il est écrit sur une page qui décrit CE tome (vérifie titre, auteur et numéro du tome). N'invente rien : null si non trouvé.
Réponds UNIQUEMENT par un objet JSON : {"titre":"titre exact","sous_titre":"… ou null","auteur":"…","serie":"… ou null","tome":nombre ou null,"editeur":"éditeur réel (nom de l'auteur si autoédition)","annee":nombre ou null,"isbn13_papier":"… ou null","isbn10_papier":"… ou null","isbn13_numerique":"… ou null","page_isbn":"adresse de la page où l'ISBN est écrit","couverture":"adresse exacte de l'image de couverture recopiée de la page (og:image) ou null"}`);
  ID305.last = o;
  if (!match305(b, o)) return null;
  const L = [];
  for (const k of ['isbn13_papier', 'isbn10_papier', 'isbn13_numerique']) { const i = isbnOf305(o[k]); if (i && !L.includes(i) && !takenBy305(b, i)) L.push(i); }
  return {o, isbns: L, paper: isbnOf305(o.isbn13_papier) || isbnOf305(o.isbn10_papier)};
}
function apply305(b, r) {
  const o = r.o, got = [];
  const i = (r.paper && r.isbns.includes(r.paper)) ? r.paper : r.isbns[0];
  if (i && !SCANLY_SOURCES.validISBN(String(b.isbn || '').replace(/[^0-9X]/gi, ''))) { b.isbn = i; got.push('ISBN'); }
  if (o.sous_titre && !b.subtitle && norm(o.sous_titre) !== norm(b.title)) { b.subtitle = String(o.sous_titre).trim().slice(0, 120); got.push('sous-titre'); }
  if (o.editeur && i && norm(o.editeur) && norm(o.editeur) !== norm(b.publisher || '')) { if (b.publisher) b.pubOld305 = b.publisher; b.publisher = String(o.editeur).trim().slice(0, 80); got.push('éditeur'); }
  const y = parseInt(o.annee, 10); if (i && y > 1400 && y <= new Date().getFullYear() + 1 && y !== Number(b.year)) { b.year = y; got.push('année'); }
  if (o.page_isbn) b.isbnSrc305 = cleanUrl86(o.page_isbn) || null;
  b.id305 = Date.now();
  return got;
}

{ const cw0 = coverWeb86;
  coverWeb86 = async function (b, opt = {}) {
    { const o = b; if (b && b.isbn) { try { b = await sansFaux477(b); } catch (e) {} if (b !== o) { const r = await coverWeb86(b, opt); if (b.id305) o.id305 = b.id305; return r; } } }   // V4.77 : ne cherche pas avec l'ISBN d'un autre titre
    const avoid = opt.avoid, ok = u => u && !(avoid && avoid.has && avoid.has(typeof ckey === 'function' ? ckey(u) : u));
    const hasIsbn = () => SCANLY_SOURCES.validISBN(String(b && b.isbn || '').replace(/[^0-9X]/gi, ''));
    // 1. la recherche V2.86 sans IA d'abord (bases, ISBN déjà connu, BnF)
    let r = null; try { r = await cw0.call(this, b, {...opt, web: false}); } catch (e) {}
    if (r || opt.web === false || src379() || !b || !cfg.key || !navigator.onLine) return r;
    // 2. pas d'ISBN : le retrouver sur le web, puis la couverture par ISBN
    const manual = opt.deep !== false;
    if (!opt.quick && !hasIsbn() && (b.title || b.author) && (manual || !b.id305)) {   // V3.71 : quick = une seule recherche web, image et ISBN ensemble
      (opt.onStep || (() => {}))(t305('Recherche de l’ISBN sur le web (Babelio, Fnac, Amazon…)…'));
      let I = null; try { I = await id305(b); } catch (e) { if (opt.throwWeb) throw e; }
      if (I) {
        const got = apply305(b, I);
        if (got.length) { b.got305 = got; if (typeof toast === 'function') toast(t305('Trouvé sur le web : ') + got.map(t305).join(', ') + (b.isbn ? ' (' + b.isbn + ')' : ''), 5000); }
        const tried = new Set();
        for (const i of I.isbns) { try { const u = await coverByIsbn80(i); if (u && ok(u) && !tried.has(u)) { tried.add(u); return {url: u, src: 'ISBN (web)'}; } } catch (e) {} }
        const cu = cleanUrl86(I.o.couverture); if (cu && ok(cu) && await imgOk86(cu)) return {url: cu, src: (I.o.page_isbn && cleanUrl86(I.o.page_isbn)) || 'web'};
        if (got.length && books.some(x => x.id === b.id)) { try { await saveBook(b); } catch (e) {} }
      } else if (!manual) b.id305 = Date.now();
    }
    // 3. recherche d'image V2.86 (pages de l'éditeur, de l'auteur, des libraires)
    return cw0.call(this, b, {...opt, engine: false});
  }; }
if (typeof sites86 === 'function') { const s0 = sites86; sites86 = function (b) { return [...new Set(['Babelio', 'Booknode', 'Fnac', 'Amazon.fr', ...s0.apply(this, arguments)])].slice(0, 20); }; }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const p86 = all.find(p => p.k86);
    if (p86 && !p86.k305) {
      p86.k305 = true; p86.v = [...new Set([...(p86.v || []), '3.05'])];
      p86.s = 'Petits éditeurs, autoédition : ISBN puis couverture retrouvés sur le web';
      p86.kw += ' isbn babelio booknode fnac amazon editeur faux tranche';
      p86.steps.splice(1, 0, {x: 'Sans ISBN, LibraID le retrouve d’abord sur le web (Babelio, Booknode, Fnac, Amazon…) en vérifiant l’auteur, le titre et le tome. L’ISBN, le sous-titre et le vrai éditeur sont ajoutés à la fiche (un éditeur deviné sur la tranche est corrigé ; ↶ annule), puis la couverture est demandée par ISBN.'});
    }
    return T;
  });
}
