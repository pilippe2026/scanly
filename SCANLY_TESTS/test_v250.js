// V2.50 : tranches plus nettes (stockage 720 px, redécoupe depuis la photo d'origine, fiche) + livre qui sort de la bibliothèque.
const {start,check,failures}=require('./harness');const APP=process.argv[2],SHOT=process.argv[3]||'';
const seed=async page=>{await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');
  const c=await newCase('Salon',3),c2=await newCase('Bureau',2);
  // photo d'origine 2200 px : 10 tranches avec texte
  const P=document.createElement('canvas');P.width=2200;P.height=1650;const x=P.getContext('2d');x.fillStyle='#ddd';x.fillRect(0,0,2200,1650);
  for(let i=0;i<10;i++){x.fillStyle=['#7a2a30','#234','#284'][i%3];x.fillRect(200+i*120,200,60,1250);x.save();x.translate(245+i*120,1420);x.rotate(-Math.PI/2);x.fillStyle='#fff';x.font='bold 34px serif';x.fillText('TROLLS DE TROY '+(i+1)+' · ARLESTON',0,0);x.restore();}
  const hd=P.toDataURL('image/jpeg',.85),imp={id:'imp_t49',date:new Date().toISOString(),caseId:c.id,count:10,photos:[hd],hd:[hd]};await DB.put('imports',imp);imports.push(imp);
  const img=await srcToImg(hd),L=[];
  for(let i=0;i<10;i++){const Q=[[200+i*120,200],[260+i*120,200],[260+i*120,1450],[200+i*120,1450]];const low=extractQuad(img,Q,300);   // tranche « ancienne » : 300 px
    L.push(newBook({title:'Trolls '+(i+1),series:'Trolls de Troy',volume:i+1,author:'Arleston',type:'BD',caseId:c.id,row:2,position:i+1,spineImg:low.crop,color:low.color,quad:quadNorm(Q,img),srcRef:{imp:imp.id,pi:0},wU:14,hU:180}));}
  for(let p=1;p<=8;p++)L.push(newBook({title:'Roman '+p,author:'B',caseId:c.id,row:1,position:p}));
  for(let p=1;p<=6;p++)L.push(newBook({title:'Essai '+p,author:'C',caseId:c2.id,row:1,position:p}));
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});};
const reload=async page=>{await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(2500);};
(async()=>{
 // 1. stockage : un nouveau détourage garde jusqu'à 720 px
 {const T=await start();const {page}=T;await T.open(APP,300);
  const r=await page.evaluate(async()=>{const c=document.createElement('canvas');c.width=600;c.height=1400;const x=c.getContext('2d');x.fillStyle='#345';x.fillRect(0,0,600,1400);const img=await srcToImg(c.toDataURL('image/jpeg',.9));
   const a=await srcToImg(extractQuad(img,[[100,100],[150,100],[150,1300],[100,1300]]).crop),b=await srcToImg(spineData(img,[70,160,930,250]).crop);return {v:VERSION,eq:a.naturalHeight,sd:b.naturalHeight,S:SPINE_H};});
  check(parseFloat(r.v)>=2.5,'version 2.50 ou plus affichée',r.v);
  check(r.eq===720&&r.sd===720,'tranche enregistrée en 720 px (au lieu de 340 / 280)',JSON.stringify(r));
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 // 2. redécoupe des anciennes tranches + 3. livre qui sort, sur PC / iPad / iPhone
 for(const [nom,vp,touch] of [['PC',{width:1440,height:900},false],['iPad',{width:820,height:1180},true],['iPhone',{width:390,height:844},true]]){
  console.log(` Écran ${nom}`);
  const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(APP,300);await seed(page);await reload(page);
  if(nom==='PC'){
   const s=await page.evaluate(async()=>{const before=await Promise.all(books.filter(b=>b.spineImg).map(async b=>(await srcToImg(b.spineImg)).naturalHeight));
     const kb0=books.filter(b=>b.spineImg).reduce((t,b)=>t+b.spineImg.length,0);
     openSettings();await new Promise(r=>setTimeout(r,300));const btn=$('#pSharp49');if(!btn)return {btn:false};btn.click();
     for(let i=0;i<60&&!/plus nette|meilleure/.test($('#toast')?.textContent||'');i++)await new Promise(r=>setTimeout(r,200));
     const after=await Promise.all(books.filter(b=>b.spineImg).map(async b=>(await srcToImg(b.spineImg)).naturalHeight));const kb1=books.filter(b=>b.spineImg).reduce((t,b)=>t+b.spineImg.length,0);
     const dims=books.filter(b=>b.spineImg).every(b=>b.wU===14&&b.hU===180);closeModal();
     const stored=await DB.all?null:null;return {btn:true,before,after,kb0:Math.round(kb0*.75/1024),kb1:Math.round(kb1*.75/1024),dims,toast:$('#toast')?.textContent};});
   check(s.btn,'bouton « Rendre les tranches plus nettes » dans les Paramètres');
   check(s.after&&s.after.every(h=>h===720)&&s.before.every(h=>h===300),'anciennes tranches redécoupées en 720 px depuis la photo d\'origine',JSON.stringify(s.before?.slice(0,2))+' → '+JSON.stringify(s.after?.slice(0,2))+' ; poids '+s.kb0+' Ko → '+s.kb1+' Ko pour 10 tranches');
   check(s.dims,'taille des livres inchangée');
   const s2=await page.evaluate(async()=>{$('#toast').textContent='';openSettings();await new Promise(r=>setTimeout(r,300));$('#pSharp49').click();for(let i=0;i<40&&!/meilleure|plus nette/.test($('#toast')?.textContent||'');i++)await new Promise(r=>setTimeout(r,200));closeModal();return $('#toast')?.textContent;});
   check(/meilleure/.test(s2||''),'second passage : rien à refaire',s2);
   await reload(page);
   const p=await page.evaluate(async()=>(await srcToImg(books.find(b=>b.title==='Trolls 3').spineImg)).naturalHeight);check(p===720,'tranche améliorée conservée après rechargement',p);
  }
  // fiche : vignette plus grande, livre sans couverture tourné vers la tranche
  const f=await page.evaluate(async()=>{const b=books.find(x=>x.title==='Trolls 4');openBook(b.id);await new Promise(r=>setTimeout(r,1700));const im=$('#b3v .fc.spine'),r={height:im.offsetHeight,photo:/url\(/.test(getComputedStyle(im).backgroundImage)||!!im.querySelector('img')};
    return {h:Math.round(r.height),photo:r.photo,ry:$('#b3v').dataset.ry,tf:getComputedStyle($('#b3v .bx')).transform};});
  check(f.photo&&f.h>=150,'fiche : tranche photographiée affichée sur le livre 3D',f.h+' px, photo : '+f.photo);
  check(f.ry==='64','fiche : livre sans couverture présenté côté tranche',f.ry);
  await page.evaluate(()=>closeDrawer());await page.waitForTimeout(400);
  // livre qui sort, depuis l'onglet Liste
  await page.evaluate(()=>setView('list'));await page.waitForTimeout(300);
  const z0=await page.evaluate(()=>({z:VIEW.z,px:VIEW.px}));
  await page.evaluate(()=>openBook(books.find(x=>x.title==='Trolls 7').id));await page.waitForTimeout(900);
  const o=await page.evaluate(()=>{const el=$('#unit .book.out49'),r=el&&el.getBoundingClientRect(),d=$('#drawer').getBoundingClientRect(),v=VP.getBoundingClientRect();
    const hidden=!r?true:(document.body.classList.contains('peek49')?r.bottom>parseFloat(getComputedStyle($('#drawer')).top)+4:r.right>innerWidth-$('#drawer').offsetWidth+4);
    return {view:($('.view.on')||{}).id,out:!!el,title:el&&books.find(b=>b.id===el.dataset.id).title,pin:!!$('#unit .pin49'),hidden,inV:r&&r.top>=v.top-2&&r.left>=v.left-2,peek:document.body.classList.contains('peek49'),z:VIEW.z.toFixed(2),tf:el&&getComputedStyle(el).transform};});
  check(o.view==='v-lib'&&o.out&&o.title==='Trolls 7'&&o.pin,'depuis la Liste : la pièce s\'affiche et le livre sort de l\'étagère',JSON.stringify(o));
  check(!o.hidden&&o.inV,'le livre sorti est visible '+(o.peek?'au-dessus de la fiche':'à côté de la fiche'));
  check(o.peek===(vp.width<=900),'iPhone / iPad portrait : fiche abaissée pour voir la pièce');
  if(SHOT)await page.screenshot({path:SHOT+'_'+nom+'_sortie.png'});
  // navigation vers un livre d'un autre meuble
  const n=await page.evaluate(async()=>{openBook(books.find(x=>x.title==='Essai 3').id,false,true);await new Promise(r=>setTimeout(r,700));const el=$('#unit .book.out49');return {n:$$('#unit .book.out49').length,t:el&&books.find(b=>b.id===el.dataset.id).title,cur:cases.find(c=>c.id===curCase)?.name};});
  check(n.n===1&&n.t==='Essai 3'&&n.cur==='Bureau','livre d\'un autre meuble : le bon meuble s\'affiche, un seul livre sorti',JSON.stringify(n));
  // fermeture : retour à l'onglet d'avant, livre rangé, même meuble et même zoom
  await page.click('#dClose');await page.waitForTimeout(700);
  const c=await page.evaluate(()=>({view:($('.view.on')||{}).id,out:$$('#unit .book.out49').length,pin:$$('#unit .pin49').length,cur:cases.find(c=>c.id===curCase)?.name,z:VIEW.z,peek:document.body.classList.contains('peek49')}));
  check(c.view==='v-list'&&!c.out&&!c.pin&&c.cur==='Salon'&&Math.abs(c.z-z0.z)<1e-6&&!c.peek,'fermeture : livre rangé, retour à la Liste, meuble et zoom d\'origine',JSON.stringify(c));
  // depuis la pièce : le livre sort, et « Voir dans la pièce » reste dans la pièce
  await page.evaluate(()=>setView('lib'));await page.waitForTimeout(300);
  await page.evaluate(()=>openBook(books.find(x=>x.title==='Roman 2').id));await page.waitForTimeout(700);
  const q=await page.evaluate(()=>!!$('#unit .book.out49'));check(q,'ouvert depuis la pièce : le livre sort aussi');
  await page.evaluate(()=>closeDrawer());await page.waitForTimeout(400);
  await page.evaluate(()=>setView('catalog'));await page.waitForTimeout(200);
  await page.evaluate(()=>openBook(books.find(x=>x.title==='Roman 5').id));await page.waitForTimeout(600);
  await page.evaluate(()=>$('#bLoc').click());await page.waitForTimeout(900);
  const l=await page.evaluate(()=>({view:($('.view.on')||{}).id,loc:!!$('#unit .book.locate20'),dr:$('#drawer').classList.contains('on')}));
  check(l.view==='v-lib'&&l.loc&&!l.dr,'« Voir dans la pièce » : reste dans la pièce (pas de retour au Catalogue)',JSON.stringify(l));
  // souhait (pas de place) : rien ne bouge
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
