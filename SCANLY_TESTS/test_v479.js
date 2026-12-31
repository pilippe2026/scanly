// V4.79 : une seule lecture des tranches (séparer, livre oublié, tranche remplacée, candidat) ; durée totale de chaque demande à l'IA.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 const S=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=S;await S.open(APP,300);
 await page.evaluate(()=>{localStorage.setItem('scanly_key','k');localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');window.confirm=()=>true;
  safetyPoint18=async()=>true;ask312=async m=>{window.Q=m;return window.OUI!==false;};enrich=async b=>b;bgComplete=()=>{};couverture477=async()=>'rien';
  window.G=[];gemini=async(parts,o)=>{const n=parts.filter(p=>p.inlineData).length;G.push({task:o.task,n,vite:!!o.vite,limite:o.vite&&o.vite.limite,t:parts[0].text+parts.slice(1).map(p=>p.text||'').join('')});if(window.ERR)throw new Error(ERR);return window.REP(o,parts);};
  window.L=(t,c,x={})=>({lu:c<.1?'':(t+' '+(x.auteur||'Auteur Test')).toUpperCase(),titre:t,auteur:'Auteur Test',serie:null,tome:null,editeur:'Éd',type:'Roman',confiance:c,...x});
  window.photo=(()=>{const c=document.createElement('canvas');c.width=600;c.height=800;const g=c.getContext('2d');['#a33','#3a3','#33a','#aa3'].forEach((k,i)=>{g.fillStyle=k;g.fillRect(i*150,0,150,800);});return c.toDataURL('image/jpeg',.9);})();
  window.pose=async(x={})=>{for(const b of [...books])await DB.del('books',b.id);books.length=0;imports.length=0;const cs=cases[0]||await newCase('Salon',3);const im={id:'im1',date:new Date().toISOString(),caseId:cs.id,count:3,photos:[photo],hd:[photo]};await DB.put('imports',im);imports.push(im);
   const q=(a,b)=>[[a,0],[b,0],[b,1],[a,1]],sp=extractQuad(await srcToImg(photo),quadPx(q(.25,.75),await srcToImg(photo))).crop;
   const M=[newBook({id:'g',title:'Voisin',author:'X',caseId:cs.id,row:1,position:1,importId:'im1'}),newBook({id:'b',title:'Bloc',author:'Y',isbn:'9782070360024',year:1999,caseId:cs.id,row:1,position:2,importId:'im1',srcRef:{imp:'im1',pi:0},quad:q(.25,.75),spineImg:sp,wU:40,hU:170,...x}),newBook({id:'d',title:'Droite',author:'Z',caseId:cs.id,row:1,position:3,importId:'im1'})];
   await DB.putMany('books',M);books.push(...M);G.length=0;window.ERR='';window.OUI=true;window.Q='';renderAll();};});
 /* 1. Séparer */
 const sep=async()=>{const x=await page.evaluate(async()=>{const b=books.find(x=>x.id==='b');openSplit(b);await sleep(800);const r=$('#spI').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});await page.mouse.click(...x);await page.waitForTimeout(150);
  return page.evaluate(async()=>{if($('#spOk').disabled)return 'pas de coupure';$('#spOk').click();for(let i=0;i<100&&(books.length<4||!$('#spOk')||$('#spOk').querySelector('.spin'));i++)await sleep(50);await sleep(400);
   closeModal();return books.slice().sort((p,q)=>p.position-q.position).map(o=>({id:o.id,t:o.title,u:!!o.unknown,c:o.scanConfidence??null,p:o.ai84&&o.ai84.titre||'',a:!!(o.ai84&&o.ai84.applied),e:o.ai84&&o.ai84.err||'',i:o.isbn||''}));});};
 await page.evaluate(async()=>{await pose();REP=o=>o.task==='tranche'?{livres:[{k:1,...L('Dune',.95)},{k:2,...L('Fantôme',.05)}]}:L('Fantôme',.05);});
 let r=await sep(),g=await page.evaluate(()=>G);
 check(Array.isArray(r)&&r.length===4,'séparer : deux livres à leur place',JSON.stringify(r));
 if(Array.isArray(r)&&r.length===4){check(r[1].t==='Dune'&&!r[1].u&&r[1].c>=.9&&!r[1].i,'lecture sûre : appliquée, avec sa confiance ; ISBN de l’ancien livre parti',JSON.stringify(r[1]));check(r[2].u&&!r[2].t&&r[2].p==='Fantôme'&&!r[2].a,'tranche illisible : proposition, pas un titre',JSON.stringify(r[2]));}
 check(g[0].task==='tranche'&&g[0].vite&&g[0].limite<=40000&&g[0].n===6&&/Voisins déjà identifiés/.test(g[0].t)&&/Voisin/.test(g[0].t),'photo d’origine (3 images par livre), voisins, 40 s au plus',JSON.stringify({...g[0],t:0}));
 check(await page.evaluate(()=>{const b=books.find(o=>o.unknown);return !!(b&&reviewReasons18(b).length);}),'le doute est dans « À vérifier »');
 await page.evaluate(async()=>{await pose();ERR='L\'IA met trop de temps à répondre';});r=await sep();
 check(Array.isArray(r)&&r.length===4&&r[1].u&&r[2].u&&!r[1].e&&!r[2].e&&await page.evaluate(()=>books.filter(o=>o.unknown).every(cand84)),'IA muette : livres gardés, à relire en fond',JSON.stringify(r));
 /* tranche rephotographiée, puis séparée : l'ancienne photo entière ne sert plus */
 const ph=await page.evaluate(async()=>{await pose({quad:null,srcRef:null,importId:null});const b=books.find(x=>x.id==='b');await photo450(b,await srcToImg(photo));const av=!!await nette450(b);b.coupe479=true;const ap=!!await nette450(b);await photo450(b,await srcToImg(photo));return [av,ap,!!await nette450(b)];});
 check(ph.join()==='true,false,true','tranche rephotographiée puis séparée : chaque morceau lu seul',ph.join());
 /* 2. livre oublié et tranche remplacée, dans « Photo d'origine » */
 const orig=async(bouton)=>page.evaluate(async bouton=>{const b=books.find(x=>x.id==='b');await openOrigin(b);await sleep(400);const c=$('#ogC'),r=c.getBoundingClientRect(),ev=(t,x,y)=>(t==='mousedown'?c:window).dispatchEvent(new MouseEvent(t,{bubbles:true,button:0,buttons:1,clientX:x,clientY:y}));$('#ogFit').click();await sleep(200);
   const X=r.left+r.width/2,Y=r.top+r.height/2;ev('mousedown',X-20,Y-80);ev('mousemove',X,Y);ev('mousemove',X+30,Y+80);ev('mouseup',X+30,Y+80);await sleep(200);if($(bouton).disabled)return 'pas de cadre';const n=books.length;$(bouton).click();for(let i=0;i<100&&$(bouton);i++)await sleep(50);await sleep(400);closeModal();
   const o=books.find(x=>x.id==='b'),nv=books.filter(x=>!['g','b','d'].includes(x.id));return {b:[o.title,o.volume||null,o.isbn||'',!!o.sur478,o.scanConfidence??null],nv:nv.map(x=>[x.title,!!x.unknown,x.ai84&&x.ai84.titre||'']),q:Q,g:G.map(x=>x.task+x.n)};},bouton);
 await page.evaluate(async()=>{await pose();REP=()=>L('Fantôme',.05);});let o=await orig('#ogAdd');check(o.nv&&o.nv.length===1&&o.nv[0][1]&&!o.nv[0][0]&&o.nv[0][2]==='Fantôme','livre oublié, lecture douteuse : ajouté « à identifier » avec sa proposition',JSON.stringify(o));
 await page.evaluate(async()=>{await pose();REP=()=>L('Dune',.3);});o=await orig('#ogAdd');check(await page.evaluate(()=>{const b=books.find(o=>!['g','b','d'].includes(o.id));return b&&(b.unknown||b.scanConfidence<.6)&&reviewReasons18(b).length>0;}),'livre oublié lu à 30 % : jamais enregistré comme sûr',JSON.stringify(o.nv));
 await page.evaluate(async()=>{await pose();REP=()=>L('Dune',.95);});o=await orig('#ogAdd');check(o.nv&&o.nv[0]&&o.nv[0][0]==='Dune'&&!o.nv[0][1]&&o.g[0]==='tranche3','livre oublié, lecture sûre : titre rempli',JSON.stringify(o));
 await page.evaluate(async()=>{await pose();REP=()=>L('Dune',.3);});o=await orig('#ogRep');check(o.b&&o.b[0]==='Bloc'&&!o.q,'tranche remplacée, lecture douteuse : titre gardé, sans question',JSON.stringify(o));
 await page.evaluate(async()=>{await pose();REP=()=>L('Dune',.95);OUI=false;});o=await orig('#ogRep');check(o.b&&o.b[0]==='Bloc'&&/Dune/.test(o.q),'autre titre sûr : demandé, refusé = rien ne change',JSON.stringify(o));
 await page.evaluate(async()=>{await pose();REP=()=>L('Dune',.95);});o=await orig('#ogRep');check(o.b&&o.b[0]==='Dune'&&o.b[3],'accepté : titre changé et confirmé',JSON.stringify(o));
 /* 3. candidat séparé */
 const ca=await page.evaluate(async()=>{await pose();REP=()=>({livres:[{k:1,...L('Dune',.95)},{k:2,...L('Fantôme',.05)}]});const b=books.find(x=>x.id==='b'),p=()=>({title:'',d:{},row:1,sp:{crop:b.spineImg},quad:b.quad}),P=[p(),p()],n=books.length;await candidats479(P,b,{},{imp:imports[0],pi:0});return [P[0].title,P[0].d.confiance,P[1].title,P[1].d.confiance,books.length===n];});
 check(ca[0]==='Dune'&&ca[1]>.9&&ca[2]!=='Fantôme'&&ca[3]<=.4&&ca[4],'candidat séparé : confiance réelle, rien d’ajouté à la bibliothèque',JSON.stringify(ca));
 /* 4. durée : aucune demande ne dépasse la sienne, même si la réponse se fige après les en-têtes */
 await page.close();const p2=await S.ctx.newPage();p2.on('pageerror',e=>S.errors.push(e.message));await p2.goto('https://scanly.test/');await p2.waitForFunction(()=>typeof books!=='undefined'&&DB.db);
 const d=await p2.evaluate(async()=>{localStorage.setItem('scanly_key','k');const f0=window.fetch,out={};window.fetch=async(u,o)=>/generateContent/.test(String(u))?{ok:true,status:200,headers:new Headers(),json:()=>new Promise(()=>{})}:f0(u,o);
  for(const t of Object.keys(DUREE479))DUREE479[t]=[1500,700];const go=async(task,x={})=>{const t0=Date.now();try{await gemini([{text:task+Math.random()}],{task,json:true,...x});return 'réponse';}catch(e){return [Date.now()-t0,e.message];}};
  for(const t of ['import','isbn.ia','photo.livre','couv.lue','codebarre','etagere','tomes','enrichir'])out[t]=await go(t,t==='enrichir'?{limit:0}:{});out.vite=await go('tranche',{vite:{relais:300,limite:1500,bon:1,note:()=>1}});
  window.fetch=f0;const g0=gemini;let k=0;gemini=async p=>{if(k++%2===0||/zzz/.test(p[0].text))throw new Error('L\'IA met trop de temps à répondre');return {livres:[{titre:'A'}]};};const l=await aiList33({kind:'text',text:('zzz '.repeat(2000)+'\n')+('b '.repeat(4500)+'\n')},()=>{});gemini=g0;out.liste=[l.length,l.manque479];return out;});
 const lents=Object.entries(d).filter(([k,v])=>k!=='liste'&&!(Array.isArray(v)&&v[0]<4500&&/trop de temps/.test(v[1])));check(!lents.length,'réponse figée : chaque demande s’arrête à sa durée, avec un message clair',JSON.stringify(lents.length?lents:Object.values(d).map(v=>v[0])));
 check(d.liste[1]&&d.liste[1][0]===1&&d.liste[1][1]===2&&d.liste[0]===1,'import : ce qui est lu est gardé, ce qui manque est compté',JSON.stringify(d.liste));
 const h=await p2.evaluate(()=>[VERSION,helpCoverage61().filter(x=>x.v==='4.79').map(x=>x.ok)]);check(h[0]>='4.79'&&h[1].every(Boolean),'version et aide',JSON.stringify(h));
 check(!S.errors.length,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
