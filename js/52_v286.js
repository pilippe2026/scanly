/* =====================================================================
   SCANIBOOK V2.86 – COUVERTURE INTROUVABLE : RECHERCHE SUR TOUT LE WEB
   Cas réels : « La Route du temps » (Philippe Guillemant, Le Temps Présent, coll. Mutation)
   et « La Quête du Temps, Tome 3 » (Lise Barrow, autoédition) : « Aucune couverture trouvée »
   alors qu'une simple recherche Google montre la couverture (AbeBooks, La Bourse aux livres,
   site de l'auteur).
   Causes :
   1. Couverture › « Chercher la couverture sur Internet » n'interrogeait que Google Books,
      Open Library et la BnF (+ l'IA sans accès web pour deviner un ISBN) : petits éditeurs et
      autoédition n'y ont pas d'image.
   2. La recherche web IA (V2.80) demandait une adresse d'image en même temps que tout le
      reste ; l'IA donnait souvent une adresse reconstituée (inexistante), refusée à juste titre.
   Maintenant (coverWeb86) :
   - le moteur bibliographique (V2.84) retrouve d'abord l'ISBN et les couvertures des bases ;
   - couvertures par ISBN (Open Library, Amazon) et couverture Electre du catalogue BnF ;
   - recherche web IA dédiée à la couverture : site de l'éditeur ou de l'auteur, libraires et
     sites d'occasion (AbeBooks, Decitre, Fnac, Amazon, La Bourse aux livres, Momox, Babelio…),
     pages OUVERTES par l'IA, adresse de l'image recopiée telle qu'écrite dans la page
     (og:image) ; si aucune image ne s'affiche, 2e passage qui relit les pages trouvées ;
   - chaque image est vérifiée (elle se charge, taille et format d'une couverture) avant
     d'être gardée ; la page d'où elle vient est notée (b.coverSrc86).
   - aussi en fond, après « Chercher sur le web » / Prix réels et couvertures, pour un livre
     resté sans couverture.
   ===================================================================== */
'use strict';
const t86 = s => (typeof T28 === 'function' ? T28(s) : s);
const COV86 = {manual: null, calls: 0, last: null};

