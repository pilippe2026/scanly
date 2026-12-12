// V3.11 : synchronisation sans perte — deux appareils modifient la bibliothèque, la fusion garde tout.
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2];
(async()=>{
 const gh=fakeGH(),A=await start(),B=await start({viewport:{width:390,height:844}});A.st.github=gh;B.st.github=gh;
 await A.open(APP,400);await B.open(APP,400);
 const cfg=async(T,dev)=>T.page.evaluate(dev=>{localStorage.setItem('scanly_gh_owner','moi');localStorage.setItem('scanly_gh_token','t');localStorage.setItem('scanly_sync_auto','0');localStorage.setItem('scanly_device',dev);SY.branch=null;localStorage.removeItem('scanly_sync_last');},dev);
 await cfg(A,'PC');await cfg(B,'iPhone');
 // 1. A crée 3 livres et envoie ; B récupère
 await A.page.evaluate(async()=>{const c=await newCase('Salon',3);await DB.putMany('books',['b1','b2','b3'].map((id,i)=>newBook({id,title:'Livre '+(i+1),author:'Auteur',caseId:c.id,row:1,position:i})));await load();await syncPush(true);});
 const p1=await B.page.evaluate(async()=>{await syncPull();return {err:SY.err,n:books.length};});
 check(!p1.err&&p1.n===3,'B récupère les 3 livres de A',JSON.stringify(p1));
 // 2. A : b1 titre, b2 auteur, ajoute b4, envoie
 await A.page.evaluate(async()=>{const f=id=>books.find(b=>b.id===id);let b=f('b1');b.title='Titre A';await saveBook(b);b=f('b2');b.author='Auteur A';await saveBook(b);
  const cv=document.createElement('canvas');cv.width=60;cv.height=300;const x=cv.getContext('2d');for(let i=0;i<300;i+=7){x.fillStyle='hsl('+i+',60%,50%)';x.fillRect(0,i,60,7);}
  await saveBook(newBook({id:'b4',title:'Ajouté sur A',caseId:f('b1').caseId,row:2,spineImg:cv.toDataURL('image/jpeg',.9)}));await syncPush();});
 // 3. B, sans récupérer : b1 prix, b2 auteur (conflit), b2 statut, supprime b3, ajoute b5
 await B.page.evaluate(async()=>{const f=id=>books.find(b=>b.id===id);let b=f('b1');b.price=12;await saveBook(b);b=f('b2');b.author='Auteur B';b.status='Lu';await saveBook(b);
  await deleteBooks(['b3'],'test',false);await saveBook(newBook({id:'b5',title:'Ajouté sur B',caseId:f('b1').caseId,row:2}));});
 const m=await B.page.evaluate(async()=>{await syncNow();for(let i=0;i<60&&SY.busy;i++)await new Promise(r=>setTimeout(r,100));const f=id=>books.find(b=>b.id===id)||{};
  return {err:SY.err,ids:books.map(b=>b.id).sort().join(),t1:f('b1').title,p1:f('b1').price,a2:f('b2').author,s2:f('b2').status,img4:String(f('b4').spineImg||'').slice(0,11),st:SY.merge311,dirty:SY.dirty,info:(document.querySelector('#syInfo')||{}).textContent||''};});
 check(!m.err&&m.ids==='b1,b2,b4,b5','fusion sur B : b1, b2, b4 (de A), b5 (de B) ; b3 supprimé',JSON.stringify(m));
 check(m.t1==='Titre A'&&m.p1===12,'b1 : titre de A ET prix de B',JSON.stringify(m));
 check(m.a2==='Auteur B'&&m.s2==='Lu'&&m.st&&m.st.conflicts===1,'b2 : même champ changé des deux côtés → valeur de B gardée, 1 conflit compté',JSON.stringify(m.st));
 check(!m.dirty,'fusion envoyée aussitôt');
 check(/^data:image|^blob:|^§img/.test(m.img4),'image de la tranche du livre ajouté sur A bien reçue',m.img4);
 // 4. A récupère la fusion
 const a=await A.page.evaluate(async()=>{await syncNow();for(let i=0;i<60&&SY.busy;i++)await new Promise(r=>setTimeout(r,100));const f=id=>books.find(b=>b.id===id)||{};return {err:SY.err,ids:books.map(b=>b.id).sort().join(),p1:f('b1').price,s2:f('b2').status};});
 check(!a.err&&a.ids==='b1,b2,b4,b5'&&a.p1===12&&a.s2==='Lu','A reçoit la fusion complète',JSON.stringify(a));
 // 5. point de restauration avant la fusion + aide
 check(await B.page.evaluate(async()=>{const L=typeof listSafety18==='function'?await listSafety18():null;return !L||JSON.stringify(L).includes('fusion');}),'point de restauration « Avant fusion » créé');
 check(await B.page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>(p.v||[]).includes('3.11'))&&!helpCoverage61().some(x=>!x.ok)),'aide : sujet de la synchronisation mis à jour (3.11)');
 check(await B.page.evaluate(()=>VERSION)>='3.11','version 3.11');
 check(!A.errors.length&&!B.errors.length,'aucune erreur JavaScript',[...A.errors,...B.errors].join(' | '));
 await A.close();await B.close();console.log(failures()?`\n${failures()} échec(s)`:'\nV3.11 : tout est OK');process.exit(failures()?1:0);
})();
