/* =====================================================================
   LibraID V4.39 – SYNCHRONISATION DES IMAGES PAR PAQUETS
   Avant : une demande à GitHub par image, 4 à la fois. GitHub accepte environ 80 créations par minute et 500 par heure :
   après un gros lot (« Redresser toutes les tranches photo »), il refusait la suite, la synchronisation échouait
   (« certaines images n'ont pas pu être envoyées ») et l'essai suivant repartait de zéro.
   Maintenant (appelé par js/07_synchro.js) :
   - envoi439 : 25 images ou 2 Mo par demande ; l'avancement est retenu (scanly_envoi439), un envoi coupé reprend où il en était ;
   - tenace439 : réessaie après une coupure ou une pause demandée par GitHub ; reprise439 : relance plus tard si cela n'a pas suffi ;
   - V4.87 : la reprise se fait par lots de 500 (au-delà de 1 000 images déjà envoyées, le serveur la refusait et tout repartait de zéro) ; paquets plus
     petits si la connexion est lente ; l'écran reste allumé ; une invitation (js/174_v484.js) passe avant les images ;
     en réception, chaque image est rangée tout de suite : une coupure ne fait rien redemander, et la mémoire du téléphone ne se remplit pas ;
   - une image illisible sur l'appareil ne bloque plus tout le reste : elle est signalée, avec le nom du livre ;
   - recevoir439 : si des images manquent à la réception, rien n'est écrit, et celles déjà reçues ne sont pas redemandées.
   ===================================================================== */
'use strict';
const ENV439 = {KEY: 'scanly_envoi439', NB: 25, POIDS: 2e6, ATTENTES: [2000, 5000, 10000], PAUSE_MAX: 120000, RELANCES: [60000, 120000, 300000, 600000], relance: 0, t: 0, recu: new Map(), illisibles: [], poids: 2e6, fait: 0, total: 0, sens: '', LOT: 500, RECU: 'scanly_recu487',
  get repo() { return SY.owner + '/' + SY.repo; },
  get arbre() { try { const o = JSON.parse(localStorage.getItem(this.KEY) || 'null'); return o && o.r === this.repo ? o.t : null; } catch (e) { return null; } },
  set arbre(t) { try { if (t) localStorage.setItem(this.KEY, JSON.stringify({r: this.repo, t})); else localStorage.removeItem(this.KEY); } catch (e) {} }};
