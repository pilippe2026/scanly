/* =====================================================================
   SCANIBOOK V3.70 – TRANCHES LUES PLUS VITE, FICHE + COUVERTURE + DOS EN TEMPS MASQUÉ
   Constat (V3.64) :
   - « Identifier avec l'IA » ne remplissait que titre, auteur, série, tome, éditeur et type ; ISBN, année, pages,
     genre, résumé, couverture et dos demandaient d'autres boutons, après l'enregistrement ;
   - en arrière-plan, l'IA attendait que les fiches du lot précédent soient complétées, une par une ;
   - après une photo d'étagère, rien n'était cherché pendant que l'utilisateur vérifiait le tableau ;
   - une lecture faible n'était ni comparée aux bases ni relue.
   Maintenant :
   1. complete365 : dès que le titre est lu, les notices, la couverture et le dos sont cherchés ensemble pendant la
      vérification ; Enregistrer n'attend jamais, la suite arrive sur le livre enregistré ;
   2. run84 (js/50_v284.js) : lectures enchaînées, fiches complétées à côté ;
   3. reviewAhead365 : fiches des livres reconnus préparées pendant la vérification du tableau ;
   4. better365 : lecture faible comparée aux bases (gratuit), relue seule si elles ne connaissent pas le livre.
   ===================================================================== */
'use strict';

/* ---------- Outils ---------- */
/* n tâches à la fois, les autres attendent leur tour */
function sem365(n) { let a = 0; const W = []; return async fn => { if (a >= n) await new Promise(r => W.push(r)); else a++; try { return await fn(); } finally { const w = W.shift(); if (w) w(); else a--; } }; }
/* attend toutes les promesses, sauf si done() est déjà vrai, ou si enough() l'est encore 2,5 s plus tard : une base lente ne retient plus les autres */
function soon365(P, done, enough) {
  return new Promise(res => { let left = P.length, t = 0; const end = () => { clearTimeout(t); res(); }; if (!left) return end();
    P.forEach(p => p.catch(() => {}).then(() => { if (--left <= 0 || done()) return end(); if (!t && enough()) t = setTimeout(end, 2500); })); });
}
/* photo d'étagère décodée une fois pour toutes ses tranches (2 au plus, oubliées après 20 s : mémoire de l'iPhone) */
const PHOTO365 = new Map(); let photoT365 = 0;
function photo365(src, key) {
  const k = key + '|' + String(src).length + '|' + String(src).slice(-40); let p = PHOTO365.get(k);
  if (!p) { p = srcToImg(src); PHOTO365.set(k, p); p.catch(() => PHOTO365.delete(k)); while (PHOTO365.size > 2) PHOTO365.delete(PHOTO365.keys().next().value); }
  clearTimeout(photoT365); photoT365 = setTimeout(() => PHOTO365.clear(), 20000); return p;
}
/* images des tranches suivantes préparées pendant que l'IA lit les précédentes */
const PREP365 = new Map();
async function prep365(ids) {
  for (const id of ids) { const b = books.find(x => x.id === id); if (!b || PREP365.has(id)) continue; if (PREP365.size > 12) PREP365.delete(PREP365.keys().next().value);
    const p = spineDraw49(b).catch(() => null); p.sig449 = sig449(b); PREP365.set(id, p); await p; await sleep(0); }
}

/* ---------- Couverture demandée dès que l'ISBN est connu ---------- */
const COVA365 = new Map();
function ahead365(b, isbn) {
  const i = SCANLY_SOURCES.isbn13(String(isbn || '').replace(/[^0-9X]/gi, '')); if (!i || COVA365.has(i)) return;
  if (!hasImg360(b, 'cover') && !b.coverManual) { COVA365.set(i, coverByIsbn80(i).catch(() => null)); if (COVA365.size > 200) COVA365.delete(COVA365.keys().next().value); }
  gBooks('isbn:' + i).catch(() => {}); if (localStorage.getItem('scanly_bnf_auto') !== '0') SCANLY_SOURCES.lookup({isbn: i}).catch(() => {});   // mêmes demandes que la suite de la recherche : les réponses seront déjà là
}
async function coverAhead365(b) {
  const c = String(b.isbn || '').replace(/[^0-9X]/gi, ''); if (!SCANLY_SOURCES.validISBN(c)) return null;
  const i = SCANLY_SOURCES.isbn13(c); if (!COVA365.has(i)) COVA365.set(i, coverByIsbn80(i).catch(() => null)); const u = await COVA365.get(i); if (!u) COVA365.delete(i); return u;
}

