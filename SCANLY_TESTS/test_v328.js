// SCANIBOOK V3.28 – test : IA unique (Gemini simulé + Claude simulé), plafond, fiche web unique, lot AUTO84, Paramètres
const {start, check, failures} = require('./harness.js');
const app = process.argv[2];
(async () => {
  const H = await start({viewport: {width: 1280, height: 900}});
  const calls = [];
  H.st.mock = {
    'generativelanguage.googleapis.com': async (r, u) => {
      if (/\/models\?/.test(u.pathname + u.search) || /\/models$/.test(u.pathname)) return r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({models: [
        {name: 'models/gemini-3.9-flash', supportedGenerationMethods: ['generateContent']}, {name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent']}, {name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent']}]})});
      const body = JSON.parse(r.request().postData() || '{}'), model = decodeURIComponent(u.pathname.split('/models/')[1].split(':')[0]);
      const txt = (body.contents.slice(-1)[0].parts.find(p => p.text) || {}).text || '';
      calls.push({p: 'g', model, web: !!body.tools, txt: txt.slice(0, 80), imgs: body.contents.slice(-1)[0].parts.filter(p => p.inlineData).length});
      let out = '{"ok":true}';
      if (/^Réponds uniquement : OK/.test(txt)) out = 'OK';
      if (/Pour éviter une autre recherche sur ce même livre/.test(txt)) out = JSON.stringify({isbn: '9782070612758', pages: [{page: 'https://x.fr/p', site: 'X', image: 'https://x.fr/c.jpg'}], titre: 'Le Livre Test', auteur: 'Ana Test', editeur: 'Éd. Test', isbn13_papier: '9782070612758', nb_pages: 123, pages_web: [{page: 'https://x.fr/p', site: 'X', couverture: 'https://x.fr/c.jpg', dos: 'https://x.fr/d.jpg'}]});
      if (/^Identifie \d+ livres/.test(txt)) { const n = +/^Identifie (\d+)/.exec(txt)[1]; out = JSON.stringify({livres: Array.from({length: n}, (_, k) => ({k: k + 1, lu: 'TITRE ' + (k + 1), titre: 'Titre ' + (k + 1), auteur: 'A', confiance: .9}))}); }
      return r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({candidates: [{content: {parts: [{text: out}]}}], usageMetadata: {promptTokenCount: 1000, candidatesTokenCount: 200}})});
    },
    'api.anthropic.com': async r => {
      const h = r.request().headers(), body = JSON.parse(r.request().postData() || '{}');
      calls.push({p: 'c', model: body.model, key: h['x-api-key'], dang: h['anthropic-dangerous-direct-browser-access'], web: !!body.tools, effort: body.output_config && body.output_config.effort, imgs: (body.messages.slice(-1)[0].content || []).filter(x => x.type === 'image').length});
      return r.fulfill({status: 200, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: JSON.stringify({content: [{type: 'text', text: '{"isbn":"9782070612758"}'}], stop_reason: 'end_turn', usage: {input_tokens: 500, output_tokens: 50}})});
    },
    'relais.test': async (r, u) => { calls.push({p: 'relay', path: u.pathname, tok: r.request().headers()['x-scanibook-relais'], key: r.request().headers()['x-api-key']});
      return r.fulfill({status: 200, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: JSON.stringify({content: [{type: 'text', text: 'OK'}], stop_reason: 'end_turn', usage: {input_tokens: 10, output_tokens: 2}})}); }
  };
  await H.ctx.addInitScript(() => { localStorage.setItem('scanly_key', 'AIzaTEST'); });
  await H.open(app, 3000);
  const p = H.page;
  check(await p.evaluate(() => VERSION >= '3.28'), 'version >= 3.28');
  check(await p.evaluate(() => typeof IA === 'object' && typeof IA.ask === 'function'), 'point d’entrée IA unique');
  // modèle léger pour le test, principal figé
  await p.evaluate(() => gemini([{text: 'Réponds uniquement : OK'}], {task: 'test'}));
  let last = calls.slice(-1)[0];
  check(/flash-lite/.test(last.model), 'tâche simple → modèle léger', last.model);
  const pinned = await p.evaluate(() => localStorage.getItem('scanly_model'));
  check(pinned && !/lite/.test(pinned), 'modèle principal figé à la 1re utilisation', pinned);
  await p.evaluate(() => { MODELS.unshift('gemini-9.9-flash'); });
  check(await p.evaluate(() => IA.mainModel()) === pinned, 'nouveau modèle publié : pas de montée en silence');
  check(await p.evaluate(() => IA.newer()) === 'gemini-9.9-flash', 'nouveau modèle signalé', await p.evaluate(() => IA.newer()));
  check(await p.evaluate(() => IA.fallbacks(localStorage.getItem('scanly_model')).every(m => IA.cost(m) <= IA.cost(localStorage.getItem('scanly_model')))), 'remplaçants jamais plus chers');
  // consommation
  const u = await p.evaluate(() => IA.today());
  check(u.n >= 1 && u.i >= 1000 && u.c > 0, 'consommation comptée (appels, jetons, coût)', JSON.stringify({n: u.n, i: u.i, c: u.c}));
  // dédoublonnage en vol
  const n0 = calls.length;
  await p.evaluate(() => Promise.all([gemini([{text: 'même question'}], {task: 'autre', json: true}), gemini([{text: 'même question'}], {task: 'autre', json: true})]));
  check(calls.length - n0 === 1, 'deux demandes identiques simultanées = un seul appel', calls.length - n0);
  // fiche web unique : 4 recherches sur le même livre = 1 appel
  const n1 = calls.length;
  const res = await p.evaluate(async () => {
    const b = {title: 'Le Livre Test', author: 'Ana Test', isbn: ''}; const D = desc86(b);
    const a = await geminiWeb80(`Trouve sur le web la PREMIÈRE DE COUVERTURE de ce livre : ${JSON.stringify(D)}.\nx`);
    const c = await geminiWeb80(`Trouve sur le web la QUATRIÈME DE COUVERTURE (le dos, le verso, « back cover ») de ce livre : ${JSON.stringify(D)}.\nx`);
    const d = await geminiWeb80(`Retrouve sur le web l'IDENTITÉ EXACTE de ce livre (édition papier), y compris en autoédition ou chez un petit éditeur : ${JSON.stringify(D)}.\nx`);
    const e = await geminiWeb80(`Recherche sur le web (site de l'éditeur, Fnac, Cultura, Decitre, Leslibraires.fr, Amazon.fr, BnF…) le livre  : ${JSON.stringify({isbn: null, titre: b.title, auteur: b.author})}.\nx`);
    const f = await geminiWeb80(`Trouve sur le web la PREMIÈRE DE COUVERTURE de ce livre : ${JSON.stringify(D)}.\nx`);   // nouvel essai : vraie recherche
    return {a: a.o, c: c.o, d: d.o, e: e.o, cached: [a, c, d, e, f].map(x => !!x.cached328)};
  });
  check(calls.length - n1 === 2, 'couverture + dos + identité + fiche = 1 recherche web (+1 pour un nouvel essai)', calls.length - n1);
  check(res.a.pages[0].image === 'https://x.fr/c.jpg' && res.c.pages[0].dos === 'https://x.fr/d.jpg' && res.d.isbn13_papier === '9782070612758' && res.e.pages === 123, 'chaque fonction reçoit sa partie de la fiche web');
  // lot AUTO84
  const n2 = calls.length;
  const lot = await p.evaluate(async () => {
    const mk = i => { const c = document.createElement('canvas'); c.width = 30; c.height = 300; const x = c.getContext('2d'); x.fillStyle = '#' + (i * 3) + '06'; x.fillRect(0, 0, 30, 300); return newBook({title: '', unknown: true, spineImg: c.toDataURL('image/jpeg', .8)}); };
    const L = [mk(1), mk(2), mk(3), mk(4)]; const R = await identifyMany49(L, 'tranche.auto');
    return {n: R.size, trust: [...R.values()].filter(r => r.trust).length};
  });
  check(calls.length - n2 === 1 && lot.n === 4 && lot.trust === 4, '4 tranches en fond = 1 seule demande', JSON.stringify({calls: calls.length - n2, ...lot, imgs: calls.slice(-1)[0].imgs}));
  // plafond : fond bloqué, action utilisateur confirmée
  await p.evaluate(() => localStorage.setItem('scanly_ia_cap_jour', '3'));
  const bg = await p.evaluate(() => gemini([{text: 'x fond'}], {task: 'tranche.auto', json: true}).then(() => 'ok', e => e.message));
  check(/Plafond/.test(bg), 'plafond atteint : traitement en fond arrêté', bg);
  const fg = await p.evaluate(() => gemini([{text: 'x main'}], {task: 'autre', json: true}).then(() => 'ok', e => e.message));
  check(fg === 'ok', 'plafond atteint : action demandée continue après confirmation', fg);
  await p.evaluate(() => localStorage.setItem('scanly_ia_cap_jour', '300'));
  // code-barres : une seule consigne, partagée
  check(await p.evaluate(() => typeof readBarcode328 === 'function' && !/Lis le code-barres/.test(String(openBarcode))), 'code-barres : consigne unique partagée');
  // ISBN de mémoire supprimé
  check(await p.evaluate(() => !/Donne l'ISBN-13 de l'édition française/.test(String(coverFor21 || '') + [...document.scripts].map(s => s.src).join())), 'plus d’ISBN « de mémoire » dans la recherche de couverture');
  // Claude avec clé
  await p.evaluate(() => { localStorage.setItem('scanly_ia_provider', 'claude'); localStorage.setItem('scanly_claude_key', 'sk-ant-TEST'); });
  const o = await p.evaluate(() => gemini([{text: 'isbn ?'}], {task: 'codebarre', json: true}));
  last = calls.slice(-1)[0];
  check(o.isbn === '9782070612758' && last.p === 'c' && last.model === 'claude-haiku-5-5' && last.key === 'sk-ant-TEST' && last.dang === 'true' && last.effort === 'low', 'Claude (clé) : Haiku pour les tâches simples', JSON.stringify(last));
  await p.evaluate(() => gemini([{text: 'tranche'}, {inlineData: {mimeType: 'image/jpeg', data: '/9j/'}}], {task: 'tranche', json: true}));
  last = calls.slice(-1)[0];
  check(last.model === 'claude-sonnet-5-5' && last.imgs === 1, 'Claude : Sonnet pour lire les tranches (image transmise)', JSON.stringify(last));
  // relais
  await p.evaluate(() => { localStorage.setItem('scanly_ia_mode', 'relais'); localStorage.setItem('scanly_ia_relay', 'https://relais.test/'); localStorage.setItem('scanly_ia_relay_token', 'abc'); localStorage.removeItem('scanly_claude_key'); });
  const t = await p.evaluate(() => gemini([{text: 'Réponds uniquement : OK'}], {task: 'test'}));
  last = calls.slice(-1)[0];
  check(t === 'OK' && last.p === 'relay' && last.path === '/anthropic/v1/messages' && last.tok === 'abc' && !last.key, 'relais : sans clé dans l’application', JSON.stringify(last));
  check(await p.evaluate(() => !!cfg.key), 'IA disponible avec le relais (sans clé)');
  await p.evaluate(() => { localStorage.setItem('scanly_ia_provider', 'gemini'); localStorage.setItem('scanly_ia_mode', 'cle'); });
  // Paramètres
  await p.evaluate(() => openSettings()); await p.waitForTimeout(800);
  check(await p.evaluate(() => !!document.querySelector('#pProv328') && !!document.querySelector('#pUse328') && !!document.querySelector('#pCapD328')), 'Paramètres : fournisseur, consommation, plafonds');
  const txt = await p.evaluate(() => document.querySelector('#pUse328').textContent);
  check(/Aujourd/.test(txt) && /mois/.test(txt), 'consommation visible', txt.slice(0, 140));
  await p.evaluate(() => { let d = document.querySelector('#pProv328').closest('details'); while (d) { d.open = true; d = d.parentElement.closest('details'); } }); await p.waitForTimeout(200);
  await p.selectOption('#pProv328', 'claude'); await p.waitForTimeout(200);
  check(await p.evaluate(() => !document.querySelector('[data-p328="claude cle"]').hidden && document.querySelector('[data-p328="gemini cle"]').hidden && [...document.querySelectorAll('#pModel option')].some(o => o.value === 'claude-sonnet-5-5')), 'choix Claude : clé Claude et modèles Claude');
  await p.selectOption('#pProv328', 'gemini');
  // aide
  const help = await p.evaluate(() => themes51().flatMap(t => t.topics).filter(x => (x.v || []).includes('3.28')).map(x => x.t));
  check(help.length >= 2, 'aide : sujets V3.28', help.join(' | '));
  check(H.errors.length === 0, 'aucune erreur JavaScript', H.errors.join(' | '));
  await H.close();
  console.log(failures() ? failures() + ' échec(s)' : 'Tous les tests V3.28 passent');
  process.exit(failures() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
