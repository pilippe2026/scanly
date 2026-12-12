/* =====================================================================
   SCANIBOOK – SERVEUR RELAIS IA (modèle, V3.27)
   À quoi ça sert : pour la version publique, la clé API (Claude ou Gemini) ne doit pas être
   dans l'application. Ce petit serveur la garde et transmet les demandes de SCANIBOOK.
   Dans l'application : Paramètres › Intelligence artificielle › Connexion « Serveur relais »,
   adresse du relais (ex. https://scanibook-ia.mon-compte.workers.dev) et code d'accès.
   Déploiement (Cloudflare Workers, offre gratuite) :
     1. Créer un Worker, coller ce fichier.
     2. Variables secrètes : ANTHROPIC_KEY (clé Claude) et/ou GEMINI_KEY (clé Google),
        RELAIS_CODE (le code d'accès saisi dans l'application), ORIGINE (ex. https://pilippe2026.github.io).
     3. Facultatif : un espace KV « QUOTA » pour limiter les appels par jour et par code (MAX_JOUR).
   Routes : /anthropic/v1/messages → api.anthropic.com ; /gemini/models/... → generativelanguage.googleapis.com
   ===================================================================== */
export default {
  async fetch(req, env) {
    const origin = env.ORIGINE || '*';
    const cors = {'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'content-type, anthropic-version, x-scanibook-relais', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin'};
    if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
    if (req.method !== 'POST') return new Response('POST seulement', {status: 405, headers: cors});
    const code = req.headers.get('x-scanibook-relais') || '';
    if (env.RELAIS_CODE && code !== env.RELAIS_CODE) return new Response(JSON.stringify({error: {message: 'Code d’accès au relais refusé'}}), {status: 403, headers: {...cors, 'content-type': 'application/json'}});
    if (env.QUOTA && env.MAX_JOUR) {   // plafond d'appels par jour et par code
      const k = new Date().toISOString().slice(0, 10) + ':' + code, n = +(await env.QUOTA.get(k) || 0);
      if (n >= +env.MAX_JOUR) return new Response(JSON.stringify({error: {message: 'Quota journalier du relais atteint (per day)'}}), {status: 429, headers: {...cors, 'content-type': 'application/json'}});
      await env.QUOTA.put(k, String(n + 1), {expirationTtl: 172800});
    }
    const u = new URL(req.url), body = await req.text();
    let target, headers = {'content-type': 'application/json'};
    if (u.pathname === '/anthropic/v1/messages') {
      target = 'https://api.anthropic.com/v1/messages';
      headers['x-api-key'] = env.ANTHROPIC_KEY; headers['anthropic-version'] = req.headers.get('anthropic-version') || '2026-10-21';
    } else if (u.pathname.startsWith('/gemini/models/')) {
      target = 'https://generativelanguage.googleapis.com/v1beta' + u.pathname.slice('/gemini'.length);
      headers['x-goog-api-key'] = env.GEMINI_KEY;
    } else return new Response('Route inconnue', {status: 404, headers: cors});
    const r = await fetch(target, {method: 'POST', headers, body});
    return new Response(r.body, {status: r.status, headers: {...cors, 'content-type': 'application/json'}});
  }
};
