/* =====================================================================
   LibraID V5.03 – SÉRIES À CYCLES : LE BON LIVRE, PAS SON HOMONYME
   Constat (utilisateur, « Minuit », La Guerre des Clans, cycle II livre I) : ISBN et résumé de « Nés à minuit » (C. C. Hunter), pas de couverture.
   Vérifié sur les vraies notices de la BnF :
   1. « Minuit » + « Hunter » donne 28 notices ; les 20 premières, seules lues, sont de C. C. Hunter. Avec la série, ou « Erin Hunter », il en reste 2, les bonnes ;
   2. un titre d'un mot était reconnu à l'intérieur d'un autre, et seul le nom de famille de l'auteur était comparé ;
   3. la notice donne la série, le NOM du cycle (« La dernière prophétie ») et le tome : rien de cela n'était repris ; la tranche, elle, ne porte que son numéro (« Cycle II »).
   Maintenant : b.cycle = « 2 – La dernière prophétie » (numéro, nom, ou les deux), lu sur la tranche, complété par la notice ou tapé par l'utilisateur.
   RÈGLE : ce qui identifie un tome = série + titre du tome + auteur ; le cycle et le tome départagent quand le titre manque. Lire le cycle par cyc503(b), jamais b.cycle.
   ===================================================================== */
'use strict';
/* ---------- Le cycle d'un livre : {n: numéro ou null, nom: '' } ---------- */
const P503 = new Map();
function parse503(s) {
  s = String(s ?? '').trim(); let r = P503.get(s); if (r) return r;
  const m = /^(?:cycle|saison)?\s*(?:n°\s*)?(\d{1,2}|[ivx]+)(?![0-9a-zà-ÿ])\s*(?:er|e|[èe]me)?\s*[-–—:.,·]*\s*(.*)$/i.exec(s); r = !s ? {n: null, nom: ''} : m ? {n: rom470(m[1]), nom: m[2].trim()} : {n: null, nom: s};
  if (P503.size > 2000) P503.clear(); P503.set(s, r); return r;
}
/* V5.06 : une même série s'écrit de dix façons (« Saga - Cycle III : Nom », « Saga - Nom – Cycle 3 », « Saga » + champ Cycle…). Lue d'une seule : {serie, n, nom}.
   Rien n'est modifié dans les fiches. « Saga - Nom » sans numéro n'est coupé que si le même auteur a ici la série « Saga » */
