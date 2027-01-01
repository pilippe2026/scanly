// V3.53 : onglet « Plus » (iPhone) allégé — Assistant IA, Synchroniser et Aide n'y sont plus répétés,
// ils restent visibles en icônes en haut de l'écran.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,vp] of [['iPhone',{width:393,height:852}],['iPhone SE',{width:320,height:568}]]){
  console.log('— '+name);const T=await start({viewport:vp,ctxOpts:{isMobile:true,hasTouch:true}});const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);await w(500);
  check(await page.evaluate(()=>VERSION>='3.53'),'version ≥ 3.53');
  // synchro configurée : l'icône ☁ est en haut
  await page.evaluate(()=>{const s=$('#hSync');s.style.display='';s.innerHTML='<span data-i="cloud">'+I('cloud')+'</span>';});
  await page.tap('#tabs29 [data-tab="more"]');await w(400);
  const M=await page.evaluate(()=>[...document.querySelectorAll('#mbox .more325 .sheet29-b')].map(b=>b.id).join());
  check(M==='mo341Sug,mo325Wish,mo325Dash,mo325Rev,mo484Fam,mo325Save,mo325Set','« Plus » sans IA, synchro ni aide',M);
  check(await page.evaluate(()=>!/Assistant IA|Synchroniser|Aide et visite/.test($('#mbox').innerText)),'aucun libellé en double');
  if(OUT)await page.screenshot({path:OUT+'_'+name.replace(/ /g,'')+'_plus.png'});
  await page.evaluate(()=>closeModal());await w(200);
  // les trois icônes restent accessibles en haut, dans l'écran
  const H=await page.evaluate(()=>['#hAI','#hHelp41','#hSync'].map(s=>{const e=document.querySelector(s);if(!e||!e.offsetParent)return s+':caché';const r=e.getBoundingClientRect();return r.right<=innerWidth+1&&r.top<120?'ok':s+':hors écran';}).join());
  check(H==='ok,ok,ok','IA ✦, aide ? et synchro ☁ visibles en haut',H);
  await page.tap('#hHelp41');await w(500);
  check(await page.evaluate(()=>!!document.querySelector('#help51.on')),'le ? du haut ouvre l’aide');
  await page.evaluate(()=>{$('#help51')?.classList.remove('on');});
  check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.knav329&&(p.v||[]).includes('3.53')&&p.steps.some(s=>/restent en haut/.test(s.x)))),'aide mise à jour (3.53)');
  check(T.errors.length===0,'aucune erreur JS',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`ÉCHECS : ${failures()}`:'TOUT VERT');process.exit(failures()?1:0);
})();
