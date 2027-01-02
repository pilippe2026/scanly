/* =====================================================================
   LibraID V4.76 – LE TITRE OU L'ISBN : LA FAÇON D'AJOUTER DÉCIDE
   Constat (utilisateur) : trop d'« ISBN partagé à vérifier » après une photo d'étagère (« Rivière noire » portait l'ISBN et la couverture
   d'« Exil »). Règle demandée : reconnu par la tranche = le titre fait foi ; ajouté par code-barres = l'ISBN fait foi.
   Avant : l'ISBN d'une fiche était cru sans condition ; une notice d'un autre livre apportait éditeur, résumé, prix et couverture, et
   LibraID demandait à l'utilisateur de trancher.
   Maintenant :
   - autorite476(b) : 'titre' (photo) ou 'isbn' (code-barres, ISBN tapé). b.par476 est posé par le geste ; sinon déduit de la fiche ;
   - un ISBN dont la notice porte un AUTRE titre propre est retiré avec ce qu'il avait apporté, puis cherché de nouveau par le titre
     (dès la recherche : bib84 ; et pour les livres déjà enregistrés : verifie476, en arrière-plan, les ISBN partagés d'abord) ;
   - l'alerte ne reste que si LibraID n'a pas pu trancher. Rien n'est retiré sans preuve : pas de réseau = pas de changement.
   Jamais touchés : couverture choisie à la main, ISBN scanné ou tapé.
   ===================================================================== */
'use strict';
const t476 = (s, ...a) => a.reduce((r, v, i) => r.split('{' + i + '}').join(v), T28(s));
const i476 = b => { const i = SCANLY_SOURCES.isbn13(b && b.isbn || ''); return i.length === 13 && SCANLY_SOURCES.validISBN(i) ? i : ''; };

/* ---------- Qui fait foi ? ---------- */
/* V4.80 : le regroupement automatique des anciens ajouts (migrateImports, legacy) donne aussi un importId à des livres scannés ou saisis : il ne prouve pas une photo */
const tranche476 = b => !!(b.quad || b.srcRef || b.spineImg && !isGen321(b) || b.importId && !imports.find(i => i.id === b.importId)?.legacy);
function autorite476(b) {
  if (!b || !i476(b)) return 'titre'; if (b.par476) return b.par476;
  const verifie = b.isbnVerified19 && SCANLY_SOURCES.isbn13(b.isbnVerified19) === i476(b);
  if (tranche476(b)) return verifie && b.isbnOld313 ? 'isbn' : 'titre';   // photo, sauf code-barres scanné ensuite dans la fiche
  if (verifie) return 'isbn';
  return b.isbn305 || b.bnf319 || b.prov84 && b.prov84.isbn ? 'titre' : 'isbn';   // ISBN trouvé par LibraID d'après le titre
}
/* l'utilisateur tape lui-même l'ISBN dans la fiche : c'est lui qui fait foi */
document.addEventListener('input', e => { if (e.isTrusted && e.target && e.target.id === 'eIsbn') e.target.dataset.main476 = '1'; }, true);

/* ce qui a été vérifié : cet ISBN POUR ce titre (titre corrigé = à revoir) */
const cle476 = b => i476(b) + '|' + norm(b.title || '') + '|' + (+b.volume || 0) + (court503(b) ? '|503' : '');   // V5.03 : les titres courts sont revus une fois

/* ---------- La notice décrit-elle ce livre ? 'bon', 'faux' (un autre titre propre, un autre tome), 'muet' ---------- */
function notice476(b, title, subtitle, authors) {
  const full = [title, subtitle].filter(Boolean).join(' '), A = propre470(b.title, b.series), R = propre470(full, b.series), v = +b.volume || 0;
  const cb = cyc503(b).n, cr = cycle470(full); if (cb && cr && cb !== cr) return 'faux';
  if (A.length && R.length) { if (differe470(A, R) || parties478(b, full)) return 'faux';
    if (homonyme503(b, authors)) return b.series || !memeTitre503(b.title, title) ? 'faux' : 'muet';
    if (A.length === 1 && R.length > 1 && !segment503(full, norm(b.title)) && !segment503(full, A[0])) return 'muet';   // V5.03 : un mot commun ne fait pas le même titre
    const last = norm(String(b.author || '').split(',')[0]).split(' ').pop(), au = String(authors || '').trim(); return last && last.length > 2 && au && !norm(au).includes(last) && sim(b.author, au) < .5 ? 'muet' : 'bon'; }
  if (!A.length && !R.length && v) { const T = tomes470(full); if (T.length) return T.includes(v) ? 'bon' : 'faux'; }
  return 'muet';
}
/* deux livres qui ne peuvent pas avoir le même ISBN */
const oppose476 = (a, b) => { if (!a.title || !b.title || a.unknown || b.unknown) return false; const A = propre470(a.title, a.series), B = propre470(b.title, b.series);
  return A.length && B.length && (differe470(A, B) || parties478(a, b.title, b.volume)) || !!(+a.volume && +b.volume && +a.volume !== +b.volume); };

