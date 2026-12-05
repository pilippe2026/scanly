/* =====================================================================
   SCANIBOOK V2.81 – MODÈLES GEMINI À JOUR, DOS DÉTOURÉ, ZOOM 800 %
   1. Modèles IA : la liste est lue directement chez Google avec votre clé (modèles
      réellement disponibles pour vous, mise à jour chaque jour). Un modèle refusé
      (« no longer available », « not found »…) est retiré tout seul et le suivant est
      utilisé. Paramètres › Modèle propose cette liste.
      La recherche web (V2.80) ne s'arrêtait plus au premier refus du modèle « thinking »
      ou d'un outil : elle essaie chaque modèle disponible et affiche l'erreur utile.
   2. « Photographier les codes-barres » : la photo n'est gardée comme 4e de couverture
      qu'une fois le livre détouré (cadre donné par l'IA) : plus de sol ni de pieds.
   3. Vue bibliothèque : zoom jusqu'à 800 % (ZMAX81 dans 01_base.js).
   ===================================================================== */
'use strict';
const t81 = s => (typeof T28 === 'function' ? T28(s) : s);
const M81 = {dead: new Set(), loading: null};
try { JSON.parse(localStorage.getItem('scanly_dead81') || '[]').forEach(m => M81.dead.add(m)); } catch (e) {}
const DEADRX81 = /no longer available|not found|is not supported for generatecontent|deprecated|has been discontinued|unsupported model/i;
function markDead81(model, msg) {
  if (!model || M81.dead.has(model)) return; M81.dead.add(model);
  try { localStorage.setItem('scanly_dead81', JSON.stringify([...M81.dead].slice(-30))); } catch (e) {}
  const i = MODELS.indexOf(model); if (i >= 0 && MODELS.length > 1) MODELS.splice(i, 1);
  if (localStorage.getItem('scanly_model') === model && MODELS[0]) localStorage.setItem('scanly_model', MODELS[0]);
  console.warn('SCANIBOOK V2.81 modèle retiré', model, msg);
}
/* toutes les requêtes Gemini passent par fetchT : un modèle refusé est retiré tout seul */
{ const ft0 = fetchT;
  fetchT = async function (url, opts, ms) {
    const r = await ft0.apply(this, arguments);
    try {
      const m = /generativelanguage\.googleapis\.com\/v1beta\/models\/([^:/?]+):generateContent/.exec(String(url));
      if (m && (r.status === 404 || r.status === 400)) { const d = await r.clone().json().catch(() => ({})), msg = (d.error && d.error.message) || '';
        if (r.status === 404 || DEADRX81.test(msg)) markDead81(decodeURIComponent(m[1]), msg); }
    } catch (e) {}
    return r;
  }; }