const L506 = {g: null, r: new Map(), m: new Map(), c: null}, BORD506 = /^[\s,;:.·–—|(\[-]+|[\s,;:.·–—|)\]-]+$/g, TOME506 = /(?:^|[\s,;:.–—-]+)(?:tome|t|vol|volume|livre|n°)\.?\s*\d+\s*$/i;
const EDITION506 = /\b(?:collection|[ée]dition|int[ée]grale|collector|hors[ -]s[ée]rie|poche|illustr|color|deluxe|coffret|bd|manga|comics?)/i;
const nom506 = a => norm(String(a || '').split(/[,;&/]/)[0]).split(' ').pop();
const article506 = k => k.replace(/^(?:les?|la|l|un|une|des|the) (?=.{4})/, '');
function morceaux506(s) {
  CYC470.lastIndex = 0; const t = String(s || '').trim(), m = CYC470.exec(t); CYC470.lastIndex = 0; if (!m) return {serie: t, n: null, nom: ''};
  const g = t.slice(0, m.index).replace(BORD506, ''), d = t.slice(m.index + m[0].length).replace(TOME506, '').replace(BORD506, ''), n = rom470(m[1] || m[2]); return g ? {serie: g, n, nom: d} : {serie: sansCycle503(t), n, nom: ''};
}
/* les séries de la bibliothèque : écriture la plus courante et auteurs */
function racines506() {
  const g = groupes499(); if (L506.g === g) return L506.r; const R = new Map(); L506.g = g; L506.r = R; L506.m = new Map(); L506.c = null;
  for (const L of g.values()) { const s = morceaux506(L[0].series).serie, k = norm(s); if (!k) continue; let r = R.get(k); if (!r) R.set(k, r = {s, n: 0, max: 0, L: []}); r.n += L.length; if (L.length > r.max) { r.max = L.length; r.s = s; } r.L.push(...L.slice(0, 5)); }
  return R;
}
function lire506(b) {
  const t = String(b && b.series || '').trim(); if (!t) return {serie: '', k: '', n: null, nom: ''}; const R = racines506(), cle = t + '|' + norm(b.author); let r = L506.m.get(cle); if (r) return r;
  const a = nom506(b.author), meme = o => !!o && a.length > 2 && o.L.some(x => nom506(x.author) === a && !autreAuteur503(b.author, x.author)); let {serie, n, nom} = morceaux506(t);
  if (!nom) for (const m of serie.matchAll(/\s*[.,:–—]\s+|\s+[-–—·]\s+/g)) { const g = serie.slice(0, m.index), d = serie.slice(m.index + m[0].length); if (!EDITION506.test(d) && meme(R.get(norm(g)))) { serie = g; nom = d; break; } }
  if (/^(?:tome|t|vol|volume|livre|n°)\.?\s*\d+$/i.test(nom)) nom = '';
  let k = norm(serie); const nu = article506(k), moi = R.get(k); if (nu.length > 5) for (const [j, o] of R) if (j !== k && article506(j) === nu && meme(o) && (!moi || o.n > moi.n || o.n === moi.n && j < k)) { k = j; serie = o.s; break; }
  r = {serie, k, n, nom: nom ? nom[0].toUpperCase() + nom.slice(1) : ''}; L506.m.set(cle, r); return r;
}
const racine506 = b => lire506(b).k;
/* numéro <-> nom des cycles d'une série, appris des tomes qui ont les deux */
function noms506(k) {
  racines506(); if (!L506.c) { L506.c = new Map(); for (const b of books) { if (!b.series || b.wish) continue; const c = cyc503(b); if (!c.n || !c.nom) continue; const r = racine506(b); let m = L506.c.get(r); if (!m) L506.c.set(r, m = []); m.push(c); } }
  return L506.c.get(k) || [];
}
const cycle506 = b => { const c = cyc503(b); if (!c.n && !c.nom) return c; const d = noms506(racine506(b)).find(d => (!c.n || c.n === d.n) && (!c.nom || norm(c.nom) === norm(d.nom))); return d ? {n: d.n, nom: d.nom} : c; };
const ecrit503 = c => [c.n || '', c.nom || ''].filter(Boolean).join(' – ');
/* écrit dans la fiche ; sinon dans la série, le titre ou le sous-titre ; sinon dans le texte lu sur la tranche. « 0 » = l'utilisateur a dit : pas de cycle */
function cyc503(b) {
  if (b.cycle === '0') return parse503('0'); const s = lire506(b), c = b.cycle ? parse503(b.cycle) : null;
  if (c) return c.n && c.nom || !s.nom && !s.n || c.n && s.n && c.n !== s.n || c.nom && s.nom && norm(c.nom) !== norm(s.nom) ? c : {n: c.n || s.n, nom: c.nom || s.nom};
  return {n: s.n ?? cycle470(b.title) ?? cycle470(b.subtitle) ?? (b.ai84 ? cycle470(b.ai84.lu) : null), nom: s.nom};
}
const sansCycle503 = s => { const t = String(s || ''); return cycle470(t) == null ? t.trim() : sansCycle470(t).replace(/\s+/g, ' ').replace(/^[\s,;:.·–—-]+|[\s,;:.·–—-]+$/g, ''); };
/* le titre décide ; le cycle départage deux livres dont l'un n'a pas de titre propre */
function cycles503(a, b) { if (propre470(a.title, a.series).length && propre470(b.title, b.series).length) return false; const x = cyc503(a).n, y = cyc503(b).n; return !!(x && y && x !== y); }
/* valeur donnée par l'IA : 2, « II », « Cycle 2 » */
const cycleLu503 = o => { const v = o && o.cycle; if (v == null || v === '' || typeof v === 'object') return ''; const n = parse503(v).n; return n > 0 && n < 30 ? String(n) : ''; };
const avecCycle503 = (o, lu) => { const c = cycleLu503(o) || cycleLu503({cycle: cycle470(lu)}); return c ? {cycle: c} : {}; };

