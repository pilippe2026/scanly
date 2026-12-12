// V3.23 : Genre = liste de choix modifiable ; plus de pastille « Photographier » sous le livre ; format papier / numérique / audio + filtre.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;
 await T.open(APP,300);
 const ids=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_back301','0');localStorage.setItem('scanly_back300','0');localStorage.setItem('scanly_isbn319on','0');localStorage.setItem('scanly_spine321','0');
   const c=await newCase('Salon',3),d=await newCase('Livres digitaux',2);curCase=c.id;
   const a=newBook({title:'Le réveil',author:'Guy-Roger Duvert',genre:'Science-fiction',caseId:c.id,row:1,position:1});
   const b=newBook({title:'Sixtine',author:'Caroline Vermalle',genre:'Dark fantasy',caseId:d.id,row:1,position:1});
   const e=newBook({title:'Outsphere',author:'Guy-Roger Duvert',caseId:d.id,row:1,position:2});
   books.push(a,b,e);await DB.putMany('books',[a,b,e]);renderAll();return {a:a.id,b:b.id,e:e.id,c:c.id,d:d.id};});
 // 1. Genre
 await page.evaluate(id=>{localStorage.setItem('scanly_fiche312','full');if(typeof F312!=='undefined')F312.simple=false;apply312();openBook(id);},ids.a);await page.waitForTimeout(800);
 const G=await page.evaluate(()=>{const s=$('#dBody #eGenre');return {tag:s&&s.tagName,val:s&&s.value,n:s?s.options.length:0,mg:!!$('#dBody #bGenres323'),pill:!!$('#ph321'),fmt:!!$('#dBody #eFormat323'),fmtSec:($('#dBody #eFormat323')||{closest:()=>null}).closest('details.fsec20')?.dataset.sec};});
 check(G.tag==='SELECT'&&G.val==='Science-fiction'&&G.n>20&&G.mg,'Genre = liste de choix (prédéfinis) + « Gérer les genres »',JSON.stringify(G));
 check(!G.pill,'plus de pastille « Photographier » sous le livre 3D',G.pill);
 check(G.fmt&&G.fmtSec==='info','champ Format dans Identification (visible en fiche simple)',JSON.stringify(G));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_fiche.png'});
 const V=await page.evaluate(()=>{const s=$('#dBody #eGenre');s.value='Space opera';return {v:s.value,opt:[...s.options].some(o=>o.value==='Space opera')};});
 check(V.v==='Space opera'&&V.opt,'genre trouvé par une recherche (hors liste) : gardé',JSON.stringify(V));
 await page.evaluate(()=>{const s=$('#dBody #eGenre');s.value='Fantasy';$('#dBody #eFormat323').value='numerique';bookDirty=true;$('#bSave').click();});await page.waitForTimeout(900);
 const S=await page.evaluate(id=>{const b=books.find(x=>x.id===id);return {g:b.genre,f:b.format323,badge:!!$('#drawer.on .det-top .fmt323')};},ids.a);
 check(S.g==='Fantasy'&&S.f==='numerique'&&S.badge,'Enregistrer : genre + format numérique, badge 📱 dans la fiche',JSON.stringify(S));
 // nouveau genre par la liste
 await page.evaluate(()=>{window.prompt=()=>'Cosy mystery';const s=$('#dBody #eGenre');s.value='__newGenre';s.dispatchEvent(new Event('change'));});await page.waitForTimeout(300);
 const N=await page.evaluate(()=>({v:$('#dBody #eGenre').value,inList:GENRES.includes('Cosy mystery'),ls:JSON.parse(localStorage.getItem('scanly_genres323')||'[]').includes('Cosy mystery')}));
 check(N.v==='Cosy mystery'&&N.inList&&N.ls,'« ＋ Nouveau genre… » ajoute à la liste (gardée)',JSON.stringify(N));
 // gérer les genres : renommer (fusion) un genre hors liste
 await page.evaluate(()=>{bookDirty=false;closeDrawer();});await page.waitForTimeout(300);
 await page.evaluate(()=>openGenres323());await page.waitForTimeout(300);
 const M=await page.evaluate(()=>{const all=[...document.querySelectorAll('#mbox [data-genre-name]')].map(i=>i.value);return {n:all.length,dark:all.includes('Dark fantasy')};});
 check(M.n>20&&M.dark,'« Gérer les genres » : liste + genres des livres',JSON.stringify(M));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_genres.png'});
 await page.evaluate(()=>{const i=[...document.querySelectorAll('#mbox [data-genre-name]')].find(x=>x.value==='Dark fantasy');i.value='Fantasy';document.querySelector(`#mbox [data-genre-ren="${i.dataset.genreName}"]`).click();});
 await page.waitForFunction(id=>books.find(x=>x.id===id).genre==='Fantasy',ids.b,{timeout:8000}).catch(()=>{});
 const R=await page.evaluate(id=>({g:books.find(x=>x.id===id).genre}),ids.b);check(R.g==='Fantasy','fusion « Dark fantasy » → « Fantasy »',JSON.stringify(R));
 await page.evaluate(()=>closeModal());
 // 3. meuble digital : proposition
 const P=await page.evaluate(async ids=>{await proposeDigital323(true);await new Promise(r=>setTimeout(r,500));const b=books.find(x=>x.id===ids.b),e=books.find(x=>x.id===ids.e),a=books.find(x=>x.id===ids.a);
   const n=newBook({title:'Nouveau Kindle',author:'Z',caseId:ids.d,row:1,position:3});books.push(n);await DB.putMany('books',[n]);
   return {b:b.format323,e:e.format323,a:a.format323,n:n.format323,auto:FMT323.autoFor(ids.d)};},ids);
 check(P.b==='numerique'&&P.e==='numerique'&&P.n==='numerique'&&P.auto==='numerique','meuble « Livres digitaux » : livres marqués numériques, nouveaux aussi',JSON.stringify(P));
 // filtre
 const FL=await page.evaluate(ids=>{F.format='numerique';const v1=visible().map(b=>b.title).sort();F.format='papier';const v2=visible().map(b=>b.title);F.format='';return {v1,v2};},ids);
 check(FL.v1.length===4&&FL.v2.length===0,'filtre Format : numériques / papier',JSON.stringify(FL));
 await page.evaluate(()=>openFilters19());await page.waitForTimeout(300);
 const FP=await page.evaluate(()=>{const s=$('#filterFormat323');s.value='numerique';$('#filterApply19').click();return {opt:s?s.options.length:0,F:F.format,cnt:filterCount19()};});
 check(FP.opt===4&&FP.F==='numerique'&&FP.cnt===1,'panneau Filtres › Format',JSON.stringify(FP));
 await page.evaluate(()=>setView('cat'));await page.waitForTimeout(600);
 const CI=await page.evaluate(()=>document.querySelectorAll('#grid .bk .fmt323i').length);check(CI===4,'catalogue : icône 📱 sur les livres numériques',CI);
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_catalogue.png'});
 await page.evaluate(()=>{$('#filterClear19').click();setView('lib');});
 // sélection : format en lot
 const SB=await page.evaluate(async ids=>{SEL.clear();SEL.add(ids.a);renderSelBar();const s=$('#selFmt323');if(!s)return 'absent';s.value='audio';s.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,500));return books.find(x=>x.id===ids.a).format323;},ids);
 check(SB==='audio','barre de sélection : « Format… » change le format',SB);
 const D=await page.evaluate(async()=>{const k0=localStorage.getItem('scanly_key');localStorage.setItem('scanly_key','test');const w0=webFill80;let calls=0;webFill80=async(x,o)=>{calls++;x.description='Résumé trouvé sur le web';x.web80=Date.now();if(!(o&&o.isNew))await saveBook(x);return ['résumé'];};
   const r=await complete322({title:'Le réveil',author:'Guy-Roger Duvert',publisher:'Inceptio',year:2021,pages:409,isbn:'2490630563'},'2490630563');
   const b=newBook({title:'Outsphere 2',author:'Guy-Roger Duvert',isbn:'2490630563',caseId:curCase,row:1,position:9});b.addedAt=Date.now();books.push(b);await DB.putMany('books',[b]);
   const n=await DESC323.run();const again=await DESC323.run();webFill80=w0;k0?localStorage.setItem('scanly_key',k0):localStorage.removeItem('scanly_key');return {r:r.description||'',n,again,b:b.description||'',calls};});
 check(D.r&&D.b&&D.n===1&&D.again===0,'résumé manquant : cherché à l’ajout par ISBN et rattrapé en arrière-plan (une fois)',JSON.stringify(D));
 const Z=await page.evaluate(async()=>{window.RG323_FORCE=true;localStorage.setItem('scanly_spine321','1');
   const mk=(o)=>{const b=newBook(Object.assign({caseId:curCase,row:2,position:1},o));books.push(b);return b;};
   const d1=mk({title:'Outsphere',series:'Outsphere',volume:1,author:'G',type:'Roman',format323:'numerique',dimH:24,dimE:3,hU:190,pages:400}),d2=mk({title:'Le réveil',series:'Outsphere',volume:2,author:'G',type:'Roman',format323:'numerique',pages:300});
   const p1=mk({title:'Sixtine I',series:'Sixtine',volume:1,author:'C',type:'Roman',hU:150}),p2=mk({title:'Sixtine II',series:'Sixtine',volume:2,author:'C',type:'Roman',hU:170}),p3=mk({title:'Sixtine III',series:'Sixtine',volume:3,author:'C',type:'Roman',hU:178});
   const bd=mk({title:'Ulysse',author:'X',type:'BD',format323:'numerique'});
   await DB.putMany('books',[d1,d2,p1,p2,p3,bd]);SH323=null;
   const D=x=>bookDims(x);const r={d1:D(d1),d2:D(d2),p:[p1,p2,p3].map(x=>D(x).h),bd:D(bd).h};
   await apply321(d2);const w0=d2.dim323;d2.pages=500;d2.updatedAt=Date.now();await DB.putMany('books',[d2]);renderRoom();
   await new Promise(res=>setTimeout(res,4000));r.regen=d2.dim323!==w0&&d2.dim323===dimKey323(d2)&&isGen321(d2);r.noCover=!!d2.spineImg;
   window.RG323_FORCE=false;localStorage.setItem('scanly_spine321','0');return r;});
 check(Z.d1.h===154&&Z.d2.h===154&&Z.bd===182,'numérique : taille standard du type (roman 154, BD 182), dimensions papier ignorées',JSON.stringify(Z));
 check(Z.p[0]===Z.p[1]&&Z.p[1]===Z.p[2]&&Z.p[0]===170,'série : même hauteur pour tous les tomes (médiane)',JSON.stringify(Z.p));
 check(Z.regen&&Z.noCover,'tranche dessinée (même sans couverture) redessinée à la nouvelle forme',JSON.stringify(Z));
 const h=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('3.23')).map(p=>p.t));check(h.length>=2,'aide mise à jour (V3.23)',h.join(' | '));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>parseFloat(VERSION))>=3.23,'version 3.23');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`${failures()} échec(s)`:'Tous les tests V3.23 passent');process.exit(failures()?1:0);
})();
