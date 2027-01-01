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
    'autre': ['std', 0, 'Autres']
  },
  CLAUDE: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'],
  /* prix publics, dollars par million de jetons (entrée, sortie) ; recherche web : $ par requête */
  PRICE: [[/claude-haiku/, .10, .50], [/claude-sonnet/, 2, 10], [/claude-opus/, 4, 20], [/flash-lite/, .10, .40], [/flash/, .30, 2.50], [/pro/, 1.25, 10]],
  WEBP: {claude: .01, gemini: .035},
  USD_EUR: .92,
  flight: new Map(), told: new Set(), bg: 0
};
IA.level = t => (IA.TASKS[t] || IA.TASKS.autre)[0];
IA.isBg = t => t !== 'tranche' && (!!(IA.TASKS[t] || IA.TASKS.autre)[1] || IA.bg > 0);   // V4.49 : « Identifier avec l'IA » vient toujours d'un bouton, même si le fond travaille
IA.label = t => (IA.TASKS[t] || IA.TASKS.autre)[2];
IA.provider = () => VENTEIA488 || localStorage.getItem('scanly_ia_provider') === 'claude' ? 'claude' : 'gemini';
IA.relay = () => VENTEIA488 ? (EDITION400.serveur || location.origin) + EDITION400.relais : localStorage.getItem('scanly_ia_mode') === 'relais' ? String(localStorage.getItem('scanly_ia_relay') || '').trim().replace(/\/+$/, '') : '';
/* V4.0 : édition vendue = code d'accès du client, jamais de clé */
IA.code = () => (localStorage.getItem('scanly_ia_relay_token') || '').trim();
IA.ckey = () => VENTEIA488 ? '' : (localStorage.getItem('scanly_claude_key') || '').trim();
/* l'IA est-elle utilisable ? (clé du fournisseur choisi, ou relais) */
/* V3.37 : jamais d'IA en mode enfant (js/96_v337.js) ; V3.40 : ni avant 18 ans (js/99_v340.js, IA réservée aux adultes) */
IA.minor = () => { try { return /^(teen|child)$/.test(localStorage.getItem('scanly_age340') || ''); } catch (e) { return false; } };
/* V3.42 : un profil enfant (js/101_v342.js) coupe toujours l'IA, même sans code parent */
IA.kid = () => { try { return localStorage.getItem('scanly_mode337') === 'kid' || IA.minor() || (typeof kidProf342 === 'function' && kidProf342()); } catch (e) { return false; } };
/* V4.63 : accord avant le premier envoi à l'IA (fenêtre et réglage : js/158_v463.js). Un accord par destinataire (Google, Anthropic), gardé sur cet appareil.
   'oui' ; 'non' = refusé, l'IA est coupée partout comme sans clé ; '' = pas encore demandé, IA.gate pose la question avant d'envoyer. */
