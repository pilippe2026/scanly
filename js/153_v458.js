/* =====================================================================
   LIBRAID V4.58 – SUGGESTIONS COHÉRENTES
   Retour réel : « La suite de vos séries » proposait « Cobra – Tome 3 » de Caroline Lor (un roman) à qui possède la bande
   dessinée Cobra, et un coffret comme tome 5. Cause : seuls le nom de la série et un chiffre étaient comparés.
   Ce fichier contient les règles ; js/100_v341.js les appelle.
   1. Famille d'un livre : dessin (BD, Manga, Comics) ou texte. kindLib458 = livre possédé, kind458 = livre trouvé en ligne.
      Le type « Roman » est la valeur par défaut d'une fiche : un éditeur ou un genre de bande dessinée l'emporte.
   2. suite458 : un tome n'est proposé que si le NOM de la série est exact (« Mutafukaz 1886 » n'est pas « Mutafukaz »),
      le NUMÉRO est écrit comme un tome (ni coffret, ni intégrale, ni 10.5 pour 10), l'AUTEUR est celui de la série et la
      famille est la même. Sinon : notice de la BnF (isbn319), sinon carte simple pour un tome qui existe à coup sûr.
   3. ok458 : dans une ligne, un livre doit avoir la famille et le genre de la ligne (les genres voisins sont admis).
   4. Nouvelles lignes : à lire chez vous (aucune recherche en ligne), parutions récentes de vos auteurs, auteurs à
      découvrir, premiers tomes (si vous lisez des BD, mangas ou comics).
   5. Les goûts comptent : un auteur noté 1 ou 2 seulement, ou refusé deux fois par « Pas pour moi », n'est plus proposé.
   Aucun appel IA.
   ===================================================================== */
'use strict';

/* ---------- 1. Famille ---------- */
const MAN458 = /\b(kana|pika|ki ?oon|kurokawa|kaze|crunchyroll|tonkam|doki doki|akata|nobi nobi|mangetsu|ototo|taifu|isan manga|noeve|meian|soleil manga|(glenat|panini|delcourt|vega|michel lafon) manga)\b/;
const COM458 = /\b(urban comics|panini|marvel|dc comics|hi comics|bliss|404 comics|vestron|(glenat|delcourt|soleil) comics|image comics|dark horse)\b/;
const BDE458 = /\b(dargaud|dupuis|lombard|humanoides associes|ankama|bamboo|grand angle|fluide glacial|vents d ouest|albert rene|lucky comics|futuropolis|rue de sevres|jungle|marabulles|blake et mortimer|audie|label 619|daniel maghen)\b/;
const DES458 = /\b(glenat|delcourt|soleil)\b/;   // éditeurs de BD, de mangas et de comics à la fois
const edit458 = p => { p = norm(p || ''); return MAN458.test(p) ? 'Manga' : COM458.test(p) ? 'Comics' : BDE458.test(p) ? 'BD' : DES458.test(p) ? 'dessin' : ''; };
const dessin458 = k => /^(BD|Manga|Comics|dessin)$/.test(k);
/* famille d'un livre de la bibliothèque : BD | Manga | Comics | texte | '' (inconnue) */
function kindLib458(b) {
  if (/^(BD|Manga|Comics)$/.test(b.type)) return b.type;
  const g = norm(b.genre || ''), e = edit458(b.publisher);
  if (/\bmanga\b/.test(g)) return 'Manga'; if (/\bcomics?\b/.test(g)) return 'Comics';
  if (/bandes? dessinee/.test(g)) return dessin458(e) && e !== 'dessin' ? e : 'BD';
  if (e && e !== 'dessin' && (!b.type || b.type === 'Roman')) return e;
  return !b.type || /^(Autre|Revue)$/.test(b.type) ? '' : 'texte';
}
const major458 = L => { const c = {}; L.forEach(b => { const k = kindLib458(b); if (k) c[k] = (c[k] || 0) + 1; }); return (Object.entries(c).sort((a, b) => b[1] - a[1] || dessin458(b[0]) - dessin458(a[0]))[0] || [''])[0]; };
/* famille d'un livre trouvé en ligne : BD | Manga | Comics | dessin (sans précision) | texte | '' (inconnue) */
function kind458(it) {
  const c = norm([it.cat].concat(it.cats || []).join(' / ')), t = norm([it.t, it.st].join(' ')), e = edit458(it.p);
  if (/\bmanga|manhwa|webtoon/.test(c) || /\bmanga\b/.test(t)) return 'Manga';
  if (e && e !== 'dessin') return e;
  if (/super ?hero/.test(c)) return 'Comics';
  if (/\bcomics?\b|graphic novel|bandes? dessinee/.test(c) || /\b(roman graphique|bande dessinee|en bd|la bd|comics)\b/.test(t)) return 'dessin';
  if (/\broman\b/.test(t)) return 'texte';
  if (e) return 'dessin';
  return c && !/^(juvenile|jeunesse|children|young adult)/.test(c) ? 'texte' : '';   // « Juvenile Fiction » sert aussi aux BD
}
/* même famille ? strict : la sorte de dessin compte aussi. null = on ne sait pas */
function meme458(veut, a, strict) {
  if (!veut || !a) return null;
  if (dessin458(veut) !== dessin458(a)) return false;
  return !strict || veut === a || a === 'dessin' || veut === 'dessin' || !dessin458(veut);
}

