/* =====================================================================
   LIBRAID V4.64 – LA COPIE EN LIGNE DES FAMILLES (sans GitHub, sans compte)
   Un objet durable « Famille » par bibliothèque. L'application chiffre tout sur l'appareil (js/157_v462.js) : ce serveur ne reçoit
   que des fichiers illisibles, sous des noms tirés au sort. Il ne connaît ni le code familial, ni un nom, ni un livre.
   - Le code familial (25 caractères) donne à l'application un numéro (32 chiffres hexadécimaux) et un mot de passe (64), tirés du code par
     HMAC : impossible de remonter au code. Seule l'empreinte du mot de passe est gardée ici.
   - Mêmes demandes que l'API git de GitHub dont se sert déjà la synchronisation (arbres, envois, « tête ») : la fusion, la reprise après
     coupure et le ménage de l'application sont donc inchangés. Un envoi parti d'une version dépassée est refusé (422) : l'application fusionne.
   - Tout nom de fichier ou contenu qui n'est pas chiffré est refusé : une erreur dans l'application ne peut pas publier une bibliothèque en clair.
   - Historique : les 30 derniers envois, plus la dernière version vue par chaque appareil pendant un an (il en a besoin pour fusionner sans
     faire revenir un livre supprimé). Le reste est effacé, une fois par jour au plus, au moment d'un envoi.
   Rangement : m → état ; o:<n°> → sorte, taille, date (et l'envoi lui-même) ; d:<n°>:<i> → contenu, par morceaux ; a:<appareil> → versions vues.
   Invitation (V4.84) : i:<numéro> → le code familial, chiffré avec un secret que seul le QR code contient, gardé 10 minutes. La lire ne demande
   que son numéro (128 bits tirés au sort) : le nouvel appareil n'a encore ni code ni mot de passe.
   Réglages facultatifs dans Cloudflare : FAMILLE_MO (place par famille, 1000 par défaut), FAMILLES_MAX (nombre de familles, 200 par défaut),
   FAMILLE_OUVERTE = 1 (créer une bibliothèque sans code d'accès ; sinon il faut un code valable, à la création seulement).
   ===================================================================== */
const MORCEAU = 1500000, JOUR = 864e5, GARDES = 30, ATTENTE = 3 * JOUR, ABSENT = 365 * JOUR, APPAREILS = 50, MINUTE = 3000, INVITATION = 10 * 60000, INVITATIONS = 20;
const SHA = /^[0-9a-f]{40}$/, NOM = /^scanly-data\/(core-[0-9a-f]{8}\.enc|enc\/[0-9a-f]{40}\.txt)$/, MESSAGE = /^SCANLY · LibraID · [0-9TZ:.-]{20,30} · [^\n]{1,60}$/;
const scelle = s => typeof s === 'string' && s.length >= 40 && !/[^A-Za-z0-9+/=]/.test(s);   // pas de « ^…{40,}$ » : dépasse la pile de Cloudflare sur une grande photo
const rep = (o, status = 200, plus) => new Response(JSON.stringify(o), {status, headers: {'content-type': 'application/json', 'cache-control': 'no-store', ...(plus || {})}});
const non = (status, message, plus) => rep({message}, status, plus);
async function numero(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 40); }

