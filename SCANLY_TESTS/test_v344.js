// V3.44 : démarrage sans clé — accueil « Scanner un code-barres » en tête (premier meuble créé, fiche ouverte),
// plus de rappel de clé dans l'accueil, clé IA demandée seulement à la photo d'étagère (askKey344, la photo reprend),
// mineurs dirigés vers les codes-barres, visite guidée courte par profil + « Visite complète », aide « ? ».
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  T.st.mock={'www.googleapis.com':r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({items:[{volumeInfo:{title:'Le Petit Prince',authors:['Antoine de Saint-Exupéry'],industryIdentifiers:[{type:'ISBN_13',identifier:'9782070612758'}]}}]})})};
  await T.open(APP,800);await w(500);
  check(await page.evaluate(()=>VERSION>='3.44'),'version ≥ 3.44');
  // 1. Accueil : code-barres en tête, plus de rappel de clé
  const W=await page.evaluate(()=>{const c=[...document.querySelectorAll('#welcome .wcard')].filter(e=>e.getClientRects().length);return {first:c[0]&&c[0].dataset.act,n:c.length,key:!!document.querySelector('#wkey326:not([hidden])'),txt:$('#welcome p').textContent};});
  check(W.first==='bar','accueil : « Scanner un code-barres » en premier',`${W.first} / ${W.n} cartes`);
  check(!W.key&&/code-barres/.test(W.txt),'accueil : plus de rappel de clé, le texte parle du code-barres');
  await page.click('#welcome [data-act=bar]');await w(400);
  check(await page.evaluate(()=>!!$('#bcIn')),'le lecteur de code-barres s’ouvre');
  await page.fill('#bcIn','9782070612758');await page.click('#bcOk');await w(1800);
  const F=await page.evaluate(()=>({cases:cases.map(c=>c.name),drawer:$('#drawer').classList.contains('on'),isbn:(NAV.cur&&books.find(b=>b.id===NAV.cur)||{}).isbn||(document.querySelector('#dBody')||{}).textContent}));
  check(F.cases.length===1&&F.drawer,'premier livre : un meuble « Ma bibliothèque » est créé et la fiche s’ouvre',JSON.stringify(F.cases));
  await page.evaluate(()=>{try{closeDrawer();}catch(e){}});await w(300);
  // 2. Ajouter sans clé : codes-barres en tête, la photo demande la clé
  const A=await page.evaluate(async()=>{openAdd29();await new Promise(r=>setTimeout(r,200));const ids=[...document.querySelectorAll('#mbox .sheet29-b')].map(b=>b.id);const cam=$('#ad29Cam').textContent;closeModal();return {ids,cam};});
  check(A.ids[0]==='ad29Rf'&&/clé IA/.test(A.cam),'« Ajouter » sans clé : codes-barres en premier, photo marquée « clé IA demandée »',A.ids.join());
  await page.evaluate(()=>openScan(null,'imp'));await w(400);
  check(await page.evaluate(()=>!!$('#k344')&&!$('#sCase')),'photo d’étagère sans clé : fenêtre « clé IA » (pas les Paramètres)');
  await page.fill('#k344','pas une clé');await w(100);
  check(await page.evaluate(()=>$('#k344ok').disabled&&/AIza/.test($('#k344m').textContent)),'clé mal formée : bouton désactivé, explication');
  await page.fill('#k344','AIzaSyA0123456789abcdefghijklmnopqr');await w(100);await page.click('#k344ok');await w(700);
  check(await page.evaluate(()=>!!cfg.key&&localStorage.getItem('scanly_key').startsWith('AIza')&&!!$('#sCase')),'clé collée : enregistrée, la photo d’étagère reprend');
  await page.evaluate(()=>{closeModal();localStorage.removeItem('scanly_key');localStorage.setItem('scanly_age340','teen');});await w(200);
  await page.evaluate(()=>openScan());await w(400);
  check(await page.evaluate(()=>!$('#k344')&&!!$('#rfIn')),'mineur : pas de clé proposée, scan de codes-barres à la place');
  await page.evaluate(()=>{closeModal();localStorage.setItem('scanly_age340','adult');});
  // 3. Visite courte par profil
  const V=await page.evaluate(()=>{const full=steps41().length;const f=tourSteps41(true).length,cf=TUTO41.court;MODE337.set('simple');const s=tourSteps41(true).length;MODE337.set('kid');const k=tourSteps41(true);MODE337.set('full');
    return {full,f,cf,s,k:k.length,kx:k.map(x=>x.x).join(' ')};});
  check(V.full>V.f&&V.f<=8&&V.s<V.f&&V.k<V.s,'visite courte : Complet > Simple > Enfant, toutes plus courtes que la complète',`${V.full} / ${V.f} / ${V.s} / ${V.k}`);
  check(/\bTouche\b|\bton livre\b/.test(V.kx),'visite enfant au tutoiement');
  await page.evaluate(()=>startTuto41('court'));await w(700);
  for(let i=0;i<12;i++){if(await page.evaluate(()=>!$('#t41F').hidden))break;await page.click('#t41B');await w(450);}
  const L=await page.evaluate(()=>({f:!$('#t41F').hidden&&$('#t41F').textContent,n:$('.t41-n').textContent}));
  check(/\+\d/.test(L.f||''),'dernière étape de la visite courte : « Visite complète (+N) »',L.f);
  await page.click('#t41F');await w(700);
  const L2=await page.evaluate(()=>({n:$('.t41-n').textContent,len:TUTO41.steps.length,full:steps41().length}));
  check(L2.len===L2.full,'« Visite complète » : toutes les étapes, reprise aux étapes pas encore vues',`${L2.n}`);
  await page.evaluate(()=>endTuto41(false));
  // 4. Aide
  const H=await page.evaluate(async()=>{openHelp51();await new Promise(r=>setTimeout(r,300));const o={court:!!$('#help51 .h51-court'),tour:!!$('#help51 .h51-tour'),
    tp:themes51().flatMap(t=>t.topics).some(p=>p.k344&&p.v.includes('3.44')),vis:steps41().some(s=>s.s344)};closeHelp51();return o;});
  check(H.court&&H.tour&&H.tp&&H.vis,'aide : « Visite courte » + « Visite guidée complète », sujet « Démarrer sans clé IA », visite complète mise à jour',JSON.stringify(H));
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | ').slice(0,300));
  await T.close();}
 process.exit(failures()?1:0);})();
