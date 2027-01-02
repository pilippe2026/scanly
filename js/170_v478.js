/* =====================================================================
   LibraID V4.78 – CE QUE VOUS ENREGISTREZ RESTE ENREGISTRÉ
   Constat (utilisateur) : après « Identifier avec l'IA » puis Enregistrer, la couverture montrée n'apparaît pas (Marlysa 8), et une
   fiche corrigée (Okko 7 / 8) reprend les informations de l'autre tome. Analyse du parcours identifier → proposer → enregistrer →
   afficher et de tout ce qui écrit dans une fiche. Cause commune : rien ne distinguait ce que l'utilisateur venait de confirmer d'une
   supposition ; chaque recherche tardive ou de fond pouvait le refuser ou le réécrire :
   1. une couverture montrée était refusée en silence si un autre tome portait la même image ;
   2. « (1) » et « (2) », « I » et « II » comptaient comme le même titre : ISBN et couverture de l'autre partie acceptés ;
   3. « Corriger les couvertures » établissait sa liste au départ, et réécrivait un livre identifié et enregistré pendant qu'il tournait ;
   4. retirer un ISBN faux effaçait aussi le tome, repris ensuite sur la notice de l'autre.
   Règle : b.sur478 = titre, auteur, série et tome confirmés par l'utilisateur. Toute écriture automatique passe par DB.putMany, qui les rétablit
   (fidele478). Seul l'utilisateur les change : ce qu'il enregistre (saveBook) devient la nouvelle référence.
   ===================================================================== */
'use strict';
const ID478 = ['title', 'author', 'series', 'volume'];
/* tout ce qui parlait de l'ancien livre : effacé quand la fiche devient celle d'un autre (« Séparer ») */
const REPERES478 = ['cycle', 'cycVu503', 'cov494', 'sans494', 'sur478', 'cov478', 'subtitle', 'backCover', 'backCoverOriginal', 'backSrc89', 'backUrl300', 'backCand300', 'coverUrl75', 'coverAlt347', 'coverSrc86', 'coverPick87', 'ai84', 'bib84', 'prov84', 'bnf319', 'bnfRef', 'par476', 'non476', 'vu476', 'cov476', 'av476', 'lu477', 'web477', 'isbnVu434', 'prevScan84', 'reviewValidated', 'scanConfidence'];
const cle478 = b => ID478.map(k => String(b[k] ?? '').trim()).join('|');
function sur478(b) { b.sur478 = Object.fromEntries(ID478.map(k => [k, b[k] ?? ''])); if (conf84(b) != null) b.scanConfidence = Math.max(conf84(b), .9); }
/* écriture automatique : un champ vide peut être complété, un champ confirmé ne change pas */
function fidele478(b) { const s = b.sur478; if (s) for (const k of ID478) if (s[k] !== '' && s[k] != null && String(b[k] ?? '') !== String(s[k])) b[k] = s[k]; }
/* fusion entre appareils : une correction faite sur l'autre appareil devient la référence */
function accorde478(b) { if (b.sur478) b.sur478 = Object.fromEntries(ID478.map(k => [k, b[k] ?? ''])); }
/* la fiche préparée garde le tome lu sur la tranche, pas celui d'une notice */
function garde478(t, o) { const v = parseInt(o.tome) || null; if (v && +t.volume !== v) t.volume = v; if (o.titre) t.title = String(o.titre).trim(); }
/* lecture automatique : ce tome est déjà celui d'un livre confirmé */
const pris478 = (b, o) => books.some(x => x !== b && x.id !== b.id && x.sur478 && !x.wish && sameEdition18(x, {id: b.id, title: String(o.titre || ''), author: o.auteur || '', series: o.serie || '', volume: parseInt(o.tome) || null}));
/* la couverture montrée à l'utilisateur est celle qu'il enregistre. Restent : la sienne (choisie, photographiée), et une couverture déjà juste */
async function montre478(b, u) {
  if (!u || !auto476(b) || badSet87(b).has(ckey(u))) return false;
  if (!hasImg360(b, 'cover')) return true;
  const a = urlCov476(b), commune = sameCoverOthers308(b).length > 0; if (a && ckey(a) === ckey(u) || !a && !commune) return false;
  return commune || await couv476(b, '', '') !== 'bon';
}
/* un autre tome portait cette image : elle est à celui que l'utilisateur vient de confirmer, l'autre est vérifié de nouveau */
async function rends478(b) {
  const k = ckey(imgKey360(b, 'cover')), L = books.filter(x => x.id !== b.id && x.series && frere470(x, b) && hasImg360(x, 'cover') && ckey(imgKey360(x, 'cover')) === k && auto476(x));
  for (const x of L) try { if (await couv476(x, '', '') === 'faux') { x.cover = null; delete x.coverUrl75; await IA.inBg(() => couverture477(x)); x.av476 = {at: Date.now(), i: '', c: 1}; await garde477(x); } } catch (e) { console.warn('LibraID V4.78', e); }
  if (L.length) renderAll();
}

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k478: true, v: ['4.78'], t: 'Une fiche enregistrée ne change plus toute seule', s: 'Titre, tome et couverture après « Identifier avec l’IA »',
  kw: 'enregistrer identifier ia couverture disparait tome change doublon partie confirme', steps: [
    {x: 'Après « Identifier avec l’IA », touchez Enregistrer : le titre, la série, le tome et la couverture affichés sont ceux de la fiche. Aucune recherche automatique ne les change ensuite.', prep: () => fiche51('#bSave'), sel: ['#bSave', '#drawer']},
    {x: 'Deux parties d’une même histoire, « (1) » et « (2) » ou « I » et « II », sont deux livres différents : chacun a son ISBN et sa couverture.'}]});
