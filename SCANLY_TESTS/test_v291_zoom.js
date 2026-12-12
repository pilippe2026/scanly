// V2.91 : zoom dans le livre 3D (pincer, molette, + / −) ; message « Aucun ouvrage sur ce meuble » effacé après 3 s.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
let run=async function(name,opt){
 console.log('— '+name);const touch=!!opt.ctxOpts?.hasTouch;
 const T=await start(opt);const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',2);const c2=await newCase('Vide',2);
  const cv2=document.createElement('canvas');cv2.width=300;cv2.height=450;const g=cv2.getContext('2d');g.fillStyle='#246';g.fillRect(0,0,300,450);g.fillStyle='#fff';g.font='40px sans-serif';g.fillText('COUV',60,200);
  await DB.putMany('books',[newBook({title:'Un',author:'A',caseId:c.id,row:1,position:1,cover:cv2.toDataURL('image/jpeg')}),newBook({title:'Deux',caseId:c.id,row:1,position:2})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>1);await page.waitForTimeout(900);
 const zs=()=>page.evaluate(()=>({open:Z55.open,s:ZM91.s,sc:$('#zoom55 .z56-stage')?.style.scale||'',ry:Z56.ry,drawer:$('#drawer').classList.contains('on')}));
 await page.evaluate(()=>{NAV.list=books.slice().sort((a,b)=>a.position-b.position).map(b=>b.id);openBook(NAV.list[0],false,true);});await page.waitForTimeout(600);
 await page.evaluate(()=>{$('#dBody').scrollTop=0;openZoom55();});await page.waitForTimeout(500);
 const c=await page.evaluate(()=>{const r=$('#zoom55 .z56-stage').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});
 check(/zoom/.test(await page.evaluate(()=>$('#zoom55 .z55-hint').textContent)),'indication du zoom sous le livre',await page.evaluate(()=>$('#zoom55 .z55-hint').textContent));
 if(!touch){
  await page.mouse.move(c.x,c.y);await page.mouse.wheel(0,-400);await page.waitForTimeout(300);let z=await zs();check(z.open&&z.s>1.5&&+z.sc>1.5,'molette : zoom avant, livre 3D toujours ouvert',JSON.stringify(z));
  await page.click('#zoom55 [data-zm91="in"]');await page.waitForTimeout(200);const s1=(await zs()).s;await page.click('#zoom55 [data-zm91="out"]');await page.waitForTimeout(200);z=await zs();
  check(z.open&&s1>z.s&&z.s>1,'boutons + et − ',JSON.stringify({s1,z}));
  check(/%/.test(await page.evaluate(()=>$('#zoom55 .z91-pct').textContent)),'pourcentage affiché');
  if(OUT)await page.screenshot({path:OUT+'/zoom3d_'+name+'.png'});
  await page.click('#zoom55 [data-zm91="1"]');await page.waitForTimeout(200);z=await zs();check(z.open&&z.s===1&&!z.sc,'1:1 : retour à 100 %',JSON.stringify(z));
  for(let i=0;i<20;i++){await page.mouse.wheel(0,-500);}await page.waitForTimeout(200);z=await zs();check(z.s<=5.001,'zoom limité à 500 %',z.s);
  const ry0=z.ry;await page.mouse.move(c.x,c.y);await page.mouse.down();await page.mouse.move(c.x+120,c.y,{steps:6});await page.mouse.up();await page.waitForTimeout(200);z=await zs();
  check(z.open&&Math.abs(z.ry-ry0)>20,'glisser : le livre tourne toujours (zoomé)',JSON.stringify({ry0,z}));
  await page.mouse.click(8,c.y);await page.waitForTimeout(400);z=await zs();check(!z.open&&z.drawer,'clic ailleurs : retour à la fiche',JSON.stringify(z));
 } else {
  const cdp=await page.context().newCDPSession(page);const tp=(x,y,id)=>({x,y,id,radiusX:2,radiusY:2,force:1});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[tp(c.x-30,c.y,1),tp(c.x+30,c.y,2)]});
  for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[tp(c.x-30-i*12,c.y,1),tp(c.x+30+i*12,c.y,2)]});await page.waitForTimeout(16);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(500);
  let z=await zs();check(z.open&&z.s>1.8,'pincer à deux doigts : zoom avant, le livre 3D reste ouvert',JSON.stringify(z));
  if(OUT)await page.screenshot({path:OUT+'/zoom3d_'+name+'.png'});
  check(!(await page.evaluate(()=>!!$('#zoom55 .z91-zb'))),'pas de boutons sur écran tactile (pincement)');
  const ry0=z.ry;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[tp(c.x,c.y,3)]});
  for(let i=1;i<=6;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[tp(c.x+i*20,c.y,3)]});await page.waitForTimeout(16);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(400);z=await zs();
  check(z.open&&Math.abs(z.ry-ry0)>20,'glisser un doigt : le livre tourne toujours',JSON.stringify({ry0,z}));
  await page.waitForTimeout(400);await page.touchscreen.tap(6,Math.round(c.y));await page.waitForTimeout(500);z=await zs();check(!z.open&&z.drawer,'toucher ailleurs : retour à la fiche',JSON.stringify(z));
  await page.evaluate(()=>openZoom55());await page.waitForTimeout(300);z=await zs();check(z.s===1&&!z.sc,'nouvelle ouverture : 100 %',JSON.stringify(z));await page.evaluate(()=>closeZoom55());
 }
 // meuble vide
 await page.evaluate(()=>closeDrawer());await page.waitForTimeout(1500);await page.evaluate(()=>{const v=cases.find(c=>c.name==='Vide');curCase=v.id;renderRoom(true);});await page.waitForTimeout(500);