/* une image de couverture : se charge, assez grande, plus haute que large */
async function imgOk86(url, ms = 8000) { const v = await essai86(url, ms); return v || !refus506(url) ? v : essai86(url, ms); }
async function essai86(url, ms) {
  await SCANLY_SOURCES.place(url || '');
  return new Promise(res => {
    if (!srcOk379(url) || !url || !/^https:\/\//i.test(url) || /\.svg(\?|$)|logo|favicon|sprite|placeholder|no[-_]?image|default[-_]cover/i.test(url)) return res(false);
    const im = new Image(); let done = false; const end = v => { if (!done) { done = true; clearTimeout(t); im.onload = im.onerror = null; res(v); } };
    const t = setTimeout(() => end(false), ms);
    im.onload = () => { const w = im.naturalWidth, h = im.naturalHeight; const v = w >= 90 && h >= 120 && h / w >= 1.05 && h / w <= 2.3; if (v) vivante494(url); end(v); };
    im.onerror = () => end(false);
    im.referrerPolicy = 'no-referrer'; im.src = url; });
}
const cleanUrl86 = u => { u = String(u || '').trim().replace(/^http:\/\//i, 'https://').replace(/&amp;/g, '&'); if (/^\/\//.test(u)) u = 'https:' + u; return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : ''; };
function sites86(b) {
  const base = typeof sites84 === 'function' ? sites84(b) : [];
  const occ = ['AbeBooks', 'La Bourse aux livres', 'Momox', 'Rakuten', 'Recyclivre', 'Gibert', 'Babelio', 'Goodreads'];
  return [...new Set(['site de l’éditeur', 'site de l’auteur', ...base, ...occ])].slice(0, 18);
}
function desc86(b) {
  return {titre: b.title || null, sous_titre: b.subtitle || null, auteur: b.author || null, editeur: b.publisher || null, collection: b.edition79 || null,
    serie: b.series || null, tome: b.volume || null, annee: b.year || null, isbn: b.isbn ? String(b.isbn).replace(/[^0-9X]/gi, '') : null};
}
async function webPass86(prompt) { COV86.calls++; const {o} = await geminiWeb80(prompt); return o || {}; }
async function pick86(urls, tried) {
  for (const raw of urls) { const u = cleanUrl86(raw); if (!u || tried.has(u)) continue; tried.add(u); if (await imgOk86(u)) return u; }
  return null;
}
/* opt.web false : sans IA ; opt.deep false : un seul passage web (traitements en fond) */
async function coverWeb86(b, opt = {}) {
  const step = opt.onStep || (() => {}), tried = new Set(), avoid = opt.avoid;
  const ok = u => u && !(avoid && avoid.has && avoid.has(typeof ckey === 'function' ? ckey(u) : u));
  const done = (u, src) => { COV86.last = {u, src}; return {url: u, src}; };
  // 1. moteur bibliographique : ISBN + couvertures des bases
  let R = null;
  if (opt.engine !== false && typeof bib84 === 'function' && typeof on84 === 'function' && on84()) {
    step(t86('Bases de livres (ISBN)…'));
    try { R = await bib84(b, {}); if (R && R.isbn && !SCANLY_SOURCES.validISBN(b.isbn)) b.isbn = R.isbn;
      const L = (R.pool || []).map(r => r.cover).filter(Boolean); const u = await pick86(L, tried); if (ok(u)) return done(u, 'bases'); } catch (e) {}
  }
  // 2. par l'ISBN : Open Library, Amazon ; couverture Electre du catalogue BnF
  if (SCANLY_SOURCES.validISBN(b.isbn)) { try { const u = await coverByIsbn80(b.isbn); if (ok(u)) return done(u, 'ISBN'); } catch (e) {} }
  const arks = [...new Set(((R && R.recs) || []).map(r => /ark:\/12148\/cb\w+/.exec(r.url || '')).filter(Boolean).map(m => m[0]))].slice(0, 2);
  for (const a of arks) { const u = `https://catalogue.bnf.fr/couverture?&appName=NE&idArk=${a}&couverture=1`; if (!tried.has(u)) { tried.add(u); if (await imgOk86(u) && ok(u)) return done(u, 'BnF'); } }
  // 3. recherche web IA dédiée à la couverture
  if (opt.web === false || src379() || !cfg.key || !navigator.onLine) return null;   // V3.79 : pas d'image prise au hasard du web
  step(t86('Recherche de la couverture sur le web (éditeur, auteur, libraires)…'));
  const D = desc86(b), S = sites86(b).join(', ');
  let o = {};
  try { o = await webPass86(`Trouve sur le web la PREMIÈRE DE COUVERTURE de ce livre : ${JSON.stringify(D)}.
Cherche d'abord par ISBN s'il est connu, sinon par titre + auteur (+ éditeur, collection, tome). Petits éditeurs et autoédition compris : site de l'éditeur ou de l'auteur, puis libraires et sites d'occasion, dans cet ordre : ${S}.
OUVRE les pages trouvées et recopie EXACTEMENT, caractère pour caractère, l'adresse https de l'image de couverture telle qu'elle est écrite dans la page (balise meta og:image, ou image principale du produit). N'invente et ne reconstruis JAMAIS une adresse. Vérifie que la page décrit bien ce livre (titre, auteur, tome).
Réponds UNIQUEMENT par un objet JSON : {"isbn":"ISBN-13 de cette édition ou null","pages":[{"page":"adresse de la page","site":"nom du site","titre":"titre du livre tel qu'il est écrit sur la page","image":"adresse exacte de l'image ou null"}]} (6 pages au plus, la plus fiable d'abord).`); } catch (e) { if (opt.throwWeb) throw e; return null; }
  const autre = (t, st) => !!(t && b.title && other371(b.title, t, [st, b.series].filter(Boolean).join(' ')));   // V3.71 : page d'un autre livre
  const pages = (Array.isArray(o.pages) ? o.pages : []).filter(p => p && typeof p === 'object' && !autre(p.titre)).slice(0, 8);
  { const u = await pick86(pages.map(p => p.image), tried); if (ok(u)) { const p = pages.find(x => cleanUrl86(x.image) === u); return done(u, p && (p.site || p.page) || 'web'); } }
  const wi = String(o.isbn || '').replace(/[^0-9X]/gi, '');
  if (SCANLY_SOURCES.validISBN(wi) && !autre(o.titre, o.sous_titre)) { try { const u = await coverByIsbn80(wi); if (ok(u)) { if (!SCANLY_SOURCES.validISBN(b.isbn)) b.isbn = SCANLY_SOURCES.isbn13(wi); return done(u, 'ISBN (web)'); } } catch (e) {} }
  // 4. 2e passage : relire les pages trouvées pour y lire l'adresse réelle de l'image
  const pl = pages.map(p => cleanUrl86(p.page)).filter(Boolean).slice(0, 5);
  if (opt.deep === false || !pl.length) return null;
  step(t86('Lecture des pages trouvées…'));
  try { const o2 = await webPass86(`Ouvre chacune de ces pages et recopie EXACTEMENT, caractère pour caractère, l'adresse de l'image de la couverture du livre « ${D.titre || ''} »${D.auteur ? ' de ' + D.auteur : ''} : la valeur de la balise meta og:image ou twitter:image, sinon l'attribut src (ou data-src) de l'image principale du produit. Adresses absolues en https. N'invente rien : null si la page n'a pas d'image de ce livre.
Pages : ${JSON.stringify(pl)}
JSON : {"images":[{"page":"…","image":"…"}]}`);
    const L = (Array.isArray(o2.images) ? o2.images : []).map(x => x && x.image);
    const u = await pick86(L, tried); if (ok(u)) return done(u, 'web');
  } catch (e) {}
  return null;
}

/* Couverture › « Chercher la couverture sur Internet » : après les bases, tout le web */
window.addEventListener('click', e => { const btn = e.target.closest && e.target.closest('#bCoverFind69'); if (btn && !btn.disabled) COV86.manual = NAV.cur; }, true);
{ const cf0 = coverFor;
  coverFor = async function (b, avoid) {
    let u = null; try { u = await cf0.apply(this, arguments); } catch (e) {}
    if (u || !b || b.id !== COV86.manual) return u;
    COV86.manual = null;
    try { const r = await coverWeb86(b, {avoid, onStep: m => toast(m, 7000)}); if (r) { b.coverSrc86 = r.src; u = r.url; } else if (!cfg.key && !src379()) toast(IA.why('Ajoutez votre clé Gemini (Paramètres) pour chercher la couverture sur les sites des éditeurs et des libraires.'), 6000); } catch (e) {}
    return u;
  }; }
/* recherche web (V2.80) : un livre resté sans couverture a droit à la recherche dédiée */
if (typeof webFill80 === 'function') { const wf0 = webFill80;
  webFill80 = async function (b, opt = {}) {
    const done = await wf0.apply(this, arguments);
    try { if (b && !b.cover && !b.coverManual && cfg.key && (b.title || b.isbn) && !b.cov86) {
        b.cov86 = Date.now(); const r = await coverWeb86(b, {engine: false, deep: !!opt.deep});
        if (r && !b.cover) { b.cover = r.url; b.coverSrc86 = r.src; (done || []).push('couverture');
          if (!opt.isNew && books.some(x => x.id === b.id)) await saveBook(b); } } } catch (e) {}
    return done;
  }; }
/* « Chercher sur le web » depuis la fiche : passage complet (2 lectures) */
if (typeof webOne80 === 'function') { const wo0 = webOne80;
  webOne80 = async function (b, quiet) { if (b && !quiet) delete b.cov86; COV86.deepOne = !quiet; try { return await wo0.apply(this, arguments); } finally { COV86.deepOne = false; } }; }
{ const wf1 = webFill80; webFill80 = function (b, opt = {}) { return wf1.call(this, b, COV86.deepOne ? {...opt, deep: true} : opt); }; }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    if (!all.some(p => p.k86)) {
      const add = T.find(t => t.k === 'add') || T[0];
      const i = add.topics.findIndex(p => p.k84b);
      add.topics.splice(i < 0 ? add.topics.length : i + 1, 0, {k86: true, t: 'Couverture introuvable', s: 'Petits éditeurs, autoédition : recherche sur tout le web', v: ['2.86'],
        kw: 'couverture introuvable aucune couverture trouvee chercher internet web editeur auteur autoedition abebooks occasion image',
        steps: [
          {x: 'Livre 3D › Couverture › « Chercher la couverture sur Internet » : après Google Books, Open Library et la BnF, LibraID retrouve l’ISBN avec le moteur bibliographique, essaie les couvertures par ISBN, puis cherche sur le web avec votre clé Gemini : site de l’éditeur ou de l’auteur, libraires et sites d’occasion (AbeBooks, La Bourse aux livres…).', prep: () => zoomMenu62('cover'), sel: ['#zoom55 .z60-item[data-t58="bCoverFind69"]', '#zoom55 .z60-menu']},
          {x: 'L’IA ouvre les pages trouvées et recopie l’adresse exacte de l’image ; chaque image est vérifiée (elle s’affiche, format de couverture) avant d’être gardée. Sans résultat, photographiez la couverture (« Ajouter une couverture »).'}]});
    }
    return T;
  });
}
