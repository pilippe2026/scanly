// V4.13 : onglet « Prêts et emprunts » = livres prêtés + emprunts en médiathèque ; actions, pastille, aide, largeur des onglets.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const M={isMobile:true,hasTouch:true,deviceScaleFactor:2};
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:M}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');});
  await T.open(APP,800);
  const btn=name==='PC'?'#viewSeg [data-n355="loan"]':'#tabs29 [data-tab="loan"]',dot=name==='PC'?'#viewSeg .dot355':'#tabs29 .dot29';
  check(await page.evaluate(()=>+VERSION>=4.13),'version ≥ 4.13');
  check((name==='PC'?/^Prêts et emprunts/:/^Prêts$/).test(await page.textContent(btn+(name==='PC'?'':' span'))),'nom de l’onglet');
  await page.click(btn);await w(400);
  check(await page.evaluate(()=>/médiathèque.*Prêté à/.test($('#loans413 .vide425 p').textContent)&&!!$('#libNew413')),'vide : emprunt et prêt expliqués, « Nouvel emprunt » (V4.25 : écran vide unique)');
  await page.evaluate(async()=>{closeModal();const c=await newCase('Salon',2);curCase=c.id;const D=n=>addDays(today(),n),L=[
   newBook({title:'Prêté en retard',caseId:c.id,row:1,position:1,loanTo:'Paul',loanDate:D(-40),loanDue:D(-3),status:'Prêté',prevStatus:'Lu'}),
   newBook({title:'Prêté à temps, avec un titre vraiment très long pour vérifier la mise en page',caseId:c.id,row:1,position:2,loanTo:'Léa',loanDate:D(-1),loanDue:D(20),status:'Prêté'}),
   newBook({title:'Emprunt en retard',lib338:{n:'Médiathèque Hugo',d:D(-30),due:D(-2)}}),newBook({title:'Emprunt à temps',lib338:{n:'Médiathèque Hugo',d:D(-2),due:D(10)}}),
   newBook({title:'Emprunt déjà rendu',lib338:{n:'X',d:D(-60),due:D(-40),ret:D(-41)}}),newBook({title:'Normal',caseId:c.id,row:1,position:3})];
   books.push(...L);await DB.putMany('books',L);renderAll();});
  check(await page.textContent(dot)==='2'&&await page.evaluate(s=>!$(s).hidden,dot),'pastille : 1 prêt + 1 emprunt en retard');
  await page.click(btn);await w(500);
  const S=()=>page.evaluate(()=>({p:$$('#pret413 .loan29 b').map(e=>e.textContent.slice(0,15)),e:$$('#emp413 .loan29 b').map(e=>e.textContent),late:$$('#loans413 .late').length,over:$('#loans413').scrollWidth-$('#loans413').clientWidth}));
  let s=await S();check(s.p.join('|')==='Prêté en retard|Prêté à temps, '&&s.e.join()==='Emprunt en retard,Emprunt à temps'&&s.late===2,'deux parties, retards en tête, rendu absent',JSON.stringify(s));
  check(s.over<=0,'rien ne dépasse en largeur',s.over);
  if(OUT)await page.screenshot({path:`${OUT}_${name}.png`});
  await page.click('#emp413 .late [data-libext338]');await w(600);
  check(await page.evaluate(()=>books.find(b=>b.title==='Emprunt en retard').lib338.due===addDays(today(),21))&&(await S()).late===1,'＋3 semaines : prolongé, fenêtre à jour');
  await page.click('#emp413 [data-libret338]');await w(600);s=await S();
  check(s.e.join()==='Emprunt en retard'&&await page.evaluate(()=>books.find(b=>b.title==='Emprunt à temps').lib338.ret===today()),'emprunt rendu');
  await page.click('#pret413 .late [data-l29ret]');await w(600);
  check(await page.evaluate(()=>{const b=books.find(b=>b.title==='Prêté en retard');return !isLoaned(b)&&b.status==='Lu';})&&(await S()).p.length===1,'prêt rendu : statut de lecture retrouvé');
  check(await page.evaluate(s=>$(s).hidden,dot),'plus de retard : pastille éteinte');
  await page.click('#pret413 [data-l29rem]');await w(400);check(/Léa/.test(await page.inputValue('#lrTxt')),'« Relancer » prépare le message');
  await page.evaluate(()=>{closeModal();openLoans29();});await w(300);
  await page.click('#emp413 [data-l29open]');await w(800);check(await page.evaluate(()=>$('#drawer').classList.contains('on')&&NAV.cur===books.find(b=>b.title==='Emprunt en retard').id&&!$('#modal').classList.contains('on')),'toucher un livre ouvre sa fiche');
  await page.evaluate(()=>{closeDrawer();openLoans29();});await w(400);
  await page.click('#libNew413');await w(800);check(await page.evaluate(()=>!!$('#eLib338')&&$('#eLib338').checked),'« Nouvel emprunt » : fiche prête');
  await page.evaluate(()=>{closeDrawer();openReads325();});await w(500);
  check(await page.evaluate(()=>!!$('#rvPal338')&&!/Emprunts en médiathèque/.test($('#v-reads').textContent)),'« Mes lectures » : pile à lire, plus d’emprunts en double');
  check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k413&&p.steps.length===2)),'aide à jour');
  if(name==='iPhone')for(const [W,sz] of [[390,''],[375,''],[320,''],[390,'xl'],[320,'xl']]){await page.setViewportSize({width:W,height:700});await page.evaluate(z=>{document.documentElement.style.fontSize=z?'130%':'';},sz);await w(250);
   const r=await page.evaluate(()=>{const n=$('#tabs29').getBoundingClientRect(),B=$$('#tabs29 button span').map(e=>e.getBoundingClientRect());return {d:Math.round(B.at(-1).right-n.right),g:Math.round(B[0].left),c:B.slice(1).map((b,i)=>Math.round(b.left-B[i].right)),h:Math.max(...B.map(b=>b.height))};});
   check(r.d<=0&&r.g>=0&&Math.min(...r.c)>=2,`onglets lisibles, ${W} px ${sz}`,JSON.stringify(r));if(OUT)await page.screenshot({path:`${OUT}_tabs_${W}${sz}.png`,clip:{x:0,y:620,width:W,height:80}});}
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
