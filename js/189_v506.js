/* =====================================================================
   LibraID V5.06 – VÉRIFIER UNE SÉRIE COMME UNE FICHE
   Constat (utilisateur, « La Guerre des clans ») : dans Séries › « Vérifier cette série », la recherche n'est pas celle de la fiche, rien ne part
   à l'ouverture, et des couvertures ont disparu. Causes :
   1. la série avait sa propre recherche : elle remplaçait une couverture juste par la première trouvée, et en retirait sans preuve, même quand une base
      ne répondait pas ;
   2. la BnF refuse les demandes en rafale (HTTP 429, mesuré). Un refus était pris pour une panne de réseau : le moteur n'interrogeait plus la BnF
      pendant 6 h, pour tous les livres (book_sources.js : guichet ; js/50_v284.js : mark84) ;
   3. la notice du livre audio (même titre, même tome) passait pour le livre (sonore506).
   Et « 22 tomes, l'onglet en compte 9 » : un livre n'entre dans l'onglet que par son champ Série ; vide, il en restait
   dehors, et personne ne le remplissait après l'ajout (serieDe506, ici et en arrière-plan : run503). Et la même série occupait six cartes, une par
   écriture du cycle : une seule carte par série (carte506), la série et le cycle lus par lire506 (js/187_v503.js). RÈGLE : comparer deux séries = racine506(b).
   Maintenant : les livres sans couverture sont cherchés dès l'ouverture, et le bouton vérifie tous les autres, avec verifie476 et couverture477,
   comme partout. RÈGLE : aucune vérification groupée n'a sa propre recherche de couverture.
   ===================================================================== */
'use strict';
const t506 = (s, ...a) => a.reduce((r, v, i) => r.split('{' + i + '}').join(v), T28(s));
/* la notice d'un enregistrement ne décrit pas un livre imprimé, sauf si c'est l'ISBN même de la fiche (livre audio scanné) */
const sonore506 = (b, r) => !!(r && r.audio && b.format323 !== 'audio' && !(r.isbns || []).some(i => SCANLY_SOURCES.isbn13(i) === i476(b)));
/* la BnF a refusé des demandes il y a moins d'une minute : une image absente est demandée une deuxième fois */
const refus506 = u => /^https:\/\/catalogue\.bnf\.fr\//.test(u || '') && Date.now() - SCANLY_SOURCES.debit.refus < 60000;

/* ---------- Les tomes qui ne sont pas rattachés à leur série ---------- */
const auteurDe506 = (b, L) => { const n = nom506(b.author); return !!n && n.length > 2 && L.some(x => nom506(x.author) === n && !autreAuteur503(b.author, x.author)); };
/* sans réseau : la série écrite sur la tranche ou dans le titre */
function locale506(b) {
  if (b.series) return ''; const s = serieLue503(b.ai84 && b.ai84.lu) || serieLue503(b.title); if (!s || !b.author) return s;
  const o = racines506().get(norm(s)); return o && auteurDe506(b, o.L) ? s : '';
}
/* à demander à la BnF, une fois par titre : un livre sans série dont l'auteur a déjà une série ici */
const sansSerie506 = b => !b.series && !b.wish && !!b.title && !b.unknown && !!b.author && b.serVu506 !== cle477(b);
function orphelins506(racine) {
  const A = new Set(books.filter(x => x.series && !x.wish && (!racine || racine506(x) === racine)).map(x => nom506(x.author)).filter(n => n.length > 2));
  return books.filter(b => !b.series && !b.wish && b.title && !b.unknown).filter(b => { const s = locale506(b); return s ? !racine || norm(s) === racine : sansSerie506(b) && A.has(nom506(b.author)); });
}
async function serieDe506(b) {
  const s = locale506(b); if (s) { b.series = s; C499.g = null; await save84(b); return true; }
  if (!sansSerie506(b)) return false; const k = cle477(b); let r = null; ISBN319.last = null; try { r = await isbn319(b, true); } catch (e) { return false; } if (ISBN319.last && ISBN319.last.err || !books.includes(b) || b.series || cle477(b) !== k) return false;
  b.serVu506 = k; const fait = !!r && complete503(b, [r]); if (fait) C499.g = null; await save84(b); if (fait) await partage503(b); return fait && !!b.series;
}
/* ---------- Onglet Séries : une carte par série, ses cycles dedans ---------- */
/* les groupes de seriesGroups restent un par cycle (tomes manquants, total, souhaits) ; seule la carte les réunit */
const famille506 = S => { const m = new Map(); for (const s of S) { const k = racine506(s.items[0]), L = m.get(k); L ? L.push(s) : m.set(k, [s]); } return [...m.values()]; };
const nomCycle506 = L => { const c = cycle506(L[0]); return c.n > 1 || !c.n && c.nom ? [c.n ? T28('Cycle') + ' ' + c.n : '', c.nom].filter(Boolean).join(' · ') : tomes481(L).cycles > 1 ? t506('Premier cycle, ou cycle non renseigné') : T28('Cycle') + ' 1' + (c.nom ? ' · ' + c.nom : ''); };
function carte506(L, une) {
  if (L.length < 2) return une(L[0], ''); const r = s => { const c = cycle506(s.items[0]); return c.n || (c.nom ? 98 : 1); }, b = L[0].items[0], n = L.reduce((a, s) => a + s.items.filter(x => !x.wish).length, 0), o = racines506().get(racine506(b)); L.sort((x, y) => r(x) - r(y));
  return `<section class="fam506" aria-label="${esc(o ? o.s : lire506(b).serie)}"><div class="tf506"><div><h3 data-no-i18n>${esc(o ? o.s : lire506(b).serie)}</h3><div class="hint" data-no-i18n>${esc((L.find(s => s.author) || b).author || '')}</div></div><span class="pc">${esc(L.every(s => s.meta.total && s.cycles < 2) ? t506('{0}/{1} tomes · {2} cycles', L.reduce((a, s) => a + s.n, 0), L.reduce((a, s) => a + de489(s), 0), L.length) : t506('{0} livres · {1} cycles', n, L.length))}</span></div>
    <div class="cy506">${L.map(s => une(s, nomCycle506(s.items))).join('')}</div><div class="pied489"><button type="button" class="lnk ver470" data-ver470="${esc(L[0].key)}">${esc(T28('Vérifier cette série'))}</button></div></section>`;
}

