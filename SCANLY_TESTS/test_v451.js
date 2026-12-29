// V4.51 : reconnaissance d'une étagère entière : réponses courtes, lots en parallèle, durée bornée, livres affichés au fur et à mesure.
// L'IA est simulée au niveau du RÉSEAU : durée = envoi (1 Mo/s) + 1,5 s + longueur de la réponse (150 jetons/s). BANC=1 : durées seulement (compare deux versions).
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],BANC=!!process.env.BANC;const wait=ms=>new Promise(r=>setTimeout(r,ms));
const N=13,noms=['Exil','Aube','Brume','Canicule','Dune','Ecume','Falaise','Givre','Horizon','Ivoire','Jardin','Koala','Lagune'];
(async()=>{
 const S=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});const {page,st}=S;st.mock={};
 const js=(r,o,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify(o)}).catch(()=>{});
 for(const h of ['www.googleapis.com','openlibrary.org','www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu'])st.mock[h]=r=>js(r,{});
 st.mock['catalogue.bnf.fr']=r=>r.fulfill({status:200,contentType:'text/xml',headers:{'access-control-allow-origin':'*'},body:'<r/>'});
 let hits=[],reg='normal',lents={},geo=null;
 st.mock['generativelanguage.googleapis.com']=async(r,u)=>{const q=r.request();if(q.method()==='OPTIONS')return js(r,{});const m=/models\/([^:]+)/.exec(u.pathname)?.[1],b=q.postData()||'';if(!m)return js(r,{models:[]});
  const lite=/lite/.test(m),txt=JSON.parse(b).contents.pop().parts.filter(p=>p.text).map(p=>p.text).join('\n');let type,o,tok;
  if(/Tu es un expert bibliothécaire/.test(txt)){type='ensemble';o={livres:geo.map((g,i)=>({titre:noms[i],auteur:'A. '+noms[i],confiance:.9,boite:g}))};tok=N*(/"coins"/.test(txt)?190:70);}
  else if(/tranches de livres découpées/.test(txt)){type='lecture';const K=[...txt.matchAll(/^Tranche k=(\d+).*$/gm)];o=K.map(x=>({k:+x[1],livre:true,titre:(/titre probable : « ([^»(]+?) »/.exec(x[0])||[])[1]||null,auteur:'Auteur',confiance:.9}));tok=K.length*(/omets/i.test(txt)?50:95);}
  else if(/UNE zone d'étagère redressée/.test(txt)){type='larges';o=[];tok=300;}
  else return js(r,{candidates:[{content:{parts:[{text:'{}'}]}}]});
  const h={type,m,ko:Math.round(b.length/1024),t:Date.now()};hits.push(h);
  if(reg==='sature'&&!lite){await wait(500);h.s=503;return js(r,{error:{code:503,message:'The model is overloaded.'}},503);}
  if(reg==='panne'){await wait(120000);return;}
  let d=b.length/1e3+1500+tok/150*1000;if(lite)d=d*.6;else if(reg==='lent')d=d*4;await wait(d);h.d=Date.now()-h.t;
  return js(r,{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}],usageMetadata:{promptTokenCount:10,candidatesTokenCount:tok}});};
 await S.open(APP,300);
 await page.evaluate(()=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');localStorage.setItem('scanly_mode','fast');});
 /* étagère dessinée : 13 livres de face */
 geo=await page.evaluate(async({n,noms})=>{const c=document.createElement('canvas');c.width=4032;c.height=3024;const x=c.getContext('2d');x.fillStyle='#d9cdb8';x.fillRect(0,0,4032,3024);x.fillStyle='#6b4a2b';x.fillRect(0,2420,4032,120);const G=[];let X=300;const C=['#7a1f2b','#1f3d7a','#e8e0d0','#2b6b3f','#c98a1b','#3a3a44','#d7d7e0'];
  for(let i=0;i<n;i++){const w=190+(i*53)%110,h=1500+(i*97)%260,y=2420-h;x.fillStyle=C[i%7];x.fillRect(X,y,w,h);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(X+w-5,y,5,h);x.save();x.translate(X+w/2,y+h/2);x.rotate(Math.PI/2);x.fillStyle=i%7===2||i%7===6?'#222':'#fff';x.font='bold 110px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(noms[i],0,0);x.restore();G.push([y/3.024,X/4.032,2420/3.024,(X+w)/4.032].map(Math.round));X+=w+2;}
  const f=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));window.PH=f;return G;},{n:N,noms});
 const cdp=await page.context().newCDPSession(page);
 const scan=async(photos=1)=>{hits=[];await page.evaluate(async photos=>{if(window.IA)IA.lentAt=0;try{closeModal();}catch(e){}openScan();shots.length=0;const mg=document.querySelector('#sMerge');if(mg)mg.checked=false;
   await addFiles(Array.from({length:photos},(_,i)=>new File([PH],'e'+i+'.jpg',{type:'image/jpeg'})));},photos);await wait(500);
  if(BANC||process.env.CPU)await cdp.send('Emulation.setCPUThrottlingRate',{rate:+(process.env.CPU||3)});
  const r=await page.evaluate(async()=>{const t=performance.now();let vu=0,vus=0;const iv=setInterval(()=>{const L=document.querySelectorAll('#sLive li');if(L.length&&!vu)vu=performance.now()-t;vus=Math.max(vus,L.length);},50);await analyze();clearInterval(iv);
   return {ms:performance.now()-t,vu,vus,n:detected.length,lus:detected.filter(d=>d.title).length,cadres:detected.filter(d=>d._box).length,titres:detected.map(d=>d.title).join(),msg:document.querySelector('#sMsg').textContent,etapes:(SCAN_T.steps||[]).map(x=>x.k+' '+(x.ms/1000||0).toFixed(1)).join(' · ')};});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});return r;};
 const sec=x=>(x/1000).toFixed(1)+' s',R={};
 const montre=(k,r)=>console.log(`  ${k} : ${sec(r.ms)}, ${r.lus}/${r.n} livres lus, 1ers livres à l'écran : ${r.vu?sec(r.vu):'non'}\n     ${r.etapes}\n     ${hits.map(h=>h.type+(/lite/.test(h.m)?'*':'')+' '+h.ko+' Ko '+(h.s||(h.d?sec(h.d):'—'))).join(', ')}`);
 for(const [k,p] of [['normal',1],['sature',1],['lent',1],['normal',3]]){if(process.env.SC&&process.env.SC!==k+p)continue;reg=k;if(process.env.PHOTO&&k+p==='normal1')setTimeout(()=>page.screenshot({path:process.env.PHOTO}).catch(()=>{}),9500);const r=await scan(p);R[k+p]=r;montre(k+' '+p+' photo(s)',r);}
 if(BANC){await S.close();process.exit(0);}
 check(R.normal1.ms<17000&&R.normal1.lus===N,'IA normale : 13 livres lus en moins de 17 s (V4.50 : 31 s)',sec(R.normal1.ms));
 check(R.normal1.vu>0&&R.normal1.vu<R.normal1.ms-1500&&R.normal1.vus===N,'titres affichés pendant la lecture',sec(R.normal1.vu)+', '+R.normal1.vus+' lignes');
 check(R.sature1.ms<17000&&R.sature1.lus===N,'IA saturée (503) : le second modèle lit tout (V4.50 : 104 s)',sec(R.sature1.ms));
 check(R.lent1.ms<30000&&R.lent1.lus===N,'IA lente : moins de 30 s (V4.50 : 115 s)',sec(R.lent1.ms));
 check(R.normal3.ms<R.normal1.ms*2.6&&R.normal3.lus===3*N,'3 photos : la suivante se prépare pendant la lecture',sec(R.normal3.ms));
 for(const k in R)check(noms.every(t=>R[k].titres.includes(t))&&R[k].cadres===R[k].n,k+' : bons titres, un cadre par livre');
 reg='panne';await page.evaluate(()=>{for(const k in VITE451.fast)for(const j in VITE451.fast[k])VITE451.fast[k][j]/=5;});   /* V4.59 : durées divisées par 5 */
 const p=await scan(1);montre('panne',p);check(p.ms*5<200000&&p.n===0,'IA muette : on attend au lieu de couper (V4.59), 3 minutes au plus, aucun cadre au hasard (V4.52)',sec(p.ms)+', '+p.n+' cadres');
 check(!await page.evaluate(()=>document.querySelector('#sLive')),'liste provisoire retirée à la fin');
 /* second modèle rapide mais le principal arrive à temps : c'est lui qui compte */
 const pr=await page.evaluate(async()=>{const o=IA.run;IA.run=(t,r)=>new Promise(k=>setTimeout(()=>k(r.eco?'léger':'principal'),r.eco?200:1200));IA.lentAt=Date.now();const v=p=>IA.vite('etagere',{vite:{relais:3000,limite:6000,bon:.5,note:()=>1,...p}});const a=await v({patience:3000}),t=performance.now(),b=await v({patience:700}),d=performance.now()-t;IA.run=o;IA.lentAt=0;return {a,b,d};});
 check(pr.a==='principal'&&pr.b==='léger'&&pr.d<1100,'le modèle principal garde la priorité pendant quelques secondes',JSON.stringify(pr));
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length&&await page.evaluate(()=>+VERSION>=4.51&&JSON.stringify(themes51()).includes('au fur et à mesure')||JSON.stringify(themes51()).includes('Les titres apparaissent pendant la lecture')),'aide à jour',h.join());
 global.window={};require(path.resolve(APP,'i18n_extra.js'));const D=window.SCANLY_I18N_EXTRA,K=['livres repérés','livre repéré','titres lus','titre lu'].filter(x=>!D[x]||D[x].length!==4);check(!K.length,'traductions',K.join(' | '));
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));
 await S.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
