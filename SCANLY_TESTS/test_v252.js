// V2.52 : fluidité (mode économie, pause des animations, « À vérifier » rapide) et compatibilité (anciens iOS, ZIP sans DecompressionStream).
const fs=require('fs'),path=require('path');
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const seed=async(page,N,th='magie',extra={})=>{await page.evaluate(async([N,th,extra])=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_theme',th);for(const k in extra)localStorage.setItem(k,extra[k]);
  const c=await newCase('Salon',8);const L=[];for(let i=0;i<N;i++)L.push(newBook({title:'Livre '+i,author:'Auteur '+i,caseId:c.id,row:1+i%8,position:i}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);},[N,th,extra]);
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(2500);};
const layers=async page=>{const cdp=await page.context().newCDPSession(page);await cdp.send('LayerTree.enable');const r=await new Promise(res=>{cdp.on('LayerTree.layerTreeDidChange',e=>{if(e.layers)res(e.layers.length);});page.evaluate(()=>{VIEW.px+=1;applyView();});});await cdp.detach();return r;};
(async()=>{
 for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPhone SE',{width:320,height:568},true],['iPad',{width:820,height:1180},true],['Mac',{width:1440,height:900},false],['PC',{width:1280,height:800},false]]){
  console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
  const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;if(!touch)await T.ctx.addInitScript(()=>Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8}));await T.open(APP,300);const NB=touch?300:200;await seed(page,NB); // V3.18 : sur ordinateur, > 250 livres affichés = économie automatique (test_v318)
  const s=await page.evaluate(()=>{const f=$('#unit .book .fr').getBoundingClientRect();return {eco:document.documentElement.classList.contains('eco52'),why:PERF52.why,fw:f.width,fh:f.height,books:$$('#unit .book').length};});
  check(touch?s.eco:!s.eco,touch?'mode économie automatique ('+s.why+')':'qualité maximale automatique sur ordinateur',JSON.stringify(s));
  check(s.books===NB&&s.fw>3&&s.fh>20,'les '+NB+' livres sont dessinés (face avant visible)',`${s.fw.toFixed(1)}×${s.fh.toFixed(1)}`);
  const n=await layers(page);
  if(touch)check(n<400,'pièce 3D légère : peu de calques graphiques',n);
  else{await page.evaluate(()=>{localStorage.setItem('scanly_perf52','eco');applyPerf52();});const e=await layers(page);check(e<400&&e<n/3,'réglage « Économie » sur ordinateur : calques divisés',`${n} → ${e}`);await page.evaluate(()=>{localStorage.setItem('scanly_perf52','auto');applyPerf52();});}
  // réglage dans les paramètres
  await page.evaluate(()=>openSettings());await page.waitForTimeout(300);await page.evaluate(()=>{const d=$('#pPerf52')&&$('#pPerf52').closest('details');if(d)d.open=true;$('#pPerf52').scrollIntoView();});
  const p=await page.evaluate(()=>{const s=$('#pPerf52');return {sel:!!s,val:s&&s.value,hint:$('#pPerf52h')&&$('#pPerf52h').textContent};});
  check(p.sel&&p.val==='auto'&&p.hint.length>10,'Paramètres : choix « Affichage de la pièce 3D »',p.hint);
  await page.selectOption('#pPerf52','full');await page.waitForTimeout(200);
  const f=await page.evaluate(()=>({eco:document.documentElement.classList.contains('eco52'),ls:localStorage.getItem('scanly_perf52'),faces:$$('#unit .book .sl').filter(x=>getComputedStyle(x).display!=='none').length}));
  check(!f.eco&&f.ls==='full'&&f.faces===NB,'« Qualité maximale » : livres en volume (faces latérales)',JSON.stringify(f));
  await page.selectOption('#pPerf52','eco');await page.waitForTimeout(200);
  const g=await page.evaluate(()=>({eco:document.documentElement.classList.contains('eco52'),faces:$$('#unit .book .sl').filter(x=>getComputedStyle(x).display!=='none').length}));
  check(g.eco&&g.faces===0,'« Économie » : livres à plat',JSON.stringify(g));
  await page.keyboard.press('Escape');
  // livre ouvert : il sort toujours de l'étagère
  await page.evaluate(()=>{openBook(books[5].id);});await page.waitForTimeout(700);
  const o=await page.evaluate(()=>{const el=$(`#unit .book[data-id="${books[5].id}"]`);return {out:el.classList.contains('out49'),tr:getComputedStyle(el).transform};});
  check(o.out&&o.tr!=='none','livre ouvert : il sort de l\'étagère (aussi en économie)',JSON.stringify(o));
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}

 // Android (Chrome, Samsung Internet) : économie automatique ; Firefox/Edge sur PC : qualité maximale
 for(const [nom,ua,touch,eco] of [['Android Chrome','Mozilla/5.0 (Linux; Android 10; SM-A105F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',true,true],['Samsung Internet','Mozilla/5.0 (Linux; Android 9; SAMSUNG SM-J530F) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36',true,true],['Firefox PC','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0',false,false],['Edge PC','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',false,false]]){
  const T=await start({viewport:touch?{width:360,height:740}:{width:1366,height:768},ctxOpts:touch?{hasTouch:true,isMobile:true,userAgent:ua}:{userAgent:ua}});const {page}=T;
  await T.ctx.addInitScript(()=>Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8}));await T.open(APP,300);await seed(page,200,'futur');
  const r=await page.evaluate(()=>({eco:document.documentElement.classList.contains('eco52'),why:PERF52.why,n:$$('#unit .book').length}));
  check(r.eco===eco&&r.n===200,`${nom} : ${eco?'économie automatique':'qualité maximale'}`,JSON.stringify(r));
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 // garde-fou : ordinateur qui affiche lentement -> économie activée d'elle-même
 {const T=await start({viewport:{width:1280,height:800}});const {page}=T;await T.ctx.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});const R=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>R(t=>{const e=performance.now()+55;while(performance.now()<e);f(t);});});
  await T.open(APP,300);await seed(page,100,'salon');const before=await page.evaluate(()=>document.documentElement.classList.contains('eco52'));
  await page.mouse.move(600,500);for(let i=0;i<90;i++){await page.mouse.move(600+(i%30)*5,500+(i%7));}await page.waitForTimeout(800);
  const after=await page.evaluate(()=>({eco:document.documentElement.classList.contains('eco52'),why:PERF52.why,ls:localStorage.getItem('scanly_slow52')}));
  check(!before&&after.eco&&after.ls==='1','appareil lent mesuré : affichage allégé activé automatiquement',JSON.stringify(after));
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 {const T=await start({viewport:{width:1280,height:800}});const {page}=T;await T.ctx.addInitScript(()=>Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8}));
  await T.open(APP,300);await seed(page,100,'salon');await page.mouse.move(600,500);for(let i=0;i<90;i++){await page.mouse.move(600+(i%30)*5,500+(i%7));}await page.waitForTimeout(800);
  check(await page.evaluate(()=>!document.documentElement.classList.contains('eco52')&&!localStorage.getItem('scanly_slow52')),'ordinateur fluide : reste en qualité maximale');await T.close();}
 // pause des animations
 {const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,300);await seed(page,40,'futur',{scanly_perf52:'full'});
  const run=()=>page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length);
  const a=await run();await page.waitForTimeout(21000);const b=await run();await page.mouse.click(200,600);await page.waitForTimeout(300);const c=await run();
  check(a>5&&b===0&&c>5,'animations décoratives : pause après 20 s sans geste, reprise au toucher',`${a} → ${b} → ${c}`);
  await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'));});await page.waitForTimeout(200);
  check(await run()===0,'app en arrière-plan : plus aucune animation');
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}

 // « À vérifier » : mêmes alertes qu'avant, beaucoup plus vite
 {const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,300);
  await page.evaluate(async()=>{const c=await newCase('Salon',4);const L=[];let s=7;const R=n=>{s=(s*16807)%2147483647;return s%n;};const T=['Le Petit Prince','le petit prince!','Dune','Tintin','Astérix','','...','Fondation'];
   for(let i=0;i<1500;i++)L.push(newBook({title:T[R(8)]+(R(4)?' '+R(400):''),author:['Saint-Exupéry','Herbert','Hergé','',''][R(5)],isbn:R(3)?'':['9782070612758','2070612759','978207061275X','abc','9780441013593'][R(5)],series:R(2)?'':['Tintin','Astérix','tintin'][R(3)],volume:R(2)?'':String(R(4)),wish:!R(10),cover:R(2)?'x':'',caseId:c.id,row:1+R(4),position:i}));
   await DB.putMany('books',L);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(2000);
  const r=await page.evaluate(()=>{/* V4.98 : la règle est doublon498 ; on vérifie que l'index ne manque rien (tout comparé à tout) et que tout ce que l'ancienne règle trouvait y est */
   const I=rvIndex52(true),DM=new Map(),D=b=>{let n=DM.get(b.id);if(n===undefined){n=books.filter(o=>{if(o.id===b.id)return false;const q=doublon498(o,b);return q&&!(q==='sous'&&nomCommun498(b,I));}).length;DM.set(b.id,n);}return n;};let perdus=0;
   const oldFP=b=>JSON.stringify([b.title,b.author,b.isbn,b.cover,b.scanConfidence??b.confidence,b.series,b.volume,b.spineImg?.length,D(b)]);
   books.slice(0,100).forEach(b=>b.reviewValidated=oldFP(b));
   const oldR=b=>{if(b.wish)return[];const r=[];if(b.unknown||!b.title)r.push('unknown');if((b.scanConfidence??b.confidence)!=null&&+(b.scanConfidence??b.confidence)<.75)r.push('uncertain');if(!b.cover)r.push('cover');if(books.some(o=>o.id!==b.id&&!o.wish&&sameEdition18(o,b))&&!D(b)&&!(isbnKey52(b)&&books.some(o=>o.id!==b.id&&isbnKey52(o)===isbnKey52(b)&&oppose476(o,b))))perdus++;if(D(b))r.push('duplicate');if(b.reviewValidated===oldFP(b))return r.filter(k=>k==='duplicate');return r;};
   reviewCache18=new Map();let diff=0,dups=0;for(const b of books){const a=JSON.stringify(oldR(b));if(a!==JSON.stringify(reviewReasons18(b).filter(k=>k!=='isbn83'&&k!=='samecov308')))diff++; /* V2.83 : alerte « ISBN partagé » en plus ; V3.08 : « même couverture » aussi */if(a.includes('dup'))dups++;}
   for(const b of books.slice(0,200))if(reviewFingerprint18(b)!==oldFP(b))diff++;
   const t=performance.now();renderReviewQueue18();return {diff,dups,perdus,ms:Math.round(performance.now()-t)};});
  check(r.diff===0&&!r.perdus&&r.dups>100,'« À vérifier » : exactement les mêmes alertes et doublons qu\'avant (1 500 livres)',JSON.stringify(r));
  check(r.ms<300,'« À vérifier » calculé en moins de 0,3 s pour 1 500 livres (avant : plus de 3 s)',r.ms+' ms');
  // décompression ZIP sans DecompressionStream (iPhone avant iOS 16.4)
  const z=await page.evaluate(async()=>{const txt=new TextEncoder().encode(JSON.stringify(books.slice(0,300).map(b=>[b.title,b.author,b.isbn])));
   const comp=new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
   const out=inflateRaw52(comp);return out.length===txt.length&&out.every((v,i)=>v===txt[i]);});
  check(z,'décompression des fichiers Excel / Word sans DecompressionStream');
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}

 // navigateur trop ancien : message clair au lieu d'une page blanche
 {const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;
  if(fs.existsSync(path.join(APP,'js','00_moderne.js')))await T.ctx.route('**/js/00_moderne.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:'window.SCANLY_MODERN = ({a:1}).a ?. ;'})); /* V3.25 : test de syntaxe dans js/00_moderne.js (CSP) */ else await T.ctx.addInitScript(()=>{const F=window.Function;window.Function=function(...a){if(/\?\./.test(a.join('')))throw new SyntaxError('old');return F(...a);};});
  T.st.root=APP;await page.goto('https://scanly.test/');await page.waitForTimeout(1500);
  const m=await page.evaluate(()=>({flag:!!window.SCANLY_TOO_OLD,txt:document.body.innerText}));
  check(m.flag&&/trop ancien/.test(m.txt)&&/Mise à jour logicielle/.test(m.txt),'appareil trop ancien : message « mettre à jour iOS » au lieu d\'un écran vide');await T.close();}
 {const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,500);
  check(await page.evaluate(()=>!window.SCANLY_TOO_OLD&&!/trop ancien/.test(document.body.innerText)),'navigateur récent : pas de message');await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
