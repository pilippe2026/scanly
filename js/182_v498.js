/* =====================================================================
   LibraID V4.98 – LES DOUBLONS SONT VRAIMENT LISTÉS
   Constat (utilisateur) : « Reconnaître le sens de la vie » deux fois dans le Catalogue, absent de « À vérifier » › « Doublons ».
   Causes, mesurées sur 20 sortes de doublons (5 listées avant) :
   1. l'auteur devait être écrit presque pareil : « Kalou Rinpotché » et « Kalou Rinpoché » étaient deux personnes ;
   2. le titre devait être identique : sous-titre, article, « œ », nombre en lettres ou lettre mal lue suffisaient à le cacher ;
   3. un numéro de collection (« Classiques & Cie Collège » 25) comptait comme un tome ;
   4. « À vérifier » n'utilisait pas la règle de la V4.80 (celle des ajouts) ;
   5. « C'est bon » sur une fiche cachait aussi ses doublons, sans le dire et pour toujours.
   Maintenant : doublon498 = règle des ajouts (meme480, certaine) + ressemblance (titre proche ET même auteur), pour la liste seulement : rien n'est
   fusionné ni supprimé seul. Une alerte de doublon ne disparaît que par un choix sur CES fiches (garder, fusionner, garder les 2).
   Limite : un livre et sa traduction sous un autre titre ne sont pas rapprochés.
   ===================================================================== */
'use strict';
/* ---------- Écritures d'un même mot ---------- */
/* son approché : transcriptions (Dostoïevski, Dostoyevsky ; Rinpoché, Rinpotché), lettres doublées */
const SON498 = new Map();
function son498(w) {
  let r = SON498.get(w); if (r !== undefined) return r;
  r = w.replace(/(?:tsch|tch|sch|sh|ch)/g, 'c').replace(/ph/g, 'f').replace(/[yj]/g, 'i').replace(/w/g, 'v').replace(/ou/g, 'u').replace(/ck|q|k/g, 'c').replace(/h/g, '').replace(/(.)\1+/g, '$1');
  if (SON498.size > 2e4) SON498.clear(); SON498.set(w, r); return r;
}
const mot498 = (a, b) => a === b || Math.min(a.length, b.length) >= 4 && (near371(a, b) || son498(a) === son498(b));

/* ---------- Titre ramené à l'essentiel ---------- */
const ART498 = /^(?:le|la|les|l|un|une|des|the|an|el|los|las|der|die|das) (?=.)/;
const NB498 = {deux: '2', trois: '3', quatre: '4', cinq: '5', six: '6', sept: '7', huit: '8', neuf: '9', dix: '10', onze: '11', douze: '12', treize: '13', quinze: '15', vingt: '20', trente: '30', quarante: '40', cinquante: '50', cent: '100', mille: '1000'};
const plat498 = s => tN83(String(s || '').replace(/(\d)[ \u00a0\u202f.](?=\d{3}\b)/g, '$1')).replace(/\b(?:tomes?|t|vol|volumes?|n)\s?0*\d{1,4}\b/g, ' ')
  .replace(/\bquatre vingts?\b/g, '80').replace(/\bvingt mille\b/g, '20000').replace(/[a-z]+/g, w => Object.hasOwn(NB498, w) ? NB498[w] : w).replace(/\s+/g, ' ').trim().replace(ART498, '');