IA.accords = () => { try { return JSON.parse(localStorage.getItem('scanly_accord463') || '{}') || {}; } catch (e) { return {}; } };
IA.accord = () => { const v = IA.accords()[IA.provider()]; return !v ? '' : v === 'non' ? 'non' : 'oui'; };
IA.refus = () => !IA.kid() && IA.accord() === 'non';
IA.refusWhy = () => T28('Vous avez refusé l’envoi à l’IA. Pour changer d’avis : Paramètres › Intelligence artificielle.');
IA.ready = () => !IA.kid() && !IA.refus() && !!(VENTEIA488 ? IA.code() : IA.relay() || (IA.provider() === 'claude' ? IA.ckey() : (localStorage.getItem('scanly_key') || '').trim()));
IA.name = () => IA.provider() === 'claude' ? 'Claude' : 'Gemini';
/* V4.14 : l'IA coupée par l'âge ou le mode enfant le dit (avant : « Clé API manquante », même avec une clé enregistrée) */
IA.kidWhy = () => T28(IA.minor() && localStorage.getItem('scanly_mode337') !== 'kid' ? 'L’intelligence artificielle est réservée aux 18 ans et plus. L’âge du lecteur se règle dans Plus › Ma famille.' : 'Le mode enfant n’utilise pas l’intelligence artificielle.');
IA.why = s => IA.kid() ? IA.kidWhy() : IA.refus() ? IA.refusWhy() : T28(s);
IA.noKey = () => new Error(IA.kid() ? IA.kidWhy() : IA.refus() ? IA.refusWhy() : VENTEIA488 ? T28('Code d’accès à l’IA manquant (Paramètres)') : `Clé API ${IA.name()} manquante (Paramètres)`);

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
  if (VENTEIA488) return 'claude-sonnet-5-5';
  if (IA.provider() === 'claude') return localStorage.getItem('scanly_claude_model') || 'claude-sonnet-5-5';
  return localStorage.getItem('scanly_model') || IA.defMain();
};
IA.ecoModel = () => {
  if (VENTEIA488) return 'claude-haiku-5-5';
  if (IA.provider() === 'claude') return localStorage.getItem('scanly_claude_eco') || 'claude-haiku-5-5';
  const s = localStorage.getItem('scanly_model_eco'); if (s === 'main') return IA.mainModel();
  const m = s && !dead328(s) ? s : IA.defEco(); return m && IA.cost(m) <= IA.cost(IA.mainModel()) ? m : IA.mainModel();
};
/* V4.60 : formule gratuite (quota du jour déjà rencontré) : 20 demandes par jour environ pour le modèle principal, 500 pour le léger. Les lectures de fond prennent le léger. */
IA.gratuit = () => IA.provider() === 'gemini' && (localStorage.getItem('scanly_gratuit460') === '1' || Object.keys(IA.quotas()).length > 0);
IA.modelFor = task => IA.level(task) === 'eco' || (IA.level(task) === 'vision' && IA.isBg(task) && IA.gratuit()) ? IA.ecoModel() : IA.mainModel();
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
IA.capDay = () => { const v = VENTEIA488 ? null : localStorage.getItem('scanly_ia_cap_jour'); return v == null ? 300 : Math.max(0, parseInt(v) || 0); };
IA.capMonth = () => { if (VENTEIA488) return 0; const v = localStorage.getItem('scanly_ia_cap_mois'); return v == null ? 5 : Math.max(0, parseFloat(String(v).replace(',', '.')) || 0); };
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
/* V4.0 : le serveur a répondu « forfait épuisé » (jusqu'à la fin du mois) ou « en pause » (une heure) */
IA.stop = () => { const v = localStorage.getItem('scanly_ia_stop400') || ''; return v === new Date().toISOString().slice(0, 7) || +v > Date.now(); };
/* plafond : null = OK, sinon le texte de la raison */
IA.over = task => {
  if (VENTEIA488 && /^web/.test(task || '') && natif463() && AB497.v.etat === 'essai') return T28('La recherche sur le web par l’IA fait partie de l’abonnement.');   // V4.97
  if (VENTEIA488 && IA.stop() && IA.isBg(task)) return T28(+localStorage.getItem('scanly_ia_stop400') ? 'L’IA est en pause' : 'Forfait IA du mois épuisé');   // le serveur l'a dit : le fond n'insiste pas
  const T = IA.today(), M = IA.month(), cd = IA.capDay(), cm = IA.capMonth();
  if (cm > 0 && M.c >= cm) return `Plafond IA du mois atteint (≈ ${M.c.toFixed(2)} € sur ${cm} €)`;
  if (cd > 0 && T.n >= cd) return `Plafond IA du jour atteint (${T.n} appels sur ${cd})`;
  if (IA.isBg(task) && cd > 0 && T.n >= Math.ceil(cd * .7)) return `Plafond IA du jour atteint pour les traitements en fond (${T.n} appels sur ${cd})`;
  return null;
};
IA.gate = async task => {
  if (IA.kid()) throw new Error(IA.kidWhy());
  if (IA.accord() !== 'oui' && !await accorder463(IA.isBg(task))) throw new Error(IA.refusWhy());   // V4.63 : rien ne part sans accord
  const why = IA.over(task); if (!why) return;
  if (IA.isBg(task)) throw new Error(why + (VENTEIA488 && IA.stop() ? '.' : ' : reprise demain (Paramètres › Intelligence artificielle).'));
  if (localStorage.getItem('scanly_ia_capok') === day328()) return;
  const ok = typeof ask312 === 'function' ? await ask312(`${T28(why)}. ${T28('Continuer quand même aujourd’hui ?')}`, {ok: 'Continuer'}) : window.confirm(why);
  if (!ok) throw new Error(why + '.');
  localStorage.setItem('scanly_ia_capok', day328());
};

/* ---------- V4.54 : quota du jour épuisé chez Google ----------
   Google ne l'écrit pas dans le message (« You exceeded your current quota ») mais dans les détails (quotaId …PerDay…) : LibraID le prenait
   pour une limite à la minute et redemandait sans fin. Chaque modèle a son propre quota ; tous se rechargent à minuit, heure du Pacifique.
   Un modèle épuisé n'est plus demandé : les autres prennent le relais ; s'il n'en reste aucun, le fond attend la recharge sans rien envoyer.
   Une action de l'utilisateur redonne sa chance à un modèle au bout d'une heure (clé changée de formule), ou tout de suite s'il n'en reste aucun. */
