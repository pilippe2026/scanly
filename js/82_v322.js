/* =====================================================================
   SCANIBOOK V3.22 – AJOUT PAR ISBN : TOUS LES CHAMPS REMPLIS
   Cas réel : ISBN 9782958272265 (« La Pirate & le Highlander », Megara Nolhan,
   autoédition). La couverture était trouvée (image par ISBN) mais aucune base
   (Google Books, Open Library, BnF, Sudoc…) n'avait de notice : la fiche s'ouvrait
   « Nouveau livre », titre et auteur vides.
   La reconnaissance IA d'une tranche, elle, lit le texte sur l'image puis interroge les
   bases avec le titre lu. Même chaîne ici, quand l'ISBN seul ne suffit pas :
     1. la couverture trouvée est lue par l'IA (titre, sous-titre, auteur, série, tome,
        éditeur, type) – le texte réellement lu est gardé dans b.lu322 ;
     2. moteur bibliographique (V2.84) relancé avec ce titre et cet auteur ;
     3. recherche web IA par ISBN (V2.80) pour ce qui manque encore (éditeur, année,
        pages, prix, résumé, genre…).
   Rien n'écrase une valeur déjà trouvée. Sans clé Gemini, ou quota atteint, la raison
   est donnée. Appelé à la fin de isbnLookup (dernière surcouche, js/50_v284.js) :
   « Ajouter un livre › ISBN », webcam / photo du code-barres, champ ISBN de la fiche.
   ===================================================================== */
'use strict';
const t322 = s => (typeof T28 === 'function' ? T28(s) : s);
const ISBN322 = {KEY: 'scanly_isbn322', on: () => localStorage.getItem('scanly_isbn322') !== '0', last: null, BUDGET: 75000};
/* champs « importants » encore vides dans le résultat d'une recherche ISBN */
const miss322 = (r, all) => (all ? ['title', 'author', 'publisher', 'year', 'pages', 'description', 'genre'] : ['title', 'author', 'publisher', 'year', 'pages']).filter(k => r[k] == null || r[k] === '');

