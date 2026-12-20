/* =====================================================================
   SCANIBOOK V3.41 — SUGGESTIONS DE LIVRES
   Nouvelle vue « Suggestions » (#v-sug) : des livres proposés d'après la bibliothèque,
   en lignes qui défilent de côté (doigt sur iPhone / iPad, flèches ‹ › sur Mac / PC).
   - 1re ligne « La suite de vos séries » : le tome manquant ou suivant de chaque série possédée
     (vérifié sur Google Books ; un tome manquant AVANT le dernier possédé est proposé même sans fiche).
   - Puis une ligne par genre (ou par type quand le genre est vide), dans l'ordre de ce qui compte le
     plus dans la bibliothèque (livres lus et bien notés comptent double) : autres livres des auteurs
     préférés de ce genre, puis livres populaires du genre.
   - Aucun appel IA (coût nul) : Google Books (Open Library si Google refuse). Réponses gardées 7 jours
     (scanly_sug341), une ligne n'est cherchée que quand elle arrive à l'écran, une à la fois.
   - Toucher une couverture : fiche courte (résumé, année, éditeur), « ♡ Ajouter à mes souhaits »,
     « Pas pour moi » (masqué pour toujours : scanly_sug341_hide, synchronisé avec les réglages).
   - Les livres déjà possédés ou souhaités, et les tomes des séries possédées (sauf dans la ligne Séries),
     ne sont jamais proposés ; contenu « adulte » (maturityRating MATURE) jamais proposé.
   Accès : bouton « Suggestions » du sélecteur de vues (Mac / PC), « Plus › Suggestions » (iPhone).
   ===================================================================== */
'use strict';
const SUG341 = {mem: null, rows: [], queue: [], running: false, io: null, gen: 0};
const SUGK341 = 'scanly_sug341', SUGH341 = 'scanly_sug341_hide', SUGTTL341 = 7 * 864e5;
/* genre / type de SCANIBOOK → sujet Google Books (anglais, seul vocabulaire compris par subject:) */
const SUBJ341 = {'Roman': 'fiction', 'Policier': 'detective', 'Thriller': 'thrillers', 'Science-fiction': 'science fiction', 'Fantasy': 'fantasy',
  'Fantastique': 'paranormal', 'Horreur': 'horror', 'Aventure': 'adventure', 'Romance': 'romance', 'Roman historique': 'historical fiction',
  'Humour': 'humor', 'Littérature': 'literary', 'Classique': 'classics', 'Nouvelles': 'short stories', 'Poésie': 'poetry', 'Théâtre': 'drama',
  'Conte': 'fairy tales', 'Jeunesse': 'juvenile fiction', 'Bande dessinée': 'comics', 'BD': 'bandes dessinées', 'Manga': 'manga', 'Comics': 'comics',
  'Biographie': 'biography', 'Histoire': 'history', 'Essai': 'essays', 'Philosophie': 'philosophy', 'Psychologie': 'psychology', 'Religion': 'religion',
  'Sciences': 'science', 'Art': 'art', 'Beau livre': 'art', 'Cuisine': 'cooking', 'Pratique': 'crafts', 'Voyage': 'travel', 'Développement personnel': 'self help', 'Documentaire': 'nature'};
const LANG341 = {fr: ['fr', 'fre'], en: ['en', 'eng'], es: ['es', 'spa'], ko: ['ko', 'kor'], de: ['de', 'ger']};
const lang341 = () => LANG341[(localStorage.getItem('scanly_language') || 'fr')] || LANG341.fr;

/* ---------- mémoire (7 jours) et livres masqués ---------- */
function mem341() {
  if (SUG341.mem) return SUG341.mem;
  let m = {}; try { m = JSON.parse(localStorage.getItem(SUGK341) || '{}') || {}; } catch (e) {}
  const now = Date.now(); for (const k of Object.keys(m)) if (!m[k] || now - m[k].t > SUGTTL341) delete m[k];
  return (SUG341.mem = m);
}
function memSave341() {
  const m = SUG341.mem || {}; let K = Object.keys(m);
  if (K.length > 60) K.sort((a, b) => m[a].t - m[b].t).slice(0, K.length - 60).forEach(k => delete m[k]);
  try { localStorage.setItem(SUGK341, JSON.stringify(m)); } catch (e) { try { localStorage.removeItem(SUGK341); } catch (er) {} }
}
function hidden341() { try { const h = JSON.parse(localStorage.getItem(SUGH341) || '[]'); return new Set(Array.isArray(h) ? h : []); } catch (e) { return new Set(); } }
function hide341(id) { const h = hidden341(); h.add(id); try { localStorage.setItem(SUGH341, JSON.stringify([...h].slice(-800))); } catch (e) {} }