/* ---------- auteurs ---------- */
const gens458 = s => String(s || '').replace(/\([^)]*\)/g, ' ').split(/[,;&\/|]|\s(?:et|and|avec)\s/i).map(x => norm(x).split(' ').filter(w => w.length > 1)).filter(w => w.length && !/^(collectif|anonyme|inconnu|divers)/.test(w[0]));
const seul458 = (p, q) => { const c = p.filter(w => w.length > 2 && q.includes(w)); if (!c.length) return false;
  return c.length >= Math.min(p.length, q.length) || c.includes(p[p.length - 1]) || c.includes(q[q.length - 1]); };
/* true : un auteur en commun ; false : aucun ; null : auteur inconnu d'un côté */
function auteur458(a, b) { const A = gens458(a), B = gens458(b); if (!A.length || !B.length) return null; return A.some(p => B.some(q => seul458(p, q))); }

/* ---------- 2. Le bon tome de la bonne série ---------- */
const plat458 = s => String(s || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(\d)[.,](\d)\b/g, '$1d$2')
  .replace(/\s[-–—]+|[-–—]+\s|[–—:,;()\[\]\/.|!?]/g, ' | ').replace(/[^a-z0-9|]+/g, ' ').replace(/\s+/g, ' ').trim();
const art458 = s => s.replace(/^(le|la|les|l|the|un|une|des) /, '');
const LOT458 = /\b(coffrets?|integrales?|pack|box ?set|omnibus|lot de)\b|\btomes? \d+ (a|et|au) (tome )?\d+|\b\d+ (volumes|tomes|albums)\b/;
/* numéro de tome écrit dans un titre : nombre, 0 si aucun, -1 si c'est un autre livre (coffret, 10.5…) */
function tome458(it, name) {
  const n = art458(plat458(name)).replace(/ ?\| ?/g, ' ').trim(); if (!n) return null;
  const re = new RegExp('(?:^|\\| )(?:(?:le|la|les|l|the|un|une|des) )?' + n.split(' ').join('(?: \\| | )') + '(?= |$)(.*)$');
  for (const s of [it.t + (it.st ? ' | ' + it.st : ''), it.st || '']) {
    const p = plat458(s), m = re.exec(p); if (!m) continue;
    if (LOT458.test(p) && !LOT458.test(n)) return -1;
    const r = m[1].trim(), q = /^(?:\| ?)*(?:tomes?|t|volumes?|vol|livre|numero|no|n|episode)? ?(?:\| ?)*0*(\d+)(d\d+)?(?= |$)/.exec(r);
    if (q) return q[2] ? -1 : +q[1];
    if (r && r[0] !== '|') continue;   // un mot collé au nom : autre série (« Cobra the space pirate », « Mutafukaz 1886 »)
    const x = /(?:^| )(?:tomes?|t|volumes?|vol|livre|numero|no|n|episode) ?(?:\| ?)*0*(\d+)(d\d+)?(?= |$)/.exec(r) || /\| 0*(\d{1,3})(d\d+)?$/.exec(r);
    return x ? (x[2] ? -1 : +x[1]) : 0;
  }
  return null;
}
const infoSerie458 = s => ({kd: major458(s.items.filter(b => !b.wish)), au: [...new Set(s.items.filter(b => !b.wish).map(b => b.author).filter(Boolean))].join(', '), pub: new Set(s.items.map(b => norm(b.publisher || '')).filter(Boolean))});
/* note d'un résultat pour « tome v de la série s » ; 0 = ce n'est pas lui */
function note458(it, s, v, I) {
  const n = tome458(it, s.name); if (n == null || n === -1 || (n === 0 ? v !== 1 : n !== v)) return 0;
  const a = auteur458(it.a, I.au), k = kind458(it), m = meme458(I.kd, k), pub = I.pub.has(norm(it.p || '\u0001')), mots = art458(norm(s.name)).split(' ').filter(w => w.length > 2), net = mots.length > 1 && mots.join('').length >= 9;
  if (m === false && !(dessin458(I.kd) && a && pub)) return 0;   // Google range parfois une BD dans « Fiction » : même auteur ET même éditeur exigés
  if (a === false && !(net && m && dessin458(I.kd))) return 0;   // une série dessinée peut changer d'auteur, mais jamais sous un nom d'un seul mot
  if (a === null && !net && !m) return 0;
  return 1 + (a ? 4 : 0) + (m ? 3 : 0) + (pub ? 2 : 0) + (it.c ? 3 : 0) + (it.d ? 1 : 0);
}
const charge458 = u => new Promise(ok => { const i = new Image(), t = setTimeout(() => ok(false), 6000); i.referrerPolicy = 'no-referrer'; i.onload = () => { clearTimeout(t); ok(i.naturalWidth > 20); }; i.onerror = () => { clearTimeout(t); ok(false); }; i.src = u; });
async function suite458(o) {
  const {s, v} = o, I = infoSerie458(s), au = String(I.au).split(/[,;&\/]/)[0].trim(), why = 'Tome ' + v + ' de « ' + s.name + ' »';
  const best = L => L.map(it => ({it, n: note458(it, s, v, I)})).filter(x => x.n).sort((a, b) => b.n - a.n).map(x => x.it)[0];
  let it = au.length > 2 ? best(await gb341('intitle:"' + s.name + '" inauthor:"' + au + '" ' + v, 20)) : null;
  if (!it) it = best(await gb341('intitle:"' + s.name + '" ' + v, 20));
  if ((!it || !it.c) && au && typeof isbn319 === 'function') {   // la BnF connaît le tome par sa collection et son numéro
    let r = null; try { r = await isbn319({title: s.name + ' – Tome ' + v, series: s.name, volume: v, author: au}); } catch (e) {}
    const nb = art458(norm(s.name)); if (r && ![r.title, ...r.ser.map(x => x.name)].some(x => art458(norm(x)) === nb)) r = null;   // nom de série exact
    if (r) { const st = r.title && art458(norm(r.title)) !== nb ? r.title : '';
      if (!it) it = {id: 'bnf:' + r.isbns[0], t: s.name + ' – Tome ' + v, st, a: r.author || au, y: r.year || '', p: String(r.publisher || '').replace(/^\[|\]$/g, ''), i: r.isbns[0], c: '', d: '', lg: 'fr'};
      else if (!it.i) it = {...it, i: r.isbns[0]}; } }
  if (!it) { if (!o.sure) return null; it = {id: 'ser:' + s.key + ':' + v, t: s.name + ' – Tome ' + v, a: au, c: ''}; }
  if (!it.c && it.i && SCANLY_SOURCES.validISBN(it.i)) { const u = 'https://covers.openlibrary.org/b/isbn/' + it.i + '-L.jpg?default=false'; if (await charge458(u)) it = {...it, c: u}; }
  return {...it, sk: s.key, sv: v, why};
}