export class Famille {
  constructor(state) { this.s = state.storage; this.passages = []; }
  /* lecture puis écriture sans mélange : entre deux accès au rangement, aucune autre demande ne passe. Les empreintes se calculent donc AVANT. */
  async objet(k, sorte) { const o = SHA.test(k) ? await this.s.get('o:' + k) : null; return o && o.k === sorte ? o : null; }
  async contenu(k, o) { let t = ''; for (let i = 0; i < o.p; i++) t += await this.s.get(`d:${k}:${i}`); return t; }
  async arbre(k) { const o = await this.objet(k, 't'); return o ? JSON.parse(await this.contenu(k, o)) : null; }
  /* L : [{k: sorte, t: texte}] ; renvoie les numéros, ou null s'il n'y a plus de place */
  async ecrire(L, max) {
    const ids = await Promise.all(L.map(x => numero(x.k + '\n' + x.t))), t = Date.now(), m = await this.s.get('m'), neufs = []; let plus = 0;
    for (let i = 0; i < L.length; i++) { const deja = await this.s.get('o:' + ids[i]);
      if (deja) { if (deja.t < t - JOUR) await this.s.put('o:' + ids[i], {...deja, t}); } else { neufs.push(i); plus += L[i].t.length; } }
    if (m.octets + plus > max) return null;
    for (const i of neufs) { const x = L[i], p = Math.ceil(x.t.length / MORCEAU);
      for (let j = 0; j < p; j++) await this.s.put(`d:${ids[i]}:${j}`, x.t.slice(j * MORCEAU, (j + 1) * MORCEAU));
      await this.s.put('o:' + ids[i], {k: x.k, n: x.t.length, p, t}); }
    if (plus) await this.s.put('m', {...m, octets: m.octets + plus});
    return ids;
  }
  async vu(h, tete) {   // la version d'où part cet appareil et celle qu'il voit maintenant : à garder pour sa prochaine fusion
    const a = h.get('x-libraid-appareil') || '', base = h.get('x-libraid-base') || ''; if (!/^[0-9a-f]{16}$/.test(a)) return;
    const x = await this.s.get('a:' + a), t = Date.now(), b = SHA.test(base) ? base : ''; if (x && x.b === b && x.v === tete && x.t > t - JOUR) return;
    if (!x) { const L = [...await this.s.list({prefix: 'a:'})].sort((p, q) => p[1].t - q[1].t); while (L.length >= APPAREILS) await this.s.delete(L.shift()[0]); }
    await this.s.put('a:' + a, {b, v: tete, t});
  }
  async fetch(req) {
    const u = new URL(req.url), p = u.pathname.replace(/\/$/, ''), M = req.method, h = req.headers, max = +h.get('x-max') || 1e9;
    const brut = M === 'GET' || M === 'DELETE' ? '' : await req.text(); let b = {}; try { b = brut ? JSON.parse(brut) : {}; } catch (e) { return non(400, 'Demande illisible'); } if (!b || typeof b !== 'object') return non(400, 'Demande illisible');
    const m = await this.s.get('m'), acces = h.get('x-acces');
    if (p === '/existe') return rep({existe: !!m, bon: !!m && m.acces === acces});
    if (p === '/creer') {
      if (m) return m.acces === acces ? rep({deja: true}) : non(403, 'Accès refusé');
      const t = Date.now(), arbre = await numero('t\n{}'), envoi = await numero('c\n' + t + acces); if (await this.s.get('m')) return non(409, 'Déjà en cours de création');
      await this.s.put('o:' + arbre, {k: 't', n: 2, p: 1, t}); await this.s.put(`d:${arbre}:0`, '{}');
      await this.s.put('o:' + envoi, {k: 'c', n: 0, p: 0, t, c: {tree: arbre, parent: '', message: 'SCANLY : création du stockage', date: new Date(t).toISOString()}});
      await this.s.put('m', {acces, cree: t, octets: 2, tete: envoi, menage: t}); return rep({cree: true}, 201);
    }
    if (!m) return non(410, 'Cette bibliothèque familiale n’existe plus en ligne');
    const inv = M === 'GET' ? (/^\/invitation\/([0-9a-f]{32})$/.exec(p) || [])[1] : '';
    if (!inv && m.acces !== acces) return non(403, 'Accès refusé');
    { const t = Date.now(), P = this.passages; while (P.length && P[0] < t - 60000) P.shift(); if (P.length >= MINUTE) return non(429, 'Trop de demandes', {'retry-after': '15'}); P.push(t); }
    if (M === 'DELETE' && p === '') { await this.s.deleteAll(); return rep({supprimee: true}); }
    if (inv) { await this.invitations(); const x = await this.s.get('i:' + inv); return x ? rep({c: x.c}) : non(404, 'Invitation expirée'); }
    if (M === 'GET') {
      if (p === '') return rep({default_branch: 'main', private: true, octets: m.octets, max});
      if (p === '/git/ref/heads/main') { await this.vu(h, m.tete); return rep({object: {sha: m.tete}}); }
      const [, sorte, k] = /^\/git\/(commits|trees|blobs)\/([0-9a-f]{40})$/.exec(p) || []; if (!k) return non(404, 'Introuvable');
      if (sorte === 'commits') { const o = await this.objet(k, 'c'); return o ? rep({sha: k, tree: {sha: o.c.tree}, message: o.c.message, committer: {date: o.c.date}}) : non(404, 'Version introuvable'); }
      if (sorte === 'trees') { const a = await this.arbre(k); return a ? rep({sha: k, truncated: false, tree: Object.entries(a).map(([path, sha]) => ({path, type: 'blob', sha}))}) : non(404, 'Version introuvable'); }
      const o = await this.objet(k, 'b'); return o ? rep({texte: await this.contenu(k, o)}) : non(404, 'Fichier introuvable');
    }
    if (M === 'POST' && p === '/invitation') {
      if (!/^[0-9a-f]{32}$/.test(String(b.i)) || !scelle(b.c) || b.c.length > 1000) return non(400, 'Demande refusée');
      if (await this.invitations() >= INVITATIONS) return non(429, 'Trop d’invitations. Réessayez dans dix minutes.', {'retry-after': '600'});
      await this.s.put('i:' + b.i, {c: b.c, t: Date.now()}); return rep({valable: INVITATION}, 201);
    }
    const plein = () => non(409, 'Plus de place en ligne pour cette bibliothèque');
    if (M === 'POST' && p === '/git/blobs') {
      if (!scelle(b.content)) return non(400, 'Contenu non chiffré refusé');
      const r = await this.ecrire([{k: 'b', t: b.content}], max); return r ? rep({sha: r[0]}, 201) : plein();
    }
    if (M === 'POST' && p === '/git/trees') {
      const L = Array.isArray(b.tree) ? b.tree : []; if (!L.length || L.length > 1000) return non(400, 'Demande refusée');
      for (const x of L) { if (!x || !NOM.test(x.path)) return non(400, 'Nom de fichier refusé'); if (x.content !== undefined && !scelle(x.content)) return non(400, 'Contenu non chiffré refusé'); }
      const T = L.filter(x => x.content !== undefined), r = await this.ecrire(T.map(x => ({k: 'b', t: x.content})), max); if (!r) return plein(); T.forEach((x, i) => { x.sha = r[i]; });
      const a = b.base_tree ? await this.arbre(b.base_tree) : {}; if (!a) return non(422, 'Version de départ introuvable');
      for (const x of L) { if (x.sha === null) delete a[x.path]; else { if (x.content === undefined && !await this.objet(String(x.sha), 'b')) return non(422, 'Fichier introuvable'); a[x.path] = x.sha; } }
      const k = await this.ecrire([{k: 't', t: JSON.stringify(a)}], max); return k ? rep({sha: k[0]}, 201) : plein();
    }
    if (M === 'POST' && p === '/git/commits') {
      const parent = Array.isArray(b.parents) ? String(b.parents[0] || '') : ''; if (!MESSAGE.test(String(b.message || ''))) return non(400, 'Demande refusée');
      const k = await numero('c\n' + crypto.randomUUID()); if (!await this.objet(String(b.tree), 't') || !await this.objet(parent, 'c')) return non(422, 'Version de départ introuvable');
      const t = Date.now(); await this.s.put('o:' + k, {k: 'c', n: 0, p: 0, t, c: {tree: b.tree, parent, message: b.message, date: new Date(t).toISOString()}}); return rep({sha: k}, 201);
    }
    if (M === 'PATCH' && p === '/git/refs/heads/main') {
      const k = String(b.sha || ''), o = await this.objet(k, 'c'), x = await this.s.get('m'); if (!o) return non(422, 'Version introuvable');
      if (x.tete !== k && o.c.parent !== x.tete) return non(422, 'Update is not a fast forward');   // un autre appareil a envoyé entre-temps (mots reconnus par js/145_v439.js)
      await this.s.put('m', {...x, tete: k}); await this.vu(h, k); if (x.menage < Date.now() - JOUR) await this.menage(); return rep({object: {sha: k}});
    }
    return non(404, 'Introuvable');
  }
  /* efface les invitations expirées ; renvoie le nombre de celles qui restent */
  async invitations(t = Date.now()) { let n = 0; for (const [cle, x] of await this.s.list({prefix: 'i:'})) if (x.t < t - INVITATION) await this.s.delete(cle); else n++; return n; }
  async menage(t = Date.now()) {
    await this.invitations(t);
    const m = await this.s.get('m'), garder = new Set(), envois = new Set(); let k = m.tete;
    for (let i = 0; i < GARDES && k; i++) { const o = await this.objet(k, 'c'); if (!o) break; envois.add(k); k = o.c.parent; }
    for (const [cle, a] of await this.s.list({prefix: 'a:'})) { if (a.t < t - ABSENT) { await this.s.delete(cle); continue; } if (a.b) envois.add(a.b); envois.add(a.v); }
    for (const e of envois) { const o = await this.objet(e, 'c'); if (!o) continue; garder.add(e); if (garder.has(o.c.tree)) continue; garder.add(o.c.tree); Object.values(await this.arbre(o.c.tree) || {}).forEach(x => garder.add(x)); }
    let octets = 0;   // recompté : la place affichée reste juste
    for (const [cle, o] of await this.s.list({prefix: 'o:'})) { const id = cle.slice(2); if (garder.has(id) || o.t > t - ATTENTE) { octets += o.n; continue; }   // récent : un envoi en cours s'en sert peut-être
      for (let i = 0; i < o.p; i++) await this.s.delete(`d:${id}:${i}`); await this.s.delete(cle); }
    await this.s.put('m', {...m, octets, menage: t});
  }
}