const QUOTA454 = 'scanly_ia_quota454';
IA.recharge = (now = Date.now()) => {
  try { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: 'America/Los_Angeles', hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric'}).formatToParts(now).map(x => [x.type, +x.value]));
    return now + (86400 - (p.hour % 24) * 3600 - p.minute * 60 - p.second + 120) * 1000; }
  catch (e) { return now + 6 * 36e5; }
};
const cle454 = () => hash328([], (localStorage.getItem('scanly_key') || '').trim() + IA.relay());   // autre clé = autre quota (la clé elle-même n'est pas recopiée)
IA.quotas = () => { try { const q = JSON.parse(localStorage.getItem(QUOTA454) || '{}'); return q && q.cle === cle454() && q.m ? q.m : {}; } catch (e) { return {}; } };
const nomQ454 = (model, web) => model + (web ? '|web' : '');
IA.epuise = (model, task, web) => { const Q = IA.quotas(), now = Date.now();
  return [Q[model], web && Q[nomQ454(model, 1)]].some(x => x && now < (IA.isBg(task) ? x.fin : Math.min(x.fin, x.at + 36e5))); };
IA.quotaFin = () => Math.max(0, ...Object.values(IA.quotas()).map(x => x.fin).filter(t => t > Date.now()));
IA.quotaDit = () => { const h = new Date(IA.quotaFin() || IA.recharge()); return `Quota IA journalier de Google atteint : il se recharge à ${String(h.getHours()).padStart(2, '0')}:${String(h.getMinutes() < 5 ? 0 : h.getMinutes()).padStart(2, '0')}`; };
IA.noteQuota = (model, web, det) => {
  try { localStorage.setItem('scanly_gratuit460', '1'); } catch (e) {}
  const m = IA.quotas(), n = nomQ454(model, web && !/generate_content/.test(det)), neuf = !(m[n] && m[n].fin > Date.now()); m[n] = {at: Date.now(), fin: IA.recharge()};
  try { localStorage.setItem(QUOTA454, JSON.stringify({cle: cle454(), m})); } catch (e) {}
  if (neuf && n === IA.mainModel() && typeof toast === 'function') toast(IA.quotaDit() + '. D’ici là, un modèle plus léger prend le relais tant qu’il le peut.', 8000);
};
IA.quotaOk = (model, web) => { const m = IA.quotas(); if (!m[model] && !m[nomQ454(model, 1)]) return; delete m[model]; if (web) delete m[nomQ454(model, 1)];
  try { localStorage.setItem(QUOTA454, JSON.stringify({cle: cle454(), m})); } catch (e) {} };

/* ---------- Gemini ---------- */
IA.gemBase = () => IA.relay() ? IA.relay() + '/gemini' : 'https://generativelanguage.googleapis.com/v1beta';
IA.headers = extra => { const h = {'Content-Type': 'application/json', ...(extra || {})}; const t = localStorage.getItem('scanly_ia_relay_token');
  if (IA.relay()) { if (t) h['x-scanibook-relais'] = t; } return h; };
