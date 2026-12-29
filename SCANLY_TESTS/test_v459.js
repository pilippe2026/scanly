// V4.59 : photo d'étagère : l'analyse va toujours au bout ; page « Scanner des tranches » dans l'écran après paysage puis portrait.
// L'IA est simulée dans la page, avec le vrai comportement de Gemini 3.8 Flash : niveau « minimal » refusé (400), réflexion longue (45 s) si aucun
// niveau n'est donné, courte (3 s) en « low », réponse en continu (SSE). BANC=1 : durées seulement (compare deux versions). ECRANS=dossier : captures.
const {start,check,failures}=require('./harness');const path=require('path');const APP=process.argv[2],BANC=!!process.env.BANC,DIR=process.env.ECRANS,SC=process.env.SC;const wait=ms=>new Promise(r=>setTimeout(r,ms));
const N=13,noms=['Exil','Aube','Brume','Canicule','Dune','Ecume','Falaise','Givre','Horizon','Ivoire','Jardin','Koala','Lagune'];
(async()=>{
 const S=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:DIR?2:1}});const {page,st}=S;st.mock={};
 const js=(r,o)=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify(o)}).catch(()=>{});
 for(const h of ['generativelanguage.googleapis.com','www.googleapis.com','openlibrary.org','www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu'])st.mock[h]=r=>js(r,{});
 st.mock['catalogue.bnf.fr']=r=>r.fulfill({status:200,contentType:'text/xml',headers:{'access-control-allow-origin':'*'},body:'<r/>'});
 await S.open(APP,300);
 await page.evaluate(async({n,noms})=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');localStorage.setItem('scanly_mode','fast');
  const c=document.createElement('canvas');c.width=4032;c.height=3024;const x=c.getContext('2d');x.fillStyle='#d9cdb8';x.fillRect(0,0,4032,3024);x.fillStyle='#6b4a2b';x.fillRect(0,2420,4032,120);const G=[];let X=300;const C=['#7a1f2b','#1f3d7a','#e8e0d0','#2b6b3f','#c98a1b','#3a3a44','#d7d7e0'];
  for(let i=0;i<n;i++){const w=190+(i*53)%110,h=1500+(i*97)%260,y=2420-h;x.fillStyle=C[i%7];x.fillRect(X,y,w,h);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(X+w-5,y,5,h);x.save();x.translate(X+w/2,y+h/2);x.rotate(Math.PI/2);x.fillStyle=i%7===2||i%7===6?'#222':'#fff';x.font='bold 110px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(noms[i],0,0);x.restore();G.push([y/3.024,X/4.032,2420/3.024,(X+w)/4.032].map(Math.round));X+=w+2;}
  window.PH=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));
  /* Gemini simulé */
  window.HITS=[];window.REG={};const f0=window.fetch;
  window.fetch=async(u,o={})=>{u=String(u.url||u);const M=/generativelanguage.*models\/([^:?]+):(\w+)/.exec(u);if(!M)return f0(u,o);
   const R=window.REG,m=M[1],sse=/^stream/.test(M[2]),b=JSON.parse(o.body),lite=/lite/.test(m),pause=ms=>new Promise((k,e)=>{const t=setTimeout(k,ms);if(o.signal)o.signal.addEventListener('abort',()=>{clearTimeout(t);e(new DOMException('x','AbortError'));});});
   const lv=(b.generationConfig.thinkingConfig||{}).thinkingLevel,h={m,lv:lv||'défaut',t:performance.now()};HITS.push(h);
   const rep=(s,o)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
   if(/3\.[78]-flash$/.test(m)&&lv==='minimal'){await pause(300);h.type='refus';return rep(400,{error:{code:400,status:'INVALID_ARGUMENT',message:'Thinking level MINIMAL is not supported for this model. Please retry with other thinking level.'}});}
   const txt=b.contents.pop().parts.filter(p=>p.text).map(p=>p.text).join('\n');let ob,tok=20;
   if(/Tu es un expert bibliothécaire/.test(txt)){h.type='ensemble';ob={livres:G.map((g,i)=>({titre:noms[i],auteur:'A. '+noms[i],confiance:.9,boite:g}))};tok=n*70;}
   else if(/tranches de livres découpées/.test(txt)){h.type='lecture';const K=[...txt.matchAll(/^Tranche k=(\d+).*$/gm)];ob=K.map((x,i)=>({k:+x[1],livre:true,titre:(/titre probable : « ([^»(]+?) »/.exec(x[0])||[])[1]||noms[(R.pos||0)+i]||null,auteur:'Auteur',confiance:.9}));tok=K.length*50;}
   else if(/UNE zone d'étagère redressée/.test(txt)){h.type='larges';ob=[];}else ob={};
   if(R.sature&&!lite){await pause(500);return rep(503,{error:{code:503,message:'The model is overloaded.'}});}
   if(R.epuise&&new RegExp(R.epuise).test(m)){await pause(300);h.type+=' quota';return rep(429,{error:{code:429,message:'You exceeded your current quota.',details:[{violations:[{quotaId:'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]}]}});}
   if(R.muet||R.muets&&new RegExp(R.muets).test(m))await pause(4e5);
   if(R.lite503&&lite){await pause(400);return rep(503,{error:{code:503,message:'overloaded'}});}
   const pense=(lite?0:lv==='low'?3000:lv==='minimal'?0:45000)*(R.x||1);await pause(700+o.body.length/2e3+pense);
   const s=JSON.stringify(ob),um={promptTokenCount:10,candidatesTokenCount:tok},v=(lite?300:180)/(R.x||1),fin=()=>{h.d=performance.now()-h.t;};
   if(!sse){await pause(tok/v*1000);fin();return rep(200,{candidates:[{content:{parts:[{text:s}]}}],usageMetadata:um});}
   const enc=new TextEncoder();let i=0,arret=false;return new Response(new ReadableStream({async pull(c){if(arret)return;const pas=Math.ceil(s.length*Math.min(1,v*.25/tok));await new Promise(k=>setTimeout(k,250));if(arret)return;
     if(R.fige&&i>s.length*.6){await new Promise(k=>setTimeout(k,4e5));return;}
     if(R.coupe&&i>s.length*.6){fin();return c.error(new TypeError('network'));}
     c.enqueue(enc.encode('data: '+JSON.stringify({candidates:[{content:{parts:[{text:s.slice(i,i+pas)}]}}],usageMetadata:um})+'\r\n\r\n'));i+=pas;if(i>=s.length){fin();c.close();}},cancel(){arret=true;h.d=performance.now()-h.t;}}),{status:200,headers:{'content-type':'text/event-stream'}});};
 },{n:N,noms});
 const scan=async(reg,photos=1,accel)=>{await page.evaluate(async({reg,photos,accel})=>{window.REG=reg;HITS.length=0;IA.lentAt=0;localStorage.removeItem('scanly_ia_quota454');if(reg.liste)apply81([...reg.liste].sort((a,b)=>rankModel81(a)-rankModel81(b)));if(window.VITE0)Object.assign(VITE451.fast,JSON.parse(VITE0));
   if(accel){window.VITE0=JSON.stringify(VITE451.fast);for(const k in VITE451.fast)for(const j in VITE451.fast[k])VITE451.fast[k][j]/=accel;}
   try{closeModal();}catch(e){}openScan();shots.length=0;const mg=document.querySelector('#sMerge');if(mg)mg.checked=false;await addFiles(Array.from({length:photos},(_,i)=>new File([PH],'e'+i+'.jpg',{type:'image/jpeg'})));},{reg,photos,accel});await wait(300);
  return page.evaluate(async()=>{const t=performance.now();let vu=0,vus=0,lent=false;const E=new Set(),iv=setInterval(()=>{const L=document.querySelectorAll('#sLive li');if(L.length&&!vu)vu=performance.now()-t;vus=Math.max(vus,L.length);E.add(L.length);lent=lent||!!document.querySelector('#sLent');},50);await analyze();clearInterval(iv);
   return {ms:performance.now()-t,vu,vus,pas:E.size,lent,n:detected.length,lus:detected.filter(d=>d.title).length,titres:detected.map(d=>d.title).join(),msg:document.querySelector('#sMsg').textContent,rate:!!document.querySelector('.rate459'),reste:!!document.querySelector('#sLent,#sLive'),
    hits:HITS.map(h=>h.type+' '+h.m.replace('gemini-','')+' '+h.lv+' '+(h.d?(h.d/1000).toFixed(1)+' s':'—')).join(' | ')};});};
 const LISTE=['gemini-4-argon','gemini-4-hydrogen','gemini-4-neon','gemini-4-carbon','gemini-3.8-flash','gemini-3.7-flash','gemini-3.6-flash','gemini-3.5-flash','gemini-3.5-flash-lite','gemini-3.1-flash-lite','gemini-3-flash-preview','gemini-3.1-pro-preview','gemini-2.5-flash','gemini-2.5-flash-lite'];
 const sec=x=>(x/1000).toFixed(1)+' s',R={},CAS={normal:[{}],lent:[{x:4}],secours503:[{lite503:true}],lent503:[{x:4,lite503:true}],sature:[{sature:true}],trois:[{},3],
  /* le cas réel du 29 décembre : liste de Google avec Gemini 4, quota du jour atteint sur le modèle principal, les autres « flash » muets */
  reel:[{liste:LISTE,epuise:'3\\.[78]-flash$',muets:'gemini-(4|3\\.[56]-flash$|2|3-flash)'}],leger503:[{liste:LISTE,lite503:true}]};
 for(const k in CAS){if(SC&&!SC.split(',').includes(k))continue;if(!BANC&&k==='trois')continue;const r=R[k]=await scan(...CAS[k]);console.log(`  ${k} : ${sec(r.ms)}, ${r.lus}/${r.n} livres, 1er livre à l'écran ${r.vu?sec(r.vu):'jamais'}${r.n?'':' – « '+r.msg+' »'}\n     ${r.hits}`);}
 if(BANC){await S.close();process.exit(0);}
 const tous=r=>r.n===N&&noms.every(t=>r.titres.split(',').includes(t));
 check(tous(R.normal)&&R.normal.ms<25000,'Gemini 3.8 Flash : 13 livres en moins de 25 s',sec(R.normal.ms));
 check(R.normal.pas>4,'les livres s’affichent un à un pendant la lecture',R.normal.pas+' étapes, le premier à '+sec(R.normal.vu));
 check(!/ 3\.\S+ défaut/.test(R.normal.hits+R.secours503.hits),'jamais de réflexion longue faute de réglage',R.normal.hits);
 check(tous(R.lent)&&R.lent.ms<35000,'IA 4 fois plus lente : le résultat complet en moins de 35 s',sec(R.lent.ms));
 check(tous(R.lent503)&&R.lent503.lent&&!R.lent503.reste,'IA lente et secours indisponible : on attend, on le dit, tout est lu',sec(R.lent503.ms));
 check(tous(R.sature),'modèle principal saturé : le second lit tout',sec(R.sature.ms));
 check(tous(R.reel)&&R.reel.ms<25000,'cas réel : quota atteint, modèles récents muets : tout est lu',sec(R.reel.ms)+' '+R.reel.hits);
 check(tous(R.leger503),'modèle léger refusé : le principal lit tout',sec(R.leger503.ms));
 /* réponse figée ou connexion perdue au milieu : les livres reçus sont gardés */
 for(const [k,reg] of [['réponse figée en route',{fige:true}],['connexion perdue en route',{coupe:true}]]){const r=await scan(reg,1,10);check(r.n>=7&&r.lus>=7,k+' : ce qui est arrivé est gardé',`${r.lus}/${r.n} en ${sec(r.ms)}`);}
 { const r=await scan({muet:true},1,20);check(r.n===0&&r.rate&&/photo est gardée/.test(await page.evaluate(()=>document.querySelector('#review').textContent)),'IA muette : la photo est gardée, on peut relancer',r.msg);
  const d=await page.evaluate(()=>document.querySelector('.rate459 details').textContent);check(/3\.5-flash-lite/.test(d)&&/3\.8-flash/.test(d),'détail des demandes par modèle',d);
  await page.evaluate(()=>{REG={};Object.assign(VITE451.fast,JSON.parse(VITE0));document.querySelector('[data-relance459]').click();});await page.waitForFunction(()=>detected.length>=13&&!document.querySelector('#sLive'),null,{timeout:40000});check(true,'« Relancer l’analyse » relit la même photo'); }
 /* réglages par modèle, gardés d'une fois sur l'autre */
 const T=await page.evaluate(()=>['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite','gemini-3-flash-preview','gemini-3.1-pro-preview','gemini-4-argon'].map(m=>thinkCfg(m,'off').thinkingLevel).join());check(T==='low,minimal,minimal,minimal,low,low','niveau de réflexion le plus court accepté par chaque modèle',T);
 const T2=await page.evaluate(()=>{refus459('gemini-3.6-flash',{thinkingLevel:'minimal'});const a=thinkCfg('gemini-3.6-flash','off').thinkingLevel;sansMin459.clear();return a+' '+localStorage.getItem('scanly_sansmin459');});check(/^low .*3\.6/.test(T2),'niveau refusé : un cran au-dessus, et c’est retenu',T2);
 const P=await page.evaluate(()=>[partiel459('{"livres":[{"titre":"A","boite":[1,2,3,4]},{"titre":"B } \\" ]","x":{"y":1}},{"titre":"C"').length,partiel459('').length,partiel459('[{"k":1,"autres":[{"titre":"z"}]},{"k"').length].join());check(P==='2,0,1','livres complets d’une réponse incomplète',P);
 /* page « Scanner des tranches » : tout reste dans l'écran, dans les deux sens et après chaque rotation */
 const mesure=()=>page.evaluate(()=>{const W=innerWidth,b=document.querySelector('#mbox'),out=[...b.querySelectorAll('*')].filter(e=>{if(e.closest('table,.cad452,video,svg')||!e.offsetParent)return false;const r=e.getBoundingClientRect();return r.width>1&&(r.right>W+1||r.left<-1);}).map(e=>(e.id||e.className||e.tagName)+' '+Math.round(e.getBoundingClientRect().right));
   const h=s=>{const e=document.querySelector(s);return e&&e.offsetParent?Math.round(e.getBoundingClientRect().height):0;};return {out:out.slice(0,5),defile:b.scrollWidth-b.clientWidth,cam:h('#camwrap'),drop:h('#drop'),ratio:['#camwrap','#drop'].map(s=>getComputedStyle(document.querySelector(s)).aspectRatio).join(),petits:[...b.querySelectorAll('button,.btn,summary')].filter(e=>e.offsetParent&&!e.closest('table')&&e.getBoundingClientRect().height<43.5).map(e=>(e.id||e.className)+' '+Math.round(e.getBoundingClientRect().height))};});
 for(const [nom,w,h] of [['iPhone',393,852],['iPhone SE',320,568]]){
  await page.setViewportSize({width:w,height:h});await page.evaluate(async()=>{try{closeModal();}catch(e){}openScan();shots.length=0;await addFiles([new File([PH],'e.jpg',{type:'image/jpeg'})]);});await wait(400);
  const ref=await mesure();if(DIR)await page.screenshot({path:`${DIR}/${nom}_1portrait.png`});
  for(const [i,[W,H]] of [[h,w],[w,h],[h,w],[w,h]].entries()){await page.setViewportSize({width:W,height:H});await wait(350);const m=await mesure();if(DIR&&i<2)await page.screenshot({path:`${DIR}/${nom}_${i+2}${W>H?'paysage':'retour'}.png`});
   check(!m.out.length&&m.defile<=0&&m.cam<=H&&m.drop<=H*.8,`${nom} ${W>H?'paysage':'portrait'} (rotation ${i+1}) : rien ne dépasse`,JSON.stringify(m));
   if(W<H)check(m.cam===ref.cam&&m.drop===ref.drop,`${nom} : même taille qu’avant la rotation`,`${m.cam}/${ref.cam} ${m.drop}/${ref.drop}`);}
  check(ref.ratio==='auto,auto','largeur des zones jamais déduite de leur hauteur (Safari)',ref.ratio);check(!ref.petits.length,nom+' : boutons de 44 px',ref.petits.join(' | '));}
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length&&await page.evaluate(()=>+VERSION>=4.59&&JSON.stringify(themes51()).includes('va jusqu’au bout')),'aide à jour',h.join());
 global.window={};require(path.resolve(APP,'i18n_extra.js'));const D=window.SCANLY_I18N_EXTRA,K=['L’IA de Google est plus lente que d’habitude. L’analyse continue, gardez cette page ouverte.','L’IA n’a pas pu lire cette photo','Votre photo est gardée, vous pouvez relancer l’analyse.','Relancer l’analyse','Détail des demandes'].filter(x=>!D[x]||D[x].length!==4);check(!K.length,'traductions',K.join(' | '));
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));
 await S.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
