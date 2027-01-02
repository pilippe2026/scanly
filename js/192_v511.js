/* =====================================================================
   LibraID V5.11 – NOMBRE DE TOMES PARUS, VÉRIFIÉ À LA BNF
   Constat (utilisateur) : « 9/12 » avait disparu, il ne restait que « 9 tomes ». Cause (V4.89) : le nombre donné par l'IA ne compte que si elle sait nommer
   le dernier tome ; sinon il était effacé, sans rien d'autre pour le remplacer.
   Maintenant : la BnF reçoit chaque livre publié en France. Ses notices portent la série et le tome (461 $t $v, 225 $a $v) : le plus haut tome de la suite est
   le nombre de tomes parus. Mesuré le 2 janv. 2027 sur 27 séries : juste pour toutes celles vérifiées, cycles compris, sans IA.
   Ordre : saisie de l'utilisateur (m378), BnF (bnf), IA qui nomme le dernier tome (ia). Un nombre de l'IA non vérifié est écrit en toutes lettres (est),
   il ne crée jamais de tome manquant.
   SMETA[clé] : bnf = dernier nombre trouvé (0 : rien), bnfAt = date. Une demande couvre tous les cycles d'une série.
   ===================================================================== */
'use strict';
const t511 = (s, ...a) => a.reduce((r, v, i) => r.split('{' + i + '}').join(v), T28(s));
const P511 = {busy: false, timer: 0, JOURS: 30, PAR: 50, PAGES: 10}   /* 50 notices par page : 100 demandent 10 à 15 s à la BnF */;
/* « Une aventure d'Astérix », « Les aventures de Tintin », « L'Histoire secrète » : le nom sans ce qui le précède */
const nu511 = s => norm(s).replace(/^(?:les?|la|l|un|une|des|the) /, '').replace(/^(?:aventures?|cycle) (?:de la|de l|de|du|des|d) /, '').replace(/^(?:les?|la|l) /, '');
async function page511(q, debut) {
  const url = 'https://catalogue.bnf.fr/api/SRU?' + new URLSearchParams({version: '1.2', operation: 'searchRetrieve', query: q, recordSchema: 'unimarcXchange', maximumRecords: String(P511.PAR), startRecord: String(debut)});
  const x = await SCANLY_SOURCES.request(url, 'text', {sansCache: true, ms: 30000}); const L = parse319(x);
  if (!L.length && /<(?:\w+:)?diagnostic\b/.test(x)) throw new Error('BnF');   // une notice illisible parmi 50 (Astérix) ne condamne pas la page
  return {n: +(/numberOfRecords>\s*(\d+)/.exec(x) || [])[1] || 0, L};
}
/* tomes par nom de série : Map(nom -> Map(tome -> {a: année la plus ancienne, R: ses notices})) */
const ajoute511 = (m, v, a, r) => { const o = m.get(v); if (!o) m.set(v, {a, R: new Set([r])}); else { o.a = Math.min(o.a, a); o.R.add(r); } };
function range511(L, M = new Map()) {
  for (const r of L) { if (r.audio) continue;
    /* « One Piece. 112 » : pas encore de champ de série, le tome suit le titre */
    const h = /^(?:tome |t\.? ?|vol(?:ume|\.)? ?)?(\d+)(?![\d.]*\s*(?:er|ère|e|ème)\b)/i.exec(r.part || ''); if (h && +h[1] && +h[1] < 1000) { const k = nu511(r.title); let m = M.get(k); if (!m) M.set(k, m = new Map()); ajoute511(m, +h[1], r.year || 9999, r); }
    for (const s of r.ser) { if (s.tag !== '461' && s.tag !== '225') continue;
    const d = /(\d+)(?:\s*[-–à]\s*(\d+))?/.exec(sansCycle470(s.v || '')), v = d ? +(d[2] || d[1]) : tome503(s.v || ''); if (!v || v > 999) continue;
    const k = nu511([s.name, s.tag === '225' ? s.i : ''].filter(Boolean).join(' ')); let m = M.get(k); if (!m) M.set(k, m = new Map()); ajoute511(m, v, r.year || 9999, r); } }
  return M;
}
/* le plus haut tome d'une vraie suite : un numéro isolé (année d'un magazine, numéro de collection) ne compte pas, ni un hors-série numéroté après coup
   (« Harry Potter et l'enfant maudit », tome 8 : bien moins d'éditions que les autres, et pas assez récent pour que ce soit normal) */
