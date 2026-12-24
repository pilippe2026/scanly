/* =====================================================================
   SCANIBOOK V3.28 – IA ÉCONOME : UN SEUL POINT D'ENTRÉE POUR TOUTE L'IA
   Toute demande à l'IA passe par IA.ask(tâche, demande) (texte, images, JSON) ou par
   IA.web(tâche, consigne) (recherche web). gemini() et geminiWeb80() n'en sont plus que
   des alias. Chaque tâche a un niveau :
     eco    : tâches simples (code-barres, test, traduction, tomes parus, arbitrage…) → modèle léger
     vision : lecture de tranches, de photos et de couvertures → modèle principal
     std    : assistant, import de liste → modèle principal
     web    : recherche sur Internet → modèle principal + outil de recherche
   Fournisseur : Google Gemini pendant la bêta. Passer à Claude (Anthropic) = un seul réglage
   (Paramètres › Intelligence artificielle › Fournisseur), avec la clé dans l'application OU
   un serveur relais (la clé reste alors sur le serveur : outils/relais_ia.js).
   Jamais de montée de modèle en silence : le modèle principal est figé à la première
   utilisation ; en cas de refus (modèle retiré, quota du jour), SCANIBOOK ne passe qu'à un
   modèle de même famille ou moins cher, et le dit.
   Consommation visible (appels, jetons, coût estimé au tarif payant) et plafonds réglables :
   au-delà, les traitements en arrière-plan s'arrêtent ; une action demandée par vous
   demande confirmation.
   ===================================================================== */
'use strict';
const IA = {
  /* tâche : [niveau, arrière-plan (1) ou demandé par l'utilisateur (0), libellé] */
  TASKS: {
    'test': ['eco', 0, 'Test de connexion'],
    'etagere': ['vision', 0, 'Photos d’étagère'],
    'tranche': ['vision', 0, 'Identifier une tranche'],
    'tranche.auto': ['vision', 1, 'Tranches reconnues en fond'],
    'codebarre': ['eco', 0, 'Codes-barres'],
    'photo.livre': ['vision', 0, 'Texte d’une photo de livre'],
    'couv.lue': ['vision', 0, 'Couverture lue (ajout par ISBN)'],
    'dos.verif': ['eco', 1, 'Dos vérifiés en fond'],
    'isbn.ia': ['eco', 0, 'Fiche par ISBN'],
    'tomes': ['eco', 0, 'Tomes parus'],
    'tomes.auto': ['eco', 1, 'Alertes de parution'],
    'doublons': ['eco', 0, 'Recherche de doublons'],
    'resume': ['eco', 0, 'Résumés courts'],
    'traduction': ['eco', 0, 'Traduction des résumés'],
    'arbitrage': ['eco', 1, 'Notices comparées'],
    'enrichir': ['eco', 1, 'Fiches complétées en fond'],
    'assistant': ['std', 0, 'Assistant'],
    'import': ['std', 0, 'Import de liste'],
    'web': ['web', 0, 'Recherche web'],
    'web.fiche': ['web', 0, 'Fiche complète sur le web'],
    'web.isbn': ['web', 0, 'ISBN sur le web'],
    'web.pages': ['web', 0, 'Images relues sur les pages'],
    'web.auto': ['web', 1, 'Recherches web en fond'],
    'voix': ['voix', 0, 'Résumés lus à voix haute'],
    'autre': ['std', 0, 'Autres']
  },
  CLAUDE: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'],
  /* prix publics, dollars par million de jetons (entrée, sortie) ; recherche web : $ par requête */
  PRICE: [[/flash-lite-tts/, 1, 12], [/tts/, 1, 18], [/claude-haiku/, .10, .50], [/claude-sonnet/, 2, 10], [/claude-opus/, 4, 20], [/flash-lite/, .10, .40], [/flash/, .30, 2.50], [/pro/, 1.25, 10]],
  WEBP: {claude: .01, gemini: .035},
  USD_EUR: .92,
  flight: new Map(), told: new Set(), bg: 0
};
IA.level = t => (IA.TASKS[t] || IA.TASKS.autre)[0];
IA.isBg = t => !!(IA.TASKS[t] || IA.TASKS.autre)[1] || IA.bg > 0;
IA.label = t => (IA.TASKS[t] || IA.TASKS.autre)[2];
IA.provider = () => localStorage.getItem('scanly_ia_provider') === 'claude' ? 'claude' : 'gemini';
IA.relay = () => localStorage.getItem('scanly_ia_mode') === 'relais' ? String(localStorage.getItem('scanly_ia_relay') || '').trim().replace(/\/+$/, '') : '';
IA.ckey = () => (localStorage.getItem('scanly_claude_key') || '').trim();
/* l'IA est-elle utilisable ? (clé du fournisseur choisi, ou relais) */
/* V3.37 : jamais d'IA en mode enfant (js/96_v337.js) ; V3.40 : ni avant 18 ans (js/99_v340.js, IA réservée aux adultes) */
IA.minor = () => { try { return /^(teen|child)$/.test(localStorage.getItem('scanly_age340') || ''); } catch (e) { return false; } };
/* V3.42 : un profil enfant (js/101_v342.js) coupe toujours l'IA, même sans code parent */
IA.kid = () => { try { return localStorage.getItem('scanly_mode337') === 'kid' || IA.minor() || (typeof kidProf342 === 'function' && kidProf342()); } catch (e) { return false; } };
IA.ready = () => !IA.kid() && !!(IA.relay() || (IA.provider() === 'claude' ? IA.ckey() : (localStorage.getItem('scanly_key') || '').trim()));
IA.name = () => IA.provider() === 'claude' ? 'Claude' : 'Gemini';
IA.noKey = () => new Error(`Clé API ${IA.name()} manquante (⚙ Paramètres)`);

