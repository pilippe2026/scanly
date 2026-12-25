// V4.19 « À chacun sa lecture » : note, citations et relectures par lecteur (rien de perdu, reprise possible) ;
// ménage des photos en ligne qui ne servent plus (dépôt GitHub simulé).
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 const lecteurs=async([name,opt])=>{
  const ok=(c,l,x)=>check(c,name+' · '+l,x);
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');
   localStorage.setItem('scanly_readers27','["Moi","Léa","Tom"]');localStorage.setItem('scanly_prof339','{"Moi":{"age":"adult"},"Léa":{"age":"adult"},"Tom":{"age":"adult"}}');});
  await T.open(APP,800);ok(await page.evaluate(()=>+VERSION>=4.19),'version ≥ 4.19');
  await page.evaluate(async()=>{const c=await newCase('Salon',2);const L=[...Array(5)].map((_,i)=>newBook({id:'b'+i,title:'Livre '+i,author:'A',caseId:c.id,row:1,position:i+1,pages:100}));
   // saisies d'avant la V4.19, communes : b0 lu par le principal ; b1 et b2 lus par Léa seule ; b3 lu par Léa et Tom
   Object.assign(L[0],{status:'Lu',readDate:'2026-05-01',rating:4,quotes338:[{t:'Ancienne A',p:3,d:'2026-05-01'},{t:'Ancienne B',p:null,d:'2026-05-02'}],reads338:[{s:null,e:'2020-01-01',r:3}]});
   Object.assign(L[1],{rating:5,quotes338:[{t:'De Léa',p:1,d:'2026-06-01'}],readers27:{'Léa':{status:'Lu',date:'2026-06-01',page:null}}});
   Object.assign(L[2],{rating:2,reads338:[{s:null,e:'2021-01-01',r:0}],readers27:{'Léa':{status:'Lu',date:'2026-06-02',page:null}}});
   Object.assign(L[3],{rating:3,readers27:{'Léa':{status:'Lu',date:'2026-06-02',page:null},'Tom':{status:'Lu',date:'2026-06-02',page:null}}});
   await DB.putMany('books',L);await load();renderAll();});
  const st=id=>page.evaluate(async id=>{const b=(await DB.all('books')).find(b=>b.id===id);return {r:b.rating||0,q:(b.quotes338||[]).map(q=>q.t),l:(b.reads338||[]).map(r=>r.e),p:b.perso419||{}};},id);
  const who=async n=>{await page.evaluate(n=>setWho339(n,true),n);await w(500);};
  const open=async id=>{await page.evaluate(id=>openBook(id),id);await w(800);};
  const stars=()=>page.evaluate(()=>$$('#bStars b.on').length);
  // 1. Le principal garde tout
  await open('b0');ok(await stars()===4&&await page.evaluate(()=>$$('#qq338 .q338').length)===2,'lecteur principal : note et citations d’avant intactes');
  // 2. Léa part de zéro, note, cite, relit
  await who('Léa');
  ok(await stars()===0&&await page.evaluate(()=>$$('#qq338 .q338').length)===0&&!(await page.evaluate(()=>!!$('#rr338 li'))),'Léa : ni la note, ni les citations, ni les relectures de Moi');
  ok(await page.evaluate(()=>/Ancienne A/.test($('#fam419').textContent)&&/★★★★/.test($('#rd327 .fam339').textContent)),'elle les voit dans « Notes et citations de la famille »');
  await page.evaluate(()=>$$('#bStars b')[1].click());await w(500);
  await page.evaluate(()=>$('#qAdd338').click());await page.fill('#qT338','Citation de Léa');await page.evaluate(()=>$('#qOk338').click());await w(700);
  await page.evaluate(()=>$('#rdStart327').click());await w(600);await page.evaluate(()=>$('#rdDone327').click());await w(700);await page.evaluate(()=>$('#rdAgain327').click());await w(700);
  let s=await st('b0');const lea=s.p['Léa']||{};
  ok(s.r===4&&s.q.join()==='Ancienne A,Ancienne B'&&s.l.length===1,'les données de Moi n’ont pas bougé',JSON.stringify(s));
  ok(lea.rating===2&&lea.quotes338.length===1&&lea.reads338.length===1&&!s.p.Tom,'celles de Léa sont à elle');
  ok(await stars()===2&&await page.evaluate(()=>/Citation de Léa/.test($('#qq338').textContent)&&!/Ancienne/.test($('#qq338').textContent)),'la fiche de Léa montre les siennes');
  if(OUT){await page.evaluate(()=>{const d=$('#fam419');d.open=true;d.scrollIntoView({block:'center'});});await w(300);await page.screenshot({path:`${OUT}_${name}_fiche.png`});}
  // 3. « C'est à moi » : une citation change de lecteur, sans doublon ni perte
  await page.evaluate(()=>$('#fam419 [data-k419="quotes338"][data-i419="1"]').click());await w(800);s=await st('b0');
  ok(s.q.join()==='Ancienne A'&&s.p['Léa'].quotes338.map(q=>q.t).join()==='Citation de Léa,Ancienne B','« C’est à moi » : la citation passe de Moi à Léa',JSON.stringify(s));
  // 4. formulaire : Enregistrer garde la note du bon lecteur et ne touche pas au reste
  await page.evaluate(()=>edit327(false));await w(300);await page.evaluate(()=>$$('#bStars b')[4].click());await page.evaluate(()=>$('#bSave').click());await w(900);s=await st('b0');
  ok(s.r===4&&s.p['Léa'].rating===5&&s.p['Léa'].quotes338.length===2,'formulaire : note de Léa enregistrée, celle de Moi gardée',JSON.stringify(s));
  // 5. Mes lectures, tri, recherche, défis
  await page.evaluate(()=>{closeDrawer();setView('reads');});await w(600);
  ok(await page.evaluate(()=>/Citation de Léa/.test($('#rvQ338').textContent)&&!/Ancienne A/.test($('#rvQ338').textContent)),'« Mes lectures » de Léa : ses citations seulement');
  const m=await page.evaluate(()=>{F.sort='rating';const a=sorted([...books])[0].id,q=matchQ(books.find(b=>b.id==='b0'),'Citation de Léa');FAM339.who='';const b=sorted([...books])[0].id;F.sort='';FAM339.who='Léa';return {a,b,q};});
  ok(m.a==='b0'&&m.b==='b1'&&m.q,'tri par note du lecteur actif ; recherche dans toutes les citations',JSON.stringify(m));
  // 6. reprise groupée : b1 et b2 (Léa seule), pas b3 (Léa et Tom) ni b0
  await who('Moi');await page.evaluate(()=>openSettings());await w(500);
  await page.evaluate(()=>{const d=$('#pFam339').closest('details');if(d)d.open=true;$('#rep419')?.scrollIntoView({block:'center'});});await w(300);
  ok(await page.evaluate(()=>$$('#rep419 [data-rep419]').length===1&&/\(2 livres\)/.test($('#rep419 [data-rep419]').textContent)),'Paramètres : 2 livres à rendre à Léa, rien pour Tom');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_reprise.png`});
  await page.evaluate(()=>{window.ASK312_FORCE=1;$('#rep419 [data-rep419]').click();});await w(400);
  const vis=await page.evaluate(()=>{const b=document.querySelector('#ask312 [data-a="1"]');if(!b)return null;const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);const ok=e===b||b.contains(e);b.click();return ok;});await w(800);
  ok(vis,'la question s’affiche par-dessus les Paramètres',String(vis));
  const s1=await st('b1'),s2=await st('b2'),s3=await st('b3');
  ok(s1.r===0&&!s1.q.length&&s1.p['Léa'].rating===5&&s1.p['Léa'].quotes338[0].t==='De Léa'&&s2.p['Léa'].reads338.length===1&&s3.r===3&&!s3.p['Léa'],'rendus à Léa ; le livre lu par deux personnes ne bouge pas',JSON.stringify([s1,s2,s3]));
  ok(!(await page.evaluate(()=>!!$('#rep419'))),'plus rien à rendre : le bouton disparaît');
  // 7. renommer : tout suit ; fusion de doublons : rien ne se perd
  await page.evaluate(()=>rename339('Léa','Léna'));s=await st('b0');ok(s.p['Léna']&&s.p['Léna'].rating===5&&!s.p['Léa'],'prénom modifié : note et citations suivent');
  const f=await page.evaluate(()=>{const b=mergeInto72({id:'x',title:'X',quotes338:[{t:'1'}],perso419:{'Léna':{rating:2,quotes338:[{t:'a'}]}}},[{id:'y',title:'X',quotes338:[{t:'1'},{t:'2'}],perso419:{'Léna':{rating:4,quotes338:[{t:'b'}]},Tom:{rating:1}}}]);return b.quotes338.length+'|'+b.perso419['Léna'].rating+'|'+b.perso419['Léna'].quotes338.length+'|'+b.perso419.Tom.rating;});
  ok(f==='2|4|2|1','fiches en double fusionnées : citations et notes de chacun réunies',f);
  // 8. un ancien appareil (V4.16) recopie le champ sans le perdre : back339 ne garde que ses propres champs, perso419 reste sur le livre
  await page.evaluate(()=>{FAM339.who='Léna';});await page.evaluate(async()=>{const b=books.find(b=>b.id==='b0');await act327(b,x=>{x.page=12;});});s=await st('b0');
  ok(s.r===4&&s.p['Léna'].rating===5&&s.p['Léna'].quotes338.length===2&&s.q.length===1,'changer la page ne touche ni note ni citations');
  ok(await page.evaluate(()=>themes51().flatMap(t=>t.topics).filter(p=>(p.v||[]).includes('4.19')).length===2&&!helpCoverage61().some(x=>!x.ok)),'aide à jour');
  ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'pas de débordement');
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 };

 const menage=async()=>{
 console.log('— Ménage des photos en ligne (dépôt simulé)');
 const gh=fakeGH(),A=await start(),B=await start({viewport:{width:390,height:844}});for(const T of [A,B]){T.st.github=gh;await T.open(APP,300);}
 for(const [T,d] of [[A,'PC'],[B,'iPhone']])await T.page.evaluate(d=>{localStorage.setItem('scanly_gh_owner','moi');localStorage.setItem('scanly_gh_token','t');localStorage.setItem('scanly_sync_auto','0');localStorage.setItem('scanly_device',d);SY.branch=null;
  gen321=async()=>{throw new Error('test : pas de tranche dessinée');};},d); // les tranches dessinées en arrière-plan sont aussi des photos : elles fausseraient les comptes
 const run=(T,f)=>T.page.evaluate(async f=>{for(let i=0;i<200&&SY.busy;i++)await new Promise(r=>setTimeout(r,50));await window[f]();for(let i=0;i<200&&SY.busy;i++)await new Promise(r=>setTimeout(r,50));return SY.err;},f);
 const online=()=>A.page.evaluate(async()=>{const h=await headInfo(),t=await gh(`/git/trees/${h.tree}?recursive=1`);return t.tree.filter(x=>x.path.startsWith(IMGP)).length;});
 const mk=(T,id,k)=>T.page.evaluate(async([id,k])=>{const cv=document.createElement('canvas');cv.width=200;cv.height=300;const x=cv.getContext('2d');for(let i=0;i<30;i++){x.fillStyle=`hsl(${k*37+i*40},60%,50%)`;x.fillRect(i*7,i*9+k,60,40);}
   const o=books.find(b=>b.id===id),b=o||newBook({id,title:id,author:'A'});b.cover=cv.toDataURL('image/jpeg',.8);if(!o)books.push(b);await saveBook(b);},[id,k]);
 for(let i=0;i<4;i++)await mk(A,'l'+i,i);await run(A,'syncPush');await run(B,'syncPull');check(await online()===4,'4 photos envoyées');
 // photo remplacée : l'ancienne reste d'abord, puis part après 30 jours
 await mk(A,'l0',50);await run(A,'syncPush');check(await online()===5,'photo remplacée : l’ancienne reste en ligne au début');
 const vus=await A.page.evaluate(()=>Object.keys(MEN419.vus).length);check(vus===1,'elle est notée comme inutile');
 await A.page.evaluate(()=>{const v=MEN419.vus;Object.keys(v).forEach(k=>v[k]=addDays(today(),-29));localStorage.setItem(MEN419.KEY,JSON.stringify(v));SY.dirty=true;});await run(A,'syncPush');check(await online()===5,'29 jours : toujours là');
 await A.page.evaluate(()=>{const v=MEN419.vus;Object.keys(v).forEach(k=>v[k]=addDays(today(),-30));localStorage.setItem(MEN419.KEY,JSON.stringify(v));SY.dirty=true;});await run(A,'syncPush');check(await online()===4,'30 jours : retirée pendant l’envoi');
 // l'autre appareil récupère sans perdre d'image
 let e=await run(B,'syncPull');const nb=()=>B.page.evaluate(async()=>{const n=[];for(const b of books){const d=b.cover&&await imgData360(b.cover);n.push(!!(d&&d.length>600));}return n.filter(Boolean).length+'/'+n.length;});
 check(!e&&await nb()==='4/4','l’autre appareil récupère : toutes les couvertures sont là',e||await nb());
 // deux appareils modifiés en même temps : citations et notes de chacun réunies
 const mg=await A.page.evaluate(()=>{const c=p=>({books:[{id:'z',title:'Z',...(p?{perso419:p}:{})}],cases:[],imports:[],trash:[],settings:{}}),q=t=>({t}),m=(b,l,r)=>JSON.stringify(mergeCore311(c(b),c(l),c(r)).core.books[0].perso419);
  return [m({L:{quotes338:[q('a')]}},{L:{rating:3,quotes338:[q('a'),q('b')]}},{L:{quotes338:[q('a'),q('c')]},T:{rating:5}}),m({L:{quotes338:[q('a')]}},null,{L:{quotes338:[q('a'),q('c')]}}),m(null,{L:{rating:1}},{T:{rating:2}})];});
 check(mg[0]==='{"L":{"rating":3,"quotes338":[{"t":"a"},{"t":"b"},{"t":"c"}]},"T":{"rating":5}}'&&mg[1]==='{"L":{"quotes338":[{"t":"c"}]}}'&&mg[2]==='{"L":{"rating":1},"T":{"rating":2}}','fusion entre appareils : rien de perdu pour aucun lecteur',mg.join(' '));
 // livre dans la corbeille : sa photo sert encore
 await A.page.evaluate(()=>deleteBooks(['l3'],'test',false));await run(A,'syncPush');
 check(await A.page.evaluate(async()=>{const h=await headInfo(),{core}=await snapshot();return inutiles419(await gh(`/git/trees/${h.tree}?recursive=1`),core).length;})===0,'livre dans la corbeille : photo gardée');
 // bouton : cherche, demande, efface ; refus = rien
 await mk(A,'l1',60);await mk(A,'l2',61);await run(A,'syncPush');const n0=await online();
 await A.page.evaluate(()=>openSettings());await A.page.waitForTimeout(500);await A.page.evaluate(()=>{const d=$('#men419').closest('details');if(d)d.open=true;$('#men419').scrollIntoView({block:'center'});});
 const ask=async ok=>{await A.page.evaluate(()=>{window.ASK312_FORCE=1;$('#menGo419').click();});await A.page.waitForSelector('#ask312',{timeout:5000});const t=await A.page.textContent('#ask312');
  if(OUT&&ok)await A.page.screenshot({path:`${OUT}_menage.png`});
  await A.page.evaluate(ok=>{document.querySelector(`#ask312 [data-a="${ok?1:0}"]`).click();},ok);
  await A.page.waitForFunction(()=>!SY.busy);return t;};
 let t=await ask(false);check(/: 2 \(/.test(t)&&await online()===n0,'2 photos annoncées ; réponse « non » : rien n’est effacé',t.slice(0,90)+' '+n0+' → '+await online());
 await ask(true);check(await online()===n0-2,'réponse « oui » : les 2 photos sont retirées, les autres restent',`${n0} → ${await online()}`);
 e=await run(B,'syncPull');{const v=await nb();check(!e&&v==='3/3','l’autre appareil suit sans erreur'+(e?' ('+e+')':''),v);}
 // un appareil qui se sert encore d'une photo effacée en ligne la renvoie
 await B.page.evaluate(async()=>{const s=await snapshot();window.vieux=[...collectRefs(s.core.books,new Set())];});
 const parti=await A.page.evaluate(async()=>{const r=await gh('/git/ref/heads/main'),c=await gh('/git/commits/'+r.object.sha),t=await gh('/git/trees/'+c.tree.sha),x=t.tree.find(x=>x.path.startsWith(IMGP));
  const nt=await gh('/git/trees','POST',{base_tree:c.tree.sha,tree:[retrait419(x)]}),cm=await gh('/git/commits','POST',{message:'SCANLY · test · 2026-01-01T00:00:00Z · x',tree:nt.sha,parents:[]});await gh('/git/refs/heads/main','PATCH',{sha:cm.sha});SY.last={sha:cm.sha,date:'2026-01-01',device:'test'};SY.dirty=true;return x.path;});
 const la=()=>A.page.evaluate(async p=>{const h=await headInfo(),t=await gh(`/git/trees/${h.tree}?recursive=1`);return t.tree.some(x=>x.path===p);},parti);
 const av=await la();await run(A,'syncPush');check(!av&&await la(),'photo encore utilisée mais absente en ligne : renvoyée toute seule');
 // prudence : liste incomplète, bibliothèque vide, envoi forcé
 check(await A.page.evaluate(()=>{const t={tree:[{type:'blob',path:IMGP+'abcdefabcdefabcd.txt'}]},v={abcdefabcdef:'2020-01-01'},go=(tr,c,f)=>{localStorage.setItem(MEN419.KEY,JSON.stringify(v));return menage419(tr,c,f).length;},c={books:[{id:1}],cases:[]};
  return [go(t,c),go({...t,truncated:true},c),go(t,{books:[],cases:[]}),go(t,c,true)].join();})==='1,0,0,0','liste incomplète, bibliothèque vide ou envoi forcé : rien n’est effacé');
 check(!A.errors.length&&!B.errors.length,'aucune erreur JavaScript',[...A.errors,...B.errors].join(' | '));await A.close();await B.close();
 };
 await Promise.all([...[['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]].map(lecteurs),menage()]);
 console.log(failures()?`\n${failures()} échec(s)`:'\nV4.19 : tout est OK');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
