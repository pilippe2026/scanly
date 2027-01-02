/* =====================================================================
   LibraID V5.00 – LE TITRE CHERCHÉ EST CELUI DU LIVRE
   Constat (utilisateur, « Livre cinq La Nuit-la-plus-claire », Les Royaumes de Feu) : couverture introuvable. Vérifié sur les vraies bases :
   1. « Livre cinq » partait avec le titre : la BnF, qui exige tous les mots, répondait 0 notice ; sans ces mots, elle donne le bon ISBN.
      cherche500(b) est le titre envoyé à TOUTES les bases ; la fiche, elle, ne change pas ;
   2. une notice au titre exact était refusée si elle ne portait pas de numéro, dès que la fiche avait un tome : volOk500 ;
   3. le roman et sa bande dessinée portent le même titre, le même auteur et le même tome, et la BnF cite la BD d'abord : genre500.
   RÈGLE : toute nouvelle recherche par titre passe par cherche500(b), jamais par b.title.
   ===================================================================== */
'use strict';
/* titre envoyé aux bases : « Livre cinq X » et « Série, tome 5 : X » deviennent X. Si rien ne suit le numéro, ou seulement le nom de la série, le titre reste entier */
function cherche500(b) {
  const t = String(b.title || ''), c = chiffres500(t), m = /(^|[^0-9a-zà-ÿ])(?:tome|livre|volume|vol\.?|t\.?)\s*0*(\d{1,3})(?![0-9a-zà-ÿ])/i.exec(c);
  if (!m || ART500.test(c.slice(0, m.index) + m[1])) return t;
  const r = c.slice(m.index + m[0].length).replace(/^[\s,;:.)\]\-–—]+/, '').trim(), n = norm(r);
  if (!propre470(r, b.series).length || typeof books !== 'undefined' && books.some(x => x.series && norm(x.series) === n)) return t;
  return r;
}
/* la notice convient-elle au tome de la fiche ? Sans numéro, il faut le titre propre exact et l'auteur ; tome : numéro donné à part par la notice */
function volOk500(b, title, subtitle, auteurs, tome) {
  const full = (title || '') + ' ' + (subtitle || ''), v = +b.volume || 0;
  if (!v) { const T = tomes470(b.title); return !(T.length && tome && !T.includes(+tome)); }
  if (volMatch(full, v) || +tome === v) return true;
  if (tome || tomes470(full).length || !b.author || !auteurs) return false;
  const A = propre470(b.title, b.series), R = propre470(full, b.series), dans = (X, Y) => X.every(w => Y.some(y => near371(w, y)));
  const nom = norm(b.author.split(',')[0]).split(' ').pop();
  return A.length > 0 && dans(A, R) && dans(R, A) && norm(auteurs).includes(nom);
}
const estBd500 = b => /^(BD|Manga|Comics)$/.test(b.type || '');
/* même titre en roman et en bande dessinée (r.bd, donné par la BnF) : celui du type de la fiche ; type inconnu : aucun, plutôt que le mauvais */
function genre500(b, L) {
  if (!L.some(r => r.bd === true) || !L.some(r => r.bd === false)) return L;
  const su = b.type && b.type !== 'Autre', non = L.filter(r => r.bd !== undefined && (!su || r.bd !== estBd500(b))), I = new Set(non.flatMap(r => r.isbns || []));
  return L.filter(r => !non.includes(r) && !(r.isbns || []).some(i => I.has(i)));
}
/* une fois : les livres dont la recherche change n'attendent pas la fin du délai d'un ancien échec */
function relance500() {
  if (localStorage.getItem('scanly_relance500')) return 0; localStorage.setItem('scanly_relance500', '1');
  const L = books.filter(b => b.title && (cherche500(b) !== b.title || b.series && +b.volume)).map(b => b.id); let n = 0;
  for (const k of [C494.FAIL, ISBN319.FAIL]) { const f = lire461(k, {}); let c = 0; for (const id of L) if (f[id]) { delete f[id]; c++; } if (c) ecrire461(k, f); n += c; }
  return n;
}
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) { if (!EXEMPLE444.on) relance500(); } else setTimeout(boot, 3000); }; if (!navigator.webdriver) setTimeout(boot, 2500); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k500: true, v: ['5.00'], t: 'Tomes et couvertures', s: 'Comment LibraID cherche le bon tome',
  kw: 'tome livre cinq numero lettres couverture introuvable serie roman bande dessinee bd isbn', steps: [
    {x: '« Livre cinq » ou « Tome 5 » au début d’un titre n’est plus cherché comme un mot du titre : LibraID cherche le titre du tome et garde votre fiche telle quelle.'},
    {x: 'Un roman et sa bande dessinée ont parfois le même titre et le même tome. LibraID suit le type de la fiche : vérifiez-le si la couverture est celle de l’autre.', prep: () => fiche51('#eType'), sel: ['#eType', '#dBody']}]});
