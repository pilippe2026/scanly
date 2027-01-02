/* =====================================================================
   LibraID V4.79 – UNE SEULE LECTURE DES TRANCHES, UNE DURÉE CONNUE POUR CHAQUE DEMANDE À L'IA
   Constat (bilan de la V4.77) :
   1. « Séparer », l'ajout d'un livre oublié, le remplacement d'une tranche et la séparation d'un candidat gardaient l'ancienne lecture : ni texte
      lu, ni confiance, ni voisins, ni photo d'origine. Une lecture à 10 % était enregistrée comme sûre, et jamais relue ;
   2. la plupart des demandes à l'IA n'avaient pas de durée totale, et une réponse interrompue en route n'était jamais abandonnée.
   Maintenant :
   - lire479 : les livres sont d'abord mis à leur place, puis lus par identifyMany49 et jugés par judge49 / read84, comme partout.
     Sûre = appliquée ; douteuse = proposition gardée dans « À vérifier », puis relue seule en fond ; pas lue = file d'attente (run84) ;
   - la durée de chaque demande est dans js/01_ia.js (DUREE479).
   ===================================================================== */
'use strict';
const VITE479 = {relais: 8000, limite: 40000};   // l'utilisateur attend : 40 s au plus par demande de 4 tranches
const ATTENTE479 = 'L\'IA met trop de temps à répondre';   // même forme qu'une panne (PANNE454) : relu au prochain démarrage si l'application est fermée pendant la lecture
/* renvoie une Map id → lecture jugée ; ne lève jamais d'erreur */
async function lis479(L) {
  const R = new Map(), lots = [], t0 = Date.now(); let err = ''; if (!cfg.key) return R;
  L.forEach(b => PREP365.delete(b.id)); for (let i = 0; i < L.length; i += 4) lots.push(L.slice(i, i + 4));
  await pool(lots, 2, async l => { if (Date.now() - t0 > 30000 || err) return;   // le reste sera lu en fond
    try { (await identifyMany49(l, 'tranche', VITE479)).forEach((r, id) => R.set(id, r)); } catch (e) { err = String(e.message || e); } });
  if (err) toast(T28('Lecture IA') + ' : ' + T28(err), 5000);
  return R;
}
/* livres nouveaux, déjà à leur place dans « books » : enregistrés, lus, puis remplis */
async function lire479(L, garde) {
  if (!cfg.key) { await garde(); return new Map(); }
  L.forEach(b => { b.ai84 = {at: Date.now(), err: ATTENTE479}; }); await garde();
  const R = await lis479(L);
  L.forEach(b => { delete b.ai84; const r = R.get(b.id); if (r && b.unknown) read84(b, weak365(r) ? {...r, trust: false} : r); });
  return R;
}
/* la suite se fait en fond : doute relu seul, fiche et couverture des livres reconnus */
async function suite479(L, R, ia) {
  const reste = L.filter(b => !R.has(b.id) && cand84(b)); if (reste.length && cfg.key && autoOn84()) queue84(reste.map(b => b.id));   // pas lus à temps
  await IA.inBg(() => pool(L.filter(b => R.has(b.id)), 2, async b => {
    const r = R.get(b.id), la = () => books.includes(b) && !b.sur478;
    if (weak365(r) && la() && b.unknown) { const q = await better365(b, r, R.size); if (!la() || !b.unknown) return; read84(b, q); await save84(b); }
    if (b.ai84 && b.ai84.applied && la()) { await fill84(b, r); if (books.includes(b)) await save84(b); }
  }));
  const lus = L.filter(b => books.includes(b) && b.title && !b.unknown); if (L.length) renderAll();
  if (ia && lus.length) bgComplete(lus, false, true);
}
/* tranche remplacée : un titre différent n'est appliqué qu'avec l'accord de l'utilisateur. Renvoie la suite à lancer après l'enregistrement, ou null */
async function relit479(b) {
  const r = (await lis479([b])).get(b.id), o = r && r.o || {}; if (!r) return null;
  const v = parseInt(o.tome) || null, vide = b.unknown || !b.title;
  if (vide) { delete b.ai84; read84(b, weak365(r) ? {...r, trust: false} : r); return () => suite479([b], new Map([[b.id, r]]), false); }
  if (!o.titre) return null;
  const meme = !autre470(b, {title: o.titre, series: o.serie || ''}) && sim(b.title, o.titre) >= .8 && !(v && b.volume && v !== +b.volume);
  if (meme) { if (r.trust) read84(b, r); return null; }
  const dit = `« ${o.titre} »${v ? ' – ' + T28('tome') + ' ' + v : ''}${o.auteur ? ' (' + o.auteur + ')' : ''}`;
  if (weak365(r)) { toast(`${T28('Lecture incertaine')} : ${dit}. ${T28('Le titre du livre n’a pas changé.')}`, 6000); return null; }
  if (!await ask312(`${T28('L’IA lit sur ce cadre')} : ${dit}.\n${T28('Remplacer le titre actuel')} « ${b.title} » ?`)) return null;
  const serie = !!(o.serie && b.series && norm(o.serie) === norm(b.series));
  Object.assign(b, {title: String(o.titre).trim(), author: o.auteur || (serie ? b.author : ''), series: o.serie || '', cycle: avecCycle503(o, r.lu).cycle || '', volume: v, publisher: o.editeur || (serie ? b.publisher : ''), unknown: false, scanConfidence: r.conf});
  delete b.reviewValidated; delete b.ai84; sur478(b); return () => suites477([b]);   // ISBN et couverture de l'ancien titre revus
}
/* « Vérifier la nouvelle analyse » : morceaux d'un candidat, pas encore dans la bibliothèque */
async function candidats479(parts, anchor, result, context) {
  const r0 = parts[0], av = r0.beforeId && books.find(x => x.id === r0.beforeId), pos = av ? (av.position || 1) - .9 : 1e6,
    imp = context && !context.newPhoto && context.imp;   // photo nouvelle : pas encore enregistrée, le morceau est lu seul
  const L = parts.map((p, k) => newBook({caseId: anchor.caseId, row: r0.row || anchor.row || 1, position: pos + k * .01, type: anchor.type, spineImg: p.sp.crop, quad: p.quad, srcRef: imp ? {imp: imp.id, pi: context.pi || 0} : null, unknown: true}));
  const R = await lis479(L);
  L.forEach((b, k) => { const r = R.get(b.id), o = r && r.o || {}; if (!r) return; Object.assign(parts[k].d, {confiance: r.conf}, TYPES.includes(o.type) ? {type: o.type} : {});
    if (r.trust) Object.assign(parts[k], {title: String(o.titre).trim(), author: o.auteur || '', series: o.serie || '', volume: parseInt(o.tome) || null}); });
}

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k479: true, v: ['4.79'], t: 'Tranches séparées, ajoutées ou remplacées', s: 'La même lecture que « Identifier avec l’IA »',
  kw: 'separer ajouter livre oublie remplacer tranche lecture ia doute verifier attente duree import liste', steps: [
    {x: '« Séparer en plusieurs livres », l’ajout d’un livre oublié et le remplacement d’une tranche lisent maintenant les titres comme « Identifier avec l’IA » : sur la photo d’origine, avec l’aide des livres voisins.'},
    {x: 'Une lecture incertaine n’est plus enregistrée comme sûre : le livre est relu en arrière-plan et, si le doute reste, vous le trouvez dans « À vérifier » avec une proposition.', prep: () => view51('review'), sel: ['#v-review .rv72-chips', '#v-review']},
    {x: 'Chaque demande à l’IA a une durée maximale. Si l’IA ne répond pas à temps, LibraID vous le dit et garde ce qui est déjà lu.'}]});