/* ---------- recherche (Google Books, sinon Open Library) ---------- */
function gbItem341(it) {
  const v = it.volumeInfo || {}, ids = v.industryIdentifiers || [], im = v.imageLinks || {};
  const c = (im.thumbnail || im.smallThumbnail || '').replace('http://', 'https://').replace('&edge=curl', '');
  return {id: 'gb:' + it.id, t: v.title || '', st: v.subtitle || '', a: (v.authors || []).join(', '), y: v.publishedDate ? parseInt(v.publishedDate) || '' : '',
    p: v.publisher || '', n: v.pageCount || '', i: ((ids.find(x => x.type === 'ISBN_13') || ids[0]) || {}).identifier || '', c,
    d: String(v.description || '').replace(/<[^>]+>/g, ' ').slice(0, 900), u: /^https:\/\//.test(v.infoLink || '') ? v.infoLink : String(v.infoLink || '').replace(/^http:/, 'https:'),
    m: v.maturityRating || '', cat: (v.categories || [])[0] || ''};
}
async function gb341(q, max = 20) {
  if (typeof GB69 !== 'undefined' && GB69.down) return ol341(q);
  const L = lang341(), key = typeof gbKey69 === 'function' ? gbKey69() : null;
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=${max}&printType=books&langRestrict=${L[0]}&orderBy=relevance`;
  try { const d = await SCANLY_SOURCES.request(url, 'json', {extra: key ? '&key=' + encodeURIComponent(key.k) : ''}); return (d.items || []).map(gbItem341); }
  catch (e) { const m = String(e.message || '');
    if (/HTTP (429|40[03])/.test(m) && typeof GB69 !== 'undefined') { GB69.down = true; GB69.why = GB69.why || (/429/.test(m) ? 'quota dépassé (HTTP 429)' : 'clé refusée'); }
    return ol341(q); }
}
async function ol341(q) {
  const L = lang341(), m = /^(inauthor|subject|intitle):"?([^"]+)"?\s*(.*)$/.exec(q);
  const p = !m ? 'q=' + encodeURIComponent(q) : m[1] === 'inauthor' ? 'author=' + encodeURIComponent(m[2]) : m[1] === 'subject' ? 'subject=' + encodeURIComponent(m[2]) : 'title=' + encodeURIComponent(m[2]) + (m[3] ? '&q=' + encodeURIComponent(m[3]) : '');
  try {
    const d = await SCANLY_SOURCES.request(`https://openlibrary.org/search.json?${p}&language=${L[1]}&limit=20&fields=key,title,subtitle,author_name,first_publish_year,publisher,isbn,cover_i,number_of_pages_median`, 'json');
    return (d.docs || []).map(o => ({id: 'ol:' + o.key, t: o.title || '', st: o.subtitle || '', a: (o.author_name || []).join(', '), y: o.first_publish_year || '', p: (o.publisher || [])[0] || '',
      n: o.number_of_pages_median || '', i: (o.isbn || []).find(x => x.length === 13) || '', c: o.cover_i ? `https://covers.openlibrary.org/b/id/${o.cover_i}-M.jpg` : '', d: '',
      u: 'https://openlibrary.org' + o.key, m: '', cat: ''}));
  } catch (e) { SUG341.offline = true; return []; }
}

/* ---------- ce que l'on possède déjà ---------- */
function owned341() {
  const T = new Set(), I = new Set(), S = [];
  for (const b of books) { if (b.title) { T.add(norm(b.title)); if (b.series && b.volume) T.add(norm(b.series + ' ' + b.volume)); }
    const i = String(b.isbn || '').replace(/[^0-9X]/gi, ''); if (i) I.add(i.length === 10 && SCANLY_SOURCES.isbn13 ? SCANLY_SOURCES.isbn13(i) : i);
    if (b.series && !b.wish) { const s = norm(b.series); if (s.length >= 4 && !S.includes(s)) S.push(s); } }
  return {T, I, S};
}
function skip341(it, own, hid, inSeries) {
  if (!it || !it.t || hid.has(it.id) || it.m === 'MATURE') return true;
  const t = norm(it.t), ts = norm(it.t + ' ' + (it.st || ''));
  if (own.T.has(t) || own.T.has(ts) || (it.i && own.I.has(it.i))) return true;
  if (!inSeries && own.S.some(s => t.includes(s) || ts.includes(s))) return true;   // tomes de vos séries : seulement dans la ligne « Séries »
  return false;
}