/* ---------- La série entière, cycle par cycle ---------- */
function serie506(key) {
  const d = livres470(key)[0]; if (!d) return []; const k = racine506(d), rang = b => { const c = cycle506(b); return c.n || (c.nom ? 98 : 1); };
  return books.filter(b => b.series && !b.wish && racine506(b) === k).map(b => ({b, r: rang(b), c: norm(cycle506(b).nom)}))
    .sort((x, y) => x.r - y.r || (x.r === 98 ? x.c.localeCompare(y.c, 'fr') : 0) || (x.b.volume || 999) - (y.b.volume || 999) || String(x.b.title).localeCompare(y.b.title, 'fr')).map(x => x.b);
}
function tuile506(b) {
  const im = (u, alt) => u ? `<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" data-oe="ph" data-ph="${esc('<i aria-hidden="true">?</i>')}">` : `<i aria-hidden="true">?</i>`, cherche = RP470.cours.has(b.id);
  return `<button type="button" class="b470" data-b470="${esc(b.id)}"${cherche ? ' aria-busy="true"' : ''}><span class="i470">${im(spineURL(b), t506('Tranche'))}${cherche && !hasImg360(b, 'cover') ? '<i><span class="spin"></span></i>' : im(b.cover, t506('Couverture'))}</span><span class="x470"><b data-no-i18n>${b.volume ? 'T' + esc(String(b.volume)) + ' · ' : ''}${esc(dispTitle(b))}</b><small data-no-i18n>${b.isbn ? 'ISBN ' + esc(b.isbn) : ''}</small></span></button>`;
}
function grille506(L) {
  const G = new Map(); for (const b of L) { const k = cycle481(b).k, g = G.get(k); g ? g.push(b) : G.set(k, [b]); }
  return [...G.values()].map(g => `${G.size > 1 ? `<h4 class="c506" data-no-i18n>${esc(nomCycle506(g))}</h4>` : ''}<div class="l470">${g.map(tuile506).join('')}</div>`).join('');
}
const peint506 = b => { const z = document.querySelector(`#ver470 [data-b470="${CSS.escape(b.id)}"]`); if (!z) return; const f = document.activeElement === z; z.outerHTML = tuile506(b); if (f) document.querySelector(`#ver470 [data-b470="${CSS.escape(b.id)}"]`).focus(); };
const dit506 = m => { RP470.msg = m; const z = $('#msg470'); if (z) z.textContent = m; };

