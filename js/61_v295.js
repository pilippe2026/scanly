/* =====================================================================
   SCANIBOOK V2.95 – « À vérifier » › « Sans couverture » : relancer la recherche en masse.
   - Bouton « Relancer la recherche des couvertures (N) » au-dessus de la liste (puce Sans couverture),
     pour tous les livres listés (la recherche du champ « Rechercher » est respectée).
   - Même moteur que le bouton d'un seul livre : bases bibliographiques V2.84, couverture par ISBN V2.80,
     BnF, Open Library, Google Books (V2.69), couvertures refusées exclues (V2.90) ; option « sites des
     éditeurs et libraires » (Gemini V2.86), plus lente, seulement si une clé Gemini est enregistrée.
   - Barre de progression + « Arrêter » ; 2 livres à la fois (1 avec Gemini) et une courte pause entre
     deux livres pour ne pas dépasser les quotas des sites.
   - Jamais de remplacement : un livre qui a déjà une couverture, ou une couverture photographiée
     (coverManual), n'est pas touché.
   - ↶ annule TOUTES les couvertures trouvées en une seule fois (une étape du journal J70), même si
     l'on touche l'écran pendant la recherche ; ↶ pendant la recherche l'arrête.
   - Les images sont ensuite copiées dans l'appareil par COV75 (V2.75), comme d'habitude.
   ===================================================================== */
const RC95 = {on: false, stop: false, k: 0, n: 0, tot: 0, g: null, web: false, gap: 350};
const t95 = s => T28(s);

/* livres concernés : ceux de la liste « Sans couverture » (avec la recherche en cours) */
function list95() {
  const q = textNorm18(REVIEW18.q || ''), hit = b => !q || textNorm18([b.title, b.author, b.series, b.isbn].join(' ')).includes(q);
  return sorted(books.filter(b => !b.wish && !hasImg360(b, 'cover') && !b.coverManual && (b.title || b.isbn) && hit(b) && reviewReasons18(b).includes('cover')));
}

/* enregistre dans UNE étape d'annulation, gardée d'un livre à l'autre */
function save95(b) { const p = (RC95.lock || Promise.resolve()).then(() => save95x(b)); RC95.lock = p.catch(() => {}); return p; } // une écriture à la fois
async function save95x(b) {
  const J = typeof J70 !== 'undefined' ? J70.J : null;
  if (!J) return saveBook(b);
  if (RC95.g && !J.undo.includes(RC95.g)) { RC95.stop = true; RC95.undone = true; return false; } // ↶ pendant la recherche
  const cur = J.cur, gest = J.gest, armed = J.armed;
  if (RC95.g) J.cur = RC95.g;
  else { J.cur = null; J.gest = {at: Date.now(), label: t95('Couvertures retrouvées'), lp: 2}; J.armed = true; }
  try { await saveBook(b); }
  finally {
    if (!RC95.g && J.cur) RC95.g = J.cur;
    if (cur !== RC95.g) { J.cur = cur; J.gest = gest; J.armed = armed || J.armed; }
  }
  return true;
}

