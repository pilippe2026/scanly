/* =====================================================================
   SCANIBOOK V3.24
   1. Genre et séries : choisir le genre d'un tome dans la fiche l'applique à tous les tomes de la série
      (même nom de série, papier ou numérique), en une seule étape ↶. Un genre trouvé automatiquement
      (Google Books, IA, web) est rangé dans la liste des genres quand c'est une catégorie anglaise
      (« Fiction », « Comics & Graphic Novels »…), et un tome sans genre prend celui de sa série.
   2. Résumés (cas réel : livres numériques Kindle sans résumé) : recherche SANS IA d'abord, par ISBN
      puis par titre + auteur (Google Books, Open Library), pour tous les livres sans résumé (numériques
      d'abord), puis recherche web IA pour quelques-uns. Ouvrir la fiche d'un livre sans résumé lance
      la recherche pour ce livre.
   3. Dos des livres : la recherche en arrière-plan vérifiait sans IA → presque tout restait « à confirmer ».
      Elle utilise maintenant l'IA (clé Gemini) quand le code-barres n'est pas lisible, les dos déjà « à
      confirmer » sont revérifiés, et Paramètres explique pourquoi les autres n'ont pas de dos.
   4. Étiquettes : la puce sous « Étiquettes » était une SUGGESTION (étiquette d'un autre livre), pas une
      étiquette du livre. Les étiquettes du livre sont maintenant affichées seules ; les autres sont
      rangées sous « Réutiliser une étiquette existante ». Nouveau champ « Mention propre à ce livre »
      (b.label324) pour un texte qui ne concerne qu'un livre (jamais proposé ailleurs) ; les longues
      étiquettes utilisées par un seul livre y sont déplacées une fois.
   ===================================================================== */
'use strict';
const t324 = s => (typeof T28 === 'function' ? T28(s) : s);
const WD324 = () => navigator.webdriver && !window.V324_FORCE;
const J324 = async (ids, fn) => { const J = typeof J70 !== 'undefined' ? J70.J : null; if (J) J.tait(ids); try { return await fn(); } finally { if (J) J.rend(ids); } };

/* ---------- 1. Genre ---------- */
const serNorm324 = b => (b && b.series ? norm(b.series) : '');
/* catégories anglaises des bases (Google Books, Open Library) → genre de la liste */
const GMAP324 = [
  [/\b(comics|graphic novels?|manga)\b/, 'Bande dessinée'], [/\b(juvenile|young adult|children)\b/, 'Jeunesse'],
  [/\bscience fiction\b/, 'Science-fiction'], [/\bfantasy\b/, 'Fantasy'], [/\b(horror)\b/, 'Horreur'], [/\b(paranormal|supernatural)\b/, 'Fantastique'],
  [/\b(thrillers?|suspense)\b/, 'Thriller'], [/\b(mystery|detective|crime)\b/, 'Policier'], [/\bromance\b/, 'Romance'],
  [/\bhistorical\b.*\bfiction\b|\bfiction\b.*\bhistorical\b/, 'Roman historique'], [/\b(biography|autobiography|memoir)\b/, 'Biographie'],
  [/\bhumor\b/, 'Humour'], [/\bpoetry\b/, 'Poésie'], [/\bdrama\b/, 'Théâtre'], [/\b(cooking|cookery)\b/, 'Cuisine'], [/\btravel\b/, 'Voyage'],
  [/\bself help\b/, 'Développement personnel'], [/\bphilosophy\b/, 'Philosophie'], [/\bpsychology\b/, 'Psychologie'], [/\b(religion|spirituality)\b/, 'Religion'],
  [/\b(science|mathematics|nature|medical)\b/, 'Sciences'], [/\b(art|photography|music|architecture|design)\b/, 'Art'], [/\bhistory\b/, 'Histoire'],
  [/\b(social science|political science|business|economics|literary criticism)\b/, 'Essai'], [/\bshort stories\b/, 'Nouvelles'], [/\b(fairy tales|folklore)\b/, 'Conte'],
  [/\bclassics\b/, 'Classique'], [/\badventure\b/, 'Aventure'], [/\b(fiction|literary)\b/, 'Roman']];