/* ---------- Qualité de la lecture ---------- */
const words365 = s => norm(s || '').split(' ').filter(w => w.length > 2 && !/^(les|des|une|the|tome|vol|aux|par|sur|dans)$/.test(w));
/* le titre (ou la série) proposé se retrouve-t-il dans le texte réellement lu sur la tranche ? */
function read365(r) {
  const o = r && r.o || {}, lu = norm(r && r.lu || '').replace(/ /g, ''); if (lu.length < 3) return false;
  return [o.titre, o.serie].some(t => { const w = words365(t); if (!w.length) return !!norm(t || '') && lu.includes(norm(t).replace(/ /g, '')); return w.filter(x => lu.includes(x)).length / w.length >= .5; });
}
/* lecture à vérifier : pas de titre sûr, confiance basse, ou titre absent du texte lu (une contradiction avec les voisins reste une proposition) */
const weak365 = r => !r || (!r.contra && (!r.trust || (r.conf || 0) < .6 || !read365(r)));
/* une notice de même titre et même auteur existe, et le titre vient bien du texte lu */
const known365 = (b, r) => !!(b && b.author && b.bib84 && b.bib84.n > 0 && read365(r));
async function better365(b, r, n) {
  const o = r.o || {};
  if (r.trust && o.auteur && read365(r) && on84()) {   // gratuit : une notice concordante confirme la lecture
    try { const t = {id: b.id, title: String(o.titre), author: o.auteur, series: o.serie || '', volume: parseInt(o.tome) || null}, R = await bib84(t, {}); if (R.pool.length) { r.conf = Math.max(r.conf, .75); return r; } } catch (e) {} }
  if (n < 2 || IA.over('tranche.auto')) return r;   // déjà lue seule, ou plafond IA atteint
  let q = null; try { q = await identifySpine49(b, 'tranche.auto'); } catch (e) { return r; }
  if (!q || !q.trust) return r;
  if (!r.trust) return q;
  if (sim(q.o.titre, o.titre) >= .8) { const best = q.conf >= r.conf ? q : r; best.conf = Math.min(.9, Math.max(q.conf, r.conf) + .1); return best; }
  const best = q.conf > r.conf ? q : r; best.conf = Math.min(best.conf, .55); return best;   // deux lectures différentes : reste « à vérifier »
}

/* ---------- Résultat trouvé en avance → livre ---------- */
const KEYS365 = ['isbn', 'subtitle', 'author', 'series', 'volume', 'publisher', 'year', 'pages', 'genre', 'description', 'edition79', 'age79', 'dl79', 'prov84', 'bib84', 'authority84', 'lang84', 'gb379', 'bnf319', 'bnfRef'];
const same365 = (b, t) => !!(b && t && b.title && (norm(b.title) === norm(t.title) || sim(b.title, t.title) >= .8) && !(b.volume && t.volume && +b.volume !== +t.volume)
  && !(b.isbn && t.isbn && !sameIsbn313(b.isbn, t.isbn) && !refuse476(t, b.isbn)));
