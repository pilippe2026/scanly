/* =====================================================================
   LibraID V4.80 – « AI-JE DÉJÀ CE LIVRE ? » : UNE SEULE RÈGLE AVANT CHAQUE AJOUT
   Constat (bilan de la V4.77) : chaque façon d'ajouter un livre avait sa propre comparaison. L'import d'une liste comparait l'ISBN, ou le titre
   si l'ISBN manquait : un livre possédé avec ISBN n'était pas reconnu sur une ligne sans ISBN, et l'inverse. Le code-barres ne comparait que
   l'écriture de l'ISBN (10 et 13 chiffres = deux livres). La saisie à la main ne comparait rien.
   Maintenant deja480 répond pour tous : liste, code-barres, plusieurs codes, ISBN tapé, titre cherché ou saisi, photo d'étagère, zone rescannée.
   ===================================================================== */
'use strict';
const t480 = (s, ...a) => a.reduce((x, v, i) => x.replace('{' + i + '}', v), T28(s));
/* V4.98 : les mêmes textes sont comparés des milliers de fois */
const garde480 = (f, M = new Map()) => (k, ...a) => { let r = M.get(k); if (r === undefined) { r = f(k, ...a); if (M.size > 3e4) M.clear(); M.set(k, r); } return r; };
/* « René Goscinny, Albert Uderzo » et « Goscinny » : une même personne suffit */
const gens480 = garde480(s => lig498(s).split(/[,&;\/]|\s(?:et|and|avec)\s/i).map(p => (norm(p) || tN83(p)).split(' ').filter(w => w.length > 2 || /[^a-z0-9]/.test(w))).filter(p => p.length));
const paire480 = garde480((k, a, b) => memesGens480(a, b)), auteurs480 = (a, b) => a === b || paire480((a || '') + '\u0001' + (b || ''), a, b);
function memesGens480(a, b) { const A = gens480(a), B = gens480(b); return !A.length || !B.length || A.some(p => B.some(q => { const [c, l] = p.length <= q.length ? [p, q] : [q, p]; return c.every(w => l.some(x => mot498(w, x))); })); }   // V4.98 : « Rinpotché » = « Rinpoché »
/* titre sans son numéro de tome, et tome, même quand il n'est écrit que dans le titre */
const forme480 = o => formes480([o.title, o.series, o.volume].join('\u0001'), o), formes480 = garde480((k, o) => {
  const T = tomes470(o.title), v = +o.volume || (T.length === 1 ? T[0] : 0), nu = norm(lig498(o.title)).replace(/\b(?:tomes?|t|vol|volumes?|n)\s?0*\d{1,3}\b/g, ' ').replace(/\s+/g, ' ').trim(), s = norm(lig498(o.series));
  return {v, nu, s, F: [...new Set([s, nu])].filter(Boolean), cle: keyOf({title: o.title, volume: o.volume}), cyc: cycle470(o.series + ' ' + o.title)};
});
const cles480 = (o, f = forme480(o)) => [isbnKey52(o), o.title && 't:' + tN83(o.title), o.title && 't:' + f.nu, ...(f.v ? f.F.map(x => 'f:' + x + '|' + f.v) : [])].filter(Boolean);
function meme480(a, b) {
  if (sameEdition18(a, b)) return true;
  const ka = isbnKey52(a), kb = isbnKey52(b), nomme = a.title && b.title && !a.unknown && !b.unknown;
  if (ka && ka === kb && (!(nomme && oppose476(a, b)) || a.par476 === 'isbn' && autorite476(b) === 'isbn')) return true;   // code-barres : l'ISBN décide, sauf face à un livre lu sur sa tranche
  if (!nomme) return false;
  const A = forme480(a), B = forme480(b); if (A.cle === B.cle && keyOf(a) === keyOf(b) && !autre470(a, b)) return true;
  if (A.cyc !== B.cyc || !auteurs480(a.author, b.author)) return false;
  if (parties478({title: a.title, series: a.series, volume: A.v}, b.title, B.v)) return false;
  if (A.v && B.v) return A.v === B.v && !autre470(a, b) && (A.nu === B.nu || A.F.some(x => B.F.includes(x)));
  if (A.nu !== B.nu || !A.nu) return false;
  const v = A.v || B.v, s = A.v ? A.s : B.s; return !v || v === 1 || !!s && A.nu !== s;   // tome écrit d'un seul côté : « One Piece » seul n'est pas « One Piece 7 »
}
/* index de la bibliothèque (ou de la liste donnée) : une longue liste se compare sans attendre */
function index480(L) {
  const M = new Map(), I = {
    met(b) { cles480(b).forEach(k => { const l = M.get(k); l ? l.push(b) : M.set(k, [b]); }); },
    trouve(o) { const vu = new Set(); for (const k of cles480(o)) for (const b of M.get(k) || []) { if (b === o || b.id && b.id === o.id || vu.has(b)) continue; vu.add(b); if (meme480(o, b)) return b; } return null; }};
  L.forEach(b => I.met(b)); return I;
}
const possede480 = () => books.filter(b => !b.wish && !b.lib338);   // ni souhait, ni livre emprunté
const deja480 = o => o && (o.title || o.isbn) ? index480(possede480()).trouve(o) : null;
/* avant d'enregistrer un nouveau livre, quel que soit le chemin qui y mène */
async function accepte480(b) {
  if (b.wish || b.lib338) return true; const d = deja480(b); if (!d) return true;
  if (!await ask312(t480('Vous avez déjà ce livre : « {0} ». Ajouter un deuxième exemplaire ?', dispTitle(d)) + (d.caseId ? '\n' + t480('Il est ici : {0}.', locOf(d)) : ''), {ok: T28('Ajouter')})) return false;
  b.dupOK72 = [...new Set([...(b.dupOK72 || []), d.id])]; return true;   // choix de l'utilisateur : pas signalé comme doublon
}

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k480: true, v: ['4.80'], t: 'Éviter d’ajouter un livre en double', s: 'La même vérification pour toutes les façons d’ajouter',
  kw: 'doublon double deja present exemplaire import liste code-barres isbn photo', steps: [
    {x: 'Avant chaque ajout, LibraID cherche si vous avez déjà le livre : par l’ISBN, par le titre et l’auteur, ou par la série et le tome. Il le reconnaît même si l’ISBN manque d’un côté.'},
    {x: 'Dans une liste importée, les livres que vous avez déjà sont décochés. Vous pouvez les cocher pour ajouter un deuxième exemplaire.'},
    {x: 'Avec le code-barres, l’ISBN, la recherche ou la saisie à la main, LibraID indique où se trouve l’exemplaire déjà présent et demande confirmation avant d’en ajouter un autre.', prep: addSheet51, sel: ['#ad29Man', '#fabAdd']}]});
