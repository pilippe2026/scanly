/* SCANIBOOK – 03_fiche.js : Fiche livre, reprise sur la photo d'origine, ajout d'un livre.
   Les fichiers js/ sont chargés dans l'ordre par index.html et partagent les mêmes variables globales. */
'use strict';
/* =====================================================================
   FICHE LIVRE (livre 3D, photo de la tranche, place d'origine)
   ===================================================================== */
let NAV = {list: null, src: ''}, bookDirty = false;
function navList() {if($('#v-review').classList.contains('on'))return reviewRows18().map(b=>b.id);if($('#v-wish').classList.contains('on'))return wishRows18().map(b=>b.id); // ordre de la vue d'où la fiche a été ouverte
  if ($('#v-cat').classList.contains('on') || $('#v-list').classList.contains('on')) return visible().map(b => b.id);
  const els = $$('#unit .book'); if (els.length) return els.map(el => ({id: el.dataset.id, r: +el.dataset.row, x: parseFloat(el.style.left)})).sort((a, b) => a.r - b.r || a.x - b.x).map(o => o.id);
  return sorted(books.slice()).map(b => b.id);
}
function renderNav(id) {
  const n = $('#dNav'); if (!n) return; const L = NAV.list || [], i = L.indexOf(id);
  if (i < 0) { n.innerHTML = ''; return; }
  n.innerHTML = `<button id="dPrev" title="Livre précédent (←)" ${i ? '' : 'disabled'}>‹</button><span>${i + 1} / ${L.length}</span><button id="dNext" title="Livre suivant (→)" ${i < L.length - 1 ? '' : 'disabled'}>›</button>`;
  $('#dPrev').onclick = () => goNav(-1); $('#dNext').onclick = () => goNav(1);
}
async function goNav(d) {
  const cur = NAV.cur, L = NAV.list || [], i = L.indexOf(cur), j = i + d; if (i < 0 || j < 0 || j >= L.length) return;
  if (bookDirty) { const r = await ask312('Vous avez modifié cette fiche. Enregistrer avant de passer au livre ' + (d > 0 ? 'suivant' : 'précédent') + ' ?\nOK = enregistrer · Annuler = abandonner les modifications');
    if (r && $('#bSave')) { NAV.after = L[j]; return $('#bSave').click(); } }
  openBook(L[j], false, true);
}
function openDrawer(title, html, foot = '') { $('#dTitle').textContent = title; $('#dBody').innerHTML = html; $('#dFoot').innerHTML = foot; $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); $('#dBody').scrollTop = 0; }
function closeDrawer() {if(drawerCleanup19){drawerCleanup19();drawerCleanup19=null;} $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); }
$('#dClose').onclick = closeDrawer; $('#scrim').onclick = closeDrawer;
function viewer3D(b) {
  const W = b.type === 'Manga' ? 116 : 130, H = Math.round(W * 1.5), D = Math.round(clamp(b.faceOut ? 26 : bookDims(b).w * .9, b.spineImg ? 20 : 14, 44)), col = colOf(b), tc = txtCol(col);
  const pages = 'repeating-linear-gradient(90deg,#f6efdf 0 1px,#e0d4bb 1px 2px)', pagesH = 'repeating-linear-gradient(180deg,#f6efdf 0 1px,#e0d4bb 1px 2px)';
  const f = (cls, w, h, tf, bg, inner = '') => `<i class="fc ${cls}" style="width:${w}px;height:${h}px;left:${(W - w) / 2}px;top:${(H - h) / 2}px;transform:${tf};background:${bg}">${inner}</i>`;
  const ry49 = b.spineImg && !b.cover && !b.faceOut ? 64 : 28;   // V2.50 : sans couverture, on montre d'abord la tranche photographiée
  return `<div class="b3v" id="b3v" data-ry="${ry49}" title="Faites tourner le livre à la souris" style="position:relative;--ry:${ry49}deg"><div class="b3v-shadow"></div><div class="bx in" style="width:${W}px;height:${H}px">
    ${f('front', W, H, `translateZ(${D / 2}px)`, `linear-gradient(135deg,${col},${shade(col, .62)})`, `<div class="ftx" style="color:${tc}">${esc(dispTitle(b))}<small>${esc(b.author || '')}</small></div>${b.cover ? `<img src="${esc(b.cover)}" alt="" data-oe="rm">` : ''}`)}
    ${f('back', W, H, `rotateY(180deg) translateZ(${D / 2}px)`, `linear-gradient(135deg,${shade(col, .8)},${shade(col, .6)})`, b.backCover ? `<img src="${esc(b.backCover)}" alt="" data-oe="rm">` : '')}
    ${f('spine', D, H, `rotateY(-90deg) translateZ(${W / 2}px)`, b.spineImg ? `url('${spineURL(b)}') center/100% 100%,${col}` : `linear-gradient(90deg,${shade(col, .7)},${shade(col, 1.08)} 50%,${shade(col, .72)})`, b.spineImg ? '' : `<div class="stx" style="color:${tc}">${esc(b.series && b.volume ? b.series + ' ' + b.volume : dispTitle(b))}</div>`)}
    ${f('pages', D, H - 6, `rotateY(90deg) translateZ(${W / 2 - 3}px)`, pages)}
    ${f('top', W - 6, D, `rotateX(90deg) translateZ(${H / 2 - 3}px)`, pagesH)}
    ${f('bottom', W - 6, D, `rotateX(-90deg) translateZ(${H / 2 - 3}px)`, pagesH)}
  </div></div>`;
}
let viewerCleanup = null;
function initViewer() {
  if (viewerCleanup) viewerCleanup();
  const v = $('#b3v'); if (!v) return; const bx = v.querySelector('.bx'), ry0 = +v.dataset.ry || 28; let ry = ry0, rx = 4, dn = null;
  const setT = () => bx.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  bx.addEventListener('animationend', () => { bx.classList.remove('in'); setT(); bx.style.transition = 'transform .5s ease-out'; });
  const down = e => { dn = {x: e.clientX, y: e.clientY, ry, rx}; bx.classList.remove('in'); bx.style.transition = 'none'; v.style.cursor = 'grabbing'; e.preventDefault(); };
  const mv = e => { if (!dn) return; ry = dn.ry + (e.clientX - dn.x) * .6; rx = clamp(dn.rx - (e.clientY - dn.y) * .4, -40, 40); setT(); };
  const up = () => { if (!dn) return; dn = null; v.style.cursor = ''; bx.style.transition = 'transform .5s ease-out'; };
  v.addEventListener('mousedown', down); window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  window.flipViewer22 = () => { bx.classList.remove('in'); bx.style.transition = 'transform .7s ease-in-out'; ry = Math.cos(ry * Math.PI / 180) > 0 ? 180 - 28 : ry0; rx = 4; setT(); return Math.cos(ry * Math.PI / 180) < 0; };
  viewerCleanup = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); window.flipViewer22 = null; viewerCleanup = null; };
}
const origDiff = b => b.orig && (b.orig.caseId !== (b.caseId || null) || b.orig.row !== (b.row || 1) || b.orig.position !== b.position);
/* V3.26 : étoiles vides en contour (☆) + « Pas encore noté » tant qu'aucune note n'est donnée */
function paintStars326(r) { $$('#bStars b').forEach(x => { const on = +x.dataset.r <= r; x.classList.toggle('on', on); x.textContent = on ? '★' : '☆'; x.setAttribute('aria-checked', on); }); const n = $('#bStars .nr326'); if (n) n.hidden = !!r; }
/* Socle V3.30 : les versions suivantes complètent la fiche par ficheAvant(fn) / ficheApres(fn) au lieu
   d'empiler des surcouches d'openBook (il y en avait 20). fn reçoit les mêmes arguments qu'openBook.
   « avant » : la dernière enregistrée passe en premier (comme une surcouche) ; « après » : dans l'ordre de chargement. */