/* ---------- Titres d'un mot et auteurs du même nom ---------- */
const court503 = b => { const n = propre470(b.title, b.series).length; return n > 0 && n <= 2; };
const nbMax503 = (b, n = 10) => court503(b) ? 20 : n;   // un titre court a beaucoup d'homonymes : on en lit plus, en une seule demande
const ARTICLE503 = /^(?:les?|la|l|un|une|des|the) /;
/* le titre est-il une partie entière de la notice (« La guerre des clans, tome 1 : Minuit »), et non un mot pris dedans (« Nés à minuit ») ? */
function segment503(full, nb) {
  const nu = s => norm(s).replace(ARTICLE503, ''), x = nu(nb);
  return String(full).replace(/(^|[^0-9a-zà-ÿ])(?:cycle|saison|tome|t|vol|volume|livre|n°)\.?\s*(?:\d+|[ivx]+)(?![0-9a-zà-ÿ])/gi, '$1|').split(/[:.,;()[\]/|!?–—]|\s-\s/).some(s => nu(s) === x);
}
const PART503 = new Set('de du des d la le les l van von der den el al'.split(' '));
/* même nom de famille, prénoms sans rien de commun, pas même l'initiale (C. C. Hunter et Erin Hunter) */
function autreAuteur503(mien, notice) {
  const A = norm(String(mien || '').split(/[,;&/]/)[0]).split(' ').filter(Boolean), nom = A.pop(), P = A.filter(w => !PART503.has(w)), N = norm(notice).split(' ').filter(w => w && !PART503.has(w));
  if (!nom || nom.length < 3 || !P.length) return false; let autre = false;
  for (let i = 0; i < N.length; i++) { if (N[i] !== nom) continue; const V = [...N.slice(Math.max(0, i - 2), i), ...N.slice(i + 1, i + 3)]; if (!V.length || V.some(v => P.some(p => v[0] === p[0]))) return false; autre = true; }
  return autre;
}
const homonyme503 = (b, auteurs) => court503(b) && !!b.author && !!auteurs && autreAuteur503(b.author, auteurs);
const memeTitre503 = (a, b) => norm(a).replace(ARTICLE503, '') === norm(b).replace(ARTICLE503, '') ? 1 : 0;

