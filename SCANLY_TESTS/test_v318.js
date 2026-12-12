// V3.18 : plus rapide sur Mac/PC — un meuble de plus de 250 livres (et la vue d'ensemble) passe à plat en Automatique,
// les petits meubles restent en volume ; garde-fou de réactivité (Event Timing) ; aide à jour.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const MAC={viewport:{width:1440,height:900},ctxOpts:{deviceScaleFactor:2,userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 OPR/115.0.0.0'}};
(async()=>{
 const T=await start(MAC);const {page}=T;
 await T.ctx.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>10});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});});
 await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const big=await newCase('Grand',6),small=await newCase('Petit',4);await DB.put('cases',big);await DB.put('cases',small);
  const cv=document.createElement('canvas');cv.width=50;cv.height=600;const L=[];
  for(let i=0;i<380;i++){const x=cv.getContext('2d');x.fillStyle='hsl('+(i*37%360)+',60%,40%)';x.fillRect(0,0,50,600);
   L.push(newBook({title:'Livre '+i,author:'A'+i,caseId:i<300?big.id:small.id,row:1+(i%4),position:i,spineImg:cv.toDataURL('image/jpeg',.7)}));}
  await DB.putMany('books',L);localStorage.setItem('scanly_case',small.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=380);await page.waitForTimeout(1500);
 const st=()=>page.evaluate(()=>({ver:VERSION,eco:PERF52.eco,why:PERF52.why,shown:PERF52.shown,cls:document.documentElement.classList.contains('eco52'),faces:document.querySelectorAll('#unit .book .sl').length,n:document.querySelectorAll('#unit .book').length}));
 let s=await st();
 check(s.ver>='3.18','version ≥ 3.18',s.ver);
 check(!s.eco&&!s.cls&&s.shown===80&&s.faces>0,'petit meuble (80 livres) sur Mac : livres en volume',JSON.stringify(s));
 await page.evaluate(()=>{curCase=cases.find(c=>c.name==='Grand').id;renderRoom(true);});await page.waitForTimeout(400);s=await st();
 check(s.eco&&s.cls&&s.shown===300&&s.faces===0&&s.n===300,'grand meuble (300 livres) : dessiné à plat automatiquement',JSON.stringify(s));
 check(s.why==='beaucoup de livres affichés','raison affichée dans les Paramètres',s.why);
 const cdp=await T.ctx.newCDPSession(page);let LAY=[];cdp.on('LayerTree.layerTreeDidChange',e=>{if(e.layers)LAY=e.layers;});await cdp.send('LayerTree.enable');
 await page.evaluate(()=>{VIEW.px+=1;applyView();});await page.waitForTimeout(1500);
 check(LAY.length<400,'grand meuble : moins de 400 calques graphiques (≈1 900 en volume)',LAY.length);
 await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await page.waitForTimeout(400);s=await st();
 check(s.eco&&s.shown===380,'vue d’ensemble (380 livres) : à plat',JSON.stringify(s));
 await page.evaluate(()=>{curCase=cases.find(c=>c.name==='Petit').id;renderRoom(true);});await page.waitForTimeout(400);s=await st();
 check(!s.eco&&s.faces>0,'retour au petit meuble : de nouveau en volume',JSON.stringify(s));
 // Qualité maximale : jamais d'économie automatique
 await page.evaluate(()=>{localStorage.setItem('scanly_perf52','full');curCase=cases.find(c=>c.name==='Grand').id;renderRoom(true);});await page.waitForTimeout(300);s=await st();
 check(!s.eco&&s.faces>0,'« Qualité maximale » : grand meuble gardé en volume',JSON.stringify(s));
 await page.evaluate(()=>{localStorage.setItem('scanly_perf52','auto');curCase=cases.find(c=>c.name==='Petit').id;renderRoom(true);});await page.waitForTimeout(300);
 // garde-fou de réactivité : clics lents (≥ 250 ms) répétés -> économie + message
 await page.evaluate(()=>{const b=document.createElement('button');b.id='slow318';b.textContent='lent';b.style.cssText='position:fixed;left:10px;top:10px;z-index:99999';b.onclick=()=>{const t=performance.now();while(performance.now()-t<320){}};document.body.appendChild(b);});
 for(let i=0;i<6;i++){await page.click('#slow318');await page.waitForTimeout(250);}
 await page.waitForTimeout(800);
 const g=await page.evaluate(()=>({eco:PERF52.eco,slow:localStorage.getItem('scanly_slow52'),toast:(document.querySelector('#toast')||{}).textContent||'',hit:SLOW318.hit}));
 check(g.eco&&g.slow==='1'&&/répondait lentement/.test(g.toast),'clics lents répétés : affichage allégé activé avec un message',JSON.stringify(g));
 // aide
 const h=await page.evaluate(()=>{const tp=themes51().flatMap(t=>t.topics||[]).find(p=>p.t==='Affichage de la pièce 3D');return tp?{v:tp.v,n:tp.steps.length,x:tp.steps.map(s=>s.x).join(' ')}:null;});
 check(h&&h.v.includes('3.18')&&/250 livres/.test(h.x)&&/quart de seconde/.test(h.x),'aide « Affichage de la pièce 3D » mise à jour (v3.18)',JSON.stringify(h&&h.v));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();console.log(failures()?`✘ ${failures()} échec(s)`:'✔ test_v318 OK');process.exit(failures()?1:0);
})();