const EN324 = /\b(fiction|juvenile|comics|graphic novels?|biography|autobiography|history|cooking|travel|poetry|drama|humor|self help|religion|science|young adult|mystery|detective|horror|literary|criticism|general|social|political|business|economics|health|psychology|philosophy|family|nature|sports|music|photography|education|reference|crime|thrillers|suspense|classics|short stories|folklore|art|design|architecture|manga|children|memoir)\b/;
function genre324(v) {
  const s = String(v || '').trim(); if (!s) return s;
  const n = norm(s), own = GENRES.find(g => norm(g) === n); if (own) return own;
  if (!EN324.test(n)) return s;   // genre français libre (IA, utilisateur) : gardé tel quel
  for (const [re, g] of GMAP324) if (re.test(n) && GENRES.includes(g)) return g;
  return s;
}
/* genre le plus fréquent des autres tomes de la série */
function serGenre324(b, batch) {
  const k = serNorm324(b); if (!k) return ''; const c = new Map(), seen = new Set();
  for (const o of [...(batch || []), ...books]) { if (!o || o.id === b.id || seen.has(o.id)) continue; seen.add(o.id); if (o.genre && serNorm324(o) === k) c.set(o.genre, (c.get(o.genre) || 0) + 1); }
  return [...c].sort((a, x) => x[1] - a[1])[0]?.[0] || '';
}
const G324 = {edit: null, last: null};
/* genre AVANT l'enregistrement de la fiche (capture : avant que la fiche ne recopie les champs) */
addEventListener('click', e => {
  const t = e.target && e.target.closest && e.target.closest('#bSave, #bookSaveNext'); if (!t) return;
  const b = books.find(x => x.id === NAV.cur); if (b) G324.edit = {id: b.id, genre: b.genre || '', at: Date.now()};
}, true);
{ const o = DB.putMany.bind(DB);
  DB.putMany = async function (st, a) {
    if (st === 'books' && Array.isArray(a) && a.length) try {
      const ids = new Set(a.map(b => b && b.id)), extra = [], E = G324.edit && Date.now() - G324.edit.at < 8000 ? G324.edit : null;
      for (const b of a.slice()) { if (!b) continue;
        if (b.genre) { const g = genre324(b.genre); if (g !== b.genre) b.genre = g; }
        else if (b.series) { const g = serGenre324(b, a); if (g) b.genre = g; }
        if (!b.genre || !b.series) continue;
        const user = E && E.id === b.id && E.genre !== b.genre;
        if (user) G324.edit = null;
        const k = serNorm324(b);
        for (const o2 of books) { if (ids.has(o2.id) || serNorm324(o2) !== k || o2.genre === b.genre) continue;
          if (!user && o2.genre) continue;            // automatique : seulement les tomes sans genre
          o2.genre = b.genre; o2.updatedAt = Date.now(); ids.add(o2.id); extra.push(o2); }
        if (user && extra.length) G324.last = {genre: b.genre, series: b.series, n: extra.length};
      }
      if (extra.length) a = a.concat(extra);
    } catch (e) { console.warn('LibraID V3.24 genre', e); }
    const r = await o(st, a);
    if (G324.last) { const L = G324.last; G324.last = null; setTimeout(() => { try { toast(`${t324('Genre')} « ${L.genre} » ${t324('appliqué à toute la série')} « ${L.series} » (+${L.n})`, 4500); renderAll(); } catch (e) {} }, 50); }
    return r;
  };
}
/* livres déjà enregistrés : catégories anglaises rangées + tomes sans genre complétés (une fois) */
async function backfill324() {
  if (localStorage.getItem('scanly_genre324') === '1') return 0;
  const L = []; for (const b of books) { if (!b.genre) continue; const g = genre324(b.genre); if (g !== b.genre) { b.genre = g; L.push(b); } }
  const seen = new Set(L.map(b => b.id));
  for (const b of books) if (!b.genre && b.series && !seen.has(b.id)) { const g = serGenre324(b); if (g) { b.genre = g; L.push(b); seen.add(b.id); } }
  L.forEach(b => b.updatedAt = Date.now());
  if (L.length) await J324(L.map(b => b.id), () => DB.putMany('books', L));
  localStorage.setItem('scanly_genre324', '1'); return L.length;
}