const sibling365 = (b, u) => books.some(x => x !== b && x.id !== b.id && x.series && frere470(x, b) && hasImg360(x, 'cover') && ckey(imgKey360(x, 'cover')) === ckey(u));
/* champs vides seulement ; renvoie ce qui a été ajouté */
function merge365(b, t) {
  const doute = refuse476(t, b.isbn) && autorite476(b) === 'titre' && nettoie476(b);   // V4.76 : ISBN d'un autre titre
  const done = [], none = v => v == null || v === '';
  for (const k of KEYS365) if (none(b[k]) && !none(t[k])) { b[k] = t[k]; done.push(k); }
  if ((!b.type || b.type === 'Autre') && TYPES.includes(t.type)) b.type = t.type;
  if (none(b.price) && !none(t.price)) { b.price = t.price; b.priceSource = t.priceSource || null; done.push('price'); }
  if (t.cover && (doute || !hasImg360(b, 'cover')) && !b.coverManual && !sibling365(b, t.cover)) { b.cover = t.cover; if (doute) delete b.coverUrl75; ['coverAlt347', 'coverSrc86'].forEach(k => { if (t[k]) b[k] = t[k]; }); done.push('cover'); }
  if (t.backCover && !hasImg360(b, 'backCover')) { b.backCover = t.backCover; ['backSrc89', 'backUrl300'].forEach(k => { if (t[k]) b[k] = t[k]; }); done.push('back'); }
  else if (t.backCand300 && !b.backCand300 && !hasImg360(b, 'backCover')) { b.backCand300 = t.backCand300; done.push('cand'); }
  return done;
}

/* ---------- 1. Fiche : la suite cherchée pendant la vérification ---------- */
const PEND365 = new Map();   // livre → {t : fiche préparée, done : affichage fini, end : plus rien en cours, conf}
/* V3.71 : cas réel, 351 s d'attente. Les recherches web se suivaient (ISBN, 2e question, couverture, dos), chacune avec plusieurs essais de
   90 s, et le livre enregistré ne recevait rien avant la toute dernière. Maintenant : couverture et dos cherchés en même temps, une seule
   recherche web chacun, durée totale limitée, et chaque élément est donné au livre dès qu'il est trouvé. */