/* ---------- Modèles : jamais de montée en silence ---------- */
const fam328 = m => /claude-haiku|flash-lite/.test(m) ? 'eco' : /claude-opus|pro/.test(m) ? 'top' : 'main';
const ver328 = m => parseFloat((/(\d+(?:\.\d+)?)/.exec(String(m).replace(/^claude-\w+-/, '').replace(/-/g, '.')) || [])[1] || 0);
IA.cost = m => { const p = IA.PRICE.find(x => x[0].test(m)); return p ? p[1] + p[2] / 4 : 1; };
const stable328 = m => !/preview|exp|latest/.test(m);
const dead328 = m => typeof M81 !== 'undefined' && M81.dead && M81.dead.has(m);
/* modèle principal Gemini par défaut : le premier « flash » stable de la liste, figé ensuite (pas de suivi des nouveautés) */
IA.defMain = () => MODELS.find(m => fam328(m) === 'main' && stable328(m) && !dead328(m)) || MODELS[0];
IA.defEco = () => MODELS.find(m => fam328(m) === 'eco' && stable328(m) && !dead328(m)) || '';
IA.mainModel = () => {
  if (IA.provider() === 'claude') return localStorage.getItem('scanly_claude_model') || 'claude-sonnet-5-5';
  return localStorage.getItem('scanly_model') || IA.defMain();
};
IA.ecoModel = () => {
  if (IA.provider() === 'claude') return localStorage.getItem('scanly_claude_eco') || 'claude-haiku-5-5';
  const s = localStorage.getItem('scanly_model_eco'); if (s === 'main') return IA.mainModel();
  const m = s && !dead328(s) ? s : IA.defEco(); return m && IA.cost(m) <= IA.cost(IA.mainModel()) ? m : IA.mainModel();
};
IA.modelFor = task => IA.level(task) === 'eco' ? IA.ecoModel() : IA.mainModel();
/* remplaçant d'un modèle refusé : même famille (ou moins cher), jamais plus cher */
IA.fallbacks = model => {
  if (IA.provider() === 'claude') return [];
  const c = IA.cost(model), f = fam328(model);
  return MODELS.filter(m => m !== model && !dead328(m) && IA.cost(m) <= c + 1e-9)
    .sort((a, b) => (fam328(b) === f) - (fam328(a) === f) || IA.cost(b) - IA.cost(a) || (stable328(b) - stable328(a)));
};
/* un modèle plus récent de la même famille existe : on le signale, on ne bascule pas */
IA.newer = () => { if (IA.provider() === 'claude') return ''; const cur = IA.mainModel(), f = fam328(cur);
  return MODELS.find(m => m !== cur && fam328(m) === f && stable328(m) && ver328(m) > ver328(cur) && !dead328(m)) || ''; };
