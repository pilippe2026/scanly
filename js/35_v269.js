/* =====================================================================
   SCANIBOOK V2.69 – Les couvertures reviennent automatiquement.
   Cause : Google Books refuse désormais toute recherche faite SANS clé (quota anonyme = 0,
   erreur HTTP 429). Les fiches se complétaient donc sans couverture, sans message.
   Correctifs (js/01_base.js, book_sources.js) :
   - Google Books avec une clé : clé Google Books des Paramètres, sinon la clé Gemini si Google l'accepte ;
     sans clé valable, Google Books est mis de côté pour la session (plus d'attente inutile).
   - Open Library cherche aussi dans les ÉDITIONS (édition française d'une œuvre au titre anglais).
   - BnF : retrouve l'ISBN de l'édition française (titre + auteur), puis la couverture par cet ISBN.
   Ici (interface) :
   - Paramètres : champ « Clé Google Books (facultative) » + bouton « Chercher les couvertures manquantes ».
   - Fiche / livre 3D, menu Couverture : « Chercher la couverture sur Internet » quand il n'y en a pas.
   - Rattrapage : une fois après la mise à jour, proposition de chercher les couvertures manquantes
     (en arrière-plan, 2 livres à la fois, sans bloquer l'application).
   - Message unique (par session) quand Google Books refuse : explique et propose d'ajouter une clé.
   ===================================================================== */
const COV69 = {running: false, offerKey: 'scanly_cov69_offer'};
const missing69 = () => books.filter(b => !b.wish && b.title && !b.unknown && !b.cover && !b.coverManual);

/* recherche en arrière-plan des couvertures manquantes */
async function coversMissing69(list, opts = {}) {
  const L = (list || missing69()).filter(b => !b.cover && !b.coverManual && b.title);
  if (!L.length) { if (!opts.silent) toast(T28('Tous les livres ont déjà une couverture')); return 0; }
  if (COV69.running) { toast(T28('Recherche de couvertures déjà en cours…')); return 0; }
  COV69.running = true; let k = 0, n = 0, lastR = 0;
  const pill = t => { try { bgPill(t); } catch (e) {} };
  pill(`<span class="spin"></span> ${T28('Couvertures')} 0/${L.length}`);
  try {
    await pool(L, 2, async b => {
      try { if (!b.cover && books.includes(b)) { const u = await coverFor(b, sharedCovers()); if (u && !b.cover && !b.coverManual && books.includes(b)) { b.cover = u; await saveBook(b); n++; } } } catch (e) {}
      k++; pill(`<span class="spin"></span> ${T28('Couvertures')} ${k}/${L.length} · ${n} ${T28('trouvée(s)')}`);
      const now = performance.now(); if (n && now - lastR > 4000 && !$('#drawer').classList.contains('on')) { lastR = now; try { renderAll(); } catch (e) {} }
    });
  } finally { COV69.running = false; }
  try { renderAll(); } catch (e) {}
  pill(`${n} ${T28('couverture(s) trouvée(s) sur')} ${L.length}`); setTimeout(() => { if (!COV69.running && !BG.running) pill(''); }, 12000);
  const miss = L.length - n;
  toast(`${n} ${T28('couverture(s) trouvée(s) sur')} ${L.length}.` + (miss ? ' ' + (GB69.down && !localStorage.getItem('scanly_gbkey') ? T28('Pour les autres, ajoutez une clé Google Books dans Paramètres, ou photographiez la couverture (menu Couverture du livre).') : T28('Pour les autres, photographiez la couverture (menu Couverture du livre).')) : ''), 10000);
  return n;
}

/* ---------- message quand Google Books refuse ---------- */
window.addEventListener('scanly-gb69', () => {
  const own = !!localStorage.getItem('scanly_gbkey'), t0 = Date.now();
  const msg = own
    ? T28('Google Books refuse votre clé (quota ou clé invalide) : les couvertures sont cherchées sur Open Library et à la BnF. Vérifiez la clé dans Paramètres.')
    : T28('Google Books n’accepte plus les recherches sans clé : les couvertures sont cherchées sur Open Library et à la BnF. Pour en trouver davantage, ajoutez une clé Google Books dans Paramètres.');
  // après la fin des fiches en cours (sinon le message de fin le recouvrirait)
  const show = () => { if ((BG.running || COV69.running) && Date.now() - t0 < 180000) return setTimeout(show, 1000); setTimeout(() => { GB69.notice = msg; toast(msg, 12000); }, 9500); };
  setTimeout(show, 600);
});