const TIME365 = {bases: 15000, all: 30000};   // V4.49 : bandeau 30 s au plus (avant : 75) ; ce qui arrive ensuite est quand même ajouté
async function gather365(t, onStep, J = {}) {
  let sig = ''; const step = () => { if (J.lu478) garde478(t, J.lu478); const s = [...KEYS365, 'price', 'type'].map(k => t[k] == null ? '' : typeof t[k] === 'object' ? 1 : t[k]).join('|') + [t.cover, t.backCover, t.backCand300].map(x => x ? String(x.url || x).length : 0) + !!J.rec;
    if (s === sig) return; sig = s; try { onStep(); } catch (e) {} };
  const tick = setInterval(step, 700), web = () => cfg.key && navigator.onLine && !IA.over('web.auto');
  try {
    const E = IA.inBg(() => enrich(t)).catch(() => {}).then(() => { J.rec = true; step(); });
    await Promise.race([E, sleep(TIME365.bases)]);   // bases lentes : elles continuent, la suite n'attend plus
    /* bases muettes : une recherche web par l'IA, pour ce seul livre (bouton demandé par l'utilisateur), dans la limite des plafonds */
    const cover = async () => { if (t.cover || !web()) return; try { const r = await IA.inBg(() => coverWeb86(t, {engine: false, deep: false, quick: true})); if (r && !t.cover) { t.cover = r.url; t.coverSrc86 = r.src; } } catch (e) {} step(); };
    const back = async () => { let r = null; try { r = await find300(t, {ai: !!cfg.key}); } catch (e) {}
      if (r && r.state === 'ok') Object.assign(t, {backCover: r.data, backSrc89: r.src, backUrl300: r.url}); else if (r && r.state === 'maybe') t.backCand300 = {url: r.url, src: r.src}; step();
      if (t.backCover || t.backCand300 || !web()) return;
      try { const w = await IA.inBg(() => backWeb89(t, {cover: t.cover, deep: false})); if (w && w.url !== t.cover) { t.backCover = w.url; t.backSrc89 = w.src; } } catch (e) {} step(); };
    const rest = async () => { if (cfg.key && (!t.genre || !t.description || !t.year || !t.publisher)) await IA.inBg(() => aiComplete([t])); step(); };
    await Promise.all([E, cover(), back(), rest()]);
  } finally { clearInterval(tick); }
  return t;
}
function complete365(b, o, box, r) {
  if (!o || !o.titre) return null;
  const v = id => { const e = $('#dBody ' + id); return e ? e.value.trim() : ''; }, isbn = cleanIsbn(v('#eIsbn') || b.isbn || '');
  const t = {id: 't365_' + uid(), title: String(o.titre).trim(), author: o.auteur || '', series: o.serie || '', ...avecCycle503(o, r && r.lu), volume: parseInt(o.tome) || null, publisher: o.editeur || '', type: TYPES.includes(o.type) ? o.type : 'Autre', isbn: SCANLY_SOURCES.validISBN(isbn) ? isbn : '', par476: $('#eIsbn')?.dataset.main476 ? 'isbn' : autorite476(b)};
  const J = {t, lu478: o, done: false, conf: r ? r.conf : null}; PEND365.set(b.id, J); if (PEND365.size > 30) PEND365.delete(PEND365.keys().next().value);
  $$('#dBody .res365').forEach(x => x.remove());
  if (box) box.insertAdjacentHTML('beforeend', '<div class="res365 top365" aria-live="polite"></div>');   // V4.49 : le cadre est en haut de la fiche, et repris dans la vue du livre 3D
  const top = $('#dBody .det-top'); if (top && !box) top.insertAdjacentHTML('afterend', '<div class="res365 top365" aria-live="polite"></div>');   // en haut de la fiche
  const mine = () => PEND365.get(b.id) === J, shown = () => mine() && NAV.cur === b.id && ficheShows79(b);
  const paint = () => { if (!shown() || J.saved) return; const cur = {title: v('#eTitle'), volume: parseInt(v('#eVol')) || null};
    const h = html365(J); $$('#dBody .res365').forEach(el => { if (el.h478 !== h) { el.h478 = h; el.innerHTML = h; } });   // V4.78 : rien de neuf = pas redessiné, « Enregistrer » ne bouge pas sous le doigt
    if (!same365({...cur, isbn: v('#eIsbn')}, t)) return;   // titre changé à la main entre-temps : on ne touche à rien
    const e = $('#dBody #eIsbn'); if (e && (!e.value || refuse476(t, e.value)) && t.isbn) { e.value = t.isbn; LK332.set(b, cleanIsbn(t.isbn)); }   // déjà cherché : pas de deuxième recherche à l'enregistrement
    const g = $('#dBody #eGenre'); if (g && g.tagName === 'SELECT' && t.genre && ![...g.options].some(x => x.value === t.genre)) { const n = document.createElement('option'); n.value = n.textContent = t.genre; g.insertBefore(n, g.querySelector('option[value="__newGenre"]')); }
    for (const [k, id] of [['series', '#eSeries'], ['cycle', '#eCycle503'], ['volume', '#eVol']]) { const f = $('#dBody ' + id); if (f && !f.value && t[k]) f.value = String(t[k]); }
    syncForm80(t); bookDirty = true; };
  const job = act332('Fiche, couverture et dos', {job: true, hint: 'Vous pouvez enregistrer sans attendre'}); paint();
  const give = async () => { const s = books.find(x => x.id === b.id); if (s && mine() && J.saved && same365(s, t)) await give365(s, J); };
  /* le bandeau s'arrête dès que la fiche et la couverture sont là (le dos continue sans bruit), et de toute façon après TIME365.all */
  const G = gather365(t, () => { if (t.cover && J.cov477 !== t.cover) { J.cov477 = t.cover; if (hasImg360(b, 'cover')) montre478({...b, title: t.title, series: t.series, volume: t.volume, isbn: t.isbn || b.isbn}, t.cover).then(v => { J.prend = v; J.garde = !v && ckey(t.cover) !== ckey(urlCov476(b) || imgKey360(b, 'cover')); paint(); }).catch(() => {}); } if (J.rec && t.cover) job.end(); paint(); give().catch(() => {}); }, J).catch(e => console.warn('LibraID V3.71 fiche', e))
    .then(async () => { J.end = J.done = true; job.end(); paint(); await give(); });
  J.p = Promise.race([G, sleep(TIME365.all).then(() => { if (!J.end) { J.done = true; job.end(); paint(); } })]);
  return J.p;
}
function html365(J) {
  const t = J.t, src = t.bib84 && t.bib84.n > 0 ? [...new Set(t.bib84.src)].map(name84).join(', ') : '', row = (ok, lab) => `<span class="${ok ? 'ok365' : 'no365'}">${ok ? '✓' : J.end ? '–' : '…'} ${esc(T28(lab))}</span>`;
  const im = (u, lab) => u ? `<img src="${esc(u)}" alt="${esc(T28(lab))}" referrerpolicy="no-referrer">` : '';
  return `<div class="im365">${im(t.cover, 'Couverture')}${im(t.backCover, 'Dos')}</div><div class="tx365">${row(t.bib84 && t.bib84.n > 0, 'Fiche')}${row(t.cover, 'Couverture')}${row(t.backCover, t.backCand300 ? 'Dos à confirmer' : 'Dos')}
    ${J.prend ? `<small>${esc(T28('Cette couverture remplacera l’actuelle à l’enregistrement.'))}</small>` : J.garde ? `<small>${esc(T28('Votre couverture actuelle est déjà la bonne : elle est gardée.'))}</small>` : ''}${src ? `<small>${esc(T28('Titre confirmé par'))} <span data-no-i18n>${esc(src)}</span></small>` : J.end ? `<small>${esc(T28('Aucune base ne connaît ce titre : vérifiez-le avant d’enregistrer.'))}</small>` : ''}</div>`;
}
/* donne la fiche préparée au livre enregistré (sans étape ↶ : suite de l'enregistrement) */
async function give365(b, J) {
  if (J.end) PEND365.delete(b.id); const first = !J.given, prend = await montre478(b, J.t.cover), got = merge365(b, J.t); J.given = true;
  if (prend) { b.cover = J.t.cover; delete b.coverUrl75; ['coverAlt347', 'coverSrc86'].forEach(k => { if (J.t[k]) b[k] = J.t[k]; else delete b[k]; }); got.push('cover'); }   // V4.78 : la couverture montrée est toujours celle qui est enregistrée
  if (got.includes('cover')) { b.cov478 = ckey(b.cover); rends478(b); }
  const c0 = conf84(b) || 0, c1 = J.conf != null ? Math.max(c0, J.conf, J.t.bib84 && J.t.bib84.n > 0 ? .8 : 0) : c0;
  if (!first && !got.length && c1 <= c0) return;   // rien de nouveau depuis la dernière fois
  if (J.conf != null) { b.scanConfidence = c1; b.ai84 = b.ai84 || {at: Date.now(), conf: J.conf, trust: true, applied: true}; }   // déjà lue : la file de fond ne la relit pas
  await save84(b); try { renderAll(); } catch (e) {}
  if (got.includes('cover') || got.includes('back')) toast(T28(got.includes('cover') && got.includes('back') ? 'Couverture et dos ajoutés' : got.includes('cover') ? 'Couverture ajoutée' : 'Dos du livre ajouté'), 4000);
  refresh300(b);
}
/* appelé après chaque enregistrement de livres (js/50_v284.js) */
function saved365(L) {
  if (!PEND365.size) return;
  for (const b of L) { const J = b && PEND365.get(b.id); if (!J || !b.title) continue; if (!same365(b, J.t)) continue; J.saved = true; setTimeout(() => { if (PEND365.get(b.id) === J) give365(b, J).catch(() => {}); }, 0); }   // V3.71 : ce qui est déjà trouvé est donné tout de suite
}