IA.pin = () => { if (IA.provider() === 'gemini' && !localStorage.getItem('scanly_model') && MODELS.length) localStorage.setItem('scanly_model', IA.defMain()); };

/* ---------- Consommation et plafonds ---------- */
const day328 = () => typeof today === 'function' ? today() : new Date().toISOString().slice(0, 10);
IA.usage = () => { try { return JSON.parse(localStorage.getItem('scanly_ia_usage') || '{}') || {}; } catch (e) { return {}; } };
IA.capDay = () => { const v = localStorage.getItem('scanly_ia_cap_jour'); return v == null ? 300 : Math.max(0, parseInt(v) || 0); };
IA.capMonth = () => { const v = localStorage.getItem('scanly_ia_cap_mois'); return v == null ? 5 : Math.max(0, parseFloat(String(v).replace(',', '.')) || 0); };
IA.sum = (from, to) => { const U = IA.usage(), s = {n: 0, bg: 0, i: 0, o: 0, w: 0, c: 0, t: {}};
  Object.keys(U).filter(d => d >= from && d <= to).forEach(d => { const x = U[d]; s.n += x.n || 0; s.bg += x.bg || 0; s.i += x.i || 0; s.o += x.o || 0; s.w += x.w || 0; s.c += x.c || 0;
    Object.entries(x.t || {}).forEach(([k, v]) => { const e = s.t[k] || (s.t[k] = [0, 0]); e[0] += v[0]; e[1] += v[1]; }); });
  return s; };
IA.today = () => { const d = day328(); return IA.sum(d, d); };
IA.month = () => { const d = day328(); return IA.sum(d.slice(0, 7) + '-01', d); };
IA.price = (model, i, o, w) => { const p = IA.PRICE.find(x => x[0].test(model)) || [0, .3, 2.5];
  return ((i * p[1] + o * p[2]) / 1e6 + w * (IA.WEBP[/^claude/.test(model) ? 'claude' : 'gemini'])) * IA.USD_EUR; };
IA.record = (task, model, i, o, w) => {
  const U = IA.usage(), d = day328(), x = U[d] || (U[d] = {n: 0, bg: 0, i: 0, o: 0, w: 0, c: 0, t: {}}), c = IA.price(model, i, o, w);
  x.n++; if (IA.isBg(task)) x.bg++; x.i += i; x.o += o; x.w += w; x.c = Math.round((x.c + c) * 1e6) / 1e6;
  const e = x.t[task] || (x.t[task] = [0, 0]); e[0]++; e[1] = Math.round((e[1] + c) * 1e6) / 1e6;
  Object.keys(U).sort().slice(0, -70).forEach(k => delete U[k]);
  try { localStorage.setItem('scanly_ia_usage', JSON.stringify(U)); } catch (er) {}
  IA.last = {task, model, i, o, w, c};
  try { window.dispatchEvent(new CustomEvent('scanly-ia', {detail: IA.last})); } catch (er) {}
};
/* plafond : null = OK, sinon le texte de la raison */
IA.over = task => {
  const T = IA.today(), M = IA.month(), cd = IA.capDay(), cm = IA.capMonth();
  if (cm > 0 && M.c >= cm) return `Plafond IA du mois atteint (≈ ${M.c.toFixed(2)} € sur ${cm} €)`;
  if (cd > 0 && T.n >= cd) return `Plafond IA du jour atteint (${T.n} appels sur ${cd})`;
  if (IA.isBg(task) && cd > 0 && T.n >= Math.ceil(cd * .7)) return `Plafond IA du jour atteint pour les traitements en fond (${T.n} appels sur ${cd})`;
  return null;
};
IA.gate = async task => {
  if (IA.kid()) throw new Error(T28(IA.minor() && localStorage.getItem('scanly_mode337') !== 'kid' ? 'L’intelligence artificielle est réservée aux 18 ans et plus.' : 'Le mode enfant n’utilise pas l’intelligence artificielle.'));
  const why = IA.over(task); if (!why) return;
  if (IA.isBg(task)) throw new Error(why + ' : reprise demain (Paramètres › Intelligence artificielle).');
  if (localStorage.getItem('scanly_ia_capok') === day328()) return;
  const ok = typeof ask312 === 'function' ? await ask312(`${T28(why)}. ${T28('Continuer quand même aujourd’hui ?')}`, {ok: 'Continuer'}) : window.confirm(why);
  if (!ok) throw new Error(why + '.');
  localStorage.setItem('scanly_ia_capok', day328());
};