/* ---------- les lignes ---------- */
const w341 = b => 1 + ((b.status === 'Lu' || b.readAt) ? 1 : 0) + ((+b.rating || 0) >= 4 ? 1 : 0);
function plan341() {
  const lib = books.filter(b => !b.wish && !b.lib338 && b.title), rows = [];
  if (!lib.length) return rows;
  /* séries : tome manquant (trou) ou tome suivant */
  let S = []; try { S = seriesGroups(); } catch (e) {}
  const ser = S.filter(s => s.own && s.own.size).map(s => {
    const gap = s.miss.find(v => v < Math.max(...s.own)), total = s.meta && s.meta.total, top = Math.max(...s.own);
    const v = gap || (!total || top < total ? top + 1 : 0); if (!v) return null;
    const last = Math.max(...s.items.map(b => b.readAt || b.updatedAt || b.addedAt || 0));
    return {s, v, sure: !!gap || (total && v <= total), last};
  }).filter(Boolean).sort((a, b) => b.last - a.last).slice(0, 12);
  if (ser.length) rows.push({k: 'ser', label: 'La suite de vos séries', sub: ser.length + ' série' + (ser.length > 1 ? 's' : ''), ser});
  /* genres (ou types) */
  const G = new Map();
  for (const b of lib) { const g = (b.genre || '').trim() || (b.type && b.type !== 'Autre' ? b.type : ''); if (!g) continue;
    if (!G.has(g)) G.set(g, {g, w: 0, n: 0, au: new Map()}); const x = G.get(g); x.w += w341(b); x.n++;
    const a = String(b.author || '').split(',')[0].trim(); if (a && a.length > 2 && !/^(collectif|anonyme|inconnu)/i.test(a)) { const o = x.au.get(a) || {w: 0, b}; o.w += w341(b); if (w341(b) > w341(o.b)) o.b = b; x.au.set(a, o); } }
  const min = lib.length >= 15 ? 2 : 1;
  [...G.values()].filter(x => x.n >= min).sort((a, b) => b.w - a.w || a.g.localeCompare(b.g, 'fr')).slice(0, 8).forEach(x => {
    const au = [...x.au.entries()].sort((a, b) => b[1].w - a[1].w).slice(0, 3).map(([a, o]) => ({a, b: o.b}));
    const qs = au.map(o => 'inauthor:"' + o.a + '"'); if (SUBJ341[x.g]) qs.push('subject:"' + SUBJ341[x.g] + '"');
    if (qs.length) rows.push({k: 'g:' + x.g, label: x.g, sub: x.n + ' livre' + (x.n > 1 ? 's' : '') + ' chez vous', g: x.g, au, qs});
  });
  return rows;
}
async function fill341(row) {
  const m = mem341(), L = lang341()[0];
  if (row.k === 'ser') {
    const key = 'ser|' + L + '|' + hash69(row.ser.map(o => o.s.key + o.v).join(','));
    if (!m[key]) { const out = [];
      for (const o of row.ser) { const items = await gb341('intitle:"' + o.s.name + '" ' + o.v, 10);
        const it = items.find(x => norm(x.t + ' ' + x.st).includes(norm(o.s.name)) && volMatch(x.t + ' ' + x.st, o.v)) || items.find(x => norm(x.st).includes(norm(o.s.name)) && volMatch(x.t + ' ' + x.st, o.v));
        if (it) out.push({...it, sk: o.s.key, sv: o.v, why: 'Tome ' + o.v + ' de « ' + o.s.name + ' »'});
        else if (o.sure) out.push({id: 'ser:' + o.s.key + ':' + o.v, t: o.s.name + ' – Tome ' + o.v, a: o.s.author || '', sk: o.s.key, sv: o.v, why: 'Tome ' + o.v + ' de « ' + o.s.name + ' »', c: ''}); }
      if (out.length || !SUG341.offline) { m[key] = {t: Date.now(), items: out}; memSave341(); } }
    return (m[key] && m[key].items) || [];
  }
  const key = row.k + '|' + L + '|' + hash69(row.qs.join('|'));
  if (!m[key]) { const per = [];
    for (let j = 0; j < row.qs.length; j++) { const items = await gb341(row.qs[j], 20), o = row.au[j];
      per.push(items.map(it => ({...it, why: o ? 'Vous avez « ' + o.b.title + ' » de ' + o.a : 'Apprécié en ' + row.label}))); }
    /* une ligne variée : auteurs à tour de rôle (4 max chacun), puis le genre */
    const out = [], auN = row.au.length;
    for (let r = 0; r < 4; r++) for (let j = 0; j < auN; j++) { const it = per[j] && per[j][r]; if (it) out.push(it); }
    for (let j = 0; j < auN; j++) for (const it of (per[j] || []).slice(4)) out.push(it);
    if (per[auN]) out.splice(Math.min(out.length, 8), 0, ...per[auN]);
    const seen = new Set(), uniq = out.filter(it => { const n = norm(it.t); if (seen.has(n)) return false; seen.add(n); return true; });
    if (uniq.length || !SUG341.offline) { m[key] = {t: Date.now(), items: uniq.slice(0, 40)}; memSave341(); } }
  return (m[key] && m[key].items) || [];
}

