// V2.89 : le dos du livre (4e de couverture) est cherché sur Internet en même temps que la couverture, image vérifiée.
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
  'images.centprod.com':r=>IMG(r,COV),'www.editeur.fr':r=>IMG(r,COV),
  'generativelanguage.googleapis.com':(r,u)=>{
   if(/\/v1beta\/models$/.test(u.pathname))return J(r,{models:[{name:'models/gemini-2.5-flash',supportedGenerationMethods:['generateContent']}]});
   const b=JSON.parse(r.request().postData()||'{}'),txt=(b.contents||[]).flatMap(c=>c.parts||[]).map(p=>p.text||'').join(' ');prompts.push(txt);let o={};
   if(/QUATRIÈME DE COUVERTURE/.test(txt)&&/Ouvre chacune/.test(txt))o={images:[{page:'https://www.editeur.fr/sans-couv',dos:'https://www.editeur.fr/img/sans-couv-verso.jpg'}]};
   else if(/QUATRIÈME DE COUVERTURE/.test(txt))o=/Avec couverture/.test(txt)?{pages:[
       {page:'https://www.decitre.fr/a',site:'Decitre',dos:'https://images.centprod.com/avec-recto.jpg',couverture:'https://images.centprod.com/avec-recto.jpg'},   // = la couverture : refusé
       {page:'https://www.abebooks.fr/a',site:'AbeBooks',dos:'https://www.abebooks.fr/bandeau.png'},                                                           // bandeau : refusé
       {page:'https://www.abebooks.fr/b',site:'AbeBooks',dos:'https://www.abebooks.fr/inventee-verso.jpg'},                                                    // n'existe pas : refusé
       {page:'https://www.decitre.fr/a',site:'Decitre',dos:'https://images.centprod.com/avec-verso.jpg'}]}
     :{pages:[{page:'https://www.editeur.fr/sans-couv',site:'Éditeur',dos:null}]};
   else if(/PREMIÈRE DE COUVERTURE/.test(txt))o=/Avec couverture/.test(txt)?{isbn:null,pages:[{page:'https://www.decitre.fr/a',site:'Decitre',image:'https://images.centprod.com/avec-recto.jpg'}]}:{isbn:null,pages:[]};
   else if(/Ouvre chacune de ces pages/.test(txt))o={images:[]};
   return J(r,{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]});}};
 await T.open(APP,300);
 const ids=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_model','gemini-2.5-flash');localStorage.setItem('scanly_cov69_offer','x');
   const c=await newCase('Salon',3);const L=[newBook({title:'Avec couverture',author:'Jeanne Recto',caseId:c.id,row:1,position:1}),
    newBook({title:'Sans couverture',author:'Paul Verso',caseId:c.id,row:1,position:2}),
    newBook({title:'Dos déjà photographié',author:'X',caseId:c.id,row:1,position:3,backCover:'data:image/png;base64,iVBORw0KGgo='}),newBook({title:'Sans clé',author:'Y',caseId:c.id,row:1,position:4})];
   await DB.putMany('books',L);books.push(...L);curCase=c.id;renderAll();return L.map(b=>b.id);});
 const find=async (id,ms=40000)=>{await page.evaluate(id=>{NAV.list=books.map(b=>b.id);NAV.cur=id;openBook(id);},id);await page.waitForTimeout(500);
   const label=await page.evaluate(()=>$('#dBody #bCoverFind69').textContent);const n0=prompts.length;
   await page.evaluate(()=>$('#dBody #bCoverFind69').click());
   await page.waitForFunction(()=>{const b=$('#dBody #bCoverFind69');return !b||!b.disabled;},null,{timeout:ms}).catch(()=>{});await page.waitForTimeout(600);
   return page.evaluate(([id,label,n])=>{const b=books.find(x=>x.id===id);return {label,cover:b.cover,back:b.backCover,src:b.backSrc89,toast:$('#toast')?.textContent,n};},[id,label,prompts.length-n0]);};
 const A=await find(ids[0]);
 check(/couverture et le dos/.test(A.label),'bouton « Chercher la couverture et le dos sur Internet »',A.label);
 check(A.cover==='https://images.centprod.com/avec-recto.jpg','couverture trouvée comme avant',A.cover);
 check(A.back==='https://images.centprod.com/avec-verso.jpg'&&/Decitre/.test(A.src||''),'dos trouvé en même temps (même image que la couverture, bandeau et adresse inventée refusés)',JSON.stringify(A));
 check(prompts.some(p=>/QUATRIÈME DE COUVERTURE/.test(p)&&/AbeBooks/.test(p)&&/verso/.test(p)),'recherche web dédiée au dos');
 const sv=await page.evaluate(async id=>{const r=await DB.all('books');const x=r.find(b=>b.id===id);return x?x.backCover:'absent';},ids[0]);check(sv===A.back,'dos enregistré dans la bibliothèque',String(sv).slice(0,60));
 const face=await page.evaluate(()=>{const im=$('#dBody #b3v img[src*="avec-verso"]');return !!im;});check(face,'dos affiché au verso du livre 3D');
 if(OUT)await page.screenshot({path:OUT+'/dos_'+slug(name)+'.png'});
 await page.evaluate(()=>closeDrawer());
 const B=await find(ids[1]);
 check(!B.cover&&B.back==='https://www.editeur.fr/img/sans-couv-verso.jpg','sans couverture : dos trouvé en relisant les pages, enregistré seul',JSON.stringify(B));
 await page.evaluate(()=>closeDrawer());
 const C=await find(ids[2]);check(C.back.startsWith('data:')&&!prompts.slice(-C.n).some(p=>/QUATRIÈME/.test(p))&&!/et le dos/.test(C.label),'dos déjà présent : jamais remplacé, pas de recherche',JSON.stringify({n:C.n,label:C.label}));
 await page.evaluate(()=>{localStorage.removeItem('scanly_key');closeDrawer();});
 const D=await find(ids[3]);check(D.n===0&&!D.back&&!/et le dos/.test(D.label),'sans clé : aucun appel IA, libellé inchangé',JSON.stringify(D));
 const h=await page.evaluate(()=>{const p=themes51().flatMap(x=>x.topics||[]).find(p=>p.k86);return p&&{v:p.v,ok:p.steps.some(s=>/dos du livre/.test(s.x))};});check(h&&h.v.includes('2.89')&&h.ok,'aide « Couverture introuvable » mise à jour',JSON.stringify(h));
 const cov=await page.evaluate(()=>typeof helpCoverage61==='function'?helpCoverage61().filter(x=>!x.ok).map(x=>x.v):[]);check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`ÉCHECS : ${failures()}`:'TOUT OK');process.exit(failures()?1:0);
})();
