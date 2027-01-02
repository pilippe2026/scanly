/* =====================================================================
   SCANIBOOK V2.90 – « COUVERTURE INCORRECTE ? » : NOUVELLE RECHERCHE + PROPOSITIONS
   Signalé : un clic sur « Couverture incorrecte ? » ne faisait rien.
   Cause : le bouton (V2.21, js/03_fiche.js) lisait e.currentTarget APRÈS une attente
   (prepareToolBook) : à ce moment le navigateur l'a déjà remis à null → erreur JavaScript,
   aucune recherche. Et même quand elle tournait, la revérification remplaçait la couverture
   en silence (ou la retirait) sans rien proposer.
   Maintenant :
   - la couverture actuelle est marquée « refusée » pour ce livre (b.badCovers87) : elle n'est
     plus jamais reproposée, ni par la recherche automatique ;
   - une fenêtre « Choisissez la bonne couverture » se remplit au fur et à mesure : Google Books
     (ISBN, titre + auteur), Open Library (toutes les éditions), couvertures par ISBN,
     moteur bibliographique (V2.84), catalogue BnF, puis recherche web IA (éditeur, auteur,
     libraires) si les bases trouvent peu de chose ; chaque image est vérifiée ;
   - un toucher sur une couverture la met en place (annulable) ; sinon « Retirer la
     couverture », « Photographier la couverture » ou « Chercher plus sur le web ».
   ===================================================================== */
'use strict';
const t87 = s => (typeof T28 === 'function' ? T28(s) : s);
const CV87 = {gen: 0, last: null};

/* depuis le livre 3D, l'outil ouvre maintenant une fenêtre : le zoom se ferme puis revient */
if (typeof STAY63 !== 'undefined') { const i = STAY63.indexOf('bCoverCheck21'); if (i >= 0) STAY63.splice(i, 1); }

const key87 = u => { try { return ckey(u); } catch (e) { return String(u || ''); } };
function badSet87(b) { return new Set((b && b.badCovers87) || []); }
/* la couverture affichée est refusée pour ce livre (adresse d'origine, jamais une photo en data:) */
function reject87(b) {
  const k = key87(b.coverUrl75 || b.cover); if (!k || /^(data:|blob:|§img:)/i.test(k)) return;
  const L = (b.badCovers87 || []).filter(x => x !== k); L.push(k); b.badCovers87 = L.slice(-12);
}
/* la recherche automatique n'utilise plus jamais une couverture refusée */
if (typeof coverFor21 === 'function') { const c0 = coverFor21;
  coverFor21 = function (b, avoid) {
    if (b && b.badCovers87 && b.badCovers87.length) { const a = new Set(avoid || []); b.badCovers87.forEach(k => a.add(k)); avoid = a; }
    return c0.call(this, b, avoid);
  }; }

