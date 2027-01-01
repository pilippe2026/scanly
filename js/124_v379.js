/* =====================================================================
   SCANIBOOK V3.79 – SOURCES AUTORISÉES
   1. « Sources autorisées seulement » (Paramètres › Confidentialité et sécurité, scanly_sources379) : prépare l'édition vendue.
      Ni Google Books (ses conditions interdisent une application payante sans accord écrit), ni site marchand :
      - gBooks() ne répond plus et GB69.down est vrai (js/01_base.js) : tout passe par Open Library, la BnF, le Sudoc… ;
      - shopOn325() est faux ; la recherche web par l'IA ne rapporte plus d'image et reçoit la consigne SANS379 ;
      - verrou379 : une politique de sécurité (CSP) interdit au navigateur les images d'autres sites que HOTES379. Une couverture
        restée chez Google Books ou un marchand laisse donc la place à la couverture dessinée ; elle n'est pas effacée de la fiche.
        Une politique ajoutée ne se retire pas : la page se recharge quand on quitte ce mode, une fois les fenêtres fermées.
      VENTE379 = true (js/01_base.js) impose ce mode sans réglage.
   2. Partages (listes, étagère, carte de lecture, stories) : couverture dessinée, sauf scanly_partage379 = '1' (partage379).
      Un livre envoyé à un proche (Conseiller, carte carrée) : vraie couverture, sauf scanly_envoi472 = '0' (envoi472, V4.75).
      L'inventaire pour l'assurance, document personnel, garde les vraies couvertures.
   3. Tant que la bêta utilise Google Books : logo « Powered by Google » à côté des résultats (logo379), lien vers la page de
      chaque livre (lien379) et mention dans la fiche (b.gb379 = identifiant Google Books de la notice).
      Règles : https://developers.google.com/books/branding
   ===================================================================== */
'use strict';
const t379 = s => (typeof T28 === 'function' ? T28(s) : s);
const SANS379 = '\nN\'ouvre, ne cite et n\'utilise NI Google Books NI site marchand ou communautaire (Amazon, Fnac, Decitre, Cultura, E.Leclerc, Rakuten, Babelio, Goodreads…) : seulement le site de l\'éditeur ou de l\'auteur et les catalogues de bibliothèques. Toute adresse d\'image demandée vaut null.';
/* sites gardés dans les consignes de recherche web (SITES84, js/50_v284.js) */
const LIBRES379 = /éditeur|publisher|Verlagsseite|editorial|editore|editora|출판사|出版社|BnF|WorldCat|Library of Congress|DNB|BNE|OPAC|국립중앙도서관|NDL|Open Library/;

/* ---------- 1. Le mode ---------- */
function regle379(k, on) { try { localStorage.setItem(k, on ? '1' : '0'); } catch (e) {} }
let relance379 = null;
function verrou379() {
  const m = document.getElementById('verrou379');
  if (src379()) {
    if (relance379) { clearInterval(relance379); relance379 = null; }
    if (m) return;
    const n = document.createElement('meta'); n.id = 'verrou379'; n.httpEquiv = 'Content-Security-Policy';
    n.content = "img-src 'self' data: blob: " + HOTES379.map(h => `https://${h} https://*.${h}`).join(' '); document.head.appendChild(n);
    return;
  }
  if (!m || relance379) return;
  relance379 = setInterval(() => { if (document.querySelector('.a312,#modal.on,#drawer.on')) return; clearInterval(relance379); location.reload(); }, 700);
}
if (src379()) verrou379();
const ailleurs379 = () => books.filter(b => !libre379(b.cover)).length;

