// V3.37 : Paramètres › « Mode d'utilisation » : Complet / Simple (outils experts cachés) / Enfant (code parent :
// pas d'IA, pas de partage ni de sauvegarde, paramètres et suppression protégés, étoile par livre lu, bouton « 🔒 Parents »).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);
  check(await page.evaluate(()=>VERSION>='3.37'),'version ≥ 3.37');
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;const L=[];
   for(let i=0;i<4;i++)L.push(newBook({title:'Livre '+i,author:'Auteur '+i,caseId:c.id,row:1,position:i+1}));
   books.push(...L);await DB.putMany('books',L);renderAll();});
  const vis=sel=>page.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;},sel);
  const openMode=async()=>{await page.evaluate(()=>{openSettings();});await w(500);await page.evaluate(()=>{const d=document.querySelector('#mbox details[data-k=v97mode]');if(d)d.open=true;});await w(200);};
  // 1. Paramètres
  await openMode();
  const s=await page.evaluate(()=>({sec:!!document.querySelector('#mbox details[data-k=v97mode] #pMode337'),n:$$('#pMode337 [data-m337]').length,on:$('#pMode337 .m337b.on')?.dataset.m337}));
  check(s.sec&&s.n===3&&s.on==='full','Paramètres › Mode d’utilisation : 3 modes, Complet par défaut',JSON.stringify(s));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_modes.png'});
  // 2. Simple
  check(!(await vis('#camBar .orig')),'V3.52 : « Comme sur les photos » n’est plus dans la barre du bas (Paramètres › Bibliothèque)');
  await page.click('#pMode337 [data-m337=simple]');await w(200);
  await page.evaluate(()=>closeModal());await w(300);
  check(await page.evaluate(()=>document.documentElement.classList.contains('simple337')&&localStorage.getItem('scanly_mode337')==='simple'),'mode simple enregistré');
  check(!(await vis('#camBar .orig'))&&!(await page.evaluate(()=>!!document.querySelector('#camBar [data-act=sort]')&&getComputedStyle(document.querySelector('#camBar [data-act=sort]')).display!=='none')),'mode simple : outils experts cachés');
  await page.evaluate(()=>openBook(books[0].id));await w(900);
  check(!(await vis('#bFace'))&&(await vis('#bLoc')),'fiche : « Mettre en vitrine » caché, « Voir dans la pièce » gardé');
  await page.evaluate(()=>closeDrawer());await w(300);
  // 3. Enfant
  await openMode();
  check(!(await vis('#pinF337')),'code parent caché tant que « Enfant » n’est pas choisi');
  await page.click('#pMode337 [data-m337=kid]');await w(200);
  check(await vis('#pinF337'),'Enfant : demande un code parent');
  await page.fill('#pinA337','12');await page.fill('#pinB337','12');await page.click('#pinGo337');await w(150);
  check(/4 à 6 chiffres/.test(await page.textContent('#pinMsg337')),'code trop court refusé');
  await page.fill('#pinA337','1234');await page.fill('#pinB337','1235');await page.click('#pinGo337');await w(150);
  check(/pas identiques/.test(await page.textContent('#pinMsg337')),'codes différents refusés');
  await page.fill('#pinB337','1234');await page.click('#pinGo337');await w(500);
  const rec342=((await page.textContent('#rec342 .rec342'))||'').trim();await page.click('#rec342 [data-rec342]');await w(500); // V3.42 : code de secours
  const k=await page.evaluate(async()=>{let gate='';try{await IA.gate('assistant');}catch(e){gate=e.message;}
   return {kid:document.documentElement.classList.contains('kid337'),simple:document.documentElement.classList.contains('simple337'),modal:!!document.querySelector('#modal.on'),ready:IA.ready(),gate,pin:(localStorage.getItem('scanly_pin337')||'').length};});
  check(k.kid&&k.simple&&!k.modal&&k.pin>=8,'mode enfant activé, code enregistré haché',JSON.stringify(k));
  check(!k.ready&&/mode enfant/i.test(k.gate),'mode enfant : IA coupée',JSON.stringify(k));
  check(await vis('#kid337')&&(await page.textContent('#star337')).includes('0'),'bouton « 🔒 Parents » et compteur d’étoiles en haut');
  check(!(await vis('#hAI'))&&!(await vis('#hSet')),'IA et Paramètres masqués en haut');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_enfant.png'});
  await page.evaluate(()=>openAdd29());await w(400);
  const add=await page.evaluate(()=>$$('#mbox .sheet29-b').filter(e=>getComputedStyle(e).display!=='none').map(e=>e.id).join(','));
  check(add==='ad29Rf,ad29Man','Ajouter : seulement codes-barres et saisie à la main',add);
  await page.evaluate(()=>closeModal());await w(300);
  // 4. Garde : Paramètres atteints quand même → code demandé
  await page.evaluate(()=>{MODE337.until=0;$('#hSet').click();});await w(300);
  check(await vis('#pin337')&&!(await page.evaluate(()=>!!document.querySelector('#mbox #pMode337'))),'Paramètres : code parent demandé');
  await page.keyboard.press('Escape');await w(200);
  check(!(await vis('#pin337'))&&!(await page.evaluate(()=>!!document.querySelector('#modal.on'))),'Échap : rien ne s’ouvre');
  // 5. Suppression : code demandé, mauvais code refusé
  const n0=await page.evaluate(()=>books.length);
  await page.evaluate(()=>{window.__del=deleteBooks([books[3].id],'test');});await w(300);
  check(await vis('#pin337'),'Supprimer : code parent demandé');
  await page.fill('#pinIn337','9999');await page.click('#pin337 [data-p337="1"]');await w(300);
  check(/incorrect/i.test(await page.textContent('#pin337 .pinM337')),'mauvais code refusé');
  await page.fill('#pinIn337','1234');await page.click('#pin337 [data-p337="1"]');await w(800);
  check(await page.evaluate(()=>books.length)===n0-1,'bon code : livre mis à la corbeille');
  // 6. Récompense
  await page.evaluate(()=>openBook(books[0].id));await w(900);
  await page.click('#rdStart327');await w(600);await page.click('#rdDone327');await w(600);
  check(await page.evaluate(()=>!!document.querySelector('.pop337')),'livre fini : étoile qui s’anime');
  await w(500);check((await page.textContent('#star337')).includes('1'),'compteur : ⭐ 1',await page.textContent('#star337'));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_etoile.png'});
  await page.evaluate(()=>closeDrawer());await w(300);
  // 7. Code oublié : question de calcul
  await page.evaluate(()=>{MODE337.until=0;window.__p=parent337('test');});await w(200);
  await page.click('#pin337 [data-p337=forgot]');await w(150);
  const q=await page.textContent('#pin337 .pinW337');
  await page.fill('#pinIn337',rec342);await page.click('#pin337 [data-p337="1"]');await w(300);
  check(await page.evaluate(()=>window.__p),'code oublié : le code de secours (V3.42) permet d’entrer',q);
  // 8. Sortie par « 🔒 Parents »
  await page.evaluate(()=>{MODE337.until=0;});await page.click('#kid337');await w(200);
  await page.fill('#pinIn337','1234');await page.click('#pin337 [data-p337="1"]');await w(400);
  check(await vis('#pa337Quit'),'Espace parents ouvert');
  await page.click('#pa337Quit');await w(400);
  const out=await page.evaluate(()=>({mode:MODE337.get(),kid:document.documentElement.classList.contains('kid337'),btn:!!document.querySelector('#kid337'),ready:IA.kid()}));
  check(out.mode==='simple'&&!out.kid&&!out.btn&&!out.ready,'mode enfant quitté : retour au mode simple précédent',JSON.stringify(out));
  // 9. Aide
  if(name==='PC')check(await page.evaluate(()=>themes51().some(t=>(t.topics||[]).some(p=>p.k337&&p.v.includes('3.37')))),'aide « ? » : sujet « Mode simple et mode enfant »');
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);})();