const FICHE_CROCHETS = {avant: [], apres: []};
function ficheAvant(fn) { FICHE_CROCHETS.avant.unshift(fn); }
function ficheApres(fn) { FICHE_CROCHETS.apres.push(fn); }
function openBook(idOrBook, isNew = false, nav = false) {
  for (const f of FICHE_CROCHETS.avant) try { f.apply(this, arguments); } catch (e) { console.warn('LibraID fiche (avant)', e); }
  try { openBookBase.apply(this, arguments); }
  finally { for (const f of FICHE_CROCHETS.apres) try { f.apply(this, arguments); } catch (e) { console.warn('LibraID fiche (après)', e); } }
}
function openBookBase(idOrBook, isNew = false, nav = false) {
  ouvre434(idOrBook, isNew);
  if(drawerCleanup19){drawerCleanup19();drawerCleanup19=null;}
  const b = isNew ? idOrBook : books.find(x => x.id === idOrBook); if (!b) return;
  if (!nav && !$('#drawer').classList.contains('on')) NAV.list = isNew ? null : navList();
  NAV.cur = isNew ? null : b.id; bookDirty = false;
  const loc = cases.find(c => c.id === b.caseId), oc = b.orig && cases.find(c => c.id === b.orig.caseId);
  const spineTools20 = b.spineImg ? `<div class="spinebox"><img src="${spineURL(b)}" alt="Tranche photographiée"><div><b style="font:700 .8125rem var(--fT)">Tranche photographiée</b><p class="hint" style="margin:4px 0 8px">${b.unknown ? 'L\'IA n\'a pas pu lire cette tranche lors du scan. Lisez-la ici et complétez le titre, ou demandez une nouvelle lecture zoomée.' : 'Extrait de votre photo : sert de texture sur l\'étagère (bouton « Tranches photo »).'}</p><div class="fiche-tools20"><button class="btn ${b.unknown ? 'g' : 's'} sm" id="bIdent">Identifier avec l'IA</button><button class="btn s sm" id="bLoupe" title="Voir la tranche en grand (molette = zoom)">⌕ Agrandir</button><button class="btn s sm" id="bQuad" title="Déplacer les 4 coins sur les bords réels du livre">Ajuster le détourage</button><button class="btn s sm" id="bStraight" title="Redressement et détourage automatiques">Redresser auto</button><button class="btn s sm" id="bSplit" title="Cette tranche contient plusieurs livres : place les coupures">✂ Séparer en plusieurs livres</button>${b.previousSpine18 ? '<button type="button" class="btn s sm" id="bSpinePrevious">Revenir à la tranche précédente</button>' : ''}${b.series && seriesPeers24(b).length ? '<button type="button" class="btn s sm" id="bSeriesSize24" title="Même hauteur et même épaisseur que les autres tomes de la série">Même taille que la série</button>' : ''}</div></div></div>` : '';
  const sec20 = (key, title, body, def = true) => `<details class="fsec20" data-sec="${key}" ${ficheSecOpen20(key, def) ? 'open' : ''}><summary>${title}</summary><div class="fsec20-body">${body}</div></details>`;
  openDrawer(isNew ? 'Nouvel ouvrage' : b.unknown ? 'Livre à identifier' : b.wish ? 'Liste de souhaits' : 'Fiche ouvrage', `
    <div class="det-top">${viewer3D(b)}<div style="flex:1;min-width:0">
      <h2>${esc(isNew && !b.title ? 'Nouveau livre' : dispTitle(b))}</h2><div style="color:var(--slate)">${esc(b.author || '')}</div>
      <div style="margin-top:6px">${b.unknown ? '<span class="badge k">Non reconnu au scan</span>' : ''}${b.wish ? '<span class="badge g">Souhait</span>' : ''}${b.faceOut ? '<span class="badge g">En vitrine</span>' : ''}${b.type ? `<span class="badge g">${esc(b.type)}</span>` : ''}${genre424(b) ? `<span class="badge">${esc(b.genre)}</span>` : ''}${b.format323 === 'numerique' || b.format323 === 'audio' ? `<span class="badge g fmt323">${I424(FORMATS323.find(f => f[0] === b.format323)[2])} ${FORMATS323.find(f => f[0] === b.format323)[1]}</span>` : ''}${b.year ? `<span class="badge">${b.year}</span>` : ''}${b.pages ? `<span class="badge">${b.pages} p.</span>` : ''}${b.isbn ? `<span class="badge">ISBN ${esc(b.isbn)}</span>` : ''}${isLoaned(b) ? `<span class="badge k">Prêté${b.loanTo ? ' à ' + esc(b.loanTo) : ''}${isLate(b) ? ' – en retard' : ''}</span>` : ''}</div>
      ${b.price != null && b.price !== '' ? `<div style="margin-top:8px"><span class="price">${eur(b.price, b.priceSource)}</span> <span class="hint">${esc(b.priceSource || '')}</span></div>` : ''}
      ${loc ? `<div class="hint" style="margin-top:6px">${esc(loc.name)} · étagère ${b.row || 1}${b.position ? ' · position ' + b.position : ''}</div>` : ''}
      ${origDiff(b) ? `<div class="hint">Origine (photo) : ${esc(oc ? oc.name : 'non rangé')} · étagère ${b.orig.row} · position ${b.orig.position}</div>` : ''}
      ${b.description ? `<div class="desc" data-no-i18n>${esc(b.description).slice(0, 900)}${b.description.length > 900 ? '…' : ''}</div>` : ''}
      <div class="stars" id="bStars" role="radiogroup" aria-label="Note">${[1, 2, 3, 4, 5].map(i => `<b data-r="${i}" role="radio" aria-checked="${note419(b) >= i}" class="${note419(b) >= i ? 'on' : ''}">${note419(b) >= i ? '★' : '☆'}</b>`).join('')}<span class="nr326"${note419(b) ? ' hidden' : ''}>Pas encore noté</span></div>
    </div></div>
    <div class="btns fiche-quick20">${b.wish && !isNew ? `<button class="btn g" id="bGot">Je l'ai acheté</button>` : ''}${!isNew ? `<button class="btn s" id="bLoc" title="Ouvre la pièce, zoome et met le livre en évidence">◎ Voir dans la pièce</button>` : ''}${!isNew && origDiff(b) ? `<button class="btn g" id="bOrig">↩ Remettre à sa place d'origine</button>` : ''}<button class="btn s" id="bFace">${b.faceOut ? 'Remettre sur la tranche' : 'Mettre en vitrine'}</button></div>
    ${sec20('info', 'Informations', `<label class="l">Titre</label><input class="fld" id="eTitle" value="${esc(b.title)}" placeholder="${b.unknown ? 'Titre à compléter' : ''}">
    <label class="l">Auteur(s)</label><input class="fld" id="eAuthor" value="${esc(b.author)}">
    <div class="g2"><div><label class="l">Série</label><input class="fld" id="eSeries" value="${esc(b.series)}"></div><div><label class="l">Tome</label><input class="fld" id="eVol" type="number" value="${esc(b.volume)}"></div></div>
    <div class="g2"><div><label class="l">Type <button type="button" class="linkbtn20" id="bTypes20" title="Renommer ou ajouter un type de livre">✎ Gérer les types</button></label><select class="fld" id="eType">${typeOptions20(b.type)}</select></div><div><label class="l">Genre <button type="button" class="linkbtn20" id="bGenres323" title="Renommer ou ajouter un genre">✎ Gérer les genres</button></label><select class="fld" id="eGenre">${genreOptions323(b.genre)}</select></div></div>
    <div class="g2"><div><label class="l">Format</label><select class="fld" id="eFormat323">${FORMATS323.map(([v, t]) => `<option value="${v}" ${(b.format323 != null ? b.format323 : (typeof FMT323 !== 'undefined' ? FMT323.autoFor(b.caseId) : '')) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div></div></div>
    <div class="g3"><div><label class="l">Éditeur</label><input class="fld" id="ePub" value="${esc(b.publisher)}"></div><div><label class="l">Année</label><input class="fld" id="eYear" type="number" value="${esc(b.year)}"></div><div><label class="l">Pages</label><input class="fld" id="ePages" type="number" value="${esc(b.pages)}"></div></div>
    <div class="g3 dim313"><div><label class="l">Hauteur (cm)</label><input class="fld" id="eDimH" inputmode="decimal" autocomplete="off" value="${esc(dimTxt313(b.dimH))}" placeholder="ex. 21,5"></div><div><label class="l">Largeur (cm)</label><input class="fld" id="eDimL" inputmode="decimal" autocomplete="off" value="${esc(dimTxt313(b.dimL))}" placeholder="ex. 14"></div><div><label class="l">Épaisseur (cm)</label><input class="fld" id="eDimE" inputmode="decimal" autocomplete="off" value="${esc(dimTxt313(b.dimE))}" placeholder="ex. 2,3"></div></div>
    <p id="isbnStatus19" class="hint" aria-live="polite"></p><div class="isbnbox"><div style="flex:1;min-width:180px"><label class="l" style="margin-top:0">ISBN / code-barres</label><input class="fld" id="eIsbn" value="${esc(b.isbn)}" placeholder="978…"></div>
      <button class="btn g" id="bScanIsbn" title="Lire le code-barres à la webcam (ou sur une photo) puis mettre la fiche à jour">${I('isbn')} Scanner le code-barres</button>
      <button class="btn s" id="bIsbnUpd" title="Lancer la recherche avec l'ISBN saisi">Mettre à jour depuis l'ISBN</button>
      <p class="hint" style="margin:4px 0 0;width:100%">Un ISBN valide lance automatiquement la recherche dans Google Books, Open Library et, si nécessaire, la BnF. Les informations disponibles sont renseignées sans appel IA. Vérifiez puis Enregistrer. Emplacement, statut, note, prêt et notes sont conservés.</p></div>
    <div class="g2"><div><label class="l">Prix (€)</label><input class="fld" id="ePrice" type="number" step="0.01" value="${esc(b.price)}"></div><div><label class="l">Statut</label><select class="fld" id="eStatus">${STATUS.map(s => `<option ${(b.status || 'À lire') === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
    <div class="fsub20"><b>Compléter ou vérifier la notice</b><div class="btns"><button class="btn s sm" id="bGB">Compléter (bases de livres)</button><button type="button" class="btn s sm" id="bEdition">Choisir une édition</button><button class="btn s sm" id="bBnf">Vérifier avec la BnF</button><button class="btn s sm" id="bAI">Infos IA</button></div>${b.bnfRef ? `<p class="hint">Complément BnF${b.bnfRef.url ? ` · <a href="${esc(b.bnfRef.url)}" target="_blank" rel="noopener">Notice BnF</a>` : ''}</p>` : ''}</div>`)}
    ${sec20('place', 'Rangement et lecture', `<div class="g3"><div><label class="l">Meuble</label><select class="fld" id="eCase"><option value="">Non rangé</option>${cases.map(c => `<option value="${c.id}" ${b.caseId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="__new">＋ Nouveau meuble…</option></select></div>
      <div><label class="l">Étagère (1 = haut)</label><input class="fld" id="eRow" type="number" min="1" max="15" value="${esc(b.row || 1)}"></div><div><label class="l">Position (vide = à la fin)</label><input class="fld" id="ePos" type="number" min="1" value="${esc(isNew ? '' : b.position)}"></div></div>
    <div class="g3"><div><label class="l">Couleur de tranche</label><input class="fld" id="eColor" type="color" value="${colOf(b)}" style="height:38px;padding:3px"></div><div><label class="l">Format</label><select class="fld" id="eFmt">${[['', 'Auto (selon le type)'], ['petite', 'Poche / manga'], ['normale', 'Standard'], ['grande', 'Grand format / BD']].map(([v, l]) => `<option value="${v}" ${(b.hU ? '' : (b.height || '')) === v && !b.hU ? 'selected' : ''}>${l}</option>`).join('')}${b.hU ? '<option value="photo" selected>Mesuré sur la photo</option>' : ''}</select></div><div><label class="l">Lu le</label><input class="fld" id="eRead" type="date" value="${esc(b.readDate)}"></div></div>`)}
    ${sec20('loan', 'Prêt', `<div class="g3"><div><label class="l">Prêté à</label><input class="fld" id="eLoan" value="${esc(b.loanTo)}" placeholder="Nom de la personne"></div><div><label class="l">Date du prêt</label><input class="fld" id="eLoanD" type="date" value="${esc(b.loanDate)}"></div><div><label class="l">Retour prévu</label><input class="fld" id="eLoanR" type="date" value="${esc(b.loanDue)}"></div></div>
    ${isLoaned(b) ? `<div class="btns" style="margin-top:8px"><button class="btn s sm" id="bRet">Le livre m'a été rendu</button></div>` : '<p class="hint">Sans date de retour, un rappel est prévu 30 jours après le prêt.</p>'}`, isLoaned(b))}
    ${b.wish ? wishFields18(b) : ''}
    ${sec20('images', 'Tranche et couverture', `${spineTools20}<div class="fsub20"><b>Couverture et photo</b><div class="btns"><button type="button" class="btn s sm" id="bCoverOpen">${b.coverManual ? 'Modifier la couverture' : 'Ajouter une couverture'}</button><button type="button" class="btn s sm" id="bBackOpen" title="Photo de la 4e de couverture (dos du livre : résumé, prix, code-barres)">${b.backCover ? 'Modifier le dos du livre' : 'Ajouter le dos du livre'}</button>${b.backCover ? '<button type="button" class="btn s sm" id="bBackFlip" aria-pressed="false">↻ Voir le dos</button>' : ''}${!isNew && origImport(b) ? `<button class="btn g sm" id="bOrigPhoto" title="Ouvrir la photo d'origine complète pour recadrer ce livre ou ajouter un livre manquant / tronqué">\uD83D\uDCF7 Reprendre sur la photo d'origine</button>` : ''}<button type="button" class="btn s sm" id="bZone">Rescanner une zone</button></div>${!b.coverManual && b.cover ? '<button type="button" class="btn s sm" id="bCoverCheck21" title="Cherche une couverture qui correspond vraiment à ce titre ; si aucune n’est trouvée, la couverture actuelle est retirée">Couverture incorrecte ?</button>' : ''}${!b.coverManual && !b.cover && b.title ? '<button type="button" class="btn s sm" id="bCoverFind69" title="Cherche la couverture de ce livre dans les bases de livres (Google Books, Open Library, BnF)">Chercher la couverture sur Internet</button>' : ''}${b.coverManual ? '<p class="hint">Couverture personnelle protégée</p>' : ''}</div>`, true)}
    ${sec20('notes', 'Notes personnelles', `<textarea class="fld" id="eNotes" aria-label="Notes personnelles">${esc(b.notes)}</textarea>`)}`,
    `<div class="btns" style="padding:12px 18px;border-top:1px solid var(--line);margin:0"><button class="btn p" id="bSave">${isNew ? 'Ajouter à ma bibliothèque' : 'Enregistrer'}</button>${isNew ? '' : '<button class="btn del312" id="bDel">Supprimer</button>'}</div>`);
  initViewer(); renderNav(isNew ? null : b.id);
  $('#dBody').addEventListener('input', () => { bookDirty = true; }); $('#dBody').addEventListener('change', e => { if (e.target.closest('.fld')) bookDirty = true; });
  let rating = note419(b); // V4.19 : la note du lecteur actif
  $('#bStars').onclick = e => { const s = e.target.closest('b'); if (!s) return; rating = +s.dataset.r === rating ? 0 : +s.dataset.r; paintStars326(rating); };
  const read = async () => {
    if(b.wish)readWishFields18(b);
    const n = v => v === '' ? null : Number(v), price = n($('#ePrice').value), hadLoan = !!b.loanTo;
    let cid = $('#eCase').value || null;
    if (cid === '__new') { const nm = prompt('Nom du nouveau meuble :', 'Nouveau meuble'); cid = nm ? (await newCase(nm)).id : (b.caseId || null); }
    if (price !== (b.price ?? null)) b.priceSource = price == null ? null : 'Manuel';
    const oldPlace = [b.caseId, b.row, b.position];
    Object.assign(b, {title: $('#eTitle').value.trim(), author: $('#eAuthor').value.trim(), series: $('#eSeries').value.trim(), volume: n($('#eVol').value), type: $('#eType').value,
      genre: (v => v === '__newGenre' ? '' : v)($('#eGenre').value.trim()), format323: $('#eFormat323') ? $('#eFormat323').value : (b.format323 || ''), publisher: $('#ePub').value.trim(), year: n($('#eYear').value), pages: n($('#ePages').value), dimH: dimOf313($('#eDimH')?.value), dimL: dimOf313($('#eDimL')?.value), dimE: dimOf313($('#eDimE')?.value), isbn: $('#eIsbn').value.trim(), price,
      status: $('#eStatus').value, caseId: cid, row: clamp(n($('#eRow').value) || 1, 1, 15), position: n($('#ePos').value), color: $('#eColor').value,
      readDate: $('#eRead').value, loanTo: $('#eLoan').value.trim(), loanDate: $('#eLoanD').value, loanDue: $('#eLoanR').value, notes: $('#eNotes').value}); setPerso419(b, who339(), {rating});
    const fmt = $('#eFmt').value; if (fmt !== 'photo') { const oldW = b.hU ? bookDims(b).w : null; if (b.hU && fmt) { delete b.hU; delete b.wU; } b.height = fmt || null;
      /* V2.24 : changer de format garde une épaisseur cohérente (série, sinon l'ancienne épaisseur limitée) */
      if (fmt) { const h = bookDims(b).h, ser = seriesSize24(b), w = ser ? ser.w : oldW; if (w) b.wU = Math.round(clamp(w, 6, Math.max(8, maxThick24(h, b)))); } }
    const isbnResult19=$('#eIsbn')._isbnResult19;if(isbnResult19&&cleanIsbn(b.isbn)===isbnResult19.isbn){if(!b.coverManual&&isbnResult19.cover)b.cover=isbnResult19.cover;if(isbnResult19.description)b.description=isbnResult19.description;if(isbnResult19.bnfRef)b.bnfRef=isbnResult19.bnfRef;if(isbnResult19.gb379)b.gb379=isbnResult19.gb379;b.isbnSources19=isbnResult19.sources;b.isbnVerified19=isbnResult19.isbn;if(typeof applyX322==='function')applyX322(b,isbnResult19);if(isbnResult19.priceApplied&&Number(b.price)===Number(isbnResult19.price))b.priceSource=isbnResult19.priceSource;if(b.briefSummaryIdentity19!==summaryIdentity19(b)){delete b.briefSummary19;delete b.briefSummaryIdentity19;delete b.briefSummaryLang19;}}
    if (b.title) b.unknown = false;
    if (b.loanTo) { if (!b.loanDate) b.loanDate = today(); if (!b.loanDue) b.loanDue = addDays(b.loanDate, 30); if (b.status !== 'Prêté') { b.prevStatus = b.status; b.status = 'Prêté'; } }
    else if (hadLoan) returnLoan(b);
    if (b.status === 'Lu' && !b.readDate) b.readDate = today();
    return oldPlace;
  };
  const reopen = () => { renderAll(); openBook(isNew ? b : b.id, isNew); };
  $('#bSave').onclick = async () => {
    const case351 = b.caseId, snapBefore = snapPos(), old = await read();
    if (!b.title && !b.unknown) return toast('Le titre est obligatoire');
    const c = cases.find(x => x.id === b.caseId); if (c && (c.rows || 3) < b.row) { c.rows = b.row; await DB.put('cases', c); }
    const moved = !isNew && (old[0] !== b.caseId || old[1] !== b.row || old[2] !== b.position);
    if (moved) { UNDO.stack.push({label: `Déplacement de « ${dispTitle(b)} »`, at: Date.now(), s: snapBefore}); UNDO.redo = []; persistUndo(); }
    if (isNew && !b.position) { const p351 = place351(b, b.caseId !== case351 ? {caseId: b.caseId} : {}); if (p351) { b.caseId = p351.caseId; b.row = p351.row; b.position = p351.index + 1; } }   // V3.51 : nouveau tome à sa place dans la série
    if (isNew || !b.position || moved) { const p = b.position; const row = books.filter(x => x !== b && x.caseId === b.caseId && (x.row || 1) === b.row).sort((x, y) => (x.position || 0) - (y.position || 0));
      row.splice(p ? clamp(p - 1, 0, row.length) : row.length, 0, b); row.forEach((x, i) => x.position = i + 1); await DB.putMany('books', row.filter(x => x !== b)); }
    if (isNew) b.addedAt = Date.now();
    await saveBook(b); bookDirty = false; if (NAV.after) { const nx = NAV.after; NAV.after = null; renderAll(); toast('Enregistré'); return openBook(nx, false, true); } closeDrawer(); if (b.caseId && isNew) { curCase = b.caseId; localStorage.setItem('scanly_case', curCase); }
    renderAll(); toast(dit433(b, isNew) || (isNew ? `« ${dispTitle(b)} » ajouté à votre bibliothèque` : 'Enregistré'), DIT433.t > Date.now() - 500 ? 4000 : undefined);
    if (isNew) setTimeout(() => { const el = $(`#unit .book[data-id="${b.id}"]`); if (el) { el.classList.add('new'); focusBook(b.id); } }, 50);
  };
  if(!isNew){const list=NAV.list||navList(),next=list[list.indexOf(b.id)+1],btn=document.createElement('button');btn.type='button';btn.className='btn p';btn.id='bookSaveNext';btn.textContent='Enregistrer et suivant';btn.disabled=!next;$('#bSave').after(btn);btn.onclick=async()=>{NAV.after=next;await $('#bSave').onclick();};}
  if($('#bSpinePrevious'))$('#bSpinePrevious').onclick=async()=>{if(!await ask312('Revenir à la tranche précédente ?'))return;if(!await safetyPoint18('Avant restauration de tranche'))return;const old=b.previousSpine18;for(const k of spineFields18)if(k in old)b[k]=old[k];else delete b[k];delete b.previousSpine18;await saveBook(b);renderAll();openBook(b.id,false,true);};
  if ($('#bDel')) $('#bDel').onclick = async () => { if (await deleteBooks([b.id], `« ${dispTitle(b)} »`)) closeDrawer(); };
  bindISBNForm19(b,isNew);
  bindFiche20(b,isNew);
  if ($('#bSeriesSize24')) $('#bSeriesSize24').onclick = async () => { if (!await prepareToolBook()) return; const ser = seriesSize24(b); if (!ser) return;
    const old = {hU: b.hU, wU: b.wU, height: b.height}; b.hU = Math.round(ser.h); b.wU = Math.round(clamp(ser.w, 6, Math.max(8, maxThick24(b.hU, b))));
    await saveBook(b); renderAll(); openBook(b.id, false, true);
    showUndo(`Taille alignée sur ${ser.n} autre(s) tome(s) de la série`, async () => { for (const k in old) if (old[k] == null) delete b[k]; else b[k] = old[k]; await saveBook(b); renderAll(); openBook(b.id, false, true); }); };
  if ($('#bCoverCheck21')) $('#bCoverCheck21').onclick = async e => { const btn = e.currentTarget; if (!await prepareToolBook()) return; btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Recherche…';
    const avoid = new Set(books.filter(x => x !== b && hasImg360(x, 'cover') && x.series && norm(x.series) === norm(b.series || '') && x.volume !== b.volume).map(x => ckey(x.cover)));
    const old = b.cover, oldIsbn = b.isbn; avoid.add(ckey(old)); const r = await recheckCover21(b, avoid, true), info = b._cv21 || {}; delete b._cv21;
    if (r === 'unchecked') { btn.disabled = false; btn.textContent = 'Couverture incorrecte ?'; return toast('Aucune base de livres n’a répondu : couverture conservée. Détail : ' + (info.msgs || []).join(' · ') + '. Vous pouvez aussi utiliser « Ajouter une couverture ».', 9000); }
    await saveBook(b); renderAll(); openBook(b.id, false, true);
    const isbnTxt = info.wrongIsbn ? ` L’ISBN ${oldIsbn} correspond à « ${info.wrongIsbn} »${b.isbn !== oldIsbn ? ` : remplacé par ${b.isbn}` : ' : vérifiez-le dans Informations'}.` : '';
    showUndo((r === 'removed' ? 'Couverture retirée : aucune couverture correspondant au titre.' : 'Nouvelle couverture trouvée.') + isbnTxt, async () => { b.cover = old; b.isbn = oldIsbn; await saveBook(b); renderAll(); openBook(b.id, false, true); }); };
  if ($('#bLoc')) $('#bLoc').onclick = () => showInRoom(b.id);
  if ($('#bOrig')) $('#bOrig').onclick = async () => { closeDrawer(); setView('lib'); curCase = b.orig.caseId || curCase; await reorderByOrig([b], `Remise en place de « ${dispTitle(b)} »`); showUndo(`« ${dispTitle(b)} » remis à sa place d'origine`); setTimeout(() => showInRoom(b.id), 50); };
  if ($('#bRet')) $('#bRet').onclick = async () => { await read(); returnLoan(b); await saveBook(b); reopen(); toast('Retour enregistré'); };
  if ($('#bGot')) $('#bGot').onclick = async () => {await read();await saveBook(b);openWishPurchase18(b);};
  if ($('#bIdent')) $('#bIdent').onclick = async e => { const btn = e.currentTarget; btn.innerHTML = '<span class="spin"></span> Lecture…';
    try { const img = await srcToImg(b.spineImg), c = document.createElement('canvas'), k = Math.min(4, 900 / Math.max(img.naturalWidth, img.naturalHeight));
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
      const o = await gemini([{text: `Voici la tranche d'UN livre (photo agrandie, le texte est souvent vertical). Identifie l'ouvrage (édition française en priorité). Réponds en JSON {"titre":"… ou null","auteur":"…","serie":"… ou null","tome":nombre ou null,"editeur":"…","type":"un parmi ${TYPES.join(', ')}","confiance":0.0}. Si tu ne peux pas lire, titre = null.`}, {inlineData: {mimeType: 'image/jpeg', data: c.toDataURL('image/jpeg', .92).split(',')[1]}}], {task: 'tranche', json: true, think: 'low'});
      if (!o.titre) { btn.textContent = 'Identifier avec l\'IA'; return toast('L\'IA ne parvient pas à lire cette tranche : complète le titre à la main', 4500); }
      $('#eTitle').value = o.titre; if (o.auteur) $('#eAuthor').value = o.auteur; if (o.serie) $('#eSeries').value = o.serie; if (o.tome) $('#eVol').value = o.tome; if (o.editeur) $('#ePub').value = o.editeur; if (TYPES.includes(o.type)) $('#eType').value = o.type;
      btn.textContent = `Proposé (confiance ${Math.round((o.confiance || 0) * 100)} %) – vérifiez puis enregistrez`; toast('Champs pré-remplis : vérifiez puis cliquez sur Enregistrer');
    } catch (er) { btn.textContent = 'Identifier avec l\'IA'; toast(er.message, 4000); } };
  if ($('#bQuad')) $('#bQuad').onclick = async () => {if(await prepareToolBook())openBookTool(b,'quad');};
  if ($('#bLoupe')) $('#bLoupe').onclick = async () => {if(await prepareToolBook())openLoupe(b);};
  if ($('.spinebox img')) { $('.spinebox img').style.cursor = 'zoom-in'; $('.spinebox img').onclick = async () => {if(await prepareToolBook())openLoupe(b);}; }
  if ($('#bSplit')) $('#bSplit').onclick = async () => {if(await prepareToolBook())openSplit(b);};
  if ($('#bOrigPhoto')) $('#bOrigPhoto').onclick = async () => {if(await prepareToolBook())openOrigin(b);};
  if ($('#bZoomRoom')) $('#bZoomRoom').onclick = () => { closeDrawer(); setView('lib'); if (curCase !== ALL) curCase = caseOf(b); renderRoom(true); setTimeout(() => zoomBook(b.id), 80); };
  if ($('#bStraight')) $('#bStraight').onclick = async () => {if(await prepareToolBook())openBookTool(b,'straight');};
  $('#bFace').onclick = async () => { await read(); b.faceOut = !b.faceOut; if (!isNew) await saveBook(b); reopen(); toast(b.faceOut ? 'Livre mis en vitrine (couverture visible)' : 'Livre remis sur la tranche'); };
  $('#bBnf').onclick = async () => { await read(); if (!b.title && !b.isbn) return toast('Saisissez un titre ou un ISBN');
    openModal(`<div class="dhead"><h3>Vérifier avec la BnF</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Seuls les champs vides seront complétés. Vérifiez l’édition et le tome avant de choisir une notice.</p><div id="bnfResults" aria-live="polite">Recherche…</div></div>`,'sm');
    toolNav(b,'bnf');
    try { const rows=await SCANLY_SOURCES.lookup(b);const box=$('#bnfResults');if(!box)return;
      box.innerHTML=rows.length?rows.map((r,i)=>`<div style="padding:12px;border-bottom:1px solid var(--line)"><b data-no-i18n>${esc(r.title)}</b><p data-no-i18n>${esc(r.subtitle)}<br>${esc(r.author)}<br>${esc(r.publisher)} · ${r.year||''} · ISBN ${esc(r.isbn)}</p>${r.url?`<a href="${esc(r.url)}" target="_blank" rel="noopener">Notice BnF</a>`:''}<button class="btn s" data-bnf="${i}">Compléter les champs vides</button></div>`).join(''):'Aucune notice trouvée.';
      box.onclick=async e=>{const btn=e.target.closest('[data-bnf]');if(!btn)return;const r=rows[+btn.dataset.bnf];if(!await ask312('Compléter les champs vides avec cette notice ?'))return;const changed=SCANLY_SOURCES.fill(b,r);if(!isNew)await saveBook(b);closeModal();reopen();toast(changed.length?'Champs complétés avec la BnF':'Aucun champ vide à compléter');};
    } catch(e){if($('#bnfResults'))$('#bnfResults').textContent='BnF inaccessible (réseau ou accès navigateur). Les autres bases restent disponibles. '+e.message;}
  };
  $('#bEdition').onclick=async()=>{if(await prepareToolBook())editionPicker18(b);};
  $('#bCoverOpen').onclick = async () => {if(await prepareToolBook())openCoverTool(b);};
  if ($('#bBackOpen')) $('#bBackOpen').onclick = async () => { if (await prepareToolBook()) openBackTool22(b); };
  if ($('#bBackFlip')) $('#bBackFlip').onclick = e => { const back = window.flipViewer22?.(); e.currentTarget.textContent = back ? '↻ Voir la couverture' : '↻ Voir le dos'; e.currentTarget.setAttribute('aria-pressed', String(!!back)); $('#b3v')?.scrollIntoView({block: 'nearest', behavior: 'smooth'}); };
  $('#bZone').onclick = async () => {if(await prepareToolBook())openZoneTool(b);};
  $('#bGB').onclick = async e => { await read(); if (!b.title) return toast('Saisissez d\'abord le titre'); e.currentTarget.innerHTML = '<span class="spin"></span> Recherche…'; await enrich(b, true); if (!isNew) await saveBook(b); reopen(); toast('Fiche complétée'); };
  $('#bAI').onclick = async e => { await read(); if (!b.title) return toast('Saisissez d\'abord le titre'); e.currentTarget.innerHTML = '<span class="spin"></span> IA…';
    const keep = {price: b.price, src: b.priceSource}; b.description = null; if (b.priceSource === 'Estimation IA') b.price = null;
    await aiComplete([b]); if (b.price == null && keep.price != null) { b.price = keep.price; b.priceSource = keep.src; }
    if (!isNew) await saveBook(b); reopen(); };
}
/* V2.1 : loupe sur la tranche */
/* V2.17: shared tool navigation, non-destructive cover crop and zone re-scan. */
/* SCANIBOOK V2.18: review queue, wishlist, safety points and correction ergonomics. */
const spineFields18=['spineImg','spineOrig','quad','srcRef','color','wU','hU'];
function preserveSpine18(b){if(!books.some(o=>o===b)||!hasImg360(b, 'spineImg'))return;const prev={};for(const k of spineFields18)if(k in b)prev[k]=JSON.parse(JSON.stringify(b[k]));b.previousSpine18=prev;}
let reviewCache18=new Map();
const REVIEW18={filter:'all',q:'',limit:60};
const WISH18={q:'',priority:'',sort:'priority',limit:60};
const SAFETY18={db:null,queue:Promise.resolve(),restoring:false};
const NORM18=new Map(); // V3.73 : textes déjà normalisés (les mêmes titres sont comparés des milliers de fois)
const textNorm18=s=>{s=String(s||'');let r=NORM18.get(s);if(r===undefined){r=norm18(s);if(s.length<200){if(NORM18.size>2e4)NORM18.clear();NORM18.set(s,r);}}return r;};
const norm18=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/\s+/g,' ').trim();
function sameEdition18(a,b){const ia=String(a.isbn||'').replace(/[^0-9X]/gi,''),ib=String(b.isbn||'').replace(/[^0-9X]/gi,'');if(ia&&ib)return SCANLY_SOURCES.isbn13(ia)===SCANLY_SOURCES.isbn13(ib);if(a.series&&b.series&&a.volume&&b.volume)return textNorm18(a.series)===textNorm18(b.series)&&+a.volume===+b.volume;return !!a.title&&textNorm18(a.title)===textNorm18(b.title)&&(!a.author||!b.author||textNorm18(a.author)===textNorm18(b.author)||sim(a.author,b.author)>.7)&&(+a.volume||0)===(+b.volume||0);}
function reviewFingerprint18(b){return JSON.stringify([b.title,b.author,b.isbn,b.cover,b.scanConfidence??b.confidence,b.series,b.volume,b.spineImg?.length,books.filter(o=>o.id!==b.id&&!o.wish&&sameEdition18(o,b)).length]);}
function reviewReasons18(b){if(reviewCache18.has(b.id))return reviewCache18.get(b.id);if(b.wish)return [];const reasons=[];if(b.unknown||!b.title)reasons.push('unknown');if((b.scanConfidence??b.confidence)!=null&&+(b.scanConfidence??b.confidence)<.75)reasons.push('uncertain');if(!b.cover)reasons.push('cover');if(books.some(o=>o.id!==b.id&&!o.wish&&sameEdition18(o,b)))reasons.push('duplicate');if(b.reviewValidated===reviewFingerprint18(b)){reviewCache18.set(b.id,[]);return [];}reviewCache18.set(b.id,reasons);return reasons;}
const reviewLabels18={unknown:'Non reconnu',uncertain:'Reconnaissance incertaine',cover:'Couverture manquante',duplicate:'Doublon possible'};
function reviewRows18(){return sorted(books.filter(b=>{const r=reviewReasons18(b);return r.length&&(REVIEW18.filter==='all'?r.some(k=>k!=='cover'):r.includes(REVIEW18.filter))&&textNorm18([b.title,b.author,b.series,b.isbn].join(' ')).includes(textNorm18(REVIEW18.q));}));}
function openReviewBook18(id,tool){NAV.list=reviewRows18().map(b=>b.id);NAV.cur=id;openBook(id,false,true);if(tool)openBookTool(books.find(b=>b.id===id),tool);}
function renderReviewQueue18(){reviewCache18=new Map();const root=$('#v-review');if(!root)return;const rows=reviewRows18(),all=books.filter(b=>reviewReasons18(b).length);root.innerHTML=`<div class="enhance-head"><h2>À vérifier <span class="badge">${all.length}</span></h2><button type="button" class="btn s" id="reviewReread">Relire les éléments incertains</button></div><p class="hint">Les alertes sont indicatives. Un doublon possible n’est jamais supprimé automatiquement. « Valider » masque les alertes de cette fiche jusqu’à une modification de ses informations.</p><div class="enhance-filters"><input class="fld" id="reviewSearch" value="${esc(REVIEW18.q)}" placeholder="Rechercher"><select class="fld" id="reviewFilter"><option value="all">Toutes les alertes</option>${Object.entries(reviewLabels18).map(([k,v])=>`<option value="${k}" ${REVIEW18.filter===k?'selected':''}>${v}</option>`).join('')}</select></div><div class="enhance-grid">${rows.slice(0,REVIEW18.limit).map(b=>`<article class="enhance-card"><div class="enhance-cover">${coverHTML(b)}</div><div><h3 data-no-i18n>${esc(dispTitle(b))}</h3><p data-no-i18n>${esc(b.author)}</p><p class="hint" data-no-i18n>${esc(locOf(b))}</p><div>${reviewReasons18(b).map(k=>`<span class="badge">${reviewLabels18[k]}</span>`).join(' ')}</div><div class="btns"><button type="button" class="btn s sm" data-review-open="${b.id}">Corriger</button>${b.spineImg?`<button type="button" class="btn s sm" data-review-tool="${b.id}">Agrandir</button>`:''}<button type="button" class="btn s sm" data-review-valid="${b.id}">Valider</button></div></div></article>`).join('')||'<p>Aucun élément à vérifier.</p>'}</div>${rows.length>REVIEW18.limit?'<button type="button" class="btn s" id="reviewMore">Afficher davantage</button>':''}`;
 $('#reviewFilter').onchange=e=>{REVIEW18.filter=e.target.value;REVIEW18.limit=60;renderReviewQueue18();};$('#reviewSearch').onchange=e=>{REVIEW18.q=e.target.value;REVIEW18.limit=60;renderReviewQueue18();};$('#reviewReread').onclick=()=>rereadUncertain18();if($('#reviewMore'))$('#reviewMore').onclick=()=>{REVIEW18.limit+=60;renderReviewQueue18();};
 root.onclick=async e=>{const a=e.target.closest('[data-review-open],[data-review-tool],[data-review-valid]');if(!a)return;if(a.dataset.reviewValid){const b=books.find(b=>b.id===a.dataset.reviewValid);b.reviewValidated=reviewFingerprint18(b);await saveBook(b);renderAll();}else openReviewBook18(a.dataset.reviewOpen||a.dataset.reviewTool,a.dataset.reviewTool?'loupe':null);};
}
async function rereadUncertain18(){const rows=reviewRows18().filter(b=>b.spineImg&&(b.unknown||(b.scanConfidence??b.confidence)!=null&&(b.scanConfidence??b.confidence)<.75));if(!rows.length)return toast('Aucune tranche incertaine à relire.');if(!cfg.key)return toast('Clé API Gemini manquante (Paramètres)');
 openModal(`<div class="dhead"><h3>Relire les éléments incertains</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Choisissez uniquement les livres à relire. Aucune fiche ne sera modifiée sans confirmation.</p><div id="rereadChoices">${rows.slice(0,100).map((b,i)=>`<label class="enhance-line"><input type="checkbox" data-reread="${b.id}" ${i<12?'checked':''}><img src="${spineURL(b)}" style="height:60px;max-width:50px"><span data-no-i18n>${esc(dispTitle(b))}</span></label>`).join('')}</div><button type="button" class="btn p" id="rereadRun">Relire la sélection</button><p id="rereadMsg" aria-live="polite"></p></div>`);
 $('#rereadRun').onclick=async()=>{const ids=$$('[data-reread]:checked').map(e=>e.dataset.reread),selected=rows.filter(b=>ids.includes(b.id));if(!selected.length)return;let busy=true;modalLeaveGuard=()=>!busy;$('#rereadRun').disabled=true;const results=[];
 try{for(let i=0;i<selected.length;i+=8){$('#rereadMsg').textContent=`${Math.min(i+8,selected.length)} / ${selected.length}`;const batch=selected.slice(i,i+8),items=[];for(const b of batch){let src=b.spineImg;const imp=origImport(b),full=imp?.hd?.[b.srcRef?.pi??0];if(full&&b.quad){const im=await srcToImg(full);src=extractQuad(im,quadPx(b.quad,im),800).crop;}items.push({read:src});}await readSpinesAI(items);items.forEach((it,k)=>results.push({book:batch[k],res:it.res||null}));}busy=false;modalLeaveGuard=null;showRereadResults18(results);}catch(e){busy=false;$('#rereadMsg').textContent=e.message;$('#rereadRun').disabled=false;}}
}
function showRereadResults18(results){openModal(`<div class="dhead"><h3>Vérifier la nouvelle lecture</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Vérifiez les propositions. Les notes, la couverture et l’emplacement restent inchangés.</p>${results.map((r,i)=>`<div data-rr="${i}" class="enhance-result"><label><input type="checkbox" data-rr-use ${r.res?.titre?'checked':'disabled'}> Appliquer</label><p data-no-i18n>Avant : ${esc(dispTitle(r.book))} · ${esc(r.book.author)}</p>${r.res?`<label class="l">Titre</label><input class="fld" data-rr-title value="${esc(r.res.titre||'')}"><label class="l">Auteur</label><input class="fld" data-rr-author value="${esc(r.res.auteur||'')}"><div class="g2"><div><label class="l">Série</label><input class="fld" data-rr-series value="${esc(r.res.serie||'')}"></div><div><label class="l">Tome</label><input class="fld" type="number" data-rr-volume value="${parseInt(r.res.tome)||''}"></div></div>`:'<p>Lecture non concluante. Reprendre une photo rapprochée.</p>'}</div>`).join('')}<button type="button" class="btn p" id="rrApply">Appliquer les propositions choisies</button></div>`);$('#rrApply').onclick=async()=>{const selected=$$('[data-rr]').filter(e=>e.querySelector('[data-rr-use]').checked);if(!selected.length)return;if(!await safetyPoint18('Avant relecture IA'))return;for(const el of selected){const r=results[+el.dataset.rr],b=r.book,title=el.querySelector('[data-rr-title]').value.trim();if(!title)continue;Object.assign(b,{title,author:el.querySelector('[data-rr-author]').value.trim(),series:el.querySelector('[data-rr-series]').value.trim(),volume:parseInt(el.querySelector('[data-rr-volume]').value)||null,unknown:false,scanConfidence:null,confidence:null,reviewReadAt:Date.now()});delete b.reviewValidated;await saveBook(b);}closeModal();renderAll();toast('Propositions enregistrées');};}
function wishPriority18(b){return ['high','normal','low'].includes(b.wishPriority)?b.wishPriority:'normal';}
function wishDuplicates18(b){return books.filter(o=>o.id!==b.id&&sameEdition18(o,b));}
function wishRows18(){const rows=books.filter(b=>b.wish&&(textNorm18([b.title,b.author,b.series,b.isbn,b.wishReason].join(' ')).includes(textNorm18(WISH18.q))||matchQ(b,WISH18.q.trim()))&&(!WISH18.priority||wishPriority18(b)===WISH18.priority));const rank={high:0,normal:1,low:2};return rows.sort((a,b)=>WISH18.sort==='title'?dispTitle(a).localeCompare(dispTitle(b),'fr',{numeric:true}):WISH18.sort==='price'?(Number(a.wishTarget)||Infinity)-(Number(b.wishTarget)||Infinity):rank[wishPriority18(a)]-rank[wishPriority18(b)]||norm(a.series||a.title).localeCompare(norm(b.series||b.title),'fr',{numeric:true})||(+a.volume||0)-(+b.volume||0));}
function safeBuyLink18(s){try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch(e){return '';}}
function renderWishlist18(){const root=$('#v-wish');if(!root)return;root.classList.toggle('nul425',!books.some(b=>b.wish));const rows=wishRows18(),all=books.filter(b=>b.wish),priced=all.filter(b=>Number(b.wishTarget)>0),total=priced.reduce((n,b)=>n+Number(b.wishTarget),0);root.innerHTML=`<div class="enhance-head"><h2>Liste de souhaits <span class="badge">${all.length}</span></h2><button type="button" class="btn p" id="wishNew">Ajouter un souhait</button></div><p class="hint">Budget cible renseigné : ${total.toFixed(2)} € pour ${priced.length} souhait(s). Les prix et liens sont saisis par vous, sans suivi automatique.</p><div class="enhance-filters"><input class="fld" id="wishSearch" aria-label="Rechercher dans les souhaits" value="${esc(WISH18.q)}" placeholder="Rechercher"><select class="fld" id="wishPriority" aria-label="Filtrer par priorité"><option value="">Toutes priorités</option><option value="high" ${WISH18.priority==='high'?'selected':''}>Haute</option><option value="normal" ${WISH18.priority==='normal'?'selected':''}>Normale</option><option value="low" ${WISH18.priority==='low'?'selected':''}>Basse</option></select><select class="fld" id="wishSort" aria-label="Trier les souhaits"><option value="priority">Priorité puis série</option><option value="title" ${WISH18.sort==='title'?'selected':''}>Titre</option><option value="price" ${WISH18.sort==='price'?'selected':''}>Prix cible</option></select></div><div class="enhance-grid">${rows.slice(0,WISH18.limit).map(b=>{const dup=wishDuplicates18(b),url=safeBuyLink18(b.wishLink);return `<article class="enhance-card"><div class="enhance-cover">${coverHTML(b)}</div><div><h3 data-no-i18n>${esc(dispTitle(b))}</h3><p data-no-i18n>${esc(b.author)}${b.series?' · '+esc(b.series)+(b.volume?' · '+b.volume:''):''}</p><span class="badge">${{high:'Haute',normal:'Normale',low:'Basse'}[wishPriority18(b)]}</span>${b.wishTarget?`<span class="badge">${Number(b.wishTarget).toFixed(2)} €</span>`:''}<p data-no-i18n>${esc(b.wishReason||'')}</p>${dup.length?`<p class="badge k">${dup.some(o=>!o.wish)?'Déjà possédé':'Déjà souhaité'}</p>`:''}<div class="btns"><button type="button" class="btn s sm" data-wish-edit="${b.id}">Modifier</button><button type="button" class="btn p sm" data-wish-buy="${b.id}">Acheté › Ranger</button>${url?`<a class="btn s sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Lien d’achat</a>`:''}<button type="button" class="btn s sm" data-wish-delete="${b.id}">Supprimer</button></div></div></article>`;}).join('')||'<p>Aucun souhait.</p>'}</div>${rows.length>WISH18.limit?'<button type="button" class="btn s" id="wishMore">Afficher davantage</button>':''}${all.length?'':vide425('Aucun souhait pour l’instant','Notez ici les livres à lire plus tard ou à se faire offrir.','wish')}`;
 $('#wishNew').onclick=()=>openWishForm18();$('#wishSearch').onchange=e=>{WISH18.q=e.target.value;WISH18.limit=60;renderWishlist18();};$('#wishPriority').onchange=e=>{WISH18.priority=e.target.value;renderWishlist18();};$('#wishSort').onchange=e=>{WISH18.sort=e.target.value;renderWishlist18();};if($('#wishMore'))$('#wishMore').onclick=()=>{WISH18.limit+=60;renderWishlist18();};root.onclick=async e=>{const a=e.target.closest('[data-wish-edit],[data-wish-buy],[data-wish-delete]');if(!a)return;const id=a.dataset.wishEdit||a.dataset.wishBuy||a.dataset.wishDelete,b=books.find(b=>b.id===id);if(a.dataset.wishEdit){NAV.list=wishRows18().map(b=>b.id);openBook(id,false,true);}else if(a.dataset.wishBuy)openWishPurchase18(b);else await deleteBooks([id],'Souhait supprimé');};
}
function wishFields18(b){return `<div class="step">Liste de souhaits</div><div class="g2"><div><label class="l">Priorité</label><select class="fld" id="eWishPriority">${[['high','Haute'],['normal','Normale'],['low','Basse']].map(([k,v])=>`<option value="${k}" ${wishPriority18(b)===k?'selected':''}>${v}</option>`).join('')}</select></div><div><label class="l">Prix cible (€)</label><input class="fld" type="number" min="0" step="0.01" id="eWishTarget" value="${esc(b.wishTarget??'')}"></div></div><label class="l">Motif du souhait</label><input class="fld" id="eWishReason" value="${esc(b.wishReason||'')}"><label class="l">Lien d’achat facultatif</label><input class="fld" type="url" id="eWishLink" value="${esc(b.wishLink||'')}"><p class="hint">Les prix et liens ne sont pas vérifiés automatiquement.</p>${wishDuplicates18(b).length?'<p class="badge k">Livre déjà possédé ou déjà souhaité : vérifiez avant d’acheter.</p>':''}`;}
function readWishFields18(b){if(!$('#eWishPriority'))return;const price=$('#eWishTarget').value.trim();b.wishPriority=$('#eWishPriority').value;b.wishTarget=price===''?null:clamp(Number(price)||0,0,100000);b.wishReason=$('#eWishReason').value.trim();b.wishLink=safeBuyLink18($('#eWishLink').value.trim());}
function openWishForm18(){openModal(`<div class="dhead"><h3>Ajouter un souhait</h3><button class="x" data-close>×</button></div><div class="mbody"><label class="l">Titre</label><input class="fld" id="wishTitle"><label class="l">Auteur</label><input class="fld" id="wishAuthor"><div class="g2"><div><label class="l">Série</label><input class="fld" id="wishSeries"></div><div><label class="l">Tome</label><input class="fld" type="number" min="1" id="wishVolume"></div></div><label class="l">ISBN</label><input class="fld" id="wishISBN">${wishFields18({})}<button type="button" class="btn p" id="wishCreate">Ajouter un souhait</button><p id="wishMsg" aria-live="polite"></p></div>`,'sm');$('#wishCreate').onclick=async()=>{const create=$('#wishCreate');if(create.disabled)return;const b=newBook({title:$('#wishTitle').value.trim(),author:$('#wishAuthor').value.trim(),series:$('#wishSeries').value.trim(),volume:parseInt($('#wishVolume').value)||null,isbn:$('#wishISBN').value.trim(),wish:true,caseId:null,position:null});if(!b.title){$('#wishMsg').textContent='Le titre est obligatoire';return;}readWishFields18(b);const dup=wishDuplicates18(b);if(dup.length&&!await ask312('Ce livre est déjà possédé ou souhaité. Ajouter quand même ?'))return;create.disabled=true;try{await range351(b);await saveBook(b);closeModal();renderAll();setView('wish');}finally{if(create.isConnected)create.disabled=false;}};}
function openWishPurchase18(b){if(!b?.wish)return;const owned=wishDuplicates18(b).filter(o=>!o.wish);const pl351=purchasePlace351(b);openModal(`<div class="dhead"><h3>Acheté › Ranger</h3><button class="x" data-close>×</button></div><div class="mbody"><h3 data-no-i18n>${esc(dispTitle(b))}</h3>${owned.length?'<p class="badge k">Ce livre est déjà possédé. Vérifiez l’édition.</p>':''}<label class="l">Meuble</label><select class="fld" id="purchaseCase" data-no-i18n>${cases.map(c=>`<option value="${c.id}"${c.id===pl351.caseId?' selected':''}>${esc(c.name)}</option>`).join('')}<option value="__new">Nouveau meuble…</option></select><label class="l">Étagère</label><input class="fld" type="number" min="1" max="15" value="${pl351.row||1}" id="purchaseRow"><label class="l">Position (vide = à la fin)</label><input class="fld" type="number" min="1" id="purchasePos" value="${pl351.pos||''}"><label class="l">Prix payé (€), facultatif</label><input class="fld" type="number" min="0" step=".01" id="purchasePrice"><button type="button" class="btn p" id="purchaseSave">Ranger le livre acheté</button></div>`,'sm');$('#purchaseSave').onclick=async()=>{if(owned.length&&!await ask312('Ranger un exemplaire supplémentaire ?'))return;if(!await safetyPoint18('Avant achat et rangement'))return;let cid=$('#purchaseCase').value;if(cid==='__new'){const name=prompt('Nom du nouveau meuble :','Nouveau meuble');if(!name)return;cid=(await newCase(name)).id;}const row=clamp(parseInt($('#purchaseRow').value)||1,1,15),pos=parseInt($('#purchasePos').value)||null,price=$('#purchasePrice').value.trim(),c=cases.find(c=>c.id===cid);bought366(b,price);b.caseId=cid;b.row=row;b.addedAt=Date.now();const list=books.filter(o=>o.id!==b.id&&o.caseId===cid&&(o.row||1)===row&&!o.wish).sort((a,c)=>(a.position||999)-(c.position||999));list.splice(pos?clamp(pos-1,0,list.length):list.length,0,b);list.forEach((o,i)=>o.position=i+1);if(c&&c.rows<row){c.rows=row;await DB.put('cases',c);}await DB.putMany('books',list);await saveBook(b);closeModal();renderAll();openBook(b.id,false,true);toast('Ajouté à votre collection');};}
function safetyDB18(){if(SAFETY18.db)return Promise.resolve(SAFETY18.db);return new Promise((resolve,reject)=>{const req=indexedDB.open('SCANLY_SafetyPoints',1);req.onupgradeneeded=()=>req.result.createObjectStore('points',{keyPath:'id'});req.onsuccess=()=>{SAFETY18.db=req.result;req.result.onversionchange=()=>req.result.close();resolve(req.result);};req.onerror=()=>reject(req.error);});}
async function safetyPoint18(label,mandatory=true){if(SAFETY18.restoring)return true;const task=SAFETY18.queue.then(async()=>{try{const db=await safetyDB18(),point={id:Date.now()+'_'+uid(),at:Date.now(),label,version:VERSION,books:await DB.allRaw('books'),cases:await DB.allRaw('cases'),imports:await DB.allRaw('imports'),trash:await DB.allRaw('trash'),seriesMeta:JSON.parse(JSON.stringify(SMETA)),theme};await new Promise((resolve,reject)=>{const tx=db.transaction('points','readwrite'),store=tx.objectStore('points');store.put(point);const req=store.getAll();req.onsuccess=()=>req.result.sort((a,b)=>b.at-a.at).slice(3).forEach(p=>store.delete(p.id));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});return true;}catch(e){return mandatory?await ask312('Point de restauration impossible (stockage plein ou indisponible). Continuer sans cette protection ?'):false;}});SAFETY18.queue=task.catch(()=>{});return task;}
async function openSafety18(){const db=await safetyDB18();const points=await new Promise((resolve,reject)=>{const r=db.transaction('points').objectStore('points').getAll();r.onsuccess=()=>resolve(r.result.sort((a,b)=>b.at-a.at));r.onerror=()=>reject(r.error);});openModal(`<div class="dhead"><h3>Points de restauration</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Trois états complets sont conservés sur cet appareil, hors synchronisation. Restaurer remplace la bibliothèque locale. Une sauvegarde exportée reste recommandée.</p><button type="button" class="btn s" id="safetyNew">Créer un point maintenant</button>${points.map((p,i)=>`<div class="enhance-result"><b>${esc(p.label)}</b><p>${new Date(p.at).toLocaleString('fr-FR')} · ${p.books.length} livres</p><button type="button" class="btn s" data-safety="${i}">Restaurer</button></div>`).join('')||'<p>Aucun point disponible.</p>'}</div>`);$('#safetyNew').onclick=async()=>{if(await safetyPoint18('Point manuel'))openSafety18();};$$('[data-safety]').forEach(btn=>btn.onclick=async()=>{const p=points[+btn.dataset.safety];if(!await ask312('Remplacer la bibliothèque locale par ce point de restauration ?'))return;if(!await safetyPoint18('Avant restauration'))return;if(SY.busy)return toast('Termine la synchronisation avant de restaurer.');clearTimeout(SY.timer);localStorage.setItem('scanly_sync_auto','0');SAFETY18.restoring=true;try{await new Promise((resolve,reject)=>{const tx=DB.db.transaction(['books','cases','imports','trash'],'readwrite');for(const k of ['books','cases','imports','trash']){const st=tx.objectStore(k);st.clear();(p[k]||[]).forEach(o=>st.put(o));}tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});SMETA=p.seriesMeta||{};localStorage.setItem('scanly_series',JSON.stringify(SMETA));if(p.theme&&THEMES[p.theme]){theme=p.theme;localStorage.setItem('scanly_theme',theme);rt=activeTheme();applyTheme();}await load();SEL.clear();SY.dirty=true;SY.last=null;UNDO.stack=[];UNDO.redo=[];persistUndo();closeModal();renderAll();toast('Bibliothèque restaurée. Vérifiez avant de synchroniser.');}finally{SAFETY18.restoring=false;}});}
function toolSaveNext18(b,kind,selector){const save=$(selector);if(!save)return;const list=toolList(b,kind),id=list[list.indexOf(b.id)+1];const btn=document.createElement('button');btn.type='button';btn.className='btn p';btn.id='toolSaveNext';btn.textContent='Enregistrer et suivant';btn.disabled=!id||save.disabled;save.after(btn);const observer=new MutationObserver(()=>btn.disabled=!id||save.disabled);observer.observe(save,{attributes:true,attributeFilter:['disabled']});const prev=modalExtraCleanup;modalExtraCleanup=()=>{prev?.();observer.disconnect();};btn.onclick=async()=>{if(btn.disabled)return;btn.disabled=true;const old=b.updatedAt;try{await save.onclick?.({currentTarget:save,target:save});if(b.updatedAt===old&&!(!save.isConnected&&books.some(o=>o.id===b.id)))return;modalLeaveGuard=null;closeModal();NAV.cur=id;openBook(id,false,true);await openBookTool(books.find(o=>o.id===id),kind);}finally{if(btn.isConnected)btn.disabled=!id||save.disabled;}};}
function nextCompare18(b,kind){const src=b.spineImg;if(!src)return;const image=$('#qePrev')||$('#spI');if(!image)return;const wrapper=document.createElement('details');wrapper.className='enhance-compare';wrapper.innerHTML=`<summary>Comparer avant / après</summary><div class="enhance-compare-grid"><div><p>Avant</p><img src="${src}"></div><div><p>Aperçu</p><img id="compareAfter18" src="${image.src}"></div></div>`;$('#mbox .mbody').prepend(wrapper);const obs=new MutationObserver(()=>{const after=$('#compareAfter18');if(after)after.src=image.src;});obs.observe(image,{attributes:true,attributeFilter:['src']});const prev=modalExtraCleanup;modalExtraCleanup=()=>{prev?.();obs.disconnect();};}
async function photoQuality18(src){const im=await srcToImg(src),w=imgW(im),h=imgH(im),c=document.createElement('canvas'),k=Math.min(1,800/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);const data=x.getImageData(0,0,c.width,c.height).data,gray=i=>(data[i]*.299+data[i+1]*.587+data[i+2]*.114);let n=0,sum=0,sum2=0,glare=0;for(let y=1;y<c.height-1;y+=2)for(let a=1;a<c.width-1;a+=2){const i=(y*c.width+a)*4,g=gray(i),lap=gray(i-4)+gray(i+4)+gray(i-c.width*4)+gray(i+c.width*4)-4*g;n++;sum+=lap;sum2+=lap*lap;if(g>248)glare++;}const variance=n?sum2/n-(sum/n)**2:0;return {w,h,blur:variance<35,glare:n?glare/n:0,low:w<1000||h<400,wide:w/Math.max(1,h)>4,variance};}
async function checkPhotos18(urls){const warnings=[];for(let i=0;i<urls.length;i++){try{const q=await photoQuality18(urls[i]),r=[];if(q.low)r.push('résolution limitée');if(q.blur)r.push('netteté possiblement insuffisante');if(q.wide)r.push('photo très large : plusieurs clichés rapprochés peuvent aider');if(q.glare>.2)r.push('zones très claires : vérifier les reflets');if(r.length)warnings.push(`Photo ${i+1} (${q.w} × ${q.h}) : ${r.join(', ')}`);}catch(e){warnings.push(`Photo ${i+1} : contrôle impossible`);}}return !warnings.length||await ask312(warnings.join('\n')+'\n\nContrôle indicatif, sans garantie. Continuer le scan ?');}
function enhanceModal18(){const body=$('#mbox .mbody');if(!body)return;body.classList.add('enhanced-tools');body.querySelectorAll('p.hint').forEach(p=>{if(p.textContent.length<140||p.closest('details'))return;const d=document.createElement('details');d.className='enhance-help';const summary=document.createElement('summary');summary.textContent='Aide';p.before(d);d.append(summary,p);});
 /* V2.20 : les boutons d'action sont DÉPLACÉS (et non copiés) dans la barre fixe : une seule commande par action. */
 const actions=['#qeOk','#straightRun','#straightSave','#spOk','#cropApply','#ogRep','#ogAdd','#zoneApply','#rrApply','#purchaseSave','#filterReset19','#filterApply19','#toolSaveNext'].map(sel=>$(sel)).filter(Boolean);
 const old=$('#mbox .tool-action-dock');if(!actions.length){old?.remove();return;}
 const dock=document.createElement('div');dock.className='tool-action-dock';const sources=new Set();
 const isCancel=el=>el.tagName==='BUTTON'&&!el.classList.contains('x')&&(el.hasAttribute('data-close')||el.dataset.dockCancel==='1');
 let cancel=old?[...old.children].find(isCancel):null;
 actions.forEach(a=>{const parent=a.parentElement;if(parent&&parent!==old)sources.add(parent);});
 for(const parent of sources){const c=[...parent.querySelectorAll(':scope > button')].find(isCancel);if(c){if(!cancel)cancel=c;else if(c!==cancel)c.remove();}}
 if(!cancel){cancel=document.createElement('button');cancel.type='button';cancel.className='btn s';cancel.textContent='Annuler';cancel.setAttribute('data-close','');}
 cancel.dataset.dockCancel='1';dock.appendChild(cancel);const spacer=document.createElement('span');spacer.className='tsp';dock.appendChild(spacer);
 actions.forEach(a=>dock.appendChild(a));
 for(const parent of sources){if(![...parent.children].some(el=>!el.classList.contains('tsp')&&el.style.display!=='none'))parent.remove();}
 old?.remove();$('#mbox').appendChild(dock);}

function attachToolEnhance18(b,kind){const selector={quad:'#qeOk',straight:'#straightSave',split:'#spOk',cover:'#cropApply',back:'#cropApply',origin:'#ogRep'}[kind];if(selector)toolSaveNext18(b,kind,selector);if(kind==='quad')nextCompare18(b,kind);enhanceModal18();}
function holdDelay18(){return {short:450,normal:600,long:900}[localStorage.getItem('scanly_hold_delay')]||600;}
async function editionPicker18(b){const original=JSON.parse(JSON.stringify(b));openModal(`<div class="dhead"><h3>Choisir une édition</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Vérifiez titre, tome, éditeur, année et ISBN. Une couverture personnelle reste protégée. Aucune édition n’est appliquée automatiquement.</p><div class="g2"><div><label class="l">Série à conserver ou corriger</label><input class="fld" id="editionSeries" value="${esc(b.series||'')}"></div><div><label class="l">Tome lu sur l’édition (ne pas déduire)</label><input class="fld" type="number" min="1" id="editionVolume" value="${b.volume||''}"></div></div><div id="editionRows" aria-live="polite">Recherche…</div></div>`);try{let items=await gBooks(b.isbn?'isbn:'+b.isbn:'intitle:'+b.title+(b.author?' inauthor:'+b.author:''),8);const rows=items.map(it=>{const v=it.volumeInfo||{},ids=v.industryIdentifiers||[];return {it,title:v.title,subtitle:v.subtitle,author:(v.authors||[]).join(', '),publisher:v.publisher,year:v.publishedDate,isbn:(ids.find(x=>x.type==='ISBN_13')||ids[0])?.identifier,cover:v.imageLinks?.thumbnail||v.imageLinks?.smallThumbnail,source:'Google Books'};});if(b.isbn){const ol=await olByIsbn(b.isbn);if(ol)rows.push({title:ol.title,subtitle:ol.subtitle,author:(ol.author_name||[]).join(', '),publisher:(ol.publisher||[])[0],year:ol.publish_year?.[0],isbn:b.isbn,cover:ol.coverUrl,source:'Open Library',ol});}const root=$('#editionRows');if(!root)return;root.innerHTML=(items.length?logo379():'')+rows.map((r,i)=>`<article class="enhance-card"><img src="${esc((r.cover||'').replace('http:','https:'))}" style="max-width:90px;max-height:130px;object-fit:contain" alt=""><div data-no-i18n><h3>${esc(r.title)}</h3><p>${esc(r.subtitle||'')}<br>${esc(r.author)}<br>${esc(r.publisher||'')} · ${esc(r.year||'')}<br>ISBN ${esc(r.isbn||'')} · ${r.source}${r.it?' · '+lien379(r.it.id):''}</p></div><button type="button" class="btn s" data-edition="${i}">Choisir cette édition</button></article>`).join('')||'<p>Aucune édition trouvée. Vérifiez l’ISBN ou utilisez la BnF.</p>';root.onclick=async e=>{const btn=e.target.closest('[data-edition]');if(!btn)return;const r=rows[+btn.dataset.edition];if(!await ask312('Remplacer les informations bibliographiques par cette édition ? Notes, statut et emplacement sont conservés.'))return;if(!await safetyPoint18('Avant choix d’édition'))return;if(r.it){applyGB(b,r.it,true);b.title=r.title||b.title;}else{for(const k of ['title','author','publisher','isbn'])if(r[k])b[k]=r[k];if(r.year)b.year=parseInt(r.year)||b.year;if(r.ol.number_of_pages_median)b.pages=r.ol.number_of_pages_median;if(!b.coverManual&&r.cover)b.cover=r.cover;}b.series=$('#editionSeries').value.trim();b.volume=parseInt($('#editionVolume').value)||null;b.editionSource=r.source;b.unknown=false;await saveBook(b);closeModal();renderAll();openBook(b.id,false,true);};}catch(e){if($('#editionRows'))$('#editionRows').textContent=e.message;}}

/* V2.19: compact filters, ISBN form autofill and short grounded story preview. */
function filterCount19(){return ['type','status','author','genre','format'].filter(k=>F[k]).length+(F.sort!=='shelf'?1:0);}
function renderCompactFilters19(){const btn=$('#filtersOpen19');if(!btn)return;const n=filterCount19();btn.innerHTML=document.documentElement.classList.contains('kid337')?`<span>${T28('Tout afficher')}</span> <span aria-hidden="true">✕</span>`:`<span>Filtres</span>${n?` <b class="filter-count19">${n}</b>`:''} <span aria-hidden="true">▾</span>`;btn.title=n?['type','status','author','genre','format'].filter(k=>F[k]).map(k=>k==='format'?(FORMATS323.find(f=>(f[0]||'papier')===F.format)||[,F.format])[1]:F[k]).join(' · '):'Type, format, statut, auteur, genre et tri';btn.classList.toggle('active',n>0);$('#filterClear19').hidden=!n;const select=$('#viewCompact19');if(select){const active=$('#viewSeg button.on');if(active)select.value=active.dataset.v;}}
function openFilters19(){const count=filterCount19(),types=TYPES.filter(t=>books.some(b=>b.type===t)),authors=[...new Set(books.flatMap(b=>(b.author||'').split(',').map(s=>s.trim()).filter(Boolean)))].sort((a,b)=>a.localeCompare(b,'fr')),genres=[...new Set(books.map(b=>b.genre).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
 openModal(`<div class="dhead"><h3>Filtres</h3><button class="x" data-close>×</button></div><div class="mbody filter-panel19"><p class="hint">Les filtres se combinent. Appliquer met à jour la vue sans modifier les livres.</p><details open><summary>Type de livre</summary><select class="fld" id="filterType19"><option value="">Tous les types</option>${types.map(t=>`<option value="${esc(t)}" ${F.type===t?'selected':''}>${esc(t)} (${books.filter(b=>b.type===t&&!b.wish).length})</option>`).join('')}</select></details><details ${F.format?'open':''}><summary>Format (papier, numérique, audio)</summary><select class="fld" id="filterFormat323"><option value="">Tous les formats</option>${FORMATS323.map(([v,t,i])=>{const k=v||'papier',n=books.filter(b=>!b.wish&&fmtOf323(b)===k).length;return `<option value="${k}" ${F.format===k?'selected':''}>${i} ${t} (${n})</option>`;}).join('')}</select></details><details ${F.status?'open':''}><summary>Lecture et statut</summary><select class="fld" id="filterStatus19">${$('#fStatus').innerHTML}</select></details><details ${F.author||F.genre?'open':''}><summary>Auteur et genre</summary><label class="l">Rechercher un auteur</label><input class="fld" id="filterAuthorSearch19" placeholder="Nom de l’auteur"><label class="l">Auteur</label><select class="fld" id="filterAuthor19">${opt(authors,'Tous auteurs',F.author)}</select><label class="l">Genre</label><select class="fld" id="filterGenre19">${opt(genres,'Tous genres',F.genre)}</select></details><details ${F.sort!=='shelf'?'open':''}><summary>Ordre d’affichage</summary><select class="fld" id="filterSort19">${$('#fSort').innerHTML}</select></details><div class="btns"><button type="button" class="btn s" id="filterReset19">Réinitialiser</button><button type="button" class="btn p" id="filterApply19">Appliquer les filtres</button></div></div>`,'sm');$('#filterStatus19').value=F.status;$('#filterSort19').value=F.sort;$$('#filterAuthor19 option,#filterGenre19 option').filter(o=>o.value).forEach(o=>o.setAttribute('data-no-i18n',''));
 $('#filterAuthorSearch19').oninput=e=>{const q=textNorm18(e.target.value),cur=$('#filterAuthor19').value;$('#filterAuthor19').innerHTML=opt(authors.filter(a=>textNorm18(a).includes(q)||a===cur),'Tous auteurs',cur);$$('#filterAuthor19 option').filter(o=>o.value).forEach(o=>o.setAttribute('data-no-i18n',''));};
 $('#filterReset19').onclick=()=>{$('#filterType19').value='';$('#filterStatus19').value='';$('#filterAuthorSearch19').value='';$('#filterAuthor19').innerHTML=opt(authors,'Tous auteurs','');$('#filterGenre19').value='';$('#filterFormat323').value='';$('#filterSort19').value='shelf';};
 $('#filterApply19').onclick=()=>{Object.assign(F,{type:$('#filterType19').value,status:$('#filterStatus19').value,author:$('#filterAuthor19').value,genre:$('#filterGenre19').value,format:$('#filterFormat323').value,sort:$('#filterSort19').value});$('#fStatus').value=F.status;$('#fSort').value=F.sort;if(F.status==='__wish'&&!CAM.ghost){CAM.ghost=true;localStorage.setItem('scanly_ghost','1');}closeModal();renderAll();};
}
function setupCompactFilters19(){const toolbar=$('.toolbar'),view=$('#viewSeg');const stash=document.createElement('div');stash.id='filterLegacy19';stash.hidden=true;[...toolbar.children].filter(e=>e!==view).forEach(e=>stash.appendChild(e));toolbar.appendChild(stash);const mobile=document.createElement('select');mobile.id='viewCompact19';mobile.className='tsel';mobile.setAttribute('aria-label','Vue');mobile.innerHTML=[...view.querySelectorAll('button')].map(b=>`<option value="${b.dataset.v}">${b.textContent}</option>`).join('');view.after(mobile);mobile.onchange=e=>setView(e.target.value);const actions=document.createElement('div');actions.className='filter-actions19';actions.innerHTML='<button type="button" class="btn s" id="filtersOpen19" aria-label="Ouvrir les filtres">Filtres ▾</button><button type="button" class="btn s" id="filterClear19" aria-label="Effacer les filtres" hidden>×</button>';toolbar.appendChild(actions);$('#filtersOpen19').onclick=openFilters19;$('#filterClear19').onclick=()=>{Object.assign(F,{type:'',status:'',author:'',genre:'',format:'',sort:'shelf'});$('#fStatus').value='';$('#fSort').value='shelf';renderAll();};renderCompactFilters19();}
setupCompactFilters19();
const isbnFieldMap19={title:'#eTitle',author:'#eAuthor',series:'#eSeries',volume:'#eVol',publisher:'#ePub',year:'#eYear',pages:'#ePages',genre:'#eGenre',type:'#eType',price:'#ePrice'};
function bindISBNForm19(b,isNew){const input=$('#eIsbn'),status=$('#isbnStatus19'),button=$('#bIsbnUpd');if(!input)return;let timer=null,seq=0,last='',pending=null,disposed=false;const bg={want:false};
 const valid=()=>SCANLY_SOURCES.validISBN(cleanIsbn(input.value)),active=()=>!disposed&&input.isConnected&&$('#drawer').classList.contains('on')&&(isNew||NAV.cur===b.id);
 const msg=s=>{if(active())status.textContent=s;};
 const lookup=async(raw,force=false)=>{const code=cleanIsbn(raw);if(!SCANLY_SOURCES.validISBN(code)){msg(code?'ISBN invalide : vérifiez les 10 ou 13 caractères et la clé de contrôle.':'');return false;}if(!force&&last===code)return true;last=code;const token=++seq,snapshot=Object.fromEntries(Object.entries(isbnFieldMap19).map(([k,s])=>[k,$(s)?.value])),oldISBN=b.isbn,oldIdentity=summaryIdentity19(b);msg('Recherche automatique par ISBN…');button.disabled=true;const cov0=b.cover,desc0=b.description,job=act332('Recherche du livre',{job:true,hint:'Vous pouvez déjà enregistrer : la fiche se complètera toute seule.'});
 const task=(async()=>{try{const r=await isbnLookup(code,s=>{job.step(s);if(token===seq)msg(s);},{useAI:false,force});LK332.set(b,code);if(!r.errors?.length&&!isNew)vu434(b,code,r);
 if(bg.want&&books.some(x=>x.id===b.id)){await bgApply332(b,r,snapshot,code,cov0,desc0);return true;} // V3.32 : enregistrée pendant la recherche → complétée en arrière-plan
 if(!active()||token!==seq||cleanIsbn(input.value)!==code)return false;
 if(isNew&&!bookDirty&&!b.title){applyIsbn(b,r);b.isbn=code;newDone332(r);openBook(b,true);return true;} // V3.32 : nouveau livre pas encore touché → fiche complète (comme avant)
 if(isNew)newDone332(r);if(!r.found){last='';msg(r.errors?.length?'Recherche incomplète : '+r.errors.join(' · ')+'. Réessayez avec le bouton ISBN.':'Aucune notice exacte trouvée. Vérifiez l’ISBN ou réessayez. Aucun titre n’a été inventé.');return false;}const changed=[];
 for(const [k,sel] of Object.entries(isbnFieldMap19)){const el=$(sel),v=r[k];if(!el||v==null||v===''||el.value!==snapshot[k])continue;if(k==='type'&&![...el.options].some(o=>o.value===v))continue;if(k==='genre'&&el.tagName==='SELECT'&&![...el.options].some(o=>o.value===String(v))){const o=document.createElement('option');o.value=o.textContent=String(v);el.insertBefore(o,el.querySelector('option[value="__newGenre"]'));}el.value=String(v);changed.push(k);}
 input._isbnResult19={...r,priceApplied:changed.includes('price')};bookDirty=true;
 msg(changed.length?'Informations renseignées : '+r.sources.join(' + ')+'. Vérifiez puis Enregistrer.':'Notice trouvée. Vos modifications saisies pendant la recherche ont été conservées.');return true;
 }catch(e){if(token===seq){last='';msg('Recherche indisponible : '+e.message+'. Réessayez avec le bouton ISBN.');}return false;}finally{job.end();if(active()&&token===seq)button.disabled=false;}})();pending=task;await task;if(pending===task)pending=null;return true;};
 const schedule=()=>{clearTimeout(timer);seq++;last='';button.disabled=false;if($('#briefSummaryBox19'))$('#briefSummaryBox19').hidden=true;$('#bBriefSummary19')?.setAttribute('aria-expanded','false');if(!valid()){msg(input.value?'ISBN incomplet ou invalide.':'');return;}timer=setTimeout(()=>lookup(input.value),650);};
 input.addEventListener('input',schedule);input.addEventListener('change',()=>{clearTimeout(timer);if(valid())lookup(input.value);else msg('ISBN invalide.');});input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(timer);lookup(input.value,true);}});
 button.onclick=()=>{clearTimeout(timer);return lookup(input.value,true);};$('#bScanIsbn').onclick=()=>openBarcode(async code=>{if(!await askIsbnChange313(input.value,code))return;input.value=code;bookDirty=true;lookup(code,true);},'Scanner le code-barres');
 const save=$('#bSave'),originalSave=save.onclick;let saving=false;save.onclick=async(...args)=>{if(saving){toast(T28('Enregistrement en cours…'));return;}saving=true;save.classList.add('busy332');save.setAttribute('aria-busy','true');try{clearTimeout(timer);const code=cleanIsbn(input.value);if(valid()&&last!==code&&LK332.get(b)!==code)lookup(input.value);
 /* V3.32 : plus d'attente de la recherche (jusqu'à 1 min) : on enregistre ce qui est affiché, la recherche continue et complète le livre ensuite */
 const wait=!!pending;if(wait){bg.want=true;if(!$('#eTitle').value.trim())b.unknown=true;}
 if(!active()){NAV.after=null;return;}if(!isNew&&input._isbnResult19?.isbn===code&&bookDirty&&!await safetyPoint18('Avant enregistrement depuis ISBN'))return;const res=await originalSave(...args);
 if(wait&&pending&&books.some(x=>x.id===b.id))toast(T28(isNew?'Livre ajouté':'Enregistré')+'. '+T28('La recherche continue : la fiche se complètera toute seule.'),5000);return res;}finally{saving=false;save.classList.remove('busy332');save.removeAttribute('aria-busy');}};
 const prev=drawerCleanup19;drawerCleanup19=()=>{prev?.();disposed=true;clearTimeout(timer);seq++;};
 if(valid()&&(b.title&&b.author||dejaVu434(b,cleanIsbn(input.value))))last=cleanIsbn(input.value);
 if(valid()&&(!b.title||!b.author)&&last!==cleanIsbn(input.value)&&LK332.get(b)!==cleanIsbn(input.value)){timer=setTimeout(()=>lookup(input.value),isNew&&!b.title?0:650);}
}
let drawerCleanup19=null;
/* V4.34 : les bases n'ont ni titre ni auteur pour cet ISBN → retenu dans le livre, pas relancé à chaque ouverture (nouvel essai 60 jours plus tard, ou par le bouton) */
const dejaVu434=(b,code)=>!!(b.isbnVu434&&b.isbnVu434.i===code&&Date.now()-b.isbnVu434.at<60*864e5);
function vu434(b,code,r){if((!b.title&&r.title)||(!b.author&&r.author)||(b.title&&b.author)||!books.some(x=>x.id===b.id))return;b.isbnVu434={i:code,at:Date.now()};J324(b.id,()=>DB.put('books',b)).catch(()=>{});}
/* V3.13 : dimensions réelles du livre en cm (hauteur, largeur, épaisseur) ; virgule ou point acceptés ; utilisées pour la 3D (bookDims, dims64) */
function dimOf313(v){const x=parseFloat(String(v??'').replace(',','.').replace(/[^0-9.]/g,''));return isFinite(x)&&x>0&&x<200?Math.round(x*10)/10:null;}
function dimTxt313(v){return v?String(v).replace('.',','):'';}
/* V3.13 : un ISBN déjà présent (saisi, scanné ou mis automatiquement) peut être remplacé par un code scanné, après confirmation */
function sameIsbn313(a,b){const x=cleanIsbn(a||''),y=cleanIsbn(b||'');if(!x||!y)return x===y;try{if(SCANLY_SOURCES.validISBN(x)&&SCANLY_SOURCES.validISBN(y))return SCANLY_SOURCES.isbn13(x)===SCANLY_SOURCES.isbn13(y);}catch(e){}return x===y;}
async function askIsbnChange313(oldIsbn,newIsbn){if(!cleanIsbn(oldIsbn||'')||sameIsbn313(oldIsbn,newIsbn))return true;return await ask312(T28('Êtes-vous sûr de vouloir changer ce numéro ?')+'\n'+String(oldIsbn).trim()+' → '+cleanIsbn(newIsbn),{ok:'Changer le numéro',danger:false});}
function isbnChange313(b,nw){if(sameIsbn313(b.isbn,nw))return;if(b.isbn)b.isbnOld313=b.isbn;b.isbn=nw;delete b.isbnVerified19;const el=$('#dBody #eIsbn');if(el&&$('#drawer').classList.contains('on')&&$('#dBody').dataset.bid79===b.id){el.value=nw;bookDirty=true;}}
function summaryIdentity19(b){return [cleanIsbn(b.isbn||''),textNorm18(b.title),textNorm18(b.author),b.volume||''].join('|');}
function plainDescription19(s){const doc=new DOMParser().parseFromString(String(s||''),'text/html');return (doc.body.textContent||'').replace(/\s+/g,' ').trim();}
function briefExcerpt19(s){const words=plainDescription19(s).split(/\s+/).filter(Boolean);return words.slice(0,45).join(' ')+(words.length>45?'…':'');}
async function showBriefSummary19(b,isNew){const box=$('#briefSummaryBox19'),button=$('#bBriefSummary19');if(!box)return;if(!box.hidden){box.hidden=true;button.setAttribute('aria-expanded','false');return;}box.hidden=false;button.setAttribute('aria-expanded','true');const title=$('#eTitle')?.value.trim()||b.title,author=$('#eAuthor')?.value.trim()||b.author,isbn=cleanIsbn($('#eIsbn')?.value||b.isbn),volume=parseInt($('#eVol')?.value)||null,identity=summaryIdentity19({title,author,isbn,volume}),lang=window.SCANLY_I18N?.get()||'fr';
 if(b.briefSummary19&&b.briefSummaryIdentity19===identity&&b.briefSummaryLang19===lang){box.textContent=b.briefSummary19;return;}button.disabled=true;box.textContent='Recherche d’un aperçu court, sans révéler la fin…';const current=()=>box.isConnected&&$('#drawer').classList.contains('on')&&summaryIdentity19({title:$('#eTitle')?.value,author:$('#eAuthor')?.value,isbn:$('#eIsbn')?.value,volume:parseInt($('#eVol')?.value)||null})===identity;
 try{let description=$('#eIsbn')?._isbnResult19?.isbn===isbn?$('#eIsbn')._isbnResult19.description||'':summaryIdentity19(b)===identity?b.description||'':'';if(!description){if(SCANLY_SOURCES.validISBN(isbn)){const r=await isbnLookup(isbn,null,{useAI:false});description=r.description||'';}else if(title){const rows=await gBooks('intitle:'+title+(author?' inauthor:'+author:''),5);const it=rows.find(it=>textNorm18(it.volumeInfo?.title)===textNorm18(title)&&(!author||sim(author,(it.volumeInfo?.authors||[]).join(' '))>.6)&&volMatch((it.volumeInfo?.title||'')+' '+(it.volumeInfo?.subtitle||''),volume));description=it?.volumeInfo?.description||'';}}
 if(!current())return;const text=plainDescription19(description);if(!text){box.textContent='Résumé non disponible pour cette édition. Aucune histoire n’a été inventée.';return;}let summary='';if(cfg.key){try{const response=await gemini([{text:`À partir uniquement de la description ci-dessous, rédige un aperçu de l’histoire en 2 phrases et 45 mots maximum, dans la langue ${lang}. Ne révèle ni dénouement ni retournement majeur. Ne complète pas avec tes connaissances. Si ce n’est pas une fiction, présente brièvement le sujet. JSON {"resume":"..."}. Description : ${text.slice(0,6000)}`}],{task:'resume',json:true,think:'low',timeout:45000});summary=String(response?.resume||'').trim();if(summary.split(/\s+/).length>45)summary=briefExcerpt19(summary);}catch(e){summary='';}}
 if(!current())return;if(!summary){box.textContent='Aperçu de la description : '+briefExcerpt19(text);return;}box.textContent=summary;b.briefSummary19=summary;b.briefSummaryIdentity19=identity;b.briefSummaryLang19=lang;if(!isNew&&!bookDirty&&summaryIdentity19(b)===identity)await saveBook(b);else bookDirty=true;
 }catch(e){if(current())box.textContent='Résumé indisponible : '+e.message;}finally{if(button.isConnected)button.disabled=false;}
}

async function prepareToolBook(){if(!bookDirty)return true;if(!await ask312('Enregistrer les modifications de la fiche avant d’ouvrir cet outil ? Annuler reste sur la fiche.'))return false;const save=$('#bSave');if(save?.onclick)await save.onclick();return !bookDirty;}
function toolList(b, kind){const list=(NAV.list||navList()).filter(id=>books.some(o=>o.id===id&&(['cover','back','bnf','zone'].includes(kind)||hasImg360(o, 'spineImg'))));if(!list.includes(b.id))list.unshift(b.id);return list;}
function toolNav(b,kind,guard=()=>true){
 const list=toolList(b,kind),at=list.indexOf(b.id),head=$('#mbox .dhead');if(!head)return;
 const n=document.createElement('div');n.className='tool-nav';n.innerHTML=`<button type="button" class="btn s sm" id="toolPrev" aria-label="Livre précédent" ${at>0?'':'disabled'}>‹</button><span>${at+1} / ${list.length}</span><button type="button" class="btn s sm" id="toolNext" aria-label="Livre suivant" ${at<list.length-1?'':'disabled'}>›</button>`;head.insertBefore(n,head.querySelector('[data-close]'));
 const navigate=async d=>{const id=list[at+d];if(!id||!guard())return;modalLeaveGuard=null;if(closeModal()===false)return;NAV.cur=id;openBook(id,false,true);await openBookTool(books.find(o=>o.id===id),kind);};
 $('#toolPrev').onclick=()=>navigate(-1);$('#toolNext').onclick=()=>navigate(1);
 const key=e=>{if(!n.isConnected||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();navigate(e.key==='ArrowRight'?1:-1);}};
 document.addEventListener('keydown',key,true);const prev=modalExtraCleanup;modalExtraCleanup=()=>{prev?.();document.removeEventListener('keydown',key,true);};
}
async function openBookTool(b,kind){
 if(!b)return;
 if(kind==='quad'){
  const imp=b.srcRef?.imp?imports.find(i=>i.id===b.srcRef.imp):null,hd=imp?.hd?.[b.srcRef?.pi]||imp?.photos?.[b.srcRef?.pi];
  const src=hd&&b.quad?hd:(b.spineOrig||b.spineImg),quad=hd&&b.quad?b.quad:(b.srcRef?.orig?b.quad:null);
  return openQuadEditor({src,quad,title:`Ajuster le détourage – ${dispTitle(b)}`,toolBook:b,onSave:async(qn,sp)=>{preserveSpine18(b);if(!(hd&&b.quad)&&!b.spineOrig)b.spineOrig=b.spineImg;if(!(hd&&b.quad))b.srcRef={orig:true};applySpine(b,sp,qn);b.okQuad=JSON.stringify(b.quad);await saveBook(b);renderAll();openBook(b.id,false,true);toast('Détourage enregistré');await openBookTool(b,'quad');}});
 }
 if(kind==='loupe')return openLoupe(b);
 if(kind==='origin')return openOrigin(b);
 if(kind==='split')return openSplit(b);
 if(kind==='cover')return openCoverTool(b);
 if(kind==='back')return openBackTool22(b);
 if(kind==='zone')return openZoneTool(b);
 if(kind==='bnf'){openBook(b.id,false,true);$('#bBnf').click();return;}
 if(kind==='straight'){
  openModal(`<div class="dhead"><h3 data-no-i18n>Redresser auto – ${esc(dispTitle(b))}</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Le résultat est un aperçu. Enregistrez pour l’appliquer à ce livre uniquement.</p><div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap"><div><p>Avant</p><img src="${spineURL(b)}" style="height:48vh;max-width:38vw;object-fit:contain"></div><div><p>Aperçu</p><img id="straightPreview" src="${spineURL(b)}" style="height:48vh;max-width:38vw;object-fit:contain"></div></div><div class="btns"><button type="button" class="btn s" id="straightRun">Redresser auto</button><button type="button" class="btn p" id="straightSave" disabled>Enregistrer</button></div><p id="straightMsg" class="hint" aria-live="polite"></p></div>`,'sm');
  let draft=null,busy=false;const guard=()=>!busy&&(!draft||confirm('Un aperçu non enregistré sera abandonné. Continuer ?'));modalLeaveGuard=guard;toolNav(b,'straight',guard);
  $('#straightRun').onclick=async()=>{const root=$('#straightPreview');busy=true;try{const copy=JSON.parse(JSON.stringify(b));await restraighten(copy);if(!root.isConnected)return;draft=copy;root.src=copy.spineImg;$('#straightSave').disabled=false;}catch(e){if(root.isConnected)$('#straightMsg').textContent=e.message;}finally{busy=false;}};
  $('#straightSave').onclick=async()=>{if(!draft||busy)return;if(!await safetyPoint18('Avant redressement'))return;busy=true;preserveSpine18(b);for(const k of ['spineImg','spineOrig','quad','srcRef','color','wU','hU'])if(k in draft)b[k]=draft[k];await saveBook(b);draft=null;busy=false;renderAll();toast('Tranche redressée');};attachToolEnhance18(b,'straight');return;
 }
}
/* V2.23 : dos du livre (4e de couverture) – photo personnelle, même réglage fin que la couverture */
function openBackTool22(b){
 openModal(`<div class="dhead"><h3 data-no-i18n>Dos du livre – ${esc(dispTitle(b))}</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Photographiez la 4e de couverture (résumé, prix, code-barres), puis place les 4 coins sur ses angles : l’image est redressée même si la photo est prise de biais.</p>${b.backCover?`<img src="${esc(b.backCover)}" alt="Dos du livre" style="max-height:48vh;max-width:100%;object-fit:contain;display:block;margin:0 auto 10px"><div class="btns"><button type="button" class="btn s" id="backCropCurrent">Rogner le dos actuel</button><button type="button" class="btn k" id="backRemove">Retirer le dos</button></div>`:''}<div class="btns"><label class="btn p" style="cursor:pointer">Choisir une photo<input type="file" id="backPick" accept="image/*" hidden></label><label class="btn g" style="cursor:pointer">${I424('cam')} Prendre une photo<input type="file" id="backCam" accept="image/*" capture="environment" hidden></label></div><p id="backMsg" class="hint"></p></div>`,'sm');toolNav(b,'back');
 const start=src=>openRectCrop({src,b,kind:'back',title:`Rogner le dos – ${dispTitle(b)}`,label:'Enregistrer le dos',onApply:async result=>{if(!await safetyPoint18('Avant ajout du dos du livre'))return;const im=await srcToImg(result.src);b.backCover=resize(im,1400,.9);b.backCoverOriginal=result.fullSrc;if(books.some(o=>o.id===b.id))await saveBook(b);renderAll();openBook(books.some(o=>o.id===b.id)?b.id:b,!books.some(o=>o.id===b.id),true);openBackTool22(b);toast('Dos du livre enregistré');}});
 const pick=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f);try{const im=await srcToImg(u);const c=document.createElement('canvas'),k=Math.min(1,3200/Math.max(imgW(im),imgH(im)));c.width=Math.round(imgW(im)*k);c.height=Math.round(imgH(im)*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);await start(c.toDataURL('image/jpeg',.94));}catch(err){toast('Image non lisible : '+err.message);}finally{URL.revokeObjectURL(u);}};
 $('#backPick').onchange=pick;$('#backCam').onchange=pick;
 if($('#backCropCurrent'))$('#backCropCurrent').onclick=()=>start(b.backCoverOriginal||b.backCover).catch(e=>toast('Image inaccessible : '+e.message));
 if($('#backRemove'))$('#backRemove').onclick=async()=>{if(!await ask312('Retirer la photo du dos de ce livre ?'))return;const old=[b.backCover,b.backCoverOriginal];delete b.backCover;delete b.backCoverOriginal;await saveBook(b);closeModal();renderAll();openBook(b.id,false,true);showUndo('Dos du livre retiré',async()=>{[b.backCover,b.backCoverOriginal]=old;await saveBook(b);renderAll();openBook(b.id,false,true);});};
}
function openCoverTool(b){
 openModal(`<div class="dhead"><h3 data-no-i18n>Couverture – ${esc(dispTitle(b))}</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Choisissez une photo, puis rognez-la avant de l’enregistrer. Les recherches automatiques ne remplaceront pas votre couverture personnelle.</p>${b.cover?`<img src="${esc(b.cover)}" style="max-height:48vh;max-width:100%;object-fit:contain"><div class="btns"><button type="button" class="btn s" id="coverCropCurrent">Rogner la couverture actuelle</button></div>`:''}<label class="btn p" style="cursor:pointer">Choisir une photo<input type="file" id="coverPick" accept="image/*" hidden></label><p id="coverMsg" class="hint"></p></div>`,'sm');toolNav(b,'cover');
 const start=src=>openRectCrop({src,b,kind:'cover',title:`Rogner la couverture – ${dispTitle(b)}`,label:'Enregistrer la couverture',onApply:async result=>{if(!await safetyPoint18('Avant rognage de couverture'))return;const im=await srcToImg(result.src);b.cover=resize(im,1400,.9);b.coverOriginal=result.fullSrc;b.coverManual=true;b.coverSource='Photo personnelle';if(books.some(o=>o.id===b.id))await saveBook(b);renderAll();openBook(books.some(o=>o.id===b.id)?b.id:b,!books.some(o=>o.id===b.id),true);openCoverTool(b);toast('Couverture personnelle enregistrée');}});
 $('#coverPick').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);try{const im=await srcToImg(u);const c=document.createElement('canvas'),k=Math.min(1,3200/Math.max(imgW(im),imgH(im)));c.width=Math.round(imgW(im)*k);c.height=Math.round(imgH(im)*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);await start(c.toDataURL('image/jpeg',.94));}catch(err){toast('Image non lisible : '+err.message);}finally{URL.revokeObjectURL(u);}};
 if($('#coverCropCurrent'))$('#coverCropCurrent').onclick=()=>start(b.coverOriginal||b.cover).catch(e=>toast('Image distante inaccessible : choisissez le fichier photo. '+e.message));
}
async function openRectCrop({src,b,kind='zone',title,label='Analyser la zone',onApply,extra='',initialRect=null}){
 /* V2.20 : même réglage fin que le détourage (coins, bords, loupe, zoom, flèches). Couverture : 4 coins libres + redressement. */
 const image=await srcToImg(src);let full=document.createElement('canvas');full.width=imgW(image);full.height=imgH(image);full.getContext('2d').drawImage(image,0,0);
 const quadMode=kind==='cover'||kind==='back';
 openModal(`<div class="dhead"><h3 data-no-i18n>${esc(title)}</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">${quadMode?'Placez les 4 coins dorés sur les angles réels de la couverture, même si la photo est prise de biais : l’aperçu montre la couverture redressée. Les carrés au milieu des côtés déplacent un bord ; glisser à l’intérieur déplace le cadre. Réglage fin : zoomez (＋, pincer ou molette), une loupe apparaît pendant le déplacement ; touchez un coin puis utilisez les flèches.':'Tracez la zone utile (bouton Tracer un cadre), puis ajustez ses coins et ses bords. Glisser à l’intérieur déplace la zone ; ailleurs, glisser déplace la photo. Réglage fin : zoomez (＋, pincer ou molette) et utilise les flèches.'}</p>${extra}
 <div class="fe20-wrap"><div class="fe20-area" id="cropArea"></div>${quadMode?'<div class="fe20-side cover20"><div class="hint">Aperçu redressé</div><img id="cropPrev" alt=""></div>':''}</div>
 ${fineToolbar20()}
 <div class="btns">${quadMode?'<button type="button" class="btn s" id="cropAuto">Détection automatique</button><button type="button" class="btn s" id="cropSquare">Rectangle droit</button><button type="button" class="btn s" id="cropFit">Toute la photo</button><button type="button" class="btn s" id="cropRotate">↻ 90°</button>':'<button type="button" class="btn s" id="cropDraw" aria-pressed="false">Tracer un cadre</button><button type="button" class="btn s" id="cropFit">Toute la photo</button>'}<span class="tsp"></span><button type="button" class="btn s" data-close>Annuler</button><button type="button" class="btn p" id="cropApply">${esc(label)}</button></div><p id="cropSize" class="hint" aria-live="polite"></p><p id="cropMsg" class="hint" aria-live="polite"></p></div>`);
 const fullQ=()=>[[0,0],[full.width,0],[full.width,full.height],[0,full.height]];
 const r0=initialRect;let Q=r0?[[r0.x,r0.y],[r0.x+r0.w,r0.y],[r0.x+r0.w,r0.y+r0.h],[r0.x,r0.y+r0.h]]:quadMode?coverGuess20(full):fullQ(),dirty=false,busy=false,pt=0;
 const info=()=>{const B=quadBox(Q);if($('#cropSize'))$('#cropSize').textContent=`${Math.round(B.x1-B.x0)} × ${Math.round(B.y1-B.y0)} px`;};
 const preview=()=>{info();if(!quadMode)return;clearTimeout(pt);pt=setTimeout(()=>{try{if($('#cropPrev'))$('#cropPrev').src=extractQuad(full,Q,520).crop;}catch(e){}},80);};
 const ed=fineEditor20({area:$('#cropArea'),source:full,Q,mode:quadMode?'quad':'rect',onChange:q=>{Q=q;dirty=true;preview();}});
 bindFineToolbar20($('#mbox'),ed,()=>({x0:0,y0:0,x1:full.width,y1:full.height}));
 const guard=()=>!busy&&(!dirty||confirm('Le cadrage non appliqué sera abandonné. Continuer ?'));modalLeaveGuard=guard;toolNav(b,kind,guard);
 const prev=modalExtraCleanup;modalExtraCleanup=()=>{prev?.();ed.destroy();clearTimeout(pt);};
 $('#cropFit').onclick=()=>{if(quadMode){Q=fullQ();ed.setQ(Q);dirty=true;preview();}else{Q=fullQ();ed.setQ(Q);dirty=true;info();}ed.fit({x0:0,y0:0,x1:full.width,y1:full.height});};
 if($('#cropDraw'))$('#cropDraw').onclick=e=>{const on=ed.toggleDraw();e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.classList.toggle('on',on);};
 if($('#cropSquare'))$('#cropSquare').onclick=()=>{const B=quadBox(Q);Q=[[B.x0,B.y0],[B.x1,B.y0],[B.x1,B.y1],[B.x0,B.y1]];ed.setQ(Q);dirty=true;preview();};
 if($('#cropAuto'))$('#cropAuto').onclick=()=>{Q=coverGuess20(full,true);ed.setQ(Q);dirty=true;preview();};
 if($('#cropRotate'))$('#cropRotate').onclick=()=>{const c=document.createElement('canvas');c.width=full.height;c.height=full.width;const t=c.getContext('2d');t.translate(c.width,0);t.rotate(Math.PI/2);t.drawImage(full,0,0);full=c;Q=fullQ();ed.setSource(full,Q);dirty=true;preview();ed.fit({x0:0,y0:0,x1:full.width,y1:full.height});};
 $('#cropApply').onclick=async()=>{if(busy)return;const B=quadBox(Q);if(B.x1-B.x0<8||B.y1-B.y0<8){$('#cropMsg').textContent='Zone trop petite.';return;}busy=true;$('#cropApply').disabled=true;try{let out;if(quadMode){out=extractQuad(full,Q,1800).crop;}else{const c=document.createElement('canvas');c.width=Math.round(B.x1-B.x0);c.height=Math.round(B.y1-B.y0);c.getContext('2d').drawImage(full,B.x0,B.y0,B.x1-B.x0,B.y1-B.y0,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',.94);}
  const result={src:out,rect:{x:B.x0/full.width,y:B.y0/full.height,w:(B.x1-B.x0)/full.width,h:(B.y1-B.y0)/full.height},quad:Q.map(p=>[p[0]/full.width,p[1]/full.height]),fullSrc:full.toDataURL('image/jpeg',.92),fullW:full.width,fullH:full.height};dirty=false;modalLeaveGuard=null;await onApply(result);}catch(e){if($('#cropMsg')){$('#cropMsg').textContent=e.message;$('#cropApply').disabled=false;modalLeaveGuard=guard;}}finally{busy=false;}};
 if(kind==='cover'||kind==='back')attachToolEnhance18(b,kind);else enhanceModal18();
 ed.fit({x0:0,y0:0,x1:full.width,y1:full.height});preview();
}
async function openZoneTool(b){
 const imp=origImport(b),pi=b.srcRef?.pi??0,src=imp?.hd?.[pi]||imp?.photos?.[pi];
 openModal(`<div class="dhead"><h3 data-no-i18n>Rescanner une zone – ${esc(dispTitle(b))}</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Reprenez une zone de la photo enregistrée, ou choisissez une nouvelle photo rapprochée. Les livres existants ne seront pas supprimés. Vous vérifierez les résultats avant tout ajout ou remplacement.</p>${src?'<button type="button" class="btn p" id="zoneOriginal">Photo d’origine</button>':''}<label class="btn s" style="cursor:pointer">Nouvelle photo rapprochée<input type="file" id="zoneFile" accept="image/*" hidden></label><label class="btn s" style="cursor:pointer">Prendre une photo<input type="file" id="zoneCamera" accept="image/*" capture="environment" hidden></label></div>`,'sm');toolNav(b,'zone');
 const start=(s,newPhoto)=>openRectCrop({src:s,b,kind:'zone',title:`Rescanner une zone – ${dispTitle(b)}`,label:'Analyser la zone',extra:`<label class="l">Première étagère de la zone</label><input class="fld" id="zoneBaseRow" type="number" min="1" max="15" value="${b.row||1}"><label class="l">Reconnaissance</label><select class="fld" id="zoneMode"><option value="fast">Rapide</option><option value="precise" selected>Précise</option></select>`,onApply:result=>rescanZone(b,result,{imp,pi,newPhoto,mode:$('#zoneMode')?.value||'precise',baseRow:clamp(parseInt($('#zoneBaseRow')?.value)||b.row||1,1,15)})});
 if($('#zoneOriginal'))$('#zoneOriginal').onclick=()=>start(src,false);
 const file=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);try{const im=await srcToImg(u);const c=document.createElement('canvas'),k=Math.min(1,4000/Math.max(imgW(im),imgH(im)));c.width=Math.round(imgW(im)*k);c.height=Math.round(imgH(im)*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);await start(c.toDataURL('image/jpeg',.94),true);}finally{URL.revokeObjectURL(u);}};
 $('#zoneFile').onchange=e=>file(e).catch(err=>toast(err.message));$('#zoneCamera').onchange=e=>file(e).catch(err=>toast(err.message));
}
async function rescanZone(anchor,result,context){
 if(!await checkPhotos18([result.src])){modalLeaveGuard=null;return openZoneTool(anchor);}
 const prevMode=localStorage.getItem('scanly_mode');localStorage.setItem('scanly_mode',context.mode);let records=[];
 openModal(`<div class="dhead"><h3>Analyse de la zone</h3></div><div class="mbody"><p id="sMsg" aria-live="polite">Lecture IA…</p><p class="hint">Aucune modification de la bibliothèque avant validation.</p></div>`,'sm');modalLeaveGuard=()=>false;
 try{const img=await srcToImg(result.src),{list}=await recognize([result.src]);
  records=list.filter(d=>Array.isArray(d.boite)&&d.boite.length===4&&d.boite.every(Number.isFinite)&&d.boite[2]>d.boite[0]&&d.boite[3]>d.boite[1]).slice(0,150).map(d=>{d.boite=d.boite.map(v=>clamp(v,0,1000));const sp=spineFromDetection(img,d.boite,d.coins),q=sp.quad||[[d.boite[1]/1000,d.boite[0]/1000],[d.boite[3]/1000,d.boite[0]/1000],[d.boite[3]/1000,d.boite[2]/1000],[d.boite[1]/1000,d.boite[2]/1000]],quad=q.map(p=>[result.rect.x+p[0]*result.rect.w,result.rect.y+p[1]*result.rect.h]);
   const candidates=books.filter(b=>b.caseId===anchor.caseId);let match=null,score=0;for(const b of candidates){let sc=0;if(!context.newPhoto&&b.quad&&(b.srcRef?.imp||b.importId)===context.imp?.id&&(b.srcRef?.pi??0)===context.pi){const a=quadBox(quad),c=quadBox(b.quad),inter=Math.max(0,Math.min(a.x1,c.x1)-Math.max(a.x0,c.x0))*Math.max(0,Math.min(a.y1,c.y1)-Math.max(a.y0,c.y0)),area=(a.x1-a.x0)*(a.y1-a.y0);sc=area?inter/area:0;}if(d.titre&&norm(d.titre)===norm(b.title)&&(parseInt(d.tome)||null)===(b.volume||null))sc=Math.max(sc,.8);if(sc>score){score=sc;match=b;}}
   const right=!context.newPhoto?candidates.filter(b=>!b.wish&&b.quad&&(b.srcRef?.imp||b.importId)===context.imp?.id&&(b.srcRef?.pi??0)===context.pi&&(b.row||1)===clamp((context.baseRow||anchor.row||1)+(parseInt(d.rangee)||1)-1,1,15)&&quadBox(b.quad).x0>quadBox(quad).x0).sort((a,b)=>quadBox(a.quad).x0-quadBox(b.quad).x0)[0]:null;
   return {d,sp,quad,beforeId:right?.id||'',title:d.titre||'',author:d.auteur||'',series:d.serie||'',volume:parseInt(d.tome)||null,row:clamp((context.baseRow||anchor.row||1)+(parseInt(d.rangee)||1)-1,1,15),match:score>.45?match:null,action:score>.45?'ignore':'add',target:score>.45?match.id:'',replaceInfo:false};});
 }catch(e){modalLeaveGuard=null;openModal(`<div class="dhead"><h3>Analyse interrompue</h3><button class="x" data-close>×</button></div><div class="mbody"><p>${esc(e.message)}</p><p>Aucun livre modifié.</p><button type="button" class="btn s" id="zoneRetry">Reprendre la zone</button></div>`,'sm');$('#zoneRetry').onclick=()=>openZoneTool(anchor);return;
 }finally{if(prevMode==null)localStorage.removeItem('scanly_mode');else localStorage.setItem('scanly_mode',prevMode);}
 showZoneReview(anchor,result,context,records);
}
function showZoneReview(anchor,result,context,records){
 openModal(`<div class="dhead"><h3>Vérifier la nouvelle analyse</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">Les doublons possibles sont ignorés par défaut. Ajouter crée un livre ; Remplacer corrige un livre choisi sans changer ses notes, sa couverture ni son rangement. Aucun livre existant n’est supprimé.</p><div id="zoneReview">${records.map((r,i)=>`<div data-zr="${i}" style="display:flex;gap:10px;flex-wrap:wrap;padding:12px;border-bottom:1px solid var(--line)"><img src="${r.sp.crop}" style="height:110px;max-width:90px;object-fit:contain"><div style="flex:1;min-width:180px"><label class="l">Titre</label><input class="fld" data-zk="title" value="${esc(r.title)}"><label class="l">Auteur</label><input class="fld" data-zk="author" value="${esc(r.author)}"><div class="g2"><div><label class="l">Série</label><input class="fld" data-zk="series" value="${esc(r.series)}"></div><div><label class="l">Tome</label><input class="fld" type="number" min="1" data-zk="volume" value="${r.volume||''}"></div></div><label class="l">Étagère</label><input class="fld" type="number" min="1" max="15" data-zk="row" value="${r.row}"><p class="hint" data-no-i18n>${r.match?'Doublon possible : '+esc(dispTitle(r.match)):'Nouveau candidat'} · confiance ${Math.round((+r.d.confiance||0)*100)} %</p><select class="fld" data-zk="action"><option value="ignore" ${r.action==='ignore'?'selected':''}>Ignorer</option><option value="add" ${r.action==='add'?'selected':''}>Ajouter</option><option value="replace" ${r.action==='replace'?'selected':''}>Remplacer la tranche d’un livre</option></select><label class="l">Insérer avant ce livre (si ajout)</label><select class="fld" data-zk="beforeId" data-no-i18n><option value="">Fin de l’étagère</option>${books.filter(b=>!b.wish&&b.caseId===anchor.caseId&&(b.row||1)===r.row).sort((a,b)=>(a.position||999)-(b.position||999)).map(b=>`<option value="${b.id}" ${r.beforeId===b.id?'selected':''}>${esc(dispTitle(b))}</option>`).join('')}</select><label class="l">Livre à corriger (si remplacement)</label><select class="fld" data-zk="target" data-no-i18n><option value="">Choisir…</option>${books.filter(b=>b.caseId===anchor.caseId).map(b=>`<option value="${b.id}" ${r.target===b.id?'selected':''}>${esc(dispTitle(b))} · ${b.row||1}</option>`).join('')}</select><label class="hint"><input type="checkbox" data-zk="replaceInfo" ${r.replaceInfo?'checked':''}> Remplacer aussi titre, auteur, série et tome par les champs ci-dessus</label><button type="button" class="btn s sm" data-zone-crop="${i}">Ajuster le détourage</button><button type="button" class="btn s sm" data-zone-split="${i}">Séparer ce candidat</button></div></div>`).join('')||'<p>Aucun livre détecté. Essayez une photo plus rapprochée ou un cadre manuel.</p>'}</div><div class="btns"><button type="button" class="btn s" id="zoneBack">Reprendre la zone</button><button type="button" class="btn p" id="zoneApply" ${records.length?'':'disabled'}>Appliquer les choix</button></div><p id="zoneApplyMsg" class="hint" aria-live="polite"></p></div>`);
 let applied=false,busy=false;modalLeaveGuard=()=>!busy&&(applied||confirm('Abandonner ces résultats non appliqués ? La bibliothèque reste inchangée.'));
 $('#zoneReview').onchange=e=>{const row=e.target.closest('[data-zr]'),key=e.target.dataset.zk;if(!row||!key)return;const r=records[+row.dataset.zr];r[key]=key==='replaceInfo'?e.target.checked:key==='volume'?(parseInt(e.target.value)||null):key==='row'?clamp(parseInt(e.target.value)||1,1,15):e.target.value;};
 $('#zoneReview').onclick=e=>{const crop=e.target.closest('[data-zone-crop]');if(crop){if(busy)return;modalLeaveGuard=null;openCandidateCrop(anchor,result,context,records,+crop.dataset.zoneCrop);return;}const btn=e.target.closest('[data-zone-split]');if(!btn)return;const i=+btn.dataset.zoneSplit,r=records[i];if(busy)return;modalLeaveGuard=null;openCandidateSplit(anchor,result,context,records,i);};
 $('#zoneBack').onclick=()=>{if(!modalLeaveGuard())return;modalLeaveGuard=null;openZoneTool(anchor);};
 $('#zoneApply').onclick=async()=>{
  const chosen=records.filter(r=>r.action!=='ignore');if(!chosen.length){$('#zoneApplyMsg').textContent='Aucun ajout ni remplacement sélectionné.';return;}
  for(const r of chosen)if(r.action==='add'&&r.beforeId&&!books.some(b=>b.id===r.beforeId&&b.caseId===anchor.caseId&&(b.row||1)===r.row)){$('#zoneApplyMsg').textContent='Le livre de référence ne correspond pas à l’étagère choisie. Choisissez une autre position.';return;}
  const targets=new Set();for(const r of chosen)if(r.action==='replace'){if(!books.some(b=>b.id===r.target)||targets.has(r.target)){$('#zoneApplyMsg').textContent='Choisissez un livre différent pour chaque remplacement.';return;}targets.add(r.target);}
  if(!await ask312(`Appliquer ${chosen.filter(r=>r.action==='add').length} ajout(s) et ${targets.size} remplacement(s) ?`))return;
  busy=true;$('#zoneApply').disabled=true;
  if(!await safetyPoint18('Avant application d’une zone rescannée')){busy=false;$('#zoneApply').disabled=false;return;}
  // V3.63 : livres ajoutés = taille de leur format, plus celle du livre d'à côté
  {const L=records.map(r=>({b:{type:TYPES.includes(r.d.type)?r.d.type:anchor.type,publisher:r.d.editeur||'',series:r.series},...spSize363(r.sp),haut:r.d.haut_cm}));sizes363(L);records.forEach((r,i)=>{const z=L[i].b;r.z363=z.hU?{hU:z.hU,wU:z.wU,pxMed:z.pxMed,cm363:z.cm363}:null;});}
  const beforeBooks=JSON.parse(JSON.stringify(books)),beforeImports=JSON.parse(JSON.stringify(imports)),beforeCases=JSON.parse(JSON.stringify(cases));SY.mute++;
  try{
   let imp=context.imp,pi=context.pi;
   if(!imp){imp={id:'imp_'+uid(),date:new Date().toISOString(),caseId:anchor.caseId,count:0,photos:[],hd:[]};imports.push(imp);}
   if(context.newPhoto||!context.imp){pi=Math.max(imp.hd?.length||0,imp.photos?.length||0);imp.hd=imp.hd||[];imp.photos=imp.photos||[];imp.hd[pi]=result.fullSrc;const im=await srcToImg(result.fullSrc);imp.photos[pi]=resize(im,900,.65);}
   const made=[],changed=[];
   for(const r of chosen){const b=r.action==='replace'?books.find(b=>b.id===r.target):newBook({caseId:anchor.caseId,row:r.row,position:nextPos(anchor.caseId,r.row),title:r.title,author:r.author,series:r.series,volume:r.volume,type:TYPES.includes(r.d.type)?r.d.type:anchor.type,unknown:!r.title,scanConfidence:Number.isFinite(+r.d.confiance)?clamp(+r.d.confiance,0,1):null,importId:imp.id});
    if(r.action==='replace')preserveSpine18(b);b.spineImg=r.sp.crop;b.quad=r.quad;b.srcRef={imp:imp.id,pi};b.color=r.sp.color;b.spineOrig=null;
    if(r.action==='add'&&r.z363){Object.assign(b,r.z363);}else{const h=b.hU||anchor.hU||170;b.hU=h;b.wU=clamp(Math.round(h*r.sp.wpx/Math.max(1,r.sp.hpx)),6,95);}
    if(r.action==='replace'&&r.replaceInfo){Object.assign(b,{title:r.title,author:r.author,series:r.series,volume:r.volume,unknown:!r.title});}
    if(r.action==='add'){books.push(b);const row=books.filter(o=>o.caseId===b.caseId&&(o.row||1)===b.row&&!o.wish&&o.id!==b.id).sort((a,c)=>(a.position||999)-(c.position||999));const at=r.beforeId?row.findIndex(o=>o.id===r.beforeId):-1;row.splice(at<0?row.length:at,0,b);row.forEach((o,i)=>{o.position=i+1;if(!changed.some(c=>c.id===o.id))changed.push(o);});b.orig={caseId:b.caseId,row:b.row,position:b.position};made.push(b);}if(!changed.some(c=>c.id===b.id))changed.push(b);
   }
   imp.count=(imp.count||0)+made.length;const c=cases.find(c=>c.id===anchor.caseId);if(c)c.rows=Math.max(c.rows||3,...made.map(b=>b.row));SY.rev++;/* V3.59 : voir settle359 *//* V3.60 : images remplacées par leur référence, comme DB.put */const P360=[await DB.prep('books',[...changed]),await DB.prep('imports',[imp]),await DB.prep('cases',c?[c]:[])];await new Promise((resolve,reject)=>{const tx=DB.db.transaction(['books','imports','cases','imgs'],'readwrite');P360.forEach((p,i)=>{DB.writeImgs(tx,p.imgs);p.rows.forEach(o=>tx.objectStore(['books','imports','cases'][i]).put(o));});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Enregistrement annulé'));});SY.mute--;SY.dirty=true;if(syncOn()&&SY.auto){clearTimeout(SY.timer);SY.timer=setTimeout(()=>syncPush(),20000);}
   applied=true;busy=false;modalLeaveGuard=null;closeModal();renderAll();openBook(anchor.id,false,true);
   showUndo(`${made.length} livre(s) ajouté(s), ${targets.size} corrigé(s)`,async()=>{const ids=new Set(beforeBooks.map(b=>b.id));await DB.delMany('books',books.filter(b=>!ids.has(b.id)).map(b=>b.id));await DB.putMany('books',beforeBooks);const impIds=new Set(beforeImports.map(i=>i.id));await DB.delMany('imports',imports.filter(i=>!impIds.has(i.id)).map(i=>i.id));await DB.putMany('imports',beforeImports);await DB.putMany('cases',beforeCases);await load();renderAll();toast('Nouvelle analyse annulée');});
  }catch(e){SY.mute=Math.max(0,SY.mute-1);const oldIds=new Set(beforeBooks.map(b=>b.id));await DB.delMany('books',books.filter(b=>!oldIds.has(b.id)).map(b=>b.id));await DB.putMany('books',beforeBooks);const oldImpIds=new Set(beforeImports.map(i=>i.id));await DB.delMany('imports',imports.filter(i=>!oldImpIds.has(i.id)).map(i=>i.id));await DB.putMany('imports',beforeImports);await DB.putMany('cases',beforeCases);await load();busy=false;$('#zoneApplyMsg')&&($('#zoneApplyMsg').textContent=e.message);$('#zoneApply')&&($('#zoneApply').disabled=false);}
 };
}

async function openCandidateCrop(anchor,result,context,records,i){
 const r=records[i];await openQuadEditor({src:result.fullSrc,quad:r.quad,title:`Détourage du candidat ${i+1} / ${records.length}`,onSave:async(qn,sp)=>{r.quad=qn;r.sp=sp;showZoneReview(anchor,result,context,records);}});
 const head=$('#mbox .dhead'),n=document.createElement('div');n.className='tool-nav';n.innerHTML=`<button type="button" class="btn s sm" id="candPrev" ${i?'':'disabled'}>‹</button><span>${i+1} / ${records.length}</span><button type="button" class="btn s sm" id="candNext" ${i<records.length-1?'':'disabled'}>›</button>`;head.insertBefore(n,head.querySelector('[data-close]'));
 const go=delta=>{if(modalLeaveGuard&&!modalLeaveGuard())return;modalLeaveGuard=null;openCandidateCrop(anchor,result,context,records,i+delta);};$('#candPrev').onclick=()=>go(-1);$('#candNext').onclick=()=>go(1);
}

function openCandidateSplit(anchor,result,context,records,i){
 const r=records[i];openModal(`<div class="dhead"><h3>Séparer ce candidat</h3><button class="x" data-close>×</button></div><div class="mbody"><p>Cliquez sur chaque séparation entre livres. Cliquez sur une ligne pour la retirer.</p><div id="candidateSp" style="position:relative;display:inline-block;touch-action:none"><img src="${r.sp.crop}" style="height:48vh;min-width:220px;max-width:85vw;object-fit:fill"></div><div class="btns"><button type="button" class="btn s" id="candidateCancel">Retour</button><button type="button" class="btn p" id="candidateApply" disabled>Séparer</button><label class="hint"><input type="checkbox" id="candidateRead" ${cfg.key?'checked':'disabled'}> Relire les morceaux avec l’IA</label></div></div>`,'sm');let cuts=[],busy=false;
 const head=$('#mbox .dhead'),n=document.createElement('div');n.className='tool-nav';n.innerHTML=`<button type="button" class="btn s sm" id="splitCandPrev" ${i?'':'disabled'}>‹</button><span>${i+1} / ${records.length}</span><button type="button" class="btn s sm" id="splitCandNext" ${i<records.length-1?'':'disabled'}>›</button>`;head.insertBefore(n,head.querySelector('[data-close]'));const move=delta=>{if(modalLeaveGuard&&!modalLeaveGuard())return;modalLeaveGuard=null;openCandidateSplit(anchor,result,context,records,i+delta);};$('#splitCandPrev').onclick=()=>move(-1);$('#splitCandNext').onclick=()=>move(1);
 const W=$('#candidateSp'),draw=()=>{W.querySelectorAll('span').forEach(n=>n.remove());cuts.forEach((v,k)=>{const l=document.createElement('span');l.dataset.cut=k;l.style.cssText=`position:absolute;top:0;bottom:0;left:${v*100}%;width:8px;margin-left:-4px;background:#ff00c8`;W.appendChild(l);});$('#candidateApply').disabled=!cuts.length;};
 W.onclick=e=>{if(e.target.dataset.cut!=null)cuts.splice(+e.target.dataset.cut,1);else{const box=W.getBoundingClientRect(),v=(e.clientX-box.left)/box.width;if(v>.03&&v<.97&&cuts.every(c=>Math.abs(c-v)>.03)){cuts.push(v);cuts.sort((a,b)=>a-b);}}draw();};
 modalLeaveGuard=()=>!busy&&(!cuts.length||confirm('Abandonner les coupures non appliquées ?'));$('#candidateCancel').onclick=()=>{if(!modalLeaveGuard())return;modalLeaveGuard=null;showZoneReview(anchor,result,context,records);};
 $('#candidateApply').onclick=async()=>{if(busy)return;busy=true;const im=await srcToImg(r.sp.crop),fr=[0,...cuts,1],lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];const parts=[];for(let j=0;j<fr.length-1;j++){const c=document.createElement('canvas');c.width=Math.max(2,Math.round((fr[j+1]-fr[j])*imgW(im)));c.height=imgH(im);c.getContext('2d').drawImage(im,fr[j]*imgW(im),0,(fr[j+1]-fr[j])*imgW(im),imgH(im),0,0,c.width,c.height);parts.push({...r,title:'',author:'',series:'',volume:null,action:'ignore',target:'',match:null,replaceInfo:false,quad:[lerp(r.quad[0],r.quad[1],fr[j]),lerp(r.quad[0],r.quad[1],fr[j+1]),lerp(r.quad[3],r.quad[2],fr[j+1]),lerp(r.quad[3],r.quad[2],fr[j])],sp:{...r.sp,crop:c.toDataURL('image/jpeg',.92),wpx:r.sp.wpx*(fr[j+1]-fr[j])}});}if($('#candidateRead').checked&&cfg.key){$('#candidateApply').disabled=true;const items=parts.map(p=>({read:p.sp.crop}));try{await readSpinesAI(items);items.forEach((item,k)=>{const d=item.res;if(d)Object.assign(parts[k],{title:d.titre||'',author:d.auteur||'',series:d.serie||'',volume:parseInt(d.tome)||null});});}catch(e){toast('Lecture IA : '+e.message);}}records.splice(i,1,...parts);modalLeaveGuard=null;showZoneReview(anchor,result,context,records);};
}

function openLoupe(b) {
  const L = (NAV.list || navList()).filter(id => books.some(o => o.id === id && hasImg360(o, 'spineImg')));
  if (!L.includes(b.id)) L.unshift(b.id);
  const idx = L.indexOf(b.id);
  openModal(`<div class="dhead"><h3 style="flex:1;min-width:0">${esc(dispTitle(b))}</h3><div style="display:flex;align-items:center;gap:8px"><button type="button" class="btn s sm" id="lpPrev" aria-label="Livre précédent" ${idx > 0 ? '' : 'disabled'}>‹</button><span aria-live="polite">${idx+1} / ${L.length}</span><button type="button" class="btn s sm" id="lpNext" aria-label="Livre suivant" ${idx < L.length-1 ? '' : 'disabled'}>›</button></div><button class="x" data-close>×</button></div><div class="mbody lp54" style="padding:0">
    <div class="lp54-bar"><button type="button" class="btn g sm" id="lpCorrect">Corriger sur la photo d’origine</button><span class="hint">Mode Consulter</span></div><div id="lpW" style="position:relative;height:74vh;overflow:hidden;background:#0b1220;cursor:grab"><img id="lpI" src="${spineURL(b)}" alt="" style="position:absolute;left:50%;top:50%;transform-origin:0 0;image-rendering:auto;user-select:none" draggable="false"></div>
    <p class="hint lp54-hint">${IS_TOUCH ? 'Pincez : zoom · glissez : déplacer · touchez deux fois : ajuster' : 'Molette : zoom · glisser : déplacer · double-clic : ajuster'}</p></div>`, 'sm');
  $('#lpCorrect').onclick=()=>openOrigin(b,{integrated:true});
  const W = $('#lpW'), I = $('#lpI'); let z = 1, x = 0, y = 0, dn = null;
  const fit = () => { if(!I.naturalWidth||!I.naturalHeight||!W.isConnected)return; const k = Math.min(W.clientWidth * .9 / I.naturalWidth, W.clientHeight * .95 / I.naturalHeight); z = k; x = (W.clientWidth - I.naturalWidth * z) / 2; y = (W.clientHeight - I.naturalHeight * z) / 2; draw(); };
  const draw = () => { I.style.left = '0'; I.style.top = '0'; I.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
  I.onload = fit; if (I.complete) setTimeout(fit, 0);
  W.addEventListener('wheel', e => { e.preventDefault(); const r = W.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, f = Math.exp(-e.deltaY * .0015), nz = clamp(z * f, .2, 30);
    x = mx - (mx - x) * nz / z; y = my - (my - y) * nz / z; z = nz; draw(); }, {passive: false});
  W.onmousedown = e => { dn = {x: e.clientX - x, y: e.clientY - y}; W.style.cursor = 'grabbing'; e.preventDefault(); };
  const mv = e => { if (!dn) return; x = e.clientX - dn.x; y = e.clientY - dn.y; draw(); }, up = () => { dn = null; if (W) W.style.cursor = 'grab'; };
  window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up); W.ondblclick = fit;
  // Use explicit target to include only books with a photographed spine.
  const navigate = async delta => { const id=L[idx+delta]; if(!id)return; const full=NAV.list||L; const diff=full.indexOf(id)-full.indexOf(b.id); await goNav(diff); const target=books.find(o=>o.id===NAV.cur); if(target && target.id===id)openLoupe(target); };
  $('#lpPrev').onclick=()=>navigate(-1); $('#lpNext').onclick=()=>navigate(1);
  const key=e=>{if(!W.isConnected||!$('#modal').classList.contains('on')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();navigate(e.key==='ArrowRight'?1:-1);}};
  document.addEventListener('keydown',key,true);
  modalExtraCleanup=()=>{window.removeEventListener('mousemove',mv);window.removeEventListener('mouseup',up);document.removeEventListener('keydown',key,true);};
}
/* V2.1 : séparation manuelle d'une tranche en plusieurs livres */

/* =====================================================================
   V2.2 – REPRENDRE UN LIVRE SUR LA PHOTO D'ORIGINE
   Ouvre la photo complète de l'import (zoom / déplacement), permet de
   tracer un ou plusieurs cadres (4 coins ajustables) puis :
   - remplacer la tranche du livre courant (détourage incomplet) ;
   - ajouter le(s) livre(s) manquant(s) / tronqué(s) à côté, lus par l'IA.
   ===================================================================== */
const origImport = b => { const id = b.srcRef?.imp || b.importId; return id ? imports.find(i => i.id === id) : null; };
async function readSpinesAI(list) {
  if (!cfg.key || !list.length) return;
  const parts = [{text: `Voici ${list.length} dos de livres (photos redressées et agrandies, texte souvent vertical, parfois à l'envers). Pour chaque image k, identifie l'ouvrage (édition française en priorité) ; tome LU sur l'image sinon null ; titre null si illisible.
JSON : [{"k":1,"titre":"…","auteur":"…","serie":null,"tome":null,"editeur":"…","type":"un parmi ${TYPES.join(', ')}"}]`}];
  list.forEach((m, k) => parts.push({text: 'Image k=' + (k + 1)}, {inlineData: {mimeType: 'image/jpeg', data: m.read.split(',')[1]}}));
  const rr = await gemini(parts, {task: 'etagere', json: true, think: 'low', timeout: 120000});
  (Array.isArray(rr) ? rr : (rr.livres || [])).forEach(o => { const m = list[(+o.k || 0) - 1]; if (m && o.titre) m.res = o; });
}
async function openOrigin(b, options = {}) {
  const integrated = true;
  const L=(NAV.list||navList()).filter(id=>books.some(o=>o.id===id&&hasImg360(o, 'spineImg')&&origImport(o)));
  const idx=L.indexOf(b.id);
  const imp = origImport(b); if (!imp) return toast('Photo d\'origine introuvable pour ce livre');
  let pi = b.srcRef?.pi ?? 0, src = (imp.hd && imp.hd[pi]) || (imp.photos && imp.photos[pi]);
  const nPh = Math.max(imp.hd?.length || 0, imp.photos?.length || 0);
  openModal(`<div class="dhead"><h3 style="flex:1;min-width:0">${integrated ? 'Corriger – ' : "Photo d’origine – "}${esc(dispTitle(b))}</h3>${integrated ? `<div style="display:flex;gap:6px;align-items:center"><button type="button" class="btn s sm" id="ogPrev" ${idx>0?'':'disabled'} aria-label="Livre précédent">‹</button><span id="ogCount">${idx+1} / ${L.length}</span><button type="button" class="btn s sm" id="ogNext" ${idx<L.length-1?'':'disabled'} aria-label="Livre suivant">›</button></div>` : ''}<button class="x" data-close>×</button></div><div class="mbody og54" style="padding:12px 16px">
    <div class="og54-tools" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
      ${integrated ? `<button type="button" class="btn s sm" id="ogBack">Retour à la tranche</button>` : ''}<div class="seg" id="ogMode"><button data-m="draw" class="on" title="Glisser sur la photo pour tracer un cadre autour d'un livre">▭ Tracer un cadre</button><button data-m="pan" title="Glisser pour déplacer la photo">✥ Déplacer</button></div>
      <button type="button" class="btn s sm" id="ogRescan">Rescanner une zone</button><button class="btn s sm" id="ogFit">⤢ Toute la photo</button><button class="btn s sm" id="ogBook">◎ Ce livre</button>
      ${nPh > 1 ? `<select class="tsel" id="ogPh">${Array.from({length: nPh}, (_, i) => `<option value="${i}" ${i === pi ? 'selected' : ''}>Photo ${i + 1}/${nPh}</option>`).join('')}</select>` : ''}
      <label class="btn s sm" style="cursor:pointer" title="Utiliser un autre fichier photo (si la photo d'origine n'est pas disponible ou trop petite)">${I424('folder')} Autre photo…<input type="file" id="ogFile" accept="image/*" hidden></label>
      <button type="button" class="btn k sm" id="ogDelete" disabled title="Supprimer uniquement le cadre tracé sélectionné">Supprimer le cadre</button><button type="button" class="btn s sm" id="ogClear" disabled>Effacer les cadres</button><label style="display:flex;align-items:center;gap:6px">Cadre enregistré<select class="tsel" id="ogSelect" aria-label="Sélectionner un cadre enregistré"><option value="">Choisir un cadre…</option></select></label><span class="tsp"></span><span class="hint" id="ogN" aria-live="polite">Aucun cadre</span>
    </div>
    <div id="ogW" style="position:relative;height:60vh;background:#0b1220;border-radius:10px;overflow:hidden"><canvas id="ogC" style="display:block;width:100%;height:100%"></canvas>
      <div id="ogEmpty" class="camoff" style="display:none">Photo d'origine non conservée pour cet import (import ancien).<br>Cliquez sur « Autre photo… » pour choisir le fichier photo sur votre PC.</div></div>
    <p class="hint" style="margin:6px 0 0">${IS_TOUCH ? 'Pincez : zoom · mode « Déplacer » : déplacer la photo · mode « Tracer » : glissez pour tracer un cadre autour d\'un livre, puis ajustez ses 4 coins dorés · « Supprimer le cadre » efface le cadre sélectionné. Contour doré = ce livre ; contours blancs = livres déjà enregistrés.' : `Molette : zoom · clic droit ou mode « Déplacer » : déplacer la photo · glisser : tracer un cadre autour d'un livre, puis ajuster ses 4 coins dorés (le cadre suit l'inclinaison) · Suppr : effacer le cadre sélectionné. Contour doré = ce livre ; contours blancs = livres déjà enregistrés.`}</p>
    <div class="btns"><button class="btn s" data-close>Fermer</button><span class="tsp"></span>
      <button class="btn s" id="ogRep" disabled title="Remplace la tranche de ce livre par le cadre sélectionné">Remplacer la tranche de ce livre</button>
      <button class="btn g" id="ogAdd" disabled title="Chaque cadre devient un nouveau livre, placé à côté de celui-ci et lu par l'IA">＋ Ajouter comme nouveau(x) livre(s)</button></div></div>`);
  const C = $('#ogC'), W = $('#ogW'), x = C.getContext('2d');
  let img = null, z = 1, ox = 0, oy = 0, mode = 'draw', frames = [], sel = -1, act = null;
  modalLeaveGuard=()=>!frames.length || confirm('Des cadres ne sont pas appliqués. Les abandonner ? Les livres enregistrés restent inchangés.');
  if(integrated){
    $('#ogBack').onclick=()=>{if(!modalLeaveGuard())return;modalLeaveGuard=null;openLoupe(b);};
    const navigate=async delta=>{const id=L[L.indexOf(b.id)+delta];if(!id||!modalLeaveGuard())return;modalLeaveGuard=null;await goNav((NAV.list||L).indexOf(id)-(NAV.list||L).indexOf(b.id));if(NAV.cur===id)openOrigin(books.find(o=>o.id===id),{integrated:true});};
    $('#ogPrev').onclick=()=>navigate(-1);$('#ogNext').onclick=()=>navigate(1);
  }
  const savedFrames = () => books.filter(o => (o.srcRef?.imp || o.importId) === imp.id && o.quad && (o.srcRef?.pi ?? 0) === pi).sort((a,c)=>{const qa=quadBox(quadPx(a.quad,img)),qc=quadBox(quadPx(c.quad,img));return qa.x0-qc.x0 || qa.y0-qc.y0;});
  const chooseSaved = o => { if(!o || !modalLeaveGuard())return; frames=[];sel=-1;act=null;b=o;NAV.cur=o.id;openBook(o.id,false,true);const Q=quadPx(o.quad,img).map(p=>p.slice());Q.savedId=o.id;frames.push(Q);sel=0;draw(); };
  $('#ogSelect').onchange=e=>{const o=books.find(o=>o.id===e.target.value);if(o)chooseSaved(o);};

  const toS = p => [p[0] * z + ox, p[1] * z + oy], toI = (sx, sy) => [(sx - ox) / z, (sy - oy) / z];
  const size = () => { const r = W.getBoundingClientRect(); C.width = Math.round(r.width * devicePixelRatio); C.height = Math.round(r.height * devicePixelRatio); x.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
  const poly = (Q, col, w, fill) => { x.beginPath(); Q.forEach((p, i) => { const [a, c] = toS(p); i ? x.lineTo(a, c) : x.moveTo(a, c); }); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } x.strokeStyle = col; x.lineWidth = w; x.stroke(); };
  const draw = () => { const r = W.getBoundingClientRect(); x.clearRect(0, 0, r.width, r.height); if (!img) return;
    x.imageSmoothingQuality = 'high'; x.drawImage(img, ox, oy, img.naturalWidth * z, img.naturalHeight * z);
    const saved=savedFrames();
    const numberLabel=(Q,n,col)=>{const [a,c]=toS(Q[0]);x.font='bold 12px Arial';const txt=String(n),w=Math.max(24,x.measureText(txt).width+12);x.fillStyle=col;x.fillRect(a,c-24,w,21);x.fillStyle='#0b1220';x.fillText(txt,a+6,c-9);};
    saved.forEach((o,i)=>{const Q=quadPx(o.quad,img);poly(Q,o.id===b.id?'#D4AF7C':'rgba(255,255,255,.75)',o.id===b.id?2.5:1);numberLabel(Q,i+1,o.id===b.id?'#D4AF7C':'#e2e8f0');});
    const pick=$('#ogSelect');pick.innerHTML='<option value="">Choisir un cadre…</option>'+saved.map((o,i)=>`<option value="${esc(o.id)}" ${o.id===b.id?'selected':''}>${i+1} · ${esc(dispTitle(o))}</option>`).join('');
    if(integrated){const at=L.indexOf(b.id);$('#ogCount').textContent=at>=0?(at+1)+' / '+L.length:'Hors sélection';$('#ogPrev').disabled=at<=0;$('#ogNext').disabled=at<0||at>=L.length-1;}
    const heading=$('#mbox h3');heading.textContent=(integrated?'Corriger – ':"Photo d’origine – ")+dispTitle(b);
    $('#ogRep').textContent='Remplacer la tranche de « '+dispTitle(b)+' »';

    frames.forEach((Q, i) => { poly(Q, i === sel ? '#2ab8ee' : '#ff00c8', 2, i === sel ? 'rgba(42,184,238,.15)' : 'rgba(255,0,200,.10)');
      Q.forEach(p => { const [a, c] = toS(p); x.beginPath(); x.arc(a, c, 6, 0, 7); x.fillStyle = '#D4AF7C'; x.fill(); x.strokeStyle = '#0B1F44'; x.lineWidth = 2; x.stroke(); });
      const n=Q.savedId?saved.findIndex(o=>o.id===Q.savedId)+1:'N'+(i+1);numberLabel(Q,n,i===sel?'#2ab8ee':'#ff80e5'); });
    $('#ogN').textContent = frames.length ? `${frames.length} cadre${frames.length > 1 ? 's' : ''}` : 'Aucun cadre';
    $('#ogDelete').disabled = sel < 0; $('#ogClear').disabled = !frames.length; $('#ogAdd').disabled = !frames.length; $('#ogRep').disabled = !(frames.length && (sel >= 0 || frames.length === 1)); };
  const fitAll = () => { const r = W.getBoundingClientRect(); z = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight) * .98; ox = (r.width - img.naturalWidth * z) / 2; oy = (r.height - img.naturalHeight * z) / 2; draw(); };
  const fitBook = () => { const r = W.getBoundingClientRect(); const Q = b.quad && (b.srcRef?.pi ?? 0) === pi ? quadPx(b.quad, img) : null; if (!Q) return fitAll();
    const bb = quadBox(Q), h = bb.y1 - bb.y0, w = bb.x1 - bb.x0; z = Math.min(r.height * .8 / h, r.width * .9 / (w + h * 1.2));
    ox = r.width / 2 - (bb.x0 + bb.x1) / 2 * z; oy = r.height / 2 - (bb.y0 + bb.y1) / 2 * z; draw(); };
  const load = async s2 => { if (!s2) { $('#ogEmpty').style.display = 'flex'; img = null; draw(); return; } $('#ogEmpty').style.display = 'none'; img = await srcToImg(s2); size(); fitBook(); };
  const hit = (sx, sy) => { for (let i = frames.length - 1; i >= 0; i--) for (let k = 0; k < 4; k++) { const [a, c] = toS(frames[i][k]); if (Math.hypot(a - sx, c - sy) < 10) return {i, k}; } return null; };
  const inside = (Q, p) => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) { const [xi, yi] = Q[i], [xj, yj] = Q[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  const pos = e => { const r = C.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  C.oncontextmenu = e => e.preventDefault();
  C.onmousedown = e => { if (!img) return; e.preventDefault(); const [sx, sy] = pos(e), p = toI(sx, sy);
    if (e.button === 2 || e.button === 1 || mode === 'pan' || e.altKey) { act = {t: 'pan', sx, sy, ox, oy}; C.style.cursor = 'grabbing'; return; }
    const h = hit(sx, sy); if (h) { sel = h.i; act = {t: 'corner', ...h}; draw(); return; }
    const fi = frames.findIndex(Q => inside(Q, p)); if (fi >= 0) { sel = fi; act = {t: 'move', i: fi, p, Q: frames[fi].map(q => q.slice())}; draw(); return; }
    const saved=savedFrames();const existing=[...saved].reverse().find(o=>{const Q=quadPx(o.quad,img),[a,c]=toS(Q[0]);return inside(Q,p)||(sx>=a&&sx<=a+Math.max(24,String(saved.indexOf(o)+1).length*8+12)&&sy>=c-24&&sy<=c);});
    if(existing){chooseSaved(existing);return;}
    act = {t: 'new', p}; frames.push([p.slice(), p.slice(), p.slice(), p.slice()]); sel = frames.length - 1; draw(); };
  const mv = e => { if (!act || !img) return; const [sx, sy] = pos(e), p = toI(sx, sy);
    if (act.t === 'pan') { ox = act.ox + sx - act.sx; oy = act.oy + sy - act.sy; }
    else if (act.t === 'corner') frames[act.i][act.k] = p;
    else if (act.t === 'move') { const dx = p[0] - act.p[0], dy = p[1] - act.p[1]; const id=frames[act.i].savedId;frames[act.i] = act.Q.map(q => [q[0] + dx, q[1] + dy]);frames[act.i].savedId=id; }
    else if (act.t === 'new') { const a = act.p; frames[sel] = [[a[0], a[1]], [p[0], a[1]], [p[0], p[1]], [a[0], p[1]]]; }
    draw(); };
  const up = () => { if (!act) return; if (act.t === 'new') { const Q = frames[sel], bb = quadBox(Q); if (bb.x1 - bb.x0 < 3 / z || bb.y1 - bb.y0 < 8 / z) { frames.splice(sel, 1); sel = -1; }
      else { const L = [...Q].sort((p, q) => p[1] - q[1]), T = L.slice(0, 2).sort((p, q) => p[0] - q[0]), B = L.slice(2).sort((p, q) => p[0] - q[0]); frames[sel] = [T[0], T[1], B[1], B[0]]; } }
    act = null; C.style.cursor = mode === 'pan' ? 'grab' : 'crosshair'; draw(); };
  window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  const deleteFrame = () => { if (sel < 0 || sel >= frames.length) return; act = null; frames.splice(sel, 1); sel = frames.length ? Math.min(sel, frames.length - 1) : -1; draw(); };
  $('#ogDelete').onclick = deleteFrame;
  $('#ogClear').onclick = () => { if (!frames.length || !confirm('Effacer tous les cadres tracés ? Les livres enregistrés restent inchangés.')) return; act = null; frames = []; sel = -1; draw(); };
  C.tabIndex = 0; C.setAttribute('aria-label','Photo d’origine : tracer ou sélectionner un cadre');
  C.addEventListener('mousedown', () => C.focus());
  const key = e => { if (!$('#modal').classList.contains('on') || !C.isConnected) return; if(integrated && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && (e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();e.stopImmediatePropagation();$('#'+(e.key==='ArrowRight'?'ogNext':'ogPrev')).click();return;} if ((e.key === 'Delete' || e.key === 'Backspace') && sel >= 0 && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); e.stopImmediatePropagation(); deleteFrame(); } };
  document.addEventListener('keydown', key, true);
  const cleanup = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); document.removeEventListener('keydown', key, true); window.removeEventListener('resize', onRs); };
  modalExtraCleanup = cleanup;
  const onRs = () => { size(); draw(); }; window.addEventListener('resize', onRs);

  C.addEventListener('wheel', e => { if (!img) return; e.preventDefault(); const [sx, sy] = pos(e), f = Math.exp(-e.deltaY * .0015), nz = clamp(z * f, .05, 40); ox = sx - (sx - ox) * nz / z; oy = sy - (sy - oy) * nz / z; z = nz; draw(); }, {passive: false});
  $('#ogMode').onclick = e => { const m = e.target.closest('[data-m]'); if (!m) return; mode = m.dataset.m; $$('#ogMode button').forEach(x2 => x2.classList.toggle('on', x2 === m)); C.style.cursor = mode === 'pan' ? 'grab' : 'crosshair'; };
  C.style.cursor = 'crosshair';
  $('#ogRescan').onclick = () => {if(!modalLeaveGuard())return;modalLeaveGuard=null;openZoneTool(b);};
  $('#ogFit').onclick = () => img && fitAll(); $('#ogBook').onclick = () => img && fitBook();
  if ($('#ogPh')) $('#ogPh').onchange = e => { if(!modalLeaveGuard()){e.target.value=pi;return;} pi = +e.target.value; frames = []; sel = -1; load((imp.hd && imp.hd[pi]) || (imp.photos && imp.photos[pi])); };
  $('#ogFile').onchange = async e => { const f = e.target.files[0]; if (!f || !modalLeaveGuard()) return; const u = URL.createObjectURL(f), im = await srcToImg(u); URL.revokeObjectURL(u);
    const d = resize(im, 2200, .85); imp.hd = imp.hd || []; imp.hd[pi] = d; await DB.put('imports', imp); frames = []; sel = -1; load(d); toast('Photo associée à cet import'); };
  const sizeOf = sp => b.pxMed ? {hU: Math.round(clamp(170 * sp.hpx / b.pxMed, 90, 300)), wU: Math.round(clamp(170 * sp.wpx / b.pxMed, 6, 95))}
    : {hU: b.hU || undefined, wU: b.hU ? Math.round(clamp(b.hU * sp.wpx / Math.max(1, sp.hpx), 6, 95)) : undefined};
  // --- Remplacer la tranche du livre courant
  $('#ogRep').onclick = async () => {if(!await safetyPoint18('Avant correction sur photo originale'))return; const Q = frames[sel >= 0 ? sel : 0]; if (!Q) return; $('#ogRep').innerHTML = '<span class="spin"></span>';
    const prev = {spineImg: b.spineImg, quad: b.quad, color: b.color, wU: b.wU, hU: b.hU, srcRef: b.srcRef ? {...b.srcRef} : null};
    const sp = extractQuad(img, Q), rd = extractQuad(img, Q, 600), qn = quadNorm(Q, img);
    b.spineImg = sp.crop; b.color = sp.color; b.quad = qn; b.srcRef = {imp: imp.id, pi}; Object.assign(b, sizeOf(sp));
    try { const L = [{read: rd.crop}]; await readSpinesAI(L); const o = L[0].res;
      if (o && o.titre && norm(o.titre) !== norm(b.title || '')) { if (!b.title || b.unknown || await ask312(`L'IA lit sur ce cadre : « ${o.titre} »${o.tome ? ' – tome ' + o.tome : ''}${o.auteur ? ' (' + o.auteur + ')' : ''}.\nRemplacer le titre actuel « ${b.title} » ?`))
        Object.assign(b, {title: o.titre, author: o.auteur || b.author, series: o.serie || '', volume: parseInt(o.tome) || null, publisher: o.editeur || b.publisher, unknown: false}); } } catch (e) { toast('Lecture IA : ' + e.message, 4000); }
    await saveBook(b); frames=[]; modalLeaveGuard=null; cleanup(); closeModal(); renderAll(); openBook(b.id, false, true); if(integrated)openLoupe(b);
    showUndo('Tranche reprise sur la photo d\'origine', async () => { Object.assign(b, prev); await saveBook(b); renderAll(); toast('Tranche précédente rétablie'); }); };
  // --- Ajouter comme nouveau(x) livre(s)
  $('#ogAdd').onclick = async () => {if(!await safetyPoint18('Avant ajout depuis photo originale'))return; if (!frames.length) return; $('#ogAdd').innerHTML = '<span class="spin"></span> Découpe et lecture…';
    const bc = b.quad && (b.srcRef?.pi ?? 0) === pi ? (quadBox(quadPx(b.quad, img)).x0 + quadBox(quadPx(b.quad, img)).x1) / 2 : null;
    const items = frames.map(Q => { const sp = extractQuad(img, Q), rd = extractQuad(img, Q, 600), bb = quadBox(Q); return {Q, sp, read: rd.crop, cx: (bb.x0 + bb.x1) / 2}; }).sort((p, q) => p.cx - q.cx);
    try { await readSpinesAI(items); } catch (e) { toast('Lecture IA : ' + e.message, 4000); }
    const row = books.filter(o => o.caseId === b.caseId && (o.row || 1) === (b.row || 1)).sort((p, q) => (p.position || 0) - (q.position || 0));
    const before = [], after = [], made = [];
    items.forEach(it => { const o = it.res || {}, nb = newBook({caseId: b.caseId, row: b.row || 1, type: TYPES.includes(o.type) ? o.type : (b.type || 'Autre'), importId: imp.id,
        title: o.titre || '', unknown: !o.titre, author: o.auteur || '', series: o.serie || '', volume: parseInt(o.tome) || null, publisher: o.editeur || '',
        spineImg: it.sp.crop, color: it.sp.color, quad: quadNorm(it.Q, img), srcRef: {imp: imp.id, pi}, pxMed: b.pxMed, ...sizeOf(it.sp)});
      made.push(nb); (bc != null && it.cx < bc ? before : after).push(nb); });
    const at = row.indexOf(b); row.splice(at, 1, ...before, b, ...after); row.forEach((o, i) => o.position = i + 1);
    if (b.orig) { const ob = b.orig; before.forEach((n, i) => n.orig = {caseId: ob.caseId, row: ob.row, position: ob.position - .5 + i * .01}); after.forEach((n, i) => n.orig = {caseId: ob.caseId, row: ob.row, position: ob.position + .5 + i * .01});
      const sib = books.concat(made).filter(o => o.orig && o.importId === imp.id && o.orig.caseId === ob.caseId && o.orig.row === ob.row).sort((p, q) => p.orig.position - q.orig.position); sib.forEach((o, i) => o.orig.position = i + 1); }
    made.forEach(m => books.push(m)); imp.count = (imp.count || 0) + made.length; await DB.put('imports', imp);
    await DB.putMany('books', row.concat(made.filter(m => !row.includes(m))));
    frames=[]; modalLeaveGuard=null; cleanup(); closeModal(); renderAll(); openBook(b.id, false, true); if(integrated){NAV.list=navList();openLoupe(b);}
    toast(`${made.length} livre(s) ajouté(s) : ${made.map(dispTitle).join(', ')}`, 6000);
    showUndo(`${made.length} livre(s) ajouté(s) depuis la photo`, async () => { const ids = new Set(made.map(m => m.id)); await DB.delMany('books', [...ids]); books = books.filter(o => !ids.has(o.id));
      const L = renumber(b.caseId, b.row || 1); await DB.putMany('books', L); renderAll(); toast('Ajout annulé'); });
    const known = made.filter(m => !m.unknown); if (known.length) bgComplete(known, true, true); };
  await load(src);attachToolEnhance18(b,'origin');
}
/* V2.65 : l'image de l'outil « Séparer » garde le ratio réel de la photo (avant : largeur minimale
   260 px + object-fit:fill = tranche fine étirée et déformée, surtout après une séparation).
   V2.66 : zoom proportionnel (jamais déformé) pour placer finement les coupures : boutons − / +,
   pincement à deux doigts, Ctrl + molette (ou pincement du pavé tactile) ; glisser = se déplacer,
   toucher sans glisser = placer / retirer une coupure. L'outil repart toujours à la taille initiale
   (après « Séparer » et en changeant de livre ‹ ›). */