/* ---------- Dans l'objet « Comptes » : qui peut créer une bibliothèque, et combien il y en a ----------
   Le compte ne retient que des dates de création, jamais le numéro de la bibliothèque : le serveur ne relie pas un client à sa famille. */
export const OPS_FAMILLE = {
  async famille(a) {
    const N = await this.s.get('fam') || 0; if (N >= a.max) return {refus: 'complet'}; if (a.ouverte && !a.h) { await this.s.put('fam', N + 1); return {}; }
    const c = await this.client(a.h), r = this.refus(c, a) || (c.essai ? 'essai' : ''); if (r) { if (!a.ouverte) return {refus: r}; }
    else { const L = (c.familles || []).filter(t => t > a.t - 30 * JOUR); if (L.length >= 3) return {refus: 'trop_familles'}; c.familles = [...L, a.t]; await this.s.put('c:' + c.id, c); }
    await this.s.put('fam', N + 1); return {};
  },
  async famille_fin() { await this.s.put('fam', Math.max(0, (await this.s.get('fam') || 0) - 1)); return {}; }
};

const REFUS_FAMILLE = {complet: [503, 'Les bibliothèques familiales sont complètes pour le moment. Réessayez plus tard.'], trop_familles: [429, 'Ce code d’accès a déjà créé trois bibliothèques ce mois-ci.'],
  code_inconnu: [401, 'Pour créer une bibliothèque familiale, il faut un code d’accès LibraID valable.'], code_suspendu: [401, 'Ce code d’accès est suspendu.'], code_expire: [401, 'Ce code d’accès est arrivé à sa fin.'], essai: [401, 'L’essai gratuit ne comprend pas la bibliothèque familiale en ligne : elle fait partie de l’abonnement.']};
