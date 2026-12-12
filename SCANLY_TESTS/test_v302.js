// V3.02 : onglet Séries : seulement les séries dont on possède au moins 2 livres ; collections d'éditeur numérotées écartées ; groupes masqués listés en bas.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
let run=async function(name,opt){
 console.log('— '+name);
 const T=await start(opt);const {page}=T;
 await T.open(APP,300);
 await page.evaluate(async()=>{const c=await newCase('Salon',4);const B=(o,r,p)=>newBook({...o,caseId:c.id,row:r,position:p});
  const L=[
   B({title:'Astérix et Cléopâtre',author:'Goscinny',series:'Astérix',volume:6,wish:true},1,1),               // seulement un souhait
   B({title:'Amazing Spider-Man',author:'Nick Spencer',series:'Amazing Spider-Man',volume:1},1,2),              // un seul livre
   ...[2667,3125,2954,3401,2810,3022,2788].map((n,i)=>B({title:'Roman '+n,author:'Auteur '+i,series:'Aventure Secrète',volume:n},2,i+1)), // numéros de collection
   ...[1,2,4].map((n,i)=>B({title:'Blacksad '+n,author:'Canales',series:'Blacksad',volume:n},3,i+1)),        // vraie série
   B({title:'Tintin au Tibet',author:'Hergé',series:'Tintin'},4,1),B({title:'Les Bijoux',author:'Hergé',series:'Tintin'},4,2), // 2 livres sans numéro
   B({title:'Harry Potter 1',author:'Rowling',series:'Harry Potter',volume:1},4,3),B({title:'Harry Potter 1 bis',author:'Rowling',series:'Harry Potter',volume:1},4,4)]; // 2 exemplaires du même tome
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);
  localStorage.setItem('scanly_series',JSON.stringify({'asterix':{total:40,status:'en cours'},'aventure secrete':{total:1,status:'terminée'}}));});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>10);await page.waitForTimeout(800);
 await page.evaluate(()=>setView('series'));await page.waitForTimeout(600);
 const R=await page.evaluate(()=>({cards:[...document.querySelectorAll('#v-series .scard .sh b')].map(b=>b.textContent),
   hid:[...document.querySelectorAll('#v-series .hid302 li')].map(l=>l.textContent.replace(/\s+/g,' ').trim()),
   stat:document.querySelector('#v-series .stat b')?.textContent,open:document.querySelector('#v-series .hid302')?.open,
   groups:seriesGroups().map(s=>s.name),bl:(()=>{const s=seriesGroups().find(s=>s.name==='Blacksad');return s&&s.own.size+'/'+s.max;})()}));
 check(JSON.stringify(R.cards)==='["Blacksad","Tintin"]','seules les vraies séries (≥ 2 livres possédés) sont affichées',JSON.stringify(R.cards));
 check(R.stat==='2','compteur « séries » = 2',R.stat);
 check(R.bl==='3/4','Blacksad 3/4 inchangé',R.bl);
 check(R.hid.some(t=>/Astérix.*souhaits/.test(t)),'Astérix (souhait seul) masqué, raison donnée',R.hid.join(' | '));
 check(R.hid.some(t=>/Amazing Spider-Man.*un seul livre/.test(t)),'série d’un seul livre masquée');
 check(R.hid.some(t=>/Aventure Secrète.*collection/.test(t)),'collection numérotée (n° 2 667…) masquée');
 check(R.hid.some(t=>/Harry Potter.*un seul livre/.test(t)),'2 exemplaires du même tome = 1 livre');
 check(R.open===false,'liste « Masquées » repliée par défaut');
 check(JSON.stringify(R.groups)==='["Blacksad","Tintin"]','IA (tomes parus, nouveautés) : seulement les vraies séries');
 if(OUT){await page.evaluate(()=>{document.documentElement.dataset.mode29='dark';const d=document.querySelector('#v-series .hid302');d.open=true;d.scrollIntoView({block:'end'});document.querySelectorAll('.toast,#toast').forEach(t=>t.style.visibility='hidden');});await page.waitForTimeout(300);
   await page.screenshot({path:OUT+'/series_masquees_'+name+'.png'});await page.evaluate(()=>document.querySelector('#v-series .hid302').open=false);}
 // un appui sur un nom masqué ouvre le livre
 await page.evaluate(()=>{const d=document.querySelector('#v-series .hid302');d.open=true;});
 const sel='#v-series .hid302 li:has-text("Spider-Man") .lk302';
 if(opt.ctxOpts?.hasTouch)await page.tap(sel);else await page.click(sel);await page.waitForTimeout(900);
 check(await page.evaluate(()=>{const b=books.find(x=>x.id===NAV.cur);return !!b&&b.series==='Amazing Spider-Man';}),'appui sur un nom masqué : la fiche du livre s’ouvre');
 // on ajoute un 2e Spider-Man : la série apparaît
 await page.evaluate(async()=>{if(typeof closeDrawer==='function')closeDrawer();const r=books.find(b=>b.series==='Amazing Spider-Man');const b=newBook({title:'Amazing Spider-Man 2',author:'Nick Spencer',series:'Amazing Spider-Man',volume:2,caseId:r.caseId,row:1,position:3});books.push(b);await DB.putMany('books',[b]);setView('series');renderSeries();});
 await page.waitForTimeout(400);
 check(await page.evaluate(()=>[...document.querySelectorAll('#v-series .scard .sh b')].some(b=>b.textContent==='Amazing Spider-Man')),'2e livre ajouté : la série apparaît');
 check(await page.evaluate(()=>books.length)===17,'aucune donnée supprimée');
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>p.k302&&p.v.includes('3.02')&&p.steps.some(s=>s.s302))),'aide « Séries et tomes manquants » mise à jour');
 check(await page.evaluate(()=>steps41().some(s=>/2 livres possédés/.test(s.x||''))),'visite guidée mise à jour');
 check(await page.evaluate(()=>VERSION)>='3.02','version 3.02');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
const ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 await run('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:24,bottom:20}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