const ZL66 = [1, 1.5, 2, 3, 4, 6, 8];
function splitZoom66(I, V, onTap) {
  const st = {z: 1, w0: 0, h0: 0};
  const lbl = () => { const l = $('#spZl'); if (l) l.textContent = Math.round(st.z * 100) + ' %'; const o = $('#spZo'), i = $('#spZi'), f = $('#spZf');
    if (o) o.disabled = st.z <= 1; if (i) i.disabled = st.z >= ZL66[ZL66.length - 1]; if (f) f.disabled = st.z === 1; };
  const base = () => { const nw = I.naturalWidth, nh = I.naturalHeight; if (!nw || !nh) return false;
    const vh = (window.visualViewport && visualViewport.height) || innerHeight, body = V.closest('.mbody'), r = nw / nh;
    const maxH = Math.max(160, vh * .62), maxW = Math.max(60, Math.min(560, (body ? body.clientWidth - 8 : innerWidth - 40)));
    let h = maxH, w = h * r; if (w > maxW) { w = maxW; h = w / r; } st.w0 = w; st.h0 = h; st.maxW = maxW; return true; };
  // applique le zoom z en gardant fixe le point (cx, cy) de la vue (coordonnées dans la vue)
  const apply = (z, cx, cy) => { if (!st.w0 && !base()) return; z = Math.max(1, Math.min(ZL66[ZL66.length - 1], z));
    const ow = I.offsetWidth || st.w0, oh = I.offsetHeight || st.h0, vw = V.clientWidth || st.w0, vhh = V.clientHeight || st.h0;
    if (cx == null) { cx = vw / 2; cy = vhh / 2; }
    const fx = (V.scrollLeft + cx) / ow, fy = (V.scrollTop + cy) / oh, w = st.w0 * z, h = st.h0 * z;
    st.z = z; I.style.width = Math.round(w) + 'px'; I.style.height = Math.round(h) + 'px';
    V.style.width = Math.round(Math.min(Math.max(st.w0, w), st.maxW)) + 'px'; V.style.height = Math.round(st.h0) + 'px';
    V.style.overflow = z > 1 ? 'auto' : 'hidden'; V.scrollLeft = fx * w - cx; V.scrollTop = fy * h - cy; lbl(); };
  const fit = () => { if (!V.isConnected) { removeEventListener('resize', fit); return; } if (!base()) return; apply(st.z === 1 ? 1 : st.z); if (st.z === 1) { V.scrollLeft = 0; V.scrollTop = 0; } };
  const step = d => { const i = ZL66.findIndex(v => v >= st.z - 1e-3); const j = d > 0 ? (ZL66[i] > st.z + 1e-3 ? i : i + 1) : (i > 0 ? i - 1 : 0); apply(ZL66[Math.max(0, Math.min(ZL66.length - 1, j))]); };
  const reset = () => { apply(1); V.scrollLeft = 0; V.scrollTop = 0; };
  // gestes : 1 doigt / souris = déplacer (ou toucher = coupure), 2 doigts = zoom
  const P = new Map(); let moved = false, pinch = null, downTarget = null;
  const local = (x, y) => { const r = V.getBoundingClientRect(); return [x - r.left, y - r.top]; };
  V.addEventListener('pointerdown', e => { if (e.button > 0) return; P.set(e.pointerId, {x: e.clientX, y: e.clientY}); try { V.setPointerCapture(e.pointerId); } catch (er) {}
    if (P.size === 1) { moved = false; downTarget = e.target; } else if (P.size === 2) { const [p, q] = [...P.values()]; pinch = {d: Math.hypot(p.x - q.x, p.y - q.y) || 1, z: st.z}; moved = true; } });
  V.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o.x, dy = e.clientY - o.y;
    if (P.size >= 2 && pinch) { o.x = e.clientX; o.y = e.clientY; const [p, q] = [...P.values()], [cx, cy] = local((p.x + q.x) / 2, (p.y + q.y) / 2); apply(pinch.z * Math.hypot(p.x - q.x, p.y - q.y) / pinch.d, cx, cy); return; }
    if (!moved && Math.hypot(dx, dy) < 7) return; moved = true; V.scrollLeft -= dx; V.scrollTop -= dy; o.x = e.clientX; o.y = e.clientY; });
  const up = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (P.size < 2) pinch = null;
    if (!P.size && !moved && e.type === 'pointerup') onTap(e.clientX, downTarget); if (!P.size) moved = false; };
  V.addEventListener('pointerup', up); V.addEventListener('pointercancel', up);
  V.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const [cx, cy] = local(e.clientX, e.clientY); apply(st.z * Math.exp(-e.deltaY / 200), cx, cy); }, {passive: false});
  V.addEventListener('gesturestart', e => e.preventDefault());   // Safari : pas de zoom de la page entière
  if (I.complete) fit(); I.addEventListener('load', fit); addEventListener('resize', fit);
  return {step, reset, get z() { return st.z; }};
}
function openSplit(b) {
  openModal(`<div class="dhead"><h3>Séparer en plusieurs livres</h3><button class="x" data-close>×</button></div><div class="mbody">
    <p class="hint" style="margin-top:0">Touchez la tranche à chaque frontière entre deux livres (touchez une ligne pour la retirer). Pour viser juste, zoomez avec + / − ou en pinçant (Ctrl + molette sur ordinateur) puis fais glisser pour te déplacer : l'image n'est jamais déformée. Chaque morceau deviendra un livre séparé, à la même place sur l'étagère${cfg.key ? ', puis l\'IA lira son titre' : ''}.</p>
    <div class="sp66bar" style="display:flex;justify-content:center;align-items:center;gap:8px;margin:0 0 8px"><button type="button" class="btn s sm" id="spZo" aria-label="Dézoomer">−</button><span id="spZl" style="min-width:52px;text-align:center;font-variant-numeric:tabular-nums">100 %</span><button type="button" class="btn s sm" id="spZi" aria-label="Zoomer">+</button><button type="button" class="btn s sm" id="spZf">Taille initiale</button></div><div style="display:flex;justify-content:center"><div id="spV" style="position:relative;overflow:hidden;-webkit-overflow-scrolling:touch;touch-action:none;max-width:100%;box-shadow:0 4px 14px rgba(0,0,0,.3)"><div id="spW" style="position:relative;display:inline-block;vertical-align:top;cursor:crosshair;line-height:0"><img id="spI" src="${spineURL(b)}" alt="" style="height:62vh;width:auto;max-width:none;display:block;-webkit-user-select:none;user-select:none" draggable="false"></div></div></div>
    <div class="btns"><span class="hint" id="spN" style="align-self:center">1 livre</span><span class="tsp"></span><button class="btn s" data-close>Annuler</button><button class="btn g" id="spOk" disabled>Séparer</button></div></div>`, 'sm');
  let cuts = [],splitBusy=false; const W = $('#spW'), I = $('#spI');
  const tap = (x, t) => { const l = t && t.closest && t.closest('.spl'); if (l) { cuts.splice(+l.dataset.i, 1); return draw(); } const r = I.getBoundingClientRect(), f = (x - r.left) / r.width; if (f > .03 && f < .97) { cuts.push(f); cuts.sort((a, c) => a - c); draw(); } };
  const Z = splitZoom66(I, $('#spV'), tap); $('#spZi').onclick = () => Z.step(1); $('#spZo').onclick = () => Z.step(-1); $('#spZf').onclick = () => Z.reset();
  const zkey = e => { if (!I.isConnected) return document.removeEventListener('keydown', zkey); if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; if (e.key === '+' || e.key === '=') Z.step(1); else if (e.key === '-') Z.step(-1); else if (e.key === '0') Z.reset(); };
  document.addEventListener('keydown', zkey);
  const guard=()=>!splitBusy&&(!cuts.length||confirm('Les coupures non appliquées seront abandonnées. Continuer ?'));modalLeaveGuard=guard;toolNav(b,'split',guard);
  const draw = () => { $$('#spW .spl').forEach(x => x.remove()); cuts.forEach((f, i) => { const d = document.createElement('div'); d.className = 'spl'; d.dataset.i = i;
      d.style.cssText = `position:absolute;top:0;bottom:0;left:calc(${f * 100}% - 4px);width:8px;cursor:pointer;background:linear-gradient(90deg,transparent 3px,#ff00c8 3px,#ff00c8 5px,transparent 5px)`; W.appendChild(d); });
    $('#spN').textContent = (cuts.length + 1) + ' livre' + (cuts.length ? 's' : ''); $('#spOk').disabled = !cuts.length; };
  $('#spOk').onclick = async () => {
    if(!await safetyPoint18('Avant séparation de livres'))return;
    splitBusy=true;Z.reset();$('#spOk').innerHTML = '<span class="spin"></span>'; const im = await srcToImg(b.spineImg), w = im.naturalWidth, h = im.naturalHeight, originalWidth=b.wU, originalQuad=b.quad?b.quad.map(p=>p.slice()):null,originalRef=b.srcRef?{...b.srcRef}:null, fr = [0, ...cuts, 1], made = [];
    pushUndo(`Séparation de « ${dispTitle(b)} »`);
    const row = books.filter(x => x.caseId === b.caseId && (x.row || 1) === (b.row || 1)).sort((p, q) => (p.position || 0) - (q.position || 0)), at = row.indexOf(b);
    for (let j = 0; j < fr.length - 1; j++) { const x0 = Math.round(fr[j] * w), x1 = Math.max(x0 + 2, Math.round(fr[j + 1] * w)), c = document.createElement('canvas'); c.width = x1 - x0; c.height = h; c.getContext('2d').drawImage(im, x0, 0, x1 - x0, h, 0, 0, x1 - x0, h);
      const crop = c.toDataURL('image/jpeg', .88), o = j === 0 ? b : newBook({caseId: b.caseId, row: b.row, type: b.type, importId: b.importId, orig: b.orig ? {...b.orig} : undefined, hU: b.hU, pxMed: b.pxMed});
      o.spineImg = crop; o.wU = originalWidth ? Math.max(6, Math.round(originalWidth * (fr[j + 1] - fr[j]))) : undefined; o.cover = j === 0 ? o.cover : null; if (j) { delete o.backCover; delete o.backCoverOriginal; } o.quad = null;
      if(originalQuad){const mix=(a,c,f)=>[a[0]+(c[0]-a[0])*f,a[1]+(c[1]-a[1])*f];o.quad=[mix(originalQuad[0],originalQuad[1],fr[j]),mix(originalQuad[0],originalQuad[1],fr[j+1]),mix(originalQuad[3],originalQuad[2],fr[j+1]),mix(originalQuad[3],originalQuad[2],fr[j])];if(originalRef)o.srcRef={...originalRef};o.spineOrig=null;}
      if (j > 0) { o.title = ''; o.unknown = true; } made.push(o); }
    made[0].title = ''; made[0].unknown = true; ['author', 'series', 'volume', 'publisher', 'isbn', 'cover', 'coverManual', 'coverOriginal', 'coverSource', 'description', 'price', 'priceSource', 'year', 'pages', 'genre'].forEach(k => delete made[0][k]);
    row.splice(at, 1, ...made); row.forEach((x, i) => x.position = i + 1);
    made.forEach(m => { if (!books.includes(m)) books.push(m); });
    if (cfg.key) { $('#spOk').innerHTML = '<span class="spin"></span> Lecture IA…';
      try { const parts = [{text: `Voici ${made.length} dos de livres (photos agrandies, texte souvent vertical). Pour chaque image k, identifie l'ouvrage (édition française en priorité) ; tome LU sur l'image sinon null ; titre null si illisible. JSON : [{"k":1,"titre":"…","auteur":"…","serie":null,"tome":null,"editeur":"…","type":"un parmi ${TYPES.join(', ')}"}]`}];
        made.forEach((m, k) => parts.push({text: 'Image k=' + (k + 1)}, {inlineData: {mimeType: 'image/jpeg', data: m.spineImg.split(',')[1]}}));
        const rr = await gemini(parts, {task: 'etagere', json: true, think: 'low', timeout: 120000}); (Array.isArray(rr) ? rr : (rr.livres || [])).forEach(o => { const m = made[(+o.k || 0) - 1]; if (!m || !o.titre) return;
          Object.assign(m, {title: o.titre, author: o.auteur || '', series: o.serie || '', volume: parseInt(o.tome) || null, publisher: o.editeur || '', type: TYPES.includes(o.type) ? o.type : m.type, unknown: false}); });
      } catch (e) { toast('Lecture IA : ' + e.message, 4000); } }
    await DB.putMany('books', row); cuts=[];splitBusy=false;modalLeaveGuard=null;closeModal();renderAll();openBook(b.id,false,true);openSplit(b);
    showUndo(`« ${made.map(dispTitle).join(' », « ')} » séparés`); if (made.some(m => !m.unknown)) bgComplete(made.filter(m => !m.unknown), true, false);
  };
  attachToolEnhance18(b,'split');
}
function showInRoom(id) {
  const b = books.find(x => x.id === id); if (!b) return;
  closeDrawer(); setView('lib'); Object.assign(F, {q: '', type: '', status: '', author: '', genre: '', format: ''}); $('#q').value = ''; aiHits = null;
  if (b.wish && !CAM.ghost) { CAM.ghost = true; localStorage.setItem('scanly_ghost', '1'); }
  if (curCase !== ALL) curCase = caseOf(b); renderAll(); renderRoom(true);
  requestAnimationFrame(() => setTimeout(() => locateBook20(id), 60));
}
const defaultCase = () => cases.some(c => c.id === curCase) ? curCase : (cases[0]?.id || null);

