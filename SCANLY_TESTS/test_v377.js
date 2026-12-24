// V3.77 : confidentialité exacte — page « Confidentialité » dès le premier écran, courte et complète ; moins de 15 ans sans accord
// parental : aucune requête vers un autre site ; accord donné : la page se recharge et les recherches repartent ;
// « Tout effacer de cet appareil » ne laisse rien ; « Traduit par IA ».
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 const only=process.env.ECRAN;
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  if(only&&only!==name)continue;
  console.log('— '+name);const T=await start({...opt,age:true});const {page}=T;const w=ms=>page.waitForTimeout(ms);
  const DEHORS=[];const json=(r,o)=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)});
  T.st.mock=new Proxy({},{has:()=>true,get:(_,h)=>typeof h==='string'&&!/^(127|localhost)/.test(h)?(r,u)=>{DEHORS.push(h);return json(r,{items:[],docs:[]});}:undefined});
  await T.open(APP,800);await w(600);
  check(await page.evaluate(()=>VERSION>='3.77'),'version ≥ 3.77');
  // 1. Premier écran : lien vers la page
  check(await page.evaluate(()=>{const b=document.querySelector('#who342 [data-priv377]');return !!b&&b.getBoundingClientRect().height>=43.5;}),'premier écran : lien « Vos données » d’au moins 44 px');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_1.png`});
  await page.click('#who342 [data-priv377]');await w(300);
  const P=await page.evaluate(()=>{const e=document.querySelector('#priv377 .corps377'),t=e.textContent,b=e.querySelector('.bref377'),r=b.getBoundingClientRect();
    return {t,vu:document.elementFromPoint(r.x+r.width/2,r.y+10)?.closest('#priv377')!==null,li:b.children.length,mots:b.textContent.split(/\s+/).length,ouverts:e.querySelectorAll('details[open]').length,n:e.querySelectorAll('details').length,
     deb:e.scrollWidth>e.clientWidth+1,ferme:document.querySelector('[data-ferme377]').getBoundingClientRect().bottom<=innerHeight};});
  check(P.vu&&P.ferme&&!P.deb,'page au premier plan, « Fermer » visible, rien ne déborde');
  check(P.li===5&&P.mots<110&&P.n===9&&!P.ouverts,'cinq lignes en tête, neuf points à déplier',P.mots+' mots');
  for(const [m,re] of [['contacts synchronisés',/contacts \(nom, téléphone, e-mail\) et les profils/],['recherche vocale',/Recherche vocale/],['Claude',/Claude \(Anthropic\)/],['relais',/serveur relais/],['hébergeur',/GitHub Pages/],['copie en ligne',/Delete this repository/],['contact',/page de contact du projet/],['CNIL',/CNIL/]])check(re.test(P.t),'page : '+m);
  if(OUT){await page.screenshot({path:`${OUT}_${name}_2.png`});await page.click('#priv377 details:nth-of-type(2) summary');await w(200);await page.screenshot({path:`${OUT}_${name}_3.png`});}
  await page.keyboard.press('Escape');await w(200);check(await page.evaluate(()=>!document.querySelector('#priv377')&&!!document.querySelector('#who342')),'Échap ferme la page et revient à l’assistant');
  // 2. Moins de 15 ans sans accord : rien ne sort
  await page.evaluate(async()=>{document.querySelector('#who342').remove();localStorage.setItem('scanly_age340','child');AGE340.apply();
    const c=await newCase('Salon',2);curCase=c.id;const L=[['Mortelle Adèle','Mr Tan','BD'],['Harry Potter','J.K. Rowling','Fantasy']].map(([title,author,genre],i)=>newBook({title,author,genre,type:'Roman',status:'Lu',caseId:c.id,row:1,position:i+1}));
    books.push(...L);await DB.putMany('books',L);renderAll();});
  check(await page.evaluate(()=>noc340()&&!!document.querySelector('#verrou377')),'moins de 15 ans sans accord : blocage posé');
  DEHORS.length=0;await page.evaluate(()=>setView('sug'));await w(800);
  check(await page.evaluate(()=>/accord d’un parent/.test(document.querySelector('#noc377')?.textContent||'')),'Suggestions : message « accord d’un parent »');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_4.png`});
  await page.mouse.click(5,5);
  const R=await page.evaluate(async()=>{let f='';try{await fetch('https://www.googleapis.com/books/v1/volumes?q=x');}catch(e){f='bloqué';}
    const i=await new Promise(r=>{const i=new Image();i.onload=()=>r('chargée');i.onerror=()=>r('bloquée');i.src='https://covers.openlibrary.org/b/id/1-M.jpg';});
    let k='';try{await isbnLookup('9782070541270',()=>{},{useAI:false});}catch(e){k=e.message;}
    const d=await new Promise(r=>{const i=new Image();i.onload=()=>r('ok');i.onerror=()=>r('non');i.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';setTimeout(()=>r('ok'),500);});return {f,i,k,d};});
  await w(500);check(R.f==='bloqué'&&R.i==='bloquée'&&R.d==='ok'&&DEHORS.length===0,'recherche, couverture et ISBN : aucune requête vers un autre site',JSON.stringify([R,DEHORS]));
  check(await page.evaluate(()=>{const b=document.querySelector('#qMic');return !b||getComputedStyle(b).display==='none';}),'micro caché');
  // après un rechargement, le blocage est posé avant toute recherche
  DEHORS.length=0;await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===2,null,{timeout:15000});await w(1500);
  check(DEHORS.length===0&&await page.evaluate(()=>!!document.querySelector('#verrou377')),'après un redémarrage : toujours rien vers un autre site',DEHORS.join());
  // 3. Accord donné : la page se recharge, les recherches repartent
  await page.evaluate(()=>{window.avant377=1;localStorage.setItem('scanly_consent340','2026-12-24');AGE340.apply();});
  await page.waitForFunction(()=>!window.avant377&&typeof books!=='undefined'&&books.length===2&&!document.querySelector('#verrou377'),null,{timeout:15000});await w(800);
  DEHORS.length=0;await page.evaluate(()=>setView('sug'));await w(2500);
  check(DEHORS.length>0,'accord donné : les recherches fonctionnent',DEHORS.length+' requêtes');
  // 3 bis. ↶ : un geste fait pendant une écriture automatique reste annulable ; annulation demandée avant la fin de l'écriture
  const U=await page.evaluate(async()=>{const pd=()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})),J=J70.J,[a,b]=books,ta=a.title,tb=b.title;
    pd();J.tait(b.id);b.pages=111;const fond=DB.put('books',b);a.title='Changé';await saveBook(a);await fond;J.rend(b.id);pd();await undo();const r1=[books.find(x=>x.id===a.id).title===ta,books.find(x=>x.id===b.id).pages===111];
    pd();const a2=books.find(x=>x.id===a.id);a2.title='Un';await saveBook(a2);pd();const t=DB.db.transaction('books','readwrite').objectStore('books'),v={...(await new Promise(r=>{const q=t.get(b.id);q.onsuccess=()=>r(q.result);})),title:'Deux'};t.put(v);
    pd();await undo();const db=await DB.all('books'),r2=[db.find(x=>x.id===a.id).title==='Un',db.find(x=>x.id===b.id).title===tb];pd();await undo();return {r1,r2,r3:books.find(x=>x.id===a.id).title===ta};});
  check(U.r1.every(Boolean)&&U.r2.every(Boolean)&&U.r3,'↶ annule le bon geste, même pendant une écriture en fond ou juste après',JSON.stringify(U));
  // 4. Tout effacer
  await page.evaluate(async()=>{localStorage.removeItem('scanly_consent340');localStorage.setItem('scanly_age340','adult');AGE340.apply();localStorage.setItem('scanly_contacts85','{"Marie":{"tel":"0600000000"}}');localStorage.setItem('scanly_prof339','{"Léo":{"age":"child"}}');localStorage.setItem('scanly_gkey_t','x');localStorage.setItem('autre_site','1');
    const db=await safetyDB18();window.pts377=db.objectStoreNames.length;});
  await page.evaluate(()=>openSettings());await w(500);
  const B=await page.evaluate(()=>({v:document.querySelector('#pWipe').textContent.trim(),n:document.querySelectorAll('#mbox [data-effacer377]').length,p:!!document.querySelector('#adv29 [data-effacer377]')}));
  check(/Vider la bibliothèque/.test(B.v)&&B.n===2&&B.p,'« Vider la bibliothèque » et « Tout effacer de cet appareil » séparés',JSON.stringify(B));
  if(OUT){await page.evaluate(()=>{const d=document.querySelector('#adv29');for(let p=d;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;d.scrollIntoView({block:'center'});});await w(300);await page.screenshot({path:`${OUT}_${name}_5.png`});}
  await page.evaluate(()=>{window.avant377=1;effacer377();});
  await page.waitForFunction(()=>!window.avant377&&!!document.querySelector('#who342'),null,{timeout:15000});await w(500);
  const E=await page.evaluate(async()=>{const s=JSON.stringify(localStorage),db=await safetyDB18(),nb=await Promise.all([...db.objectStoreNames].map(n=>new Promise(r=>{const q=db.transaction(n).objectStore(n).count();q.onsuccess=()=>r(q.result);})));
    const tout=await Promise.all(['books','cases'].map(n=>DB.all(n).then(l=>l.length).catch(()=>-1)));
    return {livres:books.length,tout,fuite:/Marie|Léo|gkey_t|effacer377/.test(s),age:localStorage.getItem('scanly_age340'),autre:localStorage.getItem('autre_site'),nb};});
  check(E.livres===0&&E.tout[0]===0&&!E.fuite&&!E.age&&E.nb.every(n=>n===0),'tout effacé : livres, contacts, profils, clés, points de sécurité ; assistant de départ',JSON.stringify(E));
  check(E.autre==='1','les données d’un autre site de la même adresse ne sont pas touchées');
  check(await page.evaluate(()=>{const p=themes51().flatMap(t=>t.topics||[]).find(p=>p.k325);return p.v.includes('3.77')&&p.steps.some(s=>/Tout effacer de cet appareil/.test(s.x));}),'aide « ? » à jour');
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);})();
