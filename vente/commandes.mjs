/* SCANIBOOK V4.1 – abonnement mensuel : commande, livraison du code, résiliation et rétractation (appelé par vente/serveur.mjs).
   Paiement : Stripe Checkout (la page de paiement est chez Stripe, aucun numéro de carte ne passe ici).
   Secrets Cloudflare : STRIPE_KEY (clé secrète) et STRIPE_WEBHOOK (secret de signature du webhook).

   POST /ia/vente/commander   crée la page de paiement
   POST /ia/vente/stripe      appelé par Stripe : premier paiement → code actif ; mois payé → accès prolongé ; abonnement arrêté → code coupé
   POST /ia/vente/commande    page « Merci » : redonne le code d'une commande payée
   POST /ia/vente/resilier    résiliation en ligne : enregistre, arrête l'abonnement à la fin du mois payé
   POST /ia/vente/retracter   formulaire de rétractation : enregistre, coupe le code, arrête l'abonnement et rembourse

   - Le code est calculé à partir du numéro de commande et de STRIPE_WEBHOOK : il peut être remontré à l'acheteur sans être gardé.
     Il figure sur chaque facture envoyée par Stripe, mais n'ouvre rien avant le paiement.
   - L'accès suit les mois payés : sans nouveau paiement, il s'arrête DELAI jours après la fin du mois payé.
   - Le nom et l'e-mail des acheteurs restent chez Stripe ; ici, seulement une empreinte de l'e-mail (sauf résiliation ou rétractation). */
const API = 'https://api.stripe.com/v1', VERSION = '2026-12-16.endive';
export const REF = /^CMD-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;
const DELAI = 2;               // jours laissés à Stripe pour encaisser le mois suivant
const JOURS = 14, MARGE = 3;   // 14 jours, prolongés au jour ouvrable suivant s'ils finissent un week-end ou un jour férié : 3 jours de marge
const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const lettres = b => [...b].map(x => ALPHA[x & 31]).join('');
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function hmac(cle, texte) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(cle), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(texte)));
}
export const codeDe = async (env, ref) => 'SB-' + lettres((await hmac(env.STRIPE_WEBHOOK, 'code:' + ref)).slice(0, 16)).replace(/(.{4})(?=.)/g, '$1-');
const mail = v => String(v || '').trim().toLowerCase();

/* signature de Stripe : « t=…,v1=… », HMAC de « t.corps », 5 minutes au plus */
export async function signee(corps, entete, secret, t = Date.now()) {
  const P = String(entete || '').split(',').map(x => x.split('=')), q = (P.find(p => p[0] === 't') || [])[1];
  if (!q || !secret || Math.abs(t / 1000 - +q) > 300) return false;
  const s = hex(await hmac(secret, q + '.' + corps)); let ok = false;
  for (const [k, v] of P) if (k === 'v1' && v && v.length === s.length) { let d = 0; for (let i = 0; i < s.length; i++) d |= s.charCodeAt(i) ^ v.charCodeAt(i); if (!d) ok = true; }
  return ok;
}
async function stripe(env, chemin, params, cle, methode) {
  const r = await fetch((env.STRIPE_URL || API) + chemin, {method: methode || (params ? 'POST' : 'GET'), headers: {authorization: 'Bearer ' + env.STRIPE_KEY, 'stripe-version': VERSION,
    ...(params ? {'content-type': 'application/x-www-form-urlencoded'} : {}), ...(cle ? {'idempotency-key': cle} : {})}, ...(params ? {body: new URLSearchParams(params).toString()} : {})});
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { console.error('SCANIBOOK vente : Stripe a répondu', r.status, (d.error && (d.error.code || d.error.type)) || ''); const e = new Error('stripe'); e.code = d.error && d.error.code; throw e; }
  return d;
}
/* arrêt immédiat ; un abonnement déjà arrêté est introuvable chez Stripe : c'est le résultat voulu */
const arreter = (env, sub) => stripe(env, '/subscriptions/' + sub, null, '', 'DELETE').catch(e => { if (e.code !== 'resource_missing') throw e; });
export const offre = async (env, u) => { const r = await env.ASSETS.fetch(new Request(u.origin + '/vente/offre.json')); return r.ok ? r.json() : null; };
const ouverte = (env, O) => !!(O && O.pret && O.centimes > 0 && env.STRIPE_KEY && env.STRIPE_WEBHOOK);
const jourDe = t => new Date(t).toISOString().slice(0, 10);

