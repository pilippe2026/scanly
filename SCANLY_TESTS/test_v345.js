// V3.45 : défis pour tous — défis selon l'âge du lecteur actif (enfant = étoiles, 11–17 ans = séries/genres,
// adulte = défis V3.40), défi familial dès 2 lecteurs, tutoiement pour les moins de 18 ans.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);await w(600);
  check(await page.evaluate(()=>VERSION>='3.45'),'version ≥ 3.45');
  const Y=String(new Date().getFullYear());
  await page.evaluate(async Y=>{const c=await newCase('Salon',2);curCase=c.id;const L=[];
   const mk=(o,i)=>Object.assign(newBook({title:'Livre '+i,author:'A',caseId:c.id,row:1,position:i+1}),o);
   L.push(mk({status:'Lu',readDate:Y+'-03-02',pages:450,genre:'Policier',rating:4},0));
   L.push(mk({status:'Lu',readDate:Y+'-03-10',pages:300,genre:'Fantasy',readers27:{'Léa':{status:'Lu',date:Y+'-04-01'}}},1));
   for(let i=0;i<3;i++)L.push(mk({series:'Saga',volume:i+1,type:'Manga',genre:i?'':'Aventure',pages:100,readers27:{'Léa':{status:'Lu',date:Y+'-0'+(5+i)+'-01'}}},2+i));
   L.push(mk({pages:120,type:'BD',genre:'Humour',series:'Saga',volume:4},5));
   books.push(...L);await DB.putMany('books',L);renderAll();localStorage.removeItem('scanly_defis340');setView('reads');},Y);
  await w(600);
  const ids=()=>page.evaluate(()=>({all:$$('#df340 .dfg340 .dfc340').map(e=>e.dataset.df340).join(','),ok:$$('#df340 .dfg340 .dfc340.ok').map(e=>e.dataset.df340).sort().join(','),h:$('#df340 h3')?.textContent||'',hint:$('#df340 .hint')?.textContent||'',fam:!!$('#fam345')}));
  // 1. Adulte, un seul lecteur : défis V3.40 inchangés, pas de défi familial, vouvoiement
  let d=await ids();
  check(d.all==='first,month,pages,genres,big,series,bulles,critic'&&!d.fam,'adulte : les 8 défis de la V3.40, pas de défi familial',JSON.stringify(d));
  check(/vos amis/.test(d.hint),'adulte : vouvoiement',d.hint);
  // 2. 15–17 ans : défis séries/genres et tutoiement
  await page.evaluate(()=>{AGE340.set('teen');reads327();});await w(300);
  d=await ids();
  check(d.all==='first,month,serie5,series,genres,bulles,pages,critic','15–17 ans : défis séries, genres, BD/mangas',d.all);
  check(/tes amis/.test(d.hint)&&/Lis 5 tomes/.test(await page.textContent('#df340')),'15–17 ans : tutoiement',d.hint);
  check(await page.evaluate(()=>{const S=JSON.parse(localStorage.getItem('scanly_defis340')||'{}');return Object.keys(S).some(k=>/\|Moi\|teen$/.test(k));}),'15–17 ans : défis mémorisés à part');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_ado.png'});
  await page.evaluate(()=>{AGE340.set('adult');});
  // 3. Famille : Léa (profil enfant) devient la lectrice active
  await page.evaluate(()=>{localStorage.setItem('scanly_readers27',JSON.stringify(['Moi','Léa']));localStorage.setItem('scanly_prof339',JSON.stringify({'Léa':{av:'🦊',kid:true}}));localStorage.setItem('scanly_who339','Léa');reads339();});await w(400);
  d=await ids();
  check(/Mes étoiles/.test(d.h)&&d.all.startsWith('k1,k3,k10,k20,kbd,kser,kgen,knote'),'enfant : « Mes étoiles » et 8 petits défis',JSON.stringify(d));
  check(d.ok==='k1,k3,kbd,kser','enfant : défis calculés sur les lectures de Léa',d.ok);
  const f=await page.evaluate(()=>({t:$('#fam345')?.textContent||'',ok:$$('#fam345 .dfc340.ok').map(e=>e.dataset.df340).join(',')}));
  check(/Défi familial/.test(f.t)&&/6 \/ 20/.test(f.t)&&/Moi\s*2/.test(f.t)&&/Léa\s*4/.test(f.t),'défi familial : 6 / 20 livres, part de chacun',f.t.replace(/\s+/g,' ').slice(0,160));
  check(f.ok==='famS','« Lecture partagée » réussie (Livre 1 lu par Moi et Léa)',f.ok);
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_enfant.png'});
  // 4. Léa finit un 4e livre → nouvelle étoile qui s'envole
  await page.evaluate(async Y=>{const b=books.find(x=>x.title==='Livre 5');b.readers27={'Léa':{status:'Lu',date:Y+'-08-01'}};await saveBook(b);check340();},Y);await w(200);
  const st=await page.evaluate(()=>({pop:!!document.querySelector('.pop337'),msg:(document.querySelector('#toast')?.textContent||'')+JSON.stringify(MSG326.tips)}));
  check(st.pop&&/Nouvelle étoile/.test(st.msg),'enfant : un défi réussi = une étoile qui s’envole',JSON.stringify(st).slice(0,200));
  // 5. Carte de lecture de Léa (tutoiement)
  await page.evaluate(()=>{$('#toast')?.classList.remove('on');reads339();});await w(300);
  await page.click('#card340');await w(2500);
  check(await page.evaluate(()=>/tes livres lus/.test($('#mbox .card340')?.textContent||'')&&!!$('#cardImg340')),'carte de lecture : image + texte au tutoiement');
  await page.evaluate(()=>closeModal());await w(300);
  // 6. Retour à l'adulte : défis adultes, défi familial visible
  await page.evaluate(()=>{localStorage.removeItem('scanly_who339');reads339();});await w(300);
  d=await ids();check(d.all==='first,month,pages,genres,big,series,bulles,critic'&&d.fam&&/vos amis/.test(d.hint),'premier lecteur adulte : ses défis + défi familial',JSON.stringify(d));
  // 7. Aide et visite guidée
  if(name==='PC'){const h=await page.evaluate(()=>({a:themes51().flatMap(t=>t.topics||[]).some(p=>p.k345&&p.v.includes('3.45')),v:steps41().some(s=>s.s327&&/défis adaptés/.test(s.x))}));
   check(h.a&&h.v,'aide « ? » : sujet V3.45 ; visite : étape Mes lectures',JSON.stringify(h));}
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);})();