/* ---------- recherche des couvertures candidates ---------- */
async function cands87(b, add, opt = {}) {
  const live = () => opt.gen === CV87.gen;
  const jobs = [];
  const gb = async q => { try { for (const it of await gBooks(q, 10, {force: true})) { if (!live()) return; if (gbMatch21(b, it)) await add(gbCover(it), 'Google Books', nom470.gb(it)); } } catch (e) {} };
  const isbn = SCANLY_SOURCES.validISBN(b.isbn) ? String(b.isbn).replace(/[^0-9X]/gi, '') : '';
  const au = b.author ? b.author.split(',')[0].trim().split(' ').pop() : '';
  if (isbn) jobs.push(gb('isbn:' + isbn), (async () => { try { await add(await coverByIsbn80(isbn), 'ISBN', await nom470.isbn(isbn)); } catch (e) {} })());
  if (b.title) jobs.push(gb('intitle:' + b.title + (au ? ' inauthor:' + au : '')));
  if (b.series && b.volume) jobs.push(gb(`${b.series} tome ${b.volume}` + (au ? ' inauthor:' + au : '')));
  jobs.push((async () => { try { const docs = await olSearch69(b, {force: true}), v = b.volume;
    for (const d of docs) { if (!live()) return; const an = (d.author_name || []).join(' ');
      for (const c of [...((d.editions && d.editions.docs) || []), d]) {
        if (!c.cover_i || !c.title || !titleMatch21(b, c.title, c.subtitle, an) || v && !volMatch(c.title + ' ' + (c.subtitle || ''), v)) continue;
        await add(`https://covers.openlibrary.org/b/id/${c.cover_i}-L.jpg`, 'Open Library', {t: [c.title, c.subtitle].filter(Boolean).join(' – '), v: v && volMatch(c.title + ' ' + (c.subtitle || ''), v) ? v : null, d: [].concat(c.publisher || d.publisher || [])[0] || ''}); } } } catch (e) {} })());
  jobs.push((async () => { if (typeof bib84 !== 'function' || typeof on84 === 'function' && !on84()) return;
    try { const R = await bib84(b, {titre476: autorite476(b) === 'titre'}); if (!live() || !R) return;
      if (R.isbn && !(isbn && sameIsbn313(R.isbn, isbn))) { try { await add(await coverByIsbn80(R.isbn), 'ISBN', nom470.rec((R.recs || []).find(r => r.isbns.includes(R.isbn))) || await nom470.isbn(R.isbn)); } catch (e) {} }
      for (const r of R.pool || []) if (r.cover) await add(r.cover, typeof name84 === 'function' ? name84(r.src) : r.src, nom470.rec(r));
      const arks = [...new Set((R.recs || []).map(r => /ark:\/12148\/cb\w+/.exec(r.url || '')).filter(Boolean).map(m => m[0]))].slice(0, 3);
      for (const a of arks) await add(`https://catalogue.bnf.fr/couverture?&appName=NE&idArk=${a}&couverture=1`, 'BnF', nom470.rec((R.recs || []).find(r => (r.url || '').includes(a))));
    } catch (e) {} })());
  await Promise.all(jobs);
}
/* recherche web IA : plusieurs couvertures possibles, adresses recopiées des pages */
async function web87(b, add, opt = {}) {
  if (src379() || !cfg.key || !navigator.onLine || typeof webPass86 !== 'function') return 0;
  const D = desc86(b), S = sites86(b).join(', '); let n = 0; const ad = async (u, s, i) => { if (await add(u, s, i)) n++; };
  const bad = [...badSet87(b)].filter(u => /^https:/i.test(u)).slice(0, 6);
  let o = {}; try { o = await webPass86(`Trouve sur le web la PREMIÈRE DE COUVERTURE de ce livre : ${JSON.stringify(D)}.
Cherche d'abord par ISBN s'il est connu, sinon par titre + auteur (+ éditeur, collection, tome). Petits éditeurs et autoédition compris : site de l'éditeur ou de l'auteur, puis libraires et sites d'occasion, dans cet ordre : ${S}.
${bad.length ? `Ces images ont été REFUSÉES par le lecteur (mauvaise couverture) : ne les propose pas : ${JSON.stringify(bad)}.\n` : ''}Donne plusieurs éditions ou sites différents si possible.
OUVRE les pages trouvées et recopie EXACTEMENT, caractère pour caractère, l'adresse https de l'image de couverture telle qu'elle est écrite dans la page (balise meta og:image, ou image principale du produit). N'invente et ne reconstruis JAMAIS une adresse. Vérifie que la page décrit bien ce livre (titre, auteur, tome).
Réponds UNIQUEMENT par un objet JSON : {"isbn":"ISBN-13 de cette édition ou null","pages":[{"page":"adresse de la page","site":"nom du site","titre":"titre du livre, avec son tome, tel qu'il est écrit sur la page","image":"adresse exacte de l'image ou null"}]} (8 pages au plus, la plus fiable d'abord).`); } catch (e) { return n; }
  if (opt.gen !== CV87.gen) return n;
  const pages = (Array.isArray(o.pages) ? o.pages : []).filter(p => p && typeof p === 'object').slice(0, 8);
  for (const p of pages) await ad(p.image, p.site || 'web', {t: p.titre || ''});
  const wi = String(o.isbn || '').replace(/[^0-9X]/gi, '');
  if (SCANLY_SOURCES.validISBN(wi)) { try { await ad(await coverByIsbn80(wi), 'ISBN (web)', await nom470.isbn(wi)); } catch (e) {} }
  const pl = pages.map(p => cleanUrl86(p.page)).filter(Boolean).slice(0, 5);
  if (n || !pl.length || opt.gen !== CV87.gen) return n;
  try { const o2 = await webPass86(`Ouvre chacune de ces pages et recopie EXACTEMENT, caractère pour caractère, l'adresse de l'image de la couverture du livre « ${D.titre || ''} »${D.auteur ? ' de ' + D.auteur : ''} : la valeur de la balise meta og:image ou twitter:image, sinon l'attribut src de l'image principale du produit. N'invente rien.
Pages : ${JSON.stringify(pl)}
JSON : {"images":[{"page":"…","titre":"titre du livre tel qu'il est écrit sur la page","image":"…"}]}`);
    for (const x of (Array.isArray(o2.images) ? o2.images : [])) if (x) await ad(x.image, 'web', {t: x.titre || (pages.find(p => cleanUrl86(p.page) === cleanUrl86(x.page)) || {}).titre || ''}); } catch (e) {}
  return n;
}