/* ---------- affichage ---------- */
function cover341(it) {
  if (it.c) return `<img src="${esc(it.c)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
  const h = parseInt(hash69(it.t || 'x'), 36) % 360;
  return `<span class="gen341" style="background:hsl(${h},35%,32%)"><span data-no-i18n>${esc(it.t)}</span></span>`;
}
function card341(it, rk, i) {
  return `<button type="button" class="cd341" role="listitem" data-r341="${esc(rk)}" data-i341="${i}" aria-label="${esc(it.t + (it.a ? ', ' + it.a : ''))}">
    <span class="cv341">${cover341(it)}</span><b data-no-i18n>${esc(it.t)}</b><small data-no-i18n>${esc(it.a || '')}</small></button>`;
}
function view341(row) {
  const own = owned341(), hid = hidden341(), items = (row.items || []).filter(it => !skip341(it, own, hid, row.k === 'ser'));
  const withC = items.filter(it => it.c), list = (withC.length >= 8 && row.k !== 'ser' ? withC : items).slice(0, 18);
  row.shown = list; return list;
}
function drawRow341(sec, row) {
  const trk = sec.querySelector('.trk341'); if (!trk) return;
  const list = view341(row);
  if (!list.length) { trk.innerHTML = `<p class="hint emp341">${SUG341.offline ? 'Pas de connexion : réessayez plus tard.' : row.k === 'ser' ? 'Vos séries sont complètes, ou leurs tomes suivants ne sont pas encore parus.' : 'Rien de nouveau à proposer pour l’instant.'}</p>`; sec.classList.add('done341'); return; }
  trk.innerHTML = list.map((it, i) => card341(it, row.k, i)).join(''); sec.classList.add('done341'); arrows341(sec);
}
function arrows341(sec) {
  const trk = sec.querySelector('.trk341'), l = sec.querySelector('.ar341.l'), r = sec.querySelector('.ar341.r'); if (!trk || !l || !r) return;
  l.disabled = trk.scrollLeft < 8; r.disabled = trk.scrollLeft + trk.clientWidth >= trk.scrollWidth - 8;
}
async function pump341() {
  if (SUG341.running) return; SUG341.running = true; const gen = SUG341.gen;
  try { while (SUG341.queue.length && gen === SUG341.gen) { const row = SUG341.queue.shift(); if (row.items) continue;
      const sec = document.querySelector(`#v-sug .row341[data-row341="${CSS.escape(row.k)}"]`);
      try { row.items = await fill341(row); } catch (e) { console.warn('SCANIBOOK suggestions', e); row.items = []; }
      if (gen === SUG341.gen && sec && sec.isConnected) drawRow341(sec, row); } }
  finally { SUG341.running = false; if (SUG341.queue.length && gen !== SUG341.gen) pump341(); }
}
function want341(row) { if (!row.items && !SUG341.queue.includes(row)) { SUG341.queue.push(row); pump341(); } }
function renderSug341(force) {
  const v = document.getElementById('v-sug'); if (!v) return;
  if (force) { SUG341.mem = {}; try { localStorage.removeItem(SUGK341); } catch (e) {} SUG341.offline = false; }
  SUG341.gen++; SUG341.queue = []; SUG341.offline = false; if (SUG341.io) { SUG341.io.disconnect(); SUG341.io = null; }
  const rows = SUG341.rows = plan341(), n = books.filter(b => !b.wish && !b.lib338).length;
  if (!rows.length) { v.innerHTML = `<div class="sug341"><div class="hd341"><h2>Suggestions</h2></div><p class="hint emp341">${n ? 'Indiquez le genre (ou le type) de quelques livres dans leur fiche : les suggestions se font par genre.' : 'Ajoutez quelques livres : SCANIBOOK vous proposera ensuite des lectures qui leur ressemblent.'}</p></div>`; return; }
  v.innerHTML = `<div class="sug341"><div class="hd341"><div><h2>Suggestions</h2><p class="hint">D’après vos ${n} livre${n > 1 ? 's' : ''} · faites glisser chaque ligne</p></div>
    <button type="button" class="btn s" id="sugRe341" title="Chercher de nouvelles suggestions">↻ Renouveler</button></div>
    ${rows.map(r => `<section class="row341" data-row341="${esc(r.k)}"><h3><span data-no-i18n>${esc(r.k === 'ser' ? '' : r.label)}</span>${r.k === 'ser' ? 'La suite de vos séries' : ''} <small>${esc(r.sub)}</small></h3>
      <div class="wrap341"><button type="button" class="ar341 l" aria-label="Défiler vers la gauche">‹</button><div class="trk341" role="list">${'<span class="cd341 sk341"><span class="cv341"></span><b></b><small></small></span>'.repeat(6)}</div><button type="button" class="ar341 r" aria-label="Défiler vers la droite">›</button></div></section>`).join('')}
    <p class="hint src341">Suggestions sans IA, d’après Google Books et Open Library. « Pas pour moi » masque un livre pour toujours.</p></div>`;
  const secs = [...v.querySelectorAll('.row341')];
  if ('IntersectionObserver' in window) {
    SUG341.io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const row = rows.find(r => r.k === e.target.dataset.row341); if (row) want341(row); SUG341.io && SUG341.io.unobserve(e.target); }), {rootMargin: '400px 0px'});
    secs.forEach(s => SUG341.io.observe(s));
  } else rows.forEach(want341);
}
/* V3.48 : fiche complète au toucher. La ligne ne garde qu'un aperçu ; à l'ouverture, on complète
   (notice Google Books du volume, puis bases par ISBN sans IA, puis résumé Google Books / Open Library),
   on reconnaît la série et on compte ses tomes parus. Le résultat est gardé avec la suggestion (7 jours). */