async function gemCall328(model, req, task) {
  const key = (localStorage.getItem('scanly_key') || '').trim();
  const body = {contents: [...(req.history || []), {role: 'user', parts: req.parts}], generationConfig: {temperature: req.web ? 0.1 : req.json ? 0.2 : 0.7}};
  if (req.vite && !/^gemini-[12]\b/.test(model)) delete body.generationConfig.temperature;   // V4.49 : Google déconseille une valeur basse à partir de Gemini 3 (réponses en boucle)
  if (req.json && !req.web) body.generationConfig.responseMimeType = 'application/json';
  if (req.web) body.tools = req.tools || [{google_search: {}}, {url_context: {}}];
  const tc = typeof thinkCfg === 'function' ? thinkCfg(model, req.web ? 'low' : req.think || 'off') : null; if (tc) body.generationConfig.thinkingConfig = tc;
  if (req.sys) body.systemInstruction = {parts: [{text: req.sys}]};
  const t0 = performance.now(), flux = req.flux && !IA.relay(); let r;   // V4.59 : réponse reçue au fil de l'eau
  try { r = await fetchT(`${IA.gemBase()}/models/${encodeURIComponent(model)}:${flux ? 'streamGenerateContent?alt=sse' : 'generateContent'}`, {method: 'POST', headers: IA.headers(IA.relay() ? {} : {'x-goog-api-key': key}), body: JSON.stringify(body)}, req.timeout || 150000); }
  catch (e) { PERF.aiMs += performance.now() - t0; return {retry: true, err: e.name === 'AbortError' ? 'L\'IA met trop de temps à répondre' : 'Connexion à l\'IA impossible'}; }
  const sse = flux && r.ok && r.body && /event-stream/.test(r.headers.get('content-type') || '');
  let d = sse ? await fil459(r, req, t0 + (req.timeout || 150000)) : await r.json().catch(() => ({})); if (Array.isArray(d)) d = d[0] || {}; PERF.aiCalls++; PERF.aiMs += performance.now() - t0;
  if (d.coupe) return {retry: true, err: d.err};
  const msg = (d.error && d.error.message) || '';
  if (r.status === 429 || r.status >= 500) {
    const vio = (d.error && d.error.details || []).flatMap(x => x.violations || []).filter(v => /per ?day/i.test(v.quotaId || ''));
    if (r.status === 429 && (vio.length || /per ?day|daily/i.test(msg))) { IA.noteQuota(model, !!req.web, vio.map(v => v.quotaMetric || '').join() || 'generate_content'); return {next: true, epuise: true, err: 'Quota gratuit journalier atteint pour ' + model}; }
    const ri = (d.error && d.error.details || []).find(x => String(x['@type'] || '').includes('RetryInfo'));
    return {wait: Math.min(60000, ri ? parseFloat(ri.retryDelay) * 1000 + 500 : 3000), err: r.status === 429 ? 'Quota gratuit atteint, réessayez dans une minute.' : 'Service IA momentanément indisponible.'};
  }
  if (r.status === 400 && /thinking/i.test(msg) && tc) { refus459(model, tc); return {again: true}; }
  if (r.status === 400 && req.web && body.tools.length > 1) { req.tools = [{google_search: {}}]; return {again: true}; }
  if (r.status === 404 || (r.status === 400 && /model/i.test(msg) && !/API key/i.test(msg))) return {next: true, dead: true, err: msg || model};
  if (!r.ok) throw new Error(msg || ('Erreur IA ' + r.status));
  IA.quotaOk(model, !!req.web);
  const um = d.usageMetadata || {}, c = (d.candidates || [])[0] || {};
  IA.record(task, model, um.promptTokenCount || 0, (um.candidatesTokenCount || 0) + (um.thoughtsTokenCount || 0), req.web ? 1 : 0);
  const txt = ((c.content && c.content.parts) || []).filter(p => p.text && !p.thought).map(p => p.text).join('');
  const gm = c.groundingMetadata || {}, src = (gm.groundingChunks || []).map(x => x.web && (x.web.title || x.web.uri)).filter(Boolean);
  return {txt, src};
}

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
  const body = {model, max_tokens: req.web ? 8000 : 4096, messages: msgs, output_config: {effort: IA.level(task) === 'eco' || req.eco ? 'low' : 'medium'}};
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
    if (VENTEIA488 && !r.ok) {   // V4.0 : messages du serveur de SCANIBOOK (vente/serveur.mjs)
      const ty = (d.error && d.error.type) || '';
      if (ty === 'essai_fini' && natif463()) { finEssai497(); throw new Error(T28(msg)); }   // V4.97
      if (r.status === 402) { localStorage.setItem('scanly_ia_stop400', ty === 'forfait_epuise' ? new Date().toISOString().slice(0, 7) : String(Date.now() + 36e5)); throw new Error(T28(msg)); }
      if ((r.status === 401 || r.status === 403) && natif463()) { fermer497('termine'); maj497(); suivre497(true).then(maj497, () => {}); throw new Error(T28('Votre abonnement est terminé.')); }   // un renouvellement pas encore connu rouvre l'accès
      if (r.status === 401 || r.status === 403) { localStorage.setItem('scanly_ia_stop400', String(Date.now() + 36e5)); throw new Error(T28(msg)); }
    }
    if (r.status === 429 || r.status === 529 || r.status >= 500) return {wait: Math.min(60000, (parseFloat(r.headers.get('retry-after')) || 3) * 1000), err: r.status === 429 && !VENTEIA488 ? 'Limite de débit Claude atteinte, réessayez dans une minute.' : 'Service IA momentanément indisponible.'};
    if (r.status === 401 || r.status === 403) throw new Error('Clé API Claude refusée (Paramètres) : ' + msg);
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
  const p = (async () => { const h = typeof act332 === 'function' && !(req.vite && req.vite.texte) ? act332(IA.label(task), {bg: !!(IA.TASKS[task] || IA.TASKS.autre)[1]}) : null;   /* IA.bg : jugé par act332 (V4.34) */   // V3.32 : visible le temps de la réponse
    try { return await (req.vite ? IA.vite(task, req) : IA.run(task, req)); } finally { IA.flight.delete(k); if (h) h.end(); } })();
  IA.flight.set(k, p); return p;
};
/* V4.49 : lecture à durée bornée. Le modèle principal est interrogé d'abord ; s'il tarde (relais ms) ou se dit saturé (503, quota), un
   second modèle plus léger lit la même image en parallèle. La réponse du modèle principal est toujours prise ; celle du second seulement si
   elle est sûre (note ≥ bon), sinon on attend le premier jusqu'à la limite. Avant : 4 essais par modèle, jusqu'à 150 s chacun.
   req.vite = {relais, limite, bon, note(réponse) → 0…1, patience, fin}. V4.59 : à « limite », on prend ce qu'on a ; si on n'a rien, on ne coupe plus :
   on attend jusqu'à « fin » (V.lent le dit à l'écran), et à « fin » ce qui est déjà arrivé (req.flux) est rendu. */