/* ---------- fenêtre « Choisissez la bonne couverture » ---------- */
async function open87(b) {
  if (!b) return;
  const gen = ++CV87.gen, seen = new Set(), bad = badSet87(b), cur = b.cover ? key87(b.coverUrl75 || b.cover) : '';
  const others = new Set(books.filter(x => x !== b && hasImg360(x, 'cover') && x.series && frere470(x, b)).map(x => key87(x.coverUrl75 || hasImg360(x, 'cover'))));
  const found = []; let webDone = false, busy = 0;
  openModal(`<div class="dhead"><h3>${esc(t87('Choisissez la bonne couverture'))}</h3><button class="x" data-close>×</button></div><div class="mbody" id="cov87">
    <div class="c87-top">${b.cover ? `<div class="c87-old"><img src="${esc(b.cover)}" alt="" referrerpolicy="no-referrer"><span>${esc(t87('Refusée'))}</span></div>` : ''}
      <p class="hint">${esc(t87('La couverture actuelle ne sera plus proposée pour ce livre. Touchez la bonne couverture ci-dessous.'))}<br><b>${esc(b.title || '')}</b>${b.volume && !tomes470(b.title).length ? ` · ${esc(t87('Tome'))} ${esc(String(b.volume))}` : ''}${b.author ? ' · ' + esc(b.author) : ''}${b.isbn ? ' · ISBN ' + esc(b.isbn) : ''}</p></div>
    <p class="hint" id="st87"><span class="spin"></span> ${esc(t87('Recherche dans les bases de livres…'))}</p>
    <div class="c87-grid" id="g87"></div>
    <div class="btns c87-act"><button type="button" class="btn s sm" id="w87">${I424('globe')} ${esc(t87('Chercher plus sur le web'))}</button><button type="button" class="btn s sm" id="p87">${I424('cam')} ${esc(t87('Photographier la couverture'))}</button>${b.cover ? `<button type="button" class="btn s sm" id="r87">✕ ${esc(t87('Retirer la couverture'))}</button>` : ''}</div></div>`);
  const box = () => document.getElementById('cov87');
  const status = () => { const s = $('#st87'); if (!s) return;
    s.innerHTML = busy ? `<span class="spin"></span> ${esc(t87(webDone ? 'Recherche de la couverture sur le web (éditeur, auteur, libraires)…' : 'Recherche dans les bases de livres…'))} ${found.length ? '· ' + found.length + ' ' + esc(t87('proposition(s)')) : ''}`
      : found.length ? esc(found.length + ' ' + t87('proposition(s) : touchez la bonne couverture.')) : esc((absente510(b) ? t87('Livre reconnu, mais les sites consultés n’ont pas encore son image. LibraID réessaie seul chaque semaine.') + ' ' : '') + t87(cfg.key || src379() ? 'Aucune autre couverture trouvée. Photographiez la couverture ou retirez-la.' : 'Aucune autre couverture dans les bases. Ajoutez votre clé Gemini (Paramètres) pour chercher sur les sites des éditeurs et des libraires, ou photographiez la couverture.'));
    const w = $('#w87'); if (w) { w.disabled = !!busy || !cfg.key; w.style.display = cfg.key && !src379() ? '' : 'none'; } };
  const add = async (raw, src, info) => {
    if (gen !== CV87.gen || !box()) return false;
    const u = typeof cleanUrl86 === 'function' ? cleanUrl86(raw) : String(raw || ''); if (!u) return false;
    const k = key87(u); if (seen.has(k) || bad.has(k) || k === cur || others.has(k)) return false; seen.add(k);
    if (!await imgOk86(u) || gen !== CV87.gen || !box()) return false;
    found.push({u, src, info}); const g = $('#g87'); if (src === 'Google Books' && !$('#cov87 .g379')) g.insertAdjacentHTML('beforebegin', logo379());
    if (g) g.insertAdjacentHTML('beforeend', `<button type="button" class="c87-t" data-i87="${found.length - 1}"><img src="${esc(u)}" alt="" referrerpolicy="no-referrer">${legende470(info, src)}</button>`);
    status(); return true; };
  const web = async () => { if (webDone || !cfg.key) return; webDone = true; busy++; status(); try { await web87(b, add, {gen}); } finally { busy--; status(); } };
  box().addEventListener('click', async e => {
    const t = e.target.closest('[data-i87]');
    if (t) { const c = found[+t.dataset.i87]; if (c) await choose87(b, c.u, c.src); return; }
    if (e.target.closest('#w87')) { webDone = false; await web(); return; }
    if (e.target.closest('#r87')) { await choose87(b, null, null); return; }
    if (e.target.closest('#p87')) { CV87.gen++; reject87(b); await saveBook(b); closeModal(); const p = $('#dBody #bCoverOpen'); if (p) p.click(); }
  });
  busy++; status();
  try { await cands87(b, add, {gen}); } finally { busy--; }
  if (gen !== CV87.gen || !box()) return;
  if (found.length < 3 && cfg.key) await web(); else status();
}
async function choose87(b, u, src) {
  CV87.gen++;
  const keys = ['cover', 'coverUrl75', 'coverSrc86', 'coverManual', 'badCovers87', 'coverPick87', 'cov494', 'sans494'], old = {};
  keys.forEach(k => { old[k] = b[k] === undefined ? undefined : JSON.parse(JSON.stringify(b[k])); });
  reject87(b);
  if (u) { b.cover = u; b.coverSrc86 = src || 'web'; b.coverPick87 = Date.now(); delete b.sans494; } else { b.cover = null; b.sans494 = Date.now(); }   // V4.96 : retirée exprès : pas de recherche automatique
  delete b.coverUrl75; delete b.coverManual;
  await saveBook(b); closeModal(); renderAll(); openBook(b.id, false, true);
  CV87.last = {id: b.id, u, src};
  showUndo(t87(u ? 'Nouvelle couverture choisie.' : 'Couverture retirée.'), async () => {
    keys.forEach(k => { if (old[k] === undefined) delete b[k]; else b[k] = old[k]; });
    await saveBook(b); renderAll(); openBook(b.id, false, true); });
}
/* le bouton de la fiche (et l'outil du livre 3D, qui le clique) ouvre la fenêtre de choix */
window.addEventListener('click', async e => {
  const btn = e.target.closest && e.target.closest('#bCoverCheck21'); if (!btn) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (btn.disabled) return;
  if (!await prepareToolBook()) return;
  const b = books.find(x => x.id === NAV.cur); if (b) open87(b);
}, true);
/* ---------- styles (pas de couche 3D, pas d'animation) ---------- */
document.head.insertAdjacentHTML('beforeend', `<style id="css87">
#cov87 .c87-top{display:flex;align-items:center;gap:12px;margin-bottom:8px}
#cov87 .c87-old{position:relative;flex:none;width:54px}
#cov87 .c87-old img{width:54px;height:80px;object-fit:cover;border-radius:4px;opacity:.55;-webkit-filter:grayscale(1);filter:grayscale(1)}
#cov87 .c87-old span{position:absolute;left:0;right:0;bottom:4px;text-align:center;font-size:.625rem;font-weight:700;color:#fff;background:#b3261e;border-radius:3px}
#cov87 .c87-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px;margin:8px 0 12px;min-height:40px}
#cov87 .c87-t{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;border:2px solid transparent;border-radius:8px;background:rgba(0,0,0,.05);cursor:pointer;min-height:44px;color:inherit;font:inherit}
#cov87 .c87-t:hover,#cov87 .c87-t:focus{border-color:var(--gold,#c9a227)}
#cov87 .c87-t img{width:100%;height:150px;object-fit:contain;background:#fff;border-radius:4px}
#cov87 .c87-act{flex-wrap:wrap}
html[data-mode29="dark"] #cov87 .c87-t{background:rgba(255,255,255,.07)}
@media (max-width:600px){#cov87 .c87-grid{grid-template-columns:repeat(3,1fr);gap:8px}#cov87 .c87-t img{height:120px}}
</style>`);

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    if (!all.some(p => p.k87)) {
      const add = T.find(t => t.topics && t.topics.some(p => p.k86)) || T.find(t => t.k === 'add') || T[0];
      const i = add.topics.findIndex(p => p.k86);
      add.topics.splice(i < 0 ? add.topics.length : i + 1, 0, {k87: true, t: 'Couverture incorrecte', s: 'Refuser une couverture et choisir la bonne', v: ['2.90'],
        kw: 'couverture incorrecte fausse mauvaise refuser autre proposition choisir remplacer',
        steps: [
          {x: 'Livre 3D › Couverture › « Couverture incorrecte ? » (ou le même bouton dans la fiche) : la couverture affichée est refusée et ne sera plus proposée pour ce livre.'},
          {x: 'Une fenêtre se remplit avec les autres couvertures trouvées : Google Books, Open Library, ISBN, BnF, moteur bibliographique, puis le web (éditeur, auteur, libraires) avec votre clé Gemini. Touchez la bonne : elle est mise en place (↶ pour annuler).'},
          {x: 'Rien ne convient ? « Chercher plus sur le web », « Photographier la couverture » ou « Retirer la couverture ».'}]});
    }
    return T;
  });
}
