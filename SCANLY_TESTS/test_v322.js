// V3.22 : ajout par ISBN d'un livre absent des bases (autoédition) → couverture lue par l'IA + bases + web : tous les champs remplis.
// Cas réel : ISBN 9782958272265, « La Pirate & le Highlander », Megara Nolhan (A Throne of Salt and Sand, livre 1).
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const COV=fs.readFileSync(path.join(__dirname,'fixtures_v286/couverture.png'));
const CORS={'access-control-allow-origin':'*'},J=(r,o,st=200)=>r.fulfill({status:st,headers:CORS,contentType:'application/json',body:JSON.stringify(o)});
const G=(r,o)=>J(r,{candidates:[{content:{parts:[{text:JSON.stringify(o)}]},groundingMetadata:{groundingChunks:[{web:{title:'megaranolhan.fr',uri:'https://megaranolhan.fr'}}]}}]});
const VISION={lu:'MEGARA NOLHAN LA PIRATE & LE HIGHLANDER A THRONE OF SALT AND SAND LIVRE 1',titre:'La Pirate & le Highlander',sous_titre:null,auteur:'Megara Nolhan',serie:'A Throne of Salt and Sand',tome:1,editeur:null,type:'Roman',genre:'Romance',confiance:.9};
const WEB={titre:'La Pirate & le Highlander',auteur:'Megara Nolhan',editeur:'Megara Nolhan (autoédition)',annee:2023,pages:412,prix_eur:19.9,prix_source:'megaranolhan.fr',resume:'Une pirate et un highlander que tout oppose.',genre:'Romance',type:'Roman',collection:null,couverture_url:null};
async function run(name,opt,mode){
 console.log('— '+name+' ('+mode+')');const T=await start(opt);await T.ctx.addInitScript(()=>{try{localStorage.setItem('scanly_shop325','1');}catch(e){}}); /* V3.25 : sites marchands activés pour ce test */const {page}=T;const calls={vision:0,web:0,other:0};
 T.st.mock={
  'www.googleapis.com':r=>J(r,{totalItems:0}),'openlibrary.org':(r,u)=>J(r,/search/.test(u.pathname)?{docs:[]}:{}),'covers.openlibrary.org':r=>r.fulfill({status:404,body:''}),
  'catalogue.bnf.fr':r=>r.fulfill({status:200,headers:CORS,contentType:'application/xml',body:'<?xml version="1.0"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/"><srw:numberOfRecords>0</srw:numberOfRecords></srw:searchRetrieveResponse>'}),
  'm.media-amazon.com':(r,u)=>!/PT0/.test(u.pathname)?r.fulfill({status:200,headers:CORS,contentType:'image/png',body:COV}):r.fulfill({status:404,body:''}),
  'images-na.ssl-images-amazon.com':r=>r.fulfill({status:404,body:''}),'media.e.leclerc':r=>r.fulfill({status:404,body:''}),
  'generativelanguage.googleapis.com':(r,u)=>{if(/\/v1beta\/models$/.test(u.pathname))return J(r,{models:[{name:'models/gemini-2.5-flash',supportedGenerationMethods:['generateContent']}]});
   const p=r.request().postData()||'';
   if(mode==='quota')return J(r,{error:{message:'Quota exceeded per day'}},429);
   if(/1re de couverture/.test(p)){calls.vision++;return G(r,VISION);}
   if(/google_search/.test(p)){calls.web++;return G(r,WEB);}
   calls.other++;return G(r,{});}};
 await T.open(APP,300);
 await page.evaluate(m=>{localStorage.setItem('scanly_zoomtip29','1');if(m!=='nokey'){localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_model','gemini-2.5-flash');}localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_back301','0');localStorage.setItem('scanly_back300','0');},mode);
 await page.evaluate(async()=>{const c=await newCase('Salon',3);curCase=c.id;renderAll();});
 await page.evaluate(()=>{addManual();});await page.waitForTimeout(300);
 await page.fill('#aIsbn','9782958272265');await page.click('#aGo');
 await page.waitForTimeout(800);await page.waitForFunction(()=>!!document.querySelector('#dBody #eTitle')&&!(typeof busy332==='function'&&busy332()),null,{timeout:120000}).catch(()=>{});await page.waitForTimeout(600); // V3.32 : la fiche s'ouvre tout de suite, on attend la fin de la recherche
 const F=await page.evaluate(()=>{const v=s=>{const e=document.querySelector('#dBody '+s);return e?e.value:null;};return {title:v('#eTitle'),author:v('#eAuthor'),series:v('#eSeries'),vol:v('#eVol'),pub:v('#ePub'),year:v('#eYear'),pages:v('#ePages'),isbn:v('#eIsbn'),h2:(document.querySelector('#dBody h2')||{}).textContent||'',toast:$('#toast').textContent};});
 if(mode==='ok'){
  check(F.title==='La Pirate & le Highlander'&&F.author==='Megara Nolhan','titre et auteur lus sur la couverture',JSON.stringify(F));
  check(F.series==='A Throne of Salt and Sand'&&+F.vol===1,'série et tome remplis',F.series+' / '+F.vol);
  check(/Megara Nolhan/.test(F.pub||'')&&+F.year===2023&&+F.pages===412,'éditeur, année, pages trouvés sur le web',[F.pub,F.year,F.pages].join(' / '));
  check(/Pirate/.test(F.h2),'en-tête de la fiche : le titre, plus « Nouveau livre »',F.h2);
  check(calls.vision===1&&calls.web>=1,'1 lecture de couverture + recherche web',JSON.stringify(calls));
  check(/couverture/.test(F.toast),'message : fiche remplie d’après la couverture',F.toast);
  // « Ajouter à ma bibliothèque »
  const saved=await page.evaluate(async()=>{const b=document.querySelector('#bSave');if(b)b.click();await new Promise(r=>setTimeout(r,1200));const x=books.find(b=>b.isbn==='9782958272265');return x?{t:x.title,d:x.description,g:x.genre,p:x.price,lu:x.lu322,u:x.unknown}:null;});
  check(saved&&saved.t==='La Pirate & le Highlander'&&/highlander/i.test(saved.d||'')&&saved.g==='Romance'&&+saved.p===19.9&&/PIRATE/.test(saved.lu||'')&&!saved.u,'livre enregistré : résumé, genre, prix, texte lu',JSON.stringify(saved));
 } else {
  check(!F.title,'pas de titre inventé',F.title);
  check(mode==='nokey'?/clé Gemini/.test(F.toast):/[Qq]uota/.test(F.toast),'raison affichée ('+mode+')',F.toast);
 }
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_'+mode+'.png'});
 if(mode==='ok'){
  const P=await page.evaluate(()=>{const d=document.createElement('div');d.innerHTML=settingsHTML300();return !!d.querySelector('#pIsbn322');});check(P,'Paramètres : réglage ajout par ISBN');
  const h=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('3.22')).map(p=>p.t));check(h.length>=1,'aide : sujet mis à jour (V3.22)',h.join(' | '));
  const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
  check(await page.evaluate(()=>parseFloat(VERSION))>=3.22,'version >= 3.22');
 }
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},'ok');
 await run('Mac/PC',{viewport:{width:1440,height:900}},'ok');
 await run('Mac/PC',{viewport:{width:1440,height:900}},'nokey');
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},'quota');
 console.log(failures()?`${failures()} échec(s)`:'Tous les tests V3.22 passent');process.exit(failures()?1:0);
})();