/* rang : version la plus récente d'abord, « flash » avant « flash-lite » avant « pro » */
function rankModel81(id) {
  const v = parseFloat((/gemini-(\d+(?:\.\d+)?)/.exec(id) || [])[1] || 0), fam = /flash-lite/.test(id) ? 1 : /flash/.test(id) ? 0 : /pro/.test(id) ? 2 : 3;
  return -v * 10 + fam + (/preview|exp/.test(id) ? 5 : 0);
}
async function models81(force) {
  if (!cfg.key || !navigator.onLine) return MODELS;
  let c = null; try { c = JSON.parse(localStorage.getItem('scanly_models81') || 'null'); } catch (e) {}
  if (!force && c && c.k === String(cfg.key).slice(-6) && Date.now() - c.t < 864e5 && c.list && c.list.length) { apply81(c.list); return MODELS; }
  if (M81.loading) return M81.loading;
  M81.loading = (async () => {
    try {
      const r = await fetchT('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', {headers: {'x-goog-api-key': cfg.key}}, 10000);
      if (!r.ok) return MODELS;
      const d = await r.json(), list = (d.models || [])
        .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map(m => String(m.name || '').replace(/^models\//, ''))
        .filter(id => /^gemini-\d/.test(id) && !/embedding|tts|image|live|audio|native|robotics|computer|learnlm|aqa|thinking-exp/i.test(id))
        .sort((a, b) => rankModel81(a) - rankModel81(b));
      if (list.length) { localStorage.setItem('scanly_models81', JSON.stringify({t: Date.now(), k: String(cfg.key).slice(-6), list})); apply81(list); }
    } catch (e) {} finally { M81.loading = null; }
    return MODELS;
  })();
  return M81.loading;
}
function apply81(list) {
  const ok = list.filter(m => !M81.dead.has(m)); if (!ok.length) return;
  MODELS.splice(0, MODELS.length, ...ok.slice(0, 8));
  const cur = localStorage.getItem('scanly_model');
  if (cur && !MODELS.includes(cur)) { localStorage.setItem('scanly_model', MODELS[0]); if (!M81.told) { M81.told = true; setTimeout(() => toast(`${t81('Modèle IA')} « ${cur} » ${t81('indisponible : SCANIBOOK utilise')} « ${MODELS[0]} ».`, 6000), 400); } }
}
setTimeout(() => { models81().catch(() => {}); }, 2500);

/* ---------- recherche web : chaque modèle disponible, sans s'arrêter au premier refus ---------- */
geminiWeb80 = async function (prompt) {
  if (!cfg.key) throw new Error(t81('Clé API Gemini manquante (⚙ Paramètres)'));
  await models81().catch(() => {});
  const errs = [];
  const order = [cfg.model, ...MODELS.filter(m => m !== cfg.model)].filter(m => m && !M81.dead.has(m));
  for (const model of order) {
    for (const tools of [[{google_search: {}}, {url_context: {}}], [{google_search: {}}]]) {
      const body = {contents: [{role: 'user', parts: [{text: prompt}]}], tools, generationConfig: {temperature: 0.1}};
      let r; try { r = await fetchT(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': cfg.key}, body: JSON.stringify(body)}, 90000); }
      catch (e) { errs.push(t81('Connexion à l’IA impossible')); break; }
      const d = await r.json().catch(() => ({})), msg = (d.error && d.error.message) || ''; WEB80.calls++;
      if (r.status === 429) { errs.push(/day|daily|PerDay/i.test(msg) ? t81('Quota journalier atteint pour') + ' ' + model : t81('Quota atteint pour') + ' ' + model); break; }
      if (M81.dead.has(model)) break;                                   // retiré par fetchT : modèle suivant
      if (r.status === 400 && tools.length > 1) continue;               // url_context refusé : recherche seule
      if (!r.ok) { errs.push(model + ' : ' + (msg || ('HTTP ' + r.status))); break; }
      const c = (d.candidates || [])[0] || {}, txt = ((c.content && c.content.parts) || []).filter(p => p.text && !p.thought).map(p => p.text).join('');
      if (!txt) { errs.push(model + ' : ' + t81('réponse vide')); continue; }
      const gm = c.groundingMetadata || {}, src = (gm.groundingChunks || []).map(x => x.web && (x.web.title || x.web.uri)).filter(Boolean);
      let o = {}; try { o = parseJSON(txt); } catch (e) { errs.push(model + ' : ' + t81('réponse illisible')); continue; }
      return {o: o && typeof o === 'object' && !Array.isArray(o) ? o : {}, src: [...new Set(src)].slice(0, 5)};
    }
  }
  throw new Error(errs[0] || t81('Aucun modèle Gemini disponible avec cette clé (Paramètres › Modèle).'));
};

/* ---------- Paramètres : la liste réelle des modèles ---------- */
if (typeof openSettings === 'function') {
  const os0 = openSettings;
  openSettings = function () {
    const r = os0.apply(this, arguments);
    const fill = () => { const sel = $('#pModel'); if (!sel) return; const cur = cfg.model;
      sel.innerHTML = MODELS.map(m => `<option ${m === cur ? 'selected' : ''} data-no-i18n>${esc(m)}</option>`).join('') + (MODELS.includes(cur) ? '' : `<option selected data-no-i18n>${esc(cur)}</option>`); };
    try { fill(); models81(true).then(fill).catch(() => {}); } catch (e) {}
    return r;
  };
}

/* ---------- dos du livre détouré (cadre donné par l'IA) ---------- */
async function crop81(url, box) {
  if (!url || !Array.isArray(box) || box.length !== 4) return null;
  let [y0, x0, y1, x1] = box.map(Number); if (![y0, x0, y1, x1].every(isFinite)) return null;
  if (y1 < y0) [y0, y1] = [y1, y0]; if (x1 < x0) [x0, x1] = [x1, x0];
  const img = await srcToImg(url), W = img.naturalWidth, H = img.naturalHeight;
  const m = 10; y0 = Math.max(0, y0 - m) / 1000 * H; y1 = Math.min(1000, y1 + m) / 1000 * H; x0 = Math.max(0, x0 - m) / 1000 * W; x1 = Math.min(1000, x1 + m) / 1000 * W;
  const w = x1 - x0, h = y1 - y0;
  if (w < W * .2 || h < H * .2 || w * h < W * H * .08) return null;            // cadre trop petit : pas un livre entier
  const ar = h / w; if (ar < .8 || ar > 2.4) return null;                       // une 4e de couverture est en hauteur
  const s = Math.min(1, 900 / h), c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
  c.getContext('2d').drawImage(img, x0, y0, w, h, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .88);
}

/* ---------- Styles ---------- */
(function () { const s = document.createElement('style'); s.id = 'css81';
  s.textContent = '.ck79 .bk81{width:38px;height:54px;object-fit:cover;border-radius:3px;box-shadow:0 1px 3px rgba(0,0,0,.3)}.ck79[hidden]{display:none!important}';
  document.head.appendChild(s); })();

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore81 = themes51;
  themes51 = function () {
    const T = themesBefore81(), all = T.flatMap(t => t.topics || []);
    for (const p of all) {
      if (p.k79 && p.steps && p.steps[1] && !/détouré/.test(p.steps[1].x)) { p.steps[1].x = p.steps[1].x.replace('« Appliquer à la fiche »', 'La photo du dos n’est proposée comme 4e de couverture qu’une fois le livre détouré (sans le fond). « Appliquer à la fiche »'); p.v = [...new Set([...(p.v || []), '2.81'])]; }
      if (p.k80 && p.steps && p.steps[0] && !/modèle/.test(p.steps[0].x)) { p.steps[0].x += ' SCANIBOOK utilise les modèles Gemini réellement ouverts à votre clé (liste lue chez Google, mise à jour chaque jour) et passe au suivant si l’un est refusé.'; p.v = [...new Set([...(p.v || []), '2.81'])]; }
    }
    if (!all.some(p => p.k81)) {
      const room = T.find(t => (t.topics || []).some(p => /zoom/.test(p.kw || '') && !/zoom3d/.test(p.kw || ''))) || T[0];
      room.topics.push({k81: true, t: 'Zoomer dans la bibliothèque', s: 'Jusqu’à 800 %', v: ['2.81'], kw: 'zoom zoomer agrandir 800 loupe pincer molette bibliotheque piece etagere',
        steps: [{x: 'Pincez avec deux doigts (ou molette, touches + et −, boutons + et − en bas) : la vue bibliothèque grossit maintenant jusqu’à 800 % pour lire les plus petites tranches.', sel: ['#zoomLbl', '#viewport']}]});
    }
    return T;
  };
}