/* ---------- 2. Résumés ---------- */
const DESC324 = {MAX: 15, AI: 4, DAY: 864e5, running: false, KEY: 'scanly_desc324', tried: new Set(),
  on() { return localStorage.getItem(this.KEY) !== '0'; },
  todo() { const now = Date.now(), dg = b => (typeof digital323 === 'function' && digital323(b) ? 1 : 0);
    return pasAutre461(books).filter(b => !b.wish && b.title && !b.description && !(b.desc324 && now - b.desc324 < 20 * this.DAY)).sort((a, b) => dg(b) - dg(a) || (+b.addedAt || 0) - (+a.addedAt || 0)); }};
const clean324 = s => String(s || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, '’').replace(/&amp;/g, '&').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
function same324(b, title, authors) {
  const tn = norm(b.title), t = norm(title || ''); if (!t || !tn) return false;
  const tOk = t === tn || (t.length > 3 && (t.startsWith(tn) || tn.startsWith(t)));
  const aw = norm(b.author || '').split(' ').filter(w => w.length > 2), a = norm([].concat(authors || []).join(' '));
  return tOk && (!aw.length || !a || aw.some(w => a.includes(w)));
}
/* recherche sans IA : Google Books (ISBN puis titre + auteur), Open Library */
async function descFree324(b) {
  const qs = []; if (b.isbn && cleanIsbn(b.isbn)) qs.push('isbn:' + cleanIsbn(b.isbn));
  qs.push(`intitle:${b.title}` + (b.author ? ` inauthor:${String(b.author).split(',')[0]}` : ''));
  for (const q of qs) { let it = []; try { it = await gBooks(q, 10); } catch (e) {}
    const hit = it.map(i => i.volumeInfo || {}).filter(v => v.description && clean324(v.description).length > 40 && (q.startsWith('isbn:') || same324(b, v.title, v.authors)))
      .sort((x, y) => (y.language === 'fr') - (x.language === 'fr'))[0];
    if (hit) return {text: clean324(hit.description), src: 'Google Books'}; }
  try { const d = await SCANLY_SOURCES.request('https://openlibrary.org/search.json?' + new URLSearchParams({title: b.title, author: String(b.author || '').split(',')[0], limit: '3', fields: 'key,title,author_name'}), 'json', {});
    const w = (d && d.docs || []).find(x => same324(b, x.title, x.author_name));
    if (w && /^\/works\//.test(w.key)) { const o = await SCANLY_SOURCES.request('https://openlibrary.org' + w.key + '.json', 'json', {});
      const t = clean324(typeof o.description === 'string' ? o.description : o.description && o.description.value); if (t.length > 40) return {text: t, src: 'Open Library'}; } } catch (e) {}
  return null;
}
/* V4.34 : un résumé déjà cherché sans succès n'est pas recherché à chaque ouverture de la fiche. L'IA (recherche web) n'est
   sollicitée qu'une fois par livre en 6 mois (b.web80 = la recherche web a répondu ; b.iaKO434 = échec, nouvel essai 3 jours après) ;
   les bases gratuites, tous les 20 jours. Titre, auteur ou ISBN corrigé (b.descId434) → on recommence. */