/* ---------- Gemini ---------- */
IA.gemBase = () => IA.relay() ? IA.relay() + '/gemini' : 'https://generativelanguage.googleapis.com/v1beta';
IA.headers = extra => { const h = {'Content-Type': 'application/json', ...(extra || {})}; const t = localStorage.getItem('scanly_ia_relay_token');
  if (IA.relay()) { if (t) h['x-scanibook-relais'] = t; } return h; };
async function gemCall328(model, req, task) {
  const key = (localStorage.getItem('scanly_key') || '').trim();
  const body = {contents: [...(req.history || []), {role: 'user', parts: req.parts}], generationConfig: {temperature: req.web ? 0.1 : req.json ? 0.2 : 0.7}};
  if (req.json && !req.web) body.generationConfig.responseMimeType = 'application/json';
  if (req.web) body.tools = req.tools || [{google_search: {}}, {url_context: {}}];
  const tc = typeof thinkCfg === 'function' ? thinkCfg(model, req.web ? 'low' : req.think || 'off') : null; if (tc) body.generationConfig.thinkingConfig = tc;
  if (req.sys) body.systemInstruction = {parts: [{text: req.sys}]};
  const t0 = performance.now(); let r;
  try { r = await fetchT(`${IA.gemBase()}/models/${encodeURIComponent(model)}:generateContent`, {method: 'POST', headers: IA.headers(IA.relay() ? {} : {'x-goog-api-key': key}), body: JSON.stringify(body)}, req.timeout || 150000); }
  catch (e) { PERF.aiMs += performance.now() - t0; return {retry: true, err: e.name === 'AbortError' ? 'L\'IA met trop de temps à répondre' : 'Connexion à l\'IA impossible'}; }
  const d = await r.json().catch(() => ({})); PERF.aiCalls++; PERF.aiMs += performance.now() - t0;
  const msg = (d.error && d.error.message) || '';
  if (r.status === 429 || r.status >= 500) {
    if (r.status === 429 && /per ?day|PerDay|daily/i.test(msg)) return {next: true, err: 'Quota gratuit journalier atteint pour ' + model};
    const ri = (d.error && d.error.details || []).find(x => String(x['@type'] || '').includes('RetryInfo'));
    return {wait: Math.min(60000, ri ? parseFloat(ri.retryDelay) * 1000 + 500 : 3000), err: r.status === 429 ? 'Quota gratuit atteint, réessayez dans une minute.' : 'Service IA momentanément indisponible.'};
  }
  if (r.status === 400 && /thinking/i.test(msg) && tc && typeof noThink !== 'undefined') { noThink.add(model); return {again: true}; }
  if (r.status === 400 && req.web && body.tools.length > 1) { req.tools = [{google_search: {}}]; return {again: true}; }
  if (r.status === 404 || (r.status === 400 && /model/i.test(msg) && !/API key/i.test(msg))) return {next: true, dead: true, err: msg || model};
  if (!r.ok) throw new Error(msg || ('Erreur IA ' + r.status));
  const um = d.usageMetadata || {}, c = (d.candidates || [])[0] || {};
  IA.record(task, model, um.promptTokenCount || 0, (um.candidatesTokenCount || 0) + (um.thoughtsTokenCount || 0), req.web ? 1 : 0);
  const txt = ((c.content && c.content.parts) || []).filter(p => p.text && !p.thought).map(p => p.text).join('');
  const gm = c.groundingMetadata || {}, src = (gm.groundingChunks || []).map(x => x.web && (x.web.title || x.web.uri)).filter(Boolean);
  return {txt, src};
}

