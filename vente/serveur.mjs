/* =====================================================================
   SCANIBOOK V4.0 – SERVEUR DE L'ÉDITION VENDUE (Cloudflare Workers)
   Un seul serveur, sur votre nom de domaine :
     /            l'application (dossier dist/, fabriqué par « node outils/edition_vendue.js ») ;
     /ia/…        le relais vers Claude : la clé Anthropic reste ici, jamais dans l'application ;
     /vente/      l'offre, le paiement et les pages légales (V4.1 : vente/commandes.mjs) ;
     /ia/famille/ la copie en ligne des familles, illisible pour le serveur (V4.64 : vente/familles.mjs) ;
     /gestion/    votre page privée : créer, suspendre, renouveler les codes d'accès des clients.
   Secrets à saisir dans Cloudflare : ANTHROPIC_KEY (clé Claude) et GESTION_CODE (votre mot de passe, 20 caractères ou plus).
   Variables facultatives : PLAFOND_CLIENT (€ par client et par mois, 2 par défaut), PLAFOND_TOTAL (€ par mois pour
   tous les clients réunis, 50 par défaut), EUR_PAR_USD (0,92 par défaut).

   Règles :
   - un code d'accès par client ; seule son empreinte (SHA-256) est gardée, le code n'est montré qu'à sa création ;
   - le coût est RÉSERVÉ avant l'appel puis remplacé par le coût réel : des demandes simultanées ne dépassent pas le plafond de
     plus d'une demande. Une demande perdue en route (serveur arrêté) est comptée au coût réservé ;
   - la demande est reconstruite champ par champ : modèles, longueur de réponse et outils sont limités ici, quoi qu'envoie l'application ;
   - les photos et les textes ne sont ni enregistrés ni écrits dans un journal.
   Les comptes sont dans un seul objet durable (classe Comptes) : lecture puis écriture sans mélange entre deux demandes.
   ===================================================================== */

import {vendre, OPS_VENTE} from './commandes.mjs';
import {Famille, famille, OPS_FAMILLE} from './familles.mjs';
import {apple, OPS_APPLE} from './apple.mjs';
export {Famille};   // V4.64 : la copie en ligne des familles

/* dollars par million de jetons : entrée, sortie, lecture du cache ; au-delà de « seuil » jetons d'entrée : tarif « long » */
const TARIFS = {
  'claude-haiku-5-5': {e: .10, s: .50, c: .01, seuil: 100000, long: {e: .50, s: 2.50, c: .05}},
  'claude-sonnet-5-5': {e: 2, s: 10, c: .10},
  'claude-sonnet-5-6': {e: 2, s: 10, c: .10}
};
const RECHERCHE = .01;                 // $ par recherche web
const MAX_SORTIE = 8000, MAX_OCTETS = 24e6, MAX_OUTIL = 5, MAX_PAGE = 30000;
const PAR_MINUTE = 40, EN_COURS = 6, PERDUE = 15 * 60000;
const OUTILS = {web_search_20260318: 'web_search', web_fetch_20260318: 'web_fetch'};

