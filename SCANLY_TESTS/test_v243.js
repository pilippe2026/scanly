// V2.43 : ouverture de l'assistant IA allégée (pièce 3D en pause, pas de clavier automatique sur tactile).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const seed=async page=>{await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);const L=[];for(let r=1;r<=3;r++)for(let p=1;p<=8;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});};
const reload=async page=>{await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1500);};
(async()=>{for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true,true],['iPhone SE',{width:320,height:568},true,true],['iPhone paysage',{width:844,height:390},true,true],['iPad',{width:820,height:1180},true,true],['iPad paysage',{width:1180,height:820},true,false],['Mac',{width:1440,height:900},false,false],['PC',{width:1280,height:800},false,false]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(APP,300);await seed(page);await reload(page);
 const before=await page.evaluate(()=>({z:VIEW.z,n:document.querySelectorAll('#unit .book').length}));
 if(touch)await page.tap('#hAI');else await page.click('#hAI');await page.waitForTimeout(500);
 const o=await page.evaluate(()=>({open:$('#drawer').classList.contains('on'),pause:document.body.classList.contains('ai43'),stage:getComputedStyle($('#stage')).display,focus:document.activeElement===$('#aiQ'),full:$('#drawer').offsetWidth>=innerWidth-2}));const full=o.full; /* iPhone couché : l'assistant est à côté de la pièce, comme sur iPad couché */
 check(o.full===(vp.width<=820),'assistant plein écran sur écran étroit seulement',JSON.stringify(o));check(o.open,'le bouton IA ouvre l\'assistant',JSON.stringify(o));
 check(full?(o.pause&&o.stage==='none'):(!o.pause&&o.stage!=='none'),full?'pièce 3D en pause pendant l\'assistant plein écran':'pièce 3D conservée à côté de l\'assistant',JSON.stringify(o));
 check(touch?!o.focus:o.focus,touch?'pas de clavier automatique sur écran tactile':'champ prêt à écrire au clavier',JSON.stringify(o));
 // poser une question pendant la pause
 const a=await page.evaluate(async()=>{const id=books[3].id;gemini=async()=>'Le voici.\nSCANLY_IDS: '+id;$('#aiQ').value='Où est le livre ?';$('#aiSend').click();await new Promise(r=>setTimeout(r,300));return {ok:/Le voici/.test($('#chat').innerText),btn:!!$('#chat [data-hl]')};});
 check(a.ok&&a.btn,'l\'assistant répond pendant la pause',JSON.stringify(a));
 await page.click('#chat [data-hl]');await page.waitForTimeout(900);
 const h=await page.evaluate(()=>({open:$('#drawer').classList.contains('on'),pause:document.body.classList.contains('ai43'),stage:getComputedStyle($('#stage')).display,hl:document.querySelectorAll('#unit .book').length,t:$('#stage').style.transform}));
 check(!h.open&&!h.pause&&h.stage!=='none'&&h.hl>0&&!/NaN/.test(h.t),'« Voir dans la pièce » : la pièce revient et montre le livre',JSON.stringify(h));
 // rouvrir puis fermer avec ×
 if(touch)await page.tap('#hAI');else await page.click('#hAI');await page.waitForTimeout(400);
 await page.click('#dClose');await page.waitForTimeout(400);
 const c=await page.evaluate(()=>({open:$('#drawer').classList.contains('on'),pause:document.body.classList.contains('ai43'),stage:getComputedStyle($('#stage')).display,n:document.querySelectorAll('#unit .book').length,t:$('#stage').style.transform}));
 check(!c.open&&!c.pause&&c.stage!=='none'&&c.n===before.n&&!/NaN/.test(c.t),'fermeture : la pièce revient intacte',JSON.stringify(c));
 // pause : un redimensionnement (clavier iPhone) ne recalcule pas la pièce
 if(full){if(touch)await page.tap('#hAI');else await page.click('#hAI');await page.waitForTimeout(300);await page.setViewportSize({width:vp.width,height:Math.round(vp.height*.6)});await page.waitForTimeout(300);
  const k=await page.evaluate(()=>document.body.classList.contains('ai43'));await page.setViewportSize(vp);await page.waitForTimeout(300);
  await page.click('#scrim').catch(()=>page.evaluate(()=>closeDrawer()));await page.evaluate(()=>closeDrawer());await page.waitForTimeout(400);
  const r=await page.evaluate(()=>({pause:document.body.classList.contains('ai43'),t:$('#stage').style.transform}));
  check(k&&!r.pause&&!/NaN/.test(r.t),'clavier ouvert pendant l\'assistant : pièce correcte au retour',JSON.stringify(r));}
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