const memeId434 = b => !b.descId434 || b.descId434 === summaryIdentity19(b);
const iaDue434 = b => !!cfg.key && (!memeId434(b) || !(b.web80 && Date.now() - b.web80 < 180 * DESC324.DAY) && !(b.iaKO434 && Date.now() - b.iaKO434 < 3 * DESC324.DAY));
const descDue434 = b => iaDue434(b) || !memeId434(b) || !(b.desc324 && Date.now() - b.desc324 < 20 * DESC324.DAY);
async function desc324(b, {ai = false} = {}) {
  if (!b || b.description || !b.title) return false; let got = false;
  const r = await descFree324(b).catch(() => null);
  if (r && !b.description) { b.description = r.text; b.descSrc324 = r.src; got = true; }
  else if (ai && iaDue434(b) && typeof webFill80 === 'function') { try { const d = await webFill80(b); b.web80 = Date.now(); delete b.iaKO434; got = Array.isArray(d) && d.includes('résumé'); } catch (e) { b.iaKO434 = Date.now(); if (/quota|429/i.test(e.message || '')) DESC324.quota = Date.now(); } }
  b.desc324 = Date.now(); b.descId434 = summaryIdentity19(b); b.updatedAt = Date.now();
  if (books.some(x => x.id === b.id)) await J324(b.id, () => DB.put('books', b));
  return got;
}
DESC324.run = async function () {
  if (this.running || !this.on() || navigator.onLine === false) return 0; this.running = true; let n = 0, ai = 0;
  try { await pret461(); /* V4.61 */ for (const b0 of this.todo().slice(0, this.MAX)) { const b = books.find(x => x.id === b0.id); if (!b || b.description) continue;
      const useAI = ai < this.AI && !(this.quota && Date.now() - this.quota < 6 * 36e5); if (useAI && iaDue434(b)) ai++;
      if (await desc324(b, {ai: useAI})) { n++; if (NAV.cur === b.id && $('#drawer.on') && !bookDirty) try { openBook(b.id, false, true); } catch (e) {} }
      await new Promise(r => setTimeout(r, 1500)); }
  } finally { this.running = false; }
  if (n) { toast(`${n} ${t324('résumé(s) ajouté(s)')}`); try { renderAll(); } catch (e) {} }
  return n;
};
/* fiche ouverte sur un livre sans résumé : on le cherche tout de suite */
{
  ficheApres(function (idOrBook, isNew) {
  try { const b = !isNew && books.find(x => x.id === (idOrBook && idOrBook.id || idOrBook));
      if (b && !b.wish && b.title && !b.description && DESC324.on() && !DESC324.tried.has(b.id) && descDue434(b) && !WD324() && navigator.onLine !== false) {
        DESC324.tried.add(b.id);
        IA.inBg(() => desc324(b, {ai: true})).then(ok => { if (ok && NAV.cur === b.id && $('#drawer.on') && !bookDirty) { openBook(b.id, false, true); toast(t324('Résumé ajouté')); } }).catch(() => {}); } } catch (e) {}
}); }