IA.lentAt = 0;   // dernière fois que le modèle principal a tardé : pendant 5 min, les deux partent ensemble
IA.second = task => { const m = task ? IA.modelFor(task) : IA.mainModel(), e = IA.ecoModel(); return e !== m ? e : IA.fallbacks(m)[0] || ''; };
/* V4.60 : modèles à interroger pour une lecture, du plus prompt au plus lent : léger, principal, autre léger, puis les autres */
IA.file = task => { const m = IA.mainModel(), L = [...new Set([IA.ecoModel(), m, ...MODELS.filter(x => fam328(x) === 'eco' && stable328(x)), ...IA.fallbacks(m)])].filter(x => x && !dead328(x)), ok = L.filter(x => !IA.epuise(x, task)); return ok.length ? ok : [m]; };
IA.trace = [];   // demandes de la dernière analyse : modèle, durée, issue
/* V4.60 : course (req.vite.course). Le premier modèle part seul ; à chaque refus, réponse trop faible ou silence de « course » ms, le suivant part à côté.
   La première réponse sûre gagne ; à « limite », la meilleure ; s'il n'y en a aucune, on attend jusqu'à « fin ». */
IA.course = async function (task, req) {
  await IA.gate(task); IA.pin();
  const V = req.vite, L = IA.file(task), user = !IA.isBg(task), t0 = Date.now(), fin = V.fin || V.limite; if (user) IA.presse++;
  try {
    return await new Promise((ok, ko) => {
      let act = 0, i = 0, best = null, bn = -1, err = null, fini = false, T = 0, F = 0;
      const end = (f, v) => { if (fini) return; fini = true; clearTimeout(T); clearTimeout(F); f(v); };
      const stop = () => { if (best) return end(ok, best.o); const p = req.flux && req.flux.reste ? req.flux.reste() : []; p.length ? end(ok, p) : end(ko, err || new Error(T28('L\'IA met trop de temps à répondre'))); };
      const go = () => {
        clearTimeout(T); if (fini) return; if (i >= L.length) { if (!act) stop(); return; }
        const m = L[i++]; let vu = false; const suite = () => { if (!vu) { vu = true; go(); } }; act++;
        if (V.dit && i > 1) try { V.dit(); } catch (e) {}
        T = setTimeout(suite, V.course);
        IA.run(task, {...req, model: m, ...(fam328(m) === 'eco' ? {think: 'off', eco: true} : {}), garde: true, lent: suite, mort: () => fini, limit: Math.max(1000, fin - (Date.now() - t0))}).then(o => {
          const n = V.note ? V.note(o) : 1; act--; if (n > bn) { bn = n; best = {o}; }
          if (n >= V.bon || Date.now() - t0 >= V.limite) return end(ok, best.o); suite(); if (!act && i >= L.length) stop();
        }, e => { act--; if (!err || /quota/i.test(err.message)) err = e; suite(); if (!act && i >= L.length) stop(); });
      };
      F = setTimeout(() => { if (best || fin <= V.limite) return stop(); F = setTimeout(stop, fin - V.limite); if (V.lent) try { V.lent(); } catch (e) {} }, V.limite);
      go();
    });
  } finally { if (user) IA.presse--; }
};
IA.vite = async function (task, req) {
  if (req.vite.texte) return IA.parle(task, req);
  if (req.vite.course && IA.provider() === 'gemini') return IA.course(task, req);
  await IA.gate(task);
  const V = req.vite, eco = IA.second(task), user = !IA.isBg(task), t0 = Date.now(); IA.pin();
  if (user) IA.presse++;
  try {
    return await new Promise((ok, ko) => {
      let left = eco ? 2 : 1, best = null, sur = false, tiers = V.fin && IA.file(task).find(m => m !== eco && m !== IA.modelFor(task)) || '', enPanne = false,   // V4.59 : tiers = troisième modèle, seulement si le second refuse pendant que le premier tarde
        err = null, lance = false, fini = false, T = 0, L = 0;
      const end = (f, v) => { if (fini) return; fini = true; clearTimeout(T); clearTimeout(L); f(v); };
      const stop = e => { if (best) return end(ok, best.o); const p = req.flux && req.flux.reste ? req.flux.reste() : []; p.length ? end(ok, p) : end(ko, e || new Error(T28('L\'IA met trop de temps à répondre'))); };   // V4.59 : ce qui est arrivé n'est jamais jeté
      const go = (extra, premier) => IA.run(task, {...req, ...extra, garde: true, mort: () => fini, limit: Math.max(1000, (V.fin || V.limite) - (Date.now() - t0))}).then(o => {
        if (premier) { if (Date.now() - t0 < V.relais && !lance) IA.lentAt = 0; return end(ok, o); }
        const n = V.note ? V.note(o) : 1; best = {o}; if (n < V.bon && !(V.fin && Date.now() - t0 >= V.limite)) return;
        const reste = (V.patience || 0) - (Date.now() - t0); if (enPanne || reste <= 0) return end(ok, o);   // V4.51 : bonne réponse du second modèle, le principal garde la priorité jusqu'à « patience »
        sur = true; setTimeout(() => end(ok, o), reste);
      }).catch(e => { if (premier || !err) err = e; if (premier) { enPanne = true; if (sur) end(ok, best.o); else relais(); }
        else if (!best && !enPanne && !fini) { const t = tiers; tiers = ''; if (t) { left++; go({model: t, think: 'off', eco: true}, false); } } }).then(() => { if (--left <= 0) stop(err); });
      const relais = () => { if (lance || fini || !eco) return; lance = true; clearTimeout(T); IA.lentAt = Date.now(); if (V.dit) try { V.dit(); } catch (e) {} go({model: eco, think: 'off', eco: true}, false); };
      L = setTimeout(() => { if (best || !(V.fin > V.limite)) return stop(); L = setTimeout(stop, V.fin - V.limite); if (V.lent) try { V.lent(); } catch (e) {} }, V.limite);
      if (eco) T = setTimeout(relais, Date.now() - IA.lentAt < 3e5 ? 0 : V.relais);
      go({lent: () => { enPanne = true; if (sur) end(ok, best.o); else relais(); }}, true);
    });
  } finally { if (user) IA.presse--; }
};
/* V4.73 : réponse écrite, montrée au fil de l'eau (assistant). req.vite = {texte(t), signal, relais, silence, fin}. Un modèle part ; muet « relais » ms
   ou refusé, le suivant part à côté. Le premier qui écrit garde la parole, les autres s'arrêtent ; s'il se fige « silence » ms ou se coupe, le suivant reprend.
   Rend {txt, part} ; part = réponse incomplète (arrêtée, ou plus aucun modèle). Formule gratuite : le modèle léger d'abord (le principal y met 20 à 120 s). */