function verifier470(key) {
  const L = serie506(key); if (!L.length) return;
  openModal(`<div class="dhead"><h3>${esc(t506('Vérifier cette série'))} · <span data-no-i18n>${esc(lire506(L[0]).serie)}</span></h3><button class="x" data-close>×</button></div><div class="mbody" id="ver470">
    <p class="hint">${esc(t506('À gauche la tranche photographiée, à droite la couverture trouvée. Un livre ne correspond pas ? Touchez-le pour corriger sa fiche.'))}</p>
    <div class="btns"><button type="button" class="btn p" id="rep470">${esc(t506('Vérifier toutes les couvertures'))}</button>${cfg.key && L.some(b => hasImg360(b, 'spineImg')) ? `<button type="button" class="btn s" id="rel470">${esc(t506('Relire les tranches avec l’IA'))}</button>` : ''}</div>
    <p id="msg470" class="hint" role="status" aria-live="polite">${esc(RP470.busy ? RP470.msg || '' : '')}</p>
    <div id="g506">${grille506(L)}</div></div>`);
  $('#ver470').addEventListener('click', async e => {
    const z = e.target.closest('[data-b470]'); if (z) { closeModal(); openBook(z.dataset.b470); return; }   // la recherche continue pour les autres
    if (e.target.closest('#rel470') && !RP470.busy) return rereadUncertain18(serie506(key).filter(b => hasImg360(b, 'spineImg')));
    if (e.target.closest('#rep470')) await repare470(key); });
  if (L.some(manque506) || L.some(sansCycle506) || orphelins506(racine506(L[0])).length) cherche506(L[0].id, L.filter(manque506), false).catch(e => console.warn('LibraID V5.06', e));
}
/* sans couverture, et pas déjà cherché il y a moins de dix minutes : comme à l'ouverture d'une fiche */
const VU506 = new Map(), cle506 = b => b.id + '|' + cle477(b) + '|' + i476(b);
const manque506 = b => b.title && !b.unknown && auto476(b) && !b.sans494 && !hasImg360(b, 'cover') && !(Date.now() - VU506.get(cle506(b)) < 600000);
/* plusieurs cycles, et celui de ce livre n'est pas connu */
const sansCycle506 = b => { const c = cyc503(b); return !c.nom && !b.cycVu503 && b.cycle !== '0' && !!b.author && !b.unknown && propre470(b.title, b.series).length > 0 && (c.n > 1 || freres503(b).some(x => { const d = cyc503(x); return d.n > 1 || d.nom || +x.volume && +x.volume === +b.volume && autre470(x, b); })); };
const repare470 = async key => {
  const L = serie506(key).filter(b => b.title && !b.unknown); if (!L.length || RP470.tout) return;
  const bt = $('#rep470'); if (bt) bt.disabled = true; RP470.tout = true;
  try { while (RP470.busy) await sleep(150);   // la recherche lancée à l'ouverture s'arrête après le livre en cours
    await cherche506(L[0].id, L, true); } finally { RP470.tout = false; const z = $('#rep470'); if (z) z.disabled = false; }
};

