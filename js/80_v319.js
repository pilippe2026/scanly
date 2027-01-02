/* =====================================================================
   SCANIBOOK V3.19 – ISBN RETROUVÉS À LA BnF (SANS IA) : COUVERTURES ET DOS
   V3.20 : un tome qui a son propre titre doit correspondre au titre de la notice (own320/titleOk320) :
   « Pour Maria — El Cascador » (XIII, tome 6 dans la fiche) ne prend plus la couverture du tome 6.
   Retour réel (9 déc. 2026, bibliothèque synchronisée V3.18 : 586 livres) :
   - « La Quête du Temps, Tome 3 » (Lise Barrow) toujours sans couverture ;
   - « quasiment aucun dos » : 21 dos + 18 à confirmer pour 363 livres avec ISBN.
   Causes vérifiées :
   1. La BnF CONNAÎT ce livre (notice ark:/12148/cb47627535m) : titre « Discordances »,
      collection « La quête du temps ; temps 3 », ISBN 978-2-9591631-3-5, Lise Barrow, 2024.
      Mais l'application cherchait à la BnF le titre « La Quête du Temps, Tome 3 » avec TOUS
      ses mots (« Tome », « 3 ») → 0 notice. Le tome n'est jamais le titre de la notice.
   2. La recherche web par l'IA (V3.05/V3.07) dépend du quota Gemini : il est épuisé sur
      l'appareil (« Quota atteint pour gemini-3.5-flash-lite » noté sur plusieurs fiches).
   3. Le dos ne se cherche que par ISBN : 223 livres sur 586 n'ont pas d'ISBN → jamais de dos.
      Pour ceux qui en ont un, seules les fiches produit E.Leclerc ont donné des dos (les 18
      trouvés) ; c'est une limite des sources gratuites, pas une panne.
   Maintenant (sans IA, sans quota) :
   - isbn319 : recherche BnF par SÉRIE (ou titre sans « tome N ») + nom de l'auteur, puis choix
     de la notice dont la collection porte le même numéro de tome (225/461 $v). Hors série :
     seulement si UNE seule notice correspond (titre + auteur), sinon rien ;
   - au clic « Chercher la couverture » (fiche, livre 3D, À vérifier, relance en masse) : cette
     étape passe AVANT l'IA ; l'ISBN trouvé donne la couverture (Amazon, Open Library, BnF) ;
   - en arrière-plan, au repos, un livre à la fois : les livres sans ISBN reçoivent celui de la
     BnF (avec la couverture si elle manque) ; leur dos peut alors être cherché ;
   - la fiche est corrigée d'après la notice (éditeur, année, sous-titre) ; ↶ annule au clic ;
   - Paramètres › dos : nombre de livres sans ISBN et d'ISBN complétés par la BnF.
   ===================================================================== */