/* ---------- Ce que dit la notice : série, cycle, tome ---------- */
const tome503 = v => { const s = sansCycle470(v), d = /\d+/.exec(s), r = !d && /(?:^|\b(?:livre|tome|t|vol|volume)\.?\s*)([ivx]+)\b/i.exec(s.replace(/^[\s,;:.-]+/, '')); return d ? +d[0] : r ? rom470(r[1]) : null; };
function decoupe503(name, i, v, b, ens) {
  const n = cycle470(name) ?? cycle470(v) ?? cycle470(i); let serie = sansCycle503(name), nom = sansCycle503(i);
  if (!nom) { const S = new Set([racine506(b), ...racines506().keys()]); S.delete('');
    for (const m of serie.matchAll(/\s*[.,:–—]\s+|\s+-\s+/g)) { const g = serie.slice(0, m.index), d = serie.slice(m.index + m[0].length);
      if (S.has(norm(g)) || ens && m[0].trim() === '.' && g.length > 3) { serie = g; nom = d; break; } } }   // « Série. Cycle » : écriture de la BnF ; « Série, cycle » : seulement si la série est connue
  return {serie, n, nom: nom ? nom[0].toUpperCase() + nom.slice(1) : '', tome: tome503(v), ens};
}
function serie503(b, r) {
  const L = (r.ser || []).filter(s => s.tag === '461' || s.tag === '225').map(s => decoupe503(s.name, s.i, s.v, b, s.tag === '461')), sb = racine506(b), ok = s => !sb || norm(s.serie) === sb || norm(s.serie + ' ' + s.nom) === sb;
  const e = L.find(s => s.ens && ok(s)), c = L.find(s => !s.ens && (e ? norm(s.serie) === norm(e.serie) : sb && ok(s))); if (!e) return c || null;
  return {...e, n: e.n || c && c.n || null, nom: e.nom || c && c.nom || '', tome: e.tome || c && c.tome || null};
}
const freres503 = b => { const k = racine506(b); return k ? books.filter(x => x !== b && x.id !== b.id && x.series && racine506(x) === k) : []; };
/* le numéro vient d'une tranche, le nom d'une notice : un seul tome qui a les deux l'apprend aux autres */
function complet503(c, L) {
  if (c.n && c.nom || !c.n && !c.nom) return c;
  for (const x of L) { const d = cyc503(x); if (d.n && d.nom && (c.n ? c.n === d.n : norm(c.nom) === norm(d.nom))) return {n: d.n, nom: d.nom}; } return c;
}
/* cette notice peut-elle être du cycle de la fiche ? Le premier cycle n'a pas de nom à la BnF */
function cycleOk503(b, r) {
  const c = complet503(cyc503(b), freres503(b)), s = serie503(b, r); if (!s || !c.n && !c.nom) return true;
  if (c.n && s.n) return c.n === s.n; if (c.nom && s.nom) return norm(c.nom) === norm(s.nom);
  return c.n === 1 ? !s.nom : !!s.nom;
}
/* série, cycle et tome repris d'une notice au titre exact. Une série déjà écrite ne change pas */
function complete503(b, pool) {
  if (!b || !b.title || b.unknown) return false;
  const dans = (X, Y) => X.every(w => Y.some(y => near371(w, y)));
  const L = (pool || []).filter(r => r && r.ser && r.ser.length && !(r.bd && !estBd500(b))).map(r => ({r, s: serie503(b, r)})).filter(({r, s}) => { if (!s || !s.serie || !b.series && !s.ens) return false;
    const A = propre470(b.title, s.serie), R = propre470(r.title, s.serie); return A.length > 0 && dans(A, R) && dans(R, A) && !homonyme503(b, r.author || (r.authors || []).join(' ')); }).map(x => x.s);
  if (!L.length || !b.series && new Set(L.map(s => norm(s.serie))).size > 1) return false;
  const s = L.find(s => s.tome && s.tome === +b.volume) || L.find(s => s.nom || s.n) || L[0], av = [b.series, b.volume, b.cycle].join('|');
  if (!b.series) { const x = books.find(x => x !== b && x.series && norm(x.series) === norm(s.serie)); b.series = x ? x.series : s.serie; }
  const F = freres503(b), c = cyc503(b), d = complet503({n: s.n, nom: s.nom}, F);
  if (b.cycle !== '0' && (d.n || d.nom) && !(c.n && d.n && c.n !== d.n)) { const e = ecrit503(complet503({n: c.n || d.n, nom: c.nom || d.nom}, F)); if (e !== ecrit503(c)) b.cycle = e; }
  /* « Cycle II – Livre I » lu comme le tome 2 : le titre exact donne le tome, sauf fiche confirmée */
  if (s.tome && (!b.volume || (s.nom || s.n) && +b.volume !== s.tome && new Set(L.map(x => x.tome)).size === 1 && tranche476(b) && !b.sur478 && !b.reviewValidated)) b.volume = s.tome;
  return [b.series, b.volume, b.cycle].join('|') !== av;
}
/* les autres tomes du même cycle reçoivent le nom ou le numéro qui leur manque */
async function partage503(b) {
  const c = cyc503(b); if (!c.n || !c.nom || !books.includes(b)) return 0; let n = 0;
  for (const x of freres503(b)) { if (x.cycle === '0') continue; const d = cyc503(x), e = complet503(d, [b]); if (e !== d) { x.cycle = ecrit503(e); await save84(x); n++; } } return n;
}
/* la série écrite sur la tranche, si l'IA ne l'a pas donnée mais que la bibliothèque la connaît */
function serieLue503(lu) {
  const t = ' ' + norm(lu) + ' '; let r = ''; if (t.length < 10) return r;
  for (const o of racines506().values()) { const L = o.L, s = o.n > 1 ? o.s : ''; if (norm(s).length > 7 && s.length > r.length && t.includes(' ' + norm(s) + ' ') && !collection499(L[0])) r = s; } return r;
}

/* ---------- Fiche : le champ « Cycle » ---------- */
function champ503(b) { const c = cyc503(b), v = ecrit503(c);
  return `<div><label class="l" for="eCycle503">Cycle</label><input class="fld" id="eCycle503" value="${esc(v)}" data-ini="${esc(v)}" autocomplete="off" placeholder="${esc(T28('ex. 2, si la série en a plusieurs'))}"></div>`; }
function lit503(b) {
  const e = $('#eCycle503'); if (!e || e.value.trim() === e.dataset.ini) return {};
  const c = ecrit503(parse503(e.value)); return {series: lire506({series: $('#eSeries').value, author: $('#eAuthor') ? $('#eAuthor').value : b.author}).serie, cycle: c || '0'};
}
/* recherche sans résultat : le champ qui aiderait vraiment */
function manque503(b) {
  if (!b.author) return T28('Remplissez l’auteur : le titre seul ne suffit pas.');
  return court503(b) && !b.series ? T28('Ce titre est court et d’autres livres le portent : remplissez le champ « Série », puis cherchez de nouveau.') : '';
}

{ const s = document.createElement('style'); s.id = 'css503'; s.textContent = '.g2:has(> div > #eCycle503){grid-template-columns:minmax(0,2fr) minmax(0,1fr)}'; document.head.appendChild(s); }