/* ---------- La recherche : celle de la fiche, livre après livre ---------- */
const pause506 = () => ((BIB84.st.bnf || {}).until || 0) - Date.now();
async function cherche506(id0, L, tout) {
  if (RP470.busy || (tout ? exemple444() : EXEMPLE444.on)) return; if (navigator.onLine === false) return dit506(t506('Pas de connexion : les couvertures ne peuvent pas être cherchées.'));
  RP470.busy = true; const R = {att: 0, cov: 0, isbn: 0, ote: 0, err: 0}, neuf = new Set(), redo = [], encore = [], change = [], cyc0 = cycles506(id0); let k = 0, arret = '';
  const note = (b, r) => { if (r === 'neuve') { neuf.add(b.id); change.push(b); } else if (r === 'retiree') { R.ote++; change.push(b); } };
  const un = async b => {
    if (!tout && RP470.tout || !books.includes(b)) return; RP470.cours.add(b.id); peint506(b); const t0 = Date.now();
    try {
      const val = validated360(b), c0 = cleCov476(b);
      if (tout) { delete b.vu476; delete b.cov476; const r = await verifie476(b); if (r === 'isbn') R.isbn++; if (r === 'panne') R.err++;
        if (r === 'isbn' || r === 'cover') note(b, !hasImg360(b, 'cover') ? 'retiree' : cleCov476(b) !== c0 ? 'neuve' : ''); await cycleDe503(b); }
      const avait = hasImg360(b, 'cover'), r = await couverture477(b, {redo}); note(b, r); if (r !== 'bon' && r !== 'rien') { if (r === 'neuve' && !avait) rate494(b.id, 0); await garde477(b, val && r === 'neuve'); }
      /* la BnF a refusé pendant ce livre : « rien trouvé » ne prouve rien, il repassera à la fin */
      if (!hasImg360(b, 'cover')) { if (pause506() > 0 || SCANLY_SOURCES.debit.refus >= t0) { if (!encore.includes(b)) encore.push(b); } else VU506.set(cle506(b), Date.now()); }
    } catch (e) { R.err++; console.warn('LibraID V5.06', e); }
    RP470.cours.delete(b.id); peint506(b); dit506(t506(tout ? 'Vérification : {0} / {1}' : 'Recherche des couvertures manquantes : {0} / {1}', ++k, L.length));
  };
  try {
    if (tout && !await safetyPoint18('Avant vérification d’une série')) return;
    dit506(t506(tout ? 'Vérification : {0} / {1}' : 'Recherche des couvertures manquantes : {0} / {1}', 0, L.length));
    /* les tomes restés hors de la série, les couvertures, puis le nom des cycles */
    const d0 = books.find(x => x.id === id0), racine = d0 ? racine506(d0) : '', stop = () => !tout && RP470.tout;
    const rattacher = async () => {
      const O = racine ? orphelins506(racine) : [], N = []; let i = 0;
      for (const b of O) { if (stop()) break; dit506(t506('Recherche des autres tomes de la série : {0} / {1}', ++i, O.length));
        if (await serieDe506(b) && racine506(b) === racine) { R.att++; if (!L.includes(b) && (tout || manque506(b))) N.push(b); redessine506(id0); } } return N;
    };
    const nommer = async () => {
      const C = tout ? [] : serie505DuLivre(id0).filter(sansCycle506); let i = 0;
      for (const b of C) { if (stop()) break; dit506(t506('Recherche des cycles : {0} / {1}', ++i, C.length)); await cycleDe503(b); }
      if (C.length) redessine506(id0);
    };
    const d1 = Date.now(); L.push(...await rattacher());
    await pool(L, 2, un); if (redo.length) { k = 0; L = [...new Set(redo)]; await pool(L, 2, un); }
    await nommer();
    if (SCANLY_SOURCES.debit.refus >= d1 && !stop()) {
      if (pause506() > 0) dit506(t506('La BnF demande de patienter. La recherche reprend toute seule…')); while (pause506() > 0 && !stop()) await sleep(500);
      const M = [...encore, ...await rattacher()].filter(b => !hasImg360(b, 'cover')); if (M.length && !stop()) { k = 0; L = M; await pool(M, 1, un); } await nommer();
    }
    const S = serie505DuLivre(id0), W = tout && cfg.key && !src379() && !IA.over('web.auto') ? S.filter(web477) : [];
    if (W.length && await ask312(t506('Les bases de livres n’ont pas la couverture de {0} livre(s). L’IA peut la chercher sur le web, comme dans la fiche : environ {0} demande(s) à l’IA.', W.length))) arret = await surLeWeb477(W, (i, n) => dit506(t477('Couvertures sur le web : {0} / {1}', i, n)), (b, r) => { note(b, r); peint506(b); });
  } finally { RP470.busy = false; RP470.cours.clear(); RP470.msg = ''; }
  if (!tout && RP470.tout) return;
  R.cov = [...neuf].filter(i => { const b = books.find(x => x.id === i); return b && hasImg360(b, 'cover'); }).length;
  if ((change.length || R.att || cyc0 !== cycles506(id0)) && !$('#drawer').classList.contains('on')) renderAll();
  const S = serie505DuLivre(id0), reste = S.filter(b => !hasImg360(b, 'cover')).length; redessine506(id0);
  const m = (R.att ? t506('{0} livre(s) rattaché(s) à la série.', R.att) + ' ' : '') + (tout ? t506('{0} couverture(s) trouvée(s) ou remplacée(s), {1} ISBN d’un autre livre retiré(s), {2} couverture(s) d’un autre livre enlevée(s).', R.cov, R.isbn, R.ote) : t506('{0} couverture(s) trouvée(s).', R.cov))
    + (reste ? ' ' + t506('{0} livre(s) encore sans couverture : touchez-les pour la photographier ou en choisir une.', reste) : '') + (R.err ? ' ' + t506('Réseau : certains livres n’ont pas pu être vérifiés.') : '') + (arret ? ' ' + T28(arret) : '');
  if ($('#msg470')) dit506(m); else if (tout || R.cov || R.att) toast(m, 8000);
  if (!R.err) verifie510({age: 36e5, racine: racine506(books.find(x => x.id === id0) || {})}).catch(() => {});   // V5.10 : les cycles sont nommés, leur nombre de tomes peut être vérifié
  return R;
}
const cycles506 = id => serie505DuLivre(id).map(b => cycle481(b).nom).join('|');
function redessine506(id) { const g = $('#g506'), S = serie505DuLivre(id); if (g && S.length && g.querySelector(`[data-b470="${CSS.escape(id)}"]`)) g.innerHTML = grille506(S); }
const serie505DuLivre = id => { const b = books.find(x => x.id === id); return b && b.series ? serie506(cycle481(b).k) : []; };
/* le nom du cycle, lu dans la notice : les tomes 1, 2, 3 de chaque cycle ne sont plus mélangés */
async function cycleDe503(b) {
  if (b.cycVu503 || b.cycle === '0' || cyc503(b).nom || !b.series || !b.author || !propre470(b.title, b.series).length) return;
  let r = null; ISBN319.last = null; try { r = await isbn319(b, true); } catch (e) { return; } if (ISBN319.last && ISBN319.last.err || !books.includes(b)) return;
  b.cycVu503 = 1; if (r) complete503(b, [r]); await save84(b); await partage503(b);
}