function reglages379() {
  const n = src379() ? 0 : ailleurs379();
  return `<div class="src493"><div class="sub97">${t379('Sources des livres')}</div>
    ${VENTE379 ? '' : `<label class="chk"><input type="checkbox" id="pSrc379" ${src379() ? 'checked' : ''}> ${t379('Sources autorisées seulement')}</label>`}
    <p class="hint">${VENTE379 ? t379('Fiches, couvertures et suggestions viennent des bibliothèques (BnF, Sudoc…), d’Open Library et de vos photos.') : t379('Sans Google Books ni sites marchands : fiches, couvertures et suggestions viennent des bibliothèques (BnF, Sudoc…), d’Open Library et de vos photos. Certains résumés et couvertures ne seront plus trouvés.')}${n ? ` <b data-no-i18n>${n}</b> ${t379('couverture(s) restée(s) sur un autre site seront remplacées par un dessin ; vos fiches ne sont pas modifiées.')}` : ''}</p>
    </div><div class="sub97">${t379('Images partagées')}</div>
    <label class="chk"><input type="checkbox" id="pEnv472" ${envoi472() ? 'checked' : ''}> ${t379('Envoyer la vraie couverture à un proche')}</label>
    <p class="hint">${t379('Pour « Conseiller » et la carte d’identité d’un livre. Un envoi privé seulement : acheter un livre ne donne pas le droit de publier sa couverture.')}</p>
    <label class="chk"><input type="checkbox" id="pPart379" ${partage379() ? 'checked' : ''}> ${t379('Montrer les vraies couvertures')}</label>
    <p class="hint">${t379('Listes, étagère, carte de lecture et stories : la couverture est dessinée par défaut, car les vraies sont protégées par le droit d’auteur. Cochez seulement pour un envoi privé.')}</p>`;
}
function brancher379(w, msg) {
  const s = w.querySelector('#pSrc379'), p = w.querySelector('#pPart379');
  if (s) s.addEventListener('change', () => {
    regle379('scanly_sources379', s.checked); verrou379();
    const shop = $('#pShop325'); if (shop) { shop.disabled = s.checked; shop.checked = shopOn325(); }
    msg(s.checked ? t379('Google Books et les sites marchands sont coupés.') : t379('Google Books est de nouveau utilisé. L’application se recharge à la fermeture de cette fenêtre.'));
    try { renderAll(); if (document.querySelector('#v-sug.on')) renderSug341(); } catch (e) {}
  });
  const n = w.querySelector('#pEnv472'); n.addEventListener('change', () => { regle379('scanly_envoi472', n.checked); msg(n.checked ? t379('Le livre conseillé part avec sa vraie couverture.') : t379('Le livre conseillé part avec une couverture dessinée.')); });
  p.addEventListener('change', () => { regle379('scanly_partage379', p.checked); msg(p.checked ? t379('Vraies couvertures dans les images partagées.') : t379('Couvertures dessinées dans les images partagées.')); });
}

/* recherche « Ajouter un livre » par titre : Open Library, au format des résultats de Google Books (quand Google Books est coupé ou muet) */
async function olVol379(q) {
  try {
    const d = await SCANLY_SOURCES.request('https://openlibrary.org/search.json?' + new URLSearchParams({q, lang: 'fr', limit: '8', fields: OLF69}), 'json', {});
    return (d.docs || []).map(o => { const e = o.editions?.docs?.[0] || {}, c = e.cover_i || o.cover_i;
      const i = (e.isbn || []).find(x => String(x).length === 13) || (e.isbn || [])[0];
      return {volumeInfo: {title: e.title || o.title, subtitle: e.subtitle || '', authors: o.author_name || [], publisher: (e.publisher || [])[0] || '', publishedDate: String(o.first_publish_year || ''),
        pageCount: o.number_of_pages_median || null, industryIdentifiers: i ? [{type: String(i).length === 13 ? 'ISBN_13' : 'ISBN_10', identifier: String(i)}] : [],
        imageLinks: c ? {thumbnail: `https://covers.openlibrary.org/b/id/${c}-M.jpg`, smallThumbnail: `https://covers.openlibrary.org/b/id/${c}-S.jpg`} : null}}; }).filter(x => x.volumeInfo.title).slice(0, 6);
  } catch (e) { return []; }
}

