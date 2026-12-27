// V4.37 : vue d'ensemble — au repos après un zoom, copie nette des livres à l'écran, exactement superposée, photos d'origine.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:390,height:700},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
(async()=>{const T=await start(IP);const {page}=T,w=ms=>page.waitForTimeout(ms);await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_a2hs','1');const cv=document.createElement('canvas'),L=[];
  for(let k=0;k<4;k++){const c=await newCase('Meuble '+k,5);for(let i=0;i<100;i++){cv.width=70+i%4*20;cv.height=720;const x=cv.getContext('2d');x.fillStyle='hsl('+(i*37%360)+',45%,35%)';x.fillRect(0,0,cv.width,720);x.fillStyle='#fff';x.save();x.translate(20,30);x.rotate(Math.PI/2);x.font='600 34px serif';x.fillText('Les Gardiens de la nuit '+i,0,-6);x.restore();
   L.push(newBook({title:'Livre '+k+'-'+i,author:'Auteur',caseId:c.id,row:1+Math.floor(i/20),position:i,wU:24+i%4*6,...(i%7==3?{}:{spineImg:cv.toDataURL('image/jpeg',.9)})}));}}
  await DB.putMany('books',L);localStorage.setItem('scanly_case',ALL);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=400);await page.waitForFunction(()=>THUMB98.map.size>=340&&!THUMB98.busy,null,{timeout:60000});await w(900);
 check(await page.evaluate(()=>!HD437.el),'vue entière : vignettes suffisantes, pas de copie');
 const st=()=>page.evaluate(async()=>{const o={n:0,off:0,miss:0,full:0,ph:0};if(!HD437.el)return o;const V=VP.getBoundingClientRect(),C=[...document.querySelectorAll('#hd437 .book')],key=r=>[r.left,r.top,r.right,r.bottom];o.n=C.length;
  const U=[...document.querySelectorAll('#unit .book')],vis=U.filter(e=>{const r=e.getBoundingClientRect();return r.right>V.left+1&&r.left<V.right-1&&r.bottom>V.top+1&&r.top<V.bottom-1;}),K=C.map(e=>key(e.getBoundingClientRect()));
  for(const e of vis){const k=key(e.getBoundingClientRect()),i=K.findIndex(q=>q.every((v,j)=>Math.abs(v-k[j])<1.2));if(i<0){o.miss++;continue;}const b=books.find(x=>x.id===e.dataset.id);if(!hasImg360(b,'spineImg'))continue;o.ph++;const m=C[i].querySelector('.fr').style.backgroundImage.match(/url\("?([^")]+)/);if(m&&m[1]===THUMB98.full(b))o.full++;}
  o.vis=vis.length;o.lay=C[0].querySelector('.fr').offsetHeight;return o;});
 const ok=async l=>{const s=await st();check(s.n>0&&s.vis>0&&s.miss===0&&s.full===s.ph&&s.ph>0,l,JSON.stringify(s));};
 for(const f of [6,2]){await page.evaluate(f=>zoomAt(f,-60,-100),f);await w(1500);await ok('zoom ×'+f+' : chaque livre à l’écran a sa copie au même endroit, photo d’origine');if(process.env.SHOT&&f===6)await page.screenshot({path:process.env.SHOT+f+'.png'});}
 const c=await T.ctx.newCDPSession(page);let LAY=[];c.on('LayerTree.layerTreeDidChange',e=>{if(e.layers)LAY=e.layers;});await c.send('LayerTree.enable');await w(300);
 // déplacement au doigt : la copie suit
 const tp=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts});await tp('touchStart',[{x:200,y:400}]);for(let i=1;i<=6;i++)await tp('touchMove',[{x:200-i*10,y:400+i*6}]);await w(50);
 const mv=await page.evaluate(()=>{const C=[...document.querySelectorAll('#hd437 .book')].map(e=>e.getBoundingClientRect()),U=[...document.querySelectorAll('#unit .book')].map(e=>e.getBoundingClientRect());return [C.length,C.filter(r=>!U.some(q=>Math.abs(q.left-r.left)<1.2&&Math.abs(q.top-r.top)<1.2)).length];});
 check(mv[0]>0&&mv[1]===0,'pendant le geste : la copie reste collée aux livres',mv.join());await tp('touchEnd',[]);await w(1300);await ok('après le geste');
 const area=Math.round(LAY.filter(l=>l.drawsContent).reduce((a,l)=>a+l.width*l.height,0)/1e6);check(area<=14,'surface graphique toujours ≤ 14 Mpx',area);
 // toucher un livre ouvre bien sa fiche
 const hit=await page.evaluate(()=>{const h=document.elementFromPoint(195,380);return !!h&&!h.closest('#hd437');});check(hit,'la copie ne reçoit aucun toucher');
 // 3D gauche : pas de copie ; retour de face : copie
 await page.evaluate(()=>{CAM.view='left';applyCam();});await w(1300);check(await page.evaluate(()=>!document.querySelector('#hd437')),'3D gauche : pas de copie');
 await page.evaluate(()=>{CAM.view='front';applyCam();});await w(2300);await ok('retour de face');
 // recherche : la copie se refait sans les livres estompés ; tout voir : elle disparaît ; meuble : elle disparaît
 const dim=await page.evaluate(async()=>{F.q='Livre 0-1';roomSearch361();await new Promise(r=>setTimeout(r,1300));return {d:document.querySelectorAll('#unit .book.dim').length,c:document.querySelectorAll('#hd437 .book.dim').length};});check(dim.d>0&&dim.c===0,'recherche : livres estompés non recopiés',JSON.stringify(dim));
 await page.evaluate(()=>{F.q='';renderRoom();applyView('all');});await w(900);check(await page.evaluate(()=>!document.querySelector('#hd437')),'« Tout voir » : copie retirée');
 await page.evaluate(()=>zoomAt(8));await w(1300);await page.evaluate(()=>{curCase=cases[0].id;renderRoom(true);});await w(900);check(await page.evaluate(()=>!document.querySelector('#hd437')),'sur un meuble : pas de copie');
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length,'aide à jour',h.join());
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
