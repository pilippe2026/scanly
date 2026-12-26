// V4.23 : meuble « Non rangés » : « Déjà présents ailleurs ? » (fusionner, garder les 2) et « Ranger ces livres » (séries, répartition, ↶).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'',SEUL=process.argv[4]||''; // SEUL : un seul appareil (pour les lancer en parallèle)
const M={isMobile:true,hasTouch:true,deviceScaleFactor:2};
const seed=()=>{const a=[];return (async()=>{closeModal();const s=await newCase('Salon',3),c=await newCase('Chambre',3),B=o=>{const b=newBook({unknown:false,...o});a.push(b);return b;};
  [1,2,4].forEach((v,i)=>B({title:'Harry '+v,author:'J. K. Rowling',series:'Harry Potter',volume:v,caseId:s.id,row:2,position:i+1}));
  for(let i=0;i<12;i++)B({title:'Déjà là '+i,author:'Auteur '+i,caseId:s.id,row:1,position:i+1});
  B({title:'L’Étranger',author:'Albert Camus',caseId:c.id,row:1,position:1,publisher:''});B({title:'La Peste',author:'Albert Camus',caseId:c.id,row:1,position:2});B({title:'Candide',author:'Voltaire',caseId:c.id,row:2,position:1});
  // non rangés
  B({title:'L’Étranger',author:'Albert Camus',publisher:'Gallimard',status:'Lu',rating:4});B({title:'La Peste',author:'Albert Camus'});B({title:'Candide',author:'Voltaire',format323:'numerique'});
  B({title:'Harry 3',author:'J. K. Rowling',series:'Harry Potter',volume:3});B({title:'Harry 5',author:'J. K. Rowling',series:'Harry Potter',volume:5});
  [3,1,2].forEach(v=>B({title:'Dune '+v,author:'Frank Herbert',series:'Dune',volume:v}));
  for(let i=0;i<30;i++)B({title:'Livre libre '+i,author:'Zed'+String.fromCharCode(65+i%26)+' '+i,pages:150+i*10});
  B({title:'Souhait',wish:true});B({title:'Emprunt',lib338:{n:'Hugo',d:today(),due:addDays(today(),9)}});
  books.push(...a);await DB.putMany('books',a);curCase=NONE;renderAll();renderRoom(true);})();};
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:M}],['petit iPhone',{viewport:{width:320,height:568},ctxOpts:M}],['PC',{viewport:{width:1440,height:900}}]]){
  if(SEUL&&SEUL!==name)continue;console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');});
  await T.open(APP,800);const shot=async k=>{if(OUT)await page.screenshot({path:`${OUT}_${name.replace(' ','')}_${k}.png`});};
  check(await ev(()=>+VERSION>=4.23),'version ≥ 4.23');await ev(seed);await w(700);
  const find=t=>ev(t=>books.filter(b=>b.title===t).map(b=>({c:cases.find(c=>c.id===b.caseId)?.name||'',r:b.row,p:b.position,e:b.publisher||'',s:b.status,n:b.rating,ok:(b.dupOK72||[]).length})),t);
  // bandeau
  const b=await ev(()=>{const r=$('#loose421').getBoundingClientRect(),c=$('#camBar').getBoundingClientRect();return {n:$('#loose421 .n421')?.textContent,in:r.left>=0&&r.right<=innerWidth,libre:r.bottom<=c.top,h:Math.round(r.height)};});
  check(b.n==='3'&&b.in&&b.libre&&b.h<75,'bandeau : 3 livres déjà ailleurs, au-dessus de la barre du bas',JSON.stringify(b));await shot('bandeau');
  check(await ev(()=>{const c=curCase;curCase=cases[0].id;renderRoom();const h=!$('#loose421');curCase=ALL;renderRoom();const h2=!$('#loose421');curCase=c;renderRoom();return h&&h2&&!!$('#loose421');}),'bandeau seulement dans « Non rangés »');
  // déjà présents ailleurs
  await page.click('[data-a421="dup"]');await w(500);await shot('ailleurs');
  const d=await ev(()=>({n:$$('.row421').length,w:$$('.row421 .w421').length,all:$('[data-a421="mergeall"]').textContent,over:$('#dup421').scrollWidth-$('#dup421').clientWidth,ou:$('.row421').textContent}));
  check(d.n===3&&d.w===1&&/\(2\)/.test(d.all)&&d.over<=0&&/Chambre/.test(d.ou),'liste avec emplacement, format différent signalé',JSON.stringify(d).slice(0,160));
  await page.click('.row421 [data-a421="see"]');await w(900);
  check(await ev(()=>!$('#modal').classList.contains('on')&&$$('#unit .locate20').length===1&&/Non rangés/.test($('#back72').textContent)),'« Voir » montre le livre rangé');
  await page.click('#back72');await w(600);check(await ev(()=>curCase===NONE&&!!$('#dup421')),'retour à la liste');
  await page.click(`.row421:nth-of-type(${(await ev(()=>{const r=$$('.row421').find(r=>r.textContent.includes('Étranger'));return [...r.parentElement.children].filter(x=>x.tagName==='DIV').indexOf(r)+1;}))}) [data-a421="merge"]`);await w(900);
  let f=await find('L’Étranger');check(f.length===1&&f[0].c==='Chambre'&&f[0].p===1&&f[0].e==='Gallimard'&&f[0].s==='Lu'&&f[0].n===4,'fusionner : fiche rangée gardée à sa place et complétée',JSON.stringify(f));
  await ev(()=>undo());await w(900);f=await find('L’Étranger');check(f.length===2&&f.some(x=>x.c==='Chambre'&&!x.e&&x.s==='À lire')&&await ev(()=>$$('.row421').length)===3,'↶ annule la fusion entière, la liste suit',JSON.stringify(f));
  await ev(()=>$$('.row421').find(r=>r.textContent.includes('Étranger')).querySelector('[data-a421="merge"]').click());await w(900);
  check(await ev(()=>!$('#undo').classList.contains('on')),'pas de second bandeau « supprimé »');
  await page.click('[data-a421="mergeall"]');await w(900);
  check((await find('La Peste')).length===1&&(await find('Candide')).length===2,'tout fusionner laisse le format différent');
  check(await ev(async()=>(await DB.all('trash')).length)===2,'fiches non rangées dans la corbeille');
  await page.click('.row421 [data-a421="both"]');await w(700);f=await find('Candide');
  check(f.length===2&&f.every(x=>x.ok===1)&&await ev(()=>!$$('.row421').length&&/Aucun/.test($('#dup421').textContent)),'garder les 2 : l’alerte disparaît');
  // ranger
  await page.click('#dup421 [data-a421="tidy"]');await w(500);await shot('ranger');
  const r=await ev(()=>{const m=$('#tidy421');$('#dest421').value=cases.find(c=>c.name==='Salon').id;$('#dest421').dispatchEvent(new Event('change',{bubbles:true}));return {over:m.scrollWidth-m.clientWidth,go:$('#go421').textContent,chips:$$('.chip421 small').map(e=>e.textContent)};});
  check(r.over<=0&&/36/.test(r.go)&&r.chips.reduce((a,x)=>a+ +x,0)===34,'fenêtre : 36 livres dont 2 à côté de leur série',JSON.stringify(r));
  await page.click('.det421 summary');await w(200);await shot('liste');check(await ev(()=>$$('.li421').length===36&&$$('.li421 small').every(e=>/→/.test(e.textContent))),'liste avec la destination de chaque livre');
  await ev(()=>{const l=$$('.li421').find(l=>/libre 29/.test(l.textContent)).querySelector('input');l.click();});await w(200);
  const avant=await ev(()=>JSON.stringify(books.map(b=>[b.id,b.caseId||null,b.row,b.position]).sort()));
  await page.click('#go421');await w(1000);await shot('range');
  const x=await ev(()=>{const s=cases.find(c=>c.name==='Salon'),R=n=>books.filter(b=>b.caseId===s.id&&(b.row||1)===n).sort((a,b)=>a.position-b.position),W=[1,2,3].map(n=>rowWidth(R(n))),all=[1,2,3].map(R);
   const du=all.map(L=>L.map(b=>b.title).filter(t=>/^Dune/.test(t))).filter(a=>a.length);
   return {hp:R(2).filter(b=>b.series==='Harry Potter').map(b=>b.volume).join(),debut:R(1).slice(0,12).every((b,i)=>b.title==='Déjà là '+i),W,du,cur:curCase===s.id,reste:books.filter(b=>!b.wish&&!b.lib338&&!b.caseId).map(b=>b.title),dbl:all.some(L=>new Set(L.map(b=>b.position)).size!==L.length)};});
  check(x.hp==='1,2,3,4,5','tomes 3 et 5 à leur place dans la série',x.hp);check(x.debut&&!x.dbl,'livres déjà là non déplacés, positions sans doublon');
  check(x.du.length===1&&x.du[0].join()==='Dune 1,Dune 2,Dune 3','série non rangée gardée ensemble, dans l’ordre',JSON.stringify(x.du));
  check(Math.max(...x.W)-Math.min(...x.W)<150,'étagères remplies de façon équilibrée',JSON.stringify(x.W));
  check(x.cur&&x.reste.join()==='Livre libre 29','meuble affiché, livre décoché laissé',x.reste.join());
  await ev(()=>$('#undo').classList.contains('on')&&0);await page.click('#undoBtn');await w(1200);
  const apres=await ev(()=>JSON.stringify(books.map(b=>[b.id,b.caseId||null,b.row,b.position]).sort()));check(avant===apres,'↶ remet tout en une fois');
  // sélection → nouveau meuble
  await ev(()=>{curCase=NONE;CAM.sel=true;S76.min=false;books.filter(b=>/^Livre libre/.test(b.title)).slice(0,5).forEach(b=>SEL.add(b.id));renderRoom(true);});await w(400);
  check(await ev(()=>getComputedStyle($('#loose421')).display==='none'),'bandeau caché pendant la sélection');await page.click('#selBar [data-a421="sel"]');await w(400);
  await page.selectOption('#dest421','__new');await w(200);await page.fill('#name421','Bureau');await page.click('#go421');await w(900);
  check(await ev(()=>{const c=cases.find(c=>c.name==='Bureau');return !!c&&books.filter(b=>b.caseId===c.id).length===5&&curCase===c.id&&!SEL.size;}),'sélection rangée dans un nouveau meuble');
  check(await ev(()=>{const p=themes51().flatMap(t=>t.topics||[]).find(p=>p.k421);return !!p&&p.steps.length===4;}),'aide à jour');
  if(name==='PC'){const L=await ev(async()=>{localStorage.setItem('scanly_dest421','');const o={};for(const l of ['en','es','ko','de']){SCANLY_I18N.set(l);await new Promise(r=>setTimeout(r,1200));curCase=NONE;renderRoom();const S=[];
     const grab=s=>{const c=$(s).cloneNode(true);c.querySelectorAll('[data-no-i18n],input').forEach(e=>e.remove());const W=document.createTreeWalker(c,4);while(W.nextNode()){const x=W.currentNode.textContent.trim();if(/\p{L}{3}/u.test(x))S.push(x);}};
     grab('#loose421');openTidy421();await new Promise(r=>setTimeout(r,200));grab('#tidy421');closeModal();o[l]=S.filter(x=>/[éèàâêîôûç]|\b(livres?|dans|ces|chaque|étagère|ordre|ranger|meuble)\b/i.test(x)&&l!=='es'||/\b(livres?|ces|chaque|ranger|meuble)\b/i.test(x));}SCANLY_I18N.set('fr');return o;});
   check(Object.values(L).every(a=>!a.length),'fenêtre traduite (en, es, ko, de)',JSON.stringify(L).slice(0,500));}
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