/* /ia/famille/<numéro>[/git/…] ; POST sur le numéro seul = créer ; DELETE = supprimer toute la copie en ligne */
export async function famille(req, env, chemin, {demander, empreinte, normaliser, nombre}) {
  const [, id, reste = ''] = /^([0-9a-f]{32})(\/.*)?$/.exec(chemin) || [], passe = /^Bearer ([0-9a-f]{64})$/.exec(req.headers.get('authorization') || ''); const lecture = req.method === 'GET' && /^\/invitation\/[0-9a-f]{32}$/.test(reste); if (!id || (!passe && !lecture)) return non(401, 'Accès refusé');
  if (+(req.headers.get('content-length') || 0) > 24e6) return non(413, 'Envoi trop lourd');
  const acces = passe ? await empreinte(passe[1]) : '', obj = env.FAMILLES.get(env.FAMILLES.idFromName(id)), max = nombre(env.FAMILLE_MO, 1000) * 1e6;
  const vers = (p, o = {}) => obj.fetch('https://famille' + p, {method: o.method || 'GET', body: o.body, headers: {'x-acces': acces, 'x-max': String(max), 'x-libraid-appareil': req.headers.get('x-libraid-appareil') || '', 'x-libraid-base': req.headers.get('x-libraid-base') || ''}});
  if (!reste && req.method === 'POST') {
    const E = await (await vers('/existe')).json(); if (E.existe) return E.bon ? rep({deja: true}) : non(403, 'Accès refusé');
    const F = await demander(env, 'frein', {cle: 'famille:' + (req.headers.get('cf-connecting-ip') || ''), max: 10}); if (F.refus) return non(429, 'Trop d’essais. Réessayez dans un quart d’heure.', {'retry-after': '900'});
    const code = normaliser(req.headers.get('x-scanibook-relais')), R = await demander(env, 'famille', {h: code ? await empreinte(code) : '', ouverte: String(env.FAMILLE_OUVERTE || '') === '1', max: nombre(env.FAMILLES_MAX, 200)});
    if (R.refus) { const [s, t] = REFUS_FAMILLE[R.refus] || [400, 'Demande refusée']; return non(s, t); }
    return vers('/creer', {method: 'POST'});
  }
  if (reste && !reste.startsWith('/git/') && !lecture && !(reste === '/invitation' && req.method === 'POST')) return non(404, 'Introuvable');
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(req.method)) return non(405, 'Demande refusée');
  const r = await vers(reste || '/', {method: req.method, body: req.method === 'POST' || req.method === 'PATCH' ? await req.text() : undefined});
  if (req.method === 'DELETE' && !reste && r.ok) await demander(env, 'famille_fin', {});
  return r;
}