function haut511(m) {
  const V = m ? [...m.keys()].sort((a, b) => a - b) : []; if (V[0] > 2) return 0;
  while (V.length > 3) { const d = m.get(V[V.length - 1]), A = V.slice(0, -1).map(v => m.get(v).R.size).sort((x, y) => x - y), med = A[A.length >> 1]; if (d.R.size * 4 <= med && d.a < new Date().getFullYear() - 3) V.pop(); else break; }
  for (let i = V.length - 1; i >= 0; i--) { const v = V[i], pres = V.filter(x => x > v - 5 && x <= v).length; if ((i + 1) / v >= .6 && (v === 1 || v - V[i - 1] <= 2 || pres >= 3)) return v; } return 0;
}
/* nombre de tomes parus de chaque cycle : Map(nom du cycle normalisé, '' pour le premier -> nombre) ; null si la BnF n'a pas répondu */
async function parus511(serie, auteurs, noms = ['']) {
  const mots = norm(serie).split(' ').filter(w => w.length > 2 || /\d/.test(w)), T = mots.length ? mots.join(' ') : norm(serie), A = [...new Set(auteurs.map(nom506).filter(a => a.length > 2))].slice(0, 2); if (!T || !A.length) return new Map();
  const M = new Map(), cle = n => nu511(serie + (n ? ' ' + n : '')), R = new Map();
  for (const a of A) {
    const q = `bib.title all "${T}" and bib.author all "${a}"`; let tot = 1;
    for (let p = 0; p < P511.PAGES && p * P511.PAR < tot; p++) { const r = await page511(q, p * P511.PAR + 1); tot = r.n; range511(r.L, M); }
    if (haut511(M.get(cle('')))) break;
  }
  for (const n of noms) R.set(norm(n), haut511(M.get(cle(n))));
  /* un autre auteur a repris la série (XIII, Thorgal) : les tomes suivants, parus depuis le dernier trouvé */
  const m = M.get(cle('')); let N = R.get(''); const vus = new Set(A);
  if (N > 2 && !noms.some(Boolean)) for (let tour = 0; tour < 4; tour++) {
    const y = m.get(N).a, S2 = new Map(), suite = () => (S2.get(cle('')) || new Map()).get(N + 1); if (y >= 9999) break;
    const q = `bib.title all "${T}" and bib.publicationdate >= "${y}" and bib.publicationdate <= "${y + 6}"`;
    for (let p = 0, tot = 1; p < P511.PAGES && p * P511.PAR < tot && !suite(); p++) { const r = await page511(q, p * P511.PAR + 1); tot = r.n; range511(r.L, S2); if (tot > 800) break; }   // nom trop courant : rien à en tirer
    if (!suite()) break;
    /* les nouveaux auteurs donnent toute la suite en une demande */
    for (const a of [...new Set([...suite().R].flatMap(r => (r.author || '').split(', ').map(nom506)))].filter(a => a.length > 2 && !vus.has(a)).slice(0, 2)) { vus.add(a); const r = await page511(`bib.title all "${T}" and bib.author all "${a}" and bib.publicationdate >= "${y}"`, 1); range511(r.L, S2); }
    for (const [v, o] of S2.get(cle(''))) if (v > N && !m.has(v)) m.set(v, o);
    const n = haut511(m); if (n <= N) break; R.set('', N = n);
  }
  return R;
}
/* ---------- Garder le nombre ---------- */
function note511(s, n) {
  const m = {...(SMETA[s.key] || {})}, av = m.bnf || 0; m.bnfAt = Date.now(); if (n || !av) m.bnf = n;   // la BnF ne perd pas une série : un « rien » passager n'efface pas un nombre
  if (m.bnf && !m.m378) { m.total = m.bnf; delete m.est; }
  SMETA[s.key] = m;
  if (av && n > av && n - av <= 5 && s.max <= n && !s.own.has(n)) { const R = releases27().filter(r => r.key !== s.key); R.push({key: s.key, name: s.name, from: av, to: n, at: today(), seen: false}); localStorage.setItem('scanly_releases27', JSON.stringify(R.slice(-60))); }
}
const garde511 = () => { localStorage.setItem('scanly_series', JSON.stringify(SMETA)); try { SY.dirty = true; } catch (e) {} noter461(); };
/* une famille = les groupes d'une même série, un par cycle */
async function famille511(L) {
  const noms = L.map(s => { const c = cycle506(s.items[0]); return c.n > 1 && !c.nom ? null : c.n === 1 ? '' : c.nom || ''; }), au = L.flatMap(s => s.items.map(b => b.author)).filter(Boolean), plus = [...au.reduce((m, a) => m.set(a, (m.get(a) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const R = await parus511(lire506(L[0].items[0]).serie, plus, [...new Set(['', ...noms.filter(Boolean)])]);
  L.forEach((s, i) => { if (noms[i] !== null) note511(s, R.get(norm(noms[i])) || 0); }); return L.length;
}
const possede511 = s => s.items.some(b => !b.wish);
const vieux511 = (s, age) => !(s.meta.bnfAt > Date.now() - age);
/* age : ne redemande pas ce qui a été vérifié depuis moins longtemps */
async function verifie511({age = P511.JOURS * 864e5, dire = null, doux = false, racine = ''} = {}) {
  if (P511.busy || EXEMPLE444.on || navigator.onLine === false) return null; P511.busy = true; let n = 0, err = 0, i = 0;
  try {
    const F = famille506(seriesGroups().filter(possede511)).filter(L => (!racine || racine506(L[0].items[0]) === racine) && L.some(s => vieux511(s, age) && !(doux && s.meta.m378)));
    let rate = 0; const file = F.map(L => [L, 0]);   // une série refusée (BnF saturée) repasse une fois à la fin
    for (let f; f = file.shift();) { const [L, k] = f;
      if (doux) { for (let t = 0; !repos476(); t++) { if (t > 40 || document.visibilityState === 'hidden' || navigator.onLine === false) return {n, err, reste: true}; await sleep(1500); } }
      if (dire && !k) dire(++i, F.length);
      try { await famille511(L); n++; rate = 0; if (n % 5 === 0) garde511(); } catch (e) { if (!k) file.push([L, 1]); else err++; if (++rate > 3) { err += file.length; break; } await sleep(navigator.webdriver ? 50 : 4000); }   // la BnF ne répond plus : on reprendra
      if (doux && !navigator.webdriver) await sleep(1200);
    }
  } finally { P511.busy = false; if (n) { garde511(); if (!$('#drawer').classList.contains('on') && $('#v-series').classList.contains('on') && !$('#v-series .f378')) renderSeries(); } }
  return {n, err};
}
/* l'IA, pour les séries que la BnF ne connaît pas */
async function seriesAI(S = seriesGroups()) {
  if (!S.length) return 0; const out = await seriesTotals328(S); let n = 0;
  (Array.isArray(out) ? out : out.series || []).forEach(o => { const s = S[o.i]; if (s) { apprendre489(s, o); n++; } }); garde511(); return n;
}
/* le bouton de l'onglet : la BnF, puis l'IA pour les séries qu'elle ne connaît pas */
async function tomes511() {
  const bt = $('#srAI'); if (P511.busy) return void toast(T28('Vérification déjà en cours'), 3000); if (navigator.onLine === false) return void toast(T28('Pas de connexion'), 3000);
  const dire = (i, t) => { const b = $('#srAI'); if (b) b.innerHTML = `<span class="spin"></span> ${esc(t511('BnF : série {0} / {1}', i, t))}`; }; if (bt) bt.disabled = true;
  try {
    const r = await verifie511({age: 36e5, dire}) || {n: 0, err: 0}, G = seriesGroups().filter(possede511), sans = G.filter(s => !s.meta.bnf && !s.meta.m378); let msg = '';
    if (sans.length && cfg.key && !IA.over('tomes')) try { const b = $('#srAI'); if (b) b.innerHTML = '<span class="spin"></span> Interrogation de l\'IA…'; await seriesAI(sans); } catch (e) { msg = e.message; }
    const H = seriesGroups().filter(possede511), ok = H.filter(s => s.meta.total).length;
    toast([t511('Nombre de tomes connu pour {0} séries ou cycles sur {1}.', ok, H.length), r.err ? T28('La BnF ne répond pas à tout : réessayez plus tard.') : '', msg].filter(Boolean).join(' '), 7000);
  } finally { renderSeries(); }
}
/* le texte sous le nom : d'où vient le nombre */
const source511 = m => m.m378 ? '' : m.bnf && m.total === m.bnf ? ' <span data-no-i18n>(BnF)</span>' : ' <i>(IA)</i>';
const est511 = s => !s.meta.total && s.meta.est > 0 ? `<div class="hint est511">${esc(t511('{0} tomes d’après l’IA, non vérifié', s.meta.est))}</div>` : '';

/* ---------- En arrière-plan, sans IA ---------- */
P511.schedule = (ms = 45000) => { clearTimeout(P511.timer); if (!navigator.webdriver) P511.timer = setTimeout(async () => { try { await pret461(); const r = await verifie511({doux: true}); if (!r || r.reste || r.err) P511.schedule(r && r.err ? 900000 : 120000); } catch (e) { console.warn('LibraID V5.11', e); } }, ms); };
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) P511.schedule(); else setTimeout(boot, 3000); }; if (!navigator.webdriver) setTimeout(boot, 4200); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('read', {k511: true, v: ['5.11'], t: 'Tomes possédés sur tomes parus', s: 'Le nombre publié est vérifié à la BnF, série par série et cycle par cycle',
  kw: 'serie nombre tomes parus publies manquants total bnf cycle complete compteur', steps: [
    {x: '« 9/12 » sous une série : vous avez 9 des 12 tomes parus. LibraID vérifie ce nombre à la BnF tout seul, sans IA, puis une fois par mois.', prep: () => view51('series'), sel: ['#v-series .pc', '#v-series']},
    {x: '« Vérifier le nombre de tomes parus » relance la vérification. Pour une série inconnue de la BnF, l’IA est interrogée si elle est active ; un nombre qu’elle ne peut pas confirmer est indiqué comme non vérifié.', prep: () => view51('series'), sel: ['#srAI', '#v-series']},
    {x: 'Le nombre est faux ? Touchez « ✎ » sous le nom de la série : le nombre saisi à la main passe toujours avant.', prep: () => view51('series'), sel: ['#v-series .tot378', '#v-series']}]});
