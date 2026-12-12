/* =====================================================================
   SCANIBOOK V2.80 – PRIX RÉEL, COUVERTURE ET TITRE COMPLET MIEUX TROUVÉS
   Constat (essai V2.79, « Corée gourmande », ISBN 9782317029752) : Google Books refuse les
   recherches sans clé, Open Library et la BnF n'ont ni couverture ni prix pour ce livre ;
   l'IA avait donc estimé un prix (25 €) alors que le prix éditeur est 32 €, le sous-titre
   n'était pas gardé, et le haut de la fiche n'était pas mis à jour avant « Enregistrer ».
   1. Couverture par l'ISBN : image Open Library et Amazon (ISBN-10) essayées directement,
      vérifiées (taille réelle) ; utilisé partout (fiche, scan, « couvertures manquantes »).
   2. Recherche sur le web avec l'IA (clé Gemini + recherche Google intégrée à Gemini) :
      prix public éditeur, couverture (page de l'éditeur ou d'un libraire), sous-titre, date,
      pages, âge, collection. Lancée en fond après « Photographier les codes-barres »,
      après « Scanner plusieurs livres », depuis Notice › « Chercher sur le web », et pour
      tous les livres d'un coup (Paramètres › « Prix réels et couvertures (web) »).
   3. Prix : un seul ordre de confiance partout
      Manuel > Prix imprimé > Prix éditeur (web) > Google Books > Estimation IA.
      Un prix trouvé remplace l'estimation, jamais un prix saisi à la main. Le haut de la fiche
      suit le champ Prix en direct.
   4. Sous-titre : nouveau champ (Identification), affiché sous le titre.
   ===================================================================== */
'use strict';
const t80 = s => (typeof T28 === 'function' ? T28(s) : s);
const RANK80 = {'Estimation IA': 1, 'Google Books': 2, 'Prix éditeur (web)': 3, 'Prix imprimé': 4, 'Manuel': 5};
function rank80(b) { if (b.price == null || b.price === '') return 0; return RANK80[b.priceSource] || 2; }
function setPrice80(b, v, src) {   // vrai si le prix a changé
  const n = Number(v); if (!isFinite(n) || n <= 0 || n >= 1000) return false;
  if (rank80(b) > (RANK80[src] || 2) || (rank80(b) === (RANK80[src] || 2) && b.price != null && b.price !== '')) return false;
  const ch = Number(b.price) !== n || b.priceSource !== src; b.price = Math.round(n * 100) / 100; b.priceSource = src; return ch;
}
META_FIELDS.subtitle = 'sous-titre';

/* ---------- 1. Couverture directement par l'ISBN ---------- */
function isbn10of80(i) { i = cleanIsbn(i); if (i.length === 10) return i; if (!/^978\d{10}$/.test(i)) return null;
  const c = i.slice(3, 12); let s = 0; for (let k = 0; k < 9; k++) s += (10 - k) * +c[k]; const d = (11 - s % 11) % 11; return c + (d === 10 ? 'X' : String(d)); }