/* ---------- 3. Le genre de la ligne ---------- */
const FIC458 = ['Policier', 'Thriller', 'Science-fiction', 'Fantasy', 'Fantastique', 'Horreur', 'Romance', 'Roman historique', 'Poésie', 'Théâtre', 'Humour', 'Conte'];
const DOC458 = ['Biographie', 'Histoire', 'Essai', 'Philosophie', 'Psychologie', 'Religion', 'Sciences', 'Art', 'Beau livre', 'Cuisine', 'Pratique', 'Voyage', 'Développement personnel', 'Documentaire'];
const VOIS458 = {'Policier': ['Thriller'], 'Thriller': ['Policier', 'Horreur'], 'Fantasy': ['Fantastique'], 'Fantastique': ['Fantasy', 'Horreur'], 'Horreur': ['Fantastique', 'Thriller'], 'Roman historique': ['Histoire'], 'Histoire': ['Biographie', 'Essai'],
  'Biographie': ['Histoire', 'Essai'], 'Beau livre': ['Art'], 'Art': ['Beau livre'], 'Documentaire': ['Sciences', 'Histoire'], 'Pratique': ['Cuisine', 'Art', 'Développement personnel'], 'Psychologie': ['Développement personnel', 'Sciences'],
  'Développement personnel': ['Psychologie'], 'Philosophie': ['Essai', 'Religion'], 'Religion': ['Philosophie', 'Essai']};
