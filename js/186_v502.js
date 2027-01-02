/* =====================================================================
   LibraID V5.02 – UNE COUVERTURE RETROUVÉE N'EST PLUS PERDUE
   Constat (utilisateur, « Absolu » tome 1) : couverture chargée dans la nouvelle version, puis disparue. Reproduit. Causes, pour tous les livres :
   1. la BnF interdit la copie de ses images : elles sont relues sur son site, qui refuse parfois de répondre. Deux refus à 6 h d'écart, et LibraID
      croyait l'image supprimée pendant un mois, même si elle s'était affichée entre-temps (mortes494, js/01_base.js) ;
   2. une notice de la BnF au titre du tome seul (« Les mobilisés », série « Absolu ») passait pour un autre livre quand la fiche porte le nom de
      la série et le numéro : ISBN et couverture retirés (serie502) ;
   3. une couverture était retirée avec un ISBN faux, ou parce qu'aucune autre n'était trouvée, sans preuve qu'elle soit fausse ;
   4. deux appareils : la couverture de l'un pouvait être mêlée à l'adresse de l'autre, ou effacée (couv502).
   RÈGLE : une couverture visible n'est retirée que si l'on a la preuve qu'elle est celle d'un autre livre ; « rien trouvé » n'est pas une preuve.
   ===================================================================== */
'use strict';
/* fiche au nom de la série (« Absolu », tome 1) et notice au titre du tome, série donnée à part */
function serie502(b, r) {
  const s = r && r.serie ? norm(r.serie) : '', v = +b.volume || tomes470(b.title)[0] || 0; if (!s || !v || !+r.tome) return '';
  if (propre470(b.title, r.serie).length) return '';
  /* V5.03 : série à cycles : le tome 1 existe plusieurs fois. Autre cycle = autre livre ; cycle de la fiche inconnu = on ne peut rien conclure */
  const c = cyc503(b), d = serie503(b, r); if (c.n || c.nom) { if (!cycleOk503(b, r)) return 'faux'; } else if (d && (d.n || d.nom)) return 'muet';
  return +r.tome === v ? 'bon' : 'faux';
}
/* le livre d'où vient l'image, pour les adresses qui ne portent pas d'ISBN : BnF (ark) et Open Library (numéro de couverture) */
async function source502(b, u) {
  const ark = (/^https:\/\/catalogue\.bnf\.fr\/couverture\b.*?(ark:\/12148\/cb\w+)/.exec(u) || [])[1], ol = (/covers\.openlibrary\.org\/b\/id\/(\d+)/.exec(u) || [])[1]; if (!ark && !ol) return '';
  try {
    if (ark) { const r = (await SCANLY_SOURCES.parArk(ark))[0]; return r ? sonore506(b, r) && 'faux' || serie502(b, r) || notice476(b, r.title, r.subtitle, r.author) : 'muet'; }
    const d = ((await SCANLY_SOURCES.request(`https://openlibrary.org/search.json?q=cover_i:${ol}&fields=title,subtitle,author_name&limit=1`)).docs || [])[0];
    return d ? notice476(b, d.title, d.subtitle, (d.author_name || []).join(' ')) : 'muet';
  } catch (e) { return 'panne'; }
}
/* preuve que la couverture est celle d'un autre livre */
const prouvee502 = async b => !!sameCoverOthers308(b).length || await couv476(b, '', '') === 'faux';

/* ---------- Le site d'une image n'a pas répondu : nouvel essai un peu plus tard, une image à la fois ---------- */
const REP502 = {m: new Map(), busy: false, DELAIS: [15000, 60000, 300000], PAS: 1200};
function reprise502(u) {
  if (!/^https?:/i.test(u || '') || navigator.onLine === false || !srcOk379(u)) return; const x = REP502.m.get(u) || {n: 0};
  if (x.t || x.n >= REP502.DELAIS.length) return; x.t = Date.now() + REP502.DELAIS[x.n++]; REP502.m.set(u, x); arme502();
}
function arme502() { if (REP502.busy || REP502.timer) return; const L = [...REP502.m.values()].filter(x => x.t).map(x => x.t); if (!L.length) return;
  REP502.timer = setTimeout(() => { REP502.timer = 0; run502(); }, Math.max(0, Math.min(...L) - Date.now())); }
