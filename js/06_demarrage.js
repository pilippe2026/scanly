/* SCANIBOOK – 06_demarrage.js : Boutons, raccourcis, démarrage, code-barres, corbeille, détourage, étagères, reconnaissance V1.9.5.
   Les fichiers js/ sont chargés dans l'ordre par index.html et partagent les mêmes variables globales. */
'use strict';
/* =====================================================================
   BOUTONS, RACCOURCIS & DÉMARRAGE
   ===================================================================== */
$('#hScan').onclick = () => openAdd29(); // V3.25 : une seule porte « Ajouter », le même menu sur tous les appareils
$('#fabCam').onclick = () => { if (IS_TOUCH) { openScan(); return $('#camIn').click(); } openScan(null, 'cam'); };
$('#camIn').onchange = e => { if (!$('#thumbs')) openScan(); addFiles(e.target.files); e.target.value = ''; };
$('#fabMenu').onclick = e => { e.stopPropagation(); $('#fab').classList.toggle('open'); };
document.addEventListener('click', e => { if (!e.target.closest('#fab')) $('#fab').classList.remove('open'); });
$('#fabImp').onclick = () => openScan(null, 'imp');
$('#fabAdd').onclick = addManual;
$('#hAI').onclick = openAI;
$('#hSave').onclick = backupNow;
$('#hSync').onclick = () => syncNow();
$('#hSet').onclick = openSettings;
$('#tbToggle').onclick = e => { e.stopPropagation(); document.body.classList.toggle('tbopen'); $('#tbToggle').textContent = document.body.classList.contains('tbopen') ? '▴' : '▾'; };
document.addEventListener('click', e => { if (document.body.classList.contains('tbopen') && !e.target.closest('.toolbar,#tbToggle,select')) { document.body.classList.remove('tbopen'); $('#tbToggle').textContent = '▾'; } });
$('#viewSeg').addEventListener('click', () => setTimeout(() => { document.body.classList.remove('tbopen'); $('#tbToggle').textContent = '▾'; }, 50));
matchMedia('(orientation:landscape)').addEventListener('change', () => setTimeout(() => resize435(), 300));
$('#dBack').onclick = () => closeDrawer();
$('#hMenu').onclick = () => openMore325(); // V4.31 : téléphone couché, « Plus » en haut à droite (avant : un menu ☰ en double)
$('#undo').onclick = e => { if (e.target.id !== 'undoBtn') $('#undo').classList.remove('on'); };
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase(), typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName), libOn = $('#v-lib').classList.contains('on') && !$('#modal').classList.contains('on') && !$('#drawer').classList.contains('on');
  if (e.code === 'Space' && stream && $('#vid') && $('#modal').classList.contains('on') && !typing) { e.preventDefault(); return snap(); }
  if ((e.ctrlKey || e.metaKey) && k === 'f') { e.preventDefault(); $('#q').focus(); $('#q').select(); }
  if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); backupNow(); }
  if ((e.ctrlKey || e.metaKey) && k === 'z' && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  if ((e.ctrlKey || e.metaKey) && k === 'y' && !typing) { e.preventDefault(); redo(); }
  if (libOn && !typing && !e.ctrlKey) { const st = 80;
    if (k === 'arrowleft') { VIEW.px += st; applyView(); } if (k === 'arrowright') { VIEW.px -= st; applyView(); }
    if (k === 'arrowup') { VIEW.py += st; applyView(); } if (k === 'arrowdown') { VIEW.py -= st; applyView(); }
    if (k === '+' || k === '=') zoomAt(1.2); if (k === '-') zoomAt(1 / 1.2); }
  if ((e.key === 'Delete') && SEL.size && !typing && !$('#modal').classList.contains('on')) { e.preventDefault(); return deleteBooks([...SEL], 'Suppression de la sélection'); }
  if ($('#drawer').classList.contains('on') && !typing && !$('#modal').classList.contains('on') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && NAV.cur) { e.preventDefault(); return goNav(e.key === 'ArrowRight' ? 1 : -1); }
  if (e.key === 'Escape' && libOn && VIEW.z > 1.05 && !CAM.sel && !SEL.size) { applyView('reset'); return; }
  if (e.key === 'Escape') { if (CAM.sel && libOn) { CAM.sel = false; SEL.clear(); return renderRoom(); } if ($('#editor').classList.contains('on')) return $('#editor').classList.remove('on'); if (SEL.size && libOn) { SEL.clear(); return renderRoom(); } closeDrawer(); closeModal(); }
});
window.addEventListener('beforeunload', e => { if (BG.running) { e.preventDefault(); e.returnValue = ''; } });
(async () => {
  if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, {once: true})); // V2.26 : tous les fichiers js/ sont chargés
  await DB.open(); await migrateImgs26(); await load(); if (EXEMPLE444.on && !books.length) await semer444(); await thumbsFirst435(); purgeTrash(); setTimeout(gcImgs26, 15000); rt = activeTheme(); applyTheme(); renderAll(); renderRoom(true); if (window.syncBoot) setTimeout(syncBoot, 600);
  const persisted = await askPersist25(); // V2.25 : demande ET vérifie le stockage protégé
  const late = books.filter(isLate), last = localStorage.getItem('scanly_lastsave');
  // V3.44 : plus de rappel de clé au démarrage (elle est demandée au premier usage de la photo d'étagère)
  if (late.length) setTimeout(() => lateTip418(late), 900);
  // V4.17 : rappel indépendant du précédent (avant, un seul prêt en retard le cachait pour toujours) ; tip326 les montre l'un après l'autre
  if (books.length && (!last || Date.now() - new Date(last) > (persisted ? 14 : 7) * 864e5)) setTimeout(rappel443, 900);
  if (typeof boot338 === 'function') setTimeout(boot338, 2500); // V3.38 : retours en médiathèque
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !natif463()) registerSW30();
})();

/* =====================================================================
   V1.6 – CODE-BARRES / ISBN : lecture + mise à jour automatique de la fiche
   ===================================================================== */
const cleanIsbn = s => String(s || '').toUpperCase().replace(/[^0-9X]/g, '');
function isbnValid(s) {
  const d = cleanIsbn(s);
  if (/^\d{13}$/.test(d)) return [...d].reduce((t, c, i) => t + (+c) * (i % 2 ? 3 : 1), 0) % 10 === 0;
  if (/^\d{9}[\dX]$/.test(d)) return [...d].reduce((t, c, i) => t + (c === 'X' ? 10 : +c) * (10 - i), 0) % 11 === 0;
  return false;
}
async function olByIsbn(isbn, options = {}) {
  try { const key='ISBN:'+isbn,key13='ISBN:'+SCANLY_SOURCES.isbn13(isbn),d=await SCANLY_SOURCES.request('https://openlibrary.org/api/books?'+new URLSearchParams({bibkeys:key===key13?key:key+','+key13,format:'json',jscmd:'data'}),'json',options),e=d[key]||d[key13];if(!e)return null;
    const year=String(e.publish_date||'').match(/\b(1[5-9]\d{2}|20\d{2})\b/);
    return {title:e.title,subtitle:e.subtitle,author_name:(e.authors||[]).map(a=>a.name),publisher:(e.publishers||[]).map(a=>a.name),publish_year:year?[+year[0]]:[],number_of_pages_median:e.number_of_pages,description:(e.excerpts||[]).map(x=>x.text||'').filter(Boolean).join(' '),coverUrl:e.cover?.medium||e.cover?.large||e.cover?.small};
  } catch(e){options.onError?.('Open Library : '+e.message);return null;}
}

/* Recherche complète à partir d'un ISBN : Google Books + Open Library + IA */
async function isbnLookup(isbn, onStep, options = {}) {
  isbn = cleanIsbn(isbn);const errors=[];options={...options,onError:e=>errors.push(e)};
  onStep && onStep(src379() ? 'Open Library…' : 'Google Books…');
  const [gb, ol] = await Promise.all([gBooks('isbn:' + isbn, 5,options), olByIsbn(isbn,options)]);
  const it = gb[0], v = it?.volumeInfo || {}, s = it?.saleInfo || {};
  const r = {isbn, sources: []};
  if (it) { r.sources.push('Google Books'); r.gb379 = it.id;
    Object.assign(r, {title: v.title, subtitle: v.subtitle, author: (v.authors || []).join(', '), publisher: v.publisher, year: v.publishedDate ? parseInt(v.publishedDate) : null,
      pages: v.pageCount, description: v.description, genre: (v.categories || [])[0],
      cover: (v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail || '').replace('http://', 'https://').replace('&edge=curl', '') || null});
    const p = s.listPrice || s.retailPrice; if (p && p.currencyCode === 'EUR') { r.price = p.amount; r.priceSource = 'Google Books'; } }
  if (ol) { r.sources.push('Open Library');
    r.title = r.title || ol.title; r.author = r.author || (ol.author_name || []).join(', '); r.publisher = r.publisher || (ol.publisher || [])[0];
    r.year = r.year || ol.first_publish_year || (ol.publish_year || [])[0]; r.pages = r.pages || ol.number_of_pages_median;r.description=r.description||ol.description;
    if (!r.cover && ol.coverUrl) r.cover = ol.coverUrl; }
  onStep && onStep('BnF…');
  if((localStorage.getItem('scanly_bnf_auto')!=='0'||options.force)&&(!r.title||!r.author||!r.publisher||!r.year)){try{const notices=await SCANLY_SOURCES.lookup({isbn:SCANLY_SOURCES.isbn13(isbn)},options),notice=notices.find(n=>SCANLY_SOURCES.exact({isbn},n));if(notice){if(SCANLY_SOURCES.fill(r,notice).length)r.sources.push('BnF');}}catch(e){r.bnfError=e.message;errors.push('BnF : '+e.message);}}
  if (cfg.key && options.useAI===true) {
    onStep && onStep('Analyse IA…');
    const hint = r.title ? `Données trouvées : ${JSON.stringify({titre: r.title, sous_titre: r.subtitle, auteur: r.author, editeur: r.publisher, annee: r.year, pages: r.pages})}` : 'Aucune donnée trouvée dans les bases en ligne.';
    try {
      const o = await gemini([{text: `Identifie l'ouvrage correspondant à l'ISBN ${isbn} (marché français en priorité). ${hint}
Complète et corrige. Pour une BD, un manga ou un roman en plusieurs tomes, indique la série et le numéro de tome. Mets null si tu n'es pas sûr ; n'invente rien.
JSON : {"titre":"…","auteur":"Prénom Nom","serie":"… ou null","tome":nombre ou null,"editeur":"…","annee":nombre,"pages":nombre,"type":"un parmi ${TYPES.join(', ')}","genre":"genre court","prix_eur":prix indicatif neuf,"resume":"1 à 2 phrases sans spoiler","confiance":0.0}`}], {task: 'isbn.ia', json: true, think: 'low', timeout: 90000});
      r.sources.push('IA'); r.aiConf = Number(o.confiance) || 0;
      const trustAI = !r.title || r.aiConf >= .6;
      if (!r.title && o.titre && trustAI) r.title = o.titre;
      if (!r.author && o.auteur && trustAI) r.author = o.auteur;
      if (!r.publisher && o.editeur) r.publisher = o.editeur;
      if (!r.year && o.annee) r.year = parseInt(o.annee) || null;
      if (!r.pages && o.pages) r.pages = parseInt(o.pages) || null;
      if (o.serie && trustAI) { r.series = o.serie; r.volume = parseInt(o.tome) || null; }
      if (TYPES.includes(o.type)) r.type = o.type;
      if (o.genre) r.genre = o.genre;
      if (r.price == null && o.prix_eur) { r.price = Number(o.prix_eur); r.priceSource = 'Estimation IA'; }
      if (!r.description && o.resume) r.description = o.resume;
    } catch (e) { toast('IA : ' + e.message, 4000); }
  }
  r.errors=errors;r.found = !!r.title;
  return r;
}
const META_FIELDS = {title: 'titre', author: 'auteur', series: 'série', volume: 'tome', publisher: 'éditeur', year: 'année', pages: 'pages', isbn: 'ISBN', type: 'type', genre: 'genre', price: 'prix', cover: 'couverture', description: 'résumé'};
/* Les informations bibliographiques sont remplacées ; emplacement, statut, note, prêt, notes et photo de tranche sont conservés */
function applyIsbn(b, r) {
  const changed = [];
  for (const k of Object.keys(META_FIELDS)) { if(k==='cover'&&b.coverManual)continue; const v = r[k]; if (v == null || v === '') continue; if (String(b[k] ?? '') !== String(v)) { b[k] = v; changed.push(META_FIELDS[k]); } }
  if (r.price != null) b.priceSource = r.priceSource;
  if(r.bnfRef)b.bnfRef=r.bnfRef;
  if (r.gb379) b.gb379 = r.gb379;
  if (typeof applyX322 === 'function') applyX322(b, r); // V3.22 : collection, âge, parution, sources web
  if (b.title) b.unknown = false;
  return changed;
}

/* Fenêtre de lecture du code-barres : webcam (détection auto ou lecture IA), photo, ou saisie */
function openBarcode(onCode, title = 'Scanner le code-barres ISBN') {
  if (exemple444()) return; // V4.47 : bibliothèque d'exemple
  openModal(`<div class="dhead"><h3>${esc(title)}</h3><button class="x" data-close>×</button></div><div class="mbody">
    <div class="camwrap" style="aspect-ratio:16/9"><video id="bcVid" autoplay playsinline muted></video><div class="camframe" style="top:22%;right:14%;bottom:22%;left:14%;inset:22% 14%"><i></i><i></i><i></i><i></i></div>
      <div class="camoff" id="bcOff">${I('isbn')}<div>Activation de la caméra…</div></div></div>
    <div class="btns"><button class="btn p" id="bcRead">Lire le code (IA)</button><label class="btn s" style="cursor:pointer">${I('img')} Photo du code-barres<input type="file" id="bcFile" accept="image/*" hidden></label><span class="hint" id="bcMsg" style="align-self:center">Présentez le code-barres (au dos du livre) dans le cadre…</span></div>
    <label class="l" style="margin-top:14px">Ou saisissez l'ISBN</label>
    <div style="display:flex;gap:8px"><input class="fld" id="bcIn" placeholder="978…"><button class="btn g" id="bcOk">Valider</button></div></div>`, 'sm');
  let done = false;
  const found = code => { const c = cleanIsbn(code); if (done) return; if (c.length !== 10 && c.length !== 13) { $('#bcMsg').textContent = 'Code incomplet : réessayez.'; return; }
    if (!isbnValid(c) && !confirm(`Le code ${c} semble incorrect (clé de contrôle). Continuer quand même ?`)) return;
    done = true; closeModal(); onCode(c); };
  const readImg = async src => { $('#bcMsg').innerHTML = '<span class="spin"></span> Lecture du code…';
    try { const o = await readBarcode328(src);   // V3.28 : lecteur de l'appareil d'abord, IA ensuite
      const n = cleanIsbn(o.isbn); if (n.length >= 10) found(n); else $('#bcMsg').textContent = 'Code non lu : rapproche le livre, évite les reflets et réessayez.';
    } catch (e) { $('#bcMsg').textContent = e.message; } };
  $('#bcOk').onclick = () => found($('#bcIn').value); $('#bcIn').onkeydown = e => { if (e.key === 'Enter') found($('#bcIn').value); }; // V2.73
  $('#bcRead').onclick = () => { const v = $('#bcVid'); if (!v || !v.videoWidth) return toast('Caméra non disponible : utilisez une photo ou la saisie'); readImg(resize(v, 1280, .92)); };
  $('#bcFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f), img = await srcToImg(u); URL.revokeObjectURL(u);
    if ('BarcodeDetector' in window) { try { const r = await new window.BarcodeDetector({formats: ['ean_13', 'ean_8', 'upc_a']}).detect(img); if (r[0]) return found(r[0].rawValue); } catch (er) {} }
    readImg(resize(img, 1600, .92)); };
  (async () => {
    try { stopCam(); stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 1280}, height: {ideal: 720}}, audio: false}); if (!$('#bcVid')) return stopCam(); $('#bcVid').srcObject = stream; $('#bcOff').style.display = 'none'; }
    catch (e) { $('#bcOff').innerHTML = `${I('isbn')}<div>Caméra indisponible (${e.name === 'NotAllowedError' ? 'autorisation refusée' : 'aucune webcam'}).<br>Utilisez une photo du code-barres ou la saisie.</div>`; return; }
    let det = null;
    if ('BarcodeDetector' in window) { try { const fm = await window.BarcodeDetector.getSupportedFormats(); if (fm.includes('ean_13')) det = new window.BarcodeDetector({formats: ['ean_13', 'ean_8', 'upc_a']}); } catch (e) {} }
    $('#bcMsg').textContent = det ? 'Détection automatique en cours… (ou « Lire le code »)' : 'Cliquez sur « Lire le code » quand le code-barres est net.';
    if (det) { const loop = async () => { if (done || !stream || !$('#bcVid')) return; try { const r = await det.detect($('#bcVid')); const c = r.find(x => /^97[89]\d{10}$/.test(x.rawValue)) || r[0]; if (c) return found(c.rawValue); } catch (e) {} setTimeout(loop, 300); }; loop(); }
  })();
}
/* Création d'un livre à partir d'un ISBN (bouton Ajouter un livre) */
async function newFromIsbn(isbn) {
  const dup = deja480({isbn}); if (dup) toast(deja433(dup), 6000);
  /* V3.32 : la fiche s'ouvre tout de suite ; la recherche (bases, BnF, couverture, IA) s'y déroule en montrant chaque étape,
     et « Ajouter à ma bibliothèque » répond immédiatement (la fiche se complète ensuite toute seule). */
  const b = newBook({caseId: defaultCase()}); b.isbn = isbn; b.par476 = 'isbn';   // V4.76
  closeModal(); openBook(b, true);
}

/* =====================================================================
   V1.6 – SUPPRESSION GROUPÉE + CORBEILLE (restaurable)
   ===================================================================== */
