// V2.54 : fenêtres plein écran sous l'encoche / Dynamic Island (iPhone portrait et paysage, iPad, PC).
// L'encoche est simulée (Chromium renvoie 0 pour env(safe-area-inset-*)) : option safe du harness.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const SCREENS=[
 ['Agrandir la tranche',`openLoupe(B)`],
 ['Corriger sur la photo d’origine',`openOrigin(B,{integrated:true})`],
 ['Ajuster le détourage',`openBookTool(B,'quad')`],
 ['Couverture',`openCoverTool(B)`],
 ['Dos du livre',`openBackTool22(B)`],
 ['Paramètres',`openSettings()`],
 ['Scanner',`openScan()`],
 ['Imports',`openImports()`],
 ['Prêts',`openLoans29()`],
 ['Profil',`openProfile29()`],
 ['Ajouter',`openAdd29()`],
];
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe,full){
 console.log('— '+name);
 const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Chambre',3);const cv=document.createElement('canvas');cv.width=600;cv.height=400;const g=cv.getContext('2d');g.fillStyle='#345';g.fillRect(0,0,600,400);g.fillStyle='#e8a040';g.fillRect(100,20,40,360);const photo=cv.toDataURL('image/jpeg');
  const sp=document.createElement('canvas');sp.width=40;sp.height=360;const sg=sp.getContext('2d');sg.fillStyle='#e8a040';sg.fillRect(0,0,40,360);const im=sp.toDataURL('image/jpeg');
  const imp={id:'imp_t54',date:new Date().toISOString(),caseId:c.id,count:6,photos:[photo],hd:[photo]};await DB.put('imports',imp);imports.push(imp);
  const L=[];for(let p=1;p<=6;p++)L.push(newBook({title:'Techniques de visualisation créatrice '+p,author:'Shakti Gawain',caseId:c.id,row:1,position:p,spineImg:im,quad:[[.17,.05],[.23,.05],[.23,.95],[.17,.95]],srcRef:{imp:imp.id,pi:0}}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1500);
 const vw=await page.evaluate(()=>({w:innerWidth,h:innerHeight}));
 for(const [label,code] of SCREENS){
  await page.evaluate(()=>{modalLeaveGuard=null;try{closeModal();}catch(e){}$('#editor')?.classList.remove('on');});
  await page.evaluate(()=>openBook(books[2].id));await page.waitForTimeout(500);
  const err=await page.evaluate(async c=>{try{const B=books[2];await eval(c);return '';}catch(e){return String(e);}},code);await page.waitForTimeout(700);
  const r=await page.evaluate(()=>{const m=$('#modal.on #mbox');if(!m)return null;const x=m.querySelector('.dhead .x'),xb=x?.getBoundingClientRect(),mb=m.getBoundingClientRect();
   const hit=xb?document.elementFromPoint(xb.left+xb.width/2,xb.top+xb.height/2):null;
   return {xTop:xb&&Math.round(xb.top),xRight:xb&&Math.round(xb.right),xW:xb&&Math.round(xb.width),hit:!!(hit&&x.contains(hit)),mbH:Math.round(mb.height),mbW:Math.round(mb.width)};});
  if(!r){check(false,label+' : fenêtre ouverte',err);continue;}
  const ok=r.xTop>=safe.top&&r.xRight<=vw.w-(safe.right||0)&&r.hit&&r.xW>=(full?44:20);
  check(ok,label+' : ✕ sous la barre d\'état et touchable',JSON.stringify(r));
  if(full)check(r.mbH===vw.h&&r.mbW===vw.w,label+' : plein écran',r.mbW+'x'+r.mbH);
  if(label==='Agrandir la tranche'){const l=await page.evaluate(()=>{const W=$('#lpW').getBoundingClientRect(),p=$('.lp54-hint').getBoundingClientRect();return {wTop:Math.round(W.top),wBot:Math.round(W.bottom),hBot:Math.round(p.bottom),hint:$('.lp54-hint').textContent};});
   if(full)check(l.hBot>=vw.h-safe.bottom-40&&l.hBot<=vw.h-safe.bottom+1,'tranche : image sur toute la hauteur, aide en bas sans vide',JSON.stringify(l));
   const touch=!!opt.ctxOpts?.hasTouch;check(touch?/Pincez/.test(l.hint):/Molette/.test(l.hint),'tranche : aide adaptée ('+(touch?'tactile':'souris')+')',l.hint);
   if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_tranche.png'});}
  if(label==='Corriger sur la photo d’origine'&&OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_origine.png'});
 }
 // retouche de photo du scan (#editor)
 await page.evaluate(()=>{modalLeaveGuard=null;try{closeModal();}catch(e){}});
 await page.evaluate(async()=>{openScan();const cv=document.createElement('canvas');cv.width=800;cv.height=600;cv.getContext('2d').fillRect(0,0,800,600);shots.push(cv.toDataURL('image/jpeg'));await openEditor(shots.length-1);});await page.waitForTimeout(500);
 const e=await page.evaluate(()=>{const b=[...$$('#editor button')].filter(x=>x.offsetParent).map(x=>x.getBoundingClientRect());return {top:Math.round(Math.min(...b.map(r=>r.top))),bot:Math.round(Math.max(...b.map(r=>r.bottom))),n:b.length};});
 check(e.n>0&&e.top>=safe.top&&e.bot<=vw.h-(safe.bottom||0),'retouche photo : boutons hors encoche et barre d\'accueil',JSON.stringify(e));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_retouche.png'});
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34},true);
 await run('iPhone paysage',{viewport:{width:852,height:393},ctxOpts:{hasTouch:true,isMobile:true}},{top:0,bottom:21,left:59,right:59},true);
 await run('iPhone Pro Max paysage',{viewport:{width:932,height:430},ctxOpts:{hasTouch:true,isMobile:true}},{top:0,bottom:21,left:59,right:59},true);
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20},true);
 await run('iPad paysage',{viewport:{width:1180,height:820},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20},false);
 await run('PC',{viewport:{width:1440,height:900}},{top:0,bottom:0},false);
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