/* ---------- 3. Dos des livres ---------- */
/* la file en arrière-plan vérifie aussi par l'IA (comme la recherche manuelle) : sinon presque tout restait « à confirmer » */
if (typeof run300 === 'function') { const r0 = run300; run300 = function (o = {}) { if (!o.bulk && o.ai === undefined) o = {...o, ai: !!cfg.key}; return r0.call(this, o); }; DOS300.run = run300; }
const DOS324 = {busy: false, MAX: 12};
/* dos « à confirmer » déjà proposés : revérifiés une fois (code-barres puis IA) */
DOS324.recheck = async function () {
  if (this.busy || typeof fetchImg300 !== 'function' || typeof verify300 !== 'function') return 0; this.busy = true; let n = 0;
  try { await pret461(); const L = pasAutre461(pending300()).filter(b => !b.cand324).slice(0, this.MAX);
    for (const b of L) { if (hasImg360(b, 'backCover') || !b.backCand300) continue; const c = b.backCand300;
      const F = await fetchImg300(c.url); if (!F.img) { b.cand324 = Date.now(); continue; }
      let v = null; try { v = await verify300(b, F, await coverHash300(b), {ai: !!cfg.key}); if (v.state === 'ok') { b.backCover = jpeg300(F.img); b.backSrc89 = c.src; b.backUrl300 = c.url; delete b.backCand300; n++; } }
      finally { URL.revokeObjectURL(F.ou); }
      if (v && v.state === 'no') { b.backNo300 = [...new Set([...(b.backNo300 || []), c.url])].slice(-8); delete b.backCand300; }
      b.cand324 = Date.now(); b.updatedAt = Date.now(); await J324(b.id, () => DB.put('books', b));
      await new Promise(r => setTimeout(r, 800)); }
  } catch (e) { console.warn('LibraID V3.24 dos', e); } finally { this.busy = false; }
  if (n) { toast(`${n} ${t324('dos de livre confirmé(s)')}`); try { renderAll(); } catch (e) {} }
  return n;
};
/* pourquoi un livre n'a pas de dos */
function backWhy324() {
  const f = typeof fails300 === 'function' ? fails300() : {}, R = {noIsbn: 0, i979: 0, tried: 0, have: 0};
  for (const b of books) { if (b.wish) continue; if (hasImg360(b, 'backCover')) { R.have++; continue; } if (b.backCand300) continue;
    const i = typeof i13of300 === 'function' ? i13of300(b) : null;
    if (!i) R.noIsbn++; else { if (/^979/.test(i)) R.i979++; if (f[b.id]) R.tried++; } }
  return R;
}
if (typeof settingsHTML300 === 'function') { const s0 = settingsHTML300;
  settingsHTML300 = function () { const h = s0.apply(this, arguments), R = backWhy324();
    const why = `<p class="hint" id="pBackWhy324">${t324('Sans dos')} : <b data-no-i18n>${R.noIsbn}</b> ${t324('sans ISBN (le dos se cherche par l’ISBN)')}` +
      (R.tried ? ` · <b data-no-i18n>${R.tried}</b> ${t324('cherchés sans résultat (petits éditeurs : aucune photo du dos en ligne)')}` : '') +
      (R.i979 ? ` · <b data-no-i18n>${R.i979}</b> ${t324('ISBN 979 (pas de photo Amazon)')}` : '') +
      `. ${t324('Vous pouvez photographier le dos depuis la fiche › Couverture.')}</p>`;
    return h.replace(/<p class="hint" id="pBackMsg300"><\/p>/, why + '<p class="hint" id="pBackMsg300"></p>'); }; }