async function deleteBooks(ids, label, ask = true) {
  const set = new Set(ids), L = books.filter(b => set.has(b.id)); if (!L.length) return false;
  if (typeof parent337 === 'function' && !(await parent337('Supprimer des livres'))) return false; // V3.37 : code parent en mode enfant
  if (ask && !await ask312(L.length === 1 ? `Supprimer « ${dispTitle(L[0])} » ?\nIl ira dans la corbeille (restaurable).` : `Supprimer ${L.length} livres ?\nIls iront dans la corbeille (restaurables depuis Paramètres › Corbeille).`)) return false;
  const souhaits = L.every(b => b.wish);   // V4.71 : un souhait retiré n'use pas un point de restauration (corbeille et ↶ suffisent)
  if(!souhaits && !await safetyPoint18('Avant suppression de livres'))return false;
  const batch = 'del_' + uid(), now = Date.now();
  await DB.putMany('trash', L.map(b => ({...b, trashBatch: batch, deletedAt: now, trashLabel: label || `${L.length} livre(s)`})));
  await DB.delMany('books', [...set]); books = books.filter(b => !set.has(b.id)); L.forEach(b => SEL.delete(b.id));
  renderAll(); showUndo(souhaits ? (L.length > 1 ? `${L.length} souhaits retirés` : 'Souhait retiré') : `${L.length} livre${L.length > 1 ? 's' : ''} supprimé${L.length > 1 ? 's' : ''}`, () => restoreTrash(batch));
  return true;
}
async function restoreTrash(batch) {
  const T = (await DB.all('trash')).filter(t => !batch || t.trashBatch === batch); if (!T.length) return toast('Rien à restaurer');
  const back = T.map(t => { const b = {...t}; ['trashBatch', 'deletedAt', 'trashLabel'].forEach(k => delete b[k]); if (b.caseId && !tous491('cases').some(c => c.id === b.caseId)) b.caseId = null; return b; });
  await DB.putMany('books', back); await DB.delMany('trash', T.map(t => t.id));
  books = books.filter(b => !back.some(x => x.id === b.id)).concat(back); renderAll(); toast(`${back.length} livre(s) restauré(s)`);
}
async function purgeTrash() { const old = (await DB.all('trash')).filter(t => Date.now() - t.deletedAt > 30 * 864e5); if (old.length) await DB.delMany('trash', old.map(t => t.id)); }
async function trashHTML() {
  const T = (await DB.all('trash')).filter(t => !HID491.cases.some(c => c.id === t.caseId) && !(HID491.avant && rangs491(cases.find(c => c.id === t.caseId)).has(t.row || 1))), g = new Map(); T.forEach(t => { if (!g.has(t.trashBatch)) g.set(t.trashBatch, []); g.get(t.trashBatch).push(t); });
  if (!T.length) return '<p class="hint">La corbeille est vide. Les livres supprimés y restent 30 jours.</p>';
  return `<table class="mini">${[...g.entries()].sort((a, b) => b[1][0].deletedAt - a[1][0].deletedAt).map(([k, L]) => `<tr><td>${new Date(L[0].deletedAt).toLocaleString('fr-FR', {dateStyle: 'short', timeStyle: 'short'})}</td><td><b>${L.length}</b> livre(s)</td><td class="hint">${esc(L.slice(0, 3).map(dispTitle).join(', '))}${L.length > 3 ? '…' : ''}</td><td style="text-align:right"><button class="btn s sm" data-rest="${k}">Restaurer</button></td></tr>`).join('')}</table>
    <div class="btns"><button class="btn s sm" data-rest="__all">Tout restaurer (${T.length})</button><button class="btn k sm" id="trEmpty">Vider la corbeille</button></div><p class="hint">Les livres supprimés restent 30 jours dans la corbeille.</p>`;
}

/* Sélection : barre du bas de la Liste */
function renderListBar() {
  const bar = $('#listBar'); if (!bar) return; bar.hidden = !books.length; const vis = visible(), nv = vis.filter(b => SEL.has(b.id)).length;
  bar.innerHTML = `<div class="lbar"><label class="hint" style="display:flex;gap:6px;align-items:center;color:var(--navy)"><input type="checkbox" id="lbAll" ${vis.length && nv === vis.length ? 'checked' : ''}> Tout cocher (${vis.length} affiché${vis.length > 1 ? 's' : ''})</label>
    <span class="hint tip455">Astuce : filtrez d'abord (type, statut, recherche…) puis cochez tout.</span><span class="tsp"></span>
    ${SEL.size ? `<b>${SEL.size} coché${SEL.size > 1 ? 's' : ''}</b><span class="hint tip455">Déplacer vers</span><select id="lbCase" class="tsel">${caseOptions(cases.some(c => c.id === curCase) ? curCase : '')}</select><span class="hint">étagère</span><input id="lbRow" type="number" min="1" max="15" value="1" class="tsel" style="width:60px">
    <button class="btn g sm" id="lbMove">Déplacer</button><button class="btn k sm" id="lbDel">Supprimer (${SEL.size})</button><button class="btn s sm" id="lbClr">Décocher</button>` : ''}</div>`;
  $('#lbAll').onchange = e => { vis.forEach(b => e.target.checked ? SEL.add(b.id) : SEL.delete(b.id)); renderList(); renderSelBar(); };
  if ($('#lbDel')) { $('#lbDel').onclick = () => deleteBooks([...SEL], `Suppression depuis la liste`);
    $('#lbMove').onclick = async () => { if (await moveBooks([...SEL], $('#lbCase').value, Math.max(1, parseInt($('#lbRow').value) || 1), `Déplacement de ${SEL.size} livre(s)`)) { SEL.clear(); renderAll(); } };
    $('#lbClr').onclick = () => { SEL.clear(); renderAll(); }; }
}

/* =====================================================================
   V1.7 – DÉTOURAGE PRÉCIS ET REDRESSEMENT DES TRANCHES
   1. l'IA donne un cadre approximatif (et si possible les 4 coins) ;
   2. SCANIBOOK mesure l'inclinaison réelle du livre (bords verticaux) ;
   3. il cherche les vrais bords gauche/droite/haut/bas (contours) ;
   4. il redresse la tranche (correction de perspective) : image verticale.
   ===================================================================== */
const DEG = Math.PI / 180;
function solveH(src, dst) { // homographie src -> dst (4 points)
  const A = [], B = [];
  for (let i = 0; i < 4; i++) { const [u, v] = src[i], [x, y] = dst[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); B.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); B.push(y); }
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
    const d = A[c][c] || 1e-12;
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / d; if (!f) continue; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c]; }
  }
  const h = B.map((b, i) => b / (A[i][i] || 1e-12)); h.push(1); return h;
}
function grayOf(cv) {
  const d = cv.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, cv.width, cv.height).data, g = new Float32Array(cv.width * cv.height);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) g[j] = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; return g;
}
function sobel(g, w, h) {
  const gx = new Float32Array(w * h), gy = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x;
    gx[i] = (g[i - w + 1] + 2 * g[i + 1] + g[i + w + 1]) - (g[i - w - 1] + 2 * g[i - 1] + g[i + w - 1]);
    gy[i] = (g[i + w - 1] + 2 * g[i + w] + g[i + w + 1]) - (g[i - w - 1] + 2 * g[i - w] + g[i - w + 1]); }
  return {gx, gy};
}
/* Inclinaison dominante (degrés) des bords verticaux : >0 = le bas du livre part vers la droite */
function estimateTilt(gx, gy, w, h, x0, x1, y0, y1, hint) {
  const lo = hint == null ? -25 : Math.max(-25, hint - 8), hi = hint == null ? 25 : Math.min(25, hint + 8), N = Math.round((hi - lo) / .5) + 1, H = new Float64Array(N);
  let tot = 0;
  for (let y = Math.max(1, y0 | 0); y < Math.min(h - 1, y1); y += 1) for (let x = Math.max(1, x0 | 0); x < Math.min(w - 1, x1); x += 1) {
    const i = y * w + x, ax = Math.abs(gx[i]), ay = Math.abs(gy[i]); if (ax < 60 || ax < 2 * ay) continue;
    const t = Math.atan(-gy[i] / gx[i]) / DEG; if (t < lo || t > hi) continue; const k = Math.round((t - lo) / .5); H[k] += ax; tot += ax; }
  if (tot < 2000) return hint ?? 0;
  let best = 0, bv = -1;
  for (let k = 0; k < N; k++) { const v = (H[k - 2] || 0) + 2 * (H[k - 1] || 0) + 3 * H[k] + 2 * (H[k + 1] || 0) + (H[k + 2] || 0); if (v > bv) { bv = v; best = k; } }
  return lo + best * .5;
}
function domColor(d, w, h) {
  const bins = new Map(), x0 = Math.floor(w * .15), x1 = Math.ceil(w * .85), y0 = Math.floor(h * .06), y1 = Math.ceil(h * .94);
  for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { const i = (y * w + x) * 4, key = (d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4);
    const e = bins.get(key) || [0, 0, 0, 0]; e[0]++; e[1] += d[i]; e[2] += d[i + 1]; e[3] += d[i + 2]; bins.set(key, e); }
  let best = [1, 128, 128, 128]; bins.forEach(e => { if (e[0] > best[0]) best = e; });
  return '#' + [1, 2, 3].map(j => Math.round(best[j] / best[0]).toString(16).padStart(2, '0')).join('');
}
const imgW = img => img.naturalWidth || img.videoWidth || img.width, imgH = img => img.naturalHeight || img.videoHeight || img.height;
/* Cherche le quadrilatère exact de la tranche autour d'un cadre approximatif B {x0,y0,x1,y1} (pixels) */
function autoQuad(img, B, tHint = null) { try { return autoQuad20(img, B, tHint); } catch (e) { console.warn('LibraID V2.20 détourage', e); return autoQuadV1(img, B, tHint); } }
function autoQuadV1(img, B, tHint = null) {
  const IW = imgW(img), IH = imgH(img), bw = Math.max(2, B.x1 - B.x0), bh = Math.max(4, B.y1 - B.y0);
  const mx = .35 * bw + .06 * bh, my = .08 * bh;
  const rx0 = clamp(B.x0 - mx, 0, IW), rx1 = clamp(B.x1 + mx, 0, IW), ry0 = clamp(B.y0 - my, 0, IH), ry1 = clamp(B.y1 + my, 0, IH);
  const k = Math.min(2.5, 380 / Math.max(1, ry1 - ry0)), w = Math.max(8, Math.round((rx1 - rx0) * k)), h = Math.max(8, Math.round((ry1 - ry0) * k));
  const C0 = document.createElement('canvas'); C0.width = w; C0.height = h; C0.getContext('2d').drawImage(img, rx0, ry0, rx1 - rx0, ry1 - ry0, 0, 0, w, h);
  const bx0 = (B.x0 - rx0) * k, bx1 = (B.x1 - rx0) * k, by0 = (B.y0 - ry0) * k, by1 = (B.y1 - ry0) * k, bwk = bx1 - bx0, bhk = by1 - by0;
  const S0 = sobel(grayOf(C0), w, h);
  const t = estimateTilt(S0.gx, S0.gy, w, h, bx0 - .3 * bwk, bx1 + .3 * bwk, by0 + .1 * bhk, by1 - .1 * bhk, tHint);
  const tr = t * DEG, cs = Math.cos(tr), sn = Math.sin(tr), cx = w / 2, cy = h / 2;
  const rot = (p, s) => [cs * (p[0] - cx) - s * sn * (p[1] - cy) + cx, s * sn * (p[0] - cx) + cs * (p[1] - cy) + cy]; // s=+1 : C0->C1 ; s=-1 : C1->C0
  const C1 = document.createElement('canvas'); C1.width = w; C1.height = h; const c1 = C1.getContext('2d'); c1.translate(cx, cy); c1.rotate(tr); c1.drawImage(C0, -cx, -cy);
  const {gx, gy} = sobel(grayOf(C1), w, h);
  const bc = rot([(bx0 + bx1) / 2, (by0 + by1) / 2], 1), as = Math.abs(sn);
  const wT = Math.max(.35 * bwk, (bwk - bhk * as) / Math.max(.5, cs)), hT = Math.max(.6 * bhk, (bhk - wT * as) / Math.max(.5, cs));
  // bords gauche / droit : profil des contours verticaux
  const ya = clamp(Math.round(bc[1] - .38 * hT), 1, h - 2), yb = clamp(Math.round(bc[1] + .38 * hT), 2, h - 1), P = new Float64Array(w);
  for (let y = ya; y < yb; y++) for (let x = 1; x < w - 1; x++) P[x] += Math.abs(gx[y * w + x]);
  const pick = (A, e, lo, hi, win) => { let best = e, bv = -1; for (let x = Math.max(1, Math.round(lo)); x <= Math.min(A.length - 2, Math.round(hi)); x++) {
    const v = (A[x - 1] + 2 * A[x] + A[x + 1]) * (1 - .45 * Math.abs(x - e) / win); if (v > bv) { bv = v; best = x; } } return best; };
  const eL = bc[0] - wT / 2, eR = bc[0] + wT / 2, win = Math.max(4, .35 * wT);
  let L = pick(P, eL, eL - win, Math.min(eL + win, bc[0] - .2 * wT), win), R = pick(P, eR, Math.max(eR - win, bc[0] + .2 * wT), eR + win, win);
  if (R - L < .45 * wT || R - L > 1.7 * wT) { L = eL; R = eR; }
  // bords haut / bas : profil des contours horizontaux dans la tranche
  const xa = clamp(Math.round(L + .15 * (R - L)), 1, w - 2), xb = clamp(Math.round(R - .15 * (R - L)), xa + 1, w - 1), Q = new Float64Array(h);
  for (let y = 1; y < h - 1; y++) for (let x = xa; x < xb; x++) Q[y] += Math.abs(gy[y * w + x]);
  const eT = bc[1] - hT / 2, eB = bc[1] + hT / 2, wy = Math.max(4, .16 * hT);
  let T = pick(Q, eT, eT - wy, eT + wy, wy), Bt = pick(Q, eB, eB - wy, eB + .5 * wy, wy);
  if (Bt - T < .7 * hT || Bt - T > 1.3 * hT) { T = eT; Bt = eB; }
  const dx = .025 * (R - L) + .5, dy = .004 * (Bt - T);
  const quad = [[L + dx, T + dy], [R - dx, T + dy], [R - dx, Bt - dy], [L + dx, Bt - dy]].map(p => { const q = rot(p, -1); return [rx0 + q[0] / k, ry0 + q[1] / k]; });
  return {quad, tilt: t};
}
/* Redresse le quadrilatère (pixels) en une tranche verticale */
function extractQuad(img, Q, maxH = SPINE_H) {
  const IW = imgW(img), IH = imgH(img), dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const hpx = (dd(Q[0], Q[3]) + dd(Q[1], Q[2])) / 2, wpx = (dd(Q[0], Q[1]) + dd(Q[3], Q[2])) / 2;
  const oh = Math.round(clamp(hpx, 40, maxH)), ow = Math.max(3, Math.round(wpx * oh / Math.max(1, hpx)));
  const xs = Q.map(p => p[0]), ys = Q.map(p => p[1]);
  const sx0 = clamp(Math.floor(Math.min(...xs)) - 2, 0, IW - 1), sy0 = clamp(Math.floor(Math.min(...ys)) - 2, 0, IH - 1);
  const sx1 = clamp(Math.ceil(Math.max(...xs)) + 2, sx0 + 1, IW), sy1 = clamp(Math.ceil(Math.max(...ys)) + 2, sy0 + 1, IH);
  const f = Math.min(1, 1.6 * oh / Math.max(1, hpx)), sw = Math.max(1, Math.round((sx1 - sx0) * f)), sh = Math.max(1, Math.round((sy1 - sy0) * f));
  const sc = document.createElement('canvas'); sc.width = sw; sc.height = sh; const sx = sc.getContext('2d', {willReadFrequently: true}); sx.imageSmoothingQuality = 'high';
  sx.drawImage(img, sx0, sy0, sx1 - sx0, sy1 - sy0, 0, 0, sw, sh); const sd = sx.getImageData(0, 0, sw, sh).data;
  const Hm = solveH([[0, 0], [ow, 0], [ow, oh], [0, oh]], Q.map(p => [(p[0] - sx0) * f, (p[1] - sy0) * f]));
  const oc = document.createElement('canvas'); oc.width = ow; oc.height = oh; const ox = oc.getContext('2d'), od = ox.createImageData(ow, oh), o = od.data;
  for (let v = 0; v < oh; v++) for (let u = 0; u < ow; u++) {
    const uu = u + .5, vv = v + .5, z = Hm[6] * uu + Hm[7] * vv + 1, X = (Hm[0] * uu + Hm[1] * vv + Hm[2]) / z - .5, Y = (Hm[3] * uu + Hm[4] * vv + Hm[5]) / z - .5;
    const x0 = clamp(Math.floor(X), 0, sw - 1), y0 = clamp(Math.floor(Y), 0, sh - 1), x1 = Math.min(sw - 1, x0 + 1), y1 = Math.min(sh - 1, y0 + 1), ax = clamp(X - x0, 0, 1), ay = clamp(Y - y0, 0, 1);
    const i00 = (y0 * sw + x0) * 4, i10 = (y0 * sw + x1) * 4, i01 = (y1 * sw + x0) * 4, i11 = (y1 * sw + x1) * 4, j = (v * ow + u) * 4;
    for (let c = 0; c < 3; c++) o[j + c] = (sd[i00 + c] * (1 - ax) + sd[i10 + c] * ax) * (1 - ay) + (sd[i01 + c] * (1 - ax) + sd[i11 + c] * ax) * ay;
    o[j + 3] = 255; }
  ox.putImageData(od, 0, 0);
  return {crop: oc.toDataURL('image/jpeg', .86), color: domColor(o, ow, oh), wpx, hpx};
}
const quadNorm = (Q, img) => Q.map(p => [+(p[0] / imgW(img)).toFixed(5), +(p[1] / imgH(img)).toFixed(5)]);
const quadPx = (q, img) => q.map(p => [p[0] * imgW(img), p[1] * imgH(img)]);
const quadBox = Q => ({x0: Math.min(...Q.map(p => p[0])), y0: Math.min(...Q.map(p => p[1])), x1: Math.max(...Q.map(p => p[0])), y1: Math.max(...Q.map(p => p[1]))});
/* Détection d'un livre pendant le scan : cadre IA (+ coins IA) -> détourage précis + redressement */
function spineFromDetection(img, box, coins) {
  const IW = imgW(img), IH = imgH(img);
  let B = {x0: box[1] / 1000 * IW, y0: box[0] / 1000 * IH, x1: box[3] / 1000 * IW, y1: box[2] / 1000 * IH}, tHint = null;
  if (Array.isArray(coins) && coins.length === 4 && coins.every(c => Array.isArray(c) && c.length === 2 && c.every(isFinite))) {
    const P = coins.map(c => [clamp(+c[0], 0, 1000) / 1000 * IW, clamp(+c[1], 0, 1000) / 1000 * IH]), qb = quadBox(P);
    const ov = Math.max(0, Math.min(qb.x1, B.x1) - Math.max(qb.x0, B.x0)) * Math.max(0, Math.min(qb.y1, B.y1) - Math.max(qb.y0, B.y0));
    if (ov > .5 * (B.x1 - B.x0) * (B.y1 - B.y0)) { // coins cohérents avec le cadre
      const dy = ((P[3][1] - P[0][1]) + (P[2][1] - P[1][1])) / 2, dx = ((P[3][0] - P[0][0]) + (P[2][0] - P[1][0])) / 2;
      if (dy > 0) tHint = clamp(Math.atan(dx / dy) / DEG, -25, 25); }
  }
  const q = autoQuad(img, B, tHint), sp = extractQuad(img, q.quad);
  return {...sp, quad: quadNorm(q.quad, img), tilt: q.tilt};
}
/* Redressement d'une tranche déjà enregistrée (anciens imports : on repart de la découpe d'origine) */
const FRAME_GAIN = .3;   // V4.38 : gain de netteté exigé avant de remplacer un cadre enregistré (en dessous, le cadre est déjà bon)
const frameKept = b => !!b.okQuad && b.okQuad === JSON.stringify(b.quad);   // cadre validé à la main avec « Appliquer »
/* V5.05 : tranche déjà découpée, sans sa photo d'étagère. Son bord EST le bord du livre : la redécouper rognait le titre (mesuré sur de vraies tranches :
   jusqu'à 47 % de la largeur). Elle n'est recadrée que s'il reste à l'évidence du décor autour (gain > 1,1 : jamais atteint par une tranche bien découpée).
   Une tranche dessinée par LibraID (V3.21) n'a rien autour d'elle : jamais recadrée. */