const INFO498 = new Map();
/* plein = tout le titre, tete = avant le sous-titre, tome = vrai numéro de tome, coll = la « série » est une collection d'éditeur */
function info498(b) {
  const k = [b.title, b.subtitle, b.series, b.volume].join('\u0001'); let r = INFO498.get(k); if (r) return r;
  const serie = plat498(b.series); let brut = String(b.title || '').replace(/\s*[([](?:poche|broch[ée]+?|[ée]dition [^)\]]*|nouvelle [ée]dition|grand format|illustr[ée]+|roman)[)\]]\s*$/i, '');
  const bouts = brut.split(/\s*:\s+|\s+[–—-]\s+|\s*\.\s+(?=\p{Lu}\p{L}{3})/u).filter(x => plat498(x));
  if (bouts.length > 1 && serie && plat498(bouts[0]) === serie) bouts.shift();   // « Okko – Le cycle de la terre »
  const plein = plat498(bouts.join(' ')), tete = plat498(bouts[0]), sous = plat498([...bouts.slice(1), b.subtitle].filter(Boolean).join(' '));
  const T = tomes470(b.title), v = +b.volume || (T.length === 1 ? T[0] : 0), n = norm(b.series);
  const coll = !!n && (COLL489.has(n) || DEBUT489.some(x => n === x || n.startsWith(x + ' ')) || DEBUT489.some(x => x === n.replace(/ cie\b/, ' et cie')) || n.startsWith('classiques cie') || v > 999);
  r = {plein, tete, sous, serie, coll, tome: coll ? 0 : v, muet: !tete || tete === serie, mots: plein.split(' ')};
  if (INFO498.size > 2e4) INFO498.clear(); INFO498.set(k, r); return r;
}
/* un seul mot long diffère d'une lettre ; nombres, parties et mots courts doivent être les mêmes */
function lettre498(A, B) {
  if (A.length !== B.length) return false; let n = 0;
  for (let i = 0; i < A.length; i++) { const a = A[i], b = B[i]; if (a === b) continue; if (++n > 1 || /\d/.test(a + b) || Math.min(a.length, b.length) < 6 || !mot498(a, b)) return false; }
  return n === 1;
}

/* « Fiodor Dostoïevski » et « Fedor Dostoyevsky » : même nom de famille, prénom qui commence et finit pareil. Pour la liste seulement, pas pour les ajouts */
const auteurs498 = (a, b) => auteurs480(a, b) || proches498(a + '\u0001' + b, a, b), proches498 = garde480((k, a, b) => gens480(a).some(p => gens480(b).some(q => p.length > 1 && p.length === q.length && p.every(w => q.some(x => mot498(w, x) || w[0] === x[0] && w.at(-1) === x.at(-1) && Math.abs(w.length - x.length) < 2)) && p.some(w => w.length > 4 && q.some(x => mot498(w, x))))));
const serieEnTitre498 = (A, B) => !A.serie && !!A.sous && A.tete === B.serie && A.sous === B.plein;   // « Okko – Le cycle de la terre » et le tome 3 d'« Okko »

/* ---------- La règle ---------- */
/* '' = deux livres ; 'sur' = règle des ajouts ; 'auteur', 'titre', 'sous', 'collection' = à montrer à l'utilisateur */
function doublon498(a, b) {
  if (a.wish || b.wish || a.lib338 || b.lib338) return '';
  if (oppose476(a, b) && isbnKey52(a) && isbnKey52(a) === isbnKey52(b)) return '';   // même ISBN, deux titres : question « ISBN partagé », pas un doublon
  if (meme480(a, b)) return 'sur';
  if (!a.title || !b.title || a.unknown || b.unknown) return '';
  const A = info498(a), B = info498(b); if (!A.plein || !B.plein || forme480(a).cyc !== forme480(b).cyc) return '';
  const auteurs = a.author && b.author && auteurs498(a.author, b.author); if (!auteurs) return '';
  if (A.tome && B.tome && A.tome !== B.tome || parties478(a, b.title, B.tome) || parties478(b, a.title, A.tome)) return '';
  if (serieEnTitre498(A, B) || serieEnTitre498(B, A)) return 'titre';
  const pareil = A.plein === B.plein;
  if (A.muet || B.muet) return A.tome && A.tome === B.tome && (A.serie || A.tete) === (B.serie || B.tete) ? 'titre' : '';   // le titre ne dit que la série : il faut le même tome
  if (!!A.tome !== !!B.tome && !A.coll && !B.coll && !pareil) return '';
  if (pareil) return A.coll || B.coll ? 'collection' : 'titre';
  if (lettre498(A.mots, B.mots)) return 'titre';
  if (A.tete !== B.tete && A.plein !== B.tete && B.plein !== A.tete) return '';
  const entier = I => [I.tete, I.sous].filter(Boolean).join(' ');
  if (entier(A) === entier(B)) return 'sous';
  return !A.sous !== !B.sous ? 'sous' : '';
}

