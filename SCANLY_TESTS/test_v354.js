// V3.54 : premier lancement en un seul fil — après « Qui utilise cet appareil ? », pas de visite par-dessus l'accueil
// ni de pastille « ↶ Annuler : 18 ans ou plus » ; lien « ▶ Visite guidée (1 min) » ; visite courte ≤ 40 mots par étape ;
// la visite est proposée une fois le premier livre enregistré et sa fiche refermée ; aide et visite complète à jour.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const mots=s=>(s||'').replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length;
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start({...opt,tuto:true,age:true});const {page}=T;const w=ms=>page.waitForTimeout(ms);
  T.st.mock={'www.googleapis.com':r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({items:[{volumeInfo:{title:'Le Petit Prince',authors:['Antoine de Saint-Exupéry'],industryIdentifiers:[{type:'ISBN_13',identifier:'9782070612758'}]}}]})})};
  await T.open(APP,1200);
  check(await page.evaluate(()=>VERSION>='3.54'),'version ≥ 3.54');
  await page.click('[data-wk342=me]');await w(300);await page.click('[data-wa342=adult]');await w(4200);
  const A=await page.evaluate(()=>{const r=e=>e&&e.getClientRects().length;return {tuto:!!document.querySelector('#tuto41.on'),undo:!!document.querySelector('#undo70.on'),
    n:J70.J.undo.filter(g=>g.ops.size).length,bar:r(document.querySelector('#welcome [data-act=bar]')),link:r(document.querySelector('#wtour354'))};});
  check(!A.tuto&&A.bar,'après l’assistant : pas de visite par-dessus l’accueil, « Scanner un code-barres » visible',JSON.stringify(A));
  check(!A.undo&&A.n===0,'le choix de l’âge ne crée pas d’étape « ↶ Annuler »',JSON.stringify(A));
  check(A.link,'accueil : lien « ▶ Visite guidée (1 min) »');
  // lien → visite courte ; bouton « Visite complète » vraiment caché ; pastille ↶ cachée pendant la visite
  await page.click('#wtour354');await w(900);
  const B=await page.evaluate(()=>({on:!!document.querySelector('#tuto41.on'),i:TUTO41.i,f:getComputedStyle($('#t41F')).display,t354:document.documentElement.classList.contains('t354')}));
  check(B.on&&B.i===1&&B.f==='none'&&B.t354,'le lien lance la visite courte (étape 1), pas de bouton vide, pastille ↶ effacée',JSON.stringify(B));
  await page.evaluate(()=>endTuto41(false));await w(300);
  check(await page.evaluate(()=>!document.documentElement.classList.contains('t354')),'fin de visite : la pastille ↶ peut revenir');
  // visite courte : 40 mots au plus par étape, pour chaque profil
  const C=await page.evaluate(()=>{const o={};for(const m of ['full','simple','kid']){MODE337.set(m);o[m]=tourSteps41(true).map(s=>({t:s.t,x:s.x}));}MODE337.set('full');return o;});
  for(const m in C){const L=C[m].map(s=>mots(s.x));check(Math.max(...L)<=40,`visite courte « ${m} » : 40 mots au plus par étape`,L.join(' '));}
  // premier livre : la fiche reste seule à l'écran, la visite vient après
  await page.evaluate(()=>{try{localStorage.removeItem('scanly_tuto41');}catch(e){}proposeTuto41();});await w(200);
  check(await page.evaluate(()=>!document.querySelector('#tuto41.on')&&PREM354.timer>0),'proposeTuto41 attend tant que l’accueil est à l’écran');
  await page.click('#welcome [data-act=bar]');await w(400);await page.fill('#bcIn','9782070612758');await page.click('#bcOk');await w(2500);
  check(await page.evaluate(()=>$('#drawer').classList.contains('on')&&!document.querySelector('#tuto41.on')),'fiche du premier livre ouverte, sans visite par-dessus');
  await page.click('#bSave');await w(900);await page.evaluate(()=>closeDrawer());await w(3800);
  const D=await page.evaluate(()=>({on:!!document.querySelector('#tuto41.on'),i:TUTO41.i,n:books.length}));
  check(D.on&&D.i===0&&D.n===1,'fiche refermée : la visite est proposée',JSON.stringify(D));
  await page.evaluate(()=>endTuto41(false));
  // aide et visite complète
  const H=await page.evaluate(()=>({tp:themes51().flatMap(t=>t.topics).some(p=>p.k354&&p.v.includes('3.54')),vis:steps41().some(s=>s.s354)}));
  check(H.tp&&H.vis,'aide : sujet « Premier lancement » (3.54), visite complète mise à jour',JSON.stringify(H));
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | ').slice(0,300));
  await T.close();}
 process.exit(failures()?1:0);})();
