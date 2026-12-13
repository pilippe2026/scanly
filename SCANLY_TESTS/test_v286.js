// V2.86 : couverture introuvable (petits éditeurs, autoédition) -> recherche sur tout le web, images vérifiées.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const COV=fs.readFileSync(path.join(__dirname,'fixtures_v286/couverture.png')),BAN=fs.readFileSync(path.join(__dirname,'fixtures_v286/bandeau.png'));
const CORS={'access-control-allow-origin':'*'},J=(r,o,st=200)=>r.fulfill({status:st,headers:CORS,contentType:'application/json',body:JSON.stringify(o)});
const IMG=(r,b)=>r.fulfill({status:200,headers:CORS,contentType:'image/png',body:b});
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;const prompts=[];
 T.st.mock={
  'www.googleapis.com':r=>J(r,{totalItems:0}),'openlibrary.org':(r,u)=>J(r,/search/.test(u.pathname)?{docs:[]}:{}),'covers.openlibrary.org':r=>r.fulfill({status:404,body:''}),
  'catalogue.bnf.fr':r=>r.fulfill({status:200,headers:CORS,contentType:'application/xml',body:'<?xml version="1.0"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/"><srw:records/></srw:searchRetrieveResponse>'}),
  'www.abebooks.fr':(r,u)=>/bandeau/.test(u.pathname)?IMG(r,BAN):r.fulfill({status:404,body:''}),
  'images.centprod.com':r=>IMG(r,COV),'lisebarrow.com':r=>IMG(r,COV),
  'generativelanguage.googleapis.com':(r,u)=>{
   if(/\/v1beta\/models$/.test(u.pathname))return J(r,{models:[{name:'models/gemini-2.5-flash',supportedGenerationMethods:['generateContent']}]});
   const b=JSON.parse(r.request().postData()||'{}'),txt=(b.contents||[]).flatMap(c=>c.parts||[]).map(p=>p.text||'').join(' ');prompts.push(txt);let o={};
   if(/PREMIÈRE DE COUVERTURE/.test(txt))o=/Le Journal/.test(txt)?{isbn:null,pages:[{page:'https://www.decitre.fr/livres/le-journal',site:'Decitre',image:'https://images.centprod.com/journal-cover.jpg'}]}:/Lise Barrow/.test(txt)?{isbn:null,pages:[{page:'https://lisebarrow.com/la-quete-du-temps/',site:'lisebarrow.com',image:'https://lisebarrow.com/wp-content/uploads/quete-du-temps-3.jpg'}]}
     :{isbn:null,pages:[{page:'https://www.abebooks.fr/route-du-temps/plp',site:'AbeBooks',image:'https://www.abebooks.fr/inventee.jpg'},{page:'https://www.abebooks.fr/x',site:'AbeBooks',image:'https://www.abebooks.fr/bandeau.png'},{page:'https://www.labourseauxlivres.fr/route',site:'La Bourse aux livres',image:null}]};
   else if(/Ouvre chacune de ces pages/.test(txt))o={images:[{page:'https://www.labourseauxlivres.fr/route',image:'https://images.centprod.com/3025598259309/route-cover-thumb.jpg'}]};
   else if(/Recherche sur le web/.test(txt))o={titre:'Le Journal'};
   else if(/ISBN-13 de l'édition/.test(txt))o={isbn:null};
   return J(r,{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]});}};
 await T.open(APP,300);
 const ids=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_model','gemini-2.5-flash');localStorage.setItem('scanly_cov69_offer','x');
   const c=await newCase('Salon',3);const L=[newBook({title:'La Route du temps',author:'Philippe Guillemant',publisher:'Le Temps Présent',type:'Essai',caseId:c.id,row:1,position:1}),
    newBook({title:'La Quête du Temps, Tome 3',author:'Lise Barrow',series:'La Quête du Temps',volume:3,type:'Roman',caseId:c.id,row:1,position:2}),
    newBook({title:'Le Journal',author:'Jeanne Dupont',type:'Roman',caseId:c.id,row:1,position:3}),newBook({title:'Sans clé',author:'X',caseId:c.id,row:1,position:4})];
   await DB.putMany('books',L);books.push(...L);curCase=c.id;renderAll();return L.map(b=>b.id);});
 const find=async id=>{await page.evaluate(id=>{NAV.list=books.map(b=>b.id);NAV.cur=id;openBook(id);},id);await page.waitForTimeout(500);
   await page.evaluate(()=>$('#dBody #bCoverFind69').click());
   await page.waitForFunction(id=>{const b=books.find(x=>x.id===id);return b.cover||/Aucune couverture/.test(document.body.innerText);},id,{timeout:40000}).catch(()=>{});await page.waitForTimeout(400);
   return page.evaluate(id=>{const b=books.find(x=>x.id===id);return {cover:b.cover,src:b.coverSrc86,none:/Aucune couverture/.test(document.body.innerText)};},id);};
 const A=await find(ids[0]);
 check(A.cover==='https://images.centprod.com/3025598259309/route-cover-thumb.jpg','« La Route du temps » : adresse inventée et bandeau refusés, image réelle trouvée en relisant les pages',JSON.stringify(A));
 check(prompts.some(p=>/PREMIÈRE DE COUVERTURE/.test(p)&&/AbeBooks/.test(p)&&/site de l’éditeur/.test(p)),'recherche web : éditeur, auteur, libraires et sites d’occasion');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_route.png'});
 await page.evaluate(()=>{if(typeof closeDrawer==='function')closeDrawer();});
 const B=await find(ids[1]);check(B.cover==='https://lisebarrow.com/wp-content/uploads/quete-du-temps-3.jpg'&&/lisebarrow/.test(B.src||''),'« La Quête du Temps, Tome 3 » (autoédition) : couverture du site de l’auteur',JSON.stringify(B));
 const n=prompts.filter(p=>/Ouvre chacune/.test(p)).length;check(n===1,'2e passage seulement quand le 1er ne donne aucune image valable',n);
 // fond : Prix réels et couvertures (web)
 await page.evaluate(async id=>{const b=books.find(x=>x.id===id);await webFill80(b,{});},ids[2]);
 const C=await page.evaluate(id=>books.find(x=>x.id===id).cover,ids[2]);check(!!C,'recherche web en fond : livre sans couverture complété',C);
 // sans clé Gemini
 await page.evaluate(()=>{localStorage.removeItem('scanly_key');if(typeof closeDrawer==='function')closeDrawer();});const k0=prompts.length;
 const D=await find(ids[3]);check(!D.cover&&prompts.length===k0,'sans clé : aucun appel IA, message clair',JSON.stringify(D));
 const h=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('2.86')).map(p=>p.t));check(h.length>=1,'aide : sujet V2.86',h.join(' | '));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>VERSION)>='2.86','version 2.86');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`${failures()} échec(s)`:'Tous les tests V2.86 passent');process.exit(failures()?1:0);
})();
