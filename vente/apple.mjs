/* LibraID V4.97 – abonnement acheté dans l'App Store (appelé par vente/serveur.mjs).
   Apple encaisse, renouvelle, rembourse et résilie ; ce serveur vérifie la signature d'Apple, puis ouvre l'accès à l'IA.

   POST /ia/apple/achat {transaction}     l'application envoie l'achat signé par Apple → code d'accès gardé par l'application, jamais montré
   POST /ia/apple/essai {application}     essai gratuit : un par compte Apple, même après une réinstallation (reçu de l'application, signé par Apple)
   POST /ia/apple/avis  {signedPayload}   appelé par Apple (App Store Connect › App Store Server Notifications, version 2) : renouvellement, arrêt, remboursement

   Aucun secret à saisir. Variables facultatives dans Cloudflare :
   APPLE_APP (identifiant de l'application, fr.libraid.app) ; ABO_MOIS (€ d'IA par abonné et par mois, 1) ;
   DEPART_MOIS et DEPART_AN (€ en plus, une seule fois, pour enregistrer sa bibliothèque : 1,5 et 3) ;
   ESSAI (€ d'IA par essai gratuit, 0,2) ; ESSAIS_MOIS (€ d'essais ouverts par mois, tous comptes réunis, 20).
   « Sandbox » = achats fictifs : TestFlight et les vérificateurs d'Apple. Ils passent par le même serveur, avec un petit forfait. */
import {X509Certificate, createHash} from 'node:crypto';
const RACINE = '63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179';   // empreinte SHA-256 du certificat « Apple Root CA - G3 »
const FEUILLE = '060a2a864886f7636406' + '0b01', INTER = '060a2a864886f7636406' + '0201';   // marques d'Apple (1.2.840.113635.100.6.11.1 et .6.2.1) dans les deux autres certificats
const JOUR = 864e5, DELAI = 1, ECART = 60000, jourDe = t => new Date(t).toISOString().slice(0, 10);   // DELAI : jours laissés au renouvellement
export const PRODUITS = {'.ia.mois': 'mois', '.ia.an': 'an'};
const appli = env => String(env.APPLE_APP || 'fr.libraid.app');
const octets = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), texte = s => JSON.parse(new TextDecoder().decode(octets(s)));
const hexa = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

/* contenu d'un message signé par Apple, ou null : racine d'Apple, deux certificats qui en descendent, valables à la date de signature, puis la signature elle-même */
export async function verifier(jws, env) {
  try {
    const P = String(jws || '').split('.'); if (P.length !== 3 || jws.length > 60000) return null;
    const h = texte(P[0]), d = texte(P[1]); if (h.alg !== 'ES256' || !Array.isArray(h.x5c) || h.x5c.length !== 3) return null;
    const [feuille, inter, racine] = h.x5c.map(c => new X509Certificate(octets(c)));
    if (createHash('sha256').update(racine.raw).digest('hex') !== (env.APPLE_RACINE || RACINE)) return null;   // APPLE_RACINE : essais automatiques seulement
    if (!inter.ca || !inter.checkIssued(racine) || !inter.verify(racine.publicKey) || !feuille.checkIssued(inter) || !feuille.verify(inter.publicKey)) return null;
    if (!hexa(feuille.raw).includes(FEUILLE) || !hexa(inter.raw).includes(INTER)) return null;
    const t = +(d.signedDate || d.receiptCreationDate) || Date.now(); if (t > Date.now() + ECART) return null;
    for (const c of [feuille, inter, racine]) if (+new Date(c.validFrom) > t + ECART || +new Date(c.validTo) < t - ECART) return null;
    const cle = await crypto.subtle.importKey('spki', feuille.publicKey.export({type: 'spki', format: 'der'}), {name: 'ECDSA', namedCurve: 'P-256'}, false, ['verify']);
    return await crypto.subtle.verify({name: 'ECDSA', hash: 'SHA-256'}, cle, octets(P[2]), new TextEncoder().encode(P[0] + '.' + P[1])) ? d : null;
  } catch (e) { return null; }
}
const lieu = e => e === 'Production' ? 'P' : e === 'Sandbox' ? 'S' : '';
/* achat vérifié → ce que le registre retient ; null si ce n'est pas un abonnement de LibraID */
function abonnement(d, env) {
  const A = appli(env), f = d && d.bundleId === A && String(d.productId || '').startsWith(A) && PRODUITS[d.productId.slice(A.length)], l = d && lieu(d.environment);
  if (!f || !l || d.type !== 'Auto-Renewable Subscription' || !/^\d{1,30}$/.test(d.originalTransactionId || '') || !(d.expiresDate > 0)) return null;
  return {o: l + d.originalTransactionId, formule: f, jusqu: d.expiresDate, achat: +d.purchaseDate || 0, revoque: +d.revocationDate || 0, fictif: l === 'S'};
}