const COUPE505 = 1.1, plein505 = img => [[0, 0], [imgW(img), 0], [imgW(img), imgH(img)], [0, imgH(img)]];
const loin505 = (p, q, img) => p.some((v, i) => Math.abs(v[0] - q[i][0]) > imgW(img) * .03 || Math.abs(v[1] - q[i][1]) > imgH(img) * .015);
function coupe505(img) { const a = auto415(img, plein505(img)); return a.gain > COUPE505 ? a.quad : plein505(img); }
async function dessinee505(b, k = 'spineImg') { if (!b || !b.spineGen321 || !hasImg360(b, k)) return false; const n = imgLen360(b, k); if (n !== undefined && n !== +b.spineGen321.split(':')[0]) return false; return fp321(await imgData360(imgKey360(b, k))) === b.spineGen321; }
/* rend la tranche dessinée entière et la taille d'avant ; false : rien à réparer */
async function rends505(b) {
  if (!b.srcRef?.orig || !b.quad || frameKept(b) || !await dessinee505(b, 'spineOrig')) return false;
  const o = await imgData360(imgKey360(b, 'spineOrig')), im = await srcToImg(o), p = b.previousSpine18;
  b.spineImg = o; b.spineOrig = null; b.quad = null; b.srcRef = null; if (p && !p.quad && p.wU) { b.wU = p.wU; if (p.hU) b.hU = p.hU; } else if (b.hU) b.wU = Math.round(clamp(b.hU * imgW(im) / imgH(im), 6, 95)); return true;
}
async function restraighten(b) {
  if (!b.spineImg || await dessinee505(b)) return false;
  const imp = b.srcRef?.imp ? imports.find(i => i.id === b.srcRef.imp) : null, hd = imp?.hd?.[b.srcRef.pi];
  if (b.quad && frameKept(b)) return false;
  if (hd && b.quad) { const img = await srcToImg(hd), q = auto415(img, quadPx(b.quad, img)); if (q.gain <= FRAME_GAIN) return false; applySpine(b, extractQuad(img, q.quad), quadNorm(q.quad, img)); return true; }
  if (await rends505(b)) return true;
  const coupe = !!b.srcRef?.orig && !!b.quad && !!b.spineOrig, img = await srcToImg(b.spineOrig && coupe ? b.spineOrig : b.spineImg), q = coupe505(img);
  if (!loin505(q, coupe ? quadPx(b.quad, img) : plein505(img), img)) return false;
  if (!coupe) b.spineOrig = b.spineImg; b.srcRef = {orig: true}; applySpine(b, extractQuad(img, q), quadNorm(q, img)); return true;
}
/* au démarrage, une fois : tranches dessinées que « Redresser » avait rognées */
async function repare505() {
  let n = 0; for (const b of books.filter(b => b.spineGen321 && b.srcRef?.orig && b.quad && !frameKept(b))) { try { if (!await rends505(b)) continue; n++; const J = typeof J70 !== 'undefined' ? J70.J : null; if (J) J.tait(b.id); try { b.updatedAt = Date.now(); await DB.put('books', b); } finally { if (J) J.rend(b.id); } } catch (e) { console.warn('LibraID V5.05 tranche', e); } await sleep(30); }
  if (n) renderAll(); return n;
}
{ const go = () => { if (typeof books !== 'undefined' && books.length && DB.db) setTimeout(() => repare505().catch(e => console.warn('LibraID V5.05', e)), navigator.webdriver ? 600000 : 9000); else setTimeout(go, 3000); }; setTimeout(go, 2500); }
/* V2.24 : taille après un recadrage.
   Avant : hauteur et largeur recalculées en comparant la nouvelle découpe à l'échelle de la photo
   du scan (pxMed). Or un recadrage se fait souvent sur la tranche déjà découpée ou sur la photo HD,
   dont l'échelle est différente : le tome devenait plus petit (ou énorme).
   Désormais : la HAUTEUR est conservée (ou prise sur les autres tomes de la série) et seule
   l'ÉPAISSEUR est déduite des proportions de la nouvelle découpe, avec des limites réalistes. */
function seriesPeers24(b) { const k = norm(b.series || ''); return k ? books.filter(o => o !== b && o.id !== b.id && !o.wish && norm(o.series || '') === k) : []; }
const median24 = a => { const v = a.filter(x => Number.isFinite(x)).sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : null; };
function seriesSize24(b) { const P = seriesPeers24(b), d = P.map(o => bookDims(o)); if (!P.length) return null; return {h: median24(d.map(x => x.h)), w: median24(d.map(x => x.w)), n: P.length}; }
function maxThick24(h, b) { return Math.round(h * (['BD', 'Comics', 'Beau livre'].includes(b.type) || b.height === 'grande' ? .22 : .34)); }
function applySpine(b, sp, qn) {
  if(!b.previousSpine18||b.previousSpine18.spineImg!==b.spineImg)preserveSpine18(b);
  const before = bookDims(b), ser = seriesSize24(b);
  b.quad = qn; b.spineImg = sp.crop; b.color = sp.color;
  const h = Math.round(clamp(ser ? ser.h : before.h, 90, 300)), ratio = sp.wpx / Math.max(1, sp.hpx);
  b.hU = h; b.wU = Math.round(clamp(h * ratio, 6, Math.max(8, maxThick24(h, b))));
}
async function restraightenMany(list, btn) {
  if(!await safetyPoint18('Avant redressement groupé'))return;
  const L = list.filter(b => b.spineImg); if (!L.length) return toast('Aucune tranche photographiée à redresser');
  let n = 0, done = 0; const lbl = btn ? btn.innerHTML : '';
  for (const b of L) { try { if (await restraighten(b)) { await DB.put('books', b); n++; } } catch (e) { console.warn(e); }
    if (btn) btn.innerHTML = `<span class="spin"></span> ${++done}/${L.length}`; else done++; if (done % 8 === 0) await sleep(0); }
  if (btn) btn.innerHTML = lbl; renderAll(); toast(n ? `${n} tranche(s) corrigée(s) sur ${L.length}. Les autres étaient déjà bien cadrées.` : 'Toutes les tranches étaient déjà bien cadrées', 6000);
}

/* ----- Éditeur de détourage V2.20 : zoom, loupe, réglage au pixel près + aperçu redressé ----- */
async function openQuadEditor({src, quad, title = 'Ajuster le détourage', onSave, toolBook = null, coupe = false}) {
  const img = await srcToImg(src), IW = imgW(img), IH = imgH(img);
  let Q = quad ? quadPx(quad, img) : [[0, 0], [IW, 0], [IW, IH], [0, IH]];
  const originalQ = JSON.stringify(Q);
  const bb = quadBox(Q), bw = bb.x1 - bb.x0, bh = bb.y1 - bb.y0;
  const R = {x0: clamp(bb.x0 - Math.max(.8 * bw, .12 * bh), 0, IW), y0: clamp(bb.y0 - .1 * bh, 0, IH), x1: clamp(bb.x1 + Math.max(.8 * bw, .12 * bh), 0, IW), y1: clamp(bb.y1 + .1 * bh, 0, IH)};
  openModal(`<div class="dhead"><h3>${esc(title)}</h3><button class="x" data-close>×</button></div><div class="mbody">
    <p class="hint" style="margin-top:0">Faites glisser les 4 coins dorés sur les bords réels de la tranche (y compris si le livre penche). Les carrés au milieu des côtés déplacent un bord entier ; glisser à l'intérieur déplace tout le cadre. Pour un réglage fin : zoomez (＋, pincer ou molette), une loupe apparaît pendant le déplacement ; touchez un coin puis utilisez les flèches pour l'ajuster au pixel près. L'aperçu montre la tranche redressée, telle qu'elle apparaîtra sur l'étagère.</p>
    <div class="fe20-wrap"><div class="fe20-area" id="qeArea"></div><div class="fe20-side"><div class="hint">Aperçu redressé</div><img id="qePrev" alt=""></div></div>
    <p class="hint" id="qeProp" role="status" hidden>Un cadre plus juste a été trouvé. Touchez « Appliquer » pour le garder. <button class="btn s" id="qeBack">Revenir au cadre enregistré</button></p>
    ${fineToolbar20()}
    <div class="btns"><button class="btn s" id="qeAuto">Détection automatique</button><button class="btn s" id="qeStraight">Rectangle droit</button><button class="btn s" id="qePlat466">Livre couché</button><span class="tsp"></span><button class="btn s" data-close>Annuler</button><button class="btn g" id="qeOk">Appliquer</button></div></div>`);
  let pt = 0;
  const preview = () => { clearTimeout(pt); pt = setTimeout(() => { try { if ($('#qePrev')) $('#qePrev').src = extractQuad(img, aplat466(Q) ? photo466(Q) : Q).crop; } catch (e) {} }, 70); };
  const ed = fineEditor20({area: $('#qeArea'), source: img, Q, onChange: q => { Q = q; preview(); }});
  bindFineToolbar20($('#mbox'), ed, () => R);
  ed.fit(R); preview();
  $('#qeAuto').onclick = async () => { if (coupe) { const d = await dessinee505(toolBook, toolBook.spineOrig ? 'spineOrig' : 'spineImg'); Q = d ? plein505(img) : coupe505(img); ed.setQ(Q); preview();   // V5.05 : tranche déjà découpée
      if (!loin505(Q, plein505(img), img)) toast(d ? 'Cette tranche est dessinée par LibraID : elle est gardée entière.' : 'Cette tranche est déjà découpée au bord : elle est gardée entière.', 5000); return; }
    const b = quadBox(Q), dy = ((Q[3][1] - Q[0][1]) + (Q[2][1] - Q[1][1])) / 2, dx = ((Q[3][0] - Q[0][0]) + (Q[2][0] - Q[1][0])) / 2; Q = auto415(img, Q, dy > 0 ? clamp(Math.atan(dx / dy) / DEG, -25, 25) : null).quad; ed.setQ(Q); preview(); };
  $('#qeStraight').onclick = () => { const b = quadBox(Q); Q = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]]; ed.setQ(Q); preview(); };
  // V4.66 : cadre tourné d'un quart de tour autour de son centre (livre posé à plat, ou retour à un livre debout)
  const nomPlat = () => { $('#qePlat466').textContent = T28(aplat466(Q) ? 'Livre debout' : 'Livre couché'); };
  $('#qePlat466').onclick = () => { const b = quadBox(Q), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, w = Math.min(b.y1 - b.y0, IW), h = Math.min(b.x1 - b.x0, IH), x = clamp(cx - w / 2, 0, IW - w), y = clamp(cy - h / 2, 0, IH - h);
    Q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; ed.setQ(Q); ed.fit({x0: clamp(x - w * .3, 0, IW), y0: clamp(y - h * 1.5, 0, IH), x1: clamp(x + w * 1.3, 0, IW), y1: clamp(y + h * 2.5, 0, IH)}); preview(); nomPlat(); }; nomPlat();
  /* V4.38 : un ancien cadre n'est jamais recalculé tout seul. À l'ouverture, un cadre nettement meilleur est proposé (rien n'est enregistré avant « Appliquer »). */
  let proposed = null; const savedQ = Q;
  if (toolBook && quad && (coupe || !toolBook.srcRef?.orig) && !frameKept(toolBook)) setTimeout(async () => { try { if (!$('#qeProp') || JSON.stringify(Q) !== originalQ) return;
    if (coupe) { const q = await dessinee505(toolBook, 'spineOrig') ? plein505(img) : coupe505(img); if (!$('#qeProp') || JSON.stringify(Q) !== originalQ || !loin505(q, Q, img)) return; Q = q; }   // V5.05 : ancien cadre rogné dans une tranche déjà découpée
    else { const a = auto415(img, Q); if (a.gain <= FRAME_GAIN) return; Q = a.quad; }
     ed.setQ(Q); proposed = JSON.stringify(Q); preview(); $('#qeProp').hidden = false;
    $('#qeBack').onclick = () => { Q = savedQ.map(p => [...p]); ed.setQ(Q); preview(); $('#qeProp').hidden = true; }; } catch (e) { console.warn('LibraID V4.38 cadre proposé', e); } }, 60);
  const guard = () => [originalQ, proposed].includes(JSON.stringify(Q)) || confirm('Le détourage non enregistré sera abandonné. Continuer ?'); modalLeaveGuard = guard;
  const prevCleanup = modalExtraCleanup; modalExtraCleanup = () => { prevCleanup?.(); ed.destroy(); clearTimeout(pt); };
  if (toolBook) toolNav(toolBook, 'quad', guard);
  $('#qeOk').onclick = async () => { if (toolBook && !await safetyPoint18('Avant détourage')) return; Q = droit466(Q); const sp = extractQuad(img, Q); sp.plat = aplat466(Q); modalLeaveGuard = null; closeModal(); await onSave(quadNorm(Q, img), sp); };
  if (toolBook) attachToolEnhance18(toolBook, 'quad'); else enhanceModal18();
}

/* =====================================================================
   V1.9 – DÉPLACER UNE ÉTAGÈRE PAR SIMPLE GLISSER (poignée ⇕ à gauche)
   + RETOUR À L'ÉTAT D'ORIGINE DES PHOTOS
   ===================================================================== */
let sdrag = null;
$('#unit').addEventListener('mousedown', e => {
  const g = e.target.closest('.shgrip'); if (!g || e.button !== 0) return;
  e.preventDefault(); e.stopPropagation();
  const i = g.dataset.grip.lastIndexOf('|'), cid = g.dataset.grip.slice(0, i), r = +g.dataset.grip.slice(i + 1);
  if (HID491.avant && rangs491(cases.find(c => c.id === cid)).size) return;   // V4.91
  const grps = $$('#unit .rowgrp');
  // V2.47 : le menu des meubles (dépôt vers un autre meuble) ne s'ouvre qu'une fois le glisser commencé
  sdrag = {cid, r, n: grps.length, y0: e.clientY, rowH: +$('#unit').dataset.rowh || 200, target: r, toCase: null, moved: false, grps};
  grps.forEach(x => x.classList.add('anim')); grps[r - 1].classList.remove('anim'); grps[r - 1].classList.add('lift');
  document.body.style.cursor = 'grabbing'; $('#tip').style.display = 'none';
});
window.addEventListener('mousemove', e => {
  if (!sdrag) return; const S = sdrag, dy = (e.clientY - S.y0) / (VIEW.k * VIEW.z);
  if (Math.abs(dy) > 4 && !S.moved) { S.moved = true; document.body.classList.add('dnd'); }
  S.target = clamp(S.r + Math.round(dy / S.rowH), 1, S.n);
  S.grps[S.r - 1].style.transform = `translateY(${dy}px) translateZ(30px)`;
  S.grps.forEach((g, k) => { const row = k + 1; if (row === S.r) return; let sh = 0;
    if (S.r < S.target && row > S.r && row <= S.target) sh = -S.rowH; if (S.r > S.target && row >= S.target && row < S.r) sh = S.rowH;
    g.style.transform = sh ? `translateY(${sh}px)` : ''; });
  $$('#caseBar .dropok').forEach(x => x.classList.remove('dropok'));
  const cb = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.matches && el.matches('#caseBar button[data-case]') && ![ALL, '__add', '__clearai', NONE, S.cid].includes(el.dataset.case));
  S.toCase = cb ? cb.dataset.case : null; if (cb) cb.classList.add('dropok');
});
window.addEventListener('mouseup', async () => {
  if (!sdrag) return; const S = sdrag; sdrag = null; document.body.style.cursor = ''; document.body.classList.remove('dnd');
  $$('#caseBar .dropok').forEach(x => x.classList.remove('dropok'));
  S.grps.forEach(g => { g.style.transform = ''; g.classList.remove('lift', 'anim'); });
  if (!S.moved && !S.toCase) { // V2.47 : un simple clic ouvre le menu de l'étagère ici même (le « click » n'arrivait pas, Mac)
    justDragged = true; setTimeout(() => justDragged = false, 120); return openShelfMenu20(S.cid + '|' + S.r); }
  justDragged = true; setTimeout(() => justDragged = false, 80);
  const inRow = books.filter(b => caseOf(b) === S.cid && (b.row || 1) === S.r);
  if (S.toCase) {
    const c = cases.find(x => x.id === S.toCase); if (!c) return;
    const row = Math.max(0, ...books.filter(b => b.caseId === c.id).map(b => b.row || 1)) + 1;
    pushUndo(`Étagère ${S.r} déplacée vers « ${c.name} »`);
    const de = cases.find(x => x.id === S.cid); if (rangs491(de).has(S.r)) { await suit491(de, r => r === S.r ? 0 : r); c.etag491 = [...rangs491(c), row]; await DB.put('cases', c); }   // V4.91
    inRow.forEach(b => { b.caseId = c.id; b.row = row; }); if ((c.rows || 3) < row) { c.rows = row; await DB.put('cases', c); }
    await DB.putMany('books', inRow); renderAll(); return showUndo(`Étagère déplacée vers « ${c.name} » (étagère ${row})`);
  }
  if (S.target === S.r) return;
  const order = Array.from({length: S.n}, (_, k) => k + 1); order.splice(S.r - 1, 1); order.splice(S.target - 1, 0, S.r);
  const map = {}; order.forEach((old, k) => map[old] = k + 1);
  pushUndo(`Étagère ${S.r} déplacée en position ${S.target}`);
  const ch = books.filter(b => caseOf(b) === S.cid); ch.forEach(b => b.row = map[b.row || 1] || b.row);
  await suit491(cases.find(x => x.id === S.cid), r => map[r] || r);
  await DB.putMany('books', ch); renderAll(); showUndo(`Étagère ${S.r} → position ${S.target}`);
});

