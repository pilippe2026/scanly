// V4.62 : copie en ligne chiffrée avec un code familial. Faux GitHub ; on lit tout ce qu'il contient pour vérifier que rien n'est en clair.
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2];
(async()=>{
 const base=fakeGH();let ecrits=0;const blobs=[];let tete=null;
 const gh=async r=>{const q=r.request(),m=q.method(),p=new URL(q.url()).pathname;if(m!=='GET')ecrits++;const d=q.postData();if(m==='POST'){blobs.push(d);}if(m==='PATCH')tete=JSON.parse(d).sha;return base(r);};
 const A=await start(),B=await start({viewport:{width:390,height:844}}),D=await start({viewport:{width:844,height:390}});
 for(const [T,d] of [[A,'PC de Paul'],[B,'iPhone'],[D,'iPad']]){T.st.github=gh;await T.open(APP,300);await T.page.evaluate(d=>{localStorage.setItem('scanly_gh_owner','moi');localStorage.setItem('scanly_gh_token','t');localStorage.setItem('scanly_sync_auto','0');localStorage.setItem('scanly_device',d);SY.branch=null;ENV439.ATTENTES=[5,5,5];document.querySelectorAll('#welcome.on').forEach(e=>e.classList.remove('on'));COV75.paused=true;window.demAuto=demander462;},d);}
 const run=(T,f)=>T.page.evaluate(async f=>{await window[f]();return {err:SY.err,dirty:SY.dirty};},f);
 const arbre=T=>T.page.evaluate(async()=>{const h=await headInfo();return (await gh('/git/trees/'+h.tree+'?recursive=1')).tree.map(x=>x.path);});
 const image=T=>T.page.evaluate(async()=>imgData360(imgKey360(books.find(b=>b.id==='b1'),'spineImg')));
 await A.page.evaluate(async()=>{const c=await newCase('Salon',3),cv=document.createElement('canvas');cv.width=60;cv.height=90;const x=cv.getContext('2d');
  localStorage.setItem('scanly_contacts85',JSON.stringify({Mamie:{tel:'0600000001'}}));
  await DB.putMany('books',[1,2,3].map(i=>{x.fillStyle=`hsl(${i*90},60%,50%)`;x.fillRect(0,0,60,90);x.fillText('n'+i,5,50);return newBook({id:'b'+i,title:'Titre secret '+i,author:'Zoé',caseId:c.id,row:1,position:i,notes:'Avis privé',spineImg:cv.toDataURL('image/png')});}));await load();});
 let r=await run(A,'syncPush');check(!r.err&&(await arbre(A)).some(p=>/core\.json$/.test(p)),'avant : copie en clair',r.err);
 await run(B,'syncPull');check(await image(B)===await image(A),'2e appareil relié avant le chiffrement');
 await B.page.evaluate(async()=>{const b=books.find(b=>b.id==='b2');b.price=7;await saveBook(b);});

 // activation par l'écran
 blobs.length=0;await A.page.evaluate(()=>activer462());
 const code=await A.page.evaluate(()=>document.querySelector('#code462').textContent);check(/^([0-9A-HJKMNP-TV-Z]{5}-){4}[0-9A-HJKMNP-TV-Z]{5}$/.test(code),'code proposé : 25 caractères sans lettre ambiguë');
 await A.page.fill('#fin462','AAAAU');await A.page.click('#ok462');check(await A.page.evaluate(()=>!CH462.fam&&/ne correspondent pas/.test(document.querySelector('#m462').textContent)),'code non recopié : rien n’est activé');
 await A.page.fill('#fin462',code.slice(-5).toLowerCase());await A.page.click('#ok462');await A.page.waitForFunction(()=>/C’est fait/.test(document.querySelector('#mbox').textContent),null,{timeout:20000}).catch(()=>{});
 const P=await arbre(A);check(await A.page.evaluate(()=>!SY.err&&!SY.dirty&&/C’est fait/.test(document.querySelector('#mbox').textContent))&&P.some(p=>/core-[0-9a-f]{8}\.enc$/.test(p))&&!P.some(p=>/core\.json$|\/img\//.test(p)),'chiffrement : plus aucun fichier lisible dans la version en ligne',P.join(' ').slice(0,200));
 const tout=blobs.join('\n');check(!/Titre secret|Avis priv|0600000001|Mamie|PC de Paul|data:image/.test(tout)&&!tout.includes(code)&&!tout.includes(code.replace(/-/g,'')),'rien en clair dans les envois : ni titre, ni avis, ni contact, ni appareil, ni code');
 const empreinte=await A.page.evaluate(()=>imgKey360(books.find(b=>b.id==='b1'),'spineImg').slice(TAG.length));check(!P.some(p=>p.includes(empreinte)),'le nom des fichiers ne trahit pas l’image');

 // appareil sans code : n'écrit rien, demande, refuse un mauvais code
 ecrits=0;for(const f of ['syncPush','syncNow'])r=await run(B,f);await B.page.evaluate(()=>syncPush(true));
 check(ecrits===0&&await B.page.evaluate(()=>books.length===3&&/chiffrée/.test(SY.err)),'appareil sans code : rien d’écrit en ligne, même par « Envoyer », rien de perdu',r.err);
 await B.page.waitForSelector('#in462',{timeout:8000}).catch(()=>{});check(await B.page.evaluate(()=>!!document.querySelector('#in462')&&!document.querySelector('#scPush')),'le code est demandé (pas de choix « garder ma version »)');
 await B.page.fill('#in462','0'.repeat(25));await B.page.click('#go462');await B.page.waitForFunction(()=>/pas le code/.test(document.querySelector('#m462').textContent),null,{timeout:8000}).catch(()=>{});
 check(await B.page.evaluate(()=>!CH462.fam&&/pas le code/.test(document.querySelector('#m462').textContent)),'mauvais code : refusé');
 await B.page.fill('#in462',code.toLowerCase().replace(/-/g,' ').replace(/0/g,'o'));await B.page.click('#go462');await B.page.waitForFunction(()=>CH462.fam&&!SY.busy&&!SY.dirty,null,{timeout:15000}).catch(()=>{});
 check(await B.page.evaluate(()=>!SY.err&&books.find(b=>b.id==='b2').price===7&&books.length===3),'bon code (minuscules, espaces, O pour 0) : la modification en attente est fusionnée',await B.page.evaluate(()=>SY.err));
 r=await run(A,'syncPull');check(!r.err&&await A.page.evaluate(()=>books.find(b=>b.id==='b2').price===7&&SY.last.device==='iPhone'),'le 1er appareil la reçoit, avec le nom de l’appareil',r.err);

 // nouvel appareil par le QR code
 const lien=await A.page.evaluate(async()=>{await share346();for(let i=0;i<100&&!document.querySelector('#qrImg346');i++)await sleep(100);let L='';navigator.clipboard.writeText=async t=>{L=t;};document.querySelector('#qrCopy346').click();await sleep(200);return {L,pin:document.querySelector('#qrCode346').textContent};});
 await D.page.evaluate(l=>{localStorage.removeItem('scanly_gh_token');closeModal();join346(l);},lien.L);await D.page.fill('#jnPin346',lien.pin.replace(/\D/g,''));await D.page.click('#jnGo346');await D.page.waitForFunction(()=>books.length===3&&!SY.busy,null,{timeout:20000}).catch(()=>{});
 check(await D.page.evaluate(()=>books.length===3&&!!CH462.fam)&&await image(D)===await image(A),'nouvel appareil par QR code : tout arrive, images identiques, sans taper le code');

 // image ajoutée puis inutile, ménage ; ancien appareil qui renvoie en clair
 await D.page.evaluate(()=>{localStorage.setItem('scanly_sync_auto','0');clearTimeout(SY.timer);});
 await A.page.evaluate(async()=>{closeModal();const b=books.find(b=>b.id==='b3');b.spineImg=null;await saveBook(b);});await run(A,'syncPush');
 const men=await A.page.evaluate(async()=>{const h=await headInfo(),t=await gh('/git/trees/'+h.tree+'?recursive=1'),C=await coffre462(),c=await lireCore462(new Map(t.tree.map(x=>[x.path,x.sha])));await C.prevoir(collectRefs(c,new Set()));return inutiles419(t,c,C).length;});check(men===1,'ménage : l’image chiffrée devenue inutile est reconnue, les autres gardées',men);
 await D.page.evaluate(async()=>{await syncPull();CH462.sauve=CH462.fam;const f=pourEnvoi462;pourEnvoi462=async()=>null;CH462.fam=null;const b=books.find(b=>b.id==='b1');b.price=9;await saveBook(b);await syncPush();pourEnvoi462=f;CH462.fam=CH462.sauve;});
 check((await arbre(A)).some(p=>/core\.json$/.test(p)),'(un appareil pas à jour a renvoyé en clair)');
 await A.page.evaluate(async()=>{const b=books.find(b=>b.id==='b2');b.year=1999;await saveBook(b);});r=await run(A,'syncNow');await A.page.waitForFunction(()=>!SY.busy,null,{timeout:10000});
 const P2=await arbre(A);check(!r.err&&await A.page.evaluate(()=>books.find(b=>b.id==='b1').price===9&&books.find(b=>b.id==='b2').year===1999)&&!P2.some(p=>/core\.json$|\/img\//.test(p)),'sa modification est reprise, et la copie redevient chiffrée',r.err+' '+P2.length);

 // fichier abîmé ; autre bibliothèque ; clés oubliées
 const ab=await B.page.evaluate(async()=>{const C=await coffre462(),s=await C.sceller('x','bonjour');let e='';try{await C.ouvrir('y',s);}catch(x){e=x.message;}return [await C.ouvrir('x',s),e];});check(ab[0]==='bonjour'&&/abîmé/.test(ab[1]),'fichier déplacé ou modifié : détecté');
 const au=await A.page.evaluate(async()=>{const f=CH462.fam;CH462.fam={...f,r:'moi/autre'};let e='';try{await pourEnvoi462(new Set([DIR+'/core.json']));}catch(x){e=x.message;}CH462.fam=f;return e;});check(/autre bibliothèque/.test(au),'autre bibliothèque en clair : pas mélangée');
 // écrans
 for(const [T,n] of [[B,'iPhone'],[A,'PC']]){await T.page.evaluate(async()=>{closeModal();openSettings();await sleep(500);const d=document.querySelector('#ch462')?.closest('details');if(d)d.open=true;document.querySelector('#ch462')?.scrollIntoView({block:'center'});await sleep(300);});
  check(await T.page.evaluate(()=>{const e=document.querySelector('#ch462 [data-voir462]'),b=e&&e.getBoundingClientRect();return !!b&&b.width>0&&b.right<=innerWidth&&b.height>=44;}),'Paramètres '+n+' : « Voir le code familial » visible et touchable');
  if(process.env.SHOT)await T.page.screenshot({path:process.env.SHOT+'/param_'+n+'.png'});
  await T.page.evaluate(()=>voir462());await T.page.waitForTimeout(300);check(await T.page.evaluate(()=>{const e=document.querySelector('#code462'),b=e.getBoundingClientRect();return e.textContent.length===29&&b.right<=innerWidth&&b.left>=0&&e.scrollWidth<=e.clientWidth+1;}),'code affiché en entier : '+n);
  if(process.env.SHOT)await T.page.screenshot({path:process.env.SHOT+'/code_'+n+'.png'});}
 if(process.env.SHOT){await B.page.evaluate(async()=>{const f=CH462.fam;CH462.fam=null;await activer462();CH462.fam=f;await sleep(300);});await B.page.screenshot({path:process.env.SHOT+'/activer_iPhone.png'});}
 check(await A.page.evaluate(()=>{const p=privacyHTML325(false),q=privacyHTML325(true);return /Cette copie est chiffrée/.test(p)&&/This copy is encrypted/.test(q)&&!/\$\{/.test(p+q)&&themes51().some(t=>t.topics.some(x=>x.k462));}),'page Confidentialité et aide');
 await A.page.evaluate(()=>forgetKeys325());check(await A.page.evaluate(()=>!localStorage.getItem('scanly_fam462')),'« Oublier les clés » efface aussi le code');
 check(![A,B,D].some(T=>T.errors.length),'aucune erreur JavaScript',[A,B,D].flatMap(T=>T.errors).join(' | '));
 for(const T of [A,B,D])await T.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