function imgOk80(url, ms = 7000) {
  return new Promise(res => { if (!url || !/^https:\/\//.test(url)) return res(false);
    const im = new Image(); let done = false; const end = v => { if (!done) { done = true; clearTimeout(t); im.onload = im.onerror = null; res(v); } };
    const t = setTimeout(() => end(false), ms);
    im.onload = () => { end(im.naturalWidth >= 60 && im.naturalHeight >= 80); }; im.onerror = () => { end(false); };
    im.referrerPolicy = 'no-referrer'; im.src = url; });
}
async function coverByIsbn80(isbn) {
  const i13 = cleanIsbn(isbn).length === 10 ? SCANLY_SOURCES.isbn13(cleanIsbn(isbn)) : cleanIsbn(isbn); if (!/^97[89]\d{10}$/.test(i13) || !navigator.onLine) return null;
  const i10 = isbn10of80(i13), L = [`https://covers.openlibrary.org/b/isbn/${i13}-L.jpg?default=false`];
  if (i10 && shopOn325()) L.push(`https://m.media-amazon.com/images/P/${i10}.01._SCLZZZZZZZ_.jpg`, `https://images-na.ssl-images-amazon.com/images/P/${i10}.01.LZZZZZZZ.jpg`);
  for (const u of L) if (await imgOk80(u)) return u;
  return null;
}
{ const cf0 = coverFor;
  coverFor = async function (b, avoid) {
    let u = null; try { u = await cf0.apply(this, arguments); } catch (e) {}
    if (!u && b && b.isbn) { try { u = await coverByIsbn80(b.isbn); if (u && avoid && avoid.has && avoid.has(u)) u = null; if (u) b._coverSrc21 = 'isbn80'; } catch (e) {} }
    return u;
  }; }
{ const lk0 = isbnLookup;
  isbnLookup = async function (isbn) {
    const r = await lk0.apply(this, arguments);
    try { if (r && !r.cover && r.isbn) { const u = await coverByIsbn80(r.isbn); if (u) { r.cover = u; r.sources = [...(r.sources || []), 'Couverture par ISBN']; } } } catch (e) {}
    if (r && r.price != null && !r.priceSource) r.priceSource = 'Google Books';
    return r;
  }; }

/* ---------- 2. Recherche sur le web (Gemini + recherche Google) ---------- */
const WEB80 = {calls: 0, off: false, why: ''};
async function geminiWeb80(prompt) {
  if (!cfg.key) throw new Error(t80('Clé API Gemini manquante (⚙ Paramètres)'));
  let last = '';
  for (const model of [cfg.model, ...MODELS.filter(m => m !== cfg.model)]) {
    for (const tools of [[{google_search: {}}, {url_context: {}}], [{google_search: {}}]]) {
      const body = {contents: [{role: 'user', parts: [{text: prompt}]}], tools, generationConfig: {temperature: 0.1}};
      const tc = typeof thinkCfg === 'function' ? thinkCfg(model, 'low') : null; if (tc) body.generationConfig.thinkingConfig = tc;
      let r; try { r = await fetchT(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': cfg.key}, body: JSON.stringify(body)}, 90000); }
      catch (e) { last = t80('Connexion à l’IA impossible'); continue; }
      const d = await r.json().catch(() => ({})), msg = (d.error && d.error.message) || ''; WEB80.calls++;
      if (r.status === 429) { last = /per ?day|PerDay|daily/i.test(msg) ? t80('Quota journalier de recherche atteint') : t80('Quota atteint, réessayez dans une minute.'); if (/day|daily/i.test(last)) break; await sleep(4000); continue; }
      if (r.status === 400 && /url_context|tool|not supported|unsupported/i.test(msg)) { last = msg; continue; }
      if (r.status === 404 || (r.status === 400 && /model/i.test(msg) && !/API key/i.test(msg))) { last = msg; break; }
      if (!r.ok) throw new Error(msg || ('IA ' + r.status));
      const c = (d.candidates || [])[0] || {}, txt = ((c.content && c.content.parts) || []).filter(p => p.text && !p.thought).map(p => p.text).join('');
      if (!txt) { last = t80('Réponse IA vide'); continue; }
      const gm = c.groundingMetadata || {}, src = (gm.groundingChunks || []).map(x => x.web && (x.web.title || x.web.uri)).filter(Boolean);
      let o = {}; try { o = parseJSON(txt); } catch (e) { last = t80('Réponse IA illisible'); continue; }
      return {o: o && typeof o === 'object' && !Array.isArray(o) ? o : {}, src: [...new Set(src)].slice(0, 5)};
    }
  }
  throw new Error(last || t80('Recherche web indisponible'));
}
async function web80(b) {
  const isbn = cleanIsbn(b.isbn || '');
  const known = {isbn: isbn || null, titre: b.title || null, auteur: b.author || null, editeur: b.publisher || null, annee: b.year || null};
  const prompt = `Recherche sur le web (site de l'éditeur, Fnac, Cultura, Decitre, Leslibraires.fr, Amazon.fr, BnF…) le livre ${isbn ? 'd\'ISBN ' + isbn : ''} : ${JSON.stringify(known)}.
Vérifie que l'ISBN (ou titre + auteur) correspond exactement à cette édition. N'invente rien : null si tu n'as pas trouvé l'information sur une page.
Réponds UNIQUEMENT par un objet JSON (sans texte autour) :
{"titre":"titre exact","sous_titre":"sous-titre exact ou null","auteur":"Prénom Nom (auteurs principaux)","editeur":"…","collection":"… ou null","date_parution":"JJ/MM/AAAA ou MM/AAAA","annee":nombre,"pages":nombre,"prix_eur":prix public neuf en France fixé par l'éditeur (nombre, ex. 32),"prix_source":"site où le prix a été lu","couverture_url":"URL directe https d'une image JPG/PNG/WEBP de la couverture de CETTE édition (balise og:image de la page éditeur ou libraire), ou null","age":"âge conseillé ou null","resume":"résumé de l'éditeur en 1 à 2 phrases, sans spoiler, ou null","genre":"genre court","type":"un parmi ${TYPES.join(', ')}"}`;
  const {o, src} = await geminiWeb80(prompt);
  const ok = o && (o.titre || o.prix_eur || o.couverture_url);
  if (ok && isbn && o.titre && b.title && sim(b.title, o.titre) < .35 && !norm(o.titre).includes(norm(b.title).slice(0, 8))) return {o: {}, src, mismatch: true};
  return {o: o || {}, src};
}
async function webFill80(b, opt = {}) {
  if (!cfg.key || !b || WEB80.off) return [];
  const {o, src, mismatch} = await web80(b); if (mismatch) return [];
  const done = [], fill = (k, v, lab) => { if (v == null || v === '' || v === 'null') return; if (b[k] == null || b[k] === '') { b[k] = typeof v === 'string' ? v.trim() : v; done.push(lab); } };
  const n = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null; };
  fill('title', o.titre, 'titre'); fill('subtitle', o.sous_titre, 'sous-titre'); fill('author', o.auteur, 'auteur'); fill('publisher', o.editeur, 'éditeur');
  if (n(o.annee)) fill('year', Math.round(n(o.annee)), 'année'); if (n(o.pages)) fill('pages', Math.round(n(o.pages)), 'pages');
  fill('description', o.resume, 'résumé'); fill('genre', o.genre, 'genre'); fill('age79', o.age, 'âge'); fill('dl79', o.date_parution, 'parution');
  if (o.collection && !b.edition79) { b.edition79 = String(o.collection); done.push('collection'); }
  if ((!b.type || b.type === 'Autre') && TYPES.includes(o.type)) { b.type = o.type; done.push('type'); }
  if (n(o.prix_eur) && setPrice80(b, n(o.prix_eur), 'Prix éditeur (web)')) { done.push('prix'); if (o.prix_source) b.priceWeb80 = String(o.prix_source).slice(0, 60); }
  if (!b.cover && !b.coverManual) {
    let u = null; if (o.couverture_url && await imgOk80(String(o.couverture_url).trim())) u = String(o.couverture_url).trim();
    if (!u && b.isbn) u = await coverByIsbn80(b.isbn);
    if (u) { b.cover = u; done.push('couverture'); }
  }
  if (src && src.length) b.webSrc80 = src;
  b.web80 = Date.now();
  if (!opt.isNew && books.some(x => x.id === b.id)) await saveBook(b);
  return done;
}

/* ---------- 3. Fiche : prix du haut en direct, sous-titre, champs remplis ---------- */
function hero80(b, priceVal, src) {
  const top = $('#dBody .det-top'); if (!top) return;
  const box = top.querySelector('div[style*="flex:1"]') || top.lastElementChild;
  let pr = top.querySelector('.price');
  const v = priceVal === undefined ? b.price : priceVal, s = src === undefined ? b.priceSource : src;
  if (v == null || v === '' || isNaN(v)) { if (pr && pr.parentElement) pr.parentElement.style.display = 'none'; }
  else {
    if (!pr) { const d = document.createElement('div'); d.style.marginTop = '8px'; d.innerHTML = '<span class="price"></span> <span class="hint"></span>'; const a = box && box.querySelector('h2'); const after = a && a.nextElementSibling && a.nextElementSibling.nextElementSibling; if (after) after.after(d); else if (box) box.appendChild(d); pr = d.querySelector('.price'); }
    pr.parentElement.style.display = ''; pr.textContent = eur(Number(v), s);
    const h = pr.nextElementSibling; if (h && h.classList.contains('hint')) h.textContent = t80(s || '');
  }
  const h2 = box && box.querySelector('h2');
  if (h2) { let sm = h2.querySelector('.sub80'); const st = ($('#dBody #eSub80') && $('#dBody #eSub80').value.trim()) || b.subtitle || '';
    if (st) { if (!sm) { sm = document.createElement('small'); sm.className = 'sub80'; sm.setAttribute('data-no-i18n', ''); h2.appendChild(sm); } sm.textContent = st; } else if (sm) sm.remove(); }
}
function syncForm80(b) {   // après une recherche : remplir les cases vides du formulaire
  const map = {title: '#eTitle', subtitle: '#eSub80', author: '#eAuthor', publisher: '#ePub', year: '#eYear', pages: '#ePages', genre: '#eGenre', price: '#ePrice'};
  for (const [k, sel] of Object.entries(map)) { const el = $('#dBody ' + sel); if (!el || b[k] == null || b[k] === '') continue;
    if (el.value === '' || (k === 'price' && b.priceSource !== 'Manuel' && Number(el.value) !== Number(b.price) && el.dataset.user80 !== '1')) { el.value = String(b[k]); } }
  const ty = $('#dBody #eType'); if (ty && b.type && [...ty.options].some(o => o.value === b.type) && (!ty.value || ty.value === 'Autre')) ty.value = b.type;
  if (typeof fill79 === 'function') fill79(b);
  hero80(b);
}
function fiche80(b) {
  const body = $('#dBody'); if (!body || !$('#dBody #eTitle')) return;
  if (!$('#dBody #eSub80')) {
    const t = $('#dBody #eTitle'), cell = t.closest('.g1-78') || t.parentElement;
    const d = document.createElement('div'); d.className = 'g1-78';
    d.innerHTML = `<label class="l">${esc(t80('Sous-titre'))}</label><input class="fld" id="eSub80" value="${esc(b.subtitle || '')}" data-no-i18n>`;
    cell.after(d);
  }
  const p = $('#dBody #ePrice');
  if (p && !p.dataset.l80) { p.dataset.l80 = '1';
    p.addEventListener('input', () => { p.dataset.user80 = '1'; const v = p.value === '' ? null : Number(p.value); hero80(b, v, v === Number(b.price) ? b.priceSource : 'Manuel'); }); }
  const sub = $('#dBody #eSub80'); if (sub && !sub.dataset.l80) { sub.dataset.l80 = '1'; sub.addEventListener('input', () => hero80(b)); }
  /* bouton (invisible) de la liste Notice */
  if (!$('#dBody #bWeb80')) { const box = body.querySelector('.fsub20 .btns') || body.querySelector('.fsub20'); if (box) { const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn s sm'; bt.id = 'bWeb80'; bt.textContent = t80('Chercher sur le web (prix, couverture, sous-titre)'); bt.addEventListener('click', () => webOne80(b)); box.appendChild(bt); } }
  const save = $('#bSave'); if (save && !save.dataset.s80) { save.dataset.s80 = '1'; const prev = save.onclick;
    save.onclick = function () { const s = $('#dBody #eSub80'); if (s) { const v = s.value.trim(); if (v) b.subtitle = v; else delete b.subtitle; } return prev ? prev.apply(this, arguments) : undefined; }; }
  hero80(b);
}
{ const before = openBook;
  openBook = function (idOrBook, isNew) {
    const r = before.apply(this, arguments);
    try { const b = isNew ? idOrBook : books.find(x => x.id === idOrBook); if (b) fiche80(b); } catch (e) { console.warn('SCANIBOOK V2.80 fiche', e); }
    return r;
  }; }
async function webOne80(b, quiet) {
  if (!cfg.key) { if (!quiet) toast(t80('Ajoutez votre clé Gemini (Paramètres) pour chercher sur le web.'), 5000); return; }
  const isNew = !books.some(x => x.id === b.id);
  if (!quiet) toast(t80('Recherche sur le web (éditeur, libraires)…'), 5000);
  try {
    const coverBefore = b.cover, done = await webFill80(b, {isNew});
    if (ficheShows79(b)) { syncForm80(b); if (b.cover && b.cover !== coverBefore) { const fr = $('#dBody #b3v .fc.front'); if (fr) { let im = fr.querySelector('img'); if (!im) { im = document.createElement('img'); im.alt = ''; fr.appendChild(im); } im.src = b.cover; } } }
    if (!quiet || done.length) toast(done.length ? `${t80('Trouvé sur le web')} : ${done.map(t80).join(', ')}${b.webSrc80 ? ' (' + b.webSrc80.slice(0, 2).join(', ') + ')' : ''}` : t80('Rien de plus trouvé sur le web pour ce livre.'), 6500);
  } catch (e) { if (!quiet) toast(t80('Recherche web') + ' : ' + e.message, 5000); }
}
if (!TOOLS58.notice.includes('#bWeb80')) TOOLS58.notice.splice(TOOLS58.notice.indexOf('#bGB') + 1 || TOOLS58.notice.length, 0, '#bWeb80');
if (!NOTICE78.includes('#bWeb80')) NOTICE78.push('#bWeb80');
LAB78.bWeb80 = 'Chercher sur le web (prix éditeur, couverture, sous-titre)';
ICON60.web80 = '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>';
IC60.bWeb80 = 'web80';

/* codes-barres (V2.79) : après les bases de livres, le web complète en fond */
{ const fin0 = finish79;
  finish79 = async function (J) {
    const r = await fin0.apply(this, arguments);
    try { if (J && J.pend === 0 && !J.web80 && cfg.key) { const b = J.b; if (need80(b)) { J.web80 = true; webOne80(b, true); } } } catch (e) {}
    return r;
  }; }
/* le prix imprimé passe aussi devant un prix « éditeur (web) » */
{ const ap0 = applyTo79;
  applyTo79 = function (b, F) {
    if (F && F.f && F.f.price != null && b.priceSource === 'Prix éditeur (web)') { b.price = null; }
    return ap0.apply(this, arguments);
  }; }
const need80 = b => !!(b && (b.isbn || b.title) && (!b.cover && !b.coverManual || rank80(b) < 3 || (!b.subtitle && !b.web80)));
/* Scanner plusieurs livres : après « Ranger », recherche web en fond pour les nouveaux livres */
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#rfSave')) return;
  const t0 = RF79.t0 || Date.now();
  setTimeout(() => { if (!cfg.key) return; const L = books.filter(b => (b.addedAt || 0) >= t0 && b.isbn && need80(b)); if (L.length) queue80(L, true); }, 6500);
}, true);

/* ---------- 4. Tous les livres : prix réels et couvertures ---------- */
const Q80 = {running: false, stop: false};
function webTodo80() { return books.filter(b => !b.wish && (b.isbn || (b.title && b.author)) && !b.web80 && (b.priceSource === 'Estimation IA' || (!b.cover && !b.coverManual))); }
async function queue80(L, quiet) {
  if (Q80.running || !L.length) return; Q80.running = true; Q80.stop = false; let k = 0, n = 0;
  const pill = t => { try { bgPill(t); } catch (e) {} };
  try {
    for (const b of L) { if (Q80.stop || !books.includes(b) && !quiet) break;
      pill(`<span class="spin"></span> ${t80('Web')} ${k + 1}/${L.length} · ${n} ${t80('complété(s)')}`);
      try { const done = await webFill80(b, {}); if (done.length) n++; if (ficheShows79(b)) syncForm80(b); }
      catch (e) { if (/Quota|quota/.test(e.message)) { toast(t80('Recherche web') + ' : ' + e.message, 6000); break; } }
      k++; await sleep(1200);
    }
  } finally { Q80.running = false; }
  try { renderAll(); } catch (e) {}
  pill(`${n} ${t80('livre(s) complété(s) par le web')}`); setTimeout(() => { if (!Q80.running) pill(''); }, 10000);
  if (!quiet || n) toast(`${t80('Recherche web terminée')} : ${n}/${k} ${t80('livre(s) complété(s) (prix, couverture, sous-titre)')}`, 6000);
}
{ const os0 = typeof openSettings === 'function' ? openSettings : null;
  if (os0) openSettings = function () {
    const r = os0.apply(this, arguments);
    try { const anchor = $('#pCovMiss69') || $('#pCov'); if (anchor && !$('#pWeb80')) {
        const n = webTodo80().length;
        anchor.insertAdjacentHTML('afterend', `<button class="btn g" id="pWeb80" title="${esc(t80('Cherche sur le web (clé Gemini) le prix éditeur, la couverture et le sous-titre des livres au prix estimé ou sans couverture'))}">${esc(t80('Prix réels et couvertures (web)'))} (${n})</button>`);
        $('#pWeb80').onclick = () => { if (!cfg.key) { toast(t80('Ajoutez votre clé Gemini (Paramètres) pour chercher sur le web.'), 5000); return; } const L = webTodo80(); if (!L.length) { toast(t80('Rien à compléter : prix et couvertures déjà trouvés.')); return; } try { closeModal(); } catch (e) {} queue80(L); };
      } } catch (e) { console.warn('SCANIBOOK V2.80 paramètres', e); }
    return r;
  }; }

/* ---------- Styles ---------- */
(function () { const s = document.createElement('style'); s.id = 'css80';
  s.textContent = '.sub80{display:block;font:500 15px/1.3 var(--fB);opacity:.85;margin-top:4px}html.c53 .sub80{font-size:13px}';
  document.head.appendChild(s); })();

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore80 = themes51;
  themes51 = function () {
    const T = themesBefore80(), all = T.flatMap(t => t.topics || []);
    if (!all.some(p => p.k80)) {
      const add = T.find(t => t.k === 'add') || T[0];
      const i = add.topics.findIndex(p => p.k79);
      add.topics.splice(i < 0 ? add.topics.length : i + 1, 0, {k80: true, t: 'Prix réel, couverture et sous-titre', s: 'Recherche sur le web avec l’IA', v: ['2.80'],
        kw: 'prix reel estimation ia editeur couverture manquante sous-titre titre complet web internet recherche google fnac cultura amazon',
        steps: [
          {x: 'Quand les bases de livres ne trouvent pas tout, SCANIBOOK cherche sur le web avec votre clé Gemini : prix public de l’éditeur, couverture, sous-titre, date, pages. Dans la fiche : touchez le livre, puis « Notice » › « Chercher sur le web ». C’est aussi fait tout seul après « Photographier les codes-barres » et « Scanner plusieurs livres ».', prep: () => zoomMenu62('notice'), sel: ['#zoom55 .z60-item[data-t58="bWeb80"]', '#zoom55 .z60-menu']},
          {x: 'Le prix suit un ordre de confiance : votre prix saisi, puis le prix imprimé sur le livre, puis le prix éditeur trouvé sur le web, puis Google Books ; l’estimation IA (≈) n’est gardée qu’en dernier recours. Le haut de la fiche suit le champ Prix en direct.', prep: async () => { if (typeof Z55 !== 'undefined' && Z55.open) closeZoom55(); await fiche51('#ePrice'); }, sel: ['#dBody #ePrice', '#dBody .price', '#drawer']},
          {x: 'Pour toute la bibliothèque : Paramètres › « Prix réels et couvertures (web) » complète en fond les livres au prix estimé ou sans couverture.', prep: async () => { if (typeof closeDrawer === 'function') closeDrawer(); if (typeof openSettings === 'function') { openSettings(); H51.modal = true; await wait51(300); $('#pWeb80')?.scrollIntoView({block: 'center'}); } }, sel: ['#pWeb80', '#mbox']}]});
    }
    return T;
  };
}
