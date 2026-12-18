// V3.39 « Famille » : profils lecteurs (avatar, case enfant), « Qui lit ? » (lecteur actif propre à l'appareil),
// lectures par personne dans la fiche et « Mes lectures », « Appartient à », filtre « Les livres de … », renommage, profil enfant.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);
  check(await page.evaluate(()=>VERSION>='3.39'),'version ≥ 3.39');
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;const L=[];
   for(let i=0;i<4;i++)L.push(newBook({title:'Livre '+i,author:'Auteur '+i,caseId:c.id,row:1,position:i+1,pages:100}));
   books.push(...L);await DB.putMany('books',L);renderAll();});
  const vis=sel=>page.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;},sel);
  check(!(await page.evaluate(()=>!!document.querySelector('#who339'))),'un seul lecteur : pas de pastille « Qui lit ? »');
  // 1. Paramètres › Famille
  await page.evaluate(()=>openSettings());await w(500);
  await page.evaluate(()=>{const d=$('#pFam339')?.closest('details');if(d)d.open=true;$('#pFam339')?.scrollIntoView({block:'center'});});await w(200);
  check(await vis('#pFam339')&&!(await vis('#pReaders27'))&&await page.evaluate(()=>!!$('#pReaders27')),'Paramètres › Famille affiché, ancien champ texte caché mais présent');
  await page.fill('#famNew339','Léa');await page.click('#famAdd339');await w(300);
  await page.fill('#famNew339','léa');await page.click('#famAdd339');await w(200);
  check(/déjà/.test(await page.textContent('#famMsg339')),'prénom en double refusé');
  const f=await page.evaluate(()=>({r:V27.readers,p:FAM339.prof,who:!!$('#who339')}));
  check(f.r.join()==='Moi,Léa'&&f.p['Léa']&&f.p['Léa'].av&&f.who,'Léa ajoutée avec un avatar, pastille en haut',JSON.stringify(f));
  await page.click('#pFam339 .famr339[data-n339="Léa"] [data-avb339]');await w(100);
  await page.click('#pFam339 .famr339[data-n339="Léa"] [data-av339="🦄"]');await w(200);
  check(await page.evaluate(()=>FAM339.av('Léa'))==='🦄','avatar choisi : 🦄');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_famille.png'});
  await page.evaluate(()=>closeModal());await w(300);
  // 2. Fiche : rangée Famille, lire pour Léa
  const id=await page.evaluate(()=>books[0].id);
  await page.evaluate(id=>openBook(id),id);await w(900);
  check(await vis('#rd327 .fam339 [data-who339="Léa"]'),'fiche : rangée « Famille » avec Léa');
  await page.click('#rd327 .fam339 [data-who339="Léa"]');await w(900);
  check(await page.evaluate(()=>who339()==='Léa'&&/Léa/.test($('#rd327 .rd339').textContent)),'toucher Léa : la carte devient celle de Léa');
  await page.click('#rdStart327');await w(700);await page.click('#rdDone327');await w(700);
  const r=await page.evaluate(id=>{const b=books.find(x=>x.id===id);return {main:b.status,rd:b.readDate||'',lea:b.readers27&&b.readers27['Léa']};},id);
  check(r.lea&&r.lea.status==='Lu'&&/^\d{4}-/.test(r.lea.date)&&r.lea.start&&r.main==='À lire'&&!r.rd,'Je commence / J’ai fini : écrit dans les lectures de Léa, pas dans celles du principal',JSON.stringify(r));
  check(await page.evaluate(()=>/Moi/.test($('#rd327 .fam339').textContent)),'la rangée montre maintenant « Moi »');
  // champs du livre (citations V3.38…) modifiés pendant la lecture de Léa : gardés sur le livre
  const q=await page.evaluate(async id=>{const b=books.find(x=>x.id===id);await act327(b,x=>{x.quotes339t=[{t:'Une phrase'}];});const c=books.find(x=>x.id===id);const r={q:!!(c.quotes339t&&c.quotes339t.length),lea:c.readers27['Léa'].status};await act327(c,x=>{delete x.quotes339t;});return r;},id);
  check(q.q&&q.lea==='Lu','geste de Léa sur un autre champ : enregistré sur le livre, lecture de Léa intacte',JSON.stringify(q));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_fiche.png'});
  // 3. « Appartient à » dans le formulaire
  await page.evaluate(()=>closeDrawer());await w(300);
  const id2=await page.evaluate(()=>books[1].id);
  await page.evaluate(id=>{openBook(id);},id2);await w(800);await page.evaluate(()=>edit327(false));await w(200);
  await page.evaluate(()=>{const d=$('#dBody details[data-sec="reading27"]');if(d)d.open=true;});
  check(await page.evaluate(()=>!!$('#eOwn339')),'formulaire : « Appartient à »');
  await page.selectOption('#eOwn339','Léa');await page.evaluate(()=>$('#bSave').click());await w(900);
  check(await page.evaluate(id=>books.find(x=>x.id===id).own339,id2)==='Léa','« Appartient à » enregistré');
  await page.evaluate(()=>closeDrawer());await w(300);
  // 4. Mes lectures de Léa, puis de Moi
  await page.evaluate(()=>setView('reads'));await w(500);
  const m1=await page.evaluate(()=>({rv:!!$('#v-reads .rv339 .rvb339.on[data-who339="Léa"]'),txt:$('#v-reads').textContent}));
  check(m1.rv&&/Livre 0/.test(m1.txt),'Mes lectures de Léa : Livre 0 lu');
  await page.click('#v-reads .rv339 [data-who339="Moi"]');await w(500);
  const m2=await page.evaluate(()=>({who:who339(),on:!!$('#v-reads .rvb339.on[data-who339="Moi"]'),lu:$$('#v-reads [data-open327]').filter(e=>/fini le/i.test(e.textContent)).length}));
  check(m2.who==='Moi'&&m2.on&&m2.lu===0,'Mes lectures de Moi : rien de lu',JSON.stringify(m2));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_lectures.png'});
  // 5. Filtre « Les livres de Léa »
  const n=await page.evaluate(()=>{F.who339='Léa';const a=books.filter(passF).map(b=>b.title).sort().join();F.who339='';return a;});
  check(n==='Livre 0,Livre 1','filtre « Les livres de Léa » : son livre lu + celui qui lui appartient',n);
  await page.evaluate(()=>{setView('cat');openFilters19();});await w(400);
  check(await page.evaluate(()=>!!$('#filterWho339')),'panneau Filtres : « Les livres de »');
  await page.evaluate(()=>{document.querySelector('#filterWho339').closest('details').open=true;});await page.selectOption('#filterWho339','Léa');await page.evaluate(()=>$('#filterApply19').click());await w(400);
  check(await page.evaluate(()=>F.who339==='Léa'&&filterCount19()>=1),'filtre appliqué et compté');
  await page.evaluate(()=>{F.who339='';renderAll();});
  // 6. Renommer Léa → Léonie : lectures, propriétaire, lecteur actif suivent
  await page.evaluate(()=>FAM339.who='Léa');
  await page.evaluate(()=>openSettings());await w(500);await page.evaluate(()=>{const d=$('#pFam339')?.closest('details');if(d)d.open=true;});
  await page.fill('#pFam339 [data-nm339="1"]','Léonie');await page.dispatchEvent('#pFam339 [data-nm339="1"]','change');await w(500);
  const rn=await page.evaluate(([a,b])=>({r:V27.readers.join(),rd:Object.keys(books.find(x=>x.id===a).readers27||{}).join(),own:books.find(x=>x.id===b).own339,who:who339(),av:FAM339.av('Léonie')}),[id,id2]);
  check(rn.r==='Moi,Léonie'&&rn.rd==='Léonie'&&rn.own==='Léonie'&&rn.who==='Léonie'&&rn.av==='🦄','renommage : lectures, propriétaire, avatar et lecteur actif suivent',JSON.stringify(rn));
  // 7. Profil enfant
  await page.check('#pFam339 [data-kid339="1"]');await w(200);
  check(await page.evaluate(()=>FAM339.kid('Léonie')),'case « enfant » enregistrée');
  await page.evaluate(()=>closeModal());await w(300);
  await page.evaluate(async()=>{await setPin337('1234');FAM339.who='';});
  await page.click('#who339');await w(400);
  check(await vis('.who339g [data-who339="Léonie"]'),'« Qui lit ? » : choix des lecteurs');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_quilit.png'});
  await page.click('.who339g [data-who339="Léonie"]');await w(500);
  check(await page.evaluate(()=>who339()==='Léonie'&&document.documentElement.classList.contains('kid337')),'choisir un profil enfant active le mode enfant');
  await page.evaluate(()=>{MODE337.until=0;});await page.click('#who339');await w(400);
  await page.click('.who339g [data-who339="Moi"]');await w(300);
  check(await vis('#pin337'),'quitter le profil enfant : code parent demandé');
  await page.fill('#pinIn337','1234');await page.click('#pin337 [data-p337="1"]');await w(600);
  check(await page.evaluate(()=>who339()==='Moi'&&!document.documentElement.classList.contains('kid337')),'bon code : retour à Moi, mode enfant quitté');
  // 8. Aide
  if(name==='PC')check(await page.evaluate(()=>themes51().some(t=>(t.topics||[]).some(p=>p.k339&&p.v.includes('3.39')))),'aide « ? » : sujet « Profils de la famille »');
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);})();