/* ---------- Voix naturelle (Gemini, V3.80) ----------
   Claude n'a pas de voix : la lecture passe par Gemini même si Claude est le fournisseur, tant qu'une clé Gemini est là.
   Le son arrive en morceaux PCM 16 bits, 24 kHz, mono (SSE) ; par un relais, en un seul WAV. 25 jetons par seconde de son.
   Tarifs du 1er janvier 2027 (moitié moins avant) : https://ai.google.dev/gemini-api/docs/pricing */
IA.VOIX = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
IA.voixOK = () => !IA.kid() && !VENTE379 && !!(IA.relay() ? IA.provider() === 'gemini' : (localStorage.getItem('scanly_key') || '').trim());
IA.voix = async function (texte, {voix, style, signal, morceau}) {
  if (!IA.voixOK()) throw IA.noKey();
  await IA.gate('voix'); if (signal.aborted) throw new Error('arrêt');
  const relais = !!IA.relay(); let last = '';   // pas de bandeau act332 : le bouton montre l'attente, et la fiche ne bouge pas sous le doigt
  for (const model of IA.VOIX) for (const avecStyle of [true, false]) {
    const part = {text: texte}; if (avecStyle && style) part.speechMetadata = {style};
    const body = {contents: [{role: 'user', parts: [part]}], generationConfig: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: voix}}}}};
    const ac = new AbortController(), stop = () => ac.abort(); signal.addEventListener('abort', stop);
    let garde = setTimeout(stop, 30000), octets = 0, um = null; const encore = () => { clearTimeout(garde); garde = setTimeout(stop, 30000); }; // 30 s sans rien recevoir : abandon
    const lire = d => { um = d.usageMetadata || um;
      ((((d.candidates || [])[0] || {}).content || {}).parts || []).forEach(p => { if (!p.inlineData || !p.inlineData.data) return;
        let u = Uint8Array.from(atob(p.inlineData.data), c => c.charCodeAt(0)); if (u[0] === 82 && u[1] === 73 && u[2] === 70 && u[3] === 70) u = u.slice(44); // en-tête WAV « RIFF »
        octets += u.length; morceau(u); }); };
    try {
      const r = await fetch(`${IA.gemBase()}/models/${model}:${relais ? 'generateContent' : 'streamGenerateContent?alt=sse'}`, {method: 'POST', signal: ac.signal, body: JSON.stringify(body),
        headers: IA.headers(relais ? {} : {'x-goog-api-key': (localStorage.getItem('scanly_key') || '').trim()})});
      PERF.aiCalls++;
      if (!r.ok) { const d = await r.json().catch(() => ({})), e = Array.isArray(d) ? d[0] : d; last = (e && e.error && e.error.message) || 'Erreur IA ' + r.status;
        if (r.status === 400 && avecStyle && !/API key/i.test(last)) continue;      // consigne de ton refusée : sans elle
        if (r.status === 404 || r.status === 429 || r.status >= 500) break;         // l'autre modèle a son propre quota
        throw new Error(last); }
      if (/event-stream/.test(r.headers.get('content-type') || '') && r.body) {
        const rd = r.body.getReader(), td = new TextDecoder(); let buf = '';
        for (;;) { const {done, value} = await rd.read(); encore(); buf += done ? td.decode() + '\n' : td.decode(value, {stream: true});
          let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (/^data:/.test(l)) { let d = null; try { d = JSON.parse(l.slice(5)); } catch (e) {} if (d) lire(d); } }
          if (done) break; }
      } else { const d = await r.json(); (Array.isArray(d) ? d : [d]).forEach(lire); }
      if (octets) return; last = 'Réponse IA vide'; break;
    } finally { clearTimeout(garde); signal.removeEventListener('abort', stop);
      if (octets) IA.record('voix', model, (um && um.promptTokenCount) || Math.ceil(texte.length / 4), Math.max((um && um.candidatesTokenCount) || 0, Math.ceil(octets / 48000 * 25)), 0); }
  }
  throw new Error(last || 'IA indisponible');
};