/* outils = {demander, erreur, json, empreinte, normaliser, nombre} de serveur.mjs */
export async function vendre(req, env, op, u, o) {
  const {demander, erreur, json, empreinte, normaliser, nombre} = o;
  const livrer = async s => {   // sans effet si la commande est déjà livrée
    const m = s.metadata || {}, ref = m.commande; if (!REF.test(ref || '') || s.payment_status !== 'paid' || !s.subscription) return null;
    const code = await codeDe(env, ref), rendre = R => ({commande: ref, code, fin: jourDe(R.jusqu), etat: R.etat, resilie: R.resilie}), deja = await demander(env, 'vendue', {ref}); if (deja.jusqu) return rendre(deja);
    const a = await stripe(env, '/subscriptions/' + s.subscription), fin = Math.max(...((a.items || {}).data || []).map(x => x.current_period_end || 0), 0) * 1000; if (!fin) throw new Error('période');
    return rendre(await demander(env, 'livrer', {ref, h: await empreinte(normaliser(code)), bout: code.slice(-4), sub: String(s.subscription), facture: String(s.invoice || ''), jusqu: fin, paye: Math.max((s.created || 0) * 1000, Date.now() - 864e5),
      centimes: s.amount_total || 0, cgv: m.cgv || '', accord: m.accord || '', defaut: nombre(env.PLAFOND_CLIENT, 2), mail: await empreinte(mail((s.customer_details || {}).email))}));
  };
  if (op === 'stripe') {
    const corps = await req.text(); if (!await signee(corps, req.headers.get('stripe-signature'), env.STRIPE_WEBHOOK)) return erreur(400, 'signature', 'Signature refusée');
    const e = JSON.parse(corps), x = (e.data && e.data.object) || {}, de = o => REF.test((o && o.metadata && o.metadata.commande) || '') ? o.metadata.commande : '';
    if (e.type === 'checkout.session.completed' || e.type === 'checkout.session.async_payment_succeeded') await livrer(x);
    if (e.type === 'invoice.paid') { const ref = de((x.parent || {}).subscription_details), fin = Math.max(...((x.lines || {}).data || []).map(l => (l.period || {}).end || 0), 0) * 1000; if (ref && fin) await demander(env, 'suivre', {ref, jusqu: fin}); }
    if (e.type === 'customer.subscription.updated' && de(x)) await demander(env, 'suivre', {ref: de(x), resilie: !!(x.cancel_at_period_end || x.cancel_at)});
    if (e.type === 'customer.subscription.deleted' && de(x)) await demander(env, 'suivre', {ref: de(x), arrete: true});
    return json({recu: true});
  }
  const ip = req.headers.get('cf-connecting-ip') || '', F = await demander(env, 'frein', {cle: op + ':' + ip, max: op === 'commande' ? 60 : 10});
  if (F.refus) return erreur(429, 'trop_vite', 'Trop d’essais. Réessayez dans un quart d’heure.', {'retry-after': '900'});
  const b = await req.json().catch(() => ({})) || {};

  if (op === 'commander') {
    const O = await offre(env, u); if (!ouverte(env, O)) return erreur(503, 'ferme', 'La vente n’est pas encore ouverte.');
    if (b.accord !== true) return erreur(400, 'accord', 'Acceptez d’abord les conditions de vente.');
    if (b.centimes !== O.centimes || b.cgv !== O.cgv) return erreur(409, 'change', 'L’offre a changé. Rechargez la page pour voir le prix et les conditions à jour.');
    const l = lettres(crypto.getRandomValues(new Uint8Array(10))), ref = 'CMD-' + l.slice(0, 5) + '-' + l.slice(5), code = await codeDe(env, ref);
    const D = 'subscription_data', I = D + '[invoice_settings]';
    const s = await stripe(env, '/checkout/sessions', {
      mode: 'subscription', locale: 'fr', submit_type: 'pay', client_reference_id: ref,
      success_url: u.origin + '/vente/merci/?s={CHECKOUT_SESSION_ID}', cancel_url: u.origin + '/vente/',
      'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': String(O.centimes), 'line_items[0][price_data][recurring][interval]': 'month',
      'line_items[0][price_data][product_data][name]': O.nom, 'line_items[0][price_data][product_data][description]': O.resume,
      'metadata[commande]': ref, 'metadata[cgv]': O.cgv, 'metadata[accord]': new Date().toISOString(),
      [D + '[metadata][commande]']: ref, [D + '[description]']: O.nom + ' ' + ref,
      [I + '[custom_fields][0][name]']: 'Commande', [I + '[custom_fields][0][value]']: ref, [I + '[custom_fields][1][name]']: 'Code d’accès', [I + '[custom_fields][1][value]']: code,
      [I + '[footer]']: String(O.facture).replaceAll('{site}', u.origin).slice(0, 5000)
    }, ref);
    return json({url: s.url});
  }
  if (op === 'commande') {
    if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(b.s || '') || !env.STRIPE_KEY || !env.STRIPE_WEBHOOK) return erreur(404, 'commande', 'Commande introuvable.');
    let s; try { s = await stripe(env, '/checkout/sessions/' + b.s); } catch (e) { if (e.code === 'resource_missing') return erreur(404, 'commande', 'Commande introuvable.'); throw e; }
    const R = await livrer(s); if (!R) return json({etat: 'attente'});
    return json(R.etat ? {commande: R.commande, etat: R.etat} : R);
  }
  if (op === 'retracter' || op === 'resilier') {   // la déclaration est toujours enregistrée et confirmée, même si Stripe ne répond pas
    const ref = String(b.commande || '').trim().toUpperCase(), nom = String(b.nom || '').trim().slice(0, 120), adr = mail(b.mail).slice(0, 200);
    if (nom.length < 2 || !ref || !/^[^\s@]+@[^\s@]+$/.test(adr)) return erreur(400, 'champs', 'Indiquez votre nom, votre numéro de commande et votre e-mail.');
    const R = await demander(env, op, {ref: ref.slice(0, 40), nom, adr, mail: await empreinte(adr), limite: (JOURS + 1 + MARGE) * 864e5}), T = {date: R.date, commande: ref, nom};
    if (op === 'resilier') {
      if (R.etat === 'a_resilier' && env.STRIPE_KEY) try {
        // mois suivant déjà entamé sans être payé : arrêt immédiat, pour ne plus rien prélever
        if (R.jusqu <= Date.now()) await arreter(env, R.sub); else await stripe(env, '/subscriptions/' + R.sub, {cancel_at_period_end: 'true'});
        await demander(env, 'resilie', {ref});
      } catch (e) {}   // sinon : signalé dans la page de gestion
      return json({...T, fin: R.jusqu ? jourDe(Math.max(R.jusqu, R.date)) : ''});
    }
    let rembourse = R.etat === 'rembourse';
    if (R.etat === 'a_rembourser' && env.STRIPE_KEY) {
      try {
        await arreter(env, R.sub);
        const P = await stripe(env, '/invoice_payments?status=paid&invoice=' + encodeURIComponent(R.facture)), pi = ((P.data || []).map(x => (x.payment || {}).payment_intent).filter(Boolean))[0]; if (!pi) throw new Error('paiement introuvable');
        await stripe(env, '/refunds', {payment_intent: pi, 'metadata[commande]': ref, 'metadata[motif]': 'retractation'}, 'retractation-' + ref); rembourse = true;
      } catch (e) { rembourse = e.code === 'charge_already_refunded'; }   // sinon : signalé dans la page de gestion
      if (rembourse) await demander(env, 'rembourse', {ref});
    }
    return json({...T, rembourse});
  }
  return erreur(404, 'route', 'Route inconnue');
}

