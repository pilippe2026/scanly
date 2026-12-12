// V2.81 : modèles Gemini lus chez Google + retrait automatique des modèles refusés, recherche web robuste, dos détouré, zoom 800 %.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const WEB={titre:'Corée gourmande',sous_titre:'Voyage culinaire au pays du matin calme',prix_eur:32,couverture_url:null};
const FENCE='`'.repeat(3);
let run=async function(name,opt){
 console.log('— '+name);
 const T=await start(opt);const {page}=T;const calls=[];
 T.st.mock={'generativelanguage.googleapis.com':async(r,u)=>{
   if(/\/v1beta\/models$/.test(u.pathname))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({models:[
     {name:'models/gemini-2.5-flash-lite',supportedGenerationMethods:['generateContent']},{name:'models/gemini-3.5-flash-lite',supportedGenerationMethods:['generateContent']},
     {name:'models/gemini-3.5-flash',supportedGenerationMethods:['generateContent']},{name:'models/text-embedding-004',supportedGenerationMethods:['embedContent']},
     {name:'models/gemini-3.5-flash-tts',supportedGenerationMethods:['generateContent']}]})});
   const model=decodeURIComponent((/models\/([^:]+):/.exec(u.pathname)||[])[1]||''),b=JSON.parse(r.request().postData()||'{}'),nt=(b.tools||[]).length;calls.push(model+'/'+nt);
   if(model==='gemini-2.5-flash-lite')return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:{code:400,message:'This model models/gemini-2.5-flash-lite is no longer available to new users. Please update your code to use models/gemini-3.5-flash-lite.'}})});
   if(model==='gemini-3.5-flash')return r.fulfill({status:404,contentType:'application/json',body:JSON.stringify({error:{code:404,message:'models/gemini-3.5-flash is not found for API version v1beta'}})});
   if(nt>1)return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:{code:400,message:'Tool url_context is not supported with this model'}})});
   const txt=nt?FENCE+'json\n'+JSON.stringify(WEB)+'\n'+FENCE:'{"ok":true}';
   return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:txt}]},groundingMetadata:{groundingChunks:[{web:{title:'mangoeditions.com'}}]}}]})});}};
 await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_model','gemini-2.5-flash-lite');localStorage.removeItem('scanly_models81');localStorage.removeItem('scanly_dead81');
  const c=await newCase('Salon',2);await DB.putMany('books',[newBook({title:'Corée gourmande',author:'Luna Kyung',isbn:'9782317029752',price:25,priceSource:'Estimation IA',caseId:c.id,row:1,position:1})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(3500);
 /* 1. zoom 800 % */
 const z=await page.evaluate(()=>{setView&&setView('room');for(let i=0;i<30;i++)zoomAt(1.25);applyView();return {z:VIEW.z,l:$('#zoomLbl')&&$('#zoomLbl').textContent};});
 check(z.z===8&&Math.round(z.z*100)===800,'zoom de la bibliothèque jusqu’à 800 %',JSON.stringify(z));
 if(OUT)await page.screenshot({path:OUT+'/zoom800_'+name+'.png'});
 await page.evaluate(()=>applyView('all'));
 /* 2. liste des modèles lue chez Google */
 const m=await page.evaluate(()=>({list:MODELS.slice(),cur:cfg.model}));
 check(m.list.join()==='gemini-3.5-flash,gemini-3.5-flash-lite,gemini-2.5-flash-lite'&&m.cur==='gemini-2.5-flash-lite','modèles disponibles lus avec la clé (sans tts/embedding), le plus récent d’abord',JSON.stringify(m));
 /* 3. recherche web : modèles refusés retirés, outil refusé contourné */
 const w=await page.evaluate(async()=>{try{const b=books[0];const d=await webFill80(b,{});return {d,p:b.price,src:b.priceSource,sub:b.subtitle,models:MODELS.slice(),cur:cfg.model};}catch(e){return {err:e.message};}});
 check(w.p===32&&w.src==='Prix éditeur (web)'&&w.sub,'recherche web réussie malgré modèles et outil refusés',JSON.stringify(w)+' '+calls.join(' '));
 /* V3.28 : le remplaçant n'est jamais un modèle plus cher (gemini-3.5-flash n'est plus essayé) */
check(w.models&&!w.models.includes('gemini-2.5-flash-lite')&&w.cur==='gemini-3.5-flash-lite'&&!calls.some(c=>/^gemini-3\.5-flash\//.test(c)),'modèle refusé retiré, le suivant (pas plus cher) utilisé',JSON.stringify(w.models)+' '+calls.join(' '));
 /* 4. modèle « plus disponible » via gemini() : retiré, le suivant répond */
 const g=await page.evaluate(async()=>{MODELS.splice(0,MODELS.length,'gemini-2.5-flash-lite','gemini-3.5-flash-lite');localStorage.setItem('scanly_model','gemini-2.5-flash-lite');M81.dead.delete('gemini-2.5-flash-lite');
   try{const o=await gemini([{text:'x'}],{json:true});return {o,models:MODELS.slice(),dead:[...M81.dead],cur:cfg.model};}catch(e){return {err:e.message};}});
 check(g.o&&g.o.ok&&!g.models.includes('gemini-2.5-flash-lite')&&g.dead.includes('gemini-2.5-flash-lite')&&g.cur==='gemini-3.5-flash-lite','« no longer available » : modèle retiré, IA toujours disponible',JSON.stringify(g));
 /* 5. Paramètres : liste réelle */
 await page.evaluate(()=>openSettings());await page.waitForTimeout(800);
 const s=await page.evaluate(()=>[...$$('#pModel option')].map(o=>o.textContent));
 check(s.length>=1&&s.every(x=>/^gemini-3\.5/.test(x)),'Paramètres : modèles disponibles seulement',s.join());
 await page.evaluate(()=>closeModal());
 /* 6. dos détouré */
 const c=await page.evaluate(async()=>{const cv=document.createElement('canvas');cv.width=1600;cv.height=1000;const g=cv.getContext('2d');g.fillStyle='#777';g.fillRect(0,0,1600,1000);g.fillStyle='#3a7';g.fillRect(320,100,640,800);
   const u=cv.toDataURL('image/jpeg');const ok=await crop81(u,[100,200,900,600]);const bad=await crop81(u,[400,0,600,1000]);const im=ok&&await srcToImg(ok);return {ok:!!ok,w:im&&im.naturalWidth,h:im&&im.naturalHeight,bad};});
 check(c.ok&&c.h>c.w&&c.bad===null,'dos détouré (cadre en hauteur gardé, bande rejetée)',JSON.stringify(c));
 const h=await page.evaluate(()=>{const all=themes51().flatMap(t=>t.topics||[]);return {z:!!all.find(x=>x.k81),c:(all.find(x=>x.k79)||{}).v,w:(all.find(x=>x.k80)||{}).v};});
 check(h.z&&h.c.includes('2.81')&&h.w.includes('2.81'),'aide mise à jour (zoom 800 %, dos détouré, modèles)',JSON.stringify(h));
 check(await page.evaluate(()=>VERSION)>='2.81','version 2.81');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
 const ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