function genres458(it) {
  let c = norm([it.cat].concat(it.cats || []).join(' / ')).replace(/juvenile nonfiction/g, 'juvenile'); const S = new Set(); if (!c) return S;
  for (const [re, l] of [[/science fiction/g, 'Science-fiction'], [/(social|political) sciences?/g, 'Essai'], [/historical fiction|fiction historical/g, 'Roman historique']]) if (c.search(re) >= 0) { S.add(l); c = c.replace(re, ' '); }
  for (const [re, l] of GMAP324) if (re.test(c)) S.add(l);
  return S;
}
const JUNK458 = /fiche de lecture|resume et analyse|analyse (complete|de l oeuvre|du livre)|commentaire (compose|de texte)|profil d une oeuvre|study guide|\bagenda\b|calendrier|carnet de notes|\bcoffret\b|extraits? gratuits?|offre decouverte|catalogue (d exposition|raisonne)/;
function genreOk458(g, it) {
  if (!g || !GENRES.includes(g) || g === 'Bande dessinée') return true;   // ligne dessinée ou genre libre : la famille suffit
  const c = norm([it.cat].concat(it.cats || []).join(' / ')); if (!c) return true;
  const S = genres458(it), voisin = (VOIS458[g] || []).some(x => S.has(x)), fic = [...S].filter(x => FIC458.includes(x)), jeune = S.has('Jeunesse');
  const roman = fic.length > 0 || S.has('Roman') || /\b(romans?|litterature|polars?)\b/.test(c);
  if (DOC458.includes(g)) return S.has(g) || voisin || (!roman && ![...S].some(x => DOC458.includes(x)));
  if (g === 'Jeunesse' || g === 'Conte') return jeune || S.has('Conte') || S.has('Bande dessinée');
  if (!roman && !jeune && !voisin && !S.has(g) && !S.has('Bande dessinée')) return false;   // biographie, essai, manuel… dans une ligne de romans
  return !(FIC458.includes(g) && fic.length) || S.has(g) || voisin;
}
/* le livre a-t-il sa place dans la ligne ? */
function ok458(row, it) {
  if (row.k === 'ser' || row.loc) return true;
  if (JUNK458.test(norm(it.t + ' ' + (it.st || ''))) || refus458(it.a)) return false;
  const kd = it.kd458 !== undefined ? it.kd458 : row.kd, g = it.g458 !== undefined ? it.g458 : row.g, m = meme458(kd, kind458(it), true);
  if (m === false || (m === null && dessin458(kd) && !it.au458)) return false;   // ligne dessinée : famille sûre, ou auteur que vous lisez déjà en dessin
  return genreOk458(g, it);
}
/* un même livre trouvé pour deux lignes reste dans la première de cet ordre, quel que soit l'ordre d'arrivée des réponses */
const rang458 = r => ({ser: -3, pile: -2, new: -1, dec: 1000, t1: 1001})[r.k] ?? SUG341.rows.indexOf(r);
/* une série que vous n'avez pas se propose par son premier tome */
function debuts458(L) {
  const S = new Map(), out = [];
  for (const it of L) { const s = serieOf348(it); if (!s || !s.v) { out.push(it); continue; }
    const k = norm(s.s); if (!S.has(k)) { const o = {i: out.length, v: s.v}; S.set(k, o); out.push(it); } else { const o = S.get(k); if (s.v < o.v) { o.v = s.v; out[o.i] = it; } } }
  const un = out.filter(it => { const s = serieOf348(it); return !s || !s.v || s.v === 1; });
  return un.length >= 6 ? un : [...un, ...out.filter(it => !un.includes(it))];
}

