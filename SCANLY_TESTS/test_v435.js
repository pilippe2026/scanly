// V4.35 : iPhone — pièce plus légère (fond, tranches en vignettes, étagères hors champ), rotation, redémarrage subi repéré et allégé.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:390,height:700},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
(async()=>{const T=await start(IP);const {page}=T,w=ms=>page.waitForTimeout(ms);await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_a2hs','1');const N=[400,20],cv=document.createElement('canvas'),L=[];
  for(let k=0;k<2;k++){const c=await newCase('M'+k,5);c.theme=['bnf','salon'][k];await DB.put('cases',c);if(!k)localStorage.setItem('scanly_case',c.id);
   for(let i=0;i<N[k];i++){cv.width=60+(i%5)*12;cv.height=720;const x=cv.getContext('2d');x.fillStyle='hsl('+(i*37%360)+',60%,40%)';x.fillRect(0,0,cv.width,720);L.push(newBook({title:'Livre '+k+'-'+i,author:'A',caseId:c.id,row:1+Math.floor(i*5/N[k]),position:i,spineImg:cv.toDataURL('image/jpeg',.8),wU:38}));}}
  await DB.putMany('books',L);});
 const load=async()=>{await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=420&&document.querySelectorAll('#unit .book').length>=400,null,{timeout:20000});};
 await load();await page.waitForFunction(()=>MID435.map.size>=400&&!THUMB98.busy,null,{timeout:60000});await w(900);
 const st=()=>page.evaluate(()=>{const th=new Set(MID435.map.values()),V=VP.getBoundingClientRect(),o={thumb:0,full:0,miss:0,on:0,onThumb:0,rows:0};
  document.querySelectorAll('#unit .rowgrp').forEach(e=>{if(getComputedStyle(e).visibility==='hidden')o.rows++;});
  document.querySelectorAll('#unit .book').forEach(e=>{const f=e.querySelector('.fr.ph'),u=f&&(f.style.backgroundImage.match(/url\("?([^")]+)/)||[])[1],t=th.has(u);if(!u)o.miss++;t?o.thumb++:o.full++;
   const r=e.getBoundingClientRect();if(r.right>V.left&&r.left<V.right&&r.bottom>V.top&&r.top<V.bottom){o.on++;if(t)o.onThumb++;if(getComputedStyle(e).visibility==='hidden')o.miss++;}});return o;});
 let s=await st();check(s.thumb===400&&!s.miss,'meuble entier : 400 tranches en vignettes',JSON.stringify(s));
 await load();s=await st();check(s.thumb===400,'réouverture : vignettes dès le premier dessin (aucune photo entière décodée)',JSON.stringify(s));await w(800);
 const c=await T.ctx.newCDPSession(page);let LAY=[];c.on('LayerTree.layerTreeDidChange',e=>{if(e.layers)LAY=e.layers;});await c.send('LayerTree.enable');
 const area=async()=>{await c.send('LayerTree.disable');await c.send('LayerTree.enable');await page.evaluate(()=>{VIEW.px+=.5;applyView();});await w(900);return Math.round(LAY.filter(l=>l.drawsContent).reduce((a,l)=>a+l.width*l.height,0)/1e6);};
 const a1=await area();check(a1<=30,'surface graphique d’un meuble de 400 livres ≤ 30 Mpx (V4.34 : ≈ 50)',a1+' Mpx');
 // qualité : jamais moins de 1,5 pixel d'image par pixel d'écran, Retina compris
 const q=await page.evaluate(async()=>{const e=document.querySelector('#unit .book .fr.ph'),im=new Image();im.src=e.style.backgroundImage.match(/url\("?([^")]+)/)[1];await im.decode();return im.naturalHeight/(e.getBoundingClientRect().height*devicePixelRatio);});check(q>=1.5,'tranches : au moins 1,5 pixel d’image par pixel d’écran',q.toFixed(2));
 // zoom : photos entières pour les livres proches de l'écran seulement
 await page.evaluate(()=>{for(let i=0;i<8;i++)zoomAt(1.25);});await w(1500);s=await st();
 check(s.on>0&&s.onThumb===0&&!s.miss&&s.full<100,'zoom : livres à l’écran nets, les autres en vignettes',JSON.stringify(s));check(s.rows>=1,'étagères hors champ masquées',s.rows);
 const kept=await page.evaluate(()=>{renderRoom();const th=new Set(MID435.map.values());return [...RES435.hi].every(id=>!th.has((document.querySelector(`#unit .book[data-id="${id}"] .fr`).style.backgroundImage.match(/url\("?([^")]+)/)||[])[1]))&&RES435.hi.size;});
 check(kept>0&&kept<100,'pièce redessinée pendant le zoom : les photos restent nettes',kept);
 // rotation avec zoom : zoom gardé
 const z0=await page.evaluate(()=>VIEW.z);await page.setViewportSize({width:844,height:340});await w(700);const z1=await page.evaluate(()=>VIEW.z);check(Math.abs(z0-z1)<.01,'rotation après un zoom : zoom gardé',z0+' / '+z1);s=await st();check(!s.miss&&s.on>0,'paysage : aucun trou à l’écran',JSON.stringify(s));
 await page.setViewportSize({width:390,height:700});await w(500);
 await page.evaluate(()=>applyView('all'));await w(1500);s=await st();check(s.full===0&&!s.miss&&s.rows===0,'« Tout voir » : retour aux vignettes, rien ne manque',JSON.stringify(s));
 // petit meuble cadré automatiquement puis rotation : recadré comme à l'ouverture
 const rot=await page.evaluate(()=>{curCase=cases.find(c=>c.name==='M1').id;renderRoom(true);return VIEW.z;});await w(400);await page.setViewportSize({width:844,height:340});await w(800);
 const la=await page.evaluate(()=>{const a=[VIEW.z,VIEW.px,VIEW.py];applyView('reset');return [a,[VIEW.z,VIEW.px,VIEW.py]];});check(JSON.stringify(la[0])===JSON.stringify(la[1]),'rotation sans zoom : meuble recadré',rot.toFixed(2)+' → '+JSON.stringify(la));
 await page.setViewportSize({width:390,height:700});await w(700);
 const po=await page.evaluate(()=>VIEW.z);check(Math.abs(po-rot)<.01,'retour en portrait : cadrage d’origine',po);
 // mur : même place à l'écran avec ou sans l'allègement, de face, en 3D et en mode Nuit
 for(const v of ['front','left'])for(const k of [0,1]){const d=await page.evaluate(([v,k])=>{curCase=cases.find(c=>c.name==='M'+k).id;CAM.view=v;$('#scene').style.transition='none';renderRoom(true);if(!k){VIEW.z=1.7;VIEW.px=90;applyView();}applyCam();const e=$('#wall'),r=()=>{const q=e.getBoundingClientRect();return [q.left,q.top,q.right,q.bottom];};
   const a=r(),lw=e.offsetWidth;document.documentElement.classList.remove('eco52');applyView();applyCam();const b=r(),lb=e.offsetWidth;document.documentElement.classList.add('eco52');applyView();return {d:Math.max(...a.map((x,i)=>Math.abs(x-b[i]))),lw,lb};},[v,k]);
  check(d.d<3&&d.lw<1700,`mur identique à l’écran (${v}, meuble ${k})`,JSON.stringify(d));}
 await page.evaluate(()=>{CAM.view='front';localStorage.setItem('scanly_cam','front');curCase=cases.find(c=>c.name==='M0').id;localStorage.setItem('scanly_case',curCase);renderRoom(true);});await w(500);
 // fermeture normale, puis redémarrage subi (pas de pagehide)
 check(await page.evaluate(()=>!!localStorage.getItem('scanly_run435')),'marque posée devant un meuble');
 await page.evaluate(()=>setView('list'));check(await page.evaluate(()=>!localStorage.getItem('scanly_run435')),'marque retirée hors de la pièce');await page.evaluate(()=>setView('lib'));await w(400);
 await load();const H0=await page.evaluate(()=>document.querySelector('#unit .book').getBoundingClientRect().height);check(await page.evaluate(()=>!CRASH435&&!localStorage.getItem('scanly_cap435')&&VIEW.R>2.5),'fermeture normale : rien n’est allégé');await w(500);
 await page.evaluate(()=>{const r=Storage.prototype.removeItem;Storage.prototype.removeItem=function(k){if(k==='scanly_run435')return;return r.call(this,k);};});
 await load();await w(900);const k=await page.evaluate(()=>({crash:!!CRASH435,R:VIEW.R,name:cases.find(c=>c.id===curCase).name,log:LOG361.load().some(x=>x.k==='redémarrage'),zmax:ZMAX81,H:document.querySelector('#unit .book').getBoundingClientRect().height,lbl:$('#zoomLbl').textContent}));
 check(Math.abs(k.H-H0)<H0*.06&&k.lbl==='100%','pièce allégée : livres à la même taille à l’écran',H0+' → '+k.H);check(k.crash&&k.R<=2.201&&k.name==='M0'&&k.log&&k.zmax>8,'redémarrage subi : même meuble, pièce allégée, noté dans le journal',JSON.stringify(k));
 const a2=await area();check(a2<=16,'après un redémarrage : surface graphique ≤ 16 Mpx',a2+' Mpx');s=await st();check(!s.miss&&s.on>0,'pièce allégée : rien ne manque',JSON.stringify(s));
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length,'aide à jour',h.join());check(await page.evaluate(()=>+VERSION>=4.35),'version ≥ 4.35');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
