// V4.39 : images synchronisées par paquets ; limite de GitHub, coupure, image illisible, réception incomplète. Faux GitHub, images dessinées.
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2];
(async()=>{
 const base=fakeGH();let hold=null,log=[],crees=0,limite=Infinity;
 const cors={'access-control-allow-origin':'*','access-control-expose-headers':'Retry-After'};
 const gh=async r=>{const u=new URL(r.request().url()),m=r.request().method(),k=m+' '+u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/,'').replace(/[0-9a-f]{40}/,'X');log.push(k);
  if(m==='POST'&&++crees>limite)return r.fulfill({status:403,headers:cors,contentType:'application/json',body:JSON.stringify({message:'You have exceeded a secondary rate limit.'})}); // comme GitHub : 80 créations par minute
  if(hold){const x=await hold(k,r);if(x==='coupe')return r.abort();if(x)return r.fulfill({status:x,headers:cors,contentType:'application/json',body:'{"message":"non"}'});}return base(r);};
 const A=await start(),B=await start({viewport:{width:390,height:844}});
 for(const [T,d] of [[A,'PC'],[B,'iPhone']]){T.st.github=gh;await T.open(APP,300);await T.page.evaluate(d=>{localStorage.setItem('scanly_gh_owner','moi');localStorage.setItem('scanly_gh_token','t');localStorage.setItem('scanly_sync_auto','0');localStorage.setItem('scanly_device',d);SY.branch=null;ENV439.ATTENTES=[5,5,5];},d);}
 const run=(T,f)=>T.page.evaluate(async f=>{await window[f]();return {err:SY.err,dirty:SY.dirty,busy:SY.busy,arbre:ENV439.arbre,ill:ENV439.illisibles};},f);
 const posts=()=>log.filter(k=>k.startsWith('POST')).length;
 const images=(T,n,g)=>T.page.evaluate(async([n,g])=>{const c=cases[0]||await newCase('Salon',3),cv=document.createElement('canvas');cv.width=60;cv.height=90;const x=cv.getContext('2d');
  const im=i=>{x.fillStyle=`hsl(${i*7+g*50},60%,50%)`;x.fillRect(0,0,60,90);x.fillStyle='#fff';x.font='20px Arial';x.fillText(g+'-'+i,2,50);return cv.toDataURL('image/png');};
  const L=[...Array(n)].map((_,i)=>{const b=books.find(b=>b.id==='b'+i);if(b){b.spineImg=im(i);return b;}return newBook({id:'b'+i,title:'Livre '+i,author:'A',caseId:c.id,row:1,position:i+1,spineImg:im(i)});});await DB.putMany('books',L);await load();},[n,g]);

 // 1. gros lot, avec la limite de GitHub
 await images(A,200,1);crees=0;limite=80;log=[];let r=await run(A,'syncPush');
 check(!r.err&&!r.dirty&&posts()<15,'200 images envoyées sans dépasser la limite de GitHub (V4.38 : refus après 80)',JSON.stringify({r,posts:posts()}));
 limite=Infinity;r=await run(B,'syncPull');
 const recues=T=>T.page.evaluate(async()=>{let n=0;for(const b of books){const d=await imgData360(imgKey360(b,'spineImg'));if(d&&d.startsWith('data:image/png'))n++;}return n;});
 const meme=async i=>{const f=i=>imgData360(imgKey360(books.find(b=>b.id==='b'+i),'spineImg'));return await A.page.evaluate(f,i)===await B.page.evaluate(f,i);};
 check(!r.err&&await recues(B)===200&&await meme(0)&&await meme(199),'l’autre appareil reçoit les 200 images, identiques',r.err);

 // 2. coupure au milieu, puis reprise
 await images(A,200,2);let t=0;hold=k=>k==='POST /git/trees'&&++t>3?'coupe':0;r=await run(A,'syncPush');
 check(/Connexion interrompue/.test(r.err)&&r.dirty&&r.arbre&&!r.busy,'coupure : message clair, avancement retenu',JSON.stringify(r));
 hold=null;log=[];const corps=[];A.page.on('request',q=>{if(q.method()==='POST'&&q.url().endsWith('/git/trees'))corps.push(...JSON.parse(q.postData()).tree.filter(e=>e.content));});
 r=await run(A,'syncPush');check(!r.err&&!r.dirty&&!r.arbre&&corps.length===125,'reprise : seules les 125 images restantes partent',JSON.stringify({r,n:corps.length}));

 // 3. réception coupée : rien n'est écrit, puis reprise sans tout redemander
 let g=0;hold=k=>k==='GET /git/blobs/X'&&++g>50?'coupe':0;const h0=await B.page.evaluate(()=>imgKey360(books.find(b=>b.id==='b0'),'spineImg'));r=await run(B,'syncPull');
 check(r.err&&await recues(B)===200&&await B.page.evaluate(()=>imgKey360(books.find(b=>b.id==='b0'),'spineImg'))===h0,'réception coupée : la bibliothèque reste complète',r.err);
 hold=null;log=[];r=await run(B,'syncPull');const lus=log.filter(k=>k==='GET /git/blobs/X').length;check(!r.err&&lus<160&&await meme(5),'nouvel essai : les images déjà reçues ne sont pas redemandées',lus+' lectures '+r.err);

 // 4. paquets refusés (trop lourds) : envoi en plus petit
 await images(A,30,3);hold=(k,q)=>k==='POST /git/trees'&&JSON.parse(q.request().postData()).tree.filter(e=>e.content).length>4?413:0;r=await run(A,'syncPush');hold=null;check(!r.err&&!r.dirty,'paquet refusé : envoyé autrement',JSON.stringify(r));
 await run(B,'syncPull');check(await meme(3)&&await meme(29),'et bien reçu');

 // 5. pause demandée par GitHub, relance prévue ; vrai refus de droits : pas de relance
 await A.page.evaluate(()=>{const f=ENV439;f.PAUSE_MAX=0;localStorage.setItem('scanly_sync_auto','1');});await images(A,2,4);crees=0;limite=0;r=await run(A,'syncPush');
 check(/pause/.test(r.err)&&await A.page.evaluate(()=>ENV439.relance)===1,'limite GitHub : annoncée comme une pause, relance prévue',r.err);limite=Infinity;
 hold=k=>k==='POST /git/trees'?403:0;r=await run(A,'syncPush');check(/Read and write/.test(r.err)&&await A.page.evaluate(()=>ENV439.relance)===1,'refus de droits : message sur le jeton, pas de relance',r.err);hold=null;
 await A.page.evaluate(()=>{clearTimeout(ENV439.t);clearTimeout(SY.timer);ENV439.t=0;ENV439.RELANCES=[300,300];const w=document.querySelector('#welcome');window.accueil=[...document.querySelectorAll('#drawer.on,#modal.on,#who342,#welcome.on')].map(e=>e.id);if(w)w.classList.remove('on');ENV439.relance=0;});console.log('  (fenêtres ouvertes : '+await A.page.evaluate(()=>accueil.join())+')');hold=k=>k==='POST /git/commits'?'coupe':0;await run(A,'syncPush');hold=null;
 await A.page.waitForFunction(()=>!SY.dirty&&!SY.busy,null,{timeout:15000}).catch(()=>{});check(await A.page.evaluate(()=>!SY.dirty&&!SY.err),'relance automatique : tout est parti');
 await A.page.evaluate(()=>localStorage.setItem('scanly_sync_auto','0'));await run(B,'syncPull');

 // 6. une image illisible n'arrête pas le reste, et n'est effacée nulle part
 await images(A,3,5);await A.page.evaluate(()=>{const h=imgKey360(books.find(b=>b.id==='b1'),'spineImg').slice(TAG.length),f=blobToDataURL,b=IMG74.blob.get(h);window.mauvais=true;blobToDataURL=rec=>window.mauvais&&rec.blob&&rec.blob.size===b.size&&(rec.h===h||rec.blob===b)?Promise.reject(new Error('NotReadableError')):f(rec);});
 r=await run(A,'syncPush');check(!r.err&&!r.dirty&&r.ill.join()==='Livre 1','image illisible : le reste part, le livre est nommé',JSON.stringify(r));
 await run(B,'syncPull');check(await meme(0)&&await meme(2),'les autres images arrivent');
 await B.page.evaluate(async()=>{const b=books.find(b=>b.id==='b9');b.price=4;await saveBook(b);});await run(B,'syncPush');await run(A,'syncPull');
 check(await A.page.evaluate(()=>!!imgKey360(books.find(b=>b.id==='b1'),'spineImg')),'un aller-retour par l’autre appareil ne l’efface pas');
 await A.page.evaluate(async()=>{window.mauvais=false;const b=books.find(b=>b.id==='b8');b.price=3;await saveBook(b);});r=await run(A,'syncPush');await run(B,'syncPull');check(!r.ill.length&&await meme(1),'redevenue lisible : envoyée et reçue toute seule',JSON.stringify(r));

 check(await A.page.evaluate(()=>themes51().some(t=>t.topics.some(x=>x.k439))&&steps41().some(x=>x.s439)),'aide « ? » et visite guidée');
 check(!A.errors.length&&!B.errors.length,'aucune erreur JavaScript',[...A.errors,...B.errors].join(' | '));
 await A.close();await B.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
