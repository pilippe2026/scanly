// V2.64 : le livre 3D (fiche + zoom) respecte les proportions des photos de tranche et de couverture.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe){
 console.log('— '+name);const touch=!!opt.ctxOpts?.hasTouch;
 const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);
  const mk=(w,h,col,txt)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(w*.25,h*.1,w*.5,h*.05);g.strokeStyle='#000';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2);return cv.toDataURL('image/jpeg',.9);};
  const L=[newBook({title:'Trolls test',author:'Arleston',type:'BD',caseId:c.id,row:1,position:1,cover:mk(300,400,'#d08020'),coverManual:true,spineImg:mk(36,900,'#c06060'),thickness:'epaisse'}),
   newBook({title:'Roman tranche seule',author:'X',caseId:c.id,row:1,position:2,spineImg:mk(80,600,'#3060a0')}),
   newBook({title:'Sans photo',author:'Y',caseId:c.id,row:1,position:3})];await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(1200);
 const geo=()=>page.evaluate(()=>{const bx=$('#b3v .bx'),s=bx.querySelector('.spine'),f=bx.querySelector('.front');return {W:parseFloat(bx.style.width),H:parseFloat(bx.style.height),D:parseFloat(s.style.width),SH:parseFloat(s.style.height),FW:parseFloat(f.style.width)};});
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Trolls test').id));await page.waitForTimeout(1500);
 let g=await geo();
 check(Math.abs(g.D/g.SH-36/900)<.012,'fiche : tranche au ratio de la photo (36×900)',JSON.stringify(g));
 check(Math.abs(g.W/g.H-.75)<.02,'fiche : couverture au ratio de la photo (3:4)',JSON.stringify(g));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_fiche.png'});
 const box=await page.evaluate(()=>{const r=$('#b3v').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});
 if(touch)await page.touchscreen.tap(box.x,box.y);else await page.mouse.click(box.x,box.y);await page.waitForTimeout(500);
 const z=await page.evaluate(()=>{const st=$('#zoom55.on .z56-stage');if(!st)return null;const bx=st.querySelector('.bx'),s=bx.querySelector('.spine'),f=bx.querySelector('.front');return {sw:parseFloat(s.style.width)-1,sh:parseFloat(s.style.height)-1,fw:parseFloat(f.style.width)-1,fh:parseFloat(f.style.height)-1,bg:s.style.background.slice(0,40)};});
 check(z&&Math.abs(z.sw/z.sh-36/900)<.012&&Math.abs(z.fw/z.fh-.75)<.02,'zoom 3D : tranche et couverture aux ratios des photos',JSON.stringify(z));
 if(z&&OUT){await page.evaluate(()=>{Z56.ry=62;Z56.rx=4;setT56($('#zoom55'));});await page.waitForTimeout(200);await page.screenshot({path:OUT+'_'+slug(name)+'_zoom_tranche.png'});}
 if(touch)await page.touchscreen.tap(20,(await page.evaluate(()=>innerHeight))-60);else await page.keyboard.press('Escape');await page.waitForTimeout(300);
 // tranche seule (pas de couverture) : épaisseur au ratio, largeur par défaut
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Roman tranche seule').id));await page.waitForTimeout(1200);g=await geo();
 check(Math.abs(g.D/g.SH-80/600)<.012&&g.W===130,'tranche seule : épaisseur au ratio, largeur standard',JSON.stringify(g));
 // sans photo : forme d'avant
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Sans photo').id));await page.waitForTimeout(800);g=await geo();
 check(g.W===130&&g.H===195&&g.D>=14&&g.D<=44,'sans photo : forme habituelle',JSON.stringify(g));
 // aide
 const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics||[]).find(p=>/zoom3d/.test(p.kw||''));return t&&t.steps.some(s=>s.s64)&&/proportions/.test(t.steps.find(s=>s.s64).x);});
 check(h,'aide : étape « proportions » dans « Voir le livre en 3D »');
 const v=await page.evaluate(()=>VERSION);check(v>='2.64','version 2.64',v);
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20});
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