IA.parle = async function (task, req) {
  await IA.gate(task); IA.pin();
  const V = req.vite, gem = IA.provider() === 'gemini', f = gem ? IA.file(task) : [IA.mainModel()], m0 = IA.mainModel(), t0 = Date.now(),
    L = (!IA.gratuit() && f.includes(m0) ? [m0, ...f.filter(m => m !== m0)] : f).slice(0, 4);
  IA.presse++;
  try {
    return await new Promise((ok, ko) => {
      let act = 0, i = 0, parle = 0, best = '', err = null, fini = false, T = 0, F = 0;
      const end = (g, v) => { if (fini) return; fini = true; clearTimeout(T); clearTimeout(F); g(v); };
      const stop = () => best ? end(ok, {txt: best, part: true}) : end(ko, err || new Error(T28('L\'IA met trop de temps à répondre')));
      const dit = (id, t) => { if (fini || !t || (parle ? parle !== id : t.length <= best.length)) return; parle = id; if (t === best) return; best = t; clearTimeout(T); T = setTimeout(() => { parle = 0; go(); }, V.silence); V.texte(t); };
      const go = () => {
        clearTimeout(T); if (fini) return; if (i >= L.length) { if (!act) stop(); return; }
        const m = L[i++], id = i; let vu = false; const suite = () => { if (vu || fini || (parle && parle !== id)) return; vu = true; if (parle === id) parle = 0; go(); }; act++;
        T = setTimeout(() => { if (m === m0) IA.lentAt = Date.now(); suite(); }, m === m0 && Date.now() - IA.lentAt < 3e5 ? 0 : V.relais);
        IA.run(task, {...req, model: m, ...(!gem || fam328(m) === 'eco' ? {think: 'off', eco: true} : {}), garde: true, lent: suite, flux: t => dit(id, t), mort: () => fini || (parle && parle !== id), limit: Math.max(1000, V.fin - (Date.now() - t0))})
          .then(t => { act--; if (!parle || parle === id) end(ok, {txt: t}); }, e => { act--; if (fini || (parle && parle !== id)) return; if (!err || /quota/i.test(err.message)) err = e; const suivant = !vu || parle === id || !act; vu = true; if (parle === id) parle = 0; if (suivant) go(); });
      };
      F = setTimeout(stop, V.fin);
      if (V.signal) { if (V.signal.aborted) return stop(); V.signal.addEventListener('abort', stop); }
      go();
    });
  } finally { IA.presse--; }
};
const user460 = t => !IA.isBg(t);
IA.presse = 0;   // lectures demandées par l'utilisateur en cours : le fond attend (même quota par minute)
/* V4.79 : durée de chaque sorte de demande, en ms : [totale, un essai]. Vaut pour toute demande qui ne fixe pas la sienne (req.limit, req.vite). Avant, une
   demande sans limite pouvait refaire 4 essais par modèle, plusieurs minutes, et un corps de réponse interrompu en route n'était jamais abandonné. */
