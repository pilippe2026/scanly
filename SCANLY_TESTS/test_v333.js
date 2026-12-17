// V3.33 : 1) un nom de meuble long ne passe plus sous la barre « Ambiance » (iPhone, iPad, PC) ;
// 2) la flèche ↶ flottante n'apparaît qu'après une modification, quelques secondes, jamais au démarrage ni sur l'aide ;
// 3) l'onglet Séries suit les filtres et la recherche comme les autres onglets.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const LONG='Chambre Thibault – grande bibliothèque du couloir';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['iPhone SE',{viewport:{width:320,height:640},ctxOpts:{isMobile:true,hasTouch:true}}],['iPad',{viewport:{width:820,height:1180},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.open(APP,800);
  if(name==='iPhone')check(await page.evaluate(()=>VERSION>='3.33'),'version ≥ 3.33');
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');
   const c=await newCase('Salon',3);
   const mk=(t,s,v,a,g)=>newBook({title:t,series:s,volume:v,author:a,genre:g,caseId:c.id,row:1,position:v||0});
   books.push(mk('Gardiens 1','Gardiens des cités perdues',1,'Shannon Messenger','Fantasy'),mk('Gardiens 2','Gardiens des cités perdues',2,'Shannon Messenger','Fantasy'),
     mk('Astérix 1','Astérix',1,'René Goscinny','BD'),mk('Astérix 2','Astérix',2,'René Goscinny','BD'),mk('Seul','',0,'Autre','Roman'));
   await DB.putMany('books',books);curCase=c.id;renderAll();});
  await w(500);

  // 1. nom long du meuble
  await page.evaluate(async n=>{const c=cases[0];c.name=n;await DB.put('cases',c);renderAll();},LONG);
  await page.waitForTimeout(400);
  const fit=await page.evaluate(()=>{const c=$('#caseBar').getBoundingClientRect(),t=$('#themeBar').getBoundingClientRect(),n=$('#caseBar .nm333');
   return {cr:c.right,tl:t.left,vw:innerWidth,tr:t.right,cut:n?n.scrollWidth>n.clientWidth+1:null,lvl:$('#caseBar').classList.contains('c333')?2:$('#caseBar').classList.contains('t333')?1:0,txt:n?n.textContent:''};});
  check(fit.cr<=fit.tl+1,'la barre Meuble ne chevauche pas la barre Ambiance',JSON.stringify(fit));
  check(fit.tr<=fit.vw+1,'la barre Ambiance reste dans l’écran',fit.tr+' / '+fit.vw);
  check(/Chambre Thibault/.test(fit.txt),'le nom complet reste dans la page (coupé par « … » si besoin)',fit.txt);
  if(name.startsWith('iPhone'))check(fit.lvl>=1,'sur iPhone, l’ajustement est actif (niveau '+fit.lvl+')');
  if(OUT)await page.screenshot({path:OUT+'_'+name.replace(' ','')+'_meuble.png'});
  // nom court : rien n'est coupé
  await page.evaluate(async()=>{const c=cases[0];c.name='Salon';await DB.put('cases',c);renderAll();});await w(300);
  const short=await page.evaluate(()=>({lvl:$('#caseBar').classList.contains('c333'),cut:(n=>n&&n.scrollWidth>n.clientWidth+1)($('#caseBar .nm333'))}));
  check(!short.lvl&&!short.cut,'nom court : affiché en entier, sans coupure',JSON.stringify(short));

  // 3. filtres appliqués à l'onglet Séries
  await page.evaluate(()=>setView('series'));await w(400);
  const s0=await page.evaluate(()=>({n:$$('#v-series .scard').length,bar:!!$('#v-series .f333')}));
  check(s0.n===2&&!s0.bar,'sans filtre : les 2 séries, pas de bandeau',JSON.stringify(s0));
  await page.evaluate(()=>{F.genre='BD';renderAll();});await w(400);
  const s1=await page.evaluate(()=>({n:$$('#v-series .scard').length,names:$$('#v-series .scard .sh b').map(b=>b.textContent),bar:($('#v-series .f333')||{}).textContent||''}));
  check(s1.n===1&&/Astérix/.test(s1.names.join()),'filtre genre « BD » : seule Astérix reste',JSON.stringify(s1));
  check(/1 série sur 2/.test(s1.bar),'bandeau « Filtre actif : 1 série sur 2 »',s1.bar);
  await page.evaluate(()=>{F.genre='';F.author='Shannon Messenger';renderAll();});await w(300);
  check(await page.evaluate(()=>$$('#v-series .scard .sh b').map(b=>b.textContent).join())==='Gardiens des cités perdues','filtre auteur : seule la série de l’auteur');
  await page.evaluate(()=>{F.author='';const q=$('#q');q.value='Gardiens 2';q.dispatchEvent(new Event('input'));});await w(700);
  const s2=await page.evaluate(()=>({n:$$('#v-series .scard').length,dim:$$('#v-series .vol.own.dim333').map(v=>v.textContent),own:$$('#v-series .vol.own').length}));
  check(s2.n===1&&s2.dim.join()==='1','recherche « Gardiens 2 » : la série reste, le tome 1 est grisé',JSON.stringify(s2));
  if(OUT)await page.screenshot({path:OUT+'_'+name.replace(' ','')+'_series.png'});
  await page.evaluate(()=>{F.q='';$('#q').value='';F.genre='Policier';renderAll();});await w(300);
  const s3=await page.evaluate(()=>({empty:($('#v-series .empty')||{}).textContent||'',bar:!!$('#v-series .f333 [data-freset333]')}));
  check(/Aucune série ne correspond/.test(s3.empty)&&s3.bar,'aucun résultat : message clair + « Tout afficher »',JSON.stringify(s3));
  await page.evaluate(()=>$('#v-series [data-freset333]').click());await w(400);
  check(await page.evaluate(()=>!F.genre&&$$('#v-series .scard').length===2),'« Tout afficher » enlève le filtre');

  // 2. flèche ↶ flottante : rien au démarrage / sur l'aide, 8 s après une modification
  await page.evaluate(()=>setView('list'));await w(500);
  const fab=()=>page.evaluate(()=>{const f=$('#undo70');return !!f&&f.classList.contains('on');});
  await page.dispatchEvent('#v-list','pointerdown');
  await page.evaluate(async()=>{const b=books[1];b.notes='ancienne '+Date.now();await DB.put('books',b);});await w(300);
  await page.evaluate(()=>{J70.J.flash=0;J70.paint();});await w(200);   // modification ancienne (ou d'une séance précédente)
  check(await page.evaluate(()=>J70.can()),'le journal contient des étapes');
  check(!(await fab()),'aucune flèche flottante sans modification récente (alors que le journal n’est pas vide)');
  await page.evaluate(()=>{J70.J.FLASH_MS=2500;});
  // une modification hors pièce 3D (fiche du livre)
  await page.evaluate(async()=>{const b=books[0];openBook(b.id);});await w(700);
  await page.dispatchEvent('#drawer','pointerdown');
  await page.evaluate(async()=>{const b=books[0];b.notes='note '+Date.now();await DB.put('books',b);});await w(500);
  check(await fab(),'après une modification : la flèche ↶ apparaît');
  const lab=await page.evaluate(()=>$('#undo70').classList.contains('head70')?'(en-tête de fiche)':$('#fUndo70').textContent);
  check(/Annuler|en-tête/.test(lab),'la pastille dit ce qu’elle annule',lab);
  await page.evaluate(()=>closeDrawer());await w(500);
  const lab2=await page.evaluate(()=>({on:$('#undo70').classList.contains('on'),t:$('#fUndo70').textContent}));
  check(lab2.on&&/Annuler :/.test(lab2.t),'fiche fermée : pastille « ↶ Annuler : … »',JSON.stringify(lab2));
  if(OUT)await page.screenshot({path:OUT+'_'+name.replace(' ','')+'_pastille.png'});
  await w(2200);
  check(!(await fab()),'puis elle disparaît d’elle-même');
  await page.evaluate(()=>{J70.J.FLASH_MS=8000;});await w(300);
  // aide ouverte : jamais
  await page.evaluate(async()=>{J70.flash();if(typeof openHelp51==='function')openHelp51();else $('#hHelp41')&&$('#hHelp41').click();});await w(600);
  const onHelp=await page.evaluate(()=>{const h=$('#help51');return {help:!!h&&h.classList.contains('on'),fab:$('#undo70').classList.contains('on')};});
  if(onHelp.help)check(!onHelp.fab,'aide ouverte : pas de flèche flottante',JSON.stringify(onHelp));
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon.');process.exit(failures()?1:0);
})();