'use strict';
const t319 = s => (typeof T28 === 'function' ? T28(s) : s);
const ISBN319 = {on: () => localStorage.getItem('scanly_isbn319on') !== '0', FAIL: 'scanly_isbn319fail', RETRY: 30 * 864e5, busy: false, found: 0, tried: 0, timer: 0, last: null};
const num319 = v => { if (v == null || v === '') return null; if (typeof v === 'number') return v; const m = /(\d+)/.exec(String(v)); return m ? +m[1] : null; };
const valid319 = b => SCANLY_SOURCES.validISBN(String(b && b.isbn || '').replace(/[^0-9X]/gi, ''));
function base319(b) {
  const t = chiffres500(lire506(b).serie || b.title).replace(/[,;:.\-–—(]*\s*\b(tome|temps|t\.?|vol\.?|volume|livre|épisode|episode|partie|cycle)\s*(?:\d+|[ivx]+)\b.*$/i, '').replace(/\s+\d+\s*$/, '').trim();
  return t || String(b.title || '').trim();
}
function vol319(b) { const v = num319(b.volume); if (v != null) return v; const m = /\b(?:tome|temps|t\.?|vol\.?|volume|livre)\s*(\d+)\b/i.exec(chiffres500(b.title)); return m ? +m[1] : null; }
function last319(a) { const w = norm(String(a || '').split(/[,;&/]| et /)[0]).split(' ').filter(x => x.length > 1); return w.length ? w[w.length - 1] : ''; }

/* notices UNIMARC de la BnF, avec la collection et le numéro de tome */
function parse319(text) {
  const xml = new DOMParser().parseFromString(text, 'application/xml'), out = [];
  const recs = [...xml.getElementsByTagNameNS('*', 'record')].filter(r => r.getElementsByTagNameNS('*', 'datafield').length && !r.getElementsByTagNameNS('*', 'recordData').length);
  for (const r of recs) {
    const F = [...r.getElementsByTagNameNS('*', 'datafield')];
    const get = (tag, code) => F.filter(f => f.getAttribute('tag') === tag).flatMap(f => [...f.getElementsByTagNameNS('*', 'subfield')].filter(s => s.getAttribute('code') === code).map(s => s.textContent.trim()));
    const ser = [...F.filter(f => ['225', '461', '410'].includes(f.getAttribute('tag')))].map(f => { const g = c => [...f.getElementsByTagNameNS('*', 'subfield')].filter(s => s.getAttribute('code') === c).map(s => s.textContent.trim()).join(' ');
      return {tag: f.getAttribute('tag'), name: (f.getAttribute('tag') === '225' ? g('a') : ([...f.getElementsByTagNameNS('*', 'subfield')].find(s => s.getAttribute('code') === 't' && s.textContent.trim()) || {textContent: ''}).textContent.trim()) || g('a'), i: g('i'), v: g('v'), vol: tome503(g('v'))}; }).filter(s => s.name);
    const isbns = get('010', 'a').map(s => s.replace(/[^0-9X]/gi, '')).filter(s => SCANLY_SOURCES.validISBN(s)).map(s => s.length === 10 ? SCANLY_SOURCES.isbn13(s) : s);
    const names = ['700', '701', '702'].flatMap(t => F.filter(f => f.getAttribute('tag') === t).map(f => { const g = c => [...f.getElementsByTagNameNS('*', 'subfield')].filter(s => s.getAttribute('code') === c).map(s => s.textContent.trim()).join(' '); return [g('b'), g('a')].filter(Boolean).join(' '); }));
    const dates = get('210', 'd').concat(get('214', 'd')).join(' '), y = /\b(1[5-9]\d{2}|20\d{2})\b/.exec(dates);
    const id = (r.getAttribute('id') || '') + ' ' + [...r.getElementsByTagNameNS('*', 'controlfield')].map(c => c.textContent).join(' '), ark = /ark:\/12148\/cb\w+/.exec(id);
    out.push({audio: SCANLY_SOURCES.sonore(r), bd: SCANLY_SOURCES.BD500.test(get('200', 'f').concat(get('200', 'g')).join(' ')), title: get('200', 'a').join(' '), sub: get('200', 'e').join(' '), part: [...get('200', 'h'), ...get('200', 'i')].join(' '), ser, isbns, author: names.join(', '),
      publisher: get('210', 'c').concat(get('214', 'c'))[0] || '', year: y ? +y[1] : null, ark: ark ? ark[0] : null});
  }
  return out;
}
async function sru319(q, n = 20) {
  const url = 'https://catalogue.bnf.fr/api/SRU?' + new URLSearchParams({version: '1.2', operation: 'searchRetrieve', query: q, recordSchema: 'unimarcXchange', maximumRecords: String(n)});
  return parse319(await SCANLY_SOURCES.request(url, 'text'));
}
/* V3.20 : parties du titre propre (sans le nom de la série ni « tome N ») ; [] si le titre n'est que série + tome */
function own320(b) {
  let t = chiffres500(b.title);
  const ser = lire506(b).serie;
  if (ser) t = t.replace(new RegExp('^\\s*' + ser.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), ' ');
  t = t.replace(/\b(tome|temps|t\.?|vol\.?|volume|livre|épisode|episode|partie|cycle|n°)\s*(?:\d+|[ivx]+)\b/gi, ' ').replace(/^[\s,;:.\-–—#]+|[\s,;:.\-–—#]+$/g, '');
  const parts = t.split(/\s+[—–\/]\s+|\s+-\s+|\s*\/\s*/).map(x => x.trim()).filter(x => norm(x).replace(/\s/g, '').length > 2);
  if (parts.length === 1 && (norm(parts[0]) === norm(ser) || norm(parts[0]) === norm(base319(b)))) return [];
  return parts;
}
function titleOk320(r, own) {
  const nt = norm([r.title, r.part, r.sub].filter(Boolean).join(' '));
  return own.every(p => { const n = norm(p); return nt.includes(n) || sim(r.title, p) >= .75 || (r.part && sim(r.part, p) >= .75); });
}
/* la notice BnF de CE livre (ou null) */
async function isbn319(b, avecIsbn) {   // V5.03 : avecIsbn = la notice d'un livre qui a déjà son ISBN (cycle)
  if (!b || valid319(b) && !avecIsbn) return null;
  const base = base319(b), vol = vol319(b), au = last319(b.author);
  if (!base || !au) return null;
  const q = s => String(s).replace(/["\\,;:.!?()«»]/g, ' ').split(/\s+/).filter(w => w.length > 2 || /\d/.test(w)).join(' ').slice(0, 120);
  ISBN319.tried++;
  let L = [];
  const own = own320(b);   /* V3.20 : titre propre du tome (« Pour Maria — El Cascador » dans la série XIII) */
  /* V5.03 : « Minuit » + « Hunter » donne 28 notices, dont les 20 premières de C. C. Hunter : avec la série, puis avec le nom complet, il n'en reste que deux */
  const plein = q(b.author.split(/[,;&/]| et /)[0]), demandes = own.length ? [b.series && `bib.title all "${q(own[0] + ' ' + base)}" and bib.author all "${q(au)}"`, norm(plein) !== au && `bib.title all "${q(own[0])}" and bib.author all "${plein}"`, `bib.title all "${q(own[0])}" and bib.author all "${q(au)}"`] : [!b.series && norm(plein) !== au && `bib.title all "${q(base)}" and bib.author all "${plein}"`, `bib.title all "${q(base + ' ' + cyc503(b).nom)}" and bib.author all "${q(au)}"`];
  try { for (const d of demandes.filter(Boolean)) { L = (await sru319(d, own.length || !b.series ? 20 : 50)).filter(r => !homonyme503(b, r.author) && !sonore506(b, r)); if (L.some(r => r.isbns.length && (!own.length || titleOk320(r, own)))) break; } } catch (e) { ISBN319.last = {err: String(e.message || e)}; return null; }
  const nb = norm(base), auOk = r => norm(r.author).includes(au);
  L = L.filter(r => r.isbns.length && auOk(r));
  let hit = null;
  if (own.length) {
    /* le livre a son propre titre : la notice doit porter CE titre (toutes ses parties pour un album double),
       le numéro de tome de la fiche peut être faux ou celui d'une autre édition */
    const serOk = r => !b.series || r.ser.some(s => norm(s.name).includes(nb) || nb.includes(norm(s.name))) || norm(r.title).includes(nb);
    const M = genre500(b, L.filter(r => titleOk320(r, own) && serOk(r) && (b.series || !court503(b) || memeTitre503(own[0], r.title)))).sort((x, y) => memeTitre503(own[0], y.title) - memeTitre503(own[0], x.title));
    hit = M.find(r => vol != null && cycleOk503(b, r) && r.ser.some(s => s.vol === vol)) || M.find(r => vol != null && r.ser.some(s => s.vol === vol)) || M[0] || null;
    if (hit) hit.autres = M.filter(r => r !== hit && r.ark && memeTitre503(r.title, hit.title)).map(r => r.ark).slice(0, 3);   // V5.03 : les autres éditions du même tome, si la première n'a pas d'image
    ISBN319.last = {base, own, vol, n: L.length, hit: hit && hit.isbns[0]};
    return hit;
  }
  /* V5.03 : « Minuit » sans série : la notice au titre exact passe avant une série dont le nom contient ce mot (« Nés à minuit », tome 1) */
  const long = nb.split(' ').filter(w => w.length > 1).length > 1, deSerie = s => norm(s.name) === nb || (long || b.series) && (norm(s.name).includes(nb) || nb.includes(norm(s.name)));
  if (!b.series) { const M = genre500(b, L.filter(r => memeTitre503(r.title, base) && serie503(b, r)?.ens && serie503(b, r).tome)); if (M.length && new Set(M.map(r => norm(serie503(b, r).serie))).size === 1) hit = M.find(r => r.ser.some(s => s.vol === vol)) || M[0]; }
  if (hit) {} else if (vol != null) {
    const un = M => new Set(M.map(r => norm(r.title))).size === 1 ? M[0] : null;   // V4.70 : deux titres pour le même numéro (cycles) : on ne choisit pas au hasard
    const M = genre500(b, L.filter(r => r.ser.some(s => deSerie(s) && s.vol === vol) && cycleOk503(b, r)));
    hit = M.length ? un(M) : un(L.filter(r => (long || b.series ? norm(r.title).includes(nb) : norm(r.title) === nb) && num319(r.part) === vol));
  } else {
    const M = L.filter(r => sim(r.title, base) >= .8 || norm(r.title) === nb);
    if (M.length === 1) hit = M[0];
  }
  ISBN319.last = {base, vol, n: L.length, hit: hit && hit.isbns[0]};
  return hit;
}
/* appliquer la notice : ISBN, éditeur, année, sous-titre (titre du tome) */
function apply319(b, r) {
  const got = [];
  const i = r.isbns[0]; if (i && !refuse476(b, i) && !valid319(b) && !books.some(x => x.id !== b.id && x.isbn && String(x.isbn).replace(/[^0-9X]/gi, '') === i)) { b.isbn = i; b.isbn305 = i; got.push('ISBN'); } else return got;
  const pub = String(r.publisher || '').replace(/^\[|\]$/g, '').trim();
  if (pub && norm(pub) !== norm(b.publisher || '')) { if (b.publisher) b.pubOld305 = b.publisher; b.publisher = pub.slice(0, 80); got.push('éditeur'); }
  if (r.year && r.year !== Number(b.year)) { b.year = r.year; got.push('année'); }
  const st = r.title && norm(r.title) !== norm(base319(b)) && !norm(b.title).includes(norm(r.title)) ? r.title : '';
  if (st && !b.subtitle) { b.subtitle = st.slice(0, 120); got.push('sous-titre'); }
  b.bnf319 = {ark: r.ark, at: Date.now()};
  if (complete503(b, [r])) got.push('série et cycle');
  return got;
}
async function cover319(b, r, avoid) {
  const ok = u => u && !(avoid && avoid.has && avoid.has(typeof ckey === 'function' ? ckey(u) : u));
  for (const i of r.isbns) { try { const u = await coverByIsbn80(i); if (ok(u)) return u; } catch (e) {} }
  for (const ark of [r.ark, ...(r.autres || [])].filter(Boolean)) { const u = `https://catalogue.bnf.fr/couverture?&appName=NE&idArk=${ark}&couverture=1`; if (ok(u) && typeof imgOk86 === 'function' && await imgOk86(u)) return u; }
  return null;
}

/* ---------- au clic (et relance en masse) : la BnF avant l'IA ---------- */
{ const cf0 = coverFor;
  coverFor = async function (b, avoid) {
    if (b && !valid319(b) && b.title && b.author) {
      let r = null; try { r = await isbn319(b); } catch (e) {}
      if (r) { const got = apply319(b, r);
        if (got.length) { if (typeof toast === 'function') toast(t319('Trouvé à la BnF : ') + got.map(t319).join(', ') + ` (${b.isbn})`, 5000);
          const u = await cover319(b, r, avoid); if (u) { b._coverSrc21 = 'BnF'; return u; } } }
    }
    return cf0.apply(this, arguments);
  }; }

/* ---------- arrière-plan : ISBN manquants complétés par la BnF ---------- */
const fails319 = () => { try { return JSON.parse(localStorage.getItem(ISBN319.FAIL) || '{}'); } catch (e) { return {}; } };
function setFail319(id, t) { const f = fails319(); if (t) f[id] = t; else delete f[id]; try { localStorage.setItem(ISBN319.FAIL, JSON.stringify(f)); } catch (e) {} }
const todo319 = () => { const f = fails319(), now = Date.now(); return pasAutre461(books).filter(b => !b.wish && !valid319(b) && b.title && b.author && !b.unknown && !(f[b.id] && now - f[b.id] < ISBN319.RETRY)); };
const idle319 = () => document.visibilityState !== 'hidden' && navigator.onLine !== false && !(typeof COV75 !== 'undefined' && (COV75.busy || Date.now() - COV75.lastInput < 2000));
async function run319() {
  if (ISBN319.busy || !ISBN319.on() || typeof books === 'undefined' || !DB.db) return;
  await pret461(); if (ISBN319.busy) return;   // V4.61
  ISBN319.busy = true;
  try {
    for (const b of todo319()) {
      if (!ISBN319.on()) break;
      while (!idle319()) { await sleep(2000); if (document.visibilityState === 'hidden' || navigator.onLine === false) return; }
      if (valid319(b) || !books.includes(b)) continue;
      let r = null; try { r = await isbn319(b); } catch (e) { r = null; }
      if (r && apply319(b, r).length) {
        if (!b.cover && !b.coverManual) { const u = await cover319(b, r); if (u) b.cover = u; }
        const J = typeof J70 !== 'undefined' ? J70.J : null; if (J) J.tait(b.id);
        try { b.updatedAt = Date.now(); await DB.put('books', b); } finally { if (J) J.rend(b.id); }
        ISBN319.found++; setFail319(b.id, 0);
        try { if (NAV.cur === b.id && $('#drawer').classList.contains('on') && !bookDirty) openBook(b.id, false, true); } catch (e) {}
      } else if (navigator.onLine !== false && !(ISBN319.last && ISBN319.last.err)) setFail319(b.id, Date.now());
      await sleep(2500);
    }
    if (ISBN319.found) PRIX467.schedule(10000);   // V4.69
    if (ISBN319.found && typeof DOS300 !== 'undefined' && DOS300.schedule) DOS300.schedule(15000);
  } catch (e) { console.warn('LibraID V3.19 ISBN', e); }
  finally { ISBN319.busy = false; noter461(); }
}
ISBN319.run = run319;
ISBN319.schedule = (ms = 30000) => { clearTimeout(ISBN319.timer); if (navigator.webdriver) return; ISBN319.timer = setTimeout(() => IA.inBg(run319), ms); };   // V3.28 : fond
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) ISBN319.schedule(40000); else setTimeout(boot, 3000); }; setTimeout(boot, 2500); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ISBN319.schedule(35000); });

/* ---------- Paramètres › dos : livres sans ISBN ---------- */
if (typeof settingsHTML300 === 'function') {
  const sh0 = settingsHTML300;
  settingsHTML300 = function () {
    let h = sh0.apply(this, arguments);
    try { const no = books.filter(b => !b.wish && !valid319(b)).length, bnf = books.filter(b => b.bnf319).length;
      const line = `<p class="hint" id="pIsbn319">${t319('Livres sans ISBN (leur dos ne peut pas être cherché)')} : <b data-no-i18n>${no}</b>${bnf ? ` · ${t319('ISBN retrouvés à la BnF')} : <b data-no-i18n>${bnf}</b>` : ''}</p>
        <label class="chk"><input type="checkbox" id="pIsbnAuto319" ${ISBN319.on() ? 'checked' : ''}> ${t319('Compléter les ISBN manquants depuis la BnF (série, tome, auteur), en arrière-plan')}</label>`;
      h = h.replace('</p>', '</p>' + line); } catch (e) {}
    return h;
  };
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'pIsbnAuto319') { localStorage.setItem('scanly_isbn319on', e.target.checked ? '1' : '0'); if (e.target.checked) { localStorage.removeItem(ISBN319.FAIL); ISBN319.schedule(2000); } } });

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const p86 = all.find(p => p.k86), p300 = all.find(p => p.k300);
    if (p86 && !p86.k319) { p86.k319 = true; p86.v = [...new Set([...(p86.v || []), '3.19'])]; p86.kw += ' bnf serie tome collection sans ia quota';
      p86.steps.splice(1, 0, {x: 'D’abord sans IA : LibraID cherche le livre à la BnF par sa série, son numéro de tome et son auteur (le titre d’un tome est souvent différent de celui de la série). L’ISBN trouvé donne la couverture ; l’éditeur et l’année sont corrigés d’après la notice (↶ annule). L’IA (clé Gemini) ne sert qu’ensuite, si la BnF ne connaît pas le livre.'}); }
    if (p86 && !p86.k320) { p86.k320 = true; p86.v = [...new Set([...(p86.v || []), '3.20'])]; p86.kw += ' album double integrale mauvais tome';
      p86.steps.splice(2, 0, {x: 'Si la fiche porte son propre titre (ex. « Pour Maria » dans la série XIII), la notice BnF doit avoir ce titre : un mauvais numéro de tome ne donne plus la couverture d’un autre album. Un album double (« Pour Maria — El Cascador ») n’est retenu que si la BnF connaît ce recueil ; sinon tapez son ISBN (au dos, sous le code-barres) ou photographiez la couverture.'}); }
    if (p300 && !p300.k319) { p300.k319 = true; p300.v = [...new Set([...(p300.v || []), '3.19'])]; p300.kw += ' isbn manquant bnf pourquoi peu de dos';
      p300.steps.push({x: 'Le dos se cherche avec l’ISBN : un livre sans ISBN n’a pas de dos. En arrière-plan, LibraID complète les ISBN manquants depuis la BnF (série, tome, auteur), puis cherche leur dos. Les sites marchands n’ont une photo du dos que pour une partie des livres : pour les autres, photographiez le dos (« Ajouter le dos du livre »). Paramètres montre combien de livres n’ont pas d’ISBN.'}); }
    return T;
  });
}