/* ---------- Retirer un ISBN faux, avec ce qu'il avait apporté ---------- */
const auto476 = b => !b.coverManual && !b.coverPick87;
/* V5.02 : garde = true : couverture juste ; false : couverture d'un autre livre, prouvé ; absent : retirée seulement si son adresse est celle de l'ISBN faux ou si un autre livre la porte.
   Renvoie true si une couverture non prouvée reste en place (à remplacer si une meilleure est trouvée) */
function nettoie476(b, garde) {
  const u0 = urlCov476(b), doute = garde === undefined && hasImg360(b, 'cover') && !(u0 && (isbnUrl476(u0) === i476(b) || b.gb379 && gbId476(u0) === b.gb379)) && !sameCoverOthers308(b).length;
  const i = i476(b); b.isbnOld313 = b.isbn; b.isbn = ''; if (i) b.non476 = [...new Set([...(b.non476 || []), i])].slice(-6);
  const P = b.prov84 || {}; if (P.volume && !b.sur478) b.volume = null; if (P.series && !b.sur478) b.series = '';   // V4.78 : pas ce que l'utilisateur a confirmé
  if (/BnF|Google/i.test(b.priceSource || '')) { b.price = null; b.priceSource = null; }
  ['year', 'pages'].forEach(k => { b[k] = null; }); ['description', 'subtitle'].forEach(k => { b[k] = ''; });
  ['gb379', 'bib84', 'prov84', 'bnf319', 'isbn305', 'bnfRef', 'vu476', 'isbnVerified19', 'isbnSources19', 'par476'].forEach(k => { delete b[k]; });
  if (auto476(b) && !garde && !doute) { b.cover = null; ['coverUrl75', 'coverAlt347', 'cov476'].forEach(k => { delete b[k]; }); }
  if (b.backSrc89 || b.backUrl300) { b.backCover = null; delete b.backSrc89; delete b.backUrl300; } delete b.backCand300;
  return doute && auto476(b);
}
const refuse476 = (b, i) => !!(b && b.non476 && i && b.non476.includes(SCANLY_SOURCES.isbn13(i)));

