// V2.98 : vue d'ensemble sur iPhone (avec ou sans filtre) sans écran blanc ni redémarrage.
// 600 livres avec photos de tranche, 5 meubles aux ambiances différentes (dont nuit) : budgets de calques et de surface
// graphique (CDP LayerTree), filtres sans reconstruction, vignettes de tranches, retour à un meuble.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);const touch=!!opt.ctxOpts;
 await page.evaluate(async(pc)=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_dusk82all','1');if(pc)localStorage.setItem('scanly_perf52','full');
  const th=['bnf','loft','magie','futur','salon'];const C=[];for(let i=0;i<5;i++){const c=await newCase('M'+i,5);c.theme=th[i];c.dusk=i%2==0;await DB.put('cases',c);C.push(c);}
  const cv=document.createElement('canvas');const L=[];
  for(let i=0;i<600;i++){cv.width=40+(i%5)*12;cv.height=720;const x=cv.getContext('2d');x.fillStyle='hsl('+(i*37%360)+',60%,40%)';x.fillRect(0,0,cv.width,720);x.fillStyle='#fff';x.fillRect(4,100+(i%9)*40,cv.width-8,200);
   L.push(newBook({title:'Livre '+i,author:'A'+i,type:['BD','Roman','Manga','Essai'][i%4],caseId:C[i%5].id,row:1+(i>>2)%5,position:i,spineImg:cv.toDataURL('image/jpeg',.8),wU:20+(i%5)*6}));}
  await DB.putMany('books',L);localStorage.setItem('scanly_case',C[1].id);},!touch);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=600);await page.waitForTimeout(1500);
 const cdp=await T.ctx.newCDPSession(page);let LAY=[];cdp.on('LayerTree.layerTreeDidChange',e=>{if(e.layers)LAY=e.layers;});await cdp.send('LayerTree.enable');
 const meas=async()=>{await page.waitForTimeout(1500);return {layers:LAY.length,area:Math.round(LAY.filter(l=>l.drawsContent).reduce((s,l)=>s+l.width*l.height,0)/1e6)};};
 await page.evaluate(()=>renderRoom(true));const one=await meas();
 await page.evaluate(()=>{curCase=ALL;renderRoom(true);});const all=await meas();
 // laisser fabriquer les vignettes
 if(touch)await page.waitForFunction(()=>!THUMB98.busy&&!THUMB98.q.length&&THUMB98.map.size>=600,null,{timeout:90000}).catch(()=>{});
 await page.waitForTimeout(600);const allT=await meas();
 if(touch){
  check(all.layers<=Math.max(150,one.layers*2)&&allT.layers<=Math.max(150,one.layers*2),'vue d’ensemble : calques ≤ 150 ou 2× un meuble seul (V5.04 : un meuble seul n’en a plus que ≈ 24 au lieu de ≈ 73)',JSON.stringify({meuble:one,ensemble:all,vignettes:allT}));
  check(allT.area<=Math.max(30,one.area*1.25),'vue d’ensemble : surface graphique ≤ 30 Mpx (V2.97 : ≈ 180 Mpx avec 5 meubles ; un meuble seul de 500 livres ≈ 40 Mpx)',allT.area+' Mpx (meuble '+one.area+')');
  const v=await page.evaluate(()=>{const urls=new Set(THUMB98.map.values());const ph=[...document.querySelectorAll('#unit .fr.ph')];
   return {R:VIEW.R,ph:ph.length,thumbs:ph.every(e=>{const m=(e.getAttribute('style')||'').match(/url\('([^']+)'\)/);return m&&urls.has(m[1]);}),zone:getComputedStyle(document.querySelector('#unit .zonebg')||document.body).display,fx:getComputedStyle($('#fx')).display,zmax:ZMAX81};});
  check(v.R<=2.5&&v.ph===600&&v.thumbs,'pièce plafonnée (R ≤ 2,5), 600 tranches affichées en vignettes uniquement',JSON.stringify(v));
  check(v.zone==='none'&&v.fx==='none'&&v.zmax>8,'fonds de zone et effets non dessinés, zoom maximal augmenté d’autant',JSON.stringify(v));
  const th=await page.evaluate(async()=>{const u=[...THUMB98.map.values()][0];const im=new Image();im.src=u;await im.decode();
   const db=await thumbDB98();const n=await new Promise(r=>{const q=db.transaction('t').objectStore('t').count();q.onsuccess=()=>r(q.result);});return {h:im.naturalHeight,n};});
  check(th.h<=200&&th.n>=600,'vignettes ≤ 200 px, gardées sur l’appareil',JSON.stringify(th));
  // filtres : aucune reconstruction, seuls les livres estompés changent
  const f=await page.evaluate(async()=>{const mark=document.querySelector('#unit .book');mark.dataset.m98='1';const b0=ALL98.built;
   F.type='BD';renderAll();await new Promise(r=>setTimeout(r,50));const d1=document.querySelectorAll('#unit .book.dim').length;
   F.type='';F.q='Livre 12';renderRoom();await new Promise(r=>setTimeout(r,50));const d2=document.querySelectorAll('#unit .book.dim').length,h2=document.querySelectorAll('#unit .book.hit').length;
   F.q='';renderAll();const d3=document.querySelectorAll('#unit .book.dim').length,h3=document.querySelectorAll('#unit .book.hit').length;
   const tr=getComputedStyle(document.querySelector('#unit .book')).transitionDuration;
   return {same:document.querySelector('#unit .book').dataset.m98==='1',rebuilt:ALL98.built-b0,d1,d2,h2,d3,h3,tr};});
  check(f.same&&f.rebuilt===0,'filtre puis recherche : la pièce n’est pas reconstruite',JSON.stringify(f));
  check(f.d1===450&&f.d2===589&&f.h2===11&&f.d3===0&&f.h3===0&&/^0s/.test(f.tr),'livres estompés exacts (type BD, recherche), effacés ensuite, sans transition',JSON.stringify(f));
  const fl=await meas();check(fl.layers<=Math.max(150,one.layers*2)&&fl.area<=Math.max(30,one.area*1.25),'avec filtre : budgets tenus',JSON.stringify(fl));
  // un changement réel (livre déplacé) reconstruit bien la pièce
  const ch=await page.evaluate(async()=>{const b0=ALL98.built;const b=books[0];b.title='Changé 98';await DB.put('books',b);renderAll();return {r:ALL98.built-b0,t:!!document.querySelector('#unit .book[data-id="'+b.id+'"] .st')&&document.querySelector('#unit .book[data-id="'+b.id+'"]').textContent.includes('Changé 98')};});
  check(ch.r===1,'modification d’un livre : la pièce est redessinée',JSON.stringify(ch));
  // rechargement : vignettes reprises de l'appareil, aucune refabriquée
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=600);await page.waitForTimeout(1200);
  await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await page.waitForTimeout(2500);
  const rl=await page.evaluate(()=>({made:THUMB98.made,map:THUMB98.map.size,ph:document.querySelectorAll('#unit .fr.ph').length}));
  check(rl.made<=1&&rl.map>=599&&rl.ph>=599,'après rechargement : vignettes reprises de l’appareil',JSON.stringify(rl));
 } else {
  console.log('   (ordinateur, rendu complet) '+JSON.stringify({meuble:one,ensemble:all}));
  const v=await page.evaluate(()=>({all98:document.documentElement.classList.contains('all98'),R:VIEW.R,ph:document.querySelectorAll('#unit .fr.ph').length}));
  check(!v.all98&&v.ph===600,'ordinateur : vue d’ensemble inchangée (photos pleine taille)',JSON.stringify(v));
 }
 const tap=await page.evaluate(()=>{renderRoom(true);const tb=document.querySelector('.tabbar29,#tabs29,nav');const L=[...document.querySelectorAll('#unit .book')].filter(e=>{const r=e.getBoundingClientRect();return r.top>120&&r.bottom<innerHeight-20&&r.left>0&&r.right<innerWidth&&r.width>=2;});
  if(!L.length)return 'aucun';
  // on vise la tranche dessinée (.fr) : en perspective, le cadre du livre (.book) est décalé de plus d'une largeur, et l'ancien compte dépendait du hasard ; un livre sous un message ou un menu n'est pas compté
  const R=L.map(e=>{const r=e.querySelector('.fr').getBoundingClientRect();const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !h||!h.closest('#viewport')?null:h.closest('.book')===e;}).filter(x=>x!==null);
  const ok=R.filter(Boolean).length;return R.length>=20&&ok>=R.length*.9?'ok':ok+'/'+R.length+'/'+L.length;});
 check(tap==='ok','les livres restent touchables',tap);
 await page.evaluate(()=>{curCase=cases[0].id;renderRoom(true);});await page.waitForTimeout(300);
 const back=await page.evaluate(()=>{const u=[...document.querySelectorAll('#unit .fr.ph')].map(e=>(e.style.backgroundImage).match(/url\(["']?([^"')]+)/)?.[1]);const th=new Set(THUMB98.map.values());
  return {all98:document.documentElement.classList.contains('all98'),zmax:ZMAX81,full:u.length>0&&u.every(x=>x&&(PERF52.eco||!th.has(x)))};});
 check(!back.all98&&back.zmax===8&&back.full,'retour sur un meuble : rendu normal, photos présentes (entières sur ordinateur, vignettes en économie depuis la V4.35), zoom 800 %',JSON.stringify(back));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>VERSION)>='2.98','version 2.98');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 if(!process.env.PC){await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:3}});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});
}
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