/* ---------- Claude (Anthropic) ---------- */
function claudeContent328(parts) {
  return (parts || []).map(p => {
    if (p.text != null) return {type: 'text', text: String(p.text)};
    if (p.inlineData) return {type: 'image', source: {type: 'base64', media_type: p.inlineData.mimeType || 'image/jpeg', data: p.inlineData.data}};
    if (p.fileData && p.fileData.fileUri) return {type: 'image', source: {type: 'url', url: p.fileData.fileUri}};
    return null;
  }).filter(Boolean).sort((a, b) => (a.type === 'text') - (b.type === 'text'));   // images d'abord, consigne ensuite
}
async function claudeCall328(model, req, task) {
  const key = IA.ckey(), relay = IA.relay();
  const msgs = [...(req.history || []).map(h => ({role: h.role === 'model' ? 'assistant' : 'user', content: claudeContent328(h.parts)})), {role: 'user', content: claudeContent328(req.parts)}];
  const sys = [req.sys, req.json || req.web ? 'Réponds uniquement par du JSON valide, sans texte autour ni balises de code.' : ''].filter(Boolean).join('\n');
  const body = {model, max_tokens: req.web ? 8000 : 4096, messages: msgs, output_config: {effort: IA.level(task) === 'eco' ? 'low' : 'medium'}};
  if (sys) body.system = sys;
  if (req.web) body.tools = [{type: 'web_search_20260318', name: 'web_search', max_uses: 5}, {type: 'web_fetch_20260318', name: 'web_fetch', max_uses: 5}];
  const url = relay ? relay + '/anthropic/v1/messages' : 'https://api.anthropic.com/v1/messages';
  const h = IA.headers({'anthropic-version': '2026-10-21'}); if (!relay) { h['x-api-key'] = key; h['anthropic-dangerous-direct-browser-access'] = 'true'; }
  let txt = '', src = [], wi = 0, i = 0, o = 0;
  for (let turn = 0; turn < 3; turn++) {
    const t0 = performance.now(); let r;
    try { r = await fetchT(url, {method: 'POST', headers: h, body: JSON.stringify(body)}, req.timeout || 150000); }
    catch (e) { PERF.aiMs += performance.now() - t0; return {retry: true, err: e.name === 'AbortError' ? 'L\'IA met trop de temps à répondre' : 'Connexion à l\'IA impossible'}; }
    const d = await r.json().catch(() => ({})); PERF.aiCalls++; PERF.aiMs += performance.now() - t0;
    const msg = (d.error && d.error.message) || '';
    if (r.status === 429 || r.status === 529 || r.status >= 500) return {wait: Math.min(60000, (parseFloat(r.headers.get('retry-after')) || 3) * 1000), err: r.status === 429 ? 'Limite de débit Claude atteinte, réessayez dans une minute.' : 'Service IA momentanément indisponible.'};
    if (r.status === 401 || r.status === 403) throw new Error('Clé API Claude refusée (⚙ Paramètres) : ' + msg);
    if (r.status === 404) return {next: true, err: msg || model};
    if (!r.ok) throw new Error(msg || ('Erreur IA ' + r.status));
    const u = d.usage || {}; i += (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0); o += u.output_tokens || 0;
    wi += (u.server_tool_use && u.server_tool_use.web_search_requests) || 0;
    (d.content || []).forEach(b => { if (b.type === 'text') txt += b.text; if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) b.content.forEach(x => x && (x.title || x.url) && src.push(x.title || x.url)); });
    if (d.stop_reason === 'refusal') { IA.record(task, model, i, o, wi); throw new Error('L’IA a refusé cette demande.'); }
    if (d.stop_reason !== 'pause_turn') break;
    body.messages = [...body.messages, {role: 'assistant', content: d.content}];   // recherche longue : on la laisse finir
  }
  IA.record(task, model, i, o, wi);
  return {txt, src};
}

