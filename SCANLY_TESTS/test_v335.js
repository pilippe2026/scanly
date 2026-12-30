// V3.35 : 1) « À vérifier » : « À traiter » sans les livres seulement sans couverture (puce à part) ;
// 2) bouton ✦ « IA » libellé sur iPhone / iPad, en-tête sans débordement ; 3) Liste en tableau : colonnes vides masquées.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['iPhone SE',{viewport:{width:320,height:640},ctxOpts:{isMobile:true,hasTouch:true}}],['iPad',{viewport:{width:820,height:1180},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');});
  await T.open(APP,800);
  if(name==='iPhone')check(await page.evaluate(()=>VERSION>='3.35'),'version ≥ 3.35');
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;const L=[];
   for(let i=0;i<6;i++)L.push(newBook({title:'Livre '+i,author:'Auteur '+i,caseId:c.id,row:1,position:i+1}));
   L.push(newBook({title:'',unknown:true,caseId:c.id,row:2,position:1}));
   books.push(...L);await DB.putMany('books',L);renderAll();});
  // 1. À vérifier
  await page.evaluate(()=>setView('review'));await w(400);
  const r=await page.evaluate(()=>({chips:$$('#v-review [data-f72]').map(b=>b.dataset.f72+':'+b.querySelector('b').textContent).join(' '),lab:$('#v-review [data-f72="all"]').textContent,badge:$('#v-review h2 .badge').textContent,cards:$$('#v-review .rv72-card').length,hint:$('#v-review .cv335')?.textContent||''}));
  check(/all:1/.test(r.chips)&&/cover:7/.test(r.chips)&&r.badge==='1'&&/À traiter/.test(r.lab),'« À traiter » = 1 (non reconnu), « Sans couverture » = 7',JSON.stringify(r));
  check(r.cards===1&&/7 livres sans couverture/.test(r.hint),'un seul livre à traiter + rappel des couvertures',JSON.stringify(r));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_averifier.png'});
  await page.click('#v-review [data-f72="cover"]');await w(300);
  check(await page.evaluate(()=>$$('#v-review .rv72-card').length)===7,'puce « Sans couverture » : les 7 livres');
  if(name.startsWith('iPhone')){await page.evaluate(()=>{closeModal&&closeModal();});await page.click('#tabs29 [data-tab=more]');await w(400);
   const m=await page.evaluate(()=>$('#mo325Rev')?.innerText.replace(/\s+/g,' ')||'');
   check(/1 livre : doublons, non reconnus, incertains · 7 sans couverture/.test(m),'menu Plus : urgent et couvertures séparés',m);
   await page.evaluate(()=>closeModal());await w(300);}
  // 2. bouton IA
  const h=await page.evaluate(()=>{const a=$('#hAI'),r=a.getBoundingClientRect(),hd=$('header');return {vis:r.width>0,txt:a.innerText.replace(/\s+/g,' ').trim(),right:r.right<=innerWidth+1,over:hd.scrollWidth-hd.clientWidth};});
  if(name==='iPhone'||name==='iPad')check(h.vis&&/IA/.test(h.txt)&&h.right&&h.over<=1,'bouton ✦ « IA » visible, en-tête sans débordement',JSON.stringify(h));
  else check(h.vis&&h.right&&h.over<=1,'en-tête sans débordement',JSON.stringify(h));
  // 3. Liste en tableau
  await page.evaluate(()=>setView('list'));await w(400);
  const t=await page.evaluate(()=>{const t=$('#tlist');if(t.classList.contains('cards325'))return {cards:true};const th=[...t.querySelectorAll('th')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.textContent);return {th};});
  if(!t.cards){check(!t.th.includes('Genre')&&!t.th.includes('Éditeur')&&t.th.includes('Prix')&&!t.th.includes('Série')&&t.th.includes('Titre')&&t.th.includes('Auteur'),'colonnes vides masquées, prix toujours affiché (V4.69)',t.th.join('|'));
   await page.evaluate(async()=>{const b=books[0];b.genre='Policier';await saveBook(b);renderAll();});await w(300);
   check(await page.evaluate(()=>[...$$('#tlist th')].some(e=>e.textContent==='Genre'&&getComputedStyle(e).display!=='none')),'la colonne Genre revient dès qu’un livre a un genre différent de son type');
   if(OUT)await page.screenshot({path:OUT+'_'+name+'_liste.png'});}
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);})();
