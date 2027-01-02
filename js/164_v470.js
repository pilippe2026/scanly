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
const autre470 = (a, b) => !!(a.title && b.title && !a.unknown && !b.unknown) && (differe470(propre470(a.title, a.series), propre470(b.title, b.series)) || propre470(a.title, a.series).length > 0 && parties478(a, b.title, b.volume) || cycles503(a, b));
/* deux livres d'une même série : est-ce un autre tome ? */
const frere470 = (a, b) => +(a.volume || 0) !== +(b.volume || 0) || autre470(a, b);
/* un autre livre de la bibliothèque porte le même numéro avec un autre titre : le numéro seul ne suffit plus */
const ambigu470 = b => books.some(x => x.id !== b.id && x.series && +x.volume === +b.volume && norm(x.series) === norm(b.series) && propre470(x.title, x.series).length && !x.unknown);
/* la notice décrit-elle ce tome ? 'oui', 'non', 'muet' (seulement le nom de la série), '' (pas de série : règle habituelle) */
function tome470(b, title, subtitle) {
  const full = (title || '') + ' ' + (subtitle || ''); if (!b.series || sim(b.series, full) < .7) return '';
  const cb = cyc503(b).n, cr = cycle470(full); if (cb && cr && cb !== cr) return 'non';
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
const RP470 = {busy: false, tout: false, cours: new Set(), msg: ''};
/* V5.05 : verifier470 et repare470 : js/189_v505.js (même recherche que la fiche) */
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
    {x: 'Une série déjà mélangée ? Onglet Séries, « Vérifier cette série » : la tranche et la couverture de chaque livre sont côte à côte. « Vérifier toutes les couvertures » corrige sans IA ; « Relire les tranches avec l’IA » vous propose les titres et les numéros relus.', prep: () => view51('series'), sel: ['#v-series .ver470', '#v-series']},
    {x: '« Couverture incorrecte ? » : chaque proposition porte maintenant son titre, son éditeur et sa source.'}]});
if (typeof visite41 === 'function') visite41(S => { const v = S.find(s => s && s.s365); if (v && !v.s470) { v.s470 = true; v.x = 'Photographiez une étagère entière : les livres debout, couchés ou en pile sont reconnus, et les titres s’affichent au fur et à mesure. La fiche, la couverture et le dos se cherchent ensuite en arrière-plan : vous pouvez enregistrer sans attendre. Une série mélangée peut être vérifiée dans l’onglet Séries.'; } return S; });