/* ---------- Le point d'entrée ---------- */
function hash328(parts, extra) { let h = 5381; const s = (parts || []).map(p => p.text != null ? p.text : p.inlineData ? p.inlineData.data : p.fileData ? p.fileData.fileUri : '').join('|') + '|' + (extra || '');
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36) + ':' + s.length; }
IA.ask = async function (task, req = {}) {
  if (!IA.ready()) throw IA.noKey();
  const k = task + '|' + hash328(req.parts, (req.json ? 'j' : '') + (req.web ? 'w' : '') + (req.sys || '') + JSON.stringify(req.history || []).length);
  if (IA.flight.has(k)) return IA.flight.get(k);                       // même question déjà en cours : une seule requête
  const p = (async () => { const h = typeof act332 === 'function' ? act332(IA.label(task), {bg: IA.isBg(task)}) : null;   // V3.32 : visible le temps de la réponse
    try { return await IA.run(task, req); } finally { IA.flight.delete(k); if (h) h.end(); } })();
  IA.flight.set(k, p); return p;
};
IA.run = async function (task, req) {
  await IA.gate(task);
  const prov = IA.provider(), call = prov === 'claude' ? claudeCall328 : gemCall328;
  const uiLang = window.SCANLY_I18N && SCANLY_I18N.get ? SCANLY_I18N.get() : 'fr';
  const nl = {fr: 'French', en: 'English', es: 'Spanish', ko: 'Korean', de: 'German'}[uiLang] || 'French';
  const lr = uiLang === 'fr' ? '' : (req.json || req.web
    ? `Language rule: preserve all JSON keys, enum values, book titles, authors, series, publisher names and ISBNs exactly as required by the task or printed on the book. Do not translate identification metadata. Only free-form summaries, descriptions and explanatory prose should be written in ${nl}.`
    : `Respond in ${nl}. Keep book titles, author names, series and user-defined furniture names in their original language.`);
  const R = {...req, sys: [req.system, lr].filter(Boolean).join('\n')};
  const first = IA.modelFor(task); IA.pin();
  const chain = [first, ...IA.fallbacks(first)];
  let last = '';
  const end = req.limit ? Date.now() + req.limit : Infinity, slow = () => new Error(last || T28('L\'IA met trop de temps à répondre'));   // V3.71 : durée totale, essais et pauses compris
  for (let mi = 0; mi < chain.length; mi++) {
    const model = chain[mi];
    for (let a = 0; a < 4; a++) {
      if (Date.now() >= end - 500) throw slow();
      if (req.limit) R.timeout = Math.min(req.timeout || 150000, end - Date.now());   // même objet R : l'appel y note l'outil web refusé (R.tools)
      const res = await call(model, R, task);
      if (res.again) { a--; continue; }
      if (res.retry) { last = res.err; continue; }
      if (res.wait) { last = res.err; if (Date.now() + res.wait >= end) throw slow(); if (res.wait > 4000) toast(`${T28('Limite de débit de l’IA : pause de')} ${Math.round(res.wait / 1000)} s…`, Math.min(res.wait, 8000)); PERF.waitMs += res.wait; await sleep(res.wait); continue; }
      if (res.next) { last = res.err; if (res.dead && typeof markDead81 === 'function') markDead81(model, res.err); break; }
      if (mi > 0) IA.switched(first, model, last);
      if (!res.txt) throw new Error('Réponse IA vide');
      if (req.web) { let o = {}; try { o = parseJSON(res.txt); } catch (e) { throw new Error('Réponse IA illisible'); }
        return {o: o && typeof o === 'object' && !Array.isArray(o) ? o : {}, src: [...new Set(res.src || [])].slice(0, 5)}; }
      return req.json ? parseJSON(res.txt) : res.txt;
    }
    if (/journalier|clé|key/i.test(last) && IA.provider() === 'claude') break;
  }
  throw new Error(last || 'IA indisponible');
};
/* passage à un autre modèle : toujours dit, jamais vers un modèle plus cher */
IA.switched = (from, to, why) => {
  const k = from + '>' + to; if (IA.told.has(k)) return; IA.told.add(k);
  if (from === localStorage.getItem('scanly_model') && dead328(from)) localStorage.setItem('scanly_model', to);   // modèle retiré : remplacé par un équivalent
  toast(`${T28('Modèle IA')} « ${from} » ${T28('indisponible')}${why && /quota|journalier/i.test(why) ? ' (' + T28('quota du jour') + ')' : ''} : ${T28('SCANIBOOK utilise')} « ${to} » (${T28('même famille ou moins cher')}).`, 7000);
};
/* V3.71 : durée totale limitée (avant : 4 essais de 90 s par modèle, plusieurs minutes sans réponse) */
IA.web = async (task, prompt) => gemini([{text: prompt}], {task: task || 'web', web: true, json: true, timeout: task === 'web.auto' ? 60000 : 90000, limit: task === 'web.auto' ? 60000 : 120000});   // via gemini() : un remplacement de gemini() (tests, extensions) vaut pour tous les appels
/* traitement en arrière-plan : les appels comptent dans la part « fond » du plafond */
IA.inBg = async fn => { IA.bg++; try { return await fn(); } finally { IA.bg--; } };