/* image de couverture en base64 (data URL, URL du site copiée, ou null) */
async function coverData322(u) {
  if (!u) return null;
  if (/^data:image\//.test(u)) return u;
  if (typeof COV75 !== 'undefined' && COV75.grab) { try { const d = await COV75.grab(u); if (d) return d; } catch (e) {} }
  return null;
}
/* 1. lecture de la couverture par l'IA (comme la lecture d'une tranche) */
async function readCover322(isbn, cover) {
  const text = `Voici la couverture (1re de couverture) du livre d'ISBN ${isbn}. Identifie ce livre (édition française en priorité).
Lis le texte RÉELLEMENT visible sur la couverture (titre, sous-titre, auteur, nom de la série ou du cycle, numéro de tome ou « Livre 1 », éditeur, logo) et recopie-le dans "lu".
N'invente rien : null pour ce que tu ne lis pas. Le titre est le titre du livre (pas le nom de la série) ; le nom de l'auteur est souvent en haut ou en bas.
JSON : {"lu":"texte lu sur la couverture","titre":"… ou null","sous_titre":"… ou null","auteur":"Prénom Nom ou null","serie":"… ou null","tome":nombre ou null,"editeur":"… ou null","type":"un parmi ${TYPES.join(', ')}","genre":"genre court probable (Romance, Fantasy, Policier…) ou null","confiance":0.0}`;
  const d = await coverData322(cover);
  const img = d ? {inlineData: {mimeType: (d.match(/^data:([^;]+)/) || [])[1] || 'image/jpeg', data: d.split(',')[1]}}
    : {fileData: {mimeType: /\.png(\?|$)/i.test(cover) ? 'image/png' : 'image/jpeg', fileUri: cover}};   // site qui refuse la copie : l'IA va chercher l'image elle-même
  const o = await gemini([{text}, img], {task: 'couv.lue', json: true, think: 'low', timeout: 45000}) || {};
  const lu = String(o.lu || '').replace(/\s+/g, ' ').trim();
  return {o, lu, ok: !!(o.titre && lu.length >= 3)};
}
const put322 = (r, k, v) => { if (v == null || v === '' || v === 'null') return false; if (r[k] != null && r[k] !== '') return false; r[k] = typeof v === 'string' ? v.trim() : v; return true; };

async function complete322(r, isbn, onStep, options = {}) {
  ISBN322.last = r;
  if (!r || !ISBN322.on() || options.no322) return r;
  const need = miss322(r);
  if (r.title && need.length < 2 && (r.description || !cfg.key)) return r;   // notice complète ; V3.23 : un résumé manquant déclenche la recherche web
  const step = s => { try { onStep && onStep(t322(s)); } catch (e) {} };
  const t0 = Date.now(), left = () => ISBN322.BUDGET - (Date.now() - t0);
  const x = r.x322 = r.x322 || {};
  if (!cfg.key) { if (!r.title) r.why322 = t322('aucune notice dans les bases ; ajoutez une clé Gemini (⚙ Paramètres) pour lire la couverture et chercher sur le web'); return fin322(r); }
  isbn = cleanIsbn(r.isbn || isbn);
  try {
    /* 1. couverture → texte */
    if (!r.cover && typeof coverByIsbn80 === 'function') { try { const u = await coverByIsbn80(isbn); if (u) r.cover = u; } catch (e) {} }
    if (!r.title && r.cover) {
      step('Lecture de la couverture (IA)…');
      try { const c = await readCover322(isbn, r.cover), o = c.o;
        if (c.ok) { put322(r, 'title', o.titre); put322(r, 'subtitle', o.sous_titre); put322(r, 'author', o.auteur); put322(r, 'publisher', o.editeur);
          if (o.serie && put322(r, 'series', o.serie)) { const v = parseInt(o.tome); if (v) r.volume = v; }
          if (TYPES.includes(o.type) && (!r.type || r.type === 'Autre')) r.type = o.type; put322(r, 'genre', o.genre);
          x.lu322 = c.lu; r.sources = [...new Set([...(r.sources || []), t322('Couverture lue par l’IA')])]; }
        else if (!r.title) r.why322 = t322('l’IA ne lit pas de titre sur la couverture');
      } catch (e) { r.why322 = e.message; }
    }
    /* 2. bases bibliographiques avec le titre lu */
    if (r.title && x.lu322 && typeof bib84 === 'function' && typeof on84 === 'function' && on84() && left() > 15000) {
      step('Bases bibliographiques…');
      try { const tmp = {isbn, title: r.title, author: r.author || '', series: r.series || '', volume: r.volume || null}, before = {...tmp}, R = await bib84(tmp, {});
        if (R.pool.length) { apply84(tmp, R);
          ['subtitle', 'author', 'publisher', 'year', 'pages', 'series', 'volume', 'description'].forEach(k => { if (tmp[k] !== before[k]) put322(r, k, tmp[k]); });
          r.sources = [...new Set([...(r.sources || []), ...R.pool.map(z => name84(z.src))])]; } } catch (e) { console.warn('SCANIBOOK V3.22 bases', e); }
    }
    /* 3. recherche web par ISBN pour ce qui manque */
    if (typeof webFill80 === 'function' && (miss322(r).length || !r.description || (x.lu322 && miss322(r, true).length)) && left() > 10000 && !/quota/i.test(r.why322 || '')) {
      step('Recherche sur le web (IA)…');
      const tmp = {isbn, title: r.title || '', author: r.author || '', publisher: r.publisher || '', year: r.year || null, pages: r.pages || null, description: r.description || '', genre: r.genre || '', type: r.type || '', subtitle: r.subtitle || '', cover: r.cover || null, price: r.price, priceSource: r.priceSource};
      let to; const late = new Promise(res => { to = setTimeout(() => res('late'), Math.max(10000, left())); });
      try { const got = await Promise.race([webFill80(tmp, {isNew: true}), late]);
        if (got === 'late') { if (!r.title) r.why322 = t322('la recherche web ne répond pas'); }
        else if (Array.isArray(got) && got.length) {
          ['title', 'subtitle', 'author', 'publisher', 'year', 'pages', 'description', 'genre'].forEach(k => put322(r, k, tmp[k]));
          if (TYPES.includes(tmp.type) && (!r.type || r.type === 'Autre')) r.type = tmp.type;
          if (!r.cover && tmp.cover) r.cover = tmp.cover;
          if (tmp.price != null && tmp.price !== '' && (r.price == null || r.price === '' || r.priceSource === 'Estimation IA')) { r.price = tmp.price; r.priceSource = tmp.priceSource; }
          ['age79', 'dl79', 'edition79', 'webSrc80', 'priceWeb80'].forEach(k => { if (tmp[k] != null && tmp[k] !== '') x[k] = tmp[k]; }); x.web80 = Date.now();
          r.sources = [...new Set([...(r.sources || []), t322('Recherche web IA')])];
          if (r.title && r.why322 && !/quota/i.test(r.why322)) delete r.why322; }
      } catch (e) { if (!r.title) r.why322 = e.message; }
      finally { clearTimeout(to); }
    }
  } catch (e) { console.warn('SCANIBOOK V3.22', e); }
  return fin322(r);
}
function fin322(r) { r.found = !!r.title; if (r.found && r.why322 && !/quota/i.test(r.why322)) delete r.why322; return r; }
/* champs propres aux versions récentes (non listés dans META_FIELDS) : remplis seulement s'ils sont vides */
function applyX322(b, r) { const x = r && r.x322; if (!x) return; for (const [k, v] of Object.entries(x)) if (v != null && v !== '' && (b[k] == null || b[k] === '')) b[k] = v; }

/* ---------- Paramètres › Moteur bibliographique : réglage ---------- */
document.addEventListener('change', e => { if (e.target && e.target.id === 'pIsbn322') localStorage.setItem(ISBN322.KEY, e.target.checked ? '1' : '0'); });
if (typeof settingsHTML300 === 'function') {
  const sBefore322 = settingsHTML300;
  settingsHTML300 = function () {
    let h = sBefore322.apply(this, arguments);
    try { if (!/pIsbn322/.test(h)) h += `<label class="chk"><input type="checkbox" id="pIsbn322" ${ISBN322.on() ? 'checked' : ''}> ${t322('Ajout par ISBN : si les bases n’ont pas le livre, lire la couverture et chercher sur le web (IA)')}</label>`; } catch (e) {}
    return h;
  };
}

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore322 = themes51;
  themes51 = function () {
    const T = themesBefore322.apply(this, arguments), add = T.find(t => t.k === 'add');
    const tp = add && add.topics.find(p => /^manuel saisie/.test(p.kw || ''));
    if (tp && !tp.k322) { tp.k322 = true; tp.v = [...new Set([...(tp.v || []), '3.22'])]; tp.kw += ' isbn champs vides titre auteur autoedition couverture lue';
      const st = tp.steps[tp.steps.length - 1];   // l'étape « tapez l'ISBN » (V2.73) : complétée, même nombre d'étapes
      st.x += ' Livre absent des bases (autoédition, petit éditeur) : SCANIBOOK lit le titre, l’auteur, la série et le tome sur la couverture trouvée par l’ISBN, comme pour une tranche, puis cherche l’éditeur, l’année, les pages, le prix et le résumé dans les bases et sur le web. Il faut une clé Gemini ; sans elle, ou si le quota du jour est atteint, la raison s’affiche.'; }
    return T;
  };
}