/* ---------- 5. Goûts ---------- */
const NONK458 = 'scanly_sug458_non';   // auteur → nombre de « Pas pour moi »
const non458 = () => { try { return JSON.parse(localStorage.getItem(NONK458) || '{}') || {}; } catch (e) { return {}; } };
const cleAu458 = a => (gens458(a)[0] || []).slice().sort().join(' ');
function compte458(it, d) { const k = cleAu458(it.a); if (!k) return; const N = non458(); N[k] = Math.max(0, (N[k] || 0) + d); if (!N[k]) delete N[k]; try { localStorage.setItem(NONK458, JSON.stringify(N)); } catch (e) {} }
function refus458(a) { const k = cleAu458(a); return !!k && (non458()[k] >= 2 || decus458().has(k)); }
const DEC458 = {t: 0, k: '', S: new Set()};
function decus458() {   // auteurs dont tous les livres notés ont 1 ou 2
  const k = who339() + '|' + books.length; if (DEC458.k === k && Date.now() - DEC458.t < 4000) return DEC458.S;
  const M = new Map(); for (const b of books) { const n = !b.wish && note419(b); if (!n) continue; const a = cleAu458(b.author); if (a) M.set(a, Math.max(M.get(a) || 0, n)); }
  DEC458.k = k; DEC458.t = Date.now(); DEC458.S = new Set([...M].filter(x => x[1] <= 2).map(x => x[0])); return DEC458.S;
}
function why458(b, a) {
  const n = note419(b); if (n >= 4) return 'Vous avez donné ' + n + ' étoiles à « ' + b.title + ' » de ' + a;
  return (st327(b) === 'Lu' ? 'Vous avez lu « ' : 'Vous avez « ') + b.title + ' » de ' + a;
}

