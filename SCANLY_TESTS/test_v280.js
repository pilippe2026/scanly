// V2.80 : prix réel (ordre de confiance, haut de fiche en direct), couverture par ISBN, recherche web Gemini (simulée), sous-titre.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const COVER=fs.readFileSync(path.join(__dirname,'fixtures_v280','cover80.png'));
const WEB={titre:'Corée gourmande',sous_titre:'Voyage culinaire au pays du matin calme',auteur:'Luna Kyung',editeur:'Mango',collection:null,date_parution:'06/10/2022',annee:2022,pages:240,prix_eur:32,prix_source:'mangoeditions.com',couverture_url:'https://www.mangoeditions.com/media/coree.jpg',age:null,resume:'La bible de la cuisine coréenne.',genre:'Cuisine',type:'Pratique'};
const FENCE='`'.repeat(3);
let run=async function(name,opt){
 console.log('— '+name);
 const T=await start(opt);await T.ctx.addInitScript(()=>{try{localStorage.setItem('scanly_shop325','1');}catch(e){}}); /* V3.25 : sites marchands activés pour ce test */const {page}=T;
 T.st.mock={'generativelanguage.googleapis.com':async r=>{if(r.request().method()!=='POST')return r.fulfill({status:404,body:'{}'});const pr=JSON.parse(r.request().postData()).contents[0].parts[0].text,tm=pr.match(/"titre":"([^"]*)"/);const W={...WEB,titre:tm?tm[1]:WEB.titre};return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:FENCE+'json\n'+JSON.stringify(W)+'\n'+FENCE}]},groundingMetadata:{groundingChunks:[{web:{title:'mangoeditions.com',uri:'https://x'}},{web:{title:'fnac.com',uri:'https://y'}}]}}]})});},
  'www.mangoeditions.com':r=>r.fulfill({status:200,contentType:'image/png',body:COVER}),
  'm.media-amazon.com':r=>r.fulfill({status:200,contentType:'image/png',body:COVER}),
  'covers.openlibrary.org':r=>r.fulfill({status:404,body:''})};
 await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','test');const c=await newCase('Salon',2);
  await DB.putMany('books',[newBook({title:'Corée gourmande',author:'Luna Kyung',isbn:'9782317029752',type:'Pratique',price:25,priceSource:'Estimation IA',caseId:c.id,row:1,position:1}),
   newBook({title:'Prix à la main',author:'X',isbn:'9782070612758',price:20,priceSource:'Manuel',caseId:c.id,row:1,position:2}),
   newBook({title:'Sans couverture',author:'Y',isbn:'9782290105214',caseId:c.id,row:1,position:3})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(700);
 check(await page.evaluate(()=>isbn10of80('9782317029752'))==='2317029756','ISBN-10 calculé pour la couverture par ISBN');
 /* fiche : haut de fiche en direct */
 await page.evaluate(()=>{NAV.list=books.slice().sort((a,b)=>a.position-b.position).map(b=>b.id);openBook(NAV.list[0],false,true);});await page.waitForTimeout(700);
 const h0=await page.evaluate(()=>$('#dBody .det-top .price').textContent);
 await page.evaluate(()=>{const p=$('#ePrice');p.value='28';p.dispatchEvent(new Event('input',{bubbles:true}));});
 const h1=await page.evaluate(()=>({p:$('#dBody .det-top .price').textContent,s:$('#dBody .det-top .price').nextElementSibling.textContent}));
 check(/≈/.test(h0)&&/28/.test(h1.p)&&!/≈/.test(h1.p)&&h1.s==='Manuel','haut de la fiche suit le champ Prix',h0+' → '+JSON.stringify(h1));
 await page.evaluate(()=>{const p=$('#ePrice');p.value='25';p.dispatchEvent(new Event('input',{bubbles:true}));delete p.dataset.user80;bookDirty=false;});
 /* Notice › Chercher sur le web */
 await page.evaluate(()=>openZoom55());await page.waitForTimeout(400);await page.evaluate(()=>$('#zoom55 .z60-tab[data-grp60="notice"]').click());await page.waitForTimeout(300);
 const m=await page.evaluate(()=>[...$$('#zoom55 .z60-item')].map(i=>i.dataset.t58));
 check(m.includes('bWeb80')&&m.length===8,'menu Notice : « Chercher sur le web »',m.join());
 if(OUT)await page.screenshot({path:OUT+'/notice80_'+name+'.png'});
 await page.evaluate(()=>$('#zoom55 .z60-item[data-t58="bWeb80"]').click());await page.waitForTimeout(2500);
 const f=await page.evaluate(()=>{const b=books.find(x=>x.isbn==='9782317029752');return {p:b.price,src:b.priceSource,sub:b.subtitle,cov:b.cover,pages:b.pages,dl:b.dl79,web:b.webSrc80,ep:$('#ePrice')&&$('#ePrice').value,es:$('#eSub80')&&$('#eSub80').value,hero:$('#dBody .det-top .price')&&$('#dBody .det-top .price').textContent,h2:$('#dBody .det-top h2').textContent};});
 check(f.p===32&&f.src==='Prix éditeur (web)','prix éditeur trouvé sur le web remplace l’estimation IA',JSON.stringify([f.p,f.src]));
 check(f.ep==='32'&&/32,00/.test(f.hero)&&!/≈/.test(f.hero),'prix aligné en haut et en bas de la fiche',f.hero+' / '+f.ep);
 check(f.sub==='Voyage culinaire au pays du matin calme'&&f.es===f.sub&&f.h2.includes(f.sub),'sous-titre trouvé, affiché sous le titre',f.h2);
 check(/mangoeditions\.com\/media/.test(f.cov||''),'couverture trouvée (page éditeur, image vérifiée)',f.cov);
 check(f.pages===240&&f.dl==='06/10/2022'&&f.web&&f.web[0]==='mangoeditions.com','pages, date de parution, sources gardées',JSON.stringify([f.pages,f.dl,f.web]));
 if(OUT){await page.screenshot({path:OUT+'/fiche80_'+name+'.png'});}
 const man=await page.evaluate(async()=>{const b=books.find(x=>x.title==='Prix à la main');await webFill80(b,{});return [b.price,b.priceSource];});
 check(man[0]===20&&man[1]==='Manuel','prix saisi à la main jamais remplacé',JSON.stringify(man));
 const ci=await page.evaluate(async()=>{const b=books.find(x=>x.title==='Sans couverture');return await coverFor(b,new Set());});
 check(/media-amazon\.com\/images\/P\/229010521X\./.test(ci||''),'couverture trouvée par l’ISBN (sans IA)',ci);
 const pi=await page.evaluate(()=>{const b={price:32,priceSource:'Prix éditeur (web)'};applyTo79(b,{f:{price:29.9},x:{}});return [b.price,b.priceSource];});
 check(pi[0]===29.9&&pi[1]==='Prix imprimé','prix imprimé passe devant le prix trouvé sur le web',JSON.stringify(pi));
 /* Paramètres : toute la bibliothèque */
 await page.evaluate(async()=>{closeDrawer&&closeDrawer();const b=books.find(x=>x.title==='Sans couverture');b.cover=null;b.price=15;b.priceSource='Estimation IA';delete b.web80;await saveBook(b);openSettings();});await page.waitForTimeout(500);
 const st=await page.evaluate(()=>$('#pWeb80')&&$('#pWeb80').textContent);
 check(/Prix réels et couvertures \(web\) \(1\)/.test(st||''),'Paramètres : bouton « Prix réels et couvertures (web) »',st);
 await page.evaluate(()=>$('#pWeb80').click());await page.waitForTimeout(3500);
 const q=await page.evaluate(()=>{const b=books.find(x=>x.isbn==='9782290105214');return [b.price,b.priceSource,!!b.cover];});
 check(q[1]==='Prix éditeur (web)'&&q[2],'traitement en fond de toute la bibliothèque',JSON.stringify(q));
 const h=await page.evaluate(()=>{const all=themes51().flatMap(t=>t.topics||[]);const p=all.find(x=>x.k80);return p&&{v:p.v,n:p.steps.length};});
 check(h&&h.v.includes('2.80')&&h.n===3,'sujet d’aide V2.80',JSON.stringify(h));
 check(await page.evaluate(()=>VERSION)>='2.80','version 2.80');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
 const ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