async function run95(list, web) {
  if (RC95.on || !list.length) return;
  Object.assign(RC95, {on: true, stop: false, undone: false, k: 0, n: 0, tot: list.length, g: null, web: !!web});
  paint95();
  let lastR = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    await pool(list, web ? 1 : 2, async b => {
      if (RC95.stop) return;
      try {
        if (books.includes(b) && !b.cover && !b.coverManual) {
          let u = null, src = null;
          try { u = await coverFor(b, sharedCovers()); } catch (e) {}
          if (!u && web && cfg.key && !RC95.stop && typeof coverWeb86 === 'function') {
            try { const r = await coverWeb86(b, {engine: false, avoid: sharedCovers()}); if (r) { u = r.url; src = r.src; } } catch (e) {}
          }
          if (u && books.includes(b) && !b.cover && !b.coverManual) { // re-vérifié : rien n'est écrasé
            b.cover = u; if (src) b.coverSrc86 = src;
            if (await save95(b)) RC95.n++; else b.cover = null;
          }
        }
      } catch (e) {}
      RC95.k++; paint95();
      const now = performance.now();
      if (RC95.n && now - lastR > 5000 && !$('#drawer').classList.contains('on')) { lastR = now; try { renderAll(); } catch (e) {} }
      if (!RC95.stop) await wait(RC95.gap);
    });
  } finally { RC95.on = false; }
  try { renderAll(); } catch (e) {}
  const miss = RC95.k - RC95.n;
  let msg = RC95.n + ' ' + t95('couverture(s) trouvée(s) sur') + ' ' + RC95.k + (RC95.k < RC95.tot ? ' (' + t95('recherche arrêtée') + ')' : '') + '.';
  if (RC95.n) msg += ' ↶ ' + t95('annule tout en une fois.');
  if (miss) msg += ' ' + (!web && cfg.key ? t95('Pour les autres, cochez « Aussi sur les sites des éditeurs et libraires » et relancez, ou photographiez la couverture.') : t95('Pour les autres, photographiez la couverture (menu Couverture du livre).'));
  if (RC95.undone) msg = t95('Recherche arrêtée : les couvertures trouvées ont été annulées.');
  toast(msg, 9000); paint95();
}

/* ---------- panneau dans « À vérifier » ---------- */
function html95() {
  if (RC95.on) {
    const pc = RC95.tot ? Math.round(RC95.k / RC95.tot * 100) : 0;
    return `<div class="rc95 on" id="rc95" role="status" aria-live="polite">
      <div class="rc95-l"><span class="spin"></span> <span id="rc95t">${t95('Recherche des couvertures')} ${RC95.k}/${RC95.tot} · ${RC95.n} ${t95('trouvée(s)')}</span></div>
      <div class="rc95-bar"><i id="rc95i" style="width:${pc}%"></i></div>
      <button type="button" class="btn s sm" data-rc95="stop"${RC95.stop ? ' disabled' : ''}>${RC95.stop ? t95('Arrêt en cours…') : '■ ' + t95('Arrêter')}</button></div>`;
  }
  const L95 = list95(), n = L95.length, m = L95.filter(bloquee487).length; if (!n) return '';
  return `<div class="rc95" id="rc95">${m ? `<p class="hint" id="inv494"><b data-no-i18n>${m}</b> ${t95('couverture(s) ne peuvent plus s’afficher : leur site l’interdit ou a retiré l’image. LibraID en cherche d’autres, seul.')}</p>` : ''}
    <button type="button" class="btn g" id="rc95b" data-rc95="go">${I424('search')} ${t95('Relancer la recherche des couvertures')} (${n})</button>
    ${cfg.key ? `<label class="rc95-w"><input type="checkbox" id="rc95w"${RC95.web ? ' checked' : ''}> ${t95('Aussi sur les sites des éditeurs et libraires (Gemini, plus lent)')}</label>` : ''}
    <p class="hint">${t95('Cherche à nouveau sur toutes les sources, pour tous les livres listés. Une couverture déjà présente ou photographiée n’est jamais remplacée. ↶ annule tout en une fois.')}</p></div>`;
}
function paint95() {
  const box = $('#rc95');
  if (box && RC95.on && box.classList.contains('on') && !RC95.stop) { // mise à jour légère, sans tout redessiner
    const pc = RC95.tot ? Math.round(RC95.k / RC95.tot * 100) : 0;
    $('#rc95t').textContent = `${t95('Recherche des couvertures')} ${RC95.k}/${RC95.tot} · ${RC95.n} ${t95('trouvée(s)')}`; $('#rc95i').style.width = pc + '%';
  } else place95();
  try { bgPill(RC95.on ? `<span class="spin"></span> ${t95('Couvertures')} ${RC95.k}/${RC95.tot} · ${RC95.n} ${t95('trouvée(s)')}` : ''); } catch (e) {}
}
function place95() {
  const root = $('#v-review'); if (!root) return;
  const old = $('#rc95'); if (old) old.remove();
  const o69 = $('#offer69'); if (o69) o69.remove();
  if (REVIEW18.filter !== 'cover' && !RC95.on) { // V3.34 : la proposition « N livres sans couverture » vit ici, jamais par-dessus une autre vue
    const h = typeof offerHTML69 === 'function' && !COV69.running ? offerHTML69() : '', at = root.querySelector('.rv72-chips');
    if (h && at) at.insertAdjacentHTML('afterend', h);
    return; }
  const at = root.querySelector('.rv72-chips'); if (!at) return;
  at.insertAdjacentHTML('afterend', html95());
}
{ const r0 = renderReviewQueue18;
  renderReviewQueue18 = function () { const r = r0.apply(this, arguments); try { place95(); } catch (e) {} return r; }; }