/* ---------- Tâches partagées (une seule consigne par besoin) ---------- */
/* code-barres : d'abord le lecteur de l'appareil (gratuit), l'IA seulement s'il échoue */
async function readBarcode328(src) {
  try { if (typeof detect79 === 'function') { const img = typeof src === 'string' ? await srcToImg(src) : src;
    const codes = await detect79(img, {photo: true, formats: ['ean_13', 'ean_8', 'upc_a']});
    const c = codes.map(x => cleanIsbn(x.rawValue)).find(x => /^97[89]\d{10}$/.test(x)) || codes.map(x => cleanIsbn(x.rawValue)).find(x => x.length >= 10);
    if (c) return {isbn: c, src: 'appareil'}; } } catch (e) {}
  const data = typeof src === 'string' ? src : resize(src, 1280, .92);
  const o = await gemini([{text: 'Lis le code-barres EAN-13 / ISBN visible sur cette image (chiffres imprimés sous le code-barres, ou mention ISBN). Réponds en JSON {"isbn":"chiffres uniquement, ou null"}.'}, {inlineData: {mimeType: 'image/jpeg', data: data.split(',')[1]}}], {task: 'codebarre', json: true});
  return {isbn: cleanIsbn((o && o.isbn) || ''), src: 'IA'};
}
/* nombre de tomes parus : une seule consigne, réponses gardées 7 jours par série */
async function seriesTotals328(S, task = 'tomes') {
  let C = {}; try { C = JSON.parse(localStorage.getItem('scanly_tomes328') || '{}') || {}; } catch (e) {}
  const fresh = s => C[s.key] && Date.now() - C[s.key].t < 7 * 864e5, out = [], ask = [];
  S.forEach((s, i) => fresh(s) ? out.push({i, total: C[s.key].total, statut: C[s.key].statut}) : ask.push([s, i]));
  for (let j = 0; j < ask.length; j += 60) {
    const part = ask.slice(j, j + 60);
    const r = await gemini([{text: `Pour chaque série (édition française), indique le nombre de tomes parus À CE JOUR et son statut. Si tu ne sais pas, mets null. N'invente pas de tome à paraître.
JSON : [{"i":0,"total":nombre,"statut":"en cours|terminée"}]
Séries : ${JSON.stringify(part.map(([s], k) => ({i: k, serie: s.name, auteur: s.author, type: s.items[0] && s.items[0].type, tomes_connus: (s.meta && s.meta.total) || s.max || undefined})))}`}], {task, json: true});
    (Array.isArray(r) ? r : (r && r.series) || []).forEach(o => { const p = part[+o.i]; if (!p) return; const [s, i] = p;
      out.push({i, total: o.total, statut: o.statut}); if (parseInt(o.total)) C[s.key] = {t: Date.now(), total: parseInt(o.total), statut: o.statut || ''}; });
  }
  try { const K = Object.keys(C); if (K.length > 400) K.sort((a, b) => C[a].t - C[b].t).slice(0, K.length - 400).forEach(k => delete C[k]); localStorage.setItem('scanly_tomes328', JSON.stringify(C)); } catch (e) {}
  return out;
}