const e1=await page.evaluate(()=>getComputedStyle($('#emptyMsg')).display);await page.waitForTimeout(3800);
 const e2=await page.evaluate(()=>getComputedStyle($('#emptyMsg')).display);await page.evaluate(()=>renderRoom());await page.waitForTimeout(200);
 const e3=await page.evaluate(()=>getComputedStyle($('#emptyMsg')).display);
 check(e1==='block'&&e2==='none'&&e3==='none','meuble vide : message affiché puis effacé après 3 s (et pas réaffiché)',[e1,e2,e3].join(' → '));
 await page.evaluate(()=>{curCase=cases.find(c=>c.name==='Salon').id;renderRoom(true);});await page.waitForTimeout(300);await page.evaluate(()=>{curCase=cases.find(c=>c.name==='Vide').id;renderRoom(true);});await page.waitForTimeout(300);
 check(await page.evaluate(()=>getComputedStyle($('#emptyMsg')).display)==='block','en revenant sur le meuble vide : message de nouveau 3 s');
 // Photographier une étagère : choix du mode d'abord
 await page.evaluate(()=>{localStorage.setItem('scanly_key','AIzaTEST123456');cfg.key='AIzaTEST123456';window.__cam=0;window.__gum=0;const ci=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.id==='camIn'||this.id==='fileIn'){window.__cam++;return;}return ci.call(this);};
   if(navigator.mediaDevices){navigator.mediaDevices.getUserMedia=async()=>{window.__gum++;throw new Error('test');};}window.__raf=0;const r=openRaf77;openRaf77=function(){window.__raf++;};});
 await page.evaluate(()=>$('#fabCam').click());await page.waitForTimeout(700);
 let ph=await page.evaluate(()=>({modal:$('#modal').classList.contains('on'),raf:!!$('#mbox #bRaf77'),pick:!!$('#mbox #pick91'),cam:__cam,gum:__gum}));
 check(ph.modal&&ph.raf&&ph.pick&&ph.cam===0&&ph.gum===0,'« Photographier une étagère » : choix du mode affiché, appareil photo pas encore ouvert',JSON.stringify(ph));
 if(OUT)await page.screenshot({path:OUT+'/photo_choix_'+name+'.png'});
 await page.evaluate(()=>$('#mbox #bRaf77').click());await page.waitForTimeout(300);check(await page.evaluate(()=>__raf)===1,'« Rafale guidée » lance la rafale');
 await page.evaluate(()=>{closeModal();openScan(null,'cam');});await page.waitForTimeout(500);ph=await page.evaluate(()=>({cam:__cam,gum:__gum,raf:!!$('#mbox #bRaf77')}));
 check(ph.cam===0&&ph.gum===0&&ph.raf,'accueil « Photographier » : même choix d’abord',JSON.stringify(ph));
 await page.evaluate(()=>{const b=$('#mbox #camOn');b&&b.click();});await page.waitForTimeout(300);ph=await page.evaluate(()=>({cam:__cam,gum:__gum}));
 check(ph.cam+ph.gum>=1,'après le choix « appareil photo » : l’appareil s’ouvre',JSON.stringify(ph));await page.evaluate(()=>closeModal());
 const h=await page.evaluate(()=>{const p=themes51().flatMap(t=>t.topics||[]).find(x=>/zoom3d/.test(x.kw||''));return p&&p.v;});check(h&&h.includes('2.91'),'aide « livre 3D » : zoom',JSON.stringify(h));
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 await run('iphone_couche',{viewport:{width:844,height:390},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{left:47,right:47,bottom:21}});
 await run('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:24,bottom:20}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