async function restoreOrigin() {
  const ids = curCase === ALL ? cases.map(c => c.id) : [curCase]; if (cases.some(c => ids.includes(c.id) && fige491(c))) return;
  const L = books.filter(b => b.orig && (ids.includes(b.orig.caseId) || ids.includes(b.caseId)));
  if (!L.length) return toast('Aucun livre importé par photo ici : rien à remettre');
  const n = L.filter(b => b.orig.caseId !== (b.caseId || null) || b.orig.row !== (b.row || 1) || b.orig.position !== b.position).length;
  if (!n) return toast('Tout est déjà rangé comme sur les photos d\'origine');
  if (!await ask312(`Remettre ${n} livre(s) et leurs étagères exactement comme sur les photos d'origine ?\n(Vous pourrez annuler avec ↶)`)) return;
  await reorderByOrig(L, 'Retour à l\'état des photos'); showUndo(`${n} livre(s) remis comme sur les photos`);
}

/* =====================================================================
   SCANIBOOK V1.9.5 – RECONNAISSANCE « DÉCOUPER PUIS LIRE »
   L'IA est bonne pour LIRE une tranche, mauvaise pour la DÉLIMITER.
   1. Lecture d'ensemble (IA) : titres probables + position des étagères.
   2. Découpage par l'application, sans IA : sur chaque étagère, détection
      des séparations entre tranches (bords verticaux qui traversent toute
      la hauteur des livres), en suivant l'inclinaison locale des livres.
   3. Chaque tranche est redressée, agrandie, puis LUE par l'IA par lots
      de 12, avec le titre probable et le voisin comme indices.
   4. Morceaux d'un même livre recollés ; non-livres retirés ; tranches
      contenant plusieurs poches partagées.
   ===================================================================== */