/* ---------- Une fois : ce qu'un refus passager avait empêché est cherché de nouveau ---------- */
function relance506() { if (localStorage.getItem('scanly_relance506')) return; localStorage.setItem('scanly_relance506', '1');
  if (BIB84.st.bnf) { delete BIB84.st.bnf.until; delete BIB84.st.bnf.why; saveSt84(); } ecrire461(C494.FAIL, {}); C494.schedule(); }
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) { if (!EXEMPLE444.on) relance506(); } else setTimeout(boot, 3000); }; if (!navigator.webdriver) setTimeout(boot, 3600); }

{ const s = document.createElement('style'); s.id = 'css506'; s.textContent = '#ver470 .c506{margin:16px 0 0;font-size:1rem}#ver470 .b470[aria-busy=true]{opacity:.75}'
  + '#v-series .sgrid{grid-auto-flow:dense}.fam506{grid-column:1/-1;background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px}html[data-mode29=dark] .fam506{background:#13244b;color:#ECE7DC;border-color:#2a3d68}'
  + '.tf506{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.tf506 h3{font:700 1.0625rem var(--fT);margin:0}.cy506{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:6px 28px;margin-top:8px}'
  + '#v-series .cy506 .scard{background:none;border:0;border-top:1px solid var(--line);border-radius:0;padding:12px 0 4px;min-width:0}html[data-mode29=dark] #v-series .cy506 .scard{border-color:#2a3d68}'; document.head.appendChild(s); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k506: true, v: ['5.06'], t: 'Vérifier une série entière', s: 'La même recherche que dans la fiche, pour tous les tomes',
  kw: 'serie verifier couverture manquante cycle tomes audio perdue rechercher automatique groupe', steps: [
    {x: 'Onglet Séries, « Vérifier cette série » : tous les tomes sont montrés, cycle par cycle. Les couvertures manquantes sont cherchées dès l’ouverture, comme dans une fiche.', prep: () => view51('series'), sel: ['#v-series .ver470', '#v-series']},
    {x: 'Un tome manque dans sa série ? LibraID rattache les livres du même auteur dont la tranche, le titre ou la notice de la BnF donne cette série, puis remplit leur cycle.'},
    {x: 'Une série à cycles tient dans une seule carte, chaque cycle avec ses tomes, même si vos fiches l’écrivent de plusieurs façons (« Cycle III », « Cycle 3 », ou le nom du cycle).', prep: () => view51('series'), sel: ['#v-series .fam506', '#v-series']},
    {x: '« Vérifier toutes les couvertures » contrôle aussi celles en place. Une couverture juste n’est jamais remplacée, et aucune n’est retirée sans preuve qu’elle est celle d’un autre livre ou d’un livre audio.'},
    {x: 'La recherche prend son temps : la BnF refuse les demandes trop rapprochées. Vous pouvez fermer la fenêtre, elle continue.'}]});
