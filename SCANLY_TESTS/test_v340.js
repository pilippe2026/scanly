// V3.40 : ados et partage — âge au premier lancement (IA coupée avant 18 ans, accord parental avant 15 ans :
// sans accord ni synchronisation ni partage), Paramètres › « Âge et accord parental », défis de lecture dans
// « Mes lectures », « Ma carte de lecture » (image JPEG à partager).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start({...opt,age:true});const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);await w(600);
  check(await page.evaluate(()=>VERSION>='3.40'),'version ≥ 3.40');
  const vis=sel=>page.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;},sel);
  // 1. Âge au premier lancement : depuis la V3.42, par l'assistant « Qui utilise cet appareil ? » (test_v342.js)
  check(await vis('#who342'),'premier lancement : assistant « Qui utilise cet appareil ? »');
  check(await page.evaluate(()=>busy326()),'les astuces attendent pendant la question');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_age.png'});
  // 2. 15–17 ans : IA coupée
  await page.click('#who342 [data-wk342=me]');await w(200);await page.click('#who342 [data-wa342=teen]');await w(300);await page.click('#who342 [data-wn342]');await w(400);
  const tn=await page.evaluate(async()=>{let gate='';try{await IA.gate('assistant');}catch(e){gate=e.message;}
   return {age:localStorage.getItem('scanly_age340'),min:document.documentElement.classList.contains('min340'),noc:document.documentElement.classList.contains('noc340'),ready:IA.ready(),gate,box:!!document.querySelector('#age340,#who342')};});
  check(tn.age==='teen'&&tn.min&&!tn.noc&&!tn.box,'15–17 ans enregistré, sans accord parental à demander',JSON.stringify(tn));
  check(!tn.ready&&/18 ans/.test(tn.gate),'avant 18 ans : IA coupée avec un message clair',tn.gate);
  check(!(await vis('#hAI'))&&!(await vis('#welcome [data-act=cam]')),'bouton IA et photo d’étagère cachés');
  check(await vis('#welcome [data-act=add]'),'ajout à la main gardé');
  // 3. Paramètres : passer à 18 ans (confirmation, pas de code parent)
  const openPriv=async()=>{await page.evaluate(()=>openSettings());await w(500);await page.evaluate(()=>{const d=document.querySelector('#mbox details[data-k=v97mode]');if(d)d.open=true;});await w(200);};
  await openPriv();
  check(await page.evaluate(()=>!!document.querySelector('#mbox details[data-k=v97mode] #pAge340')&&/15 à 17/.test($('#pAge340').textContent)),'Ma famille › Lecteurs et âges : « Âge et accord parental »');
  await page.click('#pAgeChg340');await w(300);
  await page.click('#age340 [data-age340=adult]');await w(400);
  check(await page.evaluate(()=>localStorage.getItem('scanly_age340')==='adult'&&!document.documentElement.classList.contains('min340')&&!IA.kid()),'18 ans ou plus après confirmation');
  // 4. Moins de 15 ans, « Plus tard » : rien ne sort de l'appareil
  await openPriv();await page.click('#pAgeChg340');await w(300);
  await page.click('#age340 [data-age340=preteen]');await w(300);
  check(await vis('#age340 #conOk340'),'moins de 15 ans : écran d’accord parental');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_accord.png'});
  await page.click('#age340 [data-con340=later]');await w(300);
  const nc=await page.evaluate(async()=>{let g='';try{await gh('/contents/x');}catch(e){g=e.message;}return {noc:document.documentElement.classList.contains('noc340'),g};});
  check(nc.noc&&/accord d’un parent/.test(nc.g),'sans accord : synchronisation coupée',JSON.stringify(nc));
  check(!(await vis('#hSync')),'sans accord : bouton de synchronisation caché');
  // 5. Accord donné depuis Paramètres (création du code parent)
  await openPriv();await page.click('#pAgeCon340');await w(300);
  await page.click('#age340 [data-con340=ok]');await w(150);
  check(/Cochez/.test(await page.textContent('#age340 .msg340')),'accord : la case doit être cochée');
  await page.check('#conOk340');await page.fill('#conA340','12');await page.fill('#conB340','12');await page.click('#age340 [data-con340=ok]');await w(150);
  check(/4 à 6 chiffres/.test(await page.textContent('#age340 .msg340')),'code trop court refusé');
  await page.fill('#conA340','2468');await page.fill('#conB340','2468');await page.click('#age340 [data-con340=ok]');await w(500);
  check(await vis('#rec342 .rec342'),'nouveau code parent : code de secours affiché (V3.42)');await page.click('#rec342 [data-rec342]');
  // V3.77 : l'accord donné, la page se recharge pour lever le blocage des recherches en ligne (une fois la fenêtre fermée)
  await page.evaluate(()=>closeModal());await page.waitForFunction(()=>!document.querySelector('#verrou377')&&typeof AGE340==='object'&&!document.documentElement.classList.contains('noc340'),null,{timeout:15000});await w(1500);
  const cs=await page.evaluate(()=>({c:localStorage.getItem('scanly_consent340'),pin:(localStorage.getItem('scanly_pin337')||'').length,noc:document.documentElement.classList.contains('noc340'),min:document.documentElement.classList.contains('min340')}));
  check(/^\d{4}-\d\d-\d\d$/.test(cs.c||'')&&cs.pin>=8&&!cs.noc&&cs.min,'accord enregistré (date + code haché), IA toujours coupée',JSON.stringify(cs));
  // 6. Monter de tranche : code parent demandé
  await openPriv();await page.click('#pAgeChg340');await w(300);
  await page.click('#age340 [data-age340=adult]');await w(300);
  check(await vis('#pinAsk340'),'monter à 18 ans : code parent demandé');
  await page.fill('#pinAIn340','1111');await page.click('#pinAsk340 [data-pa340="1"]');await w(300);
  check(/incorrect/i.test(await page.textContent('#pinAsk340 .msg340'))&&await page.evaluate(()=>localStorage.getItem('scanly_age340')==='child'),'mauvais code : tranche inchangée');
  await page.fill('#pinAIn340','2468');await page.click('#pinAsk340 [data-pa340="1"]');await w(400);
  check(await page.evaluate(()=>localStorage.getItem('scanly_age340')==='adult'&&!localStorage.getItem('scanly_consent340')&&!document.documentElement.classList.contains('min340')&&!document.documentElement.classList.contains('simple337')),'bon code : 18 ans ou plus (mode simple des 11–14 ans retiré)');
  // 7. Défis de lecture
  const Y=String(new Date().getFullYear()),M=Y+'-03-';
  await page.evaluate(async([Y,M])=>{const c=await newCase('Salon',2);curCase=c.id;const L=[];
   const mk=(o,i)=>Object.assign(newBook({title:'Livre '+i,author:'A',caseId:c.id,row:1,position:i+1}),o);
   L.push(mk({status:'Lu',readDate:M+'02',pages:450,genre:'Policier',rating:4},0));
   L.push(mk({status:'Lu',readDate:M+'10',pages:300,genre:'Fantasy',rating:5},1));
   L.push(mk({status:'Lu',readDate:M+'20',pages:300,genre:'Roman'},2));
   for(let i=0;i<3;i++)L.push(mk({status:'Lu',readDate:Y+'-0'+(5+i)+'-01',series:'Saga',volume:i+1,type:'Manga',pages:100},3+i));
   L.push(mk({status:'En cours',pages:200,genre:'Humour'},6));
   books.push(...L);await DB.putMany('books',L);renderAll();localStorage.removeItem('scanly_defis340');setView('reads');},[Y,M]);
  await w(600);
  const df=await page.evaluate(()=>({n:$$('#df340 .dfc340').length,ok:$$('#df340 .dfc340.ok').map(e=>e.dataset.df340).sort().join(','),seen:localStorage.getItem('scanly_defis340')}));
  check(df.n===8,'« Mes lectures » : 8 défis',JSON.stringify(df));
  check(df.ok==='big,first,month,pages,series','défis réussis calculés (premier, mois, pages, pavé, série)',df.ok);
  check(df.seen&&JSON.parse(df.seen)[Y].length===5,'première fois : défis déjà réussis notés sans message');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_defis.png',fullPage:false});
  // finir un livre d'un 4e genre → défi « Explorateur » fêté
  await page.evaluate(async()=>{const b=books.find(x=>x.title==='Livre 6');done327(b);await saveBook(b);renderAll();reads327();});await w(1500);
  const ex=await page.evaluate(()=>({ok:!!document.querySelector('#df340 .dfc340.ok[data-df340=genres]'),seen:JSON.parse(localStorage.getItem('scanly_defis340'))}));
  check(ex.ok&&ex.seen[String(new Date().getFullYear())].includes('genres'),'nouveau défi « Explorateur » réussi et mémorisé',JSON.stringify(ex));
  await w(2500);check(await page.evaluate(()=>/Défi réussi/.test(document.querySelector('#toast')?.textContent||'')||MSG326.tips.some(t=>/Défi réussi/.test(t.m||t.text||JSON.stringify(t)))),'défi fêté par un message');
  // 8. Carte de lecture
  await page.evaluate(()=>{$('#toast')?.classList.remove('on');});
  await page.click('#card340');await w(2500);
  const cd=await page.evaluate(()=>{const i=$('#cardImg340');return i?{w:i.naturalWidth,h:i.naturalHeight,btn:!!$('#cardGo340')}:null;});
  check(cd&&cd.w===1080&&cd.h===1350&&cd.btn,'carte de lecture : image 1080×1350 + bouton partager',JSON.stringify(cd));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_carte.png'});
  await page.evaluate(()=>closeModal());await w(300);
  // 9. Aide
  if(name==='PC'){const h=await page.evaluate(()=>{const P=themes51().flatMap(t=>t.topics||[]);return {a:P.some(p=>p.k340&&p.v.includes('3.40')),d:P.some(p=>p.k340d)};});
   check(h.a&&h.d,'aide « ? » : sujets « Âge et accord parental » et « Défis de lecture »',JSON.stringify(h));}
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 // 10. Les autres tests ne voient pas la question (harness : 18 ans ou plus par défaut) ; mode enfant : pas de question
 {const T=await start({viewport:{width:1280,height:900}});await T.open(APP,800);await T.page.waitForTimeout(1200);
  check(!(await T.page.evaluate(()=>!!document.querySelector('#age340,#who342'))),'harness par défaut : pas de question d’âge');await T.close();}
 {const T=await start({viewport:{width:1280,height:900},age:true});await T.ctx.addInitScript(()=>localStorage.setItem('scanly_mode337','kid'));await T.open(APP,800);await T.page.waitForTimeout(1200);
  check(!(await T.page.evaluate(()=>!!document.querySelector('#age340,#who342'))),'mode enfant : pas de question d’âge');await T.close();}
 process.exit(failures()?1:0);})();