document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-rc95]'); if (!t) return;
  if (t.dataset.rc95 === 'stop') { RC95.stop = true; place95(); return; }
  if (t.dataset.rc95 === 'go') {
    const L = list95(); if (!L.length) { toast(t95('Tous les livres listés ont déjà une couverture')); return; }
    const w = $('#rc95w'); run95(L, !!(w && w.checked && cfg.key));
  }
});
document.addEventListener('change', e => { if (e.target && e.target.id === 'rc95w') RC95.web = e.target.checked; });

{ const st = document.createElement('style');
  st.textContent = '.rc95{margin:10px 0 4px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}.rc95 .hint{flex:1 1 100%;margin:0}'
    + '.rc95-w{display:flex;align-items:center;gap:6px;font-size:.8125rem;cursor:pointer}.rc95-w input{width:18px;height:18px;margin:0}'
    + '.rc95.on{padding:10px 12px;border:1px solid var(--line,#d8d0bf);border-radius:14px}.rc95-l{flex:1 1 220px;font-weight:600;font-size:.875rem}'
    + '.rc95-bar{flex:1 1 100%;order:3;height:6px;border-radius:3px;background:rgba(127,127,127,.25);overflow:hidden}.rc95-bar i{display:block;height:100%;background:var(--gold2,#c9a24a)}'
    + '@media(max-width:600px){#rc95b{flex:1 1 100%;white-space:normal}}';
  document.head.appendChild(st); }

/* ---------- Aide intégrée et visite guidée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, add = T.find(t => t.k === 'add') || T[0];
    if (add && add.topics && !T.some(t => (t.topics || []).some(p => p.k95))) {
      const k = add.topics.findIndex(p => p.g72);
      add.topics.splice(k >= 0 ? k + 1 : add.topics.length, 0, {k95: true, v: ['2.95'], t: 'Retrouver les couvertures manquantes', s: 'Relancer la recherche pour tous les livres sans couverture',
        kw: 'couverture couvertures manquante manquantes sans couverture relancer recherche masse tous a verifier image',
        steps: [
          {x: 'Dans « À vérifier », touchez la puce « Sans couverture » : la liste montre tous les livres qui n’ont pas encore de couverture.', prep: async () => { await view51('review'); REVIEW18.filter = 'cover'; renderReviewQueue18(); await wait51(120); }, sel: ['#v-review [data-f72="cover"]']},
          {x: '« Relancer la recherche des couvertures » cherche à nouveau sur toutes les sources (BnF, Open Library, Google Books, bases bibliographiques…) pour tous les livres listés. Une barre montre l’avancement ; « Arrêter » interrompt. Le champ « Rechercher » limite la relance aux livres qu’il affiche.', prep: async () => { await view51('review'); REVIEW18.filter = 'cover'; renderReviewQueue18(); await wait51(120); }, sel: ['#rc95b', '#rc95', '#v-review [data-f72="cover"]']},
          {x: 'Avec une clé Gemini, cochez « Aussi sur les sites des éditeurs et libraires » pour les livres introuvables ailleurs (plus lent). Une couverture déjà présente ou photographiée n’est jamais remplacée, et ↶ annule toutes les couvertures trouvées en une seule fois.', sel: ['#rc95w', '#rc95']}
        ]});
    }
    return T;
  });
}
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, d = S.find(s => s.t === 'Les vues');
    if (d && !/Sans couverture/.test(d.x)) d.x += ' Dans « À vérifier » › « Sans couverture », un bouton relance la recherche des couvertures pour tous les livres listés.';
    return S;
  });
}