const nombre = (v, d) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : d; };
const mois = (t = Date.now()) => new Date(t).toISOString().slice(0, 7);
const jour = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
const erreur = (status, type, message, plus) => new Response(JSON.stringify({error: {type, message}}), {status, headers: {'content-type': 'application/json', 'cache-control': 'no-store', ...(plus || {})}});
const json = (o, status = 200) => new Response(JSON.stringify(o), {status, headers: {'content-type': 'application/json', 'cache-control': 'no-store'}});
async function empreinte(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

/* ---------- Codes d'accès : SB-XXXX-XXXX-XXXX-XXXX (80 bits, sans I, L, O ni U pour éviter les confusions) ---------- */
const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export function nouveauCode() { const r = crypto.getRandomValues(new Uint8Array(16)); return 'SB-' + [...r].map(x => ALPHA[x & 31]).join('').replace(/(.{4})(?=.)/g, '$1-'); }
export function normaliser(v) {
  const s = String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^SB(?=.{16}$)/, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return /^[0-9A-HJKMNP-TV-Z]{16}$/.test(s) ? s : '';
}

/* ---------- Coût ---------- */
export function cout(model, u, eurParUsd) {
  const T = TARIFS[model], i = u.input_tokens || 0, lu = u.cache_read_input_tokens || 0, ecrit = u.cache_creation_input_tokens || 0;
  const P = T.seuil && i + lu + ecrit > T.seuil ? T.long : T;
  const w = (u.server_tool_use && u.server_tool_use.web_search_requests) || 0;
  return ((i * P.e + ecrit * P.e * 1.25 + lu * P.c + (u.output_tokens || 0) * P.s) / 1e6 + w * RECHERCHE) * eurParUsd;
}
function estimer(d, eurParUsd) {   // estimation haute : sert à réserver
  let texte = 0, images = 0;
  const lire = x => { if (typeof x === 'string') texte += x.length; else if (Array.isArray(x)) x.forEach(lire); else if (x && typeof x === 'object') { if (x.type === 'image') images++; else Object.values(x).forEach(lire); } };
  lire(d.system); d.messages.forEach(m => lire(m.content));
  const w = (d.tools || []).some(t => t.name === 'web_search');
  return cout(d.model, {input_tokens: Math.ceil(texte / 3) + images * 3000 + (d.tools ? 60000 : 0), output_tokens: d.max_tokens, server_tool_use: {web_search_requests: w ? MAX_OUTIL : 0}}, eurParUsd);
}

/* ---------- La demande transmise : seulement les champs utiles à SCANIBOOK ---------- */
export function construire(b) {
  if (!b || typeof b !== 'object' || !Object.hasOwn(TARIFS, b.model)) return null;
  if (!Array.isArray(b.messages) || !b.messages.length || b.messages.length > 80) return null;
  const d = {model: b.model, max_tokens: Math.min(MAX_SORTIE, Math.max(1, parseInt(b.max_tokens) || 4096)), messages: []};
  for (const m of b.messages) { if (!m || !/^(user|assistant)$/.test(m.role) || !(typeof m.content === 'string' || Array.isArray(m.content))) return null; d.messages.push({role: m.role, content: m.content}); }
  if (typeof b.system === 'string' && b.system) d.system = b.system.slice(0, 30000);
  d.output_config = {effort: b.output_config && b.output_config.effort === 'low' ? 'low' : 'medium'};
  const T = (Array.isArray(b.tools) ? b.tools : []).filter(t => t && Object.hasOwn(OUTILS, t.type)).slice(0, 2)
    .map(t => ({type: t.type, name: OUTILS[t.type], max_uses: Math.min(MAX_OUTIL, Math.max(1, parseInt(t.max_uses) || MAX_OUTIL)), ...(OUTILS[t.type] === 'web_fetch' ? {max_content_tokens: MAX_PAGE} : {})}));
  if (T.length) d.tools = T;
  return d;
}

/* ---------- Les comptes (objet durable, un seul pour tout le service) ----------
   v: et r: → ventes et rétractations (commandes.mjs) ; h:<empreinte du code> → id ; c:<id> → client ; t:<mois> → total ; p:<n° de demande> → réservation */
export class Comptes {
  constructor(state) { this.s = state.storage; this.minute = new Map(); this.rates = new Map(); }
  async fetch(req) {
    const {op, ...a} = await req.json();
    if (!Object.hasOwn(Comptes.OPS, op)) return json({refus: 'op'}, 400);
    return json(await this[op](a));
  }
  nouveau() { return nouveauCode(); }
  empreinte(code) { return empreinte(normaliser(code)); }
  async client(h) { const id = await this.s.get('h:' + h); return id ? this.s.get('c:' + id) : null; }
  refus(c, a) {
    if (!c) return 'code_inconnu';
    if (!c.actif) return 'code_suspendu';
    if (c.fin && c.fin < jour(a.t)) return 'code_expire';
    return '';
  }
  async compter(id, eur, t) {   // ajoute un coût réel au client et au total du mois où la demande est partie
    const m = mois(t), c = await this.s.get('c:' + id), T = await this.s.get('t:' + m) || {n: 0, eur: 0};
    if (c) { const x = c.mois[m] || (c.mois[m] = {n: 0, eur: 0}); x.n++; x.eur += eur;
      const plus = c.credit > 0 ? Math.min(c.credit, Math.max(0, x.eur - (x.sup || 0) - c.plafond)) : 0; if (plus) { c.credit -= plus; x.sup = (x.sup || 0) + plus; }   // V4.97 : au-delà du forfait, la réserve de départ
      Object.keys(c.mois).sort().slice(0, -13).forEach(k => delete c.mois[k]); await this.s.put('c:' + id, c); }
    T.n++; T.eur += eur; await this.s.put('t:' + m, T);
  }
  async reserver(a) {
    const c = await this.client(a.h), non = this.refus(c, a); if (non) return {refus: non};
    const M = this.minute.get(c.id) || []; while (M.length && M[0] < a.t - 60000) M.shift();
    if (M.length >= PAR_MINUTE) return {refus: 'trop_vite'};
    let siens = 0, enCours = 0, tous = 0;
    for (const [k, p] of await this.s.list({prefix: 'p:'})) {
      if (p.t < a.t - PERDUE) { await this.s.delete(k); await this.compter(p.id, p.eur, p.t); continue; }   // jamais soldée : comptée au coût réservé
      tous += p.eur; if (p.id === c.id) { siens += p.eur; enCours++; }
    }
    if (enCours >= EN_COURS) return {refus: 'trop_vite'};
    const m = mois(a.t), x = (await this.s.get('c:' + c.id)).mois[m] || {eur: 0}, T = await this.s.get('t:' + m) || {eur: 0};
    const droit = c.plafond + (x.sup || 0) + (c.credit || 0);
    if (c.essai && a.web) return {refus: 'web_abonnes'};
    if (x.eur + siens >= droit) return {refus: !c.essai ? 'forfait_epuise' : x.eur < droit ? 'trop_vite' : 'essai_fini'};
    if (T.eur + tous >= a.total) return {refus: 'service_en_pause'};
    M.push(a.t); this.minute.set(c.id, M);
    const r = crypto.randomUUID(); await this.s.put('p:' + r, {id: c.id, eur: a.eur, t: a.t});
    return {r};
  }
  async solder(a) {
    const p = await this.s.get('p:' + a.r); if (!p) return {};
    await this.s.delete('p:' + a.r); if (a.eur != null) await this.compter(p.id, a.eur, p.t);
    return {};
  }
  async compte(a) {
    const c = await this.client(a.h), non = this.refus(c, a); if (non) return {refus: non};
    const m = mois(a.t), x = c.mois[m] || {n: 0, eur: 0};
    const droit = c.plafond + (x.sup || 0) + (c.credit || 0);
    return {utilise: droit > 0 ? Math.min(100, Math.round(x.eur / droit * 100)) : 100, demandes: x.n, fin: c.jusqu || c.fin || '', abo: c.abo || '', mois: m, ...(c.essai ? {essai: true} : {}), ...(c.formule ? {formule: c.formule} : {})};
  }
  /* page de gestion */
  async essai(a) {   // 10 mots de passe faux par adresse et par quart d'heure
    const L = (this.rates.get(a.ip) || []).filter(t => t > a.t - 900000);
    if (L.length >= 10) return {refus: 'trop_vite'};
    if (!a.bon) { L.push(a.t); if (this.rates.size > 5000) this.rates.clear(); this.rates.set(a.ip, L); }
    return {};
  }
  champs(c, a) {
    if (a.nom != null) c.nom = String(a.nom).trim().slice(0, 80);
    if (a.plafond != null) c.plafond = Math.min(1000, nombre(a.plafond, c.plafond));
    if (a.fin != null) c.fin = /^\d{4}-\d\d-\d\d$/.test(a.fin) ? a.fin : '';
    if (a.actif != null) c.actif = !!a.actif;
    return c;
  }
  async liste(a) { const L = [...(await this.s.list({prefix: 'c:'})).values()].sort((x, y) => y.cree - x.cree);
    return {mois: mois(a.t), total: await this.s.get('t:' + mois(a.t)) || {n: 0, eur: 0}, clients: L.map(({h, ...c}) => c), retractations: await this.retractations()}; }
  async creer(a) { const c = this.champs({id: crypto.randomUUID(), nom: '', plafond: a.defaut, fin: '', actif: true, cree: a.t, h: a.h, bout: a.bout, mois: {}}, a);
    if (!c.nom) return {refus: 'nom'}; await this.s.put('c:' + c.id, c); await this.s.put('h:' + a.h, c.id); return {id: c.id}; }
  async modifier(a) { const c = await this.s.get('c:' + a.id); if (!c) return {refus: 'introuvable'}; this.champs(c, a); await this.s.put('c:' + c.id, c); return {id: c.id}; }
  async renouveler(a) { const c = await this.s.get('c:' + a.id); if (!c) return {refus: 'introuvable'};
    await this.s.delete('h:' + c.h); c.h = a.h; c.bout = a.bout; await this.s.put('c:' + c.id, c); await this.s.put('h:' + a.h, c.id); return {id: c.id}; }
  async supprimer(a) { const c = await this.s.get('c:' + a.id); if (!c) return {refus: 'introuvable'}; await this.s.delete('h:' + c.h); await this.s.delete('c:' + c.id); return {id: c.id}; }
}
Comptes.OPS = {reserver: 1, solder: 1, compte: 1, essai: 1, liste: 1, creer: 1, modifier: 1, renouveler: 1, supprimer: 1, frein: 1, vendue: 1, livrer: 1, suivre: 1, retracter: 1, rembourse: 1, resilier: 1, resilie: 1, classer: 1, famille: 1, famille_fin: 1, apple_suivre: 1, apple_essai: 1};
Object.assign(Comptes.prototype, OPS_VENTE, OPS_FAMILLE, OPS_APPLE);
const demander = async (env, op, a) => (await env.COMPTES.get(env.COMPTES.idFromName('comptes')).fetch('https://comptes/', {method: 'POST', body: JSON.stringify({op, t: Date.now(), ...a})})).json();

const REFUS = {
  code_inconnu: [401, 'Code d’accès IA inconnu : vérifiez-le dans Paramètres › Intelligence artificielle.'],
  code_suspendu: [403, 'Ce code d’accès IA est suspendu.'],
  code_expire: [403, 'Ce code d’accès IA est arrivé à sa fin.'],
  forfait_epuise: [402, 'Forfait IA du mois épuisé : l’IA reviendra le 1er du mois prochain.'],
  essai_fini: [402, 'Votre essai gratuit de l’IA est terminé. L’abonnement la remet en route : Paramètres › Intelligence artificielle.'],
  web_abonnes: [400, 'La recherche sur le web par l’IA fait partie de l’abonnement.'],
  service_en_pause: [402, 'L’IA de LibraID est en pause pour le moment. Tout le reste fonctionne.'],
  trop_vite: [429, 'Trop de demandes à la fois, réessayez dans une minute.']
};
const refuser = r => { const [s, m] = REFUS[r] || [400, 'Demande refusée.']; return erreur(s, r, m, s === 429 ? {'retry-after': '15'} : null); };
const INDISPO = 'Service IA momentanément indisponible.';

async function relayer(req, env, ctx) {
  const code = normaliser(req.headers.get('x-scanibook-relais')); if (!code) return refuser('code_inconnu');
  if (!env.ANTHROPIC_KEY) return erreur(503, 'reglage', INDISPO);
  if (+(req.headers.get('content-length') || 0) > MAX_OCTETS) return erreur(413, 'trop_gros', 'Photo trop lourde pour l’IA.');
  const brut = await req.text(); if (brut.length > MAX_OCTETS) return erreur(413, 'trop_gros', 'Photo trop lourde pour l’IA.');
  let d = null; try { d = construire(JSON.parse(brut)); } catch (e) {}
  if (!d) return erreur(400, 'demande', 'Demande IA refusée par le serveur.');
  const taux = nombre(env.EUR_PAR_USD, .92), eur = estimer(d, taux);
  const R = await demander(env, 'reserver', {h: await empreinte(code), eur, web: !!d.tools, total: nombre(env.PLAFOND_TOTAL, 50)});
  if (R.refus) return refuser(R.refus);
  const travail = (async () => {   // va au bout même si l'application se ferme entre-temps : le coût est bien compté
    let r, t;
    try {
      r = await fetch(env.ANTHROPIC_URL || 'https://api.anthropic.com/v1/messages', {method: 'POST', headers: {'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_KEY, 'anthropic-version': '2026-10-21'}, body: JSON.stringify(d)});
      t = await r.text();
    } catch (e) { await demander(env, 'solder', {r: R.r, eur: r ? eur : null}); return erreur(503, 'reseau', INDISPO); }   // réponse commencée puis coupée : facturée
    let o = null; try { o = JSON.parse(t); } catch (e) {}
    if (r.ok) { await demander(env, 'solder', {r: R.r, eur: o && o.usage ? cout(d.model, o.usage, taux) : eur}); return new Response(t, {status: 200, headers: {'content-type': 'application/json', 'cache-control': 'no-store'}}); }
    await demander(env, 'solder', {r: R.r, eur: null});
    const msg = (o && o.error && o.error.message) || '';
    if (r.status === 429 || r.status === 529) return erreur(429, 'debit', INDISPO, {'retry-after': r.headers.get('retry-after') || '10'});
    if (r.status === 401 || r.status === 403 || r.status === 404 || r.status >= 500 || /credit balance|billing|usage limit/i.test(msg)) { console.error('LibraID relais : Anthropic a répondu', r.status, (o && o.error && o.error.type) || ''); return erreur(503, 'fournisseur', INDISPO); }   // clé, crédit ou modèle : jamais la faute du client
    return erreur(r.status, 'demande', msg.slice(0, 300) || 'Demande IA refusée.');
  })();
  if (ctx && ctx.waitUntil) ctx.waitUntil(travail.catch(() => {}));
  return travail;
}

async function gerer(req, env, op) {
  const attendu = String(env.GESTION_CODE || ''); if (attendu.length < 20) return erreur(503, 'reglage', 'Le secret GESTION_CODE manque ou fait moins de 20 caractères.');
  const bon = await empreinte(req.headers.get('x-scanibook-gestion') || '') === await empreinte(attendu);
  const E = await demander(env, 'essai', {ip: req.headers.get('cf-connecting-ip') || '', bon});
  if (E.refus) return refuser('trop_vite'); if (!bon) return erreur(401, 'gestion', 'Mot de passe de gestion refusé.');
  if (!/^(liste|creer|modifier|renouveler|supprimer|classer)$/.test(op)) return erreur(404, 'route', 'Route inconnue');
  const b = await req.json().catch(() => ({})), a = {id: String(b.id || ''), nom: b.nom, plafond: b.plafond, fin: b.fin, actif: b.actif, defaut: nombre(env.PLAFOND_CLIENT, 2)};
  let code = ''; if (op === 'creer' || op === 'renouveler') { code = nouveauCode(); a.h = await empreinte(normaliser(code)); a.bout = code.slice(-4); }
  const R = await demander(env, op, a);
  if (R.refus) return erreur(400, R.refus, R.refus === 'nom' ? 'Indiquez un nom ou un numéro de client.' : 'Client introuvable.');
  return json({...R, ...(code ? {code} : {}), ...(op === 'liste' ? {defaut: a.defaut, plafondTotal: nombre(env.PLAFOND_TOTAL, 50), cle: !!env.ANTHROPIC_KEY, stripe: !!(env.STRIPE_KEY && env.STRIPE_WEBHOOK)} : {})});
}

/* V4.63 : les applications iPhone (capacitor://localhost) et Android (https://localhost) appellent ce serveur depuis une autre adresse.
   Seules l'IA, la lecture du forfait et la copie en ligne des familles leur sont ouvertes ; ni la gestion ni la vente. */
const APPS = ['capacitor://localhost', 'https://localhost'], ROUTES_APP = ['/ia/anthropic/v1/messages', '/ia/compte', '/ia/apple/achat', '/ia/apple/essai'];
const permettre = (r, o) => { const h = new Headers(r.headers); h.set('access-control-allow-origin', o); h.append('vary', 'Origin'); h.set('access-control-expose-headers', 'retry-after'); return new Response(r.body, {status: r.status, headers: h}); };

const serveur = {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), p = u.pathname;
    if (!p.startsWith('/ia/')) return env.ASSETS.fetch(req);
    const o = req.headers.get('origin'), app = APPS.includes(o) && (ROUTES_APP.includes(p) || p.startsWith('/ia/famille/'));
    if (o && o !== u.origin && !app) return erreur(403, 'origine', 'Origine refusée');   // le site et le serveur ont la même adresse
    if (app && req.method === 'OPTIONS') return permettre(new Response(null, {status: 204, headers: {'access-control-allow-methods': 'GET, POST, PATCH, DELETE', 'access-control-allow-headers': 'content-type, authorization, x-scanibook-relais, x-libraid-appareil, x-libraid-base, anthropic-version', 'access-control-max-age': '86400'}}), o);
    const r = await serveur.traiter(req, env, ctx, u, p); return app ? permettre(r, o) : r;
  },
  async traiter(req, env, ctx, u, p) {
    if (p.startsWith('/ia/famille/')) try { return await famille(req, env, p.slice(12), {demander, empreinte, normaliser, nombre}); } catch (e) { console.error('LibraID famille', e && e.name); return json({message: 'Service momentanément indisponible'}, 503); }
    if (req.method !== 'POST') return erreur(405, 'methode', 'POST seulement');
    try {
      if (p === '/ia/anthropic/v1/messages') return await relayer(req, env, ctx);
      if (p === '/ia/compte') { const c = normaliser(req.headers.get('x-scanibook-relais')); if (!c) return refuser('code_inconnu'); const R = await demander(env, 'compte', {h: await empreinte(c)}); return R.refus ? refuser(R.refus) : json(R); }
      if (p.startsWith('/ia/apple/')) return await apple(req, env, p.slice(10), {demander, erreur, json, nombre});
      if (p.startsWith('/ia/gestion/')) return await gerer(req, env, p.slice(12));
      if (p.startsWith('/ia/vente/')) return await vendre(req, env, p.slice(10), u, {demander, erreur, json, empreinte, normaliser, nombre});
    } catch (e) { console.error('LibraID relais', e && e.name); return erreur(503, 'interne', p.startsWith('/ia/vente/') ? 'Service momentanément indisponible. Réessayez dans quelques minutes.' : INDISPO); }
    return erreur(404, 'route', 'Route inconnue');
  }
};
export default {fetch: serveur.fetch};
