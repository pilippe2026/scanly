/* SCANLY – 07_synchro.js : Synchronisation GitHub entre appareils.
   Les fichiers js/ sont chargés dans l'ordre par index.html et partagent les mêmes variables globales. */
'use strict';
/* =====================================================================
   V2.4 – SYNCHRONISATION ENTRE APPAREILS (iPhone, iPad, Mac, PC)
   Stockage : un dépôt GitHub PRIVÉ personnel (gratuit), via l'API GitHub.
   - scanly-data/core.json : livres, meubles, étagères, imports, corbeille,
     infos IA, séries, univers (sans les images) ;
   - scanly-data/img/<empreinte>.txt : tranches photo et photos d'origine,
     envoyées une seule fois (seules les nouvelles images partent).
   Chaque envoi = un « commit » horodaté (appareil + date) : historique complet.
   ===================================================================== */
/* V4.64 : dans l'édition vendue, la copie en ligne est sur le serveur de LibraID, sans GitHub : {i: numéro de la bibliothèque, s: mot de passe},
   tirés du code familial (js/159_v464.js). Le serveur répond aux mêmes demandes que GitHub (vente/familles.mjs). */
const NU464 = {KEY: 'scanly_nuage464', perdue: false, /* V4.87 : le serveur a répondu que la copie en ligne n'existe plus */ get v() { if (!VENTE379) return null; try { const o = JSON.parse(localStorage.getItem(this.KEY) || 'null'); return o && o.i && o.s ? o : null; } catch (e) { return null; } },
  url: i => (EDITION400.serveur || location.origin) + EDITION400.relais + '/famille/' + i,
  get appareil() { let a = localStorage.getItem('scanly_app464'); if (!/^[0-9a-f]{16}$/.test(a || '')) { a = [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('scanly_app464', a); } catch (e) {} } return a; }};