const DUREE479 = {test: [30000, 30000], codebarre: [40000, 25000], 'photo.livre': [60000, 40000], 'couv.lue': [45000, 30000], 'isbn.ia': [60000, 40000], traduction: [45000, 30000], resume: [60000, 40000],
  etagere: [180000, 150000], import: [180000, 180000], enrichir: [150000, 90000], autre: [90000, 60000]};
/* l'appel lui-même est borné : fetchT ne surveille que l'arrivée des en-têtes, pas la lecture de la réponse */
function borne479(p, ms) { let t; return Promise.race([p, new Promise(ok => { t = setTimeout(() => ok({retry: true, err: 'L\'IA met trop de temps à répondre'}), ms); })]).finally(() => clearTimeout(t)); }
IA.run = async function (task, req) {
  if (!req.garde) await IA.gate(task);
  for (let i = 0; i < 100 && IA.presse > 0 && IA.isBg(task); i++) await sleep(250);
  const prov = IA.provider(), call = prov === 'claude' ? claudeCall328 : gemCall328;
  const uiLang = window.SCANLY_I18N && SCANLY_I18N.get ? SCANLY_I18N.get() : 'fr';
  const nl = {fr: 'French', en: 'English', es: 'Spanish', ko: 'Korean', de: 'German'}[uiLang] || 'French';
  const lr = uiLang === 'fr' ? '' : (req.json || req.web
    ? `Language rule: preserve all JSON keys, enum values, book titles, authors, series, publisher names and ISBNs exactly as required by the task or printed on the book. Do not translate identification metadata. Only free-form summaries, descriptions and explanatory prose should be written in ${nl}.`
    : `Respond in ${nl}. Keep book titles, author names, series and user-defined furniture names in their original language.`);
  const R = {...req, sys: [req.system, lr].filter(Boolean).join('\n')};
  const first = req.model || IA.modelFor(task); IA.pin();
  let chain = req.model ? [first] : [first, ...IA.fallbacks(first)];
  if (req.vite && !req.model) { const e = IA.second(task); chain = chain.filter((m, i) => !i || (m !== e && fam328(m) !== 'eco')); }   // le second modèle (léger) est déjà interrogé à côté
  const web = !!req.web, vide = m => prov === 'gemini' && IA.epuise(m, task, web), reste = chain.filter(m => !vide(m));   // V4.54
  if (!reste.length && IA.isBg(task)) throw new Error(IA.quotaDit());
  chain = reste.length ? reste : [first];   // tout est épuisé, demande de l'utilisateur : un seul essai
  const vite = !!req.vite, tour = chain.length; if (vite) chain = [...chain, ...chain];   // V4.49 : un modèle saturé n'est pas redemandé 4 fois, on passe au suivant ; deux tours au plus
  let pause = 0;
  let last = '', quota = 0, autre = 0;
  const D = DUREE479[task] || DUREE479.autre, duree = req.limit || D[0], tour1 = req.limit ? req.timeout || 150000 : Math.min(req.timeout || 150000, D[1]);   // V4.79 : aucune demande sans durée totale
  const end = Date.now() + duree, slow = () => new Error(last || T28('L\'IA met trop de temps à répondre'));   // V3.71 : durée totale, essais et pauses compris
  for (let mi = 0; mi < chain.length; mi++) {
    const model = chain[mi]; if ((vite && mi >= tour && dead328(model)) || (mi && vide(model))) continue;
    if (vite && mi === tour) { if (Date.now() + pause >= end) throw slow(); await sleep(Math.max(1000, pause)); }
    for (let a = 0; a < 4; a++) {
      if (Date.now() >= end - 500 || (req.mort && req.mort())) throw slow();   // mort : l'autre modèle a déjà répondu
      R.timeout = Math.min(tour1, end - Date.now());   // même objet R : l'appel y note l'outil web refusé (R.tools)
      const tr = {m: model, t: Date.now(), task}; if (user460(task)) { IA.trace.push(tr); if (IA.trace.length > 30) IA.trace.shift(); }
      const res = await borne479(call(model, R, task), R.timeout + 1000); tr.ms = Date.now() - tr.t; tr.s = res.txt ? 'ok' : res.err || (res.again ? 'réglage refusé' : 'vide');
      if (res.again) { a--; continue; }
      if (res.epuise) quota++; else if (!res.txt) autre++;
      if (res.retry) { last = res.err; if (req.lent) req.lent(); if (vite) break; continue; }
      if (res.wait) { last = res.err; if (req.lent) req.lent(); if (vite) { pause = Math.max(pause, res.wait); break; } if (Date.now() + res.wait >= end) throw slow(); if (res.wait > 4000) toast(`${T28('Limite de débit de l’IA : pause de')} ${Math.round(res.wait / 1000)} s…`, Math.min(res.wait, 8000)); PERF.waitMs += res.wait; await sleep(res.wait); continue; }
      if (res.next) { last = res.err; if (req.lent) req.lent(); if (res.dead && typeof markDead81 === 'function') markDead81(model, res.err); break; }
      if (mi > 0 && !req.model && model !== first && !IA.epuise(first, task, web)) IA.switched(first, model, last);
      if (!res.txt) throw new Error('Réponse IA vide');
      if (req.web) { let o = {}; try { o = parseJSON(res.txt); } catch (e) { throw new Error('Réponse IA illisible'); }
        return {o: o && typeof o === 'object' && !Array.isArray(o) ? o : {}, src: [...new Set(res.src || [])].slice(0, 5)}; }
      if (req.flux && req.json) return lit459(res.txt);
      return req.json ? parseJSON(res.txt) : res.txt;
    }
    if (/journalier|clé|key/i.test(last) && IA.provider() === 'claude') break;
  }
  throw new Error(quota && !autre ? IA.quotaDit() : last || 'IA indisponible');
};
/* passage à un autre modèle : toujours dit, jamais vers un modèle plus cher */
IA.switched = (from, to, why) => {
  const k = from + '>' + to; if (IA.told.has(k)) return; IA.told.add(k);
  if (from === localStorage.getItem('scanly_model') && dead328(from)) localStorage.setItem('scanly_model', to);   // modèle retiré : remplacé par un équivalent
  toast(`${T28('Modèle IA')} « ${from} » ${T28('indisponible')}${why && /quota|journalier/i.test(why) ? ' (' + T28('quota du jour') + ')' : ''} : ${T28('LibraID utilise')} « ${to} » (${T28('même famille ou moins cher')}).`, 7000);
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
  const fresh = s => C[s.key] && C[s.key].nature && Date.now() - C[s.key].t < 7 * 864e5, out = [], ask = [];
  S.forEach((s, i) => fresh(s) ? out.push({...C[s.key], i}) : ask.push([s, i]));
  for (let j = 0; j < ask.length; j += 60) {
    const part = ask.slice(j, j + 60);
    const r = await gemini([{text: `Pour chaque nom relevé dans le champ « Série » d'une bibliothèque (édition française), indique d'abord sa nature :
- "serie" : des tomes ou des livres qui se suivent ou partagent les mêmes personnages ou le même univers (roman, BD, manga, comics, jeunesse) ;
- "collection" : une collection d'éditeur ou scolaire qui réunit des œuvres sans lien (Classico Collège, Folio Junior, Que sais-je ?) ;
- "ouvrage" : dictionnaire, encyclopédie, manuel, guide ou ouvrage de référence, même en plusieurs volumes. Dans le doute : "serie".
Pour une "serie" seulement : total = nombre de tomes de la série PRINCIPALE parus À CE JOUR ; dernier = titre exact de ce dernier tome (ou « Tome N » si les tomes n'ont pas de titre propre) ; hors_serie = titres qui ne sont PAS des tomes (pièce de théâtre, scénario, préquelle, série dérivée, coffret, guide), 6 au plus.
Si tu ne sais pas, mets null. N'invente pas de tome à paraître.
JSON : [{"i":0,"nature":"serie|collection|ouvrage","total":nombre ou null,"dernier":"… ou null","statut":"en cours|terminée","hors_serie":["…"]}]
Séries : ${JSON.stringify(part.map(([s], k) => ({i: k, serie: s.name, auteur: s.author, type: s.items[0] && s.items[0].type, exemples: s.items.filter(b => !b.wish && b.title).slice(0, 3).map(b => b.title), tomes_connus: (s.meta && s.meta.total) || s.max || undefined})))}`}], {task, json: true});
    (Array.isArray(r) ? r : (r && r.series) || []).forEach(o => { const p = part[+o.i]; if (!p) return; const [s, i] = p;
      const x = {total: parseInt(o.total) || 0, statut: o.statut || '', nature: o.nature || '', dernier: String(o.dernier || '').slice(0, 120), hs: (Array.isArray(o.hors_serie) ? o.hors_serie : []).filter(Boolean).slice(0, 6).map(t => String(t).slice(0, 120))};
      out.push({...x, i}); if (x.nature) C[s.key] = {...x, t: Date.now()}; });
  }
  try { const K = Object.keys(C); if (K.length > 400) K.sort((a, b) => C[a].t - C[b].t).slice(0, K.length - 400).forEach(k => delete C[k]); localStorage.setItem('scanly_tomes328', JSON.stringify(C)); } catch (e) {}
  return out;
}
