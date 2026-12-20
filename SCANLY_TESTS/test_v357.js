// V3.57 : devant un meuble à niches (V3.56), « 3D gauche » / « 3D droite » tournent franchement (angle ROT356) ;
// face = 0 ; vue d'ensemble = angle d'origine (7°) ; livres touchables ; flanc du meuble visible à l'écran.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);const w=ms=>page.waitForTimeout(ms);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const C=[await newCase('Salon',4),await newCase('Bureau',3)];const L=[];
  C.forEach((c,ci)=>{for(let i=0;i<(ci?9:36);i++)L.push(newBook({title:c.name+' '+i,caseId:c.id,row:1+i%(ci?3:4),position:i,wU:24}));});await DB.putMany('books',L);localStorage.setItem('scanly_case',C[0].id);});
 await page.reload();await page.waitForFunction(()=>books.length>=45);await w(1500);
 check(await page.evaluate(()=>VERSION>='3.57'),'version ≥ 3.57');
 const ang=()=>page.evaluate(()=>{const m=/rotateY\(([-\d.]+)deg\)/.exec($('#scene').style.transform);return {ry:m?+m[1]:0,f:1/Math.sqrt(VIEW.R)};});
 const ROT356=await page.evaluate(()=>ROT356);
 const R={};for(const v of ['left','front','right']){await page.click(`#camBar [data-cam="${v}"]`,{force:true}).catch(()=>page.evaluate(v=>document.querySelector(`#camBar [data-cam="${v}"]`).click(),v));await w(700);R[v]=await ang();}
 check(Math.abs(R.left.ry-ROT356*R.left.f)<.05&&Math.abs(R.right.ry+ROT356*R.right.f)<.05&&R.front.ry===0,'meuble à niches : 3D gauche / droite tournent de ROT356 (face = 0)',JSON.stringify(R));
 check(R.left.ry>=10&&R.right.ry<=-10,'rotation franche (≥ 10°) visible',JSON.stringify(R));
 // le flanc gauche du meuble est à l'écran et visible en 3D gauche (il ne l'est presque pas de face)
 const flank=async v=>{await page.evaluate(v=>{CAM.view=v;applyCam();},v);await w(700);return page.evaluate(()=>{return Math.max(...[...document.querySelectorAll('#unit .so356')].map(s=>Math.round(s.getBoundingClientRect().width)));});};
 const fl=await flank('left'),ff=await flank('front'),fr=await flank('right');
 check(fl>=ff+6&&fr>=ff+6,'flancs du meuble visibles en 3D gauche et droite',JSON.stringify({gauche:fl,face:ff,droite:fr}));
 const tap=await page.evaluate(async()=>{CAM.view='left';applyCam();await new Promise(r=>setTimeout(r,700));const Ls=[...document.querySelectorAll('#unit .book')].filter(e=>{const r=e.getBoundingClientRect();return r.top>120&&r.bottom<innerHeight-120&&r.left>0&&r.right<innerWidth&&r.width>=3;});
  return [Ls.filter(e=>{const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height*.6);return !(h&&h.closest('#unit'))||h.closest('.book');}).length,Ls.length];});
 check(tap[1]>0&&tap[0]>=tap[1]*.9,'3D gauche : les livres restent touchables',JSON.stringify(tap));
 const all=await page.evaluate(async()=>{curCase=ALL;renderRoom(true);CAM.view='left';applyCam();await new Promise(r=>setTimeout(r,500));const m=/rotateY\(([-\d.]+)deg\)/.exec($('#scene').style.transform);return {ry:+m[1],f:1/Math.sqrt(VIEW.R)};});
 check(Math.abs(all.ry-7*all.f)<.05,'vue d’ensemble : angle d’origine (7°)',JSON.stringify(all));
 await page.evaluate(()=>{CAM.view='front';applyCam();});
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
(async()=>{await run('iPhone',IP);await run('PC',{viewport:{width:1440,height:900}});console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