const SY = {
  get owner() { if (VENTE379) return NU464.v ? 'libraid' : ''; return (localStorage.getItem('scanly_gh_owner') || '').trim(); }, get repo() { if (VENTE379) return NU464.v ? NU464.v.i : ''; return (localStorage.getItem('scanly_gh_repo') || 'scanly-data').trim(); },
  get token() { if (VENTE379) return NU464.v ? NU464.v.s : ''; return (localStorage.getItem('scanly_gh_token') || '').trim(); }, get auto() { return localStorage.getItem('scanly_sync_auto') !== '0'; },
  get device() { return localStorage.getItem('scanly_device') || (/iPhone/.test(navigator.userAgent) ? 'iPhone' : /iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'iPad' : /Mac/.test(navigator.platform) ? 'Mac' : /Win/.test(navigator.platform) ? 'PC' : 'Appareil'); },
  get last() { try { return JSON.parse(localStorage.getItem('scanly_sync_last') || 'null'); } catch (e) { return null; } },
  set last(v) { localStorage.setItem('scanly_sync_last', JSON.stringify(v)); },
  get dirty() { return localStorage.getItem('scanly_sync_dirty') === '1'; }, set dirty(v) { if (v) this.rev++; localStorage.setItem('scanly_sync_dirty', v ? '1' : '0'); syncPill(); },
  rev: 0, writes: new Set(), // V3.59 : voir « modifications pendant une synchronisation »
  busy: false, mute: 0, timer: 0, branch: null, err: ''
};
const syncOn = () => !!(SY.owner && SY.repo && SY.token);
const DIR = 'scanly-data', IMGP = DIR + '/img/', TAG = '§img:';
async function gh(path, method = 'GET', body) {
  if (typeof noc340 === 'function' && noc340()) throw new Error(T28('Synchronisation coupée : il faut d’abord l’accord d’un parent (Plus › Ma famille).')); // V3.40 : moins de 15 ans
  const ab = new AbortController(), tm = setTimeout(() => ab.abort(), 150000); // V4.39 : une connexion muette ne bloque plus la synchronisation
  try {
  if (VENTE379) return await nuage464(NU464.v, path, method, body, ab.signal);
  const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(SY.owner)}/${encodeURIComponent(SY.repo)}${path}`, {method, cache: 'no-store', signal: ab.signal,
    headers: {Authorization: 'Bearer ' + SY.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? {'Content-Type': 'application/json'} : {})}, body: body ? JSON.stringify(body) : undefined});
  if (!r.ok) { let m = ''; try { m = (await r.json()).message || ''; } catch (e) {} const pause = pause439(r, m), er = new Error(pause ? T28('GitHub demande une pause : l’envoi reprendra tout seul') : r.status === 401 ? 'Jeton GitHub refusé (vérifiez le jeton ou sa date d\'expiration)' : r.status === 404 ? 'Dépôt introuvable (vérifiez le pseudo, le nom du dépôt et les droits du jeton)' : r.status === 403 ? 'Accès refusé par GitHub : le jeton doit avoir « Contents : Read and write » sur ce dépôt' : `GitHub ${r.status} ${m}`); er.status = r.status; er.msg = m; er.pause = pause; throw er; }
  return r.status === 204 ? null : await r.json();
  } catch (e) { if (e.status) throw e; throw Object.assign(new Error(T28('Connexion interrompue')), {reseau: true}); }
  finally { clearTimeout(tm); }
}
const b64utf8 = s => { const bytes = new TextEncoder().encode(s); let bin = ''; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768)); return btoa(bin); };
const utf8b64 = b => { const bin = atob(b.replace(/\s/g, '')), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder('utf-8').decode(u); };
async function sha1(s) { const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const isImg = v => typeof v === 'string' && v.startsWith('data:image') && v.length > 600;
async function extern(o, imgs) { // remplace les images par leur empreinte
  if (Array.isArray(o)) return Promise.all(o.map(v => extern(v, imgs)));
  if (isImg(o)) { const h = await imgSha359(o); imgs.set(h, o); return TAG + h; }
  if (o && typeof o === 'object') { const r = {}; for (const k of Object.keys(o)) r[k] = await extern(o[k], imgs); return r; }
  return o;
}
function intern(o, imgs) { // image téléchargée -> data URL ; déjà rangée sur l'appareil -> sa référence suffit (V3.60)
  if (Array.isArray(o)) return o.map(v => intern(v, imgs));
  if (typeof o === 'string' && o.startsWith(TAG)) { const h = o.slice(TAG.length); return imgs.get(h) || o; } // V4.39 : image absente en ligne : la référence reste (avant : effacée de la fiche), elle sera reçue à un prochain envoi
  if (o && typeof o === 'object') { const r = {}; for (const k of Object.keys(o)) r[k] = intern(o[k], imgs); return r; }
  return o;
}
/* =====================================================================
   V3.59 – MODIFICATIONS PENDANT UNE SYNCHRONISATION
   Avant : un livre modifié pendant un envoi était marqué « déjà envoyé » ; modifié pendant une récupération ou une
   fusion, il était remplacé par l'ancienne version, sans message.
   SY.rev augmente à chaque modification (au début de l'écriture, puis à la fin) ; SY.writes = écritures en cours.
   Un envoi ou une récupération note SY.rev au départ : s'il a changé à l'arrivée, il y a eu une modification entre-temps.
   ===================================================================== */
async function settle359() { // attend les écritures en cours, puis laisse saveBook() ranger la fiche dans « books »
  do { await Promise.allSettled([...SY.writes]); await new Promise(r => setTimeout(r, 0)); } while (SY.writes.size);
}
function pushLater359() { if (!syncOn() || !SY.auto) return; clearTimeout(SY.timer); SY.timer = setTimeout(() => syncPush(), 20000); }
/* fin d'une synchronisation : ce qui a changé depuis « rev » reste à envoyer */
function done359(rev) { SY.dirty = SY.rev !== rev; if (SY.dirty) pushLater359(); }
/* Remplace la bibliothèque par « target » en gardant ce qui a été modifié depuis « base » (instantané de cet appareil
   au début de la récupération, quand SY.rev valait « rev »). Renvoie {ok, edited, rev}. */
async function applyKeep359(target, imgs, base, rev, why) {
  await free417(); // V4.17 : synchronisation au retour dans l'application : jamais sous les doigts (fiche ou fenêtre ouverte, saisie…)
  let edited = false;
  for (let i = 0; i < 10; i++) {
    const r = await applyCore311(intern(target, imgs), i ? '' : why, () => SY.rev === rev);
    if (r !== 'edited') return {ok: r, edited, rev};
    edited = true; const now = await snapshot(); rev = now.rev; now.imgs.forEach((v, k) => { if (!imgs.get(k)) imgs.set(k, v); });
    target = mergeCore311(base, now.core, target).core; base = now.core;
  }
  throw new Error(T28('Des modifications sont en cours : la synchronisation reprendra ensuite'));
}
const SHA359 = new Map(); // empreintes déjà calculées pendant cette synchronisation (vidé à la fin)
async function imgSha359(s) { let h = SHA359.get(s); if (!h) { h = await sha1(s); SHA359.set(s, h); } return h; }
/* Instantané de ce qui est ENREGISTRÉ (les 4 listes lues en une seule fois, dans une même transaction) et du numéro
   de modification qui lui correspond : une modification est soit dans l'instantané, soit comptée après « rev ». */
async function snapshot() {
  let rev, raw, seriesMeta;
  for (let i = 0; i < 20; i++) {
    await settle359(); rev = SY.rev; seriesMeta = JSON.parse(JSON.stringify(SMETA)); raw = {};
    await DB.tx([...IMG_STORES], 'readonly', t => { IMG_STORES.forEach(st => { t.objectStore(st).getAll().onsuccess = e => { raw[st] = e.target.result; }; }); });
    if (SY.rev === rev) break; raw = null;
  }
  if (!raw) throw new Error(T28('Des modifications sont en cours : la synchronisation reprendra ensuite'));
  // V3.60 : les fiches enregistrées contiennent déjà les références (même empreinte) : aucune image n'est lue ici.
  // imgs : empreinte -> '' (rangée sur l'appareil, lue seulement s'il faut l'envoyer) ou data URL
  const L = raw, imgs = new Map((await DB.run('imgs', 'readonly', s => s.getAllKeys())).map(h => [h, '']));
  L.cases.sort((a, b) => a.createdAt - b.createdAt);
  const core = {app: 'SCANLY', version: VERSION, date: new Date().toISOString(), device: SY.device,
    books: await extern(L.books, imgs), cases: await extern(L.cases, imgs), imports: await extern(L.imports, imgs), trash: await extern(L.trash, imgs),
    seriesMeta, settings: {theme: localStorage.getItem('scanly_theme') || '', ghost: localStorage.getItem('scanly_ghost'), photo: localStorage.getItem('scanly_photo'), types: [...TYPES], genres323: [...GENRES], readers27: localStorage.getItem('scanly_readers27'), goal27: localStorage.getItem('scanly_goal27'), contacts85: localStorage.getItem('scanly_contacts85'), prof339: localStorage.getItem('scanly_prof339'), rech461: partage461()}};
  return {core, imgs, rev};
}
async function headInfo() { // dernier envoi présent sur GitHub
  if (!SY.branch || SY.private === false) { const rp = await gh(''); SY.branch = rp.default_branch || 'main'; SY.private = rp.private; }
  let ref; try { ref = await gh('/git/ref/heads/' + SY.branch); } catch (e) { if (e.status === 409 || e.status === 404) return {empty: true}; throw e; }
  SY.seen = Date.now(); SY.vu461 = ref.object.sha; // V4.17 : dernière vérification (retour dans l'application)
  const c = await gh('/git/commits/' + ref.object.sha), m = /SCANLY · (.+?) · (\S+)/.exec(c.message || '');
  return {sha: ref.object.sha, tree: c.tree.sha, device: m ? m[1] : '?', date: m ? m[2] : c.committer?.date, hasData: !!m};
}
function syncPill(state) {
  const b = $('#hSync'); if (!b) return; if (!syncOn()) { b.style.display = 'none'; return; } b.style.display = '';
  const st = state || (SY.busy ? 'busy' : SY.err ? 'err' : SY.dirty ? 'dirty' : 'ok');
  b.dataset.st = st; b.title = {busy: 'Synchronisation en cours…', err: 'Synchronisation : ' + SY.err + ' (clic pour réessayer)', dirty: 'Modifications à envoyer (clic pour synchroniser)', ok: 'Bibliothèque synchronisée' + (SY.last ? ' – ' + new Date(SY.last.date).toLocaleString('fr-FR') : '')}[st];
  b.innerHTML = st === 'busy' ? '<span class="spin"></span>' : `<span data-i="cloud">${I('cloud')}</span>`;
}
function syncMsg(t) { const m = $('#syMsg'); if (m) m.innerHTML = t; }
async function syncPush(force = false) {
  if (!syncOn() || SY.busy) return; SY.busy = true; SY.err = ''; syncPill(); syncMsg('<span class="spin"></span> Envoi…');
  try {
    let h = await headInfo();
    if (SY.private === false) throw new Error(T28('Envoi arrêté : ce dépôt GitHub est public, tout le monde pourrait lire votre bibliothèque. Rendez-le privé (sur GitHub : Settings › General › Change visibility).')); // V4.61
    if (h.empty) { await gh(`/contents/${DIR}/LISEZMOI.md`, 'PUT', {message: 'SCANLY : création du stockage', content: b64utf8('Stockage des données SCANLY (ne pas modifier à la main).\n')}); h = await headInfo(); }
    if (!force && h.hasData && SY.last && h.sha !== SY.last.sha) { SY.busy = false; syncPill(); return syncConflict(h); }
    if (!force && h.hasData && !SY.last && (tous491('books').length || tous491('cases').length)) { SY.busy = false; syncPill(); return syncConflict(h); }
    const {core, imgs, rev} = await snapshot(), tree = await gh(`/git/trees/${h.tree}?recursive=1`), have = new Set(tree.tree.map(t => t.path));
    const refs = collectRefs(core, new Set()), C = await pourEnvoi462(have); if (C) await C.prevoir(refs); // V4.62 : C = coffre du code familial, null = en clair ; copie chiffrée sans le bon code : erreur, rien n'est écrit
    const todo = [...refs].filter(k => imgs.has(k) && !have.has(chemin462(k, C))), entries = [];
    const env = await envoi439(h.tree, todo, imgs, C); // V4.39 : par paquets, en reprenant là où l'envoi précédent s'est arrêté (js/145_v439.js)
    const texte = C ? await C.sceller(C.core, JSON.stringify(core)) : JSON.stringify(core), cb = await tenace439(() => gh('/git/blobs', 'POST', {content: texte, encoding: 'utf-8'})); entries.push({path: C ? C.core : DIR + '/core.json', mode: '100644', type: 'blob', sha: cb.sha});
    if (typeof menage419 === 'function') entries.push(...menage419(tree, core, force, C)); // V4.19 : photos inutiles depuis 30 jours (js/133_v419.js)
    if (C) { const la = new Set(have), ill = new Set(env.illisibles); todo.forEach(k => { if (!ill.has(k)) la.add(C.chemin(k)); }); const vus = new Set(entries.map(x => x.path)), R = clairs462(tree, core, C, refs, la).filter(x => !vus.has(x.path)).map(retrait419);
      while (R.length > 300) { const p = R.splice(0, 300); env.tree = (await tenace439(() => gh('/git/trees', 'POST', {base_tree: env.tree, tree: p}))).sha; } entries.push(...R); }
    while (entries.length > ENV439.LOT) { const p = entries.splice(0, ENV439.LOT); env.tree = (await tenace439(() => gh('/git/trees', 'POST', {base_tree: env.tree, tree: p}))).sha; }   // V4.87
    const nt = await tenace439(() => gh('/git/trees', 'POST', {base_tree: env.tree, tree: entries}));
    const date = new Date().toISOString(), cm = await tenace439(() => gh('/git/commits', 'POST', {message: C ? `SCANLY · LibraID · ${date} · chiffré` : `SCANLY · ${SY.device} · ${date} · ${books.filter(b => !b.wish).length} livres`, tree: nt.sha, parents: [h.sha]}));
    await tenace439(() => gh('/git/refs/heads/' + SY.branch, 'PATCH', {sha: cm.sha, force: false}));
    if (typeof menageFait419 === 'function') menageFait419(); lie462(C);
    SY.last = {sha: cm.sha, date, device: SY.device}; SY.vu461 = cm.sha; done359(rev); // V3.59 : une modification faite après l'instantané reste à envoyer
    syncMsg(`Envoyé : ${books.filter(b => !b.wish).length} livres, ${todo.length - env.illisibles.length} nouvelle(s) image(s)`); toast('☁︎ Bibliothèque envoyée', 2500); envoiFini439(core, env.illisibles);
  } catch (e) { fail417(e); reprise439(e); }
  SHA359.clear(); avance487(''); SY.busy = false; syncPill(); renderSyncInfo();
}
async function syncPull(h) {
  if (!syncOn() || SY.busy || (LOST417.q.size && !await ready417()) || SY.busy) return; SY.busy = true; SY.err = ''; syncPill(); syncMsg('<span class="spin"></span> Récupération…');
  try {
    const {core: before, imgs: local, rev} = await snapshot(); // V3.59 : état de départ ; toutes ses images (couvertures comprises) sont réutilisées
    h = h || await headInfo(); if (!h.hasData) throw new Error(VENTE379 ? T28('La bibliothèque familiale est encore vide en ligne.') : 'aucune bibliothèque sur GitHub pour l\'instant : fais d\'abord « Envoyer » depuis l\'appareil principal');
    const tree = await gh(`/git/trees/${h.tree}?recursive=1`), map = new Map(tree.tree.map(t => [t.path, t.sha]));
    const core = await lireCore462(map); if (!core) throw new Error(T28('version en ligne illisible')); h.device = core.device || h.device;
    const need = new Set(); JSON.stringify(core, (k, v) => { if (typeof v === 'string' && v.startsWith(TAG)) need.add(v.slice(TAG.length)); return v; });
    const ou = await ou462(need, map), todo = [...need].filter(k => !local.has(k) && ou(k));
    await recevoir439(todo, map, local, ou);
    const res = await applyKeep359(core, local, before, rev, 'Avant récupération depuis un autre appareil');
    if (!res.ok) { SHA359.clear(); avance487(''); SY.busy = false; syncPill(); return; }
    localStorage.removeItem(ENV439.RECU);
    SY.last = {sha: h.sha, date: h.date, device: h.device};
    if (res.edited) { SY.dirty = true; pushLater359(); } else done359(res.rev);
    syncMsg(`Récupéré : ${books.filter(b => !b.wish).length} livres (envoyés depuis ${esc(h.device)})`); toast(`☁︎ Bibliothèque récupérée depuis ${h.device}`, 3500);
  } catch (e) { fail417(e); reprise439(e); }
  SHA359.clear(); avance487(''); SY.busy = false; syncPill(); renderSyncInfo();
}
/* V3.11 : écrit une bibliothèque complète (déjà « internée ») sur cet appareil, après un point de restauration */
/* V3.59 : guard() = « rien n'a été modifié ici entre-temps », vérifié juste avant l'écriture ; sinon rien n'est écrit et on renvoie
   'edited'. Une modification faite pendant l'écriture passe après elle (file d'attente d'IndexedDB) : elle est gardée. */
async function applyCore311(d, why, guard) {
  if (why && !await safetyPoint18(why)) return false;
  if (await DB.replaceAll(d, guard) === false) return 'edited'; // V2.26 : une seule transaction, jamais de bibliothèque à moitié écrite
  if (d.seriesMeta) { SMETA = d.seriesMeta; localStorage.setItem('scanly_series', JSON.stringify(SMETA)); }
  if (d.settings?.theme && THEMES[d.settings.theme]) { theme = d.settings.theme; localStorage.setItem('scanly_theme', theme); }
  if (Array.isArray(d.settings?.types)) applyTypesSetting20(d.settings.types); if (Array.isArray(d.settings?.genres323)) applyGenresSetting323(d.settings.genres323);
  for (const k of ['readers27', 'goal27', 'contacts85', 'prof339']) if (typeof d.settings?.[k] === 'string') localStorage.setItem('scanly_' + k, d.settings[k]); // V2.27 : lecteurs et objectifs
  recevoir461(d.settings?.rech461); // V4.61 : recherches déjà faites par un autre appareil
  UNDO.stack = []; UNDO.redo = []; persistUndo(); SEL.clear();
  for (let i = 0, r; i < 5; i++) { r = SY.rev; await load(); if (SY.rev === r && !SY.writes.size) break; await settle359(); } // modifié pendant la relecture : on relit
  rt = activeTheme(); applyTheme(); renderAll(); renderRoom(true);
  return true;
}
/* =====================================================================
   V3.11 – SYNCHRONISATION SANS PERTE : fusion livre par livre, champ par champ.
   Avant : quand deux appareils avaient modifié la bibliothèque, il fallait choisir l'une des deux versions
   (l'autre était écrasée). Maintenant les deux sont fusionnées automatiquement, à partir de la dernière
   version commune (le dernier envoi connu de cet appareil, relu dans l'historique GitHub) :
   - un livre (meuble, import, corbeille) modifié d'un seul côté prend cette modification ;
   - modifié des deux côtés : fusion champ par champ ; si le MÊME champ a changé des deux côtés,
     la valeur de cet appareil est gardée (compté dans « conflits ») ;
   - ajouté d'un côté : gardé ; supprimé d'un côté et pas modifié de l'autre : supprimé ;
     supprimé d'un côté mais modifié de l'autre : gardé (on ne perd pas une modification).
   Point de restauration avant d'écrire, puis la fusion est envoyée. L'historique GitHub garde tout.
   ===================================================================== */
const MG311 = {
  key: v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, kk) => (o[kk] = x[kk], o), {}) : x),
  isObj: v => v && typeof v === 'object' && !Array.isArray(v)
};
function merge3v311(b, l, r, st, key) { // key : nom du champ (V4.17 : listes fusionnées élément par élément)
  const K = MG311.key, kl = K(l), kr = K(r); if (kl === kr) return l;
  const kb = K(b); if (kl === kb) return r; if (kr === kb) return l;
  if (key === 'readers27' && Array.isArray(l) && Array.isArray(r)) return readers417(b, l, r, st);
  if (LISTES417.has(key) && [l, r].every(a => a == null || Array.isArray(a))) return list417(b, l, r, key);
  if (key === 'perso419') return perso3v419(b, l, r, st); // V4.19
  if (MG311.isObj(l) && MG311.isObj(r)) { const o = {}, bb = MG311.isObj(b) ? b : {};
    for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) { const v = k === 'updatedAt' ? Math.max(+l[k] || 0, +r[k] || 0) || undefined : merge3v311(bb[k], l[k], r[k], st, k); if (v !== undefined) o[k] = v; } // date de modification : la plus récente, jamais un conflit
    if (key === undefined) couv502(b, l, r, o); return o; }
  if (key === 'notes' && typeof l === 'string' && typeof r === 'string' && l && r) return l.includes(r) ? l : r.includes(l) ? r : l + '\n' + r; // V4.61 : deux personnes ont écrit un commentaire sur le même livre : les deux sont gardés
  st.conflicts++; return l;
}
function mergeList311(B, L, R, st, name) {
  const by = a => new Map((a || []).filter(x => x && x.id != null).map(x => [x.id, x])), mb = by(B), ml = by(L), mr = by(R), out = [];
  const ids = [...ml.keys(), ...[...mr.keys()].filter(id => !ml.has(id))];
  for (const id of ids) {
    const b = mb.get(id), l = ml.get(id), r = mr.get(id), K = MG311.key;
    if (l && r) { const kl = K(l), kr = K(r); if (kl !== kr) { if (b && kl === K(b)) st.fromRemote++; else if (!(b && kr === K(b))) st.both++; } out.push(merge3v311(b, l, r, st)); }
    else if (l) { if (b && K(l) === K(b)) st.delRemote++; else { out.push(l); if (!b) st.addLocal++; } }
    else if (r) { if (b && K(r) === K(b)) st.delLocal++; else { out.push(r); if (!b) { st.addRemote++; if (name === 'books') st.newBooks++; } else st.fromRemote++; } }
  }
  return out;
}
/* V4.17 : listes et réglages fusionnés élément par élément. Avant, une étiquette, une citation, une relecture, un contact ou un
   lecteur ajouté sur chacun des deux appareils : la liste ENTIÈRE de l'un remplaçait celle de l'autre, sans message.
   LISTES417 : champs-listes reconnus par leur nom, à n'importe quelle profondeur d'une fiche. Ne pas y mettre une liste dont
   l'ordre ou la longueur compte (coordonnées d'un cadre…). Un élément ajouté d'un côté est gardé ; retiré d'un côté, il est retiré. */
const LISTES417 = new Set(['tags', 'quotes338', 'reads338', 'dupOK72', 'reco85', 'types', 'genres323']);
function list417(B, L, R, key) {
  const by = a => { const n = {}, m = new Map(); (a || []).forEach(x => { const k = MG311.key(x); n[k] = (n[k] || 0) + 1; m.set(k + '#' + n[k], x); }); return m; }; // deux éléments identiques restent deux
  const b = by(Array.isArray(B) ? B : []), l = by(L), r = by(R), out = [];
  l.forEach((x, k) => { if (r.has(k) || !b.has(k)) out.push(x); }); r.forEach((x, k) => { if (!l.has(k) && !b.has(k)) out.push(x); });
  if (key === 'reads338') out.sort((x, y) => String(x.e || '').localeCompare(String(y.e || '')));
  return out.length ? out : undefined;
}
/* lecteurs : le premier est le principal (ses lectures sont les champs du livre), il ne doit jamais changer par accident */
function readers417(B, L, R, st) {
  const b = Array.isArray(B) ? B : null, def = a => a.length === 1 && a[0] === 'Moi'; if (!b && def(L)) return R; if (!b && def(R)) return L;
  const ren = b && L[0] !== b[0] && R[0] !== b[0] && L[0] !== R[0], had = b || [], out = [b && L[0] === b[0] ? R[0] : L[0]], add = x => { if (!out.includes(x)) out.push(x); };
  if (ren) st.conflicts++; // principal renommé des deux côtés : nom de cet appareil gardé
  L.forEach(x => { if (R.includes(x) || !had.includes(x)) add(x); }); R.forEach((x, i) => { if (!L.includes(x) && !had.includes(x) && !(ren && !i)) add(x); });
  return out;
}
/* V4.19 : note, citations et relectures des autres lecteurs (js/98_v339.js), champ par champ, même si un côté a tout retiré */
function perso3v419(B, L, R, st) {
  const o = {}, at = (a, P) => (a || {})[P] || {};
  for (const P of new Set([...Object.keys(L || {}), ...Object.keys(R || {})])) { const x = {};
    for (const k of new Set([...Object.keys(at(L, P)), ...Object.keys(at(R, P))])) { const v = merge3v311(at(B, P)[k], at(L, P)[k], at(R, P)[k], st, k); if (v !== undefined) x[k] = v; }
    if (Object.keys(x).length) o[P] = x; }
  return Object.keys(o).length ? o : undefined;
}
const JSON417 = ['readers27', 'goal27', 'contacts85', 'prof339']; // réglages rangés en texte JSON
function settings417(B, L, R, st) {
  const open = s => { const o = {...(s || {})}; delete o.rech461; for (const k of Object.keys(o)) if (o[k] == null) delete o[k]; // jamais réglé ici : ne doit pas effacer l'autre
    JSON417.forEach(k => { if (typeof o[k] === 'string') try { o[k] = JSON.parse(o[k]); } catch (e) { delete o[k]; } }); return o; };
  const m = merge3v311(open(B), open(L), open(R), st) || {}; JSON417.forEach(k => { if (m[k] != null) m[k] = JSON.stringify(m[k]); });
  const u = union461(L && L.rech461, R && R.rech461); if (u) m.rech461 = u; return m; // V4.61 : réunies, jamais un conflit
}
function mergeCore311(B, L, R) {
  const st = {conflicts: 0, fromRemote: 0, both: 0, addLocal: 0, addRemote: 0, delLocal: 0, delRemote: 0, newBooks: 0}; B = B || {};
  const M = {...L};
  for (const k of ['books', 'cases', 'imports', 'trash']) M[k] = mergeList311(B[k], L[k], R[k], st, k);
  M.seriesMeta = merge3v311(B.seriesMeta, L.seriesMeta, R.seriesMeta, st);
  M.settings = settings417(B.settings, L.settings, R.settings, st);
  M.books.forEach(accorde478);
  return {core: M, st};
}
async function readCore311(sha) { // core.json d'un envoi (commit) donné
  const c = await gh('/git/commits/' + sha), tree = await gh(`/git/trees/${c.tree.sha}?recursive=1`), map = new Map(tree.tree.map(t => [t.path, t.sha]));
  return {core: await lireCore462(map), map};
}
async function syncMerge(h) {
  if (!syncOn() || SY.busy || (LOST417.q.size && !await ready417()) || SY.busy) return; SY.busy = true; SY.err = ''; syncPill(); syncMsg('<span class="spin"></span> Fusion des deux versions…');
  let ok = false, repris = false, code = false;
  try {
    h = h || await headInfo();
    const remote = await readCore311(h.sha); if (!remote.core) throw new Error('version distante illisible'); h.device = remote.core.device || h.device;
    let base = null; if (SY.last && SY.last.sha) try { base = (await readCore311(SY.last.sha)).core; } catch (e) { base = null; }
    const {core: local, imgs, rev} = await snapshot();
    const {core: merged, st} = mergeCore311(base, local, remote.core);
    const need = new Set(); JSON.stringify(merged, (k, v) => { if (typeof v === 'string' && v.startsWith(TAG)) need.add(v.slice(TAG.length)); return v; });
    const ou = await ou462(need, remote.map), todo = [...need].filter(k => !imgs.has(k) && ou(k));
    await recevoir439(todo, remote.map, imgs, ou);
    if (!(await applyKeep359(merged, imgs, local, rev, 'Avant fusion avec ' + h.device)).ok) { SHA359.clear(); avance487(''); SY.busy = false; syncPill(); return; }
    localStorage.removeItem(ENV439.RECU);
    SY.last = {sha: h.sha, date: h.date, device: h.device}; SY.merge311 = {date: new Date().toISOString(), device: h.device, ...st};
    try { localStorage.setItem('scanly_merge311', JSON.stringify(SY.merge311)); } catch (e) {}
    ok = true;
    const parts = [];
    if (st.newBooks) parts.push(T28(`${st.newBooks} livre(s) ajouté(s) depuis ${h.device}`));
    if (st.fromRemote) parts.push(T28(`${st.fromRemote} modification(s) reçue(s)`));
    if (st.delLocal + st.delRemote) parts.push(T28(`${st.delLocal + st.delRemote} suppression(s)`));
    if (st.conflicts) parts.push(T28(`${st.conflicts} champ(s) changé(s) des deux côtés : valeur de cet appareil gardée`));
    toast('☁︎ ' + T28('Versions fusionnées') + (parts.length ? ' : ' + parts.join(' · ') : ''), 6000);
  } catch (e) { code = !!e.code462; fail417(e); repris = reprise439(e); }
  SHA359.clear(); avance487(''); SY.busy = false; syncPill(); renderSyncInfo();
  if (ok) { SY.dirty = true; await syncPush(); } // la fusion part tout de suite ; si un autre appareil a encore envoyé entre-temps, on fusionne de nouveau (V3.59)
  else if (h && h.sha && !RS417.auto && !repris && !code) syncConflictChoice(h); // en cas d'échec, l'ancien choix manuel reste possible
}
function syncConflict(h) { return syncMerge(h); }
function syncConflictChoice(h) {
  openModal(`<div class="dhead"><h3>Deux versions de la bibliothèque</h3><button class="x" data-close>×</button></div><div class="mbody">
    <p>Une version plus récente a été envoyée depuis <b>${esc(h.device)}</b> le <b>${new Date(h.date).toLocaleString('fr-FR')}</b>, et cet appareil (${esc(SY.device)}) a aussi des modifications.</p>
    <p class="hint">${VENTE379 ? esc(T28('Avant de remplacer quoi que ce soit ici, LibraID garde un point de sécurité.')) : 'Les deux versions restent dans l\'historique GitHub : rien n\'est définitivement perdu.'}</p>
    <div class="btns"><button class="btn g" id="scPull">Récupérer la version de ${esc(h.device)}</button><button class="btn s" id="scPush">Garder celle de cet appareil et l'envoyer</button><button class="btn s" data-close>Plus tard</button></div></div>`, 'sm');
  $('#scPull').onclick = () => { closeModal(); syncPull(h); }; $('#scPush').onclick = () => { closeModal(); syncPush(true); };
}
async function syncNow() { // bouton ☁ : récupère si une version plus récente existe, sinon envoie
  if (!syncOn()) return openSettings(); if (SY.busy) return;
  try { const h = await headInfo(); const remoteNew = h.hasData && (!SY.last || h.sha !== SY.last.sha);
    if (remoteNew && (SY.dirty || (!SY.last && tous491('books').length))) return syncConflict(h);
    if (remoteNew) return syncPull(h); return syncPush(); }
  catch (e) { SY.err = e.message; syncPill(); toast('Synchronisation : ' + e.message, 6000); }
}
async function syncBoot() {
  syncPill(); if (!syncOn() || !SY.auto) return;
  try { const h = await headInfo(); if (!h.hasData) return SY.dirty || tous491('books').length ? syncPush() : null;
    if (SY.last && h.sha === SY.last.sha) { if (SY.dirty) syncPush(); return; }
    if (!SY.dirty && (SY.last || !tous491('books').length)) return syncPull(h);
    syncConflict(h);
  } catch (e) { SY.err = e.message; syncPill(); }
}
/* toute modification enregistrée -> envoi automatique 20 s plus tard */
['put', 'putMany', 'del', 'delMany', 'clear'].forEach(m => { const f = DB[m].bind(DB); DB[m] = async (...a) => {
  if (SY.mute || !['books', 'cases', 'imports', 'trash'].includes(a[0])) return f(...a);
  SY.rev++; const w = f(...a); SY.writes.add(w); // V3.59 : comptée dès le début de l'écriture
  let r; try { r = await w; } finally { SY.writes.delete(w); }
  SY.dirty = true; pushLater359(); return r; }; });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && SY.dirty && syncOn() && SY.auto && !SY.busy) { clearTimeout(SY.timer); syncPush(); } });