/* ---------- 4. Étiquettes du livre ---------- */
const LAB324 = 200;
function tagsUI324(b) {
  const inp = $('#dBody #eTags27'); if (!inp || inp.dataset.t324) return; inp.dataset.t324 = '1';
  const sec = inp.closest('.fsec20-body'); if (!sec) return;
  const old = sec.querySelector(':scope > .tags27'); if (old) old.remove();
  const lab = inp.previousElementSibling; if (lab && lab.classList.contains('l')) lab.textContent = t324('Étiquettes de ce livre (listes, séparées par des virgules)');
  const box = document.createElement('div'); box.id = 'tags324'; (inp.nextElementSibling && inp.nextElementSibling.tagName === 'DATALIST' ? inp.nextElementSibling : inp).after(box);
  let open = false;
  const draw = () => { const cur = parseTags27(inp.value), oth = allTags27().filter(t => !cur.includes(t));
    box.innerHTML = `<div class="tags27 own324">${cur.length ? cur.map(t => `<button type="button" class="tag27 on" data-rm324="${esc(t)}" data-no-i18n>${esc(t)} <span aria-hidden="true">✕</span></button>`).join('') : `<span class="hint">${t324('Aucune étiquette pour ce livre.')}</span>`}</div>` +
      (oth.length ? `<details class="sug324"${open ? ' open' : ''}><summary>${t324('Réutiliser une étiquette existante')} (<span data-no-i18n>${oth.length}</span>)</summary><div class="tags27">${oth.slice(0, 40).map(t => `<button type="button" class="tag27" data-add324="${esc(t)}" data-no-i18n>＋ ${esc(t)}</button>`).join('')}</div></details>` : '');
    const d = box.querySelector('details'); if (d) d.addEventListener('toggle', () => open = d.open); };
  box.addEventListener('click', e => { const x = e.target.closest('[data-rm324],[data-add324]'); if (!x) return; e.preventDefault();
    const cur = parseTags27(inp.value), k = x.dataset.rm324 ?? x.dataset.add324;
    inp.value = (x.dataset.rm324 != null ? cur.filter(t => t !== k) : [...cur, k]).join(', '); bookDirty = true; draw(); });
  inp.addEventListener('change', draw);
  draw();
  /* mention propre à ce livre */
  const w = document.createElement('div'); w.className = 'lab324w';
  w.innerHTML = `<label class="l" for="eLabel324">${t324('Mention propre à ce livre')}</label><textarea class="fld" id="eLabel324" rows="2" maxlength="${LAB324}" placeholder="${esc(t324('ex. Édition spéciale achetée au château du Clos Lucé'))}"></textarea><div class="hint">${t324('Visible seulement sur ce livre (jamais proposée pour les autres).')}</div>`;
  box.after(w); const ta = w.querySelector('textarea'); ta.value = b.label324 || ''; ta.addEventListener('input', () => bookDirty = true);
  const save = $('#bSave'); if (save && !save.dataset.l324) { save.dataset.l324 = '1'; const orig = save.onclick;
    save.onclick = function () { const v = String($('#eLabel324')?.value || '').trim().slice(0, LAB324); if (v) b.label324 = v; else delete b.label324; return orig && orig.apply(this, arguments); }; }
}
function labelHero324(b) {
  if (!b || !b.label324) return; const top = $('#dBody .det-top'); if (!top || top.querySelector('.lab324')) return;
  const box = top.querySelector('div[style*="flex:1"]') || top.lastElementChild; if (!box) return;
  const d = document.createElement('div'); d.className = 'lab324'; d.dataset.noI18n = ''; d.textContent = '★ ' + b.label324; box.append(d);
}
{ const bf = bindFiche20;
  bindFiche20 = function (b) { const r = bf.apply(this, arguments); try { tagsUI324(b); labelHero324(b); } catch (e) { console.warn('LibraID V3.24 étiquettes', e); } return r; }; }
