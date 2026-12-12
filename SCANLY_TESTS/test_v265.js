// V2.65 : l'outil « Séparer en plusieurs livres » garde le ratio réel de la tranche (avant, après, et en navigant ‹ ›).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe){
 console.log('— '+name);const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);
  const mk=(w,h,col)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let i=0;i<3;i++)g.fillRect(w*(i/3)+5,h*.4,w/3-10,h*.04);g.strokeStyle='#000';g.lineWidth=2;for(let i=1;i<3;i++){g.beginPath();g.moveTo(w*i/3,0);g.lineTo(w*i/3,h);g.stroke();}return cv.toDataURL('image/jpeg',.9);};
  const L=[newBook({title:'Avant',author:'A',caseId:c.id,row:1,position:1,spineImg:mk(30,900,'#40a060')}),
   newBook({title:'Bloc de trois',author:'B',caseId:c.id,row:1,position:2,spineImg:mk(150,900,'#c06060'),wU:45}),
   newBook({title:'Après',author:'C',caseId:c.id,row:1,position:3,spineImg:mk(40,700,'#3060a0')})];await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(1000);
 const rat=()=>page.evaluate(()=>{const I=$('#spI');if(!I)return null;const r=I.getBoundingClientRect();return {disp:r.width/r.height,nat:I.naturalWidth/I.naturalHeight,w:Math.round(r.width),h:Math.round(r.height),vw:innerWidth,right:Math.round(r.right),n:$('.tool-nav span')?.textContent};});
 const ok=r=>r&&Math.abs(r.disp/r.nat-1)<.04&&r.right<=r.vw;
 await page.evaluate(()=>{const b=books.find(o=>o.title==='Bloc de trois');openBook(b.id);openSplit(b);});await page.waitForTimeout(800);
 let r=await rat();check(ok(r),'avant séparation : ratio de la photo respecté',JSON.stringify(r));
 // deux coupures au tiers
 const box=await page.evaluate(()=>{const q=$('#spI').getBoundingClientRect();return {x:q.left,y:q.top+q.height/2,w:q.width};});
 await page.mouse.click(box.x+box.w/3,box.y);await page.mouse.click(box.x+box.w*2/3,box.y);await page.waitForTimeout(200);
 check(await page.evaluate(()=>$('#spN').textContent)==='3 livres','2 coupures = 3 livres');
 await page.click('#spOk');await page.waitForFunction(()=>books.length===5,null,{timeout:15000});await page.waitForTimeout(1200);
 r=await rat();check(ok(r)&&r.nat<.07&&r.nat>.03&&r.w<r.h*.07,'après séparation : morceau étroit affiché à son ratio (pas grossi)',JSON.stringify(r));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_apres.png'});
 const made=await page.evaluate(()=>books.filter(o=>o.unknown).map(o=>o.wU));check(made.length===3&&made.every(w=>w===15),'largeurs des 3 livres = 1/3 chacun',JSON.stringify(made));
 for(const d of ['#toolNext','#toolPrev','#toolPrev','#toolPrev']){const dis=await page.evaluate(s=>$(s)?.disabled,d);if(dis)continue;await page.click(d);await page.waitForTimeout(900);r=await rat();check(ok(r),'navigation '+d+' : ratio respecté ('+(r&&r.n)+')',JSON.stringify(r));}
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_nav.png'});
 // rotation / redimensionnement
 await page.setViewportSize({width:opt.viewport.height,height:opt.viewport.width});await page.waitForTimeout(500);r=await rat();check(ok(r)&&r.h<=opt.viewport.width,'après rotation : ratio respecté et image dans l’écran',JSON.stringify(r));
 const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics||[]).find(p=>/separer couper/.test(p.kw||''));return !!(t&&t.steps.some(s=>s.s65));});check(h,'aide : étape V2.65 dans « Séparer une tranche »');
 const v=await page.evaluate(()=>VERSION);check(v>='2.65','version 2.65',v);
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20});
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
