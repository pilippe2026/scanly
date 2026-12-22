// V3.59 : synchro sans perte — ce qui est modifié PENDANT un envoi, une récupération ou une fusion est gardé puis envoyé ;
// les images déjà présentes (couvertures, dos) ne sont pas retéléchargées.
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2];
(async()=>{
 const base=fakeGH();let hold=null,log=[];
 // hold(r) : renvoie une promesse à attendre avant de répondre (pour placer une modification à un moment précis)
 const gh=async r=>{const u=new URL(r.request().url()),k=r.request().method()+' '+u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/,'').replace(/[0-9a-f]{40}/,'X');log.push(k);if(hold)await hold(k);return base(r);};
 const at=(kind,fn)=>{let done=false;hold=async k=>{if(!done&&k===kind){done=true;await fn();}};return()=>{hold=null;return done;};};
 const A=await start(),B=await start({viewport:{width:390,height:844}});for(const T of [A,B]){T.st.github=gh;await T.open(APP,300);}
 const cfg=(T,d)=>T.page.evaluate(d=>{localStorage.setItem('scanly_gh_owner','moi');localStorage.setItem('scanly_gh_token','t');localStorage.setItem('scanly_sync_auto','0');localStorage.setItem('scanly_device',d);SY.branch=null;},d);
 await cfg(A,'PC');await cfg(B,'iPhone');
 const ed=(T,id,o)=>T.page.evaluate(async([id,o])=>{const b=books.find(b=>b.id===id);Object.assign(b,o);await saveBook(b);},[id,o]);
 const get=(T,id)=>T.page.evaluate(async id=>{const m=books.find(b=>b.id===id)||null,d=(await DB.all('books')).find(b=>b.id===id)||null;return {t:m&&m.title,p:m&&m.price,td:d&&d.title,pd:d&&d.price,dirty:SY.dirty,err:SY.err,cov:String(m&&m.cover||'').slice(0,10)};},id);
 const run=(T,f)=>T.page.evaluate(async f=>{await window[f]();for(let i=0;i<100&&SY.busy;i++)await new Promise(r=>setTimeout(r,50));},f);
 await A.page.evaluate(async()=>{const c=await newCase('Salon',3),cv=document.createElement('canvas');cv.width=200;cv.height=300;const x=cv.getContext('2d');
  const im=i=>{for(let k=0;k<30;k++){x.fillStyle=`hsl(${i*17+k*40},60%,50%)`;x.fillRect(k*7,k*9+i,60,40);}return cv.toDataURL('image/jpeg',.8);};
  await DB.putMany('books',[...Array(12)].map((_,i)=>newBook({id:'b'+i,title:'L'+i,author:'A',caseId:c.id,row:1,position:i+1,spineImg:im(i),cover:im(100+i)})));await load();await syncPush(true);});
 await run(B,'syncPull');check((await get(B,'b3')).cov.startsWith('blob:'),'première récupération : couvertures reçues');

 // 1. images : un seul prix changé → seul core.json est lu
 await ed(A,'b0',{price:5});await run(A,'syncPush');log=[];await run(B,'syncPull');
 let n=log.filter(k=>k==='GET /git/blobs/X').length,g=await get(B,'b0');
 check(n===1&&g.p===5&&g.cov.startsWith('blob:')&&!g.dirty,'récupération : aucune image retéléchargée (V3.58 : toutes les couvertures)',n+' lecture(s)');

 // 2. modification pendant un envoi : reste à envoyer, puis arrive sur A
 await ed(B,'b1',{price:1});let end=at('POST /git/commits',()=>ed(B,'b2',{title:'PENDANT ENVOI'}));await run(B,'syncPush');
 g=await get(B,'b2');check(end()&&g.dirty&&!g.err,'modifié pendant un envoi : encore « à envoyer »',JSON.stringify(g));
 await run(A,'syncPull');await ed(A,'b3',{price:9});await run(A,'syncPush');
 await B.page.evaluate(()=>localStorage.setItem('scanly_sync_auto','1'));await run(B,'syncBoot');await B.page.evaluate(()=>localStorage.setItem('scanly_sync_auto','0'));
 g=await get(B,'b2');check(g.t==='PENDANT ENVOI'&&(await get(B,'b3')).p===9&&!g.dirty,'à l’ouverture suivante, un autre appareil ayant envoyé : les deux modifications sont là',JSON.stringify(g));
 await run(A,'syncPull');check((await get(A,'b2')).t==='PENDANT ENVOI','elle arrive sur l’autre appareil');

 // 3. modification, ajout et suppression pendant une récupération
 await ed(A,'b4',{price:7});await ed(A,'b5',{price:8});await run(A,'syncPush');
 end=at('GET /git/blobs/X',()=>B.page.evaluate(async()=>{const b=books.find(b=>b.id==='b5');b.title='PENDANT RÉCUP';await saveBook(b);await saveBook(newBook({id:'neuf',title:'Ajouté'}));await deleteBooks(['b11'],'test',false);SMETA.essai={total:3};localStorage.setItem('scanly_series',JSON.stringify(SMETA));}));
 await run(B,'syncPull');g=await get(B,'b5');
 check(end()&&g.t==='PENDANT RÉCUP'&&g.td===g.t&&g.p===8&&g.pd===8,'modifié pendant une récupération : titre d’ici ET prix de l’autre appareil',JSON.stringify(g));
 check((await get(B,'neuf')).t==='Ajouté'&&(await get(B,'b11')).t===null&&(await get(B,'b4')).p===7,'livre ajouté gardé, livre supprimé pas ressuscité, reste bien reçu');
 check(await B.page.evaluate(()=>!!SMETA.essai),'réglage de série changé pendant la récupération : gardé');
 check(g.dirty,'ces changements restent à envoyer');await run(B,'syncPush');await run(A,'syncPull');
 check((await get(A,'b5')).t==='PENDANT RÉCUP'&&(await get(A,'neuf')).t==='Ajouté'&&(await get(A,'b11')).t===null,'et arrivent sur l’autre appareil');

 // 4. modification pendant une fusion
 await ed(A,'b6',{price:6});await run(A,'syncPush');await ed(B,'b7',{price:7});
 // nouvelle image distante : elle est téléchargée après l'instantané local, c'est là que l'on modifie
 await A.page.evaluate(async()=>{const cv=document.createElement('canvas');cv.width=220;cv.height=310;const x=cv.getContext('2d');for(let k=0;k<40;k++){x.fillStyle=`hsl(${k*31},70%,45%)`;x.fillRect(k*5,k*7,90,30);}const b=books.find(b=>b.id==='b8');b.cover=cv.toDataURL('image/jpeg',.8);await saveBook(b);});await run(A,'syncPush');
 let c=0,did=false;hold=async k=>{if(k==='GET /git/blobs/X'&&++c===3){did=true;await ed(B,'b9',{title:'PENDANT FUSION'});}};
 await run(B,'syncNow');hold=null;g=await get(B,'b9');
 check(did&&g.t==='PENDANT FUSION'&&(await get(B,'b6')).p===6&&(await get(B,'b7')).p===7&&!g.err&&!g.dirty,'modifié pendant une fusion : les trois modifications sont gardées et envoyées',JSON.stringify({did,g}));
 await run(A,'syncPull');check((await get(A,'b9')).t==='PENDANT FUSION'&&(await get(A,'b7')).p===7,'fusion complète reçue par l’autre appareil');

 // 5. écriture simultanée, au plus près de l'enregistrement (sans attendre la fin de saveBook)
 let lost=0;for(let i=0;i<12;i++){await ed(A,'b0',{price:100+i});await run(A,'syncPush');
  const r=await B.page.evaluate(async i=>{let w=null;const go=()=>{const b=books.find(b=>b.id==='b10');b.title='Course '+i;w=saveBook(b);};
   const ra=DB.replaceAll;let t=0;DB.replaceAll=function(){if(!t++){if(i%3===0)go();else setTimeout(go,i*2);}return ra.apply(this,arguments);};
   await syncPull();DB.replaceAll=ra;await new Promise(r=>setTimeout(r,i*2+30));await w;const d=(await DB.all('books')).find(b=>b.id==='b10');return {m:books.find(b=>b.id==='b10').title,d:d.title,p:books.find(b=>b.id==='b0').price,dirty:SY.dirty,w:!!w};},i);
  if(!r.w||r.m!=='Course '+i||r.d!==r.m||r.p!==100+i||!r.dirty){lost++;console.log('   ',i,JSON.stringify(r));}await run(B,'syncPush');await run(A,'syncPull');}
 check(lost===0,'12 modifications tombant pendant l’écriture de la récupération : aucune perdue');

 // 6. calme : pas d'envoi en boucle
 await run(B,'syncPull');check(!(await get(B,'b0')).dirty,'récupération sans modification : rien à renvoyer');
 check(await B.page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>(p.v||[]).includes('3.59'))&&!helpCoverage61().some(x=>!x.ok)),'aide mise à jour (3.59)');
 check(await B.page.evaluate(()=>VERSION>='3.59'),'version ≥ 3.59');
 check(!A.errors.length&&!B.errors.length,'aucune erreur JavaScript',[...A.errors,...B.errors].join(' | '));
 await A.close();await B.close();console.log(failures()?`\n${failures()} échec(s)`:'\nV3.59 : tout est OK');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
