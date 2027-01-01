// SCANIBOOK V3.25 – Sécurité et conformité : CSP, plus de script dans la page, sites marchands désactivés, page Confidentialité, oubli des clés.
const {start, check, failures} = require('./harness');
(async () => {
  const app = process.argv[2]; const h = await start({viewport: {width: 1280, height: 900}});
  const csp = []; h.page.on('console', m => { if (/Content Security Policy|Refused to/i.test(m.text())) csp.push(m.text()); });
  await h.ctx.addInitScript(() => { window.__viol = []; document.addEventListener('securitypolicyviolation', e => window.__viol.push(e.violatedDirective + ' ' + e.blockedURI)); });
  await h.open(app);
  const r0 = await h.page.evaluate(() => ({v: VERSION, modern: window.SCANLY_MODERN, old: !!window.SCANLY_TOO_OLD, meta: !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'),
    inl: [...document.querySelectorAll('script:not([src])')].length, viol: window.__viol.slice(), shop: shopOn325(), splash: !!document.querySelector('script[src="js/00_splash.js"]')}));
  check(r0.v >= '3.25', 'version >= 3.25', r0.v);
  check(r0.meta, 'balise CSP présente');
  check(r0.inl === 0, 'aucun script écrit dans index.html', r0.inl);
  check(r0.modern && !r0.old, 'navigateur moderne reconnu sans new Function (pas de faux « trop ancien »)');
  check(r0.viol.length === 0 && csp.length === 0, 'aucune violation CSP au démarrage', JSON.stringify(r0.viol.concat(csp)).slice(0, 300));
  check(r0.splash, 'filet de l’écran d’ouverture en fichier');
  check(r0.shop === false, 'sites marchands désactivés par défaut');
  // Script injecté : bloqué ; data-oe remplace onerror
  const r1 = await h.page.evaluate(async () => {
    const d = document.createElement('div'); document.body.appendChild(d);
    d.innerHTML = '<img src="https://scanly.test/nope.png" onerror="window.__xss=1"><img id="oe1" data-oe="rm" src="https://scanly.test/nope2.png"><span id="ph0"><img data-oe="ph" data-ph="&lt;b id=&quot;ph1&quot;&gt;x&lt;/b&gt;" src="https://scanly.test/nope3.png"></span>';
    await new Promise(r => setTimeout(r, 800));
    const s = document.createElement('script'); s.textContent = 'window.__xss2=1'; document.body.appendChild(s);
    await new Promise(r => setTimeout(r, 200));
    const out = {xss: window.__xss, xss2: window.__xss2, rm: !document.getElementById('oe1'), ph: !!document.getElementById('ph1')}; d.remove(); return out;
  });
  check(!r1.xss && !r1.xss2, 'script injecté bloqué (onerror et <script>)', JSON.stringify(r1));
  check(r1.rm && r1.ph, 'images en erreur : data-oe retire / remplace', JSON.stringify(r1));
  // Sources marchandes
  const r2 = await h.page.evaluate(() => { const b = {id: 'x', isbn: '9782070612758'}; const off = cands300(b).length; localStorage.setItem('scanly_shop325', '1'); const on = cands300(b).length; localStorage.removeItem('scanly_shop325'); return {off, on}; });
  check(r2.off === 0 && r2.on > 0, 'dos : Amazon/Leclerc seulement si activés', JSON.stringify(r2));
  // Paramètres
  await h.page.evaluate(() => { localStorage.setItem('scanly_key', 'AIzaTEST'); localStorage.setItem('scanly_gh_token', 'ghp_TEST'); openSettings(); });
  await h.page.waitForTimeout(500);
  const r3 = await h.page.evaluate(() => { const d = document.querySelector('#mbox details[data-k=v97priv]'); if (d) d.open = true;
    return {sec: !!d, shop: !!document.querySelector('#pShop325'), forget: !!document.querySelector('#pForget325:not([disabled])'), keys: (document.querySelector('#pKeys325') || {}).textContent || ''}; });
  check(r3.sec && r3.shop && r3.forget, 'Paramètres › Confidentialité et sécurité', JSON.stringify(r3));
  await h.page.click('#pForget325'); await h.page.waitForTimeout(400);
  const r4 = await h.page.evaluate(() => ({k: localStorage.getItem('scanly_key'), g: localStorage.getItem('scanly_gh_token'), books: books.length}));
  check(!r4.k && !r4.g, 'Oublier les clés : clé Gemini et jeton GitHub effacés', JSON.stringify(r4));
  await h.page.evaluate(() => settings51('#pShop325')); await h.page.click('#pShop325'); await h.page.waitForTimeout(200);
  check(await h.page.evaluate(() => shopOn325()), 'case sites marchands active le réglage');
  await h.page.evaluate(() => localStorage.removeItem('scanly_shop325'));
  await h.page.evaluate(() => settings51('#pPrivOpen325')); await h.page.waitForTimeout(700);
  await h.page.click('#pPrivOpen325'); await h.page.waitForTimeout(400);
  const r5 = await h.page.evaluate(() => { const p = document.querySelector('#mbox .pv325'); return p ? {n: p.querySelectorAll('h4').length, links: p.querySelectorAll('a[href^="https://"]').length, gem: /18 ans/.test(p.textContent) && /Espace économique européen/.test(p.textContent)} : null; });
  check(r5 && r5.n >= 8 && r5.links >= 10 && r5.gem, 'page Confidentialité, sources et à propos', JSON.stringify(r5));
  // Aide
  const r6 = await h.page.evaluate(() => themes51().flatMap(t => t.topics || []).some(p => p.k325 && (p.v || []).includes('3.25')));
  check(r6, 'aide : sujet Confidentialité et sécurité (v 3.25)');
  // iPhone : section visible et page lisible
  await h.close();
  const m = await start({viewport: {width: 393, height: 852}, ctxOpts: {isMobile: true, hasTouch: true, deviceScaleFactor: 3}});
  await m.open(app);
  await m.page.evaluate(() => { openSettings(); }); await m.page.waitForTimeout(500);
  await m.page.evaluate(() => { settings51('#pPrivOpen325'); }); await m.page.waitForTimeout(700);
  await m.page.click('#pPrivOpen325'); await m.page.waitForTimeout(400);
  const r7 = await m.page.evaluate(() => { const b = document.querySelector('#mbox'); const r = b.getBoundingClientRect(); return {w: r.width, sw: b.scrollWidth <= b.clientWidth + 2, x: !!document.querySelector('#mbox [data-close]')}; });
  check(r7.w <= 393 && r7.sw && r7.x, 'iPhone : page sans débordement, ✕ présent', JSON.stringify(r7));
  if (process.env.SHOT) await m.page.screenshot({path: process.env.SHOT});
  check(m.errors.length === 0 && h.errors.length === 0, 'aucune erreur JS', JSON.stringify(m.errors.concat(h.errors)).slice(0, 300));
  await m.close(); process.exit(failures() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
