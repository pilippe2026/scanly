/* =====================================================================
   LibraID V4.70 – CHAQUE TOME GARDE SON TITRE, SON NUMÉRO ET SA COUVERTURE
   Constat (utilisateur) : tomes de « La Guerre des Clans » photographiés, numéros, titres et couvertures mélangés ; et dans les
   propositions de couverture, rien ne dit de quel livre il s'agit.
   Causes :
   1. « même série + même numéro » valait identité. Or cette série a plusieurs cycles, chacun avec son tome 1, 2, 3… : la notice, l'ISBN
      et la couverture d'un autre cycle étaient acceptés, et deux tomes 1 passaient pour des doublons ;
   2. « Cycle 2, tome 3 » était compris comme le tome 2 ;
   3. la notice la mieux notée était prise même pour un autre tome, et Open Library donnait l'ISBN d'un livre seulement ressemblant ;
   4. à la lecture, chaque tranche recevait le « titre probable » de la lecture d'ensemble : entre tomes qui se ressemblent, celui du voisin.
   Maintenant : le titre propre du tome décide (propre470), le numéro ensuite ; les tomes voisins d'une série sont lus sans titre soufflé ;
   chaque proposition porte son titre ; Séries › « Vérifier cette série » montre tranche et couverture côte à côte, et répare.
   ===================================================================== */
'use strict';
const t470 = s => T28(s);

/* ---------- Titre propre, tome et cycle ---------- */
const CYC470 = /\b(?:cycle|saison)\s*(\d+|[ivx]+)\b|\b(\d+)\s*(?:er|e|[èe]me)?\s*cycle\b/gi;
const sansCycle470 = s => String(s || '').replace(CYC470, ' ');
const rom470 = s => /^\d+$/.test(s) ? +s : [...s.toLowerCase()].reduce((n, c, i, L) => { const V = {i: 1, v: 5, x: 10}, a = V[c], b = V[L[i + 1]] || 0; return n + (a < b ? -a : a); }, 0);
function cycle470(s) { CYC470.lastIndex = 0; const m = CYC470.exec(String(s || '')); CYC470.lastIndex = 0; return m ? rom470(m[1] || m[2]) : null; }
/* V5.00 : « Livre cinq La Nuit-la-plus-claire » = tome 5. Le mot doit annoncer un tome : rien devant ou pas d'article (« le livre deux »), et après lui
   la fin, un signe ou une majuscule (« Livre deux fois perdu » reste un titre) */
