/* =====================================================================
   SCANIBOOK V2.84 – RECONNAISSANCE IA AUTOMATIQUE DES TRANCHES + MOTEUR BIBLIOGRAPHIQUE MONDIAL
   1. Reconnaissance automatique en arrière-plan (AUTO84)
      Avant : après « Ajouter » (photo d'étagère), le complément en fond ne traitait que les
      livres déjà titrés (bgComplete filtre b.title) : une tranche « Non reconnu » restait vide
      tant qu'on ne touchait pas « Identifier avec l'IA » dans sa fiche.
      Maintenant : chaque tranche non reconnue (ou lue avec une confiance < 60 %) entre dans une
      file traitée en fond, par petits lots (quota Gemini respecté : pause entre deux appels,
      arrêt jusqu'au lendemain si le quota journalier est atteint). Même lecture que le bouton
      manuel (identifySpine49 : tranche HD, tournée, dans son contexte, voisins). Une lecture
      sûre est appliquée, puis la fiche est complétée par le moteur ci-dessous ; une lecture
      douteuse reste une proposition (fiche › Identifier avec l'IA).
   2. Moteur bibliographique (BIB84)
      Toujours l'ISBN d'abord. Interroge, dans l'ordre réglable (Paramètres › Moteur
      bibliographique) : Google Books, Open Library, Wikidata, BnF (catalogue SRU), data.bnf.fr,
      Sudoc (ABES), Library of Congress, Deutsche Nationalbibliothek, Internet Archive, Crossref,
      Europeana ; VIAF et IdRef normalisent les auteurs ; WorldCat (clé OCLC payante) passe par la
      recherche web IA, avec la liste des sites libraires/éditeurs classée selon le pays de
      l'édition (préfixe ISBN). Sans ISBN : recherche titre + auteur, puis l'ISBN trouvé est
      revérifié dans toutes les bases. Les notices sont regroupées (doublons), chaque champ est
      voté (fiabilité de la source) et, en cas de désaccord, l'IA compare les notices et choisit
      la plus fiable — sans pouvoir inventer une valeur absente des notices. Chaque champ garde
      ses sources (b.prov84). Une base injoignable depuis le navigateur (CORS, réseau, quota)
      est mise de côté quelques heures, sans bloquer les autres.
   ===================================================================== */
'use strict';
const t84 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 0. Outils ---------- */
const I84 = {
  clean: s => String(s || '').toUpperCase().replace(/[^0-9X]/g, ''),
  ok: s => SCANLY_SOURCES.validISBN(s),
  i13: s => SCANLY_SOURCES.isbn13(s),
  i10(s) { s = I84.i13(s); if (!/^978\d{10}$/.test(s)) return ''; const a = s.slice(3, 12); let n = 0; for (let i = 0; i < 9; i++) n += +a[i] * (10 - i); const c = (11 - n % 11) % 11; return a + (c === 10 ? 'X' : c); },
  // toutes les coupures possibles (28) : Wikidata et data.bnf.fr stockent l'ISBN avec des tirets
  hyph(s) { const out = new Set(), one = (pre, d, c) => { for (let i = 1; i < 8; i++) for (let j = i + 1; j < 9; j++) out.add([pre, d.slice(0, i), d.slice(i, j), d.slice(j), c].filter(Boolean).join('-')); };
    const t = I84.i13(s); if (t.length === 13) { one(t.slice(0, 3), t.slice(3, 12), t[12]); out.add(t); }
    const d = I84.i10(s); if (d) { one('', d.slice(0, 9), d[9]); out.add(d); }
    return [...out]; }
};
const yr84 = v => { const m = String(v || '').match(/\b(1[4-9]\d{2}|20\d{2})\b/); return m ? +m[1] : null; };
const str84 = v => v == null ? '' : String(Array.isArray(v) ? v.filter(Boolean).join(', ') : v).replace(/\s+/g, ' ').trim();
const rec84 = o => ({title: str84(o.title).replace(/\s*[/:;]\s*$/, ''), subtitle: str84(o.subtitle), authors: (Array.isArray(o.authors) ? o.authors : str84(o.authors).split(/\s*[;,]\s*(?=[A-ZÀ-Ý])/)).map(str84).filter(Boolean).slice(0, 4),
  publisher: str84(o.publisher), year: yr84(o.year), pages: parseInt(o.pages) || null, isbns: [...new Set((o.isbns || []).map(I84.clean).filter(I84.ok).map(I84.i13))], lang: str84(o.lang).slice(0, 12),
  series: str84(o.series), volume: parseInt(o.volume) || null, cover: o.cover || null, description: str84(o.description).slice(0, 1200), url: o.url || '', bd: o.bd, ser: o.ser});

/* ---------- 1. Les sources ---------- */
const BIB84 = {
  cache: new Map(), active: 0, waiters: [],
  stKey: 'scanly_bib84_st', st: {},
  W: {bnf: .95, dnb: .92, loc: .92, sudoc: .9, databnf: .9, crossref: .85, gb: .75, wd: .75, ol: .7, europeana: .55, ia: .5, viaf: .95, idref: .95, worldcat: .9}
};
try { BIB84.st = JSON.parse(localStorage.getItem(BIB84.stKey) || '{}') || {}; } catch (e) { BIB84.st = {}; }
const saveSt84 = () => { try { localStorage.setItem(BIB84.stKey, JSON.stringify(BIB84.st)); } catch (e) {} };
async function slot84() { if (BIB84.active < 6) { BIB84.active++; return; } await new Promise(r => BIB84.waiters.push(r)); BIB84.active++; }
function free84() { BIB84.active--; const w = BIB84.waiters.pop(); if (w) w(); }
async function get84(url, kind = 'json', opt = {}) {
  const k = kind + ':' + url; if (BIB84.cache.has(k)) return BIB84.cache.get(k);
  await slot84();
  try {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), opt.ms || 9000);
    const h = host332(url) ? act332(host332(url)) : null;   // V3.32
    let r; try { r = await fetch(url, {signal: ac.signal, headers: opt.headers || {}}); } finally { clearTimeout(tm); if (h) h.end(); }
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.http = r.status; throw e; }
    const v = kind === 'json' ? await r.json() : await r.text();
    if (BIB84.cache.size > 300) BIB84.cache.delete(BIB84.cache.keys().next().value);
    BIB84.cache.set(k, v); return v;
  } finally { free84(); }
}
function mark84(id, e) {
  const s = BIB84.st[id] = BIB84.st[id] || {};
  if (!e) { s.ok = Date.now(); delete s.until; delete s.why; saveSt84(); return; }
  const m = String(e.message || e), now = Date.now(), http = e.http || +(/HTTP (\d{3})/.exec(m) || [])[1] || 0;   // V5.05 : un refus passager de la BnF l'écartait 6 h
  s.err = now;
  if (e.passe || id === 'bnf' && (http === 429 || !http && e.name !== 'AbortError')) { s.until = now + 2 * 60000; s.why = 'occupée'; }
  else if (http === 429) { s.until = now + 15 * 60000; s.why = 'quota (HTTP 429)'; }
  else if (http === 401 || http === 403) { s.until = now + 6 * 3600000; s.why = 'clé requise ou refusée (HTTP ' + http + ')'; }
  else if (http >= 500) { s.until = now + 10 * 60000; s.why = 'service indisponible (HTTP ' + http + ')'; }
  else if (e.name === 'AbortError') { s.until = now + 5 * 60000; s.why = 'trop lent'; }
  else if (http) { s.why = m; }
  else { s.until = now + 6 * 3600000; s.why = 'inaccessible depuis ce navigateur (CORS ou réseau)'; }
  saveSt84();
}
const down84 = id => { const s = BIB84.st[id]; return !!(s && s.until && s.until > Date.now()); };

