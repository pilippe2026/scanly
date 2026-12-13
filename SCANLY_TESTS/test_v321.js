// V3.21 : livre ajouté par ISBN → tranche dessinée d'après la couverture + « Photographier : le dos · la tranche ».
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const COVF=path.join(__dirname,'fixtures_v286/couverture.png'),COV='data:image/png;base64,'+fs.readFileSync(COVF).toString('base64');
const CORS={'access-control-allow-origin':'*'},J=(r,o,st=200)=>r.fulfill({status:st,headers:CORS,contentType:'application/json',body:JSON.stringify(o)});
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;
 T.st.mock={'www.googleapis.com':r=>J(r,{totalItems:0}),'openlibrary.org':r=>J(r,{docs:[]}),'covers.openlibrary.org':r=>r.fulfill({status:404,body:''}),'catalogue.bnf.fr':r=>r.fulfill({status:200,headers:CORS,contentType:'application/xml',body:'<r/>'}),
  'm.media-amazon.com':r=>r.fulfill({status:404,body:''}),'images-na.ssl-images-amazon.com':r=>r.fulfill({status:404,body:''}),'media.e.leclerc':r=>r.fulfill({status:404,body:''}),'generativelanguage.googleapis.com':r=>J(r,{error:{message:'Quota'}},429)};
 await T.open(APP,300);
 const ids=await page.evaluate(async COV=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_back301','0');localStorage.setItem('scanly_back300','0');localStorage.setItem('scanly_isbn319on','0');
   const c=await newCase('Salon',3);curCase=c.id;
   const a=newBook({title:'Les fantômes d’Europa',author:'Anne Martin',isbn:'9782958355562',cover:COV,dimH:21,dimE:1.5,caseId:c.id,row:1,position:1});
   const w=newBook({title:'Souhait',author:'X',isbn:'9782070409211',cover:COV,wish:true,caseId:c.id,row:1,position:2});
   books.push(a,w);await DB.putMany('books',[a,w]);renderAll();return [a.id,w.id];},COV);
 await page.waitForFunction(id=>!!books.find(x=>x.id===id).spineImg,ids[0],{timeout:15000}).catch(()=>{});
 const A=await page.evaluate(async ids=>{const b=books.find(x=>x.id===ids[0]),w=books.find(x=>x.id===ids[1]);const im=b.spineImg?await srcToImg(b.spineImg):null;const d=(await DB.allRaw('books')).find(x=>x.id===ids[0]);
   const dm=bookDims(b);return {exp:Math.round(720*dm.w/dm.h),gen:isGen321(b),w:im&&im.naturalWidth,h:im&&im.naturalHeight,color:b.color,db:!!d.spineImg&&!!d.spineGen321,wish:!!w.spineImg};},ids);
 check(A.gen&&A.db,'ajout avec couverture : tranche dessinée tout de suite, enregistrée',JSON.stringify(A));
 check(A.h===720&&Math.abs(A.w-A.exp)<=2,'V3.23 : proportions = forme du livre dans la pièce (bookDims, 1,5 × 21 cm)',A.w+'×'+A.h+' attendu '+A.exp);
 check(/^#[0-9a-f]{6}$/.test(A.color||''),'couleur de tranche prise sur la couverture',A.color);
 check(!A.wish,'liste de souhaits : pas de tranche dessinée',A.wish);
 await page.evaluate(id=>openBook(id),ids[0]);await page.waitForTimeout(700);
 const F=await page.evaluate(()=>({pill:!!$('#ph321'),btn:[...document.querySelectorAll('#ph321 [data-p321]')].map(x=>x.dataset.p321).join(','),box:($('.spinebox.g321 b')||{}).textContent||'',sp:!!$('#bSpine321')}));
 check(!F.pill,'V3.23 : plus de pastille sous le livre',JSON.stringify(F));
 check(/dessinée/.test(F.box)&&F.sp&&await page.evaluate(()=>TOOLS58.spine.includes('#bSpine321')),'fiche : tranche marquée « dessinée » + bouton Photographier la tranche',JSON.stringify(F));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_fiche.png'});
 await page.evaluate(()=>$('#bSpine321').click());await page.waitForSelector('#sp321Pick',{state:'attached',timeout:5000});
 await page.setInputFiles('#sp321Pick',COVF);await page.waitForSelector('#cropApply',{timeout:10000});await page.waitForTimeout(500);
 await page.click('#cropApply');await page.waitForFunction(id=>{const b=books.find(x=>x.id===id);return b.spinePhoto321;},ids[0],{timeout:10000}).catch(()=>{});await page.waitForTimeout(600);
 const P=await page.evaluate(id=>{const b=books.find(x=>x.id===id);return {gen:isGen321(b),photo:!!b.spinePhoto321,mark:!!b.spineGen321,pill:!!$('#ph321')};},ids[0]);
 check(P.photo&&!P.gen&&!P.mark,'photo de la tranche : remplace la tranche dessinée',JSON.stringify(P));
 check(!P.pill,'après la photo : pas de pastille',JSON.stringify(P));
 // réglage désactivé
 const off=await page.evaluate(async COV=>{localStorage.setItem('scanly_spine321','0');const b=newBook({title:'Sans tranche',author:'Y',cover:COV,caseId:curCase,row:1,position:3});books.push(b);await DB.putMany('books',[b]);await new Promise(r=>setTimeout(r,1500));localStorage.removeItem('scanly_spine321');return !!b.spineImg;},COV);
 check(!off,'réglage désactivé : rien n’est dessiné',off);
 const S=await page.evaluate(()=>{const d=document.createElement('div');d.innerHTML=settingsHTML300();return !!d.querySelector('#pSpine321');});check(S,'Paramètres : réglage tranche dessinée',S);
 const h=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('3.21')).map(p=>p.t));check(h.length>=1,'aide mise à jour (V3.21)',h.join(' | '));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>parseFloat(VERSION))>=3.21,'version 3.21');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`${failures()} échec(s)`:'Tous les tests V3.21 passent');process.exit(failures()?1:0);
})();