/* ---------- Paramètres : clé Google Books + rattrapage ---------- */
{ const o = openSettings; openSettings = function () { const r = o.apply(this, arguments);
  try {
    const anchor = $('#pMsg') && $('#pMsg').closest('.btns');
    if (anchor && !$('#pGbKey69')) {
      const has = !!localStorage.getItem('scanly_gbkey');
      anchor.insertAdjacentHTML('afterend', `<div id="gb69" style="margin-top:14px">
        <label class="l" for="pGbKey69">${T28('Clé Google Books (facultative, pour les couvertures)')}</label>
        <input class="fld" id="pGbKey69" type="password" value="${esc(localStorage.getItem('scanly_gbkey') || '')}" placeholder="AIza…" autocomplete="off" autocapitalize="off" autocorrect="off">
        <p class="hint">${T28('Google Books n’accepte plus les recherches sans clé. Sans clé, SCANIBOOK cherche les couvertures sur Open Library et à la BnF. Avec une clé (gratuite : console.cloud.google.com › Bibliothèque › « Books API » › Activer, puis Identifiants › Créer une clé API), les couvertures sont bien plus souvent trouvées. Votre clé Gemini est essayée automatiquement si Google l’accepte.')}</p>
        <div class="btns"><button type="button" class="btn s" id="pGbTest69">${T28('Enregistrer et tester')}</button><span class="hint" id="pGbMsg69" style="align-self:center">${has ? T28('Clé enregistrée') : ''}</span></div></div>`);
      $('#pGbTest69').onclick = async () => {
        const v = $('#pGbKey69').value.trim(); if (v) localStorage.setItem('scanly_gbkey', v); else localStorage.removeItem('scanly_gbkey');
        GB69.down = false; GB69.warned = false; GB69.why = ''; try { localStorage.removeItem('scanly_gb69_gem'); } catch (e) {}   /* la clé Gemini est réessayée (Books API activée depuis ?) */ const m = $('#pGbMsg69'); m.innerHTML = '<span class="spin"></span> Test…';
        const k = gbKey69();
        try { await SCANLY_SOURCES.request('https://www.googleapis.com/books/v1/volumes?q=isbn:9782070612758&maxResults=1', 'json', {force: true, extra: k ? '&key=' + encodeURIComponent(k.k) : ''});
          m.textContent = k ? (k.src === 'books' ? T28('Google Books répond : clé valable') : T28('Google Books accepte votre clé Gemini')) : T28('Google Books répond sans clé');
        } catch (e) { if (k && k.src === 'gemini' && /HTTP 40[03]/.test(e.message)) { try { localStorage.setItem('scanly_gb69_gem', hash69(k.k)); } catch (er) {}
            m.textContent = T28('Votre clé Gemini n’est pas autorisée pour Google Books : activez « Books API » sur son projet Google Cloud (voir l’aide « Couvertures automatiques »), ou collez une clé Google Books ici.'); }
          else m.textContent = T28('Google Books refuse') + ' (' + e.message + ')' + (k ? '' : ' – ' + T28('ajoutez une clé')); }
      };
    }
    const cov = $('#pCov');
    if (cov && !$('#pCovMiss69')) {
      const n = missing69().length;
      cov.insertAdjacentHTML('beforebegin', `<button class="btn g" id="pCovMiss69" title="${esc(T28('Cherche en arrière-plan la couverture des livres qui n’en ont pas'))}">${T28('Chercher les couvertures manquantes')} (${n})</button>`);
      $('#pCovMiss69').onclick = () => { if (!missing69().length) return toast(T28('Tous les livres ont déjà une couverture')); try { closeModal(); } catch (e) {} coversMissing69(); };
    }
  } catch (e) { console.warn('SCANIBOOK V2.69 paramètres', e); }
  return r; }; }

/* ---------- Fiche / livre 3D : chercher la couverture de CE livre ---------- */
if (typeof TOOLS58 !== 'undefined' && !TOOLS58.cover.includes('#bCoverFind69')) TOOLS58.cover.push('#bCoverFind69');
if (typeof HID62 !== 'undefined' && !HID62.cover.includes('#bCoverFind69')) HID62.cover.push('#bCoverFind69');
if (typeof IC60 !== 'undefined') IC60.bCoverFind69 = 'check';
document.addEventListener('click', async e => {
  const btn = e.target.closest && e.target.closest('#bCoverFind69'); if (!btn || btn.disabled) return;
  e.preventDefault(); e.stopPropagation();
  const b = books.find(x => x.id === NAV.cur); if (!b) return;
  if (typeof prepareToolBook === 'function' && !await prepareToolBook()) return;
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span> ' + T28('Recherche…');
  toast(T28('Recherche de la couverture (Google Books, Open Library, BnF)…'), 6000);
  const oldIsbn = b.isbn; let u = null;
  window.CV21 = {force: true, ok: 0, err: 0, msgs: new Set()};
  try { u = await coverFor(b, sharedCovers()); } catch (err) {} finally { window.CV21 = null; }
  if (u) { b.cover = u; await saveBook(b); try { renderAll(); } catch (er) {} openBook(b.id, false, true);
    showUndo(T28('Couverture trouvée') + (b.isbn && b.isbn !== oldIsbn ? ` (ISBN ${b.isbn})` : ''), async () => { b.cover = null; b.isbn = oldIsbn; await saveBook(b); renderAll(); openBook(b.id, false, true); });
  } else { if (b.isbn !== oldIsbn && !b.isbn305) b.isbn = oldIsbn; if (b.isbn305) { try { await saveBook(b); openBook(b.id, false, true); } catch (er) {} } btn.disabled = false; btn.textContent = T28('Chercher la couverture sur Internet');
    toast(T28('Aucune couverture trouvée pour ce titre.') + ' ' + (b.why307 ? b.why307 : GB69.down && !localStorage.getItem('scanly_gbkey') ? T28('Ajoutez une clé Google Books dans Paramètres, ou photographiez la couverture (« Ajouter une couverture »).') : T28('Vérifiez le titre et l’auteur, ou photographiez la couverture (« Ajouter une couverture »).')), 10000); }
}, true);

