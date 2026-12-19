// V3.43 « Scan en série » : le scanner de codes-barres reste ouvert et enchaîne les livres (bip, vignettes empilées,
// compteur, « Terminer » toujours visible). Depuis « Ajouter un livre › Webcam » : un seul livre = sa fiche, plusieurs = rangement.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);
  check(await page.evaluate(()=>VERSION>='3.43'),'version ≥ 3.43');
  await page.evaluate(async png=>{const c=await newCase('Salon',3);curCase=c.id;renderAll();
   window.isbnLookup=async c=>{await new Promise(r=>setTimeout(r,60));return {found:true,title:'Titre '+c.slice(-4),author:'Auteur',cover:c.endsWith('2758')?png:''};};},PNG);
  const vis=sel=>page.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;},sel);
  const add=async c=>{await page.fill('#rfIn',c);await page.press('#rfIn','Enter');await w(120);};
  // 1. Fenêtre vide
  await page.evaluate(()=>openRafale27());await w(500);
  const a=await page.evaluate(()=>({h:$('#mbox .dhead h3').textContent,btn:$('#rfSave').textContent,dis:$('#rfSave').disabled,pile:$('#pile343').hidden,n:$('#n343').hidden}));
  check(a.h==='Scanner en série'&&a.btn==='Terminer'&&a.dis&&a.pile&&a.n,'fenêtre « Scanner en série », « Terminer » grisé, pile vide cachée',JSON.stringify(a));
  // 2. Trois livres à la suite + un doublon
  for(const c of ['9782070612758','9782266155489','9782010210228'])await add(c);
  await add('9782070612758');
  const b=await page.evaluate(()=>({cards:$$('#pile343 .c343').length,img:$$('#pile343 .c343 img').length,badge:$('#pile343 .b343')?.textContent,n:$('#n343').textContent,nh:$('#n343').hidden,
   dup:$('#cam343').classList.contains('dup343'),msg:$('#rfMsg').textContent,items:$$('.rf27-item').length}));
  check(b.cards===3&&b.badge==='3'&&b.n==='3'&&!b.nh,'3 vignettes empilées sur la vidéo, compteur 3',JSON.stringify(b));
  check(b.items===3&&b.dup&&/Déjà dans la pile/.test(b.msg),'le même code relu n’est pas ajouté deux fois (éclair orange)',JSON.stringify(b));
  await page.waitForFunction(()=>!document.querySelector('.rf27-item.wait'),null,{timeout:5000}).catch(()=>{});await w(100);
  const c=await page.evaluate(()=>({img:$$('#pile343 .c343 img').length,btn:$('#rfSave').textContent}));
  check(c.img===1&&/^Terminer : ranger 3 livres$/.test(c.btn),'couverture trouvée dans la pile, bouton « Terminer : ranger 3 livres »',JSON.stringify(c));
  // 3. « Terminer » toujours visible (bas de la fenêtre), même liste longue
  for(const x of ['9782743642105','9782070360024','9782253004226','9782290349229'])await add(x);
  await w(400);
  await page.evaluate(()=>{const m=$('#mbox .mbody');if(m)m.scrollTop=0;});await w(150);
  const d=await page.evaluate(()=>{const r=$('#rfSave').getBoundingClientRect(),H=innerHeight;return {top:Math.round(r.top),bottom:Math.round(r.bottom),H,h:Math.round(r.height)};});
  check(d.bottom<=d.H&&d.top>=0&&d.h>=44,'« Terminer » visible sans faire défiler, 44 px au moins',JSON.stringify(d));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_serie.png'});
  await page.click('#rfSave');await w(600);
  const e=await page.evaluate(()=>({n:books.filter(b=>b.title&&/^Titre /.test(b.title)).length,modal:$('#modal').classList.contains('on')}));
  check(e.n===7&&!e.modal,'« Terminer » range les 7 livres et ferme le scanner',JSON.stringify(e));
  // 4. Depuis « Ajouter un livre › Webcam » : un seul livre = sa fiche
  await page.evaluate(()=>addManual());await w(400);
  await page.click('#aCam');await w(500);
  const f=await page.evaluate(()=>({solo:!!$('#mbox .rf343.solo343'),few:!!$('#mbox .rf343.few343'),h:$('#mbox .dhead h3')?.textContent}));
  check(f.solo&&f.few&&f.h==='Scanner en série','« Webcam » ouvre le scanner en série (sans choix de rangement au début)',JSON.stringify(f));
  check(!(await vis('.rf27-end')),'choix du meuble caché avec 0 ou 1 livre');
  await add('9782070584628');await w(200);
  check(/^Terminer : ouvrir la fiche$/.test(await page.textContent('#rfSave')),'un livre : « Terminer : ouvrir la fiche »');
  await page.click('#rfSave');
  await page.waitForFunction(()=>$('#drawer').classList.contains('on')&&$('#dBody #eIsbn'),null,{timeout:6000}).catch(()=>{});
  const g=await page.evaluate(()=>({open:$('#drawer').classList.contains('on'),isbn:($('#dBody #eIsbn')||{}).value,modal:$('#modal').classList.contains('on')}));
  check(g.open&&g.isbn==='9782070584628'&&!g.modal,'la fiche du livre s’ouvre, comme avant',JSON.stringify(g));
  await page.evaluate(()=>{bookDirty=false;closeDrawer();});await w(400);
  // 5. Depuis « Webcam », deux livres = rangement groupé
  await page.evaluate(()=>addManual());await w(400);await page.click('#aCam');await w(400);
  await add('9782070408504');await add('9782070368228');await w(300);
  check(await vis('.rf27-end')&&/^Terminer : ranger 2 livres/.test(await page.textContent('#rfSave')),'deux livres : le choix du rangement apparaît');
  await page.evaluate(()=>{modalLeaveGuard=null;closeModal();});await w(200);
  // 6. Bouton « Ajouter » et aide
  const h=await page.evaluate(()=>{const tp=themes51().flatMap(t=>t.topics||[]).find(p=>p.t==='Scanner des codes-barres');return tp&&{v:tp.v,n:tp.steps.length,s:tp.s,x:tp.steps.map(s=>s.x).join(' ')};});
  check(h&&h.n===3&&h.v.includes('3.43')&&/Terminer/.test(h.x)&&/pile/.test(h.x),'aide « Scanner des codes-barres » réécrite (3 étapes, v 3.43)',JSON.stringify(h&&{v:h.v,n:h.n,s:h.s}));
  if(name==='iPhone'){await page.evaluate(()=>openAdd29());await w(300);
   check(/Scanner des codes-barres/.test(await page.textContent('#ad29Rf'))&&/bip, pile, Terminer/.test(await page.textContent('#ad29Rf')),'« ＋ Ajouter » : « Scanner des codes-barres · En série »');
   await page.evaluate(()=>closeModal());}
  // 7. Traductions (en, es, ko, de)
  const tr=await page.evaluate(()=>{const X=window.SCANLY_I18N_EXTRA;if(!X)return null;return ['Scanner en série','Terminer : ouvrir la fiche','Terminer : ranger {0} livre{1}','Déjà dans la pile.','présentez le suivant','En série : bip, pile, Terminer'].filter(k=>!(X[k]&&X[k].length===4));});
  check(tr===null||!tr.length,'nouveaux textes traduits en 4 langues',JSON.stringify(tr));
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);
})();