/* ---------- 3. Photo d'étagère : fiches préparées pendant la vérification du tableau ---------- */
const AHEAD365 = new Map();
const text365 = d => ({id: 't365_' + d.id, title: String(d.title || '').trim(), author: d.author || '', series: d.series || '', volume: d.volume || null, publisher: d.publisher || '', type: d.type, isbn: d.isbn || '', par476: 'titre'});
const key365 = d => [d.title, d.author, d.series, d.volume || ''].map(x => norm(String(x || ''))).join('|');
function reviewAhead365() {
  AHEAD365.clear(); if (!navigator.onLine) return;
  const L = detected.filter(d => d._sel && d.title && !d.unknown), S = sem365(3);
  L.forEach(d => { const t = text365(d), E = {k: key365(d), t, go: false, p: null}; AHEAD365.set(d.id, E);
    E.p = S(async () => { if (AHEAD365.get(d.id) !== E || !$('#modal').classList.contains('on')) return null; E.go = true; await IA.inBg(() => enrich(t)); return t; }).catch(() => null); });
}
async function enrichAhead365(b) {
  const E = AHEAD365.get(b.id); if (E) AHEAD365.delete(b.id);
  if (E && E.go && E.k === key365(b)) { const t = await E.p; if (t) { merge365(b, t); return b; } }
  return enrich(b);
}

