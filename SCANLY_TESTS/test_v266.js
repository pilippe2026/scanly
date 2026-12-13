// V2.66 : zoom proportionnel dans « Séparer » (boutons, pincement, Ctrl+molette, glisser), coupures exactes, retour taille initiale.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe){
 console.log('— '+name);const touch=!!opt.ctxOpts?.hasTouch;const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);
  const mk=(w,h,col)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let i=0;i<3;i++)g.fillRect(w*(i/3)+5,h*.4,w/3-10,h*.04);return cv.toDataURL('image/jpeg',.9);};
  const L=[newBook({title:'Avant',author:'A',caseId:c.id,row:1,position:1,spineImg:mk(30,900,'#40a060')}),
   newBook({title:'Bloc de trois',author:'B',caseId:c.id,row:1,position:2,spineImg:mk(150,900,'#c06060'),wU:45}),
   newBook({title:'Après',author:'C',caseId:c.id,row:1,position:3,spineImg:mk(40,700,'#3060a0')})];await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(1000);
 const st=()=>page.evaluate(()=>{const I=$('#spI'),V=$('#spV');if(!I)return null;const r=I.getBoundingClientRect(),v=V.getBoundingClientRect();return {disp:r.width/r.height,nat:I.naturalWidth/I.naturalHeight,w:r.width,h:r.height,vw:v.width,vh:v.height,vright:v.right,ww:innerWidth,z:$('#spZl').textContent,sl:V.scrollLeft,st:V.scrollTop};});
 const ratioOK=r=>r&&Math.abs(r.disp/r.nat-1)<.04;
 await page.evaluate(()=>{const b=books.find(o=>o.title==='Bloc de trois');openBook(b.id);openSplit(b);});await page.waitForTimeout(800);
 const s0=await st();check(ratioOK(s0)&&s0.z==='100 %','départ : 100 %, ratio respecté',JSON.stringify(s0));
 await page.click('#spZi');await page.click('#spZi');await page.waitForTimeout(150);
 let s=await st();check(s.z==='200 %'&&ratioOK(s)&&Math.abs(s.h/s0.h-2)<.02&&Math.abs(s.vh-s0.vh)<2&&s.vright<=s.ww+1,'+ + : 200 %, agrandi dans les 2 sens sans déformation, vue de même hauteur dans l’écran',JSON.stringify(s));
 const vb=await page.evaluate(()=>{const r=$('#spV').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});
 await page.mouse.move(vb.x,vb.y);await page.mouse.down();await page.mouse.move(vb.x,vb.y-60,{steps:5});await page.mouse.move(vb.x,vb.y-120,{steps:5});await page.mouse.up();await page.waitForTimeout(100);
 const s2=await st();check(s2.st>s.st+50&&await page.evaluate(()=>$('#spN').textContent)==='1 livre','glisser : déplace la vue sans placer de coupure',JSON.stringify({avant:s.st,apres:s2.st}));
 const at=async f=>{const p=await page.evaluate(f=>{const r=$('#spI').getBoundingClientRect(),v=$('#spV').getBoundingClientRect();return {x:r.left+r.width*f,y:Math.max(v.top+20,Math.min(v.bottom-20,r.top+r.height/2))};},f);if(touch)await page.touchscreen.tap(p.x,p.y);else await page.mouse.click(p.x,p.y);await page.waitForTimeout(120);};
 await at(1/3);await at(2/3);
 const cuts=await page.evaluate(()=>[$('#spN').textContent,[...$$('#spW .spl')].length]);check(cuts[0]==='3 livres'&&cuts[1]===2,'toucher sans glisser (zoomé) : 2 coupures',JSON.stringify(cuts));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_zoom.png'});
 if(touch){const c=await page.context().newCDPSession(page);const y=vb.y;const tp=(type,d)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:vb.x-d,y,id:1},{x:vb.x+d,y,id:2}]});
  await tp('touchStart',20);for(let d=25;d<=60;d+=5)await tp('touchMove',d);await tp('touchEnd',60);await page.waitForTimeout(150);}
 else{await page.mouse.move(vb.x,vb.y);await page.keyboard.down('Control');await page.mouse.wheel(0,-150);await page.keyboard.up('Control');await page.waitForTimeout(150);}
 s=await st();check(parseInt(s.z)>220&&ratioOK(s)&&await page.evaluate(()=>$('#spN').textContent)==='3 livres',(touch?'pincement':'Ctrl+molette')+' : zoom plus fort, sans déformation, coupures conservées',JSON.stringify(s));
 await page.click('#spZf');await page.waitForTimeout(100);s=await st();check(s.z==='100 %'&&Math.abs(s.h-s0.h)<1,'« Taille initiale » : retour à 100 %',JSON.stringify(s));
 await page.click('#spZi');await page.click('#spZi');await page.click('#spZi');
 await page.click('#spOk');await page.waitForFunction(()=>books.length===5,null,{timeout:15000});await page.waitForTimeout(1200);
 s=await st();check(s.z==='100 %'&&ratioOK(s)&&s.sl===0&&s.st===0,'après « Séparer » : retour à la taille initiale',JSON.stringify(s));
 const made=await page.evaluate(()=>books.filter(o=>o.unknown).map(o=>o.wU));check(made.length===3&&made.every(w=>Math.abs(w-15)<=1),'coupures exactes : 3 livres de 1/3',JSON.stringify(made));
 await page.click('#spZi');await page.click('#toolNext');await page.waitForTimeout(900);s=await st();check(s.z==='100 %'&&ratioOK(s),'livre suivant : taille initiale',JSON.stringify(s));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_apres.png'});
 const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics||[]).find(p=>/separer couper/.test(p.kw||''));return !!(t&&t.steps.some(s=>s.s66)&&t.steps.some(s=>s.s65));});check(h,'aide : étape zoom V2.66 dans « Séparer une tranche »');
 const v=await page.evaluate(()=>VERSION);check(v>='2.66','version 2.66',v);
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20});
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