/* ---------- 4. Lignes ---------- */
const NOM458 = {BD: 'Bandes dessinées', Manga: 'Mangas', Comics: 'Comics'}, SUJ458 = {BD: 'comics', Manga: 'manga', Comics: 'superheroes'};
/* recherches « par sujet » d'un groupe (genre + famille) */
function sujets458(g, kd) {
  const s = SUBJ341[g]; if (!dessin458(kd)) return s ? sujet378(s) : '';
  return sujet378(SUJ458[kd]) + (s && !/^(comics|manga|bandes dessinées|juvenile fiction)$/.test(s) ? ' subject:"' + s + '"' : '');
}
/* genres de la bibliothèque, romans et livres dessinés séparés */
function groupes458(lib) {
  const G = new Map(), add = (k, g, kd, label, b) => { if (!G.has(k)) G.set(k, {k, g, kd, label, w: 0, n: 0, au: new Map(), L: []}); G.get(k).L.push(b); };
  const D = {}, fin = b => { const g = (b.genre || '').trim(); return !g || /^(BD|Manga|Comics|Bande dessinée)$/i.test(g) ? '' : g; };
  for (const b of lib) { const kd = kindLib458(b); if (dessin458(kd) && fin(b)) { const k = fin(b) + '|' + kd; D[k] = (D[k] || 0) + 1; } }
  for (const b of lib) { const kd = kindLib458(b), g = (b.genre || '').trim() || (b.type && b.type !== 'Autre' ? b.type : '');
    if (dessin458(kd)) { const f = fin(b); if (f && !genre378(f)) continue; if (f && D[f + '|' + kd] >= 4) add('g:' + f + '|' + kd, f, kd, kd + ' · ' + f, b); else add('g:' + kd, kd, kd, NOM458[kd], b); }
    else if (g && genre378(g)) add('g:' + g, g, kd ? 'texte' : '', g, b); }
  for (const x of G.values()) for (const b of x.L) { x.n++; x.w += w341(b); if (kindLib458(b) === 'texte') x.kd = 'texte';
    const a = String(b.author || '').split(',')[0].trim(); if (!a || a.length < 3 || /^(collectif|anonyme|inconnu)/i.test(a) || refus458(a)) continue;
    const o = x.au.get(a) || {w: 0, b}; o.w += w341(b); if (w341(b) > w341(o.b)) o.b = b; x.au.set(a, o); }
  return [...G.values()];
}
/* « Déjà chez vous, à lire » : vos livres non lus, d'abord dans vos genres et vos auteurs ; un tome seulement après ceux d'avant */
function pile458(lib, G) {
  const W = new Map(), A = new Map(); let max = 1; for (const x of G) { max = Math.max(max, x.w); for (const b of x.L) W.set(b.id, x); for (const [a, o] of x.au) A.set(a, (A.get(a) || 0) + o.w); }
  const lus = new Map(), ser = new Map(), L = [];
  for (const b of lib) if (b.series && +b.volume && st327(b) === 'Lu') { const k = norm(b.series); lus.set(k, Math.max(lus.get(k) || 0, +b.volume)); }
  for (const b of lib) { if (b.unknown || st327(b) !== 'À lire' || refus458(b.author)) continue; const x = W.get(b.id), k = b.series ? norm(b.series) : '', v = +b.volume || 0, lu = lus.get(k) || 0;
    if (k && v && !(lu ? v === Math.floor(lu) + 1 : v <= 1)) continue;   // le tome qui suit votre lecture, ou le premier
    const o = {b, s: (x ? x.w / max * 3 : 0) + Math.min(3, (A.get(String(b.author || '').split(',')[0].trim()) || 0) / 4) + (lu ? 4 : 0), nt: lu ? 'Après le tome ' + lu : ''};
    if (k) { if (ser.has(k)) continue; ser.set(k, 1); } L.push(o); }
  L.sort((a, b) => b.s - a.s || a.b.title.localeCompare(b.b.title, 'fr')); const n = L.length, d = n > 24 ? page376() * 12 % n : 0;
  return {n, items: L.slice(d).concat(L.slice(0, d)).slice(0, 40).map(o => ({id: 'b:' + o.b.id, bk: o.b.id, t: o.b.title, a: o.b.author || '', sv: o.b.series && +tome499(o.b) || 0, nt: o.nt || o.b.genre || ''}))};
}
/* lignes ajoutées autour des genres */
function lignes458(rows, lib, G) {
  const out = rows.filter(r => r.k === 'ser'), ge = rows.filter(r => r.k !== 'ser'), T = G.filter(x => x.n >= 1).sort((a, b) => b.w - a.w);
  const P = pile458(lib, G); if (P.n >= 3) out.push({k: 'pile', loc: true, fix: true, label: 'Déjà chez vous, à lire', court: 'À lire chez vous', sub: 'Vos livres non lus, selon vos goûts', items: P.items});
  const A = new Map(); for (const x of G) for (const [a, o] of x.au) { const y = A.get(a) || {a, w: 0, b: o.b, kd: x.kd}; y.w += o.w; if (w341(o.b) > w341(y.b)) y.b = o.b; if (y.kd !== x.kd && dessin458(y.kd) !== dessin458(x.kd)) y.kd = ''; A.set(a, y); }
  const au = [...A.values()].sort((a, b) => b.w - a.w).slice(0, 5); if (au.length) out.push({k: 'new', fix: true, label: 'Parutions récentes de vos auteurs', court: 'Nouveautés', sub: '', au});
  out.push(...ge.slice(0, 2));
  const top = T.map(x => ({x, q: sujets458(x.g, x.kd)})).filter(o => o.q).slice(0, 3); if (lib.length >= 3 && top.length) out.push({k: 'dec', fix: true, label: 'Des auteurs à découvrir', court: 'À découvrir', sub: 'Des auteurs absents de votre bibliothèque, dans vos genres préférés', src: top.map(o => ({g: o.x.g, kd: o.x.kd, l: o.x.label, q: o.q}))});
  out.push(...ge.slice(2));
  const K = {}; for (const b of lib) { const k = kindLib458(b); if (dessin458(k)) K[k] = (K[k] || 0) + 1; } const k1 = Object.entries(K).sort((a, b) => b[1] - a[1])[0];
  if (k1 && k1[1] >= 3) out.push({k: 't1', fix: true, label: 'Séries à commencer', court: 'Premiers tomes', sub: 'Des premiers tomes de séries que vous n’avez pas', kd: k1[0], g: k1[0]});
  return out;
}
/* tome d'une de vos séries déjà possédé (ou souhaité), même sous un autre titre ; true aussi quand le numéro est inconnu */
function ai458(it) {
  const s = serieOf348(it), S = s ? norm(s.s) : '', t = norm(it.t + ' ' + (it.st || '')), L = books.filter(b => b.series && (norm(b.series) === S || (norm(b.series).length >= 5 && (' ' + t + ' ').includes(' ' + norm(b.series) + ' '))));
  return !!L.length && (!s || !s.v || L.some(b => +b.volume === s.v));
}
async function remplir458(row) {
  const out = [], seen = new Set(), an = new Date().getFullYear(), push = it => { const n = norm(it.t); if (seen.has(n)) return; seen.add(n); out.push(it); };
  if (row.k === 'new') {
    const R = await Promise.all(row.au.map(o => gb341('inauthor:"' + o.a + '"', 20, 900, 0, 'newest')));
    for (const [i, o] of row.au.entries()) for (const it of R[i]) {
      if (+it.y < an - 1 || auteur458(it.a, o.a) !== true || ai458(it)) continue;
      const d = String(it.dt || it.y), av = d.length >= 7 && d > new Date().toISOString().slice(0, d.length);
      push({...it, au458: true, kd458: o.kd, g458: '', why: why458(o.b, o.a), nt: av ? 'À paraître' : 'Paru en ' + it.y}); }
    return out.sort((a, b) => String(b.dt || b.y).localeCompare(String(a.dt || a.y)));
  }
  const pg = page376(), nus = L => debuts458(L);
  if (row.k === 't1') { const q = 'intitle:"tome 1" ' + sujet378(SUJ458[row.kd]); let L = await gb341(q, 40, 900, pg * 20); if (pg && !L.length) L = await gb341(q, 40);
    for (const it of L) { const s = serieOf348(it); if (s && s.v === 1 && !ai458(it)) push({...it, why: 'Le début d’une série', nt: ''}); }
    return out; }
  const connus = books.filter(b => !b.wish).map(b => b.author).filter(Boolean).join(', '), C = gens458(connus), per = [];
  const R = await Promise.all(row.src.map(async o => { const L = await gb341(o.q, 40, 900, (pg + 1) * 20); return L.length ? L : gb341(o.q, 40); }));
  for (const [i, o] of row.src.entries()) { const L = R[i];
    per.push(nus(L.filter(it => { const A = gens458(it.a); return A.length && !A.some(p => C.some(q => seul458(p, q))); }).map(it => ({...it, g458: o.g, kd458: o.kd, nt: o.l, why: 'Un nouvel auteur, dans un genre que vous lisez : ' + o.l})).filter(it => ok458(row, it)))); }
  const vus = new Set(); for (let i = 0; i < 20; i++) for (const L of per) if (L[i]) { const a = cleAu458(L[i].a); if (vus.has(a)) continue; vus.add(a); push(L[i]); }   // un livre par auteur
  return out;
}

{ const s = document.createElement('style'); s.id = 'css458'; s.textContent = '.nt458{font-style:normal;font-size:.8125rem;color:var(--gold2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.cv341>.cover{width:100%;height:100%;object-fit:cover;border-radius:0;box-shadow:none}'; document.head.appendChild(s); }