/* MARC 21 (DNB, LoC) */
function marc84(text) {
  const xml = new DOMParser().parseFromString(text, 'application/xml'), all = (el, n) => Array.from(el.getElementsByTagNameNS('*', n));
  return all(xml, 'record').filter(r => all(r, 'datafield').length).map(r => {
    const df = all(r, 'datafield'), get = (tag, code) => df.filter(f => f.getAttribute('tag') === tag).flatMap(f => all(f, 'subfield').filter(s => s.getAttribute('code') === code).map(s => s.textContent.trim()));
    return rec84({title: get('245', 'a')[0], subtitle: get('245', 'b')[0], authors: [...get('100', 'a'), ...get('700', 'a')].map(n => n.replace(/,\s*$/, '')).map(n => n.includes(',') ? n.split(',').slice(0, 2).reverse().join(' ').trim() : n),
      publisher: (get('264', 'b')[0] || get('260', 'b')[0] || '').replace(/[,:;]\s*$/, ''), year: get('264', 'c')[0] || get('260', 'c')[0], pages: (get('300', 'a')[0] || '').match(/\d+/)?.[0],
      isbns: get('020', 'a').map(s => s.split(' ')[0]), series: (get('490', 'a')[0] || get('800', 't')[0] || '').replace(/\s*;.*$/, ''), volume: (get('490', 'v')[0] || '').match(/\d+/)?.[0], lang: get('041', 'a')[0]});
  });
}
const wdTitle84 = t => String(t || '').replace(/"/g, ' ');
const sparql84 = (endpoint, q) => get84(endpoint + '?format=json&query=' + encodeURIComponent(q), 'json', {headers: {Accept: 'application/sparql-results+json'}});
const SRC84 = [
  {id: 'gb', name: 'Google Books', zone: '*', isbn: true, text: true,
    async byIsbn(i) { if (typeof GB69 !== 'undefined' && GB69.down) throw Object.assign(new Error('Google Books : ' + GB69.why), {http: 429}); return (await gBooks('isbn:' + i, 3)).map(gbRec84); },
    async byText(q) { if (typeof GB69 !== 'undefined' && GB69.down) throw Object.assign(new Error('Google Books : ' + GB69.why), {http: 429}); const au = q.author ? ' inauthor:' + q.author.split(',')[0].trim().split(' ').pop() : ''; return (await gBooks('intitle:' + (q.title || q.series) + au, nbMax503(q, 5))).map(gbRec84); }},
  {id: 'ol', name: 'Open Library', zone: '*', isbn: true, text: true,
    async byIsbn(i) { const d = (await SCANLY_SOURCES.request(`https://openlibrary.org/api/books?bibkeys=ISBN:${i}&format=json&jscmd=data`))['ISBN:' + i]; if (!d) return [];
      return [rec84({title: d.title, subtitle: d.subtitle, authors: (d.authors || []).map(a => a.name), publisher: (d.publishers || [])[0]?.name, year: d.publish_date, pages: d.number_of_pages,
        isbns: [...(d.identifiers?.isbn_13 || []), ...(d.identifiers?.isbn_10 || []), i], cover: d.cover && (d.cover.large || d.cover.medium), url: d.url, description: typeof d.notes === 'string' ? '' : ''})]; },
    async byText(q) { const p = new URLSearchParams({title: q.title || q.series, limit: '5', fields: 'title,subtitle,author_name,publisher,first_publish_year,isbn,number_of_pages_median,cover_i,language,key'}); if (q.author) p.set('author', q.author.split(',')[0]);
      const d = await SCANLY_SOURCES.request('https://openlibrary.org/search.json?' + p); return (d.docs || []).map(x => rec84({title: x.title, subtitle: x.subtitle, authors: x.author_name, publisher: (x.publisher || [])[0], year: x.first_publish_year, pages: x.number_of_pages_median, isbns: (x.isbn || []).slice(0, 30), lang: (x.language || [])[0], cover: x.cover_i ? `https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg` : null, url: 'https://openlibrary.org' + x.key})); }},
  {id: 'wd', name: 'Wikidata', zone: '*', isbn: true, text: true,
    async byIsbn(i) { const v = I84.hyph(i).map(s => `"${s}"`).join(' ');
      const d = await sparql84('https://query.wikidata.org/sparql', `SELECT ?ed ?title ?pubLabel ?date ?pages ?authLabel ?seriesLabel ?ord ?langLabel ?v WHERE { VALUES ?v { ${v} } { ?ed wdt:P212 ?v } UNION { ?ed wdt:P957 ?v }
 OPTIONAL { ?ed wdt:P1476 ?title } OPTIONAL { ?ed wdt:P123 ?pub } OPTIONAL { ?ed wdt:P577 ?date } OPTIONAL { ?ed wdt:P1104 ?pages } OPTIONAL { ?ed wdt:P407 ?lang }
 OPTIONAL { ?ed wdt:P629 ?work } OPTIONAL { ?ed wdt:P50 ?a1 } OPTIONAL { ?work wdt:P50 ?a2 } BIND(COALESCE(?a1, ?a2) AS ?auth)
 OPTIONAL { ?work p:P179 ?sst . ?sst ps:P179 ?series . OPTIONAL { ?sst pq:P1545 ?ord } }
 SERVICE wikibase:label { bd:serviceParam wikibase:language "[AUTO_LANGUAGE],fr,en,de,es,it,ko,ja". } } LIMIT 12`);
      return wdRecs84(d, i); },
    async byText(q) { const lang = (window.SCANLY_I18N && SCANLY_I18N.get && SCANLY_I18N.get()) || 'fr';
      const s = await get84(`https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&type=item&limit=7&language=${lang}&uselang=${lang}&search=${encodeURIComponent(q.title || q.series)}`);
      const ids = (s.search || []).filter(x => /livre|book|roman|novel|bande dessin|comic|manga|album|essai|essay|buch|libro|romanzo|도서|책|小説|漫画|literary|littéraire|œuvre|work|tome|volume/i.test(x.description || '')).map(x => x.id).slice(0, 4);
      if (!ids.length) return [];
      const d = await sparql84('https://query.wikidata.org/sparql', `SELECT ?ed ?title ?pubLabel ?date ?pages ?authLabel ?seriesLabel ?ord ?langLabel WHERE { VALUES ?ed { ${ids.map(x => 'wd:' + x).join(' ')} }
 OPTIONAL { ?ed wdt:P1476 ?title } OPTIONAL { ?ed wdt:P123 ?pub } OPTIONAL { ?ed wdt:P577 ?date } OPTIONAL { ?ed wdt:P1104 ?pages } OPTIONAL { ?ed wdt:P407 ?lang } OPTIONAL { ?ed wdt:P50 ?auth }
 OPTIONAL { ?ed p:P179 ?sst . ?sst ps:P179 ?series . OPTIONAL { ?sst pq:P1545 ?ord } }
 SERVICE wikibase:label { bd:serviceParam wikibase:language "${lang},fr,en,de,es,it,ko,ja". } } LIMIT 20`);
      return wdRecs84(d, ''); }},
  {id: 'bnf', name: 'BnF (catalogue général)', zone: 'fr', isbn: true, text: true,
    async byIsbn(i) { return (await SCANLY_SOURCES.lookup({isbn: i})).map(r => rec84({...r, authors: r.author, isbns: r.isbns})); },
    async byText(q) { return (await SCANLY_SOURCES.lookup({title: q.title || q.series, author: q.author || '', format323: q.format323})).map(r => rec84({...r, authors: r.author, isbns: r.isbns})); }},
  {id: 'databnf', name: 'data.bnf.fr', zone: 'fr', isbn: true, text: false,
    async byIsbn(i) { const v = I84.hyph(i).map(s => `"${s}"`).join(' ');
      const d = await sparql84('https://data.bnf.fr/sparql', `PREFIX bnf-onto: <http://data.bnf.fr/ontology/bnf-onto/> PREFIX dcterms: <http://purl.org/dc/terms/> PREFIX rdarelationships: <http://rdvocab.info/RDARelationshipsWEMI/> PREFIX foaf: <http://xmlns.com/foaf/0.1/>
SELECT ?m ?title ?pub ?date ?wtitle ?name WHERE { VALUES ?v { ${v} } ?m bnf-onto:isbn ?v . OPTIONAL { ?m dcterms:title ?title } OPTIONAL { ?m dcterms:publisher ?pub } OPTIONAL { ?m dcterms:date ?date }
 OPTIONAL { ?m rdarelationships:workManifested ?w . OPTIONAL { ?w dcterms:title ?wtitle } OPTIONAL { ?w dcterms:creator ?c . ?c foaf:name ?name } } } LIMIT 20`);
      const rows = d.results?.bindings || []; if (!rows.length) return [];
      const g = k => [...new Set(rows.map(r => r[k]?.value).filter(Boolean))];
      return [rec84({title: (g('title')[0] || g('wtitle')[0] || '').split(' / ')[0], authors: g('name'), publisher: (g('pub')[0] || '').replace(/^.*:\s*/, ''), year: g('date')[0], isbns: [i], url: (g('m')[0] || '').replace('#about', '')})]; }},
  {id: 'sudoc', name: 'Sudoc / IdRef (ABES)', zone: 'fr', isbn: true, text: false,
    async byIsbn(i) { const d = await get84(`https://www.sudoc.fr/services/isbn2ppn/${i}&format=text/json`);
      let res = d?.sudoc?.query?.result; res = Array.isArray(res) ? res : res ? [res] : []; const ppn = res.map(x => x.ppn).filter(Boolean)[0]; if (!ppn) return [];
      const x = await get84(`https://www.sudoc.fr/${ppn}.xml`, 'text'); return SCANLY_SOURCES.parseXML(x).map(r => rec84({...r, authors: r.author, isbns: r.isbns.length ? r.isbns : [i], url: 'https://www.sudoc.fr/' + ppn})); }},
  {id: 'loc', name: 'Library of Congress', zone: 'en', isbn: true, text: true,
    async byIsbn(i) { return locRecs84(await get84(`https://www.loc.gov/books/?fo=json&c=3&at=results&q=${i}`), i); },
    async byText(q) { return locRecs84(await get84(`https://www.loc.gov/books/?fo=json&c=4&at=results&q=${encodeURIComponent([q.title || q.series, q.author].filter(Boolean).join(' '))}`), ''); }},
  {id: 'dnb', name: 'Deutsche Nationalbibliothek', zone: 'de', isbn: true, text: true,
    async byIsbn(i) { return marc84(await get84(`https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&recordSchema=MARC21-xml&maximumRecords=3&query=${encodeURIComponent('num=' + i)}`, 'text')); },
    async byText(q) { const qq = 'tit=' + JSON.stringify(q.title || q.series) + (q.author ? ' and per=' + JSON.stringify(q.author.split(',')[0]) : ''); return marc84(await get84(`https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&recordSchema=MARC21-xml&maximumRecords=4&query=${encodeURIComponent(qq)}`, 'text')); }},
  {id: 'ia', name: 'Internet Archive', zone: '*', isbn: true, text: true,
    async byIsbn(i) { return iaRecs84(await get84(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(`isbn:(${i} OR ${I84.i10(i) || i})`)}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=publisher&fl[]=date&fl[]=language&fl[]=isbn&rows=3&output=json`)); },
    async byText(q) { const s = `title:(${wdTitle84(q.title || q.series)})${q.author ? ` AND creator:(${wdTitle84(q.author.split(',')[0])})` : ''} AND mediatype:texts`; return iaRecs84(await get84(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(s)}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=publisher&fl[]=date&fl[]=language&fl[]=isbn&rows=4&output=json`)); }},
  {id: 'crossref', name: 'Crossref', zone: '*', isbn: true, text: true,
    async byIsbn(i) { return crRecs84(await get84(`https://api.crossref.org/works?rows=3&filter=isbn:${i}`)); },
    async byText(q) { return crRecs84(await get84(`https://api.crossref.org/works?rows=3&filter=type:book,type:monograph,type:edited-book&query.bibliographic=${encodeURIComponent([q.title || q.series, q.author].filter(Boolean).join(' '))}`)); }},
  {id: 'europeana', name: 'Europeana', zone: '*', isbn: true, text: true,
    key: () => (localStorage.getItem('scanly_europeana84') || 'api2demo').trim(),
    async byIsbn(i) { return euRecs84(await get84(`https://api.europeana.eu/record/v2/search.json?rows=3&profile=standard&wskey=${encodeURIComponent(this.key())}&query=${encodeURIComponent('"' + i + '"')}`)); },
    async byText(q) { const s = `title:"${wdTitle84(q.title || q.series)}"${q.author ? ` AND who:"${wdTitle84(q.author.split(',')[0])}"` : ''}`; return euRecs84(await get84(`https://api.europeana.eu/record/v2/search.json?rows=3&profile=standard&wskey=${encodeURIComponent(this.key())}&query=${encodeURIComponent(s)}`)); }},
  {id: 'viaf', name: 'VIAF (auteurs)', zone: '*', author: true,
    async byAuthor(a) { const d = await get84(`https://viaf.org/viaf/AutoSuggest?query=${encodeURIComponent(a)}`); return (d.result || []).filter(x => x.nametype === 'personal').slice(0, 3).map(x => ({name: x.term, id: x.viafid, url: 'https://viaf.org/viaf/' + x.viafid})); }},
  {id: 'idref', name: 'IdRef (auteurs)', zone: 'fr', author: true,
    async byAuthor(a) { const d = await get84(`https://www.idref.fr/Sru/Solr?q=${encodeURIComponent('persname_t:(' + a.replace(/[():"]/g, ' ') + ')')}&wt=json&rows=3&fl=ppn_z,affcourt_z`); return (d.response?.docs || []).map(x => ({name: String(x.affcourt_z || '').replace(/\s*\(.*$/, ''), id: x.ppn_z, url: 'https://www.idref.fr/' + x.ppn_z})); }},
  {id: 'worldcat', name: 'WorldCat', zone: '*', web: true}
];
function gbRec84(it) { const v = it.volumeInfo || {}, ids = (v.industryIdentifiers || []).map(x => x.identifier);
  return rec84({title: v.title, subtitle: v.subtitle, authors: v.authors, publisher: v.publisher, year: v.publishedDate, pages: v.pageCount, isbns: ids, lang: v.language, description: v.description,
    cover: (typeof gbCover === 'function' ? gbCover(it) : null), url: v.canonicalVolumeLink || v.infoLink || '', series: v.seriesInfo?.volumeSeries?.[0]?.seriesId ? '' : '', volume: v.seriesInfo?.bookDisplayNumber}); }
function wdRecs84(d, i) { const rows = d.results?.bindings || []; const by = new Map();
  rows.forEach(r => { const k = r.ed?.value; if (!k) return; const o = by.get(k) || {title: r.title?.value, authors: new Set(), publisher: r.pubLabel?.value, year: r.date?.value, pages: r.pages?.value, series: r.seriesLabel?.value, volume: r.ord?.value, lang: r.langLabel?.value, url: k};
    if (r.authLabel?.value && !/^Q\d+$/.test(r.authLabel.value)) o.authors.add(r.authLabel.value); by.set(k, o); });
  return [...by.values()].map(o => rec84({...o, authors: [...o.authors], publisher: /^Q\d+$/.test(o.publisher || '') ? '' : o.publisher, series: /^Q\d+$/.test(o.series || '') ? '' : o.series, isbns: i ? [i] : []})).filter(r => r.title); }
function locRecs84(d, i) { return (d.results || []).filter(r => r.title).map(r => { const nums = [].concat(r.number || [], r.item?.isbn || []).map(String);
  return rec84({title: String(r.title).split(' / ')[0], authors: (r.contributor || []).slice(0, 3).map(n => n.includes(',') ? n.split(',').slice(0, 2).reverse().join(' ').trim() : n), publisher: (r.item?.created_published || [])[0]?.replace(/^.*:\s*/, '').replace(/,.*$/, ''), year: r.date, isbns: nums.length ? nums : (i ? [] : []), lang: (r.language || [])[0], cover: (r.image_url || [])[0] || null, url: r.id || r.url}); }); }
function iaRecs84(d) { return (d.response?.docs || []).map(x => rec84({title: x.title, authors: [].concat(x.creator || []), publisher: [].concat(x.publisher || [])[0], year: x.date, isbns: [].concat(x.isbn || []), lang: [].concat(x.language || [])[0], cover: `https://archive.org/services/img/${x.identifier}`, url: 'https://archive.org/details/' + x.identifier})); }
function crRecs84(d) { return (d.message?.items || []).map(x => rec84({title: (x.title || [])[0], subtitle: (x.subtitle || [])[0], authors: (x.author || []).map(a => [a.given, a.family].filter(Boolean).join(' ')), publisher: x.publisher, year: x.issued?.['date-parts']?.[0]?.[0], isbns: x.ISBN || [], url: x.URL})); }
function euRecs84(d) { return (d.items || []).map(x => rec84({title: (x.title || [])[0], authors: x.dcCreator || [], year: (x.year || [])[0], lang: (x.dcLanguage || [])[0], cover: (x.edmPreview || [])[0] || null, url: x.guid})); }

/* ---------- 2. Ordre des sources (réglable) et zone de l'édition ---------- */
const DEF84 = ['gb', 'ol', 'wd', 'bnf', 'sudoc', 'databnf', 'loc', 'dnb', 'crossref', 'ia', 'europeana', 'viaf', 'idref', 'worldcat'];
function zone84(b) {
  const i = I84.i13(b && b.isbn || ''), L = String(b && (b.lang84 || '') || '').toLowerCase();
  if (/^97(8|9)/.test(i)) { const r = i.slice(3);
    if (/^97910|^9782/.test(i)) return 'fr'; if (/^978[01]/.test(i)) return 'en'; if (/^9783/.test(i)) return 'de'; if (/^97884/.test(i)) return 'es'; if (/^97888|^97912/.test(i)) return 'it';
    if (/^97889|^97911/.test(i)) return 'ko'; if (/^9784/.test(i)) return 'ja'; if (/^97885|^978972|^978989|^97865/.test(i)) return 'pt'; void r; }
  if (/^(fr|fre|fra|français|french)/.test(L)) return 'fr'; if (/^(en|eng|english|anglais)/.test(L)) return 'en'; if (/^(de|ger|deu)/.test(L)) return 'de';
  const ui = (window.SCANLY_I18N && SCANLY_I18N.get && SCANLY_I18N.get()) || 'fr'; return {fr: 'fr', en: 'en', de: 'de', es: 'es', ko: 'ko'}[ui] || 'fr';
}
function userOrder84() { try { const o = JSON.parse(localStorage.getItem('scanly_bib84_order') || 'null'); if (Array.isArray(o)) return [...o.filter(x => DEF84.includes(x)), ...DEF84.filter(x => !o.includes(x))]; } catch (e) {} return null; }
const off84 = () => { try { return new Set(JSON.parse(localStorage.getItem('scanly_bib84_off') || '[]')); } catch (e) { return new Set(); } };
/* ordre utilisé pour un livre : celui de l'utilisateur s'il l'a réglé, sinon l'ordre par défaut
   avec les bibliothèques nationales du pays de l'édition en tête */
function order84(b) {
  const u = userOrder84(); if (u) return u;
  const z = zone84(b), nat = {fr: ['bnf', 'sudoc', 'databnf'], en: ['loc'], de: ['dnb']}[z] || [];
  return [...nat, ...DEF84.filter(x => !nat.includes(x))];
}
const srcs84 = b => { const off = off84(); return order84(b).map(id => SRC84.find(s => s.id === id)).filter(s => s && !off.has(s.id) && !(s.id === 'gb' && src379())); };
const name84 = id => (SRC84.find(s => s.id === id) || {}).name || id;

/* sites web (recherche web IA, V2.80) : classés selon le pays de l'édition */
const SITES84 = {
  fr: ['site de l’éditeur', 'Decitre', 'Fnac', 'Leslibraires.fr', 'Cultura', 'Babelio', 'Amazon.fr', 'catalogue BnF', 'WorldCat', 'Rakuten'],
  en: ['publisher website', 'Bookshop.org', 'Barnes & Noble', 'Waterstones', 'Amazon.com', 'Amazon.co.uk', 'Goodreads', 'Library of Congress', 'WorldCat', 'AbeBooks'],
  de: ['Verlagsseite', 'Thalia', 'Hugendubel', 'buecher.de', 'Amazon.de', 'DNB', 'WorldCat'],
  es: ['web de la editorial', 'Casa del Libro', 'Fnac.es', 'La Central', 'Amazon.es', 'BNE', 'WorldCat'],
  it: ['sito dell’editore', 'IBS', 'Feltrinelli', 'Mondadori Store', 'Amazon.it', 'OPAC SBN', 'WorldCat'],
  pt: ['site da editora', 'Bertrand', 'Wook', 'Amazon.com.br', 'Estante Virtual', 'WorldCat'],
  ko: ['출판사 홈페이지', 'Kyobo (kyobobook.co.kr)', 'Yes24', 'Aladin', '국립중앙도서관', 'WorldCat'],
  ja: ['出版社サイト', '紀伊國屋書店', 'honto', 'Amazon.co.jp', 'NDL', 'WorldCat'],
  '*': ['publisher website', 'WorldCat', 'Amazon', 'Goodreads', 'Google Books', 'Open Library']
};
function sites84(b) {
  const own = (localStorage.getItem('scanly_sites84') || '').split('\n').map(s => s.trim()).filter(Boolean);
  if (own.length && !src379()) return own;
  const z = zone84(b); const L = [...new Set([...(SITES84[z] || SITES84['*']), ...SITES84['*']])]; return src379() ? L.filter(s => LIBRES379.test(s)) : L;
}

/* ---------- 3. Fusion : doublons, vote par champ, provenance ---------- */
const FIELDS84 = ['title', 'subtitle', 'authors', 'publisher', 'year', 'pages', 'series', 'volume', 'lang', 'description', 'cover'];
const KEYF84 = ['title', 'authors', 'publisher', 'year'];
function same84(f, a, b) {
  if (a == null || b == null) return false;
  if (f === 'year' || f === 'volume') return +a === +b;
  if (f === 'pages') return Math.abs(a - b) <= Math.max(3, .04 * Math.max(a, b));
  if (f === 'cover') return a === b;
  if (f === 'authors') { const ln = L => new Set(L.map(n => norm(n).split(' ').filter(w => w.length > 2)).flat()); const A = ln(a), B = ln(b); return [...A].some(w => B.has(w)); }
  const x = norm(a), y = norm(b); if (!x || !y) return false; if (x === y) return true;
  if (f === 'title' && (x.startsWith(y + ' ') || y.startsWith(x + ' '))) return true;
  return typeof sim === 'function' ? sim(a, b) >= .85 : false;
}
function vote84(pool, order) {
  const rank = id => { const i = order.indexOf(id); return i < 0 ? 99 : i; }, out = {v: {}, prov: {}, conflicts: [], score: {}};
  for (const f of FIELDS84) {
    const E = pool.map(r => ({v: f === 'authors' ? (r.authors.length ? r.authors : null) : r[f], w: (BIB84.W[r.src] || .5) * (r.mode === 'isbn' ? 1 : .7), src: r.src})).filter(e => e.v != null && e.v !== '' && !(Array.isArray(e.v) && !e.v.length));
    if (!E.length) continue;
    const G = []; for (const e of E) { const g = G.find(g => same84(f, g.best.v, e.v)); if (g) { g.s += e.w; g.e.push(e); if (e.w > g.best.w || (e.w === g.best.w && rank(e.src) < rank(g.best.src))) g.best = e; } else G.push({s: e.w, e: [e], best: e}); }
    G.sort((a, b) => b.s - a.s || rank(a.best.src) - rank(b.best.src));
    out.v[f] = G[0].best.v; out.prov[f] = [...new Set(G[0].e.map(e => e.src))];
    const tot = G.reduce((s, g) => s + g.s, 0); out.score[f] = tot ? G[0].s / tot : 0;
    if (G[1] && KEYF84.includes(f) && G[1].s >= .5 * G[0].s && f !== 'description') out.conflicts.push(f);
  }
  return out;
}
/* l'IA compare les notices et choisit ; une valeur absente de toutes les notices est refusée */
async function arbitrate84(b, pool, merged, isbn) {
  const P = pool.slice(0, 9).map((r, i) => ({i, source: name84(r.src), par: r.mode === 'isbn' ? 'ISBN' : 'titre', titre: r.title, sous_titre: r.subtitle || undefined, auteurs: r.authors, editeur: r.publisher || undefined, annee: r.year || undefined, pages: r.pages || undefined, serie: r.series || undefined, tome: r.volume || undefined, isbn: r.isbns.slice(0, 2), langue: r.lang || undefined}));
  const prompt = `Tu es bibliothécaire catalogueur. Voici des notices bibliographiques issues de bases différentes, pour le livre ${isbn ? 'd’ISBN ' + isbn : 'recherché'}${b.title ? ` « ${b.title} »` : ''}${b.author ? ` (${b.author})` : ''}.
Compare-les : regroupe les doublons, écarte celles qui décrivent un autre livre ou une autre édition, et choisis pour chaque champ la valeur la plus fiable (bibliothèques nationales d'abord pour titre/auteurs/éditeur ; l'édition qui correspond à l'ISBN pour l'année et les pages ; garde l'orthographe et la langue d'origine, accents compris).
Ne recopie QUE des valeurs présentes dans les notices, sinon null.
Notices : ${JSON.stringify(P)}
JSON : {"titre":"…","sous_titre":"… ou null","auteurs":["…"],"editeur":"…","annee":nombre,"pages":nombre,"serie":"… ou null","tome":nombre ou null,"notice_fiable":i,"doublons":[[i,j]],"ecartees":[i],"confiance":0.0,"raison":"une phrase"}`;
  const o = await gemini([{text: prompt}], {task: 'arbitrage', json: true, think: 'off', timeout: 30000, limit: 30000}) || {};
  const map = {titre: 'title', sous_titre: 'subtitle', auteurs: 'authors', editeur: 'publisher', annee: 'year', pages: 'pages', serie: 'series', tome: 'volume'};
  const drop = new Set((Array.isArray(o.ecartees) ? o.ecartees : []).map(Number)), keep = pool.filter((_, i) => !drop.has(i));
  const res = {v: {...merged.v}, prov: {...merged.prov}, conflicts: [], score: merged.score, ai: true, why: String(o.raison || '').slice(0, 240), conf: +o.confiance || 0, best: Number.isInteger(o.notice_fiable) ? o.notice_fiable : null, dups: Array.isArray(o.doublons) ? o.doublons : []};
  for (const [k, f] of Object.entries(map)) {
    let v = o[k]; if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
    if (f === 'authors' && !Array.isArray(v)) v = String(v).split(/\s*[;,]\s*/);
    const who = keep.filter(r => { const rv = f === 'authors' ? r.authors : r[f]; return rv != null && rv !== '' && same84(f, rv, v); });
    if (!who.length) continue;                       // valeur inventée : refusée, le vote est gardé
    const exactRec = who.find(r => f === 'authors' ? true : String(r[f]) === String(v));
    res.v[f] = f === 'authors' ? who[0].authors : (exactRec ? exactRec[f] : who[0][f]); res.prov[f] = [...new Set(who.map(r => r.src))];
  }
  return res;
}

/* ---------- 4. Le moteur : ISBN d'abord ---------- */
async function bib84(b, opt = {}) {
  const full = !!opt.full, step = opt.onStep || (() => {}), S = srcs84(b), order = S.map(s => s.id), recs = [], st = {};
  const run = async (s, mode, q) => {
    if (!opt.force && down84(s.id)) { st[s.id] = {skip: true, why: BIB84.st[s.id].why}; step(s.id, st[s.id]); return; }
    const t0 = performance.now();
    try { const L = mode === 'isbn' ? await s.byIsbn(q) : await s.byText(q); mark84(s.id, null);
      (L || []).filter(r => r && r.title).forEach(r => { r.src = s.id; r.mode = mode; recs.push(r); });
      st[s.id] = {n: (st[s.id]?.n || 0) + (L || []).length, ms: Math.round(performance.now() - t0)}; }
    catch (e) { mark84(s.id, e); st[s.id] = {err: BIB84.st[s.id]?.why || e.message}; }
    step(s.id, st[s.id]);
  };
  let isbn = I84.ok(b.isbn) ? I84.i13(b.isbn) : '';
  const exactOf = () => recs.filter(r => r.mode === 'isbn' && (!r.isbns.length || r.isbns.includes(isbn)));
  const agree = L => L.length >= 3 && new Set(L.map(r => norm(r.title).slice(0, 18))).size === 1;
  const isbnPass = async () => { const IS = S.filter(s => s.isbn && !st[s.id]?.isbn);
    if (full) { await pool(IS, 6, s => run(s, 'isbn', isbn)); IS.forEach(s => st[s.id] && (st[s.id].isbn = 1)); return; }
    for (let k = 0; k < IS.length; k += 3) { const batch = IS.slice(k, k + 3); await soon365(batch.map(s => run(s, 'isbn', isbn)), () => agree(exactOf()), () => exactOf().length >= 2); batch.forEach(s => st[s.id] && (st[s.id].isbn = 1)); if (agree(exactOf())) break; } };
  if (isbn) { if (opt.onIsbn) opt.onIsbn(isbn); await isbnPass(); }
  let exact = exactOf(), matches = [], faux476 = '';
  /* V4.76 : livre reconnu par son titre, et toutes les notices de cet ISBN portent un autre titre : l'ISBN est faux, on cherche par le titre */
  if (opt.titre476 && isbn && exact.length && exact.every(r => notice476(b, r.title, r.subtitle, r.authors.join(' ')) === 'faux')) { faux476 = isbn; isbn = ''; b = {...b, isbn: '', non476: [...(b.non476 || []), faux476]}; exact = []; recs.length = 0; Object.values(st).forEach(s => { delete s.isbn; }); }
  if (!exact.length && (b.title || b.series)) {
    const T = S.filter(s => s.text), q = {title: b.title ? cherche500(b) : '', author: b.author || '', series: b.series || '', volume: b.volume || null, format323: b.format323};
    const tm = r => typeof titleMatch21 === 'function' ? titleMatch21(b.title ? b : {...b, title: b.series}, r.title, r.subtitle, r.authors.join(' ')) : sim(b.title, r.title) >= .7;
    const good = () => recs.filter(r => r.mode === 'text' && tm(r) && (!b.volume || !r.volume || +r.volume === +b.volume));
    if (full) await pool(T, 3, s => run(s, 'text', q)); else await soon365(T.slice(0, 4).map(s => run(s, 'text', q)), () => false, () => good().some(r => r.isbns.length));   // V3.70 : une base lente ne retient plus les autres
    matches = genre500(b, good());
    // ISBN d'abord : l'ISBN le plus cité par les notices concordantes est revérifié dans toutes les bases
    if (!isbn) { const cnt = new Map(); matches.forEach(r => r.isbns.filter(i => !refuse476(b, i)).slice(0, 6).forEach(i => cnt.set(i, (cnt.get(i) || 0) + (BIB84.W[r.src] || .5))));
      const lang = zone84(b), pref = [...cnt].sort((a, c) => c[1] - a[1] || (zone84({isbn: c[0]}) === lang) - (zone84({isbn: a[0]}) === lang));
      if (pref.length && (pref[0][1] >= .9 || matches.length === 1)) { isbn = pref[0][0]; if (opt.onIsbn) opt.onIsbn(isbn); await isbnPass(); exact = exactOf(); } }
  }
  const poolR = exact.length ? exact : matches;
  // auteurs : formes d'autorité VIAF / IdRef (qualité + dédoublonnage)
  let authority = null; const au = (poolR[0] && poolR[0].authors[0]) || b.author;
  if (au && (full || opt.authors)) for (const s of S.filter(s => s.author)) {
    if (down84(s.id) && !opt.force) { st[s.id] = {skip: true, why: BIB84.st[s.id].why}; step(s.id, st[s.id]); continue; }
    try { const L = await s.byAuthor(au.split(',')[0]); mark84(s.id, null); st[s.id] = {n: L.length}; step(s.id, st[s.id]); const m = L.find(x => same84('authors', [x.name], [au])); if (m) { authority = {...m, src: s.id}; break; } }
    catch (e) { mark84(s.id, e); st[s.id] = {err: BIB84.st[s.id]?.why || e.message}; step(s.id, st[s.id]); }
  }
  S.filter(s => s.author && !st[s.id]).forEach(s => step(s.id, {n: 0, why: 'inutile'}));
  let merged = vote84(poolR, order);
  const needAI = poolR.length >= 2 && (merged.conflicts.length && (full || merged.conflicts.some(f => f === 'title' || f === 'authors')) || (!exact.length && new Set(poolR.map(r => norm(r.title))).size > 1 && full));
  if (needAI && cfg.key && localStorage.getItem('scanly_bib84_ai') !== '0') { step('ai', {run: true});
    try { merged = await arbitrate84(b, poolR, merged, isbn); step('ai', {n: 1}); } catch (e) { step('ai', {err: e.message}); merged.aiErr = e.message; } }
  if (authority) merged.authority = authority;
  return {faux476, isbn, exact: exact.length > 0, pool: poolR, recs, merged, st, order};
}
/* applique le résultat : champs vides seulement (sauf liste « over » choisie par l'utilisateur) */
function apply84(b, R, over = []) {
  const doute = R.faux476 && i476(b) === R.faux476 && nettoie476(b);   // V4.76
  const m = R.merged || {v: {}, prov: {}}, v = m.v, done = [];
  const put = (k, val, f, lab) => { if (val == null || val === '' || (Array.isArray(val) && !val.length)) return; const empty = b[k] == null || b[k] === '' || (k === 'title' && (b.unknown || !b.title));
    if (!empty && !over.includes(k)) return; if (!empty && String(b[k]) === String(val)) return; b[k] = val; done.push(lab || k); (b.prov84 = b.prov84 || {})[k] = (m.prov[f] || []).map(name84); };
  if (R.isbn && !I84.ok(b.isbn)) { b.isbn = R.isbn; done.push('isbn'); (b.prov84 = b.prov84 || {}).isbn = [...new Set(R.pool.filter(r => r.isbns.includes(R.isbn)).map(r => name84(r.src)))]; }
  put('title', v.title, 'title', 'titre'); put('subtitle', v.subtitle, 'subtitle', 'sous-titre'); put('author', (v.authors || []).join(', '), 'authors', 'auteur');
  put('publisher', v.publisher, 'publisher', 'éditeur'); put('year', v.year, 'year', 'année'); put('pages', v.pages, 'pages', 'pages');
  put('series', v.series, 'series', 'série'); put('volume', v.volume, 'volume', 'tome'); put('description', v.description, 'description', 'résumé');
  if (complete503(b, R.pool)) done.push('série et cycle');
  if (v.lang && !b.lang84) b.lang84 = v.lang;
  if (v.cover && (!b.cover || doute) && !b.coverManual && R.exact) { b.cover = v.cover; if (doute) delete b.coverUrl75; done.push('couverture'); (b.prov84 = b.prov84 || {}).cover = (m.prov.cover || []).map(name84); }
  if (b.title && b.unknown && done.includes('titre')) b.unknown = false;
  if (m.authority) b.authority84 = {name: m.authority.name, id: m.authority.id, src: name84(m.authority.src), url: m.authority.url};
  b.bib84 = {at: Date.now(), isbn: R.isbn || null, n: R.pool.length, src: [...new Set(R.pool.map(r => r.src))], ai: !!m.ai, why: m.why || '', exact: R.exact};
  return done;
}

/* ---------- 5. Branchements : enrichissement, ISBN, recherche web ---------- */
const on84 = () => localStorage.getItem('scanly_bib84') !== '0';
{ const en0 = enrich;
  enrich = async function (b) {
    if (b && on84() && (I84.ok(b.isbn) || b.title)) { try { const R = await bib84(b, {titre476: !!b.title && !b.unknown && autorite476(b) === 'titre', onIsbn: i => ahead365(b, i)}); apply84(b, R); } catch (e) { console.warn('LibraID V2.84 moteur', e); } }
    return b && b.title ? en0.apply(this, arguments) : b;
  }; }
{ const lk0 = isbnLookup;
  isbnLookup = async function (isbn) {
    const r = await lk0.apply(this, arguments);
    if (!on84() || !r || !I84.ok(r.isbn || isbn)) return typeof complete322 === 'function' && r ? complete322(r, isbn, arguments[1], arguments[2] || {}) : r;
    try { if (typeof arguments[1] === 'function') arguments[1]('Bibliothèques nationales…');   // V3.32 : étape affichée
      const tmp = {isbn: r.isbn || isbn, title: r.title || '', author: r.author || ''}, R = await bib84(tmp, {});
      if (R.pool.length) { const before = {...tmp}; apply84(tmp, R);
        ['title', 'subtitle', 'author', 'publisher', 'year', 'pages', 'series', 'volume', 'description'].forEach(k => { if ((r[k] == null || r[k] === '') && tmp[k] != null && tmp[k] !== '' && tmp[k] !== before[k]) r[k] = tmp[k]; });
        if (!r.cover && tmp.cover) r.cover = tmp.cover;
        r.sources = [...new Set([...(r.sources || []), ...R.pool.map(x => name84(x.src))])]; r.prov84 = tmp.prov84; r.bib84 = tmp.bib84; } } catch (e) { console.warn('LibraID V2.84 ISBN', e); }
    return typeof complete322 === 'function' ? complete322(r, isbn, arguments[1], arguments[2] || {}) : r;   // V3.22 : couverture lue + web si les bases n'ont rien
  }; }
/* recherche web IA : sites classés selon le pays de l'édition (et WorldCat) */
if (typeof web80 === 'function') { const w0 = web80;
  web80 = async function (b) { WEB84.cur = b; try { return await w0.apply(this, arguments); } finally { WEB84.cur = null; } }; }
const WEB84 = {cur: null};
if (typeof geminiWeb80 === 'function') { const g0 = geminiWeb80;
  geminiWeb80 = function (prompt) {
    const b = WEB84.cur;
    if (b && typeof prompt === 'string') {
      const z = zone84(b), L = sites84(b).slice(0, 12).join(', ');
      prompt = prompt.replace(/\(site de l'éditeur, Fnac, Cultura, Decitre, Leslibraires\.fr, Amazon\.fr, BnF…\)/, `(dans cet ordre de pertinence : ${L}…)`);
      if (z !== 'fr') prompt = prompt.replace(/prix public neuf en France fixé par l'éditeur \(nombre, ex\. 32\)/, 'prix public neuf de cette édition dans son pays, converti en euros (nombre)');
    }
    return g0.call(this, prompt);
  }; }
/* fiche ouverte après l'arrivée du livre : les champs remplis par le moteur suivent aussi les doublons (V2.83) */

/* ---------- 6. Reconnaissance IA automatique des tranches ---------- */
const AUTO84 = {q: [], running: false, n: 0, ok: 0, timer: null, session: 0, pauseKey: 'scanly_auto84_pause'};
const autoOn84 = () => localStorage.getItem('scanly_auto84') !== '0';
const conf84 = b => { const c = b.scanConfidence ?? b.confidence; return c == null || c === '' ? null : +c; };
const cand84 = b => !!(b && !b.wish && books.includes(b) && (hasImg360(b, 'spineImg') || b.quad) && !b.ai84 && (b.ai84n || 0) < 3 && !b.reviewValidated
  && (b.unknown || !b.title || (conf84(b) != null && conf84(b) < .6 && !b.reviewReadAt)));
/* V4.54 : une panne ou un quota épuisé n'est pas un livre illisible ; les livres écartés à tort reviennent dans la file */
const PANNE454 = /quota|limite de débit|momentanément|trop de temps|connexion à l'ia/i;
function todo84() { books.forEach(b => { if (b.ai84 && b.ai84.err && PANNE454.test(b.ai84.err)) { delete b.ai84; delete b.ai84n; } }); return books.filter(cand84); }
function queue84(ids, delay = 2500) {
  ids.forEach(id => { if (!AUTO84.q.includes(id)) AUTO84.q.push(id); });
  clearTimeout(AUTO84.timer); AUTO84.timer = setTimeout(() => { ACT332.bg++; run84().finally(() => { ACT332.bg--; }); }, delay);   /* V4.34 : travail de fond, sans bandeau dans la fiche */
}
async function save84(b) {
  const J = typeof J70 !== 'undefined' ? J70.J : null; if (J) J.tait(b.id);   // action automatique : pas dans ↶
  try { b.updatedAt = Date.now(); await DB.put('books', b); } finally { if (J) J.rend(b.id); }
}
/* V3.70 : travail à la chaîne. Avant : lire 4 tranches, compléter les 4 fiches une par une, attendre, puis lire les 4 suivantes.
   Maintenant les lectures s'enchaînent (2 files, une seule dès que l'IA demande de ralentir) pendant que les fiches des livres
   déjà lus se complètent à côté (4 à la fois : bases, couverture, puis dos), et les images du lot suivant sont préparées pendant
   que l'IA répond. Les deux files avancent chacune dans des livres voisins : l'indice « voisins déjà lus » est conservé. */
async function run84() {
  if (AUTO84.running || !AUTO84.q.length) return;
  if (!cfg.key || !autoOn84()) return;
  if (+localStorage.getItem(AUTO84.pauseKey) > Date.now()) return;
  AUTO84.running = true; const total = AUTO84.q.length; let k = 0, lus = 0, lastR = 0,   // V4.60 : k = envoyées à l'IA, lus = réponses reçues (seul nombre affiché)
    stop = false, inCall = 0;
  const pill = t => { try { bgPill(t); } catch (e) {} };
  const show = () => pill(`<span class="spin"></span> ${esc(t84('IA tranches'))} ${lus}/${Math.max(total, k)} · ${AUTO84.ok} ${esc(t84('reconnue(s)'))}`);
  const refresh = force => { const now = performance.now(); if (force || now - lastR > 3000) { lastR = now; try { if (!drag && !pan && !$('#drawer').classList.contains('on')) renderAll(); } catch (e) {} } };
  let seen = PERF.waitMs, slow = false; const slowed = () => { if (PERF.waitMs > seen) slow = true; seen = PERF.waitMs; return slow; }, comp = [], sem = sem365(4);
  /* V3.28 : les tranches partent par lots (scanly_auto84_lot, 4 par défaut) dans UNE demande à l'IA :
     4 fois moins d'appels (le quota gratuit compte les appels), même consigne et même jugement qu'à l'unité. */
  const lot = clamp(+localStorage.getItem('scanly_auto84_lot') || 4, 1, 6), gap = +localStorage.getItem('scanly_auto84_gap') || 800;
  const from = w => (w && AUTO84.q.length > 2 * lot ? AUTO84.q.length >> 1 : 0);
  const pick = w => { const L = []; let i = from(w); while (AUTO84.q.length && L.length < lot) { if (i >= AUTO84.q.length) i = 0; const id = AUTO84.q.splice(i, 1)[0], b = books.find(x => x.id === id); if (cand84(b)) L.push(b); } return L; };
  const back = L => { AUTO84.q.unshift(...L.map(b => b.id)); k -= L.length; stop = true; };
  /* une lecture : sûre → appliquée tout de suite, fiche complétée à côté ; faible → vérifiée (bases, puis relecture seule) à côté aussi */
  const finish = (b, r, n) => comp.push(sem(async () => {
    if (weak365(r)) { r = await better365(b, r, n); if (!books.includes(b)) return; if (read84(b, r)) AUTO84.ok++; await save84(b); }
    if (b.ai84 && b.ai84.applied && books.includes(b)) { await fill84(b, r); if (books.includes(b)) await save84(b); }
    if (AUTO84.running) show(); refresh(); }).catch(e => console.warn('LibraID V3.70 fiche', e)));
  const lane = async w => {
    while (AUTO84.q.length && !stop) {
      if (!cfg.key || !autoOn84()) break;
      if (w && slowed()) break;   // l'IA limite le débit : une seule file
      const L = pick(w); if (!L.length) continue;
      k += L.length; show();
      try { const ask = identifyMany49(L, 'tranche.auto'); inCall++;
        ask.catch(() => {}).then(() => { inCall--; });
        setTimeout(() => { if (inCall && !stop) prep365(AUTO84.q.slice(from(w), from(w) + lot)); }, 400);
        const R = await ask; lus += L.length;
        for (const b of L) { const r = R.get(b.id); if (!books.includes(b)) continue;
          if (!r) { b.ai84n = (b.ai84n || 0) + 1; if (b.ai84n >= 3) b.ai84 = {at: Date.now(), err: 'non lu'}; await save84(b); continue; }
          if (!weak365(r)) { if (read84(b, r)) AUTO84.ok++; await save84(b); }
          finish(b, r, L.length); }
        show(); refresh(); }
      catch (e) { const m = String(e.message || '');
        if (VENTEIA488 && IA.stop()) { if (!stop) toast(m, 8000); localStorage.setItem(AUTO84.pauseKey, String(Date.now() + 36e5)); back(L); break; }   // V4.0 : forfait épuisé ou code refusé
        if (/journalier|per ?day|daily/i.test(m)) { if (!stop) toast(t84('Reconnaissance IA des tranches en pause : quota Gemini du jour atteint. Elle reprendra toute seule plus tard.'), 8000); localStorage.setItem(AUTO84.pauseKey, String(IA.quotaFin() || Date.now() + 6 * 3600000)); back(L); break; }
        if (/Plafond/i.test(m)) { const t = new Date(); t.setHours(24, 5, 0, 0); if (!stop) toast(t84('Reconnaissance IA des tranches en pause : plafond IA du jour atteint (Paramètres › Intelligence artificielle). Reprise demain.'), 8000); localStorage.setItem(AUTO84.pauseKey, String(t.getTime())); back(L); break; }
        if (/Clé API|API key/i.test(m)) { back(L); break; }
        if (/quota|limite de débit/i.test(m)) { back(L); localStorage.setItem(AUTO84.pauseKey, String(Date.now() + 10 * 60000)); setTimeout(() => queue84([], 100), 602000); break; }   // V4.54 : limite à la minute qui dure : 10 min de pause, aucun livre écarté
        lus += L.length; for (const b of L) { b.ai84n = (b.ai84n || 0) + 1; if (b.ai84n >= 3) b.ai84 = {at: Date.now(), err: m.slice(0, 120)}; if (books.includes(b)) await save84(b); } show(); }
      AUTO84.n += L.length; if (AUTO84.q.length) await sleep(gap);
    } };
  try { await Promise.all([lane(0), AUTO84.q.length > lot ? sleep(300).then(() => lane(1)) : null]); await Promise.all(comp); }
  finally { AUTO84.running = false; }
  refresh(true);
  if (k) { pill(`${AUTO84.ok} ${esc(t84('tranche(s) reconnue(s) par l’IA'))}`); setTimeout(() => { if (!AUTO84.running) pill(''); }, 10000);
    toast(`${t84('Reconnaissance IA des tranches terminée')} : ${AUTO84.ok}/${k}`, 6000); AUTO84.ok = 0; }
  if (AUTO84.q.length && !AUTO84.running && autoOn84() && cfg.key && !(+localStorage.getItem(AUTO84.pauseKey) > Date.now())) queue84([], 4000);
}
/* applique une lecture IA : sûre -> appliquée (puis moteur bibliographique) ; douteuse -> proposition gardée */
function read84(b, r) {
  const o = r.o || {}; b.ai84 = {at: Date.now(), lu: r.lu || '', conf: Math.round((r.conf || 0) * 100) / 100, trust: !!r.trust, titre: o.titre || null, auteur: o.auteur || null, serie: o.serie || null, tome: parseInt(o.tome) || null, why: r.contra ? 'voisins' : r.noRead ? 'illisible' : ''};
  if (!r.trust || !o.titre) return false;
  if (b.sur478) { b.ai84.applied = true; return false; }   // V4.78 : identité confirmée par l'utilisateur
  if (pris478(b, o)) { b.ai84.why = 'double'; return false; }   // un autre livre confirmé porte déjà ce tome : simple proposition
  const set = () => { b.title = String(o.titre).trim(); if (o.auteur) b.author = o.auteur; const s503 = o.serie || serieLue503(r.lu || ''); if (s503) b.series = s503; Object.assign(b, avecCycle503(o, r.lu)); if (parseInt(o.tome)) b.volume = parseInt(o.tome); if (o.editeur && !b.publisher) b.publisher = o.editeur;
    if ((!b.type || b.type === 'Autre') && TYPES.includes(o.type)) b.type = o.type; b.unknown = false; b.scanConfidence = r.conf; b.ai84.applied = true; };
  if (b.unknown || !b.title) set();
  else if (sim(b.title, o.titre) >= .8 || norm(b.title) === norm(o.titre)) { b.scanConfidence = Math.max(conf84(b) || 0, r.conf); b.ai84.confirmed = true; }
  else if (r.conf >= .8 && (conf84(b) || 0) < .5) { b.prevScan84 = {title: b.title, author: b.author, series: b.series, volume: b.volume}; set(); }
  else return false;
  return !!(b.ai84.applied || b.ai84.confirmed);
}
/* la fiche d'un livre reconnu : bases de livres + couverture ; un titre lu ET connu des bases n'est plus « incertain » */
async function fill84(b, r) {
  try { await (b.prevScan84 && b.ai84.applied ? suite477(b) : enrich(b)); } catch (e) {}   // V4.77 : titre corrigé = couverture et ISBN de l'ancien titre revus
  if (known365(b, r)) { b.scanConfidence = Math.max(conf84(b) || 0, .8); b.ai84.known = b.bib84.src; }
}
async function take84(b, r) { const ok = read84(b, r); if (b.ai84.applied) await fill84(b, r); return ok; }
/* tout livre arrivé avec une tranche non reconnue entre dans la file (photo d'étagère, rafale, séparation…) */
{ const pm0 = DB.putMany.bind(DB);
  DB.putMany = async function (store, items) {
    const r = await pm0(store, items);
    try { if (store === 'books' && Array.isArray(items)) saved365(items); } catch (e) {}   // V3.70 : fiche, couverture et dos trouvés pendant la vérification
    try { if (store === 'books' && Array.isArray(items) && autoOn84()) { const now = Date.now(), L = items.filter(b => b && (now - (b.addedAt || 0) < 120000) && !b.ai84 && (hasImg360(b, 'spineImg') || b.quad) && (b.unknown || !b.title || (conf84(b) != null && conf84(b) < .6)));
      if (L.length) queue84(L.map(b => b.id)); } } catch (e) {}
    return r;
  }; }
/* au démarrage : les tranches restées sans lecture IA (bibliothèque existante), 40 par session */
setTimeout(async () => { try { if (!cfg.key || !autoOn84() || typeof books === 'undefined') return; await pret461(); /* V4.61 */ const L = pasAutre461(todo84()).slice(0, 40); if (L.length) queue84(L.map(b => b.id), 100); } catch (e) {} }, navigator.webdriver ? 600000 : 15000);

/* ---------- 7. Fiche : « Notice » › Moteur bibliographique ---------- */
function openBib84(b) {
  if (!b) return;
  const S = srcs84(b), row = s => `<tr data-s84="${s.id}"><td>${esc(s.name)}</td><td class="hint" data-st84>${s.web ? esc(t84('via la recherche web IA (clé OCLC payante pour l’accès direct)')) : down84(s.id) ? '⚠︎ ' + esc(t84(BIB84.st[s.id].why || '')) : '…'}</td></tr>`;
  openModal(`<div class="dhead"><h3>${esc(t84('Moteur bibliographique'))}</h3><button class="x" data-close>×</button></div><div class="mbody" id="bib84">
    <p class="hint">${esc(t84('ISBN d’abord, puis titre et auteur. Les notices de toutes les bases sont comparées ; en cas de désaccord, l’IA choisit la plus fiable. Chaque champ indique ses sources.'))}</p>
    <table class="t84"><tbody>${S.map(row).join('')}<tr data-s84="ai"><td>${esc(t84('Arbitrage IA'))}</td><td class="hint" data-st84>—</td></tr></tbody></table>
    <div id="res84"><p class="hint"><span class="spin"></span> ${esc(t84('Recherche dans les bases…'))}</p></div></div>`);
  const st = (id, s) => { const td = document.querySelector(`#bib84 [data-s84="${id}"] [data-st84]`); if (!td) return;
    td.textContent = s.run ? t84('comparaison…') : s.why === 'inutile' ? '— ' + t84('pas nécessaire (auteur déjà confirmé)') : s.skip ? '⚠︎ ' + t84(s.why || 'mise de côté') : s.err ? '⚠︎ ' + t84(s.err) : s.n ? '✓ ' + s.n + ' ' + t84('notice(s)') + (s.ms ? ` · ${s.ms} ms` : '') : '— ' + t84('rien trouvé'); };
  bib84(b, {full: true, force: true, onStep: st}).then(R => show84(b, R)).catch(e => { const d = $('#res84'); if (d) d.innerHTML = `<p class="hint">⚠︎ ${esc(e.message)}</p>`; });
}
function show84(b, R) {
  const box = $('#res84'); if (!box) return;
  const v = R.merged.v, P = R.merged.prov, lab = {title: 'Titre', subtitle: 'Sous-titre', authors: 'Auteur', publisher: 'Éditeur', year: 'Année', pages: 'Pages', series: 'Série', volume: 'Tome'}, key = {authors: 'author'};
  const rows = Object.keys(lab).filter(f => v[f] != null && v[f] !== '' && !(Array.isArray(v[f]) && !v[f].length)).map(f => { const k = key[f] || f, val = Array.isArray(v[f]) ? v[f].join(', ') : String(v[f]), cur = b[k] == null ? '' : String(b[k]), diff = cur && norm(cur) !== norm(val);
    return `<tr><td><label><input type="checkbox" data-f84="${k}" ${!cur || (b.unknown && k === 'title') ? 'checked' : ''}${!diff && cur ? ' disabled' : ''}> ${esc(t84(lab[f]))}</label></td><td data-no-i18n><b>${esc(val)}</b>${diff ? `<br><small class="hint">${esc(t84('actuel'))} : ${esc(cur)}</small>` : ''}</td><td class="hint" data-no-i18n>${esc((P[f] || []).map(name84).join(', '))}</td></tr>`; }).join('');
  box.innerHTML = !R.pool.length ? `<p class="hint">${esc(t84('Aucune base ne connaît ce livre. Essayez « Chercher sur le web » dans la Notice.'))}</p>`
    : `<p class="hint">${R.isbn ? 'ISBN ' + esc(R.isbn) + ' · ' : ''}${R.pool.length} ${esc(t84('notice(s) retenue(s)'))} ${R.exact ? esc(t84('(par l’ISBN)')) : esc(t84('(par le titre)'))}${R.merged.ai ? ' · ' + esc(t84('choix de l’IA')) + (R.merged.why ? ' : ' + esc(R.merged.why) : '') : ''}${R.merged.authority ? ` · ${esc(t84('auteur'))} : ${esc(R.merged.authority.name)} (${esc(name84(R.merged.authority.src))})` : ''}</p>
      <table class="t84 r84"><thead><tr><th></th><th>${esc(t84('Fiche la plus fiable'))}</th><th>${esc(t84('Sources'))}</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="btns"><button type="button" class="btn p" id="ap84">${esc(t84('Appliquer les champs cochés'))}</button></div>`;
  const ap = $('#ap84'); if (ap) ap.addEventListener('click', async () => {
    const over = [...document.querySelectorAll('#bib84 [data-f84]:checked')].map(e => e.dataset.f84);
    const isNew = !books.some(x => x.id === b.id), done = apply84(b, R, over);
    if (!isNew) await saveBook(b);
    closeModal();
    try { if (typeof ficheShows79 === 'function' && ficheShows79(b) && typeof syncForm80 === 'function') { ['#eTitle', '#eAuthor', '#ePub', '#eYear', '#ePages', '#eSeries', '#eVol'].forEach(sel => { const el = $('#dBody ' + sel); if (el) el.value = ''; }); syncForm80(b); const map = {series: '#eSeries', volume: '#eVol'}; for (const [k, s] of Object.entries(map)) { const el = $('#dBody ' + s); if (el && b[k] != null) el.value = b[k]; } } } catch (e) {}
    if (!isNew) try { renderAll(); } catch (e) {}
    toast(done.length ? `${t84('Fiche complétée')} : ${done.map(t84).join(', ')}` : t84('Rien à changer : la fiche est déjà à jour.'), 5000);
  });
}
function fiche84(b) {
  const body = $('#dBody'); if (!body || $('#dBody #bBib84')) return;
  const box = body.querySelector('.fsub20 .btns') || body.querySelector('.fsub20'); if (!box) return;
  const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn s sm'; bt.id = 'bBib84'; bt.textContent = t84('Moteur bibliographique (toutes les bases)');
  bt.addEventListener('click', () => openBib84(b)); box.appendChild(bt);
}
{
  ficheApres(function (idOrBook, isNew) {
  try { const b = isNew ? idOrBook : books.find(x => x.id === (idOrBook && idOrBook.id || idOrBook)); if (b) fiche84(b); } catch (e) { console.warn('LibraID V2.84 fiche', e); }
}); }
if (typeof TOOLS58 !== 'undefined' && !TOOLS58.notice.includes('#bBib84')) { const i = TOOLS58.notice.indexOf('#bWeb80'); TOOLS58.notice.splice(i >= 0 ? i + 1 : TOOLS58.notice.length, 0, '#bBib84'); }
if (typeof NOTICE78 !== 'undefined' && !NOTICE78.includes('#bBib84')) NOTICE78.push('#bBib84');
if (typeof LAB78 !== 'undefined') LAB78.bBib84 = 'Moteur bibliographique (toutes les bases)';
if (typeof ICON60 !== 'undefined') ICON60.bib84 = '<path d="M4 4h7v16H4zM13 4h3v8"/><circle cx="17" cy="16" r="3"/><path d="M19.2 18.2 21 20"/>';
if (typeof IC60 !== 'undefined') IC60.bBib84 = 'bib84';

/* ---------- 8. Paramètres ---------- */
function openBibSettings84() {
  const u = userOrder84(), ord = u || DEF84, off = off84();
  const st = id => { const s = SRC84.find(x => x.id === id); if (s.web) return t84('via la recherche web IA'); const x = BIB84.st[id]; if (!x) return '—'; if (x.until && x.until > Date.now()) return '⚠︎ ' + t84(x.why || ''); return x.ok ? '✓ ' + t84('répond') : x.why ? '⚠︎ ' + t84(x.why) : '—'; };
  openModal(`<div class="dhead"><h3>${esc(t84('Moteur bibliographique'))}</h3><button class="x" data-close>×</button></div><div class="mbody" id="set84">
   <label class="enhance-line"><input type="checkbox" id="auto84" ${autoOn84() ? 'checked' : ''}> ${esc(t84('Reconnaissance IA automatique des tranches non reconnues (en arrière-plan)'))}</label>
   <p class="hint">${todo84().length} ${esc(t84('tranche(s) en attente'))}${AUTO84.running ? ' · ' + esc(t84('en cours')) : ''}${+localStorage.getItem(AUTO84.pauseKey) > Date.now() ? ' · ' + esc(t84('en pause (quota du jour)')) : ''} <button type="button" class="btn s sm" id="run84">${esc(t84('Lancer maintenant'))}</button></p>
   <label class="enhance-line"><input type="checkbox" id="on84" ${on84() ? 'checked' : ''}> ${esc(t84('Vérifier chaque livre dans toutes les bases (ISBN d’abord)'))}</label>
   <label class="enhance-line"><input type="checkbox" id="ai84" ${localStorage.getItem('scanly_bib84_ai') !== '0' ? 'checked' : ''}> ${esc(t84('L’IA compare les notices en cas de désaccord'))}</label>
   <h4>${esc(t84('Sources, de la plus pertinente à la moins pertinente'))}</h4>
   <p class="hint">${esc(t84(u ? 'Ordre personnalisé.' : 'Ordre automatique : les bibliothèques nationales du pays de l’édition passent en tête.'))}</p>
   <ol class="o84">${ord.filter(id => id !== 'gb' || !src379()).map(id => `<li data-o84="${id}"><label><input type="checkbox" data-on84="${id}" ${off.has(id) ? '' : 'checked'}> ${esc(name84(id))}</label> <small class="hint" data-no-i18n>${esc(st(id))}</small><span class="mv84"><button type="button" class="btn s sm" data-up84="${id}" aria-label="↑">↑</button><button type="button" class="btn s sm" data-dn84="${id}" aria-label="↓">↓</button></span></li>`).join('')}</ol>
   <div class="btns"><button type="button" class="btn g sm" id="test84">${esc(t84('Tester les sources'))}</button><button type="button" class="btn s sm" id="reset84">${esc(t84('Ordre automatique'))}</button></div>
   <p class="hint" id="testMsg84" aria-live="polite"></p>
   <label class="l">${esc(t84('Clé Europeana (facultative)'))}</label><input class="fld" id="eu84" value="${esc(localStorage.getItem('scanly_europeana84') || '')}" placeholder="api2demo" autocomplete="off" autocapitalize="off" spellcheck="false">
   <label class="l">${esc(t84('Sites de recherche web, du plus pertinent au moins pertinent (un par ligne ; vide = selon le pays de l’édition)'))}</label>
   <textarea class="fld" id="sites84" rows="6" placeholder="${esc(SITES84.fr.join('\n'))}" data-no-i18n>${esc(localStorage.getItem('scanly_sites84') || '')}</textarea>
   <div class="btns"><button type="button" class="btn p" id="save84">${esc(t84('Enregistrer'))}</button></div></div>`);
  const root = $('#set84');
  const cur = () => [...root.querySelectorAll('[data-o84]')].map(li => li.dataset.o84);
  root.addEventListener('click', e => {
    const up = e.target.closest('[data-up84]'), dn = e.target.closest('[data-dn84]');
    if (up || dn) { const li = (up || dn).closest('li'), sib = up ? li.previousElementSibling : li.nextElementSibling; if (sib) { if (up) sib.before(li); else sib.after(li); } localStorage.setItem('scanly_bib84_order', JSON.stringify(cur())); return; }
  });
  $('#reset84').addEventListener('click', () => { localStorage.removeItem('scanly_bib84_order'); openBibSettings84(); });
  $('#run84').addEventListener('click', () => { localStorage.removeItem(AUTO84.pauseKey); if (!cfg.key) { toast(IA.why('Ajoutez votre clé Gemini (Paramètres) pour la reconnaissance IA.'), 5000); return; } const L = todo84(); if (!L.length) { toast(t84('Aucune tranche en attente.')); return; } queue84(L.map(b => b.id), 50); toast(`${L.length} ${t84('tranche(s) en cours de reconnaissance en arrière-plan')}`, 4000); });
  $('#test84').addEventListener('click', async () => {
    const msg = $('#testMsg84'), probe = {isbn: '9782070612758', title: 'Le Petit Prince', author: 'Antoine de Saint-Exupéry'}; msg.innerHTML = '<span class="spin"></span> ' + esc(t84('Test en cours…'));
    const off = off84(); let ok = 0, n = 0;
    await pool(SRC84.filter(s => !s.web && !off.has(s.id)), 4, async s => { n++; try { const L = s.author ? await s.byAuthor('Saint-Exupéry') : await s.byIsbn(probe.isbn); mark84(s.id, null); if (L.length) ok++; } catch (e) { mark84(s.id, e); }
      const sm = root.querySelector(`[data-o84="${s.id}"] small`); if (sm) sm.textContent = st(s.id); });
    msg.textContent = `${ok}/${n} ${t84('sources répondent depuis cet appareil.')}`;
  });
  $('#save84').addEventListener('click', () => {
    localStorage.setItem('scanly_auto84', $('#auto84').checked ? '1' : '0'); localStorage.setItem('scanly_bib84', $('#on84').checked ? '1' : '0'); localStorage.setItem('scanly_bib84_ai', $('#ai84').checked ? '1' : '0');
    localStorage.setItem('scanly_bib84_off', JSON.stringify([...root.querySelectorAll('[data-on84]')].filter(c => !c.checked).map(c => c.dataset.on84)));
    const eu = $('#eu84').value.trim(); if (eu) localStorage.setItem('scanly_europeana84', eu); else localStorage.removeItem('scanly_europeana84');
    const si = $('#sites84').value.trim(); if (si) localStorage.setItem('scanly_sites84', si); else localStorage.removeItem('scanly_sites84');
    closeModal(); toast(t84('Moteur bibliographique enregistré'));
    if ($('#auto84') && autoOn84()) { const L = todo84(); if (L.length && cfg.key) queue84(L.slice(0, 40).map(b => b.id), 3000); }
  });
}
{ const os0 = typeof openSettings === 'function' ? openSettings : null;
  if (os0) openSettings = function () {
    const r = os0.apply(this, arguments);
    try { const anchor = $('#pWeb80') || $('#pCov'); if (anchor && !$('#pBib84')) {
        anchor.insertAdjacentHTML('afterend', `<button class="btn g" id="pBib84" title="${esc(t84('Bases interrogées, ordre de pertinence, reconnaissance IA automatique des tranches'))}">${esc(t84('Moteur bibliographique'))}</button>`);
        $('#pBib84').addEventListener('click', () => { try { closeModal(); } catch (e) {} openBibSettings84(); });
      } } catch (e) { console.warn('LibraID V2.84 paramètres', e); }
    return r;
  }; }

/* ---------- Styles ---------- */
(function () { const s = document.createElement('style'); s.id = 'css84';
  s.textContent = '.t84{width:100%;border-collapse:collapse;font-size:.8125rem;margin:6px 0}.t84 td,.t84 th{padding:5px 6px;border-bottom:1px solid rgba(127,127,127,.18);vertical-align:top;text-align:left}.t84 td:first-child{white-space:nowrap}'
    + '.r84 td:nth-child(2){word-break:break-word}.o84{padding-left:22px;margin:6px 0}.o84 li{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid rgba(127,127,127,.15)}.o84 li label{flex:1 1 55%}.o84 small{flex:1 1 100%;order:3;margin-top:-4px}.mv84{display:flex;gap:4px;margin-left:auto}.mv84 .btn{min-width:36px;min-height:32px}'
    + '#sites84{min-height:110px;font:.8125rem/1.4 var(--fB, system-ui)}@media (max-width:520px){.t84 td:first-child{white-space:normal}.t84{font-size:.75rem}}';
  document.head.appendChild(s); })();

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    if (!all.some(p => p.k84)) {
      const add = T.find(t => t.k === 'add') || T[0];
      const i = add.topics.findIndex(p => p.k80);
      add.topics.splice(i < 0 ? add.topics.length : i + 1, 0,
        {k84: true, t: 'Reconnaissance IA automatique des tranches', s: 'Plus besoin de lancer « Identifier avec l’IA »', v: ['4.60', '2.84'],
          kw: 'reconnaissance automatique ia tranche non reconnu arriere plan fond identifier quota gemini file attente',
          steps: [
            {x: 'Après « Ajouter » (photo d’étagère, rafale guidée), chaque tranche non reconnue ou lue avec moins de 60 % de confiance est relue toute seule en arrière-plan par l’IA, par petits lots : même lecture que le bouton « Identifier avec l’IA » de la fiche (tranche agrandie, tournée, avec ses voisins). La pastille en haut indique l’avancement.', sel: ['#bgJob', '#viewport']},
            {x: 'Dans la pastille, le premier nombre compte les tranches déjà lues par l’IA. 0/4 qui tourne : quatre tranches sont envoyées, la réponse arrive.', sel: ['#bgJob', '#viewport']},
            {x: 'Une lecture sûre est appliquée puis la fiche est complétée par le moteur bibliographique ; une lecture douteuse reste à vérifier (fiche › « Identifier avec l’IA »). Si le quota Gemini du jour est atteint, la file se met en pause et reprend plus tard. Réglage et « Lancer maintenant » : Paramètres › Moteur bibliographique.', prep: async () => { if (typeof openSettings === 'function') { openSettings(); H51.modal = true; await wait51(300); $('#pBib84')?.scrollIntoView({block: 'center'}); } }, sel: ['#pBib84', '#mbox']}]},
        {k84b: true, t: 'Moteur bibliographique mondial', s: 'Toutes les grandes bases, ISBN d’abord, l’IA compare', v: ['2.84'],
          kw: 'moteur bibliographique bases notices isbn open library google books bnf wikidata internet archive crossref data.bnf viaf idref europeana worldcat sudoc library of congress dnb sources provenance fiable doublons',
          steps: [
            {x: 'Chaque livre est vérifié d’abord par son ISBN dans Google Books, Open Library, Wikidata, la BnF, data.bnf.fr, le Sudoc, la Library of Congress, la Deutsche Nationalbibliothek, Internet Archive, Crossref et Europeana ; VIAF et IdRef donnent la forme officielle du nom de l’auteur ; WorldCat et les libraires passent par la recherche web IA. Sans ISBN, le titre et l’auteur retrouvent l’ISBN, qui est ensuite revérifié partout.', prep: () => zoomMenu62('notice'), sel: ['#zoom55 .z60-item[data-t58="bBib84"]', '#zoom55 .z60-menu']},
            {x: 'Les doublons sont regroupés et chaque champ est voté selon la fiabilité de la base ; en cas de désaccord, l’IA compare les notices et choisit la plus fiable, sans rien inventer. La fenêtre « Moteur bibliographique » (Notice) montre la source de chaque champ et laisse cocher ce qu’il faut remplacer.'},
            {x: 'Paramètres › Moteur bibliographique : ordre des sources (par défaut, les bibliothèques nationales du pays de l’édition en tête), sources activées, « Tester les sources » depuis votre appareil, et liste des sites de recherche web classés du plus pertinent au moins pertinent.', prep: async () => { if (typeof Z55 !== 'undefined' && Z55.open && typeof closeZoom55 === 'function') closeZoom55(); if (typeof closeDrawer === 'function') closeDrawer(); if (typeof openSettings === 'function') { openSettings(); H51.modal = true; await wait51(300); $('#pBib84')?.scrollIntoView({block: 'center'}); } }, sel: ['#pBib84', '#mbox']}]});
    }
    return T;
  });
}
