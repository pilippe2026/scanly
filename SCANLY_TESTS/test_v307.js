// V3.07 : recherche d'ISBN plus tolérante (tome « Temps 3 », 2e question Amazon), raison de l'échec affichée, ISBN gardé.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const COV=fs.readFileSync(path.join(__dirname,'fixtures_v286/couverture.png'));
const CORS={'access-control-allow-origin':'*'},J=(r,o,st=200)=>r.fulfill({status:st,headers:CORS,contentType:'application/json',body:JSON.stringify(o)});
const IMG=(r,b)=>r.fulfill({status:200,headers:CORS,contentType:'image/png',body:b});
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);await T.ctx.addInitScript(()=>{try{localStorage.setItem('scanly_shop325','1');}catch(e){}}); /* V3.25 : sites marchands activés pour ce test */const {page}=T;const prompts=[];let gemDown=false;
 T.st.mock={
  'www.googleapis.com':r=>J(r,{totalItems:0}),'openlibrary.org':(r,u)=>J(r,/search/.test(u.pathname)?{docs:[]}:{}),'covers.openlibrary.org':r=>r.fulfill({status:404,body:''}),
  'catalogue.bnf.fr':r=>r.fulfill({status:200,headers:CORS,contentType:'application/xml',body:'<?xml version="1.0"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/"><srw:records/></srw:searchRetrieveResponse>'}),
  'm.media-amazon.com':(r,u)=>/2959163133/.test(u.pathname)?IMG(r,COV):r.fulfill({status:404,body:''}),
  'images-na.ssl-images-amazon.com':r=>r.fulfill({status:404,body:''}),
  'generativelanguage.googleapis.com':(r,u)=>{
   if(/\/v1beta\/models$/.test(u.pathname))return J(r,{models:[{name:'models/gemini-2.5-flash',supportedGenerationMethods:['generateContent']}]});
   if(gemDown)return J(r,{error:{message:'Internal error'}},500);
   const b=JSON.parse(r.request().postData()||'{}'),txt=(b.contents||[]).flatMap(c=>c.parts||[]).map(p=>p.text||'').join(' ');prompts.push(txt);let o={};
   if(/IDENTITÉ EXACTE/.test(txt)){
     if(/Lise Barrow/.test(txt))o={titre:'La Quête du Temps - Temps 3 : Discordances',auteur:'Lise Barrow',tome:'Temps 3',editeur:'Lise Barrow',annee:2024,isbn13_papier:null};
     else if(/Mauvais/.test(txt))o={titre:'Mauvais',auteur:'Jean Martin',tome:'T2',isbn13_papier:'9782070612758'};
     else if(/Sans Image/.test(txt))o={titre:'Sans Image',auteur:'Ana Lis',isbn13_papier:'9782266160728',editeur:'Z'};
   } else if(/ISBN-10/.test(txt)&&/Lise Barrow/.test(txt))o={titre:'La Quête du Temps',auteur:'Lise Barrow',serie:'La Quête du Temps',tome:3,isbn10_papier:'2959163133',isbn13_papier:'978-2959163135',page_isbn:'https://www.amazon.fr/dp/2959163133'};
   else if(/PREMIÈRE DE COUVERTURE/.test(txt))o={isbn:null,pages:[]};
   else if(/Ouvre chacune/.test(txt))o={images:[]};
   return J(r,{candidates:[{content:{parts:[{text:'Voici :\n```json\n'+JSON.stringify(o)+'\n```'}]}}]});}};
 await T.open(APP,300);
 const ids=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_model','gemini-2.5-flash');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_back301','0');localStorage.setItem('scanly_back300','0');
   const c=await newCase('Salon',3);const L=[
    newBook({title:'La Quête du Temps, Tome 3',author:'Lise Barrow',series:'La Quête du Temps',volume:3,publisher:'Pocket Jeunesse',year:2020,type:'Jeunesse',caseId:c.id,row:1,position:1}),
    newBook({title:'Mauvais, Tome 3',author:'Jean Martin',series:'Mauvais',volume:3,caseId:c.id,row:1,position:2}),
    newBook({title:'Sans Image',author:'Ana Lis',caseId:c.id,row:1,position:3}),
    newBook({title:'Panne IA',author:'Léo Ferré',caseId:c.id,row:1,position:4})];
   await DB.putMany('books',L);books.push(...L);curCase=c.id;renderAll();return L.map(b=>b.id);});
 const find=async(id,viaReview)=>{
   if(viaReview){await page.evaluate(id=>{openReviewBook18(id);},id);await page.waitForTimeout(600);
     const has=await page.evaluate(()=>!!document.querySelector('#rev96 [data-r96="cover"]'));
     console.log('    (bouton À vérifier présent : '+has+')');
     if(has)await page.evaluate(()=>document.querySelector('#rev96 [data-r96="cover"]').click());else await page.evaluate(()=>act96('cover'));}
   else{await page.evaluate(id=>{NAV.list=books.map(b=>b.id);NAV.cur=id;openBook(id);},id);await page.waitForTimeout(500);await page.evaluate(()=>$('#dBody #bCoverFind69').click());}
   await page.waitForFunction(id=>{const b=books.find(x=>x.id===id);return b.cover||/Aucune couverture/.test($('#toast').textContent);},id,{timeout:60000}).catch(()=>{});await page.waitForTimeout(700);
   return page.evaluate(id=>{const b=books.find(x=>x.id===id);return {cover:b.cover,isbn:b.isbn,pub:b.publisher,year:b.year,msg:$('#toast').textContent};},id);};
 const A=await find(ids[0],true);
 check(A.cover==='https://m.media-amazon.com/images/P/2959163133.01._SCLZZZZZZZ_.jpg','À vérifier › Chercher la couverture : tome « Temps 3 » accepté, 2e question (ISBN Amazon) → couverture',JSON.stringify(A));
 check(A.isbn==='9782959163135'&&A.pub==='Lise Barrow'&&A.year===2024,'fiche corrigée : ISBN, éditeur, année',JSON.stringify(A));
 check(prompts.some(p=>/ISBN-10/.test(p)&&/amazon\.fr/.test(p)),'2e question ciblée Amazon/Babelio/Fnac');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_quete.png'});
 await page.evaluate(()=>{if(typeof closeDrawer==='function')closeDrawer();});
 const B=await find(ids[1]);check(!B.cover&&/autre tome/.test(B.msg),'autre tome trouvé : refusé et dit',B.msg);
 await page.evaluate(()=>{if(typeof closeDrawer==='function')closeDrawer();});
 const C=await find(ids[2]);const Cdb=await page.evaluate(async id=>(await DB.allRaw('books')).find(x=>x.id===id).isbn,ids[2]);
 check(!C.cover&&C.isbn==='9782266160728'&&Cdb==='9782266160728'&&/ISBN trouvé/.test(C.msg),'ISBN trouvé sans image : gardé (fiche + base) et dit',JSON.stringify(C)+' db='+Cdb);
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_sansimage.png'});
 await page.evaluate(()=>{if(typeof closeDrawer==='function')closeDrawer();});gemDown=true;
 const D=await find(ids[3]);check(!D.cover&&/n’a pas répondu/.test(D.msg),'IA en panne : raison affichée',D.msg);
 gemDown=false;await page.evaluate(()=>{localStorage.removeItem('scanly_key');if(typeof closeDrawer==='function')closeDrawer();});
 const E=await find(ids[3]);check(/clé Gemini/.test(E.msg),'sans clé Gemini : dit',E.msg);
 const h=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('3.07')).map(p=>p.t));check(h.length>=1,'aide : sujet V3.07',h.join(' | '));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>VERSION)>='3.07','version 3.07');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`${failures()} échec(s)`:'Tous les tests V3.07 passent');process.exit(failures()?1:0);
})();