/* ---------- Index : seules les fiches qui partagent une clé sont comparées ---------- */
const CLES498 = new Map();
function cles498(b) {
  const c = [b.title, b.subtitle, b.series, b.volume, b.isbn].join('\u0001'); let r = CLES498.get(c); if (r) return r;
  const I = info498(b), K = cles480(b); K.push(serKey52(b));
  if (b.title) { if (I.plein) K.push('p:' + I.plein); if (I.tete) K.push('h:' + I.tete); if (I.sous && !I.serie) K.push('p:' + I.sous); if (I.tome) for (const s of [I.serie, I.tete]) if (s) K.push('v:' + s + '|' + I.tome);
    if (I.mots.length > 1 || I.plein.length > 5) { const n = I.mots.length; I.mots.forEach((w, i) => { if (w.length >= 6) K.push('l:' + n + '|' + i + '|' + I.mots.filter((_, j) => j !== i).join(' ') + '|' + (n < 2 ? w.slice(0, 3) : '')); }); } }
  r = [...new Set(K.filter(Boolean))]; if (CLES498.size > 2e4) CLES498.clear(); CLES498.set(c, r); return r;
}
/* « Percy » à côté de « Percy : Le Voleur de foudre » ET « Percy : La Mer des monstres » : c'est le nom d'une série, pas un doublon */
function nomCommun498(b, idx) {
  const S = new Set(); for (const o of idx.get('h:' + info498(b).tete) || []) { const s = info498(o).sous; if (s && auteurs498(o.author, b.author)) S.add(s); } return S.size > 1;
}
/* d'un affichage à l'autre presque rien ne change : la réponse pour deux contenus déjà comparés est gardée (ISBN communs à part : d'autres champs y comptent) */
const NUM498 = new Map(), REP498 = new Map();
function num498(b) { const k = [b.title, b.subtitle, b.series, b.volume, b.author, b.isbn, b.unknown ? 1 : ''].join('\u0001'); let n = NUM498.get(k); if (!n) NUM498.set(k, n = NUM498.size + 1); return n; }
function garde498(a, b) {
  const x = RV52.num.get(a), y = RV52.num.get(b); if (!x || !y || a.isbn && b.isbn && isbnKey52(a) === isbnKey52(b)) return doublon498(a, b);
  const k = x < y ? x * 2 ** 26 + y : y * 2 ** 26 + x; let r = REP498.get(k); if (r === undefined) { r = doublon498(a, b); if (REP498.size > 2e5) REP498.clear(); REP498.set(k, r); } return r;
}
/* accepter ensemble ces fiches : ce sont plusieurs exemplaires, l'alerte disparaît pour elles seulement */
const accepte498 = (b, L) => { if (L.length) b.dupOK72 = [...new Set([...(Array.isArray(b.dupOK72) ? b.dupOK72 : []), ...L.map(o => o.id)])]; };
const POURQUOI498 = {auteur: 'Même titre, auteur écrit autrement', titre: 'Titre presque identique, même auteur', sous: 'Même titre et même auteur, sous-titre différent ou absent', collection: 'Même titre et même auteur, collections différentes'};
function pourquoi498(a, b) {
  const r = doublon498(a, b); if (r === 'sur' && a.author && b.author && a.title && plat498(a.title) === plat498(b.title) && !(a.series && a.volume) && tN83(a.author) !== tN83(b.author)) return T28(POURQUOI498.auteur);
  return POURQUOI498[r] ? T28(POURQUOI498[r]) : '';
}

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k498: true, v: ['4.98'], t: 'Ce que LibraID compte comme doublon', s: 'Même livre écrit autrement, et ce qui n’est pas comparé',
  kw: 'doublon double deux fois meme livre auteur ecrit autrement sous-titre collection liste absent verifier', steps: [
    {x: 'Deux fiches sont proposées comme doublon même si l’auteur est écrit autrement, si le sous-titre manque, si une lettre a été mal lue ou si le numéro d’une collection a été pris pour un tome.', prep: async () => { await view51('review'); REVIEW18.filter = 'duplicate'; renderReviewQueue18(); }, sel: ['#v-review .dup72', '#v-review [data-f72="duplicate"]', '#v-review']},
    {x: 'LibraID ne fusionne rien seul. L’alerte reste jusqu’à votre choix : garder une fiche, fusionner, ou garder les deux exemplaires.'},
    {x: 'Un livre et sa traduction sous un autre titre ne sont pas rapprochés.'}]});
