// V4.17 : rien ne se perd – enregistrement refusé, fusion des listes et réglages, retour dans l'application, rappel de sauvegarde.
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 const gh=fakeGH(),A=await start(),B=await start({viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}});let calls=0;
 for(const T of [A,B]){T.st.github=r=>{if(T===B)calls++;return gh(r);};await T.open(APP,500);}
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),ev=(T,f,a)=>T.page.evaluate(f,a);
 const until=async(T,f,a,ms=15000)=>{try{await T.page.waitForFunction(f,a,{timeout:ms});return true;}catch(e){return false;}};

 console.log('— enregistrement refusé');
 await ev(B,async()=>{await DB.putMany('books',['a','b'].map(i=>newBook({id:i,title:'Livre '+i,author:'X'})));await load();renderAll();
  const o=IDBObjectStore.prototype.put;window.FULL=true;IDBObjectStore.prototype.put=function(v){if(window.FULL&&this.transaction.db.name==='scanly'){const t=this.transaction;t.abort();throw new DOMException('quota','QuotaExceededError');}return o.apply(this,arguments);};});
 // vrai parcours : ouvrir la fiche, changer le titre, Enregistrer
 await ev(B,()=>{openBook('a');});await wait(700);await ev(B,()=>{if(typeof RD327!=='undefined'){const e=document.querySelector('#bEdit327');if(e)e.click();}});await wait(300);
 await ev(B,()=>{const i=document.querySelector('#eTitle');i.value='Titre changé';i.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#drawer #bSave').click();});
 check(await until(B,()=>!!document.querySelector('#lost417')),'message affiché quand l’appareil est plein');
 let r=await ev(B,async()=>{const e=document.querySelector('#lost417'),b=e&&e.getBoundingClientRect();return {t:e&&e.textContent,in:b&&b.left>=0&&b.right<=innerWidth&&b.bottom<innerHeight,q:LOST417.q.size,d:(await DB.all('books')).find(x=>x.id==='a').title,open:document.querySelector('#drawer').classList.contains('on'),ok:!!document.querySelector('#bSave.ok89'),top:document.elementFromPoint(b.left+20,b.top+20).closest('#lost417')!=null};});
 check(/plus assez de place/.test(r.t)&&/Réessayer/.test(r.t)&&r.in&&r.top,'texte clair, visible en entier, au premier plan',r.t);
 check(r.d==='Livre a'&&r.q===1&&r.open&&!r.ok,'fiche encore ouverte, pas de « ✓ Enregistré »',JSON.stringify({q:r.q,d:r.d}));
 if(OUT)await B.page.screenshot({path:OUT+'_plein.png'});
 await B.page.click('#lost417 [data-x417=retry]');await wait(400);check(await ev(B,()=>!!document.querySelector('#lost417')&&LOST417.q.size===1),'toujours plein : le message reste');
 await ev(B,()=>saveBook(newBook({id:'n',title:'Neuf'})).catch(()=>{}));check(await ev(B,()=>books.some(b=>b.id==='n')),'livre créé pendant ce temps : gardé à l’écran');
 await ev(B,()=>{window.FULL=false;});await B.page.click('#lost417 [data-x417=retry]');await until(B,()=>!document.querySelector('#lost417'));
 r=await ev(B,async()=>(await DB.all('books')).map(b=>b.title).sort().join());check(r==='Livre b,Neuf,Titre changé','place retrouvée, « Réessayer » : tout est enregistré',r);
 r=await ev(B,async()=>{DB.db.close();try{await saveBook(Object.assign(books.find(b=>b.id==='b'),{title:'Après coupure'}));}catch(e){}await new Promise(r=>setTimeout(r,1500));return {t:(await DB.all('books')).find(b=>b.id==='b').title,m:!!document.querySelector('#lost417')};});
 check(r.t==='Après coupure'&&!r.m,'base coupée par le système : rouverte et enregistré sans rien demander',JSON.stringify(r));
 r=await ev(B,async()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k){if(k==='scanly_contacts85')throw new DOMException('quota','QuotaExceededError');return o.apply(this,arguments);};
  setTimeout(()=>{CT85.all={Zoé:{tel:'1'}};});await new Promise(r=>setTimeout(r,300));Storage.prototype.setItem=o;const e=document.querySelector('#lost417'),t=e&&e.textContent;if(e)e.querySelector('[data-x417=hide]').click();return {t,left:!!document.querySelector('#lost417')};}).catch(e=>({t:String(e)}));
 check(/il faudra le refaire/.test(r.t)&&!r.left,'réglage refusé : le dire, sans « Réessayer »',r.t);
 B.errors.length=0;await ev(B,()=>{bookDirty=false;closeDrawer();});

 console.log('— fusion');
 r=await ev(A,()=>{const J=JSON.stringify,mk=(b,s)=>({books:[{id:'1',title:'T',...b}],cases:[],imports:[],trash:[],settings:s}),q=t=>({t,p:null,d:'2026-01-01'});
  const m=(b,l,r)=>mergeCore311(b,l,r),S=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,J(v)])),P=c=>Object.fromEntries(['readers27','goal27','contacts85','prof339'].map(k=>[k,c.settings[k]&&JSON.parse(c.settings[k])])),o={};
  let x=m(mk({tags:['a','z'],quotes338:[q('0')]},S({readers27:['Moi'],contacts85:{Léa:{tel:'1'},Vieux:{tel:'9'}},goal27:{'2026|Moi':10}})),
   mk({tags:['a','z','ici'],quotes338:[q('0'),q('ici')],reads338:[{s:null,e:'2026-03-01',r:0}],perso419:{Zoé:{quotes338:[q('p1')]}}},S({readers27:['Moi','Zoé'],contacts85:{Léa:{tel:'1',mail:'l@x'},Vieux:{tel:'9'},Ici:{tel:'2'}},goal27:{'2026|Moi':10,'2026|Zoé':5}})),
   mk({tags:['a','là'],quotes338:[q('0'),q('là')],reads338:[{s:null,e:'2025-03-01',r:0}],perso419:{Zoé:{quotes338:[q('p2')]}}},S({readers27:['Paul','Tom'],contacts85:{Léa:{tel:'5'},Là:{tel:'3'}},goal27:{'2026|Moi':12}})));
  const b=x.core.books[0];Object.assign(o,{tags:b.tags,q:b.quotes338.map(x=>x.t),rr:b.reads338.map(x=>x.e),pq:b.perso419.Zoé.quotes338.length,...P(x.core),conf:x.st.conflicts});
  x=m(null,mk({tags:['a']},{contacts85:null,readers27:J(['Moi'])}),mk({tags:['b']},S({contacts85:{L:{tel:'1'}},readers27:['Paul','Zoé']})));o.nobase={tags:x.core.books[0].tags,...P(x.core)};
  x=m(mk({tags:['a']},{}),mk({},{}),mk({tags:['a','b']},{}));o.del=x.core.books[0].tags;
  x=m(mk({quad:[[0,0],[1,1]]},{}),mk({quad:[[0,0],[2,2]]},{}),mk({quad:[[0,0],[3,3]]},{}));o.quad=J(x.core.books[0].quad);return o;});
 check(r.tags.join()==='a,ici,là','étiquettes : ajouts des deux côtés, retrait respecté',r.tags.join());check(r.q.join()==='0,ici,là'&&r.pq===2,'citations réunies (celles de chaque lecteur aussi)',r.q.join());
 check(r.rr.join()==='2025-03-01,2026-03-01','relectures réunies, dans l’ordre');
 check(JSON.stringify(r.contacts85)==='{"Léa":{"tel":"5","mail":"l@x"},"Ici":{"tel":"2"},"Là":{"tel":"3"}}'||(r.contacts85.Léa.tel==='5'&&r.contacts85.Léa.mail==='l@x'&&r.contacts85.Ici&&r.contacts85.Là&&!r.contacts85.Vieux),'contacts réunis, suppression respectée',JSON.stringify(r.contacts85));
 check(r.readers27.join()==='Paul,Zoé,Tom','lecteurs réunis ; le principal renommé reste le premier',r.readers27.join());check(r.goal27['2026|Moi']===12&&r.goal27['2026|Zoé']===5,'objectifs réunis');check(r.conf===0,'aucun faux conflit',r.conf);
 check(r.nobase.contacts85&&r.nobase.contacts85.L&&r.nobase.readers27[0]==='Paul'&&r.nobase.tags.join()==='a,b','premier lien d’un appareil : ses réglages vides n’effacent rien',JSON.stringify(r.nobase));
 check(r.del.join()==='b','dernière étiquette retirée ici, une autre ajoutée là-bas');check(r.quad==='[[0,0],[2,2]]','cadre de découpe : jamais mélangé');

 console.log('— retour dans l’application');
 const cfg=(T,d)=>ev(T,d=>{localStorage.setItem('scanly_gh_owner','moi');localStorage.setItem('scanly_gh_token','t');localStorage.setItem('scanly_sync_auto','1');localStorage.setItem('scanly_device',d);SY.branch=null;SY.seen=Date.now();},d);
 await cfg(A,'PC');await cfg(B,'iPhone');
 await ev(B,()=>syncPush(true));await ev(A,()=>syncPull());check(await ev(A,()=>books.length===3),'les deux appareils ont la même bibliothèque');
 const edit=(T,id,o)=>ev(T,async([id,o])=>{const b=books.find(b=>b.id===id);Object.assign(b,o);await saveBook(b);await syncPush();return SY.err;},[id,o]);
 const back=(T,old=true)=>ev(T,old=>{if(old)SY.seen=0;document.dispatchEvent(new Event('visibilitychange'));},old);
 await edit(A,'a',{price:11});calls=0;await back(B,false);await wait(1200);check(calls===0,'revenu aussitôt : pas de demande inutile',calls);
 await back(B);check(await until(B,()=>books.find(b=>b.id==='a').price===11),'revenu plus tard : la modification de l’autre appareil est là');
 await edit(A,'a',{price:12});await ev(B,()=>openBook('b'));await back(B);await wait(4000);check(await ev(B,()=>books.find(b=>b.id==='a').price===11),'fiche ouverte : rien ne bouge sous les doigts');
 await ev(B,()=>closeDrawer());check(await until(B,()=>books.find(b=>b.id==='a').price===12),'fiche fermée : la mise à jour arrive');
 await until(B,()=>!SY.busy&&!RS417.auto);await edit(A,'a',{tags:['pc']});await ev(B,async()=>{const b=books.find(b=>b.id==='a');b.tags=['iphone'];await saveBook(b);});await back(B);
 check(await until(B,()=>{const t=books.find(b=>b.id==='a').tags;return t&&t.length===2&&!SY.dirty&&!SY.busy;}),'modifié des deux côtés : réuni et renvoyé',await ev(B,()=>JSON.stringify([books.find(b=>b.id==='a').tags,SY.err])));
 B.st.github=r=>r.abort();await until(B,()=>!RS417.auto);await ev(B,()=>{document.querySelector('#toast').classList.remove('on');});await back(B);check(await until(B,()=>!!SY.err),'pas de réseau : signalé sur le nuage');check(await ev(B,()=>!document.querySelector('#toast.on')&&!document.querySelector('#modal.on')),'sans message ni fenêtre');
 B.st.github=gh;

 console.log('— rappel de sauvegarde');
 await ev(B,async()=>{const b=books.find(b=>b.id==='b');Object.assign(b,{loanTo:'Léa',loanDate:'2026-01-01',loanDue:'2026-02-01',prevStatus:'À lire',status:'Prêté'});await saveBook(b);localStorage.setItem('scanly_sync_auto','0');localStorage.removeItem('scanly_lastsave');localStorage.removeItem('scanly_rappel443');}); // V4.46 : rappel une fois par jour, texte « Gardez une copie… »
 await B.page.reload();const tips=new Set();for(let i=0;i<48&&tips.size<2;i++){await wait(500);const t=await ev(B,()=>{try{const e=document.querySelector('#toast.on');return e?e.textContent:'';}catch(e){return '';}}).catch(()=>'');if(/retard/.test(t))tips.add('retard');if(/Gardez une copie/.test(t))tips.add('sauvegarde');}
 check(tips.size===2,'prêt en retard ET rappel de sauvegarde, l’un après l’autre',[...tips].join());

 check(await ev(B,()=>+VERSION>=4.17&&themes51().flatMap(t=>t.topics).filter(p=>(p.v||[]).includes('4.17')).length>=2&&!helpCoverage61().some(x=>!x.ok)),'version et aide à jour');
 check(!A.errors.length&&!B.errors.length,'aucune erreur JavaScript',[...A.errors,...B.errors].join(' | '));
 await A.close();await B.close();console.log(failures()?`\n${failures()} échec(s)`:'\nV4.17 : tout est vert');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