/* =====================================================================
   AJOUT D'UN LIVRE : manuel, recherche par titre, code-barres / ISBN
   ===================================================================== */
function addManual() {
  openModal(`<div class="dhead"><h3>Ajouter un livre</h3><button class="x" data-close>×</button></div><div class="mbody">
    <div class="step"><i>1</i>Saisie manuelle</div>
    <p class="hint" style="margin-top:0">Ouvre une fiche vierge : vous choisissez le meuble, l'étagère et la position (vide = à la fin de l'étagère).</p>
    <button class="btn g" id="aMan">Saisir le livre à la main</button>
    <div class="step" style="margin-top:20px"><i>2</i>Ou rechercher par titre / auteur</div>
    <div style="display:flex;gap:8px"><input class="fld" id="aQ" placeholder="ex. Le Seigneur des Anneaux Tolkien"><button class="btn p" id="aSearch">Rechercher</button></div>
    <div id="aRes"></div>
    <div class="step" style="margin-top:20px"><i>3</i>Ou par code-barres / ISBN</div>
    <div style="display:flex;gap:8px"><input class="fld" id="aIsbn" placeholder="978…"><button class="btn p" id="aGo">Rechercher</button><button class="btn s" id="aCam">Webcam</button></div>
    <div id="bcWrap" style="display:none;margin-top:12px"><div class="camwrap" style="aspect-ratio:16/9"><video id="bcVid" autoplay playsinline muted></video><div class="camframe" style="top:22%;right:14%;bottom:22%;left:14%;inset:22% 14%"><i></i><i></i><i></i><i></i></div></div>
      <div class="btns"><button class="btn p" id="bcRead">Lire le code</button><span class="hint" id="bcMsg" style="align-self:center">Présentez le code-barres (au dos du livre) dans le cadre…</span></div></div>
  </div>`, 'sm');
  const fromItem = it => { const b = newBook({caseId: defaultCase()}); applyGB(b, it, true); b.title = it.volumeInfo?.title || ''; if (it.volumeInfo?.subtitle && !/tome/i.test(b.title)) b.subtitle = it.volumeInfo.subtitle; closeModal(); openBook(b, true); };
  let RES = [];
  const search = async () => { const q = $('#aQ').value.trim(); if (!q) return; $('#aRes').innerHTML = '<p class="hint"><span class="spin"></span> Recherche…</p>';
    RES = await gBooks(q, 6); const goo = RES.length > 0; if (!goo) RES = await olVol379(q); $('#aRes').innerHTML = RES.length ? (goo ? logo379() : '') + RES.map((it, i) => { const v = it.volumeInfo || {}, im = v.imageLinks?.smallThumbnail;
      return `<div class="res" data-res="${i}">${im ? `<img src="${esc(im.replace('http://', 'https://'))}" alt="">` : '<span class="ph"></span>'}<div><b>${esc(v.title || '')}</b>${v.subtitle ? ' – ' + esc(v.subtitle) : ''}<div class="hint">${esc((v.authors || []).join(', '))} · ${esc(v.publisher || '')} · ${esc((v.publishedDate || '').slice(0, 4))}${goo ? ' · ' + lien379(it.id) : ''}</div></div></div>`; }).join('')
      : '<p class="hint">Aucun résultat : utilisez la saisie manuelle.</p>'; };
  $('#aSearch').onclick = search; $('#aQ').onkeydown = e => { if (e.key === 'Enter') search(); }; // V2.73 : ne pas renvoyer false (bloquait la saisie)
  $('#aRes').onclick = e => { if (e.target.closest('a')) return; const r = e.target.closest('[data-res]'); if (r) fromItem(RES[+r.dataset.res]); };
  $('#aQ').focus();
  const go = async () => { const isbn = $('#aIsbn').value.replace(/[^0-9X]/gi, ''); if (isbn.length < 10) return toast('ISBN invalide');
    $('#aGo').innerHTML = '<span class="spin"></span>'; const items = await gBooks('isbn:' + isbn);
    const dup = books.find(x => x.isbn && x.isbn.replace(/\D/g, '') === isbn.replace(/\D/g, '') && !x.wish); if (dup) toast(deja433(dup), 6000);
    if (items[0]) return fromItem(items[0]);
    const b = newBook({isbn, caseId: defaultCase()}); toast('ISBN introuvable dans les bases de livres : complétez la fiche'); closeModal(); openBook(b, true); };
  const found = code => { stopCam(); $('#aIsbn').value = code; toast('Code lu : ' + code); go(); };
  $('#aGo').onclick = go; $('#aIsbn').onkeydown = e => { if (e.key === 'Enter') go(); };
  $('#aMan').onclick = () => { closeModal(); openBook(newBook({caseId: defaultCase()}), true); };
  $('#aCam').onclick = async () => {
    $('#bcWrap').style.display = 'block';
    try { stopCam(); stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 1280}, height: {ideal: 720}}, audio: false}); $('#bcVid').srcObject = stream; }
    catch (e) { return toast('Caméra inaccessible : ' + (e.name === 'NotAllowedError' ? 'autorisation refusée' : e.message), 4500); }
    let det = null;
    if ('BarcodeDetector' in window) { try { const fm = await window.BarcodeDetector.getSupportedFormats(); if (fm.includes('ean_13')) det = new window.BarcodeDetector({formats: ['ean_13', 'ean_8', 'upc_a']}); } catch (e) {} }
    $('#bcMsg').textContent = det ? 'Détection automatique en cours… (ou cliquez sur « Lire le code »)' : 'Cliquez sur « Lire le code » quand le code-barres est net (lecture par l\'IA).';
    if (det) { const loop = async () => { if (!stream || !$('#bcVid')) return; try { const r = await det.detect($('#bcVid')); const c = r.find(x => /^97[89]\d{10}$/.test(x.rawValue)) || r[0]; if (c) return found(c.rawValue); } catch (e) {} setTimeout(loop, 300); }; loop(); }
  };
  $('#bcRead').onclick = async () => { const v = $('#bcVid'); if (!v || !v.videoWidth) return; $('#bcMsg').innerHTML = '<span class="spin"></span> Lecture du code…';
    try { const o = await readBarcode328(v);   // V3.28 : lecteur de l'appareil d'abord, IA ensuite (une seule consigne)
      const n = String(o.isbn || '').replace(/[^0-9X]/gi, ''); if (n.length >= 10) found(n); else $('#bcMsg').textContent = 'Code non lu : rapproche le livre, évite les reflets et réessayez.';
    } catch (e) { $('#bcMsg').textContent = e.message; } };
  // V1.6 : recherche ISBN complète (Google Books + Open Library + IA) et lecteur commun
  $('#aGo').onclick = () => { const v = cleanIsbn($('#aIsbn').value); if (v.length !== 10 && v.length !== 13) return toast('ISBN invalide'); newFromIsbn(v); };
  $('#aIsbn').onkeydown = e => { if (e.key === 'Enter') $('#aGo').onclick(); }; // V2.73 : « && » renvoyait false = touche annulée
  $('#aCam').onclick = () => openBarcode(newFromIsbn);
}

