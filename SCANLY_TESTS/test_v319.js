// V3.19 : ISBN retrouvés à la BnF sans IA (série + tome + auteur) → couverture ; ISBN manquants complétés en arrière-plan.
// Cas réel : « La Quête du Temps, Tome 3 » (Lise Barrow) = notice BnF « Discordances », collection « La quête du temps ; temps 3 ».
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const COV=fs.readFileSync(path.join(__dirname,'fixtures_v286/couverture.png'));
const CORS={'access-control-allow-origin':'*'},J=(r,o,st=200)=>r.fulfill({status:st,headers:CORS,contentType:'application/json',body:JSON.stringify(o)});
const IMG=(r,b)=>r.fulfill({status:200,headers:CORS,contentType:'image/png',body:b});
const sf=(c,v)=>`<mxc:subfield code="${c}">${v}</mxc:subfield>`,df=(t,...s)=>`<mxc:datafield tag="${t}" ind1=" " ind2=" ">${s.join('')}</mxc:datafield>`;
const rec=(ark,fields)=>`<srw:record><srw:recordSchema>unimarcXchange</srw:recordSchema><srw:recordData><mxc:record format="Unimarc" type="Bibliographic" id="${ark}"><mxc:controlfield tag="003">http://catalogue.bnf.fr/${ark}</mxc:controlfield>${fields.join('')}</mxc:record></srw:recordData></srw:record>`;
const SRU=recs=>`<?xml version="1.0" encoding="UTF-8"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/" xmlns:mxc="info:lc/xmlns/marcxchange-v2"><srw:numberOfRecords>${recs.length}</srw:numberOfRecords><srw:records>${recs.join('')}</srw:records></srw:searchRetrieveResponse>`;
const QUETE=[
 rec('ark:/12148/cb46939193r',[df('010',sf('a','979-8-7636-5888-0')),df('200',sf('a','Souvenances'),sf('f','Lise Barrow')),df('210',sf('c','Lise Barrow'),sf('d','2021')),df('700',sf('a','Barrow'),sf('b','Lise'))]),
 rec('ark:/12148/cb47627535m',[df('010',sf('a','978-2-9591631-3-5')),df('200',sf('a','Discordances'),sf('f','Lise Barrow')),df('214',sf('c','Lise Barrow'),sf('d','DL 2024')),df('225',sf('a','La quête du temps'),sf('v','temps 3')),df('700',sf('a','Barrow'),sf('b','Lise'))])];
const DEUX=[rec('ark:/12148/cb1',[df('010',sf('a','978-2-07-040921-1')),df('200',sf('a','Le Voyage')),df('210',sf('c','Folio'),sf('d','1999')),df('700',sf('a','Durand'),sf('b','Paul'))]),
 rec('ark:/12148/cb2',[df('010',sf('a','978-2-07-061275-8')),df('200',sf('a','Le Voyage')),df('210',sf('c','Gallimard'),sf('d','1990')),df('700',sf('a','Durand'),sf('b','Paul'))])];