/* opérations de l'objet durable (this = Comptes) : v:<commande> → vente ; r:<commande>, r:X<commande> ou r:?<n°> → rétractation, résiliation, à vérifier */
export const OPS_VENTE = {
  async frein(a) {
    const k = 'f:' + a.cle, L = (this.rates.get(k) || []).filter(t => t > a.t - 900000); if (L.length >= a.max) return {refus: 'trop_vite'};
    L.push(a.t); if (this.rates.size > 5000) this.rates.clear(); this.rates.set(k, L); return {};
  },
  /* reporte l'état de l'abonnement sur le code du client */
  async ranger(ref, v) {
    await this.s.put('v:' + ref, v); const c = await this.s.get('c:' + v.id); if (!c) return;
    c.abo = v.resilie || v.etat ? 'resilie' : 'actif'; c.jusqu = jourDe(v.jusqu); c.fin = jourDe(v.jusqu + (c.abo === 'actif' ? DELAI * 864e5 : 0)); if (v.etat) c.actif = false; await this.s.put('c:' + c.id, c);
  },
  async vendue(a) { const v = await this.s.get('v:' + a.ref); return v ? {jusqu: v.jusqu, etat: v.etat, resilie: v.resilie} : {}; },
  async livrer(a) {
    let v = await this.s.get('v:' + a.ref);
    if (!v) {
      const c = {id: crypto.randomUUID(), nom: a.ref, plafond: a.defaut, fin: '', actif: true, cree: a.t, h: a.h, bout: a.bout, mois: {}}; await this.s.put('c:' + c.id, c); await this.s.put('h:' + a.h, c.id);
      v = {id: c.id, sub: a.sub, facture: a.facture, mail: a.mail, paye: a.paye, centimes: a.centimes, cgv: a.cgv, accord: a.accord, jusqu: a.jusqu, resilie: false, etat: ''}; await this.ranger(a.ref, v);
    }
    return {jusqu: v.jusqu, etat: v.etat, resilie: v.resilie};
  },
  async suivre(a) {   // nouvelles de Stripe ; une commande rétractée ou arrêtée ne se rouvre pas
    const v = await this.s.get('v:' + a.ref); if (!v || v.etat) return {};
    if (a.jusqu > v.jusqu) v.jusqu = a.jusqu;
    if (a.resilie != null) v.resilie = a.resilie;
    if (a.arrete) { v.resilie = true; if (a.t < v.jusqu - 864e5) v.etat = 'arrete'; }   // arrêté avant la fin du mois payé (par le vendeur, ou paiement contesté)
    await this.ranger(a.ref, v); return {};
  },
  async noter(k, a, etat, type) { await this.s.put('r:' + (etat === 'a_verifier' ? '?' + crypto.randomUUID() : k), {ref: a.ref, nom: a.nom, mail: a.adr, date: a.t, etat, type}); },
  async retracter(a) {
    const v = await this.s.get('v:' + a.ref), bon = !!v && v.mail === a.mail, deja = bon && await this.s.get('r:' + a.ref);
    if (deja) return {date: deja.date, etat: deja.etat, sub: v.sub, facture: v.facture};   // deuxième envoi : même accusé, le remboursement est retenté s'il avait échoué
    const etat = !bon ? 'a_verifier' : a.t - v.paye > a.limite ? 'hors_delai' : 'a_rembourser';
    if (etat === 'a_rembourser') { v.etat = 'retracte'; await this.ranger(a.ref, v); }
    await this.noter(a.ref, a, etat, 'retractation');
    return {date: a.t, etat, ...(bon ? {sub: v.sub, facture: v.facture} : {})};
  },
  async rembourse(a) {
    const v = await this.s.get('v:' + a.ref); if (v) { v.etat = 'rembourse'; await this.ranger(a.ref, v); }
    const r = await this.s.get('r:' + a.ref); if (r) { r.etat = 'rembourse'; await this.s.put('r:' + a.ref, r); } return {};
  },
  async resilier(a) {
    const v = await this.s.get('v:' + a.ref); if (!v || v.mail !== a.mail) { await this.noter('', a, 'a_verifier', 'resiliation'); return {date: a.t, etat: 'a_verifier'}; }
    const k = 'X' + a.ref, deja = await this.s.get('r:' + k), etat = v.resilie || v.etat ? 'resilie' : 'a_resilier';
    if (!deja || etat === 'a_resilier' && deja.etat !== 'a_resilier') await this.noter(k, a, etat, 'resiliation');
    return {date: deja && (etat === 'resilie' || deja.etat === 'a_resilier') ? deja.date : a.t, etat, sub: v.sub, jusqu: v.jusqu};
  },
  async resilie(a) {
    const v = await this.s.get('v:' + a.ref); if (v) { v.resilie = true; await this.ranger(a.ref, v); }
    const r = await this.s.get('r:X' + a.ref); if (r) { r.etat = 'resilie'; await this.s.put('r:X' + a.ref, r); } return {};
  },
  async retractations() { return [...(await this.s.list({prefix: 'r:'}))].map(([k, r]) => ({k: k.slice(2), ...r})).sort((x, y) => y.date - x.date); },
  async classer(a) { const r = await this.s.get('r:' + a.id); if (!r) return {refus: 'introuvable'}; r.etat = 'classe'; await this.s.put('r:' + a.id, r); return {id: a.id}; }
};