/* une fois : longue étiquette d'un seul livre (texte coupé à 40 caractères) → mention propre à ce livre */
async function migrateTags324() {
  if (localStorage.getItem('scanly_lab324') === '1') return 0;
  const cnt = new Map(); books.forEach(b => tagsOf27(b).forEach(t => cnt.set(t, (cnt.get(t) || 0) + 1)));
  const L = [];
  for (const b of books) { const long = tagsOf27(b).filter(t => t.length >= 30 && cnt.get(t) === 1); if (!long.length) continue;
    b.label324 = [b.label324, ...long].filter(Boolean).join(' · ').slice(0, LAB324); b.tags = tagsOf27(b).filter(t => !long.includes(t)); if (!b.tags.length) delete b.tags;
    b.updatedAt = Date.now(); L.push(b); }
  if (L.length) await J324(L.map(b => b.id), () => DB.putMany('books', L));
  localStorage.setItem('scanly_lab324', '1'); return L.length;
}
/* ---------- Démarrage ---------- */
{ const go = () => { if (typeof books !== 'undefined' && books.length && DB.db) {
      setTimeout(async () => { try { const a = await migrateTags324(), g = await backfill324(); if (a || g) renderAll(); } catch (e) { console.warn('LibraID V3.24', e); } }, WD324() ? 600000 : 8000);
      if (!WD324()) { setTimeout(() => IA.inBg(() => DESC324.run()).catch(e => console.warn('LibraID V3.24 résumé', e)), 30000); setTimeout(() => IA.inBg(() => DOS324.recheck()), 45000); /* V3.28 : part « fond » du plafond IA */ }
    } else setTimeout(go, 3000); };
  setTimeout(go, 3000); }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const fiche324 = async () => { const b = books.find(x => !x.wish) || books[0]; if (!b || typeof openBook !== 'function') return; openBook(b.id); await new Promise(r => setTimeout(r, 600));
      const s = document.querySelector('#dBody details.fsec20[data-sec=reading27]'); if (s) s.open = true; };
    const th = T.find(t => t.k === 'order') || T[0];
    if (!all.some(p => p.k324t)) th.topics.unshift({k324t: true, v: ['3.24'], t: 'Étiquettes et mention d’un livre', s: 'Listes partagées ou texte propre à un seul livre',
      kw: 'etiquette etiquettes tag liste mention dedicace edition speciale propre livre chateau',
      steps: [
        {x: 'Dans la fiche, section « Lecture, suivi et étiquettes » : seules les étiquettes DE CE LIVRE sont affichées (✕ pour en retirer une). Une étiquette sert de liste : « À offrir », « Dédicacé »… regroupe plusieurs livres.', prep: fiche324, sel: ['#dBody #tags324', '#dBody']},
        {x: '« Réutiliser une étiquette existante » montre les étiquettes des autres livres : touchez-en une pour l’ajouter à ce livre. Elles ne s’appliquent jamais seules.', sel: ['#dBody .sug324', '#dBody']},
        {x: '« Mention propre à ce livre » : un texte qui ne concerne que ce livre (ex. « Édition spéciale achetée au château du Clos Lucé »). Il s’affiche sous le titre de la fiche et n’est jamais proposé ailleurs.', sel: ['#dBody #eLabel324', '#dBody']}]});
    const g = all.find(p => p.k323g);
    if (g && !g.k324) { g.k324 = true; g.v = [...new Set([...(g.v || []), '3.24'])];
      g.steps.push({x: 'Livre d’une série : le genre choisi est appliqué à tous les tomes de la série (↶ annule). Le genre est aussi rempli automatiquement par les recherches (Google Books, IA, web) ; les catégories anglaises sont rangées dans la liste (« Fiction » → Roman) et un tome sans genre prend celui de sa série.', sel: ['#dBody #eGenre', '#dBody']}); }
    const ad = T.find(t => t.k === 'add'), rs = all.find(p => p.k323r);
    if (rs && !rs.k324) { rs.k324 = true; rs.v = [...new Set([...(rs.v || []), '3.24'])];
      rs.steps = [{x: 'Un livre sans résumé (papier ou numérique) : LibraID cherche d’abord sans IA, par ISBN puis par titre et auteur (Google Books, Open Library), puis sur le web avec l’IA (clé Gemini). Ouvrir la fiche d’un livre sans résumé lance la recherche ; les autres sont complétés en arrière-plan, numériques d’abord.', sel: '#hAI'}]; }
    else if (ad && !all.some(p => p.k324r)) ad.topics.push({k324r: true, v: ['3.24'], t: 'Résumé du livre', s: 'Cherché par ISBN, titre et auteur', kw: 'resume synopsis description kindle numerique', steps: [{x: 'Ouvrir la fiche d’un livre sans résumé lance la recherche (Google Books, Open Library, puis web avec l’IA).', sel: '#hAI'}]});
    const d = all.find(p => (p.steps || []).some(s => /4e de couverture|dos du livre/i.test(s.x || '')));
    if (d && !d.k324) { d.k324 = true; d.v = [...new Set([...(d.v || []), '3.24'])];
      d.steps.push({x: 'Le dos se cherche par l’ISBN sur les fiches produit et est vérifié par son code-barres, sinon par l’IA. Paramètres › Dos des livres indique combien de livres n’ont pas d’ISBN ou n’ont aucune photo du dos en ligne : pour ceux-là, photographiez le dos (fiche › Couverture).', sel: ['#hSet', 'body']}); }
    return T;
  });
}
