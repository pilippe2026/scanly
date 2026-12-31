// V4.61 : deux appareils d'une même famille. Ce que l'un a trouvé, ou cherché sans résultat, n'est pas recherché par l'autre. Faux GitHub, fausses bases, fausse IA.
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2];
(async()=>{
 const base=fakeGH();let prive=true;const gh=async r=>{const u=new URL(r.request().url());if(r.request().method()==='GET'&&/^\/repos\/[^/]+\/[^/]+$/.test(u.pathname))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({default_branch:'main',private:prive})});return base(r);};
 const A=await start(),B=await start({viewport:{width:390,height:844}});
 const JPG=await A.page.evaluate(()=>{const c=document.createElement('canvas');c.width=200;c.height=300;const x=c.getContext('2d');for(let i=0;i<60;i++){x.fillStyle=`hsl(${i*6},70%,50%)`;x.fillRect(i*3,i*4,60,60);}return c.toDataURL('image/jpeg',.9).split(',')[1];});
 for(const [T,d] of [[A,'PC'],[B,'iPhone']]){T.img=[];T.st.github=gh;
  T.st.mock={'covers.openlibrary.org':r=>{T.img.push('libre');return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'image/jpeg',body:Buffer.from(JPG,'base64')});},
   'books.google.com':r=>{T.img.push('google');return r.fulfill({status:200,headers:{'access-control-allow-origin':'https://autre.test'},contentType:'image/jpeg',body:Buffer.from(JPG,'base64')});}};   // sans droit de copie
  await T.open(APP,300);
  await T.page.evaluate(d=>{localStorage.setItem('scanly_gh_owner','moi');localStorage.setItem('scanly_gh_token','t');localStorage.setItem('scanly_sync_auto','0');localStorage.setItem('scanly_device',d);localStorage.setItem('scanly_shop325','1');SY.branch=null;
   localStorage.setItem('scanly_key','k');cfg.key='k';window.R={dos:[],isbn:[],ia:[]};
   find300=async b=>{R.dos.push(b.id);return null;};isbn319=async b=>{R.isbn.push(b.id);return null;};descFree324=async()=>null;webFill80=async b=>{R.ia.push('resume '+b.id);return [];};
   gemini=async(p,o={})=>{R.ia.push(o.task||'?');const L=JSON.parse(p[0].text.split('Séries : ')[1]);return L.map(s=>({i:s.i,nature:'serie',total:5,dernier:'Tome 5',statut:'en cours'}));};
   document.querySelectorAll('#welcome.on').forEach(e=>e.classList.remove('on'));COV75.lastInput=0;COV75.paused=true;},d);}
 const fait=T=>T.page.evaluate(()=>{const r=R;window.R={dos:[],isbn:[],ia:[]};return r;}),sync=(T,f)=>T.page.evaluate(async f=>{await window[f]();return SY.err;},f);
 const VIEUX=Date.now()-5*864e5;
 await A.page.evaluate(async t=>{const c=cases[0]||await newCase('Salon',3),n=(id,o)=>newBook({id,title:'Livre '+id,author:'Auteur',description:'Un résumé.',caseId:c.id,row:1,...o,addedAt:t});
  const L=[n('libre',{cover:'https://covers.openlibrary.org/b/id/1-L.jpg',isbn:'9782070360024'}),n('google',{cover:'https://books.google.com/books/content?id=x&img=1',isbn:'9782070360109'}),n('sansisbn',{}),n('t1',{series:'Saga',volume:1}),n('t2',{series:'Saga',volume:2}),n('sansresume',{description:''})];
  await DB.putMany('books',L);await load();},VIEUX);
 // l'appareil A cherche
 await A.page.evaluate(async()=>{for(const id of ['libre','google'])await COV75.one(books.find(b=>b.id===id));await run300();await run319();await DESC324.run();await checkReleases27();});
 const a=await fait(A);check(new Set(a.dos).size===2&&a.isbn.length===4&&a.ia.length===2,'1er appareil : dos, ISBN, résumé et parutions cherchés',JSON.stringify(a));
 let e=await sync(A,'syncPush');check(!e,'envoi',e);e=await sync(B,'syncPull');check(!e,'réception sur le 2e appareil',e);
 // l'appareil B
 const c=await B.page.evaluate(()=>({libre:refOf360(books.find(b=>b.id==='libre'),'cover')?1:0,google:imgKey360(books.find(b=>b.id==='google'),'cover'),manque:missing69().map(b=>b.id).filter(i=>i==='libre'||i==='google'),aCopier:COV75.todo().map(b=>b.id)}));
 check(c.libre&&!c.aCopier.includes('libre'),'couverture copiée : reçue en entier, plus jamais téléchargée',JSON.stringify(c));
 check(/^https:\/\/books\.google/.test(c.google)&&!c.manque.length,'couverture que le site interdit de copier : adresse partagée, aucune recherche');
 await B.page.evaluate(async()=>{await run300();await run319();await DESC324.run();await checkReleases27();});
 const b=await fait(B);check(!b.dos.length&&!b.isbn.length&&!b.ia.length,'2e appareil : aucune recherche refaite, aucun appel à l’IA',JSON.stringify(b));
 check(!B.img.includes('libre'),'aucune image copiable redemandée à son site');
 check(await B.page.evaluate(()=>releases27().some(r=>r.name==='Saga'&&r.to===5&&!r.seen)),'nouveaux tomes signalés aussi sur le 2e appareil');
 // changements des deux côtés : réunis sans conflit
 await A.page.evaluate(()=>{setFail300('t1',Date.now()-1000);return saveBook(Object.assign(books.find(b=>b.id==='t1'),{price:3}));});await B.page.evaluate(()=>{setFail300('t1',Date.now());setFail300('t2',Date.now());return saveBook(Object.assign(books.find(b=>b.id==='t2'),{price:4}));});
 await sync(A,'syncPush');e=await sync(B,'syncPush');await sync(A,'syncPull');
 const m=await A.page.evaluate(()=>({t2:!!fails300().t2,libre:!!fails300().libre}));check(!e&&m.t2&&m.libre&&await B.page.evaluate(()=>SY.merge311.conflicts===0),'recherches des deux appareils réunies, sans conflit',JSON.stringify(m)+e);
 // sans IA : l'échec ne prive pas l'appareil qui en a une
 await B.page.evaluate(()=>{localStorage.removeItem('scanly_key');setFail300('sansisbn',Date.now());});check(await B.page.evaluate(()=>{const p=partage461();localStorage.setItem('scanly_key','k');return !p.dos.sansisbn&&!!p.dos.libre;}),'échec sans IA : non partagé, ceux reçus restent');
 // résumés, étoiles, commentaires, citations, traduction : tout voyage, par personne
 await A.page.evaluate(async()=>{V27.readers=['Paul','Léa'];const b=books.find(b=>b.id==='libre');b.notes='Lu à la plage.';b.description='Un long résumé.';b.descTr99={h:'x',de:'Zusammenfassung'};b.rating=4;b.status='Lu';b.quotes338=[{t:'Citation'}];setPerso419(b,'Léa',{rating:2,quotes338:[{t:'De Léa'}]});await saveBook(b);await syncPush();});
 await sync(B,'syncPull');const pr=await B.page.evaluate(()=>{const b=books.find(b=>b.id==='libre');return [b.notes,b.description,b.descTr99.de,note419(b,'Paul'),note419(b,'Léa'),b.status,quotes419(b).length,V27.readers.join()].join('|');});
 check(pr==='Lu à la plage.|Un long résumé.|Zusammenfassung|4|2|Lu|2|Paul,Léa','résumé, traduction, étoiles de chacun, commentaire, citations : reçus',pr);
 for(const [T,x] of [[A,'Avis de Paul'],[B,'Avis de Léa']])await T.page.evaluate(async x=>{const b=books.find(b=>b.id==='google');b.notes=x;await saveBook(b);},x);
 await sync(A,'syncPush');await sync(B,'syncPush');await sync(A,'syncPull');const no=await A.page.evaluate(()=>books.find(b=>b.id==='google').notes);check(/Avis de Paul/.test(no)&&/Avis de Léa/.test(no),'deux commentaires écrits en même temps : les deux gardés',no);
 // livre tout juste ajouté sur A : laissé à A
 for(const T of [A,B])await T.page.evaluate(()=>localStorage.setItem('scanly_sync_auto','1'));
 await A.page.evaluate(async()=>{await saveBook(newBook({id:'neuf',title:'Neuf',author:'X',caseId:cases[0].id,row:1}));await syncPush();clearTimeout(SY.timer);});
 // B n'a pas encore reçu : la recherche de fond attend la réception
 await B.page.evaluate(()=>{COV75.lastInput=0;SY.vu461=null;RECH461.demande=0;const f=isbn319;isbn319=async b=>{window.recu=books.some(x=>x.id==='neuf');return f(b);};localStorage.removeItem(ISBN319.FAIL);});
 await B.page.evaluate(()=>run319());
 const n=await B.page.evaluate(()=>({recu:window.recu,la:books.some(b=>b.id==='neuf'),todoB:todo319().map(b=>b.id)})),b2=await fait(B);
 check(n.la&&n.recu!==false,'recherche de fond : la réception passe d’abord',JSON.stringify(n));
 check(!b2.isbn.includes('neuf')&&await A.page.evaluate(()=>todo319().some(b=>b.id==='neuf')),'livre ajouté sur A : complété par A, pas par B',b2.isbn.join());
 check(await B.page.evaluate(async()=>{const b=books.find(b=>b.id==='neuf');b.addedAt-=25*36e5;return todo319().some(x=>x.id==='neuf');}),'après 24 h, B prend le relais');
 // dépôt devenu public
 for(const T of [A,B])await T.page.evaluate(()=>localStorage.setItem('scanly_sync_auto','0'));
 prive=false;await A.page.evaluate(()=>{SY.branch=null;SY.dirty=true;});e=await sync(A,'syncPush');check(/public/.test(e)&&await A.page.evaluate(()=>SY.dirty),'dépôt public : envoi refusé',e);
 prive=true;e=await sync(A,'syncPush');check(!e&&await A.page.evaluate(()=>!SY.dirty),'redevenu privé : l’envoi reprend',e);
 check(await A.page.evaluate(()=>themes51().some(t=>t.topics.some(x=>x.k461))&&/recherches déjà faites/.test(privacyHTML325(false))),'aide et page Confidentialité');
 check(!A.errors.length&&!B.errors.length,'aucune erreur JavaScript',[...A.errors,...B.errors].join(' | '));
 await A.close();await B.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