/* ---------- Rattrapage proposé une fois après la mise à jour ---------- */
function offer69() {
  try {
    if (localStorage.getItem(COV69.offerKey) || !navigator.onLine || $('#offer69')) return;
    const n = missing69().length; if (!n) { localStorage.setItem(COV69.offerKey, VERSION); return; }
    // V3.26 : carte affichée par le gestionnaire de messages (jamais sur une fiche ouverte ni pendant la saisie)
    const d = document.createElement('div'); d.id = 'offer69'; d.setAttribute('role', 'dialog');
    d.innerHTML = `<b>${n} ${T28(n > 1 ? 'livres n’ont pas de couverture' : 'livre n’a pas de couverture')}</b><span>${T28('Voulez-vous les chercher maintenant ? La recherche se fait en arrière-plan.')}</span><div class="btns"><button type="button" class="btn p" data-o69="go">${T28('Chercher')}</button><button type="button" class="btn s" data-o69="no">${T28('Plus tard')}</button></div>`;
    nudge326(d);
    d.onclick = ev => { const a = ev.target.closest('[data-o69]'); if (!a) return; localStorage.setItem(COV69.offerKey, VERSION); d.remove(); if (a.dataset.o69 === 'go') coversMissing69(); else tip326(T28('Plus tard : Paramètres › Chercher les couvertures manquantes'), 6000); };
  } catch (e) { console.warn('SCANIBOOK V2.69 offre', e); }
}
setTimeout(offer69, 7000);
{ const st = document.createElement('style'); st.id = 'v269css';
  st.textContent = `#offer69{position:fixed;z-index:80;left:16px;right:16px;bottom:calc(84px + env(safe-area-inset-bottom));margin:0 auto;max-width:420px;background:var(--card,#fff);color:var(--ink,#1e293b);border:1px solid rgba(15,23,42,.15);border-radius:14px;box-shadow:0 10px 30px rgba(15,23,42,.25);padding:14px 16px;display:flex;flex-direction:column;gap:6px;font-size:14px}
#offer69[hidden]{display:none}#offer69 span{opacity:.8}#offer69 .btns{margin-top:4px}
@media (min-width:900px){#offer69{left:auto;right:24px;bottom:24px}}`;
  document.head.appendChild(st); }

/* ---------- Aide (chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  const themesBefore69 = themes51;
  themes51 = function () {
    const T = themesBefore69(), set = T.find(t => t.k === 'set') || T[T.length - 1];
    if (set && set.topics && !set.topics.some(p => p.k69)) set.topics.splice(1, 0, {k69: true, v: ['2.69'],
      t: 'Couvertures automatiques', s: 'Pourquoi une couverture manque, comment la retrouver',
      kw: 'couverture couvertures automatique manquante absente google books cle open library bnf image',
      steps: [
        {x: 'Après un scan, SCANIBOOK cherche seul la couverture de chaque livre (Google Books, Open Library, BnF). Google Books n’accepte plus les recherches sans clé : sans clé, les couvertures viennent d’Open Library et de la BnF, et certaines peuvent manquer.'},
        {x: 'Votre clé Gemini peut aussi servir aux couvertures : sur console.cloud.google.com, choisissez le projet de cette clé, Bibliothèque › « Books API » › Activer ; dans Identifiants, la clé ne doit pas être limitée à la seule « Generative Language API ». Puis touchez ici « Enregistrer et tester » (champ vide = test de la clé Gemini). Vous pouvez aussi coller une clé Google Books à part.', prep: () => settings51('#pGbKey69'), sel: '#pGbKey69'},
        {x: 'Ce bouton cherche en arrière-plan la couverture de tous les livres qui n’en ont pas encore (par exemple ceux scannés récemment).', prep: () => settings51('#pCovMiss69'), sel: '#pCovMiss69'},
        {x: 'Pour un seul livre : touchez le livre en haut de la fiche, puis « Couverture » › « Chercher la couverture sur Internet ». Si rien n’est trouvé, « Ajouter une couverture » permet de la photographier.'}
      ]});
    return T;
  };
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  const stepsBefore69 = steps41;
  steps41 = function () {
    const S = stepsBefore69.apply(this, arguments);
    const p = S.find(s => s.t === 'Profil et paramètres');
    if (p && !/couverture/i.test(p.x || '')) p.x = (p.x || '') + ' Vous pouvez aussi y ajouter une clé Google Books pour que les couvertures soient trouvées automatiquement.';
    return S;
  };
}