async function run502() {
  if (REP502.busy) return 0; REP502.busy = true; const ok = new Set();
  try {
    for (const [u, x] of [...REP502.m]) {
      if (!x.t || x.t > Date.now() + 50 || document.visibilityState === 'hidden') continue;
      x.t = 0; const v = await new Promise(f => { const i = new Image(), t = setTimeout(() => f(false), 8000); i.referrerPolicy = 'no-referrer'; i.onload = () => { clearTimeout(t); f(i.naturalWidth >= 20); }; i.onerror = () => { clearTimeout(t); f(false); }; i.src = u; });
      if (v) { vivante494(u); REP502.m.delete(u); ok.add(u); } else reprise502(u);
      await sleep(REP502.PAS);
    }
  } finally { REP502.busy = false; }
  if (ok.size) { const L = books.filter(b => ok.has(b.cover)), o = $('#drawer').classList.contains('on'); if (L.length) { if (!o) renderAll(); else if (!bookDirty && L.some(b => b.id === NAV.cur)) openBook(NAV.cur, false, true); } }
  for (const x of REP502.m.values()) if (x.t && x.t < Date.now()) x.t = Date.now() + 15000;
  arme502(); return ok.size;
}

/* ---------- Synchronisation : la couverture et ce qui la décrit viennent du MÊME appareil ---------- */
const COUV502 = ['cover', 'coverUrl75', 'coverSrc86', 'coverManual', 'coverPick87', 'coverAlt347', 'cov476', 'cov478', 'sans494'];
function couv502(b, l, r, o) {
  if (!('title' in l) || !('cover' in l || 'cover' in r)) return; const K = x => MG311.key(COUV502.map(k => (x || {})[k] ?? null)), kb = K(b), kl = K(l), kr = K(r); if (kl === kr) return;
  const choix = x => Math.max(+x.coverPick87 || 0, +x.coverManual || 0, +x.sans494 || 0);
  let s = l; if (b && kl === kb) s = r; else if (b && kr === kb) s = l; else if (choix(l) !== choix(r)) s = choix(r) > choix(l) ? r : l; else if (!l.cover && r.cover) s = r;
  for (const k of COUV502) if (s[k] === undefined) delete o[k]; else o[k] = s[k];
}

/* une fois : un ancien échec ne retarde pas la nouvelle recherche */
function relance502() { if (localStorage.getItem('scanly_relance502')) return; localStorage.setItem('scanly_relance502', '1'); localStorage.removeItem('scanly_mortes494'); ecrire461(C494.FAIL, {});
  /* ISBN refusés à tort (serie502) : jugés de nouveau */
  const L = books.filter(b => b.non476 && b.non476.length && +b.volume && !i476(b)); if (L.length) { const f = lire461(ISBN319.FAIL, {}); L.forEach(b => { delete b.non476; delete f[b.id]; }); ecrire461(ISBN319.FAIL, f); DB.putMany('books', L).catch(() => {}); }
  C494.schedule(); }
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) { if (!EXEMPLE444.on) relance502(); } else setTimeout(boot, 3000); }; if (!navigator.webdriver) setTimeout(boot, 3500); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k502: true, v: ['5.02'], t: 'Une couverture trouvée reste en place', s: 'Quand un site ne répond pas, et quand LibraID en retire une',
  kw: 'couverture perdue disparue disparait revient bnf site panne retiree garder', steps: [
    {x: 'Certaines bibliothèques interdisent de copier leurs images : LibraID les relit sur leur site. Si le site ne répond pas, une couverture dessinée la remplace un moment, puis l’image revient seule.'},
    {x: 'LibraID ne retire une couverture que s’il a la preuve qu’elle est celle d’un autre livre. Pour la garder aussi sans connexion, photographiez-la.', prep: () => fiche51('#bCoverOpen'), sel: ['#bCoverOpen', '#dBody']}]});
if (typeof visite41 === 'function') visite41(S => { const d = S.find(s => s.s494); if (d && !d.s502) { d.s502 = true; d.x += ' ' + T28('Une couverture trouvée reste en place.'); } return S; });
