// V3.38 « Carnet du lecteur » : citations, relectures datées, emprunts en médiathèque (hors meubles, rappel),
// fiche « Mon exemplaire » (édition, traducteur, dédicace…), pile à lire ordonnée dans « Mes lectures ».
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);
  check(await page.evaluate(()=>VERSION>='3.38'),'version ≥ 3.38');
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;const L=[];
   for(let i=0;i<4;i++)L.push(newBook({title:'Livre '+i,author:'Auteur '+i,caseId:c.id,row:1,position:i+1,addedAt:Date.now()-(i+1)*40*864e5}));
   L[0].status='Lu';L[0].readDate='2025-03-10';L[0].readStart='2025-03-01';L[0].pages=200;
   books.push(...L);await DB.putMany('books',L);renderAll();});
  const vis=sel=>page.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;},sel);
  const bk=i=>page.evaluate(i=>JSON.parse(JSON.stringify(books.find(b=>b.title==='Livre '+i))),i);
  const open=async i=>{await page.evaluate(i=>openBook(books.find(b=>b.title==='Livre '+i).id),i);await w(800);};
  const tap=async s=>{await page.evaluate(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'center'});},s);await page.click(s);};
  // 1. Citations
  await open(0);
  check(await vis('#rd327 #qq338')&&await vis('#qAdd338'),'fiche lecture : rubrique « Citations »');
  await tap('#qAdd338');await w(200);
  await page.fill('#qT338','Il faut cultiver notre jardin.');await page.fill('#qP338','42');await tap('#qOk338');await w(700);
  let b=await bk(0);
  check(b.quotes338&&b.quotes338.length===1&&b.quotes338[0].p===42&&/jardin/.test(b.quotes338[0].t),'citation enregistrée avec sa page',JSON.stringify(b.quotes338));
  check(await page.evaluate(()=>!!document.querySelector('#drawer.rd327 #qq338 .q338')),'citation affichée, fiche restée en mode lecture');
  // 2. Relectures
  await tap('#rdAgain327');await w(700);
  b=await bk(0);
  check(b.reads338&&b.reads338.length===1&&b.reads338[0].e==='2025-03-10'&&b.status==='En cours','« Je le relis » garde la lecture précédente',JSON.stringify(b.reads338)+' '+b.status);
  await tap('#rdDone327');await w(700);
  check(/Lu 2 fois/.test(await page.textContent('#rr338')),'fiche : « Lu 2 fois »');
  await tap('#rrAdd338');await w(200);await page.fill('#rrIn338','2019-06-01');await tap('#rrOk338');await w(700);
  b=await bk(0);
  check(b.reads338.length===2&&b.reads338[0].e==='2019-06-01'&&/Lu 3 fois/.test(await page.textContent('#rr338')),'lecture passée ajoutée (triée), « Lu 3 fois »');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_fiche.png'});
  // 3. Mon exemplaire + médiathèque (formulaire)
  await page.evaluate(()=>closeDrawer());await w(300);
  await open(1);
  await tap('#bEdit327');await w(300);
  await page.evaluate(()=>{const d=document.querySelector('#dBody details[data-sec=ex338]');d.open=true;});
  check(await page.evaluate(()=>!!document.querySelector('#dBody details[data-sec=ex338]')&&$('#eLibF338').hidden),'formulaire : section « Mon exemplaire et médiathèque »');
  await page.fill('#eEd338','Folio, 2019');await page.fill('#eTrd338','Jean Dupont (anglais)');await page.fill('#eDed338','Signé par l’auteur');
  await page.selectOption('#eEtat338','Bon état');await page.check('#eFirst338');
  await page.check('#eLib338');await w(100);
  check(!(await page.evaluate(()=>$('#eLibF338').hidden))&&await page.evaluate(()=>$('#eCase').value==='')&&await page.evaluate(()=>$('#eLibR338').value===addDays(today(),21)),'emprunt : champs affichés, meuble vidé, retour à 3 semaines');
  await page.fill('#eLibN338','Médiathèque Victor-Hugo');
  await page.evaluate(()=>$('#bSave').click());await w(900);
  b=await bk(1);
  check(b.ed338&&b.ed338.ed==='Folio, 2019'&&b.ed338.first===true&&b.ed338.etat==='Bon état'&&/Dupont/.test(b.ed338.trd),'exemplaire enregistré',JSON.stringify(b.ed338));
  check(b.lib338&&b.lib338.n==='Médiathèque Victor-Hugo'&&!b.caseId,'emprunt enregistré, livre hors meuble',JSON.stringify(b.lib338)+' '+b.caseId);
  check(await page.evaluate(()=>!!document.querySelector('#drawer.rd327 .c338.lib338 #libRet338')&&/Folio/.test(document.querySelector('#rd327').textContent)),'fiche lecture : emprunt et exemplaire affichés');
  await page.evaluate(()=>closeDrawer());await w(300);
  const room=await page.evaluate(()=>{curCase=ALL;renderRoom();const ids=$$('#unit .book').map(e=>e.dataset.id);return {inRoom:ids.includes(books.find(b=>b.title==='Livre 1').id),none:/Non rangés/.test($('#unit').textContent)};});
  check(!room.inRoom&&!room.none,'emprunt absent de la pièce 3D et de « Non rangés »',JSON.stringify(room));
  check(await page.evaluate(()=>/lib338i.*<svg/.test(fmtIcon323(books.find(b=>b.title==='Livre 1')))),'icône médiathèque dans les listes');
  // 4. Mes lectures : pile ordonnée + emprunts + rappel
  await page.evaluate(async()=>{const b=books.find(b=>b.title==='Livre 1');b.lib338.due=addDays(today(),-2);await saveBook(b);});
  await page.evaluate(()=>openReads325());await w(600);
  const R=await page.evaluate(()=>({pal:pile338().map(b=>b.title),lib:$$('#v-reads [data-libret338]').length,re:!!document.querySelector('#rvRe338'),q:$$('#rvQ338 .q338').length}));
  check(R.pal.join()==='Livre 3,Livre 2,Livre 1','pile à lire : la plus ancienne d’abord',R.pal.join());
  check(R.lib===0,'V4.13 : emprunts retirés de « Mes lectures » (onglet « Prêts et emprunts »)',JSON.stringify(R));
  check(R.re&&R.q===1,'relectures et citations dans « Mes lectures »',JSON.stringify(R));
  await page.evaluate(async()=>{const P=pile338();await choisir375([P[1],P[0],P[2]]);reads327();});await w(400);
  const P=await page.evaluate(()=>$$('#rvPal338 .pal338r').map(e=>books.find(b=>b.id===e.dataset.id).title).join());
  check(P==='Livre 2,Livre 3,Livre 1','l’ordre choisi est affiché',P);
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_lectures.png',fullPage:true});
  const tip=await page.evaluate(()=>{localStorage.removeItem('scanly_lib338_tip');MSG326.tips=[];MSG326.gap=0;boot338();return MSG326.tips.map(t=>t.m).join('|')+'|'+(document.querySelector('#toast')||{}).textContent;});
  check(/retard/.test(tip)&&/Livre 1/.test(tip),'rappel de retour au lancement',tip);
  await page.evaluate(()=>openLoans29());await w(400);check(await page.evaluate(()=>$$('#emp413 .loan29.late').length===1),'emprunt en retard listé');
  await tap('#emp413 [data-libret338]');await w(700);
  b=await bk(1);
  check(b.lib338.ret&&!(await page.evaluate(()=>$$('#emp413 [data-libret338]').length)),'« Rendu » : emprunt clos');await page.evaluate(()=>closeModal());
  // 5. Fiche d'un livre à lire : rang et « Lire ensuite »
  await open(3);
  check(/n° 2/.test(await page.textContent('#rd327 .pal338')),'fiche : rang dans la pile');
  await tap('#palTop338');await w(500);
  check(await page.evaluate(()=>pile338()[0].title==='Livre 3'),'« Lire ensuite » met le livre en tête');
  await page.evaluate(()=>closeDrawer());await w(300);
  // 6. Aide
  const h=await page.evaluate(()=>{const all=themes51().flatMap(t=>t.topics||[]);const p=all.find(x=>x.k338);return p&&p.v.includes('3.38')&&p.steps.length===3;});
  check(h,'aide : sujet « Carnet du lecteur » (v3.38)');
  check(await page.evaluate(()=>steps41().some(s=>s&&s.s338)),'visite guidée : étape « Carnet du lecteur »');
  check(T.errors.length===0,'aucune erreur JS',T.errors.join(' | '));
  await T.close();
 }
 process.exit(failures()?1:0);
})();