/* ---------- 3. Google Books : logo et liens ---------- */
const page379 = id => 'https://books.google.com/books?id=' + encodeURIComponent(id);
const lien379 = id => id ? `<a class="l379" href="${esc(page379(id))}" target="_blank" rel="noopener noreferrer">${t379('Voir sur Google Books')} ↗</a>` : '';
function logo379(id) {
  return `<p class="g379"><a href="https://www.google.com" target="_blank" rel="noopener noreferrer" data-no-i18n><img src="https://books.google.com/googlebooks/images/poweredby.png" alt="Powered by Google" referrerpolicy="no-referrer" data-oe="ph" data-ph="Powered by Google"></a>${lien379(id)}</p>`;
}
/* Suggestions : le logo paraît avec la première ligne qui montre des livres de Google Books */
function source379(list) {
  const h = document.getElementById('goo379'); if (h && !h.firstChild && list.some(it => /^gb:/.test(it.id))) h.innerHTML = logo379();
}
const google379 = b => !!(b.gb379 || /^gb:/.test(b.sug341 || '') || b.descSrc324 === 'Google Books' || b.priceSource === 'Google Books'
  || /books\.google\.|googleapis\.com\/books/.test(b.coverUrl75 || b.cover || '') || Object.values(b.prov84 || {}).some(l => Array.isArray(l) && l.includes('Google Books')));
ficheApres(function (idOrBook, isNew) {
  const old = document.getElementById('goof379'); if (old) old.remove();
  const id = idOrBook && idOrBook.id || idOrBook, b = isNew ? idOrBook : books.find(x => x.id === id), body = document.getElementById('dBody'); if (!b || !body || !google379(b)) return;
  const v = b.gb379 || (/^gb:/.test(b.sug341 || '') ? b.sug341.slice(3) : ''), i = cleanIsbn(b.isbn || '');
  const lien = v ? lien379(v) : i ? `<a class="l379" href="https://books.google.com/books?vid=ISBN${esc(i)}" target="_blank" rel="noopener noreferrer">${t379('Voir sur Google Books')} ↗</a>` : '';
  const p = document.createElement('p'); p.id = 'goof379'; p.className = 'hint'; p.innerHTML = `${t379('Notice complétée avec Google Books.')} ${lien}`;
  const r = document.getElementById('rd327'); if (r) r.appendChild(p); else body.appendChild(p);
});

{ const st = document.createElement('style'); st.id = 'css379'; st.textContent =
    '.g379{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:6px 0;font-size:.8125rem}.g379>a:first-child{display:inline-flex;align-items:center;background:#fff;color:#444;border-radius:6px;padding:4px 8px;text-decoration:none}.g379 img{display:block;height:auto;max-width:130px}'
  + '.l379{display:inline-flex;align-items:center;min-height:44px;color:inherit;text-decoration:underline}#aRes .l379{min-height:32px}#goof379{margin:10px 0 0}#goof379 .l379{margin-left:4px}#goo379:empty{display:none}';
  document.head.appendChild(st); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  const prep = async () => { if (typeof openSettings !== 'function') return; openSettings(); await new Promise(r => setTimeout(r, 400));
    const d = document.querySelector('#pPart379')?.closest('details'); if (d) d.open = true; document.querySelector('#pPart379')?.scrollIntoView?.({block: 'center'}); await new Promise(r => setTimeout(r, 200)); };
  sujet51('set', {k379: true, v: ['3.79', '4.75'], t: 'Sources autorisées et images partagées', s: 'Sans Google Books ni sites marchands ; vraie couverture ou dessin',
    kw: 'source sources autorisees google books logo marchand amazon droit auteur couverture dessinee partage partager image vraie bnf open library',
    steps: [
      {x: 'Paramètres › Couvertures et fiches › « Sources autorisées seulement » : LibraID n’utilise plus ni Google Books ni site marchand. Les bibliothèques, Open Library et vos photos prennent le relais. Vos fiches ne sont pas modifiées.', prep, sel: ['#pSrc379', '#mbox']},
      {x: 'Un livre conseillé à un proche part avec sa vraie couverture si « Envoyer la vraie couverture à un proche » est coché. Dans les listes et les images à publier, elle est dessinée ; « Montrer les vraies couvertures » la remet pour un envoi privé.', prep, sel: ['#pPart379', '#mbox']},
      {x: 'Quand un résultat vient de Google Books, son logo et un lien « Voir sur Google Books » l’indiquent.', sel: ['#mbox']}]});
}
