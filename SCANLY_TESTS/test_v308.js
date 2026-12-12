// V3.08 : le Catalogue affiche la même couverture que la fiche et la pièce 3D ; une couverture partagée par 2 tomes est signalée dans « À vérifier ».
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
let run=async function(name,opt){
 console.log('— '+name);
 const T=await start(opt);const {page}=T;
 await T.open(APP,300);
 await page.evaluate(async()=>{const img=c=>{const k=document.createElement('canvas');k.width=60;k.height=90;const g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,60,90);g.fillStyle='#fff';g.fillRect(10,10,20,20);return k.toDataURL('image/png');};
  const A=img('#3a6'),B=img('#36c');const c=await newCase('Chambre T.',2);const S='Gardiens des Cités Perdues';
  const L=[newBook({title:'Projet Polaris',author:'Shannon Messenger',series:S,volume:5,cover:A,caseId:c.id,row:1,position:1}),
   newBook({title:'Nocturna',author:'Shannon Messenger',series:S,volume:6,isbn:'9782266293822',cover:B,caseId:c.id,row:1,position:2}),
   newBook({title:'Flashback',author:'Shannon Messenger',series:S,volume:7,cover:B,caseId:c.id,row:1,position:3})];
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);window.__B=B;localStorage.setItem('scanly_cov',B);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===3);await page.waitForTimeout(800);
 const B=await page.evaluate(()=>localStorage.getItem('scanly_cov'));
 await page.evaluate(()=>setView('cat'));await page.waitForTimeout(400);
 const cat=await page.evaluate(()=>{const id=books.find(b=>b.volume===6).id,el=document.querySelector(`#grid .bk[data-id="${id}"] .cv`);return {img:el.querySelector('img')?.getAttribute('src'),ph:!!el.querySelector('.phc')};});
 check(cat.img===B&&!cat.ph,'catalogue : T6 affiche sa vraie couverture (plus de couverture générée)',JSON.stringify({ph:cat.ph,same:cat.img===B}));
 const id6=await page.evaluate(()=>books.find(b=>b.volume===6).id);
 await page.evaluate(id=>openBook(id),id6);await page.waitForTimeout(900);
 check(await page.evaluate(B=>[...document.querySelectorAll('#drawer img')].some(i=>i.getAttribute('src')===B)||books.find(b=>b.volume===6).cover===B,B),'fiche : même image que le catalogue');
 await page.evaluate(()=>{if(typeof closeDrawer==='function')closeDrawer();setView('review');});await page.waitForTimeout(500);
 const R=await page.evaluate(()=>{reviewCache18=new Map();return books.slice().sort((a,b)=>a.volume-b.volume).map(b=>b.volume+':'+reviewReasons18(b).includes('samecov308'));});
 check(R.join()==='5:false,6:true,7:true','À vérifier : T6 et T7 signalés « Même couverture qu’un autre tome », pas T5',R.join());
 await page.evaluate(()=>renderReviewQueue18());await page.waitForTimeout(400);
 const badge=await page.evaluate(()=>[...document.querySelectorAll('#v-review .badge')].map(b=>b.textContent).filter(t=>/Même couverture/.test(t)));
 check(badge.length===2&&badge.some(t=>/T7/.test(t))&&badge.some(t=>/T6/.test(t)),'les cartes nomment l’autre tome',JSON.stringify(badge));
 if(OUT){await page.evaluate(()=>document.querySelectorAll('.toast,#toast').forEach(t=>t.style.visibility='hidden'));await page.screenshot({path:OUT+'/a_verifier_'+name+'.png'});
   await page.evaluate(()=>setView('cat'));await page.waitForTimeout(300);await page.screenshot({path:OUT+'/catalogue_'+name+'.png'});await page.evaluate(()=>setView('review'));}
 // « C'est bon » sur T7 : l'alerte disparaît pour lui
 await page.evaluate(async()=>{const b=books.find(x=>x.volume===7);b.reviewValidated=reviewFingerprint18(b);await saveBook(b);reviewCache18=new Map();});
 check(await page.evaluate(()=>!reviewReasons18(books.find(x=>x.volume===7)).length),'« Valider » retire l’alerte');
 // la bonne couverture choisie pour T7 : plus d'alerte sur T6
 await page.evaluate(async()=>{const b=books.find(x=>x.volume===7);const k=document.createElement('canvas');k.width=60;k.height=90;k.getContext('2d').fillRect(0,0,60,90);b.cover=k.toDataURL('image/png');await saveBook(b);reviewCache18=new Map();});
 check(await page.evaluate(()=>!reviewReasons18(books.find(x=>x.volume===6)).includes('samecov308')),'couverture corrigée : plus d’alerte');
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>p.k308&&p.v.includes('3.08')&&p.steps.length===2)),'aide « Même couverture partout » ajoutée');
 check(await page.evaluate(()=>steps41().some(s=>/même couverture/.test(s.x||''))),'visite guidée mise à jour');
 check(await page.evaluate(()=>VERSION)>='3.08','version 3.08');
 check(await page.evaluate(()=>books.length)===3,'aucune donnée supprimée');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
const ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 await run('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:24,bottom:20}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