/* ---------- Présentation ---------- */
{ const s = document.createElement('style'); s.id = 'css365';
  s.textContent = '.res365{display:flex;gap:12px;align-items:center;margin:8px 0}.res365:empty{display:none}.im365{display:flex;gap:6px}.im365:empty{display:none}.im365 img{height:84px;max-width:64px;object-fit:contain;border-radius:3px;box-shadow:0 1px 4px rgba(0,0,0,.35)}' +
    '.top365{padding:8px 12px;border:1px solid var(--line);border-radius:12px}.tx365{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.875rem}.tx365 small{flex-basis:100%;font-size:.8125rem;opacity:.85}.ok365{font-weight:700}.no365{opacity:.75}';
  document.head.appendChild(s); }

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k365: true, v: ['3.70', '3.71'], t: 'Tranche lue : fiche, couverture et dos ensemble', s: 'Tout se cherche pendant que vous vérifiez',
  kw: 'identifier ia tranche rapide vitesse couverture dos isbn annee pages genre resume temps masque arriere plan verifier',
  steps: [{x: 'Fiche › Tranche › « Identifier avec l’IA » : dès que le titre est lu, LibraID cherche en même temps l’ISBN, l’éditeur, l’année, les pages, le genre, le résumé, la couverture et le dos. Les cases vides se remplissent sous vos yeux ; ce que vous avez saisi n’est jamais remplacé.'},
    {x: 'N’attendez pas : touchez Enregistrer dès que le titre est bon. La couverture et le dos rejoignent le livre enregistré un par un, dès qu’ils sont trouvés ; la recherche affichée s’arrête au bout de 30 secondes au plus. « Titre confirmé par » indique les bases de livres qui connaissent ce titre.'},
    {x: 'Après une photo d’étagère, les fiches des livres reconnus se préparent pendant que vous vérifiez le tableau. Une tranche mal lue est comparée aux bases de livres, puis relue seule par l’IA avant de vous être proposée.'},
    {x: 'Le dos vient surtout des sites marchands : autorisez-les dans les Paramètres pour en trouver davantage. Aucun site n’a le dos de tous les livres ; sinon, photographiez-le.'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  if (S.some(x => x && x.s365)) return S; const i = S.findIndex(x => x && x.s363);
  S.splice(i >= 0 ? i + 1 : S.length, 0, {s365: true, t: 'Fiche, couverture et dos ensemble', sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu'],
    x: 'Dès qu’une tranche est lue, la fiche, la couverture et le dos se cherchent en arrière-plan. Vous pouvez enregistrer sans attendre.'});
  return S;
});