/* ---------- Les notices d'un ISBN : BnF, Google Books, Open Library ; on s'arrête à la première qui confirme ---------- */
async function notices476(b, isbn) {
  let err = 0, ok = 0, faux = 0, vu = 0, gb = ''; const juge = (t, s, a, x) => { vu++; const r = sonore505(b, x) && 'faux' || serie502(b, x) || notice476(b, t, s, a); if (r === 'faux') faux++; return r === 'bon'; };
  try { if (localStorage.getItem('scanly_bnf_auto') !== '0' && (await SCANLY_SOURCES.lookup({isbn})).filter(r => SCANLY_SOURCES.exact({isbn}, r)).some(r => juge(r.title, r.subtitle, r.author, r))) return {etat: 'bon'}; ok++; } catch (e) { err++; }
  const sur = faux > 0, it = GB69.down ? null : (await gBooks('isbn:' + isbn, 3, {onError: () => { err++; }}))[0], v = it && it.volumeInfo; if (v) { gb = it.id; if (juge(v.title, v.subtitle, (v.authors || []).join(' '))) return {etat: 'bon', gb}; }
  try { const r = (await SCANLY_SOURCES.request(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`))['ISBN:' + isbn]; if (r && r.title && juge(r.title, r.subtitle, (r.authors || []).map(a => a.name).join(' '))) return {etat: 'bon', gb}; ok++; } catch (e) { err++; }
  return {etat: faux ? (sur || !err ? 'faux' : 'doute') : vu ? 'muet' : 'rien', err, ok, gb};   // 'doute' : contredit par une seule base, les autres en panne
}
/* la couverture : son adresse dit souvent de quel livre elle vient */
const urlCov476 = b => { const u = String(b.coverUrl75 || ckey(imgKey360(b, 'cover')) || ''); return /^https?:/.test(u) ? u : ''; };
const cleCov476 = b => { const u = ckey(urlCov476(b) || imgKey360(b, 'cover')); return (u.length > 400 ? 'img:' + u.length : u) + '|' + norm(b.title || '') + (court503(b) ? '|503' : ''); };
const gbId476 = u => { const m = /books\.google\.[^/]+\/books\/(?:content|publisher\/content)\b.*?[?&/]id=([\w-]{6,})/.exec(u) || /books\/(?:publisher\/)?content\/images\/frontcover\/([\w-]{6,})/.exec(u); return m ? m[1] : ''; };
const isbnUrl476 = u => { const m = /(?:^|[^\d])(97[89]\d{10}|\d{9}[\dX])(?![\d])/.exec(u); return m && SCANLY_SOURCES.validISBN(m[1]) ? SCANLY_SOURCES.isbn13(m[1]) : ''; };
async function couv476(b, fauxIsbn, fauxGb) {
  const u = urlCov476(b); if (!u) return 'muet'; if (b.cov478 && b.cov478 === ckey(u)) return 'bon';   // V4.78 : montrée, puis enregistrée par l'utilisateur
  const id = gbId476(u);
  if (id) { if (id === fauxGb) return 'faux'; if (GB69.down) return 'panne'; const key = gbKey69();
    try { const v = (await SCANLY_SOURCES.request('https://www.googleapis.com/books/v1/volumes/' + id, 'json', {extra: key ? '?key=' + encodeURIComponent(key.k) : ''})).volumeInfo || {}; return notice476(b, v.title, v.subtitle, (v.authors || []).join(' ')); } catch (e) { return 'panne'; } }
  const src = await source502(b, u); if (src) return src;
  const i = isbnUrl476(u); if (!i) return 'muet'; if (i === fauxIsbn) return 'faux'; if (i === i476(b)) return 'bon';
  const N = await notices476(b, i); return N.etat === 'faux' || N.etat === 'bon' ? N.etat : N.err ? 'panne' : 'muet';   // V4.77 : l'image d'un autre ISBN : de quel livre ?
}

/* ---------- Vérification en arrière-plan ---------- */
const V476 = {busy: false, prevu: false, timer: 0, n: 0, tot: 0, pris: new Set()};
const tient476 = i => books.filter(o => !o.wish && i476(o) === i);
const candidat476 = b => !b.wish && !b.lib338 && b.title && !b.unknown;
const isbnAVoir476 = b => !!(i476(b) && b.vu476 !== cle476(b) && autorite476(b) === 'titre' && (b.non476 || []).length < 5);
const partage476 = b => { const i = i476(b); return !!i && tient476(i).some(o => o !== b && oppose476(o, b)); };
/* V4.77 : « C'est bon » valide la fiche, pas une image fausse : seule une couverture choisie à la main est à l'abri */
const covAVoir476 = b => !!(hasImg360(b, 'cover') && auto476(b) && autorite476(b) === 'titre' && b.cov476 !== cleCov476(b) && (/catalogue\.bnf\.fr\/couverture/.test(urlCov476(b)) || gbId476(urlCov476(b)) || isbnUrl476(urlCov476(b)) || sameCoverOthers308(b).length));
function todo476() {
  const L = pasAutre461(books).filter(b => candidat476(b) && !V476.pris.has(b.id) && (isbnAVoir476(b) || partage476(b) && autorite476(b) === 'titre' || covAVoir476(b)));
  const par = new Map(); books.forEach(b => { const i = !b.wish && i476(b); if (i) par.set(i, (par.get(i) || 0) + 1); });
  const rang = new Map(L.map(b => [b, par.get(i476(b)) > 1 || sameCoverOthers308(b).length ? 0 : (conf84(b) ?? 1) < .75 ? 1 : 2])); return L.sort((a, b) => rang.get(a) - rang.get(b)).map(b => ({b, r: rang.get(b)}));
}
/* titre lu par l'IA et confirmé par une notice (titre propre et auteur) : la lecture n'est plus « incertaine » */
function sur476(b) {
  const c = conf84(b); if (c == null || c >= .75 || c < .5 || !b.author) return false; const lu = b.ai84 && b.ai84.lu;
  if (lu ? !read365({o: {titre: b.title, serie: b.series}, lu}) : c < .6) return false;
  if (!propre470(b.title, b.series).length) return false; b.scanConfidence = .8; return true;
}
async function corrige476(b, i, gb, valide) {
  const etat = auto476(b) && hasImg360(b, 'cover') ? await couv476(b, i, gb) : '', garde = etat === 'bon' || (etat === 'faux' ? false : valide || undefined), c0 = cleCov476(b);
  nettoie476(b, garde); try { await enrich(b); } catch (e) {}
  if (refuse476(b, b.isbn)) nettoie476(b, garde);
  if (!hasImg360(b, 'cover') && auto476(b)) { try { const u = await coverFor(b, null); if (u && !sibling365(b, u)) b.cover = u; } catch (e) {} if (refuse476(b, b.isbn)) b.isbn = ''; }
  else if (etat && etat !== 'bon' && etat !== 'faux') { try { const u = await coverFor(b, null); if (u && ckey(u) !== ckey(urlCov476(b)) && !sibling365(b, u) && await imgOk80(u)) { b.cover = u; delete b.coverUrl75; } } catch (e) {} }   // rien ne prouve qu'elle est fausse : remplacée seulement si la bonne est trouvée
  b.av476 = {at: Date.now(), i, c: cleCov476(b) !== c0 ? 1 : 0};
}
async function verifie476(b) {
  const valide = validated360(b), ouvert = () => NAV.cur === b.id && $('#drawer').classList.contains('on'); if (ouvert() && bookDirty) return 'attente';
  let change = false, fait = '';
  const i = i476(b);
  if (i && autorite476(b) === 'titre' && (b.vu476 !== cle476(b) || partage476(b))) {
    const N = await notices476(b, i), O = tient476(i).filter(o => o !== b && oppose476(o, b)); let faux = N.etat === 'faux', aucun = false;
    if (!faux && N.etat !== 'bon' && O.length) {   // la notice ne dit rien : un ISBN ne peut pas être celui de deux livres différents
      let autre = N.ok > 0 && O.some(o => autorite476(o) === 'isbn'), err = N.err || 0; if (!autre) for (const o of O) { const R = await notices476(o, i); err += R.err || 0; if (R.etat === 'bon') { autre = true; break; } }
      aucun = !autre && !err; faux = autre || aucun; }
    if (i476(b) !== i || ouvert() && bookDirty) return 'attente';   // fiche modifiée pendant la recherche
    if (!faux && N.err && (N.etat === 'rien' || N.etat === 'doute' || O.length && N.etat !== 'bon')) return 'panne';
    if (faux) {
      await corrige476(b, i, N.gb, valide); change = true; fait = 'isbn';
      if (aucun) for (const o of O) if (autorite476(o) === 'titre' && i476(o) === i) { V476.pris.add(o.id); await corrige476(o, i, '', validated360(o)); await save84(o); }   // un ISBN inconnu des bases, porté par deux titres : à aucun des deux
      books.forEach(x => { if (!i476(x) && x.series && norm(x.series) === norm(b.series)) setFail319(x.id, 0); });   // l'ISBN rendu est peut-être le leur
    } else { b.vu476 = cle476(b); change = true; if (N.etat === 'bon') sur476(b); }
  }
  if (!fait && covAVoir476(b)) {
    let r = await couv476(b, '', ''); const commune = sameCoverOthers308(b).length > 0;
    if (r === 'faux' || commune && (r === 'muet' || r === 'panne')) { let u = null, err = false; const k0 = cleCov476(b); try { u = await coverFor(b, null); } catch (e) { err = true; }
      if (cleCov476(b) !== k0 || ouvert() && bookDirty) return 'attente';
      const neuf = u && ckey(u) !== ckey(urlCov476(b) || imgKey360(b, 'cover')) && !sibling365(b, u) && await imgOk80(u);
      if (neuf || r === 'faux' && !err && navigator.onLine !== false) { b.cover = neuf ? u : null; delete b.coverUrl75; b.av476 = {at: Date.now(), i: '', c: 1}; fait = 'cover'; } }
    if (r !== 'panne' || fait) { b.cov476 = cleCov476(b); change = true; }
  }
  if (change && books.includes(b)) { if (valide) { reviewCache18.delete(b.id); b.reviewValidated = fp52(b, true); } await save84(b); if (fait && ouvert() && !bookDirty) openBook(b.id, false, true); }
  return fait || 'ok';
}
/* V4.77 : une fiche ouverte passe d'abord (sauf correction demandée dans Paramètres) */
const repos476 = () => (C477.on || !$('#drawer').classList.contains('on')) && document.visibilityState !== 'hidden' && navigator.onLine !== false && !BG.running && !AUTO84.running && !RP470.busy;
async function run476() {
  if (V476.busy || typeof books === 'undefined' || !DB.db || EXEMPLE444.on) { V476.prevu = V476.busy; return; }
  V476.busy = true; let corr = 0;
  try { await pret461(); const L = todo476(); V476.n = 0; V476.tot = L.length; peint476(); let panne = 0;
    const un = async b => { V476.pris.add(b.id); if (books.includes(b)) { let r = ''; try { r = await verifie476(b); } catch (e) { console.warn('LibraID V4.76', e); }
        if (r === 'panne' || r === 'attente') { if (r === 'panne') panne++;  V476.pris.delete(b.id); } else { panne = 0; if (r === 'isbn' || r === 'cover') corr++; } } V476.n++; peint476(); };
    const attend = async () => { while (!repos476()) { await sleep(1500); if (document.visibilityState === 'hidden' || navigator.onLine === false) return false; } return panne < 8; };
    /* un par un : deux livres au même ISBN ne doivent pas être jugés en même temps */
    for (const {b, r} of L) { if (!await attend()) break; await un(b); if (r && !navigator.webdriver) await sleep(r > 1 ? 500 : 150); }
  } finally { V476.busy = V476.prevu = false; C494.schedule(4000); }
  if (corr) { try { renderAll(); } catch (e) {} ISBN319.schedule(5000); noter461(); } else reviewCache18 = new Map();
  { const z = $('#ver476'); if (z && z.offsetParent && document.activeElement?.id !== 'reviewSearch') renderReviewQueue18(); }
  return corr;
}
V476.run = run476;
V476.schedule = (ms = 9000) => { if (V476.busy) return; clearTimeout(V476.timer); if (navigator.webdriver) return; V476.prevu = true; V476.timer = setTimeout(() => IA.inBg(run476), ms); };
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) V476.schedule(9000); else setTimeout(boot, 3000); }; setTimeout(boot, 2500); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') V476.schedule(12000); });
window.addEventListener('online', () => V476.schedule(5000));
/* tant que LibraID peut encore trancher, il ne demande rien */
const encours476 = (...L) => (V476.busy || V476.prevu) && navigator.onLine !== false && L.some(b => candidat476(b) && autorite476(b) === 'titre' && !V476.pris.has(b.id));

/* ---------- « À vérifier » : où en est LibraID, et ce qui a été corrigé ---------- */
const corriges476 = () => books.filter(b => b.av476 && Date.now() - b.av476.at < 14 * 864e5).sort((a, b) => b.av476.at - a.av476.at);
const ligne476 = () => V476.busy && V476.tot ? t476('LibraID vérifie seul les ISBN et les couvertures : {0} / {1}', V476.n, V476.tot) : C494.busy && C494.tot ? t476('LibraID cherche seul les couvertures manquantes : {0} / {1}', C494.n, C494.tot) : '';
function peint476() { const e = $('#ver476 [role=status]'); if (e) { e.textContent = ligne476(); e.hidden = !e.textContent; } }
function etat476() {
  const L = corriges476(), l = ligne476();
  return `<div id="ver476"><p class="hint" role="status" ${l ? '' : 'hidden'}>${esc(l)}</p>${L.length ? `<details><summary>${esc(t476('Livres corrigés par LibraID : {0}', L.length))}</summary><p class="hint">${esc(t476('L’ISBN ou la couverture était celui d’un autre livre. Touchez un titre pour ouvrir sa fiche.'))}</p><div class="btns">${L.slice(0, 60).map(b => `<button type="button" class="btn s sm" data-av476="${esc(b.id)}" data-no-i18n>${esc(dispTitle(b))}</button>`).join('')}</div></details>` : ''}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-av476]'); if (b) openBook(b.dataset.av476); });
{ const s = document.createElement('style'); s.id = 'css476'; s.textContent = '#ver476 summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-size:.9375rem}#ver476 summary::before{content:"▸";margin-right:8px}#ver476 details[open] summary::before{content:"▾"}#ver476 .btns{flex-wrap:wrap}#ver476 .btn{min-height:44px;max-width:100%;white-space:normal;text-align:left}'; document.head.appendChild(s); }

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k476: true, v: ['4.76'], t: 'Le titre ou l’ISBN : qui décide ?', s: 'Selon la façon d’ajouter le livre',
  kw: 'isbn partage verifier titre tranche code-barres faux couverture autre livre corriger automatique', steps: [
    {x: 'Livre reconnu sur une photo de tranche : le titre lu fait foi. Si un ISBN appartient à un autre titre, LibraID le retire et cherche le bon.'},
    {x: 'Livre ajouté par son code-barres, ou ISBN tapé par vous : c’est l’ISBN qui fait foi. LibraID ne le remplace pas.'},
    {x: 'Les livres déjà enregistrés sont vérifiés en arrière-plan. « À vérifier » ne garde que les vrais doutes, et « Livres corrigés par LibraID » montre ce qui a changé. Une couverture choisie par vous n’est jamais remplacée.', prep: () => view51('review'), sel: ['#ver476', '#v-review']}]});
