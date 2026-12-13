// V3.05 : couverture introuvable -> l'ISBN est d'abord retrouvé sur le web (Babelio, Fnac, Amazon…), puis la couverture par ISBN.
// Cas réel : « La Quête du Temps, Tome 3 » (Lise Barrow, autoédition) avec un éditeur deviné faux (« Pocket Jeunesse »).
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const COV=fs.readFileSync(path.join(__dirname,'fixtures_v286/couverture.png'));
const CORS={'access-control-allow-origin':'*'},J=(r,o,st=200)=>r.fulfill({status:st,headers:CORS,contentType:'application/json',body:JSON.stringify(o)});
const IMG=(r,b)=>r.fulfill({status:200,headers:CORS,contentType:'image/png',body:b});
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);await T.ctx.addInitScript(()=>{try{localStorage.setItem('scanly_shop325','1');}catch(e){}}); /* V3.25 : sites marchands activés pour ce test */const {page}=T;const prompts=[];const amz=[];
 T.st.mock={
  'www.googleapis.com':r=>J(r,{totalItems:0}),'openlibrary.org':(r,u)=>J(r,/search/.test(u.pathname)?{docs:[]}:{}),'covers.openlibrary.org':r=>r.fulfill({status:404,body:''}),
  'catalogue.bnf.fr':r=>r.fulfill({status:200,headers:CORS,contentType:'application/xml',body:'<?xml version="1.0"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/"><srw:records/></srw:searchRetrieveResponse>'}),
  'm.media-amazon.com':(r,u)=>{amz.push(u.pathname);return /2959163133/.test(u.pathname)?IMG(r,COV):r.fulfill({status:404,body:''});},
  'images-na.ssl-images-amazon.com':r=>r.fulfill({status:404,body:''}),
  'generativelanguage.googleapis.com':(r,u)=>{
   if(/\/v1beta\/models$/.test(u.pathname))return J(r,{models:[{name:'models/gemini-2.5-flash',supportedGenerationMethods:['generateContent']}]});
   const b=JSON.parse(r.request().postData()||'{}'),txt=(b.contents||[]).flatMap(c=>c.parts||[]).map(p=>p.text||'').join(' ');prompts.push(txt);let o={};
   if(/IDENTITÉ EXACTE/.test(txt)){
     if(/Lise Barrow/.test(txt))o={titre:'La Quête du Temps',sous_titre:'Temps 3 : Discordances',auteur:'Lise Barrow',serie:'La Quête du Temps',tome:3,editeur:'Lise Barrow',annee:2024,isbn13_papier:'978-2-9591631-3-5',isbn10_papier:'2959163133',isbn13_numerique:'9782959163142',page_isbn:'https://www.babelio.com/livres/Barrow-La-Quete-du-temps-tome-3--Discordances/1744132',couverture:null};
     else if(/Mauvais Tome/.test(txt))o={titre:'Mauvais Tome',auteur:'Jean Martin',tome:2,editeur:'X',isbn13_papier:'9782070612758'};
     else if(/Déjà Pris/.test(txt))o={titre:'Déjà Pris',auteur:'Paul Durand',editeur:'Y',isbn13_papier:'9782959163135'};
   } else if(/PREMIÈRE DE COUVERTURE/.test(txt))o={isbn:null,pages:[]};
   else if(/Ouvre chacune/.test(txt))o={images:[]};
   return J(r,{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]});}};
 await T.open(APP,300);
 const ids=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_model','gemini-2.5-flash');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_back301','0');localStorage.setItem('scanly_back300','0');
   const c=await newCase('Salon',3);const L=[
    newBook({title:'La Quête du Temps, Tome 3',author:'Lise Barrow',series:'La Quête du Temps',volume:3,publisher:'Pocket Jeunesse',year:2020,type:'Jeunesse',caseId:c.id,row:1,position:1}),
    newBook({title:'Mauvais Tome',author:'Jean Martin',series:'Mauvais',volume:3,caseId:c.id,row:1,position:2}),
    newBook({title:'Déjà Pris',author:'Paul Durand',caseId:c.id,row:1,position:3})];
   await DB.putMany('books',L);books.push(...L);curCase=c.id;renderAll();return L.map(b=>b.id);});
 const find=async id=>{await page.evaluate(id=>{NAV.list=books.map(b=>b.id);NAV.cur=id;openBook(id);},id);await page.waitForTimeout(500);
   await page.evaluate(()=>$('#dBody #bCoverFind69').click());
   await page.waitForFunction(id=>{const b=books.find(x=>x.id===id);return b.cover||/Aucune couverture/.test(document.body.innerText);},id,{timeout:40000}).catch(()=>{});await page.waitForTimeout(600);
   return page.evaluate(id=>{const b=books.find(x=>x.id===id);return {cover:b.cover,src:b.coverSrc86,isbn:b.isbn,pub:b.publisher,old:b.pubOld305,sub:b.subtitle,year:b.year};},id);};
 const A=await find(ids[0]);
 check(A.cover==='https://m.media-amazon.com/images/P/2959163133.01._SCLZZZZZZZ_.jpg','« La Quête du Temps, Tome 3 » : ISBN retrouvé sur le web, couverture Amazon par ISBN',JSON.stringify(A));
 check(A.isbn==='9782959163135'&&A.sub==='Temps 3 : Discordances'&&A.year===2024,'fiche complétée : ISBN papier, sous-titre, année',JSON.stringify(A));
 check(A.pub==='Lise Barrow'&&A.old==='Pocket Jeunesse','éditeur deviné « Pocket Jeunesse » corrigé (ancien gardé)',A.pub+' / '+A.old);
 const idp=prompts.find(p=>/IDENTITÉ EXACTE/.test(p)&&/Lise Barrow/.test(p))||'';
 check(/indices_peut_etre_faux/.test(idp)&&/Pocket Jeunesse/.test(idp)&&/Babelio/.test(idp)&&/Booknode/.test(idp),'éditeur et année envoyés comme « peut-être faux » ; Babelio, Booknode demandés');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_quete.png'});
 const persisted=await page.evaluate(async id=>(await DB.allRaw('books')).find(x=>x.id===id).isbn,ids[0]);check(persisted==='9782959163135','ISBN enregistré dans la base',persisted);
 await page.evaluate(()=>{if(typeof closeDrawer==='function')closeDrawer();});
 const B=await find(ids[1]);check(!B.cover&&!B.isbn&&B.pub==null,'réponse d’un autre tome refusée (rien n’est modifié)',JSON.stringify(B));
 await page.evaluate(()=>{if(typeof closeDrawer==='function')closeDrawer();});
 const C=await find(ids[2]);check(!C.isbn&&C.pub==null,'ISBN déjà porté par un autre livre de la bibliothèque : refusé',JSON.stringify(C));
 // fond (sans recherche approfondie) : une seule tentative d'identité par livre
 const n0=prompts.filter(p=>/IDENTITÉ EXACTE/.test(p)).length;
 await page.evaluate(async id=>{const b=books.find(x=>x.id===id);delete b.id305;await coverWeb86(b,{engine:false,deep:false});await coverWeb86(b,{engine:false,deep:false});},ids[1]);
 const n1=prompts.filter(p=>/IDENTITÉ EXACTE/.test(p)).length;check(n1-n0===1,'en fond : une seule recherche d’identité par livre',n1-n0);
 const h=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('3.05')).map(p=>p.t+' : '+p.steps.length));check(h.length>=1,'aide : sujet mis à jour V3.05',h.join(' | '));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>VERSION)>='3.05','version 3.05');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`${failures()} échec(s)`:'Tous les tests V3.05 passent');process.exit(failures()?1:0);
})();