const L500 = ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];
const MOT500 = new RegExp('(^|[^0-9A-Za-zÀ-ÿ])(livre|tome|volume)\\s+(' + L500.slice().reverse().join('|') + ')(?![0-9A-Za-zÀ-ÿ-])', 'gi'), ART500 = /(?:^|[^0-9a-zà-ÿ])(?:les?|un|une|du|des?|ce|cet|mon|ton|son|mes|tes|ses|au|chaque|l['’])\s*$/i;
function chiffres500(s) { s = String(s || ''); return s.replace(MOT500, (m, av, mot, n, i) => { const ap = s.slice(i + m.length);
  return ART500.test(s.slice(0, i) + av) || !/^\s*(?:$|[^\sa-zà-ÿ])/.test(ap) ? m : av + 'tome ' + (L500.indexOf(n.toLowerCase()) + 1); }); }
/* numéros de tome écrits en toutes lettres : « tome 3 », « T.03 », « vol. 3 », « tomes 1 à 3 » */
function tomes470(txt) {
  const out = []; for (const m of norm(sansCycle470(chiffres500(txt))).matchAll(/\b(?:tomes?|t|vol|volumes?|n)\s?0*(\d{1,3})(?:\s(a|et)\s0*(\d{1,3}))?\b/g)) { const a = +m[1], b = m[3] ? +m[3] : a;
    if (m[2] === 'a' && b > a && b - a < 40) for (let i = a; i <= b; i++) out.push(i); else out.push(...new Set([a, b])); }
  return out;
}
const VIDE470 = new Set('poche collector roman romans broche grand format jeunesse version illustree serie cycle saison bd comics manga'.split(' ')), P470 = new Map();
/* mots du titre qui n'appartiennent qu'à ce tome : ni la série, ni le numéro, ni le cycle */
function propre470(title, series) {
  const k = (title || '') + '|' + (series || ''); let r = P470.get(k); if (r) return r;
  const S = sig371(sansCycle470(series)), t = norm(sansCycle470(chiffres500(title))).replace(/\b(?:tomes?|temps|t|vol|volumes?|livre|episode|partie|n)\s?(?:\d+|[ivx]+)\b/g, ' ');
  r = sig371(t).filter(w => !VIDE470.has(w) && !/^[ivx]+$/.test(w) && !S.some(x => near371(w, x)));
  if (P470.size > 5000) P470.clear(); P470.set(k, r); return r;
}
/* deux titres propres connus, et qui n'ont pas plus de la moitié de leurs mots en commun */
const differe470 = (A, B) => !!A.length && !!B.length && A.filter(w => B.some(x => near371(w, x))).length / Math.min(A.length, B.length) <= .5;
/* V4.78 : « Le Waltras (1) » et « (2) », « Le Cycle du feu I » et « II » : même titre, deux parties, deux livres. null = pas de partie écrite */
const ORD478 = {premiere: 1, '1re': 1, '1ere': 1, deuxieme: 2, seconde: 2, '2e': 2, '2eme': 2, '2nde': 2, troisieme: 3, '3e': 3, '3eme': 3};
function partie478(title, series, vol) {
  const lit = s => { const t = norm(sansCycle470(s)).replace(/\b(?:tomes?|t|vol|volumes?|n)\s?0*\d{1,3}\b/g, ' ').replace(/\s+/g, ' ').trim(), o = /\b(\S+) partie\b/.exec(t), p = /\bpartie (\d{1,2}|[ivx]+)\b/.exec(t); if (o && ORD478[o[1]]) return ORD478[o[1]]; if (p) return rom470(p[1]);
    const m = /(\S+) (\d{1,2}|[ivx]+)(?: \d{1,2})?$/.exec(t); return m && !/^\d+$/.test(m[1]) && propre470(m[1], series).length ? rom470(m[2]) : null; };
  const n = lit(title); return n && n <= 20 && n !== +vol ? n : null;
}
const parties478 = (b, full, vol) => { const p = partie478(b.title, b.series, b.volume), q = partie478(full, b.series, vol || b.volume); return !!(p && q && p !== q); };
const autre470 = (a, b) => !!(a.title && b.title && !a.unknown && !b.unknown) && (differe470(propre470(a.title, a.series), propre470(b.title, b.series)) || propre470(a.title, a.series).length > 0 && parties478(a, b.title, b.volume));
/* deux livres d'une même série : est-ce un autre tome ? */
const frere470 = (a, b) => +(a.volume || 0) !== +(b.volume || 0) || autre470(a, b);
/* un autre livre de la bibliothèque porte le même numéro avec un autre titre : le numéro seul ne suffit plus */
const ambigu470 = b => books.some(x => x.id !== b.id && x.series && +x.volume === +b.volume && norm(x.series) === norm(b.series) && propre470(x.title, x.series).length && !x.unknown);
/* la notice décrit-elle ce tome ? 'oui', 'non', 'muet' (seulement le nom de la série), '' (pas de série : règle habituelle) */
function tome470(b, title, subtitle) {
  const full = (title || '') + ' ' + (subtitle || ''); if (!b.series || sim(b.series, full) < .7) return '';
  const cb = cycle470(b.series + ' ' + b.title), cr = cycle470(full); if (cb && cr && cb !== cr) return 'non';
  const A = propre470(b.title, b.series), R = propre470(full, b.series), v = +b.volume || 0; if (A.length && R.length) return differe470(A, R) || parties478(b, full) ? 'non' : 'oui';
  if (!v) return A.length ? 'muet' : '';
  const T = tomes470(full), num = T.length || /\d/.test(sansCycle470(full)); if (!num) return R.length ? 'non' : 'muet';
  return volMatch(full, v) && !(cr && !cb) && !ambigu470(b) ? 'oui' : 'non';
}
/* la notice d'un ISBN contredit franchement la fiche (un titre muet ne prouve rien) */
const contredit470 = (b, title, subtitle) => tome470(b, title, subtitle) === 'non';

/* ---------- Photo d'étagère : tomes voisins qui se ressemblent ---------- */
function series470(S) {
  const pres = (g, o) => g.s && o.s ? norm(g.s) === norm(o.s) : sig371(g.t).filter(w => sig371(o.t).some(x => near371(w, x))).length >= 2;
  S.forEach((s, i) => { if (!s.g || !s.g.t) return;
    if ([i - 2, i - 1, i + 1, i + 2].some(j => S[j] && S[j].row === s.row && S[j].g && S[j].g.t && pres(s.g, S[j].g))) s.serie470 = s.g.s || true; });
}
/* même titre lu sur deux tomes de numéros différents : l'un des deux est faux, les deux sont à vérifier (et relus seuls en arrière-plan) */
function doute470(S) {
  const L = S.filter(s => !s.notBook && s.t && s.v);
  L.forEach((s, i) => L.slice(i + 1).forEach(o => { if (+s.v === +o.v || (s.se || o.se) && norm(s.se || '') !== norm(o.se || '')) return;
    const a = propre470(s.t, s.se), b = propre470(o.t, o.se); if (a.length && a.join() === b.join()) s.c = o.c = Math.min(.5, s.c || .5, o.c || .5); }));
}

/* ---------- Titre sous chaque couverture proposée ---------- */
const nom470 = {
  rec: r => r && r.title ? {t: [r.title, r.subtitle].filter(Boolean).join(' – '), v: r.volume || null, d: [r.publisher, r.year].filter(Boolean).join(', ')} : null,
  gb: it => { const v = it && it.volumeInfo || {}; return nom470.rec({title: v.title, subtitle: v.subtitle, publisher: v.publisher, year: parseInt(v.publishedDate) || null, volume: v.seriesInfo && v.seriesInfo.bookDisplayNumber}); },
  async isbn(i) {
    try { const it = (await gBooks('isbn:' + i, 3))[0], r = nom470.gb(it); if (r) return r; } catch (e) {}
    try { const r = nom470.rec((await SCANLY_SOURCES.lookup({isbn: i})).find(x => SCANLY_SOURCES.exact({isbn: i}, x))); if (r) return r; } catch (e) {}
    try { const r = await olIsbnRecord21(i); if (r) return nom470.rec({title: r.title, subtitle: r.subtitle, publisher: ((r.publishers || [])[0] || {}).name}); } catch (e) {}
    return null; }
};
function legende470(i, src) {
  const t = i && i.t ? String(i.t).slice(0, 140) : '', v = i && i.v && !tomes470(t).length ? ` · ${t470('Tome')} ${i.v}` : '';
  return `<b class="t470${t ? '' : ' nul470'}"${t ? ' data-no-i18n' : ''}>${esc(t ? t + v : t470('Titre non indiqué'))}</b>${i && i.d ? `<span data-no-i18n>${esc(String(i.d).slice(0, 60))}</span>` : ''}<span class="s470" data-no-i18n>${esc(String(src || 'web').slice(0, 40))}</span>`;
}

/* ---------- Séries : tous les tomes, et « Vérifier cette série » ---------- */
const tuiles470 = L => L.filter((b, i) => !L.slice(0, i).some(o => !autre470(o, b)));
const livres470 = key => books.filter(b => b.series && !b.wish && cycle481(b).k === key).sort((a, b) => (a.volume || 999) - (b.volume || 999) || String(a.title).localeCompare(b.title, 'fr'));
const RP470 = {busy: false};
function verifier470(key) {
  const L = livres470(key); if (!L.length) return;
  const im = (u, alt) => u ? `<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer">` : `<i aria-hidden="true">?</i>`;
  openModal(`<div class="dhead"><h3>${esc(t470('Vérifier cette série'))} · <span data-no-i18n>${esc(L[0].series)}</span></h3><button class="x" data-close>×</button></div><div class="mbody" id="ver470">
    <p class="hint">${esc(t470('À gauche la tranche photographiée, à droite la couverture trouvée. Un livre ne correspond pas ? Touchez-le pour corriger sa fiche.'))}</p>
    <div class="btns"><button type="button" class="btn p" id="rep470">${esc(t470('Rechercher les bonnes couvertures'))}</button>${cfg.key && L.some(b => hasImg360(b, 'spineImg')) ? `<button type="button" class="btn s" id="rel470">${esc(t470('Relire les tranches avec l’IA'))}</button>` : ''}</div>
    <p id="msg470" class="hint" role="status" aria-live="polite"></p>
    <div class="l470">${L.map(b => `<button type="button" class="b470" data-b470="${esc(b.id)}"><span class="i470">${im(spineURL(b), t470('Tranche'))}${im(b.cover, t470('Couverture'))}</span><span class="x470"><b data-no-i18n>${b.volume ? 'T' + esc(String(b.volume)) + ' · ' : ''}${esc(dispTitle(b))}</b><small data-no-i18n>${b.isbn ? 'ISBN ' + esc(b.isbn) : ''}</small></span></button>`).join('')}</div></div>`);
  $('#ver470').addEventListener('click', async e => {
    const b = e.target.closest('[data-b470]'); if (b) { if (RP470.busy) return; closeModal(); openBook(b.dataset.b470); return; }
    if (e.target.closest('#rel470') && !RP470.busy) return rereadUncertain18(L.filter(b => hasImg360(b, 'spineImg')));
    if (e.target.closest('#rep470')) await repare470(key); });
}
/* sans IA : l'ISBN d'un autre tome est retiré avec ce qu'il avait apporté, puis la fiche et la couverture sont cherchées de nouveau */
async function repare470(key) {
  if (RP470.busy) return; const L = livres470(key).filter(b => b.title && !b.unknown); if (!L.length) return;
  RP470.busy = true; const dit = m => { const z = $('#msg470'); if (z) z.textContent = m; }, bt = $('#rep470'); if (bt) bt.disabled = true;
  const R = {isbn: 0, cov: 0, sans: 0, err: 0};
  try {
    if (!await safetyPoint18('Avant vérification d’une série')) return;
    /* d'abord les ISBN d'un autre tome, pour TOUTE la série : un livre mal rempli retient souvent la couverture d'un voisin */
    const pris = new Set(), auto = b => !b.coverManual && !b.coverPick87, cle = b => hasImg360(b, 'cover') ? ckey(imgKey360(b, 'cover')) : '', partage = new Set(L.filter(b => cle(b) && L.some(x => x !== b && frere470(x, b) && cle(x) === cle(b))));
    let n = 0; const pas = () => dit(`${Math.floor(++n / 2)} / ${L.length}`); dit(`0 / ${L.length}`);
    await pool(L, 3, async b => { try {
      const i = String(b.isbn || '').replace(/[^0-9X]/gi, ''), nom = autorite476(b) === 'titre' && SCANLY_SOURCES.validISBN(i) ? await nom470.isbn(i) : null;
      if (nom && contredit470(b, nom.t + (nom.v && !tomes470(nom.t).length ? ' tome ' + nom.v : ''), '')) {
        nettoie476(b); pris.add(b); R.isbn++; }
    } catch (e) { R.err++; console.warn('LibraID V4.70', e); } pas(); });
    /* puis la couverture de chaque titre (la notice doit porter CE titre) */
    await pool(L, 2, async b => { try {
      let fait = pris.has(b); if (fait) { await enrich(b); if (auto(b) && b.cover) R.cov++; }
      if (auto(b)) { const c0 = cle(b), u = await coverFor(b, null);
        if (u && ckey(u) !== c0) { b.cover = u; delete b.coverUrl75; R.cov++; fait = true; } else if (!u && partage.has(b) && !pris.has(b) && await couv476(b, '', '') !== 'bon') { b.cover = null; delete b.coverUrl75; R.sans++; fait = true; } }   // pas trouvée : une couverture qui n'est pas celle d'un autre tome reste en place
      if (fait && books.includes(b)) await DB.put('books', b);
    } catch (e) { R.err++; console.warn('LibraID V4.70', e); } pas(); });
  } finally { RP470.busy = false; }
  renderAll(); if ($('#ver470')) verifier470(key);
  dit(t470('{0} couverture(s) remplacée(s), {1} ISBN d’un autre tome retiré(s), {2} couverture(s) en double enlevée(s).').replace('{0}', R.cov).replace('{1}', R.isbn).replace('{2}', R.sans) + (R.err ? ' ' + t470('Réseau : certains livres n’ont pas pu être vérifiés.') : ''));
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ver470]'); if (b) verifier470(b.dataset.ver470); });

{ const s = document.createElement('style'); s.id = 'css470'; s.textContent = `
#cov87 .c87-t .t470{font-size:.8125rem;line-height:1.25;font-weight:700;text-align:center;overflow-wrap:anywhere}#cov87 .c87-t .nul470{font-weight:400;font-style:italic}
#cov87 .c87-t span{font-size:.75rem;text-align:center;max-width:100%;overflow-wrap:anywhere}#cov87 .c87-t .s470{margin-top:auto;opacity:.8}
@media (max-width:600px){#cov87 .c87-grid{grid-template-columns:repeat(2,1fr)}#cov87 .c87-t img{height:150px}}
.ver470{display:inline-flex;align-items:center;min-height:44px}
#ver470 .l470{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;margin-top:8px}
#ver470 .b470{display:flex;gap:10px;align-items:center;text-align:left;padding:8px;min-height:44px;border:1px solid var(--line);border-radius:10px;background:none;color:inherit;font:inherit;cursor:pointer}
#ver470 .i470{display:flex;gap:6px;flex:none;align-items:center}#ver470 .i470 img{height:96px;max-width:70px;object-fit:contain}#ver470 .i470 i{width:44px;height:64px;display:grid;place-items:center;border:1px dashed var(--line);border-radius:4px}
#ver470 .x470{min-width:0;display:grid;gap:2px;overflow-wrap:anywhere}#ver470 .x470 small{font-size:.75rem;opacity:.8}`; document.head.appendChild(s); }

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k470: true, v: ['4.70'], t: 'Séries à plusieurs cycles : le bon tome', s: 'Titre, numéro et couverture vérifiés ensemble',
  kw: 'tome melange numero titre couverture serie cycle guerre des clans mauvais isbn verifier reparer', steps: [
    {x: 'Quand une série a plusieurs cycles, chacun a son tome 1. LibraID compare donc le titre propre du tome, pas seulement son numéro, avant d’accepter une fiche ou une couverture.'},
    {x: 'Une série déjà mélangée ? Onglet Séries, « Vérifier cette série » : la tranche et la couverture de chaque livre sont côte à côte. « Rechercher les bonnes couvertures » corrige sans IA ; « Relire les tranches avec l’IA » vous propose les titres et les numéros relus.', prep: () => view51('series'), sel: ['#v-series .ver470', '#v-series']},
    {x: '« Couverture incorrecte ? » : chaque proposition porte maintenant son titre, son éditeur et sa source.'}]});
if (typeof visite41 === 'function') visite41(S => { const v = S.find(s => s && s.s365); if (v && !v.s470) { v.s470 = true; v.x = 'Photographiez une étagère entière : les livres debout, couchés ou en pile sont reconnus, et les titres s’affichent au fur et à mesure. La fiche, la couverture et le dos se cherchent ensuite en arrière-plan : vous pouvez enregistrer sans attendre. Une série mélangée peut être vérifiée dans l’onglet Séries.'; } return S; });
