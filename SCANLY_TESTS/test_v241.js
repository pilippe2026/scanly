// V2.41 : didacticiel intégré (proposé à l'ouverture, case « Ne plus proposer », bouton « ? », zooms sur les détails).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const seed=async page=>{await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cam','left');const c=await newCase('Salon',3);const L=[];for(let r=1;r<=3;r++)for(let p=1;p<=8;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);localStorage.removeItem('scanly_tuto41');});};
const reload=async page=>{await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(3200);};
const shown=page=>page.evaluate(()=>!!document.querySelector('#tuto41.on'));
(async()=>{for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPhone SE',{width:320,height:568},true],['iPhone paysage',{width:844,height:390},true],['iPad',{width:820,height:1180},true],['Mac',{width:1440,height:900},false],['PC',{width:1280,height:800},false]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{},tuto:true});const {page}=T;await T.open(APP,300);await seed(page);await reload(page);
 // 1re ouverture : proposition
 const p=await page.evaluate(()=>({on:!!$('#tuto41.on'),txt:$('#tuto41 .t41-card').innerText,box:!!$('#t41Off'),help:(()=>{const b=$('#hHelp41'),r=b&&b.getBoundingClientRect();return b&&r.width>20&&r.left>=0&&r.right<=innerWidth&&r.top>=0;})()}));
 check(p.on&&/Bienvenue dans SCANEBOOK/.test(p.txt)&&/Commencer la visite/.test(p.txt)&&p.box,'guide proposé à l\'ouverture, avec la case « Ne plus proposer »',p.txt.slice(0,80));
 check(p.help,'bouton « ? » visible dans l\'en-tête');
 await page.click('#t41A');check(!await shown(page),'« Plus tard » ferme le guide');
 await reload(page);check(await shown(page),'reproposé à l\'ouverture suivante (ni terminé ni décoché)');
 // visite complète par le bouton « ? »
 await page.click('#t41A');const v0=await page.evaluate(()=>JSON.stringify({z:VIEW.z,px:VIEW.px,py:VIEW.py,cam:CAM.view,ls:localStorage.getItem('scanly_cam')}));
 await page.click('#hHelp41');await page.click('#help51 .h51-tour');await page.waitForTimeout(700);
 const N=await page.evaluate(()=>TUTO41.steps.length);const bad=[];let zoomed=0,roomZoom=false,gripSeen=false;
 for(let i=1;i<N;i++){const s=await page.evaluate(()=>{const o=$('#tuto41'),h=o.querySelector('.t41-hole').getBoundingClientRect(),c=o.querySelector('.t41-card').getBoundingClientRect(),st=TUTO41.steps[TUTO41.i];
   const el=st.sel?vis41(st.sel):null,r=el&&el.getBoundingClientRect();const inter=r&&h.width>0?Math.max(0,Math.min(h.right,r.right)-Math.max(h.left,r.left))*Math.max(0,Math.min(h.bottom,r.bottom)-Math.max(h.top,r.top)):0;
   return {t:st.t,center:o.classList.contains('t41-center'),card:c.left>=0&&c.right<=innerWidth+1&&c.top>=0&&c.bottom<=innerHeight+1,hit:!el||inter>0,ok:!el||(inter/(r.width*r.height))>.5,scaled:!!TUTO41.scaled,z:VIEW.z,grip:st.grip&&el?JSON.stringify(el.getBoundingClientRect()):null};});
   if(!s.card||!s.hit)bad.push(s.t+(s.card?'':' (carte hors écran)')+(s.hit?'':' (halo à côté)'));if(s.scaled)zoomed++;if(s.t==='La pièce 3D'&&s.z>1.5)roomZoom=true;if(s.grip){const g=JSON.parse(s.grip);gripSeen=g.left>=0&&g.right<=vp.width&&g.width>=24;}
   await page.click('#t41B');await page.waitForTimeout(650);}
 check(N>=10&&bad.length===0,`${N-1} étapes : halo sur l'élément présenté, fiche toujours à l'écran`,JSON.stringify(bad));
 check(roomZoom&&zoomed>=2,'zooms sur les détails (pièce 3D zoomée, boutons grossis)',`pièce:${roomZoom} boutons:${zoomed}`);
 check(gripSeen,'étape « numéros d\'étagère » : le rond est entier et bien visible');
 const end=await page.evaluate(()=>({on:!!$('#tuto41.on'),pref:localStorage.getItem('scanly_tuto41'),v:JSON.stringify({z:VIEW.z,px:VIEW.px,py:VIEW.py,cam:CAM.view,ls:localStorage.getItem('scanly_cam')}),tr:[...document.querySelectorAll('.t41-zoom')].length}));
 check(!end.on&&end.pref==='done','« Terminer » : guide fermé et marqué comme vu',JSON.stringify(end.pref));
 check(end.v===v0&&end.tr===0,'vue, angle et boutons remis exactement comme avant',end.v+' / '+v0);
 await reload(page);check(!await shown(page),'terminé : plus proposé à l\'ouverture');
 // case « Ne plus proposer » depuis la proposition
 await page.evaluate(()=>localStorage.removeItem('scanly_tuto41'));await reload(page);await page.check('#t41Off');await page.click('#t41A');
 await reload(page);check(!await shown(page)&&await page.evaluate(()=>localStorage.getItem('scanly_tuto41'))==='off','case cochée : plus jamais proposé');
 await page.click('#hHelp41');await page.click('#help51 .h51-tour');await page.waitForTimeout(500);check(await shown(page),'le bouton « ? » relance toujours le guide');
 await page.keyboard.press('Escape');check(!await shown(page),'Échap ferme le guide');
 if(nom==='PC'){await page.evaluate(()=>localStorage.setItem('scanly_language','ko'));await reload(page);await page.click('#hHelp41');await page.click('#help51 .h51-tour');await page.waitForTimeout(600);
  const k=await page.evaluate(()=>$('#tuto41 .t41-card').innerText+' | '+$('#hHelp41').title);
  check(/3D 방/.test(k)&&/다음/.test(k)&&/다시 표시하지 않기/.test(k)&&!/pièce|Suivant|Précédent|proposer/.test(k),'guide traduit (coréen)',k.replace(/\n/g,' ~ '));
  await page.keyboard.press('Escape');await page.evaluate(()=>localStorage.setItem('scanly_language','fr'));}
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();}
 // bibliothèque vide (première installation) : le guide fonctionne aussi
 const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true},tuto:true});const {page}=T;await T.open(APP,3400);
 check(!await shown(page),'nouvelle installation : pas de guide par-dessus l’accueil (V3.54)');await page.click('#wtour354');await page.waitForTimeout(600);
 const n=await page.evaluate(()=>TUTO41.steps.length);for(let i=1;i<n;i++){await page.click('#t41B');await page.waitForTimeout(450);}
 check(!await shown(page)&&T.errors.length===0,'nouvelle installation : visite complète sans erreur',T.errors.join(' | '));await T.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
