// V4.40 : « Parallaxe » retiré ; la pièce ne bouge plus avec la souris, les autres boutons du menu Vue fonctionnent.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 for(const [nom,o] of [['PC',{viewport:{width:1280,height:800}}],['iPhone',{viewport:{width:390,height:700},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}]]){
  const T=await start(o);const {page}=T,w=ms=>page.waitForTimeout(ms);await T.open(APP,300);
  await page.evaluate(async()=>{const c=await newCase('Meuble',4),L=[];for(let i=0;i<30;i++)L.push(newBook({title:'Livre '+i,author:'Auteur',caseId:c.id,row:1+i%4,position:i}));
   await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);localStorage.setItem('scanly_move','1');localStorage.setItem('scanly_perf52','full');});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=30);await w(900);
  check(await page.evaluate(()=>!document.querySelector('[data-cam=move]')&&!/parallaxe/i.test(document.body.textContent)),nom+' : plus de bouton « Parallaxe »');
  const tr=()=>page.evaluate(()=>document.querySelector('#scene').style.transform),a=await tr();
  if(nom==='PC'){for(const [x,y] of [[300,300],[900,500],[600,250]]){await page.mouse.move(x,y);await w(120);}
   check(a===await tr(),'PC : la pièce reste fixe quand la souris bouge (ancien réglage encore enregistré)',a);
   const p=await page.evaluate(()=>[VIEW.px,VIEW.py]);await page.evaluate(()=>zoomAt(2));await page.mouse.move(640,120);await page.mouse.down({button:'middle'});await page.mouse.move(700,180,{steps:4});await page.mouse.up({button:'middle'});
   const q=await page.evaluate(()=>[VIEW.px,VIEW.py]);check(p.join()!==q.join(),'PC : déplacer la pièce à la souris fonctionne',q.join());}
  const V=await page.evaluate(()=>{const o={};for(const c of ['left','right','front']){document.querySelector(`#camBar [data-cam=${c}]`).click();o[c]=[/rotateY\((-?[\d.]+)deg\)/.exec(document.querySelector('#scene').style.transform)?.[1],document.querySelector(`#camBar [data-cam=${c}]`).classList.contains('on')];}
   const d=CAM.dusk;document.querySelector('#camBar [data-cam=dusk]').click();o.dusk=CAM.dusk!==d;document.querySelector('#camBar [data-cam=dusk]').click();return o;});
  check(+V.left[0]>0&&+V.right[0]<0&&+V.front[0]===0&&V.left[1]&&V.right[1]&&V.front[1]&&V.dusk,nom+' : Face, 3D gauche, 3D droite et Nuit fonctionnent',JSON.stringify(V));
  if(process.env.SHOT){await page.evaluate(()=>document.querySelector('#camBar [data-dd]').click());await w(500);await page.screenshot({path:process.env.SHOT+nom+'.png'});}
  const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length,nom+' : aide à jour',h.join());
  check(T.errors.length===0,nom+' : aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