const UNIQUE=[rec('ark:/12148/cb3',[df('010',sf('a','978-2-266-16072-8')),df('200',sf('a','Les Étoiles froides')),df('210',sf('c','Pocket'),sf('d','2007')),df('700',sf('a','Martin'),sf('b','Ana'))])];
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);await T.ctx.addInitScript(()=>{try{localStorage.setItem('scanly_shop325','1');}catch(e){}}); /* V3.25 : sites marchands activés pour ce test */const {page}=T;const prompts=[],bnfQ=[];
 T.st.mock={
  'www.googleapis.com':r=>J(r,{totalItems:0}),'openlibrary.org':(r,u)=>J(r,/search/.test(u.pathname)?{docs:[]}:{}),'covers.openlibrary.org':r=>r.fulfill({status:404,body:''}),
  'catalogue.bnf.fr':(r,u)=>{const q=u.searchParams.get('query')||'';bnfQ.push(q);let L=[];
    if(/barrow/i.test(q)&&/qu[eê]te/i.test(q)&&/bib\.title/.test(q)&&!/tome/i.test(q))L=QUETE;else if(/durand/i.test(q))L=DEUX;else if(/martin/i.test(q))L=UNIQUE;
    return r.fulfill({status:200,headers:CORS,contentType:'application/xml',body:SRU(L)});},
  'm.media-amazon.com':(r,u)=>/2959163133|2266160729/.test(u.pathname)&&!/PT0/.test(u.pathname)?IMG(r,COV):r.fulfill({status:404,body:''}),
  'images-na.ssl-images-amazon.com':r=>r.fulfill({status:404,body:''}),'media.e.leclerc':r=>r.fulfill({status:404,body:''}),
  'generativelanguage.googleapis.com':(r,u)=>{if(/\/v1beta\/models$/.test(u.pathname))return J(r,{models:[{name:'models/gemini-2.5-flash',supportedGenerationMethods:['generateContent']}]});
   prompts.push(r.request().postData()||'');return J(r,{error:{message:'Quota exceeded per day'}},429);}};
 await T.open(APP,300);
 const ids=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_model','gemini-2.5-flash');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_back301','0');localStorage.setItem('scanly_back300','0');
   const c=await newCase('Salon',3);const L=[
    newBook({title:'La Quête du Temps, Tome 3',author:'Lise Barrow',series:'La Quête du Temps',volume:3,publisher:'Pocket Jeunesse',year:2020,type:'Jeunesse',caseId:c.id,row:1,position:1}),
    newBook({title:'Le Voyage',author:'Paul Durand',caseId:c.id,row:1,position:2}),
    newBook({title:'Les Étoiles froides',author:'Ana Martin',caseId:c.id,row:1,position:3})];
   await DB.putMany('books',L);books.push(...L);curCase=c.id;renderAll();return L.map(b=>b.id);});
 // 1. À vérifier › Chercher la couverture (quota Gemini épuisé)
 await page.evaluate(id=>openReviewBook18(id),ids[0]);await page.waitForTimeout(600);
 const has=await page.evaluate(()=>!!document.querySelector('#rev96 [data-r96="cover"]'));
 await page.evaluate(h=>h?document.querySelector('#rev96 [data-r96="cover"]').click():act96('cover'),has);
 await page.waitForFunction(id=>{const b=books.find(x=>x.id===id);return b.cover||/Aucune couverture/.test($('#toast').textContent);},ids[0],{timeout:60000}).catch(()=>{});await page.waitForTimeout(800);
 const A=await page.evaluate(async id=>{const b=books.find(x=>x.id===id),d=(await DB.allRaw('books')).find(x=>x.id===id);return {cover:b.cover,isbn:b.isbn,pub:b.publisher,year:b.year,sub:b.subtitle,old:b.pubOld305,dbIsbn:d.isbn};},ids[0]);
 check(A.cover==='https://m.media-amazon.com/images/P/2959163133.01._SCLZZZZZZZ_.jpg','T3 : notice BnF « Discordances » (temps 3) trouvée par série + tome + auteur → couverture Amazon par ISBN',JSON.stringify(A));
 check(A.isbn==='9782959163135'&&A.dbIsbn==='9782959163135','ISBN enregistré (fiche + base)',A.isbn+' / '+A.dbIsbn);
 check(A.pub==='Lise Barrow'&&A.old==='Pocket Jeunesse'&&A.year===2024&&A.sub==='Discordances','fiche corrigée d’après la notice : éditeur, année, sous-titre',JSON.stringify(A));
 check(prompts.length===0,'aucun appel à l’IA (quota épuisé sans importance)',prompts.length);
 check(bnfQ.some(q=>/bib\.title all "Quête Temps" and bib\.author all "barrow"/i.test(q)),'requête BnF : série sans « tome 3 » + nom de l’auteur',bnfQ.join(' | '));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_quete.png'});
 await page.evaluate(()=>{if(typeof closeDrawer==='function')closeDrawer();});
 // 2. arrière-plan : ISBN manquants
 await page.evaluate(async()=>{localStorage.removeItem('scanly_isbn319fail');await ISBN319.run();});
 const B=await page.evaluate(ids=>ids.map(id=>{const b=books.find(x=>x.id===id);return {isbn:b.isbn,cover:b.cover,pub:b.publisher};}),ids.slice(1));
 check(!B[0].isbn,'hors série, 2 éditions possibles : aucun ISBN choisi au hasard',JSON.stringify(B[0]));
 check(B[1].isbn==='9782266160728'&&B[1].cover==='https://m.media-amazon.com/images/P/2266160729.01._SCLZZZZZZZ_.jpg'&&B[1].pub==='Pocket','hors série, une seule notice : ISBN + couverture complétés en arrière-plan',JSON.stringify(B[1]));
 // 3. Paramètres
 const P=await page.evaluate(()=>{const d=document.createElement('div');d.innerHTML=settingsHTML300();const p=d.querySelector('#pIsbn319');return p?p.textContent:'';});
 check(/Livres sans ISBN/.test(P)&&/BnF/.test(P),'Paramètres : livres sans ISBN et ISBN retrouvés à la BnF',P);
 const h=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('3.19')).map(p=>p.t));check(h.length>=2,'aide : couverture introuvable + dos mis à jour (V3.19)',h.join(' | '));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>parseFloat(VERSION))>=3.19,'version >= 3.19');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`${failures()} échec(s)`:'Tous les tests V3.19 passent');process.exit(failures()?1:0);
})();
