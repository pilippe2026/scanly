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
   V3.76 : présentation façon liseuse (livre du moment, filtres par genre, « Tout voir », ♡ sur la couverture, fiche
   avec résumé d'abord) et résumés dans la langue de l'application : un résumé étranger n'est jamais montré d'office
   (it.od = texte d'origine) ; on cherche d'abord un résumé dans la bonne langue, sinon l'IA le traduit au toucher
   (it.tr376), sinon un bouton montre le texte d'origine.
   V4.58 : auteur, famille (dessin ou texte) et genre vérifiés, nouvelles lignes : règles dans js/153_v458.js.
   Accès : bouton « Suggestions » du sélecteur de vues (Mac / PC), « Plus › Suggestions » (iPhone).
   ===================================================================== */
'use strict';
const SUG341 = {f: '', hero: 0, mem: null, rows: [], queue: [], running: false, io: null, gen: 0};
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

/* ---------- langue (V3.76) ---------- */
const loin376 = d => { const l = typeof detectLang99 === 'function' ? detectLang99(d) : ''; return !!l && l !== lang341()[0]; };
/* range un résumé : dans it.d s'il est dans la langue de l'application, sinon dans it.od ; le plus long gagne */
function desc376(it, text) {
  const d = String(text || '').trim().slice(0, 3000); if (!d) return it;
  const k = loin376(d) ? 'od' : 'd'; if (d.length > (it[k] || '').length) it[k] = d; return it;
}

/* ---------- recherche (Google Books, sinon Open Library) ---------- */
function gbItem341(it, max = 900) {
  const v = it.volumeInfo || {}, ids = v.industryIdentifiers || [], im = v.imageLinks || {};
  const c = (im.thumbnail || im.smallThumbnail || '').replace('http://', 'https://').replace('&edge=curl', '');
  return desc376({id: 'gb:' + it.id, t: v.title || '', st: v.subtitle || '', a: (v.authors || []).join(', '), y: v.publishedDate ? parseInt(v.publishedDate) || '' : '',
    p: v.publisher || '', n: v.pageCount || '', i: ((ids.find(x => x.type === 'ISBN_13') || ids[0]) || {}).identifier || '', c,
    d: '', lg: v.language || '', dt: v.publishedDate || '', r: v.averageRating || 0, rn: v.ratingsCount || 0, u: /^https:\/\//.test(v.infoLink || '') ? v.infoLink : String(v.infoLink || '').replace(/^http:/, 'https:'),
    m: v.maturityRating || '', cat: (v.categories || []).join(' / ')}, String(v.description || '').replace(/<[^>]+>/g, ' ').slice(0, max));
}
/* « Renouveler » avance d'une page de résultats (3 pages, puis retour au début) : sans cela, la même recherche rendait les mêmes livres */
const page376 = () => { try { return +localStorage.getItem('scanly_sug376_page') || 0; } catch (e) { return 0; } };
async function gb341(q, max = 20, len = 900, deb = 0, ordre = 'relevance') {
  if (typeof GB69 !== 'undefined' && GB69.down) return ol341(q, deb, ordre);
  const L = lang341(), key = typeof gbKey69 === 'function' ? gbKey69() : null;
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=${max}&printType=books&langRestrict=${L[0]}&orderBy=${ordre}${deb ? '&startIndex=' + deb : ''}`;
  try { const d = await SCANLY_SOURCES.request(url, 'json', {extra: key ? '&key=' + encodeURIComponent(key.k) : ''}); return (d.items || []).map(x => gbItem341(x, len)).filter(x => !x.lg || x.lg.slice(0, 2) === L[0]); }   // langRestrict laisse passer d'autres langues
  catch (e) { const m = String(e.message || '');
    if (/HTTP (429|40[03])/.test(m) && typeof GB69 !== 'undefined') { GB69.down = true; GB69.why = GB69.why || (/429/.test(m) ? 'quota dépassé (HTTP 429)' : 'clé refusée'); }
    return ol341(q, deb, ordre); }
}
/* Open Library classe des œuvres, avec leur titre d'origine (souvent anglais) : on demande l'édition dans la langue
   de l'application et on prend SON titre, sa couverture et son ISBN ; sans édition dans cette langue, rien. */
async function ol341(q, deb = 0, ordre = '') {
  const L = lang341(), m = /^(inauthor|subject|intitle):"?([^"]+)"?\s*(.*)$/.exec(q), g = x => '"' + String(x).replace(/["\\]/g, ' ').trim() + '"';
  const p = (!m ? q : m[1] === 'inauthor' ? 'author:' + g(m[2]) : m[1] === 'subject' ? (q.match(/subject:"[^"]+"/g) || ['subject:' + g(m[2])]).join(' ') : 'title:' + g(m[2]) + (m[3] ? ' ' + m[3].replace(/inauthor:/g, 'author:') : '')) + ' language:' + L[1];
  try {
    const d = await SCANLY_SOURCES.request(`https://openlibrary.org/search.json?q=${encodeURIComponent(p)}&lang=${L[0]}&limit=20${ordre === 'newest' ? '&sort=new' : ''}${deb ? '&offset=' + deb : ''}&fields=key,title,author_name,first_publish_year,number_of_pages_median,ratings_average,ratings_count,editions,editions.key,editions.title,editions.subtitle,editions.language,editions.cover_i,editions.isbn,editions.publisher,subject`, 'json');
    return (d.docs || []).map(o => {
      const e = o.editions && o.editions.docs && o.editions.docs[0]; if (!e || !e.title || !(e.language || []).includes(L[1])) return null;
      return {id: 'ol:' + o.key, t: e.title, st: e.subtitle || '', a: (o.author_name || []).join(', '), y: o.first_publish_year || '', p: (e.publisher || [])[0] || '',
        n: o.number_of_pages_median || '', i: (e.isbn || []).find(x => x.length === 13) || '', c: e.cover_i ? `https://covers.openlibrary.org/b/id/${e.cover_i}-M.jpg` : '', d: '',
        lg: L[0], r: o.ratings_average || 0, rn: o.ratings_count || 0, u: 'https://openlibrary.org' + (e.key || o.key), m: '', cat: tr378() === 'adult' ? (o.subject || []).filter(x => EN324.test(norm(x))).slice(0, 10).join(' / ').slice(0, 240) : rayonOL378(o.subject)}; }).filter(Boolean);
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
  if (!it || !it.t || hid.has(it.id) || it.m === 'MATURE' || !garde378(it, inSeries)) return true;
  const t = norm(it.t), ts = norm(it.t + ' ' + (it.st || ''));
  if (own.T.has(t) || own.T.has(ts) || (it.i && own.I.has(it.i))) return true;
  if (!inSeries && own.S.some(s => t.includes(s) || ts.includes(s))) return true;   // tomes de vos séries : seulement dans la ligne « Séries »
  return false;
}

/* ---------- les lignes ---------- */
const w341 = b => 1 + ((b.status === 'Lu' || b.readAt) ? 1 : 0) + (note419(b) >= 4 ? 1 : 0);
function plan341() {
  const lib = sources378(books.filter(b => !b.wish && !b.lib338 && b.title)), rows = [];
  if (!lib.length) return defaut378(rows);
  /* séries : tome manquant (trou) ou tome suivant */
  let S = []; try { S = seriesGroups(); } catch (e) {}
  const ser = S.filter(s => s.own && s.own.size && !s.flou && (tr378() === 'adult' || s.items.some(b => lib.includes(b)))).map(s => {
    const total = s.tot, top = Math.floor(Math.max(...s.own)), pris = v => s.wish.has(v) || s.non.includes(v);   // V4.58 : 9.5 possédé → tome 10 (jamais 10.5) ; un tome déjà souhaité n'est plus proposé
    const gap = s.miss.find(v => v < top && !pris(v));
    const v = gap || ((!total || top < total) && !pris(top + 1) ? top + 1 : 0); if (!v) return null;
    const last = Math.max(...s.items.map(b => b.readAt || b.updatedAt || b.addedAt || 0));
    return {s, v, sure: !!gap || (total && v <= total), last};
  }).filter(Boolean).sort((a, b) => b.last - a.last).slice(0, 12);
  if (ser.length) rows.push({k: 'ser', label: 'La suite de vos séries', sub: 'Le tome manquant ou suivant de chaque série', ser});
  /* genres (ou types) */
  const G = groupes458(lib);
  const min = lib.length >= 15 ? 2 : 1;
  G.filter(x => x.n >= min).sort((a, b) => b.w - a.w || a.g.localeCompare(b.g, 'fr')).slice(0, 8).forEach(x => {
    const au = [...x.au.entries()].sort((a, b) => b[1].w - a[1].w).slice(0, 3).map(([a, o]) => ({a, b: o.b}));
    const qs = au.map(o => 'inauthor:"' + o.a + '"'); const sj = sujets458(x.g, x.kd); if (sj) qs.push(sj);
    if (qs.length) rows.push({k: x.k, label: x.label, kd: x.kd, sub: x.n + ' livre' + (x.n > 1 ? 's' : '') + ' chez vous', g: x.g, au, qs});
  });
  return lignes458(defaut378(rows), lib, G);
}
/* résumé dans la langue de l'application (ou pas encore de résumé) d'abord ; les livres au seul résumé étranger ne servent qu'à compléter une ligne trop courte */
function tri376(L) { const ok = L.filter(it => it.d || !it.od); return ok.length >= 6 ? ok : [...ok, ...L.filter(it => !it.d && it.od)]; }
async function fill341(row) {
  if (row.loc) return row.items || [];
  const m = mem341(), L = lang341()[0];
  if (row.k === 'ser') {
    const key = 'v458|' + cle378() + 'ser|' + L + '|' + hash69(row.ser.map(o => o.s.key + o.v).join(','));
    if (!m[key]) { const R = [], Q = row.ser.map((o, i) => ({o, i}));   // trois séries à la fois
      await Promise.all([0, 1, 2].map(async () => { while (Q.length) { const {o, i} = Q.shift(); R[i] = await suite458(o); } }));
      const out = R.filter(Boolean);
      if (out.length || !SUG341.offline) { m[key] = {t: Date.now(), items: out}; memSave341(); } }
    return (m[key] && m[key].items) || [];
  }
  if (!row.qs) { const key = 'v458|' + cle378() + page376() + '|' + row.k + '|' + L + '|' + hash69(JSON.stringify([row.kd, (row.au || []).map(o => o.a), (row.src || []).map(o => o.q)]));
    if (!m[key]) { const out = (await remplir458(row)).filter(it => garde378(it) && ok458(row, it)); if (out.length || !SUG341.offline) { m[key] = {t: Date.now(), items: tri376(out).slice(0, 40)}; memSave341(); } }
    return (m[key] && m[key].items) || []; }
  const pg = page376(), key = 'v458|' + cle378() + pg + '|' + row.k + '|' + L + '|' + hash69(row.qs.join('|'));
  if (!m[key]) { const per = [];
    for (let j = 0; j < row.qs.length; j++) { let items = await gb341(row.qs[j], tr378() === 'adult' ? 20 : 40, 900, pg * 20); const o = row.au[j]; if (pg && !items.length) items = await gb341(row.qs[j], tr378() === 'adult' ? 20 : 40);
      per.push(debuts458(items.filter(it => garde378(it) && (!o || auteur458(it.a, o.a) !== false)).map(it => ({...it, au458: !!o, why: o ? why458(o.b, o.a) : row.def378 ? 'Choisi pour votre âge' : 'Apprécié en ' + row.label})).filter(it => ok458(row, it)))); }
    /* une ligne variée : auteurs à tour de rôle (4 max chacun), puis le genre */
    const out = [], auN = row.au.length;
    for (let r = 0; r < 4; r++) for (let j = 0; j < auN; j++) { const it = per[j] && per[j][r]; if (it) out.push(it); }
    for (let j = 0; j < auN; j++) for (const it of (per[j] || []).slice(4)) out.push(it);
    if (per[auN]) out.splice(Math.min(out.length, 8), 0, ...per[auN]);
    const seen = new Set(), uniq = out.filter(it => { const n = norm(it.t); if (seen.has(n)) return false; seen.add(n); return true; });
    if (uniq.length || !SUG341.offline) { m[key] = {t: Date.now(), items: tri376(uniq).slice(0, 40)}; memSave341(); } }
  return (m[key] && m[key].items) || [];
}

/* ---------- affichage ---------- */
function cover341(it) {
  if (it.c) return `<img src="${esc(it.c)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-oe="ph" data-ph="${esc(cover341({t: it.t}))}">`;
  const h = parseInt(hash69(it.t || 'x'), 36) % 360;
  return `<span class="gen341" style="background:hsl(${h},35%,32%)"><span data-no-i18n>${esc(it.t)}</span></span>`;
}
const etoiles376 = it => it.r >= 1 && it.rn > 0 ? `<span class="et376" title="Google Books / Open Library"><i aria-hidden="true">★</i> ${(Math.round(it.r * 10) / 10).toLocaleString('fr-FR')}<small>(${it.rn})</small></span>` : '';
function card341(it, rk, i) {
  const bk = it.bk && books.find(b => b.id === it.bk), nt = it.nt ? `<em class="nt458">${esc(it.nt)}</em>` : '';
  return `<div class="cd341" role="listitem" data-r341="${esc(rk)}" data-i341="${i}"><button type="button" class="op376" aria-label="${esc(it.t + (it.a ? ', ' + it.a : ''))}">
    <span class="cv341">${bk ? coverHTML(bk) : cover341(it)}${it.sv && !(bk && !hasImg360(bk, 'cover')) ? `<span class="tm376">${esc('T' + it.sv)}</span>` : ''}</span><b data-no-i18n>${esc(it.t)}</b><small data-no-i18n>${esc(it.a || '')}</small>${nt}${etoiles376(it)}</button>
    ${bk ? '' : '<button type="button" class="sv376" data-sv376 title="Ajouter à mes souhaits" aria-label="Ajouter à mes souhaits"><i>♡</i></button>'}</div>`;
}
function view341(row) {
  if (row.loc) return (row.shown = row.items.filter(it => { const b = books.find(x => x.id === it.bk); return b && !b.wish && st327(b) === 'À lire'; }).slice(0, SUG341.f === row.k ? 40 : 18));
  const own = owned341(), hid = hidden341(), S = row.k === 'ser', ail = new Set(S ? [] : SUG341.rows.flatMap(r => r.shown && rang458(r) < rang458(row) ? r.shown.map(it => norm(it.t)) : []));   // V4.58 : un livre n'est montré que dans une ligne
  const items = (row.items || []).filter(it => !skip341(it, own, hid, S || row.k === 'new') && ok458(row, it) && !ail.has(norm(it.t)) && !(S && books.some(b => b.series && cycle481(b).k === it.sk && +b.volume === it.sv)));
  const withC = items.filter(it => it.c), list = (withC.length >= 8 && row.k !== 'ser' ? withC : items).slice(0, SUG341.f === row.k ? 40 : 18);
  row.shown = list; return list;
}
function drawRow341(sec, row) {
  const trk = sec.querySelector('.trk341'); if (!trk) return;
  const list = view341(row);
  if (row.k !== 'ser') { const nul = !list.length && !SUG341.offline; sec.hidden = nul; const c = document.querySelector(`#v-sug .fl376 [data-f376="${row.k}"]`); if (c) c.hidden = nul; }   // V4.58 : une ligne sans livre ne s'affiche pas
  if (!list.length) { trk.innerHTML = `<p class="hint emp341">${SUG341.offline ? 'Pas de connexion : réessayez plus tard.' : row.k === 'ser' ? 'Vos séries sont complètes, ou leurs tomes suivants ne sont pas encore parus.' : row.k === 'new' ? 'Aucune parution récente trouvée pour vos auteurs.' : 'Rien de nouveau à proposer pour l’instant.'}</p>`; sec.classList.add('done341'); arrows341(sec); return; }
  source379(list); trk.innerHTML = list.map((it, i) => card341(it, row.k, i)).join(''); sec.classList.add('done341'); arrows341(sec); hero376();
}
function arrows341(sec) {
  const trk = sec.querySelector('.trk341'), l = sec.querySelector('.ar341.l'), r = sec.querySelector('.ar341.r'); if (!trk || !l || !r) return;
  l.disabled = trk.scrollLeft < 8; r.disabled = trk.scrollLeft + trk.clientWidth >= trk.scrollWidth - 8;
}
async function pump341() {
  if (SUG341.running) return; SUG341.running = true; const gen = SUG341.gen;
  try { while (SUG341.queue.length && gen === SUG341.gen) { const row = SUG341.queue.shift(); if (row.items) continue;
      const sec = document.querySelector(`#v-sug .row341[data-row341="${CSS.escape(row.k)}"]`);
      try { row.items = await fill341(row); } catch (e) { console.warn('LibraID suggestions', e); row.items = []; }
      if (gen === SUG341.gen && sec && sec.isConnected) { drawRow341(sec, row);
        for (const r of SUG341.rows) if (r.items && rang458(r) > rang458(row) && r.shown.some(it => row.shown.some(x => norm(x.t) === norm(it.t)))) drawRow341(document.querySelector(`#v-sug .row341[data-row341="${CSS.escape(r.k)}"]`), r); } } }
  finally { SUG341.running = false; if (SUG341.queue.length && gen !== SUG341.gen) pump341(); }
}
function want341(row) { if (!row.items && !SUG341.queue.includes(row)) { SUG341.queue.push(row); pump341(); } }
function renderSug341(force) {
  const v = document.getElementById('v-sug'); if (!v) return;
  if (force) { SUG341.mem = {}; try { localStorage.removeItem(SUGK341); } catch (e) {} SUG341.offline = false; try { localStorage.setItem('scanly_sug376_page', (page376() + 1) % 3); } catch (e) {} }
  SUG341.f = ''; SUG341.hero = 0; SUG341.gen++; SUG341.queue = []; SUG341.offline = false; if (SUG341.io) { SUG341.io.disconnect(); SUG341.io = null; }
  if (typeof noc340 === 'function' && noc340()) {   // V3.77 : rien n'est cherché en ligne avant l'accord d'un parent
    SUG341.rows = []; v.innerHTML = '<div class="sug341"><div class="hd341"><h2>Suggestions</h2></div><p class="hint emp341" id="noc377">Les suggestions se cherchent en ligne : il faut d’abord l’accord d’un parent (Plus › Ma famille).</p></div>'; return; }
  const rows = SUG341.rows = plan341(), n = sources378(books.filter(b => !b.wish && !b.lib338)).length;
  if (!rows.length && !books.length) { v.innerHTML = debut425('sug'); return; }
  if (!rows.length) { v.innerHTML = `<div class="sug341"><div class="hd341"><h2>Suggestions</h2></div><p class="hint emp341">${n ? 'Indiquez le genre (ou le type) de quelques livres dans leur fiche : les suggestions se font par genre.' : 'Ajoutez quelques livres : LibraID vous proposera ensuite des lectures qui leur ressemblent.'}</p></div>`; return; }
  const aut = r => (r.au || []).map(o => o.a).join(', ');
  v.innerHTML = `<div class="sug341"><div class="hd341"><div><h2>Suggestions</h2><p class="hint">${n ? `D’après vos ${n} livre${n > 1 ? 's' : ''}` : 'Des idées pour votre âge'}</p></div>
    <button type="button" class="btn s" id="sugRe341" title="Chercher de nouvelles suggestions">↻ Renouveler</button></div>
    <div class="fl376" role="group" aria-label="Choisir un genre"><button type="button" data-f376="" aria-pressed="true">Pour vous</button>${rows.map(r => `<button type="button" data-f376="${esc(r.k)}" aria-pressed="false"${r.k === 'ser' || r.fix ? '' : ' data-no-i18n'}>${r.k === 'ser' ? 'Vos séries' : esc(r.court || r.label)}</button>`).join('')}</div>
    <div id="goo379"></div><div id="hero376" class="attente376"></div>
    ${rows.map(r => `<section class="row341" data-row341="${esc(r.k)}"><div class="tt376"><div><h3>${r.k === 'ser' || r.fix ? esc(r.label) : `<span data-no-i18n>${esc(r.label)}</span>`}</h3><p>${r.k === 'ser' ? esc(r.sub) : aut(r) ? `<span>Parce que vous lisez</span> <span data-no-i18n>${esc(aut(r))}</span>` : esc(r.sub)}</p></div>
      <button type="button" class="vt376" data-f376="${esc(r.k)}" aria-label="${esc('Tout voir : ' + r.label)}"><span>Tout voir</span> ›</button></div>
      <div class="wrap341"><button type="button" class="ar341 l" disabled aria-label="Défiler vers la gauche">‹</button><div class="trk341" role="list">${'<span class="cd341 sk341"><span class="cv341"></span><b></b><small></small></span>'.repeat(6)}</div><button type="button" class="ar341 r" disabled aria-label="Défiler vers la droite">›</button></div></section>`).join('')}
    <p class="hint src341">${src379() ? 'Suggestions sans IA, d’après Open Library.' : 'Suggestions sans IA, d’après Google Books et Open Library.'} « Pas pour moi » masque un livre pour toujours.</p></div>`;
  const secs = [...v.querySelectorAll('.row341')];
  if ('IntersectionObserver' in window) {
    SUG341.io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const row = rows.find(r => r.k === e.target.dataset.row341); if (row) want341(row); SUG341.io && SUG341.io.unobserve(e.target); }), {rootMargin: '400px 0px'});
    secs.forEach(s => SUG341.io.observe(s));
  } else rows.forEach(want341);
  rows.filter(r => r.loc).forEach(r => drawRow341(secs.find(x => x.dataset.row341 === r.k), r));
}
/* ---------- V3.76 : livre du moment, filtre, ajout d'un geste ---------- */
/* candidats : les lignes déjà trouvées, à tour de rôle ; seulement des livres avec couverture et sans résumé étranger */
function pool376() {
  const L = SUG341.rows.filter(r => r.k !== 'ser' && !r.loc && r.shown).map(r => r.shown.filter(it => it.c && (it.d || !it.od)).slice(0, 6).map(it => ({row: r, it}))), out = [];
  for (let i = 0; i < 6; i++) for (const l of L) if (l[i]) out.push(l[i]);
  return out;
}
function hero376(next) {
  const el = document.getElementById('hero376'); if (!el) return;
  const P = pool376(); if (!P.length) { el.className = SUG341.rows.some(r => r.k !== 'ser' && !r.loc && !r.items) ? 'attente376' : ''; el.innerHTML = ''; SUG341.top = null; return; }
  const cur = SUG341.top ? P.findIndex(o => o.it.id === SUG341.top.it.id) : -1;
  if (cur >= 0 && !next) return;   // déjà affiché : les autres lignes qui arrivent ne le changent pas
  const o = SUG341.top = P[cur >= 0 ? (cur + 1) % P.length : Math.floor(Date.now() / 864e5) % Math.min(P.length, 6)], it = o.it;
  const draw = () => { el.className = 'on376'; el.innerHTML = `${it.c ? `<img class="fd376" src="${esc(it.c)}" alt="" aria-hidden="true" referrerpolicy="no-referrer">` : ''}
    <button type="button" class="cv341" data-h376="op" aria-label="${esc(it.t)}">${cover341(it)}</button>
    <div class="tx376"><span class="ey376">Notre idée pour vous</span><h3 data-no-i18n>${esc(it.t)}</h3><p class="au376"><span data-no-i18n>${esc(it.a || '')}</span> ${etoiles376(it)}</p>
    ${it.d ? `<p class="ac376" data-no-i18n>${esc(it.d)}</p>` : `<p class="ac376">${esc(it.why || '')}</p>`}
    <div class="bt376"><button type="button" class="or376" data-h376="op">Découvrir</button><button type="button" class="cl376" data-h376="sv"><i>♡</i> <span>Souhait</span></button>${P.length > 1 ? '<button type="button" class="cl376" data-h376="nx">Autre idée ›</button>' : ''}</div></div>
    ${P.length > 3 ? `<div class="pl376">${[1, 2, 3].map(k => P[(P.indexOf(o) + k) % P.length]).map(x => `<button type="button" class="cv341" data-h376="go" data-id376="${esc(x.it.id)}" aria-label="${esc(x.it.t)}">${cover341(x.it)}</button>`).join('')}</div>` : ''}`; };
  draw();
  if (!it.d && !it.full348) complete348(o.row, it).then(() => { memSave341(); if (it.d && SUG341.top === o && el.isConnected) draw(); }).catch(() => {});
}
function filtre376(k) {
  const v = document.getElementById('v-sug'), row = SUG341.rows.find(r => r.k === k), old = SUG341.rows.find(r => r.k === SUG341.f); if (!v || (k && !row)) return;
  SUG341.f = k; v.querySelector('.sug341').classList.toggle('un376', !!k);
  v.querySelectorAll('.fl376 [data-f376]').forEach(b => { const on = b.dataset.f376 === k; b.setAttribute('aria-pressed', String(on)); if (on) b.parentNode.scrollTo({left: b.offsetLeft - 60, behavior: 'smooth'}); });
  for (const r of SUG341.rows) { const sec = v.querySelector(`.row341[data-row341="${CSS.escape(r.k)}"]`); if (!sec) continue; sec.classList.toggle('seul376', r.k === k); if (r.items && (r === row || r === old)) drawRow341(sec, r); }
  if (row) want341(row); v.scrollTop = 0;
}
/* ♡ sans ouvrir la fiche : on complète d'abord la notice (8 s au plus) pour que le souhait soit rempli */
async function vite376(row, it, bt) {
  if (bt.disabled) return; bt.disabled = true; bt.classList.add('va376');
  try { if (!it.full348) await Promise.race([complete348(row, it).catch(() => {}), new Promise(r => setTimeout(r, 8000))]);
    await wish341(row, it); renderAll(); redraw341(); hero376(); toast('Ajouté à vos souhaits. Bonne lecture à venir.'); }
  catch (e) { toast(e.message || String(e)); } finally { if (bt.isConnected) { bt.disabled = false; bt.classList.remove('va376'); } }
}
function cache376(it) {
  hide341(it.id); compte458(it, 1); closeModal(); redraw341(); hero376(); const v = document.getElementById('v-sug'); if (!v) return;
  const old = document.getElementById('an376'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'an376'; el.setAttribute('role', 'status'); el.innerHTML = '<span>Ce livre ne sera plus proposé</span><button type="button">Annuler</button>';
  el.querySelector('button').onclick = () => { const h = hidden341(); h.delete(it.id); compte458(it, -1); try { localStorage.setItem(SUGH341, JSON.stringify([...h])); } catch (e) {} el.remove(); redraw341(); };
  v.appendChild(el); setTimeout(() => el.remove(), 7000);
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
  const k = kind458(it), kr = it.kd458 || (row && row.kd) || (it.sk ? major458(books.filter(b => !b.wish && b.series && cycle481(b).k === it.sk)) : '');   // V4.58 : comics et mangas ne deviennent plus « BD »
  if (dessin458(k)) return k !== 'dessin' ? k : dessin458(kr) ? kr : 'BD'; if (dessin458(kr) && k !== 'texte') return kr;
  if (row && row.g && TYPES.includes(row.g)) return row.g;
  const src = row && row.au && row.au.find(o => o.a && (it.a || '').includes(o.a)); if (src && src.b.type) return src.b.type;
  if (/juvenile|young adult|jeunesse/.test(c)) return 'Jeunesse'; if (/cooking|crafts|self help|health/.test(c)) return 'Pratique';
  if (/fiction|roman|literary|novel/.test(c)) return 'Roman'; if (c) return 'Essai';
  return row && row.k === 'ser' && it.sk ? ((books.find(b => b.series && cycle481(b).k === it.sk) || {}).type || '') : '';
}
const aTraduire376 = it => !it.d && !!it.od && IA.ready() && !(it.trF376 > Date.now() - 600000);
async function enrich348(row, it) {
  if (!it.full348) await complete348(row, it);
  if (aTraduire376(it)) { const L = lang341()[0];
    try { const r = await gemini([{text: `Translate the book summary below into ${LANGN99[L]}. Keep it faithful and complete: same meaning, same length, no additions, no comments. Keep book titles, character names, place names and author names as they are. JSON {"text":"..."}.\n\nSummary:\n${it.od}`}], {task: 'traduction', json: true, think: 'off', timeout: 45000});
      const t = String(r && r.text || '').trim(); if (!t) throw new Error('vide'); it.d = t; it.tr376 = true; }
    catch (e) { console.warn('LibraID suggestions, traduction', e); it.trF376 = Date.now(); } }
  try { memSave341(); } catch (e) {}
  return it;
}
async function complete348(row, it) {
  if (it.full348) return it;
  const set = (k, v) => { if (v != null && v !== '' && (it[k] == null || it[k] === '')) it[k] = v; };
  /* 1. la notice complète du volume Google Books (résumé entier, pages, catégories) */
  if (/^gb:/.test(it.id) && !(typeof GB69 !== 'undefined' && GB69.down)) {
    try { const key = typeof gbKey69 === 'function' ? gbKey69() : null;
      const v = (await SCANLY_SOURCES.request('https://www.googleapis.com/books/v1/volumes/' + encodeURIComponent(it.id.slice(3)), 'json', {extra: key ? '?key=' + encodeURIComponent(key.k) : ''})).volumeInfo || {};
      const d = String(v.description || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' ').trim();
      desc376(it, d); if (v.averageRating) { it.r = v.averageRating; it.rn = v.ratingsCount || 0; }
      set('n', v.pageCount || v.printedPageCount); set('p', v.publisher); set('st', v.subtitle); if (v.publishedDate) it.dt = v.publishedDate;
      if (v.categories && v.categories.length) it.cats = v.categories; if (v.language) it.lg = v.language;
      const ids = v.industryIdentifiers || []; set('i', ((ids.find(x => x.type === 'ISBN_13') || ids[0]) || {}).identifier);
      if (v.seriesInfo && v.seriesInfo.bookDisplayNumber) it.sv2 = +v.seriesInfo.bookDisplayNumber || null;
    } catch (e) {} }
  /* 2. bases de livres par ISBN, sans IA (BnF, Open Library, Google…) */
  const isbn = cleanIsbn(it.i || '');
  if (isbn && SCANLY_SOURCES.validISBN(isbn) && (!it.d || !it.n || !it.p)) {
    try { const r = await isbnLookup(isbn, null, {useAI: false, no322: true});
      if (r) { desc376(it, r.description);
        set('n', r.pages); set('p', r.publisher); set('y', r.year); set('a', r.author); if (r.series) { it.se = r.series; it.sv2 = +r.volume || it.sv2 || null; } } } catch (e) {} }
  /* 3. résumé par titre + auteur (Google Books, puis Open Library) */
  if (!it.d || it.d.length < 60) { try { const r = await descFree324({title: it.t, author: it.a, isbn}); if (r) desc376(it, r.text); } catch (e) {} }
  if (!it.d && it.od) { try { for (const x of await gb341('intitle:"' + it.t + '"' + (it.a ? ' inauthor:"' + it.a.split(',')[0] + '"' : ''), 20, 3000)) if (x.d && x.d.length > 60 && same324({title: it.t, author: it.a}, x.t, x.a.split(', '))) desc376(it, x.d); } catch (e) {} }   // une autre édition a peut-être un résumé dans la langue
  if (/^ol:/.test(it.id) && (!it.d || !it.cats)) {
    try { const o = await SCANLY_SOURCES.request('https://openlibrary.org' + it.id.slice(3) + '.json', 'json', {});
      const d = typeof o.description === 'string' ? o.description : o.description && o.description.value; desc376(it, d);
      if (!it.cats && Array.isArray(o.subjects)) it.cats = o.subjects.slice(0, 4); } catch (e) {} }
  /* 4. série : nom, tome, nombre de tomes parus (au moins le plus grand trouvé) */
  const S = serieOf348(it) || (it.sk ? {s: (books.find(b => b.series && cycle481(b).k === it.sk) || {}).series || '', v: it.sv} : null);
  if (S && S.s) { it.se = S.s; it.sv2 = S.v || it.sv2 || null;
    const own = books.filter(b => b.series && (it.sk ? cycle481(b).k === it.sk : norm(b.series) === norm(S.s)));
    let max = Math.max(0, ...own.map(b => +b.volume || 0), it.sv2 || 0);
    const meta = typeof SMETA !== 'undefined' && SMETA[it.sk || norm(S.s)]; if (meta && meta.total) { it.tot = meta.total; it.totSure = true; }
    if (!it.totSure) { try { for (const x of await gb341('intitle:"' + S.s + '"', 40)) { if (!norm(x.t + ' ' + x.st).includes(norm(S.s))) continue;
          const m = serieOf348(x); if (m && m.v && m.v < 200) max = Math.max(max, m.v); } } catch (e) {}
      if (max > 1) it.tot = max; }
    it.own = own.filter(b => !b.wish).length; }
  it.ty = type348(row, it);
  if (it.cats && typeof genre324 === 'function') { const g = it.cats.map(genre324).find(g => GENRES.includes(g)); if (g) it.ge = g; }
  if (!it.ge && row && row.g && GENRES.includes(row.g)) it.ge = row.g;
  it.full348 = Date.now();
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
  const lu = it.n > 20 && !/^(BD|Manga|Comics|Bande dessinée|Beau livre|Pratique)$/.test(it.ty || '') ? Math.max(1, Math.round(it.n * 1.3 / 60)) : 0;
  const st = [[it.n, 'pages'], [lu ? '≈ ' + lu + ' h' : '', 'de lecture'], [it.dt ? String(it.dt).slice(0, 4) : it.y, 'parution'], [it.se && it.tot > 1 ? (it.totSure ? '' : '≥ ') + it.tot : '', 'tomes']].filter(x => x[0]);
  const lge = L[it.lg] || '', od = !it.d && it.od, odl = od && lang341()[0] === 'fr' && typeof detectLang99 === 'function' ? L[detectLang99(it.od)] : '';
  return `${st.length ? `<ul class="st376">${st.map(([a, b]) => `<li><b data-no-i18n>${esc(a)}</b><span>${b}</span></li>`).join('')}</ul>` : ''}
    <h4 class="rs348">Résumé</h4>${it.d ? `<p class="ds341${it.d.length > 420 ? ' court376' : ''}" data-no-i18n>${esc(it.d).replace(/\n+/g, '<br>')}</p>${it.d.length > 420 ? '<button type="button" class="ls376" data-ls376>Lire la suite</button>' : ''}${it.tr376 ? '<p class="hint tr376">Traduit par IA</p>' : ''}`
      : od ? `<p class="hint">${esc(odl ? 'Résumé trouvé seulement en ' + odl + '.' : 'Résumé trouvé seulement dans une autre langue.')}</p><button type="button" class="ls376" data-od376>Voir le texte d’origine</button><p class="ds341" data-no-i18n hidden>${esc(it.od)}</p>`
      : '<p class="hint">Aucun résumé trouvé dans les bases de livres.</p>'}
    <h4 class="rs348">Détails</h4><dl class="dl348">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
}
function open341(row, it) {
  if (!row || !it) return;
  const S = serieOf348(it), autres = (row.shown || []).filter(x => x !== it).slice(0, 12), pret = it.full348 && !aTraduire376(it);
  openModal(`<div class="dhead"><h3>Suggestion</h3><button class="x" data-close aria-label="Fermer">×</button></div><div class="mbody det341">
    <div class="dc341">${it.c ? `<img class="fd376" src="${esc(it.c)}" alt="" aria-hidden="true" referrerpolicy="no-referrer">` : ''}<span class="cv341 big341">${cover341(it)}</span><div class="tx376"><h3 data-no-i18n>${esc(it.t)}</h3>${it.st ? `<p data-no-i18n>${esc(it.st)}</p>` : S && S.s ? `<p><span data-no-i18n>${esc(S.s)}</span></p>` : ''}<p class="au376"><b data-no-i18n>${esc(it.a || '')}</b> ${etoiles376(it)}</p>
    <p class="why341">${esc(it.why || '')}</p>
    <div class="act341"><button type="button" class="or376" id="sugWish341">♡ Ajouter à mes souhaits</button><button type="button" class="cl376" id="sugHide341">Pas pour moi</button></div></div></div>
    <div id="sugBody348">${pret ? body348(it) : '<p class="hint ld348"><span class="spin"></span> Recherche du résumé et des détails…</p>'}</div>
    ${autres.length ? `<h4 class="rs348">Dans le même esprit</h4><div class="mm376">${autres.map((x, i) => `<button type="button" data-mm376="${i}" aria-label="${esc(x.t + (x.a ? ', ' + x.a : ''))}"><span class="cv341">${cover341(x)}</span></button>`).join('')}</div>` : ''}
    ${/^gb:/.test(it.id) ? logo379(it.id.slice(3)) : it.u ? `<p class="no376"><a href="${esc(it.u)}" target="_blank" rel="noopener noreferrer">Voir la notice ↗</a></p>` : ''}</div>`, 'sug376');
  const box = $('#mbox .det341'); box.scrollTop = 0; SUG341.vue = it;
  const fin = () => { if (!garde378(it, row.k === 'ser')) { if (SUG341.vue === it && document.getElementById('sugBody348')) closeModal(); redraw341(); hero376(); return void toast('Ce livre ne convient pas à votre âge : il n’est plus proposé.'); }   // V3.78 : la notice complète précise parfois le rayon
    const el = document.getElementById('sugBody348'); if (el && SUG341.vue === it) el.innerHTML = body348(it); };   // une autre suggestion a pu être ouverte entre-temps
  if (!pret) enrich348(row, it).then(fin).catch(e => { console.warn('LibraID suggestions', e); fin(); });
  box.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    const m = t.closest('[data-mm376]'); if (m) return void open341(row, autres[+m.dataset.mm376]);
    const l = t.closest('[data-ls376]'); if (l) { const o = l.previousElementSibling.classList.toggle('court376'); l.textContent = o ? 'Lire la suite' : 'Réduire'; return; }
    const o = t.closest('[data-od376]'); if (o) { o.nextElementSibling.hidden = false; o.remove(); } });
  $('#sugHide341').onclick = () => cache376(it);
  $('#sugWish341').onclick = async () => { const bt = $('#sugWish341'); if (bt.disabled) return; bt.disabled = true;
    try { await wish341(row, it); closeModal(); renderAll(); redraw341(); hero376(); toast('Ajouté à vos souhaits. Bonne lecture à venir.'); } catch (e) { toast(e.message || String(e)); } finally { if (bt.isConnected) bt.disabled = false; } };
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
    const fl = t.closest('[data-f376]'); if (fl) { filtre376(fl.dataset.f376); return; }
    const h = t.closest('[data-h376]'), o = SUG341.top; if (h) { if (!o) return; if (h.dataset.h376 === 'go') { const x = pool376().find(y => y.it.id === h.dataset.id376); if (x) open341(x.row, x.it); return; } if (h.dataset.h376 === 'nx') hero376(true); else if (h.dataset.h376 === 'sv') vite376(o.row, o.it, h); else open341(o.row, o.it); return; }
    const cd = t.closest('.cd341[data-r341]'); if (cd) { const row = SUG341.rows.find(r => r.k === cd.dataset.r341), it = row && row.shown && row.shown[+cd.dataset.i341], sv = t.closest('[data-sv376]');
      if (it && it.bk) openBook(it.bk); else if (sv && it) vite376(row, it, sv); else open341(row, it); }
  });
  v.addEventListener('scroll', e => { const trk = e.target; if (trk && trk.classList && trk.classList.contains('trk341')) arrows341(trk.closest('.row341')); }, {capture: true, passive: true});
})();

(function () { const s = document.createElement('style'); s.id = 'css341';
  s.textContent = `#v-sug{padding:18px 22px 120px;overflow-y:auto;-webkit-overflow-scrolling:touch}
.sug341{max-width:1400px;margin:0 auto}.hd341{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:0 0 10px}
.hd341 h2{margin:0;font:600 1.5rem var(--fT)}.hd341 .hint{margin:2px 0 0}.hd341 .btn{min-height:44px}
.cv341{position:relative;display:block;width:100%;aspect-ratio:2/3;border-radius:3px 6px 6px 3px;overflow:hidden;background:rgba(127,127,127,.18);box-shadow:0 1px 2px rgba(11,31,68,.25),0 8px 18px -6px rgba(11,31,68,.45);border:0;padding:0}
.cv341::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(90deg,rgba(255,255,255,.22) 0,rgba(0,0,0,.16) 2.5%,rgba(255,255,255,.1) 5%,transparent 9%);pointer-events:none}
.cv341 img{width:100%;height:100%;object-fit:cover;display:block}
.gen341{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:8px;box-sizing:border-box;color:#f3ead7;font:600 .8125rem/1.25 var(--fT);text-align:center;overflow:hidden}
.fl376{display:flex;gap:8px;overflow-x:auto;margin:0 -22px 14px;padding:2px 22px 4px;scrollbar-width:none;position:relative}.fl376::-webkit-scrollbar{display:none}
.fl376 button{flex:none;min-height:44px;padding:0 18px;border-radius:22px;border:1px solid var(--line);background:var(--white);color:var(--navy);font:500 .875rem var(--fB);cursor:pointer}
.fl376 button[aria-pressed=true]{background:#0B1F44;border-color:var(--gold);color:#F8F6F0}
#hero376{position:relative;overflow:hidden;border-radius:16px}#hero376:empty:not(.attente376){display:none}#hero376.attente376{height:15rem;background:rgba(127,127,127,.12)}
#hero376.on376,.det341 .dc341{display:flex;align-items:center;gap:26px;padding:26px 30px;background:#0B1F44;color:#F8F6F0;isolation:isolate}
.fd376{position:absolute;inset:-12%;width:124%;height:124%;object-fit:cover;filter:blur(30px) saturate(1.3);opacity:.3;z-index:-1;pointer-events:none}
#hero376 .pl376{display:flex;gap:16px;flex:none}#hero376 .pl376 .cv341{width:7rem;opacity:.85}#hero376 .pl376 .cv341:hover{opacity:1}@media (max-width:1099px){#hero376 .pl376{display:none}}
html.eco52 .fd376{display:none}
#hero376 .cv341{width:9.5rem;flex:none;cursor:pointer;box-shadow:0 14px 30px -8px rgba(0,0,0,.7)}
.tx376{min-width:0;flex:1}.tx376 h3{margin:0;font:600 1.5rem/1.2 var(--fT);color:#fff}.tx376 p{margin:6px 0 0}.au376{color:#e4dfd3}
#hero376 .tx376 h3{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ey376{display:block;margin:0 0 6px;font:600 .8125rem var(--fB);color:#e0c08f}
.ac376{max-width:62ch;line-height:1.5;color:#f1ede2;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.bt376,.act341{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.or376,.cl376{min-height:44px;padding:0 20px;border-radius:22px;font:600 .9375rem var(--fB);cursor:pointer;border:1px solid var(--gold);display:inline-flex;align-items:center;gap:6px}
.or376{background:var(--gold);color:#0B1F44}.cl376{background:rgba(11,31,68,.45);color:#F8F6F0;border-color:rgba(248,246,240,.45)}.cl376 i{font-style:normal}
:is(.or376,.cl376,.sv376):disabled{opacity:.6}
#hero376 .pl376 .cv341:focus-visible,:is(.or376,.cl376,.op376,.sv376,.vt376,.ls376,.fl376 button,.mm376 button,#hero376 .cv341):focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.et376{white-space:nowrap;font-size:.8125rem}.et376 i{font-style:normal;color:var(--gold2)}.et376 small{opacity:.75;margin-left:3px}.tx376 .et376 i{color:#e0c08f}
.row341{margin:24px 0 0}:is(.row341,.fl376 button)[hidden]{display:none!important}.tt376{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:0 0 8px}.tt376>div{min-width:0}
.tt376 h3{margin:0;font:600 1.1875rem/1.25 var(--fT)}.tt376 p{margin:2px 0 0;font-size:.8125rem;color:var(--slate);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vt376{flex:none;min-height:44px;margin:-8px 0;padding:0 4px;background:none;border:0;color:var(--navy);font:600 .875rem var(--fB);cursor:pointer;white-space:nowrap}
.wrap341{position:relative}
.trk341{display:flex;gap:18px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x proximity;scroll-padding:0 22px;margin:0 -22px;padding:6px 22px 14px;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:none}.trk341::-webkit-scrollbar{display:none}
.cd341{position:relative;flex:0 0 auto;width:9rem;scroll-snap-align:start;display:flex;flex-direction:column;gap:3px}
.op376{display:flex;flex-direction:column;gap:3px;width:100%;text-align:left;background:none;border:0;padding:0;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:6px}
.op376 .cv341{margin-bottom:6px}.op376 b{font-size:.875rem;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.op376>small{font-size:.8125rem;color:var(--slate);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.tm376{position:absolute;left:0;bottom:8px;z-index:1;padding:3px 8px;border-radius:0 4px 4px 0;background:var(--gold);color:#0B1F44;font:600 .75rem var(--fB)}
.sv376{position:absolute;top:0;right:0;width:44px;height:44px;border:0;background:none;padding:0;cursor:pointer;display:grid;place-items:center;-webkit-tap-highlight-color:transparent}
.sv376 i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgba(11,31,68,.78);color:#F8F6F0;font:400 1rem/1 var(--fB)}
.va376 i{animation:va376 .8s ease-in-out infinite alternate}@keyframes va376{to{opacity:.25}}
.sk341 .cv341{background:rgba(127,127,127,.14);box-shadow:none}.sk341 .cv341::after{display:none}.sk341 b,.sk341 small{display:block;height:.7rem;border-radius:4px;background:rgba(127,127,127,.14);margin-top:4px}.sk341 small{width:60%}
.ar341{position:absolute;top:calc(6.75rem - 16px);z-index:2;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--white);color:var(--navy);font-size:1.5rem;line-height:1;cursor:pointer;box-shadow:0 2px 10px rgba(11,31,68,.3)}
.ar341.l{left:-12px}.ar341.r{right:-12px}.ar341:disabled{display:none}
.un376 :is(#hero376,.vt376,.ar341,.src341),.un376 .row341:not(.seul376){display:none!important}
.seul376 .trk341{display:grid;grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr));gap:22px 18px;overflow:visible}.seul376 .cd341{width:auto}.seul376 .emp341{grid-column:1/-1}
.emp341{padding:10px 4px}.src341{margin:26px 0 0;font-size:.8125rem}
#an376{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:8px;padding:4px 6px 4px 18px;border-radius:26px;background:#0B1F44;color:#F8F6F0;box-shadow:0 6px 20px rgba(0,0,0,.4);max-width:calc(100% - 24px);box-sizing:border-box}
#an376 button{min-height:44px;padding:0 14px;border:0;background:none;color:#e0c08f;font:600 .9375rem var(--fB);cursor:pointer}
.mbox.sug376{width:760px}.det341{padding-top:0!important}.det341 .dc341{position:relative;overflow:hidden;margin:0 -20px}
.big341{width:11rem;flex:none;box-shadow:0 16px 34px -8px rgba(0,0,0,.75)}.why341{font-size:.8125rem;color:#e0c08f}
.st376{list-style:none;display:flex;margin:18px 0 0;padding:0 0 16px;border-bottom:1px solid var(--line)}.st376 li{flex:1;text-align:center;padding:0 4px}.st376 li+li{border-left:1px solid var(--line)}
.st376 b{display:block;font:600 1.0625rem var(--fT)}.st376 span{font-size:.8125rem;color:var(--slate)}
.rs348{margin:20px 0 6px;font:600 1.0625rem var(--fT)}.ds341{margin:0;font-size:1rem;line-height:1.6;max-width:68ch}
.court376{display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow:hidden}
.ls376{min-height:44px;padding:0;border:0;background:none;color:var(--navy);font:600 .9375rem var(--fB);text-decoration:underline;text-underline-offset:3px;cursor:pointer}.tr376{margin:0}
.dl348{display:grid;grid-template-columns:max-content 1fr;gap:6px 18px;margin:0;font-size:.875rem}.dl348 dt{color:var(--slate)}.dl348 dd{margin:0;font-weight:500}.ld348{margin:22px 0}
.mm376{display:flex;gap:14px;overflow-x:auto;margin:0 -20px;padding:4px 20px 16px;scrollbar-width:none}.mm376::-webkit-scrollbar{display:none}.mm376 button{flex:none;width:5.5rem;padding:0;border:0;background:none;cursor:pointer;border-radius:4px}.mm376 .gen341{font-size:.6875rem}
.no376{margin:8px 0 0}.no376 a{display:inline-flex;align-items:center;min-height:44px;color:var(--slate)}
@media (hover:hover) and (pointer:fine){.op376 .cv341{transition:transform .18s}.cd341:hover .cv341{transform:translateY(-4px)}.sv376{opacity:0}.cd341:hover .sv376,.sv376:focus-visible,.va376{opacity:1}.sv376:hover i{background:var(--gold);color:#0B1F44}}
@media (hover:none),(pointer:coarse){.ar341{display:none}}
@media (prefers-reduced-motion:reduce){.op376 .cv341{transition:none}.va376 i{animation:none;opacity:.5}}
@media (max-width:599px){#v-sug{padding:12px 16px 120px}.hd341 h2{display:none}.hd341{align-items:center}.fl376,.trk341{margin-left:-16px;margin-right:-16px;padding-left:16px;padding-right:16px}.trk341{gap:14px;scroll-padding:0 16px}.cd341{width:7.75rem}
#hero376.on376{display:grid;grid-template-columns:7rem 1fr;grid-template-rows:auto auto 1fr;gap:4px 16px;padding:18px 16px 16px;align-items:start}#hero376 .cv341{width:7rem;grid-row:1/4}#hero376 .tx376{display:contents}#hero376 .tx376>*{margin:0;grid-column:2}#hero376 .tx376 h3{font-size:1.25rem;-webkit-line-clamp:3}#hero376 .tx376>:is(.ac376,.bt376){grid-column:1/3;margin-top:10px}#hero376 .bt376{gap:8px}#hero376 .bt376 button{padding:0 14px;font-size:.875rem}
.seul376 .trk341{grid-template-columns:repeat(auto-fill,minmax(6.25rem,1fr));gap:18px 14px}
.det341 .dc341{flex-direction:column;text-align:center;padding:24px 20px;gap:18px}.det341 .tx376{width:100%}.act341{justify-content:center}.big341{width:8.5rem}}`;
  document.head.appendChild(s); })();

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  sujet51('find', {k341: true, v: ['3.41', '3.48', '3.76', '4.58'], t: 'Suggestions de livres', s: 'Des idées de lecture d’après votre bibliothèque, par genre',
    kw: 'suggestion suggestions idee idees proposer propositions recommandation recommandations decouvrir lire ensuite nouveaute parution auteur premier tome manga comics bd genre type serie suite tome suivant',
    steps: [
      {x: '« Suggestions » s’ouvre sur une idée de lecture choisie pour vous. « Découvrir » ouvre sa fiche, « Autre idée » en montre une autre.',
        prep: async () => { if (typeof setView === 'function') setView('sug'); await new Promise(r => setTimeout(r, 300)); }, sel: ['#hero376.on376', '#viewSeg [data-v="sug"]', '#v-sug']},
      {x: 'En dessous : la suite de vos séries, vos livres non lus, les parutions récentes de vos auteurs, puis une ligne par genre. Touchez un nom en haut, ou « Tout voir », pour n’afficher que lui.', sel: ['#v-sug .fl376', '#v-sug']},
      {x: 'Romans, BD, mangas et comics ne se mélangent pas. Le tome suivant d’une série est proposé seulement si la série, l’auteur et le type de livre correspondent. Un résultat vous étonne ? Vérifiez le type et l’auteur dans la fiche de vos livres.', sel: ['#v-sug .row341', '#v-sug']},
      {x: '« Des auteurs à découvrir » montre des auteurs absents de votre bibliothèque. Vos étoiles comptent : un auteur mal noté, ou refusé deux fois par « Pas pour moi », n’est plus proposé.', sel: ['#v-sug [data-row341="dec"]', '#v-sug']},
      {x: 'Le ♡ sur une couverture ajoute le livre à vos souhaits sans ouvrir sa fiche.', sel: ['#v-sug .cd341', '#v-sug']},
      {x: 'Touchez une couverture pour lire le résumé, le nombre de pages, le temps de lecture et les tomes. « Pas pour moi » ne propose plus ce livre.', sel: ['#v-sug .cd341', '#v-sug']},
      {x: 'Les résumés s’affichent en français quand l’application est en français. S’il n’en existe pas, l’IA traduit celui du livre que vous ouvrez (il faut une clé IA) ; sinon, le texte d’origine reste disponible.', sel: ['#v-sug']},
      {x: 'Le choix des livres n’utilise pas l’IA : les idées viennent de Google Books et d’Open Library et sont gardées une semaine. Sur iPhone : onglet « Plus » › « Suggestions ».'}]});
}