const SER348 = /^(.*?)\s*(?:[-–—,:(]\s*|\s)(?:tome|t\.|t|vol\.?|volume|livre|n°|#)\s*(\d{1,3})\b/i;
function serieOf348(it) {
  if (it.se) return {s: it.se, v: it.sv2 || null};
  for (const t of [it.t + (it.st ? ' - ' + it.st : ''), it.st || '']) { const m = SER348.exec(t || ''); if (m && m[1].trim().length >= 3) return {s: m[1].replace(/[\s,:–—-]+$/, '').trim(), v: +m[2]}; }
  return null;
}
function type348(row, it) {
  const c = norm((it.cats || [it.cat]).join(' '));
  if (/\bmanga\b/.test(c)) return 'Manga'; if (/\bcomics?\b|graphic novel|bandes? dessinee/.test(c)) return 'BD';
  if (row && row.g && TYPES.includes(row.g)) return row.g;
  const src = row && row.au && row.au.find(o => o.a && (it.a || '').includes(o.a)); if (src && src.b.type) return src.b.type;
  if (/juvenile|young adult|jeunesse/.test(c)) return 'Jeunesse'; if (/cooking|crafts|self help|health/.test(c)) return 'Pratique';
  if (/fiction|roman|literary|novel/.test(c)) return 'Roman'; if (c) return 'Essai';
  return row && row.k === 'ser' && it.sk ? ((books.find(b => b.series && norm(b.series) === it.sk) || {}).type || '') : '';
}
async function enrich348(row, it) {
  if (it.full348) return it;
  const set = (k, v) => { if (v != null && v !== '' && (it[k] == null || it[k] === '')) it[k] = v; };
  /* 1. la notice complète du volume Google Books (résumé entier, pages, catégories) */
  if (/^gb:/.test(it.id) && !(typeof GB69 !== 'undefined' && GB69.down)) {
    try { const key = typeof gbKey69 === 'function' ? gbKey69() : null;
      const v = (await SCANLY_SOURCES.request('https://www.googleapis.com/books/v1/volumes/' + encodeURIComponent(it.id.slice(3)), 'json', {extra: key ? '?key=' + encodeURIComponent(key.k) : ''})).volumeInfo || {};
      const d = String(v.description || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' ').trim();
      if (d.length > (it.d || '').length) it.d = d.slice(0, 3000);
      set('n', v.pageCount || v.printedPageCount); set('p', v.publisher); set('st', v.subtitle); if (v.publishedDate) it.dt = v.publishedDate;
      if (v.categories && v.categories.length) it.cats = v.categories; if (v.language) it.lg = v.language;
      const ids = v.industryIdentifiers || []; set('i', ((ids.find(x => x.type === 'ISBN_13') || ids[0]) || {}).identifier);
      if (v.seriesInfo && v.seriesInfo.bookDisplayNumber) it.sv2 = +v.seriesInfo.bookDisplayNumber || null;
    } catch (e) {} }
  /* 2. bases de livres par ISBN, sans IA (BnF, Open Library, Google…) */
  const isbn = cleanIsbn(it.i || '');
  if (isbn && SCANLY_SOURCES.validISBN(isbn) && (!it.d || !it.n || !it.p)) {
    try { const r = await isbnLookup(isbn, null, {useAI: false, no322: true});
      if (r) { if ((r.description || '').length > (it.d || '').length) it.d = String(r.description).slice(0, 3000);
        set('n', r.pages); set('p', r.publisher); set('y', r.year); set('a', r.author); if (r.series) { it.se = r.series; it.sv2 = +r.volume || it.sv2 || null; } } } catch (e) {} }
  /* 3. résumé par titre + auteur (Google Books, puis Open Library) */
  if (!it.d || it.d.length < 60) { try { const r = await descFree324({title: it.t, author: it.a, isbn}); if (r && r.text) it.d = r.text.slice(0, 3000); } catch (e) {} }
  if (/^ol:/.test(it.id) && (!it.d || !it.cats)) {
    try { const o = await SCANLY_SOURCES.request('https://openlibrary.org' + it.id.slice(3) + '.json', 'json', {});
      const d = typeof o.description === 'string' ? o.description : o.description && o.description.value; if (!it.d && d) it.d = String(d).slice(0, 3000);
      if (!it.cats && Array.isArray(o.subjects)) it.cats = o.subjects.slice(0, 4); } catch (e) {} }
  /* 4. série : nom, tome, nombre de tomes parus (au moins le plus grand trouvé) */
  const S = serieOf348(it) || (it.sk ? {s: (books.find(b => b.series && norm(b.series) === it.sk) || {}).series || '', v: it.sv} : null);
  if (S && S.s) { it.se = S.s; it.sv2 = S.v || it.sv2 || null;
    const own = books.filter(b => b.series && norm(b.series) === norm(S.s));
    let max = Math.max(0, ...own.map(b => +b.volume || 0), it.sv2 || 0);
    const meta = typeof SMETA !== 'undefined' && SMETA[norm(S.s)]; if (meta && meta.total) { it.tot = meta.total; it.totSure = true; }
    if (!it.totSure) { try { for (const x of await gb341('intitle:"' + S.s + '"', 40)) { if (!norm(x.t + ' ' + x.st).includes(norm(S.s))) continue;
          const m = serieOf348(x); if (m && m.v && m.v < 200) max = Math.max(max, m.v); } } catch (e) {}
      if (max > 1) it.tot = max; }
    it.own = own.filter(b => !b.wish).length; }
  it.ty = type348(row, it);
  if (it.cats && typeof genre324 === 'function') { const g = it.cats.map(genre324).find(g => GENRES.includes(g)); if (g) it.ge = g; }
  if (!it.ge && row && row.g && GENRES.includes(row.g)) it.ge = row.g;
  it.full348 = Date.now(); try { memSave341(); } catch (e) {}
  return it;
}
function body348(it) {
  const date = it.dt && /^\d{4}-\d{2}/.test(it.dt) ? new Date(it.dt + (it.dt.length === 7 ? '-01' : '')).toLocaleDateString('fr-FR', it.dt.length > 7 ? {day: 'numeric', month: 'long', year: 'numeric'} : {month: 'long', year: 'numeric'}) : (it.y || '');
  const L = {fr: 'français', en: 'anglais', es: 'espagnol', de: 'allemand', it: 'italien', ko: 'coréen', ja: 'japonais', nl: 'néerlandais', pt: 'portugais'};
  const ser = it.se ? `<span data-no-i18n>${esc(it.se)}</span>${it.sv2 ? ' · tome ' + it.sv2 : ''}` : '';
  const tomes = it.se && it.tot ? (it.totSure ? it.tot + ' tome' + (it.tot > 1 ? 's' : '') : 'au moins ' + it.tot + ' tome' + (it.tot > 1 ? 's' : '') + ' parus') + (it.own ? ` · vous en avez ${it.own}` : '') : '';
  const rows = [['Auteur', it.a ? `<span data-no-i18n>${esc(it.a)}</span>` : ''], ['Type', esc(it.ty || '')], ['Genre', it.ge ? `<span data-no-i18n>${esc(it.ge)}</span>` : ''],
    ['Série', ser], ['Tomes', tomes], ['Pages', it.n ? esc(it.n) : ''], ['Éditeur', it.p ? `<span data-no-i18n>${esc(it.p)}</span>` : ''], ['Parution', esc(date)],
    ['Langue', esc(L[it.lg] || '')], ['ISBN', it.i ? `<span data-no-i18n>${esc(it.i)}</span>` : '']].filter(r => r[1]);
  return `<dl class="dl348">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    <h4 class="rs348">Résumé</h4>${it.d ? `<p class="ds341" data-no-i18n>${esc(it.d).replace(/\n+/g, '<br>')}</p>` : '<p class="hint">Aucun résumé trouvé dans les bases de livres.</p>'}`;
}
function open341(row, it) {
  if (!row || !it) return;
  openModal(`<div class="dhead"><h3>Suggestion</h3><button class="x" data-close aria-label="Fermer">×</button></div><div class="mbody det341">
    <div class="dc341"><span class="cv341 big341">${cover341(it)}</span><div><h3 data-no-i18n>${esc(it.t)}</h3>${it.st ? `<p data-no-i18n>${esc(it.st)}</p>` : ''}<p data-no-i18n><b>${esc(it.a || '')}</b></p>
    <p class="why341">${esc(it.why || '')}</p></div></div>
    <div id="sugBody348">${it.full348 ? body348(it) : '<p class="hint ld348"><span class="spin"></span> Recherche du résumé et des détails…</p>'}</div>
    <div class="act341"><button type="button" class="btn p" id="sugWish341">♡ Ajouter à mes souhaits</button><button type="button" class="btn s" id="sugHide341">Pas pour moi</button>
    ${it.u ? `<a class="btn s" href="${esc(it.u)}" target="_blank" rel="noopener noreferrer">Voir la notice ↗</a>` : ''}</div></div>`, 'sm');
  if (!it.full348) enrich348(row, it).then(() => { const el = document.getElementById('sugBody348'); if (el) el.innerHTML = body348(it); })
    .catch(e => { console.warn('SCANIBOOK suggestions', e); const el = document.getElementById('sugBody348'); if (el) el.innerHTML = body348(it); });
  $('#sugHide341').onclick = () => { hide341(it.id); closeModal(); redraw341(); toast('Ce livre ne sera plus proposé'); };
  $('#sugWish341').onclick = async () => { const bt = $('#sugWish341'); if (bt.disabled) return; bt.disabled = true;
    try { await wish341(row, it); closeModal(); renderAll(); redraw341(); toast('Ajouté à vos souhaits ♡'); } catch (e) { toast(e.message || String(e)); } finally { if (bt.isConnected) bt.disabled = false; } };
}
async function wish341(row, it) {
  if (it.sk && it.sv) {   // tome d'une série : même chemin que l'onglet Séries (place fantôme dans le meuble)
    const before = new Set(books.map(b => b.id)); await addWish(it.sk, it.sv, true);
    const b = books.find(x => !before.has(x.id)); if (!b) return;
    if (it.c && !b.cover) b.cover = it.c; if (it.i && !b.isbn) b.isbn = it.i; if (it.p && !b.publisher) b.publisher = it.p; if (it.y && !b.year) b.year = it.y;
    if (it.d && !b.description) b.description = it.d; if (it.n && !b.pages) b.pages = it.n; if (it.ge && !b.genre) b.genre = it.ge;
    await saveBook(b); return;
  }
  const b = newBook({title: it.t, subtitle: it.st || '', author: it.a || '', isbn: it.i || '', publisher: it.p || '', year: it.y || null, pages: it.n || null,
    description: it.d || '', cover: it.c || '', wish: true, caseId: null, position: null, sug341: it.id});
  if (it.se) { b.series = it.se; if (it.sv2) b.volume = it.sv2; }
  const g = it.ge || (row.g && GENRES.includes(row.g) ? row.g : ''); if (g) b.genre = g;
  const ty = it.ty || type348(row, it); if (ty && TYPES.includes(ty)) b.type = ty;
  if (typeof wishDuplicates18 === 'function' && wishDuplicates18(b).length && !await ask312('Ce livre est déjà possédé ou souhaité. Ajouter quand même ?')) throw new Error('Rien n’a été ajouté');
  await range351(b); await saveBook(b);   // V3.51 : souhait à sa place dans la série
}
function redraw341() { const v = document.getElementById('v-sug'); if (!v || !v.classList.contains('on')) return;
  for (const row of SUG341.rows) { const sec = v.querySelector(`.row341[data-row341="${CSS.escape(row.k)}"]`); if (sec && row.items) drawRow341(sec, row); } }

/* clics : délégués sur la vue (une seule écoute) */
(function () {
  const v = document.getElementById('v-sug'); if (!v) return;
  v.addEventListener('click', e => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    if (t.closest('#sugRe341')) { renderSug341(true); return; }
    const ar = t.closest('.ar341'); if (ar) { const trk = ar.parentNode.querySelector('.trk341'); if (trk) trk.scrollBy({left: (ar.classList.contains('l') ? -1 : 1) * trk.clientWidth * .85, behavior: 'smooth'}); return; }
    const cd = t.closest('.cd341[data-r341]'); if (cd) { const row = SUG341.rows.find(r => r.k === cd.dataset.r341); open341(row, row && row.shown && row.shown[+cd.dataset.i341]); }
  });
  v.addEventListener('scroll', e => { const trk = e.target; if (trk && trk.classList && trk.classList.contains('trk341')) arrows341(trk.closest('.row341')); }, {capture: true, passive: true});
})();

(function () { const s = document.createElement('style'); s.id = 'css341';
  s.textContent = `#v-sug{padding:14px 18px 120px;overflow-y:auto;-webkit-overflow-scrolling:touch}
.sug341{max-width:1500px;margin:0 auto}.hd341{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:0 0 6px}
.hd341 h2{margin:0;font:600 1.375rem var(--fT);color:var(--gold2)}.hd341 .hint{margin:2px 0 0}
.row341{margin:14px 0 4px}.row341 h3{margin:0 0 6px;font:600 1.0625rem var(--fT)}.row341 h3 small{font-weight:400;font-size:.8125rem;opacity:.7;margin-left:6px}
.wrap341{position:relative}
.trk341{display:flex;gap:12px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x proximity;scroll-padding:0 4px;padding:4px 4px 10px;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:thin}
.cd341{flex:0 0 auto;width:7.5rem;scroll-snap-align:start;display:flex;flex-direction:column;gap:3px;text-align:left;background:none;border:0;padding:0;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;min-height:44px}
.cv341{display:block;width:100%;aspect-ratio:2/3;border-radius:6px;overflow:hidden;background:rgba(127,127,127,.18);box-shadow:0 2px 6px rgba(0,0,0,.35)}
.cv341 img{width:100%;height:100%;object-fit:cover;display:block}
.gen341{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:8px;box-sizing:border-box;color:#f3ead7;font:600 .8125rem/1.25 var(--fT);text-align:center}
.cd341 b{font-size:.8125rem;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cd341 small{font-size:.75rem;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd341:focus-visible .cv341{outline:3px solid var(--gold,#c9a24a);outline-offset:2px}
.sk341 .cv341{background:rgba(127,127,127,.14)}.sk341 b,.sk341 small{display:block;height:.7rem;border-radius:4px;background:rgba(127,127,127,.14)}.sk341 small{width:60%}
.ar341{position:absolute;top:calc(50% - 30px);z-index:2;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--panel,#1d2433);color:inherit;font-size:1.5rem;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)}
.ar341.l{left:-6px}.ar341.r{right:-6px}.ar341:disabled{display:none}
@media (hover:none),(pointer:coarse){.ar341{display:none}.trk341{scrollbar-width:none}.trk341::-webkit-scrollbar{display:none}}
@media (max-width:599px){#v-sug{padding:10px 10px 120px}.cd341{width:6.5rem}.trk341{gap:10px}}
.emp341{padding:10px 4px}.src341{margin:18px 4px 0;font-size:.8125rem}
.det341 .dc341{display:flex;gap:14px;align-items:flex-start}.big341{width:7.5rem;flex:none}.det341 h3{margin:0 0 4px}.det341 p{margin:0 0 4px}
.why341{font-size:.8125rem;color:var(--gold2);margin-top:6px!important}.ds341{margin:12px 0!important;font-size:.875rem;line-height:1.5;max-height:12rem;overflow:auto}
.dl348{display:grid;grid-template-columns:max-content 1fr;gap:4px 12px;margin:12px 0 4px;font-size:.875rem}.dl348 dt{opacity:.7}.dl348 dd{margin:0;font-weight:600}
.rs348{margin:12px 0 4px;font:600 .9375rem var(--fT)}.ld348{margin:14px 0}.det341 .ds341{max-height:16rem}
.act341{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.act341 .btn{min-height:44px;text-decoration:none;display:inline-flex;align-items:center}`;
  document.head.appendChild(s); })();

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  sujet51('find', {k341: true, v: ['3.41', '3.48'], t: 'Suggestions de livres', s: 'Des idées de lecture d’après votre bibliothèque, par genre',
    kw: 'suggestion suggestions idee idees proposer propositions recommandation recommandations decouvrir lire ensuite genre type serie suite tome suivant',
    steps: [
      {x: '« Suggestions » propose des livres qui ressemblent aux vôtres, en lignes qui défilent de côté : faites glisser une ligne du doigt (ou utilisez les flèches ‹ › sur ordinateur).',
        prep: async () => { if (typeof setView === 'function') setView('sug'); await new Promise(r => setTimeout(r, 300)); }, sel: ['#viewSeg [data-v="sug"]', '#tabs29 [data-tab="more"]', '#v-sug']},
      {x: 'La première ligne donne la suite de vos séries (tome manquant ou suivant). Les autres lignes suivent vos genres préférés : d’abord d’autres livres de vos auteurs, puis des livres appréciés dans ce genre.', sel: ['#v-sug .row341', '#v-sug']},
      {x: 'Touchez une couverture : la fiche donne l’auteur, le type, le genre, la série et son nombre de tomes, les pages, l’éditeur, la date de parution et le résumé. Puis « ♡ Ajouter à mes souhaits » (ces informations sont gardées dans le souhait) ou « Pas pour moi » (le livre ne sera plus proposé). « ↻ Renouveler » relance la recherche.', sel: ['#v-sug .cd341', '#v-sug']},
      {x: 'Aucune IA n’est utilisée (gratuit) : les idées viennent de Google Books et d’Open Library et sont gardées une semaine. Sur iPhone : onglet « Plus » › « Suggestions ».'}]});
}