(function () {
  const VER = '1.9.5';
  const CL = (v, a, b) => Math.max(a, Math.min(b, v));
  const med = a => { const s = a.filter(v => isFinite(v)).sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  const pct = (a, p) => { const s = Float64Array.from(a).sort(); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
  const setMsg = h => { const m = document.querySelector('#sMsg'); if (m) m.innerHTML = '<span class="spin"></span> ' + h; const T = window.SCAN_T; if (T) { const k = h.replace(/^Photo \d+\/\d+ : /, '').replace(/\s*\d+\/\d+.*$|…$/, '').trim(), now = performance.now(), L = T.steps[T.steps.length - 1]; if (!L || L.k !== k) { if (L) L.ms = now - L.t; T.steps.push({k, t: now}); } } };
  const asList = o => Array.isArray(o) ? o : (o && (o.livres || o.tranches)) || [];
  const NOBOOK = 'Ignore STRICTEMENT tout ce qui n\'est pas un livre : objets décoratifs, sabre, vase, cadre, boîte, montant ou planche du meuble.';

  /* réponse JSON tronquée : on garde les objets complets */
  const oldParse = parseJSON;
  parseJSON = function (t) {
    try { return oldParse(t); } catch (e) {
      const s = String(t), i = s.indexOf('['); if (i < 0) throw e;
      const out = []; let depth = 0, start = -1, inStr = false, esc = false;
      for (let k = i + 1; k < s.length; k++) { const ch = s[k];
        if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
        if (ch === '"') inStr = true; else if (ch === '{') { if (!depth) start = k; depth++; }
        else if (ch === '}') { depth--; if (!depth && start >= 0) { try { out.push(JSON.parse(s.slice(start, k + 1))); } catch (er) {} start = -1; } }
        else if (ch === ']' && !depth) break; }
      if (!out.length) throw e; return {livres: out};
    }
  };

  /* ---------- outils image ---------- */
  function sobelOf(cv, enh) {
    const w = cv.width, h = cv.height, d = cv.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
    for (let i = 0, j = 0; i < d.length; i += 4, j++) g[j] = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
    const O = Object.assign({lv: true, ch: true}, window.W46 || {});
    // V2.47 : optimisation automatique de la photo pour le découpage : niveaux étirés et zones sombres éclaircies
    // (tranches noires côte à côte), puis bords de couleur en plus des bords de luminosité (rouge contre bleu de même clarté)
    // V3.63 : éclairage égalisé : la clarté moyenne de chaque zone (grille lissée, sans marches) est ramenée à celle de la bande,
    // un côté dans l'ombre ou un reflet ne change plus la force des bords
    if (enh && (O.il ?? (window.LIGHT363 && window.LIGHT363.bad ? .7 : 0))) { const bs = Math.max(12, h / 5), nx = Math.max(2, Math.round(w / bs) + 1), ny = Math.max(2, Math.round(h / bs) + 1), S = new Float32Array(nx * ny), N = new Float32Array(nx * ny);
      for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const i = Math.round(y / h * (ny - 1)) * nx + Math.round(x / w * (nx - 1)); S[i] += g[y * w + x]; N[i]++; }
      let M = 0; for (let i = 0; i < S.length; i++) { S[i] /= Math.max(1, N[i]); M += S[i] / S.length; }
      const S2 = S.map((v, i) => { const x = i % nx, y = i / nx | 0; let a = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue; const p = (dx ? 1 : 2) * (dy ? 1 : 2); a += S[Y * nx + X] * p; n += p; } return a / n; });
      const pw = O.il || .7, gn = S2.map(v => CL(Math.pow((M + 6) / (v + 6), pw), .5, 4));
      for (let y = 0; y < h; y++) { const fy = y / h * (ny - 1), y0 = Math.min(ny - 2, fy | 0), ay = fy - y0; for (let x = 0; x < w; x++) { const fx = x / w * (nx - 1), x0 = Math.min(nx - 2, fx | 0), ax = fx - x0, i = y0 * nx + x0;
        const j = y * w + x; g[j] = Math.min(255, g[j] * ((gn[i] * (1 - ax) + gn[i + 1] * ax) * (1 - ay) + (gn[i + nx] * (1 - ax) + gn[i + nx + 1] * ax) * ay)); } } }
    if (enh && O.lv) { const H = new Uint32Array(256); for (let j = 0; j < g.length; j += 3) H[g[j] | 0]++; const n = Math.ceil(g.length / 3), at = q => { let c = 0; for (let v = 0; v < 256; v++) { c += H[v]; if (c >= n * q) return v; } return 255; };
      const lo = at(.01), hi = Math.max(lo + 20, at(.99)), m = CL((at(.5) - lo) / (hi - lo), .05, .95), ga = CL(Math.log(.45) / Math.log(m), .5, 1.1), LUT = new Float32Array(256);
      for (let v = 0; v < 256; v++) LUT[v] = 255 * Math.pow(CL((v - lo) / (hi - lo), 0, 1), ga);
      for (let j = 0; j < g.length; j++) g[j] = LUT[g[j] | 0];
      if (O.lc) { // contraste local : chaque colonne de blocs ramenée à un écart type commun
        const bs = Math.max(8, Math.round(h / 8)); for (let by = 0; by < h; by += bs) for (let bx = 0; bx < w; bx += bs) { let s1 = 0, s2 = 0, n = 0; const ye = Math.min(h, by + bs), xe = Math.min(w, bx + bs);
          for (let y = by; y < ye; y++) for (let x = bx; x < xe; x++) { const v = g[y * w + x]; s1 += v; s2 += v * v; n++; } const mu = s1 / n, sd = Math.sqrt(Math.max(0, s2 / n - mu * mu)), f = CL(O.lc / (sd + 8), .7, 2.5);
          for (let y = by; y < ye; y++) for (let x = bx; x < xe; x++) { const j = y * w + x; g[j] = mu + (g[j] - mu) * f; } } } }
    const gx = new Float32Array(w * h), gy = new Float32Array(w * h);
    const sob = (c, wt) => { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x;
      const X = ((c[i - w + 1] + 2 * c[i + 1] + c[i + w + 1]) - (c[i - w - 1] + 2 * c[i - 1] + c[i + w - 1])) * wt, Y = ((c[i + w - 1] + 2 * c[i + w] + c[i + w + 1]) - (c[i - w - 1] + 2 * c[i - w] + c[i - w + 1])) * wt;
      if (Math.abs(X) + Math.abs(Y) > Math.abs(gx[i]) + Math.abs(gy[i])) { gx[i] = X; gy[i] = Y; } } };
    sob(g, 1);
    if (enh && O.ch) { const A = new Float32Array(w * h), Bb = new Float32Array(w * h); for (let i = 0, j = 0; i < d.length; i += 4, j++) { A[j] = d[i] - d[i + 1]; Bb[j] = (d[i] + d[i + 1]) / 2 - d[i + 2]; } sob(A, .7); sob(Bb, .7); }
    return {g, gx, gy, w, h};
  }
  function solveHom(src, dst) {
    const A = [], B = [];
    for (let i = 0; i < 4; i++) { const [u, v] = src[i], [x, y] = dst[i]; A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); B.push(x); A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); B.push(y); }
    for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]]; const d = A[c][c] || 1e-12;
      for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / d; if (!f) continue; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c]; } }
    const h = B.map((b, i) => b / (A[i][i] || 1e-12)); h.push(1); return h;
  }
  /* redresse un quadrilatère (pixels image) -> tranche verticale */
  function warp(img, Q, outH) {
    const IW = img.naturalWidth, IH = img.naturalHeight, dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const hpx = (dd(Q[0], Q[3]) + dd(Q[1], Q[2])) / 2, wpx = (dd(Q[0], Q[1]) + dd(Q[3], Q[2])) / 2;
    const oh = Math.round(CL(outH || hpx, 40, outH ? 900 : SPINE_H)), ow = Math.max(3, Math.round(wpx * oh / Math.max(1, hpx)));
    const xs = Q.map(p => p[0]), ys = Q.map(p => p[1]);
    const sx0 = CL(Math.floor(Math.min(...xs)) - 2, 0, IW - 1), sy0 = CL(Math.floor(Math.min(...ys)) - 2, 0, IH - 1);
    const sx1 = CL(Math.ceil(Math.max(...xs)) + 2, sx0 + 1, IW), sy1 = CL(Math.ceil(Math.max(...ys)) + 2, sy0 + 1, IH);
    const f = Math.min(2, 1.4 * oh / Math.max(1, hpx)), sw = Math.max(1, Math.round((sx1 - sx0) * f)), sh = Math.max(1, Math.round((sy1 - sy0) * f));
    const sc = document.createElement('canvas'); sc.width = sw; sc.height = sh; const sx = sc.getContext('2d', {willReadFrequently: true}); sx.imageSmoothingQuality = 'high';
    sx.drawImage(img, sx0, sy0, sx1 - sx0, sy1 - sy0, 0, 0, sw, sh); const sd = sx.getImageData(0, 0, sw, sh).data;
    const Hm = solveHom([[0, 0], [ow, 0], [ow, oh], [0, oh]], Q.map(p => [(p[0] - sx0) * f, (p[1] - sy0) * f]));
    const oc = document.createElement('canvas'); oc.width = ow; oc.height = oh; const ox = oc.getContext('2d'), od = ox.createImageData(ow, oh), o = od.data;
    for (let v = 0; v < oh; v++) for (let u = 0; u < ow; u++) {
      const uu = u + .5, vv = v + .5, z = Hm[6] * uu + Hm[7] * vv + 1, X = (Hm[0] * uu + Hm[1] * vv + Hm[2]) / z - .5, Y = (Hm[3] * uu + Hm[4] * vv + Hm[5]) / z - .5;
      const x0 = CL(Math.floor(X), 0, sw - 1), y0 = CL(Math.floor(Y), 0, sh - 1), x1 = Math.min(sw - 1, x0 + 1), y1 = Math.min(sh - 1, y0 + 1), ax = CL(X - x0, 0, 1), ay = CL(Y - y0, 0, 1);
      const i00 = (y0 * sw + x0) * 4, i10 = (y0 * sw + x1) * 4, i01 = (y1 * sw + x0) * 4, i11 = (y1 * sw + x1) * 4, j = (v * ow + u) * 4;
      for (let c = 0; c < 3; c++) o[j + c] = (sd[i00 + c] * (1 - ax) + sd[i10 + c] * ax) * (1 - ay) + (sd[i01 + c] * (1 - ax) + sd[i11 + c] * ax) * ay;
      o[j + 3] = 255; }
    ox.putImageData(od, 0, 0);
    const bins = new Map(); for (let y = Math.floor(oh * .06); y < oh * .94; y += 2) for (let x = Math.floor(ow * .15); x < ow * .85; x += 2) { const i = (y * ow + x) * 4, key = (o[i] >> 4) << 8 | (o[i + 1] >> 4) << 4 | (o[i + 2] >> 4);
      const e = bins.get(key) || [0, 0, 0, 0]; e[0]++; e[1] += o[i]; e[2] += o[i + 1]; e[3] += o[i + 2]; bins.set(key, e); }
    let best = [1, 128, 128, 128]; bins.forEach(e => { if (e[0] > best[0]) best = e; });
    return {crop: oc.toDataURL('image/jpeg', .86), color: '#' + [1, 2, 3].map(j => Math.round(best[j] / best[0]).toString(16).padStart(2, '0')).join(''), wpx, hpx};
  }

  /* ---------- 2. découpage d'une étagère (bande) ---------- */
  const TOP82 = Object.assign({on: true, h: 10, r: .45, dy: 2}, window.TOP82 || {});
  const HK44 = 420, MW44 = .018, SEG44 = true, TF44 = .08, TP44 = .4, EDGE44 = .18, SPL44 = 1.5, GUIDE46 = true, FIT46 = false;
  function segmentBand(img, B) {
    const hb = B.y1 - B.y0, k = HK44 / hb, wk = Math.max(8, Math.round((B.x1 - B.x0) * k)), hk = Math.round(hb * k);
    const cv = document.createElement('canvas'); cv.width = wk; cv.height = hk; const cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, B.x0, B.y0, B.x1 - B.x0, hb, 0, 0, wk, hk);
    const {g, gx, gy} = sobelOf(cv, SEG44), ya = Math.round(hk * .45), yb = Math.round(hk * .93), ym = (ya + yb) / 2;
    const win = Math.round(hk * (SEG44 ? ((window.W46 && window.W46.win) || .15) : .5)), cent = [], tl = [];
    // V2.47 : inclinaison au quart de degré (au degré près, les tranches fines penchées étaient décalées de 5 à 10 px en haut)
    const RS = SEG44 ? 4 : 1, NB = 40 * RS + 1, ya2 = SEG44 ? Math.round(hk * .3) : ya;
    for (let x0 = 0; x0 < wk - win / 2; x0 += Math.round(win / 2)) {
      const Hh = new Float64Array(NB); let tot = 0;
      for (let y = ya2; y < yb; y++) for (let x = Math.max(1, x0); x < Math.min(wk - 1, x0 + win); x++) { const i = y * wk + x, ax = Math.abs(gx[i]), ay = Math.abs(gy[i]);
        if (ax < 60 || ax < 2 * ay) continue; const t = Math.atan(-gy[i] / gx[i]) * 180 / Math.PI; if (t < -20 || t > 20) continue; Hh[Math.round((t + 20) * RS)] += ax; tot += ax; }
      let bi = 20 * RS, bv = -1; for (let i = 0; i < NB; i++) { let v = 0; for (let j = -2 * RS; j <= 2 * RS; j++) v += (Hh[i + j] || 0) * (2 * RS + 1 - Math.abs(j)); if (v > bv) { bv = v; bi = i; } }
      let tt = tot > 1500 * win / Math.round(hk * .5) ? bi / RS - 20 : null;
      // V2.47 : angle confirmé par projection : seules les longues lignes droites (bords des tranches) donnent des pics nets,
      // pas les grosses lettres penchées d'un titre
      if (SEG44 && tt != null) { const xa = Math.max(1, x0), xb = Math.min(wk - 1, x0 + win), cs = new Float64Array(xb - xa); let bs = -1, ba = tt;
        for (let d = -4; d <= 4; d += .25) { const tn = Math.tan((tt + d) * Math.PI / 180); cs.fill(0);
          for (let y = ya2; y < yb; y += 2) { const sh = Math.round((y - ym) * tn), o = y * wk; for (let x = xa; x < xb; x++) { const xs = x + sh; if (xs < 1 || xs >= wk - 1) continue; const v = Math.abs(gx[o + xs]); if (v > 1.2 * Math.abs(gy[o + xs])) cs[x - xa] += Math.min(v, 160); } }
          let sc = 0; for (let x = 0; x < cs.length; x++) sc += cs[x] * cs[x]; sc *= 1 - .01 * Math.abs(d); if (sc > bs) { bs = sc; ba = tt + d; } }
        tt = ba; }
      cent.push(x0 + win / 2); tl.push(tt);
    }
    if (tl.some(v => v == null)) { const ok = tl.filter(v => v != null), m = ok.length ? med(ok) : 0; for (let i = 0; i < tl.length; i++) if (tl[i] == null) tl[i] = m; }
    const tls = SEG44 ? tl.map((v, i) => i && i < tl.length - 1 ? med(tl.slice(i - 1, i + 2)) : v) : tl.map((_, i) => med(tl.slice(Math.max(0, i - 1), i + 2)));
    const tiltAt = x => { if (!cent.length) return 0; if (x <= cent[0]) return tls[0]; for (let i = 1; i < cent.length; i++) if (x <= cent[i]) { const a = (x - cent[i - 1]) / (cent[i] - cent[i - 1]); return tls[i - 1] * (1 - a) + tls[i] * a; } return tls[tls.length - 1]; };
    const absx = []; for (let y = ya; y < yb; y += 3) for (let x = 1; x < wk - 1; x += 3) absx.push(Math.abs(gx[y * wk + x]));
    const T = pct(absx, .75), P = new Float64Array(wk), tanX = new Float64Array(wk);
    for (let x = 0; x < wk; x++) { const tn = Math.tan(tiltAt(x) * Math.PI / 180); tanX[x] = tn; let c = 0, n = 0;
      for (let y = ya; y < yb; y += 2) { const xs = Math.round(x + (y - ym) * tn); if (xs < 1 || xs >= wk - 1) continue; n++; const i = y * wk + xs, v = Math.abs(gx[i]);
        if (v > T && v > 1.2 * Math.abs(gy[i])) c++; }
      P[x] = n ? c / n : 0; }
    if (SEG44) { // V2.44 : bord présent à (presque) toutes les hauteurs, même faible (sillon entre deux BD d'une même série)
      const V = new Float64Array(wk), D = new Float64Array(wk), buf = [], bufD = [];
      for (let x = 2; x < wk - 2; x++) { const tn = tanX[x]; buf.length = 0; bufD.length = 0;
        for (let y = ya; y < yb; y += 2) { const xs = Math.round(x + (y - ym) * tn); if (xs < 3 || xs >= wk - 3) continue; const o = y * wk;
          let v = 0; for (let j = -1; j <= 1; j++) { const i = o + xs + j, a = Math.abs(gx[i]); if (a > 1.2 * Math.abs(gy[i]) && a > v) v = a; } buf.push(v);
          bufD.push(Math.max(0, (g[o + xs - 2] + g[o + xs + 2]) / 2 - g[o + xs])); }
        if (buf.length) { buf.sort((p, q) => p - q); bufD.sort((p, q) => p - q); V[x] = buf[Math.floor(buf.length * .35)]; D[x] = bufD[Math.floor(bufD.length * .35)]; } }
      const nv = pct(V, .97) || 1, nd = pct(D, .97) || 1; for (let x = 0; x < wk; x++) P[x] = Math.min(1.2, V[x] / nv) * .75 + Math.min(1.2, D[x] / nd) * .25; }
    const Ps = new Float64Array(wk); for (let x = 1; x < wk - 1; x++) Ps[x] = (P[x - 1] + 2 * P[x] + P[x + 1]) / 4;
    const minW = Math.max(3, Math.round(hk * MW44)), thr = SEG44 ? Math.max(TF44, pct(Ps, TP44)) : Math.max(.2, pct(Ps, .6)), cuts = [];
    for (let x = 2; x < wk - 2; x++) { if (Ps[x] <= thr) continue; let mx = 0; for (let j = Math.max(0, x - (minW >> 1)); j <= Math.min(wk - 1, x + (minW >> 1)); j++) mx = Math.max(mx, Ps[j]);
      if (Ps[x] < mx) continue; if (!cuts.length || x - cuts[cuts.length - 1] >= minW) cuts.push(x); else if (Ps[x] > Ps[cuts[cuts.length - 1]]) cuts[cuts.length - 1] = x; }
    for (let pass = 0; pass < 3; pass++) { const ws = cuts.slice(1).map((c, i) => c - cuts[i]), add = [];
      for (let i = 0; i < ws.length; i++) { const loc = med(ws.slice(Math.max(0, i - 4), i + 5));
        if (ws[i] > loc * (SEG44 ? SPL44 : 1.75) && ws[i] > minW * 2.4) { let bx = -1, bv = .1; for (let x = cuts[i] + Math.round(minW * 1.1); x <= cuts[i + 1] - Math.round(minW * 1.1); x++) if (Ps[x] > bv && Ps[x] >= Ps[x - 1] && Ps[x] >= Ps[x + 1]) { bv = Ps[x]; bx = x; }
          if (bx > 0) add.push(bx); } }
      if (!add.length) break; cuts.push(...add); cuts.sort((p, q) => p - q); }
    // V2.47 : DÉCOUPAGE GUIDÉ PAR LA LECTURE D'ENSEMBLE. L'IA compte bien les livres mais place mal les bords ;
    // le découpage voit bien les bords mais se trompe sur le nombre (dessin continu, dos de même couleur, couverture vue de biais).
    // Quand l'IA a vu la plupart des livres de l'étagère : un cadre par livre de l'IA, chaque bord recalé sur le bord net le plus proche.
    const segG = new Map(), gapEnd = new Map(), KX = v => CL(Math.round(v), 1, wk - 2); let gw46 = 0;
    if (SEG44 && GUIDE46) { const IW = img.naturalWidth, IH = img.naturalHeight;
      // boîtes de l'IA « redressées » : pour une tranche penchée, l'IA donne la boîte droite qui l'englobe (trop large) ;
      // on en déduit la vraie tranche à la hauteur de mesure ym
      const Gs = (B.G || []).filter(d => (d.x1 - d.x0) * IW > 2).map(d => { let a = (d.x0 * IW - B.x0) * k, b = (d.x1 * IW - B.x0) * k; const y0 = CL((d.y0 * IH - B.y0) * k, 0, hk), y1 = CL((d.y1 * IH - B.y0) * k, 0, hk);
          const c = CL(Math.round((a + b) / 2), 0, wk - 1), tn = tanX[c], sl = Math.abs(tn) * (y1 - y0), w0 = b - a, ws = Math.max(w0 * .45, w0 - sl), l = a + Math.max(0, tn) * (ym - y0) + Math.min(0, tn) * (ym - y1);
          const L = CL(l, a, b - ws); return {a: L, b: L + ws, d}; })
        .filter(o => o.b > 0 && o.a < wk).sort((p, q) => (p.a + p.b) - (q.a + q.b));
      // V2.67 : tranches larges et illustrées (romans d'une même série) : le découpage voit des dizaines de « bords » dans les dessins ;
      // l'IA reste le bon guide si ses livres sont nettement plus larges que les morceaux du découpage
      const cw67 = cuts.length > 2 ? med(cuts.slice(1).map((c, i) => c - cuts[i])) : 0, gw67 = med(Gs.map(o => o.b - o.a));
      if (Gs.length >= 3 && (Gs.length >= (cuts.length - 1) * .5 || (gw67 >= cw67 * 1.6 && Gs.length >= (cuts.length - 1) * .25)
        // V3.63 : photo sombre ou bruitée : des dizaines de faux bords ; l'IA reste le guide si ses livres remplissent la bande
        || (gw67 >= cw67 * 1.6 && Gs.reduce((q, o) => q + o.b - o.a, 0) >= (Gs[Gs.length - 1].b - Gs[0].a) * .6))) {
        const gw = med(Gs.map(o => o.b - o.a)), nc = [], groups = [];
        Gs.forEach((o, i) => { const pv = Gs[i - 1]; if (!pv || o.a - pv.b > gw * .6) groups.push([o]); else groups[groups.length - 1].push(o); });
        // pics du profil de bords = bords possibles
        const pk = []; for (let x = 2; x < wk - 2; x++) if (Ps[x] > .04 && Ps[x] >= Ps[x - 1] && Ps[x] > Ps[x + 1]) pk.push(x);
        groups.forEach((gr, gi) => {
          if (gi) { const pb = groups[gi - 1][groups[gi - 1].length - 1].b, hc = cuts.filter(c => c > pb + minW && c < gr[0].a - minW);
            // V2.67 : dans le trou, on ne garde que les bords qui donnent des livres de largeur plausible (pas les traits du dessin)
            { const ok = [pb, gr[0].a], mw = gw * .55; hc.sort((p, q) => Ps[q] - Ps[p]).forEach(c => { if (ok.every(o => Math.abs(o - c) >= mw)) ok.push(c); }); ok.slice(2).forEach(c => nc.push(c)); }
          }   // livres oubliés par l'IA : on garde l'ancien découpage dans le trou
          const N = gr.length, pr = [gr[0].a]; for (let i = 0; i < N - 1; i++) pr.push((gr[i].b + gr[i + 1].a) / 2); pr.push(gr[N - 1].b);
          // alignement : N+1 bords choisis parmi les pics (ou à la place prévue faute de pic), le plus près possible
          // des bords prévus, des largeurs prévues, et sur les bords les plus nets
          const lo = pr[0] - gw, hi = pr[N] + gw, C = pk.filter(x => x >= lo && x <= hi).map(x => ({x, e: Ps[x]}));
          pr.forEach(x => C.push({x: Math.round(x), e: 0, v: 1})); C.sort((p, q) => p.x - q.x);
          const nC = C.length, NEG = -1e9; let F = new Float64Array(nC).fill(NEG); const BK = [];
          const WT = Object.assign({e: 2.5, v: .6, p: .25, w: .8, s: .35, ws: .35, sm: 2}, window.W46 || {}), sig = i => Math.max(minW * .6, WT.s * ((i > 0 ? pr[i] - pr[i - 1] : pr[1] - pr[0]) + (i < N ? pr[i + 1] - pr[i] : pr[N] - pr[N - 1])) / 2);
          const nodeSc = (i, c) => WT.e * Math.min(1, c.e) - (c.v ? WT.v : 0) - WT.p * ((c.x - pr[i]) / sig(i)) ** 2;
          for (let j = 0; j < nC; j++) F[j] = nodeSc(0, C[j]);
          for (let i = 1; i <= N; i++) { const G2 = new Float64Array(nC).fill(NEG), bk = new Int32Array(nC).fill(-1), wp = Math.max(minW, WT.sm ? (pr[Math.min(N, i + WT.sm)] - pr[Math.max(0, i - 1 - WT.sm)]) / (Math.min(N, i + WT.sm) - Math.max(0, i - 1 - WT.sm)) : pr[i] - pr[i - 1]);
            for (let j = 0; j < nC; j++) { const ns = nodeSc(i, C[j]); if (ns < -12) continue;
              for (let q = 0; q < j; q++) { if (F[q] <= NEG / 2) continue; const w = C[j].x - C[q].x; if (w < Math.max(3, minW * .6)) continue; if (w > wp * 2.2 + minW) continue;
                const v = F[q] + ns - WT.w * ((w - wp) / (WT.ws * wp + 2)) ** 2; if (v > G2[j]) { G2[j] = v; bk[j] = q; } } }
            F = G2; BK.push(bk); }
          let bj = -1, bv = NEG; for (let j = 0; j < nC; j++) if (F[j] > bv) { bv = F[j]; bj = j; }
          if (bj < 0) { pr.forEach(x => nc.push(Math.round(x))); return; }
          const sel = [bj]; for (let i = N - 1; i >= 0; i--) sel.unshift(BK[i][sel[0]]);
          sel.forEach(j => nc.push(C[j].x)); for (let i = 0; i < N; i++) segG.set(KX(C[sel[i]].x), gr[i].d); gapEnd.set(KX(C[sel[N]].x), Math.min(gr[N - 1].b - gr[N - 1].a, gi < groups.length - 1 ? groups[gi + 1][0].b - groups[gi + 1][0].a : Infinity)); });
        // un bord très net vu par le découpage entre deux bords choisis = un livre que l'IA a fusionné ou oublié : on le garde
        const SC = (window.W46 && window.W46.strong) || .25, srt = [...new Set(nc.map(KX))].sort((p, q) => p - q);
        for (let i = 0; i < srt.length - 1; i++) { const l = srt[i], r = srt[i + 1], ww = r - l; if (ww < gw * ((window.W46 && window.W46.sw) ?? 1.3)) continue;   // V3.63 : largeur d'un seul livre : c'est un trait du dessin
          cuts.filter(c => c > l && c < r && Ps[c] >= SC && c - l >= Math.max(minW, ww * .3) && r - c >= Math.max(minW, ww * .3)).forEach(c => { nc.push(c); if (gapEnd.has(l)) { gapEnd.delete(l); } }); }
        const sorted = [...new Set(nc.map(v => CL(Math.round(v), 1, wk - 2)))].sort((p, q) => p - q), fin = [];
        sorted.forEach(c => { if (!fin.length || c - fin[fin.length - 1] >= 3) fin.push(c); });
        cuts.length = 0; cuts.push(...fin); B.guided46 = true; gw46 = gw; } }
    // V2.47 : chaque bord est ajusté seul (position et inclinaison) sur la ligne de contraste la plus nette
    const cutT = new Map();
    if (SEG44 && FIT46) { const yF = Math.round(hk * .25), r0 = Math.max(2, Math.round(minW * .3));
      const LB = []; // bord présent à presque toutes les hauteurs (le texte du dos ne donne des bords que par endroits)
      const lineSc = (x, tn) => { LB.length = 0; for (let y = yF; y < yb; y += 2) { const xs = Math.round(x + (y - ym) * tn); if (xs < 2 || xs >= wk - 2) continue; const o = y * wk;
          let v = 0; for (let j = 0; j <= 0; j++) { const a = Math.abs(gx[o + xs + j]); if (a > 1.2 * Math.abs(gy[o + xs + j]) && a > v) v = a; } LB.push(v); } if (LB.length < 20) return 0; LB.sort((p, q) => p - q); return LB[Math.floor(LB.length * .3)] + LB[Math.floor(LB.length * .5)]; };
      for (let i = 0; i < cuts.length; i++) { const c = cuts[i], t0 = Math.atan(tanX[c]) * 180 / Math.PI; let best = lineSc(c, tanX[c]), bc = c, bt = tanX[c];
        const lo = i ? (cuts[i - 1] + c) / 2 : 2, hi = i < cuts.length - 1 ? (cuts[i + 1] + c) / 2 : wk - 3;
        for (let d = -1.5; d <= 1.5; d += .25) { const tn = Math.tan((t0 + d) * Math.PI / 180);
          for (let dx = -r0; dx <= r0; dx++) { const x = c + dx; if (x <= lo || x >= hi) continue; const v = lineSc(x, tn) * (1 - .03 * Math.abs(d) - .02 * Math.abs(dx) / r0); if (v > best * 1.02) { best = v; bc = x; bt = tn; } } }
        cuts[i] = bc; cutT.set(bc, bt); } }
    // V2.59 : REDRESSEMENT LIVRE PAR LIVRE. L'inclinaison venait de fenêtres larges lissées entre voisines : un livre penché
    // au milieu de livres droits recevait l'angle des voisins (vignette de travers). Chaque livre cherche ici ses deux bords,
    // parallèles, avec sa propre inclinaison (jusqu'à ±12°), retenus seulement s'ils sont nettement mieux marqués.
    const F58 = Object.assign({r: 12, dmin: 2.5, ratio: .75, med: .75, wa: .08, cd: 90}, window.F58 || {}), yF = Math.round(hk * .2), LB = [];
    const lineSc = (x, tn) => { LB.length = 0; for (let y = yF; y < yb; y += 3) { const xs = Math.round(x + (y - ym) * tn); if (xs < 2 || xs >= wk - 2) { LB.push(0); continue; } const o = y * wk;
        let v = 0; for (let j = -1; j <= 1; j++) { const q = Math.abs(gx[o + xs + j]); if (q > .8 * Math.abs(gy[o + xs + j]) && q > v) v = q; } LB.push(v); } if (LB.length < 20) return 0; LB.sort((p, q) => p - q); return LB[Math.floor(LB.length * .3)] + LB[Math.floor(LB.length * .5)]; };
    let px58 = null, med58 = 0;
    const own58 = (a, b, tA, tB) => { const wS = b - a, base = lineSc(a, tA) + lineSc(b, tB), t0 = Math.atan((tA + tB) / 2) * 180 / Math.PI; let best = null;
      // recherche grossière au degré, puis affinage au quart de degré autour du meilleur
      const pair = (d, l0, l1, r0, r1) => { const tn = Math.tan((t0 + d) * Math.PI / 180); let bl = -1, xl = a, br = -1, xr = b;
        for (let x = Math.round(l0); x <= Math.round(l1); x++) { const v = lineSc(x, tn); if (v > bl) { bl = v; xl = x; } }
        for (let x = Math.round(r0); x <= Math.round(r1); x++) { const v = lineSc(x, tn); if (v > br) { br = v; xr = x; } }
        if (xr - xl < Math.max(minW * .6, wS * .2)) return; const v = (bl + br) * (1 - .004 * Math.abs(d)); if (!best || v > best.v) best = {v, xl, xr, tn, d}; };
      for (let d = -F58.r; d <= F58.r; d += 1) if (Math.abs(d) >= F58.dmin) pair(d, a - wS * .3, a + wS * .6, b - wS * .6, b + wS * .3);
      if (best) { const c = best; for (const d of [c.d - .5, c.d - .25, c.d + .25, c.d + .5]) if (Math.abs(d) >= F58.dmin) pair(d, c.xl - 2, c.xl + 2, c.xr - 2, c.xr + 2); }
      if (!best || best.v < Math.max(base * F58.ratio, med58 * F58.med)) return null;
      // le livre penché laisse de part et d'autre des coins d'une autre couleur (fond, livre voisin) ; sur un livre droit mal lu,
      // ces coins ont la couleur de la tranche elle-même
      if (!px58) px58 = cx.getImageData(0, 0, wk, hk).data;
      const In = [0, 0, 0, 0], Wd = [0, 0, 0, 0], add = (S, x, y) => { const i = (y * wk + x) * 4; S[0] += px58[i]; S[1] += px58[i + 1]; S[2] += px58[i + 2]; S[3]++; };
      for (let y = yF; y < yb; y += 3) { const L = best.xl + (y - ym) * best.tn, R = best.xr + (y - ym) * best.tn, A = a + (y - ym) * tA, Bx = b + (y - ym) * tB, m = (R - L) * .15;
        for (let x = Math.max(1, Math.round(Math.min(A, L))); x <= Math.min(wk - 2, Math.round(Math.max(Bx, R))); x++) {
          if (x > L + m && x < R - m) add(In, x, y); else if ((x < L - 1 || x > R + 1) && x >= A && x <= Bx) add(Wd, x, y); } }
      const nb = Math.max(1, (b - a) * (yb - yF) / 3), dc = In[3] && Wd[3] ? Math.hypot(...[0, 1, 2].map(j => In[j] / In[3] - Wd[j] / Wd[3])) : 0;
      if (Wd[3] < nb * F58.wa || dc < F58.cd) return null;
      return {a: best.xl, b: best.xr, tA: best.tn, tB: best.tn, d: best.d}; };
    const out = [], pend = [], toImg = (x, y) => [B.x0 + x / k, B.y0 + y / k];
    if (SEG44 && F58.r && cuts.length > 2) med58 = 2 * med(cuts.map(c => lineSc(c, cutT.has(c) ? cutT.get(c) : tanX[c])));
    for (let i = 0; i < cuts.length - 1; i++) {
      const a0 = cuts[i], b0 = cuts[i + 1], wS = b0 - a0; if (wS < (B.guided46 ? Math.max(3, minW * .6) : minW) || wS > hk * 1.2) continue;
      // V2.47 : interstice entre deux livres de l'IA (côté de couverture vu de biais, fond) : écarté s'il est étroit ;
      // s'il a la largeur d'un livre, il est gardé sauf si la lecture des tranches n'y trouve aucun titre
      const gap46 = B.guided46 && gapEnd.has(a0) && !segG.has(a0), gwl = gap46 ? Math.min(gw46, gapEnd.get(a0)) : gw46; if (gap46 && wS < gwl * .7) continue;
      let a = a0, b = b0, tA = cutT.has(a0) ? cutT.get(a0) : tanX[a0], tB = cutT.has(b0) ? cutT.get(b0) : tanX[b0]; const xAt = (c, tn, y) => c + (y - ym) * tn;
      const o58 = SEG44 && F58.r ? own58(a, b, tA, tB) : null; if (o58) { ({a, b, tA, tB} = o58); }
      let e = 0, n = 0; for (let y = ya; y < yb; y += 2) for (let x = Math.round(a + (b - a) * .2); x < b - (b - a) * .2; x++) { const xs = Math.round(x + (y - ym) * (tA + tB) / 2); if (xs < 1 || xs >= wk - 1) continue; const j = y * wk + xs; e += Math.abs(gx[j]) + Math.abs(gy[j]); n++; }
      if (!n || e / n < 13) continue;   // V2.33 : 18 -> 13, les dos unis (peu de texte) ne sont plus écartés
      let top = 0, bv = -1; const mid = (a + b) / 2, half = Math.max(1, (b - a) * .3);
      const rowMean = y => { let s = 0, c = 0; for (let x = Math.round(mid - half); x <= mid + half; x++) { const xs = Math.round(x + (y - ym) * (tA + tB) / 2); if (xs >= 0 && xs < wk) { s += g[y * wk + xs]; c++; } } return c ? s / c : 0; };
      const RM = []; for (let y = 0; y < hk; y++) RM.push(rowMean(y));
      // V2.82 : énergie des bords verticaux, ligne par ligne, autour de la tranche (ses deux bords compris) : forte sur un livre,
      // faible sur une planche unie ou le fond. Sert au haut (V2.82) et au bas (V2.47) du livre.
      const x0w = Math.max(1, Math.round(a - 2)), x1w = Math.min(wk - 2, Math.round(b + 2)), Ev = new Float64Array(hk);
      if (SEG44) for (let y = 0; y < hk; y++) { const xs0 = Math.round((tA + tB) / 2 * (y - ym)); let s = 0, n = 0; for (let x = x0w; x <= x1w; x++) { const xx = x + xs0; if (xx >= 1 && xx < wk - 1) { s += Math.abs(gx[y * wk + xx]); n++; } } Ev[y] = n ? s / n : 0; }
      const mE = (y0, y1) => { let s = 0, n = 0; for (let y = Math.max(0, y0); y <= Math.min(hk - 1, y1); y++) { s += Ev[y]; n++; } return n ? s / n : 0; };
      const V = []; for (let y = 6; y < hk * .45; y++) { let up = 0, dn = 0; for (let j = 1; j <= 5; j++) { up += RM[y - j]; dn += RM[y + j]; } V.push([y, Math.abs(dn - up) / 5]); }
      // V2.82 : HAUT DU LIVRE. Étagère serrée : le haut de la tranche est caché par la planche du dessus, et le bord le plus net
      // était souvent le DESSUS de cette planche (planche claire sur fond sombre) : le cadre prenait la planche. Un vrai haut de
      // livre a la tranche en dessous (bords verticaux) ; une marche avec une planche ou le fond en dessous est écartée.
      if (SEG44 && TOP82.on) { const EB = mE(ya, yb), okY = y => mE(y + 3, y + 3 + TOP82.h) >= EB * TOP82.r;
        const kept = V.filter(([y]) => okY(y)); if (kept.length && Math.max(...kept.map(o => o[1])) >= 12) V.splice(0, V.length, ...kept); }
      V.forEach(([y, v]) => { if (v > bv) { bv = v; top = y; } });
      const cand = V.filter(([y, v], j) => v >= Math.max(12, bv * .4) && (!V[j - 1] || v >= V[j - 1][1] || V[j - 1][0] !== y - 1) && (!V[j + 1] || v >= V[j + 1][1] || V[j + 1][0] !== y + 1)).map(([y, v]) => ({y: B.y0 + (y - TOP82.dy) / k, v}));
      if (bv < 12) top = 0; else top = Math.max(0, top - TOP82.dy);
      // V2.47 : bas du livre. Candidats = marches de luminosité dans le bas de la bande ; on garde celles qui ont des
      // tranches au-dessus (bords verticaux) et la planche unie en dessous (peu de bords verticaux).
      const cb = [];
      if (SEG44) {
        for (let y = Math.round(hk * .6); y < hk - 4; y++) { let up = 0, dn = 0; for (let j = 1; j <= 4; j++) { up += RM[y - j]; dn += RM[Math.min(hk - 1, y + j)]; } const v = Math.abs(dn - up) / 4;
          if (v < 6) continue; const r = mE(y - 14, y - 3) / (mE(y + 3, y + 14) + 3); if (r > 1.4) cb.push({y, v, sc: Math.min(4, r) * Math.sqrt(v)}); }
        // maxima locaux seulement
        for (let q = cb.length - 1; q >= 0; q--) if (cb.some(o => o !== cb[q] && Math.abs(o.y - cb[q].y) <= 3 && o.sc > cb[q].sc)) cb.splice(q, 1); }
      let lum = 0, nl = 0; for (let y = Math.round(ya); y < yb; y++) { lum += RM[y]; nl++; }
      // V2.82 : haut donné par l'IA tombé sur la planche du dessus ou le fond : on descend jusqu'au vrai haut de la tranche
      const fix82 = !(SEG44 && TOP82.on) ? null : yImg => { const y = Math.round((yImg - B.y0) * k), EB = mE(ya, yb), ok = q => q >= 0 && mE(q + 3, q + 3 + TOP82.h) >= EB * TOP82.r;
        if (y >= hk * .45 || ok(y)) return yImg; const lim = y + hk * .2, c = cand.map(o => Math.round((o.y - B.y0) * k)).filter(q => q > y && q <= lim && ok(q)).sort((p, q) => p - q)[0];
        if (c != null) return B.y0 + c / k; for (let q = Math.max(0, y + 1); q <= lim && q < hk * .45; q++) if (ok(q)) return B.y0 + (q + 2) / k; return yImg; };
      pend.push({a, b, tA, tB, top, cand, mid, wS: b - a, cb, g: segG.get(a0), gap46: gap46 && wS < gwl * 1.3, lum: nl ? lum / nl : 0, fix82});
    }
    // V2.67 : côté d'un livre vu de biais (bande sombre étroite entre deux tranches larges) : ce n'est pas un livre
    if (SEG44) for (let i = pend.length - 1; i >= 0; i--) { const o = pend[i], L = pend[i - 1], R = pend[i + 1];
      const nb = [L, R].filter(p => p && Math.min(Math.abs(p.b - o.a), Math.abs(o.b - p.a)) <= 3);
      if (!nb.length) continue; const wN = Math.min(...nb.map(p => p.wS)), lN = Math.min(...nb.map(p => p.lum));
      if (o.wS < wN * .35 && o.lum < lN * .65) pend.splice(i, 1); }
    // V2.47 : bas de chaque livre = meilleur candidat, rendu cohérent avec les voisins (même planche, livres plus ou moins enfoncés)
    if (SEG44) { pend.forEach(o => { o.cb.sort((p, q) => q.sc - p.sc); o.b0 = o.cb.length ? o.cb[0].y : null; });
      const tol = Math.max(3, hk * .02);
      pend.forEach((o, i) => { const nb = pend.slice(Math.max(0, i - 3), i + 4).filter(p => p !== o && p.b0 != null).map(p => p.b0); const m = nb.length >= 2 ? med(nb) : null;
        if (m == null) { o.bot = o.b0; return; }
        const c = o.cb.filter(c => Math.abs(c.y - m) <= tol && c.sc >= (o.cb[0] ? o.cb[0].sc * .35 : 0))[0];
        o.bot = c ? c.y : (o.b0 != null && o.cb[0].sc > 3 * Math.sqrt(12) ? o.b0 : Math.round(m)); });
      // V2.47 : bas donné par l'IA pour ce livre = repère (livres plus ou moins enfoncés sur la même planche)
      pend.forEach(o => { if (!o.g) return; const py = (o.g.y1 * img.naturalHeight - B.y0) * k; if (py < hk * .5 || py > hk + 2) return;
        const near = o.cb.filter(c => Math.abs(c.y - py) <= hk * .04).sort((p, q) => q.sc * (1 - Math.abs(q.y - py) / (hk * .045)) - p.sc * (1 - Math.abs(p.y - py) / (hk * .045))); if (near.length) o.bot = near[0].y; else if (o.bot == null || Math.abs(o.bot - py) > hk * .07) o.bot = CL(py, hk * .5, hk - 1); }); }
    for (const o of pend) { const {a, b, tA, tB, top, cand, mid, wS} = o; let bot = hk - 1;
      if (o.bot != null) bot = CL(Math.round(o.bot), Math.round(hk * .5), hk - 1);
      const xAt = (c, tn, y) => c + (y - ym) * tn;
      const Q = [toImg(xAt(a, tA, top), top), toImg(xAt(b, tB, top), top), toImg(xAt(b, tB, bot), bot), toImg(xAt(a, tA, bot), bot)];
      const Qr = [toImg(xAt(a, tA, 0), 0), toImg(xAt(b, tB, 0), 0), Q[2], Q[3]];
      const topAt = yImg => { const y = CL((yImg - B.y0) * k, 0, hk * .6); return [toImg(xAt(a, tA, y), y), toImg(xAt(b, tB, y), y), Q[2], Q[3]]; };
      out.push({gap46: o.gap46, Q, Qr, cand, topAt, fix82: o.fix82, cx: B.x0 + mid / k, wImg: wS / k, tilt: Math.atan((tA + tB) / 2) * 180 / Math.PI});
    }
    return out;
  }

  /* ---------- 1. lecture d'ensemble ---------- */
  async function globalPass(url, ii) {
    try { const o = await gemini([{text: ENS451 + '\n- ' + NOBOOK}, {inlineData: {mimeType: 'image/jpeg', data: url.split(',')[1]}}], {task: 'etagere', json: true, think: scanMode() === 'fast' ? 'off' : 'low', timeout: 240000, vite: vite451('ensemble'), flux: flux459(L => AV451.size || vus459(L))});   // V4.51 : réponse courte, durée bornée
      return asList(o).map(boite452).filter(d => d && Array.isArray(d.boite) && d.boite.length === 4 && d.boite.every(isFinite) && d.boite[2] > d.boite[0] && d.boite[3] > d.boite[1])
        .filter(d => !/sabre|épée|katana|vase|cadre|décor/i.test(d.titre || ''))
        .map(d => { const [y0, x0, y1, x1] = d.boite.map(Number); return {t: d.illisible ? null : d.titre, a: d.auteur, s: d.serie, cy: d.cycle, v: d.tome, e: d.editeur, ty: d.type, c: +d.confiance || 0, hc: +d.haut_cm || null, pl: d.couche === true, ii, x0: x0 / 1000, x1: x1 / 1000, y0: y0 / 1000, y1: y1 / 1000}; });
    } catch (e) { console.warn('LibraID lecture d\'ensemble', e); LOG361.add('scan', e, 'lecture d’ensemble'); const V = []; V.ko = e; return V; }
  }
  function bandsFrom(G, W, H) {
    const L = G.filter(d => (d.x1 - d.x0) * W < (d.y1 - d.y0) * H * 1.3);
    if (L.length < 2) return [{x0: W * .005, x1: W * .995, y0: H * .06, y1: H * .96, G: L}];   // V1.9.7
    const S = [...L].sort((p, q) => (p.y0 + p.y1) - (q.y0 + q.y1)), mh = med(S.map(d => d.y1 - d.y0)) || .2, rows = [];
    let cur = null; S.forEach(d => { const c = (d.y0 + d.y1) / 2; if (!cur || c - cur.c > mh * .6) { cur = {c, L: []}; rows.push(cur); } cur.L.push(d); cur.c = c; });
    return rows.map(r => { const y0 = pct(r.L.map(d => d.y0), .1), y1 = pct(r.L.map(d => d.y1), .85), hh = y1 - y0;
      return {x0: W * .005, x1: W * .995,   // V1.9.7 : toujours toute la largeur de la photo
        y0: CL((y0 - hh * .12) * H, 0, H), y1: CL((y1 + hh * (SEG44 ? .1 : .04)) * H, 0, H), G: r.L}; });
  }

  /* ---------- 3. lecture des tranches par lots ---------- */
  async function readSlices(S, done) {
    const FAST = scanMode() === 'fast', LOT = FAST ? lot451(S.length) : 12;
    const chunks = []; for (let i = 0; i < S.length; i += LOT) chunks.push(S.slice(i, i + LOT)); let n = 0;
    await pool(chunks, FAST ? 4 : 3, async ch => {
      const parts = [{text: `Voici ${ch.length} tranches de livres découpées dans une photo d'étagère, redressées et agrandies, dans l'ordre de gauche à droite (le texte est souvent vertical, parfois à l'envers).
Pour chaque tranche k, lis le titre, l'auteur, l'éditeur et le tome (édition française en priorité). Un « titre probable » issu d'une lecture d'ensemble de la photo est indiqué quand il existe : vérifie-le sur l'image, corrige-le si besoin. Les voisins d'une même série se ressemblent : sers-t'en.
Indique "livre": false si l'image n'est pas la tranche d'un livre (mur, planche, objet, ou couverture d'un livre vue de biais), et "suite": true si l'image est un morceau du MÊME livre que la tranche précédente (k-1).
Regarde bien les bords : une ligne verticale nette, un changement de couleur, de typographie ou deux titres différents signalent DEUX livres. Si l'image contient PLUSIEURS livres côte à côte (souvent des poches très fins), indique "nb" (nombre de livres) et décris le 1er dans les champs normaux, les suivants (de gauche à droite) dans "autres".
N'invente rien : pas de "titre" si illisible. Le numéro de "tome" doit être LU sur l'image (chiffre ou mention imprimée) : ne le déduis JAMAIS des voisins ; s'il n'est pas visible, pas de "tome".
Série : "serie" = nom de la série, "titre" = titre propre du tome s'il est imprimé. Certaines séries ont plusieurs cycles, chacun avec son tome 1 (« Cycle II – Livre I » : "cycle":2, "tome":1) : le titre et le numéro d'une tranche se lisent toujours sur la MÊME image.
Réponds en JSON compact (sans retours à la ligne ni espaces) et omets les champs vides ou habituels : null, "livre":true, "suite":false, "nb":1, "autres" vide.
JSON : [{"k":1,"livre":true,"suite":false,"titre":"…","auteur":"…","serie":"… ou null","cycle":numéro du cycle imprimé ou null,"tome":nombre ou null,"editeur":"…","type":"un parmi ${TYPES.join(', ')}","confiance":0-1,"nb":1,"autres":[{"titre":"…","auteur":"…","serie":null,"tome":null,"editeur":"…"}]}]`}];
      ch.forEach((s, k) => { parts.push({text: `Tranche k=${k + 1}${s.gap46 ? ' – zone entre deux livres : peut-être un livre oublié, ou seulement une couverture vue de biais ou le fond' : ''}${s.plat ? ' – livre posé à plat : le texte se lit à l’horizontale ; s’il est tête en bas, ajoute "envers":true' : ''}${s.serie470 ? ` – tome d'une série${s.serie470 === true ? '' : ` (« ${s.serie470} »)`}, à côté d'autres tomes qui se ressemblent : lis TOI-MÊME son titre et son numéro sur CETTE image` : s.hint ? ` – titre probable : « ${s.hint} »` : ''}${s.prev && !s.serie470 ? ` – voisin de gauche : « ${s.prev} »` : ''}`},
        {inlineData: {mimeType: 'image/jpeg', data: (s.hd450 || s.read).split(',')[1]}}); });   // V4.50 : tranche prise sur la photo d'origine
      for (let a = 0; a < (FAST ? 1 : 2); a++) { try {   // V4.51 : la durée bornée comprend déjà le second modèle
        const rep = asList(await gemini(parts, {task: 'etagere', json: true, think: FAST ? 'off' : 'low', timeout: 180000, vite: lecture459(ch), flux: flux459(lecteur459(ch, S))})); if (rep.length) ch.forEach((s, k) => { if (!rep.part459 || rep.some(o => +o.k + (rep.some(x => x && x.k === 0) ? 1 : 0) === k + 1)) s.vu452 = true; });   // V4.52 : le lot a reçu une réponse ; V4.59 : ou une partie
        const k0 = rep.some(o => o && +o.k === 0 && o.k != null && o.k !== '') ? 1 : 0;   // V4.70 : réponse comptée à partir de 0 : sinon chaque titre passe au livre voisin
        rep.forEach(o => { const s = ch[(+o.k || 0) - 1 + k0]; if (!s) return;
          s.ok = true; s.envers = !!s.plat && o.envers === true; s.notBook = o.livre === false; s.cont = !!o.suite; s.nb = CL(parseInt(o.nb) || 1, 1, 6); s.more = Array.isArray(o.autres) ? o.autres : [];
          if (o.titre && (+o.confiance || 0) >= .35) Object.assign(s, {t: o.titre, a: o.auteur, se: o.serie, cy: o.cycle, v: o.tome, e: o.editeur, ty: o.type, c: +o.confiance || .6}); });
        break; } catch (e) { console.warn('LibraID lecture tranches', e); } }
      ch.forEach(s => { delete s.vu459; }); n += ch.length; done(n); lus451(S);
    });
  }

  /* V1.9.9 : deux livres voisins suspects (même série/titre proche, ou deux morceaux étroits) -> l'IA voit les deux réunis et tranche */
  const similarT = (p, q) => { const A = norm(p.se || p.t || ''), B = norm(q.se || q.t || ''); if (!A || !B || A.length < 4 || B.length < 4) return false; return A === B || sim(A, B) >= .75 || (A.length > 6 && B.length > 6 && (A.includes(B) || B.includes(A))); };
  /* V2.1 : une tranche anormalement large pour sa hauteur contient sans doute plusieurs livres fins */
  async function splitWide(img, S) {
    const L = S.filter(s => !s.notBook && !(s.nb > 1) && s.sp && s.sp.hpx > 20), ratio = s => s.sp.wpx / s.sp.hpx;
    if (!L.length) return;
    const rs = L.map(ratio).sort((a, b) => a - b), mr = rs[rs.length >> 1] || .1;
    const p25r = {}; [...new Set(L.map(s => s.row))].forEach(r => { const R = L.filter(s => s.row === r).map(ratio).sort((a, b) => a - b); if (R.length >= 6) p25r[r] = R[Math.floor(R.length * .25)]; });
    const locW = s => { const i = S.indexOf(s), W = S.slice(Math.max(0, i - 6), i + 7).filter(o => o !== s && o.row === s.row && !o.notBook && o.sp).map(o => o.sp.wpx); return W.length >= 3 ? med(W) : 0; };
    const cand = L.filter(s => ratio(s) < 1.1 && (ratio(s) > Math.max(.15, mr * 1.7) || (ratio(s) > .045 && locW(s) && s.sp.wpx > locW(s) * 1.65) || (ratio(s) > .05 && ratio(s) > (p25r[s.row] || 1) * 1.8)));   // V2.45 : deux fois plus large que les tranches fines de la même étagère   // V2.33 : 1.9 -> 1.7 ; V2.44 : aussi deux BD fines collées (largeur double de ses voisines)
    if (!cand.length) return;
    const pics = cand.map(s => warp(img, s.Qr, 560));
    const chunks = []; for (let i = 0; i < cand.length; i += 6) chunks.push(cand.map((s, k) => [s, pics[k]]).slice(i, i + 6));
    await pool(chunks, 2, async ch => {
      const parts = [{text: `Chaque image montre UNE zone d'étagère redressée (dos de livres, texte souvent vertical). Le découpage automatique pense qu'il y a un seul livre, mais il y en a peut-être PLUSIEURS, collés et fins (ex. poches de la même collection, même couleur).
Pour chaque image k, compte les livres de gauche à droite. Pour chacun : titre, auteur, série, tome (LU sur l'image, sinon null), éditeur, et la position horizontale de son bord DROIT en fraction de la largeur de l'image (0 = bord gauche, 1 = bord droit ; le dernier vaut 1).
JSON : [{"k":1,"nb":3,"livres":[{"titre":"…","auteur":"…","serie":null,"tome":null,"editeur":"…","droite":0.31,"confiance":0.8}]}]`}];
      ch.forEach(([s, pc], k) => parts.push({text: `Image k=${k + 1}`}, {inlineData: {mimeType: 'image/jpeg', data: pc.crop.split(',')[1]}}));
      try { asList(await gemini(parts, {task: 'etagere', json: true, think: 'low', timeout: 150000, vite: vite451('larges')})).forEach(o => { const e = ch[(+o.k || 0) - 1]; if (!e) return;
          const [s, pc] = e, LV = Array.isArray(o.livres) ? o.livres : [], nb = CL(parseInt(o.nb) || LV.length, 1, 8); if (nb < 2 || LV.length < 2) return;
          let cuts = LV.slice(0, -1).map(x => +x.droite).filter(v => v > .03 && v < .97).sort((a, b) => a - b);
          if (cuts.length !== LV.length - 1) cuts = Array.from({length: LV.length - 1}, (_, i) => (i + 1) / LV.length);
          s.cuts = snapCuts(pc.crop, cuts); s.parts = LV; }); }
      catch (e) { console.warn('LibraID tranches larges', e); }
    });
    // recale chaque coupure sur le bord vertical le plus net à proximité (synchronisé après chargement)
    for (const s of cand) if (s.cuts && s.cuts.then) s.cuts = await s.cuts;
    console.log(`LibraID 2.1 : ${cand.length} tranche(s) large(s) contrôlée(s), ${cand.filter(s => s.cuts && s.cuts.length).length} redécoupée(s)`);
  }
  async function snapCuts(src, cuts) {
    try { const im = await srcToImg(src), w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0);
      const {gx} = sobelOf(c), P = new Float64Array(w); for (let y = Math.round(h * .3); y < h * .95; y++) for (let x = 1; x < w - 1; x++) P[x] += Math.abs(gx[y * w + x]);
      const win = Math.max(2, Math.round(w * .07));
      return cuts.map(f => { const x0 = Math.round(f * w); let bx = x0, bv = -1; for (let x = Math.max(2, x0 - win); x <= Math.min(w - 3, x0 + win); x++) if (P[x] > bv) { bv = P[x]; bx = x; } return bx / w; }).sort((a, b) => a - b);
    } catch (e) { return cuts; }
  }
  async function verifyPairs(img, S2) {
    const L = S2.filter(s => !s.notBook), cand = [];
    for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i]; if (p.row !== q.row || q.cont) continue;
      const wp = p.wImg || 0, wq = q.wImg || 0, loc = L.slice(Math.max(0, i - 6), i + 6).map(x => x.wImg || 0).filter(Boolean).sort((a, b) => a - b), mw = loc[loc.length >> 1] || 0;
      const narrow = mw && wp < mw * .7 && wq < mw * .7 && (wp + wq) < mw * 1.6;
      const same = p.t && q.t && similarT(p, q) && (!p.v || !q.v || p.v === q.v || Math.abs(p.v - q.v) === 1);
      if (same || (narrow && (!p.t || !q.t || similarT(p, q)))) cand.push([p, q]); }
    if (!cand.length) return;
    const pic = ([p, q]) => { const Q = [p.Qr[0], q.Qr[1], q.Qr[2], p.Qr[3]], im = warp(img, Q, 520), c = document.createElement('canvas');
      return new Promise(res => { const I2 = new Image(); I2.onload = () => { c.width = I2.width; c.height = I2.height; const x = c.getContext('2d'); x.drawImage(I2, 0, 0);
        const fr = (p.wImg || 1) / ((p.wImg || 1) + (q.wImg || 1)), cx = Math.round(c.width * fr); x.strokeStyle = '#ff00c8'; x.lineWidth = 2; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, c.height); x.stroke();
        res(c.toDataURL('image/jpeg', .9)); }; I2.src = im.crop; }); };
    const chunks = []; for (let i = 0; i < cand.length; i += 8) chunks.push(cand.slice(i, i + 8));
    await pool(chunks, 2, async ch => {
      const parts = [{text: `Chaque image ci-dessous montre une zone d'étagère redressée, coupée en deux par une ligne rose pointillée. Pour chaque image k, dis si la ligne coupe UN SEUL livre (les deux côtés sont le même dos de livre : même couleur, même graphisme, texte qui continue) ou sépare DEUX livres différents.
Si c'est un seul livre, lis son titre, l'auteur, la série et le tome (le tome doit être LU sur l'image, sinon null).
JSON : [{"k":1,"un_seul":true,"titre":"…","auteur":"…","serie":"… ou null","tome":nombre ou null,"editeur":"…","confiance":0-1}]`}];
      for (let k = 0; k < ch.length; k++) parts.push({text: `Image k=${k + 1}`}, {inlineData: {mimeType: 'image/jpeg', data: (await pic(ch[k])).split(',')[1]}});
      try { asList(await gemini(parts, {task: 'etagere', json: true, think: 'low', timeout: 150000})).forEach(o => { const pr = ch[(+o.k || 0) - 1]; if (!pr || o.un_seul !== true) return;
          const [p, q] = pr; q.cont = true; if (o.titre) { const t = {t: o.titre, a: o.auteur || p.a || q.a, se: o.serie || null, cy: o.cycle || null, v: parseInt(o.tome) || null, e: o.editeur || p.e || q.e, c: +o.confiance || .7}; Object.assign(p, t); Object.assign(q, t); } });
      } catch (e) { console.warn('LibraID vérification des paires', e); }
    });
    console.log(`LibraID 1.9.9 : ${cand.length} paire(s) voisine(s) vérifiée(s)`);
  }
  /* ---------- V2.33 : DEUX AVIS INDÉPENDANTS ----------
     La lecture d'ensemble (IA, photo entière) et le découpage (bords verticaux) se contrôlent :
     - un cadre qui contient deux livres distincts vus par la lecture d'ensemble est coupé en deux,
       sur le bord vertical le plus net entre les deux ;
     - un livre vu par la lecture d'ensemble mais absent du découpage (dos uni, livre très fin,
       livre de biais) est ajouté avec son cadre. */
  const xAtY = (a, b, y) => b[1] === a[1] ? (a[0] + b[0]) / 2 : a[0] + (b[0] - a[0]) * CL((y - a[1]) / (b[1] - a[1]), 0, 1);
  const lerp33 = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  const gInfo = d => ({t: d.t || null, a: d.a || null, se: d.s || null, cy: d.cy || null, v: parseInt(d.v) || null, e: d.e || null, ty: d.ty, hc: d.hc, c: d.t ? Math.min(.75, d.c || .6) : 0});
  const distinctG = (p, q) => !p.t || !q.t || norm(p.t) !== norm(q.t) || (parseInt(p.v) || 0) !== (parseInt(q.v) || 0);
  async function reconcile33(img, M, bands, W, H) {
    let split = 0, added = 0;
    for (let r = 0; r < bands.length; r++) {
      const B = bands[r], G = (B.G || []).filter(d => d.c >= .3 || d.t), row = r + 1, bh = B.y1 - B.y0, minPiece = Math.max(4, bh * .03);
      if (!G.length) continue;
      const fr = () => M.filter(s => s.row === row);
      const span = (s, y) => [xAtY(s.Q[0], s.Q[3], y), xAtY(s.Q[1], s.Q[2], y)];
      const ws = fr().map(s => s.wImg || (span(s, (s.Q[0][1] + s.Q[3][1]) / 2)[1] - span(s, (s.Q[0][1] + s.Q[3][1]) / 2)[0])).filter(v => v > 0), mw = med(ws) || bh * .08;
      // 1. cadres contenant plusieurs livres (V2.47 : inutile si le découpage a déjà suivi la lecture d'ensemble, un cadre par livre)
      for (const s of B.guided46 ? [] : fr()) {
        const y = (Math.max(s.Q[0][1], s.Q[1][1]) + Math.min(s.Q[2][1], s.Q[3][1])) / 2, [l, rr] = span(s, y), w = rr - l; if (w < minPiece * 2) continue;
        const D = G.filter(d => { const cx = (d.x0 + d.x1) / 2 * W; return cx > l && cx < rr; }).sort((p, q) => (p.x0 + p.x1) - (q.x0 + q.x1));
        if (D.length < 2) continue;
        const cuts = [];
        for (let i = 0; i < D.length - 1; i++) { const p = D[i], q = D[i + 1], pw = (p.x1 - p.x0) * W, qw = (q.x1 - q.x0) * W, ov = Math.max(0, p.x1 * W - q.x0 * W);
          if (ov > Math.min(pw, qw) * .35) continue;                                   // deux cadres qui se recouvrent : sans doute le même livre
          if (!distinctG(p, q) && w < mw * 1.4) continue;                               // même titre, même tome, cadre de largeur normale : un seul livre
          const c = ((p.x1 + q.x0) / 2 * W - l) / w; if (c * w < minPiece || (1 - c) * w < minPiece) continue;
          if (cuts.length && (c - cuts[cuts.length - 1]) * w < minPiece) continue; cuts.push(c); }
        if (!cuts.length) continue;
        const crop = (!s.merged && s.sp && s.sp.crop) || warp(img, s.Q).crop, snapped = await snapCuts(crop, cuts), F = [0, ...snapped.map((v, i) => Math.abs(v - cuts[i]) * w < Math.max(minPiece, w * .12) ? v : cuts[i]), 1];
        const info = D.map(gInfo), keep = s.t ? info.findIndex(o => o.t && (norm(o.t) === norm(s.t) || sim(o.t, s.t) >= .6)) : -1;
        const pieces = [];
        for (let j = 0; j < F.length - 1; j++) { const f0 = F[j], f1 = F[j + 1], cx = l + (f0 + f1) / 2 * w;
          const d = D.map((o, k) => [k, Math.abs((o.x0 + o.x1) / 2 * W - cx)]).sort((p, q) => p[1] - q[1])[0][0];
          const inf = d === keep ? {t: s.t, a: s.a, se: s.se, cy: s.cy, v: s.v, e: s.e, ty: s.ty, c: s.c} : info[d];
          pieces.push({...s, ...inf, Q: [lerp33(s.Q[0], s.Q[1], f0), lerp33(s.Q[0], s.Q[1], f1), lerp33(s.Q[3], s.Q[2], f1), lerp33(s.Q[3], s.Q[2], f0)],
            Qr: [lerp33(s.Qr[0], s.Qr[1], f0), lerp33(s.Qr[0], s.Qr[1], f1), lerp33(s.Qr[3], s.Qr[2], f1), lerp33(s.Qr[3], s.Qr[2], f0)], wImg: w * (f1 - f0), merged: true, spineQ: null}); }
        M.splice(M.indexOf(s), 1, ...pieces); split += pieces.length - 1;
      }
      // 2. livres oubliés par le découpage
      for (const d of G) {
        const x0 = d.x0 * W, x1 = d.x1 * W, y0 = d.y0 * H, y1 = d.y1 * H, dw = x1 - x0, cy = (y0 + y1) / 2;
        if (dw < minPiece || (!d.t && dw > (y1 - y0) * .3)) continue;
        const hit = fr().some(s => { const [l, rr] = span(s, cy), ov = Math.min(rr, x1) - Math.max(l, x0); return ov > dw * .35 || ((x0 + x1) / 2 > l && (x0 + x1) / 2 < rr); });
        if (hit) continue;
        const Q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
        M.push({...gInfo(d), row, Q, Qr: Q, wImg: dw, cx: (x0 + x1) / 2, cand: [], merged: true, added33: true, tilt: 0}); added++;
      }
    }
    if (split || added) console.log(`LibraID 2.33 :  ${split} cadre(s) à plusieurs livres coupé(s), ${added} livre(s) oublié(s) ajouté(s)`);
    return {split, added};
  }
  /* V2.33 : petits morceaux sans titre contenus dans un autre cadre (bord ou ombre découpé à part) : doublons retirés */
  function dedupe33(M) { let n = 0;
    for (const s of [...M]) { if (s.t) continue; const y = (s.Q[0][1] + s.Q[3][1]) / 2, l = xAtY(s.Q[0], s.Q[3], y), rr = xAtY(s.Q[1], s.Q[2], y), w = rr - l; if (w <= 0) continue;
      const inside = M.some(o => o !== s && o.row === s.row && o.t && (Math.min(rr, xAtY(o.Q[1], o.Q[2], y)) - Math.max(l, xAtY(o.Q[0], o.Q[3], y))) > w * .6);
      if (inside) { M.splice(M.indexOf(s), 1); n++; } }
    if (n) console.log(`LibraID 2.33 : ${n} morceau(x) en double retiré(s)`); }
  /* V2.33 : une étagère entière sans aucun livre repéré par la lecture d'ensemble est quand même découpée et lue */
  function gapBands33(bands, H) {
    if (bands.length < 2) return bands;
    const hs = bands.map(b => b.y1 - b.y0), mh = med(hs), out = [bands[0]];
    for (let i = 1; i < bands.length; i++) { const a = out[out.length - 1], b = bands[i], gap = b.y0 - a.y1;
      if (gap > mh * .8) out.push({x0: a.x0, x1: a.x1, y0: a.y1 + gap * .04, y1: b.y0 - gap * .02, G: [], gap33: true});
      out.push(b); }
    return out;
  }
  const sameBook = (p, q) => p.t && q.t && norm(p.t) === norm(q.t) && (p.v || 0) === (q.v || 0);
  const CACHE = new Map();

  /* ---------- V1.9.6 : REGROUPEMENT VISUEL (perspective, couvertures vues de biais, motifs) ----------
     L'IA voit la bande de l'étagère avec les découpes numérotées et indique quelles bandes forment
     UN SEUL livre, et laquelle est la tranche (dos). Évite qu'un livre vu en perspective soit
     découpé en plusieurs morceaux. */
  function groupImage(img, L) {
    const xs = L.flatMap(s => [s.Qr[0][0], s.Qr[3][0], s.Qr[1][0], s.Qr[2][0]]), ys = L.flatMap(s => [s.Qr[0][1], s.Qr[2][1]]);
    const W = img.naturalWidth, H = img.naturalHeight, pad = 6;
    const x0 = CL(Math.min(...xs) - pad, 0, W), x1 = CL(Math.max(...xs) + pad, 0, W), y0 = CL(Math.min(...ys) - pad, 0, H), y1 = CL(Math.max(...ys) + pad, 0, H);
    const k = Math.min(3, 480 / (y1 - y0), 1900 / (x1 - x0)), head = 46, cw = Math.round((x1 - x0) * k), ch = Math.round((y1 - y0) * k);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch + head; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, cw, head); x.imageSmoothingQuality = 'high'; x.drawImage(img, x0, y0, x1 - x0, y1 - y0, 0, head, cw, ch);
    const P = q => [(q[0] - x0) * k, (q[1] - y0) * k + head];
    x.lineWidth = 2;
    L.forEach((s, i) => { const a = P(s.Qr[0]), b = P(s.Qr[3]); x.strokeStyle = '#ff00c8'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      if (i === L.length - 1) { const e = P(s.Qr[1]), f = P(s.Qr[2]); x.beginPath(); x.moveTo(e[0], e[1]); x.lineTo(f[0], f[1]); x.stroke(); }
      const cx = (P(s.Qr[0])[0] + P(s.Qr[1])[0]) / 2, ty = i % 2 ? 38 : 16;
      x.strokeStyle = '#999'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx, ty + 3); x.lineTo(cx, head); x.stroke(); x.lineWidth = 2;
      x.font = 'bold 15px Arial'; x.textAlign = 'center'; x.fillStyle = '#c00060'; x.fillText(String(i + 1), cx, ty); });
    return c.toDataURL('image/jpeg', .9);
  }
  async function groupPass(img, L, bandH) {
    // renvoie, pour chaque bande, l'index du groupe et si c'est la tranche
    const n = L.length, parent = L.map((_, i) => i), find = i => parent[i] === i ? i : (parent[i] = find(parent[i])), spine = {};
    const union = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[b] = a; };
    const WIN = 22, OV = 5, jobs = [];
    for (let s0 = 0; s0 < n; s0 += WIN - OV) { jobs.push([s0, Math.min(n, s0 + WIN)]); if (s0 + WIN >= n) break; }
    await pool(jobs, 3, async ([a, b]) => {
      const sub = L.slice(a, b);
      try {
        const o = await gemini([{text: `Cette image montre une portion d'étagère de livres. Des traits roses verticaux (qui suivent l'inclinaison des livres) la découpent en ${sub.length} bandes numérotées de 1 à ${sub.length} (numéros en haut, de gauche à droite).
La plupart des bandes contiennent exactement UN livre : dans ce cas, NE LES REGROUPE PAS.
Signale UNIQUEMENT les exceptions : plusieurs bandes VOISINES qui appartiennent au MÊME livre physique (livre posé de biais dont on voit la couverture en perspective, tranche dessinée coupée par erreur). Indique la bande qui contient la tranche (le dos avec le titre).
Signale aussi les bandes qui ne contiennent aucun livre (mur, objet).
JSON : {"regroupements":[{"bandes":[8,9,10],"tranche":10}],"vides":[]}  (listes vides si tout est correct)`}, {inlineData: {mimeType: 'image/jpeg', data: groupImage(img, sub).split(',')[1]}}], {task: 'etagere', json: true, think: 'low', timeout: 150000});
        (Array.isArray(o.vides) ? o.vides : []).map(v => parseInt(v) - 1).filter(v => v >= 0 && v < sub.length).forEach(v => { L[a + v].wall = true; });
        (Array.isArray(o.regroupements) ? o.regroupements : []).forEach(gr => { const B = (Array.isArray(gr.bandes) ? gr.bandes : []).map(v => parseInt(v) - 1).filter(v => v >= 0 && v < sub.length).sort((p, q) => p - q);
          if (B.length < 2 || B.length > 4 || B[B.length - 1] - B[0] !== B.length - 1) return;          // garde-fou : 2 à 4 bandes voisines
          if (B.reduce((t, j) => t + (sub[j].wImg || 0), 0) > bandH * .85) return;                        // garde-fou : largeur d'un seul livre
          for (let j = 1; j < B.length; j++) union(a + B[0], a + B[j]);
          const t = parseInt(gr.tranche) - 1; if (B.includes(t)) spine[a + B[0]] = a + t; });
      } catch (e) { console.warn('LibraID regroupement', e); }
    });
    const groups = new Map(); L.forEach((s, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i); });
    return [...groups.values()].sort((p, q) => p[0] - q[0]).map(G => {
      const sp = G.map(i => spine[i]).find(v => v != null && G.includes(v));
      return {idx: G, spine: sp != null ? sp : null};
    });
  }

  /* V4.51 : mise de face + lecture d'ensemble d'une photo ; lancée d'avance pour la photo suivante, pendant que l'IA lit les tranches de celle-ci */
  const AV451 = new Map();
  async function ensemble451(url, ii) {
    const img0 = await srcToImg(url);
    // V3.63 : photo remise de face (inclinaison, perspective) ; tout le découpage se fait dessus, les cadres sont reportés à la fin
    const R63 = typeof rect363 === 'function' ? await rect363(img0) : null, G63 = R63 ? null : window.GEO363 || null;
    return {img0, R63, G63, G: globalPass(R63 ? R63.url : url, ii)};
  }
  recognize = async function (urls, suivante) {
    const out = [];
    for (let ii = 0; ii < urls.length; ii++) {
      setMsg(`Photo ${ii + 1}/${urls.length} : lecture d'ensemble…`); await sleep(0);
      const prete = AV451.get(urls[ii]); AV451.clear();
      const {img0, R63, G63, G: attente} = (prete && await prete) || await ensemble451(urls[ii], ii);
      const img = R63 ? R63.img : img0, W = img.naturalWidth, H = img.naturalHeight, W0 = img0.naturalWidth, H0 = img0.naturalHeight;
      const lu = await attente, bandes = entieres452(bandsFrom(lu.map(d => ({...d, ii})), W, H), H), PL = plats466(img, lu, W, H), debout = !PL.length || lu.some(d => (d.x1 - d.x0) * W < (d.y1 - d.y0) * H * 1.3), G = lu.length ? bandes.flatMap(B => B.G) : [], bands = debout ? gapBands33(bandes, H) : []; vus451([...G, ...PL.map(p => p.g)]);   // V4.66 : PL = livres couchés, lus à part   // V4.52 : étagère coupée par le bord de la photo écartée
      setMsg(`Photo ${ii + 1}/${urls.length} : découpage des tranches…`); await sleep(20);
      const S = [], RAW = bands.map(B => sansPlats466(segmentBand(img, B), PL));
      for (let r = 0; r < bands.length; r++) {
        const L = RAW[r]; if (L.length < 2) continue;
        if (scanMode() === 'precise') setMsg(`Photo ${ii + 1}/${urls.length} : regroupement des morceaux (étagère ${r + 1})…`);
        const groups = scanMode() === 'fast' ? L.map((_, i) => ({idx: [i], spine: null})) : await groupPass(img, L, bands[r].y1 - bands[r].y0), merged = [];   // V2.7 : en mode rapide, le recollage se fait pendant la lecture (« suite »)
        groups.forEach(g => { const A = g.idx.map(i => L[i]); if (A.length === 1) { if (!A[0].wall) merged.push(A[0]); return; }
          if (A.every(s => s.wall)) return;
          const f = A[0], l = A[A.length - 1], sp = g.spine != null ? L[g.spine] : null, topY = Math.min(...A.map(s => s.Q[0][1]));
          merged.push({...f, Q: [[f.Q[0][0], topY], [l.Q[1][0], topY], l.Q[2], f.Q[3]], Qr: [f.Qr[0], l.Qr[1], l.Qr[2], f.Qr[3]],
            cx: (f.cx + l.cx) / 2, cand: [], spineQ: sp ? sp.Q : null, parts: A.length}); });
        RAW[r] = merged;
        console.log(`LibraID 1.9.6 : étagère ${r + 1} : ${L.length} bandes -> ${merged.length} livres après regroupement`);
      }
      const GM44 = new Map();   // V2.44 : un titre de la lecture d'ensemble ne sert d'indice qu'à UNE tranche (la plus proche), sinon deux livres voisins reçoivent le même titre et sont recollés
      bands.forEach((B, r) => { const pairs = []; RAW[r].forEach(s => { const x0 = Math.min(s.Q[0][0], s.Q[3][0]) / W, x1 = Math.max(s.Q[1][0], s.Q[2][0]) / W;
        (B.G || []).filter(d => d.t).forEach(d => { const dist = Math.abs((d.x0 + d.x1) / 2 - s.cx / W); if (dist < (x1 - x0) * .9 + .004) pairs.push({s, d, dist}); }); });
        const us = new Set(), ud = new Set(); pairs.sort((p, q) => p.dist - q.dist).forEach(o => { if (us.has(o.s) || ud.has(o.d)) return; us.add(o.s); ud.add(o.d); GM44.set(o.s, o); }); });
      bands.forEach((B, r) => RAW[r].forEach(s => {
        const gm = GM44.get(s);
        if (gm && s.cand.length) { const gy = gm.d.y0 * H, c = s.cand.reduce((p, q) => Math.abs(q.y - gy) < Math.abs(p.y - gy) ? q : p); if (Math.abs(c.y - gy) < (B.y1 - B.y0) * (SEG44 ? .04 : .25)) s.Q = s.topAt(c.y); else if (SEG44) s.Q = s.topAt(s.fix82 ? s.fix82(gy) : gy); }   // V2.47 : loin de tout bord net, on garde le haut donné par l'IA
        if (s.spineQ) s.Q = s.spineQ;   // livre vu de biais : on garde la tranche (dos) pour l'étagère
        const sp = warp(img, s.Q), rd = warp(img, s.Qr, scanMode() === 'fast' ? Math.min(460, Math.max(300, sp.hpx * 1.2)) : Math.min(700, Math.max(380, sp.hpx * 1.6)));
        S.push({...s, row: r + 1, sp, read: rd.crop, hint: gm ? gm.d.t + (gm.d.v ? ' (tome ' + gm.d.v + ')' : '') : '', g: gm && gm.d});
      }));
      series470(S);   // V4.70 : tomes d'une même série côte à côte : pas de titre soufflé, il peut être celui du voisin
      S.forEach((s, i) => { if (i && S[i - 1].row === s.row && S[i - 1].hint) s.prev = S[i - 1].hint; });
      if (typeof nettes450 === 'function') { const vp = R63 ? p => ap363(R63.Hi, p) : null; if (PL.length) await nettes450(urls[ii], PL, W0, H0, vp); await nettes450(urls[ii], S, W0, H0, vp); }
      const apres = urls[ii + 1] || suivante; if (apres && scanMode() === 'fast') AV451.set(apres, sleep(50).then(() => ensemble451(apres, 0)).catch(() => null));
      // V4.51 : en mode rapide, le contrôle des tranches larges part en même temps que la lecture (il ne dépend que de leur forme)
      const larges = scanMode() === 'fast' ? splitWide(img, S) : null;
      setMsg(`Photo ${ii + 1}/${urls.length} : lecture des tranches 0/${S.length}…`);
      { const LS = PL.length ? [...S, ...PL] : S; await readSlices(LS, n => setMsg(`Photo ${ii + 1}/${urls.length} : lecture des tranches ${n}/${LS.length}…`)); }
      S.forEach(s => { delete s.hd450; if (s.gap46 && s.ok && !s.t) s.notBook = true; });   // lue sans titre : côté de couverture ou fond (si la lecture a échoué, on garde le cadre)   // V2.47
      S.forEach(s => { if (!s.ok && s.g && s.g.t) Object.assign(s, {t: s.g.t, a: s.g.a, se: s.g.s, cy: s.g.cy, v: s.g.v, e: s.g.e, ty: s.g.ty, c: Math.min(s.serie470 ? .5 : .6, s.g.c || .6)}); });
      doute470(S);
      for (const s of S) if (s.nb > 1 && !s.notBook && s.read) s.nbCuts = await snapCuts(s.read, Array.from({length: s.nb - 1}, (_, j) => (j + 1) / s.nb));   // V2.33
      setMsg(`Photo ${ii + 1}/${urls.length} : contrôle des tranches larges…`);
      if (larges) { await larges; S.forEach(s => { if (s.cuts && (s.notBook || s.nb > 1)) s.cuts = null; }); }   // la lecture a déjà tranché
      else await splitWide(img, S);   // V2.33 : aussi en mode rapide (un appel seulement s'il y a des tranches larges)
      const S2 = [];
      S.forEach(s => { if (s.cuts && s.cuts.length) { const lerp = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], fr = [0, ...s.cuts, 1];
          for (let j = 0; j < fr.length - 1; j++) { const f0 = fr[j], f1 = fr[j + 1], inf = s.parts[j] || {};
            S2.push({...s, t: inf.titre || null, a: inf.auteur || null, se: inf.serie || null, cy: inf.cycle || null, v: parseInt(inf.tome) || null, e: inf.editeur || null, ty: s.ty, c: +inf.confiance || .6,
              Q: [lerp(s.Q[0], s.Q[1], f0), lerp(s.Q[0], s.Q[1], f1), lerp(s.Q[3], s.Q[2], f1), lerp(s.Q[3], s.Q[2], f0)],
              Qr: [lerp(s.Qr[0], s.Qr[1], f0), lerp(s.Qr[0], s.Qr[1], f1), lerp(s.Qr[3], s.Qr[2], f1), lerp(s.Qr[3], s.Qr[2], f0)],
              wImg: (s.wImg || 0) * (f1 - f0), cont: false, merged: true, nb: 1, cuts: null}); }
          return; }
        if (!(s.nb > 1) || s.notBook) return S2.push(s);
        const lerp = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], info = [{t: s.t, a: s.a, se: s.se, cy: s.cy, v: s.v, e: s.e, ty: s.ty, c: s.c}, ...s.more.map(o => ({t: o.titre, a: o.auteur, se: o.serie, cy: o.cycle, v: o.tome, e: o.editeur, ty: s.ty, c: .6}))];
        const fr = s.nbCuts && s.nbCuts.length === s.nb - 1 ? [0, ...s.nbCuts, 1] : null;   // V2.33 : coupures sur les bords nets
        for (let j = 0; j < s.nb; j++) { const f0 = fr ? fr[j] : j / s.nb, f1 = fr ? fr[j + 1] : (j + 1) / s.nb, Q = [lerp(s.Q[0], s.Q[1], f0), lerp(s.Q[0], s.Q[1], f1), lerp(s.Q[3], s.Q[2], f1), lerp(s.Q[3], s.Q[2], f0)];
          S2.push({...s, ...(info[j] || {t: null}), Q, Qr: [lerp(s.Qr[0], s.Qr[1], f0), lerp(s.Qr[0], s.Qr[1], f1), lerp(s.Qr[3], s.Qr[2], f1), lerp(s.Qr[3], s.Qr[2], f0)], wImg: (s.wImg || 0) * (f1 - f0), cont: j ? false : s.cont, merged: true, nb: 1}); } });
      setMsg(`Photo ${ii + 1}/${urls.length} : vérification des livres coupés en deux…`);
      if (scanMode() === 'precise') await verifyPairs(img, S2);
      const M = [], mwRow = {};
      S2.filter(s => !s.notBook).forEach(s => { (mwRow[s.row] = mwRow[s.row] || []).push(s.wImg || 0); });
      Object.keys(mwRow).forEach(r => { mwRow[r] = med(mwRow[r].filter(Boolean)); });
      const NB44 = S2.filter(s => !s.notBook), locM44 = s => { const i = NB44.indexOf(s), L = NB44.slice(Math.max(0, i - 5), i + 6).filter(o => o.row === s.row && o.wImg).map(o => o.wImg); return L.length >= 4 ? med(L) : 0; };
      const thinPair = (p, s) => { const m = Math.min(mwRow[s.row] || Infinity, locM44(s) || Infinity); return !isFinite(m) || ((p.wImg || 0) + (s.wImg || 0)) <= m * 1.35; };   // V2.33 ; V2.44 : largeur des voisins proches (BD fines à côté de romans larges)
      S2.filter(s => !s.notBook).forEach(s => { const p = M[M.length - 1];
        if (p && p.row === s.row && ((s.cont && thinPair(p, s)) || (sameBook(p, s) && thinPair(p, s)))) { const ty = Math.min(p.Q[0][1], s.Q[1][1]); p.Q = [[p.Q[0][0], ty], [s.Q[1][0], ty], s.Q[2], p.Q[3]]; if (!p.t && s.t) Object.assign(p, {t: s.t, a: s.a, se: s.se, cy: s.cy, v: s.v, e: s.e, ty: s.ty, c: s.c}); p.Qr = [p.Qr[0], s.Qr[1], s.Qr[2], p.Qr[3]]; p.wImg = (p.wImg || 0) + (s.wImg || 0); p.merged = true; }
        else M.push({...s}); });
      await reconcile33(img, M, bands, W, H);
      const PL2 = lus466(PL); tri452(M, bands, W, PL2.length ? null : lu.ko);   // V4.52 : morceaux recollés, meuble écarté
      M.sort((p, q) => p.row - q.row || ((p.Q[0][0] + p.Q[1][0]) - (q.Q[0][0] + q.Q[1][0])));
      const pos = {}, rowMap = {}; [...new Set(M.map(s => s.row))].sort((p, q) => p - q).forEach((r, i) => { rowMap[r] = i + 1; });   // V2.33 : pas d'étagère vide
      setMsg(`Photo ${ii + 1}/${urls.length} : affinage du détourage…`); await sleep(10);
      M.forEach(s => { s.Q0 = s.Q; if (s.spineQ) return; const q = refineScanQuad20(img, s.Q); if (q === s.Q) return;
        // V2.44 : l'affinage ne doit pas déplacer un bord vers la tranche voisine (cadre décalé d'un demi-livre)
        const w = Math.max(1, ((s.Q[1][0] - s.Q[0][0]) + (s.Q[2][0] - s.Q[3][0])) / 2), lim = w * EDGE44;
        if ([0, 1, 2, 3].every(i => Math.abs(q[i][0] - s.Q[i][0]) <= lim)) s.Q = q;
        else s.Q = s.Q.map((p, i) => [p[0], Math.abs(q[i][1] - p[1]) < w * 3 ? q[i][1] : p[1]]);
        if (SEG44) { const h = Math.abs(s.Q0[3][1] - s.Q0[0][1]) || 1; s.Q = s.Q.map((p, i) => Math.abs(p[1] - s.Q0[i][1]) > h * .025 ? [p[0], s.Q0[i][1]] : p); } });   // V2.47 : le haut et le bas viennent du découpage
      if (typeof edges415 === 'function') edges415(img, M);   // V4.15 : bords contrôlés d'après la couleur et les écritures
      if (typeof level363 === 'function') level363(M, G, W, H);   // V3.63 : hauts et bas remis d'accord avec les voisins
      M.forEach(s => bas452(s, bands[s.row - 1], H));
      justes452(img, M);   // V4.52 : hauteur, largeur et inclinaison contrôlées sur la photo en couleur
      dedupe33(M);
      if (PL2.length) { pose466(PL2, M); [...new Set(M.map(s => s.row))].sort((p, q) => p - q).forEach((r, i) => { rowMap[r] = i + 1; }); }   // V4.66 : étagère et place des livres couchés
      M.forEach(s => { const Qf = s.Q, refined = s.Q0 !== s.Q; const Qo = R63 ? s.Q.map(p => { const q = ap363(R63.Hi, p); return [CL(q[0], 0, W0), CL(q[1], 0, H0)]; }) : s.Q;   // V3.63 : cadre sur la photo d'origine
        const sp = R63 ? warp(img0, Qo) : s.plat || s.merged || refined ? warp(img, s.Q) : s.sp, xs = Qo.map(p => p[0]), ys = Qo.map(p => p[1]);
        const box = [Math.min(...ys) / H0, Math.min(...xs) / W0, Math.max(...ys) / H0, Math.max(...xs) / W0].map(v => Math.round(CL(v * 1000, 0, 1000)));
        CACHE.set(box.join(','), {crop: sp.crop, color: sp.color, plat: !!s.plat, wpx: sp.wpx, hpx: sp.hpx, ...(R63 ? size363(s.Q) : G63 ? size363(s.Q.map(p => ap363(G63.H, p))) : {}), quad: Qo.map(p => [+(p[0] / W0).toFixed(5), +(p[1] / H0).toFixed(5)]), tilt: s.tilt});
        pos[s.row] = (pos[s.row] || 0) + 1;
        out.push({couche: s.pose || null, titre: s.t || null, illisible: !s.t, auteur: s.a || null, serie: s.se || null, cycle: s.cy || null, tome: parseInt(s.v) || null, editeur: s.e || null, type: s.ty, haut_cm: s.hc || (s.g && s.g.hc) || null, rangee: rowMap[s.row], position: pos[s.row],
          confiance: s.t ? (s.c || .7) : 0, image: ii, boite: box, alternatives: []}); });
      console.log(`LibraID ${VER} : ${S.length} tranches découpées, ${M.length} livres après recollage`);
    }
    return {list: out};
  };
  const prevSpine = typeof spineFromDetection === 'function' ? spineFromDetection : null;
  spineFromDetection = function (img, box, coins) { const c = CACHE.get(box.map(v => Math.round(v)).join(',')); if (c) return c; return prevSpine ? prevSpine(img, box, coins) : spineData(img, box); };
  window.SCANLY_FIX = '1.9.7';
})();