/* ---------- En arrière-plan : cycle et tome des séries qui recommencent au tome 1 ---------- */
const C503 = {busy: false, timer: 0};
function todo503() {
  const G = new Map(); for (const b of books) { const k = !b.wish && racine506(b); if (k) { const L = G.get(k); L ? L.push(b) : G.set(k, [b]); } }
  const N = new Map([...G].map(([k, L]) => [k, L.some(b => { const c = cyc503(b); return c.n || c.nom; }) || tomes481(L).cycles > 1]));
  return pasAutre461(books).filter(b => !b.wish && b.title && !b.unknown && b.author && !b.cycVu503 && b.cycle !== '0' && !cyc503(b).nom && b.series && N.get(racine506(b)) && propre470(b.title, b.series).length);
}
async function run503() {
  if (C503.busy || V476.busy || C494.busy || ISBN319.busy || !ISBN319.on() || typeof books === 'undefined' || !DB.db || EXEMPLE444.on) return 0;
  C503.busy = true; let n = 0;
  try { await pret461();
    for (const b of books.filter(b => !b.series && !b.wish && b.ai84 && b.ai84.lu)) { const s = serieLue503(b.ai84.lu); if (s) { b.series = s; await save84(b); n++; } }
    /* V5.06 : les livres restés hors de leur série (js/189_v506.js) */
    for (const b of orphelins506()) {
      while (!repos476()) { await sleep(1500); if (document.visibilityState === 'hidden' || navigator.onLine === false) return n; }
      if (books.includes(b) && await serieDe506(b)) n++; if (!navigator.webdriver) await sleep(600);
    }
    for (const b of todo503()) {
      while (!repos476()) { await sleep(1500); if (document.visibilityState === 'hidden' || navigator.onLine === false) return n; }
      if (!books.includes(b)) continue; let r = null; ISBN319.last = null; try { r = await isbn319(b, true); } catch (e) { continue; } if (ISBN319.last && ISBN319.last.err) continue;
      b.cycVu503 = 1; if (r && complete503(b, [r])) n++; await save84(b); n += await partage503(b); if (!navigator.webdriver) await sleep(900);
    }
  } finally { C503.busy = false; if (n && !$('#drawer').classList.contains('on')) try { renderAll(); } catch (e) {} }
  return n;
}
C503.run = run503;
C503.schedule = (ms = 60000) => { clearTimeout(C503.timer); if (!navigator.webdriver) C503.timer = setTimeout(() => IA.inBg(async () => { await run503(); if (todo503().length || orphelins506().length) C503.schedule(120000); }), ms); };
/* une fois : les titres courts et les tomes de série restés sans ISBN ou sans couverture n'attendent pas la fin du délai d'échec */
function relance503() {
  if (localStorage.getItem('scanly_relance503')) return 0; localStorage.setItem('scanly_relance503', '1'); let n = 0;
  const L = books.filter(b => b.title && (b.series || court503(b))).map(b => b.id);
  for (const k of [C494.FAIL, ISBN319.FAIL]) { const f = lire461(k, {}); let c = 0; for (const id of L) if (f[id]) { delete f[id]; c++; } if (c) ecrire461(k, f); n += c; }
  return n;
}
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) { if (!EXEMPLE444.on) { relance503(); C503.schedule(); } } else setTimeout(boot, 3000); }; if (!navigator.webdriver) setTimeout(boot, 2500); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k503: true, v: ['5.03'], t: 'Quels champs remplir pour trouver le bon livre', s: 'Titre du tome, série, auteur ; puis cycle et tome',
  kw: 'cycle serie tome titre auteur champ remplir couverture introuvable mauvais livre homonyme isbn guerre des clans', steps: [
    {x: 'Trois champs désignent un tome : son propre titre (« Minuit »), la série (« La Guerre des Clans ») et l’auteur complet (« Erin Hunter »). Avec un titre court, la série évite de prendre un autre livre.', prep: () => fiche51('#eSeries'), sel: ['#eSeries', '#dBody']},
    {x: '« Cycle » sert aux séries qui recommencent au tome 1. Écrivez son numéro, son nom ou les deux : « 2 – La dernière prophétie ». « Tome » est alors le numéro dans ce cycle.', prep: () => fiche51('#eCycle503'), sel: ['#eCycle503', '#dBody']},
    {x: 'LibraID remplit ces champs seul quand la tranche ou la notice de la BnF les donne. Ce que vous avez enregistré n’est pas changé.'}]});