function renderSyncInfo() { const el = $('#syInfo'); if (!el) return; const L = SY.last;
  el.innerHTML = !syncOn() ? (VENTE379 ? '' : 'Non configurée.') : `${SY.private === false ? '<b style="color:var(--ko)">⚠︎ Ce dépôt est PUBLIC : rendez-le privé (Settings › General › Change visibility).</b><br>' : ''}Cet appareil : <b>${esc(SY.device)}</b> · ${L ? `dernière synchro le ${new Date(L.date).toLocaleString('fr-FR')} (${esc(L.device)})` : 'jamais synchronisé'}${SY.dirty ? ' · <b>modifications à envoyer</b>' : ''}${merge311Info()}${tokenWarn26()}${typeof info362 === 'function' ? info362() : ''}${info439()}`; }
/* V3.11 : dernière fusion automatique */
function merge311Info() { let m = SY.merge311; if (!m) try { m = JSON.parse(localStorage.getItem('scanly_merge311') || 'null'); } catch (e) { m = null; } if (!m) return '';
  return `<br>${T28('Dernière fusion automatique')} : ${new Date(m.date).toLocaleString('fr-FR')} (${esc(m.device)}) · ${m.conflicts ? `<b>${m.conflicts}</b> ${T28('champ(s) changé(s) des deux côtés, valeur de cet appareil gardée')}` : T28('aucun conflit')}`; }
