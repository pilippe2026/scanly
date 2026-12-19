// V3.09 : ouverture « cache d'abord » (service worker), traductions chargées seulement hors français,
// fonds WebP, onglet « Ajouter » aligné, liens dorés lisibles, aide à jour.
// Le service worker n'est pas visible par l'interception du harness : ce test sert le dossier avec un petit serveur local.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const {check,failures}=require('./harness');const APP=path.resolve(process.argv[2]);
const AS=(require('fs').readFileSync(require('path').join(APP,'sw.js'),'utf8').match(/const ASSETS='([^']+)'/)||[])[1]||'scanibook-assets-1'; // nom du cache d'images lu dans sw.js (il change avec les images)
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{const f=path.join(APP,decodeURIComponent(new URL(q.url,'http://x').pathname.slice(1))||'index.html');
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}srv.hits.push(q.url);r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'});r.end(fs.readFileSync(f));});
srv.hits=[];
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL='http://127.0.0.1:'+srv.address().port+'/';
 const br=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
 const ctx=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 await ctx.addInitScript(()=>{try{localStorage.setItem('scanly_tuto41','off');localStorage.setItem('scanly_auto84','0');}catch(e){}});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const ready=()=>page.waitForFunction(()=>typeof books!=='undefined'&&DB.db,null,{timeout:20000});
 await page.goto(URL);await ready();
 await page.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller,null,{timeout:20000}).catch(()=>{});
 await page.waitForTimeout(1500);
 // 1. contenu des caches
 const C=await page.evaluate(async AS=>{const k=await caches.keys();const code=await caches.open('scanly-v'+VERSION),as=await caches.open(AS);
  const ck=(await code.keys()).map(r=>new URL(r.url).pathname),ak=(await as.keys()).map(r=>new URL(r.url).pathname);
  const scripts=[...document.querySelectorAll('script[src]')].map(s=>new URL(s.src).pathname);return {k,ck,ak,scripts,v:VERSION};},AS);
 check(C.k.includes('scanly-v'+C.v)&&C.k.includes(AS)&&C.k.length===2,'2 caches : code de la version + images permanentes',C.k.join());
 const miss=C.scripts.filter(s=>!C.ck.includes(s));check(!miss.length&&C.ck.includes('/index.html'),'chaque script de index.html est mis en cache par sw.js',miss.join());
 check(C.ak.some(p=>p.endsWith('/assets/symbole.png'))&&!C.ak.some(p=>/piece_(loft|magie|futur|bnf)/.test(p)),'images fixes en cache ; fonds d’univers non utilisés pas téléchargés',C.ak.join());
 await page.waitForFunction(async AS=>!!(await (await caches.open(AS)).match('js/vendor/zxing.min.js')),AS,{timeout:15000}).catch(()=>{});
 check(await page.evaluate(async AS=>!!(await (await caches.open(AS)).match('js/vendor/zxing.min.js')),AS),'lecteur de codes-barres copié en arrière-plan (hors ligne)');
 check(!(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/i18n_extra/.test(r.name))))&&!(await page.evaluate(()=>!!window.SCANLY_I18N_EXTRA)),'en français, i18n_extra.js n’est pas chargé');
 // 2. réouverture : rien ne passe par le réseau pour le code
 srv.hits=[];await page.reload();await ready();await page.waitForTimeout(800);
 const codeHits=srv.hits.filter(u=>/\.(js|css|html)$|\/$/.test(u)&&!/sw\.js/.test(u));
 check(codeHits.length===0,'réouverture : HTML/JS/CSS servis depuis l’appareil (0 requête réseau)',codeHits.slice(0,5).join());
 // 3. hors ligne
 await ctx.setOffline(true);await page.reload();await ready();
 check(await page.evaluate(()=>typeof renderRoom==='function'&&!!document.querySelector('#v-lib')),'hors ligne : l’application s’ouvre');
 await ctx.setOffline(false);
 // 4. fond d'univers WebP
 const bg=await page.evaluate(async()=>{const u=Object.values(THEMES).map(t=>t.img).filter(Boolean);const r=await Promise.all(u.map(x=>fetch(x).then(r=>r.ok&&/webp/.test(r.headers.get('content-type')||'')).catch(()=>false)));return {u,ok:r.every(Boolean)};});
 check(bg.ok&&bg.u.length>=6&&bg.u.every(x=>/\.webp$/.test(x)),'6 fonds d’univers en WebP',bg.u.join());
 // 5. onglets alignés
 const tb=await page.evaluate(()=>[...document.querySelectorAll('#tabs29 button')].filter(b=>b.offsetParent).map(b=>{const s=[...b.querySelectorAll('span,b,i,em,div')].filter(e=>!e.classList.contains('ico')&&!e.classList.contains('dot29')&&e.textContent.trim());const e=s[s.length-1]||b;return Math.round(e.getBoundingClientRect().bottom);}));
 check(tb.length>=4&&Math.max(...tb)-Math.min(...tb)<=1,'libellés des onglets alignés (dont « Ajouter »)',tb.join());
 // 6. lien doré lisible en clair
 const cr=await page.evaluate(()=>{const b=document.createElement('button');b.className='linkbtn20';b.textContent='x';const d=document.createElement('div');d.style.background='#fff';d.appendChild(b);document.body.appendChild(d);
  const P=s=>(s.match(/[\d.]+/g)||[]).map(Number),L=c=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
  const l=L(P(getComputedStyle(b).color));d.remove();return Math.round((1.05/(l+.05))*10)/10;});
 check(cr>=4.5,'lien doré sur fond blanc ≥ 4,5:1',cr+':1');
 // 7. autre langue : traductions chargées à la demande
 await page.evaluate(()=>SCANLY_I18N.set('en'));await page.waitForFunction(()=>!!window.SCANLY_I18N_EXTRA,null,{timeout:10000}).catch(()=>{});await page.waitForTimeout(300);
 const tr=await page.evaluate(()=>[T28('Ouverture rapide, même hors ligne'),T28('Catalogue, fiche et pièce 3D affichent la même image')]);
 check(tr[0]==='Fast start, even offline'&&/same image/.test(tr[1]),'anglais : traductions supplémentaires chargées tout de suite',tr.join(' | '));
 await page.reload();await ready();
 check(await page.evaluate(()=>!!window.SCANLY_I18N_EXTRA&&T28('Ouverture rapide, même hors ligne')==='Fast start, even offline'),'anglais au démarrage : traductions présentes');
 await page.evaluate(()=>SCANLY_I18N.set('fr'));
 // 8. aide
 const h=await page.evaluate(()=>({cov:helpCoverage61().filter(x=>!x.ok).map(x=>x.v),tp:themes51().flatMap(t=>t.topics).filter(p=>(p.v||[]).includes('3.09')).length}));
 check(h.tp===1&&!h.cov.length,'aide : sujet V3.09 et chaque version couverte',JSON.stringify(h));
 check(!errors.length,'aucune erreur JavaScript',errors.slice(0,3).join(' | '));
 await br.close();srv.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nV3.09 : tout est OK');process.exit(failures()?1:0);
})();