export async function apple(req, env, op, {demander, erreur, json, nombre}) {
  if (!/^(achat|essai|avis)$/.test(op)) return erreur(404, 'route', 'Route inconnue');
  if (op !== 'avis') { const F = await demander(env, 'frein', {cle: 'apple:' + (req.headers.get('cf-connecting-ip') || ''), max: 60}); if (F.refus) return erreur(429, 'trop_vite', 'Trop d’essais. Réessayez dans un quart d’heure.', {'retry-after': '900'}); }
  const brut = await req.text(); if (brut.length > 200000) return erreur(413, 'trop_gros', 'Demande refusée.');
  let b = null; try { b = JSON.parse(brut); } catch (e) {} if (!b || typeof b !== 'object') return erreur(400, 'demande', 'Demande refusée.');
  const R = {plafond: nombre(env.ABO_MOIS, 1), depart: {mois: nombre(env.DEPART_MOIS, 1.5), an: nombre(env.DEPART_AN, 3)}, essai: nombre(env.ESSAI, .2), essais: nombre(env.ESSAIS_MOIS, 20)};
  if (op === 'achat') {
    const a = abonnement(await verifier(b.transaction, env), env); if (!a) return erreur(400, 'achat', 'Cet achat n’a pas pu être vérifié auprès d’Apple.');
    return json(await demander(env, 'apple_suivre', {...a, R}));
  }
  if (op === 'essai') {
    const d = await verifier(b.application, env), l = d && lieu(d.receiptType); if (!l || d.bundleId !== appli(env) || !/^\d{1,30}$/.test(d.appTransactionId || '')) return erreur(400, 'essai', 'L’essai gratuit n’a pas pu être ouvert : l’App Store ne confirme pas cette application.');
    const x = await demander(env, 'apple_essai', {o: l + d.appTransactionId, R}); return x.refus ? erreur(503, x.refus, 'L’essai gratuit est complet pour ce mois-ci. Tout le reste de LibraID fonctionne.') : json(x);
  }
  const n = await verifier(b.signedPayload, env); if (!n) return erreur(400, 'signature', 'Signature refusée');
  const D = n.data || {}, a = D.signedTransactionInfo && abonnement(await verifier(D.signedTransactionInfo, env), env);
  if (a) { const r = D.signedRenewalInfo && await verifier(D.signedRenewalInfo, env) || {};   // « gracePeriodExpiresDate » : Apple réessaie le paiement, l'accès continue
    await demander(env, 'apple_suivre', {...a, R, ...(r.signedDate ? {vu: r.signedDate, resilie: r.autoRenewStatus === 0, grace: +r.gracePeriodExpiresDate || 0} : {})}); }
  return json({recu: true});
}

/* opérations de l'objet durable (this = Comptes) : ap:<lieu + n° d'abonnement> → abonnement ; es:<lieu + n° de compte> → essai ; te:<mois> → essais ouverts */
export const OPS_APPLE = {
  async apple_client(a, code, h, x) {
    const c = {id: crypto.randomUUID(), nom: a.nom, plafond: 0, credit: 0, fin: '', actif: true, cree: a.t, h, bout: code.slice(-4), mois: {}, ...x}; await this.s.put('c:' + c.id, c); await this.s.put('h:' + h, c.id); return c.id;
  },
  async apple_suivre(a) {
    const k = 'ap:' + a.o, v = await this.s.get(k) || {id: '', code: '', jusqu: 0, formule: a.formule, resilie: false, arret: 0, vu: 0, depart: 0};
    if (a.revoque) { if (a.jusqu >= v.jusqu) { v.jusqu = a.jusqu; v.arret = a.revoque; } }             // remboursé : l'accès s'arrête tout de suite
    else if (a.jusqu > v.jusqu || v.arret && a.achat > v.arret) { v.jusqu = Math.max(a.jusqu, v.arret ? 0 : v.jusqu); v.arret = 0; v.formule = a.formule; if (!a.vu) v.resilie = false; }   // renouvelé, ou repris après un remboursement
    if (a.vu > v.vu) { v.vu = a.vu; v.resilie = a.resilie; v.grace = a.grace; }                          // les avis d'Apple peuvent arriver dans le désordre
    let c = v.id && await this.s.get('c:' + v.id);
    if (!c) { v.code = this.nouveau(); v.depart = 0; v.id = await this.apple_client({t: a.t, nom: (a.o[0] === 'S' ? 'App Store (achat fictif) ' : 'App Store ') + a.o.slice(-6)}, v.code, await this.empreinte(v.code), {plafond: a.fictif ? Math.min(.5, a.R.plafond) : a.R.plafond}); c = await this.s.get('c:' + v.id); }
    const du = a.fictif ? a.R.essai : a.R.depart[v.formule]; if (du > v.depart) { c.credit = (c.credit || 0) + du - v.depart; v.depart = du; }   // une seule fois ; complété si l'abonné passe du mois à l'année
    const fin = v.arret ? v.arret - JOUR : Math.max(v.jusqu, v.grace || 0) + (v.resilie ? 0 : DELAI * JOUR);
    c.abo = v.resilie || v.arret ? 'resilie' : 'actif'; c.jusqu = jourDe(v.arret || v.jusqu); c.fin = jourDe(fin); c.formule = v.formule;
    await this.s.put('c:' + c.id, c); await this.s.put(k, v);
    return c.fin < jourDe(a.t) ? {etat: 'termine', fin: c.jusqu} : {etat: 'actif', code: v.code, fin: c.jusqu, abo: c.abo, formule: v.formule};
  },
  async apple_essai(a) {
    const k = 'es:' + a.o, deja = await this.s.get(k), c = deja && await this.s.get('c:' + deja.id); if (c) return {code: deja.code, essai: true};
    const m = 'te:' + jourDe(a.t).slice(0, 7), n = await this.s.get(m) || 0; if (n + a.R.essai > a.R.essais + 1e-9) return {refus: 'essais_complets'};
    const code = this.nouveau(), id = await this.apple_client({t: a.t, nom: 'Essai gratuit ' + a.o.slice(-6)}, code, await this.empreinte(code), {credit: a.R.essai, essai: true});
    await this.s.put(k, {id, code}); await this.s.put(m, n + a.R.essai); return {code, essai: true};
  }
};