/* V2.26 : un jeton « classique » (ghp_…) donne accès à TOUS les dépôts du compte : on le signale */
const tokenWarn26 = () => /^gh[ops]_/.test(SY.token) ? '<br><b style="color:var(--ko)">⚠︎ Jeton « classique » : il donne accès à tous vos dépôts. Remplacez-le par un jeton « Fine-grained » limité au dépôt de données.</b>' : '';
function bindSyncSettings() {
  if (!$('#syOwner')) return; renderSyncInfo(); const pane = () => { if (typeof pane346 === 'function') pane346(); if (typeof pane419 === 'function') pane419(); pane462(); }; pane(); // V3.46 : QR code
  const save = () => { if (!VENTE379) { localStorage.setItem('scanly_gh_owner', $('#syOwner').value.trim()); localStorage.setItem('scanly_gh_repo', $('#syRepo').value.trim() || 'scanly-data'); }
    if (!VENTE379 && $('#syToken').value.trim()) localStorage.setItem('scanly_gh_token', $('#syToken').value.trim()); localStorage.setItem('scanly_device', $('#syDev').value.trim() || SY.device);
    localStorage.setItem('scanly_sync_auto', $('#syAuto').checked ? '1' : '0'); SY.branch = null; syncPill(); renderSyncInfo(); pane(); };
  ['#syOwner', '#syRepo', '#syToken', '#syDev', '#syAuto'].forEach(s => $(s).onchange = save); if (VENTE379) return;
  $('#syTest').onclick = async () => { save(); syncMsg('<span class="spin"></span> Test…'); try { const h = await headInfo();
      syncMsg(`✔ Connexion réussie au dépôt ${SY.private ? 'privé' : '<b style="color:var(--ko)">PUBLIC</b>'} « ${esc(SY.repo)} ». ${h.hasData ? `Une bibliothèque y est déjà stockée (envoyée depuis ${esc(h.device)} le ${new Date(h.date).toLocaleString('fr-FR')}).` : 'Aucune bibliothèque stockée pour l\'instant.'}${tokenWarn26()}`); renderSyncInfo(); }
    catch (e) { syncMsg('⚠︎ ' + esc(e.message)); } };
  $('#syPush').onclick = () => { save(); syncPush(true); }; $('#syPull').onclick = async () => { save(); if (books.length && !await ask312('Remplacer la bibliothèque de cet appareil par celle stockée sur GitHub ?')) return; syncPull(); };
  $('#syOff').onclick = () => { if (!confirm('Déconnecter cet appareil de la synchronisation ? (les données restent sur l\'appareil et sur GitHub)')) return;
    ['scanly_gh_token', 'scanly_sync_last'].forEach(k => localStorage.removeItem(k)); $('#syToken').value = ''; syncPill(); renderSyncInfo(); syncMsg('Synchronisation désactivée sur cet appareil.'); pane(); };
}
window.syncBoot = syncBoot; window.bindSyncSettings = bindSyncSettings;

