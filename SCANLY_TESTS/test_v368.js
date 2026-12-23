// V3.68 : tranches lues à la chaîne ; fiche, couverture et dos cherchés pendant la vérification ; lecture faible vérifiée puis relue.
// Réseau simulé avec des délais réalistes (IA 4 s, bases 0,5 s, une base très lente). BANC=1 : ne mesure que les durées (sert à comparer deux versions).
const {start,check,failures}=require('./harness');const APP=process.argv[2],BANC=!!process.env.BANC;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// livre n : titre, ISBN valide
const isbn=n=>{const c='97820000'+String(1000+n);let s=0;for(let i=0;i<12;i++)s+=+c[i]*(i%2?3:1);return c+(10-s%10)%10;};
const NOMS=['Rivage','Tempete','Horloge','Falaise','Lanterne','Verger','Comete','Glacier','Moulin','Sentier','Miroir','Orage','Fougere','Citadelle','Marecage','Boussole'];
const T=n=>'Le Secret '+NOMS[n],GB=n=>({volumeInfo:{title:T(n),authors:['Jeanne Martin'],publisher:'Editions Test',publishedDate:'2019',pageCount:210+n,language:'fr',description:'Resume '+n,categories:['Aventure'],industryIdentifiers:[{type:'ISBN_13',identifier:isbn(n)}]}});
(async()=>{
 const S=await start();const {page,st}=S;const log=[];let img={};
 st.mock={};const js=(r,o,ms)=>wait(ms).then(()=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)}).catch(()=>{}));
 st.mock['www.googleapis.com']=(r,u)=>{const q=decodeURIComponent(u.searchParams.get('q')||'');const n=NOMS.findIndex((x,i)=>q.includes(x)||q.includes(isbn(i)));return js(r,{totalItems:n<0?0:1,items:n<0?[]:[GB(n)]},500);};
 for(const h of ['openlibrary.org','www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu'])st.mock[h]=r=>js(r,{},500);
 st.mock['catalogue.bnf.fr']=r=>wait(+process.env.BNF||7000).then(()=>r.fulfill({status:200,contentType:'text/xml',headers:{'access-control-allow-origin':'*'},body:'<r/>'}).catch(()=>{}));   // base lente
 const im=(r,k)=>wait(600).then(()=>r.fulfill({status:200,contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'},body:Buffer.from(img[k].split(',')[1],'base64')}).catch(()=>{}));
 st.mock['covers.openlibrary.org']=r=>im(r,'front');
 st.mock['m.media-amazon.com']=(r,u)=>/PT01/.test(u.pathname)?im(r,'back'):r.fulfill({status:404,body:''});
 await S.open(APP,300);
 img=await page.evaluate(()=>{const d=f=>{const c=document.createElement('canvas');c.width=400;c.height=600;const x=c.getContext('2d');f(x);return c.toDataURL('image/jpeg',.9);};
  return {front:d(x=>{x.fillStyle='#234';x.fillRect(0,0,400,600);x.fillStyle='#fff';x.fillRect(0,0,400,250);}),back:d(x=>{x.fillStyle='#eee';x.fillRect(0,0,400,600);x.fillStyle='#111';x.fillRect(0,0,180,600);})};});
 await page.evaluate(({NOMS})=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_shop325','1');localStorage.setItem('scanly_isbn319on','0');window.G=[];window.WEAK={};window.busyIA=0;window.maxIA=0;
  window.sp=n=>{const c=document.createElement('canvas');c.width=40;c.height=300;const x=c.getContext('2d');x.fillStyle='hsl('+n*20+',60%,40%)';x.fillRect(0,0,40,300);x.fillStyle='#fff';x.fillRect(10,20+n*10,20,60);return c.toDataURL('image/jpeg',.9);};
  gemini=async(parts,o={})=>{const t0=performance.now(),task=o.task;G.push({task,t:t0});busyIA++;maxIA=Math.max(maxIA,busyIA);try{
   if(/^tranche/.test(task)){await new Promise(r=>setTimeout(r,4000));const read=(n,seul)=>{const w=WEAK[n];if(w&&!seul)return {lu:'',titre:null,confiance:.1};return {lu:'JEANNE MARTIN LE SECRET '+NOMS[n].toUpperCase(),titre:'Le Secret '+NOMS[n],auteur:'Jeanne Martin',type:'Roman',confiance:.9};};
     const ids=window.ORDER.splice(0,/Identifie (\d+) livres/.test(parts[0].text)?+RegExp.$1:1);if(/Identifie \d+ livres/.test(parts[0].text))return {livres:ids.map((n,k)=>({k:k+1,...read(n)}))};return read(ids[0],true);}
   if(task==='dos.verif'){await new Promise(r=>setTimeout(r,1200));return {dos:true,meme_livre:true};}
   await new Promise(r=>setTimeout(r,1500));return o.web?{o:{},src:[]}:[];}finally{busyIA--;}};
  // l'IA simulée retrouve les livres demandés dans l'ordre des images préparées
  window.ORDER=[];const m0=identifyMany49;identifyMany49=async function(L,t){ORDER.push(...L.map(b=>b.n));return m0.apply(this,arguments);};const s0=identifySpine49;identifySpine49=async function(b,t){if(!ORDER.includes(b.n))ORDER.unshift(b.n);return s0.apply(this,arguments);};
 },{NOMS});
 const add=(ids,o={})=>page.evaluate(async({ids,o})=>{const c=cases[0]||await newCase('Test',3);const L=ids.map((n,i)=>newBook({id:'b'+n,n,title:'',unknown:true,caseId:c.id,row:1,position:n+1,spineImg:sp(n),confidence:0,scanConfidence:0,...o}));books.push(...L);await DB.putMany('books',L);renderAll();},{ids,o});
 const until=async(f,ms,a)=>{const t=Date.now();while(Date.now()-t<ms){if(await page.evaluate(f,a))return Date.now()-t;await wait(100);}return -1;};
 /* 1. file d'arrière-plan : 12 tranches */
 await add([...Array(12).keys()]);
 const tT=await until(()=>books.filter(b=>b.title).length===12,240000),tC=await until(()=>books.filter(b=>hasImg360(b,'cover')).length===12,240000),tB=await until(()=>books.filter(b=>hasImg360(b,'backCover')).length===12,240000);
 console.log(`  12 tranches : titres ${(tT/1000).toFixed(1)} s, couvertures ${((tT+tC)/1000).toFixed(1)} s, dos ${tB<0?'non finis':((tT+tC+tB)/1000).toFixed(1)+' s'}`);
 const calls=await page.evaluate(()=>G.filter(g=>/^tranche/.test(g.task)).length);console.log('  appels IA de lecture : '+calls);
 if(BANC){await S.close();process.exit(0);}
 const r=await page.evaluate(()=>books.map(b=>[b.title,b.author,b.publisher,b.year,b.pages,b.isbn,b.unknown,b.scanConfidence]));
 check(tT>0&&tC>=0&&tB>=0,'12 tranches : titre, couverture et dos en place');check(calls===3,'3 demandes à l’IA pour 12 tranches (pas plus qu’avant)',calls);
 check(r.every((x,i)=>x[0]===T(i)&&x[2]==='Editions Test'&&+x[3]===2019&&+x[4]===210+i&&x[5]===isbn(i)&&!x[6]),'chaque fiche reçoit les données de SON livre',r.find((x,i)=>x[5]!==isbn(i))||'');
 check(r.every(x=>x[7]>=.8),'titre lu et connu des bases : plus « incertain »');
 await until(()=>!AUTO84.running,30000);
 /* 2. lecture faible en lot → relue seule */
 await page.evaluate(()=>{G.length=0;ORDER.length=0;WEAK[12]=1;});await add([12,13]);const w=await until(()=>books.filter(b=>b.n>11&&b.title).length===2,60000);
 await until(()=>!AUTO84.running,30000);const g2=await page.evaluate(()=>G.filter(g=>/^tranche/.test(g.task)).length);
 check(w>0&&g2===2,'tranche illisible dans un lot : une seule relecture, titre trouvé',g2+' appels');
 /* 3. fiche : « Identifier avec l'IA » */
 await page.evaluate(()=>localStorage.setItem('scanly_auto84','0'));await add([14,15],{addedAt:1});await page.evaluate(()=>{G.length=0;ORDER.length=0;openBook('b14');});await wait(400);
 await page.evaluate(()=>document.querySelector('#dBody #bIdent').click());const f1=await until(()=>document.querySelector('#eTitle').value!=='',20000);
 const f2=await until(()=>{const e=document.querySelectorAll('.top365 img').length;return e===2&&PEND365.get('b14')?.done;},40000);
 const f=await page.evaluate(()=>({t:eTitle.value,i:eIsbn.value,y:eYear.value,p:ePages.value,e:ePub.value,g:eGenre.value,src:document.querySelector('.res365 small').textContent,saved:books.find(b=>b.id==='b14').title,n:books.length}));
 console.log(`  fiche : titre ${(f1/1000).toFixed(1)} s, tout le reste ${(f2/1000).toFixed(1)} s après`);
 check(f1>0&&f2>=0,'fiche : couverture et dos affichés pendant la vérification');check(f.i===isbn(14)&&f.y==='2019'&&f.p==='224'&&f.e==='Editions Test'&&f.g!=='','cases remplies : ISBN, année, pages, éditeur, genre',JSON.stringify(f));
 check(/Google Books/.test(f.src),'bases qui confirment le titre affichées',f.src);check(!f.saved&&f.n===16,'rien n’est enregistré avant « Enregistrer »');
 if(process.env.PHOTO)await page.screenshot({path:process.env.PHOTO});
 await page.evaluate(()=>document.querySelector('#bSave').click());const f3=await until(()=>{const b=books.find(x=>x.id==='b14');return hasImg360(b,'cover')&&hasImg360(b,'backCover')&&!PEND365.size;},10000);
 const s=await page.evaluate(()=>{const b=books.find(x=>x.id==='b14');return {t:b.title,u:b.unknown,c:cand84(b),i:b.isbn};});check(f3>=0&&s.t===T(14)&&!s.u&&s.i===isbn(14),'après Enregistrer : couverture et dos sur le livre');check(!s.c,'livre identifié : la file de fond ne le relit pas');
 /* 4. enregistrer sans attendre */
 await page.evaluate(()=>{ORDER.length=0;openBook('b15');});await wait(400);await page.evaluate(()=>document.querySelector('#dBody #bIdent').click());await until(()=>document.querySelector('#eTitle').value!=='',20000);
 const q=await page.evaluate(async()=>{const t=performance.now();document.querySelector('#bSave').click();while(!books.find(b=>b.id==='b15').title&&performance.now()-t<9000)await sleep(30);return {ms:performance.now()-t,c:hasImg360(books.find(b=>b.id==='b15'),'cover')};});
 check(q.ms<1500&&!q.c,'Enregistrer n’attend pas la recherche',Math.round(q.ms)+' ms');
 const f4=await until(()=>{const b=books.find(x=>x.id==='b15');return b.isbn&&hasImg360(b,'cover')&&hasImg360(b,'backCover');},40000);check(f4>=0,'la couverture et le dos arrivent ensuite sur le livre enregistré');
 const db=await page.evaluate(async()=>{await load();const b=books.find(x=>x.id==='b15');return {c:hasImg360(b,'cover'),b:hasImg360(b,'backCover'),n:books.length,x:books.some(o=>/^t365/.test(o.id))};});check(db.c&&db.b&&!db.x&&db.n===16,'enregistré pour de bon, aucun livre en trop',JSON.stringify(db));
 /* 5. tableau de vérification : fiches préparées en avance */
 const v=await page.evaluate(async()=>{closeDrawer();const mk=(n,t)=>newBook({id:'d'+n,title:t,author:'Jeanne Martin',confidence:.9,_sel:true,type:'Roman'});detected=[mk(1,'Le Secret Rivage'),mk(2,'Le Secret Orage')];document.querySelector('#modal').classList.add('on');
  const e0=enrich;let n=0;enrich=async function(b){n++;return e0.apply(this,arguments);};reviewAhead365();await sleep(6000);const pre=n,L=detected;L[1].title='Le Secret Miroir';document.querySelector('#modal').classList.remove('on');books.push(...L);
  const t=performance.now();await enrichAhead365(L[0]);const ms=performance.now()-t,m=n;await enrichAhead365(L[1]);enrich=e0;return {pre,ms,m,n,a:L[0].isbn,b:L[1].isbn,same:L[0].id};});
 check(v.pre===2&&v.m===2&&v.ms<200&&v.a===isbn(0),'fiche déjà prête à l’ajout',Math.round(v.ms)+' ms');check(v.n===3&&v.b===isbn(10),'titre corrigé dans le tableau : recherche refaite pour le bon livre');
 /* 6. règles de qualité */
 const k=await page.evaluate(()=>[weak365({o:{titre:'Terre de Fureur'},lu:'TROLLS 5',trust:true,conf:.85}),weak365({o:{titre:'Les Maléfices',serie:'Trolls de Troy'},lu:'TROLLS DE TROY 5',trust:true,conf:.85}),weak365({o:{titre:'X'},lu:'abc',trust:false,contra:true,conf:.3})]);
 check(k.join()==='true,false,false','titre absent du texte lu = lecture à vérifier',k.join());
 const a=await page.evaluate(()=>({t:themes51().some(t=>(t.topics||[]).some(x=>x.k365)),v:steps41().some(x=>x.s365)}));global.window={};require(require('path').resolve(APP,'i18n_extra.js'));   // chargé par l'application seulement hors français
 a.en=(window.SCANLY_I18N_EXTRA['Fiche, couverture et dos ensemble']||[]).length===4;check(a.t&&a.v&&a.en,'aide « ? », visite guidée et traductions');
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
