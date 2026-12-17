// V3.34 : corrections issues de la critique de la V3.33.
// 1) « N livres n'ont pas de couverture » : jamais par-dessus une autre vue, seulement dans « À vérifier » ;
// 2) Mes lectures : livres « Lu » sans date signalés + « Les compter en AAAA » (↶ annule) ;
// 3) Séries : tomes en texte comptés, « N tomes » quand le total est inconnu ; fiche sans « position ? » ;
// 4) pastille ↶ : libellé précis, ne couvre ni couverture ni bouton.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');});
  await T.open(APP,800);
  check(await page.evaluate(()=>VERSION>='3.34'),'version ≥ 3.34');
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;const L=[];
   for(let i=1;i<=3;i++)L.push(newBook({title:'Astérix '+i,series:'Astérix',volume:String(i),author:'Goscinny',caseId:c.id,row:1,position:i,status:'Lu'}));
   L.push(newBook({title:'Germinal',author:'Zola',caseId:c.id,row:2,status:'Lu',readDate:'2025-03-01'}));
   L.push(newBook({title:'Nana',author:'Zola',caseId:c.id,row:2,position:2,status:'À lire'}));
   books.push(...L);await DB.putMany('books',L);renderAll();});
  // 1. proposition de couvertures
  await page.evaluate(()=>{localStorage.removeItem('scanly_cov69_offer');try{offer69();}catch(e){}});await w(600);
  check(await page.evaluate(()=>!document.querySelector('body > #offer69')),'aucune carte « sans couverture » flottante');
  await page.evaluate(()=>setView('review'));await w(500);
  const of=await page.evaluate(()=>{const o=$('#offer69');return o?{t:o.innerText,inRev:!!o.closest('#v-review'),pos:getComputedStyle(o).position}:null;});
  check(of&&of.inRev&&of.pos!=='fixed'&&/5 livres/.test(of.t),'proposition dans « À vérifier », en haut de la liste',JSON.stringify(of));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_averifier.png'});
  await page.click('#offer69 [data-o69="no"]');await w(300);
  check(await page.evaluate(()=>!$('#offer69')&&!!localStorage.getItem('scanly_cov69_offer')),'« Plus tard » : la proposition disparaît');
  await page.evaluate(()=>{REVIEW18.filter='cover';renderReviewQueue18();});await w(200);
  check(await page.evaluate(()=>!$('#offer69')&&!!$('#rc95')),'puce « Sans couverture » : bouton de recherche en masse (V2.95) inchangé');
  await page.evaluate(()=>{REVIEW18.filter='all';});
  // 2. Mes lectures
  const y=String(new Date().getFullYear());
  await page.evaluate(()=>setView('reads'));await w(500);
  const r0=await page.evaluate(()=>({nd:$('#v-reads .nd334')?.innerText||'',n:$('#v-reads .rv327-goal .rv327-big b')?.textContent}));
  check(/^3 livres « Lu » sans date/.test(r0.nd)&&r0.n==='0','3 livres « Lu » sans date signalés',JSON.stringify(r0));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_lectures.png'});
  await page.evaluate(()=>{window.ask312=async()=>true;});
  await page.click('#rvNoDate334');await w(600);
  const r1=await page.evaluate(()=>({nd:!!$('#v-reads .nd334'),n:$('#v-reads .rv327-goal .rv327-big b')?.textContent,d:books.filter(b=>/^Astérix/.test(b.title)).map(b=>b.readDate)}));
  check(!r1.nd&&r1.n==='3'&&r1.d.every(d=>d&&d.startsWith(y)),'« Les compter en '+y+' » : 3 livres lus cette année',JSON.stringify(r1));
  await page.evaluate(()=>J70.undo());await w(700);
  check(await page.evaluate(()=>books.filter(b=>/^Astérix/.test(b.title)).every(b=>!b.readDate)),'↶ annule les dates ajoutées');
  // 3. Séries
  await page.evaluate(()=>setView('series'));await w(400);
  const s=await page.evaluate(()=>({pc:$('#v-series .pc')?.textContent,miss:document.querySelectorAll('#v-series .vol.miss').length,own:document.querySelectorAll('#v-series .vol.own').length,txt:$('#v-series').innerText}));
  check(s.pc==='3 tomes'&&s.miss===0&&s.own===3&&!/total inconnu/.test(s.txt),'Séries : tomes « 1 », « 2 », « 3 » comptés, « 3 tomes » sans total',JSON.stringify({pc:s.pc,miss:s.miss,own:s.own}));
  // fiche : pas de « position ? »
  await page.evaluate(()=>openBook(books.find(b=>b.title==='Germinal').id));await w(900);
  check(await page.evaluate(()=>!/position \?/.test($('#drawer').innerText)),'fiche : plus de « position ? »');
  await page.evaluate(()=>{bookDirty=false;closeDrawer();});await w(400);
  // 4. pastille ↶
  await page.evaluate(()=>setView('cat'));await w(400);
  await page.evaluate(async()=>{J70.gesture('',0);const b=books.find(x=>x.title==='Nana');b.rating=4;await saveBook(b);renderAll();});await w(900);
  const p=await page.evaluate(()=>{const f=$('#undo70');if(!f||!f.classList.contains('on'))return null;const r=f.getBoundingClientRect();f.style.pointerEvents='none';
    const hit=[];for(const fx of [.1,.5,.9])for(const fy of [.2,.8]){const el=document.elementFromPoint(r.left+r.width*fx,r.top+r.height*fy);if(el&&el.closest('.bk,.cover,button,[data-open],[data-id]'))hit.push(el.className||el.tagName);}
    f.style.pointerEvents='';return {t:f.innerText.replace(/\s+/g,' '),hit};});
  check(p&&/Annuler : « Nana »/.test(p.t),'pastille : « Annuler : « Nana » »',JSON.stringify(p));
  check(p&&!p.hit.length,'pastille : ne couvre ni couverture ni bouton',JSON.stringify(p&&p.hit));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_pastille.png'});
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);})();