/* V4.87 : l'écran reste allumé pendant un gros envoi (un iPhone en veille le coupe) */
const VEILLE487 = {v: null, async on() { try { if (!this.v && !document.hidden && navigator.wakeLock) { const v = this.v = await navigator.wakeLock.request('screen'); v.addEventListener('release', () => { if (this.v === v) this.v = null; }); } } catch (e) {} }, off() { try { this.v && this.v.release(); } catch (e) {} this.v = null; }};
const avance487 = (sens, fait, total) => { ENV439.sens = sens; ENV439.fait = fait; ENV439.total = total; if (sens && total > 40) VEILLE487.on(); else if (!sens) VEILLE487.off(); };
const attendre439 = ms => new Promise(r => setTimeout(r, ms));
/* pause demandée par GitHub, en ms (0 : ce refus n'est pas une pause) */
function pause439(r, m) {
  if (r.status !== 403 && r.status !== 429) return 0;
  const apres = +r.headers.get('retry-after') || 0, fin = r.headers.get('x-ratelimit-remaining') === '0' ? +r.headers.get('x-ratelimit-reset') || 0 : 0;
  if (apres) return apres * 1000 + 1000; if (fin) return Math.max(1000, fin * 1000 - Date.now() + 1000);
  return r.status === 429 || /rate limit|abuse/i.test(m) ? 60000 : 0;
}
const passager439 = e => !!(e && (e.reseau || e.pause || e.status >= 500));
async function tenace439(fn) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (!passager439(e) || i >= ENV439.ATTENTES.length || e.pause > ENV439.PAUSE_MAX || (e.reseau && navigator.onLine === false)) throw e;
      if (e.pause) syncMsg('<span class="spin"></span> ' + esc(T28(VENTE379 ? 'Beaucoup d’images à la fois : la synchronisation reprendra toute seule' : 'GitHub demande une pause : l’envoi reprendra tout seul')) + ` (${Math.ceil(e.pause / 1000)} s)`);
      await attendre439(e.pause || ENV439.ATTENTES[i]);
    }
  }
}
/* échec passager : nouvel essai plus tard, sans message à l'écran (check417) ; renvoie true si une relance est prévue */
function reprise439(e) {
  if (!SY.auto || !syncOn() || e.later417) return false;
  const depasse = e.status === 422 && /fast.?forward/i.test(e.msg || ''); // un autre appareil a envoyé pendant ce temps : la relance fusionnera
  if (!(passager439(e) || depasse) || ENV439.relance >= ENV439.RELANCES.length) return false;
  clearTimeout(ENV439.t); ENV439.t = setTimeout(() => check417(), Math.max(depasse ? 3000 : ENV439.RELANCES[ENV439.relance], e.pause || 0)); ENV439.relance++;
  return true;
}
/* image à envoyer, en data URL ; relue dans le stockage si le Blob gardé en mémoire ne répond plus (iPhone) ; null = illisible */
async function lire439(k, imgs) {
  const ok = d => (typeof d === 'string' && d.startsWith('data:') ? d : null), d = ok(imgs.get(k)); if (d) return d;
  try { const x = ok(await imgData360(TAG + k)); if (x) return x; } catch (e) { console.warn('LibraID V4.39', e); }
  for (let i = 0; i < 2; i++) {
    try { const rec = await DB.run('imgs', 'readonly', s => s.get(k)); if (!rec) return null; const x = ok(await blobToDataURL(rec)); if (x) return x; } catch (e) { console.warn('LibraID V4.39', e); }
    if (!i) await attendre439(300);
  }
  return null;
}
/* envoie les images « todo » et renvoie {tree : arbre GitHub qui les contient, illisibles} */
async function envoi439(base, todo, imgs, C) { // C : coffre du code familial (V4.62), ou null
  const illisibles = [], total = todo.length; let tree = base, n = 0; if (!total) return {tree, illisibles};
  ENV439.poids = ENV439.POIDS; avance487('envoi', 0, total);
  const poster = async entrees => { while (INV484.occupe) await attendre439(200); tree = (await tenace439(() => gh('/git/trees', 'POST', {base_tree: tree, tree: entrees}))).sha; };
  const avance = nb => { n += nb; ENV439.arbre = tree; ENV439.relance = 0; avance487('envoi', n, total); syncMsg(`<span class="spin"></span> Envoi des images ${n}/${total}…`); };
  const vieux = ENV439.arbre;
  if (vieux) try { // déjà envoyées lors d'un essai interrompu
    const deja = new Map((await tenace439(() => gh(`/git/trees/${vieux}?recursive=1`))).tree.map(x => [x.path, x.sha])), L = todo.filter(k => deja.has(chemin462(k, C)));
    if (L.length) { for (let i = 0; i < L.length; i += ENV439.LOT) { await poster(L.slice(i, i + ENV439.LOT).map(k => ({path: chemin462(k, C), mode: '100644', type: 'blob', sha: deja.get(chemin462(k, C))}))); }
      const S = new Set(L); todo = todo.filter(k => !S.has(k)); avance(L.length); }
  } catch (e) { if (passager439(e)) throw e; ENV439.arbre = null; } // GitHub a oublié cet essai : on renvoie tout
  const paquet = async P => {
    const t0 = Date.now();
    try { await poster(P.map(([k, d]) => ({path: chemin462(k, C), mode: '100644', type: 'blob', content: d}))); }
    catch (e) {
      if (!(e.status === 413 || e.status === 422 || e.status >= 500)) throw e;
      if (P.length > 1) { const m = P.length >> 1; await paquet(P.slice(0, m)); return paquet(P.slice(m)); } // paquet trop lourd : en deux
      const bl = await tenace439(() => gh('/git/blobs', 'POST', {content: P[0][1], encoding: 'utf-8'}));
      await poster([{path: chemin462(P[0][0], C), mode: '100644', type: 'blob', sha: bl.sha}]);
    }
    const s = (Date.now() - t0) / 1000; ENV439.poids = s > 8 ? Math.max(3e5, ENV439.poids / 2) : s < 3 ? Math.min(ENV439.POIDS, ENV439.poids * 1.5) : ENV439.poids;   // connexion lente : paquets plus petits, une coupure en perd moins
    avance(P.length);
  };
  let P = [], poids = 0;
  for (const k of todo) {
    let d = await lire439(k, imgs); if (!d) { illisibles.push(k); continue; } if (C) d = await C.sceller(C.chemin(k), d);
    if (P.length && (P.length >= ENV439.NB || poids + d.length > ENV439.poids)) { await paquet(P); P = []; poids = 0; }
    P.push([k, d]); poids += d.length;
  }
  if (P.length) await paquet(P);
  return {tree, illisibles};
}
/* envoi réussi : avancement oublié, images illisibles signalées une seule fois */
function envoiFini439(core, illisibles) {
  ENV439.arbre = null; ENV439.relance = 0; clearTimeout(ENV439.t);
  const S = new Set(illisibles), noms = !S.size ? [] : [...core.books, ...core.imports].filter(o => [...collectRefs(o, new Set())].some(h => S.has(h))).map(o => o.title || T28('photo d’étagère'));
  const avant = ENV439.illisibles.join('|'); ENV439.illisibles = [...new Set(noms)];
  if (noms.length && ENV439.illisibles.join('|') !== avant) toast('⚠︎ ' + texte439(), 8000);
}
function texte439() { const L = ENV439.illisibles; if (!L.length) return '';
  return `${T28('Image illisible sur cet appareil, à refaire')} : ${L.slice(0, 3).join(', ')}${L.length > 3 ? ` (+ ${L.length - 3})` : ''}`; }
