// V3.27 : fiche ouverte en mode lecture (Je commence / page / J'ai fini / note, Modifier à la demande) + vue « Mes lectures ».
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const DEV=[['PC',{viewport:{width:1440,height:900}}],['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],
 ['iPhone SE',{viewport:{width:320,height:568},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['iPhone couché',{viewport:{width:852,height:393},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],
 ['iPad',{viewport:{width:820,height:1180},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}]];
async function run(name,opt,full){
 console.log('— '+name);const T=await start(opt);const {page}=T;await page.addInitScript(()=>{localStorage.setItem('scanly_read327','1');localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','1');});
 await T.open(APP,300);
 await page.evaluate(async()=>{const c=await newCase('Salon',3);curCase=c.id;const L=[
  newBook({id:'A1',title:'Le Nom du vent',author:'Patrick Rothfuss',series:'Chronique du tueur de roi',volume:1,pages:662,status:'À lire',caseId:c.id,row:1,position:1}),
  newBook({id:'A2',title:'Dune',author:'Frank Herbert',status:'Lu',readDate:'2025-03-02',rating:5,pages:800,caseId:c.id,row:1,position:2}),
  newBook({id:'A3',title:'Fondation',author:'Isaac Asimov',status:'En cours',page:40,pages:300,readStart:'2026-11-01',caseId:c.id,row:1,position:3}),
  newBook({id:'A4',title:'Hypérion',author:'Dan Simmons',status:'Prêté',prevStatus:'À lire',loanTo:'Léa',loanDate:'2026-12-01',loanDue:'2027-01-01',caseId:c.id,row:1,position:4}),
  newBook({id:'A5',title:'Le Seigneur des anneaux',author:'J. R. R. Tolkien',caseId:c.id,row:1,position:5})];
  books.push(...L);await DB.putMany('books',L);renderAll();});
 const g=id=>page.evaluate(id=>books.find(x=>x.id===id),id), db=id=>page.evaluate(async id=>(await DB.all('books')).find(x=>x.id===id),id);
 const vis=s=>page.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return !!e.offsetParent&&r.width>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;},s);
 const open=async id=>{await page.evaluate(id=>openBook(id),id);await page.waitForTimeout(700);};
 await open('A1');
 const M=await page.evaluate(()=>({rd:$('#drawer').classList.contains('rd327'),card:!!$('#rd327')&&!!$('#rd327').offsetParent,secs:[...document.querySelectorAll('#dBody>details.fsec20')].filter(d=>d.offsetParent).length,save:!!$('#bSave').offsetParent,del:!!$('#bDel').offsetParent,start:!!$('#rdStart327')}));
 check(M.rd&&M.card&&!M.secs&&!M.save&&!M.del&&M.start,'fiche ouverte en mode lecture : carte « Ma lecture », formulaire et Enregistrer cachés',JSON.stringify(M));
 check(await vis('#bEdit327'),'« Modifier la fiche » visible à l’écran');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_fiche.png'});
 await page.dispatchEvent('#dBody','pointerdown');const u0=await page.evaluate(()=>J70.J.undo.length);
 await page.evaluate(()=>{$('#rd327').scrollIntoView();});await page.click('#rdStart327');await page.waitForTimeout(700);
 let b=await db('A1');check(b.status==='En cours'&&b.readStart===await page.evaluate(()=>today()),'« Je commence » : En cours + commencé aujourd’hui, enregistré',b.status+' '+b.readStart);
 check(await page.evaluate(()=>$('#drawer').classList.contains('rd327')&&!!$('#rdPage327')),'reste en mode lecture, champ page affiché');
 {const du=await page.evaluate(u0=>J70.J.undo.length-u0,u0);check(du===1,'une étape ↶',du);}
 if(full){
  await page.fill('#rdPage327','331');await page.click('#rdPageOk327');await page.waitForTimeout(700);b=await db('A1');
  check(b.page===331,'page actuelle enregistrée',b.page);
  check(await page.evaluate(()=>/50 %/.test($('#rd327').textContent)&&!bookDirty),'progression 50 % affichée, pas de « modifications non enregistrées »');
  await page.click('#bStars b[data-r="4"]');await page.waitForTimeout(500);b=await db('A1');check(b.rating===4,'étoiles enregistrées d’un geste',b.rating);
  await page.click('#rdDone327');await page.waitForTimeout(700);b=await db('A1');
  check(b.status==='Lu'&&b.readDate===await page.evaluate(()=>today())&&b.page===662,'« J’ai fini » : Lu, date de fin du jour, dernière page',JSON.stringify([b.status,b.readDate,b.page]));
  await page.fill('#rdDate327','2026-11-20');await page.evaluate(()=>$('#rdDate327').dispatchEvent(new Event('change',{bubbles:true})));await page.waitForTimeout(600);
  b=await db('A1');check(b.readDate==='2026-11-20','date de fin modifiable',b.readDate);
  // relire
  await page.click('#rdAgain327');await page.waitForTimeout(600);b=await db('A1');check(b.status==='En cours'&&!b.page,'« Je le relis » : de nouveau en cours',b.status);
  // Modifier → Enregistrer → lecture
  await page.click('#bEdit327');await page.waitForTimeout(300);
  const E=await page.evaluate(()=>({rd:$('#drawer').classList.contains('rd327'),secs:[...document.querySelectorAll('#dBody>details.fsec20')].filter(d=>d.offsetParent).length,save:!!$('#bSave').offsetParent,cancel:!!$('#bCancel327').offsetParent,edit:!!$('#bEdit327').offsetParent}));
  check(!E.rd&&E.secs>=3&&E.save&&E.cancel&&!E.edit,'« Modifier » : formulaire, Enregistrer et Annuler',JSON.stringify(E));
  await page.evaluate(()=>{$('#eTitle').value='Le Nom du vent (poche)';$('#eTitle').dispatchEvent(new Event('input',{bubbles:true}));});
  await page.click('#bSave');await page.waitForTimeout(1200);b=await db('A1');
  check(b.title==='Le Nom du vent (poche)'&&await page.evaluate(()=>$('#drawer').classList.contains('rd327')&&$('#drawer').classList.contains('on')),'Enregistrer : enregistré, fiche ouverte, retour au mode lecture',b.title);
  // Annuler
  await page.click('#bEdit327');await page.evaluate(()=>{$('#eTitle').value='XXX';$('#eTitle').dispatchEvent(new Event('input',{bubbles:true}));window.confirm=()=>true;});
  await page.click('#bCancel327');await page.waitForTimeout(700);b=await db('A1');
  check(b.title==='Le Nom du vent (poche)'&&await page.evaluate(()=>$('#drawer').classList.contains('rd327')&&$('#eTitle').value!=='XXX'),'Annuler : modifications abandonnées, mode lecture');
  // outil Notice → modification
  await page.evaluate(()=>{const x=$('#bEdition');x.onclick=null;x.click();});await page.waitForTimeout(200);
  check(await page.evaluate(()=>!$('#drawer').classList.contains('rd327')),'outil Notice (choisir une édition) : passe en modification');
  // livre suivant : lecture
  await page.evaluate(()=>{bookDirty=false;closeDrawer();});await page.waitForTimeout(300);
  // prêté
  await open('A4');await page.click('#rdStart327');await page.waitForTimeout(600);b=await db('A4');
  check(b.status==='Prêté'&&b.prevStatus==='En cours'&&b.loanTo==='Léa','livre prêté : le prêt est gardé, la lecture suit',JSON.stringify([b.status,b.prevStatus]));
  check(await page.evaluate(()=>/Léa/.test($('#rd327').textContent)),'prêt affiché dans la fiche lecture');
  await page.evaluate(()=>closeDrawer());await page.waitForTimeout(300);
  // nouveau livre : formulaire
  await page.evaluate(()=>openBook(newBook({title:''}),true));await page.waitForTimeout(500);
  check(await page.evaluate(()=>!$('#drawer').classList.contains('rd327')&&!$('#rd327')&&!!$('#bSave').offsetParent),'nouveau livre : formulaire directement');
  await page.evaluate(()=>{bookDirty=false;closeDrawer();});await page.waitForTimeout(300);
  // livre à identifier
  await page.evaluate(async()=>{const x=newBook({id:'U1',title:'',unknown:true});books.push(x);await DB.put('books',x);});await open('U1');
  check(await page.evaluate(()=>!$('#drawer').classList.contains('rd327')),'livre à identifier : formulaire directement');
  await page.evaluate(()=>{bookDirty=false;closeDrawer();});await page.waitForTimeout(300);
 }
 await page.evaluate(()=>{bookDirty=false;closeDrawer();});await page.waitForTimeout(300);
 // Mes lectures
 await page.evaluate(()=>setView('reads'));await page.waitForTimeout(500);
 const R=await page.evaluate(()=>({on:$('#v-reads').classList.contains('on'),cur:$$('#v-reads [data-done327]').length,over:document.documentElement.scrollWidth>innerWidth||$('#v-reads').scrollWidth>$('#v-reads').clientWidth+1,txt:$('#v-reads').textContent}));
 check(R.on&&R.cur===(full?3:2)&&!R.over,'« Mes lectures » : livres en cours listés, rien ne déborde',JSON.stringify({on:R.on,cur:R.cur,over:R.over}));
 check(await vis('#v-reads [data-done327]'),'« J’ai fini » visible dans la liste');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_lectures.png'});
 await page.click('#rvGoal327');await page.fill('#rvGoalIn327','24');await page.click('#rvGoalOk327');await page.waitForTimeout(300);
 check(await page.evaluate(()=>V27.goal(String(new Date().getFullYear()))===24&&/\/ 24/.test($('#v-reads .rv327-goal').textContent)),'objectif de l’année fixé (sans fenêtre du navigateur)');
 await page.fill('#v-reads [data-pg327="A3"]','120');await page.evaluate(()=>document.querySelector('#v-reads [data-pg327="A3"]').dispatchEvent(new Event('change',{bubbles:true})));await page.waitForTimeout(500);
 check((await db('A3')).page===120,'page modifiée depuis la liste');
 await page.click('#v-reads [data-done327="A3"]');await page.waitForTimeout(600);b=await db('A3');
 check(b.status==='Lu'&&!!b.readDate,'« J’ai fini » depuis la liste');
 const H=await page.evaluate(()=>[...document.querySelectorAll('#v-reads .rv327-row[data-open327]')].map(x=>x.dataset.open327));
 check(H.includes('A3')&&!H.includes('A2'),'historique de l’année : le livre fini y est, celui de 2025 non',JSON.stringify(H));
 await page.selectOption('#rvYear327','2025');await page.waitForTimeout(300);
 check(await page.evaluate(()=>[...document.querySelectorAll('#v-reads .rv327-row[data-open327]')].map(x=>x.dataset.open327).join()==='A2'),'changer d’année : historique 2025');
 await page.evaluate(()=>document.querySelectorAll('#offer69').forEach(e=>e.remove()));await page.click('#v-reads .rv327-row[data-open327="A2"]');await page.waitForTimeout(700);
 check(await page.evaluate(()=>$('#drawer').classList.contains('on')&&NAV.cur==='A2'&&$('#drawer').classList.contains('rd327')),'toucher un livre lu ouvre sa fiche en mode lecture');
 await page.evaluate(()=>{bookDirty=false;closeDrawer();});
 if(full){await page.evaluate(()=>setView('reads'));await page.waitForTimeout(300);await page.click('#rvPile327');await page.waitForTimeout(400);
  check(await page.evaluate(()=>$('#v-cat').classList.contains('on')&&F.status==='À lire'),'« Pile à lire » ouvre le catalogue filtré');
  check(await page.evaluate(()=>[...document.querySelectorAll('#viewSeg button')].some(b=>b.dataset.v==='reads')&&(!$('#viewCompact19')||[...$('#viewCompact19').options].some(o=>o.value==='reads'))),'« Mes lectures » dans le sélecteur de vues (ordinateur et téléphone)');
  check(await page.evaluate(()=>{const T=themes51().flatMap(t=>t.topics);return T.some(t=>t.k327f)&&T.some(t=>t.k327v)&&steps41().some(s=>s.s327);}),'aide : 2 sujets V3.27 + étape de la visite guidée');}
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();
}
(async()=>{
 // compatibilité : sans réglage, sous automate, le formulaire reste direct (anciens tests)
 {const T=await start({viewport:{width:1280,height:900}});const {page}=T;await T.open(APP,300);
  await page.evaluate(async()=>{const x=newBook({id:'Z1',title:'Z'});books.push(x);await DB.put('books',x);openBook('Z1');});await page.waitForTimeout(500);
  console.log('— automate sans réglage');check(await page.evaluate(()=>!$('#drawer').classList.contains('rd327')&&!!$('#bSave').offsetParent),'formulaire direct (scanly_read327 absent sous automate)');await T.close();}
 for(const [n,o] of DEV)await run(n,o,n==='PC'||n==='iPhone');
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon.');process.exit(failures()?1:0);
})();