const info439 = () => (ENV439.illisibles.length ? `<br><b style="color:var(--ko)">⚠︎ ${esc(texte439())}</b>` : '');
/* range tout de suite une image reçue ; true : la fiche n'a plus besoin que de sa référence (comme les images déjà sur l'appareil, js/07_synchro.js snapshot) */
async function ranger487(k, d) {
  if (!isDataImg(d)) return false; const m = new Map(); await externImgs(d, m); if (!m.has(k)) return false;
  await DB.tx('imgs', 'readwrite', t => { DB.writeImgs(t, m); }); return true;
}
/* reçoit les images « todo » dans « imgs » ; au moindre manque, erreur : l'appelant n'écrit rien */
async function recevoir439(todo, map, imgs, ou) { // ou(k) : chemin en ligne (V4.62)
  let n = 0, err = null; if (todo.length) { avance487('reception', 0, todo.length); try { localStorage.setItem(ENV439.RECU, String(Date.now())); } catch (e) {} }
  await pool(todo, 5, async k => { if (err) return;
    try { let d = ENV439.recu.get(k); if (d === undefined) { d = await lireImg462(ou(k), utf8b64((await tenace439(() => gh('/git/blobs/' + map.get(ou(k))))).content)); if (await ranger487(k, d)) d = ''; ENV439.recu.set(k, d); }
      imgs.set(k, d); n++; avance487('reception', n, todo.length); syncMsg(`<span class="spin"></span> Images ${n}/${todo.length}…`); } catch (e) { err = err || e; } });
  if (err) throw err;
  ENV439.recu.clear();
}

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') sujet51('save', {k439: true, v: ['4.39'], t: 'Envoyer beaucoup d’images', s: 'Synchronisation après un gros lot',
  kw: 'synchronisation nuage rouge images envoyees echec erreur reessayer github pause reprise lot tranches coupure reseau illisible',
  steps: [{x: 'Après un gros lot, par exemple « Redresser toutes les tranches photo », les images partent par paquets. Laissez l’application ouverte jusqu’à ce que le nuage redevienne normal.', sel: ['#hSync', '#hMenu']},
    {x: 'Si le réseau coupe ou si GitHub demande une pause, l’envoi reprend là où il s’était arrêté. Toucher le nuage relance tout de suite.', sel: ['#hSync', '#hMenu']},
    {x: 'Si une image est illisible sur l’appareil, le reste est envoyé quand même et le livre concerné est indiqué dans les Paramètres, sous Synchronisation.', prep: () => settings51('#syOwner'), sel: ['#syInfo', '#mbox']}]});
if (typeof visite41 === 'function') visite41(function (S) {
  if (!syncOn() || S.some(x => x && x.s439)) return S; const i = S.findIndex(x => x && x.s438);
  S.splice(i >= 0 ? i + 1 : S.length, 0, {s439: true, t: 'Envoi des images', sel: ['#hSync', '#hMenu'],
    x: 'Le nuage est rouge ? L’envoi reprend tout seul là où il s’était arrêté. Touchez le nuage pour le relancer tout de suite.'});
  return S;
});
